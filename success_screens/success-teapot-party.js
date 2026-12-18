/* success-teapot-party.js — מסך הצלחה: מְסִבַּת תֵּה 🫖
   מסיבת תה קטנה וחמימה בלילה: שולחן עגול עם מפת תחרה ורודה-לבנה (קפלים רכים,
   שוליים מסולסלים עם חורי תחרה ומפית תחרה במרכז), מעליו שרשרת דגלוני פסטל עם
   נורות זעירות מנצנצות. מאחורי השולחן יושבים דובון צמרירי (עניבת פרפר, תפרים
   על הבטן) וארנבונת קטיפה (אוזן אחת עומדת ואחת מקופלת, פרח על האוזן, טלאי לב),
   ולפני כל אחד ספל פרחוני על צלוחית. קומקום עגול ופרחוני עם פרצוף חמוד מרחף
   פנימה, נוטה ומוזג תה בקשת מבריקה לספל של הדובון, מסתובב ומוזג גם לספל של
   הארנבונת (שניהם עוקבים אחריו בעיניים); קוביות סוכר קופצות מהקערית ונוחתות
   בתה ב"פְּלוֹפּ" עם התזות קטנות; האדים עולים ומתסלסלים ללבבות; ושני החברים
   מרימים את הספלים ומשיקים — "דִּינְג!" — הבזק נצנוצים, לבבות קטנים, עיניים
   צוחקות ויד שנייה מורמת בשמחה.
   בסופר: אחרי ההשקה הם מניחים את הספלים, ומגדל עוגות בן שלוש קומות עם מקרונים
   בצבעי פסטל ותותים קופץ קומה אחר קומה באמצע השולחן (והחברים מקבלים עיני
   כוכבים), הקומקום עושה קפיצה שמחה קטנה ומפריח לבבות מהזרבובית, ועלי כותרת
   ולבבות מסתחררים סביב השולחן.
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
  function easeIn(x) { x = clamp01(x); return x * x * x; }
  function easeInOut(x) { x = clamp01(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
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
  function sparkPath(ctx, x, y, r) {
    ctx.beginPath(); ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r);
    ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.closePath();
  }
  function heartShape(ctx, x, y, r) {          // small filled heart, point down, centred on (x,y)
    ctx.beginPath();
    ctx.moveTo(x, y + r * 0.9);
    ctx.bezierCurveTo(x - r * 1.25, y + r * 0.05, x - r * 0.75, y - r * 1.05, x, y - r * 0.45);
    ctx.bezierCurveTo(x + r * 0.75, y - r * 1.05, x + r * 1.25, y + r * 0.05, x, y + r * 0.9);
    ctx.closePath();
  }
  // five-point star with softly rounded tips (for the star eyes)
  var SVX = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], SVY = SVX.slice();
  function starPath(ctx, x, y, r, rot, inner, rd) {
    var i;
    for (i = 0; i < 10; i++) {
      var a = rot - Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * inner : r;
      SVX[i] = x + Math.cos(a) * rr; SVY[i] = y + Math.sin(a) * rr;
    }
    ctx.beginPath();
    for (i = 0; i < 10; i++) {
      var p = (i + 9) % 10, n = (i + 1) % 10, k = i % 2 ? rd * 0.5 : rd;
      var ax = SVX[i] + (SVX[p] - SVX[i]) * k, ay = SVY[i] + (SVY[p] - SVY[i]) * k;
      if (i) ctx.lineTo(ax, ay); else ctx.moveTo(ax, ay);
      ctx.quadraticCurveTo(SVX[i], SVY[i], SVX[i] + (SVX[n] - SVX[i]) * k, SVY[i] + (SVY[n] - SVY[i]) * k);
    }
    ctx.closePath();
  }
  function heartXY(t) { var sn = Math.sin(t); return [16 * sn * sn * sn, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]; }

  // ─── scene geometry, in "table units" (1 = u px); origin = centre of the table top, y down ───
  var TRX = 1.68, TRY = 0.35;            // table top ellipse
  var DROP = 0.48, HX = TRX + 0.06;      // cloth drape at the sides, hem half-width
  function hemY(x) { var q = x / HX; return DROP + TRY * 0.92 * Math.sqrt(Math.max(0, 1 - q * q)); }
  var CHX = 1.15, CHY = -0.62;           // the two friends' body centres (bear −, bunny +)
  var CUPX = 0.6, CUPY = 0.05;           // cookie saucers on the table
  var HOLD = [0.58, -0.4];               // cups held up in front of the friends (cup bottom)
  var CS = 1.2;                          // cup scale
  var RIMY = -0.27, CRX = 0.175, CRY = 0.055;   // cup rim (cup-local, before CS)
  var BOWL = [0, 0.2];
  var TS = 0.85, TILT = 0.74;             // teapot scale + pouring tilt
  var SPOUT = [-0.655, -0.245], SPDIR = [-0.8, -0.6];
  var REST = [0, -1.58], REST_S = -1.7;
  var CLX = 0.272, CLY = -0.64, CLT = 0.22;     // clink: cup positions (±CLX, CLY), tilt toward the middle
  var LW = 0.03;                         // character outline width
  var TOP_EXT = 2.25, TOP_EXT_S = 2.34, BOT_EXT = 0.95;
  var STAND = [0, -0.12], SSC = 1.24;    // super: cake stand base + scale
  var TIERS = [[-0.06, 0.44], [-0.41, 0.33], [-0.73, 0.24]];

  function tipOffset(tilt, sx) {
    var lx = SPOUT[0] * sx * TS, ly = SPOUT[1] * TS, c = Math.cos(tilt), s = Math.sin(tilt);
    return [lx * c - ly * s, lx * s + ly * c];
  }
  var OA = tipOffset(-TILT, 1);
  var PA = [-HOLD[0] + 0.15 - OA[0], HOLD[1] + RIMY * CS - 0.42 - OA[1]];   // teapot centre while pouring into the bear's cup
  var PB = [-PA[0], PA[1]];                        // … and (turned around) into the bunny's cup

  var BEAR = { fur: '#D39A5D', light: '#F4CF98', shade: '#A0662F', line: '#4A2912', muzzle: '#FBE8CB', muzzleSh: '#E8C597',
               inner: '#F6CFA6', nose: '#3A1F0E', tummy: '#F7DFB8', stitch: '#B27B45', blush: 'rgba(255,120,120,.5)' };
  var BUN  = { fur: '#FFF4F8', light: '#FFFFFF', shade: '#E8C6D6', line: '#7A4A63', muzzle: '#FFFFFF', muzzleSh: '#F4DCE7',
               inner: '#FFB3CC', nose: '#FF7FA6', tummy: '#FFFFFF', stitch: '#E88FB2', blush: 'rgba(255,120,160,.55)' };
  var MAC = ['#FFB3CC', '#B9F0D6', '#D8C3FF', '#FFEFA3', '#FFCBA8', '#A9DEFF'];

  window.SUCCESS.styles.push({
    name: 'teapot-party',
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

      var potMid = mixHex('#F8BCD8', primary, 0.22), potShade = mixHex('#D17FAE', primary, 0.3);
      var cupCol = [mixHex('#FFC0D8', primary, 0.18), mixHex('#BDE4FF', glow, 0.25)];
      var heartCol = mixHex('#FF6FAE', primary, 0.3);
      var bowCol = mixHex('#FF77A8', primary, 0.35);

      // ─── timeline (fractions of dur) ───
      var T = isSuper
        ? { inn: [0, 0.075], tiltA: [0.055, 0.095], pourA: [0.092, 0.165], fillA: [0.1, 0.172],
            turn: [0.172, 0.212], pourB: [0.212, 0.285], fillB: [0.22, 0.292],
            sugA: [0.165, 0.2], sugB: [0.285, 0.32], rest: [0.29, 0.345], lift: [0.315, 0.38], clink: 0.38, txt: 0.24,
            blink: 0.13, down: [0.47, 0.53], stand: [0.52, 0.6, 0.66], hop: [0.68, 0.82], swirl: [0.56, 1.0], wow: [0.56, 0.86] }
        : { inn: [0, 0.125], tiltA: [0.1, 0.16], pourA: [0.155, 0.27], fillA: [0.168, 0.28],
            turn: [0.28, 0.345], pourB: [0.345, 0.46], fillB: [0.358, 0.47],
            sugA: [0.265, 0.32], sugB: [0.455, 0.51], rest: [0.47, 0.55], lift: [0.5, 0.6], clink: 0.6, txt: 0.38,
            blink: 0.22, down: null, stand: null, hop: null, swirl: null, wow: null };
      function ms(f) { return f * dur; }
      function prog(t, r) { return r ? clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)) : 0; }

      // ─── canvas, DPR-aware, re-fitted on resize ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var back = document.createElement('canvas'), tableL = document.createElement('canvas');
      var W = 0, H = 0, DPR = 1, unit = 1, u = 100, TX = 0, TY = 0, topY = 0;
      var bulbs = [], tierSpr = [];

      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        topY = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        var avail = H * 0.975 - topY;
        var te = isSuper ? TOP_EXT_S : TOP_EXT;
        u = Math.min(avail / (te + BOT_EXT), W / 3.7);
        TX = W * 0.5;
        TY = topY + te * u + Math.max(0, avail - (te + BOT_EXT) * u) * 0.55;
      }
      function P(x) { return TX + x * u; }
      function Q(y) { return TY + y * u; }

      function buildLayers() {
        back.width = tableL.width = cv.width; back.height = tableL.height = cv.height;
        var b = back.getContext('2d'), f = tableL.getContext('2d'), i, k;
        b.setTransform(DPR, 0, 0, DPR, 0, 0); f.setTransform(DPR, 0, 0, DPR, 0, 0);
        // warm lamplight glow behind the table
        b.save(); b.translate(TX, Q(-0.55)); b.scale(2.7 * u, 1.9 * u);
        var hg = b.createRadialGradient(0, 0, 0, 0, 0, 1);
        hg.addColorStop(0, hexA(accent, 0.2)); hg.addColorStop(0.45, hexA(primary, 0.09)); hg.addColorStop(1, hexA(primary, 0));
        b.fillStyle = hg; b.beginPath(); b.arc(0, 0, 1, 0, TAU); b.fill(); b.restore();
        // soft bokeh
        var BK = [primary, glow, accent, '#FF9EC4'];
        for (i = 0; i < 22; i++) {
          var bx = Math.random() * W, by = topY + 0.25 * u + Math.random() * (Q(0.2) - topY - 0.25 * u), br = rnd(0.05, 0.16) * u;
          var bg = b.createRadialGradient(bx, by, 0, bx, by, br);
          bg.addColorStop(0, hexA(BK[i % 4], rnd(0.1, 0.18))); bg.addColorStop(0.7, hexA(BK[i % 4], 0.07)); bg.addColorStop(1, hexA(BK[i % 4], 0));
          b.fillStyle = bg; b.beginPath(); b.arc(bx, by, br, 0, TAU); b.fill();
        }
        // bunting garland just under the clear line
        var by0 = Math.max(topY + 4, Q(-(isSuper ? TOP_EXT_S : TOP_EXT) - 0.25)), sag = Math.min(0.34 * u, H * 0.06);
        function gy(x) { var q = x / W; return by0 + 4 * sag * q * (1 - q); }
        b.strokeStyle = 'rgba(255,236,214,.55)'; b.lineWidth = Math.max(1, 0.012 * u);
        b.beginPath(); b.moveTo(-10, gy(-10));
        for (k = 0; k <= 40; k++) b.lineTo(k / 40 * W, gy(k / 40 * W));
        b.lineTo(W + 10, gy(W + 10)); b.stroke();
        var PCOL = ['#FF9EC4', '#FFE08A', '#A8E6CF', mixHex('#C9B6FF', primary, 0.3), '#9AD7FF', '#FFC3A0'];
        var pw = 0.19 * u, pl = 0.24 * u, n = Math.max(5, Math.round(W / (0.34 * u)));
        bulbs = [];
        for (k = 0; k < n; k++) {
          var px = (k + 0.5) / n * W, x0 = px - pw / 2, x1 = px + pw / 2, y0 = gy(x0), y1 = gy(x1);
          var tipx = px + (y1 - y0) * 0.15, tipy = (y0 + y1) / 2 + pl;
          var col = PCOL[k % PCOL.length];
          b.fillStyle = mixHex(col, '#3A2040', 0.35);
          b.beginPath(); b.moveTo(x0, y0 + 1.5); b.lineTo(tipx + 1, tipy + 2); b.lineTo(x1, y1 + 1.5); b.closePath(); b.fill();
          var pg = b.createLinearGradient(x0, y0, x1, tipy);
          pg.addColorStop(0, mixHex(col, '#FFFFFF', 0.35)); pg.addColorStop(1, col);
          b.fillStyle = pg; b.beginPath(); b.moveTo(x0, y0); b.lineTo(tipx, tipy); b.lineTo(x1, y1); b.closePath(); b.fill();
          b.fillStyle = 'rgba(255,255,255,.75)';
          [[0.3, 0.22], [0.7, 0.24], [0.5, 0.52]].forEach(function (d) {
            b.beginPath(); b.arc(lerp(x0, x1, d[0]) + (tipx - px) * d[1], lerp(y0, y1, d[0]) + pl * d[1] * 1.05, 0.018 * u, 0, TAU); b.fill();
          });
          b.strokeStyle = 'rgba(255,245,235,.9)'; b.lineWidth = Math.max(1, 0.012 * u);
          b.beginPath(); b.moveTo(x0, y0); b.lineTo(x1, y1); b.stroke();
          if (k < n - 1) { var bxx = (k + 1) / n * W; bulbs.push([bxx, gy(bxx) + 0.035 * u, k]); }
        }

        // ── the table (a separate layer drawn in front of the friends) ──
        f.save(); f.translate(TX, TY); f.scale(u, u);
        f.lineJoin = 'round'; f.lineCap = 'round';
        // floor shadow
        f.save(); f.translate(0, hemY(0) + 0.04); f.scale(2.05, 0.17);
        var sg = f.createRadialGradient(0, 0, 0, 0, 0, 1);
        sg.addColorStop(0, 'rgba(0,0,0,.5)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
        f.fillStyle = sg; f.beginPath(); f.arc(0, 0, 1, 0, TAU); f.fill(); f.restore();
        // drape outline (scalloped hem)
        var NS = 18;
        function drapePath(g) {
          f.beginPath(); f.moveTo(-TRX - g, -0.01);
          f.lineTo(-HX - g, hemY(-HX));
          for (var s2 = 0; s2 < NS; s2++) {
            var a0 = Math.PI - s2 / NS * Math.PI, a1 = Math.PI - (s2 + 1) / NS * Math.PI, am = (a0 + a1) / 2;
            var xa = Math.cos(a1) * HX, xm = Math.cos(am) * HX;
            f.quadraticCurveTo(xm, hemY(xm) + 0.11 + g, xa, hemY(xa) + (s2 === NS - 1 ? 0 : g * 0.3));
          }
          f.lineTo(TRX + g, -0.01);
          f.ellipse(0, 0, TRX + g, TRY + g, 0, 0, Math.PI);
          f.closePath();
        }
        f.fillStyle = '#8E5C78'; drapePath(0.025); f.fill();
        var dg = f.createLinearGradient(0, 0, 0, hemY(0) + 0.1);
        dg.addColorStop(0, '#FBE4EE'); dg.addColorStop(0.55, mixHex('#F2CADC', primary, 0.1)); dg.addColorStop(1, mixHex('#D9A3BF', primary, 0.15));
        f.fillStyle = dg; drapePath(0); f.fill();
        f.save(); drapePath(0); f.clip();
        // soft vertical folds
        for (i = 0; i < 13; i++) {
          var fa = Math.PI - (i + 0.5) / 13 * Math.PI, fx = Math.cos(fa) * HX * 0.995;
          var topF = TRY * Math.sqrt(Math.max(0, 1 - Math.pow(fx / TRX, 2)));
          var lgf = f.createLinearGradient(fx - 0.09, 0, fx + 0.09, 0);
          lgf.addColorStop(0, 'rgba(190,120,160,0)'); lgf.addColorStop(0.5, 'rgba(190,120,160,.2)'); lgf.addColorStop(1, 'rgba(190,120,160,0)');
          f.fillStyle = lgf; f.fillRect(fx - 0.09, topF, 0.18, hemY(fx) + 0.2 - topF);
          var lgh = f.createLinearGradient(fx + 0.06, 0, fx + 0.2, 0);
          lgh.addColorStop(0, 'rgba(255,255,255,0)'); lgh.addColorStop(0.5, 'rgba(255,255,255,.35)'); lgh.addColorStop(1, 'rgba(255,255,255,0)');
          f.fillStyle = lgh; f.fillRect(fx + 0.06, topF, 0.14, hemY(fx) + 0.2 - topF);
        }
        // side shading (the cloth turns away)
        var sgx = f.createLinearGradient(-HX, 0, HX, 0);
        sgx.addColorStop(0, 'rgba(120,60,100,.35)'); sgx.addColorStop(0.18, 'rgba(120,60,100,0)');
        sgx.addColorStop(0.82, 'rgba(120,60,100,0)'); sgx.addColorStop(1, 'rgba(120,60,100,.35)');
        f.fillStyle = sgx; f.fillRect(-HX - 0.1, 0, 2 * HX + 0.2, hemY(0) + 0.3);
        // lace band along the hem
        f.beginPath();
        for (k = 0; k <= 60; k++) { var la = Math.PI - k / 60 * Math.PI, lx = Math.cos(la) * HX; if (k) f.lineTo(lx, hemY(lx) - 0.16); else f.moveTo(lx, hemY(lx) - 0.16); }
        for (k = 60; k >= 0; k--) { var lb = Math.PI - k / 60 * Math.PI, lx2 = Math.cos(lb) * HX; f.lineTo(lx2, hemY(lx2) + 0.2); }
        f.closePath(); f.fillStyle = 'rgba(255,255,255,.88)'; f.fill();
        // tiny scallops on the band's upper edge + two rows of eyelets
        f.fillStyle = 'rgba(255,255,255,.95)';
        for (k = 0; k < 44; k++) {
          var sa = Math.PI - (k + 0.5) / 44 * Math.PI, sx2 = Math.cos(sa) * HX, sw = Math.max(0.15, Math.sin(sa));
          f.beginPath(); f.ellipse(sx2, hemY(sx2) - 0.16, 0.045 * sw, 0.03, 0, Math.PI, TAU); f.fill();
        }
        f.fillStyle = 'rgba(205,140,175,.55)';
        for (k = 0; k < 30; k++) {
          var ea = Math.PI - (k + 0.5) / 30 * Math.PI, ex = Math.cos(ea) * HX, ew = Math.max(0.2, Math.sin(ea));
          f.beginPath(); f.ellipse(ex, hemY(ex) - 0.07, 0.028 * ew, 0.026, 0, 0, TAU); f.fill();
          var ea2 = Math.PI - (k + 1) / 30 * Math.PI, ex2 = Math.cos(ea2) * HX, ew2 = Math.max(0.2, Math.sin(ea2));
          if (k < 29) { f.beginPath(); f.ellipse(ex2, hemY(ex2) + 0.01, 0.014 * ew2, 0.013, 0, 0, TAU); f.fill(); }
        }
        f.restore();
        // table top
        f.fillStyle = '#8E5C78'; f.beginPath(); f.ellipse(0, 0, TRX + 0.025, TRY + 0.025, 0, 0, TAU); f.fill();
        f.save(); f.beginPath(); f.ellipse(0, 0, TRX, TRY, 0, 0, TAU); f.clip();
        f.save(); f.scale(1, TRY / TRX);
        var tg = f.createRadialGradient(-0.2, -0.3, 0.1, 0, 0, TRX);
        tg.addColorStop(0, '#FFF8FB'); tg.addColorStop(0.6, '#FBE5EE'); tg.addColorStop(1, mixHex('#E8BCD0', primary, 0.12));
        f.fillStyle = tg; f.fillRect(-TRX, -TRX, 2 * TRX, 2 * TRX);
        f.restore();
        // lace doily in the middle
        f.save(); f.translate(0, 0.04); f.scale(1, 0.22);
        f.fillStyle = 'rgba(255,255,255,.95)'; f.strokeStyle = 'rgba(214,160,190,.55)'; f.lineWidth = 0.012;
        f.beginPath();
        for (k = 0; k <= 26; k++) {
          var da = k / 26 * TAU, dm = (k - 0.5) / 26 * TAU;
          if (!k) f.moveTo(Math.cos(da) * 0.72, Math.sin(da) * 0.72);
          else f.quadraticCurveTo(Math.cos(dm) * 0.84, Math.sin(dm) * 0.84, Math.cos(da) * 0.72, Math.sin(da) * 0.72);
        }
        f.fill(); f.stroke();
        f.fillStyle = 'rgba(214,150,185,.4)';
        for (k = 0; k < 26; k++) { var ha = (k + 0.5) / 26 * TAU; f.beginPath(); f.arc(Math.cos(ha) * 0.66, Math.sin(ha) * 0.66, 0.025, 0, TAU); f.fill(); }
        for (k = 0; k < 16; k++) { var hb = k / 16 * TAU; f.beginPath(); f.arc(Math.cos(hb) * 0.47, Math.sin(hb) * 0.47, 0.03, 0, TAU); f.fill(); }
        f.strokeStyle = 'rgba(214,150,185,.45)'; f.lineWidth = 0.02;
        f.beginPath(); f.arc(0, 0, 0.56, 0, TAU); f.stroke();
        f.beginPath(); f.arc(0, 0, 0.36, 0, TAU); f.stroke();
        f.restore();
        f.restore();
        // the rim where the cloth turns down: a soft crease + a lace edge
        f.strokeStyle = 'rgba(170,100,140,.35)'; f.lineWidth = 0.02;
        f.beginPath(); f.ellipse(0, 0.012, TRX - 0.01, TRY - 0.005, 0, 0.04, Math.PI - 0.04); f.stroke();
        f.fillStyle = 'rgba(255,255,255,.95)';
        for (k = 0; k < 40; k++) {
          var ra = (k + 0.5) / 40 * Math.PI, rx2 = Math.cos(ra) * TRX, ry2 = Math.sin(ra) * TRY, rw = Math.max(0.2, Math.sin(ra));
          f.beginPath(); f.ellipse(rx2, ry2 + 0.012, 0.042 * rw, 0.028, 0, 0, Math.PI); f.fill();
        }
        f.restore();
        // super: the cake-stand tiers, pre-rendered (static once they have popped in)
        tierSpr = [];
        if (isSuper) for (k = 0; k < 3; k++) {
          var tr = TIERS[k], x0 = -tr[1] - 0.06, y0 = tr[0] - 0.34, tw = 2 * tr[1] + 0.12, th = 0.34 + tr[1] * 0.24 + 0.09;
          var tc = document.createElement('canvas');
          tc.width = Math.max(1, Math.ceil(tw * u * DPR)); tc.height = Math.max(1, Math.ceil(th * u * DPR));
          var tg2 = tc.getContext('2d'); tg2.setTransform(u * DPR, 0, 0, u * DPR, -x0 * u * DPR, -y0 * u * DPR);
          var keep = ctx; ctx = tg2; drawTier(k); ctx = keep;
          tierSpr.push([tc, x0, y0, tw, th]);
        }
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

      // sprites (off-DOM)
      function mkGlow(c0, c1, c2) {
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, c0); gr.addColorStop(0.22, c1); gr.addColorStop(0.55, c2); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
      }
      var sprWarm = mkGlow('rgba(255,255,236,1)', 'rgba(255,234,165,.8)', 'rgba(255,208,115,.22)');
      var sprPink = mkGlow('rgba(255,250,252,1)', hexA(mixHex(heartCol, '#FFFFFF', 0.5), 0.8), hexA(heartCol, 0.25));

      // ─── particles (unit-free: positions in table units) ───
      var twk = [];
      for (var ti = 0; ti < 26; ti++)
        twk.push({ x: Math.random(), y: Math.random(), ph: rnd(0, TAU), rate: rnd(2, 5), r: rnd(0.6, 1.4),
                   col: ti % 3 === 0 ? accent : ti % 4 === 0 ? glow : '#FFFFFF' });
      var burst = [];
      for (var bi = 0; bi < 12; bi++)
        burst.push({ a: bi / 12 * TAU + rnd(-0.12, 0.12), sp: rnd(0.75, 1.15), col: bi % 3 === 0 ? accent : bi % 3 === 1 ? '#FFFFFF' : glow });
      var bHearts = [];
      for (var hi = 0; hi < 7; hi++)
        bHearts.push({ dx: rnd(-0.42, 0.42), up: rnd(0.35, 0.65), r: rnd(0.035, 0.06), dl: hi * 45, ph: rnd(0, TAU),
                       col: [heartCol, '#FF9CC6', '#FFFFFF', primary][hi % 4] });
      var swirl = [];
      if (isSuper) for (var si = 0; si < 30; si++)
        swirl.push({ a: si / 30 * TAU + rnd(-0.1, 0.1), rr: rnd(0.9, 1.08), y0: rnd(-0.12, 0.12), sp: rnd(0.75, 1.15), rot: rnd(0, TAU), vr: rnd(-3, 3),
                     kind: si % 3 === 0 ? 1 : 0, size: rnd(0.06, 0.09), ph: rnd(0, TAU),
                     col: ['#FF9CC6', '#FFD1E4', heartCol, '#FFFFFF', mixHex('#FFB3D1', primary, 0.4), '#FFC2A6'][si % 6] });
      var hopHearts = [];
      if (isSuper) for (var hh = 0; hh < 5; hh++) hopHearts.push({ dl: hh * 140, dx: rnd(-0.12, 0.12), r: rnd(0.04, 0.06), ph: rnd(0, TAU) });

      // ─── praise + points ───
      var txt = document.createElement('div');
      txt.dir = 'rtl';
      txt.textContent = praise;
      txt.style.cssText =
        'position:absolute;left:50%;top:13%;transform:translate(-50%,-50%) scale(0);opacity:0;' +
        'font-weight:900;white-space:nowrap;text-align:center;will-change:transform,opacity;' +
        'color:' + textCol + ';font-size:' + (isSuper ? 'clamp(34px,8vw,84px)' : 'clamp(28px,5.6vw,58px)') + ';' +
        'text-shadow:0 0 18px ' + hexA(heartCol, 0.95) + ',0 0 46px ' + hexA(accent, 0.55) + ',0 2px 5px rgba(0,0,0,.45)';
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

      // ─── drawing helpers (most run in table units: translate(TX,TY) + scale(u)) ───
      function glowDot(img, x, y, r, a) {
        if (a <= 0 || r <= 0) return;
        ctx.globalAlpha = a > 1 ? 1 : a;
        ctx.drawImage(img, x - r, y - r, r * 2, r * 2);
        ctx.globalAlpha = 1;
      }
      function circ(x, y, r) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); }
      function ell(x, y, rx, ry, rot) { ctx.moveTo(x + rx * Math.cos(rot || 0), y + rx * Math.sin(rot || 0)); ctx.ellipse(x, y, rx, ry, rot || 0, 0, TAU); }
      function rrect(x, y, w, h, r) {
        ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
      }
      function furGrad(C, x, y, r) {
        var g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.05, x, y, r * 1.08);
        g.addColorStop(0, C.light); g.addColorStop(0.5, C.fur); g.addColorStop(1, C.shade);
        return g;
      }
      // a character point (local) → table units
      function charPt(st, lx, ly) {
        var c = Math.cos(st.lean), s = Math.sin(st.lean), x = lx * (1 + st.sq), y = (ly - 0.38) * (1 - st.sq);
        return [st.x + x * c - y * s, st.y + 0.38 + x * s + y * c];
      }

      // kawaii eye: dark, two highlights; open 0..1, happy = closed smiling arc, star = sparkly star highlight
      function kEye(ex, ey, rx, ry, st, line) {
        ctx.lineCap = 'round';
        if (st.happy) {
          ctx.strokeStyle = line; ctx.lineWidth = rx * 0.55;
          ctx.beginPath(); ctx.arc(ex, ey + ry * 0.45, rx * 1.05, Math.PI + 0.3, TAU - 0.3); ctx.stroke();
          return;
        }
        var o = Math.max(0.08, Math.min(1, st.open));
        if (o < 0.2) {
          ctx.strokeStyle = line; ctx.lineWidth = rx * 0.45;
          ctx.beginPath(); ctx.moveTo(ex - rx, ey + ry * 0.1); ctx.quadraticCurveTo(ex, ey + ry * 0.5, ex + rx, ey + ry * 0.1); ctx.stroke();
          return;
        }
        var ox = st.lx * rx * 0.2, oy = st.ly * ry * 0.16;
        ctx.save(); ctx.translate(ex + ox, ey + oy); ctx.scale(1, o);
        var g = ctx.createRadialGradient(0, ry * 0.55, ry * 0.05, 0, ry * 0.2, ry * 1.05);
        g.addColorStop(0, st.star > 0 ? mixHex('#7B5BC4', primary, 0.4) : '#6E4E94'); g.addColorStop(0.45, '#2C1A3A'); g.addColorStop(1, '#170C1F');
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        if (st.star > 0) {
          var sr = rx * (0.62 + 0.12 * Math.sin(st.tw || 0));
          starPath(ctx, -rx * 0.12, -ry * 0.12, sr, 0.15, 0.5, 0.18); ctx.fillStyle = '#FFF6C8'; ctx.fill();
          ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(rx * 0.42, ry * 0.45, rx * 0.16, 0, TAU); ctx.fill();
        } else {
          ctx.beginPath(); ctx.ellipse(-rx * 0.3, -ry * 0.36, rx * 0.4, ry * 0.34, -0.3, 0, TAU); ctx.fill();
          ctx.beginPath(); ctx.arc(rx * 0.36, ry * 0.4, rx * 0.17, 0, TAU); ctx.fill();
        }
        ctx.restore();
      }
      function lookOf(st, ex, ey) {      // unit look vector from an eye (local) toward st.look (table units)
        var p = charPt(st, ex, ey), dx = st.lookX - p[0], dy = st.lookY - p[1], l = Math.sqrt(dx * dx + dy * dy) || 1;
        st.lx = dx / l; st.ly = dy / l;
      }
      // a stubby plush arm from the shoulder to a paw (both in the current space)
      function armTo(sx, sy, px, py, w, pr, C) {
        ctx.lineCap = 'round';
        ctx.strokeStyle = C.line; ctx.lineWidth = w + LW * 2;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(px, py); ctx.stroke();
        ctx.fillStyle = C.line; ctx.beginPath(); circ(px, py, pr + LW); ctx.fill();
        ctx.strokeStyle = C.fur; ctx.lineWidth = w;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(px, py); ctx.stroke();
        ctx.fillStyle = furGrad(C, px, py, pr); ctx.beginPath(); circ(px, py, pr); ctx.fill();
        ctx.strokeStyle = hexA('#FFFFFF', 0.3); ctx.lineWidth = w * 0.22;
        var dx = px - sx, dy = py - sy, l = Math.sqrt(dx * dx + dy * dy) || 1;
        ctx.beginPath(); ctx.moveTo(sx - dy / l * w * 0.22 + dx * 0.15, sy + dx / l * w * 0.22 + dy * 0.15);
        ctx.lineTo(px - dy / l * w * 0.22 - dx / l * pr * 0.6, py + dx / l * w * 0.22 - dy / l * pr * 0.6); ctx.stroke();
      }

      // ── teddy bear (local units, origin = body centre) ──
      function drawBear(st) {
        var C = BEAR;
        ctx.save();
        ctx.translate(st.x, st.y + 0.38); ctx.rotate(st.lean); ctx.scale(1 + st.sq, 1 - st.sq); ctx.translate(0, -0.38);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        ctx.fillStyle = C.line; ctx.beginPath();
        ell(0, 0, 0.42 + LW, 0.4 + LW); circ(-0.31, -0.93, 0.145 + LW); circ(0.31, -0.93, 0.145 + LW); ell(0, -0.62, 0.44 + LW, 0.375 + LW);
        ctx.fill();
        // body + stitched tummy
        ctx.fillStyle = furGrad(C, 0, 0, 0.45); ctx.beginPath(); ell(0, 0, 0.42, 0.4); ctx.fill();
        ctx.fillStyle = C.tummy; ctx.beginPath(); ell(0, 0.09, 0.24, 0.24); ctx.fill();
        ctx.strokeStyle = C.stitch; ctx.lineWidth = 0.014; ctx.setLineDash([0.035, 0.03]);
        ctx.beginPath(); ctx.ellipse(0, 0.09, 0.205, 0.205, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        // chin shadow
        ctx.save(); ctx.beginPath(); ell(0, 0, 0.42, 0.4); ctx.clip();
        ctx.fillStyle = 'rgba(90,40,10,.22)'; ctx.beginPath(); ell(0, -0.3, 0.36, 0.13); ctx.fill(); ctx.restore();
        // outer (free) arm — hangs, or cheers up at the clink
        var oa = st.wave, shx = -0.3, shy = -0.13;
        armTo(shx, shy, shx - Math.sin(oa) * 0.29, shy + Math.cos(oa) * 0.29, 0.15, 0.095, C);
        // ears
        ctx.fillStyle = furGrad(C, -0.31, -0.93, 0.15); ctx.beginPath(); circ(-0.31, -0.93, 0.145); ctx.fill();
        ctx.fillStyle = furGrad(C, 0.31, -0.93, 0.15); ctx.beginPath(); circ(0.31, -0.93, 0.145); ctx.fill();
        ctx.fillStyle = C.inner; ctx.beginPath(); circ(-0.3, -0.92, 0.082); circ(0.3, -0.92, 0.082); ctx.fill();
        // head
        ctx.fillStyle = furGrad(C, 0, -0.62, 0.44); ctx.beginPath(); ell(0, -0.62, 0.44, 0.375); ctx.fill();
        ctx.fillStyle = 'rgba(255,248,225,.35)'; ctx.beginPath(); ell(-0.16, -0.86, 0.13, 0.05, -0.3); ctx.fill();
        // muzzle
        var mg = ctx.createRadialGradient(-0.03, -0.53, 0.02, 0, -0.5, 0.19);
        mg.addColorStop(0, C.muzzle); mg.addColorStop(0.75, C.muzzle); mg.addColorStop(1, C.muzzleSh);
        ctx.fillStyle = mg; ctx.beginPath(); ell(0, -0.495, 0.185, 0.135); ctx.fill();
        // eyes
        lookOf(st, -0.16, -0.66);
        kEye(-0.16, -0.665, 0.066, 0.083, st, C.line);
        kEye(0.16, -0.665, 0.066, 0.083, st, C.line);
        // blush
        ctx.fillStyle = C.blush; ctx.beginPath(); ell(-0.285, -0.51, 0.075, 0.042); ell(0.285, -0.51, 0.075, 0.042); ctx.fill();
        // nose + mouth
        ctx.fillStyle = C.nose; ctx.beginPath();
        ctx.moveTo(-0.06, -0.575); ctx.quadraticCurveTo(0, -0.6, 0.06, -0.575); ctx.quadraticCurveTo(0.055, -0.53, 0, -0.515);
        ctx.quadraticCurveTo(-0.055, -0.53, -0.06, -0.575); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ell(-0.02, -0.572, 0.022, 0.01, -0.2); ctx.fill();
        mouth(st, 0, -0.515, 0.08, C);
        // bow tie
        ctx.save(); ctx.translate(0, -0.27); ctx.rotate(Math.sin(st.tw * 0.7) * 0.08);
        ctx.fillStyle = mixHex(bowCol, '#000000', 0.45);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-0.13, -0.11, -0.16, -0.02); ctx.quadraticCurveTo(-0.15, 0.08, 0, 0);
        ctx.moveTo(0, 0); ctx.quadraticCurveTo(0.13, -0.11, 0.16, -0.02); ctx.quadraticCurveTo(0.15, 0.08, 0, 0); ctx.fill();
        ctx.lineWidth = LW * 0.8; ctx.strokeStyle = mixHex(bowCol, '#000000', 0.45); ctx.stroke();
        ctx.fillStyle = bowCol; ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.75)';
        ctx.beginPath(); circ(-0.1, -0.03, 0.016); circ(0.1, -0.03, 0.016); circ(-0.07, 0.02, 0.012); circ(0.07, 0.02, 0.012); ctx.fill();
        ctx.fillStyle = mixHex(bowCol, '#000000', 0.2); ctx.beginPath(); ell(0, 0, 0.04, 0.045); ctx.fill();
        ctx.restore();
        ctx.restore();
      }
      function mouth(st, x, y, w, C) {
        ctx.strokeStyle = C.line; ctx.lineWidth = 0.016; ctx.lineCap = 'round';
        if (st.smile < 0.5) {
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 0.03);
          ctx.moveTo(x - w * 0.85, y + 0.02); ctx.quadraticCurveTo(x - w * 0.45, y + 0.075, x, y + 0.03);
          ctx.quadraticCurveTo(x + w * 0.45, y + 0.075, x + w * 0.85, y + 0.02); ctx.stroke();
        } else {
          var d = (st.smile - 0.5) / 0.5;
          var mp = function () {
            ctx.beginPath(); ctx.moveTo(x - w, y + 0.025);
            ctx.quadraticCurveTo(x, y + 0.03 + 0.1 + 0.03 * d, x + w, y + 0.025);
            ctx.quadraticCurveTo(x, y + 0.045, x - w, y + 0.025); ctx.closePath();
          };
          mp(); ctx.fillStyle = '#7A2532'; ctx.fill();
          ctx.save(); ctx.clip(); ctx.fillStyle = '#FF8E9E'; ctx.beginPath(); ell(x, y + 0.12 + 0.03 * d, w * 0.55, 0.045); ctx.fill(); ctx.restore();
          mp(); ctx.stroke();
          if (st.teeth) {
            ctx.fillStyle = '#FFFFFF'; ctx.lineWidth = 0.008;
            ctx.beginPath(); rrect(x - 0.026, y + 0.03, 0.024, 0.03, 0.006); rrect(x + 0.002, y + 0.03, 0.024, 0.03, 0.006); ctx.fill(); ctx.stroke();
          }
        }
      }

      // ── plush bunny (local units) ──
      function upEarPath(g, wig) {
        ctx.save(); ctx.translate(-0.15, -0.86); ctx.rotate(-0.16 + wig);
        ctx.moveTo(-0.11 - g, 0);
        ctx.bezierCurveTo(-0.16 - g, -0.3, -0.13 - g, -0.62 - g, 0, -0.64 - g);
        ctx.bezierCurveTo(0.13 + g, -0.62 - g, 0.15 + g, -0.3, 0.1 + g, 0);
        ctx.closePath();
        ctx.restore();
      }
      function flopEarPath(g, wig) {
        ctx.save(); ctx.translate(0.15, -0.86); ctx.rotate(0.1 + wig);
        ctx.moveTo(-0.1 - g, 0.02);
        ctx.bezierCurveTo(-0.14 - g, -0.24, -0.06 - g, -0.44 - g, 0.1, -0.45 - g);
        ctx.bezierCurveTo(0.25, -0.46 - g, 0.42 + g, -0.33, 0.44 + g, -0.17);
        ctx.bezierCurveTo(0.45 + g, -0.1 + g, 0.38, -0.08 + g, 0.33, -0.14 + g);
        ctx.bezierCurveTo(0.27, -0.22, 0.2, -0.27, 0.14 + g * 0.3, -0.24 + g);
        ctx.bezierCurveTo(0.12 + g, -0.15, 0.12 + g, -0.05, 0.1 + g, 0.02);
        ctx.closePath();
        ctx.restore();
      }
      function drawBunny(st) {
        var C = BUN, wig = st.ear;
        ctx.save();
        ctx.translate(st.x, st.y + 0.38); ctx.rotate(st.lean); ctx.scale(1 + st.sq, 1 - st.sq); ctx.translate(0, -0.38);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        ctx.fillStyle = C.line; ctx.beginPath();
        ell(0, 0, 0.39 + LW, 0.39 + LW); ell(0, -0.6, 0.42 + LW, 0.36 + LW); upEarPath(LW, wig); flopEarPath(LW, -wig * 0.6);
        ctx.fill();
        ctx.fillStyle = furGrad(C, 0, 0, 0.42); ctx.beginPath(); ell(0, 0, 0.39, 0.39); ctx.fill();
        // heart patch with stitches
        ctx.save(); ctx.translate(0, 0.1);
        heartShape(ctx, 0, 0, 0.16); ctx.fillStyle = mixHex('#FFC2D6', primary, 0.2); ctx.fill();
        ctx.strokeStyle = C.stitch; ctx.lineWidth = 0.013; ctx.setLineDash([0.03, 0.026]);
        heartShape(ctx, 0, 0.004, 0.13); ctx.stroke(); ctx.setLineDash([]);
        ctx.restore();
        ctx.save(); ctx.beginPath(); ell(0, 0, 0.39, 0.39); ctx.clip();
        ctx.fillStyle = 'rgba(150,80,120,.16)'; ctx.beginPath(); ell(0, -0.3, 0.34, 0.12); ctx.fill(); ctx.restore();
        var oa = st.wave, shx = 0.29, shy = -0.13;
        armTo(shx, shy, shx + Math.sin(oa) * 0.28, shy + Math.cos(oa) * 0.28, 0.145, 0.09, C);
        // ears
        ctx.fillStyle = furGrad(C, -0.2, -1.2, 0.4); ctx.beginPath(); upEarPath(0, wig); ctx.fill();
        ctx.fillStyle = furGrad(C, 0.3, -1.15, 0.4); ctx.beginPath(); flopEarPath(0, -wig * 0.6); ctx.fill();
        ctx.save(); ctx.translate(-0.15, -0.86); ctx.rotate(-0.16 + wig);
        var ig = ctx.createLinearGradient(0, -0.55, 0, 0);
        ig.addColorStop(0, C.inner); ig.addColorStop(1, hexA(C.inner, 0.25));
        ctx.fillStyle = ig; ctx.beginPath(); ctx.moveTo(-0.05, -0.04); ctx.bezierCurveTo(-0.09, -0.28, -0.07, -0.52, 0, -0.54);
        ctx.bezierCurveTo(0.07, -0.52, 0.09, -0.28, 0.05, -0.04); ctx.closePath(); ctx.fill();
        ctx.restore();
        ctx.save(); ctx.translate(0.15, -0.86); ctx.rotate(0.1 - wig * 0.6);
        ctx.fillStyle = hexA(C.inner, 0.85); ctx.beginPath(); ctx.moveTo(-0.04, -0.06);
        ctx.bezierCurveTo(-0.06, -0.26, 0.0, -0.38, 0.1, -0.385); ctx.bezierCurveTo(0.22, -0.39, 0.34, -0.3, 0.37, -0.2);
        ctx.bezierCurveTo(0.3, -0.27, 0.2, -0.3, 0.12, -0.27); ctx.bezierCurveTo(0.06, -0.22, 0.05, -0.12, 0.05, -0.06); ctx.closePath(); ctx.fill();
        ctx.restore();
        // head
        ctx.fillStyle = furGrad(C, 0, -0.6, 0.43); ctx.beginPath(); ell(0, -0.6, 0.42, 0.36); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ell(-0.17, -0.82, 0.12, 0.045, -0.3); ctx.fill();
        // flower on the flopped ear
        ctx.save(); ctx.translate(0.19, -0.9); ctx.rotate(st.tw * 0.3);
        var fc = mixHex('#FFD166', accent, 0.4);
        for (var pi2 = 0; pi2 < 5; pi2++) {
          var pa = pi2 / 5 * TAU;
          ctx.fillStyle = mixHex('#FF8FB8', primary, 0.25); ctx.strokeStyle = '#B04A78'; ctx.lineWidth = 0.012;
          ctx.beginPath(); ctx.ellipse(Math.cos(pa) * 0.058, Math.sin(pa) * 0.058, 0.052, 0.04, pa, 0, TAU); ctx.fill(); ctx.stroke();
        }
        ctx.fillStyle = fc; ctx.beginPath(); circ(0, 0, 0.034); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); circ(-0.01, -0.012, 0.012); ctx.fill();
        ctx.restore();
        // eyes, blush, nose, mouth
        lookOf(st, -0.155, -0.62);
        kEye(-0.155, -0.625, 0.064, 0.08, st, C.line);
        kEye(0.155, -0.625, 0.064, 0.08, st, C.line);
        ctx.fillStyle = C.blush; ctx.beginPath(); ell(-0.27, -0.49, 0.074, 0.042); ell(0.27, -0.49, 0.074, 0.042); ctx.fill();
        ctx.fillStyle = C.nose; ctx.beginPath(); ell(0, -0.525, 0.04, 0.028); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ell(-0.012, -0.532, 0.013, 0.007); ctx.fill();
        mouth(st, 0, -0.5, 0.06, C);
        ctx.restore();
      }

      // ── teacup on a saucer (table units; origin = cup bottom centre; saucer drawn separately) ──
      function drawSaucer(x, y, col, i) {
        ctx.save(); ctx.translate(x, y); ctx.scale(1.3, 1.3); ctx.translate(-x, -y);
        ctx.fillStyle = '#8E5C78'; ctx.beginPath(); ell(x, y + 0.012, 0.27, 0.078); ctx.fill();
        ctx.fillStyle = mixHex(col, '#7A4A68', 0.35); ctx.beginPath(); ell(x, y + 0.016, 0.255, 0.062); ctx.fill();
        var sg = ctx.createLinearGradient(0, y - 0.06, 0, y + 0.06);
        sg.addColorStop(0, '#FFFFFF'); sg.addColorStop(1, mixHex(col, '#FFFFFF', 0.35));
        ctx.fillStyle = sg; ctx.beginPath(); ell(x, y, 0.255, 0.065); ctx.fill();
        ctx.strokeStyle = '#E8B54A'; ctx.lineWidth = 0.012; ctx.beginPath(); ctx.ellipse(x, y, 0.235, 0.057, 0, 0, TAU); ctx.stroke();
        ctx.fillStyle = hexA(mixHex(col, '#7A4A68', 0.3), 0.35); ctx.beginPath(); ell(x, y + 0.004, 0.12, 0.03); ctx.fill();
        // two heart cookies with pink icing
        for (var k = 0; k < 2; k++) {
          var cx = x + (k ? 0.07 : -0.06) * (i ? -1 : 1), cy = y - (k ? 0.035 : 0.01), r = k ? 0.06 : 0.065;
          ctx.save(); ctx.translate(cx, cy); ctx.scale(1, 0.62);
          ctx.fillStyle = '#8A4B22'; heartShape(ctx, 0, 0.02, r * 1.12); ctx.fill();
          ctx.fillStyle = '#E3A15A'; heartShape(ctx, 0, 0, r); ctx.fill();
          ctx.fillStyle = k ? '#FFFFFF' : mixHex('#FF9CC6', primary, 0.2); heartShape(ctx, 0, -0.004, r * 0.72); ctx.fill();
          ctx.fillStyle = k ? '#FF9CC6' : '#FFFFFF';
          ctx.beginPath(); circ(-r * 0.25, -r * 0.15, r * 0.08); circ(r * 0.22, -r * 0.2, r * 0.07); circ(0, r * 0.2, r * 0.07); ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      }
      function drawCup(x, y, rot, dir, col, fill, tea) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(CS, CS);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        var line = '#7A4A68', dark = mixHex(col, '#5A2A48', 0.35);
        // handle (behind the body's edge)
        ctx.strokeStyle = line; ctx.lineWidth = 0.062;
        ctx.beginPath(); ctx.ellipse(dir * 0.185, -0.165, 0.072, 0.07, 0, dir > 0 ? -1.6 : Math.PI - 1.55, dir > 0 ? 1.6 : Math.PI + 1.55, dir < 0); ctx.stroke();
        ctx.strokeStyle = col; ctx.lineWidth = 0.034; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 0.01;
        ctx.beginPath(); ctx.ellipse(dir * 0.185, -0.165, 0.072, 0.07, 0, dir > 0 ? -1.2 : Math.PI - 1.2, dir > 0 ? -0.3 : Math.PI + 0.3, dir < 0); ctx.stroke();
        // body
        function body(g) {
          ctx.beginPath(); ctx.moveTo(-CRX - g, RIMY);
          ctx.bezierCurveTo(-CRX - g, RIMY + 0.15, -0.12 - g, -0.045 - g * 0.5, -0.065 - g, -0.04);
          ctx.lineTo(-0.08 - g, -0.004 + g * 0.5); ctx.quadraticCurveTo(0, 0.012 + g, 0.08 + g, -0.004 + g * 0.5);
          ctx.lineTo(0.065 + g, -0.04);
          ctx.bezierCurveTo(0.12 + g, -0.045 - g * 0.5, CRX + g, RIMY + 0.15, CRX + g, RIMY);
          ctx.ellipse(0, RIMY, CRX + g, CRY + g, 0, 0, Math.PI);
          ctx.closePath();
        }
        ctx.fillStyle = line; body(0.016); ctx.fill();
        var bg = ctx.createLinearGradient(-CRX, 0, CRX, 0);
        bg.addColorStop(0, mixHex(col, '#FFFFFF', 0.25)); bg.addColorStop(0.35, '#FFFFFF'); bg.addColorStop(0.55, mixHex(col, '#FFFFFF', 0.45));
        bg.addColorStop(1, dark);
        ctx.fillStyle = bg; body(0); ctx.fill();
        // pastel band + tiny flowers
        ctx.save(); body(0); ctx.clip();
        ctx.fillStyle = hexA(col, 0.9); ctx.beginPath(); ctx.ellipse(0, RIMY + 0.13, 0.3, 0.075, 0, 0, TAU); ctx.ellipse(0, RIMY + 0.235, 0.3, 0.075, 0, 0, TAU, true); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.9)';
        for (var k = -1; k <= 1; k++) {
          var fx2 = k * 0.09, fy2 = RIMY + 0.165 + Math.abs(k) * -0.008;
          for (var p = 0; p < 5; p++) { var a2 = p / 5 * TAU; ctx.beginPath(); circ(fx2 + Math.cos(a2) * 0.017, fy2 + Math.sin(a2) * 0.017, 0.013); ctx.fill(); }
        }
        ctx.fillStyle = '#FFD166';
        for (k = -1; k <= 1; k++) { ctx.beginPath(); circ(k * 0.09, RIMY + 0.165 - Math.abs(k) * 0.008, 0.01); ctx.fill(); }
        ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ell(-0.1, RIMY + 0.1, 0.02, 0.06, 0.15); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = '#E8B54A'; ctx.lineWidth = 0.012;
        ctx.beginPath(); ctx.ellipse(0, RIMY + 0.03, CRX * 0.985, CRY, 0, 0.12, Math.PI - 0.12); ctx.stroke();
        // opening + tea
        ctx.fillStyle = line; ctx.beginPath(); ell(0, RIMY, CRX + 0.012, CRY + 0.012); ctx.fill();
        var ig = ctx.createLinearGradient(0, RIMY - CRY, 0, RIMY + CRY);
        ig.addColorStop(0, mixHex(col, '#9A6A88', 0.4)); ig.addColorStop(1, '#FFFFFF');
        ctx.fillStyle = ig; ctx.beginPath(); ell(0, RIMY, CRX, CRY); ctx.fill();
        if (fill > 0) {
          ctx.save(); ctx.beginPath(); ell(0, RIMY, CRX * 0.985, CRY * 0.95); ctx.clip();
          var sy = RIMY + (1 - fill) * 0.085, srx = CRX * (0.72 + 0.26 * fill), sry = CRY * (0.7 + 0.28 * fill);
          var tg = ctx.createLinearGradient(0, sy - sry, 0, sy + sry);
          tg.addColorStop(0, '#7E3A12'); tg.addColorStop(0.6, '#B8642A'); tg.addColorStop(1, '#D98B45');
          ctx.fillStyle = tg; ctx.beginPath(); ell(0, sy, srx, sry); ctx.fill();
          ctx.fillStyle = 'rgba(255,236,200,.55)'; ctx.beginPath(); ell(-srx * 0.35, sy - sry * 0.25, srx * 0.26, sry * 0.2, -0.1); ctx.fill();
          if (tea) tea(sy, srx, sry);
          ctx.restore();
        }
        ctx.strokeStyle = '#E8B54A'; ctx.lineWidth = 0.016; ctx.beginPath(); ctx.ellipse(0, RIMY, CRX, CRY, 0, 0, TAU); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,250,220,.85)'; ctx.lineWidth = 0.007; ctx.beginPath(); ctx.ellipse(0, RIMY - 0.003, CRX, CRY, 0, Math.PI + 0.3, Math.PI + 1.3); ctx.stroke();
        ctx.restore();
      }

      // ── the teapot (teapot-local units ×TS) ──
      function spoutPath(g) {
        ctx.beginPath();
        ctx.moveTo(-0.3, -0.05 - g);
        ctx.bezierCurveTo(-0.45, -0.05 - g, -0.52, -0.13 - g, -0.6 - g * 0.4, -0.275 - g);
        ctx.lineTo(-0.705 - g, -0.215 + g * 0.2);
        ctx.bezierCurveTo(-0.63 - g, -0.06 + g, -0.56, 0.18 + g, -0.3, 0.18 + g);
        ctx.closePath();
      }
      function rose(x, y, r) {
        ctx.fillStyle = '#5DBE82';
        ctx.beginPath(); ell(x - r * 1.05, y + r * 0.35, r * 0.62, r * 0.28, 0.5); ell(x + r * 1.05, y + r * 0.35, r * 0.62, r * 0.28, -0.5); ctx.fill();
        var rg = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r);
        rg.addColorStop(0, '#FFB3CF'); rg.addColorStop(1, '#F25C93');
        ctx.fillStyle = rg; ctx.beginPath(); circ(x, y, r); ctx.fill();
        ctx.strokeStyle = '#C23A72'; ctx.lineWidth = r * 0.2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(x, y, r * 0.6, 0.4, 3.9); ctx.stroke();
        ctx.beginPath(); ctx.arc(x + r * 0.06, y - r * 0.05, r * 0.27, 2.2, 6.4); ctx.stroke();
      }
      function drawTeapot(st) {
        ctx.save();
        ctx.translate(st.x, st.y); ctx.rotate(st.tilt);
        ctx.scale(st.sx * TS * st.sc * (1 + st.sq), TS * st.sc * (1 - st.sq));
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        var line = '#7E3A60', gold = '#F2C14E', goldDk = '#C48A1E';
        // handle
        ctx.beginPath(); ctx.moveTo(0.3, -0.17); ctx.bezierCurveTo(0.66, -0.31, 0.68, 0.16, 0.3, 0.17);
        ctx.strokeStyle = line; ctx.lineWidth = 0.12; ctx.stroke();
        ctx.strokeStyle = potMid; ctx.lineWidth = 0.07; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 0.018;
        ctx.beginPath(); ctx.moveTo(0.36, -0.2); ctx.bezierCurveTo(0.58, -0.26, 0.62, -0.05, 0.57, 0.02); ctx.stroke();
        // spout
        ctx.fillStyle = line; spoutPath(0.025); ctx.fill();
        var sg = ctx.createLinearGradient(-0.3, -0.25, -0.62, 0.1);
        sg.addColorStop(0, '#FFFFFF'); sg.addColorStop(0.5, potMid); sg.addColorStop(1, potShade);
        ctx.fillStyle = sg; spoutPath(0); ctx.fill();
        ctx.fillStyle = gold; ctx.strokeStyle = line; ctx.lineWidth = 0.018;
        ctx.beginPath(); ctx.ellipse(SPOUT[0], SPOUT[1], 0.062, 0.026, -0.53, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#6B2C10'; ctx.beginPath(); ctx.ellipse(SPOUT[0] - 0.004, SPOUT[1] - 0.002, 0.04, 0.013, -0.53, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 0.016;
        ctx.beginPath(); ctx.moveTo(-0.36, -0.02); ctx.bezierCurveTo(-0.46, -0.03, -0.51, -0.1, -0.56, -0.2); ctx.stroke();
        // foot
        ctx.fillStyle = line; ctx.beginPath(); ell(0, 0.32, 0.215, 0.065); ctx.fill();
        ctx.fillStyle = gold; ctx.beginPath(); ell(0, 0.32, 0.19, 0.045); ctx.fill();
        // body
        ctx.fillStyle = line; ctx.beginPath(); ell(0, 0.02, 0.425, 0.355); ctx.fill();
        var bg = ctx.createRadialGradient(-0.14, -0.13, 0.03, 0, 0.02, 0.46);
        bg.addColorStop(0, '#FFFFFF'); bg.addColorStop(0.42, mixHex(potMid, '#FFFFFF', 0.45)); bg.addColorStop(0.8, potMid); bg.addColorStop(1, potShade);
        ctx.fillStyle = bg; ctx.beginPath(); ell(0, 0.02, 0.4, 0.33); ctx.fill();
        ctx.save(); ctx.beginPath(); ell(0, 0.02, 0.4, 0.33); ctx.clip();
        // polka dots
        ctx.fillStyle = 'rgba(255,255,255,.75)';
        [[-0.3, 0.12], [0.31, 0.14], [-0.17, 0.26], [0.17, 0.27], [0.0, 0.3], [-0.35, -0.05], [0.36, -0.03]].forEach(function (d) { ctx.beginPath(); circ(d[0], d[1], 0.022); ctx.fill(); });
        // lower gold band
        ctx.strokeStyle = gold; ctx.lineWidth = 0.022;
        ctx.beginPath(); ctx.ellipse(0, 0.12, 0.42, 0.13, 0, 0.1, Math.PI - 0.1); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 0.01;
        ctx.beginPath(); ctx.ellipse(0, 0.155, 0.42, 0.13, 0, 0.15, Math.PI - 0.15); ctx.stroke();
        ctx.restore();
        // rose garland across the shoulder
        rose(-0.25, -0.15, 0.05); rose(0, -0.2, 0.058); rose(0.25, -0.15, 0.05);
        ctx.fillStyle = '#FFFFFF';
        [[-0.125, -0.19], [0.125, -0.19]].forEach(function (d) { for (var p = 0; p < 5; p++) { var a = p / 5 * TAU; ctx.beginPath(); circ(d[0] + Math.cos(a) * 0.017, d[1] + Math.sin(a) * 0.017, 0.013); ctx.fill(); } });
        ctx.fillStyle = gold; ctx.beginPath(); circ(-0.125, -0.19, 0.01); circ(0.125, -0.19, 0.01); ctx.fill();
        // face
        var f = st.face;
        if (f.happy) {
          ctx.strokeStyle = '#4A1E38'; ctx.lineWidth = 0.026;
          ctx.beginPath(); ctx.arc(-0.12, 0.03, 0.045, Math.PI + 0.35, TAU - 0.35); ctx.stroke();
          ctx.beginPath(); ctx.arc(0.12, 0.03, 0.045, Math.PI + 0.35, TAU - 0.35); ctx.stroke();
        } else {
          var lx = f.lx * 0.012, ly = f.ly * 0.01;
          [-0.12, 0.12].forEach(function (ex) {
            ctx.fillStyle = '#2A1630'; ctx.beginPath(); ell(ex + lx, 0.02 + ly, 0.043, 0.054 * Math.max(0.1, f.open)); ctx.fill();
            if (f.open > 0.3) {
              ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); circ(ex + lx - 0.013, 0.003 + ly, 0.016); ctx.fill();
              ctx.beginPath(); circ(ex + lx + 0.015, 0.04 + ly, 0.007); ctx.fill();
            }
          });
        }
        ctx.fillStyle = 'rgba(255,110,150,.5)'; ctx.beginPath(); ell(-0.22, 0.08, 0.055, 0.03); ell(0.22, 0.08, 0.055, 0.03); ctx.fill();
        ctx.strokeStyle = '#4A1E38'; ctx.lineWidth = 0.02;
        if (f.smile > 0.5) {
          ctx.beginPath(); ctx.moveTo(-0.05, 0.075); ctx.quadraticCurveTo(0, 0.15, 0.05, 0.075); ctx.quadraticCurveTo(0, 0.088, -0.05, 0.075); ctx.closePath();
          ctx.fillStyle = '#7A2532'; ctx.fill(); ctx.stroke();
        } else {
          ctx.beginPath(); ctx.moveTo(-0.035, 0.08); ctx.quadraticCurveTo(0, 0.115, 0.035, 0.08); ctx.stroke();
        }
        // neck band, lid and knob
        ctx.fillStyle = line; ctx.beginPath(); ell(0, -0.275, 0.25, 0.07); ctx.fill();
        ctx.fillStyle = gold; ctx.beginPath(); ell(0, -0.275, 0.23, 0.055); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-0.215, -0.29); ctx.bezierCurveTo(-0.2, -0.44, 0.2, -0.44, 0.215, -0.29); ctx.ellipse(0, -0.29, 0.215, 0.045, 0, 0, Math.PI); ctx.closePath();
        ctx.fillStyle = line; ctx.save(); ctx.lineWidth = 0.05; ctx.strokeStyle = line; ctx.stroke(); ctx.restore();
        var lg = ctx.createRadialGradient(-0.07, -0.38, 0.01, 0, -0.3, 0.24);
        lg.addColorStop(0, '#FFFFFF'); lg.addColorStop(0.6, potMid); lg.addColorStop(1, potShade);
        ctx.fillStyle = lg; ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.8)';
        for (var p2 = 0; p2 < 5; p2++) { ctx.beginPath(); circ(-0.12 + p2 * 0.06, -0.33 - Math.sin(p2 / 4 * Math.PI) * 0.03, 0.012); ctx.fill(); }
        ctx.fillStyle = goldDk; ctx.beginPath(); rrect(-0.025, -0.47, 0.05, 0.06, 0.012); ctx.fill();
        ctx.fillStyle = line; ctx.beginPath(); circ(0, -0.48, 0.062); ctx.fill();
        var kg = ctx.createRadialGradient(-0.02, -0.5, 0.005, 0, -0.48, 0.06);
        kg.addColorStop(0, '#FFFFFF'); kg.addColorStop(0.5, mixHex(potMid, '#FFFFFF', 0.3)); kg.addColorStop(1, potShade);
        ctx.fillStyle = kg; ctx.beginPath(); circ(0, -0.48, 0.045); ctx.fill();
        // shine
        ctx.fillStyle = 'rgba(255,255,255,.85)';
        ctx.beginPath(); ell(-0.25, -0.04, 0.07, 0.03, -0.9); ctx.fill();
        ctx.beginPath(); circ(-0.3, 0.06, 0.014); ctx.fill();
        ctx.restore();
      }
      function teapotPt(st, lx, ly) {   // teapot-local → table units
        var c = Math.cos(st.tilt), s = Math.sin(st.tilt), x = lx * st.sx * TS * st.sc, y = ly * TS * st.sc;
        return [st.x + x * c - y * s, st.y + x * s + y * c];
      }

      // ── super: the three-tier cake stand ──
      function macaron(x, y, w, col) {
        var h = w * 0.34, dk = mixHex(col, '#7A3A60', 0.32), lt = mixHex(col, '#FFFFFF', 0.55), k;
        var yb = y - h * 0.62, yc = yb - h * 0.34, yt = yc - h * 0.06;       // bottom-shell top, cream top, top-shell base
        function shells(g) {
          ctx.beginPath();
          ctx.moveTo(x - w / 2 - g, yb); ctx.ellipse(x, yb, w / 2 + g, h * 0.62 + g, 0, Math.PI, 0, true); ctx.closePath();
          ctx.moveTo(x - w / 2 - g, yt); ctx.ellipse(x, yt, w / 2 + g, h + g, 0, Math.PI, 0); ctx.closePath();
          rrect(x - w * 0.47 - g, yc - g, w * 0.94 + 2 * g, (yb - yc) + 2 * g, h * 0.12);
        }
        ctx.fillStyle = '#6E3E5C'; shells(0.012); ctx.fill();
        var g = ctx.createLinearGradient(0, yt - h, 0, y);
        g.addColorStop(0, lt); g.addColorStop(0.45, col); g.addColorStop(0.55, col); g.addColorStop(1, dk);
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(x - w / 2, yb); ctx.ellipse(x, yb, w / 2, h * 0.62, 0, Math.PI, 0, true); ctx.closePath();
        ctx.moveTo(x - w / 2, yt); ctx.ellipse(x, yt, w / 2, h, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#FFF8EE'; ctx.beginPath(); rrect(x - w * 0.47, yc, w * 0.94, yb - yc, h * 0.12); ctx.fill();   // cream
        ctx.fillStyle = hexA(dk, 0.75); ctx.beginPath();                                                             // ruffled feet
        for (k = 0; k < 7; k++) { circ(x - w * 0.42 + k * w * 0.14, yt + h * 0.02, h * 0.07); circ(x - w * 0.42 + k * w * 0.14, yb + h * 0.02, h * 0.06); }
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ell(x - w * 0.17, yt - h * 0.62, w * 0.15, h * 0.17, -0.2); ctx.fill();
      }
      function strawberry(x, y, r) {
        ctx.fillStyle = '#7A1E2E'; ctx.beginPath(); heartShape(ctx, x, y, r * 1.12); ctx.fill();
        var g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r * 1.1);
        g.addColorStop(0, '#FF8A8A'); g.addColorStop(0.6, '#F23A4E'); g.addColorStop(1, '#C21E3A');
        ctx.fillStyle = g; heartShape(ctx, x, y, r); ctx.fill();
        ctx.fillStyle = '#FFE680';
        [[-0.4, -0.15], [0.35, -0.2], [0, 0.05], [-0.25, 0.3], [0.25, 0.28], [0, 0.55], [-0.5, 0.1], [0.5, 0.05]].forEach(function (d) { ctx.beginPath(); ell(x + d[0] * r, y + d[1] * r, r * 0.06, r * 0.09); ctx.fill(); });
        ctx.fillStyle = '#4FB86E';
        for (var k = 0; k < 5; k++) { var a = Math.PI + 0.35 + k * 0.6; ctx.beginPath(); ell(x + Math.cos(a) * r * 0.28, y - r * 0.5 + Math.sin(a) * r * 0.16, r * 0.24, r * 0.1, a); ctx.fill(); }
        ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ell(x - r * 0.4, y - r * 0.15, r * 0.14, r * 0.08, -0.6); ctx.fill();
      }
      function plate(y, rx) {
        var ry = rx * 0.24;
        ctx.fillStyle = '#8E5C78'; ctx.beginPath(); ell(0, y + 0.02, rx + 0.02, ry + 0.03); ctx.fill();
        ctx.fillStyle = mixHex('#F4C6DA', primary, 0.15); ctx.beginPath(); ell(0, y + 0.022, rx, ry); ctx.fill();
        var g = ctx.createLinearGradient(0, y - ry, 0, y + ry);
        g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, '#FBE6EF');
        ctx.fillStyle = g; ctx.beginPath(); ell(0, y, rx, ry); ctx.fill();
        ctx.strokeStyle = '#E8B54A'; ctx.lineWidth = 0.014; ctx.beginPath(); ctx.ellipse(0, y, rx * 0.97, ry * 0.94, 0, 0, TAU); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.95)';
        for (var k = 0; k < 14; k++) { var a = (k + 0.5) / 14 * Math.PI; ctx.beginPath(); ell(Math.cos(a) * rx, y + Math.sin(a) * ry + 0.02, 0.026 * Math.max(0.3, Math.sin(a)), 0.016, 0); ctx.fill(); }
      }
      function drawTier(k) {
        var ty = TIERS[k][0], rx = TIERS[k][1], mw = 0.13 + 0.01 * (2 - k);
        plate(ty, rx);
        if (k === 0) {
          macaron(-0.3, ty - 0.03, mw, MAC[0]); macaron(0.3, ty - 0.03, mw, MAC[1]);
          macaron(-0.15, ty + 0.0, mw, MAC[2]); macaron(0.15, ty + 0.0, mw, MAC[3]); strawberry(0, ty - 0.05, 0.07);
        } else if (k === 1) {
          macaron(-0.2, ty - 0.02, mw, MAC[4]); macaron(0.2, ty - 0.02, mw, MAC[5]);
          strawberry(-0.04, ty - 0.06, 0.065); macaron(0.04, ty + 0.01, mw, MAC[0]);
        } else {
          macaron(-0.11, ty - 0.005, mw * 0.9, MAC[2]); macaron(0.11, ty - 0.005, mw * 0.9, MAC[1]);
          strawberry(0, ty - 0.1, 0.085);
        }
      }
      function drawStand(t) {
        var q0 = prog(t, [T.stand[0], T.stand[0] + 0.07]);
        if (q0 <= 0) return;
        ctx.save(); ctx.translate(STAND[0], STAND[1]); ctx.scale(SSC, SSC);
        // rod + foot (the rod grows up with the tiers)
        var rodH = 0.08 - TIERS[0][0] + (TIERS[0][0] - TIERS[2][0]) * easeOut(prog(t, [T.stand[0], T.stand[2] + 0.04]));
        ctx.fillStyle = '#C48A1E'; ctx.beginPath(); rrect(-0.024, -rodH, 0.048, rodH, 0.02); ctx.fill();
        ctx.fillStyle = '#F2C14E'; ctx.beginPath(); rrect(-0.012, -rodH, 0.018, rodH, 0.008); ctx.fill();
        ctx.fillStyle = '#C48A1E'; ctx.beginPath(); ell(0, 0.01, 0.14, 0.04); ctx.fill();
        ctx.fillStyle = '#F2C14E'; ctx.beginPath(); ell(0, 0.0, 0.12, 0.03); ctx.fill();
        for (var k = 0; k < 3; k++) {
          var q = prog(t, [T.stand[k], T.stand[k] + 0.075]);
          if (q <= 0 || !tierSpr[k]) continue;
          var ty = TIERS[k][0], sc = easeOutBack(q), sp = tierSpr[k];
          ctx.save(); ctx.translate(0, ty); ctx.scale(sc, sc); ctx.translate(0, -ty);
          ctx.drawImage(sp[0], sp[1], sp[2], sp[3], sp[4]);
          ctx.restore();
        }
        ctx.restore();
      }
      function drawBowl(n) {
        var x = BOWL[0], y = BOWL[1];
        ctx.save(); ctx.translate(x, y); ctx.scale(1.35, 1.35); ctx.translate(-x, -y);
        ctx.lineJoin = 'round';
        // cubes peeking out (behind the front rim)
        var cubes = [[-0.05, -0.115, 0.2], [0.05, -0.12, -0.25], [0.0, -0.15, 0.05]];
        for (var k = 0; k < Math.min(n, 3); k++) sugarCube(x + cubes[k][0], y + cubes[k][1], 0.042, cubes[k][2], 1);
        ctx.fillStyle = '#7A4A68'; ctx.beginPath();
        ctx.moveTo(x - 0.17, y - 0.1); ctx.bezierCurveTo(x - 0.17, y + 0.0, x - 0.1, y + 0.03, x, y + 0.03);
        ctx.bezierCurveTo(x + 0.1, y + 0.03, x + 0.17, y + 0.0, x + 0.17, y - 0.1); ctx.ellipse(x, y - 0.1, 0.17, 0.045, 0, 0, Math.PI); ctx.closePath();
        ctx.lineWidth = 0.03; ctx.strokeStyle = '#7A4A68'; ctx.stroke();
        var g = ctx.createLinearGradient(x - 0.17, 0, x + 0.17, 0);
        g.addColorStop(0, '#FFE3EE'); g.addColorStop(0.35, '#FFFFFF'); g.addColorStop(1, mixHex('#E9B8CF', primary, 0.15));
        ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = '#E8B54A'; ctx.lineWidth = 0.012; ctx.beginPath(); ctx.ellipse(x, y - 0.075, 0.165, 0.04, 0, 0.15, Math.PI - 0.15); ctx.stroke();
        ctx.fillStyle = hexA(heartCol, 0.85); heartShape(ctx, x, y - 0.025, 0.035); ctx.fill();
        ctx.strokeStyle = '#E8B54A'; ctx.lineWidth = 0.014; ctx.beginPath(); ctx.ellipse(x, y - 0.1, 0.17, 0.045, 0, 0, Math.PI); ctx.stroke();
        ctx.restore();
      }
      function sugarCube(x, y, r, rot, a) {
        if (a <= 0) return;
        ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = a;
        ctx.fillStyle = '#9C8AB0'; ctx.beginPath(); rrect(-r - 0.008, -r - 0.008, 2 * r + 0.016, 2 * r + 0.016, r * 0.35); ctx.fill();
        var g = ctx.createLinearGradient(-r, -r, r, r);
        g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.6, '#F7F2FF'); g.addColorStop(1, '#D8CDE8');
        ctx.fillStyle = g; ctx.beginPath(); rrect(-r, -r, 2 * r, 2 * r, r * 0.3); ctx.fill();
        ctx.fillStyle = 'rgba(200,185,225,.7)';
        ctx.beginPath(); circ(r * 0.3, r * 0.2, r * 0.09); circ(-r * 0.25, r * 0.45, r * 0.07); circ(r * 0.5, -r * 0.4, r * 0.06); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.beginPath(); ell(-r * 0.4, -r * 0.45, r * 0.3, r * 0.14, -0.4); ctx.fill();
        ctx.restore();
      }

      // ─── state over time ───
      function cupPos(i, t) {      // i: 0 bear (left), 1 bunny (right) → [x, y(bottom), rot]
        var sgn = i ? 1 : -1, rx = sgn * HOLD[0], ry = HOLD[1] + Math.sin(t * 0.003 + i * 2) * 0.012;
        var ql = easeInOut(prog(t, T.lift)), qd = T.down ? easeInOut(prog(t, T.down)) : 0;
        var k = ql * (1 - qd);
        var x = lerp(rx, sgn * CLX, k), y = lerp(ry, CLY, k) - Math.sin(Math.PI * ql) * 0.08 * (1 - qd);
        var rot = -sgn * CLT * k;
        var tc = ms(T.clink), dt = t - tc;
        if (dt > 0) {
          x += sgn * 0.05 * Math.sin(Math.PI * clamp01(dt / 240)) * (1 - qd);
          y += Math.sin(t * 0.004) * 0.015 * k;
        }
        return [x, y, rot, k];
      }
      function fillOf(i, t) { return easeInOut(prog(t, i ? T.fillB : T.fillA)); }
      function teapotState(t) {
        var st = { x: 0, y: 0, tilt: 0, sx: 1, sc: 1, sq: 0, face: { open: 1, happy: false, smile: 0.3, lx: 0, ly: 0 } };
        var qi = prog(t, T.inn), qa = easeInOut(prog(t, T.tiltA)), qt = prog(t, T.turn), qr = prog(t, T.rest);
        // float in from the upper left (over the bear), swooping down into the middle
        var sx0 = -(W * 0.5 / u) - 0.6, sy0 = -1.85;
        var e = easeOut(qi);
        st.x = lerp(sx0, PA[0], e); st.y = lerp(sy0, PA[1], easeInOut(qi)) - Math.sin(Math.PI * qi) * 0.18;
        st.tilt = 0.18 * Math.sin(Math.PI * qi) * (1 - qa) - TILT * qa;
        if (qt > 0) {
          var et = easeInOut(qt);
          st.x = lerp(PA[0], PB[0], et); st.y = PA[1] - Math.sin(Math.PI * qt) * 0.2;
          st.tilt = lerp(-TILT, TILT, et); st.sx = Math.cos(Math.PI * et);
          if (Math.abs(st.sx) < 0.08) st.sx = st.sx < 0 ? -0.08 : 0.08;
        }
        if (qr > 0) {
          var er = easeInOut(qr);
          st.x = lerp(PB[0], REST[0], er); st.y = lerp(PB[1], isSuper ? REST_S : REST[1], er); st.tilt = lerp(TILT, 0, easeOut(qr)); st.sx = -1;
        }
        // a little extra tilt while the tea flows
        var pa = prog(t, T.pourA), pb = prog(t, T.pourB);
        st.tilt += -0.08 * Math.sin(Math.PI * pa) + 0.08 * Math.sin(Math.PI * pb);
        // idle float
        var floaty = 1 - 0.7 * (Math.sin(Math.PI * pa) + Math.sin(Math.PI * pb));
        st.y += Math.sin(t * 0.0042) * 0.03 * floaty; st.tilt += Math.sin(t * 0.0033) * 0.03 * floaty;
        st.sc = qi > 0 ? Math.min(1, 0.6 + 0.4 * easeOutBack(clamp01(qi * 1.6))) : 0.6;
        // super: a happy little hop (two bounces with squash & stretch)
        if (T.hop) {
          var qh = prog(t, T.hop);
          if (qh > 0 && qh < 1) {
            var ph = (qh * 2) % 1, hgt = Math.sin(Math.PI * ph);
            st.y -= hgt * 0.2 * (qh < 0.5 ? 1 : 0.7);
            st.sq = ph < 0.12 ? -0.1 * Math.sin(ph / 0.12 * Math.PI) : ph > 0.88 ? 0.1 * Math.sin((ph - 0.88) / 0.12 * Math.PI) : -0.05 * hgt;
            st.tilt += Math.sin(qh * TAU * 2) * 0.12;
          }
        }
        var tc = ms(T.clink);
        st.face.happy = (t > tc - 120 && !(T.hop && t < ms(T.hop[0]) && t > tc + 1100)) || (T.hop && t > ms(T.hop[0]));
        st.face.smile = t > ms(T.rest[0]) ? 1 : 0.3;
        var bq = (t - ms(T.blink) - 300) / 180; st.face.open = bq > 0 && bq < 1 ? Math.abs(Math.cos(bq * Math.PI)) : 1;
        return st;
      }

      var raf = 0, killed = false, t0 = performance.now();
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280);
        cv.style.opacity = Math.min(clamp01(t / 220), gFade).toFixed(3);
        ctx.clearRect(0, 0, W, H);
        var i, k, q, tc = ms(T.clink), dc = t - tc;

        // 1. backdrop: glow, bokeh, bunting, twinkles, bulbs
        ctx.drawImage(back, 0, 0, W, H);
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < twk.length; i++) {
          var w0 = twk[i], tw = 0.3 + 0.7 * Math.pow(0.5 + 0.5 * Math.sin(t / 1000 * w0.rate + w0.ph), 2);
          ctx.fillStyle = hexA(w0.col, 0.75 * tw);
          sparkPath(ctx, w0.x * W, topY + 0.5 * u + w0.y * (Q(-0.4) - topY - 0.5 * u), (2 + 2.5 * tw) * w0.r * unit + 0.8); ctx.fill();
        }
        ctx.beginPath();
        for (i = 0; i < bulbs.length; i++) {
          var bl = bulbs[i], ba = 0.55 + 0.45 * Math.sin(t * 0.006 + bl[2] * 1.7);
          glowDot(sprWarm, bl[0], bl[1], 0.13 * u, 0.7 * ba);
          ctx.moveTo(bl[0] + 0.022 * u, bl[1]); ctx.arc(bl[0], bl[1], 0.022 * u, 0, TAU);
        }
        ctx.fillStyle = '#FFF6D8'; ctx.fill();
        ctx.globalCompositeOperation = 'source-over';

        // world transform: table units
        ctx.save(); ctx.translate(TX, TY); ctx.scale(u, u);
        var pot = teapotState(t);
        var potTip = teapotPt(pot, SPOUT[0], SPOUT[1]);

        // 2. super: swirl (back half)
        var swA = 0;
        if (T.swirl) swA = clamp01(prog(t, T.swirl) * 5) * clamp01((dur - t) / 500);
        function drawSwirl(front) {
          if (swA <= 0) return;
          var ts = (t - ms(T.swirl[0])) / 1000;
          for (var j = 0; j < swirl.length; j++) {
            var S = swirl[j], a = S.a + ts * 1.5 * S.sp, sa = Math.sin(a);
            if ((sa >= 0) !== front) continue;
            var rise = ts * 0.14;
            var px = Math.cos(a) * 2.0 * S.rr, py = -0.5 + S.y0 + sa * 0.42 * S.rr - rise + Math.sin(ts * 3 + S.ph) * 0.04;
            var sc = S.size * (0.8 + 0.25 * sa);
            ctx.save(); ctx.translate(px, py); ctx.rotate(S.rot + S.vr * ts); ctx.scale(1, 0.4 + 0.6 * Math.abs(Math.cos(ts * 4 + S.ph)));
            ctx.globalAlpha = swA * (0.65 + 0.35 * sa);
            ctx.fillStyle = S.col;
            if (S.kind) heartShape(ctx, 0, 0, sc * 0.85);
            else { ctx.beginPath(); ctx.moveTo(0, -sc); ctx.quadraticCurveTo(sc * 0.9, -sc * 0.2, 0, sc); ctx.quadraticCurveTo(-sc * 0.9, -sc * 0.2, 0, -sc); }
            ctx.fill();
            ctx.restore();
          }
        }
        drawSwirl(false);

        // 3. the two friends (behind the table)
        var blinkQ = (t - ms(T.blink)) / 170, blink = blinkQ > 0 && blinkQ < 1 ? Math.abs(Math.cos(blinkQ * Math.PI)) : 1;
        var blinkQ2 = (t - ms(T.blink) - 90) / 170, blink2 = blinkQ2 > 0 && blinkQ2 < 1 ? Math.abs(Math.cos(blinkQ2 * Math.PI)) : 1;
        var ql = easeInOut(prog(t, T.lift)), qd = T.down ? easeInOut(prog(t, T.down)) : 0, lean = ql * (1 - qd * 0.85);
        var happy = dc > -60 && (!T.down || t < ms(T.wow[0]) || (T.hop && t > ms(T.hop[0]) + 300));
        var wow = T.wow && t >= ms(T.wow[0]) && !happy;
        var bump = dc > 0 ? 0.05 * Math.exp(-dc / 160) * Math.sin(dc / 1000 * TAU * 3) : 0;
        var cheer = dc > 0 ? easeOutBack(clamp01(dc / 280)) * (T.down ? 1 - easeInOut(prog(t, T.down)) : 1) : 0;
        if (T.hop) cheer = Math.max(cheer, easeOutBack(prog(t, [T.hop[0], T.hop[0] + 0.06])));
        var breath = Math.sin(t * 0.0035) * 0.012;
        var bearSt = { x: -CHX, y: CHY, lean: 0.14 * lean + Math.sin(t * 0.0025) * 0.02, sq: breath + bump, wave: lerp(0.35, 2.55, cheer) + Math.sin(t * 0.02) * 0.15 * cheer,
                       open: blink, happy: happy, star: wow ? 1 : 0, tw: t * 0.008, smile: t > ms(T.fillA[1]) ? 1 : 0.3, lookX: pot.x, lookY: pot.y, lx: 0, ly: 0 };
        var bunSt = { x: CHX, y: CHY, lean: -0.14 * lean + Math.sin(t * 0.0025 + 1.3) * 0.02, sq: -breath * 0.8 + bump, wave: lerp(0.35, 2.55, cheer) + Math.sin(t * 0.02 + 1) * 0.15 * cheer,
                      open: blink2, happy: happy, star: wow ? 1 : 0, tw: t * 0.008, smile: t > ms(T.fillB[1]) ? 1 : 0.3, lookX: pot.x, lookY: pot.y, lx: 0, ly: 0, teeth: true,
                      ear: Math.sin(t * 0.006) * 0.04 + (dc > 0 ? 0.25 * Math.exp(-dc / 300) * Math.sin(dc * 0.03) : 0) };
        if (t > ms(T.rest[0])) { bearSt.lookX = CHX - 0.2; bearSt.lookY = CHY - 0.6; bunSt.lookX = -CHX + 0.2; bunSt.lookY = CHY - 0.6; }
        if (wow) { bearSt.lookX = bunSt.lookX = 0; bearSt.lookY = bunSt.lookY = -0.5; }
        drawBear(bearSt);
        drawBunny(bunSt);

        // 4. the table
        ctx.restore();
        ctx.drawImage(tableL, 0, 0, W, H);
        ctx.save(); ctx.translate(TX, TY); ctx.scale(u, u);
        // soft warm light pooling on the cloth
        ctx.globalCompositeOperation = 'lighter';
        var pl = ctx.createRadialGradient(0, -0.05, 0, 0, -0.05, 1.5);
        pl.addColorStop(0, hexA(accent, 0.12 + (dc > 0 ? 0.12 * Math.exp(-dc / 400) : 0))); pl.addColorStop(1, hexA(accent, 0));
        ctx.fillStyle = pl; ctx.fillRect(-1.6, -0.6, 3.2, 1.2);
        ctx.globalCompositeOperation = 'source-over';

        // 5. super: cake stand pops up
        if (T.stand) drawStand(t);

        // 6. sugar bowl
        var sugLeft = 3 - (t > ms(T.sugA[0]) ? 1 : 0) - (t > ms(T.sugB[0]) ? 1 : 0);
        drawBowl(sugLeft);

        // 7. saucers, cups, the arms holding them
        var cups = [cupPos(0, t), cupPos(1, t)];
        for (i = 0; i < 2; i++) drawSaucer((i ? 1 : -1) * CUPX, CUPY, cupCol[i], i);
        for (i = 0; i < 2; i++) {
          var cp = cups[i], fl = fillOf(i, t), pr = prog(t, i ? T.pourB : T.pourA), sgA = prog(t, i ? T.sugB : T.sugA);
          var plopT = t - ms((i ? T.sugB : T.sugA)[1]);
          drawCup(cp[0], cp[1], cp[2], i ? 1 : -1, cupCol[i], fl, function (sy, srx, sry) {
            // ripples while pouring / after the sugar plop
            var rings = [];
            if (pr > 0 && pr < 1) for (var r = 0; r < 2; r++) rings.push(((t * 0.0025 + r * 0.5) % 1));
            if (plopT > 0 && plopT < 600) rings.push(plopT / 600);
            for (var rr = 0; rr < rings.length; rr++) {
              var rq = rings[rr];
              ctx.strokeStyle = 'rgba(255,225,180,' + (0.6 * (1 - rq)).toFixed(3) + ')'; ctx.lineWidth = 0.008;
              ctx.beginPath(); ctx.ellipse(0, sy, srx * (0.15 + 0.75 * rq), sry * (0.15 + 0.75 * rq), 0, 0, TAU); ctx.stroke();
            }
          });
          // paw on the handle (arm from the shoulder)
          var st = i ? bunSt : bearSt, C = i ? BUN : BEAR;
          var sh = charPt(st, i ? -0.27 : 0.27, -0.12);
          var c = Math.cos(cp[2]), s = Math.sin(cp[2]), hx = (i ? 1 : -1) * 0.25 * CS, hy = -0.165 * CS;
          var px = cp[0] + hx * c - hy * s, py = cp[1] + hx * s + hy * c;
          armTo(sh[0], sh[1], px, py, 0.15, 0.092, C);
          ctx.fillStyle = i ? '#FFD6E4' : '#F7DFB8'; ctx.beginPath(); ell(px, py + 0.02, 0.05, 0.035); ctx.fill();
        }

        // 8. tea streams (glossy arcs from the spout)
        for (i = 0; i < 2; i++) {
          var R = i ? T.pourB : T.pourA, s0 = ms(R[0]), s1 = ms(R[1]);
          if (t < s0 || t > s1 + 160) continue;
          var hd = clamp01((t - s0) / 110), tl = clamp01((t - s1) / 150);
          var cpp = cups[i], cfl = fillOf(i, t);
          var ex = cpp[0], ey = cpp[1] + (RIMY + Math.min(0.03, (1 - cfl) * 0.085)) * CS;
          var dxs = teapotPt(pot, SPOUT[0] + SPDIR[0] * 0.25, SPOUT[1] + SPDIR[1] * 0.25);
          var cx0 = potTip[0] + (dxs[0] - potTip[0]) * 0.9, cy0 = potTip[1] + (dxs[1] - potTip[1]) * 0.9;
          var NPT = 16, pts = [];
          for (k = 0; k <= NPT; k++) {
            var ub = lerp(tl, hd, k / NPT), mb = 1 - ub;
            pts.push([mb * mb * potTip[0] + 2 * mb * ub * cx0 + ub * ub * ex, mb * mb * potTip[1] + 2 * mb * ub * cy0 + ub * ub * ey]);
          }
          ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          var passes = [[0.075, '#6E3410', 1], [0.054, '#C9752F', 1], [0.026, '#EAA65E', 1]];
          for (var pp = 0; pp < passes.length; pp++) {
            ctx.strokeStyle = passes[pp][1]; ctx.lineWidth = passes[pp][0];
            ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (k = 1; k < pts.length; k++) ctx.lineTo(pts[k][0], pts[k][1]); ctx.stroke();
          }
          ctx.strokeStyle = 'rgba(255,240,210,.85)'; ctx.lineWidth = 0.011;
          ctx.beginPath(); ctx.moveTo(pts[0][0] - 0.01, pts[0][1] - 0.006); for (k = 1; k < pts.length; k++) ctx.lineTo(pts[k][0] - 0.012, pts[k][1] - 0.004); ctx.stroke();
          ctx.setLineDash([0.035, 0.08]); ctx.lineDashOffset = -t * 0.0011;
          ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 0.008;
          ctx.beginPath(); ctx.moveTo(pts[0][0] + 0.008, pts[0][1]); for (k = 1; k < pts.length; k++) ctx.lineTo(pts[k][0] + 0.008, pts[k][1]); ctx.stroke();
          ctx.setLineDash([]);
          // tiny droplets bouncing where it lands
          if (hd >= 1 && tl <= 0) {
            for (k = 0; k < 4; k++) {
              var dq = ((t * 0.003 + k * 0.27) % 1), da = -Math.PI / 2 + (k - 1.5) * 0.55;
              ctx.fillStyle = 'rgba(214,140,70,' + (0.9 * (1 - dq)).toFixed(3) + ')';
              ctx.beginPath(); circ(ex + Math.cos(da) * 0.1 * dq, ey + Math.sin(da) * 0.13 * dq + 0.2 * dq * dq, 0.012 * (1 - dq * 0.5)); ctx.fill();
            }
          }
        }

        // 9. sugar cubes hop from the bowl into the tea ("plop!") with little splashes
        for (i = 0; i < 2; i++) {
          var SR = i ? T.sugB : T.sugA, sq0 = prog(t, SR), sEnd = t - ms(SR[1]);
          var cq = cups[i];
          var txs = cq[0], tys = cq[1] + (RIMY + 0.02) * CS;
          if (sq0 > 0 && sq0 < 1) {
            var bx0 = BOWL[0] + (i ? 0.07 : -0.07), by0 = BOWL[1] - 0.2;
            var xs = lerp(bx0, txs, sq0), ys = lerp(by0, tys, sq0) - Math.sin(Math.PI * sq0) * 0.5;
            var cubeA = sq0 > 0.85 ? 1 - (sq0 - 0.85) / 0.15 : 1;
            sugarCube(xs, ys, 0.045 * (1 - 0.3 * Math.max(0, sq0 - 0.8) / 0.2), (i ? 1 : -1) * sq0 * 5, cubeA);
          }
          if (sEnd > 0 && sEnd < 650) {
            var spq = sEnd / 650;
            for (k = 0; k < 7; k++) {
              var sa2 = -Math.PI / 2 + (k - 3) * 0.33, sv = 0.2 + (k % 2) * 0.06;
              var dxp = txs + Math.cos(sa2) * sv * spq * 1.2, dyp = tys + Math.sin(sa2) * sv * spq * 1.4 + 0.9 * spq * spq;
              if (dyp > tys + 0.02 && spq > 0.3) continue;
              ctx.fillStyle = k % 3 === 0 ? 'rgba(255,240,220,' + (1 - spq).toFixed(3) + ')' : 'rgba(205,125,55,' + (1 - spq).toFixed(3) + ')';
              ctx.beginPath(); ell(dxp, dyp, 0.016 * (1 - spq * 0.4), 0.02 * (1 - spq * 0.4)); ctx.fill();
            }
            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = hexA('#FFFFFF', 0.9 * (1 - spq));
            sparkPath(ctx, txs + 0.12, tys - 0.1 - 0.06 * spq, 0.04 * (1 - spq * 0.5)); ctx.fill();
            sparkPath(ctx, txs - 0.11, tys - 0.06 - 0.05 * spq, 0.028 * (1 - spq * 0.5)); ctx.fill();
            ctx.globalCompositeOperation = 'source-over';
          }
        }

        // 10. steam rises from the cups and curls into hearts
        for (i = 0; i < 2; i++) {
          var st0 = ms((i ? T.fillB : T.fillA)[1]) + 60, cs = cups[i];
          if (t < st0) continue;
          var sxs = cs[0] + Math.sin(cs[2]) * 0.27 * CS, sys = cs[1] - Math.cos(cs[2]) * 0.27 * CS + 0.01;
          var per = 760, life = 1500;
          for (var n = 0; n < 3; n++) {
            var age = t - st0 - n * per;
            if (age < 0 || age > life) continue;
            var fq = clamp01(age / 520), rq2 = clamp01((age - 380) / (life - 380));
            var hk = 0.0105 * (0.8 + 0.35 * rq2) * (i ? 1 : 0.95);
            var hx0 = sxs + Math.sin(age * 0.004 + i * 2 + n) * 0.03 * (1 - fq * 0.5), hy0 = sys - 0.2 - 0.25 * fq - 0.55 * easeOut(rq2);
            hy0 = Math.max(hy0, (topY - TY) / u + 0.5);
            var a0 = (age < 160 ? age / 160 : 1) * (1 - rq2) * 0.85;
            if (a0 <= 0) continue;
            // the rising wisp below the heart (detaches as it floats away)
            var wa = a0 * (1 - rq2 * 1.6);
            ctx.lineCap = 'round';
            if (wa > 0) {
              ctx.strokeStyle = 'rgba(255,255,255,' + (0.3 * wa).toFixed(3) + ')'; ctx.lineWidth = 0.022;
              ctx.beginPath();
              for (k = 0; k <= 10; k++) {
                var wq = k / 10, wy = lerp(sys - 0.02, hy0 + 17 * hk, wq * fq + (1 - fq) * wq * 0.5);
                var wx = lerp(sxs, hx0, wq) + Math.sin(wq * 7 - age * 0.01) * 0.025 * (1 - wq * 0.6);
                if (k) ctx.lineTo(wx, wy); else ctx.moveTo(wx, wy);
              }
              ctx.stroke();
            }
            // the heart, drawn from its bottom tip up both sides
            var hp = easeOut(fq);
            for (var pass = 0; pass < 2; pass++) {
              ctx.strokeStyle = pass ? 'rgba(255,255,255,' + (0.75 * a0).toFixed(3) + ')' : hexA(mixHex(heartCol, '#FFFFFF', 0.5), 0.3 * a0);
              ctx.lineWidth = pass ? 0.016 : 0.05;
              ctx.beginPath();
              for (var side = -1; side <= 1; side += 2) {
                for (k = 0; k <= 18; k++) {
                  var ht = Math.PI + side * hp * Math.PI * k / 18, hxy = heartXY(ht);
                  var wob = Math.sin(k * 0.8 + age * 0.012) * 0.006 * (1 - hp);
                  var X = hx0 + hxy[0] * hk + wob, Y = hy0 + hxy[1] * hk;
                  if (k) ctx.lineTo(X, Y); else ctx.moveTo(X, Y);
                }
              }
              ctx.stroke();
            }
          }
        }

        // 11. the teapot (with sparkles trailing as it floats in)
        if (prog(t, T.inn) < 1) {
          ctx.globalCompositeOperation = 'lighter';
          for (k = 1; k <= 6; k++) {
            var tp = teapotState(t - k * 45);
            glowDot(sprWarm, tp.x + 0.25, tp.y + 0.12, 0.14 - k * 0.015, 0.5 * (1 - k / 7));
          }
          ctx.globalCompositeOperation = 'source-over';
        }
        if (t > ms(T.rest[0])) { pot.face.lx = 0; pot.face.ly = 1; }
        else {
          var tcup = cups[t < ms(T.turn[0]) ? 0 : 1], dpx = tcup[0] - pot.x, dpy = tcup[1] - pot.y, dpl = Math.sqrt(dpx * dpx + dpy * dpy) || 1;
          var cR = Math.cos(-pot.tilt), sR = Math.sin(-pot.tilt);
          pot.face.lx = (dpx * cR - dpy * sR) / dpl * pot.sx; pot.face.ly = (dpx * sR + dpy * cR) / dpl;
        }
        drawTeapot(pot);

        // 12. clink! flash, rings, sparkles, hearts
        if (dc > -10 && dc < 1300) {
          var cxk = 0, cyk = CLY + RIMY * CS * Math.cos(CLT) - 0.02;
          ctx.globalCompositeOperation = 'lighter';
          var fq2 = clamp01(dc / 500);
          if (fq2 < 1) glowDot(sprWarm, cxk, cyk, 0.2 + 0.55 * easeOut(fq2), 0.95 * (1 - fq2));
          var sq3 = clamp01(dc / 420);
          if (sq3 < 1) {
            ctx.fillStyle = hexA('#FFFBEA', 1 - sq3 * sq3);
            ctx.save(); ctx.translate(cxk, cyk); ctx.rotate(sq3 * 0.6);
            sparkPath(ctx, 0, 0, 0.09 + 0.26 * easeOutBack(clamp01(sq3 * 2.2)) * (1 - 0.5 * sq3)); ctx.fill();
            ctx.rotate(Math.PI / 4); sparkPath(ctx, 0, 0, (0.05 + 0.13 * easeOutBack(clamp01(sq3 * 2.2))) * (1 - 0.5 * sq3)); ctx.fill();
            ctx.restore();
          }
          for (var ri = 0; ri < 2; ri++) {
            var rq3 = (dc - ri * 120) / 560;
            if (rq3 <= 0 || rq3 >= 1) continue;
            ctx.strokeStyle = hexA(ri ? accent : '#FFF6D2', 0.85 * Math.pow(1 - rq3, 1.4)); ctx.lineWidth = 0.02 * (1 - rq3) + 0.006;
            ctx.beginPath(); ctx.arc(cxk, cyk, 0.08 + 0.42 * easeOut(rq3), 0, TAU); ctx.stroke();
          }
          var kq = clamp01(dc / 750);
          if (kq < 1) for (k = 0; k < burst.length; k++) {
            var B = burst[k], kr = (0.12 + 0.5 * easeOut(kq)) * B.sp;
            ctx.fillStyle = hexA(B.col, 1 - kq);
            sparkPath(ctx, cxk + Math.cos(B.a) * kr, cyk + Math.sin(B.a) * kr * 0.85, 0.055 * (1 - kq * 0.6)); ctx.fill();
          }
          // "ting" lines
          var lq = clamp01(dc / 380);
          if (lq < 1) {
            ctx.strokeStyle = hexA('#FFFFFF', 0.95 * (1 - lq)); ctx.lineWidth = 0.016; ctx.lineCap = 'round';
            ctx.beginPath();
            for (k = -1; k <= 1; k++) {
              var la2 = -Math.PI / 2 + k * 0.55, l0 = 0.1 + 0.08 * lq, l1 = 0.2 + 0.1 * lq;
              ctx.moveTo(cxk + Math.cos(la2) * l0, cyk + Math.sin(la2) * l0); ctx.lineTo(cxk + Math.cos(la2) * l1, cyk + Math.sin(la2) * l1);
            }
            ctx.stroke();
          }
          ctx.globalCompositeOperation = 'source-over';
          for (k = 0; k < bHearts.length; k++) {
            var Hh = bHearts[k], hq = (dc - Hh.dl) / 1150;
            if (hq <= 0 || hq >= 1) continue;
            var hxp = cxk + Hh.dx * easeOut(hq) + Math.sin(hq * 6 + Hh.ph) * 0.03, hyp = cyk - 0.05 - Hh.up * easeOut(hq);
            ctx.globalAlpha = Math.min(1, hq * 5) * (1 - hq * hq);
            ctx.fillStyle = Hh.col; heartShape(ctx, hxp, hyp, Hh.r * (0.6 + 0.4 * easeOutBack(clamp01(hq * 3)))); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ell(hxp - Hh.r * 0.3, hyp - Hh.r * 0.3, Hh.r * 0.18, Hh.r * 0.12, -0.5); ctx.fill();
            ctx.globalAlpha = 1;
          }
        }

        // 13. super: sparkles as each tier pops, hearts puffing from the spout during the hop
        if (T.stand) {
          ctx.globalCompositeOperation = 'lighter';
          for (k = 0; k < 3; k++) {
            var pq = (t - ms(T.stand[k]) - 80) / 520;
            if (pq <= 0 || pq >= 1) continue;
            var tyk = STAND[1] + (TIERS[k][0] - 0.1) * SSC, rxk = TIERS[k][1] * SSC;
            for (var m = 0; m < 6; m++) {
              var ma = m / 6 * TAU + k, mr = rxk * (0.7 + 0.5 * easeOut(pq));
              ctx.fillStyle = hexA(m % 2 ? '#FFFFFF' : accent, 1 - pq);
              sparkPath(ctx, Math.cos(ma) * mr, tyk + Math.sin(ma) * mr * 0.35 - 0.1 * pq, 0.045 * (1 - pq * 0.5)); ctx.fill();
            }
          }
          ctx.globalCompositeOperation = 'source-over';
          var h0 = ms(T.hop[0]);
          for (k = 0; k < hopHearts.length; k++) {
            var HP = hopHearts[k], hq2 = (t - h0 - HP.dl) / 1000;
            if (hq2 <= 0 || hq2 >= 1) continue;
            var tip2 = teapotPt(teapotState(h0 + HP.dl), SPOUT[0], SPOUT[1]);
            var hx2 = tip2[0] + 0.12 * Math.sign(tip2[0] - pot.x) * easeOut(hq2) + Math.sin(hq2 * 7 + HP.ph) * 0.04 + HP.dx;
            var hy2 = Math.max(tip2[1] - 0.45 * easeOut(hq2), (topY - TY) / u + 0.12);
            ctx.globalAlpha = Math.min(1, hq2 * 6) * (1 - hq2);
            ctx.fillStyle = k % 2 ? '#FFFFFF' : heartCol; heartShape(ctx, hx2, hy2, HP.r * (0.5 + 0.5 * easeOutBack(clamp01(hq2 * 3)))); ctx.fill();
            ctx.globalAlpha = 1;
          }
        }
        drawSwirl(true);
        ctx.restore();

        // 14. praise + points
        var tpx = clamp01((t - txtAt) / 320);
        txt.style.transform = 'translate(-50%,-50%) scale(' + (tpx > 0 ? easeOutBack(tpx) * (1 + 0.03 * Math.sin(t * 0.004)) : 0) + ')';
        txt.style.opacity = String(Math.min(tpx * 2, 1) * gFade);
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
        back.width = back.height = 0; tableL.width = tableL.height = 0; tierSpr = [];
        sprWarm = sprPink = null;
      };
    }
  });
})();
