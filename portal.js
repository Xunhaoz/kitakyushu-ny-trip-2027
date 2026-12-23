(() => {
  "use strict";

  const EDITION_META = {
    home: {
      title: "北九州跨年旅 · 2026–27 雙版本導覽",
      hash: "#home",
      baseDir: null,
    },
    a: {
      title: "時間尺總覽版 · 北九州跨年旅 2026–27",
      hash: "#a",
      baseDir: "./edition-a/",
      entry: "./edition-a/index.html",
    },
    b: {
      title: "寫真 Bento 版 · 北九州跨年旅 2026–27",
      hash: "#b",
      baseDir: "./edition-b/",
      entry: "./edition-b/index.html",
    },
  };

  const tabButtons = {
    home: document.getElementById("tab-home"),
    a: document.getElementById("tab-a"),
    b: document.getElementById("tab-b"),
  };

  const panels = {
    home: document.getElementById("panel-home"),
    a: document.getElementById("panel-a"),
    b: document.getElementById("panel-b"),
  };

  const frames = {
    a: document.getElementById("frame-a"),
    b: document.getElementById("frame-b"),
  };

  const loaders = {
    a: document.getElementById("loader-a"),
    b: document.getElementById("loader-b"),
  };

  const fullscreenLink = document.getElementById("fullscreenLink");
  const brandLink = document.getElementById("brandLink");
  const tabOrder = ["home", "a", "b"];

  const mounted = { a: false, b: false };
  let activeTab = "home";

  /**
   * Parse window.location.hash into { tab: "home"|"a"|"b", forwardHash: string }.
   * Translates shorthand deep links (#day-7, #alerts, #tickets) into edition-a's
   * URLSearchParams hash format (#view=day&day=7, #view=alerts, #view=tickets),
   * while forwarding #share=... directly to edition-b and legacy #view=.../#day=...
   * bookmarks directly to edition-a.
   */
  function parseRoute(rawHash) {
    const clean = (rawHash || "").replace(/^#/, "").trim();
    if (!clean || clean === "home") {
      return { tab: "home", forwardHash: "" };
    }

    const lower = clean.toLowerCase();

    if (lower === "a" || lower === "timeline") {
      return { tab: "a", forwardHash: "" };
    }

    if (lower === "b" || lower === "bento") {
      return { tab: "b", forwardHash: "" };
    }

    // Edition B share payload deep link (#share=...)
    if (clean.startsWith("share=")) {
      return { tab: "b", forwardHash: "#" + clean };
    }

    // Edition A shorthand deep links (#day-1..#day-12, #alerts, #tickets)
    const dayMatch = lower.match(/^day-(\d{1,2})$/);
    if (dayMatch) {
      const dayNum = Number(dayMatch[1]);
      if (dayNum >= 1 && dayNum <= 12) {
        return { tab: "a", forwardHash: `#view=day&day=${dayNum}` };
      }
      return { tab: "a", forwardHash: `#${clean}` };
    }

    if (lower.startsWith("day-")) {
      return { tab: "a", forwardHash: `#${clean}` };
    }

    if (lower === "alerts" || lower.startsWith("alerts")) {
      return { tab: "a", forwardHash: "#view=alerts" };
    }

    if (lower === "tickets" || lower.startsWith("tickets")) {
      return { tab: "a", forwardHash: "#view=tickets" };
    }

    // Legacy edition-a query-style hashes (#view=day&day=7, #tab=alerts, #day=3)
    if (/^(view|tab|day|fav)=/i.test(clean)) {
      return { tab: "a", forwardHash: `#${clean}` };
    }

    return { tab: "home", forwardHash: "" };
  }

  function ensureFrameMounted(key, forwardHash) {
    const iframe = frames[key];
    const loader = loaders[key];
    const meta = EDITION_META[key];
    if (!iframe || !meta) return;

    const targetHash = forwardHash || "";

    if (!mounted[key]) {
      mounted[key] = true;
      iframe.addEventListener(
        "load",
        () => {
          if (loader) loader.classList.add("is-done");
          updateFullscreenHref();
        },
        { once: true }
      );
      iframe.src = `${meta.entry}${targetHash}`;
      return;
    }

    // Already mounted: keep state preserved unless an explicit deep-link hash was requested
    if (targetHash) {
      try {
        if (iframe.contentWindow && iframe.contentWindow.location) {
          if (iframe.contentWindow.location.hash !== targetHash) {
            iframe.contentWindow.location.hash = targetHash;
            // edition-b parses #share= on mount, so reload it when a new share payload arrives
            if (key === "b" && targetHash.startsWith("#share=")) {
              iframe.contentWindow.location.reload();
            }
          }
          return;
        }
      } catch {
        // Fallback if location cannot be accessed
      }
      iframe.src = `${meta.entry}${targetHash}`;
    }
  }

  function updateFullscreenHref() {
    if (!fullscreenLink) return;
    if (activeTab === "home") {
      fullscreenLink.hidden = true;
      return;
    }

    const meta = EDITION_META[activeTab];
    const iframe = frames[activeTab];
    let suffix = "";
    try {
      const iframeHash = iframe?.contentWindow?.location?.hash || "";
      if (iframeHash && iframeHash !== "#") suffix = iframeHash;
    } catch {
      // ignore cross-origin restrictions if any
    }

    fullscreenLink.href = `${meta.baseDir}${suffix}`;
    fullscreenLink.hidden = false;
  }

  function activateTab(tab, options = {}) {
    const { forwardHash = "", updateHash = false } = options;
    const nextTab = tabOrder.includes(tab) ? tab : "home";
    activeTab = nextTab;

    // Toggle outer viewport lock for zero double-scrollbars inside iframes
    const inFrame = nextTab !== "home";
    document.documentElement.classList.toggle("is-tab-active", inFrame);
    document.body.classList.toggle("is-tab-active", inFrame);

    // Update tabs & panels
    for (const key of tabOrder) {
      const isCurrent = key === nextTab;
      const btn = tabButtons[key];
      const panel = panels[key];
      if (btn) {
        btn.classList.toggle("is-active", isCurrent);
        btn.setAttribute("aria-selected", String(isCurrent));
        btn.tabIndex = isCurrent ? 0 : -1;
      }
      if (panel) {
        if (key === "home") {
          panel.hidden = !isCurrent;
        } else {
          // Keep mounted iframes in layout (visibility/inert) so Chromium/Safari never resets scrollY
          panel.classList.toggle("is-inactive", !isCurrent);
          panel.setAttribute("aria-hidden", String(!isCurrent));
          panel.inert = !isCurrent;
        }
      }
    }

    if (inFrame) {
      ensureFrameMounted(nextTab, forwardHash);
    }

    document.title = EDITION_META[nextTab].title;
    updateFullscreenHref();

    if (updateHash) {
      const desired = EDITION_META[nextTab].hash;
      if (window.location.hash !== desired) {
        window.location.hash = desired;
      }
    }
  }

  function syncFromHash() {
    const route = parseRoute(window.location.hash);
    activateTab(route.tab, {
      forwardHash: route.forwardHash,
      updateHash: false,
    });
  }

  // Tab button clicks
  for (const key of tabOrder) {
    const btn = tabButtons[key];
    if (!btn) continue;
    btn.addEventListener("click", () => {
      activateTab(key, { updateHash: true });
    });

    // Arrow key navigation for ARIA tablist
    btn.addEventListener("keydown", (event) => {
      const idx = tabOrder.indexOf(key);
      if (event.key === "ArrowRight") {
        event.preventDefault();
        const nextKey = tabOrder[(idx + 1) % tabOrder.length];
        tabButtons[nextKey]?.focus();
        activateTab(nextKey, { updateHash: true });
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        const prevKey = tabOrder[(idx - 1 + tabOrder.length) % tabOrder.length];
        tabButtons[prevKey]?.focus();
        activateTab(prevKey, { updateHash: true });
      } else if (event.key === "Home") {
        event.preventDefault();
        tabButtons.home?.focus();
        activateTab("home", { updateHash: true });
      } else if (event.key === "End") {
        event.preventDefault();
        tabButtons.b?.focus();
        activateTab("b", { updateHash: true });
      }
    });
  }

  // Home visual choice cards
  document.querySelectorAll("[data-open-tab]").forEach((card) => {
    card.addEventListener("click", (event) => {
      // Allow Cmd/Ctrl/Shift/middle-click to open in new tab naturally
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
        return;
      }
      event.preventDefault();
      const targetTab = card.getAttribute("data-open-tab");
      if (targetTab) {
        activateTab(targetTab, { updateHash: true });
      }
    });
  });

  // Brand link returns Home
  if (brandLink) {
    brandLink.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
        return;
      }
      event.preventDefault();
      activateTab("home", { updateHash: true });
    });
  }

  // Refresh fullscreen href right before user opens it so current iframe hash is preserved
  if (fullscreenLink) {
    fullscreenLink.addEventListener("pointerenter", updateFullscreenHref);
    fullscreenLink.addEventListener("focus", updateFullscreenHref);
    fullscreenLink.addEventListener("click", updateFullscreenHref);
  }

  // Escape on outer portal returns to Home (does not fire when focus is inside iframe modals)
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && activeTab !== "home") {
      activateTab("home", { updateHash: true });
    }
  });

  // Browser Back / Forward support
  window.addEventListener("hashchange", syncFromHash);

  // Initial route
  syncFromHash();
})();
