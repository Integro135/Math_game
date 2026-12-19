/* success-robot-friend.js — מסך הצלחה: רוֹבּוֹט חָבֵר 🤖
   סדנת ממציאים קטנה ונעימה בלילה: קיר קרשים עם לוח-חורים וכלי עבודה תלויים
   (מפתח ברגים, מברג, פטיש, צבת), גלגלי שיניים שמסתובבים לאט על הקיר, חלון עם
   כוכבים וירח, ומנורת שולחן שנדלקת ב"קליק" ושופכת חרוט אור חמים על שולחן העבודה
   (שרטוט כחול, ברגים ואומים, כוס עפרונות). חלקים עפים פנימה מהצדדים ונוחתים
   בקשת — גלגלים, גוף עגול, ידיים גמישות עם כפות עגולות, ראש-טלוויזיה ואנטנה עם
   נורה — וכל חיבור ננעל בקליק עם ניצוץ קטן. נבנה רובוט פסטלי חמוד, והמסך שלו
   מתעורר: רעש סטטי ← פס טעינה ← הבזק — ופנים מחייכות עם עיניים גדולות ונוצצות
   וסומק. נורת האנטנה נדלקת, הוא מנופף לשלום, לב על החזה זוהר ופועם, והוא רוקד
   ריקוד קטן עם תווים מזמזמים ("ביפ-בופ") ומקרין מהחזה הולוגרמה של לב.
   בסופר: ההולוגרמה חוזרת לחזה, הרובוט מבחין בחלקי החילוף על השולחן, מצביע —
   ובניצוצות קסם הוא בונה מהם רובוט-חבר קטן וורוד (קליק אחרי קליק). החבר מתעורר
   ומנופף, השניים רוקדים יחד, מהאנטנות שלהם יורים קונפטי ולבבות קטנים, ומשני
   החזות עולה הולוגרמת לב גדולה ביניהם.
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
  function rr(c, x0, y0, x1, y1, r) {          // rounded-rect sub-path (no beginPath)
    r = Math.min(r, (x1 - x0) / 2, (y1 - y0) / 2);
    c.moveTo(x0 + r, y0); c.lineTo(x1 - r, y0); c.arcTo(x1, y0, x1, y0 + r, r);
    c.lineTo(x1, y1 - r); c.arcTo(x1, y1, x1 - r, y1, r);
    c.lineTo(x0 + r, y1); c.arcTo(x0, y1, x0, y1 - r, r);
    c.lineTo(x0, y0 + r); c.arcTo(x0, y0, x0 + r, y0, r); c.closePath();
  }
  // deterministic randomness so the workshop keeps its look between resizes
  var seed = 1;
  function srnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function sr(a, b) { return a + srnd() * (b - a); }

  // ─── the robot, in "robot units" (1 = s px, buddy ×0.62), origin on the desk under its middle, +y down ───
  // wheels ±0.2 / r 0.11, body [-0.36..0.36]×[-0.78..-0.2], shoulders ±0.37,-0.62, neck -0.9..-0.76,
  // TV head [-0.4..0.4]×[-1.44..-0.84] (screen centre 0,-1.14), antenna bulb ≈ 0,-1.66
  var LW = 0.03;
  // part centres (for the tumbling flights) and the joint where each one "clicks" home
  var PARTS = [
    { id: 'wl',   cx: -0.2,  cy: -0.11, jx: -0.2,  jy: 0 },
    { id: 'wr',   cx: 0.2,   cy: -0.11, jx: 0.2,   jy: 0 },
    { id: 'body', cx: 0,     cy: -0.49, jx: 0,     jy: -0.2 },
    { id: 'al',   cx: -0.47, cy: -0.47, jx: -0.37, jy: -0.62 },
    { id: 'ar',   cx: 0.47,  cy: -0.47, jx: 0.37,  jy: -0.62 },
    { id: 'head', cx: 0,     cy: -1.14, jx: 0,     jy: -0.86 },
    { id: 'ant',  cx: 0,     cy: -1.56, jx: 0,     jy: -1.45 }
  ];
  var HAND_L = [-0.53, -0.3], HAND_R = [0.53, -0.3];
  // spare parts lying on the desk (buddy units, relative to the buddy's spot): pile pose of each part
  var PILE = {
    wl:   { ox: -0.62, oy: 0,     rot: 0 },
    wr:   { ox: 0.6,   oy: 0,     rot: 0 },
    body: { ox: -0.12, oy: 0.155, rot: -0.22 },
    al:   { ox: -0.3,  oy: 0.33,  rot: -1.25 },
    ar:   { ox: 0.08,  oy: 0.36,  rot: 1.4 },
    head: { ox: 0.5,   oy: 0.9,   rot: 0.5 },
    ant:  { ox: 0.82,  oy: 1.51,  rot: 1.57 }
  };

  window.SUCCESS.styles.push({
    name: 'robot-friend',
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
      var pink = mixHex('#FF7FB8', primary, 0.2);
      var holoCol = mixHex('#FF8CC6', primary, 0.25), holoRim = mixHex('#9FF3FF', glow, 0.35);
      var NOTE_COL = [primary, glow, accent, pink];
      var CONF_COL = [primary, glow, accent, pink, '#FFFFFF', '#9DF0C8'];

      // the two robots: mint main robot, pink little buddy (trim tinted by the skin)
      var MAIN = { body: '#A9EDE0', light: '#EEFFFB', shade: '#5FC0B3', deep: '#3C9A90', belly: '#FFF8EC', bellySh: '#F0DCC4',
                   trim: mixHex('#C4B2FF', primary, 0.25), tire: '#3A3762', line: '#25264A', bezel: '#2A2B52',
                   screen: '#D2FAF3', screenEdge: '#8FE3DC', cheek: 'rgba(255,110,160,.62)', ink: '#1C1D40' };
      var BUD  = { body: '#FFC8DA', light: '#FFF3F7', shade: '#EE93B2', deep: '#C96A8E', belly: '#FFF9EF', bellySh: '#F5DCC8',
                   trim: mixHex('#A6DEFF', glow, 0.25), tire: '#3A3762', line: '#3A2346', bezel: '#352648',
                   screen: '#FFF1DE', screenEdge: '#FFC9B5', cheek: 'rgba(255,95,140,.6)', ink: '#2A1A36' };
      MAIN.trimLt = mixHex(MAIN.trim, '#FFFFFF', 0.6); MAIN.trimSh = mixHex(MAIN.trim, '#2A2050', 0.35);
      BUD.trimLt = mixHex(BUD.trim, '#FFFFFF', 0.6); BUD.trimSh = mixHex(BUD.trim, '#2A2050', 0.35);

      // ─── timeline (fractions of dur) ───
      var T = isSuper
        ? { lamp: [0, 0.03],
            fl: { wl: [0.02, 0.07], wr: [0.035, 0.085], body: [0.055, 0.11], al: [0.085, 0.13], ar: [0.1, 0.145], head: [0.12, 0.178], ant: [0.16, 0.197] },
            fizz: [0.2, 0.232], load: [0.232, 0.27], crt: [0.27, 0.29], txt: 0.26, bulb: 0.29, wave: [0.295, 0.385], heart: 0.3,
            holo: [0.33, 0.375], dance: 0.37, danceEnd: 0.465, holoOff: [0.452, 0.49], point: [0.47, 0.69],
            bfl: { wl: [0.5, 0.545], wr: [0.515, 0.56], body: [0.53, 0.58], al: [0.565, 0.6], ar: [0.578, 0.612], head: [0.6, 0.645], ant: [0.635, 0.665] },
            bfizz: [0.665, 0.68], bload: [0.68, 0.697], bcrt: [0.697, 0.715], bbulb: 0.715, bwave: [0.715, 0.775], bheart: 0.74,
            dance2: 0.755, bursts: [0.78, 0.82, 0.86, 0.9], holo2: [0.775, 0.84], happy: [0.875, 0.945] }
        : { lamp: [0, 0.05],
            fl: { wl: [0.03, 0.115], wr: [0.055, 0.14], body: [0.09, 0.185], al: [0.14, 0.22], ar: [0.16, 0.24], head: [0.2, 0.295], ant: [0.265, 0.325] },
            fizz: [0.33, 0.385], load: [0.385, 0.45], crt: [0.45, 0.485], txt: 0.42, bulb: 0.48, wave: [0.49, 0.64], heart: 0.5,
            holo: [0.555, 0.63], dance: 0.61, happy: [0.76, 0.85] };
      function ms(f) { return f * dur; }
      function prog(t, r) { return r ? clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)) : 0; }
      var BEAT = 430;

      // ─── canvas, DPR-aware, re-fitted on resize; static workshop in off-DOM layers ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var back = document.createElement('canvas'), desk = document.createElement('canvas'), cone = document.createElement('canvas');
      var gearSpr = [];
      var W = 0, H = 0, unit = 1, DPR = 1, s = 100;
      var Lx = {};
      var SPAN = isSuper ? 2.2 : 2.0, BELOW = 0.42;
      var FL = [], BFL = [];                // flights of the main robot's parts (and the buddy's hops in super)
      var SIDE = [-1, 1, -1, -1, 1, 1, -1], SY = [-0.5, -0.6, -0.75, -0.45, -0.5, -0.35, -0.3];
      var SPIN = [-TAU * 1.5, TAU * 1.5, -Math.PI, TAU * 0.8, -TAU * 0.8, Math.PI, -TAU];

      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        var top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        s = Math.min((H * 0.97 - top) / (SPAN + BELOW), W / (isSuper ? 3.05 : 2.4), Math.max(W, H) * 0.23);
        var extra = Math.max(0, H * 0.97 - top - (SPAN + BELOW) * s);
        Lx.top = top; Lx.cx = W / 2;
        Lx.up = extra * 0.6;
        Lx.gy = top + SPAN * s + Lx.up;
        Lx.rx = Lx.cx + (isSuper ? -0.72 : -0.3) * s;
        Lx.bx = Lx.cx + (isSuper ? 0.84 : 0.8) * s; Lx.bk = 0.62;
        Lx.back = Lx.gy - 0.26 * s; Lx.front = Lx.gy + 0.22 * s;
        Lx.hx = Lx.rx + 1.0 * s; Lx.hy = Lx.gy - 1.2 * s; Lx.hr = 0.34 * s;
        Lx.h2x = Lx.cx + 0.06 * s; Lx.h2y = Lx.gy - 1.55 * s; Lx.h2r = 0.3 * s;
        // desk lamp (left of the robot): base, elbow, head pointing at the robot (nudged on-screen on narrow screens)
        var lsh = Math.max(0, 0.24 * s - (Lx.rx - 0.9 * s));
        Lx.lbx = Lx.rx - 1.32 * s + lsh; Lx.lby = Lx.gy - 0.12 * s;
        Lx.lex = Lx.rx - 1.52 * s + lsh; Lx.ley = Lx.gy - 1.0 * s;
        Lx.lhx = Lx.rx - 0.9 * s + lsh; Lx.lhy = Lx.gy - 1.6 * s;
        var dx = Lx.rx - Lx.lhx, dy = Lx.gy - 0.62 * s - Lx.lhy, dl = Math.sqrt(dx * dx + dy * dy);
        Lx.ldx = dx / dl; Lx.ldy = dy / dl;
        Lx.lox = Lx.lhx + Lx.ldx * 0.15 * s; Lx.loy = Lx.lhy + Lx.ldy * 0.15 * s;     // the shade's opening
        // window (right), pegboard (left), gears (above the pegboard), pencil cup (right end of the desk)
        Lx.wx1 = Math.min(Lx.cx + 2.16 * s, W - 0.12 * s); Lx.wx0 = Lx.wx1 - 0.8 * s;
        Lx.win = Lx.wx0 >= (isSuper ? Lx.cx + 1.34 * s : Lx.rx + 1.45 * s);      // only where it fits beside the action
        Lx.wy0 = Math.max(top + 0.08 * s, Lx.gy - 1.84 * s); Lx.wy1 = Lx.gy - 0.98 * s;
        Lx.px0 = Lx.rx - 2.08 * s; Lx.px1 = Lx.rx - 0.84 * s; Lx.py0 = Lx.gy - 1.42 * s; Lx.py1 = Lx.gy - 0.46 * s;
        var g1x = Lx.rx - 1.62 * s, g1y = Math.max(top + 0.2 * s, Lx.gy - 1.66 * s);
        Lx.gears = [{ x: g1x, y: g1y, r: 0.15 * s, n: 12, w: 0.0009, a0: 0.1 },
                    { x: g1x + 0.25 * s * Math.cos(-0.35), y: g1y + 0.25 * s * Math.sin(-0.35), r: 0.1 * s, n: 8, w: -0.0009 * 1.5, a0: 0.2 },
                    { x: g1x - 0.235 * s * Math.cos(0.5), y: g1y + 0.235 * s * Math.sin(0.5), r: 0.09 * s, n: 8, w: -0.0009 * 1.6667, a0: 0.05 }];
        Lx.cupX = Lx.cx + (isSuper ? 1.66 : 1.9) * s;
        // flights: each part starts off-screen on its side and lobs in (apex kept under the clear line)
        FL.length = 0;
        for (var i = 0; i < PARTS.length; i++) {
          var P = PARTS[i], r = T.fl[P.id];
          var wx = SIDE[i] < 0 ? -0.65 * s : W + 0.65 * s;
          var restY = Lx.gy + P.cy * s;
          var hmax = (restY - top - 0.22 * s) / s + SY[i] * 0.5;
          FL.push({ t0: ms(r[0]), t1: ms(r[1]), sx: (wx - (Lx.rx + P.cx * s)) / s, sy: SY[i],
                    h: Math.max(0, Math.min(0.55, hmax)), spin: SPIN[i] });
        }
        BFL.length = 0;
        if (isSuper) for (i = 0; i < PARTS.length; i++) {
          var Q = PILE[PARTS[i].id], r2 = T.bfl[PARTS[i].id];
          BFL.push({ t0: ms(r2[0]), t1: ms(r2[1]), ox: Q.ox, oy: Q.oy, rot: Q.rot, wheel: i < 2, flip: PARTS[i].id === 'head' });
        }
      }

      // ─── static scenery ───
      function steel(c, x0, y0, x1, y1) {
        var g = c.createLinearGradient(x0, y0, x1, y1);
        g.addColorStop(0, '#C9D2E6'); g.addColorStop(0.5, '#8B96B2'); g.addColorStop(1, '#5D6684');
        return g;
      }
      function toolWrench(c, x, y, L, ang) {
        c.save(); c.translate(x, y); c.rotate(ang); c.lineCap = 'round';
        for (var pass = 0; pass < 2; pass++) {
          var o = pass ? 0 : 0.035 * L;
          c.strokeStyle = pass ? steel(c, -0.1 * L, 0, 0.1 * L, 0) : '#20233A';
          c.lineWidth = 0.075 * L + o; c.beginPath(); c.moveTo(0, 0.12 * L); c.lineTo(0, 0.86 * L); c.stroke();
          c.lineWidth = 0.07 * L + o; c.beginPath(); c.arc(0, 0.07 * L, 0.095 * L, Math.PI * 0.05 + Math.PI, Math.PI * 1.95 + Math.PI, true); c.stroke();
          c.lineWidth = 0.06 * L + o; c.beginPath(); c.arc(0, 0.92 * L, 0.075 * L, 0, TAU); c.stroke();
        }
        c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 0.018 * L;
        c.beginPath(); c.moveTo(-0.018 * L, 0.2 * L); c.lineTo(-0.018 * L, 0.78 * L); c.stroke();
        c.restore();
      }
      function toolScrewdriver(c, x, y, L, col) {
        c.save(); c.translate(x, y); c.lineCap = 'round';
        c.strokeStyle = '#20233A'; c.lineWidth = 0.075 * L; c.beginPath(); c.moveTo(0, 0.4 * L); c.lineTo(0, 0.97 * L); c.stroke();
        c.strokeStyle = steel(c, -0.03 * L, 0, 0.03 * L, 0); c.lineWidth = 0.042 * L; c.stroke();
        c.beginPath(); rr(c, -0.1 * L, 0, 0.1 * L, 0.42 * L, 0.07 * L);
        var g = c.createLinearGradient(-0.1 * L, 0, 0.1 * L, 0);
        g.addColorStop(0, mixHex(col, '#FFFFFF', 0.35)); g.addColorStop(0.55, col); g.addColorStop(1, mixHex(col, '#2A1020', 0.4));
        c.fillStyle = g; c.fill(); c.lineWidth = 0.025 * L; c.strokeStyle = '#20233A'; c.stroke();
        c.strokeStyle = hexA('#2A1020', 0.35); c.lineWidth = 0.02 * L;
        for (var k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(k * 0.045 * L, 0.08 * L); c.lineTo(k * 0.045 * L, 0.34 * L); c.stroke(); }
        c.restore();
      }
      function toolHammer(c, x, y, L) {
        c.save(); c.translate(x, y); c.lineCap = 'round';
        c.beginPath(); rr(c, -0.05 * L, 0.1 * L, 0.05 * L, L, 0.04 * L);
        var g = c.createLinearGradient(-0.05 * L, 0, 0.05 * L, 0);
        g.addColorStop(0, '#E7B27A'); g.addColorStop(1, '#9A6436');
        c.fillStyle = g; c.fill(); c.lineWidth = 0.025 * L; c.strokeStyle = '#2A1A10'; c.stroke();
        c.beginPath(); c.moveTo(-0.24 * L, 0.02 * L); c.lineTo(0.12 * L, 0.0); c.quadraticCurveTo(0.26 * L, 0.04 * L, 0.3 * L, 0.16 * L);
        c.quadraticCurveTo(0.2 * L, 0.11 * L, 0.12 * L, 0.17 * L); c.lineTo(-0.24 * L, 0.17 * L); c.closePath();
        c.fillStyle = steel(c, 0, 0, 0, 0.17 * L); c.fill(); c.strokeStyle = '#20233A'; c.stroke();
        c.restore();
      }
      function toolPliers(c, x, y, L, col) {
        c.save(); c.translate(x, y); c.lineCap = 'round'; c.lineJoin = 'round';
        for (var sd = -1; sd <= 1; sd += 2) {
          c.strokeStyle = '#20233A'; c.lineWidth = 0.11 * L;
          c.beginPath(); c.moveTo(0, 0.3 * L); c.quadraticCurveTo(sd * 0.05 * L, 0.6 * L, sd * 0.16 * L, 0.95 * L); c.stroke();
          c.strokeStyle = col; c.lineWidth = 0.075 * L; c.stroke();
          c.strokeStyle = '#20233A'; c.lineWidth = 0.08 * L;
          c.beginPath(); c.moveTo(0, 0.3 * L); c.lineTo(-sd * 0.035 * L, 0.02 * L); c.stroke();
          c.strokeStyle = steel(c, -0.05 * L, 0, 0.05 * L, 0); c.lineWidth = 0.05 * L; c.stroke();
        }
        c.fillStyle = '#C9D2E6'; c.beginPath(); c.arc(0, 0.3 * L, 0.04 * L, 0, TAU); c.fill(); c.strokeStyle = '#20233A'; c.lineWidth = 0.02 * L; c.stroke();
        c.restore();
      }
      function toolTape(c, x, y, r) {
        c.save(); c.translate(x, y);
        c.beginPath(); rr(c, -r, -r, r, r, r * 0.35);
        var g = c.createLinearGradient(-r, -r, r, r); g.addColorStop(0, '#FFE38A'); g.addColorStop(1, '#E0A72E');
        c.fillStyle = g; c.fill(); c.lineWidth = r * 0.12; c.strokeStyle = '#2A1A10'; c.stroke();
        c.beginPath(); c.arc(0, 0, r * 0.45, 0, TAU); c.fillStyle = '#4A4A5E'; c.fill(); c.stroke();
        c.fillStyle = '#E7E7EE'; c.fillRect(r * 0.6, r * 0.55, r * 0.75, r * 0.22);
        c.restore();
      }
      function mkGear(R0, n) {
        var size = Math.ceil(R0 * 2.5 * DPR) + 4, c = document.createElement('canvas');
        c.width = c.height = size;
        var g = c.getContext('2d'), ri = R0 * 0.8, st = TAU / n, i;
        g.setTransform(DPR, 0, 0, DPR, size / 2, size / 2);
        g.beginPath();
        for (i = 0; i < n; i++) {
          var a = i * st;
          g.lineTo(Math.cos(a) * ri, Math.sin(a) * ri);
          g.lineTo(Math.cos(a + st * 0.18) * R0 * 1.02, Math.sin(a + st * 0.18) * R0 * 1.02);
          g.lineTo(Math.cos(a + st * 0.45) * R0 * 1.02, Math.sin(a + st * 0.45) * R0 * 1.02);
          g.lineTo(Math.cos(a + st * 0.63) * ri, Math.sin(a + st * 0.63) * ri);
        }
        g.closePath();
        var gr = g.createRadialGradient(-R0 * 0.3, -R0 * 0.3, R0 * 0.1, 0, 0, R0 * 1.05);
        gr.addColorStop(0, mixHex('#C9A86A', accent, 0.2)); gr.addColorStop(0.6, '#8F7344'); gr.addColorStop(1, '#5B4628');
        g.fillStyle = gr; g.fill(); g.lineWidth = Math.max(1, R0 * 0.05); g.strokeStyle = '#241A0E'; g.lineJoin = 'round'; g.stroke();
        g.globalCompositeOperation = 'destination-out';
        g.beginPath(); g.arc(0, 0, R0 * 0.16, 0, TAU);
        for (i = 0; i < 5; i++) { var aa = i / 5 * TAU + 0.3; g.moveTo(Math.cos(aa) * R0 * 0.48 + R0 * 0.15, Math.sin(aa) * R0 * 0.48); g.arc(Math.cos(aa) * R0 * 0.48, Math.sin(aa) * R0 * 0.48, R0 * 0.15, 0, TAU); }
        g.fill();
        g.globalCompositeOperation = 'source-over';
        g.strokeStyle = 'rgba(255,236,190,.35)'; g.lineWidth = Math.max(1, R0 * 0.05);
        g.beginPath(); g.arc(0, 0, ri * 0.86, Math.PI * 1.05, Math.PI * 1.6); g.stroke();
        return c;
      }
      function lampColors() {
        var lc = mixHex('#F07C6C', primary, 0.15);
        return { c: lc, lt: mixHex(lc, '#FFFFFF', 0.45), sh: mixHex(lc, '#3A1420', 0.45), line: '#2A1520' };
      }

      function buildLayers() {
        back.width = desk.width = cone.width = cv.width; back.height = desk.height = cone.height = cv.height;
        var b = back.getContext('2d'), d = desk.getContext('2d'), k = cone.getContext('2d'), i, x, y, g;
        b.setTransform(DPR, 0, 0, DPR, 0, 0); d.setTransform(DPR, 0, 0, DPR, 0, 0); k.setTransform(DPR, 0, 0, DPR, 0, 0);
        seed = 321;
        var top = Lx.top, gy = Lx.gy, cx = Lx.cx, rx = Lx.rx;
        b.lineCap = 'round'; b.lineJoin = 'round'; d.lineCap = 'round'; d.lineJoin = 'round';

        // ── the wall: warm dark planks, fading in under the clear line ──
        var wallC = mixHex('#33223A', primary, 0.1);
        b.fillStyle = wallC; b.fillRect(0, top, W, Lx.back - top + 2);
        var pw = 0.34 * s;
        for (x = cx - pw * Math.ceil(cx / pw) - pw * 0.5; x < W + pw; x += pw) {
          b.fillStyle = 'rgba(0,0,0,.22)'; b.fillRect(x, top, Math.max(1.5, 0.012 * s), Lx.back - top);
          b.fillStyle = 'rgba(255,220,190,.05)'; b.fillRect(x + Math.max(1.5, 0.012 * s), top, Math.max(1, 0.008 * s), Lx.back - top);
          var ky = sr(top + 0.3 * s, Lx.back - 0.2 * s);       // a knot in each plank
          b.fillStyle = 'rgba(0,0,0,.1)';
          b.beginPath(); b.ellipse(x + pw * sr(0.3, 0.7), ky, 0.022 * s, 0.045 * s, 0, 0, TAU); b.fill();
        }
        var sk = b.createLinearGradient(0, Lx.back - 0.5 * s, 0, Lx.back);      // darker where the wall meets the desk
        sk.addColorStop(0, 'rgba(0,0,0,0)'); sk.addColorStop(1, 'rgba(0,0,0,.35)');
        b.fillStyle = sk; b.fillRect(0, Lx.back - 0.5 * s, W, 0.5 * s);
        // fade the wall's top edge away so the praise sits on the host's dark cover
        b.globalCompositeOperation = 'destination-in';
        var fm = b.createLinearGradient(0, top, 0, top + 0.5 * s);
        fm.addColorStop(0, 'rgba(0,0,0,0)'); fm.addColorStop(1, 'rgba(0,0,0,.94)');
        b.fillStyle = fm; b.fillRect(0, top, W, H - top);
        b.globalCompositeOperation = 'source-over';

        // ── bunting garland when there is spare wall above the scene (phones / portrait) ──
        if (Lx.up > 0.3 * s) {
          var by0 = top + Math.max(0.14 * s, Lx.up * 0.42), sag = 0.12 * s, fl = 0.2 * s;
          b.strokeStyle = 'rgba(255,236,200,.5)'; b.lineWidth = Math.max(1, 0.012 * s);
          b.beginPath();
          for (x = -10; x <= W + 10; x += 6) { y = by0 + sag * Math.sin(Math.PI * clamp01(x / W)); if (x === -10) b.moveTo(x, y); else b.lineTo(x, y); }
          b.stroke();
          for (i = 0, x = fl * 0.5; x < W; x += fl, i++) {
            y = by0 + sag * Math.sin(Math.PI * clamp01(x / W));
            var fc = NOTE_COL[i % 4], fx1 = x + fl * 0.72;
            var y1 = by0 + sag * Math.sin(Math.PI * clamp01(fx1 / W));
            b.beginPath(); b.moveTo(x, y); b.lineTo(fx1, y1); b.lineTo(x + fl * 0.36, (y + y1) / 2 + 0.17 * s); b.closePath();
            b.fillStyle = hexA(mixHex(fc, '#2A1A30', 0.2), 0.85); b.fill();
            b.fillStyle = 'rgba(255,255,255,.18)'; b.beginPath(); b.moveTo(x + fl * 0.1, y + 0.01 * s); b.lineTo(x + fl * 0.3, y + 0.01 * s); b.lineTo(x + fl * 0.3, y + 0.08 * s); b.closePath(); b.fill();
          }
        }

        // ── window with the night sky (right) ──
        var wx0 = Lx.wx0, wx1 = Lx.wx1, wy0 = Lx.wy0, wy1 = Lx.wy1, ft = 0.055 * s;
        if (Lx.win) {
          b.save(); b.translate((wx0 + wx1) / 2, (wy0 + wy1) / 2); b.scale(1.2, 1);
          g = b.createRadialGradient(0, 0, 0, 0, 0, 0.85 * s);
          g.addColorStop(0, hexA(mixHex(glow, '#FFFFFF', 0.4), 0.13)); g.addColorStop(1, hexA(glow, 0));
          b.fillStyle = g; b.beginPath(); b.arc(0, 0, 0.85 * s, 0, TAU); b.fill(); b.restore();
          b.beginPath(); rr(b, wx0 - ft, wy0 - ft, wx1 + ft, wy1 + ft, 0.03 * s);
          g = b.createLinearGradient(0, wy0, 0, wy1); g.addColorStop(0, '#7A5538'); g.addColorStop(1, '#4E3424');
          b.fillStyle = g; b.fill(); b.lineWidth = Math.max(1.2, 0.014 * s); b.strokeStyle = '#1E120B'; b.stroke();
          var skyG = b.createLinearGradient(0, wy0, 0, wy1);
          skyG.addColorStop(0, '#0F1A44'); skyG.addColorStop(0.65, mixHex('#24316E', glow, 0.18)); skyG.addColorStop(1, mixHex('#3A3F86', primary, 0.25));
          b.save(); b.beginPath(); b.rect(wx0, wy0, wx1 - wx0, wy1 - wy0); b.clip();
          b.fillStyle = skyG; b.fillRect(wx0, wy0, wx1 - wx0, wy1 - wy0);
          var mx = wx0 + (wx1 - wx0) * 0.7, my = wy0 + (wy1 - wy0) * 0.27, mr = 0.085 * s;
          b.fillStyle = '#FFF4CF'; b.beginPath(); b.arc(mx, my, mr, 0, TAU); b.fill();
          b.fillStyle = skyG; b.beginPath(); b.arc(mx - mr * 0.45, my - mr * 0.25, mr * 0.88, 0, TAU); b.fill();
          g = b.createRadialGradient(mx, my, mr * 0.5, mx, my, mr * 3); g.addColorStop(0, 'rgba(255,244,205,.2)'); g.addColorStop(1, 'rgba(255,244,205,0)');
          b.fillStyle = g; b.fillRect(mx - mr * 3, my - mr * 3, mr * 6, mr * 6);
          for (i = 0; i < 26; i++) {
            b.fillStyle = 'rgba(255,255,255,' + sr(0.35, 0.9).toFixed(2) + ')';
            b.beginPath(); b.arc(sr(wx0, wx1), sr(wy0, wy1 - 0.12 * s), sr(0.5, 1.4) * Math.max(0.8, unit), 0, TAU); b.fill();
          }
          // a far rooftop silhouette at the bottom of the pane
          b.fillStyle = '#0B1030'; b.beginPath(); b.moveTo(wx0, wy1);
          b.lineTo(wx0, wy1 - 0.1 * s); b.lineTo(wx0 + 0.18 * s, wy1 - 0.17 * s); b.lineTo(wx0 + 0.34 * s, wy1 - 0.1 * s);
          b.lineTo(wx0 + 0.5 * s, wy1 - 0.12 * s); b.lineTo(wx0 + 0.5 * s, wy1 - 0.2 * s); b.lineTo(wx0 + 0.56 * s, wy1 - 0.2 * s); b.lineTo(wx0 + 0.56 * s, wy1 - 0.12 * s);
          b.lineTo(wx1, wy1 - 0.08 * s); b.lineTo(wx1, wy1); b.closePath(); b.fill();
          b.fillStyle = hexA(accent, 0.85); b.fillRect(wx0 + 0.15 * s, wy1 - 0.11 * s, 0.035 * s, 0.035 * s); b.fillRect(wx0 + 0.62 * s, wy1 - 0.07 * s, 0.03 * s, 0.03 * s);
          // glass sheen
          b.fillStyle = 'rgba(255,255,255,.06)';
          b.beginPath(); b.moveTo(wx0 + 0.1 * s, wy0); b.lineTo(wx0 + 0.3 * s, wy0); b.lineTo(wx0, wy0 + 0.35 * s); b.lineTo(wx0, wy0 + 0.15 * s); b.closePath(); b.fill();
          b.restore();
          // mullions + sill + a little potted plant
          b.fillStyle = '#5E412C';
          b.fillRect((wx0 + wx1) / 2 - 0.018 * s, wy0, 0.036 * s, wy1 - wy0);
          b.fillRect(wx0, (wy0 + wy1) / 2 - 0.016 * s, wx1 - wx0, 0.032 * s);
          b.fillStyle = 'rgba(255,220,180,.15)'; b.fillRect((wx0 + wx1) / 2 - 0.018 * s, wy0, Math.max(1, 0.008 * s), wy1 - wy0);
          b.beginPath(); rr(b, wx0 - ft - 0.05 * s, wy1 + ft - 0.015 * s, wx1 + ft + 0.05 * s, wy1 + ft + 0.045 * s, 0.015 * s);
          b.fillStyle = '#8A6040'; b.fill(); b.strokeStyle = '#1E120B'; b.lineWidth = Math.max(1, 0.012 * s); b.stroke();
          var ppx = wx0 + 0.16 * s, ppy = wy1 + ft - 0.015 * s;
          b.fillStyle = '#4FA86E';
          [[-0.05, -0.1, -0.5], [0.05, -0.11, 0.5], [0, -0.14, 0], [-0.08, -0.06, -1.0], [0.08, -0.065, 1.0]].forEach(function (q) {
            b.beginPath(); b.ellipse(ppx + q[0] * s, ppy - 0.09 * s + q[1] * s * 0.6, 0.03 * s, 0.055 * s, q[2], 0, TAU); b.fill();
            b.strokeStyle = '#1F4A2E'; b.lineWidth = Math.max(1, 0.008 * s); b.stroke();
          });
          b.beginPath(); b.moveTo(ppx - 0.07 * s, ppy - 0.11 * s); b.lineTo(ppx + 0.07 * s, ppy - 0.11 * s); b.lineTo(ppx + 0.055 * s, ppy); b.lineTo(ppx - 0.055 * s, ppy); b.closePath();
          b.fillStyle = '#D9774A'; b.fill(); b.strokeStyle = '#3A1A0E'; b.lineWidth = Math.max(1, 0.01 * s); b.stroke();
          b.fillStyle = '#E99467'; b.fillRect(ppx - 0.075 * s, ppy - 0.125 * s, 0.15 * s, 0.03 * s);
        }

        // ── pegboard with hanging tools (left) ──
        var px0 = Lx.px0, px1 = Lx.px1, py0 = Lx.py0, py1 = Lx.py1, bw = px1 - px0, bh = py1 - py0;
        if (px1 > 0) {
          b.fillStyle = 'rgba(0,0,0,.3)'; b.beginPath(); rr(b, px0 + 0.03 * s, py0 + 0.04 * s, px1 + 0.03 * s, py1 + 0.04 * s, 0.03 * s); b.fill();
          b.beginPath(); rr(b, px0, py0, px1, py1, 0.03 * s);
          g = b.createLinearGradient(0, py0, 0, py1); g.addColorStop(0, mixHex('#8A6644', primary, 0.06)); g.addColorStop(1, mixHex('#6A4C33', primary, 0.06));
          b.fillStyle = g; b.fill(); b.lineWidth = Math.max(1.5, 0.018 * s); b.strokeStyle = '#2A1A10'; b.stroke();
          b.strokeStyle = 'rgba(255,225,180,.22)'; b.lineWidth = Math.max(1, 0.008 * s);
          b.beginPath(); rr(b, px0 + 0.02 * s, py0 + 0.02 * s, px1 - 0.02 * s, py1 - 0.02 * s, 0.02 * s); b.stroke();
          b.fillStyle = 'rgba(30,18,10,.6)';
          for (y = py0 + 0.07 * s; y < py1 - 0.04 * s; y += 0.075 * s)
            for (x = px0 + 0.07 * s; x < px1 - 0.04 * s; x += 0.075 * s) { b.beginPath(); b.arc(x, y, Math.max(0.8, 0.0095 * s), 0, TAU); b.fill(); }
          var peg = function (x, y) { b.fillStyle = '#C9D2E6'; b.beginPath(); b.arc(x, y, Math.max(1.2, 0.014 * s), 0, TAU); b.fill(); };
          var tl = Math.min(bh * 0.72, 0.7 * s);
          peg(px0 + bw * 0.15, py0 + bh * 0.12); toolWrench(b, px0 + bw * 0.15, py0 + bh * 0.12, tl, 0.06);
          peg(px0 + bw * 0.34, py0 + bh * 0.12); toolScrewdriver(b, px0 + bw * 0.34, py0 + bh * 0.13, tl * 0.82, mixHex('#F0786E', primary, 0.15));
          peg(px0 + bw * 0.5, py0 + bh * 0.12); toolScrewdriver(b, px0 + bw * 0.5, py0 + bh * 0.13, tl * 0.7, mixHex('#5BC0E8', glow, 0.2));
          peg(px0 + bw * 0.7, py0 + bh * 0.12); toolHammer(b, px0 + bw * 0.7, py0 + bh * 0.1, tl * 0.85);
          peg(px0 + bw * 0.88, py0 + bh * 0.12); toolPliers(b, px0 + bw * 0.88, py0 + bh * 0.1, tl * 0.62, '#4FB8A8');
          toolTape(b, px0 + bw * 0.88, py0 + bh * 0.82, 0.06 * s);
        }

        // ── desk lamp (base, two-part arm with springs, shade) ──
        var LC = lampColors();
        function rod(x0, y0, x1, y1) {
          var ddx = x1 - x0, ddy = y1 - y0, l = Math.sqrt(ddx * ddx + ddy * ddy) || 1, nx = -ddy / l * 0.024 * s, ny = ddx / l * 0.024 * s;
          for (var sd = -1; sd <= 1; sd += 2) {
            b.strokeStyle = LC.line; b.lineWidth = Math.max(2, 0.032 * s);
            b.beginPath(); b.moveTo(x0 + nx * sd, y0 + ny * sd); b.lineTo(x1 + nx * sd, y1 + ny * sd); b.stroke();
            b.strokeStyle = sd < 0 ? LC.lt : LC.c; b.lineWidth = Math.max(1, 0.016 * s); b.stroke();
          }
          b.strokeStyle = 'rgba(201,210,230,.75)'; b.lineWidth = Math.max(0.8, 0.006 * s); b.beginPath();    // the spring
          for (var q = 0; q <= 10; q++) {
            var u = 0.3 + 0.4 * q / 10, zx = lerp(x0, x1, u) + nx * 0.9 * (q % 2 ? 1 : -1), zy = lerp(y0, y1, u) + ny * 0.9 * (q % 2 ? 1 : -1);
            if (q) b.lineTo(zx, zy); else b.moveTo(zx, zy);
          }
          b.stroke();
        }
        function knob(x, y, r) {
          b.beginPath(); b.arc(x, y, r, 0, TAU); b.fillStyle = LC.c; b.fill(); b.lineWidth = Math.max(1, 0.012 * s); b.strokeStyle = LC.line; b.stroke();
          b.fillStyle = LC.lt; b.beginPath(); b.arc(x - r * 0.3, y - r * 0.3, r * 0.35, 0, TAU); b.fill();
        }
        var hbx = Lx.lhx - Lx.ldx * 0.16 * s, hby = Lx.lhy - Lx.ldy * 0.16 * s;
        rod(Lx.lbx, Lx.lby - 0.05 * s, Lx.lex, Lx.ley);
        rod(Lx.lex, Lx.ley, hbx, hby);
        b.beginPath(); b.ellipse(Lx.lbx, Lx.lby + 0.03 * s, 0.2 * s, 0.06 * s, 0, 0, TAU);
        g = b.createLinearGradient(0, Lx.lby - 0.04 * s, 0, Lx.lby + 0.09 * s); g.addColorStop(0, LC.lt); g.addColorStop(0.5, LC.c); g.addColorStop(1, LC.sh);
        b.fillStyle = g; b.fill(); b.lineWidth = Math.max(1.2, 0.014 * s); b.strokeStyle = LC.line; b.stroke();
        b.beginPath(); b.ellipse(Lx.lbx, Lx.lby - 0.01 * s, 0.09 * s, 0.045 * s, 0, Math.PI, TAU); b.closePath(); b.fillStyle = LC.c; b.fill(); b.stroke();
        knob(Lx.lbx, Lx.lby - 0.05 * s, 0.035 * s); knob(Lx.lex, Lx.ley, 0.045 * s); knob(hbx, hby, 0.04 * s);
        // the shade, in a frame whose +x points at the robot
        b.save(); b.translate(Lx.lhx, Lx.lhy); b.rotate(Math.atan2(Lx.ldy, Lx.ldx));
        b.beginPath(); b.moveTo(-0.17 * s, -0.07 * s);
        b.quadraticCurveTo(-0.02 * s, -0.09 * s, 0.15 * s, -0.2 * s); b.lineTo(0.15 * s, 0.2 * s);
        b.quadraticCurveTo(-0.02 * s, 0.09 * s, -0.17 * s, 0.07 * s);
        b.arc(-0.17 * s, 0, 0.07 * s, Math.PI / 2, Math.PI * 1.5); b.closePath();
        g = b.createLinearGradient(0, -0.2 * s, 0, 0.2 * s); g.addColorStop(0, LC.lt); g.addColorStop(0.45, LC.c); g.addColorStop(1, LC.sh);
        b.fillStyle = g; b.fill(); b.lineWidth = Math.max(1.5, 0.018 * s); b.strokeStyle = LC.line; b.stroke();
        b.fillStyle = 'rgba(255,255,255,.4)'; b.beginPath(); b.ellipse(-0.06 * s, -0.08 * s, 0.07 * s, 0.018 * s, -0.25, 0, TAU); b.fill();
        b.beginPath(); b.ellipse(0.15 * s, 0, 0.045 * s, 0.2 * s, 0, 0, TAU); b.fillStyle = LC.sh; b.fill(); b.stroke();
        b.restore();

        // ── the desk: lamp-lit wooden top, front lip, drawers ──
        var bk = Lx.back, fr = Lx.front;
        g = d.createLinearGradient(0, bk, 0, fr);
        g.addColorStop(0, '#5E3D2A'); g.addColorStop(1, '#8C5E3E');
        d.fillStyle = g; d.fillRect(0, bk, W, fr - bk);
        d.strokeStyle = 'rgba(40,20,10,.35)'; d.lineWidth = Math.max(1, 0.008 * s);
        for (i = 1; i < 4; i++) { y = lerp(bk, fr, i / 4 + 0.03 * i); d.beginPath(); d.moveTo(0, y); d.lineTo(W, y); d.stroke(); }
        for (i = 0; i < 40; i++) {            // wood grain streaks
          x = srnd() * W; y = sr(bk + 0.02 * s, fr - 0.02 * s);
          d.strokeStyle = i % 2 ? 'rgba(255,210,160,.07)' : 'rgba(40,20,10,.16)';
          d.beginPath(); d.moveTo(x, y); d.quadraticCurveTo(x + 0.2 * s, y - 0.01 * s, x + sr(0.3, 0.6) * s, y + sr(-0.01, 0.01) * s); d.stroke();
        }
        d.fillStyle = 'rgba(0,0,0,.35)'; d.fillRect(0, bk, W, Math.max(1.5, 0.012 * s));
        // front lip
        g = d.createLinearGradient(0, fr, 0, fr + 0.08 * s); g.addColorStop(0, '#A4704A'); g.addColorStop(0.2, '#6E4630'); g.addColorStop(1, '#4A2E1F');
        d.fillStyle = g; d.fillRect(0, fr, W, 0.08 * s);
        d.fillStyle = 'rgba(255,220,170,.35)'; d.fillRect(0, fr, W, Math.max(1, 0.008 * s));
        // drawers below, fading into the dark
        var cy0 = fr + 0.08 * s;
        g = d.createLinearGradient(0, cy0, 0, H); g.addColorStop(0, 'rgba(46,28,19,.97)'); g.addColorStop(1, 'rgba(22,13,9,.9)');
        d.fillStyle = g; d.fillRect(0, cy0, W, H - cy0);
        d.fillStyle = 'rgba(0,0,0,.4)'; d.fillRect(0, cy0, W, 0.04 * s);
        var dw = 0.9 * s;
        for (x = cx - dw * Math.ceil(cx / dw) - dw * 0.5; x < W; x += dw) {
          d.beginPath(); rr(d, x + 0.06 * s, cy0 + 0.07 * s, x + dw - 0.06 * s, H + 0.2 * s, 0.03 * s);
          d.strokeStyle = 'rgba(0,0,0,.45)'; d.lineWidth = Math.max(1.5, 0.014 * s); d.stroke();
          d.strokeStyle = 'rgba(255,210,160,.08)'; d.lineWidth = Math.max(1, 0.006 * s); d.stroke();
          var kx = x + dw / 2, ky2 = cy0 + 0.2 * s;
          if (ky2 < H - 4) {
            d.beginPath(); rr(d, kx - 0.09 * s, ky2 - 0.022 * s, kx + 0.09 * s, ky2 + 0.022 * s, 0.022 * s);
            d.fillStyle = mixHex('#C9A060', accent, 0.25); d.fill(); d.strokeStyle = '#2A1A10'; d.lineWidth = Math.max(1, 0.01 * s); d.stroke();
          }
        }
        // the blueprint under the robot
        d.save();
        d.beginPath();
        d.moveTo(rx - 0.78 * s, bk + 0.07 * s); d.lineTo(rx + 0.66 * s, bk + 0.05 * s); d.lineTo(rx + 0.78 * s, fr - 0.03 * s); d.lineTo(rx - 0.86 * s, fr - 0.01 * s); d.closePath();
        d.fillStyle = mixHex('#2D63B0', glow, 0.2); d.fill();
        d.clip();
        d.strokeStyle = 'rgba(220,240,255,.22)'; d.lineWidth = Math.max(1, 0.006 * s);
        for (i = 0; i < 16; i++) { x = rx - 0.9 * s + i * 0.12 * s; d.beginPath(); d.moveTo(x, bk); d.lineTo(x + 0.05 * s, fr); d.stroke(); }
        for (i = 0; i < 5; i++) { y = lerp(bk + 0.05 * s, fr, i / 4); d.beginPath(); d.moveTo(rx - 0.9 * s, y); d.lineTo(rx + 0.9 * s, y); d.stroke(); }
        d.strokeStyle = 'rgba(235,248,255,.6)'; d.lineWidth = Math.max(1, 0.01 * s);
        d.beginPath(); d.ellipse(rx - 0.55 * s, gy + 0.05 * s, 0.12 * s, 0.05 * s, 0, 0, TAU); d.stroke();
        d.beginPath(); d.ellipse(rx - 0.55 * s, gy + 0.05 * s, 0.04 * s, 0.017 * s, 0, 0, TAU); d.stroke();
        d.beginPath(); rr(d, rx + 0.38 * s, gy - 0.02 * s, rx + 0.62 * s, gy + 0.1 * s, 0.02 * s); d.stroke();
        d.beginPath(); d.moveTo(rx + 0.5 * s, gy - 0.02 * s); d.lineTo(rx + 0.5 * s, gy - 0.07 * s); d.stroke();
        d.restore();
        d.fillStyle = 'rgba(0,0,0,.25)'; d.beginPath(); d.moveTo(rx + 0.78 * s, fr - 0.03 * s); d.lineTo(rx + 0.62 * s, fr - 0.035 * s); d.lineTo(rx + 0.74 * s, fr - 0.1 * s); d.closePath(); d.fill();
        // loose screws, nuts, a screwdriver; a pencil cup at the right end
        function nut(x, y, r) {
          d.beginPath(); for (var q = 0; q < 6; q++) { var a = q / 6 * TAU; d.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.55); } d.closePath();
          d.fillStyle = steel(d, x - r, y - r, x + r, y + r); d.fill(); d.strokeStyle = '#20233A'; d.lineWidth = Math.max(1, r * 0.15); d.stroke();
          d.fillStyle = '#3A3F55'; d.beginPath(); d.ellipse(x, y, r * 0.4, r * 0.22, 0, 0, TAU); d.fill();
        }
        function screw(x, y, l, a) {
          d.save(); d.translate(x, y); d.rotate(a);
          d.strokeStyle = '#20233A'; d.lineWidth = Math.max(2, 0.03 * s); d.beginPath(); d.moveTo(0, 0); d.lineTo(l, 0); d.stroke();
          d.strokeStyle = '#B7C0D6'; d.lineWidth = Math.max(1, 0.016 * s); d.stroke();
          d.beginPath(); d.ellipse(0, 0, 0.012 * s, 0.028 * s, 0, 0, TAU); d.fillStyle = '#C9D2E6'; d.fill(); d.strokeStyle = '#20233A'; d.lineWidth = Math.max(1, 0.008 * s); d.stroke();
          d.restore();
        }
        nut(rx - 0.62 * s, fr - 0.02 * s, 0.035 * s);
        screw(rx + 0.55 * s, fr + 0.0 * s, 0.09 * s, -0.25);
        screw(rx - 0.9 * s, gy + 0.08 * s, 0.08 * s, 0.4);
        nut(rx + 0.92 * s, bk + 0.06 * s, 0.028 * s);
        d.save(); d.translate(rx - 1.0 * s, fr - 0.01 * s); d.rotate(-0.12);
        d.strokeStyle = '#20233A'; d.lineWidth = Math.max(2, 0.035 * s); d.beginPath(); d.moveTo(0.1 * s, 0); d.lineTo(0.42 * s, 0); d.stroke();
        d.strokeStyle = '#B7C0D6'; d.lineWidth = Math.max(1, 0.018 * s); d.stroke();
        d.beginPath(); rr(d, -0.12 * s, -0.035 * s, 0.12 * s, 0.035 * s, 0.03 * s); d.fillStyle = mixHex('#FFC34D', accent, 0.3); d.fill();
        d.strokeStyle = '#2A1A10'; d.lineWidth = Math.max(1, 0.01 * s); d.stroke();
        d.restore();
        var cupX = Lx.cupX, cupY = gy - 0.04 * s;
        if (cupX + 0.16 * s < W) {
          [[-0.05, 0.36, -0.22, '#FFD35A'], [0.03, 0.4, 0.12, pink], [0.07, 0.33, 0.3, mixHex('#6BC7F0', glow, 0.3)], [-0.01, 0.42, -0.04, '#8BE0A8']].forEach(function (q) {
            d.save(); d.translate(cupX + q[0] * s, cupY - 0.12 * s); d.rotate(q[2]);
            d.fillStyle = q[3]; d.fillRect(-0.022 * s, -q[1] * s, 0.044 * s, q[1] * s);
            d.strokeStyle = '#2A1A10'; d.lineWidth = Math.max(1, 0.008 * s); d.strokeRect(-0.022 * s, -q[1] * s, 0.044 * s, q[1] * s);
            d.fillStyle = '#F6D7A8'; d.beginPath(); d.moveTo(-0.022 * s, -q[1] * s); d.lineTo(0.022 * s, -q[1] * s); d.lineTo(0, -q[1] * s - 0.06 * s); d.closePath(); d.fill(); d.stroke();
            d.fillStyle = '#2A1A10'; d.beginPath(); d.moveTo(-0.007 * s, -q[1] * s - 0.04 * s); d.lineTo(0.007 * s, -q[1] * s - 0.04 * s); d.lineTo(0, -q[1] * s - 0.06 * s); d.closePath(); d.fill();
            d.restore();
          });
          d.beginPath(); d.moveTo(cupX - 0.12 * s, cupY - 0.3 * s); d.lineTo(cupX + 0.12 * s, cupY - 0.3 * s);
          d.lineTo(cupX + 0.105 * s, cupY); d.quadraticCurveTo(cupX, cupY + 0.03 * s, cupX - 0.105 * s, cupY); d.closePath();
          g = d.createLinearGradient(cupX - 0.12 * s, 0, cupX + 0.12 * s, 0);
          g.addColorStop(0, mixHex('#7FD8D0', glow, 0.2)); g.addColorStop(0.5, mixHex('#4AAFA8', glow, 0.2)); g.addColorStop(1, '#2C6E6E');
          d.fillStyle = g; d.fill(); d.strokeStyle = '#13282C'; d.lineWidth = Math.max(1.2, 0.012 * s); d.stroke();
          d.beginPath(); d.ellipse(cupX, cupY - 0.3 * s, 0.12 * s, 0.03 * s, 0, 0, TAU); d.fillStyle = '#1E3E40'; d.fill(); d.stroke();
          d.fillStyle = '#FFFFFF'; d.globalAlpha = 0.85; heartShape(d, cupX, cupY - 0.15 * s, 0.045 * s); d.fill(); d.globalAlpha = 1;
        }

        // ── the lamp's warm light: cone, pool on the desk, glow on the wall (drawn additively) ──
        var ox = Lx.lox, oy = Lx.loy, px = -Lx.ldy, py = Lx.ldx;
        k.save();
        try { k.filter = 'blur(' + Math.max(2, 0.035 * s).toFixed(1) + 'px)'; } catch (e) { /* no canvas filters */ }
        g = k.createLinearGradient(ox, oy, ox + Lx.ldx * 1.9 * s, oy + Lx.ldy * 1.9 * s);
        g.addColorStop(0, 'rgba(255,228,160,.34)'); g.addColorStop(0.5, 'rgba(255,214,140,.14)'); g.addColorStop(1, 'rgba(255,205,130,.03)');
        k.fillStyle = g;
        k.beginPath(); k.moveTo(ox + px * 0.17 * s, oy + py * 0.17 * s); k.lineTo(ox - px * 0.17 * s, oy - py * 0.17 * s);
        k.lineTo(rx + 1.0 * s, gy + 0.05 * s); k.lineTo(rx - 0.72 * s, gy + 0.08 * s); k.closePath(); k.fill();
        k.restore();
        k.save(); k.translate(rx + 0.05 * s, gy); k.scale(1.25 * s, 0.32 * s);
        g = k.createRadialGradient(0, 0, 0, 0, 0, 1);
        g.addColorStop(0, 'rgba(255,214,140,.42)'); g.addColorStop(0.55, 'rgba(255,200,120,.14)'); g.addColorStop(1, 'rgba(255,200,120,0)');
        k.fillStyle = g; k.beginPath(); k.arc(0, 0, 1, 0, TAU); k.fill(); k.restore();
        g = k.createRadialGradient(Lx.lhx, Lx.lhy, 0, Lx.lhx, Lx.lhy, 1.0 * s);
        g.addColorStop(0, 'rgba(255,200,130,.16)'); g.addColorStop(1, 'rgba(255,200,130,0)');
        k.fillStyle = g; k.fillRect(Lx.lhx - s, Lx.lhy - s, 2 * s, 2 * s);

        // gear sprites
        gearSpr = Lx.gears.map(function (G) { return mkGear(G.r, G.n); });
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
      }
      fit();
      window.addEventListener('resize', fit);

      // sprites (off-DOM): warm lamp/bulb glow, pink heart glow, cyan hologram glow
      function mkGlow(c0, c1, c2, c3) {
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, c0); gr.addColorStop(0.2, c1); gr.addColorStop(0.5, c2); gr.addColorStop(1, c3);
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
      }
      var warmG = mkGlow('rgba(255,255,236,1)', 'rgba(255,234,165,.8)', 'rgba(255,208,115,.24)', 'rgba(255,208,115,0)');
      var pinkG = mkGlow('rgba(255,244,250,1)', hexA(pink, 0.8), hexA(pink, 0.24), hexA(pink, 0));
      var cyanG = mkGlow('rgba(240,255,255,1)', hexA(holoRim, 0.75), hexA(holoRim, 0.22), hexA(holoRim, 0));
      MAIN.eyeLt = '#4D58B0'; BUD.eyeLt = '#7A4A92';

      // ─── particles (pre-generated; positions are evaluated per frame) ───
      var motes = [], i0;
      for (i0 = 0; i0 < 18; i0++) motes.push({ u: 0.12 + Math.random() * 0.8, v: Math.random() * 2 - 1, ph: Math.random() * TAU, sp: 0.6 + Math.random() * 0.8 });
      var twk = [];
      for (i0 = 0; i0 < 5; i0++) twk.push({ fx: 0.08 + Math.random() * 0.84, fy: 0.08 + Math.random() * 0.55, ph: Math.random() * TAU, sp: 2 + Math.random() * 3 });
      var notes = [];
      function addNotes(rob, from, to, step) {
        for (var tt = from, n = 0; tt < to; tt += step, n++)
          notes.push({ t0: tt, rob: rob, side: n % 2 ? 1 : -1, col: mixHex(NOTE_COL[(n + rob) % 4], '#FFFFFF', 0.25), dbl: n % 3 === 1,
                       wob: Math.random() * TAU, dr: 0.7 + Math.random() * 0.6 });
      }
      if (isSuper) { addNotes(0, ms(T.heart) + 60, ms(T.danceEnd) - 150, 165); addNotes(0, ms(T.dance2), dur - 520, 230); addNotes(1, ms(T.dance2) + 115, dur - 520, 230); }
      else addNotes(0, ms(T.heart) + 60, dur - 480, 150);
      var conf = [];
      if (isSuper) T.bursts.forEach(function (tb, bi) {
        for (var rob = 0; rob < 2; rob++) for (var j = 0; j < 12; j++) {
          var hrt = j >= 10;
          conf.push({ t0: ms(tb) + rob * 70, rob: rob, vx: (Math.random() * 2 - 1) * (hrt ? 0.45 : 0.95), vy: hrt ? -(0.72 + Math.random() * 0.16) : -(1.05 + Math.random() * 0.45),
                      g: hrt ? 1.1 : 3.0, spin: (Math.random() * 2 - 1) * 9, ph: Math.random() * TAU, heart: hrt,
                      col: hrt ? (j % 2 ? pink : '#FF6FA0') : CONF_COL[(j + bi) % CONF_COL.length], circ: j % 3 === 0, sz: 0.022 + Math.random() * 0.016 });
        }
      });
      var clicks = [];
      FL.forEach(function (F, i) { clicks.push({ t: F.t1, rob: 0, x: PARTS[i].jx, y: PARTS[i].jy }); });
      BFL.forEach(function (F, i) { clicks.push({ t: F.t1, rob: 1, x: PARTS[i].jx, y: PARTS[i].jy }); });

      // ─── praise + points ───
      var txt = document.createElement('div');
      txt.dir = 'rtl';
      txt.textContent = praise;
      txt.style.cssText =
        'position:absolute;left:50%;top:13%;transform:translate(-50%,-50%) scale(0);opacity:0;' +
        'font-weight:900;white-space:nowrap;text-align:center;will-change:transform,opacity;' +
        'color:' + textCol + ';font-size:' + (isSuper ? 'clamp(34px,8vw,84px)' : 'clamp(28px,5.6vw,58px)') + ';' +
        'text-shadow:0 0 18px ' + hexA(primary, 0.95) + ',0 0 46px ' + hexA(accent, 0.55) + ',0 2px 5px rgba(0,0,0,.45)';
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
      function heartPulse(t, t0) {                 // lub-dub, 0..1
        if (t < t0) return 0;
        var ph = ((t - t0) % 760) / 760;
        return Math.exp(-Math.pow((ph - 0.08) / 0.05, 2)) + 0.6 * Math.exp(-Math.pow((ph - 0.28) / 0.05, 2));
      }

      // ─── the robot (drawn in robot units; see the geometry note at the top) ───
      function wheel(R, x, y, r, rot) {
        ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = R.tire; ctx.fill(); ctx.lineWidth = LW; ctx.strokeStyle = R.line; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 0.016; ctx.beginPath(); ctx.arc(x, y, r * 0.8, -2.7, -1.3); ctx.stroke();
        var g = ctx.createRadialGradient(x - r * 0.2, y - r * 0.25, r * 0.05, x, y, r * 0.62);
        g.addColorStop(0, R.trimLt); g.addColorStop(1, R.trim);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 0.58, 0, TAU); ctx.fill(); ctx.lineWidth = 0.016; ctx.strokeStyle = R.line; ctx.stroke();
        ctx.fillStyle = R.trimSh;
        for (var i = 0; i < 4; i++) { var a = rot + i * Math.PI / 2; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * 0.34, y + Math.sin(a) * r * 0.34, r * 0.085, 0, TAU); ctx.fill(); }
        ctx.fillStyle = R.light; ctx.beginPath(); ctx.arc(x, y, r * 0.13, 0, TAU); ctx.fill();
      }
      var BTN = [accent, glow, primary];
      function bodyPart(R, P) {
        ctx.beginPath(); rr(ctx, -0.36, -0.78, 0.36, -0.2, 0.2);
        var g = ctx.createRadialGradient(-0.13, -0.66, 0.02, 0, -0.5, 0.52);
        g.addColorStop(0, R.light); g.addColorStop(0.45, R.body); g.addColorStop(1, R.shade);
        ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = LW; ctx.strokeStyle = R.line; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.65)'; ctx.beginPath(); ctx.ellipse(-0.24, -0.665, 0.065, 0.024, -0.75, 0, TAU); ctx.fill();
        // belly panel
        ctx.beginPath(); rr(ctx, -0.22, -0.7, 0.22, -0.3, 0.09);
        g = ctx.createLinearGradient(0, -0.7, 0, -0.3); g.addColorStop(0, R.belly); g.addColorStop(1, R.bellySh);
        ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 0.02; ctx.stroke();
        // the heart light (dim pink until it switches on, then glowing and beating)
        var hr = 0.088 * P.beat;
        heartShape(ctx, 0, -0.545, hr); ctx.fillStyle = mixHex(R.bellySh, '#E58AA6', 0.5); ctx.fill();
        ctx.lineWidth = 0.016; ctx.strokeStyle = hexA(R.line, 0.55); ctx.stroke();
        if (P.heart > 0) {
          ctx.globalCompositeOperation = 'lighter'; glowDot(pinkG, 0, -0.545, 0.3 * P.beat, 0.45 * P.heart); ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = P.heart;
          var hg = ctx.createRadialGradient(-0.03, -0.575, 0.005, 0, -0.545, hr * 1.25);
          hg.addColorStop(0, '#FFE3EE'); hg.addColorStop(0.3, '#FF6FA3'); hg.addColorStop(1, '#DC2668');
          heartShape(ctx, 0, -0.545, hr); ctx.fillStyle = hg; ctx.fill();
          ctx.globalAlpha = 1;
        }
        ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(-0.032, -0.574, 0.015, 0, TAU); ctx.fill();
        for (var i = 0; i < 3; i++) {
          ctx.beginPath(); ctx.arc(-0.085 + i * 0.085, -0.37, 0.022, 0, TAU); ctx.fillStyle = BTN[i]; ctx.fill();
          ctx.lineWidth = 0.012; ctx.strokeStyle = R.line; ctx.stroke();
        }
        ctx.fillStyle = R.deep;
        ctx.beginPath(); ctx.arc(-0.29, -0.43, 0.017, 0, TAU); ctx.arc(0.29, -0.43, 0.017, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(-0.29, -0.33, 0.017, 0, TAU); ctx.arc(0.29, -0.33, 0.017, 0, TAU); ctx.fill();
      }
      function ball(R, x, y, r) {
        var g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.08, x, y, r * 1.05);
        g.addColorStop(0, R.trimLt); g.addColorStop(0.55, R.trim); g.addColorStop(1, R.trimSh);
        ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = LW * 0.8; ctx.strokeStyle = R.line; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.ellipse(x - r * 0.35, y - r * 0.42, r * 0.28, r * 0.16, -0.6, 0, TAU); ctx.fill();
      }
      function armPart(R, side, Hd) {
        var sx = side * 0.37, sy = -0.62, hx = Hd[0], hy = Hd[1];
        var c1x = sx + side * 0.17, c1y = sy + 0.02, c2x = hx + (c1x - hx) * 0.25, c2y = hy + (c1y - hy) * 0.55;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.bezierCurveTo(c1x, c1y, c2x, c2y, hx, hy);
        ctx.strokeStyle = R.line; ctx.lineWidth = 0.118; ctx.stroke();
        ctx.strokeStyle = R.body; ctx.lineWidth = 0.062; ctx.stroke();
        // accordion rings along the bendy arm
        ctx.strokeStyle = R.deep; ctx.lineWidth = 0.014; ctx.beginPath();
        for (var j = 1; j < 7; j++) {
          var u = j / 7, m = 1 - u;
          var bx = m * m * m * sx + 3 * m * m * u * c1x + 3 * m * u * u * c2x + u * u * u * hx;
          var by = m * m * m * sy + 3 * m * m * u * c1y + 3 * m * u * u * c2y + u * u * u * hy;
          var dx = 3 * m * m * (c1x - sx) + 6 * m * u * (c2x - c1x) + 3 * u * u * (hx - c2x);
          var dy = 3 * m * m * (c1y - sy) + 6 * m * u * (c2y - c1y) + 3 * u * u * (hy - c2y);
          var dl = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / dl * 0.031, ny = dx / dl * 0.031;
          ctx.moveTo(bx - nx, by - ny); ctx.lineTo(bx + nx, by + ny);
        }
        ctx.stroke();
        // round hand with a little thumb
        var ang = Math.atan2(hy - c2y, hx - c2x);
        ball(R, hx + Math.cos(ang - side * 1.35) * 0.07, hy + Math.sin(ang - side * 1.35) * 0.07, 0.036);
        ball(R, hx, hy, 0.082);
        ball(R, sx, sy, 0.066);
      }
      function screenContent(R, P) {
        var x0 = -0.3, y0 = -1.35, w = 0.6, h = 0.42, cy = -1.14, i;
        var g = ctx.createLinearGradient(0, y0, 0, y0 + h); g.addColorStop(0, '#2A2E5A'); g.addColorStop(1, '#131530');
        ctx.fillStyle = g; ctx.fillRect(x0, y0, w, h);
        if (P.on < 1) {
          if (P.fizz > 0 && P.load <= 0) {          // static fizz
            for (i = 0; i < 36; i++) {
              ctx.fillStyle = 'rgba(220,235,255,' + (0.2 + Math.random() * 0.6).toFixed(2) + ')';
              ctx.fillRect(x0 - 0.05 + Math.random() * w, y0 + Math.random() * h, 0.02 + Math.random() * 0.12, 0.01 + Math.random() * 0.012);
            }
            ctx.fillStyle = 'rgba(200,230,255,.16)'; ctx.fillRect(x0, y0 + ((P.fizz * 2.4) % 1) * h - 0.03, w, 0.06);
          }
          if (P.load > 0) {                          // loading bar
            ctx.lineWidth = 0.016; ctx.strokeStyle = hexA(R.screenEdge, 0.95);
            ctx.beginPath(); rr(ctx, -0.17, cy - 0.032, 0.17, cy + 0.032, 0.032); ctx.stroke();
            var lw = 0.32 * easeInOut(P.load);
            if (lw > 0.02) { ctx.beginPath(); rr(ctx, -0.16, cy - 0.021, -0.16 + lw, cy + 0.021, 0.021); ctx.fillStyle = R.screen; ctx.fill(); }
            for (i = 0; i < 3; i++) {
              ctx.fillStyle = hexA(R.screen, Math.floor(P.load * 9) % 3 === i ? 0.95 : 0.3);
              ctx.beginPath(); ctx.arc(-0.04 + i * 0.04, cy + 0.085, 0.012, 0, TAU); ctx.fill();
            }
          }
        }
        if (P.on > 0) {                              // CRT power-on: a line, then the lit screen + face
          var e = P.on, hw = e < 0.35 ? 0.3 * easeOut(e / 0.35) : 0.3, hh = e < 0.35 ? 0.01 : 0.01 + 0.205 * easeOut((e - 0.35) / 0.65);
          ctx.save(); ctx.beginPath(); ctx.rect(-hw, cy - hh, hw * 2, hh * 2); ctx.clip();
          var sg = ctx.createRadialGradient(0, cy - 0.05, 0.03, 0, cy, 0.38);
          sg.addColorStop(0, '#FFFFFF'); sg.addColorStop(0.45, R.screen); sg.addColorStop(1, R.screenEdge);
          ctx.fillStyle = sg; ctx.fillRect(x0, y0, w, h);
          ctx.fillStyle = 'rgba(40,90,110,.06)';
          for (var yy = y0; yy < y0 + h; yy += 0.028) ctx.fillRect(x0, yy, w, 0.01);
          face(R, P);
          if (e < 1) { ctx.fillStyle = 'rgba(255,255,255,' + Math.pow(1 - e, 1.3).toFixed(3) + ')'; ctx.fillRect(x0, y0, w, h); }
          ctx.restore();
        }
      }
      function face(R, P) {
        var lx = P.lx * 0.03, ly = P.ly * 0.022, sd;
        ctx.fillStyle = R.cheek;
        ctx.beginPath(); ctx.ellipse(-0.2 + lx * 0.5, -1.062 + ly * 0.5, 0.052, 0.027, 0, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.ellipse(0.2 + lx * 0.5, -1.062 + ly * 0.5, 0.052, 0.027, 0, 0, TAU); ctx.fill();
        for (sd = -1; sd <= 1; sd += 2) {
          var ex = sd * 0.12 + lx, ey = -1.17 + ly;
          if (P.happy) {
            ctx.strokeStyle = R.ink; ctx.lineWidth = 0.03; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.arc(ex, ey + 0.04, 0.056, Math.PI + 0.45, TAU - 0.45); ctx.stroke();
            continue;
          }
          var o = P.blink;
          if (o < 0.2) {
            ctx.strokeStyle = R.ink; ctx.lineWidth = 0.026;
            ctx.beginPath(); ctx.moveTo(ex - 0.056, ey + 0.005); ctx.quadraticCurveTo(ex, ey + 0.04, ex + 0.056, ey + 0.005); ctx.stroke();
            continue;
          }
          var ry = 0.09 * o;
          var g = ctx.createRadialGradient(ex, ey + ry * 0.5, 0.01, ex, ey, 0.095);
          g.addColorStop(0, R.eyeLt); g.addColorStop(0.7, R.ink); g.addColorStop(1, R.ink);
          ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(ex, ey, 0.072, ry, 0, 0, TAU); ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath(); ctx.ellipse(ex - 0.022, ey - ry * 0.38, 0.027, 0.031 * o, -0.3, 0, TAU); ctx.fill();
          ctx.beginPath(); ctx.arc(ex + 0.027, ey + ry * 0.42, 0.012, 0, TAU); ctx.fill();
          sparkPath(ctx, ex + 0.03, ey - ry * 0.6, 0.013); ctx.fill();
        }
        var m = P.mouth, mx = lx * 0.6, my = -1.09 + ly * 0.6;
        ctx.strokeStyle = R.ink; ctx.lineWidth = 0.02; ctx.lineCap = 'round';
        if (m < 0.05) { ctx.beginPath(); ctx.arc(mx, my - 0.028, 0.045, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke(); }
        else {
          var mw = 0.05, md = 0.03 + 0.045 * m;
          ctx.beginPath(); ctx.moveTo(mx - mw, my); ctx.lineTo(mx + mw, my); ctx.quadraticCurveTo(mx, my + md * 2, mx - mw, my); ctx.closePath();
          ctx.fillStyle = '#5B1F3E'; ctx.fill();
          ctx.save(); ctx.clip(); ctx.fillStyle = '#FF8FB0'; ctx.beginPath(); ctx.ellipse(mx, my + md * 1.45, 0.032, 0.024, 0, 0, TAU); ctx.fill(); ctx.restore();
          ctx.lineWidth = 0.016; ctx.stroke();
        }
      }
      function headPart(R, P) {
        var sd, g;
        ctx.beginPath(); rr(ctx, -0.085, -0.9, 0.085, -0.76, 0.03); ctx.fillStyle = R.deep; ctx.fill(); ctx.lineWidth = 0.02; ctx.strokeStyle = R.line; ctx.stroke();
        ctx.strokeStyle = hexA(R.light, 0.5); ctx.lineWidth = 0.012; ctx.beginPath(); ctx.moveTo(-0.065, -0.825); ctx.lineTo(0.065, -0.825); ctx.stroke();
        for (sd = -1; sd <= 1; sd += 2) {               // ear bolts
          ctx.beginPath(); rr(ctx, Math.min(sd * 0.38, sd * 0.45), -1.17, Math.max(sd * 0.38, sd * 0.45), -1.11, 0.01);
          ctx.fillStyle = R.deep; ctx.fill(); ctx.lineWidth = 0.016; ctx.strokeStyle = R.line; ctx.stroke();
          ball(R, sd * 0.455, -1.14, 0.064);
          ctx.fillStyle = R.trimSh; ctx.beginPath(); ctx.arc(sd * 0.455, -1.14, 0.024, 0, TAU); ctx.fill();
        }
        ctx.beginPath(); rr(ctx, -0.4, -1.44, 0.4, -0.84, 0.19);
        g = ctx.createRadialGradient(-0.16, -1.34, 0.02, 0, -1.14, 0.56);
        g.addColorStop(0, R.light); g.addColorStop(0.45, R.body); g.addColorStop(1, R.shade);
        ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = LW; ctx.strokeStyle = R.line; ctx.stroke();
        ctx.fillStyle = R.deep;
        ctx.beginPath(); ctx.arc(-0.05, -0.872, 0.011, 0, TAU); ctx.arc(0, -0.872, 0.011, 0, TAU); ctx.arc(0.05, -0.872, 0.011, 0, TAU); ctx.fill();
        ctx.beginPath(); rr(ctx, -0.325, -1.378, 0.325, -0.9, 0.13); ctx.fillStyle = R.bezel; ctx.fill();
        ctx.save(); ctx.beginPath(); rr(ctx, -0.296, -1.348, 0.296, -0.93, 0.11); ctx.clip();
        screenContent(R, P);
        ctx.fillStyle = 'rgba(255,255,255,.14)';
        ctx.beginPath(); ctx.moveTo(-0.3, -1.35); ctx.lineTo(-0.08, -1.35); ctx.lineTo(-0.3, -1.1); ctx.closePath(); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 0.012;
        ctx.beginPath(); ctx.arc(-0.185, -1.237, 0.09, Math.PI * 1.05, Math.PI * 1.45); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(-0.25, -1.405, 0.075, 0.021, -0.25, 0, TAU); ctx.fill();
      }
      function antennaPart(R, P) {
        var tx = P.wob * 0.07, ty = -1.6, L = P.bulb;
        ctx.beginPath(); ctx.moveTo(0, -1.45); ctx.quadraticCurveTo(-P.wob * 0.02, -1.53, tx, ty);
        ctx.strokeStyle = R.line; ctx.lineWidth = 0.05; ctx.stroke(); ctx.strokeStyle = R.deep; ctx.lineWidth = 0.024; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0, -1.443, 0.07, 0.042, 0, Math.PI, TAU); ctx.closePath();
        ctx.fillStyle = R.trim; ctx.fill(); ctx.lineWidth = 0.02; ctx.strokeStyle = R.line; ctx.stroke();
        var bx = tx, by = ty - 0.045, br = 0.06;
        if (L > 0) { ctx.globalCompositeOperation = 'lighter'; glowDot(warmG, bx, by, 0.21, 0.95 * L); ctx.globalCompositeOperation = 'source-over'; }
        var g = ctx.createRadialGradient(bx - 0.02, by - 0.022, 0.005, bx, by, br);
        g.addColorStop(0, mixHex('#FFFBEA', '#FFFFFF', L)); g.addColorStop(0.5, mixHex('#EFE3B4', '#FFE45C', L)); g.addColorStop(1, mixHex('#C2B286', '#FFA92A', L));
        ctx.beginPath(); ctx.arc(bx, by, br, 0, TAU); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 0.018; ctx.strokeStyle = R.line; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(bx - 0.02, by - 0.022, 0.014, 0, TAU); ctx.fill();
      }
      function partXf(q, D) {
        if (q.ox || q.oy || q.rot) { ctx.translate(D.cx + q.ox, D.cy + q.oy); ctx.rotate(q.rot); ctx.translate(-D.cx, -D.cy); }
      }
      function drawRobot(R, X, Y, K, P) {
        var pp = P.parts, i;
        ctx.save(); ctx.translate(X, Y); ctx.scale(K, K);
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        if (P.shadow > 0) {
          ctx.fillStyle = 'rgba(25,10,5,' + (0.38 * P.shadow).toFixed(3) + ')';
          ctx.beginPath(); ctx.ellipse(0, 0.012, 0.5 + P.up * 0.6, 0.06, 0, 0, TAU); ctx.fill();
        }
        for (i = 0; i < 2; i++) if (pp[i].vis) { ctx.save(); partXf(pp[i], PARTS[i]); wheel(R, PARTS[i].cx, -0.11, 0.11, P.wrot); ctx.restore(); }
        ctx.save();
        ctx.translate(0, P.up - 0.2); ctx.rotate(P.sway); ctx.scale(1 + (1 - P.sq) * 0.6, P.sq); ctx.translate(0, 0.2);
        if (pp[2].vis) { ctx.save(); partXf(pp[2], PARTS[2]); bodyPart(R, P); ctx.restore(); }
        if (pp[3].vis) { ctx.save(); partXf(pp[3], PARTS[3]); armPart(R, -1, P.hl); ctx.restore(); }
        if (pp[4].vis) { ctx.save(); partXf(pp[4], PARTS[4]); armPart(R, 1, P.hr); ctx.restore(); }
        ctx.translate(0, -0.84); ctx.rotate(P.tilt); ctx.translate(0, 0.84);
        if (pp[5].vis) { ctx.save(); partXf(pp[5], PARTS[5]); headPart(R, P); ctx.restore(); }
        if (pp[6].vis) { ctx.save(); partXf(pp[6], PARTS[6]); antennaPart(R, P); ctx.restore(); }
        ctx.restore();
        ctx.restore();
      }
      function mkPose() {
        var p = { parts: [], up: 0, sway: 0, sq: 1, tilt: 0, hl: [HAND_L[0], HAND_L[1]], hr: [HAND_R[0], HAND_R[1]], wrot: 0,
                  fizz: 0, load: 0, on: 0, lx: 0, ly: 0, blink: 1, happy: false, mouth: 0, heart: 0, beat: 1, bulb: 0, wob: 0, shadow: 0 };
        for (var i = 0; i < 7; i++) p.parts.push({ vis: true, ox: 0, oy: 0, rot: 0 });
        return p;
      }
      var MP = mkPose(), BP = mkPose();

      function blinkAt(t, at) { var q = (t - at) / 190; return q > 0 && q < 1 ? Math.abs(Math.cos(q * Math.PI)) : 1; }

      // ─── poses ───
      function poseMain(t) {
        var P = MP, i, F, q, e, k1, tau;
        for (i = 0; i < 7; i++) {
          F = FL[i]; q = P.parts[i];
          q.vis = t >= F.t0;
          e = clamp01((t - F.t0) / (F.t1 - F.t0)); k1 = 1 - e;
          q.ox = F.sx * k1 * k1 * k1; q.oy = F.sy * k1 * k1 - 4 * F.h * e * k1; q.rot = F.spin * k1 * k1;
        }
        var sq = 0;
        for (i = 2; i < 7; i++) { tau = t - FL[i].t1; if (tau > 0 && tau < 520) sq += 0.075 * Math.exp(-tau / 110) * Math.cos(tau * 0.028); }
        P.sq = 1 - sq;
        P.shadow = clamp01((t - FL[0].t1 + 100) / 200);
        P.fizz = t >= ms(T.fizz[0]) && t < ms(T.load[0]) ? prog(t, T.fizz) : 0;
        P.load = t >= ms(T.load[0]) ? prog(t, T.load) : 0;
        P.on = prog(t, T.crt);
        // dance (super: a first dance, a pause to build the buddy, then the duet)
        var tD = ms(T.dance), da = smooth((t - tD) / 260);
        if (isSuper) da *= 1 - smooth((t - ms(T.danceEnd)) / 260);
        var d2 = isSuper ? smooth((t - ms(T.dance2)) / 260) : 0, D = Math.max(da, d2);
        var ph = Math.PI * (t - (d2 > 0 ? ms(T.dance2) : tD)) / BEAT, sn = Math.sin(ph);
        P.up = -0.06 * D * Math.abs(sn) - (P.on > 0 ? 0.01 * (1 - D) * (1 + Math.sin(t * 0.004)) : 0);
        P.sway = 0.085 * D * sn;
        P.tilt = -0.1 * D * Math.sin(ph + 0.6);
        var sL = Math.max(0, sn) * D, sR = Math.max(0, -sn) * D;
        P.hl[0] = lerp(HAND_L[0], -0.68, sL); P.hl[1] = lerp(HAND_L[1], -0.84, sL);
        P.hr[0] = lerp(HAND_R[0], 0.68, sR); P.hr[1] = lerp(HAND_R[1], -0.84, sR);
        // wave hello with the right hand
        var wq = prog(t, T.wave), raise = smooth(wq / 0.22) * (1 - smooth((wq - 0.78) / 0.22));
        if (raise > 0) {
          P.hr[0] = lerp(P.hr[0], 0.64 + 0.075 * Math.sin(wq * TAU * 3.5), raise);
          P.hr[1] = lerp(P.hr[1], -0.98 + 0.02 * Math.cos(wq * TAU * 3.5), raise);
          P.tilt += 0.07 * raise;
        }
        // super: points at the spare parts while it builds the buddy
        var pq = 0;
        if (isSuper) {
          pq = smooth(prog(t, [T.point[0], T.point[0] + 0.03])) * (1 - smooth(prog(t, [T.point[1] - 0.03, T.point[1]])));
          if (pq > 0) {
            P.hr[0] = lerp(P.hr[0], 0.84 + 0.02 * Math.sin(t * 0.02), pq); P.hr[1] = lerp(P.hr[1], -0.56, pq);
            P.tilt += 0.08 * pq;
          }
        }
        P.wrot = P.sway * 2.6;
        tau = t - FL[6].t1;
        P.wob = (tau > 0 ? 0.9 * Math.exp(-tau / 260) * Math.sin(tau * 0.03) : 0) - P.sway * 2.2;
        P.blink = Math.min(blinkAt(t, ms(T.crt[1]) + 260), blinkAt(t, dur * 0.93));
        P.happy = t > ms(T.happy[0]) && t < ms(T.happy[1]);
        var h0 = ms(T.holo[0]), lk = smooth((t - h0) / 160) * (1 - smooth((t - h0 - 700) / 220));
        P.lx = 0.9 * lk; P.ly = -0.5 * lk + 0.15 * (1 - lk);
        P.mouth = Math.max(D * (0.5 + 0.5 * Math.sin(ph * 2)), raise * 0.6);
        if (isSuper) {
          var lp = smooth(prog(t, [T.point[0] - 0.01, T.point[0] + 0.02]));
          if (lp > 0) { P.lx = lerp(P.lx, 1, lp); P.ly = lerp(P.ly, t < ms(T.bcrt[0]) ? 0.7 : 0.15, lp); }
          var oh = t - ms(T.bcrt[0]);
          if (oh > 0 && oh < 650) P.mouth = Math.max(P.mouth, 0.8 * Math.sin(Math.PI * oh / 650));
        }
        P.heart = clamp01((t - ms(T.heart)) / 260);
        P.beat = 1 + 0.2 * heartPulse(t, ms(T.heart));
        P.bulb = clamp01((t - ms(T.bulb)) / 120);
      }
      function poseBud(t) {
        var P = BP, i, F, q, e, ee, Q, tau;
        P.sq = 1; P.up = 0; P.sway = 0; P.tilt = 0; P.wrot = 0;
        P.hl[0] = HAND_L[0]; P.hl[1] = HAND_L[1]; P.hr[0] = HAND_R[0]; P.hr[1] = HAND_R[1];
        P.fizz = P.load = P.on = P.heart = P.bulb = P.wob = P.mouth = P.lx = P.ly = P.shadow = 0; P.beat = 1; P.happy = false; P.blink = 1;
        for (i = 0; i < 7; i++) {
          q = P.parts[i]; q.vis = true;
          if (!isSuper) { Q = PILE[PARTS[i].id]; q.ox = Q.ox; q.oy = Q.oy; q.rot = Q.rot; continue; }
          F = BFL[i]; e = clamp01((t - F.t0) / (F.t1 - F.t0)); ee = easeInOut(e);
          q.ox = F.ox * (1 - ee);
          q.oy = F.oy * (1 - ee) - (F.wheel ? 0 : 4 * 0.42 * e * (1 - e));
          q.rot = F.wheel ? (q.ox - F.ox) / 0.11 : F.rot * (1 - ee) + (F.flip ? -TAU * ee : 0);
        }
        if (!isSuper) return;
        var sq = 0;
        for (i = 2; i < 7; i++) { tau = t - BFL[i].t1; if (tau > 0 && tau < 520) sq += 0.09 * Math.exp(-tau / 100) * Math.cos(tau * 0.03); }
        P.sq = 1 - sq;
        P.shadow = clamp01((t - BFL[2].t1 + 100) / 200);
        P.fizz = t >= ms(T.bfizz[0]) && t < ms(T.bload[0]) ? prog(t, T.bfizz) : 0;
        P.load = t >= ms(T.bload[0]) ? prog(t, T.bload) : 0;
        P.on = prog(t, T.bcrt);
        var d2 = smooth((t - ms(T.dance2)) / 260), ph = Math.PI * (t - ms(T.dance2)) / BEAT, sn = Math.sin(ph);
        P.up = -0.11 * d2 * Math.abs(sn);
        P.sway = -0.1 * d2 * sn;
        P.tilt = 0.12 * d2 * Math.sin(ph + 0.6);
        var sL = Math.max(0, -sn) * d2, sR = Math.max(0, sn) * d2;
        P.hl[0] = lerp(HAND_L[0], -0.68, sL); P.hl[1] = lerp(HAND_L[1], -0.86, sL);
        P.hr[0] = lerp(HAND_R[0], 0.68, sR); P.hr[1] = lerp(HAND_R[1], -0.86, sR);
        var wq = prog(t, T.bwave), raise = smooth(wq / 0.25) * (1 - smooth((wq - 0.75) / 0.25));
        if (raise > 0) {
          P.hl[0] = lerp(P.hl[0], -0.64 - 0.08 * Math.sin(wq * TAU * 3), raise);
          P.hl[1] = lerp(P.hl[1], -1.0, raise);
          P.tilt -= 0.09 * raise;
          P.up -= 0.08 * Math.abs(Math.sin(wq * TAU * 1.5)) * raise;      // little excited hops
        }
        P.wrot = P.sway * 2.6;
        tau = t - BFL[6].t1;
        P.wob = (tau > 0 ? 0.9 * Math.exp(-tau / 240) * Math.sin(tau * 0.032) : 0) - P.sway * 2.2;
        P.blink = blinkAt(t, ms(T.bcrt[1]) + 200);
        P.happy = t > ms(T.happy[0]) && t < ms(T.happy[1]);
        P.lx = -1; P.ly = 0.1;
        P.mouth = Math.max(d2 * (0.5 + 0.5 * Math.sin(ph * 2 + 1)), raise * 0.7);
        P.heart = clamp01((t - ms(T.bheart)) / 260);
        P.beat = 1 + 0.2 * heartPulse(t, ms(T.bheart));
        P.bulb = clamp01((t - ms(T.bbulb)) / 120);
      }
      // world positions of the chest heart and the antenna bulb (through bounce / sway / squash)
      function chest(P, X, K, out) {
        var yv = 0.345 * P.sq;
        out[0] = X + K * s * yv * Math.sin(P.sway);
        out[1] = Lx.gy + K * s * (P.up - 0.2 - yv * Math.cos(P.sway));
      }
      function bulbPos(P, X, K, out) {
        var yv = 1.445 * P.sq;
        out[0] = X + K * s * (yv * Math.sin(P.sway) + P.wob * 0.07);
        out[1] = Lx.gy + K * s * (P.up - 0.2 - yv * Math.cos(P.sway));
      }

      // ─── effects ───
      function clickSpark(x, y, q, k) {
        var r0 = (0.05 + 0.12 * easeOut(q)) * k * s, r1 = r0 + 0.08 * (1 - q) * k * s, a = 1 - q;
        glowDot(warmG, x, y, 0.26 * k * s * (1 - q * 0.5), 0.7 * a);
        ctx.lineWidth = Math.max(1, 0.018 * k * s * (1 - q * 0.5)); ctx.lineCap = 'round';
        for (var i = 0; i < 8; i++) {
          var an = i / 8 * TAU + 0.2;
          ctx.strokeStyle = hexA(i % 2 ? accent : '#FFFFFF', a);
          ctx.beginPath(); ctx.moveTo(x + Math.cos(an) * r0, y + Math.sin(an) * r0); ctx.lineTo(x + Math.cos(an) * r1, y + Math.sin(an) * r1); ctx.stroke();
        }
        ctx.fillStyle = hexA('#FFFFFF', a);
        sparkPath(ctx, x, y, 0.11 * k * s * easeOutBack(Math.min(1, q * 4)) * (1 - q)); ctx.fill();
      }
      var BPOS = [0, 0];
      function bulbFlash(P, X, K, tau) {
        if (tau <= 0 || tau >= 520) return;
        var q = tau / 520, a = 1 - q;
        bulbPos(P, X, K, BPOS);
        glowDot(warmG, BPOS[0], BPOS[1], 0.34 * K * s * (1 - q * 0.4), 0.95 * a);
        for (var i = 0; i < 6; i++) {                // a ring of little sparkles popping outward
          var an = i / 6 * TAU + 0.5, rr0 = (0.1 + 0.13 * easeOut(q)) * K * s;
          ctx.fillStyle = hexA(i % 2 ? accent : '#FFFFFF', a);
          sparkPath(ctx, BPOS[0] + Math.cos(an) * rr0, BPOS[1] + Math.sin(an) * rr0, 0.045 * K * s * (1 - q * 0.6)); ctx.fill();
        }
        ctx.fillStyle = hexA('#FFFFFF', a);
        sparkPath(ctx, BPOS[0], BPOS[1], 0.16 * K * s * easeOutBack(Math.min(1, q * 3)) * (1 - q)); ctx.fill();
      }
      function drawHolo(x, y, r, a, t, src, pass) {
        if (a <= 0 || r <= 1) return;
        var j, k;
        ctx.globalCompositeOperation = 'lighter';
        if (pass) for (j = 0; j < src.length; j++) glowDot(cyanG, src[j][0], src[j][1], 0.11 * s, 0.85 * a);
        if (!pass) for (j = 0; j < src.length; j++) {
          var fx = src[j][0], fy = src[j][1], dx = x - fx, dy = y - fy, dl = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / dl, ny = dx / dl;
          var g = ctx.createLinearGradient(fx, fy, x, y);
          g.addColorStop(0, hexA(holoRim, 0.5 * a)); g.addColorStop(1, hexA(holoRim, 0.07 * a));
          ctx.fillStyle = g; ctx.beginPath();
          ctx.moveTo(fx + nx * 0.025 * s, fy + ny * 0.025 * s); ctx.lineTo(x + nx * r * 0.8, y + ny * r * 0.8);
          ctx.lineTo(x - nx * r * 0.8, y - ny * r * 0.8); ctx.lineTo(fx - nx * 0.025 * s, fy - ny * 0.025 * s); ctx.closePath(); ctx.fill();
          for (k = 0; k < 4; k++) { var u = (t * 0.0011 + k / 4) % 1; glowDot(cyanG, lerp(fx, x, u), lerp(fy, y, u), 0.06 * s, 0.7 * a * (1 - u)); }
        }
        if (!pass) { ctx.globalCompositeOperation = 'source-over'; return; }
        glowDot(pinkG, x, y, r * 2.0, 0.55 * a);
        ctx.globalCompositeOperation = 'source-over';
        var sx = 0.8 + 0.2 * Math.cos(t * 0.0032);
        ctx.save(); ctx.translate(x, y); ctx.scale(sx, 1); ctx.globalAlpha = Math.min(1, a);
        heartShape(ctx, 0, 0, r);
        var hg = ctx.createLinearGradient(0, -r, 0, r);
        hg.addColorStop(0, hexA(mixHex(holoCol, '#FFFFFF', 0.5), 0.8)); hg.addColorStop(1, hexA(holoCol, 0.55));
        ctx.fillStyle = hg; ctx.fill();
        ctx.save(); ctx.clip();
        ctx.fillStyle = 'rgba(255,255,255,.22)';
        var st = r * 0.17, off = (t * 0.03) % st;
        for (var yy = -r * 1.1 - off; yy < r; yy += st) ctx.fillRect(-r * 1.4, yy, r * 2.8, st * 0.32);
        ctx.restore();
        ctx.lineWidth = Math.max(2, r * 0.08); ctx.strokeStyle = hexA(holoRim, 0.85); ctx.stroke();
        ctx.lineWidth = Math.max(1, r * 0.028); ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.65)'; ctx.beginPath(); ctx.ellipse(-r * 0.43, -r * 0.4, r * 0.15, r * 0.08, -0.6, 0, TAU); ctx.fill();
        ctx.restore();
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'lighter';
        for (j = 0; j < 6; j++) {
          var ga = t * 0.002 + j * TAU / 6, gr = r * 1.42;
          ctx.fillStyle = hexA(j % 2 ? '#FFFFFF' : holoRim, a * (0.5 + 0.5 * Math.sin(t * 0.012 + j * 2)));
          sparkPath(ctx, x + Math.cos(ga) * gr * sx, y + Math.sin(ga) * gr * 0.82, r * 0.13); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
      }
      function drawNote(x, y, sz, col, a, rot, dbl) {
        if (a <= 0 || sz <= 0) return;
        ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
        ctx.globalCompositeOperation = 'lighter'; glowDot(warmG, sz * 0.2, -sz * 0.6, sz * 1.9, 0.28 * a); ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = a; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath();
        if (dbl) {
          ctx.ellipse(-sz * 0.45, 0, sz * 0.42, sz * 0.3, -0.4, 0, TAU);
          ctx.moveTo(sz * 0.97, -sz * 0.25); ctx.ellipse(sz * 0.55, -sz * 0.25, sz * 0.42, sz * 0.3, -0.4, 0, TAU);
        } else ctx.ellipse(0, 0, sz * 0.5, sz * 0.36, -0.4, 0, TAU);
        ctx.lineWidth = sz * 0.18; ctx.strokeStyle = 'rgba(30,16,40,.55)'; ctx.stroke();
        ctx.fillStyle = col; ctx.fill();
        ctx.strokeStyle = col; ctx.lineWidth = sz * 0.15; ctx.beginPath();
        if (dbl) {
          ctx.moveTo(-sz * 0.08, -sz * 0.1); ctx.lineTo(-sz * 0.08, -sz * 1.35);
          ctx.moveTo(sz * 0.92, -sz * 0.35); ctx.lineTo(sz * 0.92, -sz * 1.6); ctx.stroke();
          ctx.lineWidth = sz * 0.26; ctx.beginPath(); ctx.moveTo(-sz * 0.08, -sz * 1.3); ctx.lineTo(sz * 0.92, -sz * 1.55); ctx.stroke();
        } else {
          ctx.moveTo(sz * 0.44, -sz * 0.12); ctx.lineTo(sz * 0.44, -sz * 1.45);
          ctx.quadraticCurveTo(sz * 1.05, -sz * 1.15, sz * 0.9, -sz * 0.6); ctx.stroke();
        }
        ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(-sz * 0.15 - (dbl ? sz * 0.3 : 0), -sz * 0.1, sz * 0.15, sz * 0.08, -0.4, 0, TAU); ctx.fill();
        ctx.globalAlpha = 1; ctx.restore();
      }

      var CH = [0, 0], CH2 = [0, 0], SRC1 = [CH], SRC2 = [CH, CH2], HS1 = { x: 0, y: 0, r: 0, a: 0 }, HS2 = { r: 0, a: 0 };
      var raf = 0, killed = false, t0 = performance.now();
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280), i, k;
        cv.style.opacity = Math.min(clamp01(t / 200), gFade).toFixed(3);
        ctx.clearRect(0, 0, W, H);

        // 1. the wall: window, pegboard, lamp — plus slowly turning gears and twinkling stars
        ctx.drawImage(back, 0, 0, W, H);
        for (i = 0; i < Lx.gears.length; i++) {
          var G = Lx.gears[i], gsp = gearSpr[i], gs = gsp.width / DPR;
          ctx.save(); ctx.translate(G.x, G.y); ctx.rotate(G.a0 + G.w * t); ctx.drawImage(gsp, -gs / 2, -gs / 2, gs, gs); ctx.restore();
          ctx.fillStyle = '#C9D2E6'; ctx.beginPath(); ctx.arc(G.x, G.y, Math.max(1.5, G.r * 0.1), 0, TAU); ctx.fill();
        }
        if (Lx.win) for (i = 0; i < twk.length; i++) {
          var tw = twk[i], tk = Math.pow(0.5 + 0.5 * Math.sin(t * 0.001 * tw.sp + tw.ph), 3);
          ctx.fillStyle = 'rgba(255,255,240,' + (0.9 * tk).toFixed(3) + ')';
          sparkPath(ctx, lerp(Lx.wx0, Lx.wx1, tw.fx), lerp(Lx.wy0, Lx.wy1, tw.fy), (0.01 + 0.02 * tk) * s); ctx.fill();
        }

        // 2. the desk, and the lamp clicking on (a little flicker) with dust motes in its beam
        ctx.drawImage(desk, 0, 0, W, H);
        var lq = prog(t, T.lamp), coneA = clamp01(lq * 2.2) * (lq > 0.3 && lq < 0.45 ? 0.3 : 1);
        if (coneA > 0) {
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = coneA; ctx.drawImage(cone, 0, 0, W, H); ctx.globalAlpha = 1;
          glowDot(warmG, Lx.lox, Lx.loy, 0.42 * s, 0.85 * coneA);
          for (i = 0; i < motes.length; i++) {
            var M = motes[i], mu = M.u + 0.04 * Math.sin(t * 0.0006 * M.sp + M.ph), mv = M.v + 0.15 * Math.sin(t * 0.0009 * M.sp + M.ph * 2);
            var ax = lerp(Lx.lox, Lx.rx + 0.15 * s, mu), ay = lerp(Lx.loy, Lx.gy - 0.05 * s, mu), hw = lerp(0.12, 0.7, mu) * s * 0.8;
            var ma = coneA * (0.25 + 0.45 * Math.pow(0.5 + 0.5 * Math.sin(t * 0.003 * M.sp + M.ph), 2));
            ctx.fillStyle = 'rgba(255,240,205,' + ma.toFixed(3) + ')';
            ctx.beginPath(); ctx.arc(ax - Lx.ldy * mv * hw, ay + Lx.ldx * mv * hw, 0.9 * unit + 0.6, 0, TAU); ctx.fill();
          }
          ctx.globalCompositeOperation = 'source-over';
          ctx.save(); ctx.translate(Lx.lhx, Lx.lhy); ctx.rotate(Math.atan2(Lx.ldy, Lx.ldx)); ctx.globalAlpha = coneA;
          ctx.fillStyle = '#FFF6D8'; ctx.beginPath(); ctx.ellipse(0.15 * s, 0, 0.034 * s, 0.17 * s, 0, 0, TAU); ctx.fill();
          ctx.globalAlpha = 1; ctx.restore();
        }

        // 3. the hologram heart projected from the chest (super: it retracts, then a big one rises from both chests)
        poseBud(t); poseMain(t);
        chest(MP, Lx.rx, 1, CH); chest(BP, Lx.bx, Lx.bk, CH2);
        var hq = prog(t, T.holo), H1 = 0, H2 = 0;
        if (hq > 0) {
          var hoff = isSuper ? easeInOut(prog(t, T.holoOff)) : 0;
          if (hoff < 1) {
            HS1.a = (hq < 1 ? Math.min(1, hq * 3) * ((hq * 12 | 0) % 2 ? 0.55 : 1) : 1) * (0.9 + 0.1 * Math.sin(t * 0.031)) * (1 - hoff * 0.6);
            HS1.r = Lx.hr * easeOutBack(hq) * (1 + 0.07 * heartPulse(t, ms(T.heart))) * (1 - hoff);
            HS1.x = lerp(Lx.hx, CH[0], hoff); HS1.y = lerp(Lx.hy, CH[1], hoff); H1 = 1;
          }
        }
        var h2 = isSuper ? prog(t, T.holo2) : 0;
        if (h2 > 0) {
          HS2.a = (h2 < 1 ? Math.min(1, h2 * 3) * ((h2 * 12 | 0) % 2 ? 0.55 : 1) : 1) * (0.9 + 0.1 * Math.sin(t * 0.031));
          HS2.r = Lx.h2r * easeOutBack(h2) * (1 + 0.08 * heartPulse(t, ms(T.heart))); H2 = 1;
        }
        if (H1) drawHolo(HS1.x, HS1.y, HS1.r, HS1.a, t, SRC1, 0);
        if (H2) drawHolo(Lx.h2x, Lx.h2y, HS2.r, HS2.a, t, SRC2, 0);

        // 4. the spare parts on the desk (super: they hop together into the little buddy), and the robot
        drawRobot(BUD, Lx.bx, Lx.gy, s * Lx.bk, BP);
        drawRobot(MAIN, Lx.rx, Lx.gy, s, MP);

        // 5. click sparks at every joint, the antenna bulbs switching on
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < clicks.length; i++) {
          var C = clicks[i], cq = (t - C.t) / 380;
          if (cq <= 0 || cq >= 1) continue;
          var ck = C.rob ? Lx.bk : 1;
          clickSpark((C.rob ? Lx.bx : Lx.rx) + C.x * s * ck, Lx.gy + C.y * s * ck, cq, ck);
        }
        bulbFlash(MP, Lx.rx, 1, t - ms(T.bulb));
        if (isSuper) bulbFlash(BP, Lx.bx, Lx.bk, t - ms(T.bbulb));
        ctx.globalCompositeOperation = 'source-over';

        // 6. super: magic sparkles from the pointing hand to each part as it hops into place
        if (isSuper) {
          var zhx = Lx.rx + MP.hr[0] * s, zhy = Lx.gy + (MP.hr[1] + MP.up) * s;
          ctx.globalCompositeOperation = 'lighter';
          for (i = 0; i < BFL.length; i++) {
            var BF = BFL[i], zq = (t - BF.t0 + 140) / (BF.t1 - BF.t0 + 140);
            if (zq <= 0 || zq >= 1) continue;
            var bq = BP.parts[i], zpx = Lx.bx + (PARTS[i].cx + bq.ox) * s * Lx.bk, zpy = Lx.gy + (PARTS[i].cy + bq.oy) * s * Lx.bk;
            var zA = Math.sin(Math.PI * zq);
            for (k = 0; k < 7; k++) {
              var zu = (k / 7 + t * 0.0025) % 1, zx = lerp(zhx, zpx, zu), zy = lerp(zhy, zpy, zu) - Math.sin(Math.PI * zu) * 0.18 * s;
              ctx.fillStyle = hexA(k % 2 ? accent : '#FFFFFF', zA * (0.4 + 0.6 * Math.sin(Math.PI * zu)));
              sparkPath(ctx, zx, zy, (0.025 + 0.015 * Math.sin(t * 0.02 + k)) * s); ctx.fill();
            }
            glowDot(warmG, zpx, zpy, 0.32 * s * Lx.bk, 0.55 * zA);
          }
          ctx.globalCompositeOperation = 'source-over';
        }

        // 7. the hologram hearts (their beams were drawn behind the robots)
        if (H1) drawHolo(HS1.x, HS1.y, HS1.r, HS1.a, t, SRC1, 1);
        if (H2) drawHolo(Lx.h2x, Lx.h2y, HS2.r, HS2.a, t, SRC2, 1);

        // 8. beep-boop music notes
        for (i = 0; i < notes.length; i++) {
          var N = notes[i], nq = (t - N.t0) / 1000;
          if (nq <= 0 || nq >= 1) continue;
          var NK = N.rob ? Lx.bk : 1;
          var nx = (N.rob ? Lx.bx : Lx.rx) + N.side * (0.46 + 0.2 * nq * N.dr) * NK * s + Math.sin(nq * 7 + N.wob) * 0.04 * s;
          var ny = Lx.gy - 1.36 * NK * s - easeOut(nq) * 0.42 * s;
          var na = Math.min(1, nq * 6) * (1 - smooth((nq - 0.6) / 0.4));
          drawNote(nx, ny, 0.095 * s * (N.rob ? 0.85 : 1) * easeOutBack(Math.min(1, nq * 4)), N.col, na, Math.sin(nq * 6 + N.wob) * 0.3, N.dbl);
        }

        // 9. super: confetti + little hearts fired from both antennas
        if (isSuper) {
          for (i = 0; i < T.bursts.length; i++) for (k = 0; k < 2; k++) {
            var bt = (t - ms(T.bursts[i]) - k * 70) / 320;
            if (bt <= 0 || bt >= 1) continue;
            bulbPos(k ? BP : MP, k ? Lx.bx : Lx.rx, k ? Lx.bk : 1, BPOS);
            ctx.globalCompositeOperation = 'lighter';
            glowDot(warmG, BPOS[0], BPOS[1], 0.3 * s * (k ? Lx.bk : 1), 0.9 * (1 - bt));
            ctx.globalCompositeOperation = 'source-over';
          }
          for (i = 0; i < conf.length; i++) {
            var P2 = conf[i], ct = (t - P2.t0) / 1000;
            if (ct <= 0 || ct > 1.4) continue;
            var CK = P2.rob ? Lx.bk : 1;
            var cxp = (P2.rob ? Lx.bx : Lx.rx) + P2.vx * s * ct + Math.sin(ct * 5 + P2.ph) * 0.03 * s;
            var cyp = Lx.gy - 1.69 * CK * s + (P2.vy * ct + 0.5 * P2.g * ct * ct) * s;
            var ca = Math.min(1, ct * 8) * (1 - smooth((ct - 0.9) / 0.5));
            if (ca <= 0) continue;
            ctx.globalAlpha = ca; ctx.fillStyle = P2.col;
            if (P2.heart) {
              heartShape(ctx, cxp, cyp, 0.05 * s); ctx.fill();
              ctx.fillStyle = 'rgba(255,255,255,.65)'; ctx.beginPath(); ctx.arc(cxp - 0.016 * s, cyp - 0.016 * s, 0.009 * s, 0, TAU); ctx.fill();
            } else {
              ctx.save(); ctx.translate(cxp, cyp); ctx.rotate(P2.spin * ct); ctx.scale(1, Math.cos(ct * 9 + P2.ph));
              if (P2.circ) { ctx.beginPath(); ctx.arc(0, 0, P2.sz * s * 0.6, 0, TAU); ctx.fill(); }
              else ctx.fillRect(-P2.sz * s, -P2.sz * s * 0.45, P2.sz * s * 2, P2.sz * s * 0.9);
              ctx.restore();
            }
            ctx.globalAlpha = 1;
          }
        }

        // 10. praise + points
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
        back.width = back.height = 0; desk.width = desk.height = 0; cone.width = cone.height = 0;
        for (var i = 0; i < gearSpr.length; i++) gearSpr[i].width = gearSpr[i].height = 0;
        gearSpr = []; warmG = pinkG = cyanG = null;
      };
    }
  });
})();
