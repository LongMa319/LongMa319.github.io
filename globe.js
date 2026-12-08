/**
 * Interactive 3D Visitor Globe & Cross-Visitor Real-Time Sync Module
 * Theme: Pure White & Soft Cerulean Blue (zero external dependencies)
 *
 * Sync Modes:
 *   1. Primary (Recommended): Cloudflare Worker + KV (cloudflare/visitor-worker.js)
 *      - Real-time global Views, Unique Visitors, and historical Visitor City Pins
 *      - Deploy cloudflare/visitor-worker.js and set VISITOR_API_URL below
 *   2. Automatic Fallback (when VISITOR_API_URL is empty or temporarily unreachable):
 *      - Loads Vercount on deployed domains + detects current visitor via geojs.io / ipwho.is
 */

(function () {
  "use strict";

  // =========================================================================
  // Cloudflare Worker + KV Visitor Sync Endpoint (no trailing slash)
  // =========================================================================
  const VISITOR_API_URL = "https://longma-visitors.malone94319.workers.dev";

  // Simplified accurate geographic landmass outlines [lon, lat] degrees
  const CONTINENTS = [
    // North America
    [
      [-168, 66], [-162, 70], [-140, 70], [-125, 70], [-110, 68], [-95, 68], [-82, 63],
      [-78, 53], [-66, 51], [-55, 52], [-60, 46], [-67, 45], [-70, 41], [-75, 36],
      [-81, 31], [-80, 25], [-82, 25], [-84, 30], [-90, 29], [-97, 26], [-96, 19],
      [-87, 21], [-83, 15], [-79, 9], [-84, 9], [-92, 15], [-105, 20], [-110, 24],
      [-115, 31], [-121, 35], [-124, 42], [-124, 48], [-131, 55], [-141, 60], [-152, 60],
      [-162, 56], [-166, 61], [-168, 66]
    ],
    // Greenland
    [
      [-52, 60], [-42, 60], [-34, 68], [-22, 72], [-18, 80], [-36, 83], [-56, 81],
      [-68, 76], [-56, 70], [-52, 60]
    ],
    // South America
    [
      [-78, 9], [-72, 11], [-62, 10], [-50, 1], [-35, -6], [-38, -14], [-41, -22],
      [-48, -26], [-53, -34], [-62, -39], [-66, -46], [-68, -54], [-73, -53],
      [-75, -45], [-72, -35], [-71, -18], [-81, -5], [-79, 2], [-78, 9]
    ],
    // Europe + Asia (Eurasia)
    [
      [-9, 37], [-9, 43], [-2, 43], [-5, 48], [2, 51], [8, 54], [10, 58], [5, 61],
      [14, 68], [26, 71], [40, 68], [58, 70], [72, 73], [104, 77], [135, 72], [168, 68],
      [176, 65], [162, 59], [160, 52], [142, 54], [135, 44], [129, 35], [126, 38],
      [121, 39], [122, 31], [120, 24], [114, 22], [108, 21], [109, 12], [103, 1],
      [100, 13], [96, 16], [90, 22], [80, 13], [77, 8], [72, 21], [66, 25],
      [56, 26], [59, 22], [52, 16], [44, 13], [39, 21], [35, 29], [32, 31],
      [36, 37], [27, 37], [26, 41], [23, 38], [19, 41], [14, 45], [16, 40],
      [12, 42], [7, 44], [3, 42], [-2, 36], [-9, 37]
    ],
    // UK & Ireland
    [
      [-6, 50], [1, 51], [1, 53], [-2, 58], [-6, 57], [-6, 50]
    ],
    // Japan
    [
      [130, 31], [135, 34], [140, 36], [141, 41], [145, 44], [141, 45], [139, 39], [131, 34], [130, 31]
    ],
    // Africa
    [
      [-17, 15], [-13, 28], [-6, 36], [10, 37], [12, 33], [24, 32], [32, 31],
      [39, 21], [43, 12], [51, 12], [46, 2], [40, -6], [40, -15], [35, -24],
      [28, -33], [18, -34], [14, -22], [12, -12], [9, -2], [9, 4], [2, 6],
      [-8, 5], [-15, 11], [-17, 15]
    ],
    // Madagascar
    [
      [44, -25], [47, -25], [50, -15], [49, -12], [44, -19], [44, -25]
    ],
    // Australia
    [
      [114, -22], [122, -18], [131, -12], [137, -12], [142, -11], [146, -18],
      [153, -27], [150, -37], [140, -38], [131, -32], [115, -34], [113, -26], [114, -22]
    ],
    // New Zealand
    [
      [167, -46], [172, -43], [178, -37], [173, -35], [174, -41], [167, -46]
    ]
  ];

  // Fallback reference hubs (used only before Cloudflare Worker URL is configured)
  const FALLBACK_HUBS = [
    { city: "Hong Kong", region: "China", lat: 22.32, lon: 114.17, count: 1 },
    { city: "Dalian", region: "China", lat: 38.91, lon: 121.61, count: 1 },
    { city: "Beijing", region: "China", lat: 39.90, lon: 116.41, count: 1 },
    { city: "Shanghai", region: "China", lat: 31.23, lon: 121.47, count: 1 },
    { city: "Singapore", region: "Singapore", lat: 1.35, lon: 103.82, count: 1 },
    { city: "Tokyo", region: "Japan", lat: 35.68, lon: 139.69, count: 1 },
    { city: "San Francisco", region: "United States", lat: 37.77, lon: -122.42, count: 1 },
    { city: "Boston", region: "United States", lat: 42.36, lon: -71.06, count: 1 },
    { city: "London", region: "United Kingdom", lat: 51.51, lon: -0.13, count: 1 },
    { city: "Zurich", region: "Switzerland", lat: 47.37, lon: 8.54, count: 1 },
    { city: "Sydney", region: "Australia", lat: -33.87, lon: 151.21, count: 1 }
  ];

  const LOCAL_PINS_KEY = "lm_visitor_pins_v1";
  const WORKER_CACHE_KEY = "lm_worker_stats_cache_v1";
  const DEG = Math.PI / 180;

  let pins = loadFallbackPins();
  let currentVisitorPin = null;

  function loadFallbackPins() {
    const list = FALLBACK_HUBS.map((h) => ({ ...h, isLive: false }));
    try {
      const saved = JSON.parse(localStorage.getItem(LOCAL_PINS_KEY) || "[]");
      if (Array.isArray(saved)) {
        saved.forEach((p) => {
          if (typeof p.lat === "number" && typeof p.lon === "number") {
            const exists = list.some(
              (x) => Math.abs(x.lat - p.lat) < 0.8 && Math.abs(x.lon - p.lon) < 0.8
            );
            if (!exists) {
              list.push({
                city: p.city || "Visitor",
                region: p.region || "",
                lat: p.lat,
                lon: p.lon,
                count: p.count || 1,
                isLive: false
              });
            }
          }
        });
      }
    } catch (_) {
      // Ignore storage errors
    }
    return list;
  }

  function savePinLocally(pin) {
    try {
      const saved = JSON.parse(localStorage.getItem(LOCAL_PINS_KEY) || "[]");
      const list = Array.isArray(saved) ? saved : [];
      const exists = list.some(
        (x) => Math.abs(x.lat - pin.lat) < 0.5 && Math.abs(x.lon - pin.lon) < 0.5
      );
      if (!exists) {
        list.push({ city: pin.city, region: pin.region, lat: pin.lat, lon: pin.lon });
        localStorage.setItem(LOCAL_PINS_KEY, JSON.stringify(list.slice(-30)));
      }
    } catch (_) {
      // Ignore storage errors
    }
  }

  // Orthographic 3D projection: returns { x, y, z, visible }
  function project(lonDeg, latDeg, rotLon, rotLat, cx, cy, r) {
    const lon = lonDeg * DEG;
    const lat = latDeg * DEG;
    const dLon = lon - rotLon;

    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);
    const cosRotLat = Math.cos(rotLat);
    const sinRotLat = Math.sin(rotLat);

    const x = cosLat * Math.sin(dLon);
    const y = cosRotLat * sinLat - sinRotLat * cosLat * Math.cos(dLon);
    const z = sinRotLat * sinLat + cosRotLat * cosLat * Math.cos(dLon);

    return {
      x: cx + x * r,
      y: cy - y * r,
      z,
      visible: z >= 0
    };
  }

  function createGlobeRenderer(canvas, options) {
    const ctx = canvas.getContext("2d");
    const opts = {
      interactive: false,
      showLabels: false,
      autoRotateSpeed: 0.0042,
      initialLon: 114 * DEG,
      initialLat: 22 * DEG,
      ...options
    };

    let rotLon = opts.initialLon;
    let rotLat = opts.initialLat;
    let targetLon = null;
    let targetLat = null;
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let hoveredPin = null;
    let size = 72;
    let active = true;

    function resize() {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      size = rect.width;
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function focusLocation(lonDeg, latDeg) {
      targetLon = lonDeg * DEG;
      targetLat = Math.max(-55 * DEG, Math.min(55 * DEG, latDeg * DEG));
    }

    function drawPath(coords, cx, cy, r) {
      ctx.beginPath();
      let started = false;
      for (let i = 0; i < coords.length; i++) {
        const p = project(coords[i][0], coords[i][1], rotLon, rotLat, cx, cy, r);
        if (p.z > -0.04) {
          const dx = p.x - cx;
          const dy = p.y - cy;
          const dist = Math.hypot(dx, dy);
          const px = dist > r ? cx + (dx / dist) * r : p.x;
          const py = dist > r ? cy + (dy / dist) * r : p.y;
          if (!started) {
            ctx.moveTo(px, py);
            started = true;
          } else {
            ctx.lineTo(px, py);
          }
        } else {
          started = false;
        }
      }
    }

    function drawFrame(now) {
      if (!active) return;

      if (!isDragging) {
        if (targetLon !== null && targetLat !== null) {
          let diffLon = targetLon - rotLon;
          while (diffLon > Math.PI) diffLon -= 2 * Math.PI;
          while (diffLon < -Math.PI) diffLon += 2 * Math.PI;
          rotLon += diffLon * 0.06;
          rotLat += (targetLat - rotLat) * 0.06;
          if (Math.abs(diffLon) < 0.01 && Math.abs(targetLat - rotLat) < 0.01) {
            targetLon = null;
            targetLat = null;
          }
        } else {
          rotLon += opts.autoRotateSpeed;
        }
      }

      const cx = size / 2;
      const cy = size / 2;
      const r = size * 0.455;

      ctx.clearRect(0, 0, size, size);

      // Soft outer atmospheric glow
      const halo = ctx.createRadialGradient(cx, cy, r * 0.85, cx, cy, r * 1.1);
      halo.addColorStop(0, "rgba(75, 131, 184, 0.08)");
      halo.addColorStop(1, "rgba(75, 131, 184, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();

      // Pearl sky-blue ocean gradient
      const ocean = ctx.createRadialGradient(
        cx - r * 0.32,
        cy - r * 0.32,
        r * 0.1,
        cx,
        cy,
        r * 1.05
      );
      ocean.addColorStop(0, "#FFFFFF");
      ocean.addColorStop(0.55, "#EDF5FC");
      ocean.addColorStop(1, "#D4E5F5");
      ctx.fillStyle = ocean;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

      // Subtle latitude / longitude graticule
      ctx.strokeStyle = "rgba(49, 108, 163, 0.13)";
      ctx.lineWidth = size > 150 ? 0.9 : 0.6;
      for (let lat = -60; lat <= 60; lat += 30) {
        const pts = [];
        for (let lon = -180; lon <= 180; lon += 10) pts.push([lon, lat]);
        drawPath(pts, cx, cy, r);
        ctx.stroke();
      }
      for (let lon = -180; lon < 180; lon += 30) {
        const pts = [];
        for (let lat = -80; lat <= 80; lat += 10) pts.push([lon, lat]);
        drawPath(pts, cx, cy, r);
        ctx.stroke();
      }

      // Continents
      ctx.fillStyle = "rgba(75, 131, 184, 0.27)";
      ctx.strokeStyle = "rgba(49, 108, 163, 0.45)";
      ctx.lineWidth = size > 150 ? 1.0 : 0.65;
      CONTINENTS.forEach((poly) => {
        drawPath(poly, cx, cy, r);
        ctx.fill();
        ctx.stroke();
      });

      // Visitor markers (scaled gently by visit count when synced from Worker)
      const pulse = (Math.sin(now * 0.004) + 1) * 0.5;
      const projectedPins = [];

      pins.forEach((pin) => {
        const p = project(pin.lon, pin.lat, rotLon, rotLat, cx, cy, r);
        if (!p.visible) return;
        projectedPins.push({ pin, p });

        const heatBoost = Math.min(1.8, Math.log10(Math.max(1, pin.count || 1)) * 0.85);
        const baseRadius =
          size > 150
            ? pin.isLive
              ? 4.8
              : 3.1 + heatBoost
            : pin.isLive
              ? 2.7
              : 1.8 + heatBoost * 0.4;

        ctx.beginPath();
        ctx.arc(
          p.x,
          p.y,
          baseRadius + (pin.isLive ? 3 + pulse * 5 : 1.5 + pulse * 2.5),
          0,
          Math.PI * 2
        );
        ctx.fillStyle = pin.isLive
          ? `rgba(217, 107, 75, ${0.28 * (1 - pulse * 0.6)})`
          : `rgba(49, 108, 163, ${0.22 * (1 - pulse * 0.5)})`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(p.x, p.y, baseRadius, 0, Math.PI * 2);
        ctx.fillStyle = pin.isLive ? "#D96B4B" : "#2B669E";
        ctx.fill();

        if (size > 150) {
          ctx.strokeStyle = "#FFFFFF";
          ctx.lineWidth = 1.3;
          ctx.stroke();
        }
      });

      ctx.restore();

      // Crisp sphere border rim
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(49, 108, 163, 0.32)";
      ctx.lineWidth = size > 150 ? 1.25 : 1;
      ctx.stroke();

      // City labels in enlarged interactive modal
      if (opts.showLabels && size > 180) {
        ctx.font = '500 11px "Plus Jakarta Sans", sans-serif';
        projectedPins.forEach(({ pin, p }) => {
          const shouldLabel = pin.isLive || pin === hoveredPin || p.z > 0.72;
          if (!shouldLabel) return;
          let label = pin.isLive ? `${pin.city} (You)` : pin.city;
          if (pin === hoveredPin && pin.count && pin.count > 1) {
            label = `${pin.city} · ${pin.count.toLocaleString("en-US")}`;
          }
          const tw = ctx.measureText(label).width;
          const lx = Math.min(Math.max(p.x + 8, 8), size - tw - 12);
          const ly = Math.min(Math.max(p.y - 6, 16), size - 8);

          ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
          ctx.beginPath();
          ctx.roundRect(lx - 4, ly - 11, tw + 8, 15, 4);
          ctx.fill();

          ctx.fillStyle = pin.isLive ? "#B84D30" : "#1B2A38";
          ctx.fillText(label, lx, ly);
        });
      }

      requestAnimationFrame(drawFrame);
    }

    if (opts.interactive) {
      canvas.addEventListener("pointerdown", (e) => {
        isDragging = true;
        targetLon = null;
        targetLat = null;
        lastX = e.clientX;
        lastY = e.clientY;
        canvas.setPointerCapture(e.pointerId);
      });

      canvas.addEventListener("pointermove", (e) => {
        if (isDragging) {
          const dx = e.clientX - lastX;
          const dy = e.clientY - lastY;
          lastX = e.clientX;
          lastY = e.clientY;
          rotLon -= dx * 0.008;
          rotLat = Math.max(-70 * DEG, Math.min(70 * DEG, rotLat + dy * 0.008));
          return;
        }

        const rect = canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;
        const cx = size / 2;
        const cy = size / 2;
        const r = size * 0.455;
        let found = null;
        for (const pin of pins) {
          const p = project(pin.lon, pin.lat, rotLon, rotLat, cx, cy, r);
          if (p.visible && Math.hypot(p.x - mx, p.y - my) < 12) {
            found = pin;
            break;
          }
        }
        hoveredPin = found;
        canvas.style.cursor = found ? "pointer" : "grab";
      });

      const stopDrag = () => {
        isDragging = false;
      };
      canvas.addEventListener("pointerup", stopDrag);
      canvas.addEventListener("pointercancel", stopDrag);
    }

    resize();
    window.addEventListener("resize", resize, { passive: true });
    requestAnimationFrame(drawFrame);

    return {
      resize,
      focusLocation,
      setActive: (v) => {
        active = v;
        if (v) requestAnimationFrame(drawFrame);
      }
    };
  }

  function formatCount(raw) {
    const cleaned = String(raw ?? "").replace(/,/g, "").trim();
    if (/^\d+$/.test(cleaned)) {
      return Number(cleaned).toLocaleString("en-US");
    }
    return raw;
  }

  function formatLocationLabel(loc) {
    if (!loc) return "Global Visitors";
    const parts = [loc.city, loc.region].filter(Boolean);
    if (parts.length === 2 && parts[0].toLowerCase() === parts[1].toLowerCase()) {
      return parts[0];
    }
    return parts.join(", ") || "Global Visitors";
  }

  function setCountsUI(views, visitors, regions) {
    const pvEl = document.getElementById("busuanzi_value_site_pv");
    const uvEl = document.getElementById("busuanzi_value_site_uv");
    const modalPv = document.getElementById("modal-site-pv");
    const modalUv = document.getElementById("modal-site-uv");
    const regionEl = document.getElementById("modal-region-count");

    if (views !== undefined && views !== null) {
      const f = formatCount(views);
      if (pvEl) pvEl.textContent = f;
      if (modalPv) modalPv.textContent = f;
    }
    if (visitors !== undefined && visitors !== null) {
      const f = formatCount(visitors);
      if (uvEl) uvEl.textContent = f;
      if (modalUv) modalUv.textContent = f;
    }
    if (typeof regions === "number" && regions > 0 && regionEl) {
      regionEl.textContent = String(regions);
    }
  }

  function updateLocationUI(loc, explicitRegionCount) {
    const label = formatLocationLabel(loc);
    const footerLoc = document.getElementById("visitor-location");
    const modalLoc = document.getElementById("modal-visitor-location");
    const regionCountEl = document.getElementById("modal-region-count");

    if (footerLoc) footerLoc.textContent = label;
    if (modalLoc) modalLoc.textContent = label;

    if (regionCountEl) {
      if (typeof explicitRegionCount === "number" && explicitRegionCount > 0) {
        regionCountEl.textContent = String(explicitRegionCount);
      } else {
        const uniqueRegions = new Set(pins.map((p) => p.country || p.region).filter(Boolean));
        regionCountEl.textContent = `${uniqueRegions.size}+`;
      }
    }
  }

  function syncModalVisitNumbers() {
    const pv = document.getElementById("busuanzi_value_site_pv");
    const uv = document.getElementById("busuanzi_value_site_uv");
    const modalPv = document.getElementById("modal-site-pv");
    const modalUv = document.getElementById("modal-site-uv");
    if (pv && pv.textContent.trim()) {
      const formatted = formatCount(pv.textContent);
      if (pv.textContent !== formatted) pv.textContent = formatted;
      if (modalPv) modalPv.textContent = formatted;
    }
    if (uv && uv.textContent.trim()) {
      const formatted = formatCount(uv.textContent);
      if (uv.textContent !== formatted) uv.textContent = formatted;
      if (modalUv) modalUv.textContent = formatted;
    }
  }

  // Apply real synced payload returned by Cloudflare Worker
  function applyWorkerPayload(data, miniGlobe, getLargeGlobe) {
    if (!data || typeof data.views !== "number") return false;

    setCountsUI(data.views, data.visitors, data.regions);

    if (Array.isArray(data.pins) && data.pins.length > 0) {
      pins = data.pins
        .filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lon))
        .map((p) => ({
          city: p.city || p.region || "Visitor",
          region: p.region || p.country || "",
          country: p.country || "",
          lat: p.lat,
          lon: p.lon,
          count: p.count || 1,
          isLive: false
        }));
    }

    if (data.current && Number.isFinite(data.current.lat) && Number.isFinite(data.current.lon)) {
      const cur = data.current;
      const match = pins.find(
        (p) => Math.abs(p.lat - cur.lat) < 0.5 && Math.abs(p.lon - cur.lon) < 0.5
      );
      if (match) {
        match.isLive = true;
        currentVisitorPin = match;
      } else {
        currentVisitorPin = {
          city: cur.city || cur.region || "Visitor",
          region: cur.region || cur.country || "",
          country: cur.country || "",
          lat: cur.lat,
          lon: cur.lon,
          count: 1,
          isLive: true
        };
        pins.push(currentVisitorPin);
      }

      updateLocationUI(currentVisitorPin, data.regions);
      miniGlobe.focusLocation(currentVisitorPin.lon, currentVisitorPin.lat);
      const lg = getLargeGlobe();
      if (lg) lg.focusLocation(currentVisitorPin.lon, currentVisitorPin.lat);
    } else {
      updateLocationUI(null, data.regions);
    }

    return true;
  }

  async function syncWithCloudflareWorker(apiBase, miniGlobe, getLargeGlobe) {
    const cleanBase = apiBase.replace(/\/+$/, "");

    // Instant paint from cached Worker stats while live request is in flight
    let hydratedFromCache = false;
    try {
      const cached = JSON.parse(localStorage.getItem(WORKER_CACHE_KEY) || "null");
      if (cached && typeof cached.views === "number") {
        hydratedFromCache = applyWorkerPayload(cached, miniGlobe, getLargeGlobe);
      }
    } catch (_) {
      // Ignore cache read errors
    }

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);
      const resp = await fetch(`${cleanBase}/hit`, {
        method: "POST",
        mode: "cors",
        signal: controller.signal
      });
      clearTimeout(timer);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json();
      if (applyWorkerPayload(data, miniGlobe, getLargeGlobe)) {
        try {
          localStorage.setItem(WORKER_CACHE_KEY, JSON.stringify(data));
        } catch (_) {
          // Ignore storage quota errors
        }
        return true;
      }
    } catch (_) {
      // Graceful fallback handled by caller
    }
    return hydratedFromCache;
  }

  // Fallback geolocation via free CORS HTTPS endpoints
  async function detectVisitorLocation(onLocated) {
    const endpoints = [
      {
        url: "https://get.geojs.io/v1/ip/geo.json",
        parse: (d) => ({
          lat: parseFloat(d.latitude),
          lon: parseFloat(d.longitude),
          city: d.city || d.region || d.country || "",
          region: d.country || ""
        })
      },
      {
        url: "https://ipwho.is/",
        parse: (d) =>
          d.success === false
            ? null
            : {
                lat: parseFloat(d.latitude),
                lon: parseFloat(d.longitude),
                city: d.city || d.region || d.country || "",
                region: d.country || ""
              }
      }
    ];

    for (const ep of endpoints) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 5000);
        const resp = await fetch(ep.url, { signal: controller.signal });
        clearTimeout(timer);
        if (!resp.ok) continue;
        const raw = await resp.json();
        const loc = ep.parse(raw);
        if (loc && Number.isFinite(loc.lat) && Number.isFinite(loc.lon)) {
          onLocated(loc);
          return;
        }
      } catch (_) {
        // Try next provider
      }
    }
  }

  function runFallbackMode(miniGlobe, getLargeGlobe, keepExistingCounts) {
    const pvEl = document.getElementById("busuanzi_value_site_pv");
    const uvEl = document.getElementById("busuanzi_value_site_uv");
    const isLocal = ["localhost", "127.0.0.1", ""].includes(window.location.hostname);

    if (!keepExistingCounts) {
      if (isLocal && pvEl) {
        const key = "lm_local_preview_hits";
        const hits = Number(localStorage.getItem(key) || "0") + 1;
        localStorage.setItem(key, String(hits));
        setCountsUI(hits, 1);
      } else if (!document.querySelector('script[src*="vercount.one"]')) {
        // Observe Vercount DOM updates on deployed domain
        if (typeof MutationObserver !== "undefined") {
          const obs = new MutationObserver(syncModalVisitNumbers);
          if (pvEl) obs.observe(pvEl, { childList: true, characterData: true, subtree: true });
          if (uvEl) obs.observe(uvEl, { childList: true, characterData: true, subtree: true });
        }
        const script = document.createElement("script");
        script.defer = true;
        script.src = "https://vercount.one/js";
        document.head.appendChild(script);
      }
    }

    detectVisitorLocation((loc) => {
      pins.forEach((p) => (p.isLive = false));
      const existing = pins.find(
        (p) => Math.abs(p.lat - loc.lat) < 0.8 && Math.abs(p.lon - loc.lon) < 0.8
      );
      if (existing) {
        existing.isLive = true;
        if (loc.city) existing.city = loc.city;
        currentVisitorPin = existing;
      } else {
        currentVisitorPin = {
          city: loc.city || "Current Visitor",
          region: loc.region || "",
          lat: loc.lat,
          lon: loc.lon,
          count: 1,
          isLive: true
        };
        pins.push(currentVisitorPin);
      }

      savePinLocally(currentVisitorPin);
      updateLocationUI(currentVisitorPin);
      miniGlobe.focusLocation(currentVisitorPin.lon, currentVisitorPin.lat);
      const lg = getLargeGlobe();
      if (lg) lg.focusLocation(currentVisitorPin.lon, currentVisitorPin.lat);
    });
  }

  function initVisitorGlobe() {
    const miniCanvas = document.getElementById("visitor-globe-mini");
    const modalCanvas = document.getElementById("visitor-globe-large");
    const openBtn = document.getElementById("globe-open-btn");
    const modal = document.getElementById("globe-modal");
    const closeBtn = document.getElementById("globe-modal-close");

    if (!miniCanvas) return;

    const miniGlobe = createGlobeRenderer(miniCanvas, {
      interactive: false,
      showLabels: false,
      autoRotateSpeed: 0.0045
    });

    let largeGlobe = null;
    const getLargeGlobe = () => largeGlobe;

    if (VISITOR_API_URL && VISITOR_API_URL.trim()) {
      syncWithCloudflareWorker(VISITOR_API_URL.trim(), miniGlobe, getLargeGlobe).then((ok) => {
        if (!ok) {
          runFallbackMode(miniGlobe, getLargeGlobe, false);
        }
      });
    } else {
      runFallbackMode(miniGlobe, getLargeGlobe, false);
    }

    function openModal() {
      if (!modal) return;
      syncModalVisitNumbers();
      modal.classList.add("open");
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";

      if (modalCanvas && !largeGlobe) {
        largeGlobe = createGlobeRenderer(modalCanvas, {
          interactive: true,
          showLabels: true,
          autoRotateSpeed: 0.0028,
          initialLon: currentVisitorPin ? currentVisitorPin.lon * DEG : 114 * DEG,
          initialLat: currentVisitorPin ? currentVisitorPin.lat * DEG : 22 * DEG
        });
      } else if (largeGlobe) {
        largeGlobe.setActive(true);
        requestAnimationFrame(() => largeGlobe.resize());
      }
      if (closeBtn) closeBtn.focus();
    }

    function closeModal() {
      if (!modal || !modal.classList.contains("open")) return;
      modal.classList.remove("open");
      modal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      if (largeGlobe) largeGlobe.setActive(false);
      if (openBtn) openBtn.focus();
    }

    openBtn?.addEventListener("click", openModal);
    closeBtn?.addEventListener("click", closeModal);
    modal?.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal && modal.classList.contains("open")) {
        closeModal();
      }
    });
  }

  document.addEventListener("DOMContentLoaded", initVisitorGlobe);
})();
