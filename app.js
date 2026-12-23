(() => {
  "use strict";

  const FAV_KEY = "kitakyushu_trip_favs_2026";
  const HERO_FALLBACK = "./images/bg_kanmon.jpg";

  // Day-by-day concise visual metadata (date, emoji, ≤4 char name, region theme, primary .jpg, fallback .jpg, optional short badge)
  const DAY_META = {
    1:  { md: "12/26", emoji: "🛬", label: "抵達",   theme: "kanmon", img: "./images/day01_arrival.jpg",   fb: "./images/hero_kitakyushu.jpg",  tag: "出發" },
    2:  { md: "12/27", emoji: "🚣", label: "柳川",   theme: "hakata", img: "./images/day02_yanagawa.jpg",  fb: "./images/fukuoka_winter.jpg",   tag: "" },
    3:  { md: "12/28", emoji: "💻", label: "博多",   theme: "hakata", img: "./images/day03_wfa.jpg",       fb: "./images/fukuoka_winter.jpg",   tag: "搬家" },
    4:  { md: "12/29", emoji: "☕", label: "藥院",   theme: "hakata", img: "./images/fukuoka_winter.jpg",  fb: "./images/day03_wfa.jpg",        tag: "" },
    5:  { md: "12/30", emoji: "🍵", label: "赤坂",   theme: "hakata", img: "./images/spot_ramen.jpg",      fb: "./images/fukuoka_winter.jpg",   tag: "" },
    6:  { md: "12/31", emoji: "🏮", label: "除夕",   theme: "hakata", img: "./images/day06_omisoka.jpg",   fb: "./images/fukuoka_winter.jpg",   tag: "除夕", tagAlert: true },
    7:  { md: "1/1",   emoji: "⛩️", label: "高千穗", theme: "yufuin", img: "./images/day07_takachiho.jpg", fb: "./images/fukuoka_winter.jpg",   tag: "元旦", tagAlert: true },
    8:  { md: "1/2",   emoji: "🛍️", label: "初賣",   theme: "hakata", img: "./images/day08_hatsuuri.jpg",  fb: "./images/fukuoka_winter.jpg",   tag: "初賣", tagAlert: true },
    9:  { md: "1/3",   emoji: "♨️", label: "由布院", theme: "yufuin", img: "./images/day09_yufuin.jpg",    fb: "./images/yufuin_mist.jpg",      tag: "溫泉" },
    10: { md: "1/4",   emoji: "🏯", label: "小倉",   theme: "mojiko", img: "./images/day10_kokura.jpg",    fb: "./images/mojiko_twilight.jpg",  tag: "" },
    11: { md: "1/5",   emoji: "🚢", label: "門司港", theme: "mojiko", img: "./images/day11_mojiko.jpg",    fb: "./images/mojiko_twilight.jpg",  tag: "避雷", tagAlert: true },
    12: { md: "1/6",   emoji: "🛫", label: "返台",   theme: "kanmon", img: "./images/day12_departure.jpg", fb: "./images/hero_kitakyushu.jpg",  tag: "返台", tagAlert: true }
  };

  // Keyword -> curated illustration image mapper (checks name_zh + category; only true WFA/cafes use day03_wfa.jpg)
  const SPOT_IMAGE_RULES = [
    [/7G801|晚間餐飲|KKJ.*避雷/, "./images/day12_departure.jpg", "./images/hero_kitakyushu.jpg"],
    [/7G800/, "./images/day01_arrival.jpg", "./images/hero_kitakyushu.jpg"],
    [/KKJ\s*→|由布院之森|由布院站\s*→\s*大分|柳川沖端|藤崎\s*→\s*天神/, "./images/spot_train.jpg", "./images/hero_kitakyushu.jpg"],
    [/大濠|& LOCALS|FUK COFFEE Parks|福岡市美術館/, "./images/spot_ohori.jpg", "./images/fukuoka_winter.jpg"],
    [/太宰府/, "./images/spot_dazaifu.jpg", "./images/fukuoka_winter.jpg"],
    [/柳川|松月|本吉屋/, "./images/day02_yanagawa.jpg", "./images/fukuoka_winter.jpg"],
    [/牛腸鍋|もつ鍋|華味鳥|前田屋|おおやま/, "./images/spot_motsunabe.jpg", "./images/fukuoka_winter.jpg"],
    [/中洲屋台|天神屋台|鳴門|野菜捲|喜水丸|Yorozu/, "./images/fukuoka_winter.jpg", "./images/spot_motsunabe.jpg"],
    [/拉麵|一幸舍|麵屋兼虎|烏龍麵|葉隱|鉄なべ/, "./images/spot_ramen.jpg", "./images/fukuoka_winter.jpg"],
    [/天安河原|天岩戶/, "./images/spot_amanoiwato.jpg", "./images/fukuoka_winter.jpg"],
    [/上色見熊野座/, "./images/spot_hatsumode.jpg", "./images/fukuoka_winter.jpg"],
    [/高千穗|高千穗天照/, "./images/day07_takachiho.jpg", "./images/fukuoka_winter.jpg"],
    [/除夜|櫛田|住吉|初詣/, "./images/day06_omisoka.jpg", "./images/fukuoka_winter.jpg"],
    [/初賣|初売|PARCO|岩田屋|AMU Plaza|ONE FUKUOKA|運河城|あるあるCity|リバーウォーク/, "./images/day08_hatsuuri.jpg", "./images/fukuoka_winter.jpg"],
    [/金鱗湖|花卉村/, "./images/spot_kinrinko.jpg", "./images/yufuin_mist.jpg"],
    [/秀峰館|溫泉/, "./images/spot_ryokan.jpg", "./images/yufuin_mist.jpg"],
    [/橡子共和國|鞠智|吉吾|Miffy|史努比/, "./images/yufuin_mist.jpg", "./images/day09_yufuin.jpg"],
    [/B-speak|Milch|Telato|長壽畑|金賞可樂餅/, "./images/day09_yufuin.jpg", "./images/yufuin_mist.jpg"],
    [/皿倉山|展望室/, "./images/spot_sarakura.jpg", "./images/mojiko_twilight.jpg"],
    [/唐戶市場|春帆樓|壽司|旦過|アミュプラザ小倉|平四郎/, "./images/spot_karato.jpg", "./images/mojiko_twilight.jpg"],
    [/小倉城|TOTO|小倉車站飯店/, "./images/day10_kokura.jpg", "./images/mojiko_twilight.jpg"],
    [/門司港|三井|稅關|關門汽船|海底隧道|日清講和|地ビール/, "./images/day11_mojiko.jpg", "./images/mojiko_twilight.jpg"],
    [/WFA|TJ'S COFFEE|FUGLEN|REC COFFEE|manucoffee|Native Fukuoka|WHITE GLASS|アクセアカフェ|DACOMECCA|蔦屋書店/, "./images/day03_wfa.jpg", "./images/fukuoka_winter.jpg"],
    [/YOUR NEST|美野島整套|入住|退房|搬家/, "./images/fukuoka_winter.jpg", "./images/day03_wfa.jpg"]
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
    [/退房 YOUR NEST/, "搬家寄行李"],
    [/YOUR NEST/, "藤崎民宿"],
    [/華味鳥/, "博多水炊鍋"],
    [/藤崎\s*→\s*天神/, "去柳川電車"],
    [/松月乘船/, "柳川暖桌船"],
    [/本吉屋/, "元祖鰻魚飯"],
    [/柳川沖端\s*→/, "轉車太宰府"],
    [/星巴克 太宰府/, "隈研吾星巴"],
    [/太宰府天滿宮/, "太宰府神社"],
    [/鳴門/, "野菜捲串燒"],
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
    [/AMU Plaza[\/／]博多/, "博多站初賣"],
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
    let s = String(t || "").trim();
    const k = s.lastIndexOf("建議");
    if (k >= 0 && /\d{1,2}:\d{2}/.test(s.slice(k))) s = s.slice(k);
    const m = s.match(/(\d{1,2}:\d{2})/);
    if (m) return m[1];
    return s.length > 5 ? "彈性" : s || "彈性";
  }

  function sourceBadgeInfo(item) {
    if (item.source === "user") return { icon: "❤️", label: "我的行程", cls: "pill--user" };
    if (item.source === "ai") return { icon: "✨", label: "AI 推薦", cls: "pill--ai" };
    if (item.source === "wfa") return { icon: "💻", label: "WFA 工作", cls: "pill--wfa" };
    const cat = String(item.category || "").trim();
    if (/航班/.test(cat)) return { icon: "✈️", label: "航班", cls: "pill--logistics" };
    if (/住宿|飯店|民宿/.test(cat)) return { icon: "🏨", label: "住宿", cls: "pill--logistics" };
    if (/交通/.test(cat)) return { icon: "🚆", label: "交通", cls: "pill--logistics" };
    if (/咖啡|早午餐|美食|餐/.test(cat)) return { icon: "🍽️", label: "餐飲", cls: "pill--logistics" };
    if (cat) return { icon: /跨年|初詣|神社|祭/.test(cat) ? "🏮" : "📌", label: clip(cat, 6), cls: "pill--logistics" };
    return { icon: "🚆", label: "交通", cls: "pill--logistics" };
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
    for (const [re, jpg, fb] of SPOT_IMAGE_RULES) {
      if (re.test(hay)) {
        const dm = DAY_META[dayNum] || DAY_META[1];
        return { src: jpg, fb: [fb, dm.fb, HERO_FALLBACK] };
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
     Diagram bridge (diagrams.js by @diagram-author) — always guarded
     ------------------------------------------------------------------------ */
  function D(name, ...args) {
    try {
      const lib = typeof window.Diagrams === "object" && window.Diagrams ? window.Diagrams : null;
      const fn = lib && lib[name];
      if (typeof fn !== "function") return "";
      const out = fn(...args);
      return typeof out === "string" ? out : "";
    } catch {
      return "";
    }
  }

  const THEME_COLOR = { hakata: "#C89B6D", yufuin: "#6B8F71", mojiko: "#A4452C", kanmon: "#1F3A5F" };
  const STAY_THEME = { stay_1_fujisaki: "hakata", stay_2_minoshima: "hakata", stay_3_shuhokan: "yufuin", stay_4_kokura_station: "mojiko" };
  const STAY_SHORT = { stay_1_fujisaki: "藤崎", stay_2_minoshima: "美野島", stay_3_shuhokan: "由布院", stay_4_kokura_station: "小倉" };

  const STATUS_IB = {
    verified_open: { t: "✔ 有開", c: "ib--ok" },
    holiday_adjusted: { t: "⚠ 調整", c: "ib--warn" },
    reservation_required: { t: "📞 預約", c: "ib--wfa" },
    closed_warning: { t: "✖ 休", c: "ib--danger" },
    check_before_go: { t: "? 確認", c: "" }
  };

  function srcIb(item) {
    if (item.source === "user") return `<span class="ib ib--user" title="我的行程">❤️ 我的</span>`;
    if (item.source === "ai") return `<span class="ib ib--ai" title="AI 推薦">✨ 推薦</span>`;
    if (item.source === "wfa") return `<span class="ib ib--wfa" title="WFA 工作">💻 工作</span>`;
    const s = sourceBadgeInfo(item);
    return `<span class="ib" title="${esc(s.label)}">${s.icon} ${esc(s.label)}</span>`;
  }

  function yenLevel(text) {
    const m = String(text || "").replace(/,/g, "").match(/[¥￥]\s*(\d+)/);
    if (!m) return 0;
    const n = Number(m[1]);
    if (n === 0) return 0;
    if (n < 1000) return 1;
    if (n < 3000) return 2;
    if (n < 6000) return 3;
    return 4;
  }

  function modeIcon(text) {
    const s = String(text || "");
    const rules = [
      [/渡輪|汽船|乘船|遊船|フェリー|ferry/i, "⛴️"],
      [/巴士|バス|公車|接駁車/, "🚌"],
      [/地鐵|地下鐵|空港線|七隈|箱崎|單軌/, "🚇"],
      [/JR|電車|西鐵|新幹線|特急|列車|火車|Sonic|ゆふ/i, "🚆"],
      [/計程車|Taxi|タクシー|開車|租車/i, "🚕"],
      [/步行|走路|徒步|直走|散步/, "🚶"]
    ];
    let best = null;
    for (const [re, ico] of rules) {
      const m = re.exec(s);
      if (m && (!best || m.index < best.at)) best = { at: m.index, ico };
    }
    return best ? best.ico : "➜";
  }

  function parseHours(str) {
    const m = String(str || "").match(/(\d{1,2}:\d{2})\s*[–\-~〜～至]\s*(\d{1,2}:\d{2})/);
    return m ? [m[1], m[2]] : null;
  }

  function clip(s, n) {
    const t = String(s || "").replace(/\*\*/g, "").replace(/\s+/g, " ").trim();
    return t.length > n ? t.slice(0, n - 1) + "…" : t;
  }

  function fold(icon, title, body, { count = "", cls = "" } = {}) {
    if (!body || !String(body).trim()) return "";
    return `
      <details class="fold ${cls}">
        <summary><span class="fold-ico" aria-hidden="true">${icon}</span><span>${esc(title)}</span><span class="fold-count">${esc(count)}</span></summary>
        <div class="fold-body">${body}</div>
      </details>`;
  }

  function todayISO() {
    try {
      return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tokyo" }).format(new Date());
    } catch {
      return "";
    }
  }

  /* ------------------------------------------------------------------------
     HOME VIEW: stat row + tripMap + compact photo mosaic calendar
     ------------------------------------------------------------------------ */
  function renderHome() {
    updateCountdown();
    if (!state.trip) return;
    const days = state.trip.days || [];
    const allItems = days.flatMap((d) => d.items || []);
    const nUser = allItems.filter((i) => i.source === "user").length;
    const nAi = allItems.filter((i) => i.source === "ai").length;

    const statRow = document.getElementById("statRow");
    if (statRow) {
      statRow.innerHTML = `
        <div class="stat"><div class="stat-num">${days.length}<small>天</small></div><div class="stat-lbl">🗓️ 行程</div></div>
        <div class="stat"><div class="stat-num">${(state.trip.accommodations || []).length}<small>站</small></div><div class="stat-lbl">🏨 住宿</div></div>
        <div class="stat stat--user"><div class="stat-num">${nUser}</div><div class="stat-lbl">❤️ 我的</div></div>
        <div class="stat stat--ai"><div class="stat-num">${nAi}</div><div class="stat-lbl">✨ AI推薦</div></div>`;
    }

    const mapEl = document.getElementById("tripMap");
    if (mapEl) {
      const svg = D("tripMap", state.trip, state.view === "day" ? state.activeDay : undefined);
      mapEl.innerHTML =
        svg ||
        `<div class="map-fallback">${(state.trip.accommodations || [])
          .map((s) => {
            const c = THEME_COLOR[STAY_THEME[s.id] || "kanmon"];
            const a = String(s.check_in || "").slice(5, 10).replace("-", "/").replace(/^0/, "");
            const b = String(s.check_out || "").slice(5, 10).replace("-", "/").replace(/^0/, "");
            return `<div class="map-fallback-seg" style="background:${c}">${esc(STAY_SHORT[s.id] || s.name_zh)}<br>${esc(a)}–${esc(b)}</div>`;
          })
          .join("")}</div>`;
    }

    const grid = document.getElementById("dayGrid");
    if (grid) {
      const today = todayISO();
      grid.innerHTML = days
        .map((d) => {
          const meta = DAY_META[d.day_number] || DAY_META[1];
          const items = d.items || [];
          const u = items.filter((i) => i.source === "user").length;
          const a = items.filter((i) => i.source === "ai").length;
          const tag = meta.tag ? `<span class="day-tile-tag ${meta.tagAlert ? "day-tile-tag--alert" : ""}">${esc(meta.tag)}</span>` : "";
          return `
            <button type="button" class="day-tile ${d.date === today ? "is-today" : ""}" data-open-day="${d.day_number}" style="--c:${THEME_COLOR[meta.theme]}"
              aria-label="第 ${d.day_number} 天 ${esc(meta.md)} ${esc(meta.label)}，我的 ${u} 個、推薦 ${a} 個">
              ${imgTag(meta.img, [meta.fb, HERO_FALLBACK], "", "day-tile-img", false)}
              <span class="day-tile-corner" aria-hidden="true"></span>
              <span class="day-tile-top"><span class="day-tile-date">${esc(meta.md)}</span>${tag}</span>
              <span class="day-tile-bot">
                <span class="day-tile-name">${meta.emoji} ${esc(meta.label)}</span>
                <span class="day-tile-dots" aria-hidden="true">
                  ${u ? `<span><i style="background:var(--user)"></i>${u}</span>` : ""}
                  ${a ? `<span><i style="background:var(--ai)"></i>${a}</span>` : ""}
                </span>
              </span>
            </button>`;
        })
        .join("");
      grid.querySelectorAll("[data-open-day]").forEach((btn) => {
        btn.addEventListener("click", () => setView("day", { dayNum: Number(btn.dataset.openDay) }));
      });
    }

    const badge = document.getElementById("alertBadge");
    if (badge) {
      const alerts = state.trip.ny_radar?.alerts || [];
      const crit = alerts.filter((x) => x.severity === "critical").length;
      badge.textContent = String(crit || alerts.length);
      badge.hidden = alerts.length === 0;
    }
  }

  /* ------------------------------------------------------------------------
     DAY VIEW: compact header + dayClock + dense timeline + transfer strips
     ------------------------------------------------------------------------ */
  function renderDayView() {
    const days = state.trip?.days || [];
    const day = days.find((d) => d.day_number === state.activeDay);
    if (!day) return;
    const meta = DAY_META[day.day_number] || DAY_META[1];
    const color = THEME_COLOR[meta.theme];

    const ind = document.getElementById("dayIndicator");
    if (ind) ind.textContent = `D${day.day_number}`;
    [["prevDayTop", day.day_number <= 1], ["prevDayBottom", day.day_number <= 1], ["nextDayTop", day.day_number >= days.length], ["nextDayBottom", day.day_number >= days.length]].forEach(([id, dis]) => {
      const el = document.getElementById(id);
      if (el) el.disabled = dis;
    });

    const items = day.items || [];
    const hero = document.getElementById("dayHero");
    if (hero) {
      hero.style.setProperty("--c", color);
      const sun = D("weatherSun", day.date, meta.label);
      const wk = String(day.weekday || "").split("・")[0];
      hero.innerHTML = `
        ${imgTag(meta.img, [meta.fb, HERO_FALLBACK], `${meta.label} 風景`, "day-head-img", false)}
        <div>
          <div class="day-head-date">DAY ${day.day_number} · ${esc(meta.md)} ${esc(wk)}</div>
          <h2 class="day-head-title">${meta.emoji} ${esc(meta.label)}</h2>
          <div class="day-head-meta">
            ${day.stay_name ? `<span class="pill">🏨 ${esc(clip(day.stay_name, 12))}</span>` : ""}
            <span class="pill">📍 ${items.length} 站</span>
          </div>
          ${sun ? `<div class="day-head-sun">${sun}</div>` : ""}
        </div>`;
    }

    const clockEl = document.getElementById("dayClock");
    if (clockEl) {
      const svg = D("dayClock", items);
      clockEl.innerHTML = svg;
      const panel = clockEl.closest(".panel");
      if (panel) panel.hidden = !svg;
      clockEl.querySelectorAll("[data-idx]").forEach((el) => {
        el.addEventListener("click", () => {
          const it = items[Number(el.getAttribute("data-idx"))];
          if (it) openItemSheet(it, day.day_number);
        });
      });
    }

    const tl = document.getElementById("dayTimeline");
    if (!tl) return;
    tl.innerHTML = items
      .map((it, idx) => {
        const im = getItemImage(it, day.day_number);
        const st = STATUS_IB[it.ny_status] || STATUS_IB.check_before_go;
        const warn = hasWarning(it) && it.ny_status !== "closed_warning" && it.ny_status !== "holiday_adjusted";
        const fav = state.favorites.has(it.id);
        const lvl = yenLevel(it.price_range);
        const name = shortSpotName(it.name_zh);
        const sub = clip(it.category || it.area || "", 14);
        let move = "";
        const mv = String(it.transit_to_next || "").trim();
        if (idx < items.length - 1 && mv && !/^[-—–－]+$/.test(mv)) {
          const strip = D("transferStrip", mv);
          move = `
            <li class="tl-item">
              <div class="tl-move">
                ${strip ? `<div class="tl-move-strip" role="img" aria-label="${esc(clip(mv, 60))}">${strip}</div>` : `<span class="tl-move-text">${modeIcon(mv)} <b>${esc(clip(mv, 34))}</b></span>`}
              </div>
            </li>`;
        }
        return `
          <li class="tl-item">
            <div class="tl-time">${esc(shortTime(it.time))}${it.duration ? `<small>${esc(clip(it.duration, 6))}</small>` : ""}</div>
            <button type="button" class="tl-row tl-row--${esc(it.source || "ai")}" data-item-idx="${idx}" aria-label="${esc(shortTime(it.time))} ${esc(name)}">
              ${imgTag(im.src, im.fb, "", "tl-thumb", false)}
              <span class="tl-main">
                <span class="tl-head"><span class="tl-name">${esc(name)}</span><span class="tl-sub">${esc(sub)}</span></span>
                <span class="tl-badges">
                  ${srcIb(it)}
                  <span class="ib ${st.c}">${st.t}</span>
                  ${warn ? `<span class="ib ib--warn" title="有注意事項">⚠️</span>` : ""}
                  ${lvl ? `<span class="ib" title="價位">${"¥".repeat(lvl)}</span>` : ""}
                  ${fav ? `<span class="ib ib--fav" title="已收藏">★</span>` : ""}
                </span>
              </span>
              <span class="tl-chev" aria-hidden="true">›</span>
            </button>
          </li>${move}`;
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
     Item Detail Sheet: small photo, icon pills, diagrams, 3 icon actions,
     labeled folds (collapsed by default)
     ------------------------------------------------------------------------ */
  function favActInner(on) {
    return `<span class="act-ico" aria-hidden="true">${on ? "★" : "☆"}</span><span>${on ? "已收藏" : "收藏"}</span>`;
  }

  function openItemSheet(item, dayNum) {
    const src = sourceBadgeInfo(item);
    const st = STATUS_IB[item.ny_status] || STATUS_IB.check_before_go;
    const im = getItemImage(item, dayNum);
    const isFav = state.favorites.has(item.id);
    const mapHref = safeHref(item.google_maps_url);
    const ytHref = item.recommended_by?.is_video ? safeHref(item.recommended_by.youtube_link) : "";
    const planB = Array.isArray(item.plan_b) ? item.plan_b : [];
    const srcs = (Array.isArray(item.source_urls) ? item.source_urls : []).map(safeHref).filter(Boolean).slice(0, 6);

    const statusSvg = D("statusBadge", item.ny_status);
    const hrs = parseHours(item.hours_detail);
    const planned = shortTime(item.time);
    const hoursSvg = (item.hours_detail ? D("hoursBar", item.hours_detail, null, item.time) : "") || (hrs ? D("hoursBar", hrs[0], hrs[1], /\d/.test(planned) ? planned : undefined) : "");
    const priceSvg = item.price_range ? D("priceMeter", item.price_range) : "";
    const lvl = yenLevel(item.price_range);

    const facts = [];
    if (item.hours_detail) {
      facts.push(`<div class="fact"><span class="fact-ico" aria-hidden="true">🕒</span>${
        hoursSvg ? `<div class="fact-viz" role="img" aria-label="營業 ${esc(clip(item.hours_detail, 40))}">${hoursSvg}</div>` : `<div class="fact-txt">${esc(clip(item.hours_detail, 44))}</div>`
      }</div>`);
    }
    if (item.price_range) {
      facts.push(`<div class="fact"><span class="fact-ico" aria-hidden="true">💴</span>${
        priceSvg ? `<div class="fact-viz" role="img" aria-label="價位 ${esc(clip(item.price_range, 30))}">${priceSvg}</div>` : `<div class="fact-txt"><b>${lvl ? "¥".repeat(lvl) : ""}</b> ${esc(clip(item.price_range, 24))}</div>`
      }</div>`);
    }
    if (item.must_try) facts.push(`<div class="fact"><span class="fact-ico" aria-hidden="true">🍽️</span><div class="fact-txt"><b>必點</b> ${esc(clip(item.must_try, 36))}</div></div>`);
    if (item.area) facts.push(`<div class="fact"><span class="fact-ico" aria-hidden="true">📍</span><div class="fact-txt">${esc(clip(item.area, 30))}</div></div>`);

    const warnBody = [
      item.warning_note ? `<div class="warn-box">${formatRichText(item.warning_note)}</div>` : "",
      item.suggested_fix ? `<div class="tip-box"><strong>💡 建議</strong> ${formatRichText(item.suggested_fix)}</div>` : "",
      item.ny_detail ? `<div>${formatRichText(item.ny_detail)}</div>` : ""
    ].join("");
    const highlights = Array.isArray(item.highlights) ? item.highlights : [];
    const nextTransit = String(item.transit_to_next || "").trim();
    const kvRows = [
      item.hours_detail ? `<dt>營業</dt><dd>${formatRichText(item.hours_detail)}</dd>` : "",
      item.price_range ? `<dt>價格</dt><dd>${esc(item.price_range)}</dd>` : "",
      item.address ? `<dt>地址</dt><dd>${esc(item.address)}</dd>` : "",
      nextTransit && !/^[-—–－]+$/.test(nextTransit) ? `<dt>下一站</dt><dd>${formatRichText(nextTransit)}</dd>` : ""
    ].filter(Boolean).join("");
    const infoBody = [
      highlights.length ? `<div class="sheet-badges">${highlights.slice(0, 5).map((h) => `<span class="pill">${esc(clip(h, 16))}</span>`).join("")}</div>` : "",
      item.description ? `<div>${formatRichText(item.description)}</div>` : "",
      kvRows ? `<dl class="kv">${kvRows}</dl>` : ""
    ].join("");
    const pbBody = planB
      .map((pb) => {
        const pm = safeHref(pb.google_maps_url);
        return `
          <div class="pb-item">
            <div>
              <div class="pb-name">${esc(pb.name_zh || pb.name_ja)}</div>
              ${pb.hours ? `<div class="pb-note">🕒 ${esc(pb.hours)}</div>` : ""}
              ${pb.note ? `<div class="pb-note">${formatRichText(clip(pb.note, 90))}</div>` : ""}
            </div>
            ${pm ? `<a href="${esc(pm)}" target="_blank" rel="noopener noreferrer" class="icon-btn icon-btn--sm" aria-label="導航到 ${esc(pb.name_zh || "")}">🗺️</a>` : ""}
          </div>`;
      })
      .join("");
    const srcBody = srcs.length
      ? `<div class="src-links">${srcs.map((u) => `<a class="src-link" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(formatDomain(u))} ↗</a>`).join("")}</div>`
      : "";

    const warnCls = item.ny_status === "closed_warning" ? "fold--danger" : hasWarning(item) ? "fold--warn" : "";
    const folds = [
      fold("⚠️", "注意事項", warnBody, { cls: warnCls }),
      fold("ℹ️", "介紹與地址", infoBody),
      fold("↻", "備案 Plan B", pbBody, { count: planB.length ? `${planB.length} 個` : "" }),
      fold("🔗", "查核來源", srcBody, { count: srcs.length ? `${srcs.length} 個` : "" })
    ].join("");

    const sheetTime = (() => {
      const s = String(item.time || "").trim();
      if (!s) return "";
      const k = s.lastIndexOf("建議");
      if (k >= 0 && /\d{1,2}:\d{2}/.test(s.slice(k))) return clip(s.slice(k), 18);
      return clip(s, 22);
    })();

    const html = `
      ${imgTag(im.src, im.fb, item.name_zh, "sheet-photo", false)}
      ${item.name_ja && item.name_ja !== item.name_zh ? `<p class="sheet-ja">${esc(item.name_ja)}</p>` : ""}
      <div class="sheet-badges">
        <span class="pill ${src.cls}">${src.icon} ${esc(src.label)}</span>
        ${statusSvg ? `<span role="img" aria-label="${esc(st.t)}">${statusSvg}</span>` : `<span class="pill ${st.c.replace("ib--", "pill--")}">${esc(st.t)}</span>`}
        ${sheetTime ? `<span class="pill">🕒 ${esc(sheetTime)}</span>` : ""}
        ${item.duration ? `<span class="pill">⏱ ${esc(clip(item.duration, 10))}</span>` : ""}
      </div>
      ${facts.length ? `<div class="facts">${facts.join("")}</div>` : ""}
      <div class="act-row">
        ${mapHref ? `<a href="${esc(mapHref)}" target="_blank" rel="noopener noreferrer" class="act act--map"><span class="act-ico" aria-hidden="true">🗺️</span><span>導航</span></a>` : `<span class="act" aria-disabled="true"><span class="act-ico" aria-hidden="true">🗺️</span><span>無地圖</span></span>`}
        ${ytHref ? `<a href="${esc(ytHref)}" target="_blank" rel="noopener noreferrer" class="act act--yt"><span class="act-ico" aria-hidden="true">▶️</span><span>${esc(item.recommended_by?.timestamp || "影片")}</span></a>` : `<span class="act" aria-disabled="true"><span class="act-ico" aria-hidden="true">▶️</span><span>無影片</span></span>`}
        <button type="button" class="act act--fav ${isFav ? "is-on" : ""}" id="sheetFavBtn" aria-pressed="${isFav}">${favActInner(isFav)}</button>
      </div>
      ${folds ? `<div class="fold-group">${folds}</div>` : ""}`;

    openSheet(shortSpotName(item.name_zh) === item.name_zh ? item.name_zh : clip(item.name_zh, 40), html, (body) => {
      const fb = body.querySelector("#sheetFavBtn");
      if (!fb) return;
      fb.addEventListener("click", () => {
        const on = !state.favorites.has(item.id);
        if (on) state.favorites.add(item.id);
        else state.favorites.delete(item.id);
        fb.innerHTML = favActInner(on);
        fb.classList.toggle("is-on", on);
        fb.setAttribute("aria-pressed", String(on));
        showToast(on ? "已加入收藏！" : "已取消收藏");
        saveFavs();
        syncHash();
        if (state.view === "day") renderDayView();
      });
    });
  }

  /* ------------------------------------------------------------------------
     ALERTS VIEW: date timeline + reservation tiles
     ------------------------------------------------------------------------ */
  const SEV = {
    critical: { ico: "🚨", lbl: "必看", cls: "pill--danger" },
    warning: { ico: "⚠️", lbl: "注意", cls: "pill--warn" },
    tip: { ico: "💡", lbl: "小提醒", cls: "pill--ok" },
    info: { ico: "💡", lbl: "小提醒", cls: "pill--ok" }
  };

  function mdFromISO(iso) {
    const m = String(iso || "").match(/\d{4}-(\d{2})-(\d{2})/);
    return m ? `${Number(m[1])}/${Number(m[2])}` : String(iso || "");
  }

  function renderAlertsView() {
    const aEl = document.getElementById("alertCards");
    const rEl = document.getElementById("reserveCards");
    if (!aEl || !rEl || !state.trip) return;
    const alerts = state.trip.ny_radar?.alerts || [];

    const legend = document.getElementById("sevLegend");
    if (legend) {
      const counts = {};
      alerts.forEach((a) => (counts[a.severity || "warning"] = (counts[a.severity || "warning"] || 0) + 1));
      legend.innerHTML = ["critical", "warning", "tip", "info"]
        .filter((k) => counts[k])
        .map((k) => `<span class="pill ${SEV[k].cls}">${SEV[k].ico} ${SEV[k].lbl} ${counts[k]}</span>`)
        .join("");
    }

    const groups = [];
    alerts.forEach((a, idx) => {
      const key = a.date || "";
      let g = groups.find((x) => x.key === key);
      if (!g) groups.push((g = { key, day: a.day_number, list: [] }));
      g.list.push({ a, idx });
    });
    groups.sort((x, y) => String(x.key).localeCompare(String(y.key)));

    aEl.innerHTML = groups
      .map(
        (g) => `
        <li class="alert-day">
          <div class="alert-date">${esc(mdFromISO(g.key))}${g.day ? `<small>D${g.day}</small>` : ""}</div>
          <div class="alert-list">
            ${g.list
              .map(({ a, idx }) => {
                const sv = SEV[a.severity] || SEV.warning;
                return `
                  <button type="button" class="alert-row alert-row--${esc(a.severity || "warning")}" data-alert-idx="${idx}">
                    <span class="alert-ico" aria-hidden="true">${sv.ico}</span>
                    <span class="alert-title">${esc(a.title)}</span>
                    <span class="tl-chev" aria-hidden="true">›</span>
                  </button>`;
              })
              .join("")}
          </div>
        </li>`
      )
      .join("");

    aEl.querySelectorAll("[data-alert-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const a = alerts[Number(btn.dataset.alertIdx)];
        if (!a) return;
        const sv = SEV[a.severity] || SEV.warning;
        const src = safeHref(a.source_url);
        openSheet(
          a.title,
          `
          <div class="sheet-badges">
            <span class="pill ${sv.cls}">${sv.ico} ${sv.lbl}</span>
            <span class="pill">📅 ${esc(mdFromISO(a.date))}${a.day_number ? ` · D${a.day_number}` : ""}</span>
          </div>
          <div class="facts">
            <div class="fact"><span class="fact-ico" aria-hidden="true">📢</span><div class="fact-txt">${formatRichText(a.detail || "")}</div></div>
            ${a.action ? `<div class="fact"><span class="fact-ico" aria-hidden="true">✅</span><div class="fact-txt"><b>怎麼做</b> ${formatRichText(a.action)}</div></div>` : ""}
          </div>
          <div class="act-row" style="grid-template-columns:repeat(2,1fr)">
            ${a.day_number ? `<button type="button" class="act act--map" id="jumpAlertDayBtn"><span class="act-ico" aria-hidden="true">🗓️</span><span>看 Day ${a.day_number}</span></button>` : ""}
            ${src ? `<a href="${esc(src)}" target="_blank" rel="noopener noreferrer" class="act"><span class="act-ico" aria-hidden="true">🔗</span><span>官方公告</span></a>` : ""}
          </div>`,
          (body) => {
            body.querySelector("#jumpAlertDayBtn")?.addEventListener("click", () => {
              closeSheet();
              setView("day", { dayNum: a.day_number });
            });
          }
        );
      });
    });

    const reserves = state.trip.ny_radar?.reservations || [];
    const resIcon = (t) => (/由布院之森|特急|JR|新幹線|列車|Sonic/.test(t) ? "🚆" : /巴士|バス/.test(t) ? "🚌" : /溫泉|旅館/.test(t) ? "♨️" : /餐|鍋|壽司|河豚|料理|鰻/.test(t) ? "🍽️" : /船/.test(t) ? "⛴️" : "🎫");
    rEl.innerHTML = reserves
      .map(
        (r, idx) => `
          <button type="button" class="tile ${r.priority === "high" ? "tile--high" : ""}" data-res-idx="${idx}">
            <span class="tile-ico" aria-hidden="true">${resIcon(r.item || "")}</span>
            <span class="tile-title">${esc(clip(r.item, 40))}</span>
            <span class="tile-meta">${r.priority === "high" ? "🔴 " : ""}${esc(clip(r.deadline || r.channel || "", 22))}</span>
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
          <div class="sheet-badges">${r.priority === "high" ? `<span class="pill pill--danger">🔴 優先</span>` : `<span class="pill">一般</span>`}</div>
          <div class="facts">
            ${r.deadline ? `<div class="fact"><span class="fact-ico" aria-hidden="true">📅</span><div class="fact-txt"><b>截止/開賣</b> ${esc(r.deadline)}</div></div>` : ""}
            ${r.channel ? `<div class="fact"><span class="fact-ico" aria-hidden="true">📲</span><div class="fact-txt"><b>管道</b> ${esc(r.channel)}</div></div>` : ""}
            ${r.note ? `<div class="fact"><span class="fact-ico" aria-hidden="true">💡</span><div class="fact-txt">${formatRichText(r.note)}</div></div>` : ""}
          </div>`
        );
      });
    });
  }

  /* ------------------------------------------------------------------------
     TICKETS VIEW: boarding passes, stay bar, route strips (PNR hidden default)
     ------------------------------------------------------------------------ */
  function updatePrivacyButton() {
    const btn = document.getElementById("privacyBtn");
    const em = document.getElementById("privacyEmoji");
    const tx = document.getElementById("privacyBtnText");
    if (!btn) return;
    btn.setAttribute("aria-pressed", String(state.privacyHidden));
    if (em) em.textContent = state.privacyHidden ? "🙈" : "👁️";
    if (tx) tx.textContent = state.privacyHidden ? "代號已隱藏" : "顯示中 · 點我隱藏";
  }

  function parseFlightRoute(route) {
    const m = String(route || "").match(/([A-Z]{3}).*?(\d{1,2}:\d{2}).*?→\s*([A-Z]{3}).*?(\d{1,2}:\d{2})/);
    return m ? { from: m[1], dep: m[2], to: m[3], arr: m[4], plus1: /\+1/.test(route) } : null;
  }

  function renderTicketsView() {
    updatePrivacyButton();
    const fEl = document.getElementById("flightCards");
    const sEl = document.getElementById("stayCards");
    const pEl = document.getElementById("passCards");
    const barEl = document.getElementById("stayBar");
    if (!state.trip || !fEl || !sEl || !pEl) return;

    const travelers = state.trip.meta?.travelers || [];
    const travText = state.privacyHidden ? travelers.map((_, i) => `旅客${String.fromCharCode(65 + i)}`).join("、") : travelers.join("、");

    fEl.innerHTML = (state.trip.flights || [])
      .map((f) => {
        const isRet = f.leg === "return";
        const r = parseFlightRoute(f.route);
        const pnr = state.privacyHidden ? "●●●●●●" : f.pnr;
        const fac = f.kkj_arrival_facilities || f.kkj_departure_facilities || {};
        const facBody = [
          f.checkin_note ? `<div class="warn-box">${formatRichText(f.checkin_note)}</div>` : "",
          ...Object.values(fac).map((v) => `<div>${formatRichText(v)}</div>`)
        ].join("");
        return `
          <article class="bpass">
            <div class="bpass-main">
              <div class="bpass-top"><span class="bpass-leg ${isRet ? "bpass-leg--ret" : ""}">${isRet ? "回程" : "去程"}</span><span>星悅 ${esc(f.flight_no)} · ${esc(mdFromISO(f.date))}</span></div>
              ${
                r
                  ? `<div class="bpass-route">
                      <div class="bpass-ap"><div class="bpass-code">${esc(r.from)}</div><div class="bpass-time">${esc(r.dep)}</div></div>
                      <div class="bpass-plane" aria-hidden="true"><span>✈️</span></div>
                      <div class="bpass-ap"><div class="bpass-code">${esc(r.to)}</div><div class="bpass-time">${esc(r.arr)}${r.plus1 ? "<sup>+1</sup>" : ""}</div></div>
                    </div>`
                  : `<div class="fact-txt">${esc(f.route)}</div>`
              }
              <div class="bpass-foot">
                ${travelers.length ? `<span class="pill">👥 ${esc(travText)}</span>` : ""}
                <span class="pill pill--warn">⏰ 起飛前 60 分截止</span>
              </div>
            </div>
            <div class="bpass-stub">
              <span class="bpass-stub-lbl">訂位代號</span>
              <span class="pnr-chip">${esc(pnr)}</span>
            </div>
            <div class="bpass-more">${fold("🚌", isRet ? "報到與去機場" : "報到與出機場", facBody)}</div>
          </article>`;
      })
      .join("");

    const accs = state.trip.accommodations || [];
    if (barEl) {
      const svg = D("stayBar", accs);
      const total = accs.reduce((s, a) => s + (Number(a.nights) || 0), 0) || 1;
      barEl.innerHTML =
        svg ||
        `<div class="stay-strip" role="img" aria-label="住宿分段">
          ${accs
            .map((a) => {
              const c = THEME_COLOR[STAY_THEME[a.id] || "kanmon"];
              return `<div class="stay-strip-seg" style="flex:${Number(a.nights) || 1};background:${c};border-right:2px solid #fff">${esc(STAY_SHORT[a.id] || "")} ${esc(a.nights)}晚</div>`;
            })
            .join("")}
        </div>
        <div class="stay-strip-axis"><span>12/26</span><span>12/28</span><span>1/3</span><span>1/4</span><span>1/6</span></div>`;
      barEl.dataset.total = String(total);
    }

    const stayFields = [
      ["access_and_surroundings", "周邊"],
      ["brunch_breakfast_tip", "早餐"],
      ["move_in_logistics_1228", "搬家"],
      ["distance_and_shuttle", "接駁"],
      ["onsen_hours", "溫泉"],
      ["convenience_and_luggage", "行李"],
      ["breakfast_and_facilities", "設施"],
      ["luggage_note", "行李"],
      ["dinner_and_ny_note", "晚餐"],
      ["ny_2026_2027_note", "跨年"]
    ];
    const dt = (s) => {
      const m = String(s || "").match(/\d{4}-(\d{2})-(\d{2}).*?(\d{1,2}:\d{2})?$/);
      const t = String(s || "").match(/(\d{1,2}:\d{2})/);
      return m ? `${Number(m[1])}/${Number(m[2])}${t ? " " + t[1] : ""}` : String(s || "");
    };
    sEl.innerHTML = accs
      .map((s) => {
        const mapHref = safeHref(s.maps_url);
        const bookHref = safeHref(s.booking_url);
        const c = THEME_COLOR[STAY_THEME[s.id] || "kanmon"];
        const rows = stayFields.filter(([k]) => Boolean(s[k]));
        const details = rows.length
          ? `<dl class="kv">${rows.map(([k, lbl]) => `<dt>${lbl}</dt><dd>${formatRichText(s[k])}</dd>`).join("")}${s.address ? `<dt>地址</dt><dd>${esc(s.address)}</dd>` : ""}</dl>`
          : "";
        return `
          <article class="stay-row" style="--c:${c}">
            <div class="stay-row-main">
              <div class="stay-nights">${esc(s.nights)}<small>晚</small></div>
              <div style="min-width:0">
                <div class="stay-name">${esc(s.name_zh)}</div>
                <div class="stay-dates">${esc(dt(s.check_in))} → ${esc(dt(s.check_out))}</div>
              </div>
              <div class="stay-acts">
                ${mapHref ? `<a href="${esc(mapHref)}" target="_blank" rel="noopener noreferrer" class="icon-btn icon-btn--sm" aria-label="地圖">🗺️</a>` : ""}
                ${bookHref ? `<a href="${esc(bookHref)}" target="_blank" rel="noopener noreferrer" class="icon-btn icon-btn--sm" aria-label="訂單">🔗</a>` : ""}
              </div>
            </div>
            ${fold("📋", "住宿提醒", details, { count: rows.length ? `${rows.length} 項` : "" })}
          </article>`;
      })
      .join("");

    const tp = state.trip.transit_passes || {};
    const rec = tp.pass_analysis?.verdict_and_math?.recommendation || "";
    const recFirst = rec ? String(rec).replace(/\*\*/g, "").split(/(?<=[。！])/)[0] : "";
    const routesHtml = (tp.routes || [])
      .map((r) => {
        const lines = [];
        const kv = [
          ["時間", r.duration],
          ["費用", r.fare_jpy],
          ["票價", r.pass_price_jpy],
          ["包含", r.included],
          ["試算", r.comparison],
          ["時刻", r.schedule_2026],
          ["建議", r.recommended_option]
        ].filter(([, v]) => v);
        if (kv.length) lines.push(`<dl class="kv">${kv.map(([k, v]) => `<dt>${k}</dt><dd>${formatRichText(v)}</dd>`).join("")}</dl>`);
        if (Array.isArray(r.breakdown) && r.breakdown.length) lines.push(`<ul>${r.breakdown.map((x) => `<li>${formatRichText(x)}</li>`).join("")}</ul>`);
        if (Array.isArray(r.official_timetable_examples) && r.official_timetable_examples.length) {
          lines.push(`<ul>${r.official_timetable_examples.map((x) => `<li>${formatRichText(x)}</li>`).join("")}</ul>`);
        }
        if (r.verdict) lines.push(`<div class="tip-box"><strong>結論</strong> ${formatRichText(r.verdict)}</div>`);
        if (r.warning) lines.push(`<div class="warn-box">${formatRichText(r.warning)}</div>`);
        const strip = D("transferStrip", r);
        const rawFare = String(r.fare_jpy || r.pass_price_jpy || "");
        const fareMatch = rawFare.match(/\*\*\s*([¥￥]\s?[\d,]+)\s*\*\*/) || rawFare.replace(/\*\*/g, "").match(/([¥￥]\s?[\d,]+)/);
        const fareText = fareMatch ? fareMatch[1].replace(/\s+/g, "") : "";
        const mins = String(r.duration || "").replace(/\*\*/g, "");
        const cleanRouteName = String(r.name || "").replace(/[（(][^）)]*[）)]/g, "");
        return `
          <article class="route-card">
            <div class="route-card-head">
              <span class="route-card-name">${modeIcon(`${cleanRouteName} ${r.duration || ""} ${r.fare_jpy || ""}`)} ${esc(clip(r.name, 30))}</span>
              ${fareText ? `<span class="pill">${esc(fareText)}</span>` : ""}
            </div>
            <div class="route-card-strip">${strip || `<div class="tl-move-text">⏱ ${esc(clip(mins || r.verdict || "", 40))}</div>`}</div>
            ${fold("📋", "細節與班次", lines.join(""))}
          </article>`;
      })
      .join("");

    pEl.innerHTML = `
      ${recFirst ? `<div class="verdict"><span class="verdict-ico" aria-hidden="true">🎫</span><div><b>套票結論</b><br>${esc(clip(recFirst, 90))}</div></div>` : ""}
      ${routesHtml}
      ${rec && rec.length > recFirst.length + 2 ? `<div class="fold-group">${fold("🧮", "套票完整試算", `<div>${formatRichText(rec)}</div>`)}</div>` : ""}`;
  }

  /* ------------------------------------------------------------------------
     "⋯ 更多" Menu (WFA, YouTube, Download JSON, Methodology, Share)
     ------------------------------------------------------------------------ */
  function openMoreMenu() {
    const nCafe = (state.trip?.wfa_guide?.cafes || []).length;
    const nVid = (state.trip?.youtube_library?.videos || []).length;
    const nCh = (state.channels?.items || []).length;
    openSheet(
      "更多工具",
      `
      <div class="menu-grid">
        <button type="button" class="menu-tile" id="mShare"><span class="menu-tile-ico" aria-hidden="true">🔗</span><span class="menu-tile-lbl">分享</span><span class="menu-tile-sub">連結含收藏</span></button>
        <button type="button" class="menu-tile" id="mWfa"><span class="menu-tile-ico" aria-hidden="true">💻</span><span class="menu-tile-lbl">WFA 咖啡</span><span class="menu-tile-sub">${nCafe} 間可工作</span></button>
        <button type="button" class="menu-tile" id="mYt"><span class="menu-tile-ico" aria-hidden="true">▶️</span><span class="menu-tile-lbl">YouTuber</span><span class="menu-tile-sub">${nVid} 部影片</span></button>
        <button type="button" class="menu-tile" id="mDl"><span class="menu-tile-ico" aria-hidden="true">⬇️</span><span class="menu-tile-lbl">下載 JSON</span><span class="menu-tile-sub">${nCh} 個頻道</span></button>
        <button type="button" class="menu-tile" id="mMethod"><span class="menu-tile-ico" aria-hidden="true">🔍</span><span class="menu-tile-lbl">方法說明</span><span class="menu-tile-sub">資料怎麼來</span></button>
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
      container.innerHTML = filtered.length
        ? filtered
            .map((c) => {
              const m = safeHref(c.google_maps_url);
              return `
                <div class="list-card">
                  <div style="min-width:0">
                    <div class="list-card-title">${esc(c.name_zh)}</div>
                    <div class="sheet-badges">
                      ${c.area ? `<span class="pill">📍 ${esc(clip(c.area, 10))}</span>` : ""}
                      ${c.has_wifi ? `<span class="pill pill--wfa">📶 Wi-Fi</span>` : ""}
                      ${c.has_power ? `<span class="pill pill--wfa">⚡ 插座</span>` : ""}
                    </div>
                    ${c.ny_status_1228_1231 ? `<div class="list-card-sub">🗓️ ${esc(clip(c.ny_status_1228_1231, 70))}</div>` : ""}
                  </div>
                  ${m ? `<a href="${esc(m)}" target="_blank" rel="noopener noreferrer" class="icon-btn" aria-label="導航到 ${esc(c.name_zh)}">🗺️</a>` : ""}
                </div>`;
            })
            .join("")
        : `<div class="note-card">沒有符合條件的咖啡廳</div>`;
    };

    openSheet(
      "💻 WFA 咖啡廳",
      `
      <div class="filter-row">
        <button type="button" class="filter-chip ${state.wfaFilter === "all" ? "is-active" : ""}" data-wf="all">全部</button>
        <button type="button" class="filter-chip ${state.wfaFilter === "power" ? "is-active" : ""}" data-wf="power">⚡ 有插座</button>
        <button type="button" class="filter-chip ${state.wfaFilter === "dec31" ? "is-active" : ""}" data-wf="dec31">12/31 有開</button>
      </div>
      <div id="wfaListBox" style="display:grid;gap:8px;"></div>`,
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
            const spotsBody = spots.length
              ? `<div class="src-links">${spots
                  .map((sp) => {
                    const sh = safeHref(sp.youtube_link);
                    return sh
                      ? `<a class="src-link" href="${esc(sh)}" target="_blank" rel="noopener noreferrer">▶ ${esc(sp.timestamp)} ${esc(clip(sp.name_zh, 10))}</a>`
                      : `<span class="src-link">${esc(clip(sp.name_zh, 10))}</span>`;
                  })
                  .join("")}</div>`
              : "";
            return `
              <div class="route-card">
                <div class="list-card" style="border:0">
                  <div style="min-width:0">
                    <div class="list-card-title">${esc(clip(v.title, 46))}</div>
                    <div class="list-card-sub">📺 ${esc(v.channel_title)} · ${esc(String(v.region_tag || "").split("（")[0])}</div>
                  </div>
                  ${vh ? `<a href="${esc(vh)}" target="_blank" rel="noopener noreferrer" class="icon-btn" style="background:var(--mojiko);color:#fff;border-color:var(--mojiko)" aria-label="看影片">▶</a>` : ""}
                </div>
                ${fold("📍", "影片中的景點", spotsBody, { count: spots.length ? `${spots.length} 個` : "" })}
              </div>`;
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
          <input type="search" id="chSearchBox" class="menu-search" placeholder="搜尋頻道…" value="${esc(state.chQuery)}" aria-label="搜尋頻道" />
          ${list
            .map((c) => {
              const href = safeHref(c.channel_url);
              return `
                <div class="list-card">
                  <div style="min-width:0">
                    <div class="list-card-title">${c.is_new ? "✨ " : ""}${esc(c.name)}</div>
                    ${c.focus ? `<div class="list-card-sub">${esc(clip(c.focus, 60))}</div>` : ""}
                  </div>
                  ${href ? `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer" class="icon-btn icon-btn--sm" aria-label="前往頻道 ${esc(c.name)}">↗</a>` : ""}
                </div>`;
            })
            .join("")}`;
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
        <button type="button" class="filter-chip ${state.ytView === "videos" ? "is-active" : ""}" data-yv="videos">影片 ${videos.length}</button>
        <button type="button" class="filter-chip ${state.ytView === "channels" ? "is-active" : ""}" data-yv="channels">頻道 ${channels.length}</button>
      </div>
      <div id="ytBox" style="display:grid;gap:8px;"></div>`,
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
      "🔍 資料來源與方法",
      `
      <div class="act-row" style="margin-top:0">
        <div class="act" style="cursor:default"><span class="act-ico" aria-hidden="true">📺</span><span>YouTube 字幕</span></div>
        <div class="act" style="cursor:default"><span class="act-ico" aria-hidden="true">🏛️</span><span>官網核實</span></div>
        <div class="act" style="cursor:default"><span class="act-ico" aria-hidden="true">📅</span><span>${esc(state.trip?.meta?.updated_at || "2026-12-23")}</span></div>
      </div>
      <div class="note-card" style="margin-top:12px">${formatRichText(note)}</div>
      <div class="note-card">出發前若遇臨時公告，請以各景點官方網站最新資訊為準。</div>`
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
