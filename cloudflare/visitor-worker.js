/**
 * Cloudflare Worker + KV Backend for Dr. Long Ma's Academic Homepage
 * ------------------------------------------------------------------
 * Synchronizes real-time Page Views, Unique Visitors, and Global Visitor
 * City Coordinates across all visitors on GitHub Pages — $0 Free Tier.
 *
 * Required KV Binding (Cloudflare Dashboard -> Worker -> Settings -> Bindings):
 *   Variable name: VISITOR_KV
 *   KV Namespace:  (your created namespace, e.g. longma-visitor-kv)
 *
 * Endpoints:
 *   POST /hit    -> Records 1 page view + anonymous visitor dedup + city pin, returns JSON stats
 *   GET  /stats  -> Read-only current stats JSON (0 KV writes)
 */

// 1. Allowed frontend origins for recording hits (prevents external quota abuse)
const ALLOWED_ORIGINS = [
  "https://longma319.github.io",
  "http://localhost:8765",
  "http://127.0.0.1:8765"
];

// 2. Optional starting baseline (e.g., if migrating historical counts from Google Analytics)
const INITIAL_VIEWS = 0;
const INITIAL_VISITORS = 0;

// 3. Optional initial seed locations (leave empty [] to show only newly recorded visitors)
const SEED_PINS = [
  // Example:
  // { key: "Hong Kong|HK", city: "Hong Kong", region: "Hong Kong", country: "HK", lat: 22.32, lon: 114.17, count: 1, lastSeen: "2026-12-08" }
];

// 4. Privacy salt for anonymous visitor hashing (change to any random string if desired)
const HASH_SALT = "longma319-academic-homepage-2026";

const KV_KEY = "site_stats_v1";
const MAX_PINS = 250;
const MAX_HASHES = 5000;
const BOT_RE = /bot|crawl|spider|slurp|headless|lighthouse|bingpreview|facebookexternalhit|whatsapp|telegram/i;

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });

function getCountryName(code) {
  if (!code || code === "XX" || code === "T1") return "";
  try {
    return regionNames.of(code.toUpperCase()) || code.toUpperCase();
  } catch {
    return code.toUpperCase();
  }
}

function getCorsHeaders(origin) {
  const allowOrigin = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
}

function jsonResponse(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...getCorsHeaders(origin)
    }
  });
}

async function sha256Short(text) {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const hex = Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return hex.slice(0, 12);
}

function createInitialState() {
  return {
    views: INITIAL_VIEWS,
    visitors: INITIAL_VISITORS,
    pins: SEED_PINS.map((p) => ({ ...p })),
    hashes: []
  };
}

async function loadState(env) {
  if (!env || !env.VISITOR_KV) {
    return createInitialState();
  }
  try {
    const raw = await env.VISITOR_KV.get(KV_KEY, "json");
    if (raw && typeof raw.views === "number" && Array.isArray(raw.pins)) {
      return {
        views: raw.views,
        visitors: typeof raw.visitors === "number" ? raw.visitors : 0,
        pins: raw.pins,
        hashes: Array.isArray(raw.hashes) ? raw.hashes : []
      };
    }
  } catch {
    // Fall through to initial state
  }
  return createInitialState();
}

function extractCurrentLocation(request) {
  const cf = request.cf || {};
  const lat = parseFloat(cf.latitude);
  const lon = parseFloat(cf.longitude);
  const countryCode = typeof cf.country === "string" ? cf.country.toUpperCase() : "";
  const countryName = getCountryName(countryCode);
  const city = typeof cf.city === "string" && cf.city.trim() ? cf.city.trim() : countryName;

  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return null;
  }

  return {
    key: `${city || "Unknown"}|${countryCode || "XX"}`,
    city: city || countryName || "Visitor",
    region: countryName || countryCode,
    country: countryCode,
    lat: Math.round(lat * 100) / 100,
    lon: Math.round(lon * 100) / 100
  };
}

function buildPublicPayload(state, current) {
  const uniqueRegions = new Set(
    state.pins.map((p) => p.country || p.region).filter(Boolean)
  );
  return {
    views: state.views,
    visitors: state.visitors,
    regions: uniqueRegions.size,
    current,
    pins: state.pins.map(({ city, region, country, lat, lon, count }) => ({
      city,
      region,
      country,
      lat,
      lon,
      count
    })),
    updatedAt: new Date().toISOString()
  };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "";

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: getCorsHeaders(origin) });
    }

    if (!env || !env.VISITOR_KV) {
      return jsonResponse(
        { error: "KV binding VISITOR_KV is not configured on this Worker." },
        500,
        origin
      );
    }

    const current = extractCurrentLocation(request);

    // Read-only health / stats endpoint
    if (request.method === "GET" && (url.pathname === "/" || url.pathname === "/stats")) {
      const state = await loadState(env);
      return jsonResponse(buildPublicPayload(state, current), 200, origin);
    }

    // Record visit endpoint
    if (request.method === "POST" && url.pathname === "/hit") {
      const state = await loadState(env);

      // Protect write quota: only record hits from allowed browser origins & non-bots
      const ua = request.headers.get("User-Agent") || "";
      const isAllowedOrigin = ALLOWED_ORIGINS.includes(origin);
      const isBot = BOT_RE.test(ua);

      if (!isAllowedOrigin || isBot) {
        return jsonResponse(buildPublicPayload(state, current), 200, origin);
      }

      // Increment total views
      state.views += 1;

      // Privacy-safe unique visitor deduplication (never stores raw IP)
      const clientIp = request.headers.get("CF-Connecting-IP") || "unknown";
      const visitorHash = await sha256Short(`${clientIp}|${HASH_SALT}`);
      if (!state.hashes.includes(visitorHash)) {
        state.visitors += 1;
        state.hashes.push(visitorHash);
        if (state.hashes.length > MAX_HASHES) {
          state.hashes = state.hashes.slice(-MAX_HASHES);
        }
      }

      // Record or increment visitor city pin
      if (current) {
        const today = new Date().toISOString().slice(0, 10);
        const existing = state.pins.find((p) => p.key === current.key);
        if (existing) {
          existing.count = (existing.count || 1) + 1;
          existing.lastSeen = today;
        } else {
          state.pins.push({
            ...current,
            count: 1,
            lastSeen: today
          });
          if (state.pins.length > MAX_PINS) {
            // Keep highest-traffic cities + most recent visits
            state.pins.sort((a, b) => (b.count || 1) - (a.count || 1));
            state.pins = state.pins.slice(0, MAX_PINS);
          }
        }
      }

      // Persist to KV safely (gracefully ignores free-tier daily write cap without failing response)
      try {
        await env.VISITOR_KV.put(KV_KEY, JSON.stringify(state));
      } catch {
        // Still return fresh in-memory payload even if daily write quota is reached
      }

      return jsonResponse(buildPublicPayload(state, current), 200, origin);
    }

    return jsonResponse({ error: "Not found" }, 404, origin);
  }
};
