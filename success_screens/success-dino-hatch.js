/* success-dino-hatch.js — מסך הצלחה: דִּינוֹזָאוּר בּוֹקֵעַ 🦕🥚
   לילה פרהיסטורי: ירח גדול ורך עם ענני נוצה, צללית של הר געש רחוק עם זוהר חם
   עדין, עשן ונחלי לבה דקים, צמחי ציקס ושרכים, ועלי שרך גדולים שמתנדנדים בקדמת
   התמונה. בקן של זרדים ועלים יושבת ביצה גדולה ומנוקדת (כתמים בצבעי הסקין):
   היא מתנדנדת שלוש פעמים — כל פעם חזק יותר; סדקי זיגזג מתפשטים ואור חם דולף
   מהם בקרניים; ואז "פּוֹפּ!" — הכיפה העליונה עפה באוויר בסיבוב, ודינוזאור תינוק
   עגלגל עם צוואר ארוך (גוף מנטה-טורקיז עם כתמים בצבעי הסקין, עיניים ענקיות
   ונוצצות, סומק וקשקשי בטן קטנים) קופץ החוצה — והקליפה נוחתת לו על הראש כמו
   כובע! הוא ממצמץ, מרים ידיים קטנות ועושה "רָאוּר" גאה קטנטן — ענן של כוכבים
   ולבבות פורץ מהפה — ומכשכש בזנב בשמחה.
   בסופר: הרָאוּר מעיר ביצה שנייה, ורודה, שמתנדנדת ובוקעת בהתפרצות של קליפות —
   טריצרטופס תינוקת ורודה (צווארון מסולסל עם אבני חן ושלוש קרניים קטנות) קופצת
   החוצה עם ידיים למעלה; השניים מתמתחים זה אל זה ומתחככים לחי אל לחי, קונפטי
   של קליפות עף לכל עבר, לבבות עולים וטבעת כוכבים מתפרצת מעליהם.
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
  function rnd(a, b) { return a + Math.random() * (b - a); }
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
  // five-point star with softly rounded tips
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
  function heartPath(c, x, y, r) {          // point down, centred on (x,y)
    c.beginPath();
    c.moveTo(x, y + r * 0.9);
    c.bezierCurveTo(x - r * 1.25, y + r * 0.05, x - r * 0.75, y - r * 1.05, x, y - r * 0.45);
    c.bezierCurveTo(x + r * 0.75, y - r * 1.05, x + r * 1.25, y + r * 0.05, x, y + r * 0.9);
    c.closePath();
  }
  var seed = 20261218;
  function srnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function sr(a, b) { return a + srnd() * (b - a); }

  // ─── the egg, in "egg units": bottom at (0,0), top at (0,-1) ───
  var EGG = [];
  (function () {
    for (var i = 0; i < 84; i++) { var a = i / 84 * TAU; EGG.push([0.39 * Math.sin(a) * (1 - 0.12 * Math.cos(a)), -0.5 - 0.5 * Math.cos(a)]); }
  })();
  function eggHalfW(y) { var c = -(2 * y + 1); c = c < -1 ? -1 : c > 1 ? 1 : c; var a = Math.acos(c); return 0.39 * Math.sin(a) * (1 - 0.12 * Math.cos(a)); }
  function eggSub(c) { c.moveTo(EGG[0][0], EGG[0][1]); for (var i = 1; i < EGG.length; i++) c.lineTo(EGG[i][0], EGG[i][1]); c.closePath(); }
  function eggPath(c) { c.beginPath(); eggSub(c); }
  // the zig-zag break line (front rim) + the far rim seen inside the cup + little side cracks
  var CR = [[-0.5, -0.6], [-0.37, -0.675], [-0.265, -0.565], [-0.155, -0.685], [-0.05, -0.57], [0.06, -0.695], [0.17, -0.57], [0.28, -0.68], [0.385, -0.575], [0.5, -0.64]];
  var BK = [[-0.5, -0.7], [-0.38, -0.755], [-0.27, -0.68], [-0.16, -0.78], [-0.055, -0.7], [0.05, -0.79], [0.16, -0.69], [0.27, -0.775], [0.37, -0.7], [0.5, -0.74]];
  var BRANCH = [[[0.06, -0.695], [0.1, -0.78], [0.06, -0.85], [0.1, -0.91]], [[-0.155, -0.685], [-0.12, -0.765], [-0.175, -0.83]],
                [[0.28, -0.68], [0.255, -0.755], [0.3, -0.81]], [[-0.265, -0.565], [-0.24, -0.48], [-0.285, -0.415]]];
  var CI = 5, ANCH = -0.625;
  function topClip(c) {
    var n = CR.length - 1, i;
    c.beginPath(); c.moveTo(-3, -3); c.lineTo(3, -3); c.lineTo(3, CR[n][1]);
    for (i = n; i >= 0; i--) c.lineTo(CR[i][0], CR[i][1]);
    c.lineTo(-3, CR[0][1]); c.closePath();
  }
  function botClip(c) {
    var n = CR.length - 1, i;
    c.beginPath(); c.moveTo(-3, 3); c.lineTo(-3, CR[0][1]);
    for (i = 0; i <= n; i++) c.lineTo(CR[i][0], CR[i][1]);
    c.lineTo(3, CR[n][1]); c.lineTo(3, 3); c.closePath();
  }
  function makeSpecks(nBig, nSmall) {
    var out = [];
    for (var i = 0; i < nBig + nSmall; i++) {
      var big = i < nBig, y = sr(-0.93, -0.08), hw = eggHalfW(y), x = sr(-hw, hw) * 0.93, r = big ? sr(0.024, 0.05) : sr(0.008, 0.015);
      var xf = x / (hw + 0.001);
      out.push({ x: x, y: y, r: r, e: sr(0.62, 0.95), rot: sr(-0.6, 0.6), c: big ? i % 4 : (i % 2 ? 0 : 1), f: Math.sqrt(Math.max(0.25, 1 - xf * xf)) });
    }
    return out;
  }
  var SPK1 = makeSpecks(19, 24), SPK2 = makeSpecks(16, 22);

  window.SUCCESS.styles.push({
    name: 'dino-hatch',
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

      var warm = mixHex('#FFB84F', accent, 0.3), warmHi = '#FFF4D6';
      var lava = mixHex('#FF7B3A', accent, 0.2);
      var heartCol = mixHex('#FF6FA8', primary, 0.3);

      // ─── timeline (fractions of dur) ───
      var T = isSuper
        ? { w: [[0.03, 0.085, 0.06], [0.1, 0.155, 0.11], [0.17, 0.225, 0.19]], c1: [0.115, 0.15], c2: [0.18, 0.22], br: [0.19, 0.225],
            tens: [0.225, 0.255], pop: 0.255, look2: 0.485,
            w2: [[0.47, 0.52, 0.07], [0.535, 0.585, 0.13]], c21: [0.54, 0.58], tens2: [0.585, 0.605], pop2: 0.605, nuz: [0.685, 0.75] }
        : { w: [[0.05, 0.14, 0.06], [0.16, 0.25, 0.11], [0.27, 0.36, 0.19]], c1: [0.18, 0.24], c2: [0.29, 0.35], br: [0.31, 0.36],
            tens: [0.36, 0.41], pop: 0.41 };
      function ms(f) { return f * dur; }
      function prog(t, r) { return r ? clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)) : 0; }
      var POP = ms(T.pop), POP2 = isSuper ? ms(T.pop2) : 1e9;
      var NZ0 = isSuper ? ms(T.nuz[0]) : 1e9, NZ1 = isSuper ? ms(T.nuz[1]) : 1e9;
      var HAT_MS = 470, TXT_AT = POP;

      // ─── canvas, DPR-aware, re-fitted on resize ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var bg = document.createElement('canvas'), front = document.createElement('canvas');
      var fernL = document.createElement('canvas');
      var W = 0, H = 0, DPR = 1, unit = 1;
      var Lx = {};

      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        var top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        var SPAN = isSuper ? 2.55 : 2.45, BEL = 0.3, wNeed = isSuper ? 2.75 : 2.0;
        var s = Math.min(H * 0.26, W / wNeed, (H * 0.97 - top) / (SPAN + BEL));
        var gy = top + SPAN * s + Math.max(0, H * 0.97 - top - (SPAN + BEL) * s) * 0.4;
        var wide = W > H * 1.1;
        Lx.top = top; Lx.s = s; Lx.gy = gy; Lx.cx = W / 2;
        Lx.e1x = isSuper ? W / 2 - 0.42 * s : W / 2; Lx.e2x = W / 2 + 0.56 * s;
        Lx.nx = isSuper ? W / 2 + 0.07 * s : W / 2; Lx.nrx = isSuper ? 1.2 * s : 0.62 * s;
        Lx.hz = gy - 0.6 * s;
        Lx.vx = W * (wide ? 0.83 : 0.8); Lx.vHalf = Math.max(W * 0.17, 0.9 * s); Lx.vCr = 0.11 * s;
        // (wide screens: the volcano sits right of the text, so its smoke may rise a little higher)
        Lx.vy = wide ? Math.max(top * 0.6 + 0.86 * s, Lx.hz - 1.3 * s) : Math.max(top + 0.86 * s, Lx.hz - 1.3 * s);
        if (wide) { Lx.mr = Math.min(W, H) * 0.095; Lx.mx = W * 0.14; Lx.my = Math.max(H * 0.25, Lx.mr * 1.6); }
        else { Lx.mr = Math.min(W * 0.12, H * 0.065); Lx.mx = Math.max(W * 0.18, Lx.mr * 1.5); Lx.my = top + Lx.mr * 1.5; }
        var art = isSuper ? 1.22 : 0.72;
        // (tall screens: there is room below the nest, so the corner ferns can grow up to its foot)
        Lx.fl = Math.min(1.3 * s, Math.max(0.5 * s, (W / 2 - art * s) * 1.2, (H - gy - 0.14 * s) * 1.05));
        // super: where the dino's head goes to nuzzle the triceratops (egg-1 units)
        var dx2 = (Lx.e2x - Lx.e1x) / s;
        Lx.ntx = dx2 + 0.8 * -0.06 - (0.26 + 0.8 * 0.26 - 0.07);
        Lx.nty = 0.8 * (-1.02 - 0.05 - 0.26) - 0.07;
      }

      // ─── scenery helpers ───
      function leaf(c, x, y, a, l, w) {
        var dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx;
        c.beginPath(); c.moveTo(x, y);
        c.quadraticCurveTo(x + dx * l * 0.45 + nx * w, y + dy * l * 0.45 + ny * w, x + dx * l, y + dy * l);
        c.quadraticCurveTo(x + dx * l * 0.45 - nx * w, y + dy * l * 0.45 - ny * w, x, y);
        c.fill();
      }
      // a fern frond: curved stem with leaflets shrinking toward a curled tip
      function frond(c, x, y, len, ang, bend, c0, c1, rim, curl) {
        var n = 16, px = x, py = y, a = ang, seg = len / n, P = [], i;
        for (i = 0; i <= n; i++) { P.push([px, py, a]); px += Math.cos(a) * seg; py += Math.sin(a) * seg; a += bend / n; }
        c.lineCap = 'round';
        for (var pass = 0; pass < 2; pass++) {
          if (pass === 0 && !rim) continue;
          var ox = pass ? 0 : -Math.max(1, len * 0.012), oy = pass ? 0 : -Math.max(1, len * 0.012);
          c.strokeStyle = pass ? c0 : rim; c.lineWidth = Math.max(1, len * 0.02);
          c.beginPath(); c.moveTo(P[0][0] + ox, P[0][1] + oy);
          for (i = 1; i <= n; i++) c.lineTo(P[i][0] + ox, P[i][1] + oy);
          c.stroke();
          for (i = 2; i < n; i++) {
            var u = i / n, p = P[i], ll = len * (0.21 * Math.pow(1 - u, 0.7) + 0.035), lw = ll * 0.3;
            c.fillStyle = pass ? mixHex(c0, c1, u) : rim;
            leaf(c, p[0] + ox, p[1] + oy, p[2] - 0.95 - 0.15 * Math.sign(bend), ll, lw);
            leaf(c, p[0] + ox, p[1] + oy, p[2] + 0.95 - 0.15 * Math.sign(bend), ll, lw);
          }
        }
        if (curl) {
          var e = P[n], cr = len * 0.05;
          c.strokeStyle = c1; c.lineWidth = Math.max(1, len * 0.018);
          c.beginPath(); c.arc(e[0] + Math.cos(e[2] + Math.PI / 2 * Math.sign(bend)) * cr, e[1] + Math.sin(e[2] + Math.PI / 2 * Math.sign(bend)) * cr, cr, 0, TAU * 0.8); c.stroke();
        }
      }
      function cycad(c, x, y, h, col, rim) {
        var tw = h * 0.09, i;
        c.fillStyle = col;
        c.beginPath(); c.moveTo(x - tw, y); c.quadraticCurveTo(x - tw * 0.8, y - h * 0.3, x - tw * 0.7, y - h * 0.5);
        c.lineTo(x + tw * 0.7, y - h * 0.5); c.quadraticCurveTo(x + tw * 0.85, y - h * 0.3, x + tw, y); c.closePath(); c.fill();
        c.strokeStyle = rim; c.lineWidth = Math.max(1, h * 0.012);
        for (i = 1; i < 6; i++) { var yy = y - h * 0.5 * i / 6; c.beginPath(); c.moveTo(x - tw * 0.8, yy); c.quadraticCurveTo(x, yy + h * 0.02, x + tw * 0.8, yy); c.stroke(); }
        for (i = 0; i < 9; i++) {
          var a = -Math.PI + 0.25 + i / 8 * (Math.PI - 0.5);
          frond(c, x, y - h * 0.5, h * (0.62 + 0.12 * Math.sin(i * 2.3)), a, (a + Math.PI / 2) * 1.3, col, col, rim, false);
        }
      }
      function treeFern(c, x, y, h, col, rim) {
        c.strokeStyle = col; c.lineWidth = h * 0.06; c.lineCap = 'round';
        c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + h * 0.06, y - h * 0.5, x - h * 0.02, y - h); c.stroke();
        for (var i = 0; i < 8; i++) {
          var a = -Math.PI + 0.15 + i / 7 * (Math.PI - 0.3);
          frond(c, x - h * 0.02, y - h, h * (0.55 + 0.1 * Math.cos(i * 1.7)), a, (a + Math.PI / 2) * 1.6, col, col, rim, false);
        }
      }
      function cloud(c, x, y, w, h) {
        var g = c.createLinearGradient(0, y - h, 0, y + h * 0.8);
        g.addColorStop(0, hexA(mixHex('#E6DEFF', glow, 0.2), 0.42)); g.addColorStop(0.55, hexA(mixHex('#9C8FCB', primary, 0.2), 0.26)); g.addColorStop(1, hexA('#4A4275', 0.08));
        c.fillStyle = g; c.beginPath();
        var B = [[-0.42, 0.25, 0.3, 0.5], [-0.15, -0.05, 0.32, 0.85], [0.15, 0.1, 0.3, 0.7], [0.4, 0.3, 0.26, 0.45], [0, 0.4, 0.55, 0.35]];
        for (var i = 0; i < B.length; i++) {
          var q = B[i], ex = x + q[0] * w, ey = y + q[1] * h, rx = q[2] * w, ry = q[3] * h;
          c.moveTo(ex + rx, ey); c.ellipse(ex, ey, rx, ry, 0, 0, TAU);
        }
        c.fill();
      }
      function volY(x) {
        var d = Math.abs(x - Lx.vx), s = Lx.s;
        if (d < Lx.vCr) return Lx.vy + 0.035 * s * (1 - Math.pow(d / Lx.vCr, 2));
        var u = Math.min(1, (d - Lx.vCr) / Lx.vHalf);
        return Lx.vy + (Lx.hz + 0.04 * s - Lx.vy) * (1 - Math.pow(1 - u, 1.45)) + Math.sin(x * 0.045) * 0.01 * s * u;
      }
      var TWIG = ['#6B4426', '#8A5A32', '#4E311A', '#A06C3C', '#7A4E2C'];
      function twig(c, x0, y0, a, len, w, col) {
        c.strokeStyle = col; c.lineWidth = w;
        c.beginPath(); c.moveTo(x0, y0);
        c.quadraticCurveTo(x0 + Math.cos(a) * len * 0.5 + Math.sin(a) * len * 0.08, y0 + Math.sin(a) * len * 0.5 - Math.cos(a) * len * 0.08, x0 + Math.cos(a) * len, y0 + Math.sin(a) * len);
        c.stroke();
      }

      function buildLayers() {
        var s = Lx.s, i, x;
        bg.width = cv.width; bg.height = cv.height;
        // the nest's near rim lives on a small canvas around the nest only
        Lx.fx0 = Math.floor(Lx.nx - Lx.nrx * 1.25 - 0.1 * s); Lx.fy0 = Math.floor(Lx.gy - 0.42 * s);
        Lx.fw = Math.ceil(Lx.nrx * 2.5 + 0.2 * s); Lx.fh = Math.ceil(0.62 * s);
        front.width = Math.max(1, Math.round(Lx.fw * DPR)); front.height = Math.max(1, Math.round(Lx.fh * DPR));
        var b = bg.getContext('2d'), l = b, f = front.getContext('2d');
        b.setTransform(DPR, 0, 0, DPR, 0, 0); f.setTransform(DPR, 0, 0, DPR, -Lx.fx0 * DPR, -Lx.fy0 * DPR);
        b.lineCap = f.lineCap = 'round'; b.lineJoin = f.lineJoin = 'round';

        // ══ sky ══
        var sg = b.createLinearGradient(0, 0, 0, Lx.hz);
        sg.addColorStop(0, hexA(glow, 0)); sg.addColorStop(0.55, hexA(mixHex(glow, primary, 0.5), 0.05)); sg.addColorStop(1, hexA(mixHex(primary, '#3A7F8F', 0.45), 0.17));
        b.fillStyle = sg; b.fillRect(0, 0, W, Lx.hz + 4);
        b.save(); b.translate(Lx.vx, Lx.vy + 0.2 * s); b.scale(Lx.vHalf * 1.15, 0.95 * s);
        var vh = b.createRadialGradient(0, 0, 0, 0, 0, 1);
        vh.addColorStop(0, hexA(lava, 0.2)); vh.addColorStop(0.5, hexA(lava, 0.07)); vh.addColorStop(1, hexA(lava, 0));
        b.fillStyle = vh; b.beginPath(); b.arc(0, 0, 1, 0, TAU); b.fill(); b.restore();
        for (i = 0; i < 120; i++) {
          b.fillStyle = 'rgba(255,255,255,' + rnd(0.12, 0.55).toFixed(2) + ')';
          b.beginPath(); b.arc(Math.random() * W, Math.pow(Math.random(), 1.2) * (Lx.hz - 0.2 * s), rnd(0.4, 1.2) * Math.max(0.8, unit), 0, TAU); b.fill();
        }
        // the big soft moon
        var mr = Lx.mr, mx = Lx.mx, my = Lx.my;
        var mh = b.createRadialGradient(mx, my, mr * 0.8, mx, my, mr * 3.6);
        mh.addColorStop(0, hexA(mixHex('#FFF4DA', glow, 0.25), 0.32)); mh.addColorStop(0.3, hexA(mixHex('#FFF0D0', glow, 0.45), 0.1)); mh.addColorStop(1, hexA(glow, 0));
        b.fillStyle = mh; b.beginPath(); b.arc(mx, my, mr * 3.6, 0, TAU); b.fill();
        var md = b.createRadialGradient(mx - mr * 0.3, my - mr * 0.35, mr * 0.1, mx, my, mr);
        md.addColorStop(0, '#FFFFF6'); md.addColorStop(0.6, '#FBF1D6'); md.addColorStop(1, '#E9D9AE');
        b.fillStyle = md; b.beginPath(); b.arc(mx, my, mr, 0, TAU); b.fill();
        b.fillStyle = 'rgba(206,188,148,.24)';
        [[-0.3, -0.2, 0.25, 0.19], [0.24, 0.08, 0.3, 0.22], [-0.05, 0.44, 0.16, 0.11], [0.4, -0.38, 0.12, 0.09], [-0.44, 0.22, 0.1, 0.08]].forEach(function (q) {
          b.beginPath(); b.ellipse(mx + q[0] * mr, my + q[1] * mr, q[2] * mr, q[3] * mr, 0.3, 0, TAU); b.fill();
        });
        b.strokeStyle = 'rgba(255,255,240,.6)'; b.lineWidth = Math.max(1, mr * 0.03);
        b.beginPath(); b.arc(mx, my, mr * 0.985, 0, TAU); b.stroke();
        cloud(b, mx + mr * 0.55, my + mr * 0.78, mr * 2.1, mr * 0.34);
        cloud(b, mx - mr * 1.1, my + mr * 1.45, mr * 1.3, mr * 0.22);

        // ══ land ══
        // far hills
        var fh = l.createLinearGradient(0, Lx.hz - 0.25 * s, 0, Lx.hz);
        fh.addColorStop(0, '#1D2340'); fh.addColorStop(1, '#141A2C');
        l.fillStyle = fh; l.beginPath(); l.moveTo(-5, Lx.hz + 2);
        function farY(xx) { return Lx.hz - s * (0.09 + 0.08 * Math.pow(Math.sin(xx / W * 5.1 + 0.4), 2) + 0.025 * Math.sin(xx / W * 17 + 1.3)); }
        for (x = -5; x <= W + 10; x += 8) l.lineTo(x, farY(x));
        l.lineTo(W + 10, Lx.hz + 2); l.closePath(); l.fill();
        l.strokeStyle = hexA(glow, 0.16); l.lineWidth = Math.max(1, 1.2 * unit);
        l.beginPath(); for (x = -5; x <= W + 10; x += 8) { if (x === -5) l.moveTo(x, farY(x)); else l.lineTo(x, farY(x)); } l.stroke();
        // the distant volcano
        var x0 = Lx.vx - Lx.vHalf - Lx.vCr, x1 = Lx.vx + Lx.vHalf + Lx.vCr;
        var vg = l.createLinearGradient(0, Lx.vy, 0, Lx.hz);
        vg.addColorStop(0, '#4A3252'); vg.addColorStop(0.45, '#33253F'); vg.addColorStop(1, '#1C1828');
        l.fillStyle = vg; l.beginPath(); l.moveTo(x0, Lx.hz + 2);
        for (x = x0; x <= x1; x += 3) l.lineTo(x, volY(x));
        l.lineTo(x1, Lx.hz + 2); l.closePath(); l.fill();
        // shaded right flank + warm crater lip
        l.save(); l.clip();
        var vs = l.createLinearGradient(Lx.vx - 0.1 * s, 0, Lx.vx + Lx.vHalf * 0.8, 0);
        vs.addColorStop(0, 'rgba(10,6,20,0)'); vs.addColorStop(1, 'rgba(10,6,20,.45)');
        l.fillStyle = vs; l.fillRect(Lx.vx - 0.1 * s, Lx.vy - 5, Lx.vHalf * 1.2, Lx.hz - Lx.vy + 10);
        var vl = l.createRadialGradient(Lx.vx, Lx.vy, 0, Lx.vx, Lx.vy, 0.45 * s);
        vl.addColorStop(0, hexA(lava, 0.55)); vl.addColorStop(1, hexA(lava, 0));
        l.fillStyle = vl; l.fillRect(Lx.vx - 0.5 * s, Lx.vy - 5, s, 0.5 * s);
        l.restore();
        var rimG = l.createLinearGradient(Lx.vx - Lx.vHalf * 0.6, 0, Lx.vx - Lx.vCr, 0);
        rimG.addColorStop(0, 'rgba(215,200,255,0)'); rimG.addColorStop(1, 'rgba(215,200,255,.4)');
        l.strokeStyle = rimG; l.lineWidth = 1.6 * unit + 0.7;
        l.beginPath(); for (x = Lx.vx - Lx.vHalf * 0.6; x <= Lx.vx - Lx.vCr; x += 3) { if (x === Lx.vx - Lx.vHalf * 0.6) l.moveTo(x, volY(x) + 1); else l.lineTo(x, volY(x) + 1); } l.stroke();
        // faint lava rivulets
        [[-0.6, 0.28, 0.5], [0.5, 0.36, -0.4], [0.05, 0.22, 0.2]].forEach(function (r) {
          var sx = Lx.vx + r[0] * Lx.vCr, sy = volY(sx) + 1, ex = Lx.vx + r[0] * Lx.vCr + Math.sign(r[0] || 1) * r[1] * Lx.vHalf * 0.6, ey = volY(ex) + 2;
          var mx2 = (sx + ex) / 2 + r[2] * 0.06 * s, my2 = (sy + ey) / 2 + 0.03 * s;
          l.strokeStyle = hexA(lava, 0.22); l.lineWidth = 4 * unit + 2;
          l.beginPath(); l.moveTo(sx, sy); l.quadraticCurveTo(mx2, my2, ex, ey); l.stroke();
          l.strokeStyle = hexA('#FFC27A', 0.5); l.lineWidth = 1.3 * unit + 0.5; l.stroke();
        });
        // ground plain
        var gg = l.createLinearGradient(0, Lx.hz, 0, H);
        gg.addColorStop(0, 'rgba(20,36,40,.92)'); gg.addColorStop(0.5, 'rgba(13,26,27,.95)'); gg.addColorStop(1, 'rgba(8,16,17,.96)');
        l.fillStyle = gg; l.fillRect(0, Lx.hz, W, H - Lx.hz);
        l.fillStyle = hexA(glow, 0.16); l.fillRect(0, Lx.hz, W, Math.max(1, unit));
        // mid-ground prehistoric plants (silhouettes, faint moonlit rim)
        [[0.035, 0.95, 1], [0.16, 0.62, 0], [0.3, 0.42, 1], [0.62, 0.34, 1], [0.985, 0.5, 1]].forEach(function (p) {
          var px = W * p[0], ph = s * p[1] * (W < H ? 0.85 : 1);
          if (p[2]) cycad(l, px, Lx.hz + 0.08 * s, ph, '#11281F', 'rgba(140,230,200,.13)');
          else treeFern(l, px, Lx.hz + 0.06 * s, ph, '#0F241C', 'rgba(140,230,200,.13)');
        });
        // the mound under the nest
        var mrx = Math.max(W * 0.5, 2.0 * s), mry = 0.62 * s, mcy = Lx.gy + 0.56 * s;
        var mg = l.createLinearGradient(0, mcy - mry, 0, mcy + mry);
        mg.addColorStop(0, '#20402F'); mg.addColorStop(0.3, '#16302A'); mg.addColorStop(1, '#0B1612');
        l.fillStyle = mg; l.beginPath(); l.ellipse(Lx.nx, mcy, mrx, mry, 0, 0, TAU); l.fill();
        l.strokeStyle = 'rgba(160,240,200,.18)'; l.lineWidth = 1.4 * unit + 0.6;
        l.beginPath(); l.ellipse(Lx.nx, mcy, mrx, mry, 0, Math.PI * 1.12, Math.PI * 1.88); l.stroke();
        // moss tufts + pebbles on the mound
        for (i = 0; i < 16; i++) {
          var tx = Lx.nx + (i / 15 - 0.5) * mrx * 1.7, dxm = (tx - Lx.nx) / mrx;
          if (Math.abs(tx - Lx.nx) < Lx.nrx * 1.05) continue;
          var ty = mcy - mry * Math.sqrt(Math.max(0, 1 - dxm * dxm)) + 0.04 * s;
          l.fillStyle = i % 3 ? '#2B5A3E' : '#3A6E48';
          l.beginPath(); l.ellipse(tx, ty, 0.07 * s, 0.025 * s, 0, 0, TAU); l.fill();
          if (i % 2) { l.fillStyle = '#3B3A44'; l.beginPath(); l.ellipse(tx + 0.06 * s, ty + 0.015 * s, 0.035 * s, 0.022 * s, 0, 0, TAU); l.fill();
                       l.fillStyle = 'rgba(200,200,255,.18)'; l.beginPath(); l.ellipse(tx + 0.055 * s, ty + 0.005 * s, 0.018 * s, 0.008 * s, 0, 0, TAU); l.fill(); }
        }
        // little ferns sprouting beside the nest
        frond(l, Lx.nx - Lx.nrx - 0.02 * s, Lx.gy + 0.06 * s, 0.42 * s, -2.05, -0.7, '#1B4A35', '#3E8A5E', 'rgba(170,255,210,.25)', true);
        frond(l, Lx.nx - Lx.nrx + 0.04 * s, Lx.gy + 0.07 * s, 0.32 * s, -1.6, -0.5, '#1B4A35', '#3E8A5E', 'rgba(170,255,210,.25)', false);
        frond(l, Lx.nx + Lx.nrx + 0.02 * s, Lx.gy + 0.06 * s, 0.4 * s, -1.05, 0.7, '#1B4A35', '#3E8A5E', 'rgba(170,255,210,.25)', true);
        frond(l, Lx.nx + Lx.nrx - 0.05 * s, Lx.gy + 0.07 * s, 0.28 * s, -1.5, 0.5, '#1B4A35', '#3E8A5E', 'rgba(170,255,210,.25)', false);
        // nest: shadow, hollow, far rim of twigs
        var nx = Lx.nx, ny = Lx.gy - 0.11 * s, rx = Lx.nrx, ry = 0.15 * s;
        l.fillStyle = 'rgba(0,0,0,.35)'; l.beginPath(); l.ellipse(nx, Lx.gy + 0.13 * s, rx * 1.12, 0.12 * s, 0, 0, TAU); l.fill();
        var ig = l.createRadialGradient(nx, ny, 0, nx, ny, rx);
        ig.addColorStop(0, '#3C2817'); ig.addColorStop(1, '#22150B');
        l.fillStyle = ig; l.beginPath(); l.ellipse(nx, ny, rx * 0.98, ry, 0, 0, TAU); l.fill();
        for (i = 0; i < 60; i++) {
          var a = Math.PI + (i + Math.random()) / 60 * Math.PI, r0 = rnd(0.9, 1.04);
          twig(l, nx + Math.cos(a) * rx * r0, ny + Math.sin(a) * ry * r0 - 0.01 * s, a + Math.PI / 2 + rnd(-0.45, 0.45), rnd(0.12, 0.26) * s, rnd(0.018, 0.03) * s, TWIG[i % TWIG.length]);
        }
        l.strokeStyle = 'rgba(255,214,160,.18)';
        for (i = 0; i < 14; i++) {
          var a2 = Math.PI * 1.1 + i / 13 * Math.PI * 0.8;
          l.lineWidth = 0.01 * s; l.beginPath(); l.ellipse(nx, ny - 0.02 * s, rx * rnd(0.92, 1.0), ry * 1.05, 0, a2, a2 + 0.12); l.stroke();
        }

        // ══ front: the nest's near rim ══
        var tY = Lx.gy - 0.075 * s, bY = Lx.gy + 0.12 * s;
        function bandTop(xx) { var d = (xx - nx) / rx; return ny + (tY - ny) * Math.sqrt(Math.max(0, 1 - d * d)); }
        f.save();
        f.beginPath(); f.moveTo(nx - rx * 1.02, ny);
        for (x = -1; x <= 1.001; x += 0.05) f.lineTo(nx + x * rx * 1.02, bandTop(nx + x * rx) + 0.012 * s * Math.sin(x * 23));
        f.ellipse(nx, ny, rx * 1.05, bY - ny, 0, 0, Math.PI, false);
        f.closePath();
        var bandG = f.createLinearGradient(0, tY - 0.04 * s, 0, bY);
        bandG.addColorStop(0, '#8A5C34'); bandG.addColorStop(0.45, '#6A4224'); bandG.addColorStop(1, '#3C2412');
        f.fillStyle = bandG; f.fill();
        f.clip();
        for (i = 0; i < Math.round(70 * rx / s); i++) {
          var u = Math.random(), xx = nx + (u * 2 - 1) * rx, yy = lerp(bandTop(xx), ny + (bY - ny) * Math.sqrt(Math.max(0, 1 - Math.pow((xx - nx) / rx / 1.05, 2))), Math.random());
          var ta = Math.atan2((bY - ny) * -(xx - nx) / (rx * rx), 1) * 0.9 + rnd(-0.3, 0.3);
          twig(f, xx - Math.cos(ta) * 0.12 * s, yy - Math.sin(ta) * 0.12 * s, ta, rnd(0.16, 0.3) * s, rnd(0.018, 0.034) * s, TWIG[i % TWIG.length]);
        }
        f.restore();
        // twigs poking out of the rim + highlight along the top
        for (i = 0; i < Math.round(26 * rx / s); i++) {
          var u2 = Math.random(), x2 = nx + (u2 * 2 - 1) * rx * 0.98, y2 = bandTop(x2) + 0.01 * s, ta2 = rnd(-0.5, 0.5) + (u2 < 0.5 ? Math.PI : 0);
          twig(f, x2, y2, ta2 + (u2 < 0.5 ? 0.2 : -0.2), rnd(0.08, 0.16) * s, rnd(0.014, 0.024) * s, TWIG[(i + 2) % TWIG.length]);
        }
        f.strokeStyle = 'rgba(255,214,160,.35)'; f.lineWidth = 0.012 * s;
        f.beginPath(); for (x = -0.96; x <= 0.961; x += 0.04) { var xb = nx + x * rx; if (x === -0.96) f.moveTo(xb, bandTop(xb) + 0.006 * s); else f.lineTo(xb, bandTop(xb) + 0.006 * s); } f.stroke();
        // leaves tucked into the nest
        var LV = isSuper ? [[-0.98, -2.6, 0.2], [-0.7, 2.2, 0.17], [-0.42, 1.5, 0.12], [0.05, 1.75, 0.13], [0.45, 1.3, 0.12], [0.74, 0.9, 0.17], [0.97, -0.5, 0.2]]
                         : [[-0.97, -2.6, 0.2], [-0.62, 2.1, 0.15], [-0.15, 1.75, 0.12], [0.35, 1.3, 0.13], [0.7, 0.95, 0.16], [0.97, -0.55, 0.2]];
        LV.forEach(function (q, k) {
          var lx = nx + q[0] * rx, ly = bandTop(lx) + 0.05 * s, la = q[1], ll = q[2] * s * 1.2, lw = ll * 0.3;
          f.fillStyle = k % 2 ? '#3F8A4E' : '#58A85C';
          leaf(f, lx, ly, la, ll, lw);
          f.strokeStyle = 'rgba(20,60,30,.6)'; f.lineWidth = Math.max(1, 0.01 * s);
          f.beginPath(); f.moveTo(lx, ly); f.lineTo(lx + Math.cos(la) * ll * 0.9, ly + Math.sin(la) * ll * 0.9); f.stroke();
          f.fillStyle = 'rgba(210,255,200,.28)';
          leaf(f, lx + Math.cos(la - 1.2) * lw * 0.3, ly + Math.sin(la - 1.2) * lw * 0.3, la, ll * 0.7, lw * 0.35);
        });

        // ══ the big foreground fern (one sprite, mirrored for the right corner) ══
        var fl = Lx.fl, sz = Math.ceil(fl * 1.2);
        fernL.width = Math.ceil(sz * DPR); fernL.height = Math.ceil(sz * DPR);
        var fc = fernL.getContext('2d'); fc.setTransform(DPR, 0, 0, DPR, 0, 0);
        [[-1.48, 0.8, 0.5], [-1.18, 1.0, 0.6], [-0.88, 0.94, 0.65], [-0.58, 0.8, 0.62], [-0.3, 0.6, 0.5]].forEach(function (q, k) {
          frond(fc, sz * 0.06, sz, fl * q[1], q[0], q[2], '#0F2C21', '#2D6E50', 'rgba(170,255,215,.24)', k === 1 || k === 3);
        });
        Lx.fsz = sz;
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

      // ─── glow sprites (off-DOM) ───
      function mkGlow(c0, c1, c2, c3) {
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, c0); gr.addColorStop(0.2, c1); gr.addColorStop(0.5, c2); gr.addColorStop(1, c3);
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
      }
      var sprWarm = mkGlow('rgba(255,255,236,1)', hexA(mixHex(warm, '#FFFFFF', 0.5), 0.8), hexA(warm, 0.24), hexA(warm, 0));
      var sprLava = mkGlow(hexA('#FFD9A0', 0.9), hexA(lava, 0.6), hexA(lava, 0.18), hexA(lava, 0));
      var sprPink = mkGlow('rgba(255,250,252,1)', hexA(mixHex(heartCol, '#FFFFFF', 0.5), 0.8), hexA(heartCol, 0.22), hexA(heartCol, 0));
      var sprFly = mkGlow('rgba(250,255,220,1)', 'rgba(225,255,150,.75)', 'rgba(170,240,110,.2)', 'rgba(170,240,110,0)');

      // ─── egg looks (gradients live in egg units, made once) ───
      function mkEP(o) {
        var g = ctx.createRadialGradient(-0.13, -0.7, 0.02, -0.03, -0.5, 0.6);
        g.addColorStop(0, o.hi); g.addColorStop(0.45, o.base); g.addColorStop(0.82, o.mid); g.addColorStop(1, o.edge);
        o.g = g;
        var v = ctx.createRadialGradient(-0.1, -0.63, 0.1, 0, -0.5, 0.56);
        v.addColorStop(0, 'rgba(255,255,255,0)'); v.addColorStop(0.68, 'rgba(255,255,255,0)'); v.addColorStop(1, hexA(o.shadeC, 0.38));
        o.vol = v;
        var ig = ctx.createLinearGradient(0, -0.8, 0, -0.56);
        ig.addColorStop(0, o.inTop); ig.addColorStop(1, o.inBot);
        o.inG = ig;
        return o;
      }
      var EP1 = mkEP({ hi: '#FFFEF8', base: '#FBF2DE', mid: '#EEDCBA', edge: '#D3B286', line: '#5A3D2E', shadeC: '#7A5A40', inTop: '#F7EACF', inBot: '#B4946A',
                       spk: [mixHex(primary, '#4A2A6A', 0.15), mixHex(glow, '#2A5A8A', 0.35), mixHex(accent, '#C0682A', 0.5), mixHex('#3FB89E', primary, 0.15)], sp: SPK1 });
      var EP2 = mkEP({ hi: '#FFFDFE', base: '#FFEFF4', mid: '#F8D6E2', edge: '#DEA6BC', line: '#6E3350', shadeC: '#8A4A68', inTop: '#FDE8EF', inBot: '#C48AA2',
                       spk: [mixHex('#FF5C9A', primary, 0.25), mixHex(primary, '#5A2A90', 0.2), mixHex(accent, '#D9782E', 0.45), '#FF9EC2'], sp: SPK2 });

      // ─── characters ───
      var C1 = { base: '#7EDFC6', light: '#C4FBEA', shade: '#45B19D', line: '#1C4A52', belly: '#FFF2D0', bellySh: '#EBD3A4', bellyLn: '#E0BE86', bellyLnSh: '#C9A46E',
                 spot: mixHex(primary, '#3FA894', 0.22), spotSh: mixHex(mixHex(primary, '#3FA894', 0.22), '#1C4A52', 0.3), claw: '#FFF5DC',
                 blush: '#FF6F96', iris: mixHex(glow, '#2A6F8A', 0.5), irisLt: mixHex(glow, '#BFFFF0', 0.35), irisDk: '#13203A' };
      var C2 = { base: '#FFA9CB', light: '#FFDDEB', shade: '#EA74A6', line: '#64203F', belly: '#FFF1E2', bellySh: '#F1CCB6', bellyLn: '#EBC3A5', bellyLnSh: '#D6A487',
                 spot: '#FFE0EC', spotSh: '#F7B4CE', claw: '#FFF5E6', blush: '#FF5E92',
                 iris: mixHex(primary, '#7A3A8A', 0.45), irisLt: mixHex(primary, '#FFD0F0', 0.45), irisDk: '#24122E',
                 frill: mixHex(primary, '#E2468C', 0.55), frillIn: mixHex(accent, '#FFC2DA', 0.6), frillBand: mixHex(primary, '#FF8DBE', 0.55),
                 gem: mixHex(accent, '#FFFFFF', 0.15), horn: '#FFF6E2', hornSh: '#E9CC9C' };

      // neck sampler (cubic centre-line → points, normals, half-widths)
      var NKN = 18;
      var nkX = new Float64Array(NKN + 1), nkY = new Float64Array(NKN + 1), nkNX = new Float64Array(NKN + 1), nkNY = new Float64Array(NKN + 1), nkW = new Float64Array(NKN + 1);
      function buildNeck(bx, by, hx, hy, w0, w1) {
        var dx = hx - bx, dy = hy - by, L = Math.sqrt(dx * dx + dy * dy) || 0.001, up = clamp01(-dy / L), i;
        var p1x = bx + dx * 0.12, p1y = by - (0.45 + 0.4 * (1 - up)) * L, p2x = hx - dx * 0.38, p2y = hy + L * (0.32 * up - 0.14 * (1 - up));
        for (i = 0; i <= NKN; i++) {
          var u = i / NKN, m = 1 - u;
          nkX[i] = m * m * m * bx + 3 * m * m * u * p1x + 3 * m * u * u * p2x + u * u * u * hx;
          nkY[i] = m * m * m * by + 3 * m * m * u * p1y + 3 * m * u * u * p2y + u * u * u * hy;
          nkW[i] = lerp(w0, w1, Math.pow(u, 0.8));
        }
        for (i = 0; i <= NKN; i++) {
          var a = i > 0 ? i - 1 : 0, b = i < NKN ? i + 1 : NKN, tx = nkX[b] - nkX[a], ty = nkY[b] - nkY[a], tl = Math.sqrt(tx * tx + ty * ty) || 1;
          nkNX[i] = -ty / tl; nkNY[i] = tx / tl;
        }
      }
      function neckSub(g) {          // clockwise outline (left edge up, right edge down)
        var c = ctx, i;
        c.moveTo(nkX[0] - nkNX[0] * (nkW[0] + g), nkY[0] - nkNY[0] * (nkW[0] + g));
        for (i = 1; i <= NKN; i++) c.lineTo(nkX[i] - nkNX[i] * (nkW[i] + g), nkY[i] - nkNY[i] * (nkW[i] + g));
        for (i = NKN; i >= 0; i--) c.lineTo(nkX[i] + nkNX[i] * (nkW[i] + g), nkY[i] + nkNY[i] * (nkW[i] + g));
        c.closePath();
      }
      function dinoSil(o, g) {
        var c = ctx;
        c.beginPath();
        c.ellipse(0, o.by, 0.32 + g, 0.29 + g, 0, 0, TAU);
        neckSub(g);
        c.save(); c.translate(o.hx, o.hy); c.rotate(o.tilt);
        c.moveTo(0.27 + g, -0.02); c.ellipse(0, -0.02, 0.27 + g, 0.225 + g, 0, 0, TAU);
        c.moveTo(0.215 + g, 0.085); c.ellipse(0, 0.085, 0.215 + g, 0.15 + g, 0, 0, TAU);
        c.restore();
      }
      function triSil(o, g) {
        var c = ctx;
        c.beginPath();
        c.ellipse(0, o.by, 0.32 + g, 0.29 + g, 0, 0, TAU);
        c.save(); c.translate(o.hx, o.hy); c.rotate(o.tilt);
        c.moveTo(0.27 + g, -0.01); c.ellipse(0, -0.01, 0.27 + g, 0.23 + g, 0, 0, TAU);
        c.moveTo(0.2 + g, 0.09); c.ellipse(0, 0.09, 0.2 + g, 0.15 + g, 0, 0, TAU);
        c.restore();
      }
      // cel shading: shade crescent lower-right, light rim upper-left; details drawn per band
      function shaded(sil, o, C, details) {
        var c = ctx;
        c.fillStyle = C.line; sil(o, 0.026); c.fill();
        c.save(); sil(o, 0); c.clip();
        c.fillStyle = C.shade; c.fillRect(-1.6, -2.8, 3.2, 3.2);
        details(o, C, 0);
        c.save();
        c.save(); c.translate(-0.05, -0.045); sil(o, 0); c.restore(); c.clip();
        c.fillStyle = C.light; c.fillRect(-1.6, -2.8, 3.2, 3.2);
        details(o, C, 1);
        c.save(); c.translate(0.024, 0.028); sil(o, 0); c.restore(); c.clip();
        c.fillStyle = C.base; c.fillRect(-1.6, -2.8, 3.2, 3.2);
        details(o, C, 1);
        c.restore();
        // soft shine on the crown + cheek
        c.save(); c.translate(o.hx, o.hy); c.rotate(o.tilt);
        c.fillStyle = 'rgba(255,255,255,.42)';
        c.beginPath(); c.ellipse(-0.12, -0.15, 0.075, 0.034, -0.55, 0, TAU); c.fill();
        c.fillStyle = 'rgba(255,255,255,.25)';
        c.beginPath(); c.ellipse(-0.17, 0.0, 0.03, 0.05, 0.2, 0, TAU); c.fill();
        c.restore();
        c.restore();
      }
      function spotsAlongNeck(C, v) {
        var c = ctx, S = [[0.16, -1, 0.042], [0.33, 1, 0.04], [0.5, -1, 0.036], [0.66, 1, 0.032], [0.8, -1, 0.028]];
        c.fillStyle = v ? C.spot : C.spotSh;
        for (var i = 0; i < S.length; i++) {
          var k = Math.round(S[i][0] * NKN), w = nkW[k] * 0.62 * S[i][1], x = nkX[k] + nkNX[k] * w, y = nkY[k] + nkNY[k] * w;
          c.beginPath(); c.ellipse(x, y, S[i][2], S[i][2] * 0.75, Math.atan2(nkNY[k], nkNX[k]), 0, TAU); c.fill();
          if (v) { c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.arc(x - S[i][2] * 0.3, y - S[i][2] * 0.3, S[i][2] * 0.3, 0, TAU); c.fill(); c.fillStyle = C.spot; }
        }
      }
      function dinoDetails(o, C, v) {
        var c = ctx, i;
        // belly stripe down the front of the neck + the chest
        c.fillStyle = v ? C.belly : C.bellySh;
        c.beginPath();
        for (i = 1; i <= NKN; i++) { var w = nkW[i] * 0.5; if (i === 1) c.moveTo(nkX[i] - nkNX[i] * w, nkY[i] - nkNY[i] * w); else c.lineTo(nkX[i] - nkNX[i] * w, nkY[i] - nkNY[i] * w); }
        for (i = NKN; i >= 1; i--) { var w2 = nkW[i] * 0.5; c.lineTo(nkX[i] + nkNX[i] * w2, nkY[i] + nkNY[i] * w2); }
        c.closePath(); c.fill();
        c.beginPath(); c.ellipse(0.01, o.by + 0.02, 0.17, 0.22, 0, 0, TAU); c.fill();
        // tiny belly scales
        c.strokeStyle = v ? C.bellyLn : C.bellyLnSh; c.lineWidth = 0.012; c.beginPath();
        for (i = 2; i < NKN - 1; i += 2) {
          var hw = nkW[i] * 0.46, tx = nkNY[i], ty = -nkNX[i];
          c.moveTo(nkX[i] - nkNX[i] * hw, nkY[i] - nkNY[i] * hw);
          c.quadraticCurveTo(nkX[i] - tx * 0.03, nkY[i] - ty * 0.03, nkX[i] + nkNX[i] * hw, nkY[i] + nkNY[i] * hw);
        }
        for (i = 0; i < 4; i++) {
          var yy = o.by - 0.16 + i * 0.065, hw2 = 0.15 * Math.sqrt(Math.max(0, 1 - Math.pow((yy - o.by - 0.02) / 0.22, 2)));
          c.moveTo(0.01 - hw2, yy); c.quadraticCurveTo(0.01, yy + 0.03, 0.01 + hw2, yy);
        }
        c.stroke();
        // palette spots: body, neck, crown
        c.fillStyle = v ? C.spot : C.spotSh;
        [[-0.22, -0.1, 0.045], [0.23, -0.08, 0.04], [-0.17, -0.22, 0.03], [0.2, -0.2, 0.028]].forEach(function (p) {
          c.beginPath(); c.ellipse(p[0], o.by + p[1], p[2], p[2] * 0.8, 0.3, 0, TAU); c.fill();
        });
        spotsAlongNeck(C, v);
        c.save(); c.translate(o.hx, o.hy); c.rotate(o.tilt);
        c.fillStyle = v ? C.spot : C.spotSh;
        [[-0.16, -0.12, 0.04], [0.17, -0.11, 0.034], [-0.03, -0.2, 0.032], [0.08, -0.19, 0.022]].forEach(function (p) {
          c.beginPath(); c.ellipse(p[0], p[1], p[2], p[2] * 0.8, 0.2, 0, TAU); c.fill();
        });
        // pale muzzle
        c.fillStyle = v ? C.belly : C.bellySh;
        c.beginPath(); c.ellipse(0, 0.135, 0.15, 0.085, 0, 0, TAU); c.fill();
        c.restore();
      }
      function triDetails(o, C, v) {
        var c = ctx, i;
        c.fillStyle = v ? C.belly : C.bellySh;
        c.beginPath(); c.ellipse(0.01, o.by + 0.03, 0.19, 0.22, 0, 0, TAU); c.fill();
        c.strokeStyle = v ? C.bellyLn : C.bellyLnSh; c.lineWidth = 0.012; c.beginPath();
        for (i = 0; i < 4; i++) {
          var yy = o.by - 0.15 + i * 0.065, hw = 0.17 * Math.sqrt(Math.max(0, 1 - Math.pow((yy - o.by - 0.03) / 0.22, 2)));
          c.moveTo(0.01 - hw, yy); c.quadraticCurveTo(0.01, yy + 0.03, 0.01 + hw, yy);
        }
        c.stroke();
        c.fillStyle = v ? C.spot : C.spotSh;
        [[-0.24, -0.1, 0.04], [0.25, -0.06, 0.036], [-0.18, -0.21, 0.026], [0.2, -0.2, 0.03]].forEach(function (p) {
          c.beginPath(); c.ellipse(p[0], o.by + p[1], p[2], p[2] * 0.8, 0.3, 0, TAU); c.fill();
        });
        c.save(); c.translate(o.hx, o.hy); c.rotate(o.tilt);
        c.fillStyle = v ? C.spot : C.spotSh;
        heartPath(c, -0.16, -0.12, 0.035); c.fill();
        heartPath(c, 0.17, -0.1, 0.03); c.fill();
        c.fillStyle = v ? C.belly : C.bellySh;
        c.beginPath(); c.ellipse(0, 0.14, 0.14, 0.08, 0, 0, TAU); c.fill();
        c.restore();
      }

      // eyes: white, big glossy iris, two highlights; open (blink), happy (^), look (lx, ly)
      function eye(x, y, rx, ry, o, C, lash) {
        var c = ctx;
        c.lineCap = 'round';
        if (o.happy) {
          c.strokeStyle = C.line; c.lineWidth = 0.026;
          c.beginPath(); c.arc(x, y + 0.04, rx * 0.95, Math.PI + 0.42, TAU - 0.42); c.stroke();
          if (lash) { c.lineWidth = 0.016; c.beginPath(); var la = lash > 0 ? TAU - 0.5 : Math.PI + 0.5, lx = x + Math.cos(la) * rx * 0.95, ly = y + 0.04 + Math.sin(la) * rx * 0.95;
            c.moveTo(lx, ly); c.lineTo(lx + lash * 0.035, ly - 0.025); c.stroke(); }
          return;
        }
        var op = o.open;
        if (op < 0.16) {
          c.strokeStyle = C.line; c.lineWidth = 0.024;
          c.beginPath(); c.arc(x, y - 0.012, rx * 0.95, 0.42, Math.PI - 0.42); c.stroke();
          return;
        }
        var ry2 = ry * op, cy = y + ry * (1 - op) * 0.35;
        c.fillStyle = C.line; c.beginPath(); c.ellipse(x, cy, rx + 0.017, ry2 + 0.017, 0, 0, TAU); c.fill();
        c.save();
        c.beginPath(); c.ellipse(x, cy, rx, ry2, 0, 0, TAU); c.fillStyle = '#FFFFFF'; c.fill(); c.clip();
        var ir = rx * 0.84, px = x + o.lx * rx * 0.28, py = cy + ry * 0.07 + o.ly * ry * 0.26;
        var ig = c.createRadialGradient(px, py + ir * 0.45, ir * 0.08, px, py, ir * 1.05);
        ig.addColorStop(0, C.irisLt); ig.addColorStop(0.5, C.iris); ig.addColorStop(1, C.irisDk);
        c.fillStyle = ig; c.beginPath(); c.ellipse(px, py, ir, ir * 1.1, 0, 0, TAU); c.fill();
        c.fillStyle = '#0E1020'; c.beginPath(); c.ellipse(px, py + ir * 0.05, ir * 0.5, ir * 0.6, 0, 0, TAU); c.fill();
        c.fillStyle = '#FFFFFF';
        c.beginPath(); c.arc(px - ir * 0.36, py - ir * 0.42, ir * 0.38, 0, TAU); c.fill();
        c.beginPath(); c.arc(px + ir * 0.38, py + ir * 0.4, ir * 0.17, 0, TAU); c.fill();
        c.restore();
        if (lash) {
          c.strokeStyle = C.line; c.lineWidth = 0.017;
          for (var i = 0; i < 2; i++) {
            var a = lash > 0 ? TAU - 0.35 - i * 0.42 : Math.PI + 0.35 + i * 0.42, lx2 = x + Math.cos(a) * (rx + 0.01), ly2 = cy + Math.sin(a) * (ry2 + 0.01);
            c.beginPath(); c.moveTo(lx2, ly2); c.lineTo(lx2 + Math.cos(a) * 0.04 + lash * 0.012, ly2 + Math.sin(a) * 0.04 - 0.008); c.stroke();
          }
        }
      }
      function face(o, C, lash, mouthY) {
        var c = ctx, fx = o.turn * 0.05;
        eye(-0.105 + fx, -0.035, 0.074, 0.088, o, C, lash ? -1 : 0);
        eye(0.105 + fx, -0.035, 0.074, 0.088, o, C, lash ? 1 : 0);
        c.fillStyle = hexA(C.blush, 0.62 + 0.25 * o.blush);
        c.beginPath(); c.ellipse(-0.19 + fx * 0.6, 0.075, 0.058 + 0.01 * o.blush, 0.034, 0, 0, TAU); c.fill();
        c.beginPath(); c.ellipse(0.19 + fx * 0.6, 0.075, 0.058 + 0.01 * o.blush, 0.034, 0, 0, TAU); c.fill();
        c.fillStyle = hexA(C.line, 0.7);
        c.beginPath(); c.ellipse(-0.042 + fx * 1.2, mouthY - 0.055, 0.016, 0.011, 0.35, 0, TAU); c.fill();
        c.beginPath(); c.ellipse(0.042 + fx * 1.2, mouthY - 0.055, 0.016, 0.011, -0.35, 0, TAU); c.fill();
        var mx = fx * 1.2, mo = o.mouth;
        c.strokeStyle = C.line; c.lineWidth = 0.02; c.lineCap = 'round';
        if (mo > 0.04) {
          var my = mouthY + 0.005;
          c.beginPath(); c.moveTo(mx - 0.075, my);
          c.quadraticCurveTo(mx, my + 0.02, mx + 0.075, my);
          c.quadraticCurveTo(mx + 0.07, my + 0.1 * mo, mx, my + 0.11 * mo);
          c.quadraticCurveTo(mx - 0.07, my + 0.1 * mo, mx - 0.075, my);
          c.closePath();
          c.fillStyle = '#5A1A2A'; c.fill();
          c.save(); c.clip();
          c.fillStyle = '#FF7F9C'; c.beginPath(); c.ellipse(mx, my + 0.11 * mo, 0.05, 0.04, 0, 0, TAU); c.fill();
          c.restore();
          c.stroke();
          c.fillStyle = '#FFFFFF';
          [-1, 1].forEach(function (sd) {
            c.beginPath(); c.moveTo(mx + sd * 0.052, my + 0.012); c.lineTo(mx + sd * 0.032, my + 0.014); c.lineTo(mx + sd * 0.043, my + 0.012 + 0.03 * mo); c.closePath(); c.fill();
          });
        } else if (o.oh) {
          c.fillStyle = '#5A1A2A'; c.beginPath(); c.ellipse(mx, mouthY + 0.02, 0.03, 0.035, 0, 0, TAU); c.fill(); c.stroke();
        } else {
          c.beginPath(); c.moveTo(mx - 0.07, mouthY); c.quadraticCurveTo(mx, mouthY + 0.055, mx + 0.07, mouthY); c.stroke();
          c.lineWidth = 0.016;
          c.beginPath(); c.moveTo(mx - 0.07, mouthY); c.lineTo(mx - 0.083, mouthY - 0.012); c.moveTo(mx + 0.07, mouthY); c.lineTo(mx + 0.083, mouthY - 0.012); c.stroke();
        }
      }
      function drawTail(o, C, side) {
        var c = ctx, bx = side * 0.16, by = o.by - 0.02, ca = Math.cos(o.tail), sa = Math.sin(o.tail);
        var P1x = side * 0.36, P1y = 0.03, P2x = side * 0.44, P2y = -0.3;
        function pts(g, from, to) {
          c.beginPath();
          for (var i = from; i <= to; i++) {
            var u = i / 14, m = 1 - u, x = 2 * m * u * P1x + u * u * P2x, y = 2 * m * u * P1y + u * u * P2y;
            var X = bx + x * ca - y * sa, Y = by + x * sa + y * ca, r = lerp(0.085, 0.024, u) + g;
            c.moveTo(X + r, Y); c.arc(X, Y, r, 0, TAU);
          }
        }
        pts(0.024, 0, 14); c.fillStyle = C.line; c.fill();
        pts(0, 0, 14); c.fillStyle = C.base; c.fill();
        c.fillStyle = C.spot;
        [[0.5, 0.032], [0.78, 0.022]].forEach(function (q) {
          var u = q[0], m = 1 - u, x = 2 * m * u * P1x + u * u * P2x, y = 2 * m * u * P1y + u * u * P2y;
          c.beginPath(); c.arc(bx + x * ca - y * sa, by + x * sa + y * ca - 0.01, q[1], 0, TAU); c.fill();
        });
      }
      function drawArms(o, C) {
        if (o.armIn <= 0) return;
        var c = ctx;
        c.lineCap = 'round';
        for (var sd = -1; sd <= 1; sd += 2) {
          var shx = sd * 0.15, shy = o.by - 0.1;
          var up = clamp01(-o.off / 0.2), hx = lerp(sd * lerp(0.25, 0.21, up), sd * 0.34, o.arm), hy = lerp(lerp(-0.625, o.by + 0.04, up), o.by - 0.3, o.arm) + 0.02 * Math.sin(o.wave * sd) * o.arm;
          var ex = lerp(shx, hx, o.armIn), ey = lerp(shy, hy, o.armIn);
          c.strokeStyle = C.line; c.lineWidth = 0.13; c.beginPath(); c.moveTo(shx, shy); c.lineTo(ex, ey); c.stroke();
          c.fillStyle = C.line; c.beginPath(); c.arc(ex, ey, 0.068, 0, TAU); c.fill();
          c.strokeStyle = C.base; c.lineWidth = 0.084; c.beginPath(); c.moveTo(shx, shy); c.lineTo(ex, ey); c.stroke();
          c.fillStyle = C.base; c.beginPath(); c.arc(ex, ey, 0.05, 0, TAU); c.fill();
          c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.arc(ex - 0.014, ey - 0.016, 0.016, 0, TAU); c.fill();
          var da = Math.atan2(ey - shy, ex - shx);
          c.fillStyle = C.claw;
          for (var k = -1; k <= 1; k++) {
            var a = da + k * 0.62;
            c.beginPath(); c.ellipse(ex + Math.cos(a) * 0.052, ey + Math.sin(a) * 0.052, 0.019, 0.013, a, 0, TAU); c.fill();
          }
        }
      }
      function frill(o, C) {
        var c = ctx, N = 9, a0 = Math.PI - 0.32, a1 = TAU + 0.32, R = 0.42, cy = -0.04, k;
        c.save(); c.translate(o.hx, o.hy); c.rotate(o.tilt);
        c.beginPath();
        c.moveTo(Math.cos(a0) * R * 0.9, cy + Math.sin(a0) * R * 0.9);
        for (k = 0; k < N; k++) {
          var aa = lerp(a0, a1, k / N), ab = lerp(a0, a1, (k + 1) / N), am = (aa + ab) / 2;
          c.quadraticCurveTo(Math.cos(am) * (R + 0.085), cy + Math.sin(am) * (R + 0.085), Math.cos(ab) * R * (k === N - 1 ? 0.9 : 1), cy + Math.sin(ab) * R * (k === N - 1 ? 0.9 : 1));
        }
        c.lineTo(0.15, 0.2); c.lineTo(-0.15, 0.2); c.closePath();
        c.lineWidth = 0.05; c.strokeStyle = C.line; c.lineJoin = 'round'; c.stroke();
        var fg = c.createRadialGradient(0, cy, 0.12, 0, cy, R + 0.08);
        fg.addColorStop(0, C.frillIn); fg.addColorStop(0.55, C.frillBand); fg.addColorStop(1, C.frill);
        c.fillStyle = fg; c.fill();
        c.save(); c.clip();
        c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 0.022;
        c.beginPath(); c.arc(0, cy, R * 0.7, a0 + 0.2, a1 - 0.2); c.stroke();
        c.restore();
        for (k = 0; k < N; k++) {
          var ag = lerp(a0, a1, (k + 0.5) / N), gx = Math.cos(ag) * (R - 0.0), gy = cy + Math.sin(ag) * (R - 0.0);
          c.fillStyle = C.line; c.beginPath(); c.arc(gx, gy, 0.036, 0, TAU); c.fill();
          c.fillStyle = k % 2 ? C.gem : '#FFFFFF'; c.beginPath(); c.arc(gx, gy, 0.025, 0, TAU); c.fill();
          c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(gx - 0.008, gy - 0.009, 0.008, 0, TAU); c.fill();
        }
        c.restore();
      }
      function horn(bx, by, tx, ty, w, C) {
        var c = ctx, dx = tx - bx, dy = ty - by, L = Math.sqrt(dx * dx + dy * dy), nx = -dy / L * w, ny = dx / L * w;
        c.beginPath(); c.moveTo(bx + nx, by + ny);
        c.quadraticCurveTo(bx + dx * 0.55 + nx * 0.7, by + dy * 0.55 + ny * 0.7, tx, ty);
        c.quadraticCurveTo(bx + dx * 0.55 - nx * 0.7, by + dy * 0.55 - ny * 0.7, bx - nx, by - ny);
        c.closePath();
        c.lineWidth = 0.034; c.strokeStyle = C.line; c.stroke();
        var hg = c.createLinearGradient(bx - nx, by - ny, bx + nx, by + ny);
        hg.addColorStop(0, C.horn); hg.addColorStop(1, C.hornSh);
        c.fillStyle = hg; c.fill();
        c.strokeStyle = 'rgba(200,160,110,.5)'; c.lineWidth = 0.01;
        c.beginPath(); c.moveTo(bx + dx * 0.35 + nx * 0.6, by + dy * 0.35 + ny * 0.6); c.lineTo(bx + dx * 0.35 - nx * 0.6, by + dy * 0.35 - ny * 0.6); c.stroke();
      }

      function drawDino(o, t) {
        var c = ctx, ct = Math.cos(o.tilt), st = Math.sin(o.tilt);
        buildNeck(0.0, o.by - 0.17, o.hx - st * 0.12, o.hy + ct * 0.12, 0.135, 0.1);
        drawTail(o, C1, -1);
        shaded(dinoSil, o, C1, dinoDetails);
        // a light stroke along the neck's lit side
        c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 0.018; c.beginPath();
        for (var i = 2; i < NKN - 2; i++) { var w = nkW[i] * 0.72; if (i === 2) c.moveTo(nkX[i] - nkNX[i] * w, nkY[i] - nkNY[i] * w); else c.lineTo(nkX[i] - nkNX[i] * w, nkY[i] - nkNY[i] * w); }
        c.stroke();
        c.save(); c.translate(o.hx, o.hy); c.rotate(o.tilt);
        face(o, C1, false, 0.15);
        // the eggshell hat
        if (o.hat) {
          var hq = (t - POP - HAT_MS) / 1000, wob = 0.32 * Math.exp(-5 * hq) * Math.sin(hq * TAU * 2.4), sq = 0.12 * Math.exp(-9 * hq);
          c.save(); c.translate(0.0, -0.19); c.rotate(-0.26 + wob); c.scale(0.74 * (1 + sq * 0.5), 0.74 * (1 - sq)); c.translate(0, -ANCH);
          drawShell(EP1, 1, 0, 0, 1);
          c.restore();
        }
        c.restore();
      }
      function drawTri(o) {
        var C = C2;
        drawTail(o, C, 1);
        frill(o, C);
        shaded(triSil, o, C, triDetails);
        var c = ctx;
        c.save(); c.translate(o.hx, o.hy); c.rotate(o.tilt);
        horn(-0.1, -0.15, -0.17, -0.37, 0.036, C);
        horn(0.1, -0.15, 0.17, -0.37, 0.036, C);
        face(o, C, true, 0.16);
        horn(0, 0.06, 0, -0.015, 0.026, C);
        c.restore();
      }

      // ─── the shell: 0 = whole egg (cracks + leaking light), 1 = top piece, 2 = bottom cup ───
      function crackSeg(c, lo, hi) {
        var a = Math.floor(lo), fa = lo - a, b = Math.floor(hi), fb = hi - b, i;
        var p = CR[a], q = CR[Math.min(CR.length - 1, a + 1)];
        c.moveTo(lerp(p[0], q[0], fa), lerp(p[1], q[1], fa));
        for (i = a + 1; i <= b; i++) c.lineTo(CR[i][0], CR[i][1]);
        if (fb > 0 && b + 1 < CR.length) c.lineTo(lerp(CR[b][0], CR[b + 1][0], fb), lerp(CR[b][1], CR[b + 1][1], fb));
      }
      function drawShell(EP, part, cg, lk, br) {
        var c = ctx, i;
        c.save();
        if (part === 1) { topClip(c); c.clip(); } else if (part === 2) { botClip(c); c.clip(); }
        c.lineJoin = 'round'; c.lineCap = 'round';
        eggPath(c);
        c.lineWidth = 0.05; c.strokeStyle = EP.line; c.stroke();
        c.fillStyle = EP.g; c.fill();
        c.save(); c.clip();
        for (i = 0; i < EP.sp.length; i++) {
          var p = EP.sp[i];
          c.fillStyle = EP.spk[p.c];
          c.beginPath(); c.ellipse(p.x, p.y, p.r * p.f, p.r * p.e, p.rot * p.f, 0, TAU); c.fill();
        }
        c.fillStyle = EP.vol; c.fillRect(-0.5, -1.05, 1, 1.1);
        c.fillStyle = 'rgba(255,255,255,.6)';
        c.beginPath(); c.ellipse(-0.17, -0.76, 0.055, 0.11, -0.45, 0, TAU); c.fill();
        c.beginPath(); c.arc(-0.1, -0.88, 0.022, 0, TAU); c.fill();
        // cool moonlit rim on the left edge
        c.save(); c.translate(0.035, 0.0); eggPath(c); c.restore();
        c.strokeStyle = 'rgba(205,230,255,.35)'; c.lineWidth = 0.035; c.stroke();
        if (part === 0 && cg > 0) {
          var n = CR.length - 1, lo = CI - cg * CI, hi = CI + cg * (n - CI);
          c.beginPath(); crackSeg(c, lo, hi);
          c.strokeStyle = EP.line; c.lineWidth = 0.022; c.stroke();
          if (lk > 0) {
            c.globalCompositeOperation = 'lighter';
            c.strokeStyle = hexA(warm, 0.42 * lk); c.lineWidth = 0.085; c.stroke();
            c.strokeStyle = hexA(warmHi, 0.95 * lk); c.lineWidth = 0.022; c.stroke();
            c.globalCompositeOperation = 'source-over';
          }
        }
        if (br > 0) {
          for (var b = 0; b < BRANCH.length; b++) {
            if (part === 1 || (part === 2 && b !== 3)) continue;
            var bq = part ? 1 : clamp01((br - b * 0.17) / 0.45);
            if (bq <= 0) continue;
            var B = BRANCH[b], m = (B.length - 1) * bq, j = Math.floor(m);
            c.beginPath(); c.moveTo(B[0][0], B[0][1]);
            for (var k = 1; k <= j; k++) c.lineTo(B[k][0], B[k][1]);
            if (j < B.length - 1) c.lineTo(lerp(B[j][0], B[j + 1][0], m - j), lerp(B[j][1], B[j + 1][1], m - j));
            c.strokeStyle = EP.line; c.lineWidth = 0.016; c.stroke();
            if (part === 0 && lk > 0) {
              c.globalCompositeOperation = 'lighter';
              c.strokeStyle = hexA(warm, 0.32 * lk); c.lineWidth = 0.055; c.stroke();
              c.strokeStyle = hexA(warmHi, 0.7 * lk); c.lineWidth = 0.014; c.stroke();
              c.globalCompositeOperation = 'source-over';
            }
          }
        }
        if (part !== 0) {   // the broken edge, with a sliver of shell thickness
          c.beginPath(); c.moveTo(CR[0][0], CR[0][1]); for (i = 1; i < CR.length; i++) c.lineTo(CR[i][0], CR[i][1]);
          c.strokeStyle = EP.line; c.lineWidth = 0.034; c.stroke();
          var off = part === 2 ? 0.02 : -0.02;
          c.beginPath(); c.moveTo(CR[0][0], CR[0][1] + off); for (i = 1; i < CR.length; i++) c.lineTo(CR[i][0], CR[i][1] + off);
          c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 0.012; c.stroke();
        }
        c.restore();
        c.restore();
      }
      // the inside of the cup (far wall) + the warm glow still lingering in it
      function drawInner(EP, g) {
        var c = ctx, i;
        c.save(); eggPath(c); c.clip();
        c.beginPath(); c.moveTo(BK[0][0], BK[0][1]);
        for (i = 1; i < BK.length; i++) c.lineTo(BK[i][0], BK[i][1]);
        for (i = CR.length - 1; i >= 0; i--) c.lineTo(CR[i][0], CR[i][1]);
        c.closePath();
        c.fillStyle = EP.inG; c.fill();
        c.beginPath(); c.moveTo(BK[0][0], BK[0][1]); for (i = 1; i < BK.length; i++) c.lineTo(BK[i][0], BK[i][1]);
        c.strokeStyle = EP.line; c.lineWidth = 0.03; c.stroke();
        if (g > 0.01) {
          c.globalCompositeOperation = 'lighter';
          c.globalAlpha = Math.min(1, g);
          c.drawImage(sprWarm, -0.45, -1.05, 0.9, 0.8);
          c.globalAlpha = 1;
          c.globalCompositeOperation = 'source-over';
        }
        c.restore();
      }
      function rays(t, cg, lk, tn) {
        var c = ctx, n = CR.length - 1, lo = CI - cg * CI, hi = CI + cg * (n - CI);
        c.globalCompositeOperation = 'lighter';
        for (var i = 1; i < n; i++) {
          if (i < lo || i > hi) continue;
          var p = CR[i], dx = p[0], dy = p[1] + 0.3, dl = Math.sqrt(dx * dx + dy * dy), ux = dx / dl, uy = dy / dl;
          var len = (0.14 + 0.42 * tn + 0.05 * Math.sin(t * 0.021 + i * 1.7)) * lk, w = 0.03 + 0.02 * tn;
          c.fillStyle = hexA(warmHi, 0.3 * lk);
          c.beginPath(); c.moveTo(p[0] - uy * w, p[1] + ux * w); c.lineTo(p[0] + ux * len, p[1] + uy * len); c.lineTo(p[0] + uy * w, p[1] - ux * w); c.closePath(); c.fill();
        }
        c.globalCompositeOperation = 'source-over';
      }

      // ─── poses ───
      function blinkV(t, at) { var q = (t - at) / 190; return q > 0 && q < 1 ? Math.abs(Math.cos(q * Math.PI)) : 1; }
      var DP = {}, TP = {}, TMP = {};
      function dinoPose(t, o) {
        var q = t - POP, em = q <= 0 ? 0 : easeOutBack(clamp01(q / 300));
        var off = (1 - em) * 0.85;
        var hx = 0.03 + 0.02 * Math.sin(t * 0.0023), hy = -1.5 + 0.012 * Math.sin(t * 0.0031), tilt = -0.04 + 0.05 * Math.sin(t * 0.0019 + 0.7);
        o.lx = 0.15 * Math.sin(t * 0.0013); o.ly = 0.15; o.turn = 0; o.blush = 0; o.oh = false;
        // looks up at the flying shell, then it lands (a little dip)
        var fl = q > 0 && q < HAT_MS + 120 ? Math.sin(Math.PI * clamp01(q / (HAT_MS + 120))) : 0;
        o.ly = lerp(o.ly, -1, fl); o.lx = lerp(o.lx, 0.25, fl);
        var lq = (q - HAT_MS) / 1000;
        if (lq > 0) hy += 0.04 * Math.exp(-8 * lq) * Math.sin(lq * 40);
        o.hat = q >= HAT_MS;
        // the proud little "rawr"
        var rq = (q - 650) / 430, mo = rq > 0 && rq < 1 ? Math.min(1, rq * 6, (1 - rq) * 5) : 0;
        o.mouth = mo; tilt -= 0.13 * mo; hy -= 0.05 * mo;
        var aq = (q - 600) / 560; o.arm = aq > 0 && aq < 1 ? smooth(Math.min(1, aq * 4, (1 - aq) * 3.5)) : 0;
        o.wave = t * 0.03;
        o.armIn = clamp01((q - 110) / 170);
        o.open = blinkV(t, POP + HAT_MS + 90);
        o.happy = mo > 0.3 || (!isSuper && q > 1100 && q < 1450);
        // happy tail wag
        var wq = clamp01((q - 950) / 250);
        o.tail = 0.12 * Math.sin(t * 0.006) + 0.3 * wq * Math.sin(t * 0.017);
        var bob = wq * 0.022 * Math.abs(Math.sin(t * 0.0085));
        if (isSuper) {
          var lk = smooth((t - ms(T.look2)) / 300);
          o.turn = 0.8 * lk; o.lx = lerp(o.lx, 1, lk); o.ly = lerp(o.ly, 0.45, lk); tilt += 0.08 * lk; hx += 0.03 * lk;
          var sp = (t - POP2) / 400;            // startled little hop when the second egg pops
          if (sp > 0 && sp < 1) { hy -= 0.05 * Math.sin(sp * Math.PI); o.oh = sp < 0.8; }
          var nz = easeInOut((t - NZ0) / (NZ1 - NZ0));
          if (nz > 0) { hx = lerp(hx, Lx.ntx, nz); hy = lerp(hy, Lx.nty, nz); tilt = lerp(tilt, 0.15, nz); o.turn = lerp(o.turn, 0.45, nz); o.ly = lerp(o.ly, 0.2, nz); }
          if (t > NZ1 - 80) { o.happy = true; o.blush = 1; o.oh = false; var rb = (t - NZ1) * 0.011; hx += 0.012 * Math.sin(rb); tilt += 0.03 * Math.sin(rb); }
          bob = 0;
        }
        o.off = off - bob;
        o.hx = hx; o.hy = hy + o.off; o.tilt = tilt; o.by = -0.66 + o.off;
        return o;
      }
      function triPose(t, o) {
        var q = t - POP2, em = q <= 0 ? 0 : easeOutBack(clamp01(q / 300));
        var nz = easeInOut((t - NZ0) / (NZ1 - NZ0));
        var off = (1 - em) * 0.85 - 0.26 * nz;
        var hx = -0.015 * Math.sin(t * 0.0026), hy = -1.02 + 0.012 * Math.sin(t * 0.0033 + 1), tilt = 0.04 * Math.sin(t * 0.0021 + 2);
        hx = lerp(hx, -0.06, nz); hy -= 0.05 * nz; tilt = lerp(tilt, -0.14, nz);
        o.open = blinkV(t, POP2 + 380);
        o.oh = q > 60 && q < 420;
        o.happy = t > NZ1 - 80;
        o.blush = t > NZ1 - 80 ? 1 : 0;
        o.lx = -0.85; o.ly = -0.35; o.turn = -0.5 * (1 - nz); o.mouth = 0;
        var aq = (q - 60) / 700; o.arm = aq > 0 && aq < 1 ? smooth(Math.min(1, aq * 4, (1 - aq) * 3)) : 0;
        o.wave = t * 0.035;
        o.armIn = clamp01((q - 110) / 170);
        o.tail = 0.16 * Math.sin(t * 0.012 + 1) + (t > NZ1 ? 0.18 * Math.sin(t * 0.02) : 0);
        if (t > NZ1 - 80) { var rb = (t - NZ1) * 0.011; hx -= 0.01 * Math.sin(rb); tilt -= 0.03 * Math.sin(rb); }
        o.off = off; o.hx = hx; o.hy = hy + off; o.tilt = tilt; o.by = -0.65 + off; o.hat = false;
        return o;
      }

      // ─── particles (made once) ───
      function mkShards(n, sp) {
        var a = [];
        for (var i = 0; i < n; i++) {
          var u = Math.random(), k = Math.min(CR.length - 2, Math.floor(u * (CR.length - 1))), f = u * (CR.length - 1) - k;
          var x0 = lerp(CR[k][0], CR[k + 1][0], f) * 0.85, y0 = lerp(CR[k][1], CR[k + 1][1], f);
          var pts = [], m = 4 + (i % 2), sz = rnd(0.035, 0.06) * sp;
          for (var j = 0; j < m; j++) { var aa = j / m * TAU + rnd(-0.25, 0.25); pts.push([Math.cos(aa) * sz * rnd(0.75, 1.15), Math.sin(aa) * sz * rnd(0.6, 1.0)]); }
          a.push({ x0: x0, y0: y0, vx: x0 * 1.6 + rnd(-0.55, 0.55), vy: rnd(-2.2, -1.3), rot: rnd(0, TAU), spin: rnd(-9, 9), pts: pts, yl: rnd(-0.12, -0.04), sp: true });
        }
        return a;
      }
      var shards1 = mkShards(10, 1), shards2 = isSuper ? mkShards(14, 1.1) : [];
      var sparks = [];
      for (var si = 0; si < 14; si++) sparks.push({ a: si / 14 * TAU + rnd(-0.15, 0.15), d: rnd(0.65, 1.05), r: rnd(0.04, 0.07), c: si % 3 });
      var puff = [];
      [0.62, -0.62, 1.0, -1.0, 1.38, -1.38, 1.75, -1.75, 0.25].forEach(function (off, pi) {
        puff.push({ a: -Math.PI / 2 + off + rnd(-0.06, 0.06), d: off === 0.25 ? 0.9 : rnd(0.55, 0.78), r: rnd(0.065, 0.09), heart: pi % 2 === 0,
                    dl: 40 + pi * 18, rot: rnd(-0.4, 0.4), col: pi % 2 === 0 ? [heartCol, '#FF8FBF', mixHex(primary, '#FFB0D8', 0.4)][pi % 3] : ['#FFE27A', accent, '#FFFFFF'][pi % 3] });
      });
      var confetti = [], hearts = [], ring = [];
      if (isSuper) {
        var CCOL = [EP1.base, EP2.base, primary, accent, glow, '#8FF0D2', '#FF9EC8', '#FFFFFF'];
        for (var ci = 0; ci < 40; ci++) {
          var pts2 = [], m2 = ci % 3 === 0 ? 4 : 3, sz2 = rnd(0.035, 0.06);
          for (var j2 = 0; j2 < m2; j2++) { var a2 = j2 / m2 * TAU + rnd(-0.3, 0.3); pts2.push([Math.cos(a2) * sz2 * rnd(0.7, 1.25), Math.sin(a2) * sz2 * rnd(0.7, 1.25)]); }
          confetti.push({ vx: rnd(-1.7, 1.7), vy: rnd(-3.0, -1.7), rot: rnd(0, TAU), spin: rnd(-8, 8), flip: rnd(6, 14), pts: pts2, col: CCOL[ci % CCOL.length], dl: rnd(0, 120) });
        }
        for (var hi = 0; hi < 7; hi++) hearts.push({ dl: hi * 110, x: rnd(-0.16, 0.16), sw: rnd(0, TAU), r: rnd(0.045, 0.075), sp: rnd(0.32, 0.48) });
        for (var ri = 0; ri < 12; ri++) ring.push({ a: ri / 12 * TAU - Math.PI / 2, r: ri % 2 ? 0.055 : 0.075, col: ['#FFE27A', '#FFFFFF', accent, glow, '#FFD45E', mixHex(primary, '#FFFFFF', 0.4)][ri % 6], tw: rnd(0, TAU) });
      }
      var spores = [];
      for (var fi = 0; fi < 12; fi++) spores.push({ x: (fi + rnd(0.1, 0.9)) / 12, y: rnd(0.1, 1.15), ph: rnd(0, TAU), sp: rnd(0.6, 1.4), r: rnd(0.8, 1.3) });
      var twk = [];
      for (var ti = 0; ti < 26; ti++) twk.push({ x: Math.random(), y: Math.pow(Math.random(), 1.1), tw: rnd(0, TAU), rate: rnd(2, 5), size: rnd(0.8, 2.1), col: ti % 3 === 0 ? glow : ti % 4 === 0 ? accent : '#FFFFFF' });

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

      function glowDot(img, x, y, r, a) {
        if (a <= 0 || r <= 0) return;
        ctx.globalAlpha = a > 1 ? 1 : a;
        ctx.drawImage(img, x - r, y - r, r * 2, r * 2);
        ctx.globalAlpha = 1;
      }

      // ─── one egg + its baby ───
      var WB = { a: 0, h: 0 };
      function wobbleAt(t, list) {
        WB.a = 0; WB.h = 0;
        for (var i = 0; i < list.length; i++) {
          var w = list[i], q = clamp01((t - w[0] * dur) / ((w[1] - w[0]) * dur));
          if (q > 0 && q < 1) { var env = Math.sin(q * Math.PI); WB.a += w[2] * Math.sin(q * TAU * 1.5) * env; WB.h += w[2] * 0.3 * env; }
        }
        return WB;
      }
      function leakOf(t, which) {
        if (which === 1) return { cg: 0.3 * smooth(prog(t, T.c1)) + 0.7 * smooth(prog(t, T.c2)), br: prog(t, T.br), tn: prog(t, T.tens),
                                  lk: 0.3 * prog(t, T.c1) + 0.3 * prog(t, T.c2) + 0.4 * prog(t, T.tens) };
        var cg = smooth(prog(t, T.c21)), tn2 = prog(t, T.tens2);
        return { cg: cg, br: cg, tn: tn2, lk: 0.5 * prog(t, T.c21) + 0.5 * tn2 };
      }
      function drawUnit(t, which) {
        var k = which === 1 ? 1 : 0.8, ex = which === 1 ? Lx.e1x : Lx.e2x, P = which === 1 ? POP : POP2, EP = which === 1 ? EP1 : EP2;
        var s = Lx.s * k;
        ctx.save(); ctx.translate(ex, Lx.gy); ctx.scale(s, s);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        if (t < P) {
          var wb = wobbleAt(t, which === 1 ? T.w : T.w2), L = leakOf(t, which);
          // super: the pink egg gives a tiny sleepy rock when the first one pops
          var nudge = which === 2 ? 0.05 * Math.sin(clamp01((t - POP) / 500) * TAU * 1.5) * Math.sin(clamp01((t - POP) / 500) * Math.PI) : 0;
          var ang = wb.a + nudge + L.tn * 0.035 * Math.sin(t * 0.11);
          ctx.translate(-ang * 0.25, -wb.h); ctx.rotate(ang); ctx.scale(1 + 0.035 * L.tn, 1 - 0.06 * L.tn);
          drawShell(EP, 0, L.cg, L.lk, L.br);
          if (L.lk > 0) rays(t, L.cg, L.lk, L.tn);
        } else {
          var q = t - P, rc = clamp01(q / 280), sq = 0.09 * Math.sin(rc * Math.PI) * (1 - rc);
          ctx.scale(1 + sq * 0.5, 1 - sq);
          var o = which === 1 ? dinoPose(t, DP) : triPose(t, TP);
          drawInner(EP, 0.85 * Math.exp(-q / 900));
          ctx.save();
          ctx.beginPath(); ctx.rect(-3, -4, 6, 3.4); eggSub(ctx); ctx.clip();
          if (which === 1) drawDino(o, t); else drawTri(o);
          ctx.restore();
          drawShell(EP, 2, 0, 0, 1);
          drawArms(o, which === 1 ? C1 : C2);
        }
        ctx.restore();
      }

      // pop: flash, ring, sparkles, shell shards (world coords)
      function popFx(t, P, ex, k, EP, shards) {
        var q = t - P;
        if (q < 0) return;
        var s = Lx.s * k, ax = ex, ay = Lx.gy + ANCH * s, i;
        if (q < 900) {
          ctx.globalCompositeOperation = 'lighter';
          var fq = q / 520;
          if (fq < 1) glowDot(sprWarm, ax, ay, s * (0.45 + 0.95 * easeOut(fq)), 0.95 * Math.pow(1 - fq, 1.5));
          var rq = q / 420;
          if (rq < 1) {
            ctx.strokeStyle = hexA(warmHi, 0.8 * Math.pow(1 - rq, 1.6)); ctx.lineWidth = Math.max(1, (0.045 - 0.035 * rq) * s);
            ctx.beginPath(); ctx.arc(ax, ay, s * (0.22 + 0.5 * easeOut(rq)), 0, TAU); ctx.stroke();
          }
          var kq = q / 720;
          if (kq < 1) {
            for (i = 0; i < sparks.length; i++) {
              var S = sparks[i], d = s * (0.2 + S.d * 0.8 * easeOut(kq)), sx = ax + Math.cos(S.a) * d, sy = ay + Math.sin(S.a) * d * 0.8 + kq * kq * 0.25 * s;
              ctx.fillStyle = hexA(S.c === 0 ? accent : S.c === 1 ? '#FFFFFF' : warm, 1 - kq);
              sparkPath(ctx, sx, sy, s * S.r * (1 - 0.5 * kq)); ctx.fill();
            }
          }
          ctx.globalCompositeOperation = 'source-over';
        }
        var tau = q / 1000;
        for (i = 0; i < shards.length; i++) {
          var A = shards[i], g = 5.5, tl = (-A.vy + Math.sqrt(A.vy * A.vy + 2 * g * (A.yl - A.y0))) / g, te = Math.min(tau, tl);
          var x = A.x0 + A.vx * te, y = A.y0 + A.vy * te + 0.5 * g * te * te, al = clamp01((2.4 - tau) / 0.4);
          if (al <= 0) continue;
          ctx.save(); ctx.translate(ex + x * s, Lx.gy + y * s); ctx.rotate(A.rot + A.spin * te); ctx.scale(s, s);
          ctx.globalAlpha = al;
          ctx.beginPath(); ctx.moveTo(A.pts[0][0], A.pts[0][1]);
          for (var j = 1; j <= A.pts.length; j++) { var p0 = A.pts[j - 1], p1 = A.pts[j % A.pts.length]; ctx.quadraticCurveTo((p0[0] + p1[0]) * 0.62, (p0[1] + p1[1]) * 0.62, p1[0], p1[1]); }
          ctx.closePath();
          ctx.lineWidth = 0.02; ctx.strokeStyle = EP.line; ctx.stroke();
          ctx.fillStyle = EP.mid; ctx.fill();
          ctx.fillStyle = EP.hi; ctx.beginPath(); ctx.ellipse(-0.008, -0.01, 0.025, 0.014, -0.4, 0, TAU); ctx.fill();
          if (A.sp) { ctx.fillStyle = EP.spk[i % 4]; ctx.beginPath(); ctx.arc(0.012, 0.008, 0.013, 0, TAU); ctx.fill(); }
          ctx.globalAlpha = 1;
          ctx.restore();
        }
      }
      function hatFlight(t) {
        var q = t - POP;
        if (q <= 0 || q >= HAT_MS) return;
        var o = dinoPose(t, TMP), u = q / HAT_MS, s = Lx.s;
        var ex = o.hx + Math.sin(o.tilt) * 0.19, ey = o.hy - Math.cos(o.tilt) * 0.19;
        var cx = (ex) / 2 + 0.32, cy = -2.55, m = 1 - u;
        var x = m * m * 0 + 2 * m * u * cx + u * u * ex, y = m * m * ANCH + 2 * m * u * cy + u * u * ey;
        var ang = lerp(0, o.tilt - 0.26 - TAU, easeOut(u)), sc = lerp(1, 0.74, u);
        // a glittering trail
        ctx.globalCompositeOperation = 'lighter';
        for (var i = 1; i <= 5; i++) {
          var u2 = Math.max(0, u - i * 0.05), m2 = 1 - u2;
          var x2 = 2 * m2 * u2 * cx + u2 * u2 * ex, y2 = m2 * m2 * ANCH + 2 * m2 * u2 * cy + u2 * u2 * ey;
          glowDot(sprWarm, Lx.e1x + x2 * s, Lx.gy + (y2 - 0.12) * s, s * 0.12 * (1 - i * 0.14), 0.5 * (1 - i / 6));
        }
        ctx.globalCompositeOperation = 'source-over';
        ctx.save(); ctx.translate(Lx.e1x, Lx.gy); ctx.scale(s, s); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(sc, sc); ctx.translate(0, -ANCH);
        drawShell(EP1, 1, 0, 0, 1);
        ctx.restore();
      }
      // world position of a point given in a unit's egg coords
      function wx(which, x) { return (which === 1 ? Lx.e1x : Lx.e2x) + x * Lx.s * (which === 1 ? 1 : 0.8); }
      function wy(which, y) { return Lx.gy + y * Lx.s * (which === 1 ? 1 : 0.8); }

      function rawrPuff(t) {
        var q = t - POP - 700;
        if (q < 0 || q > 1300) return;
        var o = dinoPose(POP + 700, TMP), s = Lx.s;
        var mx = wx(1, o.hx - Math.sin(o.tilt) * 0.2), my = wy(1, o.hy + Math.cos(o.tilt) * 0.2);
        var i;
        // "rawr!" sound arcs on both sides of the mouth
        for (i = 0; i < 2; i++) {
          var aq = (q - i * 110) / 480;
          if (aq <= 0 || aq >= 1) continue;
          var R = s * (0.16 + 0.22 * easeOut(aq));
          ctx.strokeStyle = 'rgba(255,255,255,' + (0.85 * (1 - aq)).toFixed(3) + ')'; ctx.lineWidth = Math.max(1.2, 0.022 * s * (1 - 0.5 * aq)); ctx.lineCap = 'round';
          ctx.beginPath(); ctx.arc(mx, my - 0.04 * s, R, -0.45, 0.45); ctx.stroke();
          ctx.beginPath(); ctx.arc(mx, my - 0.04 * s, R, Math.PI - 0.45, Math.PI + 0.45); ctx.stroke();
        }
        for (i = 0; i < puff.length; i++) {
          var p = puff[i], pq = (q - p.dl) / 1000;
          if (pq <= 0) continue;
          var e = easeOut(pq / 0.55), d = p.d * s * e;
          var x = mx + Math.cos(p.a) * d + Math.sin(pq * 6 + i) * 0.02 * s, y = my + Math.sin(p.a) * d * 0.9 - pq * 0.12 * s;
          var sc = easeOutBack(clamp01(pq / 0.2)), al = clamp01((1.15 - pq) / 0.35);
          if (al <= 0) continue;
          var r = p.r * s * sc;
          ctx.globalCompositeOperation = 'lighter';
          glowDot(p.heart ? sprPink : sprWarm, x, y, r * 2.6, 0.55 * al);
          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = al;
          ctx.save(); ctx.translate(x, y); ctx.rotate(p.rot + 0.3 * Math.sin(pq * 7 + i));
          if (p.heart) heartPath(ctx, 0, 0, r); else starPath(ctx, 0, 0, r, 0, 0.5, 0.18);
          ctx.fillStyle = p.col; ctx.fill();
          ctx.lineWidth = Math.max(1, r * 0.12); ctx.strokeStyle = p.heart ? hexA('#8A2050', 0.55) : hexA('#B07010', 0.55); ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(-r * 0.28, -r * 0.3, r * 0.2, r * 0.12, -0.6, 0, TAU); ctx.fill();
          ctx.restore();
          ctx.globalAlpha = 1;
        }
      }
      // super: nuzzle → hearts, shell confetti, a ring of stars
      function nuzzleFx(t) {
        var q = t - NZ1;
        if (q < -100) return;
        var s = Lx.s, o = dinoPose(t, TMP);
        var px = wx(1, o.hx + 0.27), py = wy(1, o.hy + 0.04), i, tx2 = px, ty2 = py - 0.42 * s;
        if (q > 0 && q < 600) {
          ctx.globalCompositeOperation = 'lighter';
          glowDot(sprPink, px, py, s * (0.25 + 0.5 * easeOut(q / 600)), 0.6 * Math.pow(1 - q / 600, 2));
          ctx.globalCompositeOperation = 'source-over';
        }
        // ring of stars bursting out over the two
        var rcx = px, rcy = py - 0.42 * s, rq = q / 480;
        if (rq > 0) {
          var R = 0.78 * s * easeOutBack(clamp01(rq)), spin = q * 0.00025, ra = clamp01(rq * 3);
          ctx.globalCompositeOperation = 'lighter';
          if (rq < 1) glowDot(sprWarm, rcx, rcy, s * (0.2 + 0.9 * rq), 0.6 * (1 - rq));
          ctx.strokeStyle = hexA(accent, 0.28 * ra); ctx.lineWidth = Math.max(1, 0.012 * s);
          ctx.beginPath(); ctx.arc(rcx, rcy, R, 0, TAU); ctx.stroke();
          for (i = 0; i < ring.length; i++) {
            var Rg = ring[i], a = Rg.a + spin, x = rcx + Math.cos(a) * R, y = rcy + Math.sin(a) * R;
            glowDot(sprWarm, x, y, Rg.r * s * 3, 0.55 * ra);
          }
          ctx.globalCompositeOperation = 'source-over';
          for (i = 0; i < ring.length; i++) {
            var Rg2 = ring[i], a2 = Rg2.a + spin, tw = 0.85 + 0.15 * Math.sin(t * 0.01 + Rg2.tw), r2 = Rg2.r * s * tw * clamp01(rq * 2.2);
            if (r2 <= 0) continue;
            var x2 = rcx + Math.cos(a2) * R, y2 = rcy + Math.sin(a2) * R;
            starPath(ctx, x2, y2, r2, a2 * 0.5, 0.48, 0.18); ctx.fillStyle = Rg2.col; ctx.fill();
            ctx.lineWidth = Math.max(1, r2 * 0.1); ctx.strokeStyle = 'rgba(150,100,20,.45)'; ctx.stroke();
            ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.arc(x2 - r2 * 0.18, y2 - r2 * 0.22, r2 * 0.22, 0, TAU); ctx.fill();
          }
        }
        // hearts floating up from the cheeks
        for (i = 0; i < hearts.length; i++) {
          var Hh = hearts[i], hq = (q - Hh.dl) / 1000;
          if (hq <= 0 || hq > 1.3) continue;
          var hx = px + Hh.x * s + Math.sin(hq * 5 + Hh.sw) * 0.05 * s, hy = py - 0.3 * s - Hh.sp * hq * s;
          var hr = Hh.r * s * easeOutBack(clamp01(hq / 0.2)), ha = clamp01((1.3 - hq) / 0.4);
          ctx.globalCompositeOperation = 'lighter'; glowDot(sprPink, hx, hy, hr * 2.6, 0.5 * ha); ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = ha; heartPath(ctx, hx, hy, hr); ctx.fillStyle = i % 2 ? heartCol : '#FF8FBF'; ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.65)'; ctx.beginPath(); ctx.ellipse(hx - hr * 0.3, hy - hr * 0.3, hr * 0.2, hr * 0.12, -0.6, 0, TAU); ctx.fill();
          ctx.globalAlpha = 1;
        }
        // shell confetti
        for (i = 0; i < confetti.length; i++) {
          var Cf = confetti[i], cq = (q - Cf.dl) / 1000;
          if (cq <= 0) continue;
          var g = 4.6, cx2 = tx2 + Cf.vx * cq * s * 0.9, cy2 = ty2 + (Cf.vy * 0.6 * cq + 0.5 * g * cq * cq) * s * 0.9;
          var ca = clamp01((1.6 - cq) / 0.4) * clamp01((Lx.gy + 0.3 * s - cy2) / (0.2 * s));
          if (ca <= 0) continue;
          ctx.save(); ctx.translate(cx2, cy2); ctx.rotate(Cf.rot + Cf.spin * cq); ctx.scale(s * Math.cos(cq * Cf.flip), s);
          ctx.globalAlpha = ca;
          ctx.beginPath(); ctx.moveTo(Cf.pts[0][0], Cf.pts[0][1]); for (var j = 1; j < Cf.pts.length; j++) ctx.lineTo(Cf.pts[j][0], Cf.pts[j][1]); ctx.closePath();
          ctx.fillStyle = Cf.col; ctx.fill(); ctx.lineWidth = 0.01; ctx.strokeStyle = 'rgba(80,50,60,.5)'; ctx.stroke();
          ctx.restore(); ctx.globalAlpha = 1;
        }
      }

      var raf = 0, killed = false, t0 = performance.now();
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280);
        cv.style.opacity = Math.min(clamp01(t / 220), gFade).toFixed(3);
        ctx.clearRect(0, 0, W, H);
        var s = Lx.s, i;

        // 1. sky + land (one pre-rendered layer), twinkling stars
        ctx.drawImage(bg, 0, 0, W, H);
        var skyB = Lx.hz - 1.05 * s;
        for (i = 0; i < twk.length; i++) {
          var S = twk[i], sx = S.x * W, sy = S.y * skyB, dmx = sx - Lx.mx, dmy = sy - Lx.my;
          if (dmx * dmx + dmy * dmy < Lx.mr * Lx.mr * 2.6 || sy > volY(sx) - 8) continue;
          var k = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t / 1000 * S.rate + S.tw));
          ctx.fillStyle = hexA(S.col, 0.75 * k);
          sparkPath(ctx, sx, sy, S.size * 2.3 * unit + 0.6); ctx.fill();
        }
        // 2. volcano smoke
        for (i = 0; i < 6; i++) {
          var ph = (t * 0.00016 + i / 6) % 1, px = Lx.vx + (ph * 0.3 + 0.04 * Math.sin(ph * 6 + i)) * s, py = Lx.vy - ph * 0.62 * s + 0.04 * s, pr = (0.07 + 0.16 * ph) * s;
          var pa = Math.sin(ph * Math.PI) * 0.5;
          ctx.fillStyle = 'rgba(64,52,78,' + pa.toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(px, py, pr, 0, TAU); ctx.fill();
          ctx.globalCompositeOperation = 'lighter';
          glowDot(sprLava, px, py + pr * 0.4, pr * 1.1, 0.22 * (1 - ph) * Math.sin(ph * Math.PI));
          ctx.globalCompositeOperation = 'source-over';
        }
        // 3. crater glow + egg auras
        ctx.globalCompositeOperation = 'lighter';
        glowDot(sprLava, Lx.vx, Lx.vy + 0.03 * s, 0.4 * s, 0.6 + 0.12 * Math.sin(t * 0.0023) + 0.06 * Math.sin(t * 0.0071));
        // warm aura of the egg(s) about to hatch
        var L1 = leakOf(t, 1);
        if (t < POP) glowDot(sprWarm, Lx.e1x, Lx.gy - 0.55 * s, s * (0.7 + 0.5 * L1.lk), 0.55 * L1.lk + 0.12 * Math.sin(t * 0.004) * L1.lk);
        else glowDot(sprWarm, Lx.e1x, Lx.gy - 0.7 * s, s * 0.9, 0.5 * Math.exp(-(t - POP) / 700));
        if (isSuper) {
          var L2 = leakOf(t, 2);
          if (t < POP2) glowDot(sprPink, Lx.e2x, Lx.gy - 0.45 * s, s * (0.6 + 0.4 * L2.lk), 0.5 * L2.lk);
          else glowDot(sprPink, Lx.e2x, Lx.gy - 0.6 * s, s * 0.75, 0.35 * Math.exp(-(t - POP2) / 450));
        }
        ctx.globalCompositeOperation = 'source-over';

        // 4. the eggs and the babies
        if (isSuper) drawUnit(t, 2);
        drawUnit(t, 1);

        // 5. near rim of the nest, lit warm by the egg
        ctx.drawImage(front, Lx.fx0, Lx.fy0, Lx.fw, Lx.fh);
        ctx.globalCompositeOperation = 'lighter';
        var nl = t < POP ? 0.1 + 0.25 * L1.lk : 0.1 + 0.3 * Math.exp(-(t - POP) / 800);
        ctx.save(); ctx.translate(Lx.e1x, Lx.gy); ctx.scale(0.75 * s, 0.22 * s);
        glowDot(sprWarm, 0, 0, 1, nl);
        ctx.restore();
        ctx.globalCompositeOperation = 'source-over';

        // 6. foreground ferns, swaying
        var fsz = Lx.fsz;
        ctx.save(); ctx.translate(-0.02 * fsz, H + 0.03 * fsz); ctx.rotate(0.03 * Math.sin(t * 0.0012));
        ctx.drawImage(fernL, -0.06 * fsz, -fsz, fsz, fsz); ctx.restore();
        ctx.save(); ctx.translate(W + 0.02 * fsz, H + 0.03 * fsz); ctx.scale(-1, 1); ctx.rotate(0.03 * Math.sin(t * 0.0011 + 1.3));
        ctx.drawImage(fernL, -0.06 * fsz, -fsz, fsz * 0.92, fsz * 0.92); ctx.restore();

        // 7. effects
        popFx(t, POP, Lx.e1x, 1, EP1, shards1);
        if (isSuper) popFx(t, POP2, Lx.e2x, 0.8, EP2, shards2);
        hatFlight(t);
        // tiny "tink" sparkles when the hat lands
        var lq = (t - POP - HAT_MS) / 450;
        if (lq > 0 && lq < 1) {
          var o1 = dinoPose(t, TMP), hx = wx(1, o1.hx + Math.sin(o1.tilt) * 0.42), hy = wy(1, o1.hy - Math.cos(o1.tilt) * 0.42);
          ctx.globalCompositeOperation = 'lighter';
          for (i = 0; i < 5; i++) {
            var a = -Math.PI / 2 + (i - 2) * 0.55, d = s * (0.06 + 0.2 * easeOut(lq));
            ctx.fillStyle = hexA(i % 2 ? accent : '#FFFFFF', 1 - lq);
            sparkPath(ctx, hx + Math.cos(a) * d, hy + Math.sin(a) * d, s * 0.045 * (1 - lq * 0.6)); ctx.fill();
          }
          ctx.globalCompositeOperation = 'source-over';
        }
        rawrPuff(t);
        if (isSuper) nuzzleFx(t);

        // 8. glowing spores drifting over the ground
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < spores.length; i++) {
          var F = spores[i];
          var fx = F.x * W + Math.sin(t * 0.0006 * F.sp + F.ph) * 0.07 * s, fy = Lx.gy - F.y * s + Math.cos(t * 0.0008 * F.sp + F.ph * 1.3) * 0.06 * s;
          var fb = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * 0.003 * F.sp + F.ph * 3), 2);
          glowDot(sprFly, fx, fy, (10 * F.r) * unit + 4, 0.8 * fb);
          ctx.fillStyle = 'rgba(250,255,215,' + fb.toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(fx, fy, 1.4 * unit + 0.6, 0, TAU); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';

        // 9. praise + points
        var tp = clamp01((t - TXT_AT) / 320);
        txt.style.transform = 'translate(-50%,-50%) scale(' + (tp > 0 ? easeOutBack(tp) * (1 + 0.03 * Math.sin(t * 0.004)) : 0) + ')';
        txt.style.opacity = String(Math.min(tp * 2, 1) * gFade);
        if (ptsEl) {
          var pq2 = clamp01((t - TXT_AT - 280) / 300);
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
        bg.width = bg.height = 0; front.width = front.height = 0; fernL.width = fernL.height = 0;
        sprWarm = sprLava = sprPink = sprFly = null;
      };
    }
  });
})();
