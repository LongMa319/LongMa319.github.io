/**
 * Interactive Behavior — Long Ma Academic Homepage
 * 1. Renders Selected Publications with uncropped figures & Google Scholar BibTeX
 * 2. Lightbox figure viewer (click to enlarge, Esc / Left / Right keyboard navigation)
 * 3. One-click BibTeX & Email copy with smooth feedback
 * 4. Scrollspy active navigation & responsive mobile menu
 */

(function () {
  "use strict";

  const ICONS = {
    pdf: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
    supp: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
    code: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
    bibtex: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 11H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v6c0 2.667-1.333 4.333-4 5"/><path d="M19 11h-4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v6c0 2.667-1.333 4.333-4 5"/></svg>`,
    zoom: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>`,
    copy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
    check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatAuthors(authors) {
    return authors
      .map((a, idx) => {
        const suffix = a.corresponding ? "<sup>&dagger;</sup>" : "";
        const label = a.self
          ? `<span class="author-self">${escapeHtml(a.name)}${suffix}</span>`
          : `${escapeHtml(a.name)}${suffix}`;
        if (idx === authors.length - 1 && authors.length > 1) {
          return `and ${label}`;
        }
        return label;
      })
      .join(", ")
      .replace(", and ", ", and ");
  }

  const PUB_GROUPS = [
    { key: "2026", label: "2026", match: (p) => p.year === 2026 },
    { key: "2025", label: "2025", match: (p) => p.year === 2025 },
    { key: "earlier", label: "2024 & Earlier", match: (p) => p.year <= 2024 }
  ];

  // Track zoomable publications for Lightbox next/prev navigation
  const zoomablePubs = [];

  function createPubCard(pub) {
    const article = document.createElement("article");
    article.className = "pub-card";

    let mediaHtml = "";
    if (pub.image) {
      const zoomIndex = zoomablePubs.length;
      zoomablePubs.push(pub);
      mediaHtml = `
        <button type="button" class="pub-thumb-btn" data-zoom-index="${zoomIndex}"
                aria-label="Enlarge figure for ${escapeHtml(pub.title)}">
          <img src="${escapeHtml(pub.image)}" alt="Overview figure of ${escapeHtml(pub.title)}" loading="lazy" />
          <span class="zoom-hint">${ICONS.zoom} Zoom</span>
        </button>`;
    } else {
      mediaHtml = `
        <div class="pub-plate" aria-hidden="true">
          <span class="pub-plate-venue">${escapeHtml(pub.placeholderVenue || pub.venueShort)}</span>
          <span class="pub-plate-tag">${escapeHtml(pub.placeholderTag || "")}</span>
        </div>`;
    }

    const titleHtml = pub.links && pub.links.pdf
      ? `<a href="${escapeHtml(pub.links.pdf)}" target="_blank" rel="noopener noreferrer">${escapeHtml(pub.title)}</a>`
      : escapeHtml(pub.title);

    const metricHtml = pub.metric
      ? `<span class="badge-metric">${escapeHtml(pub.metric)}</span>`
      : "";

    const highlightHtml = pub.highlight
      ? `<span class="badge-highlight">${escapeHtml(pub.highlight)}</span>`
      : "";

    const actionItems = [];
    if (pub.links && pub.links.pdf) {
      actionItems.push(
        `<a class="action-chip" href="${escapeHtml(pub.links.pdf)}" target="_blank" rel="noopener noreferrer">${ICONS.pdf}<span>Paper</span></a>`
      );
    }
    if (pub.links && pub.links.supp) {
      actionItems.push(
        `<a class="action-chip" href="${escapeHtml(pub.links.supp)}" target="_blank" rel="noopener noreferrer">${ICONS.supp}<span>Supp</span></a>`
      );
    }
    if (pub.links && pub.links.code) {
      actionItems.push(
        `<a class="action-chip" href="${escapeHtml(pub.links.code)}" target="_blank" rel="noopener noreferrer">${ICONS.code}<span>Code</span></a>`
      );
    }
    if (pub.bibtex) {
      actionItems.push(
        `<button type="button" class="action-chip bibtex-toggle" aria-expanded="false" aria-controls="bib-${escapeHtml(pub.id)}">${ICONS.bibtex}<span>BibTeX</span></button>`
      );
    }

    const bibtexDrawerHtml = pub.bibtex
      ? `<div class="bibtex-drawer" id="bib-${escapeHtml(pub.id)}" hidden>
           <div class="bibtex-bar">
             <span class="bibtex-label">BibTeX · Google Scholar Format</span>
             <button type="button" class="copy-bib-btn" data-bib-id="${escapeHtml(pub.id)}">${ICONS.copy}<span>Copy</span></button>
           </div>
           <pre class="bibtex-code"><code>${escapeHtml(pub.bibtex)}</code></pre>
         </div>`
      : "";

    article.innerHTML = `
      <div class="pub-media">${mediaHtml}</div>
      <div class="pub-body">
        <h3 class="pub-title">${titleHtml}</h3>
        <p class="pub-authors">${formatAuthors(pub.authors)}</p>
        <div class="pub-venue-row">
          <span class="venue-name">${escapeHtml(pub.venueShort)}</span>
          ${pub.venueDetail ? `<span class="venue-pages">${escapeHtml(pub.venueDetail)}</span>` : ""}
          ${metricHtml}
          ${highlightHtml}
        </div>
        <div class="pub-actions">${actionItems.join("")}</div>
        ${bibtexDrawerHtml}
      </div>
    `;

    return article;
  }

  function renderPublications() {
    const listEl = document.getElementById("publications-list");
    const filterEl = document.getElementById("pub-year-filters");
    if (!listEl || typeof SELECTED_PUBLICATIONS === "undefined") return;

    const fragment = document.createDocumentFragment();
    const filterDefs = [];

    PUB_GROUPS.forEach((group, groupIdx) => {
      const items = SELECTED_PUBLICATIONS.filter(group.match);
      if (!items.length) return;
      filterDefs.push({ key: group.key, label: group.label, count: items.length });

      const section = document.createElement("div");
      section.className = "pub-year-group";
      section.dataset.yearGroup = group.key;
      if (groupIdx !== 0) {
        section.hidden = true;
      }

      const groupList = document.createElement("div");
      groupList.className = "pub-list";
      items.forEach((pub) => groupList.appendChild(createPubCard(pub)));

      section.appendChild(groupList);
      fragment.appendChild(section);
    });

    listEl.appendChild(fragment);

    if (filterEl) {
      filterEl.innerHTML = filterDefs
        .map(
          (f, idx) =>
            `<button type="button" class="year-filter-btn${idx === 0 ? " active" : ""}" data-year-filter="${f.key}" aria-pressed="${idx === 0}">
              <span>${escapeHtml(f.label)}</span>
            </button>`
        )
        .join("");

      filterEl.addEventListener("click", (e) => {
        const btn = e.target.closest(".year-filter-btn");
        if (!btn) return;
        const selected = btn.dataset.yearFilter;

        filterEl.querySelectorAll(".year-filter-btn").forEach((b) => {
          const isActive = b === btn;
          b.classList.toggle("active", isActive);
          b.setAttribute("aria-pressed", String(isActive));
        });

        listEl.querySelectorAll(".pub-year-group").forEach((grp) => {
          const isMatch = grp.dataset.yearGroup === selected;
          grp.hidden = !isMatch;
          grp.classList.toggle("active", isMatch);
        });
      });
    }
  }

  // Clipboard helper with graceful fallback
  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  }

  function setupPublicationInteractions() {
    const listEl = document.getElementById("publications-list");
    if (!listEl) return;

    listEl.addEventListener("click", async (e) => {
      // 1. Toggle BibTeX drawer
      const bibBtn = e.target.closest(".bibtex-toggle");
      if (bibBtn) {
        const targetId = bibBtn.getAttribute("aria-controls");
        const drawer = document.getElementById(targetId);
        if (!drawer) return;
        const willOpen = drawer.hidden;
        drawer.hidden = !willOpen;
        bibBtn.setAttribute("aria-expanded", String(willOpen));
        return;
      }

      // 2. Copy BibTeX button
      const copyBtn = e.target.closest(".copy-bib-btn");
      if (copyBtn) {
        const pubId = copyBtn.getAttribute("data-bib-id");
        const pub = SELECTED_PUBLICATIONS.find((p) => p.id === pubId);
        if (!pub || !pub.bibtex) return;
        try {
          await copyText(pub.bibtex);
          copyBtn.innerHTML = `${ICONS.check}<span>Copied</span>`;
          setTimeout(() => {
            copyBtn.innerHTML = `${ICONS.copy}<span>Copy</span>`;
          }, 1800);
        } catch (_) {
          // Ignore clipboard errors silently
        }
        return;
      }

      // 3. Lightbox open on figure click
      const thumbBtn = e.target.closest(".pub-thumb-btn");
      if (thumbBtn) {
        const idx = Number(thumbBtn.getAttribute("data-zoom-index"));
        if (!Number.isNaN(idx)) {
          openLightbox(idx);
        }
      }
    });
  }

  // =========================================================================
  // Lightbox Controller
  // =========================================================================
  let currentZoomIdx = 0;
  let lastFocusedEl = null;

  const lightbox = document.getElementById("lightbox");
  const lbStage = document.querySelector(".lightbox-stage");
  const lbImg = document.getElementById("lightbox-img");
  const lbTitle = document.getElementById("lightbox-title");
  const lbVenue = document.getElementById("lightbox-venue");
  const lbClose = document.getElementById("lightbox-close");
  const lbPrev = document.getElementById("lightbox-prev");
  const lbNext = document.getElementById("lightbox-next");
  const lbZoom = document.getElementById("lightbox-zoom");

  function setLightboxZoom(zoomed) {
    if (!lbStage) return;
    lbStage.classList.toggle("zoomed", zoomed);
    if (lbZoom) lbZoom.setAttribute("aria-pressed", String(zoomed));
    if (!zoomed) {
      lbStage.scrollTop = 0;
      lbStage.scrollLeft = 0;
    }
  }

  function renderLightboxSlide(index) {
    if (!zoomablePubs.length) return;
    setLightboxZoom(false);
    currentZoomIdx = (index + zoomablePubs.length) % zoomablePubs.length;
    const pub = zoomablePubs[currentZoomIdx];
    lbImg.src = pub.image;
    lbImg.alt = `Full-resolution overview figure of ${pub.title}`;
    lbTitle.textContent = pub.title;
    lbVenue.textContent = `${pub.venueShort}${pub.venueDetail ? " · " + pub.venueDetail : ""} (${currentZoomIdx + 1} / ${zoomablePubs.length})`;
  }

  function openLightbox(index) {
    if (!lightbox) return;
    lastFocusedEl = document.activeElement;
    renderLightboxSlide(index);
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains("open")) return;
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  function setupLightbox() {
    if (!lightbox) return;

    lbClose?.addEventListener("click", closeLightbox);
    lbPrev?.addEventListener("click", () => renderLightboxSlide(currentZoomIdx - 1));
    lbNext?.addEventListener("click", () => renderLightboxSlide(currentZoomIdx + 1));
    lbZoom?.addEventListener("click", () => setLightboxZoom(!lbStage.classList.contains("zoomed")));
    lbImg?.addEventListener("click", () => setLightboxZoom(!lbStage.classList.contains("zoomed")));

    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener("keydown", (e) => {
      if (!lightbox.classList.contains("open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") renderLightboxSlide(currentZoomIdx - 1);
      if (e.key === "ArrowRight") renderLightboxSlide(currentZoomIdx + 1);
    });
  }

  // =========================================================================
  // Email Copy Helper
  // =========================================================================
  function setupEmailCopy() {
    const btn = document.getElementById("copy-email-btn");
    if (!btn) return;
    btn.addEventListener("click", async () => {
      try {
        await copyText("malone94319@gmail.com");
        btn.textContent = "Copied";
        btn.classList.add("copied");
        setTimeout(() => {
          btn.textContent = "Copy";
          btn.classList.remove("copied");
        }, 1800);
      } catch (_) {
        // Ignore clipboard error
      }
    });
  }

  // =========================================================================
  // Tab-Based Top Navigation & Mobile Menu (Default = About incl. Recent News)
  // =========================================================================
  let resyncPortraitFn = null;

  function setupNavigation() {
    const nav = document.getElementById("site-nav");
    const toggle = document.getElementById("nav-toggle");
    const triggers = Array.from(document.querySelectorAll("[data-tab-target]"));
    const navLinks = Array.from(document.querySelectorAll(".nav-link[data-tab-target]"));
    const panels = Array.from(document.querySelectorAll(".tab-panel[data-tab]"));
    const validTabs = new Set(panels.map((p) => p.dataset.tab));

    function activateTab(tabName, options = {}) {
      const target = validTabs.has(tabName) ? tabName : "home";
      const { scrollTop = true, updateHash = true } = options;

      panels.forEach((panel) => {
        const isMatch = panel.dataset.tab === target;
        panel.hidden = !isMatch;
        panel.classList.toggle("active", isMatch);
      });

      navLinks.forEach((link) => {
        const isMatch = link.dataset.tabTarget === target;
        link.classList.toggle("active", isMatch);
        link.setAttribute("aria-selected", String(isMatch));
      });

      if (updateHash && window.location.hash !== `#${target}`) {
        try {
          history.replaceState(null, "", `#${target}`);
        } catch (_) {
          // Fallback silently on restricted origins
        }
      }

      if (scrollTop) {
        window.scrollTo({ top: 0, behavior: "instant" });
      }

      if (target === "home" && typeof resyncPortraitFn === "function") {
        requestAnimationFrame(resyncPortraitFn);
      }
    }

    triggers.forEach((el) => {
      el.addEventListener("click", (e) => {
        const target = el.dataset.tabTarget;
        if (!target) return;
        e.preventDefault();
        activateTab(target, { scrollTop: true, updateHash: true });
        if (nav && toggle) {
          nav.classList.remove("open");
          toggle.setAttribute("aria-expanded", "false");
        }
      });
    });

    if (toggle && nav) {
      toggle.addEventListener("click", () => {
        const isOpen = nav.classList.toggle("open");
        toggle.setAttribute("aria-expanded", String(isOpen));
      });
    }

    function tabFromHash() {
      const raw = (window.location.hash || "").replace(/^#/, "").toLowerCase();
      if (raw === "about" || raw === "news" || raw === "top" || !raw) return "home";
      return validTabs.has(raw) ? raw : "home";
    }

    window.addEventListener("hashchange", () => {
      activateTab(tabFromHash(), { scrollTop: true, updateHash: false });
    });

    const backTopBtn = document.getElementById("back-to-top-btn");
    if (backTopBtn) {
      backTopBtn.addEventListener("click", (e) => {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    activateTab(tabFromHash(), { scrollTop: false, updateHash: false });
  }

  // =========================================================================
  // Collapsible + Scrollable List Toggle (shared by Recent News & Honors)
  // =========================================================================
  function setupExpandableList(btnId, scrollId, extraSelector, unitLabel) {
    const btn = document.getElementById(btnId);
    const scrollBox = document.getElementById(scrollId);
    if (!btn || !scrollBox) return;

    const extras = Array.from(scrollBox.querySelectorAll(extraSelector));
    const label = btn.querySelector(".news-more-label");
    if (!extras.length) {
      btn.parentElement.hidden = true;
      return;
    }

    const collapsedText = `More (${extras.length} earlier ${unitLabel})`;

    btn.addEventListener("click", () => {
      const willExpand = btn.getAttribute("aria-expanded") !== "true";
      extras.forEach((row) => {
        row.hidden = !willExpand;
      });
      scrollBox.classList.toggle("expanded", willExpand);
      btn.setAttribute("aria-expanded", String(willExpand));
      if (label) {
        label.textContent = willExpand ? "Show less" : collapsedText;
        styleInlineNumerals(label);
      }
      if (!willExpand) {
        scrollBox.scrollTop = 0;
      }
    });
  }

  function setupNewsToggle() {
    setupExpandableList("news-more-btn", "news-scroll", ".news-extra", "updates");
  }

  // =========================================================================
  // Portrait Height Sync (matches left intro block on desktop)
  // =========================================================================
  function setupPortraitSync() {
    const intro = document.querySelector(".hero-intro");
    const frame = document.querySelector(".portrait-frame");
    if (!intro || !frame) return;

    function sync() {
      if (window.innerWidth <= 860) {
        frame.style.height = "";
        frame.style.width = "";
        return;
      }
      const h = Math.round(intro.getBoundingClientRect().height);
      if (h > 80) {
        const w = Math.round(h * 0.88);
        frame.style.height = `${h}px`;
        frame.style.width = `${w}px`;
      }
    }

    resyncPortraitFn = sync;
    sync();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(sync);
    }
    window.addEventListener("resize", sync, { passive: true });
    if (typeof ResizeObserver !== "undefined") {
      new ResizeObserver(sync).observe(intro);
    }
  }

  // =========================================================================
  // Dynamic Google Scholar Stats Loader (reads data/scholar.json synced via GitHub Actions)
  // =========================================================================
  async function loadScholarStats() {
    const citeEl = document.getElementById("scholar-citations");
    const hEl = document.getElementById("scholar-hindex");
    const cellEl = document.getElementById("scholar-metric-cell");
    if (!citeEl || !hEl) return;

    try {
      const resp = await fetch("data/scholar.json", { cache: "no-cache" });
      if (!resp.ok) return;
      const data = await resp.json();

      if (data.citations_display) {
        citeEl.textContent = data.citations_display;
      } else if (typeof data.citations === "number") {
        citeEl.textContent = data.citations.toLocaleString("en-US");
      }

      if (typeof data.h_index === "number") {
        hEl.textContent = `h-index of ${data.h_index}`;
        styleInlineNumerals(hEl);
      }

      if (cellEl && data.updated_at) {
        cellEl.title = `Auto-synced from Google Scholar (${data.updated_at})`;
      }
    } catch (_) {
      // Gracefully keep static HTML fallback (e.g. when opened directly via file://)
    }
  }

  // =========================================================================
  // Uniform Editorial Serif Numerals (matches Newsreader metric-value style)
  // =========================================================================
  function styleInlineNumerals(root) {
    if (!root) return;
    const SKIP_SELECTOR = "script, style, pre, code, .bibtex-drawer, .email-main, .brand-mark, .metric-value, .news-date, .honor-year, .venue-name, .venue-pages, .pub-year-title, .year-filter-btn, .globe-kpi-val, .interests-summary, .hero-name, .hero-affiliation, .section-title, .serif-num, #busuanzi_value_site_pv, #busuanzi_value_site_uv";
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    let node;
    while ((node = walker.nextNode())) {
      if (!/\d/.test(node.nodeValue)) continue;
      const parent = node.parentElement;
      if (!parent || parent.closest(SKIP_SELECTOR)) continue;
      textNodes.push(node);
    }

    const numRe = /(\d[\d,.\u2013\-+%]*)/g;
    textNodes.forEach((tn) => {
      const val = tn.nodeValue;
      numRe.lastIndex = 0;
      if (!numRe.test(val)) return;
      numRe.lastIndex = 0;

      const frag = document.createDocumentFragment();
      let lastIdx = 0;
      let match;
      while ((match = numRe.exec(val)) !== null) {
        if (match.index > lastIdx) {
          frag.appendChild(document.createTextNode(val.slice(lastIdx, match.index)));
        }
        const span = document.createElement("span");
        span.className = "serif-num";
        span.textContent = match[0];
        frag.appendChild(span);
        lastIdx = match.index + match[0].length;
      }
      if (lastIdx < val.length) {
        frag.appendChild(document.createTextNode(val.slice(lastIdx)));
      }
      tn.parentNode.replaceChild(frag, tn);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderPublications();
    setupPublicationInteractions();
    setupLightbox();
    setupEmailCopy();
    setupNewsToggle();
    setupPortraitSync();
    loadScholarStats();
    setupNavigation();
    styleInlineNumerals(document.body);
  });
})();
