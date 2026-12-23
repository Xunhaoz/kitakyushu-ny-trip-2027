(() => {
  "use strict";

  const FAV_KEY = "kitakyushu_trip_favs_2026";
  const HERO_FALLBACK = "./images/bg_kanmon.jpg";

  // Day-by-day concise visual metadata (date, emoji, ≤4 char name, region theme, primary .jpg, fallback .jpg, optional short badge)
  const DAY_META = {
    1:  { md: "12/26", emoji: "🛬", label: "抵達",   theme: "kanmon", img: "./images/day01_arrival.jpg",   fb: "./images/hero_kitakyushu.jpg",  tag: "出發" },
    2:  { md: "12/27", emoji: "🚣", label: "柳川",   theme: "hakata", img: "./images/day02_yanagawa.jpg",  fb: "./images/fukuoka_winter.jpg",   tag: "" },
    3:  { md: "12/28", emoji: "💻", label: "博多",   theme: "hakata", img: "./images/day03_wfa.jpg",       fb: "./images/fukuoka_winter.jpg",   tag: "搬家" },
    4:  { md: "12/29", emoji: "☕", label: "藥院",   theme: "hakata", img: "./images/day03_wfa.jpg",       fb: "./images/fukuoka_winter.jpg",   tag: "" },
    5:  { md: "12/30", emoji: "🍵", label: "赤坂",   theme: "hakata", img: "./images/day03_wfa.jpg",       fb: "./images/fukuoka_winter.jpg",   tag: "" },
    6:  { md: "12/31", emoji: "🏮", label: "除夕",   theme: "hakata", img: "./images/day06_omisoka.jpg",   fb: "./images/fukuoka_winter.jpg",   tag: "除夕", tagAlert: true },
    7:  { md: "1/1",   emoji: "⛩️", label: "高千穗", theme: "yufuin", img: "./images/day07_takachiho.jpg", fb: "./images/fukuoka_winter.jpg",   tag: "元旦", tagAlert: true },
    8:  { md: "1/2",   emoji: "🛍️", label: "初賣",   theme: "hakata", img: "./images/day08_hatsuuri.jpg",  fb: "./images/fukuoka_winter.jpg",   tag: "初賣", tagAlert: true },
    9:  { md: "1/3",   emoji: "♨️", label: "由布院", theme: "yufuin", img: "./images/day09_yufuin.jpg",    fb: "./images/yufuin_mist.jpg",      tag: "溫泉" },
    10: { md: "1/4",   emoji: "🏯", label: "小倉",   theme: "mojiko", img: "./images/day10_kokura.jpg",    fb: "./images/mojiko_twilight.jpg",  tag: "" },
    11: { md: "1/5",   emoji: "🚢", label: "門司港", theme: "mojiko", img: "./images/day11_mojiko.jpg",    fb: "./images/mojiko_twilight.jpg",  tag: "避雷", tagAlert: true },
    12: { md: "1/6",   emoji: "🛫", label: "返台",   theme: "kanmon", img: "./images/day12_departure.jpg", fb: "./images/hero_kitakyushu.jpg",  tag: "返台", tagAlert: true }
  };

  // Keyword -> curated illustration image mapper (checks name_zh + category)
  const SPOT_IMAGE_RULES = [
    [/星悅|7G800|抵達/, "./images/day01_arrival.jpg", "./images/hero_kitakyushu.jpg"],
    [/7G801|晚間餐飲|KKJ.*避雷/, "./images/day12_departure.jpg", "./images/hero_kitakyushu.jpg"],
    [/KKJ\s*→|由布院之森|由布院站\s*→\s*大分|柳川沖端|藤崎\s*→\s*天神/, "./images/spot_train.jpg", "./images/hero_kitakyushu.jpg"],
    [/大濠|& LOCALS|FUK COFFEE Parks|福岡市美術館/, "./images/spot_ohori.jpg", "./images/fukuoka_winter.jpg"],
    [/太宰府/, "./images/spot_dazaifu.jpg", "./images/fukuoka_winter.jpg"],
    [/柳川|松月|本吉屋/, "./images/day02_yanagawa.jpg", "./images/fukuoka_winter.jpg"],
    [/牛腸鍋|もつ鍋|華味鳥|前田屋|おおやま/, "./images/spot_motsunabe.jpg", "./images/fukuoka_winter.jpg"],
    [/拉麵|一幸舍|麵屋兼虎|烏龍麵|葉隱|鉄なべ|屋台/, "./images/spot_ramen.jpg", "./images/fukuoka_winter.jpg"],
    [/天安河原|天岩戶/, "./images/spot_amanoiwato.jpg", "./images/fukuoka_winter.jpg"],
    [/上色見熊野座/, "./images/spot_hatsumode.jpg", "./images/fukuoka_winter.jpg"],
    [/高千穗|高千穗天照/, "./images/day07_takachiho.jpg", "./images/fukuoka_winter.jpg"],
    [/除夜|櫛田|住吉|初詣/, "./images/day06_omisoka.jpg", "./images/fukuoka_winter.jpg"],
    [/初賣|初売|PARCO|岩田屋|AMU Plaza|ONE FUKUOKA|運河城|あるあるCity|リバーウォーク/, "./images/day08_hatsuuri.jpg", "./images/fukuoka_winter.jpg"],
    [/金鱗湖/, "./images/spot_kinrinko.jpg", "./images/yufuin_mist.jpg"],
    [/秀峰館|溫泉/, "./images/spot_ryokan.jpg", "./images/yufuin_mist.jpg"],
    [/皿倉山|展望室/, "./images/spot_sarakura.jpg", "./images/mojiko_twilight.jpg"],
    [/唐戶市場|春帆樓|壽司|旦過|アミュプラザ小倉|平四郎/, "./images/spot_karato.jpg", "./images/mojiko_twilight.jpg"],
    [/小倉城|TOTO|小倉車站飯店/, "./images/day10_kokura.jpg", "./images/mojiko_twilight.jpg"],
    [/門司港|三井|稅關|關門汽船|海底隧道|日清講和|地ビール/, "./images/day11_mojiko.jpg", "./images/mojiko_twilight.jpg"],
    [/COFFEE|CAFÉ|カフェ|FUGLEN|manucoffee|Native|星巴克|蔦屋|茶|Yorozu|DACOMECCA|Milch|B-speak|鞠智|Telato|吉吾|長壽畑|Miffy|可樂餅|花卉村|史努比|橡子/, "./images/day03_wfa.jpg", "./images/fukuoka_winter.jpg"],
    [/入住|退房|搬家/, "./images/day03_wfa.jpg", "./images/fukuoka_winter.jpg"]
  ];

  // Curated ≤6 char spot short names (falls back to automatic smart shortener)
  const SHORT_NAME_OVERRIDES = [
    [/7G800/, "飛抵北九州"],
    [/7G801/, "飛回台灣"],
    [/KKJ\s*→\s*小倉/, "機場進市區"],
    [/TJ'S COFFEE/, "TJ早午餐"],
    [/& LOCALS/, "大濠湖畔茶"],
    [/FUK COFFEE Parks/, "公園咖啡"],
    [/福岡市美術館/, "福岡美術館"],
    [/YOUR NEST/, "藤崎民宿"],
    [/華味鳥/, "博多水炊鍋"],
    [/藤崎\s*→\s*天神/, "去柳川電車"],
    [/松月乘船/, "柳川暖桌船"],
    [/本吉屋/, "元祖鰻魚飯"],
    [/柳川沖端\s*→/, "轉車太宰府"],
    [/太宰府天滿宮/, "太宰府神社"],
    [/星巴克 太宰府/, "隈研吾星巴"],
    [/鳴門/, "野菜捲串燒"],
    [/退房 YOUR NEST/, "搬家寄行李"],
    [/外帶 DACOMECCA/, "買跨年麵包"],
    [/DACOMECCA/, "炭烤麵包店"],
    [/FUGLEN/, "北歐咖啡館"],
    [/葉隱烏龍/, "葉隱烏龍麵"],
    [/REC COFFEE 博多/, "博多REC咖啡"],
    [/REC COFFEE 藥院/, "藥院REC咖啡"],
    [/美野島整套/, "美野島民宿"],
    [/前田屋/, "牛腸鍋名店"],
    [/喜水丸/, "明太子早餐"],
    [/葫蘆壽司/, "葫蘆壽司"],
    [/manucoffee/, "白金咖啡館"],
    [/中洲屋台/, "中洲屋台夜"],
    [/Native Fukuoka/, "美野島咖啡"],
    [/WHITE GLASS/, "玻璃屋咖啡"],
    [/一幸舍/, "豚骨拉麵"],
    [/蔦屋書店/, "六本松星巴"],
    [/Yorozu/, "茶酒小酒吧"],
    [/アクセアカフェ/, "博多工作間"],
    [/兼虎/, "濃厚沾麵"],
    [/運河城/, "博多運河城"],
    [/ONE FUKUOKA/, "天神新商場"],
    [/東長寺/, "除夕鐘初詣"],
    [/LAWSON/, "集合買早餐"],
    [/上色見/, "上色見神社"],
    [/高千穗天照/, "小火車參考"],
    [/高千穗峽/, "高千穗峽谷"],
    [/天岩戶/, "天岩戶神社"],
    [/天安河原/, "天安河原"],
    [/おおやま/, "元旦牛腸鍋"],
    [/AMU Plaza\/博多/, "博多站初賣"],
    [/岩田屋/, "天神百貨逛"],
    [/PARCO/, "PARCO初賣"],
    [/由布院之森/, "由布院特急"],
    [/B-speak/, "瑞士捲蛋糕"],
    [/由布釜飯/, "心・釜飯"],
    [/橡子共和國/, "吉卜力小店"],
    [/Milch/, "半熟起司塔"],
    [/鞠智/, "鞠智銅鑼燒"],
    [/Telato/, "抹茶冰淇淋"],
    [/吉吾/, "中津炸雞"],
    [/長壽畑/, "湯之坪煎餅"],
    [/Miffy/, "米飛兔麵包"],
    [/金賞可樂餅/, "金賞可樂餅"],
    [/花卉村/, "童話花卉村"],
    [/史努比茶屋/, "史努比茶屋"],
    [/秀峰館/, "溫泉旅館"],
    [/金鱗湖/, "金鱗湖晨霧"],
    [/由布院站\s*→/, "轉車去小倉"],
    [/JR九州小倉車站飯店.*原排/, "小倉站飯店"],
    [/退房並免費寄行李/, "小倉寄行李"],
    [/小倉城天守閣/, "小倉城天守"],
    [/小倉城庭園/, "小倉城庭園"],
    [/辻利茶舗/, "辻利抹茶店"],
    [/リバーウォーク/, "河濱商場"],
    [/皿倉山/, "皿倉山夜景"],
    [/鉄なべ/, "鐵鍋一口餃"],
    [/JR 門司港站/, "門司港古站"],
    [/星巴克 門司港/, "古蹟星巴克"],
    [/三井俱樂部/, "三井俱樂部"],
    [/舊門司稅關/, "舊門司稅關"],
    [/關門汽船/, "渡輪去下關"],
    [/唐戶市場/, "唐戶海鮮市"],
    [/春帆樓/, "百年河豚店"],
    [/日清講和/, "日清講和館"],
    [/海底隧道/, "海底人行道"],
    [/懷舊展望室/, "31樓海峽景"],
    [/地ビール工房/, "門司港啤酒"],
    [/TOTO/, "TOTO博物館"],
    [/旦過市場/, "旦過市場"],
    [/あるあるCity/, "小倉動漫樓"],
    [/アミュプラザ小倉/, "小倉站晚餐"],
    [/北九州機場（KKJ）晚間/, "機場晚餐雷"]
  ];

  const NY_LABEL = {
    verified_open: { text: "確認有開", cls: "pill--wfa" },
    holiday_adjusted: { text: "過年調整", cls: "pill--warn" },
    reservation_required: { text: "建議預約", cls: "pill--logistics" },
    closed_warning: { text: "休館警訊", cls: "pill--danger" },
    check_before_go: { text: "再確認", cls: "" }
  };

  const state = {
    trip: null,
    channels: null,
    view: "home", // home | day | alerts | tickets
    activeDay: 1,
    privacyHidden: true,
    favorites: new Set(),
    wfaFilter: "all",
    ytView: "videos",
    chFilter: "all",
    chQuery: "",
    toastTimer: null,
    touchStartX: 0,
    touchStartY: 0
  };

  /* ------------------------------------------------------------------------
     Safe Formatting & Image Fallback Utilities
     ------------------------------------------------------------------------ */
  function esc(v) {
    if (v === null || v === undefined) return "";
    return String(v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatRichText(v) {
    if (v === null || v === undefined) return "";
    return esc(v)
      .replace(/\*\*([^*\n]+?)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`\n]+?)`/g, '<code class="inline-code">$1</code>')
      .replace(/\n/g, "<br>");
  }

  function safeHref(url) {
    if (!url || typeof url !== "string") return "";
    const s = url.trim();
    return /^https?:\/\//i.test(s) || s.startsWith("./") ? s : "";
  }

  function normalizeAssetUrl(p) {
    if (!p || typeof p !== "string") return HERO_FALLBACK;
    const s = p.trim();
    if (s.startsWith("./")) return s;
    if (s.startsWith("/")) return "." + s;
    if (/^https?:\/\//i.test(s)) return s;
    return "./" + s;
  }

  function fbChain(...urls) {
    const uniq = [];
    urls.forEach((u) => {
      const n = u ? normalizeAssetUrl(u) : "";
      if (n && !uniq.includes(n)) uniq.push(n);
    });
    if (!uniq.includes(HERO_FALLBACK)) uniq.push(HERO_FALLBACK);
    return uniq;
  }

  function imgTag(primary, fallbacks, alt, cls, lazy = true) {
    const chain = fbChain(...(Array.isArray(fallbacks) ? fallbacks : [fallbacks]));
    const firstFb = chain.filter((x) => x !== primary);
    return `<img src="${esc(primary)}" data-fb="${esc(firstFb.join("|"))}" alt="${esc(alt)}" class="${esc(cls)}" ${lazy ? 'loading="lazy"' : ""} decoding="async" />`;
  }

  // Global safe image fallback handler (prevents broken images & infinite loops)
  document.addEventListener(
    "error",
    (e) => {
      const el = e.target;
      if (!el || el.tagName !== "IMG") return;
      const list = (el.dataset.fb || "")
        .split("|")
        .map((s) => s.trim())
        .filter(Boolean);
      if (list.length > 0) {
        const next = list.shift();
        el.dataset.fb = list.join("|");
        el.src = next;
      }
    },
    true
  );

  function shortSpotName(rawName) {
    const s = String(rawName || "").trim();
    for (const [re, label] of SHORT_NAME_OVERRIDES) {
      if (re.test(s)) return label;
    }
    const clean = s
      .replace(/[（(].*?[)）]/g, "")
      .replace(/[⚠️🚨🔥｜|].*$/, "")
      .trim();
    return clean.length > 6 ? clean.slice(0, 6) : clean || "景點";
  }

  function shortTime(t) {
    const s = String(t || "").trim();
    const m = s.match(/(\d{1,2}:\d{2})/);
    if (m) return m[1];
    return s.length > 5 ? "彈性" : s || "彈性";
  }

  function sourceBadgeInfo(item) {
    if (item.source === "user") return { icon: "❤️", label: "我的行程", cls: "pill--user" };
    if (item.source === "ai") return { icon: "✨", label: "AI 推薦", cls: "pill--ai" };
    if (item.source === "wfa") return { icon: "💻", label: "WFA 工作", cls: "pill--wfa" };
    const isStay = /住宿|飯店|民宿|入住|退房/.test(`${item.category || ""} ${item.name_zh || ""}`);
    return { icon: isStay ? "🏨" : "🚆", label: isStay ? "住宿" : "交通", cls: "pill--logistics" };
  }

  function hasWarning(item) {
    return Boolean(
      item.ny_status === "closed_warning" ||
        item.ny_status === "holiday_adjusted" ||
        item.timing_conflict ||
        (item.warning_note && /⚠️|🚨|休|公休|停駛|不可能|截止|締切|注意/.test(item.warning_note))
    );
  }

  function getItemImage(item, dayNum) {
    const hay = `${item.name_zh || ""} ${item.category || ""}`;
    for (const [re, jpg, png] of SPOT_IMAGE_RULES) {
      if (re.test(hay)) {
        const dm = DAY_META[dayNum] || DAY_META[1];
        return { src: jpg, fb: [png, dm.fb, HERO_FALLBACK] };
      }
    }
    const dm = DAY_META[dayNum] || DAY_META[1];
    return { src: dm.img, fb: [dm.fb, HERO_FALLBACK] };
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 2400);
  }

  function formatDomain(url) {
    try {
      return new URL(url).hostname.replace(/^www\./, "");
    } catch {
      return "連結";
    }
  }

  /* ------------------------------------------------------------------------
     Favorites & Hash Share State
     ------------------------------------------------------------------------ */
  function loadFavs() {
    try {
      const arr = JSON.parse(localStorage.getItem(FAV_KEY) || "[]");
      if (Array.isArray(arr)) arr.forEach((x) => typeof x === "string" && state.favorites.add(x));
    } catch {
      // ignore
    }
  }

  function saveFavs() {
    try {
      localStorage.setItem(FAV_KEY, JSON.stringify([...state.favorites]));
    } catch {
      // ignore
    }
  }

  function parseHash() {
    const raw = (window.location.hash || "").replace(/^#/, "");
    if (!raw) {
      state.view = "home";
      return;
    }
    const p = new URLSearchParams(raw);
    const v = p.get("view") || p.get("tab");
    if (v === "day" || v === "home" || v === "alerts" || v === "tickets") state.view = v;
    if (v === "radar") state.view = "alerts";
    if (v === "logistics") state.view = "tickets";
    if (v === "itinerary") state.view = "home";
    const d = Number(p.get("day"));
    if (Number.isInteger(d) && d >= 1 && d <= 12) {
      state.activeDay = d;
      if (!v || v === "itinerary") state.view = p.has("day") && v !== "home" && v !== "alerts" && v !== "tickets" ? "day" : state.view;
    }
    const fav = p.get("fav");
    if (fav) {
      fav.split(",").map((s) => s.trim()).filter(Boolean).forEach((id) => state.favorites.add(id));
      saveFavs();
    }
  }

  function buildShareUrl() {
    const p = new URLSearchParams();
    p.set("view", state.view);
    if (state.view === "day") p.set("day", String(state.activeDay));
    if (state.favorites.size > 0) p.set("fav", [...state.favorites].join(","));
    return `${window.location.origin}${window.location.pathname}${window.location.search}#${p.toString()}`;
  }

  function syncHash() {
    try {
      const p = new URLSearchParams();
      p.set("view", state.view);
      if (state.view === "day") p.set("day", String(state.activeDay));
      if (state.favorites.size > 0) p.set("fav", [...state.favorites].join(","));
      window.history.replaceState(null, "", "#" + p.toString());
    } catch {
      // ignore
    }
  }

  async function shareTrip() {
    const url = buildShareUrl();
    if (navigator.share) {
      try {
        await navigator.share({
          title: "北九州跨年旅 · 2026–27",
          text: "北九州 12 天跨年行程，點開看每日照片與防跑空提醒！",
          url
        });
        return;
      } catch {
        // User cancelled or unsupported; fallback to copy
      }
    }
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) {
      const ta = document.createElement("textarea");
      ta.value = url;
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      try {
        ok = document.execCommand("copy");
      } catch {
        ok = false;
      }
      document.body.removeChild(ta);
    }
    showToast(ok ? "已複製分享連結！" : "請手動複製網址列");
  }

  /* ------------------------------------------------------------------------
     Bottom Sheet Drawer
     ------------------------------------------------------------------------ */
  function openSheet(title, html, onAfterMount) {
    const bd = document.getElementById("sheetBackdrop");
    const sh = document.getElementById("sheet");
    const t = document.getElementById("sheetTitle");
    const b = document.getElementById("sheetBody");
    if (!bd || !sh || !t || !b) return;
    t.textContent = title;
    b.innerHTML = html;
    b.scrollTop = 0;
    bd.hidden = false;
    sh.hidden = false;
    bd.style.pointerEvents = "";
    sh.style.pointerEvents = "";
    document.body.classList.add("sheet-open");
    if (typeof onAfterMount === "function") onAfterMount(b);
  }

  function closeSheet() {
    const bd = document.getElementById("sheetBackdrop");
    const sh = document.getElementById("sheet");
    if (bd) {
      bd.hidden = true;
      bd.style.pointerEvents = "none";
    }
    if (sh) {
      sh.hidden = true;
      sh.style.pointerEvents = "none";
    }
    document.body.classList.remove("sheet-open");
  }

  /* ------------------------------------------------------------------------
     Views Navigation
     ------------------------------------------------------------------------ */
  function setView(viewName, { dayNum = null, scrollTop = true } = {}) {
    state.view = viewName;
    if (dayNum !== null && dayNum >= 1 && dayNum <= 12) {
      state.activeDay = dayNum;
    }

    document.querySelectorAll(".view").forEach((el) => {
      el.hidden = el.id !== `view-${viewName}`;
    });

    const navKey = viewName === "day" ? "home" : viewName;
    document.querySelectorAll(".bnav-btn").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.nav === navKey);
    });

    if (viewName === "day" && state.trip) {
      renderDayView();
    } else if (viewName === "alerts" && state.trip) {
      renderAlertsView();
    } else if (viewName === "tickets" && state.trip) {
      renderTicketsView();
    }

    syncHash();
    if (scrollTop) window.scrollTo({ top: 0, behavior: "instant" });
  }

  /* ------------------------------------------------------------------------
     Countdown Pill
     ------------------------------------------------------------------------ */
  function updateCountdown() {
    const el = document.getElementById("countdownPill");
    if (!el) return;
    const now = new Date();
    const start = new Date("2026-12-26T00:00:00+08:00");
    const end = new Date("2027-01-06T23:59:59+09:00");
    const msDay = 86400000;
    const diffStart = Math.ceil((start.getTime() - now.getTime()) / msDay);
    if (diffStart > 0) {
      el.textContent = `⏳ 倒數 ${diffStart} 天出發`;
    } else if (now <= end) {
      const dayIdx = Math.min(12, Math.max(1, Math.floor((now.getTime() - start.getTime()) / msDay) + 1));
      el.textContent = `🎉 旅程第 ${dayIdx} 天`;
    } else {
      el.textContent = `✨ 2026–27 冬旅紀念`;
    }
  }

  /* ------------------------------------------------------------------------
     HOME VIEW: 12 Big Photo Day Cards + JR Route Line
     ------------------------------------------------------------------------ */
  function renderHome() {
    updateCountdown();
    const list = document.getElementById("jrDayList");
    if (!list || !state.trip) return;

    const days = state.trip.days || [];
    list.innerHTML = days
      .map((d) => {
        const meta = DAY_META[d.day_number] || DAY_META[1];
        const tagHtml = meta.tag
          ? `<span class="day-card-tag ${meta.tagAlert ? "day-card-tag--alert" : ""}">${esc(meta.tag)}</span>`
          : "";
        return `
          <div class="jr-row">
            <div class="jr-rail" aria-hidden="true">
              <div class="jr-line jr-line--top jr-line--${meta.theme}"></div>
              <div class="jr-station jr-station--${meta.theme}"></div>
              <div class="jr-line jr-line--bottom jr-line--${meta.theme}"></div>
            </div>
            <div class="jr-card-slot">
              <button type="button" class="day-card" data-open-day="${d.day_number}" aria-label="第 ${d.day_number} 天 ${esc(meta.md)} ${esc(meta.label)}">
                <div class="day-card-bar day-card-bar--${meta.theme}"></div>
                ${imgTag(meta.img, [meta.fb, HERO_FALLBACK], `${meta.label} 風景`, "day-card-img", d.day_number > 2)}
                <div class="day-card-scrim" aria-hidden="true"></div>
                <div class="day-card-content">
                  <span class="day-card-label">${esc(meta.md)} ${meta.emoji} ${esc(meta.label)}</span>
                  ${tagHtml}
                </div>
              </button>
            </div>
          </div>`;
      })
      .join("");

    list.querySelectorAll("[data-open-day]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setView("day", { dayNum: Number(btn.dataset.openDay) });
      });
    });

    const badge = document.getElementById("alertBadge");
    if (badge) {
      const crit = (state.trip.ny_radar?.alerts || []).filter((a) => a.severity === "critical").length;
      const total = (state.trip.ny_radar?.alerts || []).length;
      badge.textContent = String(crit || total);
      badge.hidden = total === 0;
    }
  }

  /* ------------------------------------------------------------------------
     DAY VIEW: Photo Header + Compact Visual Timeline
     ------------------------------------------------------------------------ */
  function renderDayView() {
    const days = state.trip?.days || [];
    const day = days.find((d) => d.day_number === state.activeDay);
    if (!day) return;
    const meta = DAY_META[day.day_number] || DAY_META[1];

    // Nav controls
    const ind = document.getElementById("dayIndicator");
    if (ind) ind.textContent = `D${day.day_number}`;
    const prevTop = document.getElementById("prevDayTop");
    const nextTop = document.getElementById("nextDayTop");
    const prevBot = document.getElementById("prevDayBottom");
    const nextBot = document.getElementById("nextDayBottom");
    if (prevTop) prevTop.disabled = day.day_number <= 1;
    if (prevBot) prevBot.disabled = day.day_number <= 1;
    if (nextTop) nextTop.disabled = day.day_number >= days.length;
    if (nextBot) nextBot.disabled = day.day_number >= days.length;

    // Full-bleed Photo Header
    const hero = document.getElementById("dayHero");
    if (hero) {
      hero.innerHTML = `
        ${imgTag(meta.img, [meta.fb, HERO_FALLBACK], `${meta.label} 風景`, "day-hero-img", false)}
        <div class="day-hero-scrim" aria-hidden="true"></div>
        <div class="day-hero-body">
          <div class="day-hero-date">DAY ${day.day_number} · ${esc(meta.md)}（${esc((day.weekday || "").split("・")[0])}）</div>
          <h2 class="day-hero-title">${meta.emoji} ${esc(meta.label)}</h2>
        </div>`;
    }

    // Visual Timeline Items (Zero paragraph prose!)
    const tl = document.getElementById("dayTimeline");
    if (!tl) return;
    const items = day.items || [];
    tl.innerHTML = items
      .map((it, idx) => {
        const src = sourceBadgeInfo(it);
        const im = getItemImage(it, day.day_number);
        const warn = hasWarning(it);
        const fav = state.favorites.has(it.id);
        return `
          <button type="button" class="spot-card spot-card--${esc(it.source || "ai")}" data-item-idx="${idx}" aria-label="${esc(shortTime(it.time))} ${esc(shortSpotName(it.name_zh))} ${warn ? "有注意事項" : ""}">
            <div class="spot-thumb-wrap">
              ${imgTag(im.src, im.fb, shortSpotName(it.name_zh), "spot-thumb", true)}
              <span class="spot-src-pill" aria-hidden="true">${src.icon}</span>
            </div>
            <div class="spot-info">
              <div class="spot-time">${esc(shortTime(it.time))}</div>
              <div class="spot-name">${esc(shortSpotName(it.name_zh))}</div>
            </div>
            <div class="spot-side" aria-hidden="true">
              ${warn ? `<span class="spot-warn">⚠️</span>` : ""}
              ${fav ? `<span class="spot-fav">★</span>` : ""}
              <span class="spot-chevron">›</span>
            </div>
          </button>`;
      })
      .join("");

    tl.querySelectorAll("[data-item-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const it = items[Number(btn.dataset.itemIdx)];
        if (it) openItemSheet(it, day.day_number);
      });
    });
  }

  /* ------------------------------------------------------------------------
     Item Detail Bottom Sheet (All text lives here, neatly collapsible!)
     ------------------------------------------------------------------------ */
  function openItemSheet(item, dayNum) {
    const src = sourceBadgeInfo(item);
    const ny = NY_LABEL[item.ny_status] || NY_LABEL.check_before_go;
    const im = getItemImage(item, dayNum);
    const isFav = state.favorites.has(item.id);
    const mapHref = safeHref(item.google_maps_url);
    const ytHref = item.recommended_by?.is_video ? safeHref(item.recommended_by.youtube_link) : "";
    const ytTs = item.recommended_by?.timestamp || "看片段";

    const warnOpen = item.ny_status === "closed_warning" || item.ny_status === "holiday_adjusted";
    const planB = Array.isArray(item.plan_b) ? item.plan_b : [];
    const srcs = (Array.isArray(item.source_urls) ? item.source_urls : []).map(safeHref).filter(Boolean).slice(0, 3);

    const html = `
      ${imgTag(im.src, im.fb, item.name_zh, "sheet-photo", false)}

      <div class="sheet-badges">
        <span class="pill ${src.cls}">${src.icon} ${esc(src.label)}</span>
        <span class="pill ${ny.cls}">${esc(ny.text)}</span>
        ${item.time ? `<span class="pill">🕒 ${esc(item.time)}</span>` : ""}
        ${item.price_range ? `<span class="pill">💴 ${esc(item.price_range)}</span>` : ""}
      </div>

      ${item.name_ja && item.name_ja !== item.name_zh ? `<p class="sheet-ja">${esc(item.name_ja)}</p>` : ""}

      <div class="sheet-actions">
        ${mapHref ? `<a href="${esc(mapHref)}" target="_blank" rel="noopener noreferrer" class="big-btn big-btn--green big-btn--block">🗺️ 打開 Google Maps 導航</a>` : ""}
        ${ytHref ? `<a href="${esc(ytHref)}" target="_blank" rel="noopener noreferrer" class="big-btn big-btn--brick big-btn--block">▶️ 看 YouTube（${esc(ytTs)}）</a>` : ""}
        <button type="button" class="big-btn big-btn--outline big-btn--block" id="sheetFavBtn">
          ${isFav ? "★ 已收藏（點我取消）" : "☆ 收藏這個景點"}
        </button>
      </div>

      ${
        item.warning_note || item.suggested_fix
          ? `<details class="fold" ${warnOpen ? "open" : ""}>
              <summary>⚠️ 過年提醒與替代建議</summary>
              <div class="fold-body">
                ${item.warning_note ? `<div>${formatRichText(item.warning_note)}</div>` : ""}
                ${item.suggested_fix ? `<div class="ticket-alert" style="background:var(--kanmon-bg);border-color:var(--line);color:var(--kanmon);"><strong>💡 建議：</strong>${formatRichText(item.suggested_fix)}</div>` : ""}
              </div>
            </details>`
          : ""
      }

      <details class="fold" open>
        <summary>ℹ️ 營業時間與介紹</summary>
        <div class="fold-body">
          ${item.hours_detail ? `<div><strong>營業：</strong>${formatRichText(item.hours_detail)}</div>` : ""}
          ${item.address ? `<div><strong>地址：</strong>${esc(item.address)}</div>` : ""}
          ${item.description ? `<div>${formatRichText(item.description)}</div>` : ""}
          ${item.must_try ? `<div><strong>必點：</strong>${formatRichText(item.must_try)}</div>` : ""}
          ${item.transit_to_next ? `<div><strong>下一段交通：</strong>${formatRichText(item.transit_to_next)}</div>` : ""}
        </div>
      </details>

      ${
        planB.length
          ? `<details class="fold">
              <summary>↻ 備案 Plan B（${planB.length}）</summary>
              <div class="fold-body">
                ${planB
                  .map((pb) => {
                    const pm = safeHref(pb.google_maps_url);
                    return `
                      <div class="mini-card">
                        <h4 class="mini-card-title">${esc(pb.name_zh || pb.name_ja)}</h4>
                        ${pb.hours ? `<div>🕒 ${esc(pb.hours)}</div>` : ""}
                        ${pb.note ? `<div>${formatRichText(pb.note)}</div>` : ""}
                        ${pm ? `<a href="${esc(pm)}" target="_blank" rel="noopener noreferrer" class="big-btn big-btn--green big-btn--block">🗺️ 導航</a>` : ""}
                      </div>`;
                  })
                  .join("")}
              </div>
            </details>`
          : ""
      }

      ${
        srcs.length
          ? `<details class="fold">
              <summary>🔗 查核來源連結</summary>
              <div class="fold-body">
                <ul>
                  ${srcs.map((u) => `<li><a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(formatDomain(u))} ↗</a></li>`).join("")}
                </ul>
              </div>
            </details>`
          : ""
      }`;

    openSheet(item.name_zh, html, (body) => {
      const fb = body.querySelector("#sheetFavBtn");
      if (fb) {
        fb.addEventListener("click", () => {
          if (state.favorites.has(item.id)) {
            state.favorites.delete(item.id);
            fb.textContent = "☆ 收藏這個景點";
            showToast("已取消收藏");
          } else {
            state.favorites.add(item.id);
            fb.textContent = "★ 已收藏（點我取消）";
            showToast("已加入收藏！");
          }
          saveFavs();
          syncHash();
          if (state.view === "day") renderDayView();
        });
      }
    });
  }

  /* ------------------------------------------------------------------------
     ALERTS VIEW (ny_radar simple visual cards -> bottom sheet)
     ------------------------------------------------------------------------ */
  function renderAlertsView() {
    const aEl = document.getElementById("alertCards");
    const rEl = document.getElementById("reserveCards");
    if (!aEl || !rEl || !state.trip) return;

    const alerts = state.trip.ny_radar?.alerts || [];
    aEl.innerHTML = alerts
      .map((a, idx) => {
        const icon = a.severity === "critical" ? "🚨" : a.severity === "warning" ? "⚠️" : "💡";
        return `
          <button type="button" class="alert-item-card alert-item-card--${esc(a.severity || "warning")}" data-alert-idx="${idx}">
            <span class="alert-item-icon" aria-hidden="true">${icon}</span>
            <div class="alert-item-body">
              <div class="alert-item-date">${esc(a.date || "")}${a.day_number ? ` · D${a.day_number}` : ""}</div>
              <div class="alert-item-title">${esc(a.title)}</div>
            </div>
            <span class="spot-chevron" aria-hidden="true">›</span>
          </button>`;
      })
      .join("");

    aEl.querySelectorAll("[data-alert-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const a = alerts[Number(btn.dataset.alertIdx)];
        if (!a) return;
        const src = safeHref(a.source_url);
        openSheet(
          a.title,
          `
          <div class="sheet-badges">
            <span class="pill ${a.severity === "critical" ? "pill--danger" : "pill--warn"}">${esc(a.date || "")}</span>
          </div>
          <div class="mini-card"><div>${formatRichText(a.detail || "")}</div></div>
          ${a.action ? `<div class="ticket-alert"><strong>✅ 建議做法：</strong>${formatRichText(a.action)}</div>` : ""}
          <div class="sheet-actions">
            ${a.day_number ? `<button type="button" class="big-btn big-btn--primary big-btn--block" id="jumpAlertDayBtn">前往 Day ${a.day_number} 行程 →</button>` : ""}
            ${src ? `<a href="${esc(src)}" target="_blank" rel="noopener noreferrer" class="big-btn big-btn--outline big-btn--block">🔗 看官方公告 ↗</a>` : ""}
          </div>`,
          (body) => {
            const jb = body.querySelector("#jumpAlertDayBtn");
            if (jb) {
              jb.addEventListener("click", () => {
                closeSheet();
                setView("day", { dayNum: a.day_number });
              });
            }
          }
        );
      });
    });

    const reserves = state.trip.ny_radar?.reservations || [];
    rEl.innerHTML = reserves
      .map(
        (r, idx) => `
          <button type="button" class="alert-item-card alert-item-card--${r.priority === "high" ? "critical" : "tip"}" data-res-idx="${idx}">
            <span class="alert-item-icon" aria-hidden="true">📌</span>
            <div class="alert-item-body">
              <div class="alert-item-date">${esc(r.channel || "")}</div>
              <div class="alert-item-title">${esc(r.item)}</div>
            </div>
            <span class="spot-chevron" aria-hidden="true">›</span>
          </button>`
      )
      .join("");

    rEl.querySelectorAll("[data-res-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const r = reserves[Number(btn.dataset.resIdx)];
        if (!r) return;
        openSheet(
          r.item,
          `
          <div class="mini-card">
            <div><strong>📅 截止/開賣：</strong>${esc(r.deadline || "")}</div>
            <div><strong>📲 預約管道：</strong>${esc(r.channel || "")}</div>
            ${r.note ? `<div>${formatRichText(r.note)}</div>` : ""}
          </div>`
        );
      });
    });
  }

  /* ------------------------------------------------------------------------
     TICKETS VIEW (Flights + Stays + Passes, privacy hidden by default)
     ------------------------------------------------------------------------ */
  function updatePrivacyButton() {
    const btn = document.getElementById("privacyBtn");
    const em = document.getElementById("privacyEmoji");
    const tx = document.getElementById("privacyBtnText");
    if (!btn) return;
    btn.setAttribute("aria-pressed", String(state.privacyHidden));
    if (em) em.textContent = state.privacyHidden ? "👁️" : "🙈";
    if (tx) tx.textContent = state.privacyHidden ? "已隱藏訂位代號 · 點我看" : "顯示中 · 點我再隱藏";
  }

  function renderTicketsView() {
    updatePrivacyButton();
    const fEl = document.getElementById("flightCards");
    const sEl = document.getElementById("stayCards");
    const pEl = document.getElementById("passCards");
    if (!state.trip || !fEl || !sEl || !pEl) return;

    const travelers = state.trip.meta?.travelers || [];
    const travText = state.privacyHidden
      ? travelers.map((_, i) => `旅客 ${String.fromCharCode(65 + i)}`).join(" · ")
      : travelers.join(" · ");

    fEl.innerHTML = (state.trip.flights || [])
      .map((f) => {
        const isRet = f.leg === "return";
        const pnr = state.privacyHidden ? "●●●●●●" : f.pnr;
        const fac = f.kkj_arrival_facilities || f.kkj_departure_facilities || {};
        return `
          <article class="ticket-card">
            <div class="ticket-head ${isRet ? "ticket-head--return" : ""}">
              <span>${isRet ? "回程" : "去程"} · 星悅航空</span>
              <span>${esc(f.flight_no)}</span>
            </div>
            <div class="ticket-body">
              <div class="ticket-route">${esc(f.route)}</div>
              <div class="ticket-kv">
                <span>📅 ${esc(f.date)}</span>
                <span>代號 <span class="pnr-chip">${esc(pnr)}</span></span>
              </div>
              <div style="font-size:17px;color:var(--ink-muted);">旅客：${esc(travText)}</div>
              <div class="ticket-alert">${formatRichText(f.checkin_note || "")}</div>
              <details class="fold">
                <summary>🚌 機場巴士與設施細節</summary>
                <div class="fold-body">
                  ${Object.values(fac).map((v) => `<div>${formatRichText(v)}</div>`).join("")}
                </div>
              </details>
            </div>
          </article>`;
      })
      .join("");

    const stayFields = [
      ["access_and_surroundings", "交通與周邊"],
      ["brunch_breakfast_tip", "早餐推薦"],
      ["move_in_logistics_1228", "搬家動線"],
      ["distance_and_shuttle", "接駁資訊"],
      ["onsen_hours", "溫泉時間"],
      ["convenience_and_luggage", "寄放行李"],
      ["breakfast_and_facilities", "早餐設施"],
      ["luggage_note", "行李提醒"],
      ["dinner_and_ny_note", "晚餐與跨年"],
      ["ny_2026_2027_note", "跨年提醒"]
    ];

    sEl.innerHTML = (state.trip.accommodations || [])
      .map((s) => {
        const mapHref = safeHref(s.maps_url);
        const bookHref = safeHref(s.booking_url);
        const details = stayFields
          .filter(([k]) => Boolean(s[k]))
          .map(([k, lbl]) => `<div><strong>${lbl}：</strong>${formatRichText(s[k])}</div>`)
          .join("");
        return `
          <article class="ticket-card">
            <div class="ticket-head ticket-head--stay">
              <span>${esc(s.name_zh)}</span>
              <span>${esc(s.nights)} 晚</span>
            </div>
            <div class="ticket-body">
              <div style="font-family:var(--font-mono);font-size:17px;font-weight:700;color:var(--mojiko);">
                ${esc(s.check_in)} → ${esc(s.check_out)}
              </div>
              <div style="font-size:16px;color:var(--ink-muted);">📍 ${esc(s.address || "")}</div>
              <div class="sheet-actions" style="grid-template-columns:${mapHref && bookHref ? "1fr 1fr" : "1fr"};">
                ${mapHref ? `<a href="${esc(mapHref)}" target="_blank" rel="noopener noreferrer" class="big-btn big-btn--green">🗺️ 地圖</a>` : ""}
                ${bookHref ? `<a href="${esc(bookHref)}" target="_blank" rel="noopener noreferrer" class="big-btn big-btn--outline">🔗 訂單</a>` : ""}
              </div>
              ${
                details
                  ? `<details class="fold">
                      <summary>更多住宿提醒</summary>
                      <div class="fold-body">${details}</div>
                    </details>`
                  : ""
              }
            </div>
          </article>`;
      })
      .join("");

    // Transit passes & key routes (supports route_nishitetsu_pass cleanly)
    const tp = state.trip.transit_passes || {};
    const rec = tp.pass_analysis?.verdict_and_math?.recommendation || "";
    const routesHtml = (tp.routes || [])
      .map((r) => {
        const lines = [];
        if (r.duration) lines.push(`<div><strong>時間：</strong>${formatRichText(r.duration)}</div>`);
        if (r.fare_jpy) lines.push(`<div><strong>費用：</strong>${formatRichText(r.fare_jpy)}</div>`);
        if (r.pass_price_jpy) lines.push(`<div><strong>票價：</strong>${formatRichText(r.pass_price_jpy)}</div>`);
        if (r.included) lines.push(`<div><strong>包含：</strong>${formatRichText(r.included)}</div>`);
        if (r.comparison) lines.push(`<div><strong>試算：</strong>${formatRichText(r.comparison)}</div>`);
        if (r.schedule_2026) lines.push(`<div><strong>時刻：</strong>${formatRichText(r.schedule_2026)}</div>`);
        if (r.recommended_option) lines.push(`<div><strong>建議：</strong>${formatRichText(r.recommended_option)}</div>`);
        if (Array.isArray(r.breakdown) && r.breakdown.length) {
          lines.push(`<div><strong>拆解：</strong><ul>${r.breakdown.map((x) => `<li>${formatRichText(x)}</li>`).join("")}</ul></div>`);
        }
        if (Array.isArray(r.official_timetable_examples) && r.official_timetable_examples.length) {
          lines.push(`<div><strong>班次：</strong><ul>${r.official_timetable_examples.map((x) => `<li>${formatRichText(x)}</li>`).join("")}</ul></div>`);
        }
        if (r.verdict) lines.push(`<div class="ticket-alert" style="background:var(--yufuin-bg);border-color:var(--yufuin);color:#2F4B34;"><strong>結論：</strong>${formatRichText(r.verdict)}</div>`);
        if (r.warning) lines.push(`<div class="ticket-alert">${formatRichText(r.warning)}</div>`);
        return `
          <details class="fold">
            <summary>${esc(r.name)}</summary>
            <div class="fold-body">${lines.join("")}</div>
          </details>`;
      })
      .join("");

    pEl.innerHTML = `
      <article class="ticket-card">
        <div class="ticket-head ticket-head--pass">
          <span>🎫 買套票划算嗎？</span>
        </div>
        <div class="ticket-body">
          ${rec ? `<div style="font-size:17px;line-height:1.6;">${formatRichText(rec)}</div>` : ""}
          ${routesHtml}
        </div>
      </article>`;
  }

  /* ------------------------------------------------------------------------
     "⋯ 更多" Menu Sheet (WFA, YouTube, Download JSON, Methodology, Share)
     ------------------------------------------------------------------------ */
  function openMoreMenu() {
    openSheet(
      "⋯ 更多工具",
      `
      <div class="sheet-actions">
        <button type="button" class="menu-btn" id="mShare"><span>🔗 分享連結（含收藏）</span><span>›</span></button>
        <button type="button" class="menu-btn" id="mWfa"><span>💻 WFA 咖啡廳（9 間）</span><span>›</span></button>
        <button type="button" class="menu-btn" id="mYt"><span>▶️ YouTuber 影片庫</span><span>›</span></button>
        <button type="button" class="menu-btn" id="mDl"><span>⬇️ 下載頻道清單 JSON</span><span>›</span></button>
        <button type="button" class="menu-btn" id="mMethod"><span>🔍 資料來源與方法說明</span><span>›</span></button>
      </div>`,
      (body) => {
        body.querySelector("#mShare")?.addEventListener("click", () => {
          closeSheet();
          shareTrip();
        });
        body.querySelector("#mWfa")?.addEventListener("click", openWfaSheet);
        body.querySelector("#mYt")?.addEventListener("click", openYtSheet);
        body.querySelector("#mDl")?.addEventListener("click", downloadChannels);
        body.querySelector("#mMethod")?.addEventListener("click", openMethodSheet);
      }
    );
  }

  function openWfaSheet() {
    const cafes = state.trip?.wfa_guide?.cafes || [];
    const renderList = (container) => {
      const filtered = cafes.filter((c) => {
        if (state.wfaFilter === "power") return Boolean(c.has_power);
        if (state.wfaFilter === "dec31") {
          const s = String(c.ny_status_1228_1231 || "");
          return s.includes("12/31") && !/12\/31[^，。、；]*休/.test(s);
        }
        return true;
      });
      container.innerHTML = filtered
        .map((c) => {
          const m = safeHref(c.google_maps_url);
          return `
            <div class="mini-card">
              <h4 class="mini-card-title">${esc(c.name_zh)}</h4>
              <div class="sheet-badges">
                <span class="pill">${esc(c.area || "")}</span>
                ${c.has_wifi ? `<span class="pill pill--wfa">Wi-Fi</span>` : ""}
                ${c.has_power ? `<span class="pill pill--wfa">⚡ 插座</span>` : ""}
              </div>
              <div>${formatRichText(c.ny_status_1228_1231 || "")}</div>
              ${m ? `<a href="${esc(m)}" target="_blank" rel="noopener noreferrer" class="big-btn big-btn--green big-btn--block">🗺️ 導航</a>` : ""}
            </div>`;
        })
        .join("");
    };

    openSheet(
      "💻 美野島 WFA 咖啡廳",
      `
      <div class="filter-row" id="wfaChips">
        <button type="button" class="filter-chip ${state.wfaFilter === "all" ? "is-active" : ""}" data-wf="all">全部</button>
        <button type="button" class="filter-chip ${state.wfaFilter === "power" ? "is-active" : ""}" data-wf="power">⚡ 有插座</button>
        <button type="button" class="filter-chip ${state.wfaFilter === "dec31" ? "is-active" : ""}" data-wf="dec31">12/31 有開</button>
      </div>
      <div id="wfaListBox" style="display:grid;gap:12px;"></div>`,
      (body) => {
        const listBox = body.querySelector("#wfaListBox");
        renderList(listBox);
        body.querySelectorAll("[data-wf]").forEach((btn) => {
          btn.addEventListener("click", () => {
            state.wfaFilter = btn.dataset.wf;
            body.querySelectorAll("[data-wf]").forEach((b) => b.classList.toggle("is-active", b === btn));
            renderList(listBox);
          });
        });
      }
    );
  }

  function openYtSheet() {
    const videos = state.trip?.youtube_library?.videos || [];
    const channels = state.channels?.items || [];

    const drawContent = (box) => {
      if (state.ytView === "videos") {
        box.innerHTML = videos
          .map((v) => {
            const vh = safeHref(v.url);
            const spots = Array.isArray(v.spots) ? v.spots : [];
            return `
              <details class="fold">
                <summary>${esc(v.channel_title)} · ${esc(String(v.region_tag || "").split("（")[0])}</summary>
                <div class="fold-body">
                  <div><strong>${esc(v.title)}</strong></div>
                  ${vh ? `<a href="${esc(vh)}" target="_blank" rel="noopener noreferrer" class="big-btn big-btn--brick big-btn--block">▶️ 看影片</a>` : ""}
                  ${
                    spots.length
                      ? `<ul>${spots
                          .map((sp) => {
                            const sh = safeHref(sp.youtube_link);
                            return `<li>${sh ? `<a href="${esc(sh)}" target="_blank" rel="noopener noreferrer">[${esc(sp.timestamp)}]</a> ` : ""}${esc(sp.name_zh)}</li>`;
                          })
                          .join("")}</ul>`
                      : ""
                  }
                </div>
              </details>`;
          })
          .join("");
      } else {
        const q = state.chQuery.trim().toLowerCase();
        const list = channels.filter((c) => {
          if (state.chFilter === "new" && !c.is_new) return false;
          if (!q) return true;
          return `${c.name || ""} ${c.handle || ""} ${c.focus || ""}`.toLowerCase().includes(q);
        });
        box.innerHTML = `
          <input type="search" id="chSearchBox" class="menu-search" placeholder="搜尋頻道…" value="${esc(state.chQuery)}" />
          <div style="display:grid;gap:10px;margin-top:4px;">
            ${list
              .map((c) => {
                const href = safeHref(c.channel_url);
                return `
                  <div class="mini-card">
                    <h4 class="mini-card-title">${c.is_new ? "✨ " : ""}${esc(c.name)}</h4>
                    <div style="font-size:16px;color:var(--ink-muted);">${esc(c.focus || "")}</div>
                    ${href ? `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">前往頻道 ↗</a>` : ""}
                  </div>`;
              })
              .join("")}
          </div>`;
        const sb = box.querySelector("#chSearchBox");
        if (sb) {
          sb.addEventListener("input", () => {
            state.chQuery = sb.value;
            const pos = sb.selectionStart;
            drawContent(box);
            const nextSb = box.querySelector("#chSearchBox");
            if (nextSb) {
              nextSb.focus();
              nextSb.setSelectionRange(pos, pos);
            }
          });
        }
      }
    };

    openSheet(
      "▶️ YouTuber 影片庫",
      `
      <div class="filter-row">
        <button type="button" class="filter-chip ${state.ytView === "videos" ? "is-active" : ""}" data-yv="videos">影片（${videos.length}）</button>
        <button type="button" class="filter-chip ${state.ytView === "channels" ? "is-active" : ""}" data-yv="channels">頻道（${channels.length}）</button>
      </div>
      <div id="ytBox" style="display:grid;gap:10px;"></div>`,
      (body) => {
        const box = body.querySelector("#ytBox");
        drawContent(box);
        body.querySelectorAll("[data-yv]").forEach((btn) => {
          btn.addEventListener("click", () => {
            state.ytView = btn.dataset.yv;
            body.querySelectorAll("[data-yv]").forEach((b) => b.classList.toggle("is-active", b === btn));
            drawContent(box);
          });
        });
      }
    );
  }

  function openMethodSheet() {
    const note =
      state.trip?.meta?.youtube_methodology_note ||
      "雲端環境受 YouTube 防爬限制未直接下載 .mp4 影音檔；改以精讀官方字幕、章節時間軸、資訊欄與觀眾留言萃取景點與避雷情報，並對照官網核實 2026–2027 營業資訊。";
    openSheet(
      "🔍 資料來源與方法說明",
      `
      <div class="mini-card">
        <div>${formatRichText(note)}</div>
      </div>
      <div class="mini-card">
        <div><strong>更新日期：</strong>${esc(state.trip?.meta?.updated_at || "2026-12-23")}</div>
        <div>出發前若遇臨時公告，請以各景點官方網站最新資訊為準。</div>
      </div>`
    );
  }

  function downloadChannels() {
    if (!state.channels) {
      showToast("頻道資料尚未載入");
      return;
    }
    const blob = new Blob([JSON.stringify(state.channels, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "kitakyushu_yt_channels.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast("已下載 kitakyushu_yt_channels.json");
  }

  /* ------------------------------------------------------------------------
     Events & Swipe Gestures
     ------------------------------------------------------------------------ */
  function bindEvents() {
    document.getElementById("brandBtn")?.addEventListener("click", () => setView("home"));
    document.getElementById("backHomeBtn")?.addEventListener("click", () => setView("home"));
    document.getElementById("moreMenuBtn")?.addEventListener("click", openMoreMenu);
    document.getElementById("sheetClose")?.addEventListener("click", closeSheet);
    document.getElementById("sheetBackdrop")?.addEventListener("click", closeSheet);
    document.getElementById("retryBtn")?.addEventListener("click", init);

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !document.getElementById("sheet").hidden) closeSheet();
    });

    window.addEventListener("hashchange", () => {
      closeSheet();
      parseHash();
      if (state.trip) {
        setView(state.view, { dayNum: state.activeDay, scrollTop: true });
      }
    });

    document.querySelectorAll(".bnav-btn").forEach((btn) => {
      btn.addEventListener("click", () => setView(btn.dataset.nav));
    });

    const goPrev = () => {
      if (state.activeDay > 1) setView("day", { dayNum: state.activeDay - 1 });
    };
    const goNext = () => {
      const max = (state.trip?.days || []).length || 12;
      if (state.activeDay < max) setView("day", { dayNum: state.activeDay + 1 });
    };
    document.getElementById("prevDayTop")?.addEventListener("click", goPrev);
    document.getElementById("nextDayTop")?.addEventListener("click", goNext);
    document.getElementById("prevDayBottom")?.addEventListener("click", goPrev);
    document.getElementById("nextDayBottom")?.addEventListener("click", goNext);

    // Privacy toggle
    document.getElementById("privacyBtn")?.addEventListener("click", () => {
      state.privacyHidden = !state.privacyHidden;
      renderTicketsView();
      showToast(state.privacyHidden ? "已隱藏訂位代號" : "已顯示訂位代號");
    });

    // Left/Right swipe to switch days inside Day View
    const dayView = document.getElementById("view-day");
    if (dayView) {
      dayView.addEventListener(
        "touchstart",
        (e) => {
          if (e.touches.length !== 1) return;
          state.touchStartX = e.touches[0].clientX;
          state.touchStartY = e.touches[0].clientY;
        },
        { passive: true }
      );
      dayView.addEventListener(
        "touchend",
        (e) => {
          if (state.view !== "day" || !document.getElementById("sheet").hidden) return;
          const dx = e.changedTouches[0].clientX - state.touchStartX;
          const dy = e.changedTouches[0].clientY - state.touchStartY;
          if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6) {
            if (dx > 0) goPrev();
            else goNext();
          }
        },
        { passive: true }
      );
    }
  }

  async function init() {
    const loadEl = document.getElementById("loadingBox");
    const errEl = document.getElementById("errorBox");
    const errTx = document.getElementById("errorText");
    loadEl.hidden = false;
    errEl.hidden = true;

    try {
      const [tr, ch] = await Promise.all([
        fetch("./data/trip-data.json", { cache: "no-cache" }),
        fetch("./data/kitakyushu_yt_channels.json", { cache: "no-cache" })
      ]);
      if (!tr.ok) throw new Error(`HTTP ${tr.status}`);
      state.trip = await tr.json();
      state.channels = ch.ok ? await ch.json() : { items: [] };
      state.privacyHidden = state.trip?.meta?.privacy_default_hidden !== false;

      loadEl.hidden = true;
      renderHome();
      setView(state.view, { scrollTop: false });
    } catch (err) {
      loadEl.hidden = true;
      errEl.hidden = false;
      if (errTx) errTx.textContent = `暫時讀不到行程資料（${err.message || err}）`;
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    loadFavs();
    parseHash();
    bindEvents();
    init();
  });
})();
