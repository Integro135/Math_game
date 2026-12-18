/* success-anglerfish-glow.js — מסך הצלחה: דַּג פָּנָס 🐟💡
   מעמקי הים, כמעט שחורים, עם "שלג ימי" שנושר לאט. דג פנס עגלגל וחמוד (סגול-כחלחל
   רך, עיניים גדולות ונוצצות, חיוך קטן עם שתי שיניים זעירות, סנפירים קטנים שמנפנפים,
   נקודות זוהרות לאורך הצד) שוחה פנימה משמאל, והפנס הזוהר שבקצה המוט שעל מצחו
   מאיר עיגול של אור בחושך — האור חושף את קרקעית הים בצבעיה ואת השלג הימי, ובזה
   אחר זה מגלה חברים שישנו בחושך: מדוזה ורודה למעלה, כוכבת ים כתומה על סלע ודיונון
   קטן בצבע מנטה; כל אחד מתעורר (עיניים נפקחות, קפיצה קטנה, זוהר משלו) ומנופף.
   בסוף הפנס מתלקח ומתפוצץ בהבזק רך לענן נצנוצים ביולומינסנטיים בכל הצבעים,
   וכולם מחייכים בעיניים צוחקות.
   בסופר: גל אור יוצא מהפנס ומדליק את כל הקרקעית בזוהר ביולומינסנטי בצבעי הקשת
   (אלמוגים, שושנות ים, מניפות ים ונקודות זוהרות שפועמות), ובועות עולות מכל
   הקרקעית ומתאספות ללב גדול ומנצנץ מעל הפנס.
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
  function hsl(h, s, l, a) { return 'hsla(' + Math.round(h) + ',' + s + '%,' + l + '%,' + (a === undefined ? 1 : a) + ')'; }
  function sparkPath(ctx, x, y, r) {
    ctx.beginPath(); ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r);
    ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.closePath();
  }
  function heartXY(t) { var sn = Math.sin(t); return [16 * sn * sn * sn, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]; }
  // N points evenly spaced (by arc length) round the heart, starting at the top notch
  var HEART_N = 30;
  var HEART = (function () {
    var N = 720, xs = [], ys = [], cl = [0], i, j = 0, k;
    for (i = 0; i <= N; i++) {
      var h = heartXY(i / N * TAU); xs.push(h[0]); ys.push(h[1]);
      if (i) cl.push(cl[i - 1] + Math.sqrt((xs[i] - xs[i - 1]) * (xs[i] - xs[i - 1]) + (ys[i] - ys[i - 1]) * (ys[i] - ys[i - 1])));
    }
    var tot = cl[N], pts = [], out = [];
    for (k = 0; k < HEART_N; k++) {
      var want = tot * k / HEART_N;
      while (cl[j + 1] < want) j++;
      var f = (want - cl[j]) / ((cl[j + 1] - cl[j]) || 1);
      pts.push([lerp(xs[j], xs[j + 1], f), lerp(ys[j], ys[j + 1], f)]);
    }
    for (k = 0; k < N; k += 10) out.push([xs[k], ys[k]]);
    return { pts: pts, out: out };
  })();
  // rounded 5-arm star with one arm that can wave (vertex arrays reused)
  var SX = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], SY_ = SX.slice();
  function starfishPath(ctx, r, inner, rd, waveArm, wv) {
    var i;
    for (i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * inner : r;
      if (i === waveArm * 2) { a += wv * 0.42; rr *= 1 + Math.abs(wv) * 0.06; }
      SX[i] = Math.cos(a) * rr; SY_[i] = Math.sin(a) * rr;
    }
    ctx.beginPath();
    for (i = 0; i < 10; i++) {
      var p = (i + 9) % 10, n = (i + 1) % 10, k = i % 2 ? rd * 0.5 : rd;
      var ax = SX[i] + (SX[p] - SX[i]) * k, ay = SY_[i] + (SY_[p] - SY_[i]) * k;
      if (i) ctx.lineTo(ax, ay); else ctx.moveTo(ax, ay);
      ctx.quadraticCurveTo(SX[i], SY_[i], SX[i] + (SX[n] - SX[i]) * k, SY_[i] + (SY_[n] - SY_[i]) * k);
    }
    ctx.closePath();
  }

  // ─── the sea, in "sea units" (1 = v px): x from the screen centre (×xs on narrow screens), y from the seabed line (up = −) ───
  var JELLY = [-1.45, -2.55], STARF = [0.4, -0.5], SQUID = [1.62, -1.82];
  var AS = 0.7;                          // angler body radius
  var LURE = [1.22, -1.38];              // the lure bulb, angler-local (×AS)
  var PATH = [[-2.2, -1.32], [-0.8, -0.98], [-0.25, -1.5]];    // after the off-screen start (the dip = a peek at the starfish)
  var LR = 1.3;                          // radius of the lure's light circle
  var HEART_UP = 0.66, HEART_K = 0.034;  // super: bubble heart centre above the resting lure + scale

  window.SUCCESS.styles.push({
    name: 'anglerfish-glow',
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

      var lightCol = mixHex('#9FF6FF', glow, 0.35);
      var FISH = { body: mixHex('#7A6CE6', primary, 0.18), light: mixHex('#B4A8FF', primary, 0.12), shade: '#3A2F8E', belly: '#D4CCFF',
                   line: '#1C1450', fin: mixHex('#9A8CFF', primary, 0.2), finDk: '#5446B8' };

      // ─── timeline (fractions of dur) ───
      var T = isSuper
        ? { swim: [0, 0.3], flare: [0.24, 0.31], flash: 0.335, txt: 0.3, wave: [0.4, 0.58], bub: [0.48, 0.62], gather: [0.6, 0.76], blink: 0.22 }
        : { swim: [0, 0.47], flare: [0.4, 0.5], flash: 0.56, txt: 0.46, wave: null, bub: null, gather: null, blink: 0.36 };
      function ms(f) { return f * dur; }
      function prog(t, r) { return r ? clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)) : 0; }

      // ─── canvases ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var back = document.createElement('canvas'), litL = document.createElement('canvas'), neonL = document.createElement('canvas');
      var work = document.createElement('canvas'), wg = work.getContext('2d');
      var W = 0, H = 0, DPR = 1, unit = 1, v = 100, xs = 1, CX = 0, SYp = 0, topY = 0;
      var rev = [0, 0, 0];               // the time (ms) each friend is reached by the light
      var dots = [];                     // super: pulsing glow dots on the seabed (px)

      function X(x) { return CX + x * xs * v; }
      function Y(y) { return SYp + y * v; }

      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        topY = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        var te = isSuper ? 3.62 : 3.38, be = 0.4, avail = H * 0.99 - topY;
        v = Math.min(avail / (te + be), W / 3.7);
        xs = Math.min(1, (W * 0.5 / v - 0.08) / 1.98);
        CX = W * 0.5;
        SYp = topY + te * v + Math.max(0, avail - (te + be) * v) * 0.8;
      }

      // ─── the seabed: drawn three ways — dark silhouettes, lit by the lure, rainbow bioluminescence ───
      function seabed(g, mode) {
        var i, k;
        var hueAt = function (x) { return ((x / (W * 0.5 / v) + 1) * 0.5 * 300 + 340) % 360; };
        function col(natural, x, sat) {
          if (mode === 'dark') return '#0C1434';
          if (mode === 'lit') return natural;
          return hsl(hueAt(x), sat || 95, 62, 0.95);
        }
        function rim() { return mode === 'dark' ? 'rgba(120,150,255,.13)' : mode === 'lit' ? 'rgba(255,255,255,.35)' : 'rgba(255,255,255,.55)'; }
        g.lineJoin = 'round'; g.lineCap = 'round';
        var halfW = W * 0.5 / v + 0.6;
        // sand
        function duneY(x) { return Y(0.06 + 0.05 * Math.sin(x * 1.7 + 0.4) + 0.03 * Math.sin(x * 4.1)); }
        g.beginPath(); g.moveTo(CX - halfW * v, H + 5);
        for (k = -halfW; k <= halfW + 0.01; k += 0.1) g.lineTo(CX + k * v, duneY(k));
        g.lineTo(CX + halfW * v, H + 5); g.closePath();
        if (mode === 'dark') { g.fillStyle = '#0A1029'; g.fill(); }
        else if (mode === 'lit') {
          var sg = g.createLinearGradient(0, Y(-0.05), 0, H);
          sg.addColorStop(0, '#B9A8D6'); sg.addColorStop(0.4, '#7E6CA8'); sg.addColorStop(1, '#3A2E62');
          g.fillStyle = sg; g.fill();
        } else { g.fillStyle = 'rgba(40,30,90,.35)'; g.fill(); }
        g.strokeStyle = rim(); g.lineWidth = Math.max(1, 0.012 * v);
        g.beginPath(); for (k = -halfW; k <= halfW + 0.01; k += 0.1) { if (k === -halfW) g.moveTo(CX + k * v, duneY(k)); else g.lineTo(CX + k * v, duneY(k)); } g.stroke();
        // ripples / pebbles in the sand
        if (mode !== 'dark') {
          for (i = 0; i < 26; i++) {
            var px = -halfW + (i + 0.5) / 26 * 2 * halfW, py = 0.15 + ((i * 0.618) % 1) * 0.3;
            g.fillStyle = mode === 'lit' ? 'rgba(255,240,255,.35)' : hsl(hueAt(px), 100, 70, 0.8);
            g.beginPath(); g.ellipse(CX + px * v, Y(py), 0.035 * v, 0.016 * v, 0, 0, TAU); g.fill();
          }
        }
        // rocks
        function rock(x, w, h, natural) {
          var x0 = CX + x * xs * v, y0 = duneY(x * xs) + 0.04 * v;
          g.beginPath(); g.moveTo(x0 - w * v, y0);
          g.bezierCurveTo(x0 - w * v, y0 - h * 0.75 * v, x0 - w * 0.55 * v, y0 - h * v, x0 - w * 0.05 * v, y0 - h * v);
          g.bezierCurveTo(x0 + w * 0.55 * v, y0 - h * 1.02 * v, x0 + w * v, y0 - h * 0.6 * v, x0 + w * v, y0);
          g.closePath();
          if (mode === 'lit') {
            var rg = g.createLinearGradient(0, y0 - h * v, 0, y0);
            rg.addColorStop(0, '#9AA4D8'); rg.addColorStop(1, '#3E4680'); g.fillStyle = rg;
          } else g.fillStyle = mode === 'dark' ? '#0E173A' : 'rgba(30,24,80,.55)';
          g.fill();
          g.strokeStyle = rim(); g.lineWidth = Math.max(1, 0.014 * v); g.stroke();
          if (mode !== 'dark') {
            g.fillStyle = mode === 'lit' ? 'rgba(200,210,255,.35)' : hsl(hueAt(x), 100, 70, 0.7);
            for (var s2 = 0; s2 < 4; s2++) { g.beginPath(); g.arc(x0 + (s2 - 1.5) * w * 0.4 * v, y0 - h * (0.35 + 0.25 * (s2 % 2)) * v, 0.03 * v, 0, TAU); g.fill(); }
          }
          if (mode === 'neon') dots.push([x0, y0 - h * v * 0.5, hueAt(x)]);
        }
        // branching coral
        function coral(x, h, natural, seed) {
          var x0 = CX + x * xs * v, y0 = duneY(x * xs) + 0.02 * v, c = col(natural, x);
          function br(px, py, ang, len, wid, depth) {
            var ex = px + Math.cos(ang) * len * v, ey = py + Math.sin(ang) * len * v;
            g.strokeStyle = mode === 'dark' ? '#0C1434' : c; g.lineWidth = wid * v;
            g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + Math.cos(ang + 0.3) * len * 0.5 * v, py + Math.sin(ang + 0.3) * len * 0.5 * v, ex, ey); g.stroke();
            if (depth > 0) {
              br(ex, ey, ang - 0.45 - ((seed + depth) % 3) * 0.06, len * 0.72, wid * 0.72, depth - 1);
              br(ex, ey, ang + 0.42 + ((seed + depth * 2) % 3) * 0.05, len * 0.68, wid * 0.72, depth - 1);
            } else if (mode !== 'dark') {
              g.fillStyle = mode === 'lit' ? '#FFD3E4' : '#FFFFFF';
              g.beginPath(); g.arc(ex, ey, wid * v * 0.75, 0, TAU); g.fill();
              if (mode === 'neon') dots.push([ex, ey, hueAt(x)]);
            }
          }
          if (mode === 'neon') {     // a soft halo behind the branches
            g.save(); g.globalAlpha = 0.25; g.lineCap = 'round';
            var hc = hsl(hueAt(x), 100, 60, 0.35);
            g.fillStyle = hc; g.beginPath(); g.ellipse(x0, y0 - h * 0.5 * v, h * 0.55 * v, h * 0.6 * v, 0, 0, TAU); g.fill();
            g.restore();
          }
          br(x0, y0, -Math.PI / 2, h * 0.42, 0.075, 3);
        }
        // sea fan (lacy, flat)
        function fan(x, h, natural) {
          var x0 = CX + x * xs * v, y0 = duneY(x * xs) + 0.02 * v, c = col(natural, x, 90);
          g.strokeStyle = mode === 'dark' ? '#0C1434' : c; g.lineWidth = Math.max(1, 0.03 * v);
          for (var r = 0; r < 9; r++) {
            var a = -Math.PI / 2 + (r - 4) * 0.2;
            g.beginPath(); g.moveTo(x0, y0);
            g.quadraticCurveTo(x0 + Math.cos(a) * h * 0.5 * v, y0 + Math.sin(a) * h * 0.55 * v, x0 + Math.cos(a) * h * v, y0 + Math.sin(a) * h * v);
            g.stroke();
          }
          g.lineWidth = Math.max(1, 0.018 * v);
          for (r = 1; r <= 3; r++) {
            g.beginPath(); g.arc(x0, y0, h * v * r / 3.4, -Math.PI / 2 - 0.85, -Math.PI / 2 + 0.85); g.stroke();
          }
          if (mode === 'neon') dots.push([x0, y0 - h * v * 0.7, hueAt(x)]);
        }
        // sea anemone (soft tentacles + body)
        function anemone(x, s, natural, tip) {
          var x0 = CX + x * xs * v, y0 = duneY(x * xs) + 0.03 * v, c = col(natural, x);
          for (var k2 = 0; k2 < 11; k2++) {
            var a = -Math.PI / 2 + (k2 - 5) * 0.2, len = s * (0.75 + 0.25 * Math.cos((k2 - 5) * 0.5));
            var bx = x0 + (k2 - 5) * 0.035 * v, by = y0 - s * 0.35 * v;
            var ex = bx + Math.cos(a) * len * v + Math.sin(k2 * 1.7) * 0.05 * v, ey = by + Math.sin(a) * len * v;
            g.strokeStyle = mode === 'dark' ? '#0C1434' : c; g.lineWidth = 0.05 * v;
            g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + Math.cos(a) * len * 0.5 * v + Math.sin(k2) * 0.08 * v, by + Math.sin(a) * len * 0.5 * v, ex, ey); g.stroke();
            if (mode !== 'dark') { g.fillStyle = mode === 'lit' ? tip : '#FFFFFF'; g.beginPath(); g.arc(ex, ey, 0.03 * v, 0, TAU); g.fill(); }
          }
          g.fillStyle = mode === 'dark' ? '#0E173A' : mode === 'lit' ? mixHex(natural, '#000000', 0.25) : c;
          g.beginPath(); g.ellipse(x0, y0 - s * 0.18 * v, s * 0.3 * v, s * 0.22 * v, 0, 0, TAU); g.fill();
          if (mode === 'neon') dots.push([x0, y0 - s * 0.6 * v, hueAt(x)]);
        }
        // kelp ribbons
        function kelp(x, h, natural) {
          var x0 = CX + x * xs * v, y0 = duneY(x * xs) + 0.03 * v;
          g.strokeStyle = mode === 'dark' ? '#0B1331' : col(natural, x, 80); g.lineWidth = 0.07 * v;
          g.beginPath(); g.moveTo(x0, y0);
          for (var k3 = 1; k3 <= 12; k3++) { var q = k3 / 12; g.lineTo(x0 + Math.sin(q * 6 + x) * 0.09 * v, y0 - q * h * v); }
          g.stroke();
          if (mode !== 'dark') {
            g.fillStyle = mode === 'lit' ? '#7FD69A' : hsl(hueAt(x), 100, 72, 0.9);
            for (k3 = 2; k3 <= 11; k3 += 2) {
              var q2 = k3 / 12, lx = x0 + Math.sin(q2 * 6 + x) * 0.09 * v, ly = y0 - q2 * h * v;
              g.beginPath(); g.ellipse(lx + (k3 % 4 ? 1 : -1) * 0.07 * v, ly, 0.08 * v, 0.03 * v, (k3 % 4 ? -0.5 : 0.5), 0, TAU); g.fill();
            }
          }
        }
        kelp(-3.25, 1.7, '#3E9C66'); kelp(-2.95, 1.25, '#3E9C66'); kelp(3.1, 1.55, '#3E9C66');
        coral(-2.45, 1.15, '#FF8FA8', 1); fan(-1.25, 0.85, '#FF7A5C'); anemone(-0.95, 0.42, '#B06AE0', '#FFB8F0');
        rock(0.42, 0.5, 0.36, '#8A92C8'); rock(-2.0, 0.42, 0.3, '#8A92C8'); rock(2.05, 0.5, 0.34, '#8A92C8');
        anemone(-0.3, 0.5, '#FF7FB0', '#FFF0A8'); coral(1.3, 0.8, '#FFB067', 2); anemone(1.82, 0.36, '#6FD8D0', '#E8FFFF');
        coral(2.55, 1.05, '#C38BFF', 0); fan(2.95, 0.7, '#FF6F91'); anemone(-1.7, 0.33, '#FFC46B', '#FFFFFF'); anemone(3.35, 0.38, '#8FA8FF', '#FFFFFF');
        coral(-3.5, 0.9, '#7FE0C9', 2);
      }

      function buildLayers() {
        back.width = litL.width = neonL.width = work.width = cv.width;
        back.height = litL.height = neonL.height = work.height = cv.height;
        var b = back.getContext('2d'), l = litL.getContext('2d'), n = neonL.getContext('2d');
        b.setTransform(DPR, 0, 0, DPR, 0, 0); l.setTransform(DPR, 0, 0, DPR, 0, 0); n.setTransform(DPR, 0, 0, DPR, 0, 0);
        wg.setTransform(1, 0, 0, 1, 0, 0);
        // deep water: a faint blue haze that thickens toward the floor, and a whisper of light from far above
        var dg = b.createLinearGradient(0, topY, 0, H);
        dg.addColorStop(0, hexA('#0A1A4A', 0)); dg.addColorStop(0.6, hexA('#0B1A52', 0.22)); dg.addColorStop(1, hexA('#06102E', 0.4));
        b.fillStyle = dg; b.fillRect(0, topY, W, H - topY);
        b.save(); b.translate(W * 0.55, topY - 0.3 * v); b.scale(W * 0.5, H * 0.6);
        var rg = b.createRadialGradient(0, 0, 0, 0, 0, 1);
        rg.addColorStop(0, hexA(glow, 0.06)); rg.addColorStop(1, hexA(glow, 0));
        b.fillStyle = rg; b.beginPath(); b.arc(0, 0, 1, 0, TAU); b.fill(); b.restore();
        for (var i = 0; i < 40; i++) {
          b.fillStyle = hexA(i % 3 ? '#8FD8FF' : '#C9B8FF', rnd(0.08, 0.22));
          b.beginPath(); b.arc(Math.random() * W, topY + Math.random() * (SYp - topY), rnd(0.4, 1.1), 0, TAU); b.fill();
        }
        seabed(b, 'dark');
        seabed(l, 'lit');
        dots = [];
        if (isSuper) seabed(n, 'neon');
        else { neonL.width = neonL.height = 1; }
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
        computeReveals();
      }

      // sprites
      function mkGlow(c0, c1, c2) {
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, c0); gr.addColorStop(0.22, c1); gr.addColorStop(0.55, c2); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
      }
      var sprLight = mkGlow('rgba(255,255,240,1)', hexA(mixHex(lightCol, '#FFFFFF', 0.4), 0.7), hexA(lightCol, 0.22));
      var sprCyan = mkGlow('rgba(240,255,255,1)', 'rgba(140,240,255,.75)', 'rgba(80,200,255,.22)');
      var sprPink = mkGlow('rgba(255,245,252,1)', 'rgba(255,150,220,.75)', 'rgba(255,100,200,.22)');
      var sprGold = mkGlow('rgba(255,255,235,1)', 'rgba(255,214,130,.75)', 'rgba(255,170,80,.22)');
      var sprMint = mkGlow('rgba(240,255,250,1)', 'rgba(130,255,210,.75)', 'rgba(60,220,180,.22)');
      var bubble = (function () {
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d');
        var bg = g.createRadialGradient(26, 24, 4, 32, 32, 30);
        bg.addColorStop(0, 'rgba(255,255,255,.05)'); bg.addColorStop(0.75, 'rgba(170,235,255,.12)'); bg.addColorStop(1, 'rgba(210,245,255,.5)');
        g.fillStyle = bg; g.beginPath(); g.arc(32, 32, 30, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(225,250,255,.9)'; g.lineWidth = 2.4; g.beginPath(); g.arc(32, 32, 29, 0, TAU); g.stroke();
        g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(22, 20, 8, 5, -0.6, 0, TAU); g.fill();
        g.beginPath(); g.arc(42, 44, 2.6, 0, TAU); g.fill();
        return c;
      })();

      // ─── the anglerfish's swim (Catmull-Rom through the keys, x in sea units before ×xs) ───
      function anglerAt(t, out) {
        var p = prog(t, T.swim), e = 1 - Math.pow(1 - p, 2.1);
        var P0 = [-(W * 0.5 / (v * xs)) - 1.5, -1.0], pts = [P0, PATH[0], PATH[1], PATH[2]];
        var s = e * 3, i = Math.min(2, Math.floor(s)), f = s - i;
        var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(3, i + 2)];
        var f2 = f * f, f3 = f2 * f;
        function cr(a, b, c, d) { return 0.5 * (2 * b + (-a + c) * f + (2 * a - 5 * b + 4 * c - d) * f2 + (-a + 3 * b - 3 * c + d) * f3); }
        var x = cr(p0[0], p1[0], p2[0], p3[0]), y = cr(p0[1], p1[1], p2[1], p3[1]);
        // gentle hover once arrived
        var hov = clamp01((t - ms(T.swim[1]) + 300) / 600);
        y += Math.sin(t * 0.0028) * 0.05 * hov;
        out.x = x; out.y = y;
        var dx = (cr(p0[0], p1[0], p2[0], p3[0]) - x), pitch = 0;
        if (p < 1) {
          var fB = Math.max(0, f - 0.02), g2 = fB * fB, g3 = g2 * fB;
          var yB = 0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * fB + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * g2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * g3);
          var xB = 0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * fB + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * g2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * g3);
          pitch = Math.atan2(y - yB, (x - xB) * xs + 1e-6) * 0.45 * (1 - p);
        }
        var peek = Math.exp(-(s - 2) * (s - 2) / 0.16) * 0.42 * (p < 1 ? 1 : 0);
        out.pitch = Math.max(-0.3, Math.min(0.3, pitch)) + peek + Math.sin(t * 0.0021) * 0.04;
        out.spd = 1 - p;
        void dx;
        return out;
      }
      var AN = { x: 0, y: 0, pitch: 0, spd: 0 };
      function lureOf(a, t) {        // lure bulb position (sea units) incl. its sway
        var sw = Math.sin(t * 0.0045) * 0.05 + a.spd * Math.sin(t * 0.009) * 0.04;
        var lx = (LURE[0] + sw) * AS, ly = (LURE[1] + Math.abs(sw) * 0.4) * AS, c = Math.cos(a.pitch), s = Math.sin(a.pitch);
        return [a.x + (lx * c - ly * s) / xs, a.y + lx * s + ly * c];
      }
      function lightR(t) { return LR * (1 + 0.32 * easeInOut(prog(t, T.flare))); }
      function computeReveals() {
        var F = [JELLY, STARF, SQUID], tmp = { x: 0, y: 0, pitch: 0, spd: 0 };
        rev = [-1, -1, -1];
        for (var t = 0; t <= ms(T.flash); t += 10) {
          anglerAt(t, tmp); var L = lureOf(tmp, t), R = lightR(t);
          for (var k = 0; k < 3; k++) {
            if (rev[k] >= 0) continue;
            var dx = (F[k][0] - L[0]) * xs, dy = F[k][1] - L[1];
            if (dx * dx + dy * dy < R * R * 0.72) rev[k] = t;
          }
        }
        var fb = [0.3, 0.38, 0.47];                        // fallback (never needed with the keyed path)
        for (k = 0; k < 3; k++) if (rev[k] < 0) rev[k] = ms(T.swim[1] * fb[k] / 0.47);
        anglerAt(ms(T.swim[1]) + 10, tmp); heartL = lureOf(tmp, ms(T.swim[1]));
      }
      var heartL = [0, 0];
      fit();
      window.addEventListener('resize', fit);

      // ─── particles ───
      var snow = [];
      for (var si = 0; si < 80; si++) snow.push({ x: Math.random(), y: Math.random(), r: rnd(0.5, 1.7), sp: rnd(0.008, 0.022), ph: rnd(0, TAU), sw: rnd(0.004, 0.012) });
      var BIO = ['#7DF9FF', '#9DFFB8', '#FF9CF0', '#B99CFF', '#FFE58A', glow, primary];
      var burst = [];
      for (var bi = 0; bi < 46; bi++)
        burst.push({ a: bi / 46 * TAU + rnd(-0.08, 0.08), sp: rnd(0.45, 1.25), r: rnd(0.03, 0.065), ph: rnd(0, TAU), col: BIO[bi % BIO.length], fall: rnd(0.08, 0.22), dl: rnd(0, 60) });
      var bubs = [];
      if (isSuper) {
        for (var hb2 = 0; hb2 < HEART_N; hb2++) {
          var hp = HEART.pts[hb2];
          bubs.push({ hx: hp[0], hy: hp[1], sx: rnd(-2.9, 2.9), s0: rnd(0, 1), wob: rnd(0, TAU), r: rnd(0.055, 0.075), g0: rnd(0, 0.25) });
        }
        bubs.sort(function (a, b) { return a.sx - b.sx; });
      }
      var mouthBubs = [{ dl: 0.1, r: 0.05 }, { dl: 0.22, r: 0.035 }, { dl: 0.31, r: 0.045 }];

      // ─── praise + points ───
      var txt = document.createElement('div');
      txt.dir = 'rtl';
      txt.textContent = praise;
      txt.style.cssText =
        'position:absolute;left:50%;top:13%;transform:translate(-50%,-50%) scale(0);opacity:0;' +
        'font-weight:900;white-space:nowrap;text-align:center;will-change:transform,opacity;' +
        'color:' + textCol + ';font-size:' + (isSuper ? 'clamp(34px,8vw,84px)' : 'clamp(28px,5.6vw,58px)') + ';' +
        'text-shadow:0 0 18px ' + hexA(lightCol, 0.95) + ',0 0 46px ' + hexA(primary, 0.6) + ',0 2px 5px rgba(0,0,0,.45)';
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
      function circ(x, y, r) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); }
      function ell(x, y, rx, ry, rot) { ctx.moveTo(x + rx * Math.cos(rot || 0), y + rx * Math.sin(rot || 0)); ctx.ellipse(x, y, rx, ry, rot || 0, 0, TAU); }
      // kawaii eye with a white rim: open 0..1, happy arc, look vector
      function eye(x, y, rx, ry, st, line, iris) {
        ctx.lineCap = 'round';
        if (st.happy) {
          ctx.strokeStyle = line; ctx.lineWidth = rx * 0.42;
          ctx.beginPath(); ctx.arc(x, y + ry * 0.4, rx * 0.95, Math.PI + 0.35, TAU - 0.35); ctx.stroke();
          return;
        }
        var o = Math.max(0.06, Math.min(1, st.open));
        if (o < 0.2) {
          ctx.strokeStyle = line; ctx.lineWidth = rx * 0.36;
          ctx.beginPath(); ctx.arc(x, y - ry * 0.25, rx * 0.95, 0.4, Math.PI - 0.4); ctx.stroke();
          return;
        }
        ctx.save(); ctx.translate(x, y); ctx.scale(1, o);
        ctx.fillStyle = line; ctx.beginPath(); ell(0, 0, rx * 1.1, ry * 1.1); ctx.fill();
        ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ell(0, 0, rx, ry); ctx.fill();
        var ox = st.lx * rx * 0.22, oy = st.ly * ry * 0.2;
        var g = ctx.createRadialGradient(ox, oy + ry * 0.45, ry * 0.05, ox, oy, ry * 0.85);
        g.addColorStop(0, iris); g.addColorStop(0.55, '#1B1440'); g.addColorStop(1, '#0B0820');
        ctx.fillStyle = g; ctx.beginPath(); ell(ox, oy + ry * 0.04, rx * 0.8, ry * 0.82); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ell(ox - rx * 0.28, oy - ry * 0.3, rx * 0.32, ry * 0.27, -0.4); ctx.fill();
        ctx.beginPath(); circ(ox + rx * 0.3, oy + ry * 0.36, rx * 0.13); ctx.fill();
        ctx.restore();
      }

      // ── the anglerfish (local units: body radius 1, facing +x) ──
      function drawAngler(px, py, sc, st) {
        var C = FISH, LWn = 0.06;
        ctx.save(); ctx.translate(px, py); ctx.rotate(st.pitch); ctx.scale(sc, sc);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        // tail fan (waves)
        ctx.save(); ctx.translate(-0.92, -0.02); ctx.rotate(Math.sin(st.tail) * 0.28);
        function tailP(g) {
          ctx.beginPath(); ctx.moveTo(0.05, -0.2 - g);
          ctx.quadraticCurveTo(-0.35, -0.55 - g, -0.62 - g, -0.5 - g);
          ctx.quadraticCurveTo(-0.5, -0.05, -0.66 - g, 0.42 + g);
          ctx.quadraticCurveTo(-0.32, 0.5 + g, 0.05, 0.2 + g); ctx.closePath();
        }
        ctx.fillStyle = C.line; tailP(LWn); ctx.fill();
        var tg = ctx.createLinearGradient(0, 0, -0.65, 0);
        tg.addColorStop(0, C.finDk); tg.addColorStop(1, C.fin);
        ctx.fillStyle = tg; tailP(0); ctx.fill();
        ctx.strokeStyle = hexA('#FFFFFF', 0.35); ctx.lineWidth = 0.03;
        ctx.beginPath();
        for (var r = 0; r < 5; r++) { var ra = -0.62 + r * 0.3; ctx.moveTo(-0.02, ra * 0.25); ctx.quadraticCurveTo(-0.3, ra * 0.6, -0.56, ra * 0.85); }
        ctx.stroke();
        ctx.restore();
        // dorsal fin (three soft spikes) + lower fin
        ctx.save(); ctx.translate(-0.4, -0.74); ctx.rotate(-0.35 + Math.sin(st.tail * 0.7) * 0.06);
        function dors(g) {
          ctx.beginPath(); ctx.moveTo(-0.28 - g, 0.18);
          ctx.quadraticCurveTo(-0.3 - g, -0.2 - g, -0.16, -0.34 - g); ctx.quadraticCurveTo(-0.12, -0.12, -0.02, -0.2);
          ctx.quadraticCurveTo(0.02, -0.38 - g, 0.14 + g * 0.5, -0.4 - g); ctx.quadraticCurveTo(0.12, -0.15, 0.24 + g, -0.12 - g);
          ctx.quadraticCurveTo(0.34 + g, 0.06, 0.3 + g, 0.2); ctx.closePath();
        }
        ctx.fillStyle = C.line; dors(LWn); ctx.fill();
        ctx.fillStyle = C.fin; dors(0); ctx.fill();
        ctx.restore();
        ctx.save(); ctx.translate(-0.1, 0.82); ctx.rotate(0.3 + Math.sin(st.fin) * 0.15);
        ctx.fillStyle = C.line; ctx.beginPath(); ell(-0.12, 0.08, 0.26, 0.13, 0.4); ctx.fill();
        ctx.fillStyle = C.finDk; ctx.beginPath(); ell(-0.12, 0.08, 0.21, 0.09, 0.4); ctx.fill();
        ctx.restore();
        // the lure's stalk (behind the head's outline)
        var sw = st.sway, lx = LURE[0] + sw, ly = LURE[1] + Math.abs(sw) * 0.4;
        ctx.beginPath(); ctx.moveTo(0.28, -0.82); ctx.bezierCurveTo(0.3, -1.38, 0.88 + sw * 0.5, -1.8, lx - 0.06, ly - 0.14);
        ctx.strokeStyle = C.line; ctx.lineWidth = 0.13; ctx.stroke();
        ctx.strokeStyle = C.fin; ctx.lineWidth = 0.065; ctx.stroke();
        ctx.strokeStyle = hexA('#FFFFFF', 0.4); ctx.lineWidth = 0.02;
        ctx.beginPath(); ctx.moveTo(0.26, -0.95); ctx.bezierCurveTo(0.28, -1.38, 0.83 + sw * 0.5, -1.77, lx - 0.1, ly - 0.17); ctx.stroke();
        // body: outline pass then fill
        function bodyP(g) { ctx.beginPath(); ell(0, 0, 1.0 + g, 0.92 + g); ell(0.22, 0.28, 0.86 + g, 0.62 + g, -0.1); }
        ctx.fillStyle = C.line; bodyP(LWn); ctx.fill();
        var bg = ctx.createRadialGradient(0.25, -0.45, 0.08, 0.05, 0.05, 1.15);
        bg.addColorStop(0, C.light); bg.addColorStop(0.55, C.body); bg.addColorStop(1, C.shade);
        ctx.fillStyle = bg; bodyP(0); ctx.fill();
        ctx.save(); bodyP(0); ctx.clip();
        // pale belly
        var beg = ctx.createLinearGradient(0, 0.25, 0, 0.95);
        beg.addColorStop(0, hexA(C.belly, 0)); beg.addColorStop(0.45, hexA(C.belly, 0.75)); beg.addColorStop(1, hexA(C.belly, 0.55));
        ctx.fillStyle = beg; ctx.beginPath(); ell(0.25, 0.75, 0.9, 0.48); ctx.fill();
        // freckles on the back
        ctx.fillStyle = hexA('#FFFFFF', 0.22);
        ctx.beginPath(); circ(-0.55, -0.42, 0.07); circ(-0.3, -0.66, 0.055); circ(-0.72, -0.08, 0.05); circ(-0.05, -0.78, 0.045); circ(-0.48, 0.12, 0.04); ctx.fill();
        // light from the lure (warm-cyan rim on the top front)
        var lg = ctx.createRadialGradient(lx, ly, 0.1, lx, ly, 1.9);
        lg.addColorStop(0, hexA(lightCol, 0.5 * st.lit)); lg.addColorStop(0.5, hexA(lightCol, 0.16 * st.lit)); lg.addColorStop(1, hexA(lightCol, 0));
        ctx.fillStyle = lg; ctx.fillRect(-1.2, -1.2, 2.4, 2.4);
        ctx.restore();
        // glowing side dots (photophores)
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (var d = 0; d < 5; d++) {
          var da = 0.5 + 0.5 * Math.sin(st.time * 0.006 + d * 1.3);
          ctx.fillStyle = hexA('#9FF6FF', 0.35 + 0.5 * da);
          ctx.beginPath(); circ(-0.72 + d * 0.2, 0.32 + Math.sin(d * 0.9) * 0.04, 0.035 + 0.012 * da); ctx.fill();
        }
        ctx.restore();
        // pectoral fin (flaps, in front)
        ctx.save(); ctx.translate(-0.2, 0.4); ctx.rotate(0.55 + Math.sin(st.fin) * 0.35);
        function pec(g) {
          ctx.beginPath(); ctx.moveTo(0.02, -0.1 - g);
          ctx.quadraticCurveTo(-0.3, -0.28 - g, -0.46 - g, -0.08); ctx.quadraticCurveTo(-0.5 - g, 0.12 + g, -0.3, 0.2 + g);
          ctx.quadraticCurveTo(-0.1, 0.18 + g, 0.04, 0.1 + g); ctx.closePath();
        }
        ctx.fillStyle = C.line; pec(LWn * 0.8); ctx.fill();
        ctx.fillStyle = C.fin; pec(0); ctx.fill();
        ctx.strokeStyle = hexA('#FFFFFF', 0.35); ctx.lineWidth = 0.025;
        ctx.beginPath(); ctx.moveTo(-0.02, 0); ctx.lineTo(-0.38, -0.12); ctx.moveTo(-0.02, 0.03); ctx.lineTo(-0.4, 0.05); ctx.moveTo(-0.02, 0.06); ctx.lineTo(-0.3, 0.17); ctx.stroke();
        ctx.restore();
        // face: two big eyes (3/4 view), blush, smile with two tiny teeth
        eye(0.78, -0.2, 0.17, 0.2, st, C.line, '#4E7BFF');
        eye(0.3, -0.24, 0.22, 0.25, st, C.line, '#4E7BFF');
        ctx.fillStyle = 'rgba(255,120,190,.5)'; ctx.beginPath(); ell(0.22, 0.12, 0.13, 0.065); ell(0.9, 0.1, 0.09, 0.05); ctx.fill();
        // mouth
        ctx.strokeStyle = C.line; ctx.lineWidth = 0.05;
        var mo = st.mouth;
        ctx.beginPath(); ctx.moveTo(0.38, 0.26); ctx.quadraticCurveTo(0.66, 0.44 + 0.12 * mo, 0.96, 0.24);
        if (mo > 0.05) { ctx.quadraticCurveTo(0.66, 0.32, 0.38, 0.26); ctx.closePath(); ctx.fillStyle = '#3A1450'; ctx.fill(); }
        ctx.stroke();
        // two tiny teeth hanging from the upper lip
        ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = C.line; ctx.lineWidth = 0.022;
        [[0.55, 0.31], [0.78, 0.305]].forEach(function (tp) {
          ctx.beginPath(); ctx.moveTo(tp[0] - 0.045, tp[1] - 0.012); ctx.lineTo(tp[0] + 0.045, tp[1] - 0.012); ctx.lineTo(tp[0], tp[1] + 0.07); ctx.closePath(); ctx.fill(); ctx.stroke();
        });
        // shine on the head
        ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ell(-0.1, -0.62, 0.22, 0.08, -0.35); ctx.fill();
        ctx.restore();
        return [lx, ly];
      }

      // ── jellyfish (local: bell radius 1) ──
      function drawJelly(x, y, sc, st) {
        ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
        ctx.globalAlpha = st.a;
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        var tm = st.time * 0.004, pulse = 1 + 0.05 * Math.sin(st.time * 0.006);
        var cTop = mixHex('#FFD6F3', primary, 0.12), cMid = mixHex('#F08BE0', primary, 0.2), cRim = '#B35CD0', line = '#5A2373';
        if (st.dim) { cTop = '#2A2F5C'; cMid = '#1C2250'; cRim = '#151A40'; line = '#0B0F2A'; }
        // thin tentacles
        ctx.strokeStyle = st.dim ? '#1A2050' : hexA('#FFC2F0', 0.7); ctx.lineWidth = 0.05;
        for (var k = 0; k < 6; k++) {
          var x0 = -0.78 + k * 0.31;
          ctx.beginPath(); ctx.moveTo(x0, 0.25);
          for (var j = 1; j <= 8; j++) { var q = j / 8; ctx.lineTo(x0 * (1 + q * 0.25) + Math.sin(q * 5 - tm * 2 + k) * 0.1 * q, 0.25 + q * 1.75); }
          ctx.stroke();
        }
        // frilly oral arms (the right one waves)
        for (k = -1; k <= 1; k++) {
          var wv = k === 1 ? st.wave : 0;
          ctx.strokeStyle = st.dim ? '#1E2456' : hexA(cMid, 0.9); ctx.lineWidth = 0.17;
          ctx.beginPath(); ctx.moveTo(k * 0.3, 0.2);
          for (j = 1; j <= 10; j++) {
            var qq = j / 10, ang = wv * (-1.25 + Math.sin(st.time * 0.022) * 0.35) * qq;
            var bx = k * 0.3 + Math.sin(qq * 7 - tm * 2.5 + k * 2) * 0.09 * qq, by = 0.2 + qq * 1.15;
            var rx2 = k * 0.3 + (bx - k * 0.3) * Math.cos(ang) - (by - 0.2) * Math.sin(ang), ry2 = 0.2 + (bx - k * 0.3) * Math.sin(ang) + (by - 0.2) * Math.cos(ang);
            ctx.lineTo(rx2, ry2);
          }
          ctx.stroke();
          ctx.strokeStyle = st.dim ? '#262C60' : hexA('#FFE6FA', 0.75); ctx.lineWidth = 0.05; ctx.stroke();
        }
        // bell
        ctx.save(); ctx.scale(1 / pulse, pulse);
        function bellP(g) {
          ctx.beginPath(); ctx.moveTo(-1 - g, 0.22);
          ctx.bezierCurveTo(-1.06 - g, -0.75 - g, -0.56, -1.14 - g, 0, -1.14 - g);
          ctx.bezierCurveTo(0.56, -1.14 - g, 1.06 + g, -0.75 - g, 1 + g, 0.22);
          for (var s2 = 0; s2 < 6; s2++) { var xa = 1 - (s2 + 1) / 6 * 2, xm = 1 - (s2 + 0.5) / 6 * 2; ctx.quadraticCurveTo(xm * (1 + g), 0.44 + g, xa * (1 + g), 0.22); }
          ctx.closePath();
        }
        ctx.fillStyle = line; bellP(0.07); ctx.fill();
        var bg = ctx.createRadialGradient(-0.25, -0.65, 0.05, 0, -0.3, 1.25);
        bg.addColorStop(0, cTop); bg.addColorStop(0.55, cMid); bg.addColorStop(1, cRim);
        ctx.fillStyle = bg; bellP(0); ctx.fill();
        if (!st.dim) {
          ctx.fillStyle = hexA('#FFFFFF', 0.28); ctx.beginPath(); ell(0, -0.25, 0.78, 0.5); ctx.fill();
          ctx.fillStyle = hexA('#FFFFFF', 0.55);
          ctx.beginPath(); circ(-0.62, -0.5, 0.07); circ(0.66, -0.42, 0.06); circ(-0.2, -0.85, 0.05); circ(0.3, -0.82, 0.06); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ell(-0.45, -0.8, 0.2, 0.08, -0.6); ctx.fill();
        }
        // face
        eye(-0.32, -0.22, 0.15, 0.17, st, line, '#C04DB0');
        eye(0.32, -0.22, 0.15, 0.17, st, line, '#C04DB0');
        if (!st.dim) { ctx.fillStyle = 'rgba(255,90,160,.45)'; ctx.beginPath(); ell(-0.55, 0.0, 0.12, 0.06); ell(0.55, 0.0, 0.12, 0.06); ctx.fill(); }
        ctx.strokeStyle = line; ctx.lineWidth = 0.055;
        ctx.beginPath(); ctx.moveTo(-0.12, 0.02); ctx.quadraticCurveTo(0, 0.13 + 0.05 * st.smile, 0.12, 0.02); ctx.stroke();
        ctx.restore();
        ctx.restore();
      }
      // ── starfish (local: radius 1) ──
      function drawStarfish(x, y, sc, rot, st) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
        ctx.globalAlpha = st.a; ctx.lineJoin = 'round';
        var line = st.dim ? '#0B0F2A' : '#7A2A10';
        ctx.fillStyle = line; starfishPath(ctx, 1.1, 0.52, 0.36, 1, st.wave); ctx.fill();
        var g = ctx.createRadialGradient(-0.15, -0.2, 0.05, 0, 0, 1.05);
        if (st.dim) { g.addColorStop(0, '#2A2F5C'); g.addColorStop(1, '#161B44'); }
        else { g.addColorStop(0, '#FFE7A0'); g.addColorStop(0.45, mixHex('#FFAA55', accent, 0.2)); g.addColorStop(1, '#F06432'); }
        ctx.fillStyle = g; starfishPath(ctx, 1.0, 0.5, 0.36, 1, st.wave); ctx.fill();
        if (!st.dim) {
          ctx.fillStyle = 'rgba(255,248,220,.8)';
          ctx.beginPath();
          for (var k = 0; k < 5; k++) {
            var a = -Math.PI / 2 + k * TAU / 5 + (k === 1 ? st.wave * 0.42 : 0);
            circ(Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0.06); circ(Math.cos(a) * 0.76, Math.sin(a) * 0.76, 0.045);
          }
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ell(-0.12, -0.55, 0.08, 0.18, -0.1); ctx.fill();
        }
        eye(-0.19, -0.06, 0.13, 0.15, st, line, '#E0602A');
        eye(0.19, -0.06, 0.13, 0.15, st, line, '#E0602A');
        if (!st.dim) { ctx.fillStyle = 'rgba(255,80,110,.45)'; ctx.beginPath(); ell(-0.33, 0.14, 0.1, 0.055); ell(0.33, 0.14, 0.1, 0.055); ctx.fill(); }
        ctx.strokeStyle = line; ctx.lineWidth = 0.055; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-0.1, 0.17); ctx.quadraticCurveTo(0, 0.27 + 0.05 * st.smile, 0.1, 0.17); ctx.stroke();
        ctx.restore();
      }
      // ── little squid (local: mantle tip at −1.35, head centre ~0.25) ──
      function drawSquid(x, y, sc, st) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(st.time * 0.002) * 0.08); ctx.scale(sc, sc);
        ctx.globalAlpha = st.a; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        var line = st.dim ? '#0B0F2A' : '#14564C', cA = st.dim ? '#2A2F5C' : '#C4FFF0', cB = st.dim ? '#1C2250' : mixHex('#5ED8C0', glow, 0.15), cC = st.dim ? '#151A40' : '#2FA593';
        var tm = st.time * 0.005, pump = Math.sin(st.time * 0.007);
        // tentacles (one waves)
        for (var k = 0; k < 7; k++) {
          var x0 = -0.3 + k * 0.1, wv = k === 6 ? st.wave : 0;
          var len = k === 2 || k === 4 ? 1.05 : 0.8;
          ctx.strokeStyle = line; ctx.lineWidth = 0.15;
          ctx.beginPath(); ctx.moveTo(x0, 0.5);
          var pts = [];
          for (var j = 1; j <= 8; j++) {
            var q = j / 8, ang = wv * (-1.9 + Math.sin(st.time * 0.024) * 0.45) * q;
            var bx = x0 * (1 + q * 0.7) + Math.sin(q * 5 - tm * 2 + k) * 0.08 * q, by = 0.5 + q * len * (1 - 0.08 * pump);
            pts.push([x0 + (bx - x0) * Math.cos(ang) - (by - 0.5) * Math.sin(ang), 0.5 + (bx - x0) * Math.sin(ang) + (by - 0.5) * Math.cos(ang)]);
          }
          for (j = 0; j < pts.length; j++) ctx.lineTo(pts[j][0], pts[j][1]);
          ctx.stroke();
          ctx.strokeStyle = cB; ctx.lineWidth = 0.09; ctx.stroke();
          if (!st.dim) { ctx.fillStyle = hexA('#FFB3D9', 0.9); ctx.beginPath(); circ(pts[4][0], pts[4][1], 0.025); circ(pts[6][0], pts[6][1], 0.022); ctx.fill(); }
        }
        // mantle with fins
        function mant(g) {
          ctx.beginPath(); ctx.moveTo(-0.44 - g, 0.08);
          ctx.bezierCurveTo(-0.5 - g, -0.5, -0.25 - g, -1.2 - g, 0, -1.38 - g);
          ctx.bezierCurveTo(0.25 + g, -1.2 - g, 0.5 + g, -0.5, 0.44 + g, 0.08);
          ctx.closePath();
          ctx.moveTo(-0.22, -1.0); ctx.quadraticCurveTo(-0.62 - g, -1.12 - g, -0.66 - g, -0.78); ctx.quadraticCurveTo(-0.52, -0.66 + g, -0.32, -0.62); ctx.closePath();
          ctx.moveTo(0.22, -1.0); ctx.quadraticCurveTo(0.62 + g, -1.12 - g, 0.66 + g, -0.78); ctx.quadraticCurveTo(0.52, -0.66 + g, 0.32, -0.62); ctx.closePath();
        }
        ctx.fillStyle = line; mant(0.07); ctx.fill();
        var mg = ctx.createLinearGradient(-0.4, -1.2, 0.4, 0.1);
        mg.addColorStop(0, cA); mg.addColorStop(0.5, cB); mg.addColorStop(1, cC);
        ctx.fillStyle = mg; mant(0); ctx.fill();
        if (!st.dim) {
          ctx.fillStyle = hexA('#FF9CCB', 0.75);
          ctx.beginPath(); circ(-0.18, -0.7, 0.06); circ(0.15, -0.5, 0.05); circ(-0.05, -0.98, 0.045); circ(0.25, -0.86, 0.035); circ(-0.28, -0.32, 0.04); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ell(-0.2, -0.95, 0.07, 0.2, 0.25); ctx.fill();
        }
        // head
        ctx.fillStyle = line; ctx.beginPath(); ell(0, 0.26, 0.52, 0.4); ctx.fill();
        var hg = ctx.createRadialGradient(-0.12, 0.1, 0.05, 0, 0.26, 0.55);
        hg.addColorStop(0, cA); hg.addColorStop(0.6, cB); hg.addColorStop(1, cC);
        ctx.fillStyle = hg; ctx.beginPath(); ell(0, 0.26, 0.46, 0.34); ctx.fill();
        eye(-0.2, 0.2, 0.15, 0.17, st, line, '#1F9C88');
        eye(0.2, 0.2, 0.15, 0.17, st, line, '#1F9C88');
        if (!st.dim) { ctx.fillStyle = 'rgba(255,100,150,.45)'; ctx.beginPath(); ell(-0.33, 0.4, 0.09, 0.05); ell(0.33, 0.4, 0.09, 0.05); ctx.fill(); }
        ctx.strokeStyle = line; ctx.lineWidth = 0.05;
        ctx.beginPath(); ctx.moveTo(-0.08, 0.42); ctx.quadraticCurveTo(0, 0.5 + 0.04 * st.smile, 0.08, 0.42); ctx.stroke();
        ctx.restore();
      }

      var raf = 0, killed = false, t0 = performance.now();
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280);
        cv.style.opacity = Math.min(clamp01(t / 200), gFade).toFixed(3);
        ctx.clearRect(0, 0, W, H);
        var i, k, q, tf = ms(T.flash), df = t - tf;

        anglerAt(t, AN);
        var L = lureOf(AN, t), lpx = X(L[0]), lpy = Y(L[1]);
        var R = lightR(t) * v * (df > 0 ? 1 + 0.25 * Math.exp(-df / 500) : 1);
        var lightOn = clamp01(t / 260);

        // 1. dark sea + dark seabed
        ctx.drawImage(back, 0, 0, W, H);

        // 2. the lit circle of seabed (the lure's light reveals the colours)
        var RS = R * 1.5;
        var bx0 = Math.max(0, Math.floor(lpx - RS)), by0 = Math.max(0, Math.floor(Math.max(lpy - RS, Y(-1.5))));
        var bx1 = Math.min(W, Math.ceil(lpx + RS)), by1 = Math.min(H, Math.ceil(lpy + RS));
        if (bx1 > bx0 && by1 > by0) {
          var sx = bx0 * DPR, sy = by0 * DPR, sw = (bx1 - bx0) * DPR, sh = (by1 - by0) * DPR;
          wg.globalCompositeOperation = 'source-over';
          wg.clearRect(sx, sy, sw, sh);
          wg.drawImage(litL, sx, sy, sw, sh, sx, sy, sw, sh);
          wg.globalCompositeOperation = 'destination-in';
          var mg = wg.createRadialGradient(lpx * DPR, lpy * DPR, 0, lpx * DPR, lpy * DPR, RS * DPR);
          mg.addColorStop(0, 'rgba(0,0,0,' + lightOn.toFixed(3) + ')'); mg.addColorStop(0.6, 'rgba(0,0,0,' + (0.85 * lightOn).toFixed(3) + ')'); mg.addColorStop(1, 'rgba(0,0,0,0)');
          wg.fillStyle = mg; wg.fillRect(sx, sy, sw, sh);
          wg.globalCompositeOperation = 'source-over';
          ctx.drawImage(work, sx, sy, sw, sh, bx0, by0, bx1 - bx0, by1 - by0);
        }
        // 2b. super: the rainbow bioluminescence wave sweeps across the seabed
        if (T.wave && t > ms(T.wave[0])) {
          var wq = prog(t, T.wave), WR = easeInOut(wq) * Math.max(W, H) * 1.15 + 1;
          var wx = lpx, wy = Y(0);
          var nTop = Math.max(0, Math.floor(Y(-1.85))), nsy = Math.round(nTop * DPR), nsh = Math.max(1, work.height - nsy);
          if (wq < 1) {        // only the seabed band holds neon art: mask just that strip
            wg.globalCompositeOperation = 'source-over';
            wg.clearRect(0, nsy, work.width, nsh);
            wg.drawImage(neonL, 0, nsy, work.width, nsh, 0, nsy, work.width, nsh);
            wg.globalCompositeOperation = 'destination-in';
            var ng = wg.createRadialGradient(wx * DPR, wy * DPR, 0, wx * DPR, wy * DPR, WR * DPR);
            ng.addColorStop(0, 'rgba(0,0,0,1)'); ng.addColorStop(0.86, 'rgba(0,0,0,1)'); ng.addColorStop(1, 'rgba(0,0,0,0)');
            wg.fillStyle = ng; wg.fillRect(0, nsy, work.width, nsh);
            wg.globalCompositeOperation = 'source-over';
            ctx.drawImage(work, 0, nsy, work.width, nsh, 0, nsy / DPR, W, nsh / DPR);
            // a bright front riding the wave along the seabed
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            ctx.beginPath(); ctx.rect(0, Y(-1.3), W, H - Y(-1.3)); ctx.clip();
            ctx.strokeStyle = hexA('#FFFFFF', 0.35 * (1 - wq) * clamp01((WR - 0.5 * v) / (0.8 * v))); ctx.lineWidth = 0.08 * v;
            ctx.beginPath(); ctx.arc(wx, wy, WR * 0.93, 0, TAU); ctx.stroke();
            ctx.restore();
          } else ctx.drawImage(neonL, 0, nsy, neonL.width, nsh, 0, nsy / DPR, W, nsh / DPR);
          // pulsing glow dots
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          for (i = 0; i < dots.length; i++) {
            var D = dots[i], dd = Math.sqrt((D[0] - wx) * (D[0] - wx) + (D[1] - wy) * (D[1] - wy));
            if (dd > WR * 0.9) continue;
            var pa = 0.5 + 0.5 * Math.sin(t * 0.005 + i * 1.9), on = clamp01((WR * 0.9 - dd) / (0.6 * v));
            ctx.globalAlpha = (0.35 + 0.5 * pa) * on;
            var spr = [sprPink, sprGold, sprMint, sprCyan][i % 4];
            ctx.drawImage(spr, D[0] - 0.16 * v, D[1] - 0.16 * v, 0.32 * v, 0.32 * v);
          }
          ctx.restore();
        }

        // 3. marine snow (brighter inside the light)
        ctx.fillStyle = '#FFFFFF';
        for (i = 0; i < snow.length; i++) {
          var S = snow[i], sxp = ((S.x + Math.sin(t * S.sw * 0.1 + S.ph) * 0.01) % 1) * W;
          var syp = topY + (((S.y + t * 0.001 * S.sp) % 1)) * (H - topY);
          var ddx = sxp - lpx, ddy = syp - lpy, lit = Math.max(0, 1 - (ddx * ddx + ddy * ddy) / (R * R));
          ctx.globalAlpha = (0.14 + 0.75 * lit * lightOn) * (0.6 + 0.4 * Math.sin(t * 0.003 + S.ph));
          ctx.beginPath(); ctx.arc(sxp, syp, S.r * (0.8 + 0.6 * lit) * Math.max(0.8, unit), 0, TAU); ctx.fill();
        }
        ctx.globalAlpha = 1;

        // 4. the glow of the light in the water
        ctx.globalCompositeOperation = 'lighter';
        var flick = 0.92 + 0.08 * Math.sin(t * 0.017) * Math.sin(t * 0.011);
        var room = Math.max(0.3 * v, (lpy - topY) * 1.25);
        glowDot(sprLight, lpx, lpy, Math.min(R * 1.05, room), 0.33 * lightOn * flick);
        // … and the pool of light it throws on the sea floor
        var pool = clamp01(1 - (Y(0) - lpy) / (3.2 * v)) * lightOn * flick;
        if (pool > 0) {
          ctx.globalAlpha = 0.4 * pool;
          ctx.drawImage(sprLight, lpx - R * 0.95, Y(0.02) - R * 0.26, R * 1.9, R * 0.52);
          ctx.globalAlpha = 1;
        }
        ctx.globalCompositeOperation = 'source-over';

        // 5. the hidden friends — asleep in the dark until the light finds them
        var F = [JELLY, STARF, SQUID], happyAll = df > 0;
        for (k = 0; k < 3; k++) {
          var tr = rev[k], dr = t - tr, rq = clamp01(dr / 320);
          var fx = X(F[k][0]), fy = Y(F[k][1]);
          var pop = dr > 0 ? 1 + 0.16 * Math.sin(Math.PI * clamp01(dr / 300)) : 1;
          var wq2 = clamp01((dr - 260) / 900), wave = wq2 > 0 && wq2 < 1 ? Math.sin(Math.PI * wq2) : 0;
          var st = { a: 1, dim: rq < 0.5, open: 1, happy: false, smile: 0, wave: wave, time: t + k * 700, lx: 0, ly: 0 };
          // own glow once awake
          if (rq > 0) {
            ctx.globalCompositeOperation = 'lighter';
            glowDot([sprPink, sprGold, sprMint][k], fx, fy - (k === 2 ? 0.2 * v : 0), (k === 1 ? 0.55 : 0.7) * v * pop, 0.5 * rq * (0.85 + 0.15 * Math.sin(t * 0.005 + k)));
            ctx.globalCompositeOperation = 'source-over';
          }
          if (rq < 1) { st.dim = true; st.a = 0.85 * (1 - rq); st.open = 0; drawFriend(k, fx, fy, pop, st); }
          if (rq > 0) {
            st.dim = false; st.a = rq; st.open = clamp01((dr - 120) / 160);
            var bl = (t - tr - 900 - k * 140) / 170; if (bl > 0 && bl < 1) st.open = Math.abs(Math.cos(bl * Math.PI));
            st.happy = happyAll; st.smile = 1;
            var dxl = lpx - fx, dyl = lpy - fy, dl = Math.sqrt(dxl * dxl + dyl * dyl) || 1; st.lx = dxl / dl; st.ly = dyl / dl;
            drawFriend(k, fx, fy, pop, st);
          }
          // waking sparkle ring
          if (dr > 0 && dr < 650) {
            var sq2 = dr / 650;
            ctx.globalCompositeOperation = 'lighter';
            for (i = 0; i < 6; i++) {
              var sa = i / 6 * TAU + k, sr = (0.35 + 0.3 * easeOut(sq2)) * v;
              ctx.fillStyle = hexA(i % 2 ? '#FFFFFF' : ['#FF9CF0', '#FFE58A', '#9DFFE0'][k], 1 - sq2);
              sparkPath(ctx, fx + Math.cos(sa) * sr, fy - (k === 2 ? 0.2 * v : 0) + Math.sin(sa) * sr, 0.05 * v * (1 - sq2 * 0.5)); ctx.fill();
            }
            ctx.globalCompositeOperation = 'source-over';
          }
        }

        // 6. the anglerfish
        var aBl = (t - ms(T.blink)) / 170;
        var ast = { pitch: AN.pitch, tail: t * (0.012 + 0.012 * AN.spd), fin: t * 0.011, sway: Math.sin(t * 0.0045) * 0.05 + AN.spd * Math.sin(t * 0.009) * 0.04,
                    open: aBl > 0 && aBl < 1 ? Math.abs(Math.cos(aBl * Math.PI)) : 1, happy: df > 60 && df < (isSuper ? 99999 : 99999), time: t,
                    lit: lightOn * (df > 0 ? 1 + Math.exp(-df / 300) : 1), mouth: df > 0 ? 0.6 : 0, lx: 0, ly: 0 };
        var lookT = t < tf ? (t < rev[1] - 100 ? 0 : t < rev[2] - 100 ? 1 : 2) : -1;
        if (lookT >= 0) {
          var lfx = X(F[lookT][0]) - X(AN.x), lfy = Y(F[lookT][1]) - Y(AN.y), lfl = Math.sqrt(lfx * lfx + lfy * lfy) || 1;
          ast.lx = lfx / lfl; ast.ly = lfy / lfl;
        } else { ast.lx = 0.3; ast.ly = -0.95; }
        // little bubbles from its mouth while it swims
        for (i = 0; i < mouthBubs.length; i++) {
          var MB = mouthBubs[i], mq = (t - ms(MB.dl)) / 1300;
          if (mq <= 0 || mq >= 1) continue;
          var a0 = anglerAt(ms(MB.dl), { x: 0, y: 0, pitch: 0, spd: 0 });
          var mbx = X(a0.x) + 0.95 * AS * v + Math.sin(mq * 9) * 0.04 * v, mby = Y(a0.y) + 0.2 * AS * v - mq * 0.9 * v;
          ctx.globalAlpha = Math.min(1, mq * 6) * (1 - mq);
          ctx.drawImage(bubble, mbx - MB.r * v, mby - MB.r * v, MB.r * 2 * v, MB.r * 2 * v);
          ctx.globalAlpha = 1;
        }
        drawAngler(X(AN.x), Y(AN.y), AS * v, ast);

        // 7. the lure bulb
        var flashA = df > 0 ? Math.exp(-df / 260) : 0, pre = clamp01(prog(t, T.flare));
        ctx.globalCompositeOperation = 'lighter';
        glowDot(sprLight, lpx, lpy, Math.min((0.42 + 0.25 * pre + 1.2 * flashA) * v, room), 0.9 * flick);
        glowDot(sprLight, lpx, lpy, (0.2 + 0.1 * pre) * v, 1);
        ctx.globalCompositeOperation = 'source-over';
        var br = (0.105 + 0.02 * pre) * v;
        var bulbG = ctx.createRadialGradient(lpx - br * 0.3, lpy - br * 0.35, br * 0.1, lpx, lpy, br);
        bulbG.addColorStop(0, '#FFFFFF'); bulbG.addColorStop(0.55, mixHex('#FFF6C2', lightCol, 0.25 - 0.25 * flashA)); bulbG.addColorStop(1, lightCol);
        ctx.fillStyle = bulbG; ctx.beginPath(); ctx.arc(lpx, lpy, br, 0, TAU); ctx.fill();
        ctx.strokeStyle = hexA('#1C1450', 0.6); ctx.lineWidth = Math.max(1, 0.012 * v); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.ellipse(lpx - br * 0.35, lpy - br * 0.4, br * 0.28, br * 0.16, -0.6, 0, TAU); ctx.fill();

        // 8. the flash: a soft burst of bioluminescent sparkles
        if (df > -40) {
          ctx.globalCompositeOperation = 'lighter';
          var fq = clamp01(df / 650);
          if (fq < 1) {
            glowDot(sprLight, lpx, lpy, Math.min((0.5 + 1.7 * easeOut(fq)) * v, room), 0.75 * (1 - fq) * (1 - fq));
            ctx.strokeStyle = hexA('#E8FFFF', 0.8 * (1 - fq) * (1 - fq)); ctx.lineWidth = Math.max(1.5, 0.05 * v * (1 - fq));
            ctx.beginPath(); ctx.arc(lpx, lpy, Math.min((0.2 + 1.2 * easeOut(fq)) * v, lpy - topY - 0.05 * v), 0, TAU); ctx.stroke();
          }
          var bt = Math.max(0, df) / 1000, topLim = topY + 0.12 * v;
          for (i = 0; i < burst.length; i++) {
            var B = burst[i], bq = (Math.max(0, df) - B.dl) / 1000;
            if (bq <= 0) continue;
            var dist = (1 - Math.exp(-bq * 4.2)) * B.sp * 1.5 * v;
            var bxp = lpx + Math.cos(B.a) * dist + Math.sin(bq * 2 + B.ph) * 0.05 * v;
            var byp = lpy + Math.sin(B.a) * dist * 0.78 + B.fall * bq * bq * v * 1.2;
            if (byp < topLim) byp = topLim + (topLim - byp) * 0.2;
            var tw = 0.55 + 0.45 * Math.sin(t * 0.012 + B.ph * 3);
            var ba = Math.min(1, bq * 8) * tw * (isSuper ? clamp01(1.6 - bq * 0.55) : 1);
            if (ba <= 0) continue;
            glowDot(sprCyan, bxp, byp, B.r * v * 3, 0.35 * ba);
            ctx.fillStyle = hexA(B.col, ba);
            sparkPath(ctx, bxp, byp, B.r * v * (0.7 + 0.5 * tw)); ctx.fill();
          }
          ctx.globalCompositeOperation = 'source-over';
          void bt;
        }

        // 9. super: bubbles rise from the whole seabed and gather into a heart above the lure
        if (isSuper && t > ms(T.bub[0])) {
          var hcx = X(heartL[0]), hcy = Y(heartL[1] - HEART_UP), hk = HEART_K * v;
          hcy = Math.max(hcy, topY + 13 * hk + 0.15 * v);
          var gDone = clamp01((t - ms(T.gather[1])) / 400);
          if (gDone > 0) {      // the heart glows once every bubble has arrived
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            var beat = 0.5 + 0.5 * Math.sin((t - ms(T.gather[1])) * 0.008);
            ctx.beginPath();
            for (i = 0; i < HEART.out.length; i++) { var ho = HEART.out[i]; if (i) ctx.lineTo(hcx + ho[0] * hk, hcy + ho[1] * hk); else ctx.moveTo(hcx + ho[0] * hk, hcy + ho[1] * hk); }
            ctx.closePath();
            ctx.fillStyle = hexA(mixHex('#FF7FD0', primary, 0.3), (0.1 + 0.07 * beat) * gDone); ctx.fill();
            ctx.strokeStyle = hexA('#BFF8FF', (0.35 + 0.2 * beat) * gDone); ctx.lineWidth = 0.05 * v; ctx.stroke();
            ctx.strokeStyle = hexA('#FFFFFF', 0.6 * gDone); ctx.lineWidth = Math.max(1, 0.012 * v); ctx.stroke();
            ctx.restore();
          }
          for (i = 0; i < bubs.length; i++) {
            var Bb = bubs[i], st0 = lerp(ms(T.bub[0]), ms(T.bub[1]), Bb.s0), age = t - st0;
            if (age <= 0) continue;
            var rx0 = X(Bb.sx), ry0 = Y(0.05) - age * 0.0011 * v * 1.0;
            rx0 += Math.sin(age * 0.004 + Bb.wob) * 0.07 * v;
            var gq = easeInOut(clamp01((t - lerp(ms(T.gather[0]), ms(T.gather[1]) - 300, Bb.g0)) / 900));
            var tx = hcx + Bb.hx * hk, ty = hcy + Bb.hy * hk;
            var bxx = lerp(rx0, tx, gq) + Math.sin(t * 0.004 + Bb.wob) * 0.012 * v * gq;
            var byy = lerp(Math.max(ry0, ty), ty, gq) + Math.cos(t * 0.005 + Bb.wob) * 0.012 * v * gq;
            var brr = Bb.r * v * (gq > 0.99 ? 1 + 0.08 * Math.sin((t - ms(T.gather[1])) * 0.008) : 1);
            ctx.globalAlpha = Math.min(1, age / 200);
            ctx.drawImage(bubble, bxx - brr, byy - brr, brr * 2, brr * 2);
            ctx.globalAlpha = 1;
          }
          if (gDone > 0) {
            ctx.globalCompositeOperation = 'lighter';
            for (i = 0; i < 8; i++) {
              var gp = HEART.pts[(i * 4 + Math.floor(t / 260)) % HEART_N], tw2 = 0.5 + 0.5 * Math.sin(t * 0.01 + i * 2);
              ctx.fillStyle = hexA(i % 2 ? '#FFFFFF' : accent, gDone * tw2);
              sparkPath(ctx, hcx + gp[0] * hk, hcy + gp[1] * hk, 0.06 * v * tw2); ctx.fill();
            }
            ctx.globalCompositeOperation = 'source-over';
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
      function drawFriend(k, x, y, pop, st) {
        if (k === 0) drawJelly(x, y, 0.3 * v * pop, st);
        else if (k === 1) drawStarfish(x, y, 0.3 * v * pop, -0.12, st);
        else drawSquid(x, y, 0.34 * v * pop, st);
      }
      raf = requestAnimationFrame(frame);

      return function cleanup() {
        killed = true;
        cancelAnimationFrame(raf);
        window.removeEventListener('resize', fit);
        if (cv.parentNode) cv.parentNode.removeChild(cv);
        if (txt.parentNode) txt.parentNode.removeChild(txt);
        if (ptsEl && ptsEl.parentNode) ptsEl.parentNode.removeChild(ptsEl);
        back.width = back.height = 0; litL.width = litL.height = 0; neonL.width = neonL.height = 0; work.width = work.height = 0;
        sprLight = sprCyan = sprPink = sprGold = sprMint = bubble = null;
      };
    }
  });
})();
