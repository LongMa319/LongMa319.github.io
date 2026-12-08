#!/usr/bin/env python3
"""
Fetch public Google Scholar metrics (total citations, h-index, i10-index)
for Dr. Long Ma and update data/scholar.json non-destructively.

Supports:
  1. Official SerpAPI Google Scholar Author API (if SERPAPI_KEY env var is set)
  2. Open-source `scholarly` library (default, no API key required)
"""

import json
import os
import sys
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

SCHOLAR_ID = os.environ.get("SCHOLAR_ID", "QeCRo9sAAAAJ").strip()
DATA_PATH = Path(__file__).resolve().parent.parent / "data" / "scholar.json"


def fetch_via_serpapi(scholar_id: str, api_key: str) -> dict | None:
    params = urllib.parse.urlencode(
        {
            "engine": "google_scholar_author",
            "author_id": scholar_id,
            "api_key": api_key,
        }
    )
    url = f"https://serpapi.com/search.json?{params}"
    req = urllib.request.Request(url, headers={"User-Agent": "ScholarSyncBot/1.0"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        payload = json.loads(resp.read().decode("utf-8"))

    table = payload.get("cited_by", {}).get("table", [])
    citations = h_index = i10_index = None
    for row in table:
        if "citations" in row:
            citations = int(row["citations"]["all"])
        elif "h_index" in row:
            h_index = int(row["h_index"]["all"])
        elif "i10_index" in row:
            i10_index = int(row["i10_index"]["all"])

    if citations is None or h_index is None:
        return None
    return {"citations": citations, "h_index": h_index, "i10_index": i10_index}


def fetch_via_scholarly(scholar_id: str) -> dict | None:
    from scholarly import scholarly  # type: ignore

    author = scholarly.search_author_id(scholar_id)
    filled = scholarly.fill(author, sections=["basics", "indices"])
    citations = filled.get("citedby")
    h_index = filled.get("hindex")
    i10_index = filled.get("i10index")

    if citations is None or h_index is None:
        return None
    return {
        "citations": int(citations),
        "h_index": int(h_index),
        "i10_index": int(i10_index) if i10_index is not None else None,
    }


def main() -> int:
    existing = {}
    if DATA_PATH.exists():
        existing = json.loads(DATA_PATH.read_text(encoding="utf-8"))

    metrics = None
    serpapi_key = os.environ.get("SERPAPI_KEY", "").strip()

    if serpapi_key:
        try:
            metrics = fetch_via_serpapi(SCHOLAR_ID, serpapi_key)
        except Exception as exc:
            print(f"[warn] SerpAPI fetch failed: {exc}", file=sys.stderr)

    if metrics is None:
        try:
            metrics = fetch_via_scholarly(SCHOLAR_ID)
        except Exception as exc:
            print(f"[warn] scholarly fetch failed: {exc}", file=sys.stderr)

    if metrics is None:
        print("[info] Unable to retrieve fresh Google Scholar metrics; keeping existing data/scholar.json.")
        return 0

    # Guard against nonsensical drops due to transient partial parses
    prev_citations = existing.get("citations") or 0
    if metrics["citations"] < prev_citations * 0.8:
        print(
            f"[warn] Suspicious citation count ({metrics['citations']} < {prev_citations}); skipping overwrite.",
            file=sys.stderr,
        )
        return 0

    updated = {
        "scholar_id": SCHOLAR_ID,
        "profile_url": f"https://scholar.google.com/citations?user={SCHOLAR_ID}&hl=en",
        "citations": metrics["citations"],
        "citations_display": f"{metrics['citations']:,}",
        "h_index": metrics["h_index"],
        "i10_index": metrics["i10_index"],
        "updated_at": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
    }

    DATA_PATH.parent.mkdir(parents=True, exist_ok=True)
    DATA_PATH.write_text(json.dumps(updated, indent=2) + "\n", encoding="utf-8")
    print(f"[ok] Updated {DATA_PATH}: citations={updated['citations_display']}, h-index={updated['h_index']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
