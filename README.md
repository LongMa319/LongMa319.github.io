# Long Ma — Personal Academic Homepage

Static academic homepage for **Dr. Long Ma** (Postdoctoral Research Fellow, CSE, CUHK), hosted on GitHub Pages.

## Key Files
- `index.html` / `styles.css` / `script.js` — Main homepage layout, tab navigation (`Home`, `Publications`, `Honors`, `Services`), Lightbox figure viewer, BibTeX drawer, and dynamic Google Scholar stats loader.
- `globe.js` — Lightweight interactive 3D rotating visitor globe (footer mini-globe + click-to-enlarge draggable 3D modal) synced with Cloudflare Worker + KV (with automatic fallback).
- `cloudflare/visitor-worker.js` & `cloudflare/DEPLOY_GUIDE.md` — Free Cloudflare Worker + KV backend and step-by-step 5-minute Chinese deployment guide for real-time cross-visitor Views, Visitors, and global city pin sync.
- `publications.js` — Structured Selected Publications list grouped by `2026`, `2025`, and `2024 & Earlier`.
- `Long_Ma_CV.pdf` — Public 1-page Curriculum Vitae.
- `data/scholar.json` — Auto-synced Google Scholar citation count and h-index.
- `scripts/update_scholar.py` & `.github/workflows/update-scholar.yml` — Scheduled weekly GitHub Action to keep Google Scholar metrics automatically updated.

## Visitor Clicks & Interactive 3D Globe
- **Recommended Sync (Cloudflare Worker + KV, \$0 Free)**: Follow [`cloudflare/DEPLOY_GUIDE.md`](cloudflare/DEPLOY_GUIDE.md) to deploy `cloudflare/visitor-worker.js` in ~5 minutes and paste the Worker URL into `VISITOR_API_URL` in `globe.js`. All visitors worldwide share real-time synced Views, Unique Visitors, and global city markers on the 3D globe.
- **Automatic Fallback**: If `VISITOR_API_URL` is left blank (or temporarily unreachable on a restricted network), `globe.js` seamlessly falls back to Vercount + live IP geolocation (`geojs.io` / `ipwho.is`) without blocking page rendering.

## Automatic Google Scholar Updates
Once pushed to your `longma319.github.io` GitHub repository:
1. Go to **Settings → Actions → General → Workflow permissions** and ensure **Read and write permissions** is enabled.
2. The workflow runs automatically every Monday at `02:00 UTC` (or anytime via **Actions → Update Google Scholar Metrics → Run workflow**).
3. *(Optional)* If Google Scholar ever rate-limits shared GitHub Actions IPs, you can add a free-tier `SERPAPI_KEY` under **Settings → Secrets and variables → Actions** and the script will use it automatically.
