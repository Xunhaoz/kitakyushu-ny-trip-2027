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
      label: "時間尺總覽版",
      hash: "#a",
      baseDir: "./edition-a/",
      entry: "./edition-a/index.html",
      pathHint: "/edition-a/",
    },
    b: {
      title: "寫真 Bento 版 · 北九州跨年旅 2026–27",
      label: "寫真 Bento 版",
      hash: "#b",
      baseDir: "./edition-b/",
      entry: "./edition-b/index.html",
      pathHint: "/edition-b/",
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

  const frameState = {
    a: { status: "idle", pollId: 0, slowId: 0, timeoutId: 0, lastHash: "", bound: false },
    b: { status: "idle", pollId: 0, slowId: 0, timeoutId: 0, lastHash: "", bound: false },
  };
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

  function clearFrameTimers(key) {
    const st = frameState[key];
    if (!st) return;
    if (st.pollId) {
      window.clearInterval(st.pollId);
      st.pollId = 0;
    }
    if (st.slowId) {
      window.clearTimeout(st.slowId);
      st.slowId = 0;
    }
    if (st.timeoutId) {
      window.clearTimeout(st.timeoutId);
      st.timeoutId = 0;
    }
  }

  function setLoaderUI(key, mode, message) {
    const loader = loaders[key];
    if (!loader) return;
    const textEl = loader.querySelector(".frame-loader__text");
    const actionsEl = loader.querySelector(".frame-loader__actions");
    if (textEl && message) textEl.textContent = message;

    if (mode === "done") {
      loader.classList.add("is-done");
      loader.classList.remove("is-error");
      if (actionsEl) actionsEl.hidden = true;
    } else if (mode === "loading") {
      loader.classList.remove("is-done", "is-error");
      if (actionsEl) actionsEl.hidden = true;
    } else if (mode === "slow") {
      loader.classList.remove("is-done", "is-error");
      if (actionsEl) actionsEl.hidden = false;
    } else if (mode === "error") {
      loader.classList.remove("is-done");
      loader.classList.add("is-error");
      if (actionsEl) actionsEl.hidden = false;
    }
  }

  function isFrameContentReady(key) {
    const iframe = frames[key];
    const meta = EDITION_META[key];
    if (!iframe || !meta) return false;
    try {
      const doc = iframe.contentDocument;
      if (!doc || !doc.location) return false;
      const href = doc.location.href || "";
      if (!href || href === "about:blank" || !href.includes(meta.pathHint)) {
        return false;
      }
      if (key === "b") {
        const root = doc.getElementById("root");
        return Boolean(root && root.childElementCount > 0);
      }
      return (
        doc.readyState === "complete" ||
        (doc.readyState === "interactive" && Boolean(doc.body && doc.body.childElementCount > 0))
      );
    } catch {
      return false;
    }
  }

  function markFrameReady(key) {
    const st = frameState[key];
    if (!st || st.status === "ready") return;
    st.status = "ready";
    clearFrameTimers(key);
    setLoaderUI(key, "done");
    updateFullscreenHref();
  }

  function markFrameError(key, message) {
    const st = frameState[key];
    if (!st || st.status === "ready") return;
    st.status = "error";
    clearFrameTimers(key);
    setLoaderUI(key, "error", message || "載入失敗，請重試或直接開啟");
  }

  function bindFrameEvents(key) {
    const st = frameState[key];
    const iframe = frames[key];
    const meta = EDITION_META[key];
    if (!st || !iframe || !meta || st.bound) return;
    st.bound = true;

    iframe.addEventListener("load", () => {
      // Ignore stray about:blank load events before the target edition URL is active
      try {
        const href = iframe.contentWindow?.location?.href || "";
        if (!href || href === "about:blank" || !href.includes(meta.pathHint)) {
          return;
        }
      } catch {
        // Cross-origin fallback: proceed to hide loader
      }
      if (st.status === "loading" || st.status === "error") {
        markFrameReady(key);
      } else {
        updateFullscreenHref();
      }
    });

    iframe.addEventListener("error", () => {
      if (st.status === "loading") {
        markFrameError(key, `${meta.label}載入失敗，請重試或直接開啟`);
      }
    });
  }

  function loadFrame(key, targetHash, forceReload = false) {
    const iframe = frames[key];
    const meta = EDITION_META[key];
    const st = frameState[key];
    if (!iframe || !meta || !st) return;

    bindFrameEvents(key);
    clearFrameTimers(key);

    st.status = "loading";
    st.lastHash = targetHash || "";
    setLoaderUI(key, "loading", `載入${meta.label}…`);

    const cacheBust = forceReload ? `?r=${Date.now()}` : "";
    iframe.src = `${meta.entry}${cacheBust}${st.lastHash}`;

    // Hide loader as soon as same-origin app renders (don't wait on slow external fonts/subresources)
    st.pollId = window.setInterval(() => {
      if (isFrameContentReady(key)) {
        markFrameReady(key);
      }
    }, 150);

    // Surface retry/direct-open controls if network is slow (e.g., weak mobile 4G)
    st.slowId = window.setTimeout(() => {
      if (st.status === "loading") {
        setLoaderUI(key, "slow", `網路較慢，仍在載入${meta.label}…`);
      }
    }, 7000);

    // Stop spinner and invite retry if iframe fails to settle after 20s
    st.timeoutId = window.setTimeout(() => {
      if (st.status === "loading") {
        markFrameError(key, `${meta.label}載入逾時，請重試或直接開啟`);
      }
    }, 20000);
  }

  function ensureFrameMounted(key, forwardHash) {
    const iframe = frames[key];
    const meta = EDITION_META[key];
    const st = frameState[key];
    if (!iframe || !meta || !st) return;

    const targetHash = forwardHash || "";

    if (st.status === "idle" || st.status === "error") {
      loadFrame(key, targetHash, st.status === "error");
      return;
    }

    if (st.status === "loading") {
      if (isFrameContentReady(key)) {
        markFrameReady(key);
      }
      return;
    }

    // Already ready: keep state preserved unless an explicit deep-link hash was requested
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
      loadFrame(key, targetHash, false);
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

  // Retry buttons inside slow/timed-out iframe loaders
  document.querySelectorAll("[data-retry-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetTab = btn.getAttribute("data-retry-tab");
      if (targetTab && frameState[targetTab]) {
        loadFrame(targetTab, frameState[targetTab].lastHash || "", true);
      }
    });
  });

  // Recover if mobile browser resumed from background/bfcache while a frame finished or stalled
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible") return;
    if (activeTab !== "home" && frameState[activeTab]) {
      const st = frameState[activeTab];
      if (st.status === "loading" && isFrameContentReady(activeTab)) {
        markFrameReady(activeTab);
      }
    }
  });

  // Browser Back / Forward support
  window.addEventListener("hashchange", syncFromHash);

  // Initial route
  syncFromHash();
})();
