/* success-popcorn-pop.js — מסך הצלחה: פּוֹפְּקוֹרְן 🍿
   ערב של יריד: עגלת פופקורן רטרו וחמודה (ארון אדום עם פסים בצבע שמנת, שני
   גלגלים עם חישורים, ידית דחיפה מוזהבת, ויטרינת זכוכית עם דלתות, גגון פסים עם
   שוליים מסולסלים, ושלט קשת עם נורות מרקיזה שרצות במעגל וכוכב זהב בראשו).
   בתוך הוויטרינה קומקום כסוף זוהר: הגרעינים רוחשים, קופצים ומקפצים, המכסה
   מקשקש ואדים עולים — פּוֹפּ, פּוֹפּ! כמה פופקורנים ראשונים מתפוצצים ונוחתים
   בתוך הוויטרינה — ואז פּוֹפּ גדול: הדלתות נפתחות בבת אחת, הנורות מהבהבות, ומזרקה
   של פופקורן תפוח ורך (גושים מעוגלים כמו ענן עם הצללה של חמאה צהובה, וחלקם
   לבבות ורודים) עפה למעלה ונופלת אל דלי פסים אדום-לבן שעומד מלפנים; הדלי
   מתמלא לערימה גבוהה וגולש, וכמה פופקורנים מתגלגלים לרצפה ומקפצים.
   בסופר: הקומקום רועד ומתנפח — וגל פופקורן ענק בוורוד ובקרמל ניתז לכל רוחב
   המסך ונופל כמו גשם, לדלי נקשר סרט עם פפיון גדול, ולסיום פורץ מהקומקום זר
   של כוכבי זהב.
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
  function elasticOut(x) { x = clamp01(x); return x >= 1 ? 1 : 1 - Math.exp(-6 * x) * Math.cos(x * TAU * 1.25); }
  function bump(x) { return x <= 0 || x >= 1 ? 0 : Math.sin(Math.PI * x); }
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
  var SVX = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], SVY = SVX.slice();
  function starPath(c, x, y, r, rot, inner, rd) {
    var i;
    for (i = 0; i < 10; i++) {
      var a = rot - Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * inner : r;
      SVX[i] = x + Math.cos(a) * rr; SVY[i] = y + Math.sin(a) * rr;
    }
    c.beginPath();
    for (i = 0; i < 10; i++) {
      var p = (i + 9) % 10, n = (i + 1) % 10, k = i % 2 ? rd * 0.5 : rd;
      var ax = SVX[i] + (SVX[p] - SVX[i]) * k, ay = SVY[i] + (SVY[p] - SVY[i]) * k;
      if (i) c.lineTo(ax, ay); else c.moveTo(ax, ay);
      c.quadraticCurveTo(SVX[i], SVY[i], SVX[i] + (SVX[n] - SVX[i]) * k, SVY[i] + (SVY[n] - SVY[i]) * k);
    }
    c.closePath();
  }
  function heartPath(c, x, y, r) {             // point down, centred on (x,y)
    c.beginPath();
    c.moveTo(x, y + r * 0.92);
    c.bezierCurveTo(x - r * 1.3, y + r * 0.05, x - r * 0.78, y - r * 1.08, x, y - r * 0.42);
    c.bezierCurveTo(x + r * 0.78, y - r * 1.08, x + r * 1.3, y + r * 0.05, x, y + r * 0.92);
    c.closePath();
  }
  function rrect(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }

  var seed = 1;
  function srnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

  // ─── cart geometry, in "cart units" (1 = s px); origin = the floor under the cart's centre, y down ───
  var KX = 0, KY = -1.29;              // kettle centre
  var RIM_Y = -1.41;                   // kettle rim
  var CASE = { x0: -0.5, x1: 0.5, y0: -1.6, y1: -0.97 };
  var DOOR_W = 0.47;
  var BK = { bot: 0.17, rim: -0.46, tw: 0.37, bw: 0.27 };   // the bucket in front
  var PR = 0.1;                        // a popcorn puff's radius at scale 1
  var RED = '#E5364B', RED_DK = '#A81E33', RED_LT = '#FF6B7C', CREAM = '#FFF2DC', CREAM_DK = '#EBCFA5';
  var GOLD = '#F4C24E', GOLD_DK = '#B07A1A', LINE = '#5B1A24';

  // heap slots in the bucket (rows from the rim up, a rounded dome)
  var SLOTS = (function () {
    var out = [], rows = [6, 5, 5, 4, 3, 2, 1];
    seed = 77;
    for (var r = 0; r < rows.length; r++) {
      var n = rows[r], w = 0.6 - r * 0.085;
      for (var k = 0; k < n; k++) {
        var x = n === 1 ? 0 : -w / 2 + w * k / (n - 1);
        out.push([x + (srnd() - 0.5) * 0.04, BK.rim - 0.015 - r * 0.068 + Math.abs(x) * 0.12 + (srnd() - 0.5) * 0.02, r]);
      }
    }
    return out;
  })();

  window.SUCCESS.styles.push({
    name: 'popcorn-pop',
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
      var bowCol = mixHex('#FF4F8B', primary, 0.35), bowLt = mixHex(bowCol, '#FFFFFF', 0.45), bowDk = mixHex(bowCol, '#3A0820', 0.4);

      // ─── timeline (fractions of dur) ───
      var T = isSuper
        ? { sizzle: [0.02, 0.18], firsts: [0.09, 0.108, 0.124, 0.138, 0.152, 0.165], pop: 0.18, launch: [0.188, 0.33], fly: 0.12, txt: 0.2,
            charge: [0.415, 0.47], wave: 0.47, bow: 0.6, stars: 0.74 }
        : { sizzle: [0.03, 0.3], firsts: [0.15, 0.185, 0.215, 0.24, 0.26, 0.28], pop: 0.3, launch: [0.305, 0.475], fly: 0.19, txt: 0.36,
            charge: null, wave: 0, bow: 0, stars: 0 };
      function ms(f) { return f * dur; }
      function prog(t, r) { return r ? clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)) : 0; }
      var tPop = ms(T.pop);

      // ─── canvas, DPR-aware, re-fitted on resize ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var back = document.createElement('canvas'), cartB = document.createElement('canvas'), cartF = document.createElement('canvas');
      var W = 0, H = 0, unit = 1, DPR = 1;
      var Lx = { s: 100, cx: 0, gy: 0, top: 0, clearU: -2.4 };
      var CB = { x: -1.0, y: -2.36, w: 2.0, h: 2.62 };     // cart sprite bounds (units)
      var puffSpr = [], PUFF_PX = 32;

      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        var top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        var UP = 2.36, DOWN = 0.3, HALF = 1.12;
        var s = Math.min((H * 0.97 - top) / (UP + DOWN), W * 0.94 / (2 * HALF), H * 0.3);
        var spare = Math.max(0, H * 0.97 - top - (UP + DOWN) * s);
        Lx.s = s; Lx.top = top; Lx.cx = W * 0.5;
        Lx.gy = top + UP * s + spare * 0.5;
        Lx.clearU = (top - Lx.gy) / s;
      }

      // ─── popcorn puff sprites ───
      var TH = {
        classic: { line: '#D39A4C', hi: '#FFFFFF', base: '#FFF5DA', shade: '#EFCF95', crease: 'rgba(196,132,52,.5)', butter: '#FFCF33', hull: true },
        pink:    { line: '#D2729C', hi: '#FFFFFF', base: '#FFE1EE', shade: '#F4A2C4', crease: 'rgba(206,84,138,.5)', butter: '#FF7FB5', hull: false },
        caramel: { line: '#94551A', hi: '#FFF1CC', base: '#F4C26A', shade: '#C67B28', crease: 'rgba(110,54,8,.5)', butter: '#FFE59A', hull: false }
      };
      function makePuff(th, sd, heart) {
        var S = PUFF_PX, c = document.createElement('canvas'); c.width = c.height = S;
        var g = c.getContext('2d'), R = S / 2.7, i;
        g.translate(S / 2, S / 2); g.scale(R, R);
        g.lineCap = 'round'; g.lineJoin = 'round';
        seed = sd;
        var lobes = [];
        if (heart) {
          lobes = [[-0.44, -0.4, 0.36], [0.44, -0.4, 0.36], [-0.7, -0.05, 0.26], [0.7, -0.05, 0.26], [-0.08, -0.62, 0.2], [0.12, 0.1, 0.2]];
        } else {
          var n = 5 + Math.floor(srnd() * 2);
          for (i = 0; i < n; i++) {
            var a = i / n * TAU + srnd() * 0.5 - Math.PI / 2, d = 0.38 + srnd() * 0.14, r = 0.34 + srnd() * 0.17;
            lobes.push([Math.cos(a) * d, Math.sin(a) * d * 0.88, r]);
          }
          lobes.sort(function (p, q) { return p[1] - q[1]; });
          lobes.push([(srnd() - 0.5) * 0.1, 0.02, 0.48]);
        }
        function union(grow) {
          g.beginPath();
          for (var k = 0; k < lobes.length; k++) { var p = lobes[k]; g.moveTo(p[0] + p[2] + grow, p[1]); g.arc(p[0], p[1], p[2] + grow, 0, TAU); }
          if (heart) { heartPath(g, 0, 0.02, 0.98 + grow * 1.2); }
        }
        // outline, then the body lobe by lobe (each one rounded by its own gradient + a crease on top)
        g.fillStyle = th.line; union(0.075); g.fill();
        if (heart) {
          var hg = g.createRadialGradient(-0.3, -0.4, 0.05, 0, 0, 1.05);
          hg.addColorStop(0, th.hi); hg.addColorStop(0.5, th.base); hg.addColorStop(1, th.shade);
          g.fillStyle = hg; heartPath(g, 0, 0.02, 0.98); g.fill();
        }
        for (i = 0; i < lobes.length; i++) {
          var p = lobes[i], gr = g.createRadialGradient(p[0] - p[2] * 0.3, p[1] - p[2] * 0.38, p[2] * 0.05, p[0], p[1], p[2]);
          gr.addColorStop(0, th.hi); gr.addColorStop(0.5, th.base); gr.addColorStop(1, th.shade);
          g.fillStyle = gr; g.beginPath(); g.arc(p[0], p[1], p[2], 0, TAU); g.fill();
          g.strokeStyle = th.crease; g.lineWidth = 0.05;
          g.beginPath(); g.arc(p[0], p[1], p[2] * 0.97, Math.PI * 1.05, Math.PI * 1.75); g.stroke();
        }
        // butter glaze, clipped to the puff
        g.save(); union(0); g.clip();
        for (i = 0; i < 3; i++) {
          var bx = (srnd() - 0.5) * 0.9, by = 0.1 + srnd() * 0.45, br = 0.28 + srnd() * 0.22;
          var bgr = g.createRadialGradient(bx, by, 0, bx, by, br);
          bgr.addColorStop(0, hexA(th.butter, 0.75)); bgr.addColorStop(0.6, hexA(th.butter, 0.3)); bgr.addColorStop(1, hexA(th.butter, 0));
          g.fillStyle = bgr; g.fillRect(bx - br, by - br, br * 2, br * 2);
        }
        g.restore();
        // the kernel's hull fleck
        if (th.hull && !heart) {
          g.fillStyle = '#B9621E'; g.beginPath(); g.ellipse(0.08, 0.42, 0.15, 0.085, -0.3, 0, TAU); g.fill();
          g.fillStyle = '#E8A050'; g.beginPath(); g.ellipse(0.05, 0.4, 0.07, 0.035, -0.3, 0, TAU); g.fill();
        }
        // highlights
        g.fillStyle = 'rgba(255,255,255,.9)';
        g.beginPath(); g.ellipse(-0.32, -0.42, 0.12, 0.06, -0.6, 0, TAU); g.fill();
        g.beginPath(); g.ellipse(0.22, -0.5, 0.06, 0.03, -0.4, 0, TAU); g.fill();
        return c;
      }
      // sprite indices
      var CLASSIC = [0, 1, 2, 3, 4, 5], CL_HEART = 6, PINK = [7, 8, 9], PK_HEART = 10, CARAMEL = [11, 12, 13];
      function buildPuffs() {
        PUFF_PX = Math.max(24, Math.ceil(PR * 2.7 * Lx.s * DPR * 1.5));
        puffSpr = [];
        var k;
        for (k = 0; k < 6; k++) puffSpr.push(makePuff(TH.classic, 11 + k * 37, false));
        puffSpr.push(makePuff(TH.classic, 5, true));
        for (k = 0; k < 3; k++) puffSpr.push(makePuff(TH.pink, 301 + k * 41, false));
        puffSpr.push(makePuff(TH.pink, 9, true));
        for (k = 0; k < 3; k++) puffSpr.push(makePuff(TH.caramel, 601 + k * 53, false));
      }

      // ─── static scenery + the cart's static parts ───
      function buildLayers() {
        var s = Lx.s, i;
        back.width = cv.width; back.height = cv.height;
        var b = back.getContext('2d');
        b.setTransform(DPR, 0, 0, DPR, 0, 0);
        // a warm glow behind the cart and on the floor
        b.save(); b.translate(Lx.cx, Lx.gy - 1.1 * s); b.scale(1.7 * s, 1.5 * s);
        var wg = b.createRadialGradient(0, 0, 0, 0, 0, 1);
        wg.addColorStop(0, hexA(accent, 0.2)); wg.addColorStop(0.5, hexA(primary, 0.08)); wg.addColorStop(1, hexA(primary, 0));
        b.fillStyle = wg; b.beginPath(); b.arc(0, 0, 1, 0, TAU); b.fill(); b.restore();
        b.save(); b.translate(Lx.cx, Lx.gy + 0.08 * s); b.scale(Math.min(W * 0.5, 2.2 * s), 0.34 * s);
        var fg = b.createRadialGradient(0, 0, 0, 0, 0, 1);
        fg.addColorStop(0, 'rgba(120,40,60,.55)'); fg.addColorStop(0.6, 'rgba(80,25,50,.3)'); fg.addColorStop(1, 'rgba(60,20,40,0)');
        b.fillStyle = fg; b.beginPath(); b.arc(0, 0, 1, 0, TAU); b.fill(); b.restore();
        // fairground bokeh
        seed = 404;
        var BC = [primary, glow, accent, '#FF8FB8', '#FFFFFF'];
        for (i = 0; i < 26; i++) {
          var bx = srnd() * W, by = Lx.top + 20 + srnd() * (Lx.gy - Lx.top - 0.2 * s), br = (0.04 + srnd() * 0.11) * s;
          if (Math.abs(bx - Lx.cx) < 0.7 * s && by > Lx.gy - 2.3 * s) continue;
          var col = BC[i % BC.length], bg2 = b.createRadialGradient(bx, by, 0, bx, by, br);
          bg2.addColorStop(0, hexA(col, 0.22)); bg2.addColorStop(0.8, hexA(col, 0.12)); bg2.addColorStop(1, hexA(col, 0));
          b.fillStyle = bg2; b.beginPath(); b.arc(bx, by, br, 0, TAU); b.fill();
          b.strokeStyle = hexA(col, 0.16); b.lineWidth = Math.max(1, br * 0.08); b.beginPath(); b.arc(bx, by, br * 0.85, 0, TAU); b.stroke();
        }
        for (i = 0; i < 90; i++) {
          b.fillStyle = 'rgba(255,255,255,' + (0.12 + srnd() * 0.4).toFixed(2) + ')';
          b.beginPath(); b.arc(srnd() * W, srnd() * (Lx.gy - 0.3 * s), (0.4 + srnd() * 0.8) * Math.max(0.8, unit), 0, TAU); b.fill();
        }
        // the festoon string slung behind the cart (bulbs are drawn live)
        b.strokeStyle = 'rgba(40,20,30,.9)'; b.lineWidth = Math.max(1.2, 0.012 * s);
        b.beginPath();
        for (i = 0; i <= 40; i++) { var fp = festoonAt(i / 40); if (i) b.lineTo(fp[0], fp[1]); else b.moveTo(fp[0], fp[1]); }
        b.stroke();
        b.strokeStyle = 'rgba(255,220,170,.18)'; b.lineWidth = Math.max(0.6, 0.005 * s); b.stroke();

        // the cart, back part (wheels, cabinet, counter, inside of the case) and front part (posts, roof, marquee)
        var k2 = s * DPR;
        [cartB, cartF].forEach(function (cc) { cc.width = Math.ceil(CB.w * k2); cc.height = Math.ceil(CB.h * k2); });
        var g = cartB.getContext('2d');
        g.setTransform(k2, 0, 0, k2, -CB.x * k2, -CB.y * k2);
        paintCartBack(g);
        var f = cartF.getContext('2d');
        f.setTransform(k2, 0, 0, k2, -CB.x * k2, -CB.y * k2);
        paintCartFront(f);
      }
      function festoonAt(u) {      // px
        var s = Lx.s, x = lerp(-0.04 * W, 1.04 * W, u);
        var yTop = Math.max(Lx.top + 0.12 * s, Lx.gy - 2.2 * s), sag = Math.min(0.5 * s, H * 0.1);
        return [x, yTop + sag * Math.sin(Math.PI * ((u * 2) % 1)) * 0.9 + 0.05 * s * Math.sin(u * 9)];
      }
      function wheel(g, x, y, r) {
        g.fillStyle = '#3D2232'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
        g.lineWidth = 0.018; g.strokeStyle = '#1F0F18'; g.stroke();
        g.fillStyle = RED; g.beginPath(); g.arc(x, y, r * 0.8, 0, TAU); g.fill();
        g.fillStyle = '#2E1824'; g.beginPath(); g.arc(x, y, r * 0.68, 0, TAU); g.fill();
        g.strokeStyle = CREAM; g.lineWidth = 0.022; g.lineCap = 'round';
        for (var k = 0; k < 8; k++) {
          var a = k / 8 * TAU + 0.2;
          g.beginPath(); g.moveTo(x + Math.cos(a) * r * 0.12, y + Math.sin(a) * r * 0.12); g.lineTo(x + Math.cos(a) * r * 0.68, y + Math.sin(a) * r * 0.68); g.stroke();
        }
        var hg = g.createRadialGradient(x - r * 0.05, y - r * 0.06, 0, x, y, r * 0.18);
        hg.addColorStop(0, '#FFF1B8'); hg.addColorStop(1, GOLD);
        g.fillStyle = hg; g.beginPath(); g.arc(x, y, r * 0.17, 0, TAU); g.fill(); g.lineWidth = 0.012; g.strokeStyle = GOLD_DK; g.stroke();
        g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 0.014;
        g.beginPath(); g.arc(x, y, r * 0.9, Math.PI * 1.1, Math.PI * 1.45); g.stroke();
      }
      function paintCartBack(g) {
        var i;
        g.lineJoin = 'round'; g.lineCap = 'round';
        // floor shadow
        var sh = g.createRadialGradient(0, 0.02, 0, 0, 0.02, 0.9);
        sh.addColorStop(0, 'rgba(0,0,0,.45)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
        g.save(); g.scale(1, 0.16); g.fillStyle = sh; g.beginPath(); g.arc(0, 0.12, 0.9, 0, TAU); g.fill(); g.restore();
        // push handle (right)
        g.strokeStyle = GOLD_DK; g.lineWidth = 0.05;
        g.beginPath(); g.moveTo(0.5, -0.72); g.quadraticCurveTo(0.78, -0.74, 0.86, -1.02); g.stroke();
        g.strokeStyle = GOLD; g.lineWidth = 0.028; g.stroke();
        g.save(); g.translate(0.87, -1.06); g.rotate(-0.35);
        rrect(g, -0.035, -0.09, 0.07, 0.16, 0.035); g.fillStyle = RED; g.fill(); g.lineWidth = 0.014; g.strokeStyle = LINE; g.stroke();
        g.restore();
        // wheels
        wheel(g, -0.6, -0.22, 0.22); wheel(g, 0.6, -0.22, 0.22);
        // cabinet: candy stripes
        rrect(g, -0.56, -0.97, 1.12, 0.82, 0.07);
        g.save(); g.clip();
        for (i = 0; i < 9; i++) {
          g.fillStyle = i % 2 ? CREAM : RED;
          g.fillRect(-0.56 + i * 1.12 / 9, -1.0, 1.12 / 9 + 0.002, 0.9);
        }
        var cs = g.createLinearGradient(-0.56, 0, 0.56, 0);
        cs.addColorStop(0, 'rgba(70,10,25,.35)'); cs.addColorStop(0.22, 'rgba(70,10,25,0)'); cs.addColorStop(0.7, 'rgba(70,10,25,0)'); cs.addColorStop(1, 'rgba(70,10,25,.4)');
        g.fillStyle = cs; g.fillRect(-0.6, -1.0, 1.2, 0.9);
        var cs2 = g.createLinearGradient(0, -0.97, 0, -0.15);
        cs2.addColorStop(0, 'rgba(255,255,255,.12)'); cs2.addColorStop(0.5, 'rgba(255,255,255,0)'); cs2.addColorStop(1, 'rgba(60,10,20,.35)');
        g.fillStyle = cs2; g.fillRect(-0.6, -1.0, 1.2, 0.9);
        g.restore();
        rrect(g, -0.56, -0.97, 1.12, 0.82, 0.07); g.lineWidth = 0.02; g.strokeStyle = LINE; g.stroke();
        // gold trim + scallops under the counter
        g.fillStyle = GOLD; rrect(g, -0.58, -0.25, 1.16, 0.07, 0.03); g.fill(); g.lineWidth = 0.014; g.strokeStyle = GOLD_DK; g.stroke();
        for (i = 0; i < 9; i++) {
          var sx = -0.56 + (i + 0.5) * 1.12 / 9;
          g.fillStyle = i % 2 ? RED : CREAM; g.beginPath(); g.arc(sx, -0.935, 1.12 / 18, 0, Math.PI); g.fill();
          g.lineWidth = 0.01; g.strokeStyle = hexA(LINE, 0.6); g.stroke();
        }
        // the inside of the glass case: warm back wall + floor
        var bw = g.createLinearGradient(0, CASE.y0, 0, CASE.y1);
        bw.addColorStop(0, '#5A1A2A'); bw.addColorStop(0.6, '#7A2A30'); bw.addColorStop(1, '#9A4A32');
        g.fillStyle = bw; g.fillRect(CASE.x0, CASE.y0, CASE.x1 - CASE.x0, CASE.y1 - CASE.y0);
        g.strokeStyle = 'rgba(255,200,150,.07)'; g.lineWidth = 0.01;
        for (i = 1; i < 10; i++) { g.beginPath(); g.moveTo(CASE.x0 + i * 0.1, CASE.y0); g.lineTo(CASE.x0 + i * 0.1, CASE.y1); g.stroke(); }
        var fl = g.createLinearGradient(0, CASE.y1 - 0.08, 0, CASE.y1);
        fl.addColorStop(0, 'rgba(255,214,150,0)'); fl.addColorStop(1, 'rgba(255,214,150,.35)');
        g.fillStyle = fl; g.fillRect(CASE.x0, CASE.y1 - 0.08, CASE.x1 - CASE.x0, 0.08);
        // hanger rod for the kettle
        g.strokeStyle = GOLD_DK; g.lineWidth = 0.028; g.beginPath(); g.moveTo(0, CASE.y0); g.lineTo(0, RIM_Y - 0.06); g.stroke();
        g.strokeStyle = GOLD; g.lineWidth = 0.014; g.stroke();
        // counter
        var ct = g.createLinearGradient(0, -1.02, 0, -0.94);
        ct.addColorStop(0, '#FFF0C2'); ct.addColorStop(0.5, GOLD); ct.addColorStop(1, '#C98A22');
        rrect(g, -0.64, -1.02, 1.28, 0.08, 0.03); g.fillStyle = ct; g.fill(); g.lineWidth = 0.016; g.strokeStyle = GOLD_DK; g.stroke();
      }
      function paintCartFront(g) {
        var i;
        g.lineJoin = 'round'; g.lineCap = 'round';
        // posts + top beam
        g.fillStyle = RED;
        rrect(g, CASE.x0 - 0.035, CASE.y0 - 0.02, 0.06, CASE.y1 - CASE.y0 + 0.04, 0.02); g.fill(); g.lineWidth = 0.014; g.strokeStyle = LINE; g.stroke();
        rrect(g, CASE.x1 - 0.025, CASE.y0 - 0.02, 0.06, CASE.y1 - CASE.y0 + 0.04, 0.02); g.fill(); g.stroke();
        g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(CASE.x0 - 0.022, CASE.y0, 0.012, CASE.y1 - CASE.y0); g.fillRect(CASE.x1 - 0.012, CASE.y0, 0.012, CASE.y1 - CASE.y0);
        // striped awning roof with a scalloped valance
        var ay0 = CASE.y0 + 0.01, ay1 = CASE.y0 - 0.2, n = 10;
        function roofPath() { g.beginPath(); g.moveTo(-0.64, ay0); g.lineTo(-0.5, ay1); g.quadraticCurveTo(0, ay1 - 0.06, 0.5, ay1); g.lineTo(0.64, ay0); g.closePath(); }
        roofPath(); g.save(); g.clip();
        for (i = 0; i < n; i++) {
          var xa = lerp(-0.64, 0.64, i / n), xb = lerp(-0.64, 0.64, (i + 1) / n), ta = lerp(-0.5, 0.5, i / n), tb = lerp(-0.5, 0.5, (i + 1) / n);
          g.fillStyle = i % 2 ? CREAM : RED;
          g.beginPath(); g.moveTo(xa, ay0 + 0.01); g.lineTo(ta, ay1 - 0.08); g.lineTo(tb, ay1 - 0.08); g.lineTo(xb, ay0 + 0.01); g.closePath(); g.fill();
        }
        var rs = g.createLinearGradient(0, ay1 - 0.06, 0, ay0);
        rs.addColorStop(0, 'rgba(255,255,255,.25)'); rs.addColorStop(1, 'rgba(80,10,25,.25)');
        g.fillStyle = rs; g.fillRect(-0.7, ay1 - 0.1, 1.4, 0.32);
        g.restore();
        roofPath(); g.lineWidth = 0.018; g.strokeStyle = LINE; g.stroke();
        for (i = 0; i < n; i++) {
          var sx = lerp(-0.64, 0.64, (i + 0.5) / n), rr = 1.28 / n / 2;
          g.beginPath(); g.moveTo(sx - rr, ay0); g.arc(sx, ay0, rr, Math.PI, 0, true); g.closePath();
          g.fillStyle = i % 2 ? CREAM : RED; g.fill(); g.lineWidth = 0.012; g.strokeStyle = LINE; g.stroke();
        }
        g.fillStyle = GOLD; rrect(g, -0.66, ay0 - 0.02, 1.32, 0.035, 0.015); g.fill(); g.lineWidth = 0.01; g.strokeStyle = GOLD_DK; g.stroke();
        // the marquee sign
        var my0 = ay1 - 0.03, mTop = my0 - 0.36;
        function signPath(inset) {
          g.beginPath(); g.moveTo(-0.44 + inset, my0 - inset * 0.5); g.lineTo(-0.44 + inset, my0 - 0.16);
          g.bezierCurveTo(-0.44 + inset, mTop + inset * 0.8, 0.44 - inset, mTop + inset * 0.8, 0.44 - inset, my0 - 0.16);
          g.lineTo(0.44 - inset, my0 - inset * 0.5); g.closePath();
        }
        var sg = g.createLinearGradient(0, mTop, 0, my0);
        sg.addColorStop(0, RED_LT); sg.addColorStop(1, RED_DK);
        signPath(0); g.fillStyle = sg; g.fill(); g.lineWidth = 0.02; g.strokeStyle = LINE; g.stroke();
        signPath(0.035); g.lineWidth = 0.026; g.strokeStyle = GOLD; g.stroke();
        signPath(0.1); var ig = g.createLinearGradient(0, mTop, 0, my0); ig.addColorStop(0, '#FFF8E6'); ig.addColorStop(1, '#FBE3BE');
        g.fillStyle = ig; g.fill(); g.lineWidth = 0.012; g.strokeStyle = GOLD_DK; g.stroke();
        // emblem: a little striped popcorn box with puffs on top
        var ex = 0, ey = my0 - 0.12;
        g.save(); g.translate(ex, ey);
        g.beginPath(); g.moveTo(-0.09, -0.08); g.lineTo(0.09, -0.08); g.lineTo(0.065, 0.06); g.lineTo(-0.065, 0.06); g.closePath();
        g.save(); g.clip();
        for (i = 0; i < 5; i++) { g.fillStyle = i % 2 ? '#FFFFFF' : RED; g.fillRect(-0.1 + i * 0.04, -0.1, 0.04, 0.2); }
        g.restore();
        g.lineWidth = 0.01; g.strokeStyle = LINE; g.stroke();
        [[-0.06, -0.1, 0.045], [0.0, -0.13, 0.05], [0.06, -0.1, 0.045], [-0.03, -0.155, 0.035], [0.035, -0.16, 0.035]].forEach(function (p) {
          g.fillStyle = '#FFF6DE'; g.beginPath(); g.arc(p[0], p[1], p[2], 0, TAU); g.fill();
          g.lineWidth = 0.008; g.strokeStyle = '#D39A4C'; g.stroke();
          g.fillStyle = 'rgba(255,207,51,.55)'; g.beginPath(); g.arc(p[0] + p[2] * 0.2, p[1] + p[2] * 0.3, p[2] * 0.45, 0, TAU); g.fill();
        });
        g.restore();
        [[-0.2, ey - 0.06], [0.21, ey - 0.03]].forEach(function (p) { g.fillStyle = GOLD; sparkPath(g, p[0], p[1], 0.035); g.fill(); });
        // gold star on top
        var sy = mTop + 0.005;
        g.lineWidth = 0.016; g.strokeStyle = GOLD_DK; g.beginPath(); g.moveTo(0, mTop + 0.03); g.lineTo(0, sy - 0.03); g.stroke();
        var stg = g.createRadialGradient(-0.02, sy - 0.08, 0.005, 0, sy - 0.06, 0.08);
        stg.addColorStop(0, '#FFFBE0'); stg.addColorStop(0.5, '#FFDD55'); stg.addColorStop(1, '#F2A223');
        starPath(g, 0, sy - 0.065, 0.072, 0, 0.5, 0.2); g.fillStyle = stg; g.fill(); g.lineWidth = 0.012; g.strokeStyle = GOLD_DK; g.stroke();
      }
      // marquee bulb positions (units)
      var BULBS = (function () {
        var out = [], ay1 = CASE.y0 - 0.2, my0 = ay1 - 0.03, mTop = my0 - 0.36, k;
        for (k = 0; k < 2; k++) out.push([-0.39, my0 - 0.05 - k * 0.08]);
        for (k = 0; k <= 10; k++) {
          var u = k / 10, v = 1 - u;
          var bx = v * v * v * -0.39 + 3 * v * v * u * -0.39 + 3 * v * u * u * 0.39 + u * u * u * 0.39;
          var by = v * v * v * (my0 - 0.16) + 3 * v * v * u * (mTop + 0.06) + 3 * v * u * u * (mTop + 0.06) + u * u * u * (my0 - 0.16);
          out.push([bx, by]);
        }
        for (k = 1; k >= 0; k--) out.push([0.39, my0 - 0.05 - k * 0.08]);
        return out;
      })();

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
        buildPuffs();
      }
      fit();
      window.addEventListener('resize', fit);

      // glow sprites (off-DOM)
      function mkGlow(c0, c1, c2) {
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, c0); gr.addColorStop(0.22, c1); gr.addColorStop(0.55, c2); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
      }
      var sprWarm = mkGlow('rgba(255,255,236,1)', 'rgba(255,226,150,.8)', 'rgba(255,180,90,.22)');
      var sprHot = mkGlow('rgba(255,240,200,1)', 'rgba(255,160,60,.75)', 'rgba(255,90,40,.22)');
      var sprPink = mkGlow('rgba(255,250,252,1)', 'rgba(255,170,210,.75)', hexA(primary, 0.22));
      var steamSpr = mkGlow('rgba(255,255,255,.9)', 'rgba(255,250,245,.55)', 'rgba(255,245,240,.15)');

      // ─── the popcorn: fixed randomness, positions are analytic in time ───
      seed = 4242;
      function sr() { return srnd(); }
      // fountain into the bucket: heap slots in order, strays to the floor sprinkled in, spills at the end
      var FOUNT = [], nHeap = SLOTS.length, nStray = isSuper ? 8 : 6, nSpill = isSuper ? 6 : 4, order = [], i0;
      for (i0 = 0; i0 < nHeap; i0++) order.push({ kind: 0, slot: i0 });
      for (i0 = 0; i0 < nStray; i0++) order.splice(2 + Math.round(i0 * (nHeap - 4) / nStray) + i0, 0, { kind: 2 });
      for (i0 = 0; i0 < nSpill; i0++) order.push({ kind: 1, side: i0 % 2 ? 1 : -1 });
      var nF = order.length;
      for (i0 = 0; i0 < nF; i0++) {
        var o = order[i0], P;
        o.t0 = lerp(T.launch[0], T.launch[1], i0 / (nF - 1)) * dur + (sr() - 0.5) * 40;
        o.dur = T.fly * dur * (0.88 + sr() * 0.24);
        o.kx = KX + (sr() - 0.5) * 0.2;
        o.h = 0.55 + sr() * 0.35;
        o.rot0 = sr() * TAU; o.spin = (sr() - 0.5) * 9;
        o.spr = i0 % 5 === 3 ? (i0 % 2 ? PK_HEART : CL_HEART) : CLASSIC[i0 % 6];
        o.sc = 0.78 + sr() * 0.08;
        // the jet bows out sideways (a fountain's petal), then curls back down into the bucket
        if (o.kind === 0) { P = SLOTS[o.slot]; o.px = P[0]; o.py = P[1]; o.cx = (i0 % 2 ? 1 : -1) * (0.75 + sr() * 0.75); }
        else if (o.kind === 2) {
          var sd2 = i0 % 2 ? 1 : -1;
          o.px = sd2 * (0.52 + sr() * 0.48); o.py = 0.06 + sr() * 0.14; o.bounce = 0.06 + sr() * 0.06;
          o.cx = o.px * (1 + sr() * 0.25);
        } else {
          o.px = o.side * (0.3 + sr() * 0.05); o.py = BK.rim - 0.03 - sr() * 0.04;
          o.gx = o.side * (0.44 + sr() * 0.14); o.gy = 0.1 + sr() * 0.08;
          o.cx = o.side * (0.7 + sr() * 0.4);
        }
        FOUNT.push(o);
      }
      // first pops inside the glass case
      var FIRSTS = [];
      for (i0 = 0; i0 < T.firsts.length; i0++)
        FIRSTS.push({ t0: ms(T.firsts[i0]), x0: KX + (sr() - 0.5) * 0.2, x1: (i0 % 2 ? 1 : -1) * (0.12 + sr() * 0.25), y1: CASE.y1 - 0.055 - (i0 > 3 ? 0.04 : 0),
                      h: 0.1 + sr() * 0.08, spr: CLASSIC[(i0 + 2) % 6], rot: sr() * TAU, spin: (sr() - 0.5) * 6 });
      // kernels hopping in the kettle
      var KERN = [];
      for (i0 = 0; i0 < 7; i0++) KERN.push({ x: -0.13 + i0 * 0.043 + (sr() - 0.5) * 0.02, per: 230 + sr() * 170, ph: sr(), h: 0.05 + sr() * 0.06, rot: sr() * TAU });
      // super: the giant wave of pink + caramel popcorn, and the star burst
      var WAVE = [], STARS = [];
      if (isSuper) {
        for (i0 = 0; i0 < 74; i0++) {
          var sp = i0 % 7 === 0 ? PK_HEART : i0 % 3 === 0 ? CARAMEL[i0 % 3] : i0 % 3 === 1 ? PINK[i0 % 3] : (i0 % 2 ? CARAMEL[(i0 >> 1) % 3] : PINK[(i0 >> 1) % 3]);
          if (i0 % 11 === 5) sp = CLASSIC[i0 % 6];
          WAVE.push({ side: i0 % 2 ? 1 : -1, vx: 0.1 + Math.pow(sr(), 0.8) * 0.95, ap: sr(), dl: sr() * 260, spr: sp,
                      sc: 0.9 + sr() * 0.75, rot: sr() * TAU, spin: (sr() - 0.5) * 10, kx: (sr() - 0.5) * 0.25 });
        }
        for (i0 = 0; i0 < 14; i0++) STARS.push({ a: -Math.PI / 2 + (i0 / 14 - 0.5) * TAU * 0.98, d: 0.75 + sr() * 0.3, r: 0.075 + sr() * 0.045, spin: (sr() - 0.5) * 8,
                                                  col: i0 % 3 === 0 ? accent : i0 % 3 === 1 ? '#FFE15A' : '#FFF3B0' });
      }
      var FEST = [];
      for (i0 = 0; i0 < 18; i0++) FEST.push({ u: (i0 + 0.5) / 18, col: [accent, primary, glow, '#FFFFFF', '#FF8FB8'][i0 % 5], ph: sr() * TAU });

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

      // ─── drawing helpers (cart units) ───
      function glowDot(img, x, y, r, a) {
        if (a <= 0 || r <= 0) return;
        ctx.globalAlpha = a > 1 ? 1 : a;
        ctx.drawImage(img, x - r, y - r, r * 2, r * 2);
        ctx.globalAlpha = 1;
      }
      function puff(idx, x, y, sc, rot, a, sqx, sqy) {
        if (a <= 0 || sc <= 0) return;
        var img = puffSpr[idx], d = PR * 2.7 * sc;
        ctx.save(); ctx.translate(x, y); ctx.rotate(rot); if (sqx) ctx.scale(sqx, sqy);
        ctx.globalAlpha = a > 1 ? 1 : a;
        ctx.drawImage(img, -d / 2, -d / 2, d, d);
        ctx.restore();
      }
      // a parabola from (x0,y0) to (x1,y1) that peaks h above the start
      function arcA(y0, y1, h) { var D = y1 - y0, b = 2 * D + 4 * h; return (b + Math.sqrt(Math.max(0, b * b - 4 * D * D))) / 2; }
      function arcAt(x0, y0, x1, y1, A, u, o) { o[0] = lerp(x0, x1, u); o[1] = y0 + (y1 - y0) * u - A * u * (1 - u); return o; }
      var tmp = [0, 0];

      function drawKettle(t, shake, lidA, lidLift, glowK) {
        var c = ctx, x = KX + shake;
        c.save(); c.translate(x, 0);
        c.lineJoin = 'round'; c.lineCap = 'round';
        // handles
        c.strokeStyle = '#5B5870'; c.lineWidth = 0.028;
        c.beginPath(); c.arc(-0.215, KY - 0.06, 0.04, Math.PI * 0.5, Math.PI * 1.5); c.stroke();
        c.beginPath(); c.arc(0.215, KY - 0.06, 0.04, -Math.PI * 0.5, Math.PI * 0.5); c.stroke();
        // body
        c.beginPath(); c.moveTo(-0.2, RIM_Y); c.lineTo(-0.19, KY - 0.03);
        c.quadraticCurveTo(-0.18, KY + 0.12, 0, KY + 0.125); c.quadraticCurveTo(0.18, KY + 0.12, 0.19, KY - 0.03);
        c.lineTo(0.2, RIM_Y); c.closePath();
        var bg = c.createLinearGradient(-0.2, 0, 0.2, 0);
        bg.addColorStop(0, '#7E7B93'); bg.addColorStop(0.28, '#F8F8FF'); bg.addColorStop(0.5, '#D3D1E2'); bg.addColorStop(0.85, '#8E8BA3'); bg.addColorStop(1, '#5E5B74');
        c.fillStyle = bg; c.fill(); c.lineWidth = 0.016; c.strokeStyle = '#3F3C55'; c.stroke();
        // the heat reflected on its belly
        c.save(); c.clip();
        var hg = c.createRadialGradient(0, KY + 0.16, 0.02, 0, KY + 0.12, 0.25);
        hg.addColorStop(0, 'rgba(255,150,60,' + (0.55 * glowK).toFixed(3) + ')'); hg.addColorStop(1, 'rgba(255,150,60,0)');
        c.fillStyle = hg; c.fillRect(-0.25, KY - 0.15, 0.5, 0.3);
        c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(-0.105, RIM_Y + 0.03, 0.03, 0.17);
        c.restore();
        // rim
        c.beginPath(); c.ellipse(0, RIM_Y, 0.21, 0.03, 0, 0, TAU);
        c.fillStyle = '#ECEBF5'; c.fill(); c.lineWidth = 0.014; c.strokeStyle = '#3F3C55'; c.stroke();
        // lid: hinged at the left of the rim, rattles, then flips open
        c.save(); c.translate(-0.2, RIM_Y - lidLift); c.rotate(-lidA);
        c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(0.02, -0.1, 0.2, -0.105); c.quadraticCurveTo(0.38, -0.1, 0.4, 0); c.closePath();
        var lg = c.createLinearGradient(0, -0.1, 0, 0); lg.addColorStop(0, '#FFFFFF'); lg.addColorStop(1, '#A9A7BC');
        c.fillStyle = lg; c.fill(); c.lineWidth = 0.014; c.strokeStyle = '#3F3C55'; c.stroke();
        c.fillStyle = RED; c.beginPath(); c.arc(0.2, -0.115, 0.025, 0, TAU); c.fill(); c.stroke();
        c.restore();
        c.restore();
      }
      function drawDoor(side, theta) {
        // side −1: left door hinged at the left post; +1: right door hinged at the right post
        var c = ctx, xh = side * DOOR_W, w = DOOR_W, ct = Math.cos(theta), st = Math.sin(theta);
        var xf = xh - side * w * ct, ym = (CASE.y0 + CASE.y1) / 2, hh = (CASE.y1 - CASE.y0) / 2 - 0.01, grow = 1 + 0.14 * st;
        c.beginPath(); c.moveTo(xh, ym - hh); c.lineTo(xf, ym - hh * grow); c.lineTo(xf, ym + hh * grow); c.lineTo(xh, ym + hh); c.closePath();
        c.fillStyle = 'rgba(210,240,255,' + (0.1 + 0.08 * st).toFixed(3) + ')'; c.fill();
        c.save(); c.clip();
        c.fillStyle = 'rgba(255,255,255,' + (0.28 - 0.1 * st).toFixed(3) + ')';
        var dx = xf - xh;
        c.beginPath(); c.moveTo(xh + dx * 0.15, ym - hh * 1.2); c.lineTo(xh + dx * 0.35, ym - hh * 1.2); c.lineTo(xh + dx * 0.05, ym + hh * 1.2); c.lineTo(xh - dx * 0.15, ym + hh * 1.2); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(xh + dx * 0.5, ym - hh * 1.2); c.lineTo(xh + dx * 0.58, ym - hh * 1.2); c.lineTo(xh + dx * 0.38, ym + hh * 1.2); c.lineTo(xh + dx * 0.3, ym + hh * 1.2); c.closePath(); c.fill();
        c.restore();
        c.lineJoin = 'round'; c.lineWidth = 0.022; c.strokeStyle = RED_DK; c.stroke();
        c.lineWidth = 0.01; c.strokeStyle = 'rgba(255,230,200,.6)'; c.stroke();
        c.fillStyle = GOLD; c.beginPath(); c.arc(lerp(xh, xf, 0.9), ym, 0.018 * grow, 0, TAU); c.fill();
        c.lineWidth = 0.008; c.strokeStyle = GOLD_DK; c.stroke();
      }
      function bucketBody(c) {
        c.beginPath();
        c.moveTo(-BK.tw, BK.rim); c.lineTo(-BK.bw, BK.bot - 0.02);
        c.quadraticCurveTo(0, BK.bot + 0.05, BK.bw, BK.bot - 0.02); c.lineTo(BK.tw, BK.rim);
        c.quadraticCurveTo(0, BK.rim + 0.07, -BK.tw, BK.rim); c.closePath();
      }
      function drawBucketBack() {
        var c = ctx;
        c.beginPath(); c.ellipse(0, BK.rim, BK.tw, 0.065, 0, 0, TAU);
        var ig = c.createLinearGradient(0, BK.rim - 0.065, 0, BK.rim + 0.065);
        ig.addColorStop(0, '#5E1420'); ig.addColorStop(1, '#9B2A3A');
        c.fillStyle = ig; c.fill();
        c.lineWidth = 0.016; c.strokeStyle = LINE; c.stroke();
      }
      function drawBucketFront(t, bowK) {
        var c = ctx, i, n = 8;
        c.lineJoin = 'round';
        // floor shadow
        c.save(); c.scale(1, 0.2); c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.arc(0, (BK.bot + 0.03) / 0.2, 0.36, 0, TAU); c.fill(); c.restore();
        bucketBody(c); c.save(); c.clip();
        for (i = 0; i < n; i++) {
          var u0 = i / n, u1 = (i + 1) / n;
          c.fillStyle = i % 2 ? '#FFFFFF' : RED;
          c.beginPath(); c.moveTo(lerp(-BK.tw, BK.tw, u0), BK.rim - 0.1); c.lineTo(lerp(-BK.bw, BK.bw, u0) * 1.02, BK.bot + 0.1);
          c.lineTo(lerp(-BK.bw, BK.bw, u1) * 1.02, BK.bot + 0.1); c.lineTo(lerp(-BK.tw, BK.tw, u1), BK.rim - 0.1); c.closePath(); c.fill();
        }
        var sg = c.createLinearGradient(-BK.tw, 0, BK.tw, 0);
        sg.addColorStop(0, 'rgba(60,8,20,.45)'); sg.addColorStop(0.25, 'rgba(60,8,20,0)'); sg.addColorStop(0.42, 'rgba(255,255,255,.22)');
        sg.addColorStop(0.55, 'rgba(255,255,255,0)'); sg.addColorStop(0.8, 'rgba(60,8,20,.08)'); sg.addColorStop(1, 'rgba(60,8,20,.5)');
        c.fillStyle = sg; c.fillRect(-0.45, BK.rim - 0.1, 0.9, 0.8);
        c.restore();
        bucketBody(c); c.lineWidth = 0.018; c.strokeStyle = LINE; c.stroke();
        // rim band (front half)
        c.beginPath(); c.ellipse(0, BK.rim, BK.tw + 0.012, 0.07, 0, 0, Math.PI); c.ellipse(0, BK.rim + 0.05, BK.tw - 0.002, 0.07, 0, Math.PI, 0, true); c.closePath();
        c.fillStyle = CREAM; c.fill(); c.lineWidth = 0.014; c.strokeStyle = LINE; c.stroke();
        c.strokeStyle = RED; c.lineWidth = 0.012; c.beginPath(); c.ellipse(0, BK.rim + 0.025, BK.tw + 0.004, 0.07, 0, 0.12, Math.PI - 0.12); c.stroke();
        // gold star badge
        var by = BK.rim + 0.27;
        c.beginPath(); c.arc(0, by, 0.085, 0, TAU); c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = 0.014; c.strokeStyle = RED_DK; c.stroke();
        var stg = c.createRadialGradient(-0.015, by - 0.02, 0.004, 0, by, 0.07);
        stg.addColorStop(0, '#FFFBE0'); stg.addColorStop(0.5, '#FFDA4F'); stg.addColorStop(1, '#F29E22');
        starPath(c, 0, by + 0.004, 0.062, 0, 0.5, 0.2); c.fillStyle = stg; c.fill(); c.lineWidth = 0.01; c.strokeStyle = GOLD_DK; c.stroke();
        // super: ribbon + big bow
        if (bowK > 0) {
          var k = easeOutBack(clamp01(bowK));
          var ry = BK.rim + 0.16, wob = 0.04 * Math.sin(t * 0.012) * Math.exp(-3 * Math.max(0, bowK - 1));
          c.save(); bucketBody(c); c.clip();
          c.globalAlpha = clamp01(bowK * 3);
          c.beginPath(); c.moveTo(-0.5, ry - 0.035); c.quadraticCurveTo(0, ry + 0.04 - 0.035, 0.5, ry - 0.035);
          c.lineTo(0.5, ry + 0.035); c.quadraticCurveTo(0, ry + 0.04 + 0.035, -0.5, ry + 0.035); c.closePath();
          c.fillStyle = bowCol; c.fill(); c.lineWidth = 0.01; c.strokeStyle = bowDk; c.stroke();
          c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-0.5, ry - 0.025 + 0.02, 1, 0.012);
          c.restore();
          c.save(); c.translate(0, ry + 0.02); c.scale(k, k); c.rotate(wob);
          c.lineJoin = 'round';
          for (var sd = -1; sd <= 1; sd += 2) {
            // tail
            c.beginPath(); c.moveTo(sd * 0.02, 0.01); c.quadraticCurveTo(sd * 0.08, 0.12, sd * 0.11, 0.2);
            c.lineTo(sd * 0.07, 0.18); c.lineTo(sd * 0.05, 0.22); c.quadraticCurveTo(sd * 0.03, 0.1, -sd * 0.01, 0.02); c.closePath();
            c.fillStyle = bowDk; c.fill(); c.lineWidth = 0.01; c.strokeStyle = mixHex(bowDk, '#000000', 0.3); c.stroke();
            // loop
            c.beginPath(); c.moveTo(0, 0);
            c.bezierCurveTo(sd * 0.08, -0.16, sd * 0.24, -0.12, sd * 0.2, 0.0);
            c.bezierCurveTo(sd * 0.18, 0.07, sd * 0.08, 0.06, 0, 0); c.closePath();
            var lg = c.createLinearGradient(0, -0.13, 0, 0.06); lg.addColorStop(0, bowLt); lg.addColorStop(1, bowCol);
            c.fillStyle = lg; c.fill(); c.lineWidth = 0.012; c.strokeStyle = bowDk; c.stroke();
            c.strokeStyle = hexA(bowDk, 0.6); c.lineWidth = 0.008;
            c.beginPath(); c.moveTo(sd * 0.04, -0.02); c.quadraticCurveTo(sd * 0.12, -0.08, sd * 0.17, -0.05); c.stroke();
            c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(sd * 0.11, -0.08, 0.035, 0.014, sd * 0.4, 0, TAU); c.fill();
          }
          rrect(c, -0.035, -0.035, 0.07, 0.065, 0.02); c.fillStyle = bowCol; c.fill(); c.lineWidth = 0.012; c.strokeStyle = bowDk; c.stroke();
          c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(-0.02, -0.025, 0.04, 0.01);
          c.restore();
        }
      }

      // ═══════════════ frame ═══════════════
      var raf = 0, killed = false, t0 = performance.now();
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280);
        cv.style.opacity = Math.min(clamp01(t / 220), gFade).toFixed(3);
        ctx.clearRect(0, 0, W, H);
        var s = Lx.s, i, k, q, o;
        var sincePop = t - tPop, popped = sincePop > 0;
        var tWave = isSuper ? ms(T.wave) : 1e9, sinceWave = t - tWave;
        var sizzle = prog(t, T.sizzle), charge = T.charge ? prog(t, T.charge) * (sinceWave < 0 ? 1 : 0) : 0;
        var flashAll = (sincePop > 0 && sincePop < 450) || (sinceWave > 0 && sinceWave < 500) || (isSuper && t > ms(T.stars) && t < ms(T.stars) + 600);

        // ── scenery ──
        ctx.drawImage(back, 0, 0, W, H);
        // festoon bulbs
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < FEST.length; i++) {
          var F = FEST[i], fp = festoonAt(F.u), tw = 0.55 + 0.45 * Math.sin(t * 0.004 + F.ph) + (flashAll ? 0.4 : 0);
          glowDot(sprWarm, fp[0], fp[1] + 0.03 * s, 0.09 * s, 0.35 * tw);
          ctx.fillStyle = hexA(F.col, 0.55 + 0.4 * Math.min(1, tw));
          ctx.beginPath(); ctx.arc(fp[0], fp[1] + 0.03 * s, Math.max(1.5, 0.018 * s), 0, TAU); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';

        // ── the cart (cart units) ──
        var popSq = popped ? 0.05 * Math.exp(-7 * sincePop / 1000) * Math.sin(sincePop / 1000 * TAU * 3) : 0;
        var wSq = sinceWave > 0 ? 0.07 * Math.exp(-6 * sinceWave / 1000) * Math.sin(sinceWave / 1000 * TAU * 3) : 0;
        var chargeSq = charge * 0.04;
        var app = easeOutBack(clamp01(t / 380));
        var sqY = 1 - popSq - wSq - chargeSq * 0.5 + 0.004 * Math.sin(t * 0.006 * (1 + 3 * sizzle));
        var sqX = 1 + (popSq + wSq) * 0.6 + chargeSq;
        ctx.save();
        ctx.translate(Lx.cx, Lx.gy); ctx.scale(s, s);
        ctx.save(); ctx.scale(sqX * (0.9 + 0.1 * app), sqY * (0.9 + 0.1 * app));
        ctx.drawImage(cartB, CB.x, CB.y, cartB.width / (s * DPR), cartB.height / (s * DPR));
        // warm light inside the case
        var heat = 0.45 + 0.55 * sizzle + (popped ? 0.4 * Math.exp(-3 * sincePop / 1000) : 0) + charge * 0.6 + 0.06 * Math.sin(t * 0.02);
        ctx.save(); ctx.beginPath(); ctx.rect(CASE.x0, CASE.y0, CASE.x1 - CASE.x0, CASE.y1 - CASE.y0); ctx.clip();
        ctx.globalCompositeOperation = 'lighter';
        glowDot(sprWarm, KX, KY + 0.05, 0.75, 0.45 * heat);
        glowDot(sprHot, KX, KY + 0.2, 0.3, 0.7 * heat);
        ctx.globalCompositeOperation = 'source-over';
        // popcorn that landed on the floor of the case
        for (i = 0; i < FIRSTS.length; i++) {
          var Fp = FIRSTS[i], fq = (t - Fp.t0) / 380;
          if (fq <= 0) continue;
          var A0 = arcA(RIM_Y - 0.02, Fp.y1, Fp.h), fu = clamp01(fq);
          arcAt(Fp.x0, RIM_Y - 0.02, Fp.x1, Fp.y1, A0, fu, tmp);
          var fsc = 0.55 * (fq < 0.15 ? easeOutBack(fq / 0.15) : 1), land = fq >= 1 ? (t - Fp.t0 - 380) / 1000 : -1;
          var fsq = land >= 0 && land < 0.3 ? 0.18 * Math.exp(-10 * land) * Math.sin(land * 40) : 0;
          puff(Fp.spr, tmp[0], tmp[1], fsc, Fp.rot + Fp.spin * Math.min(fu, 1), 1, 1 + fsq, 1 - fsq);
          if (fq < 0.35) {   // a tiny "pop" ring as it bursts out of the kettle
            ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = 'rgba(255,240,200,' + (0.8 * (1 - fq / 0.35)).toFixed(3) + ')'; ctx.lineWidth = 0.012;
            ctx.beginPath(); ctx.arc(Fp.x0, RIM_Y - 0.05, 0.04 + 0.12 * fq, 0, TAU); ctx.stroke();
            ctx.globalCompositeOperation = 'source-over';
          }
        }
        // kettle: jiggles harder and harder, kernels hop, the lid rattles … then flips open
        var shake = (0.012 * sizzle * (popped ? Math.exp(-4 * sincePop / 1000) : 1) + 0.03 * charge) * Math.sin(t * 0.09);
        var lidA, lidLift;
        if (!popped) { lidA = 0.1 * sizzle * Math.abs(Math.sin(t * 0.045)); lidLift = 0.012 * sizzle * Math.abs(Math.sin(t * 0.06)); }
        else {
          var lq = sincePop / 1000;
          lidA = 1.15 * (1 - Math.exp(-9 * lq) * Math.cos(lq * 26)) + 0.06 * Math.sin(t * 0.03) + 0.15 * charge * Math.abs(Math.sin(t * 0.08));
          lidLift = 0.02;
        }
        // hopping kernels (behind the lid's lifted edge)
        if (sizzle > 0 && (!popped || sinceWave < 0)) {
          for (i = 0; i < KERN.length; i++) {
            var Kn = KERN[i], kf = ((t / Kn.per) + Kn.ph) % 1, ka = popped ? 0.4 : sizzle;
            var kh = Kn.h * (0.5 + 0.8 * ka) * bump(kf) * (popped ? 1.5 : 1);
            if (kh < 0.005) continue;
            ctx.save(); ctx.translate(Kn.x + shake, RIM_Y - 0.015 - kh); ctx.rotate(Kn.rot + kf * 5);
            ctx.fillStyle = '#F6B93B'; ctx.beginPath(); ctx.moveTo(0, -0.026); ctx.quadraticCurveTo(0.026, -0.005, 0, 0.022); ctx.quadraticCurveTo(-0.026, -0.005, 0, -0.026); ctx.fill();
            ctx.lineWidth = 0.006; ctx.strokeStyle = '#A8621A'; ctx.stroke();
            ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(-0.006, -0.008, 0.006, 0, TAU); ctx.fill();
            ctx.restore();
          }
        }
        drawKettle(t, shake, lidA, lidLift, heat);
        // popcorn heaped on the open kettle's rim
        if (popped) {
          var rk = easeOutBack(clamp01(sincePop / 250));
          [[-0.12, -0.035, 0], [0.0, -0.06, 3], [0.12, -0.035, 4], [-0.05, -0.1, 1], [0.07, -0.095, PK_HEART]].forEach(function (p, j) {
            puff(p[2], p[0] + shake, RIM_Y + p[1] * rk, 0.6 * rk, j * 1.3, 1);
          });
        }
        // sizzle sparks + steam
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < 9; i++) {
          var sf = (t / 260 + i * 0.37) % 1, sa = sizzle * (popped ? 0.3 : 1) * bump(sf);
          if (sa <= 0.02) continue;
          var sxp = KX + shake + Math.sin(i * 7.1) * 0.17, syp = RIM_Y - 0.02 - 0.12 * sf;
          ctx.fillStyle = 'rgba(255,' + (200 + (i % 3) * 20) + ',120,' + sa.toFixed(3) + ')';
          sparkPath(ctx, sxp, syp, 0.018 * (1 - sf * 0.5)); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
        for (i = 0; i < 3; i++) {
          var stf = (t / 900 + i / 3) % 1, sta = 0.22 * sizzle * bump(stf);
          glowDot(steamSpr, KX + Math.sin(stf * 4 + i) * 0.06, RIM_Y - 0.06 - 0.16 * stf, 0.05 + 0.08 * stf, sta);
        }
        ctx.restore();   // case clip
        ctx.drawImage(cartF, CB.x, CB.y, cartF.width / (s * DPR), cartF.height / (s * DPR));
        // the glass doors: shut, rattling … then flung open
        var dth = 0;
        if (popped) dth = 1.95 * elasticOut(clamp01(sincePop / 520));
        else dth = 0.025 * sizzle * Math.abs(Math.sin(t * 0.05)) * clamp01((sizzle - 0.5) * 2);
        drawDoor(-1, dth); drawDoor(1, dth);
        // marquee bulbs chase round the sign
        ctx.globalCompositeOperation = 'lighter';
        var step = Math.floor(t / 110);
        for (i = 0; i < BULBS.length; i++) {
          var lit = flashAll || (i + step) % 3 !== 0;
          var bc = i % 2 ? '#FFF4C0' : accent;
          if (lit) glowDot(sprWarm, BULBS[i][0], BULBS[i][1], flashAll ? 0.12 : 0.085, flashAll ? 0.9 : 0.6);
          ctx.fillStyle = lit ? bc : '#7A5A40';
          ctx.beginPath(); ctx.arc(BULBS[i][0], BULBS[i][1], 0.024, 0, TAU); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
        glowDot(sprWarm, 0, BULBS[7][1] - 0.13, 0.12, 0.35 + 0.2 * Math.sin(t * 0.006) + (flashAll ? 0.3 : 0));
        ctx.restore();   // squash

        // ── the bucket and what has landed ──
        // strays that bounced onto the floor
        for (i = 0; i < FOUNT.length; i++) {
          o = FOUNT[i];
          if (o.kind !== 2 || t < o.t0 + o.dur) continue;
          var lt = (t - o.t0 - o.dur) / 1000, hop = o.bounce * Math.max(0, Math.sin(Math.min(lt / 0.32, 1) * Math.PI)) * Math.exp(-2 * lt);
          puff(o.spr, o.px + (lt < 0.32 ? o.px * 0.08 * lt / 0.32 : o.px * 0.08), o.py - hop, o.sc, o.rot0 + o.spin + lt * 2 * Math.exp(-3 * lt), 1);
        }
        drawBucketBack();
        // the heap in the bucket
        for (i = 0; i < FOUNT.length; i++) {
          o = FOUNT[i];
          if (o.kind !== 0 || t < o.t0 + o.dur) continue;
          var lt2 = (t - o.t0 - o.dur) / 1000, hsq = lt2 < 0.35 ? 0.2 * Math.exp(-9 * lt2) * Math.sin(lt2 * 45) : 0;
          puff(o.spr, o.px, o.py, o.sc, o.rot0 + o.spin, 1, 1 + hsq, 1 - hsq);
        }
        var bowK = isSuper ? (t - ms(T.bow)) / 380 : 0;
        drawBucketFront(t, bowK);
        // spills: tumble over the rim and roll onto the floor
        for (i = 0; i < FOUNT.length; i++) {
          o = FOUNT[i];
          if (o.kind !== 1 || t < o.t0 + o.dur) continue;
          var st2 = (t - o.t0 - o.dur) / 420, su = clamp01(st2);
          var sxp2 = lerp(o.px, o.gx, su), syp2 = lerp(o.py, o.gy, su * su) - 0.06 * bump(su * 0.7);
          var sb = st2 > 1 ? 0.04 * Math.abs(Math.sin((st2 - 1) * 5)) * Math.exp(-3 * (st2 - 1)) : 0;
          puff(o.spr, sxp2, syp2 - sb, o.sc, o.rot0 + o.spin + su * 4 * o.side, 1);
        }
        // the fountain in flight
        var topU = Lx.clearU + 0.12;
        for (i = 0; i < FOUNT.length; i++) {
          o = FOUNT[i];
          q = (t - o.t0) / o.dur;
          if (q <= 0 || q >= 1) continue;
          var near = 1 + 0.32 * Math.sin(q * Math.PI);   // swells toward us mid-flight
          var hh = Math.min(o.h, RIM_Y - 0.03 - topU - PR * o.sc * 1.32);
          var A = arcA(RIM_Y - 0.03, o.py, hh);
          arcAt(o.kx, RIM_Y - 0.03, o.px, o.py, A, q, tmp);
          tmp[0] = (1 - q) * (1 - q) * o.kx + 2 * q * (1 - q) * o.cx + q * q * o.px;
          var fsc2 = o.sc * (q < 0.12 ? 0.4 + 0.6 * easeOutBack(q / 0.12) : 1) * near;
          puff(o.spr, tmp[0], tmp[1], fsc2, o.rot0 + o.spin * q, 1);
        }
        // POP!: flash + a comic starburst behind the doors
        if (popped && sincePop < 600) {
          var pq = sincePop / 600;
          ctx.globalCompositeOperation = 'lighter';
          glowDot(sprWarm, KX, KY - 0.1, 0.5 + 0.7 * easeOut(pq), 0.85 * (1 - pq));
          ctx.strokeStyle = hexA('#FFF4D0', 0.8 * (1 - pq)); ctx.lineWidth = 0.02 * (1 - pq) + 0.004;
          ctx.beginPath(); ctx.ellipse(KX, KY - 0.1, 0.2 + 0.7 * easeOut(pq), 0.14 + 0.45 * easeOut(pq), 0, 0, TAU); ctx.stroke();
          for (k = 0; k < 12; k++) {
            var ra = k / 12 * TAU, r0 = 0.25 + 0.35 * easeOut(pq), r1 = r0 + 0.12 * (1 - pq);
            ctx.strokeStyle = hexA(k % 2 ? accent : '#FFFFFF', 0.9 * (1 - pq)); ctx.lineWidth = 0.022 * (1 - pq) + 0.004;
            ctx.beginPath(); ctx.moveTo(KX + Math.cos(ra) * r0, KY - 0.1 + Math.sin(ra) * r0 * 0.75); ctx.lineTo(KX + Math.cos(ra) * r1, KY - 0.1 + Math.sin(ra) * r1 * 0.75); ctx.stroke();
          }
          ctx.globalCompositeOperation = 'source-over';
        }
        // sparkles over the full bucket
        var tFull = 0;
        for (i = 0; i < FOUNT.length; i++) if (FOUNT[i].kind === 0) tFull = Math.max(tFull, FOUNT[i].t0 + FOUNT[i].dur);
        var fullQ = (t - tFull) / 900;
        if (fullQ > 0) {
          ctx.globalCompositeOperation = 'lighter';
          if (fullQ < 1) glowDot(sprWarm, 0, BK.rim - 0.3, 0.35 + 0.35 * easeOut(fullQ), 0.6 * (1 - fullQ));
          for (k = 0; k < 7; k++) {
            var tq = ((t - tFull) / 700 + k / 7) % 1, ta = bump(tq) * Math.min(1, fullQ * 3);
            var tx = Math.sin(k * 2.3) * 0.38, ty = BK.rim - 0.15 - 0.4 * ((k * 0.37) % 1) - 0.1 * tq;
            ctx.fillStyle = hexA(k % 2 ? accent : '#FFFFFF', ta);
            sparkPath(ctx, tx, ty, 0.035 * ta + 0.01); ctx.fill();
          }
          ctx.globalCompositeOperation = 'source-over';
        }

        // ── super: charge → shock wave → a shower of pink + caramel popcorn; the bow; a burst of stars ──
        if (isSuper) {
          if (sinceWave > 0 && sinceWave < 700) {
            var wq = sinceWave / 700, maxR = Math.min(1.0, RIM_Y - topU);
            ctx.globalCompositeOperation = 'lighter';
            glowDot(sprPink, KX, KY - 0.1, 0.4 + 1.0 * easeOut(wq), 0.9 * (1 - wq));
            for (k = 0; k < 2; k++) {
              var wq2 = clamp01(wq * 1.2 - k * 0.15);
              if (wq2 <= 0 || wq2 >= 1) continue;
              ctx.strokeStyle = hexA(k ? accent : '#FFD6EA', 0.85 * (1 - wq2)); ctx.lineWidth = 0.035 * (1 - wq2) + 0.005;
              ctx.beginPath(); ctx.ellipse(KX, KY - 0.1, maxR * 1.8 * easeOut(wq2), maxR * easeOut(wq2), 0, 0, TAU); ctx.stroke();
            }
            ctx.globalCompositeOperation = 'source-over';
          }
          if (charge > 0) {
            ctx.globalCompositeOperation = 'lighter';
            glowDot(sprPink, KX, KY - 0.05, 0.3 + 0.3 * charge, 0.6 * charge * (0.7 + 0.3 * Math.sin(t * 0.05)));
            ctx.globalCompositeOperation = 'source-over';
          }
          var sb0 = ms(T.stars), sq0 = (t - sb0) / 900;
          if (sq0 > 0 && sq0 < 1) {
            var maxD = Math.min(1.05, RIM_Y - topU - 0.2);
            ctx.globalCompositeOperation = 'lighter';
            if (sq0 < 0.5) glowDot(sprWarm, KX, KY - 0.1, 0.4 + 0.6 * sq0, 0.9 * (1 - sq0 * 2));
            ctx.globalCompositeOperation = 'source-over';
            var xsp = Math.min(1.75, (W / (2 * s) - 0.16) / (maxD * 1.05));
            for (k = 0; k < STARS.length; k++) {
              var Sx = STARS[k], dd = Sx.d * maxD * easeOut(sq0), sxx = KX + Math.cos(Sx.a) * dd * xsp, syy = KY - 0.1 + Math.sin(Sx.a) * dd;
              var sAl = 1 - clamp01((sq0 - 0.6) / 0.4), sR = Sx.r * (0.4 + 0.6 * easeOutBack(clamp01(sq0 * 4)));
              ctx.globalCompositeOperation = 'lighter';
              glowDot(sprWarm, sxx, syy, sR * 2.2, 0.65 * sAl);
              ctx.globalCompositeOperation = 'source-over';
              ctx.globalAlpha = sAl;
              starPath(ctx, sxx, syy, sR, Sx.spin * sq0, 0.5, 0.2);
              ctx.fillStyle = Sx.col; ctx.fill(); ctx.lineWidth = 0.008; ctx.strokeStyle = GOLD_DK; ctx.stroke();
              ctx.globalAlpha = 1;
            }
          }
        }
        ctx.restore();   // cart units

        // the shower (pixel space so it can fly across the whole screen)
        if (isSuper && sinceWave > 0) {
          var gpx = 2.3 * H, kxp = Lx.cx, kyp = Lx.gy + (RIM_Y - 0.05) * s, sPx = PR * 2.7 * s;
          for (i = 0; i < WAVE.length; i++) {
            var Wv = WAVE[i], wt = (sinceWave - Wv.dl) / 1000;
            if (wt <= 0) continue;
            var rpx = PR * s * Wv.sc;
            var apexY = lerp(Lx.top + rpx + 4, kyp - 0.5 * s, Wv.ap), vy = Math.sqrt(2 * gpx * Math.max(10, kyp - apexY));
            var wx = kxp + Wv.kx * s + Wv.side * Wv.vx * W * 0.62 * wt, wy = kyp - vy * wt + 0.5 * gpx * wt * wt;
            if (wy - rpx > H) continue;
            var ws = Wv.sc * (wt < 0.12 ? 0.3 + 0.7 * easeOutBack(wt / 0.12) : 1), d2 = sPx * ws;
            ctx.save(); ctx.translate(wx, wy); ctx.rotate(Wv.rot + Wv.spin * wt);
            ctx.drawImage(puffSpr[Wv.spr], -d2 / 2, -d2 / 2, d2, d2);
            ctx.restore();
          }
        }

        // ── praise + points ──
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
        back.width = back.height = 0; cartB.width = cartB.height = 0; cartF.width = cartF.height = 0;
        puffSpr = []; sprWarm = sprHot = sprPink = steamSpr = null;
      };
    }
  });
})();
