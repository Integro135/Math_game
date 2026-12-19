/* success-candy-volcano.js — מסך הצלחה: הַר גַּעַשׁ שֶׁל מַמְתַּקִּים 🍭
   אי ממתקים קטן בלילה: שמיים רכים זרועי כוכבים וירח סהר, ים סירופ כהה עם איים
   רחוקים, עצי סוכריות-על (מקל לבן, דיסקית ספירלה וסרט), אבני גומי מסוכרות, נחל
   שוקולד מבריק שזורם קדימה וגדר של מקלות סוכריה מפוספסים אדום-לבן.
   באמצע — הר געש עגול וחמוד בצבע פסטל עם כיפת ציפוי לבנה מטפטפת ומפוזרת בסוכריות,
   ופנים מתוקות (עיניים גדולות ונוצצות, סומק, חיוך). הוא מתחיל לרטוט ולהתנדנד,
   נשיפות "קיטור" ורודות עולות מהלוע, הלחיים שלו מתנפחות והעיניים מתכווצות ‎> <‎ —
   ואז הוא מצחקק ופורץ במזרקת ממתקים: סוכריות עטופות, דובוני גומי, ג'לי בינס,
   סוכריות-על קטנות, לבבות וסוכריות צבעוניות עפים למעלה בקשת, נופלים, קופצים על
   האי ומתגלגלים במורד המדרונות, ובינתיים "לבה" של סירופ בצבעי הקשת זורמת במורד
   הצלעות בסרטים מבריקים. הר הגעש צוחק בעיניים עצומות מאושר ואז מחייך בעיניים נוצצות.
   בסופר: רעידה שנייה וגדולה יותר — מהלוע מתפרץ ענן שערות-סבתא ורוד (עם פרצוף
   מנומנם) שמרחף מעל האי ומטפטף סוכריות צבעוניות, קשת נפרשת מעל כל האי, וסוכריית-על
   ענקית בספירלת קשת עפה למעלה, מסתחררת ונוחתת בפסגה כמו דגל.
   נרשם לפי החוזה ב-success_screens_spec.md — ללא גלובלים מלבד window.SUCCESS;
   cleanup מסיר הכל (canvas, טקסט, rAF, מאזין resize). קריא מעל הכיסוי הכהה. */
(function () {
  'use strict';
  window.SUCCESS = window.SUCCESS || {};
  window.SUCCESS.styles = window.SUCCESS.styles || [];

  var TAU = Math.PI * 2;
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function easeOutBack(x) { var c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); }
  function easeOut(x) { x = clamp01(x); return 1 - Math.pow(1 - x, 3); }
  function easeInOut(x) { x = clamp01(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function smooth(x) { x = clamp01(x); return x * x * (3 - 2 * x); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function hexA(hex, a) {
    var r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + (a < 0 ? 0 : a > 1 ? 1 : a).toFixed(3) + ')';
  }
  function mixHex(h1, h2, t) {
    var r1 = parseInt(h1.slice(1, 3), 16), g1 = parseInt(h1.slice(3, 5), 16), b1 = parseInt(h1.slice(5, 7), 16);
    var r2 = parseInt(h2.slice(1, 3), 16), g2 = parseInt(h2.slice(3, 5), 16), b2 = parseInt(h2.slice(5, 7), 16);
    var r = Math.round(r1 + (r2 - r1) * t), g = Math.round(g1 + (g2 - g1) * t), b = Math.round(b1 + (b2 - b1) * t);
    return '#' + (1 << 24 | r << 16 | g << 8 | b).toString(16).slice(1);
  }
  function sparkPath(c, x, y, r) {
    c.beginPath(); c.moveTo(x, y - r);
    c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r);
    c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.closePath();
  }
  function heartShape(c, x, y, r) {            // filled heart, point down, centred on (x,y)
    c.beginPath();
    c.moveTo(x, y + r * 0.9);
    c.bezierCurveTo(x - r * 1.25, y + r * 0.05, x - r * 0.75, y - r * 1.05, x, y - r * 0.45);
    c.bezierCurveTo(x + r * 0.75, y - r * 1.05, x + r * 1.25, y + r * 0.05, x, y + r * 0.9);
    c.closePath();
  }
  function circ(c, x, y, r) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); }
  function ell(c, x, y, rx, ry, rot) { rot = rot || 0; c.moveTo(x + rx * Math.cos(rot), y + rx * Math.sin(rot)); c.ellipse(x, y, rx, ry, rot, 0, TAU); }
  function rrect(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  // deterministic randomness so the island keeps its shape between resizes
  var seed = 1;
  function srnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function sr(a, b) { return a + srnd() * (b - a); }

  // ─── the volcano, in "volcano units" (1 = s px), origin at the centre of its foot, y down ───
  var VH = 1.22, RIM = 0.4, BASE = 1.22, PW = 0.82, RIMY = 0.1, HOLE = [0.33, 0.062], CAPY = -0.96;
  function hw(h, puff) {                        // half-width of the cone at height h (puff = cheek bulge)
    var x = 1 - h / VH; if (x < 0) x = 0;
    var w = RIM + (BASE - RIM) * Math.pow(x, PW);
    if (h < 0.1) w += 0.07 * (1 - h / 0.1) * (1 - h / 0.1);
    if (puff) { var d = (h - 0.4) / 0.17; w += puff * 0.14 * Math.exp(-d * d); }
    return w;
  }
  function surfY(ax) {                          // top of the silhouette at |x| = ax (null beyond the foot)
    if (ax <= RIM) return -VH - 0.07 * (1 - (ax / RIM) * (ax / RIM));   // a little dome over the crater: nothing gets trapped
    if (ax >= BASE) return null;
    return -VH * (1 - Math.pow((ax - RIM) / (BASE - RIM), 1 / PW));
  }
  var EYE = [0.28, -0.555], BLUSH = [0.52, -0.39], MOUTH = [0, -0.39];
  var NIGHT = '#140B24';
  var CANDY = ['#FF6FA5', '#FFD34D', '#5FE0AE', '#5CC8FF', '#B48CFF', '#FF9A3C', '#FF5A6E'];
  var SPRINK = ['#FF6FA5', '#FFE066', '#6EE7B7', '#6CC6FF', '#C59BFF', '#FFFFFF', '#FFA94D'];
  var RAINBOW = ['#FF6B8B', '#FFA94D', '#FFE066', '#6EE7A8', '#6CC6FF', '#B794FF'];
  // syrup "lava" ribbons: start x at the crater lip, which flank (0 = straight down the cap), inset from the edge, end height, width, colour, delay
  var RIBBONS = [
    { x0: -0.27, side: -1, inset: 0.1, hEnd: 0.05, w: 0.088, c: 0, dl: 0.0 },
    { x0: -0.16, side: -1, inset: 0.27, hEnd: 0.7, w: 0.075, c: 1, dl: 0.16 },
    { x0: -0.05, side: 0, inset: 0, hEnd: 0.9, w: 0.07, c: 2, dl: 0.3 },
    { x0: 0.08, side: 0, inset: 0, hEnd: 0.93, w: 0.068, c: 3, dl: 0.08 },
    { x0: 0.17, side: 1, inset: 0.26, hEnd: 0.66, w: 0.075, c: 4, dl: 0.24 },
    { x0: 0.28, side: 1, inset: 0.1, hEnd: 0.08, w: 0.088, c: 5, dl: 0.05 }
  ];
  RIBBONS.forEach(function (R) {
    var N = 30, h0 = VH - 0.07, i;
    R.p = []; R.cum = [0];
    for (i = 0; i <= N; i++) {
      var h = lerp(h0, R.hEnd, i / N), x;
      if (R.side === 0) x = R.x0 + 0.012 * Math.sin(i * 0.8 + R.x0 * 30);
      else {
        x = lerp(R.x0, R.side * (hw(h, 0) - R.inset), smooth((h0 - h) / 0.3));
        x += R.side * 0.014 * Math.sin(h * 13 + R.x0 * 20) * clamp01((h0 - h) / 0.2);
      }
      R.p.push(x, -h);
      if (i) R.cum.push(R.cum[i - 1] + Math.sqrt(Math.pow(x - R.p[2 * i - 2], 2) + Math.pow(-h - R.p[2 * i - 1], 2)));
    }
    R.len = R.cum[N];
  });
  // sprinkles baked into the frosting cap
  var CAPSPR = (function () {
    seed = 99; var a = [];
    for (var i = 0; i < 16; i++) {
      var x = sr(-0.55, 0.55), y = sr(-1.16, -1.0);
      if (Math.abs(x) < 0.42 && y < -1.08) { i--; continue; }
      if (Math.abs(x) > hw(-y, 0) - 0.06) { i--; continue; }
      a.push([x, y, sr(0, Math.PI), SPRINK[i % SPRINK.length]]);
    }
    return a;
  })();
  var SPECKS = (function () {              // sugar sparkle on the cone
    seed = 321; var a = [];
    while (a.length < 26) {
      var h = sr(0.06, 0.9), x = sr(-1, 1) * (hw(h, 0) - 0.08), y = -h;
      if (Math.abs(x) < 0.7 && h > 0.25 && h < 0.75) continue;     // keep the face clean
      a.push([x, y, sr(0.008, 0.016)]);
    }
    return a;
  })();
  var CAPDRIPS = [[-0.53, 0.12], [-0.34, 0.19], [-0.15, 0.1], [0.05, 0.16], [0.26, 0.09], [0.47, 0.15]];

  window.SUCCESS.styles.push({
    name: 'candy-volcano',
    supportsSuper: true,

    show: function (opts) {
      var root = opts.root;
      var isSuper = !!opts.isSuper;
      var dur = opts.durationMs || (isSuper ? 4500 : 2700);
      var pal = opts.palette || {};
      var primary = pal.primary || '#C77DFF';
      var accent  = pal.accent  || '#FFD27D';
      var glow    = pal.glow    || '#7DC4FF';
      var textCol = pal.text    || '#FFFFFF';
      if (!/^#[0-9a-fA-F]{6}$/.test(primary)) primary = '#C77DFF';
      if (!/^#[0-9a-fA-F]{6}$/.test(accent)) accent = '#FFD27D';
      if (!/^#[0-9a-fA-F]{6}$/.test(glow)) glow = '#7DC4FF';
      if (!/^#[0-9a-fA-F]{6}$/.test(textCol)) textCol = '#FFFFFF';
      var praise  = opts.praise || 'כָּל הַכָּבוֹד!';
      var hasPts = typeof opts.points === 'number';
      var LETTERS = praise.replace(/[֑-ׇ]/g, '').length;

      // the volcano's colours lean toward the skin's primary
      var V_TOP = mixHex('#FFB6DA', primary, 0.08), V_MID = mixHex('#FF8CC4', primary, 0.12), V_BOT = mixHex('#DE5FA4', primary, 0.18);
      var V_OUT = '#4A1238', V_SHADE = mixHex('#9E2C76', primary, 0.15);

      // ─── timeline (fractions of dur) ───
      var T = isSuper
        ? { ev: [{ r0: 0.025, p0: 0.1, e: 0.175, g1: 0.36, big: 0 }, { r0: 0.4, p0: 0.435, e: 0.5, g1: 0.7, big: 1 }],
            launch: [[0.175, 0.29], [0.5, 0.555]], lava: [0.19, 0.42], txt: 0.2, blink: [0.07, 0.83],
            cloud: [0.5, 0.6], rain: [0.585, 0.83], bow: [0.575, 0.72], pop: [0.505, 0.655] }
        : { ev: [{ r0: 0.04, p0: 0.17, e: 0.29, g1: 0.62, big: 0 }],
            launch: [[0.29, 0.45]], lava: [0.31, 0.6], txt: 0.33, blink: [0.12, 0.8] };
      function ms(f) { return f * dur; }
      function prog(t, r) { return r ? clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)) : 0; }

      // ─── canvas, DPR-aware, re-fitted on resize ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var back = document.createElement('canvas'), mid = document.createElement('canvas');
      var W = 0, H = 0, unit = 1, DPR = 1, s = 100, cx = 0, gy = 0;
      var Lx = { stream: [] };
      var F = 1.12, UP = VH + 0.12, SPAN = F + UP, BELOW = 0.58;

      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        var top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        s = Math.min((H * 0.975 - top) / (SPAN + BELOW), W / (W > H ? 3.3 : 2.7));
        var extra = Math.max(0, H * 0.975 - top - (SPAN + BELOW) * s);
        Lx.top = top; cx = W / 2;
        gy = top + SPAN * s + extra * 0.62;
        Lx.Wu = W / 2 / s;
        Lx.hor = gy - 0.34 * s;
        Lx.tcol = Math.min(W * 0.5, LETTERS * tf * 0.31 + 28);
        Lx.cl = [-Math.min(0.98, Lx.Wu - 0.62), -VH - 0.6];
        Lx.Fm = Math.max(0.95, Math.min(1.6, (gy - VH * s - top) / s - 0.2));   // apex room above the crater
        Lx.rbCy = gy + 0.12 * s; Lx.rbR = Lx.rbCy - (top + 10); Lx.bw = 0.055 * s;
        simulateAll();
      }
      function backU(u) {                        // the island's back edge (units, y down)
        var a = Math.abs(u);
        return -0.1 + 0.05 * Math.pow(Math.max(0, a - 1.05), 2);
      }
      function backY(x) { return gy + backU((x - cx) / s) * s; }

      // ─── scenery pieces (pre-rendered) ───
      function lollipopTree(c, x, y, h, r, ca, cb, bow) {
        var k = 0.32;                             // night tint
        c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(x, y + 0.01 * s, r * 0.55, r * 0.12, 0, 0, TAU); c.fill();
        // stick
        var sw = r * 0.16;
        var sg = c.createLinearGradient(x - sw, 0, x + sw, 0);
        sg.addColorStop(0, mixHex('#FFFFFF', NIGHT, k)); sg.addColorStop(0.6, mixHex('#F3E6F0', NIGHT, k + 0.05)); sg.addColorStop(1, mixHex('#BFA9C4', NIGHT, k + 0.1));
        c.fillStyle = mixHex('#2A1630', NIGHT, 0.2);
        c.beginPath(); rrect(c, x - sw - 1.5, y - h - 1, sw * 2 + 3, h + 2, sw); c.fill();
        c.fillStyle = sg; c.beginPath(); rrect(c, x - sw, y - h, sw * 2, h, sw * 0.8); c.fill();
        // disc
        var A = mixHex(ca, NIGHT, k), B = mixHex(cb, NIGHT, k * 0.8);
        c.fillStyle = mixHex(ca, '#1A0820', 0.6); c.beginPath(); c.arc(x, y - h, r + Math.max(1.5, r * 0.06), 0, TAU); c.fill();
        c.fillStyle = A; c.beginPath(); c.arc(x, y - h, r, 0, TAU); c.fill();
        c.save(); c.beginPath(); c.arc(x, y - h, r, 0, TAU); c.clip();
        c.strokeStyle = B; c.lineWidth = r * 0.24; c.lineCap = 'round'; c.beginPath();
        for (var a = 0; a <= 3.3 * TAU; a += 0.12) {
          var rr = r * a / (3.3 * TAU) * 1.05, px = x + Math.cos(a) * rr, py = y - h + Math.sin(a) * rr;
          if (a === 0) c.moveTo(px, py); else c.lineTo(px, py);
        }
        c.stroke();
        var sh = c.createRadialGradient(x - r * 0.35, y - h - r * 0.4, r * 0.1, x, y - h, r * 1.05);
        sh.addColorStop(0, 'rgba(255,255,255,.22)'); sh.addColorStop(0.6, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(20,0,30,.35)');
        c.fillStyle = sh; c.fillRect(x - r, y - h - r, r * 2, r * 2);
        c.restore();
        c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = Math.max(1.2, r * 0.07); c.lineCap = 'round';
        c.beginPath(); c.arc(x, y - h, r * 0.78, Math.PI * 1.08, Math.PI * 1.42); c.stroke();
        // a little ribbon bow under the disc
        if (bow) {
          var by = y - h + r + r * 0.18, bs = r * 0.3, bc = mixHex(bow, NIGHT, 0.25);
          c.fillStyle = bc; c.strokeStyle = mixHex(bow, '#1A0820', 0.55); c.lineWidth = Math.max(1, bs * 0.1);
          c.beginPath(); c.moveTo(x, by); c.quadraticCurveTo(x - bs * 1.4, by - bs * 0.9, x - bs * 1.2, by + bs * 0.45); c.closePath(); c.fill(); c.stroke();
          c.beginPath(); c.moveTo(x, by); c.quadraticCurveTo(x + bs * 1.4, by - bs * 0.9, x + bs * 1.2, by + bs * 0.45); c.closePath(); c.fill(); c.stroke();
          c.beginPath(); c.moveTo(x - bs * 0.15, by); c.lineTo(x - bs * 0.55, by + bs * 1.2); c.moveTo(x + bs * 0.15, by); c.lineTo(x + bs * 0.6, by + bs * 1.15);
          c.strokeStyle = bc; c.lineWidth = bs * 0.32; c.stroke();
          c.fillStyle = mixHex(bow, '#FFFFFF', 0.2); c.beginPath(); c.arc(x, by, bs * 0.28, 0, TAU); c.fill();
        }
      }
      function gumdrop(c, x, y, r, col) {
        var A = mixHex(col, NIGHT, 0.28);
        c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(x, y + r * 0.05, r * 1.15, r * 0.28, 0, 0, TAU); c.fill();
        function dome(g) {
          c.beginPath(); c.moveTo(x - r - g, y);
          c.bezierCurveTo(x - r - g, y - r * 1.25 - g, x + r + g, y - r * 1.25 - g, x + r + g, y);
          c.quadraticCurveTo(x, y + r * 0.22 + g, x - r - g, y); c.closePath();
        }
        dome(Math.max(1.2, r * 0.07)); c.fillStyle = mixHex(col, '#1A0820', 0.62); c.fill();
        var g = c.createRadialGradient(x - r * 0.35, y - r * 0.7, r * 0.1, x, y - r * 0.3, r * 1.25);
        g.addColorStop(0, mixHex(A, '#FFFFFF', 0.35)); g.addColorStop(0.5, A); g.addColorStop(1, mixHex(A, '#1A0820', 0.35));
        dome(0); c.fillStyle = g; c.fill();
        // sugar crystals
        c.save(); dome(0); c.clip();
        for (var i = 0; i < 14; i++) {
          c.fillStyle = 'rgba(255,255,255,' + sr(0.25, 0.6).toFixed(2) + ')';
          c.fillRect(x + sr(-0.9, 0.9) * r, y - sr(0.05, 0.95) * r, Math.max(1, r * 0.08), Math.max(1, r * 0.08));
        }
        c.restore();
        c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(x - r * 0.38, y - r * 0.62, r * 0.2, r * 0.11, -0.6, 0, TAU); c.fill();
      }
      function candyCane(c, x, y, h, dir, lw) {
        var hr = h * 0.2, topY = y - h + hr;
        function path() {
          c.beginPath(); c.moveTo(x, y); c.lineTo(x, topY);
          c.arc(x + dir * hr, topY, hr, dir > 0 ? Math.PI : 0, dir > 0 ? TAU : Math.PI, dir < 0);
          c.lineTo(x + dir * hr * 2, topY + hr * 0.45);
        }
        c.lineCap = 'round'; c.lineJoin = 'round';
        path(); c.strokeStyle = '#2A0A1C'; c.lineWidth = lw + Math.max(2, lw * 0.3); c.stroke();
        path(); c.strokeStyle = mixHex('#FFF4F6', NIGHT, 0.2); c.lineWidth = lw; c.stroke();
        c.setLineDash([lw * 0.75, lw * 0.75]); c.lineCap = 'butt';
        path(); c.strokeStyle = mixHex('#F0384E', NIGHT, 0.18); c.lineWidth = lw * 0.98; c.stroke();
        c.setLineDash([]); c.lineCap = 'round';
        c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = lw * 0.22;
        c.beginPath(); c.moveTo(x - lw * 0.22, y - lw * 0.5); c.lineTo(x - lw * 0.22, topY + lw * 0.2); c.stroke();
      }

      function buildLayers() {
        back.width = mid.width = cv.width; back.height = mid.height = cv.height;
        var b = back.getContext('2d'), m = mid.getContext('2d'), i, x, y, u;
        b.setTransform(DPR, 0, 0, DPR, 0, 0); m.setTransform(DPR, 0, 0, DPR, 0, 0);
        seed = 4711;
        var top = Lx.top, hor = Lx.hor;
        // ── sky: a soft pastel glow rising from the horizon, stars, a crescent moon ──
        var sg = b.createLinearGradient(0, top, 0, hor);
        sg.addColorStop(0, hexA(primary, 0)); sg.addColorStop(0.55, hexA(mixHex(primary, '#FF8FC8', 0.5), 0.05)); sg.addColorStop(1, hexA(mixHex(primary, '#FFB0D8', 0.4), 0.2));
        b.fillStyle = sg; b.fillRect(0, top, W, hor - top + 1);
        for (i = 0; i < 140; i++) {
          x = srnd() * W; y = srnd() * (hor - 4);
          if (y < top + 6 && Math.abs(x - cx) < Lx.tcol) continue;
          b.fillStyle = i % 9 === 0 ? hexA(SPRINK[i % 7], 0.6) : 'rgba(255,255,255,' + sr(0.15, 0.6).toFixed(2) + ')';
          b.beginPath(); b.arc(x, y, sr(0.4, 1.2) * Math.max(0.8, unit), 0, TAU); b.fill();
        }
        var mr = Math.max(14, 0.17 * s), mx = cx - Math.min(Lx.Wu - 0.4, 2.3) * s, my = top + mr * 1.6;
        if (Math.abs(mx - cx) < Lx.tcol + mr) my = Math.max(my, top + mr * 1.3);
        Lx.moon = [mx, my, mr];
        var mc = document.createElement('canvas'), ms0 = Math.ceil(mr * 6 * DPR);
        mc.width = mc.height = ms0;
        var mg = mc.getContext('2d'); mg.setTransform(DPR, 0, 0, DPR, 0, 0);
        var o = mr * 3;
        var dg = mg.createRadialGradient(o - mr * 0.3, o - mr * 0.3, mr * 0.1, o, o, mr);
        dg.addColorStop(0, '#FFFBEA'); dg.addColorStop(1, mixHex('#FFE7B0', accent, 0.25));
        mg.fillStyle = dg; mg.beginPath(); mg.arc(o, o, mr, 0, TAU); mg.fill();
        mg.globalCompositeOperation = 'destination-out';
        mg.beginPath(); mg.arc(o + mr * 0.5, o - mr * 0.28, mr * 0.86, 0, TAU); mg.fill();
        mg.globalCompositeOperation = 'destination-over';
        var hal = mg.createRadialGradient(o - mr * 0.3, o + mr * 0.1, mr * 0.4, o - mr * 0.3, o + mr * 0.1, mr * 2.6);
        hal.addColorStop(0, 'rgba(255,236,200,.24)'); hal.addColorStop(1, 'rgba(255,236,200,0)');
        mg.fillStyle = hal; mg.fillRect(0, 0, o * 2, o * 2);
        mg.globalCompositeOperation = 'source-over';
        b.drawImage(mc, mx - o, my - o, o * 2, o * 2);
        mc.width = mc.height = 0;
        // soft pastel candy-floss clouds drifting in the night sky (beside the text, under the clear line in its column)
        [[0.83, 0.32, 0.62, 0], [0.13, 0.78, 0.5, 1], [0.95, 0.95, 0.42, 2]].forEach(function (q) {
          var qx = W * q[0], qy = top + q[1] * s, qw = q[2] * s;
          if (Math.abs(qx - cx) < Lx.tcol + qw && qy - qw * 0.4 < top + 4) qy = top + 4 + qw * 0.4;
          if (Math.abs(qx - cx) < 1.2 * s) return;
          var qc = mixHex(['#4A3584', '#3C3A86', '#55357E'][q[3]], glow, 0.12), rim = mixHex('#FFC8E6', accent, 0.2);
          var C5 = [[-0.42, 0.06, 0.26], [-0.12, -0.1, 0.33], [0.22, -0.04, 0.29], [0.48, 0.08, 0.2]];
          function cloud(dx, dy) {
            b.beginPath();
            for (var j = 0; j < C5.length; j++) circ(b, qx + C5[j][0] * qw + dx, qy + C5[j][1] * qw + dy, C5[j][2] * qw);
            ell(b, qx + dx, qy + qw * 0.13 + dy, qw * 0.64, qw * 0.13);
          }
          b.fillStyle = hexA(rim, 0.32); cloud(-0.02 * qw, -0.035 * qw); b.fill();       // moonlit rim
          var cgr = b.createLinearGradient(0, qy - qw * 0.45, 0, qy + qw * 0.3);
          cgr.addColorStop(0, hexA(qc, 0.92)); cgr.addColorStop(1, hexA(mixHex(qc, NIGHT, 0.4), 0.7));
          b.fillStyle = cgr; cloud(0, 0); b.fill();
        });
        // ── the syrup sea ──
        var sea = b.createLinearGradient(0, hor, 0, H);
        sea.addColorStop(0, mixHex('#3B2F72', glow, 0.18)); sea.addColorStop(0.2, mixHex('#221B4A', glow, 0.08)); sea.addColorStop(1, '#0B0A1C');
        b.fillStyle = sea; b.fillRect(0, hor, W, H - hor);
        b.strokeStyle = hexA(mixHex(glow, '#FFFFFF', 0.5), 0.35); b.lineWidth = 1.2;
        b.beginPath(); b.moveTo(0, hor); b.lineTo(W, hor); b.stroke();
        for (i = 0; i < 80; i++) {
          y = hor + 3 + Math.pow(srnd(), 1.5) * (H - hor); x = srnd() * W;
          var ln = sr(5, 22) * (1 + 1.5 * (y - hor) / (H - hor));
          b.strokeStyle = hexA(i % 3 ? '#FFFFFF' : primary, sr(0.05, 0.16)); b.lineWidth = 1;
          b.beginPath(); b.moveTo(x - ln / 2, y); b.lineTo(x + ln / 2, y); b.stroke();
        }
        // moon path on the water
        b.fillStyle = 'rgba(255,240,200,.08)';
        for (i = 0; i < 6; i++) { b.beginPath(); b.ellipse(mx, hor + 6 + i * 7, mr * (1.2 - i * 0.12), 1.5, 0, 0, TAU); b.fill(); }
        // tiny candy islands far away
        [[0.06, 0.55, 0.15], [0.22, 0.38, 0.11], [0.79, 0.45, 0.13], [0.95, 0.6, 0.17]].forEach(function (q, j) {
          var ix = W * q[0], iw = q[1] * s, ih = q[2] * s;
          if (Math.abs(ix - cx) < 1.45 * s + iw) return;
          var col = mixHex(j % 2 ? '#6C4FA8' : '#4F6FA8', NIGHT, 0.45);
          b.fillStyle = hexA(mixHex(col, '#FFFFFF', 0.3), 0.18); b.beginPath(); b.ellipse(ix, hor + 2, iw * 0.9, ih * 0.25, 0, 0, TAU); b.fill();
          b.fillStyle = col; b.beginPath(); b.moveTo(ix - iw, hor);
          b.bezierCurveTo(ix - iw * 0.8, hor - ih * 1.3, ix + iw * 0.8, hor - ih * 1.3, ix + iw, hor); b.closePath(); b.fill();
          b.strokeStyle = hexA(mixHex(glow, '#FFFFFF', 0.5), 0.3); b.lineWidth = 1; b.stroke();
          var lx = ix + iw * (j % 2 ? 0.25 : -0.3), lh = ih * 1.6;
          b.strokeStyle = col; b.lineWidth = Math.max(1, s * 0.012); b.beginPath(); b.moveTo(lx, hor - ih * 0.7); b.lineTo(lx, hor - ih * 0.7 - lh); b.stroke();
          b.fillStyle = mixHex(CANDY[j], NIGHT, 0.55); b.beginPath(); b.arc(lx, hor - ih * 0.7 - lh, ih * 0.55, 0, TAU); b.fill();
        });

        // ── mid: the island ──
        var ig = m.createLinearGradient(0, gy - 0.12 * s, 0, H);
        ig.addColorStop(0, mixHex('#6FD8B3', NIGHT, 0.3)); ig.addColorStop(0.1, mixHex('#45A88B', NIGHT, 0.42));
        ig.addColorStop(0.5, mixHex('#2A6F60', NIGHT, 0.52)); ig.addColorStop(1, mixHex('#174239', NIGHT, 0.58));
        m.fillStyle = ig; m.beginPath(); m.moveTo(-5, H + 5);
        for (x = -5; x <= W + 10; x += 5) m.lineTo(x, Math.min(H + 5, backY(x)));
        m.lineTo(W + 10, H + 5); m.closePath(); m.fill();
        // frosting rim with little drips
        m.lineCap = 'round'; m.lineJoin = 'round';
        m.strokeStyle = hexA('#C9FFE9', 0.18); m.lineWidth = 0.07 * s;
        m.beginPath(); for (x = -5; x <= W + 10; x += 5) { y = Math.min(H + 5, backY(x)) + 0.03 * s; if (x === -5) m.moveTo(x, y); else m.lineTo(x, y); } m.stroke();
        m.strokeStyle = hexA('#D8FFF0', 0.7); m.lineWidth = Math.max(1.2, 0.012 * s);
        m.beginPath(); for (x = -5; x <= W + 10; x += 5) { y = Math.min(H + 5, backY(x)) + 1; if (x === -5) m.moveTo(x, y); else m.lineTo(x, y); } m.stroke();
        for (x = sr(0, 0.2) * s; x < W; x += sr(0.16, 0.3) * s) {
          y = backY(x); if (y > H) continue;
          var dl = sr(0.03, 0.08) * s, dw = 0.022 * s;
          m.fillStyle = hexA('#C9FFE9', 0.28); m.beginPath(); rrect(m, x - dw, y, dw * 2, dl, dw); m.fill();
        }
        // sprinkle texture on the ground
        for (i = 0; i < 240; i++) {
          x = srnd() * W; var by = backY(x); if (by > H) continue;
          y = by + 0.06 * s + Math.pow(srnd(), 1.3) * (H - by);
          var dep = clamp01((y - gy) / (0.8 * s)) * 0.6 + 0.5, a = srnd() * Math.PI;
          m.strokeStyle = hexA(mixHex(SPRINK[i % 7], NIGHT, 0.35), sr(0.25, 0.55)); m.lineWidth = Math.max(1, 0.012 * s * dep);
          m.beginPath(); m.moveTo(x - Math.cos(a) * 0.022 * s * dep, y - Math.sin(a) * 0.01 * s * dep); m.lineTo(x + Math.cos(a) * 0.022 * s * dep, y + Math.sin(a) * 0.01 * s * dep); m.stroke();
        }
        // lollipop trees at the back of the island
        var span0 = 1.38, span1 = Math.max(1.55, Math.min(Lx.Wu - 0.08, 2.75));
        var TR = [];
        [-1, 1].forEach(function (sd) {
          var n = span1 - span0 > 0.75 ? 2 : 1;
          for (var k = 0; k < n; k++) {
            var f = n === 1 ? 0.9 : (k ? 0.92 : 0.22);
            var tr0 = { u: sd * lerp(span0, span1, f) + (sd > 0 ? 0.06 : 0), h: n === 1 ? 1.3 : (k ? 1.28 : 0.92), r: n === 1 ? 0.3 : (k ? 0.36 : 0.27), k: TR.length };
            tr0.u = sd * Math.min(Math.abs(tr0.u), Lx.Wu - tr0.r - 0.04);
            TR.push(tr0);
          }
        });
        var TCOL = [['#FF7FB2', '#FFF0F6', '#7DD8FF'], ['#7DE3C0', '#FFFFFF', '#FF8FC0'], ['#FFD45E', '#FF8A5C', '#C59BFF'], ['#B892FF', '#FFE4F6', '#FFE066']];
        TR.sort(function (p, q) { return q.h - p.h; });
        TR.forEach(function (tr) {
          var tx = cx + tr.u * s, c3 = TCOL[tr.k % 4];
          lollipopTree(m, tx, backY(tx) + 0.05 * s, tr.h * s, tr.r * s, c3[0], c3[1], c3[2]);
        });
        // little gumdrops at the back
        [[-1.62, 0.02, 0.1, 2], [1.5, 0.0, 0.09, 4], [2.05, 0.04, 0.12, 0], [-2.2, 0.03, 0.11, 3], [-1.18, 0.07, 0.075, 1], [1.2, 0.08, 0.07, 6]].forEach(function (q) {
          var gx = cx + q[0] * s; if (gx < -0.2 * s || gx > W + 0.2 * s) return;
          gumdrop(m, gx, backY(gx) + q[1] * s + 0.04 * s, q[2] * s, CANDY[q[3]]);
        });
        // the chocolate stream: from behind the volcano's left foot, winding to the front
        var P = [[-0.92, -0.03], [-1.28, 0.09], [-1.18, 0.25], [-0.74, 0.39], [-0.62, 0.6], [-0.86, 0.98], [-0.95, 1.4]];
        var cl = [];
        for (i = 0; i < P.length - 1; i++) {
          var p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
          for (var k = 0; k < 10; k++) {
            var q = k / 10, q2 = q * q, q3 = q2 * q;
            var px = 0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * q + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * q2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * q3);
            var py = 0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * q + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * q2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * q3);
            cl.push([cx + px * s, gy + py * s, (0.06 + 0.2 * clamp01(py / 0.9)) * s]);
          }
        }
        Lx.stream = [];
        for (i = 0; i < cl.length; i++) {
          var a0 = cl[Math.max(0, i - 1)], a1 = cl[Math.min(cl.length - 1, i + 1)];
          var tx = a1[0] - a0[0], ty = a1[1] - a0[1], tl = Math.sqrt(tx * tx + ty * ty) || 1;
          Lx.stream.push({ x: cl[i][0], y: cl[i][1], tx: tx / tl, ty: ty / tl, w: cl[i][2] });
        }
        function band(c, wk, dy, off) {          // the stream between (off - wk) and (off + wk) half-widths
          off = off || 0; c.beginPath();
          for (var j = 0; j < Lx.stream.length; j++) { var p = Lx.stream[j], ww = p.w * (off - wk); if (j) c.lineTo(p.x - p.ty * ww, p.y + p.tx * ww * 0.55 + dy); else c.moveTo(p.x - p.ty * ww, p.y + p.tx * ww * 0.55 + dy); }
          for (j = Lx.stream.length - 1; j >= 0; j--) { p = Lx.stream[j]; ww = p.w * (off + wk); c.lineTo(p.x - p.ty * ww, p.y + p.tx * ww * 0.55 + dy); }
          c.closePath();
        }
        band(m, 1.34, 0.016 * s); m.fillStyle = mixHex('#24100A', NIGHT, 0.1); m.fill();
        band(m, 1.26, 0); m.fillStyle = mixHex('#C07E4E', NIGHT, 0.22); m.fill();
        var chg = m.createLinearGradient(0, gy, 0, gy + 1.2 * s);
        chg.addColorStop(0, '#5E2E17'); chg.addColorStop(1, '#3A190B');
        band(m, 1.0, 0); m.fillStyle = chg; m.fill();
        band(m, 0.42, 0, -0.32); m.fillStyle = 'rgba(150,88,52,.55)'; m.fill();
        band(m, 0.16, 0, -0.42); m.fillStyle = 'rgba(214,150,105,.45)'; m.fill();
        m.lineCap = 'round';
        m.strokeStyle = 'rgba(255,226,196,.3)'; m.lineWidth = Math.max(1, 0.012 * s);
        for (k = 0; k < 2; k++) {
          m.beginPath();
          for (i = 3 + k * 4; i < Lx.stream.length - 2; i++) { var sp = Lx.stream[i], off = (k ? 0.5 : -0.62) * sp.w; if (i === 3 + k * 4) m.moveTo(sp.x - sp.ty * off, sp.y + sp.tx * off * 0.55); else m.lineTo(sp.x - sp.ty * off, sp.y + sp.tx * off * 0.55); }
          m.stroke();
        }
        // candy-cane fence on the right
        var f0 = Math.min(1.32, Lx.Wu - 0.72), fStep = 0.3, fi = 0, fY0 = f0 < 1.3 ? 0.52 : 0.36;
        for (u = f0; u < Lx.Wu + 0.3; u += fStep, fi++) {
          var fx = cx + u * s, fy = gy + (fY0 + 0.06 * (u - f0)) * s, fh = (0.44 + 0.05 * (u - f0)) * s;
          if (fi) {   // a pastel ribbon swag from the previous cane
            var px0 = cx + (u - fStep) * s, py0 = gy + (fY0 + 0.06 * (u - fStep - f0)) * s - (0.44 + 0.05 * (u - fStep - f0)) * s * 0.62;
            var py1 = fy - fh * 0.62;
            m.strokeStyle = mixHex('#FF9CCB', NIGHT, 0.25); m.lineWidth = Math.max(2, 0.03 * s);
            m.beginPath(); m.moveTo(px0, py0); m.quadraticCurveTo((px0 + fx) / 2, (py0 + py1) / 2 + 0.1 * s, fx, py1); m.stroke();
            m.strokeStyle = 'rgba(255,255,255,.3)'; m.lineWidth = Math.max(1, 0.008 * s);
            m.beginPath(); m.moveTo(px0, py0 - 0.006 * s); m.quadraticCurveTo((px0 + fx) / 2, (py0 + py1) / 2 + 0.094 * s, fx, py1 - 0.006 * s); m.stroke();
          }
          m.fillStyle = 'rgba(0,0,0,.3)'; m.beginPath(); m.ellipse(fx + 0.04 * s, fy + 0.01 * s, 0.07 * s, 0.018 * s, 0, 0, TAU); m.fill();
          candyCane(m, fx, fy, fh, fi % 2 ? 1 : -1, 0.052 * s);
        }
        // gumdrops in front
        [[-0.12, 0.5, 0.12, 0], [0.3, 0.44, 0.1, 3], [0.72, 0.58, 0.13, 1], [-1.55, 0.48, 0.13, 4], [1.05, 0.68, 0.11, 2], [-0.3, 0.78, 0.1, 5], [0.12, 0.86, 0.13, 6]].forEach(function (q) {
          var gx = cx + q[0] * s, gyy = gy + q[1] * s; if (gx < -0.2 * s || gx > W + 0.2 * s || gyy > H + 0.1 * s) return;
          gumdrop(m, gx, gyy, q[2] * s, CANDY[q[3]]);
        });
      }

      // ─── candy sprites (re-rendered on resize) ───
      var SPR = [];
      function mkSprite(R, paint) {
        var c = document.createElement('canvas'), px = Math.ceil(2 * R * s * DPR) + 4;
        c.width = c.height = px;
        var g = c.getContext('2d');
        g.setTransform(s * DPR, 0, 0, s * DPR, px / 2, px / 2);
        g.lineJoin = 'round'; g.lineCap = 'round';
        paint(g);
        return { c: c, h: px / DPR / 2 };
      }
      function pWrap(a, b) {
        return function (c) {
          var ol = mixHex(a, '#2A0A26', 0.6);
          c.lineWidth = 0.008; c.strokeStyle = ol;
          for (var sd = -1; sd <= 1; sd += 2) {
            c.beginPath(); c.moveTo(sd * 0.055, -0.012);
            c.lineTo(sd * 0.118, -0.046); c.lineTo(sd * 0.106, -0.016); c.lineTo(sd * 0.124, 0); c.lineTo(sd * 0.106, 0.016); c.lineTo(sd * 0.118, 0.046);
            c.lineTo(sd * 0.055, 0.012); c.closePath();
            c.fillStyle = mixHex(a, '#FFFFFF', 0.4); c.fill(); c.stroke();
            c.beginPath(); c.moveTo(sd * 0.064, 0); c.lineTo(sd * 0.105, -0.028); c.moveTo(sd * 0.064, 0); c.lineTo(sd * 0.105, 0.028);
            c.strokeStyle = hexA(ol, 0.45); c.stroke(); c.strokeStyle = ol;
          }
          c.beginPath(); c.ellipse(0, 0, 0.068, 0.046, 0, 0, TAU);
          var g = c.createLinearGradient(0, -0.046, 0, 0.046); g.addColorStop(0, mixHex(a, '#FFFFFF', 0.3)); g.addColorStop(1, mixHex(a, '#40102A', 0.15));
          c.fillStyle = g; c.fill();
          c.save(); c.clip(); c.fillStyle = b;
          for (var i = -3; i <= 3; i++) {
            var x = i * 0.04; c.beginPath(); c.moveTo(x - 0.011 + 0.02, -0.05); c.lineTo(x + 0.011 + 0.02, -0.05); c.lineTo(x + 0.011 - 0.02, 0.05); c.lineTo(x - 0.011 - 0.02, 0.05); c.fill();
          }
          c.restore();
          c.beginPath(); c.ellipse(0, 0, 0.068, 0.046, 0, 0, TAU); c.stroke();
          c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(-0.016, -0.026, 0.03, 0.009, -0.08, 0, TAU); c.fill();
        };
      }
      function pBear(col) {
        return function (c) {
          var dk = mixHex(col, '#3A0820', 0.5), lt = mixHex(col, '#FFFFFF', 0.55);
          function sil(g) {
            c.beginPath();
            circ(c, 0, -0.042, 0.036 + g); circ(c, -0.029, -0.07, 0.015 + g); circ(c, 0.029, -0.07, 0.015 + g);
            ell(c, 0, 0.018, 0.04 + g, 0.046 + g); ell(c, -0.04, 0.0, 0.014 + g, 0.022 + g, 0.5); ell(c, 0.04, 0.0, 0.014 + g, 0.022 + g, -0.5);
            circ(c, -0.025, 0.058, 0.018 + g); circ(c, 0.025, 0.058, 0.018 + g);
          }
          sil(0.008); c.fillStyle = dk; c.fill();
          var g = c.createRadialGradient(-0.012, -0.02, 0.004, 0, 0, 0.085);
          g.addColorStop(0, lt); g.addColorStop(0.5, col); g.addColorStop(1, mixHex(col, '#40102A', 0.2));
          sil(0); c.fillStyle = g; c.fill();
          c.fillStyle = 'rgba(255,255,255,.75)';
          c.beginPath(); c.ellipse(-0.014, -0.058, 0.012, 0.006, -0.5, 0, TAU); c.fill();
          c.beginPath(); c.ellipse(-0.017, 0.004, 0.007, 0.015, 0.2, 0, TAU); c.fill();
          c.fillStyle = '#3A0A22';
          c.beginPath(); c.arc(-0.013, -0.043, 0.0058, 0, TAU); c.arc(0.013, -0.043, 0.0058, 0, TAU); c.fill();
          c.strokeStyle = '#3A0A22'; c.lineWidth = 0.004;
          c.beginPath(); c.arc(0, -0.031, 0.008, 0.2, Math.PI - 0.2); c.stroke();
        };
      }
      function pBean(col) {
        return function (c) {
          function bean() {
            c.beginPath(); c.moveTo(-0.052, 0.0);
            c.bezierCurveTo(-0.056, -0.034, -0.02, -0.036, 0.0, -0.022); c.bezierCurveTo(0.02, -0.036, 0.056, -0.034, 0.052, 0.0);
            c.bezierCurveTo(0.05, 0.034, -0.05, 0.034, -0.052, 0.0); c.closePath();
          }
          bean(); c.lineWidth = 0.014; c.strokeStyle = mixHex(col, '#2A0A26', 0.55); c.stroke();
          var g = c.createLinearGradient(0, -0.03, 0, 0.03); g.addColorStop(0, mixHex(col, '#FFFFFF', 0.35)); g.addColorStop(1, mixHex(col, '#40102A', 0.2));
          c.fillStyle = g; c.fill();
          c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(-0.024, -0.013, 0.016, 0.006, -0.35, 0, TAU); c.fill();
          c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(0.026, -0.012, 0.004, 0, TAU); c.fill();
        };
      }
      function pPop(a, b) {
        return function (c) {
          c.fillStyle = '#4A2A40'; c.beginPath(); rrect(c, -0.01, -0.01, 0.02, 0.114, 0.008); c.fill();
          c.fillStyle = '#FFFFFF'; c.beginPath(); rrect(c, -0.0065, -0.01, 0.013, 0.11, 0.006); c.fill();
          c.fillStyle = mixHex(a, '#2A0A26', 0.6); c.beginPath(); c.arc(0, -0.032, 0.055, 0, TAU); c.fill();
          c.fillStyle = a; c.beginPath(); c.arc(0, -0.032, 0.048, 0, TAU); c.fill();
          c.save(); c.beginPath(); c.arc(0, -0.032, 0.048, 0, TAU); c.clip();
          c.strokeStyle = b; c.lineWidth = 0.013; c.beginPath();
          for (var q = 0; q <= 3 * TAU; q += 0.2) { var rr = 0.05 * q / (3 * TAU), px = Math.cos(q) * rr, py = -0.032 + Math.sin(q) * rr; if (q === 0) c.moveTo(px, py); else c.lineTo(px, py); }
          c.stroke(); c.restore();
          c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 0.008; c.beginPath(); c.arc(0, -0.032, 0.035, Math.PI * 1.1, Math.PI * 1.45); c.stroke();
        };
      }
      function pHeart(col) {
        return function (c) {
          heartShape(c, 0, 0.006, 0.058); c.fillStyle = mixHex(col, '#2A0A26', 0.55); c.fill();
          var g = c.createLinearGradient(0, -0.05, 0, 0.05); g.addColorStop(0, mixHex(col, '#FFFFFF', 0.4)); g.addColorStop(1, col);
          heartShape(c, 0, 0.004, 0.05); c.fillStyle = g; c.fill();
          c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(-0.02, -0.018, 0.011, 0.006, -0.6, 0, TAU); c.fill();
        };
      }
      var KINDS = [   // [radius, painter-factory, rest period, rest offset]
        { R: 0.13, per: Math.PI, off: 0, mk: function (i) { var pr = [['#FF6FA5', '#FFFFFF'], ['#5FE0AE', '#FFFFFF'], ['#FFD34D', '#FF8A3D'], ['#B48CFF', '#FFFFFF'], ['#5CC8FF', '#FFFFFF']][i % 5]; return pWrap(pr[0], pr[1]); } },
        { R: 0.095, per: TAU, off: 0, mk: function (i) { return pBear(['#FF4F6E', '#FF9A3C', '#FFD940', '#4FD67A', '#FF8FD0'][i % 5]); } },
        { R: 0.065, per: Math.PI, off: 0, mk: function (i) { return pBean(CANDY[(i * 3) % 7]); } },
        { R: 0.1, per: Math.PI, off: Math.PI / 2, mk: function (i) { var pr = [['#FF6FA5', '#FFFFFF'], ['#FFD34D', '#FF6FA5'], ['#6CC6FF', '#FFFFFF'], ['#5FE0AE', '#FFF6B0']][i % 4]; return pPop(pr[0], pr[1]); } },
        { R: 0.07, per: TAU, off: 0, mk: function (i) { return pHeart(['#FF7FB2', '#FFB0D8', '#C59BFF', '#FF5A6E'][i % 4]); } }
      ];
      var NVAR = 5;
      var BIGPOP = null, CLOUD = null;
      function buildSprites() {
        var i, k;
        SPR.length = 0;
        for (k = 0; k < KINDS.length; k++) for (i = 0; i < NVAR; i++) SPR.push(mkSprite(KINDS[k].R, KINDS[k].mk(i)));
        if (isSuper) {
          // the giant swirl lollipop: stick bottom at (0, 0), drawn up the -y axis
          var bc = document.createElement('canvas'), bw = 0.8, bh = 1.18, pxw = Math.ceil(bw * s * DPR), pxh = Math.ceil(bh * s * DPR);
          bc.width = pxw; bc.height = pxh;
          var g = bc.getContext('2d'); g.setTransform(s * DPR, 0, 0, s * DPR, pxw / 2, pxh - 0.02 * s * DPR);
          g.lineCap = 'round'; g.lineJoin = 'round';
          g.fillStyle = '#4A1238'; g.beginPath(); rrect(g, -0.04, -0.76, 0.08, 0.78, 0.032); g.fill();
          var sg = g.createLinearGradient(-0.03, 0, 0.03, 0); sg.addColorStop(0, '#FFFFFF'); sg.addColorStop(1, '#E2D2E6');
          g.fillStyle = sg; g.beginPath(); rrect(g, -0.027, -0.75, 0.054, 0.76, 0.024); g.fill();
          var DC = [0, -0.76], DR = 0.36;
          g.fillStyle = '#4A1238'; g.beginPath(); g.arc(DC[0], DC[1], DR + 0.018, 0, TAU); g.fill();
          g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(DC[0], DC[1], DR, 0, TAU); g.fill();
          g.save(); g.beginPath(); g.arc(DC[0], DC[1], DR, 0, TAU); g.clip();
          for (k = 0; k < 6; k++) {          // six rainbow spiral arms
            g.strokeStyle = RAINBOW[k]; g.lineWidth = 0.075; g.beginPath();
            for (var q = 0; q <= 1.6 * TAU; q += 0.08) {
              var rr = DR * 1.1 * q / (1.6 * TAU), a = q + k * TAU / 6;
              var px = DC[0] + Math.cos(a) * rr, py = DC[1] + Math.sin(a) * rr;
              if (q === 0) g.moveTo(px, py); else g.lineTo(px, py);
            }
            g.stroke();
          }
          var sh = g.createRadialGradient(DC[0] - 0.1, DC[1] - 0.12, 0.02, DC[0], DC[1], DR * 1.05);
          sh.addColorStop(0, 'rgba(255,255,255,.4)'); sh.addColorStop(0.55, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(60,0,50,.28)');
          g.fillStyle = sh; g.fillRect(DC[0] - DR, DC[1] - DR, DR * 2, DR * 2);
          g.restore();
          g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 0.028; g.beginPath(); g.arc(DC[0], DC[1], DR * 0.75, Math.PI * 1.08, Math.PI * 1.45); g.stroke();
          // a pink bow on the stick
          var by = -0.4, bs = 0.08;
          g.fillStyle = '#FF7FB2'; g.strokeStyle = '#7A1A4A'; g.lineWidth = 0.012;
          g.beginPath(); g.moveTo(0, by); g.quadraticCurveTo(-bs * 1.5, by - bs, -bs * 1.3, by + bs * 0.5); g.closePath(); g.fill(); g.stroke();
          g.beginPath(); g.moveTo(0, by); g.quadraticCurveTo(bs * 1.5, by - bs, bs * 1.3, by + bs * 0.5); g.closePath(); g.fill(); g.stroke();
          g.fillStyle = '#FFB3D4'; g.beginPath(); g.arc(0, by, bs * 0.32, 0, TAU); g.fill(); g.stroke();
          BIGPOP = { c: bc, w: bw, h: bh, oy: bh - 0.02 };
          // the cotton-candy cloud (face drawn live)
          var cc = document.createElement('canvas'), cw = 1.3, ch = 0.82;
          cc.width = Math.ceil(cw * s * DPR); cc.height = Math.ceil(ch * s * DPR);
          var c = cc.getContext('2d'); c.setTransform(s * DPR, 0, 0, s * DPR, cc.width / 2, cc.height / 2);
          var PUFFS = [[-0.42, 0.08, 0.17], [-0.24, -0.06, 0.22], [0.0, -0.13, 0.25], [0.24, -0.05, 0.22], [0.43, 0.07, 0.17], [-0.2, 0.12, 0.18], [0.18, 0.12, 0.19], [0.0, 0.1, 0.2]];
          c.fillStyle = hexA(mixHex('#FF7FBF', primary, 0.2), 0.35);
          c.beginPath(); PUFFS.forEach(function (p) { circ(c, p[0], p[1], p[2] + 0.035); }); c.fill();
          PUFFS.forEach(function (p) {
            var pg = c.createRadialGradient(p[0] - p[2] * 0.3, p[1] - p[2] * 0.4, p[2] * 0.1, p[0], p[1], p[2]);
            pg.addColorStop(0, '#FFF0F8'); pg.addColorStop(0.55, mixHex('#FFB6DA', primary, 0.12)); pg.addColorStop(1, mixHex('#F58BC2', primary, 0.2));
            c.fillStyle = pg; c.beginPath(); c.arc(p[0], p[1], p[2], 0, TAU); c.fill();
          });
          c.fillStyle = 'rgba(255,255,255,.55)';
          [[-0.3, -0.16, 0.07], [-0.05, -0.26, 0.08], [0.2, -0.17, 0.06]].forEach(function (p) { c.beginPath(); c.ellipse(p[0], p[1], p[2], p[2] * 0.45, -0.3, 0, TAU); c.fill(); });
          c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 0.012;
          for (k = 0; k < 7; k++) { c.beginPath(); c.arc(sr(-0.4, 0.4), sr(-0.1, 0.12), sr(0.04, 0.08), sr(0, 3), sr(3, 6)); c.stroke(); }
          CLOUD = { c: cc, w: cw, h: ch };
        }
      }

      // ─── particles: launched from the crater, simulated once per layout (deterministic replays) ───
      var G = 14;
      var parts = [], sprinkles = [];
      function addLaunch(list, n, w0, w1, hMin, hMax, kindOK, isSpr, rate) {
        for (var i = 0; i < n; i++) {
          var f = i / n, side = i % 2 ? 1 : -1;
          var vx = side * rnd(0.45, 2.1) * (isSpr ? 1.1 : 1), hap = rnd(hMin, hMax);
          list.push({ tl: ms(lerp(w0, w1, Math.pow(f, 0.85))) + rnd(-20, 20), x0: rnd(-0.12, 0.12), vx: vx, vy: 0, hap: hap,
                      w: rnd(5, 14) * (Math.random() < 0.5 ? -1 : 1), a0: rnd(0, TAU), dz: rnd(0.06, 0.5), e: isSpr ? 0.3 : rnd(0.35, 0.5),
                      kind: kindOK ? Math.floor(Math.random() * KINDS.length) : 0, vi: Math.floor(Math.random() * NVAR),
                      col: SPRINK[i % SPRINK.length], tw: rnd(0, TAU), rate: rnd(2, 4), spr: isSpr, rain: !!rate });
        }
      }
      addLaunch(parts, isSuper ? 44 : 46, T.launch[0][0], T.launch[0][1], 0.42, 0.98, true, false);
      addLaunch(sprinkles, isSuper ? 60 : 66, T.launch[0][0], T.launch[0][1], 0.3, 0.95, false, true);
      if (isSuper) {
        addLaunch(parts, 24, T.launch[1][0], T.launch[1][1], 0.4, 0.8, true, false);
        addLaunch(sprinkles, 34, T.launch[1][0], T.launch[1][1], 0.3, 0.85, false, true);
        for (var ri = 0; ri < 80; ri++)       // sprinkle rain from the cotton-candy cloud
          sprinkles.push({ tl: ms(lerp(T.rain[0], T.rain[1], ri / 80)) + rnd(-25, 25), x0: rnd(-0.42, 0.42), vx: rnd(-0.12, 0.12), vy: rnd(0.3, 0.8),
                           w: rnd(3, 8), a0: rnd(0, TAU), dz: rnd(0.0, 0.5), e: 0.2, kind: 0, vi: 0, col: SPRINK[ri % SPRINK.length],
                           tw: rnd(0, TAU), rate: rnd(2, 4), spr: true, rain: true });
      }
      var REC = 120, DT = 1 / 240;
      var onV = false;
      function floorU(x, dz) {
        var g = Math.min(2.2, backU(x) + dz), v = surfY(Math.abs(x));
        if (dz > 0.2 && Math.abs(x) > 0.78) v = null;     // sweets nearer to us drop past the lower shoulders onto the ground in front (never over the face)
        onV = v !== null && v < g;
        return onV ? v : g;
      }
      function simulate(p, per, off) {
        var x = p.x0, y = p.rain ? Lx.cl[1] + 0.16 : -VH + 0.02, vx = p.vx, vy = p.rain ? p.vy : -Math.sqrt(2 * G * p.hap * Lx.Fm), a = p.a0, w = p.w;
        if (p.rain) x += Lx.cl[0];
        var out = [], rest = false, target = 0, k, wl = Lx.Wu - 0.12;
        for (k = 0; k < 240 * 3.4; k++) {
          if (!rest) {
            vy += G * DT; x += vx * DT; y += vy * DT; a += w * DT;
            if (x > wl) { x = wl; if (vx > 0) vx = -vx * 0.35; }          // soft walls at the screen edges: sweets stay in view
            else if (x < -wl) { x = -wl; if (vx < 0) vx = -vx * 0.35; }
            var f = floorU(x, p.dz);
            if (y > f && onV) vx += (x < 0 ? -1 : 1) * 5 * DT;     // nothing settles on the volcano: it slides off the shoulders
            if (y > f) {
              var d = (floorU(x + 0.01, p.dz) - floorU(x - 0.01, p.dz)) / 0.02;
              var nl = Math.sqrt(d * d + 1), nx = d / nl, ny = -1 / nl;
              y = f;
              var vn = vx * nx + vy * ny;
              if (vn < 0) {
                var tx = vx - vn * nx, ty = vy - vn * ny, bounce = -vn * p.e;
                if (bounce < 0.45) bounce = 0;
                var flat = Math.abs(d) < 0.3, fr = bounce > 0 ? (p.dz > 0.2 && !onV ? 0.6 : 0.8) : flat ? (p.dz > 0.2 && !onV ? 0.6 : 0.86) : 0.985;
                vx = tx * fr + nx * bounce; vy = ty * fr + ny * bounce;
                w = bounce > 0 ? -w * 0.5 + tx * 4 : tx * 9;
                if (!bounce && flat && !onV && vx * vx + vy * vy < 0.02) {
                  rest = true; target = off + Math.round((a - off) / per) * per;
                }
              }
            }
          } else a += (target - a) * 0.12;
          if (k % 2 === 0) out.push(x, y, a);
          if (rest && Math.abs(target - a) < 0.002) { out.push(x, y, target); break; }
        }
        p.trk = new Float32Array(out); p.n = out.length / 3;
      }
      function simulateAll() {
        var i;
        for (i = 0; i < parts.length; i++) simulate(parts[i], KINDS[parts[i].kind].per, KINDS[parts[i].kind].off);
        for (i = 0; i < sprinkles.length; i++) simulate(sprinkles[i], Math.PI, 0);
      }
      var PP = [0, 0, 0];
      function posAt(p, tau) {
        var f = tau / 1000 * REC, i = Math.floor(f);
        if (i >= p.n - 1) { var j = (p.n - 1) * 3; PP[0] = p.trk[j]; PP[1] = p.trk[j + 1]; PP[2] = p.trk[j + 2]; return; }
        var q = f - i, k = i * 3;
        PP[0] = lerp(p.trk[k], p.trk[k + 3], q); PP[1] = lerp(p.trk[k + 1], p.trk[k + 4], q); PP[2] = lerp(p.trk[k + 2], p.trk[k + 5], q);
      }

      function fit() {
        W = root.clientWidth || window.innerWidth || 342;
        H = root.clientHeight || window.innerHeight || 455;
        DPR = Math.min(window.devicePixelRatio || 1, 2);
        cv.width = Math.max(1, Math.round(W * DPR));
        cv.height = Math.max(1, Math.round(H * DPR));
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        unit = Math.min(W, H) / 800;
        layout();
        buildLayers();
        buildSprites();
      }

      // glow + puff sprites (off-DOM)
      function mkGlow(c0, c1, c2, c3) {
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, c0); gr.addColorStop(0.2, c1); gr.addColorStop(0.5, c2); gr.addColorStop(1, c3);
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
      }
      var warm = mkGlow('rgba(255,250,240,1)', 'rgba(255,210,235,.8)', hexA(mixHex('#FF8FC8', primary, 0.3), 0.25), hexA(primary, 0));
      var gold = mkGlow('rgba(255,255,236,1)', 'rgba(255,234,165,.8)', 'rgba(255,208,115,.24)', 'rgba(255,208,115,0)');
      var puffSpr = (function () {
        var c = document.createElement('canvas'); c.width = c.height = 96;
        var g = c.getContext('2d');
        [[48, 54, 26], [30, 58, 18], [66, 58, 19], [40, 40, 18], [58, 42, 17]].forEach(function (p) {
          var gr = g.createRadialGradient(p[0] - p[2] * 0.3, p[1] - p[2] * 0.4, 1, p[0], p[1], p[2]);
          gr.addColorStop(0, 'rgba(255,248,252,1)'); gr.addColorStop(0.7, 'rgba(255,205,232,.95)'); gr.addColorStop(1, 'rgba(245,160,210,.0)');
          g.fillStyle = gr; g.beginPath(); g.arc(p[0], p[1], p[2], 0, TAU); g.fill();
        });
        return c;
      })();

      fit();
      window.addEventListener('resize', fit);

      var bgStars = [];
      for (var bs = 0; bs < 26; bs++)
        bgStars.push({ x: Math.random(), y: Math.random(), tw: Math.random() * TAU, rate: 2 + Math.random() * 4,
                       size: 0.8 + Math.random() * 1.5, color: bs % 3 === 0 ? glow : bs % 4 === 0 ? accent : '#FFFFFF' });
      // little steam puffs while it rumbles
      var steam = [];
      T.ev.forEach(function (E, ei) {
        var n = E.big ? 4 : 3;
        for (var k = 0; k < n; k++) steam.push({ t0: ms(lerp(E.r0, E.e, (k + 0.6) / (n + 0.4))), dx: rnd(-0.18, 0.18), sz: rnd(0.12, 0.17) * (E.big ? 1.15 : 1), dr: rnd(-0.15, 0.15) });
      });

      // ─── praise + points ───
      var txt = document.createElement('div');
      txt.dir = 'rtl';
      txt.textContent = praise;
      txt.style.cssText =
        'position:absolute;left:50%;top:13%;transform:translate(-50%,-50%) scale(0);opacity:0;' +
        'font-weight:900;white-space:nowrap;text-align:center;will-change:transform,opacity;' +
        'color:' + textCol + ';font-size:' + (isSuper ? 'clamp(34px,8vw,84px)' : 'clamp(28px,5.6vw,58px)') + ';' +
        'text-shadow:0 0 18px ' + hexA(primary, 0.95) + ',0 0 46px ' + hexA('#FF8FC8', 0.55) + ',0 2px 5px rgba(0,0,0,.45)';
      root.appendChild(txt);
      var txtAt = ms(T.txt);
      var ptsEl = null;
      if (hasPts) {
        ptsEl = document.createElement('div');
        ptsEl.dir = 'rtl';
        ptsEl.textContent = '+' + opts.points + ' ⭐';
        ptsEl.style.cssText =
          'position:absolute;left:50%;top:calc(13% + ' + (isSuper ? '9.5%' : '8%') + ');transform:translate(-50%,-50%) scale(0);opacity:0;' +
          'font-weight:900;white-space:nowrap;will-change:transform,opacity;color:' + accent + ';' +
          'font-size:clamp(20px,3.5vw,34px);text-shadow:0 0 14px ' + hexA(accent, 0.8) + ',0 2px 4px rgba(0,0,0,.45)';
        root.appendChild(ptsEl);
      }

      // ─── drawing helpers ───
      function glowDot(img, x, y, r, a) {
        if (a <= 0 || r <= 0) return;
        ctx.globalAlpha = a > 1 ? 1 : a;
        ctx.drawImage(img, x - r, y - r, r * 2, r * 2);
        ctx.globalAlpha = 1;
      }
      function bodyPath(puff) {
        var N = 34, k, h;
        ctx.beginPath();
        ctx.moveTo(-hw(0, puff), 0);
        for (k = 1; k <= N; k++) { h = VH * k / N; ctx.lineTo(-hw(h, puff), -h); }
        ctx.ellipse(0, -VH, RIM, RIMY, 0, Math.PI, TAU, false);
        for (k = N; k >= 0; k--) { h = VH * k / N; ctx.lineTo(hw(h, puff), -h); }
        ctx.quadraticCurveTo(0, 0.07, -hw(0, puff), 0);
        ctx.closePath();
      }
      function capPath(dy) {
        ctx.beginPath();
        ctx.rect(-1.3, -VH - 0.4 + dy, 2.6, VH + 0.4 + CAPY);
        for (var x = -0.75; x <= 0.76; x += 0.1) circ(ctx, x, CAPY + dy, 0.052);
        for (var i = 0; i < CAPDRIPS.length; i++) {
          var d = CAPDRIPS[i], w = 0.05;
          ctx.rect(d[0] - w, CAPY - 0.02 + dy, w * 2, d[1] - w + 0.02);
          circ(ctx, d[0], CAPY + d[1] - w + dy, w);
        }
      }
      function ribbonStroke(R, Lt, dx, dy) {
        var p = R.p, i;
        ctx.beginPath(); ctx.moveTo(p[0] + dx, p[1] + dy);
        for (i = 1; i < R.cum.length; i++) {
          if (R.cum[i] >= Lt) {
            var f = (Lt - R.cum[i - 1]) / ((R.cum[i] - R.cum[i - 1]) || 1);
            ctx.lineTo(lerp(p[2 * i - 2], p[2 * i], f) + dx, lerp(p[2 * i - 1], p[2 * i + 1], f) + dy);
            return [lerp(p[2 * i - 2], p[2 * i], f), lerp(p[2 * i - 1], p[2 * i + 1], f)];
          }
          ctx.lineTo(p[2 * i] + dx, p[2 * i + 1] + dy);
        }
        return [p[p.length - 2], p[p.length - 1]];
      }
      var RCOL = RIBBONS.map(function (R) { var c = RAINBOW[R.c]; return { c: c, d: mixHex(c, '#5A0A3A', 0.45), l: mixHex(c, '#FFFFFF', 0.55) }; });
      function drawRibbons(t, pass) {
        // pass 0: on the body (clipped); pass 1: puddles at the foot (unclipped)
        for (var i = 0; i < RIBBONS.length; i++) {
          var R = RIBBONS[i], C = RCOL[i];
          var q = clamp01((t - ms(T.lava[0]) - R.dl * ms(T.lava[1] - T.lava[0]) * 0.5) / (ms(T.lava[1] - T.lava[0]) * (1 - R.dl * 0.5)));
          if (q <= 0) continue;
          var pr = 1 - Math.pow(1 - q, 2.2), Lt = Math.max(0.02, pr * R.len);
          if (pass === 1) {
            if (R.hEnd < 0.15 && q > 0.85) {
              var ex = R.p[R.p.length - 2], pq = easeOut((q - 0.85) / 0.15);
              ctx.fillStyle = C.d; ctx.beginPath(); ctx.ellipse(ex, 0.015, 0.16 * pq + 0.012, 0.045 * pq + 0.012, 0, 0, TAU); ctx.fill();
              ctx.fillStyle = C.c; ctx.beginPath(); ctx.ellipse(ex, 0.008, 0.15 * pq, 0.038 * pq, 0, 0, TAU); ctx.fill();
              ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(ex - 0.05 * pq, -0.004, 0.05 * pq, 0.01 * pq, 0, 0, TAU); ctx.fill();
            }
            continue;
          }
          ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          ctx.strokeStyle = C.d; ctx.lineWidth = R.w + 0.026;
          var end = ribbonStroke(R, Lt, 0, 0); ctx.stroke();
          var br = R.w * 0.62 * (q < 1 ? 1 : 0.9);
          ctx.fillStyle = C.d; ctx.beginPath(); ctx.arc(end[0], end[1] + 0.01, br + 0.013, 0, TAU); ctx.fill();
          ctx.strokeStyle = C.c; ctx.lineWidth = R.w;
          ribbonStroke(R, Lt, 0, 0); ctx.stroke();
          ctx.fillStyle = C.c; ctx.beginPath(); ctx.arc(end[0], end[1] + 0.01, br, 0, TAU); ctx.fill();
          ctx.strokeStyle = hexA(C.l, 0.85); ctx.lineWidth = R.w * 0.26;
          ribbonStroke(R, Math.max(0.01, Lt - 0.03), -R.w * 0.2, 0); ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(end[0] - br * 0.35, end[1] - br * 0.1, br * 0.28, 0, TAU); ctx.fill();
          if (q >= 1) {                            // a glint sliding down the finished ribbon
            var gl = ((t * 0.00045 + i * 0.37) % 1) * R.len, gp = ribbonPt(R, gl);
            ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.ellipse(gp[0] - R.w * 0.2, gp[1], R.w * 0.16, R.w * 0.42, 0, 0, TAU); ctx.fill();
          }
        }
      }
      var RP = [0, 0];
      function ribbonPt(R, L) {
        for (var i = 1; i < R.cum.length; i++) if (R.cum[i] >= L) {
          var f = (L - R.cum[i - 1]) / ((R.cum[i] - R.cum[i - 1]) || 1);
          RP[0] = lerp(R.p[2 * i - 2], R.p[2 * i], f); RP[1] = lerp(R.p[2 * i - 1], R.p[2 * i + 1], f); return RP;
        }
        RP[0] = R.p[R.p.length - 2]; RP[1] = R.p[R.p.length - 1]; return RP;
      }

      // the kawaii eye: mode 'open' | 'happy' | 'squeeze'; side -1 left / +1 right
      function drawEye(x, y, F2, side) {
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        if (F2.eye === 'happy') {
          ctx.strokeStyle = V_OUT; ctx.lineWidth = 0.034;
          ctx.beginPath(); ctx.arc(x, y + 0.04, 0.085, Math.PI + 0.38, TAU - 0.38); ctx.stroke();
          return;
        }
        if (F2.eye === 'squeeze') {
          ctx.strokeStyle = V_OUT; ctx.lineWidth = 0.034;
          ctx.beginPath(); ctx.moveTo(x - side * 0.07, y - 0.06); ctx.lineTo(x + side * 0.055, y); ctx.lineTo(x - side * 0.07, y + 0.06); ctx.stroke();
          return;
        }
        var o = F2.open;
        if (o < 0.16) {
          ctx.strokeStyle = V_OUT; ctx.lineWidth = 0.03;
          ctx.beginPath(); ctx.arc(x, y - 0.02, 0.08, 0.35, Math.PI - 0.35); ctx.stroke();
          return;
        }
        var ey = y + F2.ly * 0.025, ex = x + F2.lx * 0.02, rx = 0.11, ry = 0.136 * o;
        var g = ctx.createLinearGradient(0, ey - ry, 0, ey + ry);
        g.addColorStop(0, '#24061C'); g.addColorStop(0.6, '#4A1440'); g.addColorStop(1, '#8A3A78');
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0, 0, TAU); ctx.fill();
        ctx.save(); ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0, 0, TAU); ctx.clip();
        ctx.fillStyle = 'rgba(255,150,210,.35)'; ctx.beginPath(); ctx.ellipse(ex, ey + ry * 0.75, rx * 0.75, ry * 0.4, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        if (F2.sparkle) {
          sparkPath(ctx, ex - 0.03, ey - 0.04 * o, 0.05); ctx.fill();
        } else {
          ctx.beginPath(); ctx.arc(ex - 0.032, ey - 0.045 * o, 0.04, 0, TAU); ctx.fill();
        }
        ctx.beginPath(); ctx.arc(ex + 0.036, ey + 0.045 * o, 0.018, 0, TAU); ctx.fill();
        ctx.restore();
        // two little lashes at the outer corner
        ctx.strokeStyle = V_OUT; ctx.lineWidth = 0.022;
        for (var k = 0; k < 2; k++) {
          var la = side > 0 ? -0.55 + k * 0.42 : Math.PI + 0.55 - k * 0.42;
          var lx0 = ex + Math.cos(la) * rx * 0.92, ly0 = ey + Math.sin(la) * ry * 0.92;
          ctx.beginPath(); ctx.moveTo(lx0, ly0); ctx.lineTo(lx0 + Math.cos(la - side * 0.3) * 0.045, ly0 + Math.sin(la - side * 0.3) * 0.045); ctx.stroke();
        }
      }
      function drawMouth(F2) {
        var mx = MOUTH[0], my = MOUTH[1];
        ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = V_OUT; ctx.lineWidth = 0.028;
        if (F2.press > 0.5) {               // cheeks full of air: a tiny pressed wavy line
          ctx.beginPath(); ctx.moveTo(mx - 0.05, my);
          ctx.quadraticCurveTo(mx - 0.025, my - 0.02, mx, my); ctx.quadraticCurveTo(mx + 0.025, my + 0.02, mx + 0.05, my); ctx.stroke();
          return;
        }
        var mo = F2.mo;
        if (mo < 0.06) {
          ctx.beginPath(); ctx.arc(mx, my - 0.045, 0.075, 0.22 * Math.PI, 0.78 * Math.PI); ctx.stroke();
          return;
        }
        var w = 0.065 + 0.075 * mo, d = 0.03 + 0.1 * mo, y0 = my - 0.025;
        ctx.beginPath(); ctx.moveTo(mx - w, y0);
        ctx.quadraticCurveTo(mx, y0 + 0.018, mx + w, y0);
        ctx.bezierCurveTo(mx + w * 0.92, y0 + d * 1.35, mx - w * 0.92, y0 + d * 1.35, mx - w, y0); ctx.closePath();
        ctx.fillStyle = '#5E1238'; ctx.fill();
        ctx.save(); ctx.clip();
        ctx.fillStyle = '#FF7FA6'; ctx.beginPath(); ctx.ellipse(mx, y0 + d * 1.12, w * 0.58, d * 0.48, 0, 0, TAU); ctx.fill();
        ctx.restore();
        ctx.stroke();
      }

      // full volcano at the current state
      function drawVolcano(V, t) {
        ctx.save();
        ctx.translate(cx + V.shx * s, gy); ctx.scale(s * V.sx, s * V.sy);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        // outline + body
        bodyPath(V.puff);
        ctx.strokeStyle = V_OUT; ctx.lineWidth = 0.05; ctx.stroke();
        var bg = ctx.createLinearGradient(0, -VH, 0, 0);
        bg.addColorStop(0, V_TOP); bg.addColorStop(0.45, V_MID); bg.addColorStop(1, V_BOT);
        ctx.fillStyle = bg; ctx.fill();
        ctx.save(); ctx.clip();
        // volume: light from the upper left, shade on the right
        var lg = ctx.createRadialGradient(-0.45, -0.75, 0.05, -0.3, -0.6, 1.1);
        lg.addColorStop(0, 'rgba(255,255,255,.35)'); lg.addColorStop(0.5, 'rgba(255,255,255,.06)'); lg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = lg; ctx.fillRect(-1.4, -1.5, 2.8, 1.6);
        var rg = ctx.createLinearGradient(0.2, 0, 1.3, 0);
        rg.addColorStop(0, hexA(V_SHADE, 0)); rg.addColorStop(1, hexA(V_SHADE, 0.55));
        ctx.fillStyle = rg; ctx.fillRect(0.2, -1.5, 1.2, 1.6);
        var fg = ctx.createLinearGradient(0, -0.3, 0, 0.05);
        fg.addColorStop(0, hexA(V_SHADE, 0)); fg.addColorStop(1, hexA(V_SHADE, 0.45));
        ctx.fillStyle = fg; ctx.fillRect(-1.4, -0.3, 2.8, 0.4);
        ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath();
        for (var si = 0; si < SPECKS.length; si++) circ(ctx, SPECKS[si][0], SPECKS[si][1], SPECKS[si][2]);
        ctx.fill();
        // frosting cap: a lilac under-edge, then the white icing
        ctx.fillStyle = hexA(V_SHADE, 0.3); capPath(0.06); ctx.fill();
        ctx.fillStyle = mixHex('#E3A2DA', primary, 0.12); capPath(0.028); ctx.fill();
        var cg = ctx.createLinearGradient(0, -VH - 0.1, 0, CAPY + 0.16);
        cg.addColorStop(0, '#FFFFFF'); cg.addColorStop(0.65, '#FFF6FB'); cg.addColorStop(1, mixHex('#FBE2F2', primary, 0.08));
        ctx.fillStyle = cg; capPath(0); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.95)';
        ctx.beginPath(); ell(ctx, -0.36, -1.08, 0.09, 0.025, -0.35); ell(ctx, -0.5, -1.0, 0.03, 0.015, -0.5); ctx.fill();
        for (var i = 0; i < CAPSPR.length; i++) {
          var c4 = CAPSPR[i];
          ctx.strokeStyle = c4[3] === '#FFFFFF' ? '#FFB3D4' : c4[3]; ctx.lineWidth = 0.018;
          ctx.beginPath(); ctx.moveTo(c4[0] - Math.cos(c4[2]) * 0.022, c4[1] - Math.sin(c4[2]) * 0.01); ctx.lineTo(c4[0] + Math.cos(c4[2]) * 0.022, c4[1] + Math.sin(c4[2]) * 0.01); ctx.stroke();
        }
        drawRibbons(t, 0);
        // sugar sparkle specks on the body
        ctx.restore();
        drawRibbons(t, 1);
        // the crater
        ctx.fillStyle = mixHex('#FFE6F3', primary, 0.1);
        ctx.beginPath(); ctx.ellipse(0, -VH, RIM - 0.015, RIMY - 0.012, 0, 0, TAU); ctx.fill();
        var hg = ctx.createRadialGradient(0, -VH + 0.01, 0.01, 0, -VH, HOLE[0]);
        var hot = clamp01(V.glow);
        hg.addColorStop(0, mixHex('#6A1B55', '#FFF0B0', hot)); hg.addColorStop(0.55, mixHex('#4A0E3A', '#FF8FC8', hot * 0.85)); hg.addColorStop(1, '#2A0620');
        ctx.fillStyle = hg; ctx.beginPath(); ctx.ellipse(0, -VH, HOLE[0], HOLE[1], 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = hexA(V_OUT, 0.65); ctx.lineWidth = 0.016;
        ctx.beginPath(); ctx.ellipse(0, -VH, HOLE[0], HOLE[1], 0, Math.PI, TAU); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 0.018;
        ctx.beginPath(); ctx.ellipse(0, -VH, HOLE[0] + 0.012, HOLE[1] + 0.008, 0, 0.15, Math.PI - 0.15); ctx.stroke();
        // face: puffed cheeks, blush, eyes, mouth
        if (V.puff > 0.02) {
          ctx.fillStyle = hexA('#FFFFFF', 0.22 * V.puff);
          ctx.beginPath(); ell(ctx, -BLUSH[0] - 0.03 * V.puff, BLUSH[1] - 0.02, 0.16 * V.puff, 0.13 * V.puff); ell(ctx, BLUSH[0] + 0.03 * V.puff, BLUSH[1] - 0.02, 0.16 * V.puff, 0.13 * V.puff); ctx.fill();
        }
        var bk = 1 + 0.35 * V.puff;
        ctx.fillStyle = hexA('#FF4F94', 0.5 + 0.2 * V.puff);
        ctx.beginPath(); ell(ctx, -BLUSH[0] - 0.02 * V.puff, BLUSH[1], 0.1 * bk, 0.055 * bk); ell(ctx, BLUSH[0] + 0.02 * V.puff, BLUSH[1], 0.1 * bk, 0.055 * bk); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 0.012;
        for (var sd = -1; sd <= 1; sd += 2) for (var k = 0; k < 3; k++) {
          var hx = sd * (BLUSH[0] + 0.02 * V.puff) + (k - 1) * 0.035 * bk;
          ctx.beginPath(); ctx.moveTo(hx + 0.012, BLUSH[1] - 0.022 * bk); ctx.lineTo(hx - 0.012, BLUSH[1] + 0.022 * bk); ctx.stroke();
        }
        drawEye(-EYE[0], EYE[1], V, -1);
        drawEye(EYE[0], EYE[1], V, 1);
        drawMouth(V);
        // super: the giant lollipop flag
        if (V.pop) drawBigPop(V.pop);
        ctx.restore();
      }
      function drawBigPop(P) {
        ctx.save(); ctx.translate(P.x, P.y); ctx.rotate(P.a); ctx.scale(P.k, P.k);
        ctx.drawImage(BIGPOP.c, -BIGPOP.w / 2, -BIGPOP.oy, BIGPOP.w, BIGPOP.h);
        ctx.restore();
        if (P.planted) {                        // a dollop of frosting where the stick goes in
          ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = mixHex('#D9A6E6', primary, 0.2); ctx.lineWidth = 0.012;
          ctx.beginPath(); ctx.ellipse(P.x, P.y + 0.005, 0.07, 0.035, 0, 0, TAU); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(P.x - 0.01, P.y - 0.01, 0.05, 0.03, 0, 0, TAU); ctx.fill();
        }
      }

      // state of the current eruption event at time t
      function evState(t) {
        var E = null;
        for (var i = 0; i < T.ev.length; i++) if (t >= ms(T.ev[i].r0) - 1) E = T.ev[i];
        return E;
      }
      function blinkAt(t) {
        for (var i = 0; i < T.blink.length; i++) { var q = (t - ms(T.blink[i])) / 180; if (q > 0 && q < 1) return Math.abs(Math.cos(q * Math.PI)); }
        return 1;
      }

      var V = { shx: 0, sx: 1, sy: 1, puff: 0, glow: 0, eye: 'open', open: 1, lx: 0, ly: 0, mo: 0, press: 0, sparkle: false, pop: null };
      var POPST = { x: 0, y: 0, a: 0, k: 1, planted: false };
      var PIV = [0.36, -VH + 0.035], PANG = 0.4, PRC = 0.5;   // where the giant lollipop plants itself

      var raf = 0, killed = false, t0 = performance.now();
      function frame(now) {
        if (killed) return;
        var t = Math.max(0, now - t0), gFade = clamp01((dur - t) / 280);
        cv.style.opacity = Math.min(clamp01(t / 220), gFade).toFixed(3);
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        ctx.clearRect(0, 0, W, H);
        var i, k, q;

        // ── volcano state ──
        var E = evState(t), te = E ? t - ms(E.e) : -1e9;
        V.shx = 0; V.sx = 1; V.sy = 1 + 0.008 * Math.sin(t * 0.004); V.puff = 0; V.glow = 0.15; V.eye = 'open'; V.lx = 0; V.ly = 0; V.mo = 0; V.press = 0; V.sparkle = false;
        V.open = blinkAt(t);
        if (E && te < 0) {
          var qR = clamp01((t - ms(E.r0)) / (ms(E.e) - ms(E.r0))), qP = clamp01((t - ms(E.p0)) / (ms(E.e) - ms(E.p0)));
          var amp = (0.006 + 0.03 * qR * qR) * (E.big ? 1.35 : 1);
          V.shx = amp * (Math.sin(t * 0.083) + 0.6 * Math.sin(t * 0.141 + 1));
          V.sy += amp * 0.6 * Math.sin(t * 0.11);
          V.puff = smooth(qP) * (E.big ? 1.2 : 1);
          V.sy -= 0.075 * smooth(qP); V.sx += 0.055 * smooth(qP);
          V.glow = 0.15 + 0.5 * qR + 0.35 * qP;
          V.ly = -smooth(qR * 3); V.mo = qP > 0 ? 0 : 0.18;
          if (qP > 0.3) { V.eye = 'squeeze'; V.press = 1; }
        } else if (E) {
          var kk = te / 1000, gq = clamp01(te / (ms(E.g1) - ms(E.e)));
          V.puff = Math.exp(-te / 70) * (E.big ? 1.2 : 1);
          var spring = (E.big ? 0.15 : 0.12) * Math.exp(-5 * kk) * Math.cos(TAU * 2.4 * kk);
          var gig = 0.028 * Math.sin(TAU * 7 * kk) * (1 - gq) * clamp01(kk * 6);
          V.sy += spring + gig; V.sx -= (spring + gig) * 0.55;
          V.glow = 0.35 + 0.65 * Math.exp(-kk * 2.2);
          if (gq < 1) { V.eye = 'happy'; V.mo = 0.72 + 0.28 * Math.sin(TAU * 7 * kk); }
          else { V.mo = 0.38; V.sparkle = true; V.open = blinkAt(t); }
        }
        // super: the giant lollipop flies up, spins and plants itself in the peak
        V.pop = null;
        if (isSuper && t > ms(T.pop[0])) {
          var qp = prog(t, T.pop);
          var endCx = PIV[0] + Math.sin(PANG) * PRC, endCy = PIV[1] - Math.cos(PANG) * PRC;
          if (qp < 1) {
            var sx0 = 0, sy0 = -VH - 0.25, apexY = -VH - 0.5;
            var px = lerp(sx0, endCx, qp);
            var py = qp < 0.5 ? lerp(sy0, apexY, easeOut(qp / 0.5)) : lerp(apexY, endCy, Math.pow((qp - 0.5) / 0.5, 2));
            var pa = PANG - (1 - easeOut(qp)) * 2 * TAU;
            POPST.x = px - Math.sin(pa) * PRC; POPST.y = py + Math.cos(pa) * PRC; POPST.a = pa; POPST.k = 0.55 + 0.45 * easeOut(qp * 1.6); POPST.planted = false;
          } else {
            var lt = (t - ms(T.pop[1])) / 1000;
            POPST.x = PIV[0]; POPST.y = PIV[1]; POPST.a = PANG + 0.22 * Math.exp(-5 * lt) * Math.sin(TAU * 2.6 * lt) + 0.02 * Math.sin(t * 0.003); POPST.k = 1; POPST.planted = true;
            var thunk = 0.07 * Math.exp(-7 * lt) * Math.cos(TAU * 3 * lt);
            V.sy -= thunk; V.sx += thunk * 0.5;
            V.eye = 'open'; V.sparkle = true; V.lx = 0.6; V.ly = -0.8; V.mo = 0.45; V.open = blinkAt(t);
          }
          V.pop = POPST;
        }

        // 1. sky + sea
        ctx.drawImage(back, 0, 0, W, H);
        for (i = 0; i < bgStars.length; i++) {
          var s0 = bgStars[i], sx = s0.x * W, sy = s0.y * (Lx.hor - 10);
          if (sy < Lx.top + 6 && Math.abs(sx - cx) < Lx.tcol) continue;
          var tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t / 1000 * s0.rate + s0.tw));
          ctx.fillStyle = hexA(s0.color, 0.7 * tw);
          sparkPath(ctx, sx, sy, s0.size * 2.3 * unit + 0.5); ctx.fill();
        }
        // 2. super: a rainbow arcs over the island
        if (isSuper) {
          var qb = prog(t, T.bow);
          if (qb > 0) {
            var a1 = Math.PI + Math.PI * easeInOut(qb), R0 = Lx.rbR, bw = Lx.bw;
            ctx.lineCap = 'butt';
            for (k = 0; k < 6; k++) {
              ctx.strokeStyle = hexA(RAINBOW[k], 0.16); ctx.lineWidth = bw * 2.2;
              ctx.beginPath(); ctx.arc(cx, Lx.rbCy, R0 - bw * (k + 0.5), Math.PI, a1); ctx.stroke();
            }
            for (k = 0; k < 6; k++) {
              ctx.strokeStyle = hexA(RAINBOW[k], 0.62); ctx.lineWidth = bw * 1.02;
              ctx.beginPath(); ctx.arc(cx, Lx.rbCy, R0 - bw * (k + 0.5), Math.PI, a1); ctx.stroke();
            }
            ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = Math.max(1, bw * 0.18);
            ctx.beginPath(); ctx.arc(cx, Lx.rbCy, R0 - bw * 0.3, Math.PI, a1); ctx.stroke();
            if (qb < 1) {
              var tipx = cx + Math.cos(a1) * (R0 - bw * 3), tipy = Lx.rbCy + Math.sin(a1) * (R0 - bw * 3);
              ctx.globalCompositeOperation = 'lighter';
              glowDot(gold, tipx, tipy, bw * 5, 0.8);
              ctx.globalCompositeOperation = 'source-over';
            }
          }
        }
        // 3. the island
        ctx.drawImage(mid, 0, 0, W, H);
        // chocolate stream glints
        var ST = Lx.stream;
        if (ST.length) {
          ctx.fillStyle = 'rgba(255,226,196,.45)';
          for (k = 0; k < 7; k++) {
            var gu = ((t * 0.00018 + k / 7) % 1), gi = Math.floor(gu * (ST.length - 1)), sp = ST[gi];
            var side = (k % 3 - 1) * 0.4 * sp.w;
            ctx.beginPath(); ctx.ellipse(sp.x - sp.ty * side, sp.y + sp.tx * side * 0.55, sp.w * 0.32, Math.max(0.8, sp.w * 0.05), Math.atan2(sp.ty, sp.tx), 0, TAU); ctx.fill();
          }
        }
        // 4. the volcano: shadow, ground glow, body
        ctx.fillStyle = 'rgba(0,0,0,.32)';
        ctx.beginPath(); ctx.ellipse(cx + 0.05 * s, gy + 0.03 * s, 1.38 * s, 0.11 * s, 0, 0, TAU); ctx.fill();
        if (V.glow > 0.2) {
          ctx.globalCompositeOperation = 'lighter';
          glowDot(warm, cx, gy - 0.1 * s, s * 1.9, 0.18 * (V.glow - 0.2));
          ctx.globalCompositeOperation = 'source-over';
        }
        drawVolcano(V, t);
        var crX = cx + V.shx * s, crY = gy - VH * s * V.sy;
        // crater glow
        ctx.globalCompositeOperation = 'lighter';
        glowDot(warm, crX, crY, s * (0.42 + 0.2 * V.glow), 0.25 + 0.55 * V.glow);
        ctx.globalCompositeOperation = 'source-over';

        // 5. steam puffs while rumbling, then the eruption pop
        for (i = 0; i < steam.length; i++) {
          var S0 = steam[i], sq = (t - S0.t0) / 650;
          if (sq <= 0 || sq >= 1) continue;
          var pr2 = S0.sz * s * (0.5 + 0.9 * easeOut(sq * 1.6)) * (1 - Math.pow(sq, 3));
          glowDot(puffSpr, crX + (S0.dx + S0.dr * sq) * s, crY - (0.08 + 0.42 * easeOut(sq)) * s, pr2, Math.min(1, sq * 6));
        }
        for (var ei = 0; ei < T.ev.length; ei++) {
          var EV = T.ev[ei], tq = t - ms(EV.e);
          if (tq < 0 || tq > 900) continue;
          var eq = tq / 900, big = EV.big ? 1.25 : 1;
          // flash
          ctx.globalCompositeOperation = 'lighter';
          glowDot(gold, crX, crY - 0.1 * s, Math.min(s * (0.5 + 0.9 * easeOut(eq * 2)) * big, (crY - 0.1 * s - Lx.top) / 0.7), 0.95 * (1 - clamp01(eq * 1.8)));
          // a bright syrup jet
          var jq = clamp01(tq / 420);
          if (jq < 1) {
            var jh = (0.95 * easeOut(jq * 2.2)) * s * big, jw = 0.16 * s * (1 - jq * 0.6) * big;
            var jg = ctx.createLinearGradient(0, crY, 0, crY - jh);
            jg.addColorStop(0, 'rgba(255,240,250,' + (0.85 * (1 - jq)).toFixed(3) + ')'); jg.addColorStop(0.6, hexA('#FF9AD0', 0.5 * (1 - jq))); jg.addColorStop(1, hexA(accent, 0));
            ctx.fillStyle = jg; ctx.beginPath(); ctx.moveTo(crX - jw, crY);
            ctx.quadraticCurveTo(crX - jw * 0.5, crY - jh * 0.6, crX, crY - jh); ctx.quadraticCurveTo(crX + jw * 0.5, crY - jh * 0.6, crX + jw, crY); ctx.closePath(); ctx.fill();
          }
          ctx.globalCompositeOperation = 'source-over';
          // cotton puffs bursting out around the rim
          var NP = EV.big ? 10 : 8;
          for (k = 0; k < NP; k++) {
            var pa2 = Math.PI + (k + 0.5) / NP * Math.PI, pd = (0.25 + 0.4 * easeOut(eq)) * big;
            var ppx = crX + Math.cos(pa2) * pd * s * 1.25, ppy = crY - 0.04 * s + Math.sin(pa2) * pd * s * 0.55 - 0.1 * s * eq;
            glowDot(puffSpr, ppx, ppy, s * (0.1 + 0.13 * easeOut(eq * 1.5)) * big * (1 - Math.pow(eq, 2.5)), 1);
          }
        }

        // little hearts float up beside the giggling face
        for (ei = 0; ei < T.ev.length; ei++) {
          var hq0 = t - ms(T.ev[ei].e) - 180;
          for (k = 0; k < 4; k++) {
            var hq = (hq0 - k * 140) / 900;
            if (hq <= 0 || hq >= 1) continue;
            var hsd = k % 2 ? 1 : -1, hx = crX + hsd * (0.78 + 0.08 * k + 0.12 * Math.sin(hq * 5 + k)) * s, hy = gy - (0.55 + 0.75 * easeOut(hq)) * s;
            var hr = s * 0.05 * (0.6 + 0.4 * easeOutBack(clamp01(hq * 4))) * (1 - hq * 0.3);
            ctx.globalAlpha = Math.min(1, (1 - hq) * 2.2);
            heartShape(ctx, hx, hy, hr * 1.18); ctx.fillStyle = '#7A1A4A'; ctx.fill();
            heartShape(ctx, hx, hy, hr); ctx.fillStyle = k % 2 ? '#FF7FB2' : mixHex('#FF8FC8', primary, 0.3); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(hx - hr * 0.35, hy - hr * 0.3, hr * 0.2, 0, TAU); ctx.fill();
            ctx.globalAlpha = 1;
          }
        }
        // 6. super: the cotton-candy cloud (rises out of the crater, floats, rains sprinkles)
        if (isSuper && CLOUD && t > ms(T.cloud[0])) {
          var qc = prog(t, T.cloud), cxu = lerp(0, Lx.cl[0], easeInOut(qc)), cyu = lerp(-VH - 0.2, Lx.cl[1], easeOut(qc)) + 0.02 * Math.sin(t * 0.003);
          var csc = 0.25 + 0.75 * easeOutBack(clamp01(qc * 1.15));
          var ccx = cx + cxu * s, ccy = gy + cyu * s;
          var cw = CLOUD.w * s * csc, chh = CLOUD.h * s * csc * (1 + 0.025 * Math.sin(t * 0.005));
          ctx.drawImage(CLOUD.c, ccx - cw / 2, ccy - chh / 2, cw, chh);
          // sleepy-happy face
          var fu = s * csc;
          ctx.strokeStyle = '#7A2A5C'; ctx.lineWidth = Math.max(1.4, 0.018 * fu); ctx.lineCap = 'round';
          ctx.beginPath(); ctx.arc(ccx - 0.11 * fu, ccy + 0.02 * fu, 0.035 * fu, Math.PI + 0.3, TAU - 0.3); ctx.stroke();
          ctx.beginPath(); ctx.arc(ccx + 0.11 * fu, ccy + 0.02 * fu, 0.035 * fu, Math.PI + 0.3, TAU - 0.3); ctx.stroke();
          ctx.beginPath(); ctx.arc(ccx, ccy + 0.06 * fu, 0.03 * fu, 0.2, Math.PI - 0.2); ctx.stroke();
          ctx.fillStyle = 'rgba(255,90,150,.45)';
          ctx.beginPath(); ell(ctx, ccx - 0.19 * fu, ccy + 0.07 * fu, 0.04 * fu, 0.022 * fu); ell(ctx, ccx + 0.19 * fu, ccy + 0.07 * fu, 0.04 * fu, 0.022 * fu); ctx.fill();
        }

        // 7. candies + sprinkles
        var sc;
        for (i = 0; i < parts.length; i++) {
          var p = parts[i], tau = t - p.tl;
          if (tau <= 0) continue;
          posAt(p, tau);
          var X = cx + PP[0] * s, Y = gy + PP[1] * s;
          sc = Math.min(1, 0.35 + tau / 110);
          var spr = SPR[p.kind * NVAR + p.vi], ca = Math.cos(PP[2]) * sc * DPR, sa = Math.sin(PP[2]) * sc * DPR;
          ctx.setTransform(ca, sa, -sa, ca, X * DPR, Y * DPR);
          ctx.drawImage(spr.c, -spr.h, -spr.h, spr.h * 2, spr.h * 2);
        }
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        // sparkly trails behind the flying candies (the fountain's arcs)
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < parts.length; i += 2) {
          var pt = parts[i], tt = t - pt.tl;
          if (tt <= 40 || tt > 900) continue;
          var ta = 1 - tt / 900;
          for (k = 1; k <= 3; k++) {
            posAt(pt, tt - k * 38);
            glowDot(gold, cx + PP[0] * s, gy + PP[1] * s, s * (0.075 - k * 0.014), 0.5 * ta * (1 - k / 4));
          }
        }
        ctx.globalCompositeOperation = 'source-over';
        ctx.lineCap = 'round';
        var sl = 0.024 * s, swd = Math.max(1.4, 0.016 * s);
        ctx.lineWidth = swd;
        for (k = 0; k < SPRINK.length; k++) {
          ctx.strokeStyle = SPRINK[k]; ctx.beginPath();
          for (i = 0; i < sprinkles.length; i++) {
            var q2 = sprinkles[i]; if (q2.col !== SPRINK[k]) continue;
            var tau2 = t - q2.tl; if (tau2 <= 0) continue;
            posAt(q2, tau2);
            var X2 = cx + PP[0] * s, Y2 = gy + PP[1] * s, ccs = Math.cos(PP[2]) * sl, sns = Math.sin(PP[2]) * sl;
            ctx.moveTo(X2 - ccs, Y2 - sns); ctx.lineTo(X2 + ccs, Y2 + sns);
          }
          ctx.stroke();
        }
        // glints on resting candies
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < parts.length; i += 2) {
          var pg2 = parts[i], tz = t - pg2.tl;
          if (tz < 900) continue;
          var gv = Math.sin(t / 1000 * pg2.rate + pg2.tw);
          if (gv < 0.86) continue;
          posAt(pg2, tz);
          ctx.fillStyle = 'rgba(255,255,240,' + ((gv - 0.86) / 0.14 * 0.9).toFixed(3) + ')';
          sparkPath(ctx, cx + PP[0] * s - 0.02 * s, gy + PP[1] * s - 0.04 * s, 0.05 * s); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
        // super: sparkle ring when the giant lollipop lands
        if (isSuper) {
          var lq = (t - ms(T.pop[1])) / 750;
          if (lq > 0 && lq < 1) {
            var dcx = cx + (PIV[0] + Math.sin(PANG) * 0.76) * s, dcy = gy + (PIV[1] - Math.cos(PANG) * 0.76) * s;
            ctx.globalCompositeOperation = 'lighter';
            glowDot(gold, dcx, dcy, Math.min(s * (0.3 + 0.25 * easeOut(lq)), (dcy - Lx.top) / 0.75), 0.9 * (1 - lq));
            for (k = 0; k < 10; k++) {
              var ka = k / 10 * TAU + 0.3, kr = s * (0.3 + 0.2 * easeOut(lq));
              ctx.fillStyle = hexA(k % 3 === 0 ? accent : k % 3 === 1 ? '#FFFFFF' : RAINBOW[k % 6], 1 - lq);
              sparkPath(ctx, dcx + Math.cos(ka) * kr, dcy + Math.sin(ka) * kr * 0.85, s * 0.055 * (1 - lq * 0.5)); ctx.fill();
            }
            ctx.globalCompositeOperation = 'source-over';
          }
        }

        // 8. praise + points
        var tp = clamp01((t - txtAt) / 320);
        txt.style.transform = 'translate(-50%,-50%) scale(' + (tp > 0 ? easeOutBack(tp) * (1 + 0.03 * Math.sin(t * 0.004)) : 0) + ')';
        txt.style.opacity = String(Math.min(tp * 2, 1) * gFade);
        if (ptsEl) {
          var pq2 = clamp01((t - txtAt - 280) / 300);
          ptsEl.style.transform = 'translate(-50%,-50%) scale(' + (pq2 > 0 ? easeOutBack(pq2) : 0) + ')';
          ptsEl.style.opacity = String(Math.min(pq2 * 2, 1) * gFade);
        }
        if (t < dur) raf = requestAnimationFrame(frame);
        else ctx.clearRect(0, 0, W, H);
      }
      raf = requestAnimationFrame(frame);

      return function cleanup() {
        killed = true;
        cancelAnimationFrame(raf);
        window.removeEventListener('resize', fit);
        if (cv.parentNode) cv.parentNode.removeChild(cv);
        if (txt.parentNode) txt.parentNode.removeChild(txt);
        if (ptsEl && ptsEl.parentNode) ptsEl.parentNode.removeChild(ptsEl);
        back.width = back.height = 0; mid.width = mid.height = 0;
        SPR.length = 0; BIGPOP = null; CLOUD = null; warm = gold = puffSpr = null;
      };
    }
  });
})();
