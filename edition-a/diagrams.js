/*!
 * diagrams.js — 北九州跨年旅遊網站的內嵌 SVG 示意圖庫（Vanilla JS、無依賴）
 * 所有函式回傳 SVG「字串」；輸入為 null/undefined 或解析失敗時回傳 ""。
 * 配色只用：暖木 #C89B6D、霧綠 #6B8F71、紅磚 #A4452C、海峽深藍 #1F3A5F、米白 #F7F1E6、墨 #2B2B2B。
 * 大圖（tripMap/dayClock/hoursBar/transferStrip/weatherSun/stayBar）以 width:100% 縮放；
 * 小圖（statusBadge/priceMeter）以固定高度 + width:auto 內聯顯示（可由 CSS 覆寫 .dg-badge/.dg-price）。
 */
(function (root) {
  'use strict';

  var C = {
    wood: '#C89B6D', green: '#6B8F71', brick: '#A4452C', navy: '#1F3A5F',
    paper: '#F7F1E6', ink: '#2B2B2B'
  };
  var FONT = 'font-family="system-ui,-apple-system,\'Segoe UI\',\'Noto Sans TC\',\'PingFang TC\',sans-serif"';
  var BLOCK = 'style="width:100%;height:auto;display:block"';

  /* ------------------------------------------------------------------ utils */

  /** HTML/XML escape. @param {*} s @returns {string} */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function r1(n) { return Math.round(n * 10) / 10; }
  function strip(s) { return String(s == null ? '' : s).replace(/\*\*/g, ''); }

  /** 粗估文字寬度（CJK 1em、ASCII 0.58em）。 */
  function textW(s, size) {
    var w = 0, str = String(s);
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      w += (c > 0x2E80) ? 1 : (c >= 0x2000 ? 0.9 : 0.58);
    }
    return w * (size || 12);
  }

  function svgOpen(w, h, cls, label, style) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" ' +
      'width="' + w + '" height="' + h + '" class="dg ' + cls + '" ' + (style || BLOCK) +
      ' role="img" aria-label="' + esc(label) + '" ' + FONT + '>' +
      '<title>' + esc(label) + '</title>';
  }

  function txt(x, y, s, o) {
    o = o || {};
    return '<text x="' + r1(x) + '" y="' + r1(y) + '" font-size="' + (o.size || 12) + '"' +
      ' fill="' + (o.fill || C.ink) + '"' +
      (o.anchor ? ' text-anchor="' + o.anchor + '"' : '') +
      (o.weight ? ' font-weight="' + o.weight + '"' : '') +
      (o.opacity != null ? ' fill-opacity="' + o.opacity + '"' : '') +
      (o.halo ? ' stroke="' + o.halo + '" stroke-width="3" stroke-linejoin="round" paint-order="stroke"' : '') +
      '>' + esc(s) + '</text>';
  }

  /** "HH:MM" → 分鐘數；失敗回傳 null。 */
  function hm(s) {
    var m = /(\d{1,2})[:：](\d{2})/.exec(String(s == null ? '' : s));
    if (!m) return null;
    var h = +m[1], mi = +m[2];
    if (h > 30 || mi > 59) return null;
    return h * 60 + mi;
  }
  function fmt(min) {
    min = Math.round(min);
    if (min === 1440) return '24:00';
    var h = Math.floor(min / 60) % 24, m = min % 60;
    return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
  }

  var RANGE_RE = /(\d{1,2})[:：](\d{2})\s*(?:[–\-~〜～]|至|到)\s*(?:翌日?|隔日|末班)?\s*(\d{1,2})[:：](\d{2})/g;

  /** 解析 "1h25m"、"約 60m"、"約 2.5h"、"40 分" 為分鐘；失敗 null。 */
  function parseDuration(s) {
    s = String(s == null ? '' : s);
    var h = /(\d+(?:\.\d+)?)\s*(?:h|小時)/.exec(s);
    var m = /(\d+)\s*(?:m(?![a-z])|分|min)/.exec(s.replace(/(\d+(?:\.\d+)?)\s*(?:h|小時)/, ''));
    if (!h && !m) return null;
    return Math.round((h ? parseFloat(h[1]) * 60 : 0) + (m ? +m[1] : 0));
  }

  /**
   * 解析行程時間字串。
   * @param {string} timeStr 例："10:40–11:45"、"原 09:00｜建議 11:35"、"23:00–01:15"、"18:00–晚間"
   * @param {string} [durationStr] 例："1h25m"，無結束時間時用來推算
   * @returns {{start:number,end:number,open:boolean}|null} 分鐘數（跨午夜 end>1440）；open=結束時間為推算
   */
  function parseItemTime(timeStr, durationStr) {
    if (timeStr == null) return null;
    var s = String(timeStr);
    var k = s.lastIndexOf('建議');
    if (k >= 0 && hm(s.slice(k)) != null) s = s.slice(k);
    RANGE_RE.lastIndex = 0;
    var m = RANGE_RE.exec(s);
    if (m) {
      var a = +m[1] * 60 + +m[2], b = +m[3] * 60 + +m[4];
      if (b <= a) b += 1440;
      return { start: a, end: b, open: false };
    }
    var st = hm(s);
    if (st == null) return null;
    var d = parseDuration(durationStr);
    if (/晚間/.test(s)) d = Math.max(d || 0, 180);
    return { start: st, end: st + (d && d < 600 ? d : 30), open: true };
  }

  /**
   * 從營業時間文字抽出營業區段（分鐘）。先去除括號補充，依 ｜； 分主句取第一個含時間的句子，
   * 並切 ／/ 避免週一–四/假日/季節等多套時段重疊（同日午晚不重疊兩段仍保留），最後排序並合併相接區段。
   * @param {string} s 例："11:00–15:00（L.O. 14:30）｜公休：週一"、"月–土 11:30–15:00、17:00–23:00；日 …"
   * @returns {Array<[number,number]>}
   */
  function parseOpenRanges(s) {
    s = strip(s);
    if (!s) return [];
    if (/24\s*(?:小時|時間|h)|全天|24H/i.test(s.split(/[｜|]/)[0])) return [[0, 1440]];
    var ALT_RE = /週|平日|假日|土日|日祝|週末|月[–\-~]|夏季|冬季|\d+\s*[–\-~]\s*\d+\s*月|Google|部分|官網|通常/i;
    function scan(str) {
      var list = [], m;
      RANGE_RE.lastIndex = 0;
      while ((m = RANGE_RE.exec(str))) {
        var a = +m[1] * 60 + +m[2], b = +m[3] * 60 + +m[4];
        if (b <= a) b += 1440;
        list.push([a, b]);
      }
      return list;
    }
    function extract(text) {
      var clauses = text.split(/[｜|；;\n]/);
      for (var i = 0; i < clauses.length; i++) {
        var subs = clauses[i].split(/[／/]/), out = [];
        for (var j = 0; j < subs.length; j++) {
          var found = scan(subs[j]);
          if (!found.length) continue;
          if (!out.length) {
            out = found;
          } else if (!ALT_RE.test(subs[j])) {
            var maxEnd = out[out.length - 1][1];
            if (found.every(function (r) { return r[0] >= maxEnd + 5; })) out = out.concat(found);
          }
        }
        if (out.length) {
          out.sort(function (a, b) { return a[0] - b[0]; });
          var merged = [out[0].slice()];
          for (var k = 1; k < out.length; k++) {
            var prev = merged[merged.length - 1];
            if (out[k][0] <= prev[1] + 5) prev[1] = Math.max(prev[1], out[k][1]);
            else merged.push(out[k].slice());
          }
          return merged.slice(0, 4);
        }
      }
      return [];
    }
    var noParen = s.replace(/[（(][^）)]*[）)]/g, '');
    var res = extract(noParen);
    return res.length ? res : extract(s);
  }

  /* ------------------------------------------------------------------ icons */

  /** 14×14 交通小圖示（以 x,y 為左上角）。mode: train|metro|bus|boat|walk|car|plane */
  function icon(mode, x, y, color) {
    var c = color || C.ink, p = '<g transform="translate(' + r1(x) + ',' + r1(y) + ')">', e = '</g>';
    switch (mode) {
      case 'train':
      case 'metro':
        return p + '<rect x="2" y="0.5" width="10" height="10.5" rx="2.5" fill="' + c + '"/>' +
          '<rect x="3.6" y="2.2" width="6.8" height="3.6" rx="0.8" fill="' + C.paper + '"/>' +
          '<circle cx="4.6" cy="8.4" r="0.9" fill="' + C.paper + '"/><circle cx="9.4" cy="8.4" r="0.9" fill="' + C.paper + '"/>' +
          '<path d="M3.5 11 L2 13.5 M10.5 11 L12 13.5" stroke="' + c + '" stroke-width="1.3" stroke-linecap="round"/>' +
          (mode === 'metro' ? '<rect x="2" y="0.5" width="10" height="1.4" rx="0.7" fill="' + C.paper + '" fill-opacity=".5"/>' : '') + e;
      case 'bus':
        return p + '<rect x="0.5" y="1.5" width="13" height="9.5" rx="2" fill="' + c + '"/>' +
          '<rect x="2" y="3" width="10" height="3.4" rx="0.6" fill="' + C.paper + '"/>' +
          '<circle cx="3.6" cy="11.6" r="1.7" fill="' + c + '" stroke="' + C.paper + '" stroke-width="0.8"/>' +
          '<circle cx="10.4" cy="11.6" r="1.7" fill="' + c + '" stroke="' + C.paper + '" stroke-width="0.8"/>' + e;
      case 'boat':
        return p + '<path d="M1 8 H13 L11 12 H3 Z" fill="' + c + '"/>' +
          '<rect x="4" y="3.5" width="6" height="4" rx="0.8" fill="' + c + '"/>' +
          '<rect x="5.2" y="4.6" width="1.6" height="1.6" fill="' + C.paper + '"/><rect x="7.6" y="4.6" width="1.6" height="1.6" fill="' + C.paper + '"/>' +
          '<path d="M0.5 13.4 Q2.2 12.4 3.9 13.4 T7.3 13.4 T10.7 13.4 T13.6 13.4" fill="none" stroke="' + c + '" stroke-width="0.9"/>' + e;
      case 'walk':
        return p + '<circle cx="7.6" cy="1.9" r="1.7" fill="' + c + '"/>' +
          '<path d="M7.2 4.4 L6.2 8.4 L8.6 10.6 L9.4 13.4 M6.2 8.4 L4.6 13.4 M7 5.2 L4.6 7.2 M7.4 5.2 L9.8 7.4" fill="none" stroke="' + c + '" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>' + e;
      case 'car':
        return p + '<path d="M1 9.5 V7.2 L3.2 3.6 H10.8 L13 7.2 V9.5 Z" fill="' + c + '"/>' +
          '<path d="M4.2 4.8 H9.8 L11.2 7 H2.8 Z" fill="' + C.paper + '"/>' +
          '<circle cx="4" cy="10.2" r="1.7" fill="' + c + '" stroke="' + C.paper + '" stroke-width="0.8"/>' +
          '<circle cx="10" cy="10.2" r="1.7" fill="' + c + '" stroke="' + C.paper + '" stroke-width="0.8"/>' + e;
      case 'plane':
        return p + '<path d="M7 0.8 C7.9 0.8 8.1 2 8.1 3 V5.6 L13.4 8.6 V10 L8.1 8.4 V11.2 L9.8 12.5 V13.5 L7 12.7 L4.2 13.5 V12.5 L5.9 11.2 V8.4 L0.6 10 V8.6 L5.9 5.6 V3 C5.9 2 6.1 0.8 7 0.8 Z" fill="' + c + '"/>' + e;
      default:
        return p + '<circle cx="7" cy="7" r="3" fill="' + c + '"/>' + e;
    }
  }

  /** 5 尖房子小圖示，以 x,y 為左上角，約 11×10。 */
  function house(x, y, color) {
    return '<path transform="translate(' + r1(x) + ',' + r1(y) + ')" d="M0.5 5 L5.5 0.6 L10.5 5 V10 H0.5 Z M4 10 V6.6 H7 V10" fill="' + color + '" stroke="' + color + '" stroke-width="0.6" stroke-linejoin="round"/>';
  }

  /* --------------------------------------------------------------- tripMap */

  var NODES = {
    kkj: { x: 356, y: 118, label: 'KKJ 機場', lx: 0, ly: 20, anchor: 'middle' },
    kokura: { x: 276, y: 82, label: '小倉', lx: -10, ly: -3, anchor: 'end' },
    mojiko: { x: 306, y: 58, label: '門司港', lx: -8, ly: 2, anchor: 'end' },
    shimonoseki: { x: 338, y: 20, label: '下關', lx: 9, ly: 4, anchor: 'start' },
    fujisaki: { x: 70, y: 128, label: '藤崎', lx: -8, ly: 4, anchor: 'end' },
    hakata: { x: 130, y: 122, label: '博多・天神', lx: 8, ly: -4, anchor: 'start' },
    dazaifu: { x: 160, y: 165, label: '太宰府', lx: 9, ly: 4, anchor: 'start' },
    yanagawa: { x: 112, y: 214, label: '柳川', lx: 9, ly: 4, anchor: 'start' },
    yufuin: { x: 282, y: 196, label: '由布院', lx: 9, ly: 4, anchor: 'start' },
    takachiho: { x: 232, y: 262, label: '高千穗', lx: 9, ly: 4, anchor: 'start' }
  };
  var RN_MAP = {
    kkj: ['kkj'], kokura: ['kokura', 'mojiko', 'shimonoseki'], fujisaki: ['fujisaki'], hakata: ['hakata'],
    yanagawa: ['yanagawa', 'dazaifu'], yufuin: ['yufuin'], takachiho: ['takachiho']
  };
  var LEGS = [
    { day: 1, color: C.navy, pts: ['kkj', [318, 100], 'kokura', [205, 100], 'hakata', [100, 118], 'fujisaki'], label: '抵達', lp: [224, 96] },
    { day: 2, color: C.wood, dash: true, pts: ['fujisaki', [62, 178], 'yanagawa', [150, 200], 'dazaifu', [108, 152], 'fujisaki'], label: '柳川・太宰府', lp: [68, 186] },
    { day: 3, color: C.wood, pts: ['fujisaki', [100, 140], 'hakata'], label: '搬家', lp: [100, 146] },
    { day: 7, color: C.wood, dash: true, pts: ['hakata', [176, 222], 'takachiho', [212, 186], 'hakata'], label: '高千穗', lp: [182, 236] },
    { day: 9, color: C.green, pts: ['hakata', [214, 150], 'yufuin'], label: '往由布院', lp: [222, 152] },
    { day: 10, color: C.brick, pts: ['yufuin', [318, 150], 'kokura'], label: '往小倉', lp: [326, 158] },
    { day: 11, color: C.brick, dash: true, pts: ['kokura', 'mojiko', 'shimonoseki'], label: '門司・下關', lp: [349, 82] },
    { day: 12, color: C.navy, pts: ['kokura', [300, 116], 'kkj'], label: '回程', lp: [300, 124] }
  ];
  var STAY_META = [
    { re: /fujisaki|藤崎/i, short: '藤崎', node: 'fujisaki', color: C.wood, pos: [8, 85] },
    { re: /minoshima|美野島|博多/i, short: '博多', node: 'hakata', color: C.wood, pos: [62, 62] },
    { re: /shuhokan|秀峰|由布院|湯布院|yufuin/i, short: '由布院', node: 'yufuin', color: C.green, pos: [250, 230] },
    { re: /kokura|小倉/i, short: '小倉', node: 'kokura', color: C.brick, pos: [150, 40] }
  ];

  function pt(p) { return typeof p === 'string' ? [NODES[p].x, NODES[p].y] : p; }
  /** Catmull-Rom 平滑曲線 → SVG path d。 */
  function smooth(pts) {
    if (pts.length < 2) return '';
    var d = 'M' + r1(pts[0][0]) + ' ' + r1(pts[0][1]);
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += ' C' + r1(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + r1(p1[1] + (p2[1] - p0[1]) / 6) + ' ' +
        r1(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + r1(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + r1(p2[0]) + ' ' + r1(p2[1]);
    }
    return d;
  }
  function arrowHead(a, b, color, op) {
    var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
    return '<path d="M-4 -3.6 L3 0 L-4 3.6" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="' + op + '" transform="translate(' + r1(mx) + ',' + r1(my) + ') rotate(' + r1(ang) + ')"/>';
  }
  function mdDate(s) {
    var m = /(\d{4})-(\d{1,2})-(\d{1,2})/.exec(String(s || ''));
    return m ? (+m[2]) + '/' + (+m[3]) : '';
  }
  function pill(x, y, label, fill, textFill, op, size) {
    size = size || 11;
    var w = textW(label, size) + 10, h = size + 6;
    return '<g opacity="' + op + '"><rect x="' + r1(x - w / 2) + '" y="' + r1(y - h / 2) + '" width="' + r1(w) + '" height="' + h + '" rx="' + (h / 2) + '" fill="' + fill + '" stroke="' + C.paper + '" stroke-width="1.5"/>' +
      txt(x, y + size * 0.36, label, { size: size, fill: textFill || C.paper, anchor: 'middle', weight: 600 }) + '</g>';
  }

  /**
   * 手繪感北九州示意地圖（4:3）。線＝實際移動路線（帶日期標籤與方向箭頭），虛線＝當日來回，🏠＝住宿區段。
   * @param {object} data 整份 trip-data.json（用 days[].date、accommodations[]、route_nodes[]）
   * @param {number} [activeDay] 1–12：高亮當天路線與所在地，其它淡化
   * @returns {string} <svg viewBox="0 0 400 300"> 字串；data 為空回傳 ""
   */
  function tripMap(data, activeDay) {
    if (!data || typeof data !== 'object') return '';
    var days = Array.isArray(data.days) ? data.days : [];
    var dateOf = {};
    days.forEach(function (d) { if (d && d.day_number) dateOf[d.day_number] = mdDate(d.date); });
    var FALLBACK = ['', '12/26', '12/27', '12/28', '12/29', '12/30', '12/31', '1/1', '1/2', '1/3', '1/4', '1/5', '1/6'];
    function dd(n) { return dateOf[n] || FALLBACK[n] || ''; }
    var act = +activeDay || 0;
    var o = svgOpen(400, 300, 'dg-map', '行程示意地圖：線條為移動路線，標籤為日期');
    // sea + land
    o += '<rect width="400" height="300" fill="' + C.navy + '" fill-opacity=".07"/>';
    o += '<path d="M14,128 C30,110 60,104 88,108 C110,100 128,98 140,104 C152,110 162,104 172,98 C200,86 230,72 262,62 C280,56 296,52 306,44 C312,38 320,40 322,48 C326,62 338,70 346,82 C352,100 348,122 340,140 C334,160 346,182 342,206 C338,236 322,262 306,300 L40,300 C46,276 60,256 80,246 C90,240 96,234 96,224 C92,212 80,206 68,208 C52,210 38,196 30,178 C20,160 10,146 14,128 Z" fill="' + C.paper + '" stroke="' + C.ink + '" stroke-opacity=".45" stroke-width="1.2" stroke-linejoin="round"/>';
    o += '<path d="M15.5,130 C31,113 61,106.5 88,110.5 M174,100 C202,88 232,74 263,64.5" fill="none" stroke="' + C.ink + '" stroke-opacity=".18" stroke-width=".8"/>';
    o += '<path d="M284,0 C296,14 310,22 326,26 C344,30 362,22 400,10 L400,0 Z" fill="' + C.paper + '" stroke="' + C.ink + '" stroke-opacity=".45" stroke-width="1.2"/>';
    // mountains (阿蘇・九重)
    o += '<path d="M190,262 l8,-11 l8,11 M202,262 l7,-9 l7,9 M244,186 l7,-10 l7,10" fill="none" stroke="' + C.green + '" stroke-opacity=".55" stroke-width="1.3" stroke-linejoin="round"/>';
    // waves + sea names
    o += '<path d="M30 28 q5 -4 10 0 t10 0 M178 22 q5 -4 10 0 t10 0 M226 34 q5 -4 10 0 t10 0" fill="none" stroke="' + C.navy + '" stroke-opacity=".3" stroke-width="1"/>';
    o += txt(110, 30, '玄界灘', { size: 11, fill: C.navy, opacity: 0.5, anchor: 'middle' });
    o += txt(44, 232, '有明海', { size: 11, fill: C.navy, opacity: 0.5, anchor: 'middle' });
    o += txt(370, 44, '關門海峽', { size: 11, fill: C.navy, opacity: 0.75, anchor: 'middle', weight: 600 });
    o += '<path d="M316 40 L334 37" stroke="' + C.navy + '" stroke-opacity=".45" stroke-width="1" stroke-dasharray="2 2"/>';

    // legs
    var labels = '';
    LEGS.forEach(function (L) {
      var on = !act || L.day === act;
      var op = on ? 1 : 0.22;
      var pts = L.pts.map(pt);
      var d = smooth(pts);
      var sw = act && on ? 4.2 : 3;
      o += '<g class="dg-leg" data-day="' + L.day + '">';
      o += '<path d="' + d + '" fill="none" stroke="' + C.paper + '" stroke-width="' + (sw + 2.4) + '" stroke-linecap="round" opacity="' + op + '"/>';
      o += '<path d="' + d + '" fill="none" stroke="' + L.color + '" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round"' +
        (L.dash ? ' stroke-dasharray="7 5"' : '') + ' opacity="' + op + '"/>';
      // sketchy double line
      o += '<path d="' + d + '" fill="none" stroke="' + L.color + '" stroke-width=".8" opacity="' + (op * 0.45) + '" transform="translate(1.2,-1)"/>';
      // direction arrows on first segment(s)
      var segIdx = Math.max(0, Math.floor((pts.length - 1) / 3));
      o += arrowHead(pts[segIdx], pts[segIdx + 1], L.color, op);
      if (pts.length > 3) o += arrowHead(pts[pts.length - 2], pts[pts.length - 1], L.color, op);
      o += '</g>';
      labels += pill(L.lp[0], L.lp[1], dd(L.day) + ' ' + L.label, L.color, C.paper, on ? 1 : 0.35);
    });

    // active-day node rings via route_nodes
    var ringNodes = {};
    if (act) {
      (Array.isArray(data.route_nodes) ? data.route_nodes : []).forEach(function (rn) {
        if (rn && Array.isArray(rn.target_days) && rn.target_days.indexOf(act) >= 0) {
          (RN_MAP[rn.id] || []).forEach(function (k) { ringNodes[k] = 1; });
        }
      });
      LEGS.forEach(function (L) { if (L.day === act) L.pts.forEach(function (p) { if (typeof p === 'string') ringNodes[p] = 1; }); });
    }
    // nodes
    Object.keys(NODES).forEach(function (k) {
      var n = NODES[k];
      if (ringNodes[k]) o += '<circle cx="' + n.x + '" cy="' + n.y + '" r="9" fill="' + C.brick + '" fill-opacity=".18" stroke="' + C.brick + '" stroke-width="1.4"/>';
      if (k === 'kkj') o += icon('plane', n.x - 7, n.y - 7, C.navy);
      else o += '<circle cx="' + n.x + '" cy="' + n.y + '" r="4.2" fill="' + C.paper + '" stroke="' + C.ink + '" stroke-width="1.8"/>';
      o += txt(n.x + n.lx, n.y + n.ly, n.label, { size: 12, anchor: n.anchor, weight: 600, halo: C.paper });
    });
    o += labels;

    // stays
    var accs = Array.isArray(data.accommodations) ? data.accommodations : [];
    accs.forEach(function (a) {
      if (!a) return;
      var key = (a.id || '') + ' ' + (a.name_zh || '') + ' ' + (a.name_ja || '');
      var meta = null;
      for (var i = 0; i < STAY_META.length; i++) if (STAY_META[i].re.test(key)) { meta = STAY_META[i]; break; }
      if (!meta) return;
      var ci = mdDate(a.check_in), co = mdDate(a.check_out);
      if (ci && co && ci.split('/')[0] === co.split('/')[0]) co = co.split('/')[1];
      var label = meta.short + ' ' + ci + '–' + co + (a.nights ? ' · ' + a.nights + '晚' : '');
      var w = textW(label, 11) + 26, x = meta.pos[0], y = meta.pos[1];
      var on = !act || ringNodes[meta.node];
      o += '<g class="dg-stay" opacity="' + (on ? 1 : 0.4) + '">';
      var n = NODES[meta.node];
      var ax = Math.max(x + 8, Math.min(x + w - 8, n.x));
      o += '<path d="M' + r1(ax) + ' ' + (n.y > y ? y + 9 : y - 9) + ' L' + n.x + ' ' + n.y + '" stroke="' + meta.color + '" stroke-width="1" stroke-dasharray="1.5 2.5" opacity=".9"/>';
      o += '<rect x="' + r1(x) + '" y="' + (y - 9) + '" width="' + r1(w) + '" height="18" rx="4" fill="' + C.paper + '" stroke="' + meta.color + '" stroke-width="1.6"/>';
      o += house(x + 6, y - 5.5, meta.color);
      o += txt(x + 20, y + 4, label, { size: 11, fill: C.ink, weight: 600 });
      o += '</g>';
    });

    // active-day chip
    if (act) {
      var dtxt = 'Day ' + act + ' · ' + dd(act);
      o += pill(10 + (textW(dtxt, 12) + 10) / 2, 14, dtxt, C.ink, C.paper, 1, 12);
    }
    // legend
    o += '<g transform="translate(8,246)"><rect width="104" height="48" rx="6" fill="' + C.paper + '" fill-opacity=".94" stroke="' + C.ink + '" stroke-opacity=".25"/>' +
      '<path d="M8 12 H30" stroke="' + C.ink + '" stroke-width="3" stroke-linecap="round"/>' + arrowHead([8, 12], [30, 12], C.paper, 1) +
      txt(36, 16, '移動路線', { size: 11 }) +
      '<path d="M8 26 H30" stroke="' + C.ink + '" stroke-width="3" stroke-linecap="round" stroke-dasharray="6 4"/>' + txt(36, 30, '當日來回', { size: 11 }) +
      house(13, 35.5, C.ink) + txt(36, 44, '住宿・日期', { size: 11 }) + '</g>';
    return o + '</svg>';
  }

  /* -------------------------------------------------------------- dayClock */

  var SRC = {
    user: { color: C.brick, label: '我的' },
    ai: { color: C.wood, label: '推薦' },
    logistics: { color: C.green, label: '交通住宿' },
    wfa: { color: C.navy, label: 'WFA' }
  };

  /**
   * 一天 6:00–24:00 橫向時間尺。❤️我的＝紅磚、✨推薦＝暖木、交通/住宿＝霧綠、💻WFA＝深藍半透明帶狀；
   * 標出 ≥90 分鐘空檔。每個行程元素帶 data-idx（原 items 陣列索引）與 class="dg-item"，可綁點擊。
   * @param {Array<object>} items days[].items（用 time/duration/source/name_zh）
   * @param {{width?:number, numbers?:boolean}} [opts] width 預設 360；numbers 預設 true（圓點內顯示 idx+1）
   * @returns {string} <svg> 字串；items 非陣列或無可解析時間回傳 ""
   */
  function dayClock(items, opts) {
    if (!Array.isArray(items) || !items.length) return '';
    opts = opts || {};
    var W = opts.width || 360, PADL = 10, PADR = 12, T0 = 360, T1 = 1440;
    var showNum = opts.numbers !== false;
    var span = W - PADL - PADR;
    function X(min) { return PADL + (Math.max(T0, Math.min(T1, min)) - T0) / (T1 - T0) * span; }
    var ev = [], untimed = 0;
    items.forEach(function (it, i) {
      if (!it) return;
      var t = parseItemTime(it.time, it.duration);
      if (!t || t.end < T0) { untimed++; return; }
      ev.push({ i: i, it: it, s: Math.max(t.start, T0 - 30), e: t.end, src: SRC[it.source] ? it.source : 'ai', over: t.end > T1 });
    });
    if (!ev.length) return '';
    ev.sort(function (a, b) { return a.s - b.s; });
    // lanes (non-WFA); dot diameter counts as occupied width. Dense days → smaller dots without numbers.
    var R, lanesEnd;
    function assign(r) {
      lanesEnd = [];
      var minPx = (r * 2 + 3) / span * (T1 - T0);
      ev.forEach(function (e) {
        if (e.src === 'wfa') return;
        var occEnd = Math.max(e.e, e.s + minPx);
        for (var l = 0; l < lanesEnd.length; l++) if (lanesEnd[l] <= e.s) break;
        e.lane = l; lanesEnd[l] = occEnd;
      });
      return lanesEnd.length;
    }
    R = 7;
    if (assign(R) > 3) { R = 4.5; showNum = false; assign(R); }
    var nL = Math.max(1, lanesEnd.length), LH = R * 2 + 4, top = 22, plotH = nL * LH + 6, axisY = top + plotH;
    var H = axisY + 30;
    var o = svgOpen(W, H, 'dg-clock', '當日時間尺 6:00–24:00');
    // legend
    var lx = PADL;
    [['user', '我的'], ['ai', '推薦'], ['logistics', '交通'], ['wfa', 'WFA']].forEach(function (p) {
      var col = SRC[p[0]].color;
      if (p[0] === 'wfa') o += '<rect x="' + lx + '" y="5" width="14" height="10" rx="2" fill="' + col + '" fill-opacity=".22"/>';
      else o += '<circle cx="' + (lx + 5) + '" cy="10" r="5" fill="' + col + '"/>';
      o += txt(lx + (p[0] === 'wfa' ? 18 : 13), 14, p[1], { size: 11 });
      lx += (p[0] === 'wfa' ? 18 : 13) + textW(p[1], 11) + 12;
    });
    if (untimed) o += txt(W - PADR, 14, '＋' + untimed + ' 未定時', { size: 11, anchor: 'end', opacity: 0.6 });
    // plot bg + grid
    o += '<rect x="' + PADL + '" y="' + top + '" width="' + span + '" height="' + plotH + '" rx="4" fill="' + C.ink + '" fill-opacity=".04"/>';
    for (var h = 6; h <= 24; h += 3) {
      var gx = X(h * 60);
      o += '<path d="M' + r1(gx) + ' ' + top + ' V' + (axisY + 4) + '" stroke="' + C.ink + '" stroke-opacity="' + (h % 6 ? 0.08 : 0.16) + '" stroke-width="1"/>';
      o += txt(gx, axisY + 16, String(h), { size: 11, anchor: 'middle', opacity: 0.7 });
    }
    // WFA bands
    ev.forEach(function (e) {
      if (e.src !== 'wfa') return;
      var x1 = X(e.s), x2 = X(e.e);
      o += '<g class="dg-item" data-idx="' + e.i + '" style="cursor:pointer"><title>' + esc(fmt(e.s) + '–' + fmt(e.e) + ' ' + (e.it.name_zh || 'WFA')) + '</title>' +
        '<rect x="' + r1(x1) + '" y="' + top + '" width="' + r1(Math.max(3, x2 - x1)) + '" height="' + plotH + '" fill="' + C.navy + '" fill-opacity=".2"/>' +
        (x2 - x1 > 26 ? txt((x1 + x2) / 2, axisY - 4, 'WFA', { size: 11, fill: C.navy, anchor: 'middle', weight: 700, opacity: 0.8 }) : '') + '</g>';
    });
    // gaps ≥ 90 min between 07:00 and 23:00
    var busy = ev.map(function (e) { return [e.s, e.e]; }).sort(function (a, b) { return a[0] - b[0]; });
    var merged = [];
    busy.forEach(function (b) {
      if (merged.length && b[0] <= merged[merged.length - 1][1] + 5) merged[merged.length - 1][1] = Math.max(merged[merged.length - 1][1], b[1]);
      else merged.push(b.slice());
    });
    for (var g = 0; g < merged.length - 1; g++) {
      var gs = merged[g][1], ge = merged[g + 1][0];
      if (ge - gs >= 90 && gs >= 420 && ge <= 1380) {
        var hrs = (ge - gs) / 60, lab = '空' + (hrs % 1 >= 0.25 && hrs % 1 < 0.75 ? Math.floor(hrs) + '.5' : Math.round(hrs)) + 'h';
        o += '<path d="M' + r1(X(gs) + 3) + ' ' + (axisY + 3) + ' H' + r1(X(ge) - 3) + '" stroke="' + C.brick + '" stroke-width="1.4" stroke-dasharray="2 2.5"/>';
        o += txt((X(gs) + X(ge)) / 2, axisY + 27, lab, { size: 11, fill: C.brick, anchor: 'middle', weight: 600 });
      }
    }
    // items
    ev.forEach(function (e) {
      if (e.src === 'wfa') return;
      var col = SRC[e.src].color, cy = top + 3 + e.lane * LH + LH / 2;
      var x1 = X(e.s), x2 = X(e.e);
      var title = fmt(e.s) + (e.over ? '–' + fmt(e.e) + '(+1)' : '–' + fmt(e.e)) + ' ' + (SRC[e.src].label) + '｜' + (e.it.name_zh || e.it.name_ja || '');
      o += '<g class="dg-item" data-idx="' + e.i + '" style="cursor:pointer"><title>' + esc(title) + '</title>';
      o += '<rect x="' + r1(x1) + '" y="' + r1(cy - 4) + '" width="' + r1(Math.max(2, x2 - x1)) + '" height="8" rx="4" fill="' + col + '" fill-opacity=".45"/>';
      if (e.over) o += '<path d="M' + r1(x2 - 1) + ' ' + r1(cy - 4) + ' l5 4 l-5 4" fill="' + col + '"/>';
      o += '<circle cx="' + r1(x1 + R - 1) + '" cy="' + r1(cy) + '" r="' + R + '" fill="' + col + '" stroke="' + C.paper + '" stroke-width="1.2"/>';
      if (showNum) o += txt(x1 + R - 1, cy + 3.6, String(e.i + 1), { size: 10, fill: C.paper, anchor: 'middle', weight: 700 });
      o += '</g>';
    });
    return o + '</svg>';
  }

  /* -------------------------------------------------------------- hoursBar */

  /**
   * 營業時間條：灰底(6–24 時)＋霧綠營業區段＋紅磚計畫抵達標記；計畫時間落在營業外會顯示「時段外」。
   * @param {string} openStr 開始時間 "10:00"，或整段營業文字（如 hours_detail "11:00–15:00（L.O.）｜公休…"，此時 closeStr 省略）
   * @param {string} [closeStr] 結束時間 "18:00"
   * @param {string} [plannedTime] 計畫時間，"12:30" 或行程 time 字串（取開始時間）
   * @returns {string} <svg viewBox="0 0 320 40">；解析失敗回傳 ""
   */
  function hoursBar(openStr, closeStr, plannedTime) {
    if (openStr == null) return '';
    var ranges;
    var a = hm(openStr), b = closeStr != null && closeStr !== '' ? hm(closeStr) : null;
    if (a != null && b != null) ranges = [[a, b <= a ? b + 1440 : b]];
    else ranges = parseOpenRanges(String(openStr) + (closeStr ? '–' + closeStr : ''));
    if (!ranges.length) return '';
    var W = 320, L = 8, Rr = 8, T0 = 360, T1 = 1440, span = W - L - Rr;
    var lo = Math.min.apply(null, ranges.map(function (r) { return r[0]; }));
    if (lo < T0) T0 = Math.max(0, Math.floor(lo / 60) * 60);
    function X(m) { return L + (Math.max(T0, Math.min(T1, m)) - T0) / (T1 - T0) * span; }
    var pl = plannedTime != null ? parseItemTime(plannedTime) : null;
    var plannedIn = pl ? ranges.some(function (r) { return pl.start >= r[0] && pl.start < r[1]; }) : true;
    var label = '營業 ' + ranges.map(function (r) { return fmt(r[0]) + '–' + fmt(r[1]); }).join('、') +
      (pl ? '；計畫 ' + fmt(pl.start) + (plannedIn ? '' : '（時段外）') : '');
    var o = svgOpen(W, 40, 'dg-hours', label);
    var by = 13, bh = 10;
    o += '<rect x="' + L + '" y="' + by + '" width="' + span + '" height="' + bh + '" rx="5" fill="' + C.ink + '" fill-opacity=".1"/>';
    for (var h = Math.ceil(T0 / 180) * 3; h <= 24; h += 3) {
      var tx = X(h * 60);
      o += '<path d="M' + r1(tx) + ' ' + (by + bh) + ' v3" stroke="' + C.ink + '" stroke-opacity=".3"/>';
    }
    var lastRight = -99;
    function putTime(rawX, str) {
      var hw = textW(str, 11) / 2 + 1;
      var cx = Math.max(L + hw, Math.min(W - Rr - hw, rawX));
      if (cx - hw < lastRight + 6) return;
      o += txt(cx, 37, str, { size: 11, anchor: 'middle', fill: C.green, weight: 600 });
      lastRight = cx + hw;
    }
    ranges.forEach(function (r) {
      var x1 = X(r[0]), x2 = X(r[1]);
      o += '<rect x="' + r1(x1) + '" y="' + by + '" width="' + r1(Math.max(3, x2 - x1)) + '" height="' + bh + '" rx="5" fill="' + C.green + '"/>';
      putTime(x1, fmt(r[0]));
      putTime(x2, r[1] > 1440 ? fmt(r[1]) + '+' : fmt(r[1]));
    });
    if (pl) {
      var px = X(pl.start);
      o += '<path d="M' + r1(px) + ' ' + (by - 3) + ' V' + (by + bh + 3) + '" stroke="' + C.brick + '" stroke-width="2.2" stroke-linecap="round"/>';
      o += '<path d="M' + r1(px - 4) + ' 4 h8 l-4 5 z" fill="' + C.brick + '"/>';
      var pt2 = fmt(pl.start) + (plannedIn ? '' : ' 時段外');
      var right = px < W - 90;
      o += txt(px + (right ? 7 : -7), 10, pt2, { size: 11, fill: C.brick, weight: 700, anchor: right ? 'start' : 'end' });
    }
    return o + '</svg>';
  }

  /* ------------------------------------------------------------ priceMeter */

  function parseYen(text) {
    var s = strip(text);
    var re = /¥\s*([\d,]+)(?:\s*(?:[–\-~〜～]|至)\s*¥?\s*([\d,]+))?/;
    var m = re.exec(s);
    if (!m) return null;
    var lo = +m[1].replace(/,/g, ''), hi = m[2] ? +m[2].replace(/,/g, '') : lo;
    if (!isFinite(lo)) return null;
    if (hi < lo) hi = lo;
    return { lo: lo, hi: hi };
  }
  function kYen(n) { return n >= 1000 ? (Math.round(n / 100) / 10) + 'k' : String(n); }

  /**
   * ¥ 1–4 級價格 meter：取文字中第一個 ¥ 金額（或範圍）估算。≤¥1,000=1、≤3,000=2、≤6,000=3、>6,000=4。
   * 「免費」無 ¥ 數字時回傳「免費」小 pill。
   * @param {string} text 例："¥3,500–5,500"、"午餐 ¥1,500–2,500；晚餐 …"
   * @param {{label?:boolean}} [opts] label 預設 true：在 meter 後附簡寫金額（如 ¥3.5k–5.5k）
   * @returns {string} 內聯 <svg class="dg-price">（高 18px）；無法估算回傳 ""
   */
  function priceMeter(text, opts) {
    if (text == null || text === '') return '';
    opts = opts || {};
    var y = parseYen(text);
    var INLINE = 'style="height:18px;width:auto;vertical-align:middle;display:inline-block"';
    if (!y) {
      if (/免費/.test(String(text))) {
        var o0 = svgOpen(40, 18, 'dg-price', '免費', INLINE);
        return o0 + '<rect x="1" y="1" width="38" height="16" rx="8" fill="' + C.green + '"/>' + txt(20, 13, '免費', { size: 11, fill: C.paper, anchor: 'middle', weight: 700 }) + '</svg>';
      }
      return '';
    }
    var v = y.hi, lvl = v <= 1000 ? 1 : v <= 3000 ? 2 : v <= 6000 ? 3 : 4;
    var amt = '¥' + kYen(y.lo) + (y.hi !== y.lo ? '–' + kYen(y.hi) : '') + (/起|\+/.test(String(text)) && y.hi === y.lo ? '+' : '');
    var showL = opts.label !== false;
    var W = 54 + (showL ? textW(amt, 11) + 6 : 0);
    var o = svgOpen(Math.ceil(W), 18, 'dg-price', '價位 ' + lvl + '/4 ' + amt, INLINE);
    for (var i = 0; i < 4; i++) {
      o += txt(6 + i * 13, 14, '¥', { size: 13, anchor: 'middle', weight: 800, fill: i < lvl ? C.brick : C.ink, opacity: i < lvl ? 1 : 0.2 });
    }
    if (showL) o += txt(54, 13.5, amt, { size: 11, opacity: 0.75 });
    return o + '</svg>';
  }

  /* ----------------------------------------------------------- statusBadge */

  var STATUS = {
    verified_open: { sym: '✔', t: '有開', bg: C.green, fg: C.paper },
    holiday_adjusted: { sym: '⚠', t: '縮短', bg: C.wood, fg: C.ink },
    closed_warning: { sym: '✖', t: '休', bg: C.brick, fg: C.paper },
    closed: { sym: '✖', t: '休', bg: C.brick, fg: C.paper },
    reservation_required: { sym: '✎', t: '需預約', bg: C.navy, fg: C.paper },
    check_before_go: { sym: '?', t: '未確認', bg: C.paper, fg: C.ink, stroke: C.ink }
  };

  /**
   * 過年營業狀態小 pill（字 ≤3）：verified_open ✔有開／holiday_adjusted ⚠縮短／closed_warning ✖休／
   * reservation_required ✎需預約／check_before_go 與其它 ?未確認。
   * @param {string} ny_status
   * @returns {string} 內聯 <svg class="dg-badge">（高 20px）；null/undefined 回傳 ""
   */
  function statusBadge(ny_status) {
    if (ny_status == null || ny_status === '') return '';
    var s = STATUS[String(ny_status)] || STATUS.check_before_go;
    var tw = textW(s.t, 12), W = Math.ceil(tw + 30), H = 20;
    var o = svgOpen(W, H, 'dg-badge dg-st-' + esc(String(ny_status).replace(/[^a-z_]/gi, '')), s.sym + ' ' + s.t,
      'style="height:20px;width:auto;vertical-align:middle;display:inline-block"');
    o += '<rect x="0.75" y="0.75" width="' + (W - 1.5) + '" height="' + (H - 1.5) + '" rx="' + ((H - 1.5) / 2) + '" fill="' + s.bg + '"' +
      (s.stroke ? ' stroke="' + s.stroke + '" stroke-opacity=".5" stroke-dasharray="2.5 2"' : '') + '/>';
    o += txt(11, 14.5, s.sym, { size: 12, fill: s.fg, anchor: 'middle', weight: 800 });
    o += txt(20, 14.5, s.t, { size: 12, fill: s.fg, weight: 700 });
    return o + '</svg>';
  }

  /* --------------------------------------------------------- transferStrip */

  var MODE_RE = [
    ['boat', /汽船|渡輪|連絡船|フェリー|ferry|搭(?:乘)?船|乘船/i],
    ['plane', /航班|飛機|班機|起飛|降落/],
    ['train', /新幹線|特急|JR|電車|鐵道|本線|ゆふ|ソニック|Sonic/i],
    ['metro', /地鐵|地下鐵|空港線|七隈線|箱崎線|單軌|モノレール/],
    ['bus', /巴士(?!中心)|公車|バス|接駁車|接駁巴|bus/i],
    ['car', /計程車|タクシー|taxi|開車|租車/i],
    ['walk', /步行|散步|直走|走至|走路|徒步|沿.{0,6}步/]
  ];
  var MODE_COLOR = { train: C.brick, metro: C.navy, bus: C.green, boat: C.navy, walk: C.ink, car: C.wood, plane: C.navy };

  function detectModes(s) {
    var found = [];
    MODE_RE.forEach(function (p) {
      var m = p[1].exec(s);
      if (m) found.push({ mode: p[0], at: m.index });
    });
    found.sort(function (a, b) { return a.at - b.at; });
    return found.map(function (f) { return f.mode; });
  }
  function parseOneMin(s) {
    s = strip(s).replace(/(\d+)\s*公尺/g, '');
    var h = /(\d+(?:\.\d+)?)\s*(?:h|小時)\s*(?:(\d+)(?:\s*[–\-~]\s*\d+)?\s*(?:m(?![a-z])|分))?/.exec(s);
    if (h) return Math.round(parseFloat(h[1]) * 60 + (h[2] ? +h[2] : 0));
    var m = /(\d+)(?:\s*[–\-~]\s*(\d+))?\s*(?:m(?![a-z])|分(?!店|鐘前)|min)/.exec(s);
    if (m) return m[2] ? Math.round((+m[1] + +m[2]) / 2) : +m[1];
    return null;
  }
  function parseMinutes(s) {
    s = strip(s);
    // 括號內標註總時長（如「（約 15m）」「（40m）」）優先
    var pm = /[（(]\s*(?:約\s*)?(\d+(?:\.\d+)?\s*(?:h|小時)(?:\s*\d+(?:\s*[–\-~]\s*\d+)?\s*(?:m|分))?|\d+(?:\s*[–\-~]\s*\d+)?\s*(?:m(?![a-z])|分|min))\s*[）)]/.exec(s);
    if (pm) {
      var v = parseOneMin(pm[1]);
      if (v != null) return v;
    }
    if (/→/.test(s)) {
      var segs = s.split(/→/), sum = 0, cnt = 0;
      for (var i = 0; i < segs.length; i++) {
        var sv = parseOneMin(segs[i]);
        if (sv != null) { sum += sv; cnt++; }
      }
      if (cnt > 1) return sum;
    }
    return parseOneMin(s);
  }
  function cleanStop(s) {
    return strip(s).replace(/[（(][^）)]*[）)]/g, '').replace(/[（(].*$/, '').replace(/\s+/g, ' ').trim();
  }
  function pickYen(s) {
    s = String(s || '');
    var bold = /\*\*\s*¥\s*([\d,]+)\s*\*\*/.exec(s);
    if (bold) return '¥' + bold[1];
    var m = /¥\s*([\d,]+)/.exec(s);
    return m ? '¥' + m[1] : '';
  }
  function extractDest(raw) {
    var clean = raw.replace(/[（(][^）)]*[）)]/g, '').replace(/報到|抵達|到達|直達/g, ' ');
    var segs = clean.split(/→/);
    for (var i = segs.length - 1; i >= 0; i--) {
      var seg = segs[i].trim();
      if (!seg) continue;
      var m = /.*(?:前往|返回|走至|行至|至|往|回|返|進)\s*([^\n，,、；;→（(]+)/.exec(seg);
      var cand = m ? m[1] : (segs.length > 1 && i === segs.length - 1 && !/^(?:搭|步行|走|JR|巴士|地鐵|公車|\d)/.test(seg) ? seg : '');
      if (cand) {
        var d = cand
          .replace(/\s*(?:約\s*)?\d+\s*(?:[–\-~]\s*\d+\s*)?(?:m(?![a-z])|分|min|h|小時).*$/i, '')
          .replace(/\s*(?:吃.*|辦理.*|打包.*|休息.*|看\s*\d.*|放筆電.*|寄放.*|領行李.*|搭(?:免費|公車|巴士|計程車|地鐵|西鐵|JR|單軌|船).*|步行.*|順吃.*|準備.*|購物.*|晚餐)$/, '')
          .replace(/\s+/g, ' ').trim();
        if (d.length >= 2 && !/^(?:搭|看|吃|買|逛|順)/.test(d)) return d;
      }
    }
    return '';
  }

  /**
   * A→B 交通示意條。
   * 1) 字串（items[].transit_to_next，如「地鐵空港線 3 站至大濠公園站（約 6m）」）→ 單行矮條：交通圖示＋分鐘＋¥＋目的地（viewBox 320×28）。
   * 2) transit_passes.routes[] 物件（name 含 → 或 ↔）→ 站點圓點＋各段圖示＋總分鐘＋¥（viewBox 320×64）。
   * 3) 自訂物件 {stops:[...], legs:[{mode:'train'|'metro'|'bus'|'boat'|'walk'|'car'|'plane', min?, yen?}]}。
   * @param {string|object} route
   * @returns {string} <svg>；解析不到有效資訊（無分鐘且無目的地與金額）時回傳 ""
   */
  function transferStrip(route) {
    if (route == null || route === '') return '';
    if (typeof route === 'string') return transferLine(route);
    if (typeof route !== 'object') return '';
    var stops, legs, total = null, yen = '';
    if (Array.isArray(route.stops)) {
      stops = route.stops.map(cleanStop).filter(Boolean);
      legs = Array.isArray(route.legs) ? route.legs : [];
      yen = route.yen ? String(route.yen) : '';
      legs.forEach(function (l) { if (l && l.min) total = (total || 0) + +l.min; });
    } else {
      var name = strip(route.name || '');
      if (!/[→↔]/.test(name)) return '';
      stops = name.split(/\s*[→↔]\s*/).map(cleanStop).filter(Boolean);
      var dur = strip(route.duration || '');
      var durPrimary = dur.split(/[；;]/)[0];
      var parts = durPrimary.split(/[+＋]/);
      var need = stops.length - 1;
      if (parts.length > need) {
        var filtered = parts.filter(function (p) { return !/轉乘|換乘|轉車|等待|候車/.test(p); });
        if (filtered.length >= need) parts = filtered;
      }
      legs = [];
      for (var i = 0; i < need; i++) {
        var rawSeg = parts.length >= need ? parts[i] : durPrimary;
        var seg = rawSeg.replace(/[（(][^）)]*[）)]/g, '').split(/[≈／/]|總計/)[0];
        var md = detectModes(seg + ' ' + stops[i] + ' ' + stops[i + 1]);
        if (!md.length) md = detectModes(durPrimary + ' ' + (route.fare_jpy || ''));
        legs.push({ mode: md[0] || 'train', min: parts.length >= need ? parseOneMin(seg) : null });
      }
      var tot = /總計\s*(?:約\s*)?([^（(，,；;]+)/.exec(dur) || /全程約?\s*([^（(，,；;]+)/.exec(dur);
      total = parseOneMin(tot ? tot[1] : durPrimary.replace(/[（(][^）)]*[）)]/g, ''));
      yen = pickYen(route.fare_jpy);
    }
    if (!stops || stops.length < 2) return '';
    var W = 320, H = 64, L = 14, R = 14, n = stops.length, y = 28;
    var step = (W - L - R) / (n - 1);
    var label = stops.join(' → ') + (total ? ' 約 ' + total + ' 分' : '') + (yen ? ' ' + yen : '');
    var o = svgOpen(W, H, 'dg-transfer', label);
    for (var j = 0; j < n - 1; j++) {
      var lg = legs[j] || {}, x1 = L + j * step, x2 = L + (j + 1) * step, col = MODE_COLOR[lg.mode] || C.ink;
      o += '<path d="M' + r1(x1) + ' ' + y + ' H' + r1(x2) + '" stroke="' + col + '" stroke-width="3"' + (lg.mode === 'walk' ? ' stroke-dasharray="2 3" stroke-linecap="round"' : '') + '/>';
      var cx = (x1 + x2) / 2;
      o += '<circle cx="' + r1(cx) + '" cy="' + y + '" r="10" fill="' + C.paper + '" stroke="' + col + '" stroke-width="1.4"/>' + icon(lg.mode, cx - 7, y - 7, col);
      if (lg.min) o += txt(cx, y - 13, lg.min + '分', { size: 11, anchor: 'middle', weight: 600, fill: col });
    }
    for (var k = 0; k < n; k++) {
      var sx = L + k * step;
      o += '<circle cx="' + r1(sx) + '" cy="' + y + '" r="5" fill="' + C.paper + '" stroke="' + C.ink + '" stroke-width="2"/>';
      var nm = stops[k]; var maxW = step * (k === 0 || k === n - 1 ? 0.9 : 0.95);
      while (nm.length > 2 && textW(nm, 11) > maxW) nm = nm.slice(0, -1);
      if (nm !== stops[k]) nm = nm.slice(0, -1) + '…';
      var tx = k === 0 ? Math.max(2, sx - 6) : (k === n - 1 ? Math.min(W - 2, sx + 6) : sx);
      o += txt(tx, y + 20, nm, { size: 11, anchor: k === 0 ? 'start' : k === n - 1 ? 'end' : 'middle', weight: 600 });
    }
    var summ = (total ? '約 ' + total + ' 分' : '') + (total && yen ? ' · ' : '') + yen;
    if (summ) o += txt(W - R + 6, H - 4, summ, { size: 11, anchor: 'end', weight: 700, fill: C.brick });
    return o + '</svg>';
  }

  function transferLine(s) {
    var raw = strip(s).trim();
    if (!raw || raw === '—' || raw === '-') return '';
    var modes = detectModes(raw).slice(0, 3);
    var min = parseMinutes(raw);
    if (!modes.length && min == null) return '';
    var yen = pickYen(raw);
    var dest = extractDest(raw);
    // 沒有分鐘、目的地與金額時不畫空圖示條，交由 UI 顯示短句
    if (min == null && !dest && !yen) return '';
    var W = 320, H = 28, y = 14;
    var x = 4, body = '';
    if (!modes.length) modes = ['walk'];
    modes.forEach(function (m, i) {
      var col = MODE_COLOR[m] || C.ink;
      if (i > 0) { body += txt(x + 2, y + 4, '/', { size: 11, opacity: 0.45 }); x += 9; }
      body += '<circle cx="' + (x + 10) + '" cy="' + y + '" r="10" fill="' + C.paper + '" stroke="' + col + '" stroke-width="1.4"/>' + icon(m, x + 3, y - 7, col);
      x += 22;
    });
    x += 4;
    var trackEnd = x;
    if (min != null) {
      var mt = min + '分';
      var mw = textW(mt, 12) + 12;
      body += '<rect x="' + x + '" y="' + (y - 9) + '" width="' + r1(mw) + '" height="18" rx="9" fill="' + C.ink + '"/>' + txt(x + mw / 2, y + 4.2, mt, { size: 12, fill: C.paper, anchor: 'middle', weight: 700 });
      x += mw + 6;
      trackEnd = x - 4;
    }
    if (yen) {
      body += txt(x, y + 4.2, yen, { size: 12, fill: C.brick, weight: 700 });
      x += textW(yen, 12) + 8;
      trackEnd = x - 4;
    }
    if (dest) {
      body += '<path d="M' + r1(x) + ' ' + y + ' h10 m-4 -4 l4 4 l-4 4" fill="none" stroke="' + C.ink + '" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke-opacity=".6"/>';
      trackEnd = Math.max(trackEnd, x);
      x += 15;
      var room = W - 4 - x, d = dest;
      while (d.length > 1 && textW(d, 12) > room) d = d.slice(0, -1);
      if (d !== dest) d = d.trim().slice(0, -1).trim() + '…';
      if (room > 20) body += txt(x, y + 4.2, d, { size: 12, weight: 600 });
    }
    var o = svgOpen(W, H, 'dg-transfer dg-transfer-line', raw);
    if (trackEnd > 24) {
      o += '<path d="M14 ' + y + ' H' + r1(trackEnd) + '" stroke="' + C.ink + '" stroke-opacity=".18" stroke-width="2" stroke-dasharray="1 4" stroke-linecap="round"/>';
    }
    return o + body + '</svg>';
  }

  /* ------------------------------------------------------------ weatherSun */

  // 福岡市 日出/日落（分鐘）12/20 起每 5 日，線性內插；由布院約 -6 分、小倉約 -4 分。
  var SUN = [
    ['12/20', 434, 1039], ['12/25', 437, 1041], ['12/30', 439, 1044], ['1/4', 441, 1048], ['1/9', 441, 1052], ['1/14', 440, 1056]
  ];
  function dayIndex(md) { // 12/20 → 0
    var p = md.split('/'), m = +p[0], d = +p[1];
    return m === 12 ? d - 20 : (m === 1 ? 11 + d : 999);
  }

  /**
   * 日出／日落小圖：地平線＋太陽弧線＋日出、日落時刻與日照長度。內建福岡 12/20–1/14 表，其它日期用最近值。
   * @param {string} dateStr "2026-12-26" 或 "12/26"
   * @param {string} [place] 地名（含「由布院/湯布院」或「小倉/門司」時微調時刻）
   * @returns {string} <svg viewBox="0 0 220 64">；無法解析日期回傳 ""
   */
  function weatherSun(dateStr, place) {
    if (dateStr == null) return '';
    var s = String(dateStr), md;
    var m1 = /\d{4}-(\d{1,2})-(\d{1,2})/.exec(s), m2 = /(\d{1,2})\/(\d{1,2})/.exec(s);
    if (m1) md = (+m1[1]) + '/' + (+m1[2]); else if (m2) md = (+m2[1]) + '/' + (+m2[2]); else return '';
    var di = dayIndex(md);
    if (!(di >= 0 && di < 60)) di = di < 0 ? 0 : 25;
    var rise, set;
    var idx = Math.min(SUN.length - 2, Math.floor(di / 5)), f = Math.min(1, (di - idx * 5) / 5);
    rise = SUN[idx][1] + (SUN[idx + 1][1] - SUN[idx][1]) * f;
    set = SUN[idx][2] + (SUN[idx + 1][2] - SUN[idx][2]) * f;
    var adj = /由布院|湯布院|yufuin/i.test(place || '') ? -6 : /小倉|門司|下關|kokura|moji/i.test(place || '') ? -4 : 0;
    rise += adj; set += adj;
    var dl = set - rise, dlh = Math.floor(dl / 60), dlm = Math.round(dl % 60);
    var W = 220, H = 64, hy = 44, x1 = 40, x2 = 180;
    var o = svgOpen(W, H, 'dg-sun', md + ' 日出 ' + fmt(rise) + ' 日落 ' + fmt(set));
    o += '<path d="M' + x1 + ' ' + hy + ' Q' + ((x1 + x2) / 2) + ' ' + (hy - 64) + ' ' + x2 + ' ' + hy + '" fill="' + C.wood + '" fill-opacity=".14" stroke="' + C.wood + '" stroke-width="1.6" stroke-dasharray="3 3"/>';
    o += '<path d="M6 ' + hy + ' H' + (W - 6) + '" stroke="' + C.ink + '" stroke-opacity=".45" stroke-width="1.2"/>';
    // sun at top of arc
    var sx = (x1 + x2) / 2, sy = hy - 32;
    o += '<circle cx="' + sx + '" cy="' + sy + '" r="6.5" fill="' + C.wood + '"/>';
    for (var a = 0; a < 8; a++) {
      var ang = a * Math.PI / 4;
      o += '<path d="M' + r1(sx + Math.cos(ang) * 9) + ' ' + r1(sy + Math.sin(ang) * 9) + ' L' + r1(sx + Math.cos(ang) * 12) + ' ' + r1(sy + Math.sin(ang) * 12) + '" stroke="' + C.wood + '" stroke-width="1.5" stroke-linecap="round"/>';
    }
    // rise / set markers (half suns)
    o += '<path d="M' + (x1 - 6) + ' ' + hy + ' a6 6 0 0 1 12 0 z" fill="' + C.wood + '"/>';
    o += '<path d="M' + (x2 - 6) + ' ' + hy + ' a6 6 0 0 1 12 0 z" fill="' + C.brick + '"/>';
    o += txt(x1, hy + 15, fmt(rise), { size: 12, anchor: 'middle', weight: 700 });
    o += txt(x2, hy + 15, fmt(set), { size: 12, anchor: 'middle', weight: 700 });
    o += txt(x1, hy - 10, '日出', { size: 11, anchor: 'middle', opacity: 0.65 });
    o += txt(x2, hy - 10, '日落', { size: 11, anchor: 'middle', opacity: 0.65 });
    o += txt(sx, hy + 15, '日照 ' + dlh + 'h' + (dlm < 10 ? '0' : '') + dlm + 'm', { size: 11, anchor: 'middle', fill: C.navy, weight: 600 });
    return o + '</svg>';
  }

  /* --------------------------------------------------------------- stayBar */

  function parseDate(s) {
    var m = /(\d{4})-(\d{1,2})-(\d{1,2})/.exec(String(s || ''));
    return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : null;
  }

  /**
   * 住宿橫條：全程夜數依比例分段，四色＋住宿短名＋晚數，下方標入住/退房日期。
   * @param {Array<object>} accommodations trip-data.json 的 accommodations（用 id/name_zh/check_in/check_out/nights）
   * @returns {string} <svg viewBox="0 0 360 60">；無有效住宿回傳 ""
   */
  function stayBar(accommodations) {
    if (!Array.isArray(accommodations)) return '';
    var segs = [];
    accommodations.forEach(function (a) {
      if (!a) return;
      var ci = parseDate(a.check_in), co = parseDate(a.check_out);
      if (ci == null || co == null || co <= ci) return;
      var key = (a.id || '') + ' ' + (a.name_zh || '') + ' ' + (a.name_ja || '');
      var meta = null;
      for (var i = 0; i < STAY_META.length; i++) if (STAY_META[i].re.test(key)) { meta = STAY_META[i]; break; }
      segs.push({
        ci: ci, co: co, nights: a.nights || Math.round((co - ci) / 864e5),
        short: meta ? meta.short : String(a.name_zh || '住宿').slice(0, 4),
        color: meta ? meta.color : C.navy,
        ciL: mdDate(a.check_in), coL: mdDate(a.check_out), name: a.name_zh || ''
      });
    });
    if (!segs.length) return '';
    segs.sort(function (a, b) { return a.ci - b.ci; });
    var t0 = segs[0].ci, t1 = segs[segs.length - 1].co, total = (t1 - t0) / 864e5;
    var W = 360, L = 6, R = 6, span = W - L - R, by = 8, bh = 26;
    function X(t) { return L + (t - t0) / (t1 - t0) * span; }
    var o = svgOpen(W, 60, 'dg-stay', '住宿 ' + total + ' 晚：' + segs.map(function (s) { return s.short + ' ' + s.nights + '晚'; }).join('、'));
    // night ticks
    segs.forEach(function (s, i) {
      var x1 = X(s.ci) + (i ? 1.5 : 0), x2 = X(s.co) - (i < segs.length - 1 ? 1.5 : 0), w = x2 - x1;
      o += '<g class="dg-stay-seg" data-i="' + i + '"><title>' + esc(s.name + ' ' + s.ciL + '–' + s.coL + ' ' + s.nights + '晚') + '</title>';
      o += '<rect x="' + r1(x1) + '" y="' + by + '" width="' + r1(w) + '" height="' + bh + '" rx="6" fill="' + s.color + '"/>';
      for (var n = 1; n < s.nights; n++) {
        var nx = x1 + w * n / s.nights;
        o += '<path d="M' + r1(nx) + ' ' + (by + bh - 5) + ' v5" stroke="' + C.paper + '" stroke-opacity=".55" stroke-width="1"/>';
      }
      var full = s.short + ' ' + s.nights + '晚', lab = textW(full, 12) + 8 < w ? full : (textW(s.nights + '晚', 12) + 6 < w ? s.nights + '晚' : '');
      if (lab) o += txt(x1 + w / 2, by + bh / 2 + 4.3, lab, { size: 12, fill: s.color === C.wood ? C.ink : C.paper, anchor: 'middle', weight: 700 });
      o += '</g>';
    });
    // date labels at boundaries
    var marks = [];
    segs.forEach(function (s) { marks.push([s.ci, s.ciL]); });
    marks.push([t1, segs[segs.length - 1].coL]);
    var lastX = -99;
    marks.forEach(function (mk, i) {
      var x = X(mk[0]);
      o += '<path d="M' + r1(x) + ' ' + (by + bh) + ' v5" stroke="' + C.ink + '" stroke-opacity=".5"/>';
      if (x - lastX < 30 && i !== marks.length - 1) return;
      var anchor = i === 0 ? 'start' : i === marks.length - 1 ? 'end' : 'middle';
      o += txt(x, by + bh + 18, mk[1], { size: 11, anchor: anchor, opacity: 0.8 });
      lastX = x;
    });
    return o + '</svg>';
  }

  root.Diagrams = {
    version: '1.0.0',
    colors: C,
    tripMap: tripMap,
    dayClock: dayClock,
    hoursBar: hoursBar,
    priceMeter: priceMeter,
    statusBadge: statusBadge,
    transferStrip: transferStrip,
    weatherSun: weatherSun,
    stayBar: stayBar,
    // helpers（供 UI 共用）
    escape: esc,
    parseItemTime: parseItemTime,
    parseOpenRanges: parseOpenRanges
  };
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
