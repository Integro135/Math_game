/* success-paper-airplane.js — מסך הצלחה: מְטוֹס נְיָר ✈️
   ערב יורד על עיירה קטנה: שורות גגות וארובות עם עשן דק, חלונות שנדלקים אחד-אחד
   באור חם, ירח גדול, והשמיים עוברים מזוהר שקיעה לכחול לילה עם כוכבים. בחלון
   מואר משמאל ארנבונת מחזיקה מטוס נייר (קפלים וקמטים נראים, נייר בצבעי הסקין עם
   לבבות קטנים מצוירים), מניפה ומשגרת אותו — הוא גולש על הרוח מעל הגגות, עושה
   לולאה כפולה ששובל האור הזוהר שלה מצייר לב גדול בשמיים, חולף על פני הירח
   (צללית קטנה על רקע הירח), ונוחת בעדינות בכפות של חתלתולה שיושבת בחלון ממול —
   היא מחבקת אותו בעיניים צוחקות ולבבות קטנים, והארנבונת מנופפת לה.
   בסופר: טייסת מטוסי נייר בצבעי הסקין טסה במבנה V, יחד הם מציירים בשובלים
   צבעוניים כוכב גדול בשמיים, ואז המטוסים נפתחים לציפורי נייר שמנפנפות בכנפיים
   ועפות אל הירח.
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
  function heartShape(c, x, y, r) {            // small filled heart, point down, centred on (x,y)
    c.beginPath();
    c.moveTo(x, y + r * 0.9);
    c.bezierCurveTo(x - r * 1.25, y + r * 0.05, x - r * 0.75, y - r * 1.05, x, y - r * 0.45);
    c.bezierCurveTo(x + r * 0.75, y - r * 1.05, x + r * 1.25, y + r * 0.05, x, y + r * 0.9);
    c.closePath();
  }
  var seed = 1;
  function srnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function sr(a, b) { return a + srnd() * (b - a); }

  // ─── paths: point lists resampled by arc length ───
  function resampleOpen(xs, ys, n) {
    var m = xs.length, cl = [0], i, j = 0, k;
    for (i = 1; i < m; i++) cl.push(cl[i - 1] + Math.sqrt((xs[i] - xs[i - 1]) * (xs[i] - xs[i - 1]) + (ys[i] - ys[i - 1]) * (ys[i] - ys[i - 1])));
    var tot = cl[m - 1], ox = new Float64Array(n), oy = new Float64Array(n);
    for (k = 0; k < n; k++) {
      var want = tot * k / (n - 1);
      while (j < m - 2 && cl[j + 1] < want) j++;
      var f = clamp01((want - cl[j]) / ((cl[j + 1] - cl[j]) || 1));
      ox[k] = lerp(xs[j], xs[j + 1], f); oy[k] = lerp(ys[j], ys[j + 1], f);
    }
    return { x: ox, y: oy, n: n, len: tot };
  }
  function segAt(S, f, out) {
    f = clamp01(f) * (S.n - 1);
    var i = Math.min(S.n - 2, Math.floor(f)), u = f - i;
    out[0] = lerp(S.x[i], S.x[i + 1], u); out[1] = lerp(S.y[i], S.y[i + 1], u);
    out[2] = Math.atan2(S.y[i + 1] - S.y[i], S.x[i + 1] - S.x[i]);
    return out;
  }
  function cubicPts(xs, ys, p0x, p0y, p1x, p1y, p2x, p2y, p3x, p3y, n, skipFirst) {
    for (var i = skipFirst ? 1 : 0; i <= n; i++) {
      var u = i / n, m = 1 - u;
      xs.push(m * m * m * p0x + 3 * m * m * u * p1x + 3 * m * u * u * p2x + u * u * u * p3x);
      ys.push(m * m * m * p0y + 3 * m * m * u * p1y + 3 * m * u * u * p2y + u * u * u * p3y);
    }
  }
  // rounded five-point star outline (outer radius 1), starts at the top tip, clockwise; with smoothed normals
  var STAR = (function () {
    var V = [], i, k, xs = [], ys = [], RD = 0.26;
    for (i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.48 : 1; V.push([Math.cos(a) * r, Math.sin(a) * r]); }
    for (i = 0; i < 10; i++) {
      var p = V[(i + 9) % 10], c = V[i], n = V[(i + 1) % 10], kk = i % 2 ? RD * 0.5 : RD, kn = i % 2 ? RD : RD * 0.5;
      var ax = c[0] + (p[0] - c[0]) * kk, ay = c[1] + (p[1] - c[1]) * kk, bx = c[0] + (n[0] - c[0]) * kk, by = c[1] + (n[1] - c[1]) * kk;
      for (k = 0; k < 16; k++) { var u = k / 16, m = 1 - u; xs.push(m * m * ax + 2 * m * u * c[0] + u * u * bx); ys.push(m * m * ay + 2 * m * u * c[1] + u * u * by); }
      var ex = n[0] + (c[0] - n[0]) * kn, ey = n[1] + (c[1] - n[1]) * kn;
      for (k = 0; k < 12; k++) { xs.push(lerp(bx, ex, k / 12)); ys.push(lerp(by, ey, k / 12)); }
    }
    var best = 0; for (i = 1; i < xs.length; i++) if (ys[i] < ys[best]) best = i;
    xs = xs.slice(best).concat(xs.slice(0, best)); ys = ys.slice(best).concat(ys.slice(0, best));
    xs.push(xs[0]); ys.push(ys[0]);
    var S = resampleOpen(xs, ys, 361), N = 360;
    S.nx = new Float64Array(N); S.ny = new Float64Array(N);
    for (i = 0; i < N; i++) {
      var tx = 0, ty = 0;
      for (k = -9; k <= 9; k++) { var j0 = (i + k + N) % N, j1 = (j0 + 1) % N; tx += S.x[j1] - S.x[j0]; ty += S.y[j1] - S.y[j0]; }
      var l = Math.sqrt(tx * tx + ty * ty) || 1;
      S.nx[i] = -ty / l; S.ny[i] = tx / l;          // points outward for a clockwise loop
    }
    return S;
  })();
  function starAt(u, out) {          // u in turns (wraps); out: x, y, nx, ny, heading
    u -= Math.floor(u);
    var f = u * 360, i = Math.floor(f) % 360, w = f - Math.floor(f), j = (i + 1) % 360;
    out[0] = lerp(STAR.x[i], STAR.x[j], w); out[1] = lerp(STAR.y[i], STAR.y[j], w);
    out[2] = lerp(STAR.nx[i], STAR.nx[j], w); out[3] = lerp(STAR.ny[i], STAR.ny[j], w);
    out[4] = Math.atan2(STAR.y[j] - STAR.y[i], STAR.x[j] - STAR.x[i]);
    return out;
  }

  // ─── paper plane ↔ paper bird (unit length ≈ 1, nose at +0.5): three folded panels ───
  var PL_FAR = [[0.5, 0], [-0.44, -0.37], [-0.5, -0.28]], PL_NEAR = [[0.5, 0], [-0.5, -0.28], [-0.26, 0.05]], PL_KEEL = [[0.5, 0], [-0.26, 0.05], [-0.4, 0.21]];
  // the two window friends (front view, "kitten units": head ellipse ≈ 0.315 × 0.262)
  var CHEEK = [[0.28, -0.02], [0.375, 0.05], [0.3, 0.075], [0.35, 0.135], [0.24, 0.165], [0.2, 0.1]];
  var KIT = { cat: true, fur: '#FFFFFF', furSh: '#E7DCEE', patch: '#F7A04B', patchDk: '#D9792B', line: '#4A2C3A',
              earIn: '#FFB2C7', nose: '#FF86A6', iris0: '#1E3A7A', iris1: '#5FC8FF', bib: '#FFFFFF' };
  var BUN = { cat: false, fur: '#F3ECFF', furSh: '#D3C4EE', patch: null, patchDk: null, line: '#47325E',
              earIn: '#FFB2C7', nose: '#FF86A6', iris0: '#3C1E08', iris1: '#C88A42', bib: '#FFFFFF' };

  window.SUCCESS.styles.push({
    name: 'paper-airplane',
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
      var heroCol = mixHex(primary, '#FF9CC8', 0.3);
      var SQ = [primary, accent, glow, pink, mixHex('#7CF0C8', glow, 0.25)];

      // ─── timeline (fractions of dur) ───
      var T = isSuper
        ? { wind: [0.015, 0.05], rel: 0.062, glide: [0.062, 0.145], heart: [0.145, 0.31], sweep: [0.31, 0.45], txt: 0.28,
            bwave: [0.47, 0.6], night: 0.5, hfade: [0.47, 0.56], squad: [0.47, 0.555], star: [0.555, 0.74], unfold: [0.745, 0.8], birds: [0.785, 0.985] }
        : { wind: [0.02, 0.085], rel: 0.1, glide: [0.1, 0.235], heart: [0.235, 0.475], sweep: [0.475, 0.7], txt: 0.4,
            bwave: [0.72, 0.96], night: 0.62, hfade: null, squad: null, star: null, unfold: null, birds: null };
      function ms(f) { return f * dur; }
      function prog(t, r) { return r ? clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)) : 0; }
      var tLand = ms(T.sweep[1]), tHeart = ms(T.heart[1]);
      var LAG = 0.016 * dur;                         // squadron: how far behind the leader each rank flies

      // ─── canvas, DPR-aware, re-fitted on resize; static scenery pre-rendered off-DOM ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var skyL = document.createElement('canvas'), duskL = document.createElement('canvas'), townL = document.createElement('canvas');
      var frontL = document.createElement('canvas'), framesL = document.createElement('canvas');
      var W = 0, H = 0, unit = 1, DPR = 1, s = 100, kU = 92;
      var Lx = { tw: [], chim: [], stars: [] };
      var segA = null, segH = null, segB = null, segQ = null;

      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        var top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        s = Math.min((H - top) / 4.95, W / 3.75);
        kU = 0.92 * s;
        Lx.top = top;
        // the two featured windows near the bottom corners
        Lx.ww = 1.12 * s; Lx.wh = 1.3 * s;
        Lx.sill = H - 0.8 * s; Lx.wtop = Lx.sill - Lx.wh;
        Lx.lwx = Math.max(0.8 * s, W * 0.16); Lx.rwx = W - Lx.lwx;
        Lx.eave = Lx.wtop - 0.3 * s; Lx.peak = Lx.eave - 0.78 * s;
        Lx.lx0 = Lx.lwx - 1.1 * s; Lx.lx1 = Math.min(Lx.lwx + 1.05 * s, W / 2 - 0.06 * s);
        Lx.rx0 = Math.max(Lx.rwx - 1.05 * s, W / 2 + 0.06 * s); Lx.rx1 = Lx.rwx + 1.1 * s;
        // the moon, upper right
        Lx.mr = 0.4 * s; Lx.mx = W - Math.max(0.66 * s, W * 0.17); Lx.my = top + 1.0 * s;
        // the heart in the open sky between the roofs (pushed down to just above the far town)
        var yMin = top + 0.2 * s, yMax = H - 2.2 * s;
        var hkOf = function (y1) { return Math.min(1.45 * s, (y1 - yMin) / 1.79, W * 0.3, (Lx.mx - Lx.mr - 0.3 * s) / 1.25); };
        // narrow screens: the two front houses nearly meet, so the heart has to stay above their roofs
        if (Lx.rx0 - Lx.lx1 < 1.9 * hkOf(yMax)) yMax = Math.min(yMax, Lx.peak - 0.06 * s);
        Lx.hk = hkOf(yMax);
        Lx.hx = Math.max(Lx.hk + 0.25 * s, Math.min(W / 2, Lx.mx - Lx.mr - 0.35 * s - Lx.hk));
        var hTop = Math.max(yMin, yMax - 1.79 * Lx.hk);
        Lx.hy = hTop + 0.73 * Lx.hk;                    // heart origin (curve units: y from -0.73 to 1.06)
        Lx.tipX = Lx.hx; Lx.tipY = Lx.hy + 1.0625 * Lx.hk;
        // the star (super): same patch of sky
        Lx.sR = Lx.hk * 0.93; Lx.sx = Lx.hx; Lx.sy = hTop + 0.895 * Lx.hk + 0.085 * Lx.sR;   // star centred on the heart's patch
        buildPaths();
        buildTownData();
      }

      // ─── flight paths ───
      var TMP = [0, 0, 0, 0, 0];
      function heartXY(t) { var sn = Math.sin(t); return [Lx.hx + sn * sn * sn * Lx.hk, Lx.hy - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16 * Lx.hk]; }
      function buildPaths() {
        var xs = [], ys = [], i;
        // the heart: from the bottom tip up the right side, over both lobes, back down to the tip
        for (i = 0; i <= 240; i++) { var p = heartXY(Math.PI - i / 240 * TAU); xs.push(p[0]); ys.push(p[1]); }
        segH = resampleOpen(xs, ys, 241);
        var h0 = segAt(segH, 0.015, [0, 0, 0]), h1 = segAt(segH, 0.985, [0, 0, 0]);
        var d0 = [Math.cos(h0[2]), Math.sin(h0[2])], d1 = [Math.cos(h1[2]), Math.sin(h1[2])];
        // launch glide: from the bunny's paw (at release) to the heart's tip
        var P0 = relPoint();
        var L = Math.sqrt((Lx.tipX - P0[0]) * (Lx.tipX - P0[0]) + (Lx.tipY - P0[1]) * (Lx.tipY - P0[1]));
        xs = []; ys = [];
        cubicPts(xs, ys, P0[0], P0[1], P0[0] + 0.45 * L, P0[1] - 0.12 * L, Lx.tipX - d0[0] * 0.45 * L, Lx.tipY - d0[1] * 0.45 * L, Lx.tipX, Lx.tipY, 60);
        segA = resampleOpen(xs, ys, 61);
        // sweep: dip out of the heart, swoop up across the moon, curl down into the kitten's paws
        var mr = Lx.mr, M1x = Lx.mx - mr * 1.7, M1y = Lx.my + mr * 0.9, M2x = Math.min(W - 0.22 * s, Lx.mx + mr * 1.8), M2y = Lx.my + mr * 0.3;
        var C = catchPoint();
        xs = []; ys = [];
        var dl = Math.sqrt((M1x - Lx.tipX) * (M1x - Lx.tipX) + (M1y - Lx.tipY) * (M1y - Lx.tipY));
        cubicPts(xs, ys, Lx.tipX, Lx.tipY, Lx.tipX + d1[0] * 0.5 * dl, Lx.tipY + d1[1] * 0.5 * dl, M1x - 0.5 * dl * 0.7, M1y + 0.5 * dl * 0.35, M1x, M1y, 40);
        cubicPts(xs, ys, M1x, M1y, M1x + mr * 1.3, M1y - mr * 0.65, M2x - mr * 0.2, M2y - mr * 2.4, M2x, M2y, 40, true);
        cubicPts(xs, ys, M2x, M2y, M2x + mr * 0.05, M2y + mr * 1.6, C[0] + 0.5 * s, C[1] - 0.45 * s, C[0], C[1], 40, true);
        segB = resampleOpen(xs, ys, 121);
        // squadron (super): enter from the left, join the star at its upper-left tip
        if (isSuper) {
          starAt(0.8, TMP);
          var sx = Lx.sx + TMP[0] * Lx.sR, sy = Lx.sy + TMP[1] * Lx.sR, hd = TMP[4];
          xs = []; ys = [];
          var q0x = -0.9 * s, q0y = sy + 0.35 * s, ql = sx - q0x;
          cubicPts(xs, ys, q0x, q0y, q0x + ql * 0.4, q0y, sx - Math.cos(hd) * ql * 0.35, sy - Math.sin(hd) * ql * 0.35, sx, sy, 50);
          segQ = resampleOpen(xs, ys, 51);
        }
      }

      // ─── the town: far + middle rows of houses (window rects are lit one by one at dusk) ───
      function buildTownData() {
        seed = 7;
        Lx.tw = []; Lx.chim = []; Lx.rows = [];
        for (var row = 0; row < 2; row++) {
          var x = -0.3 * s - sr(0, 0.3) * s, list = [];
          while (x < W + 0.3 * s) {
            var w = (row ? sr(0.55, 0.85) : sr(0.42, 0.7)) * s, h = (row ? sr(0.55, 0.95) : sr(0.95, 1.4)) * s;
            var base = H - (row ? 0.75 : 1.0) * s, tp = base - h, rh = sr(0.22, 0.42) * s * (row ? 1.1 : 1), kind = srnd();
            list.push({ x: x, w: w, top: tp, rh: rh, kind: kind, row: row });
            var nwx = Math.max(1, Math.floor(w / (0.22 * s))), nwy = Math.max(1, Math.floor((H - tp - 0.3 * s) / (0.32 * s)));
            for (var a = 0; a < nwx; a++) for (var b = 0; b < Math.min(nwy, 3); b++) {
              if (srnd() < 0.35) continue;
              var ww = (row ? 0.1 : 0.075) * s, wh = (row ? 0.14 : 0.1) * s;
              Lx.tw.push({ x: x + (a + 0.5) * w / nwx - ww / 2, y: tp + 0.14 * s + b * 0.3 * s, w: ww, h: wh, on: sr(0.02, 0.5), row: row, tw: sr(0, TAU) });
            }
            if (srnd() < 0.45) Lx.chim.push({ x: x + w * sr(0.62, 0.8), y: tp - rh * 0.45 - 0.12 * s, row: row, ph: sr(0, 3) });
            x += w + sr(-0.04, 0.06) * s;
          }
          Lx.rows.push(list);
        }
        Lx.chim.push({ x: (Lx.lx0 + Lx.lx1) / 2 + 0.45 * s, y: Lx.peak + 0.12 * s, row: 2, ph: 1.3 });
        Lx.chim.push({ x: (Lx.rx0 + Lx.rx1) / 2 - 0.45 * s, y: Lx.peak + 0.12 * s, row: 2, ph: 0.4 });
        Lx.stars = [];
        for (var i = 0; i < 46; i++) Lx.stars.push({ x: sr(0, W), y: sr(Lx.top + 4, H - 2.0 * s), r: sr(0.6, 1.7), on: sr(0.05, 0.7), tw: sr(0, TAU), rate: sr(2, 5), big: srnd() < 0.18 });
      }

      function buildLayers() {
        [skyL, duskL, townL, frontL, framesL].forEach(function (c) { c.width = cv.width; c.height = cv.height; c.getContext('2d').setTransform(DPR, 0, 0, DPR, 0, 0); });
        var g = skyL.getContext('2d'), i, x;
        // night sky wash (fades out at the top so it melts into the host's cover)
        var ng = g.createLinearGradient(0, Lx.top - 0.3 * s, 0, H);
        ng.addColorStop(0, hexA(glow, 0)); ng.addColorStop(0.4, hexA(mixHex('#3A3F9A', glow, 0.3), 0.14)); ng.addColorStop(1, hexA(mixHex('#3A3F9A', primary, 0.3), 0.3));
        g.fillStyle = ng; g.fillRect(0, Lx.top - 0.3 * s, W, H - Lx.top + 0.3 * s);
        // the moon: halo, disc, soft craters
        var hg = g.createRadialGradient(Lx.mx, Lx.my, Lx.mr * 0.8, Lx.mx, Lx.my, Lx.mr * 2.4);
        hg.addColorStop(0, 'rgba(255,246,214,.32)'); hg.addColorStop(1, 'rgba(255,246,214,0)');
        g.fillStyle = hg; g.beginPath(); g.arc(Lx.mx, Lx.my, Lx.mr * 2.4, 0, TAU); g.fill();
        var mg = g.createRadialGradient(Lx.mx - Lx.mr * 0.3, Lx.my - Lx.mr * 0.35, Lx.mr * 0.1, Lx.mx, Lx.my, Lx.mr);
        mg.addColorStop(0, '#FFFDF0'); mg.addColorStop(0.6, '#FFF2C4'); mg.addColorStop(1, '#F2D990');
        g.fillStyle = mg; g.beginPath(); g.arc(Lx.mx, Lx.my, Lx.mr, 0, TAU); g.fill();
        g.fillStyle = 'rgba(214,190,120,.35)';
        [[0.3, -0.2, 0.2], [-0.35, 0.25, 0.16], [0.15, 0.42, 0.11], [-0.1, -0.45, 0.09]].forEach(function (c) { g.beginPath(); g.arc(Lx.mx + c[0] * Lx.mr, Lx.my + c[1] * Lx.mr, c[2] * Lx.mr, 0, TAU); g.fill(); });
        // dusk: a warm glow above the rooftops (fades as night falls)
        var d = duskL.getContext('2d');
        var dg = d.createLinearGradient(0, Lx.top, 0, H - 0.8 * s);
        dg.addColorStop(0, hexA(primary, 0)); dg.addColorStop(0.45, hexA(mixHex(primary, '#FF8FB0', 0.4), 0.14));
        dg.addColorStop(0.8, hexA(mixHex(accent, '#FF9A70', 0.45), 0.3)); dg.addColorStop(1, hexA(accent, 0.42));
        d.fillStyle = dg; d.fillRect(0, Lx.top, W, H - Lx.top);
        // town rows
        var t = townL.getContext('2d');
        for (var row = 0; row < 2; row++) {
          var L = Lx.rows[row], wall = row ? '#3A2C66' : '#271D4C', roof = row ? '#2A1F52' : '#1E163E', rim = row ? 'rgba(220,200,255,.35)' : 'rgba(200,180,255,.22)';
          for (i = 0; i < L.length; i++) {
            var hs = L[i];
            t.fillStyle = wall; t.fillRect(hs.x, hs.top, hs.w, H - hs.top);
            t.fillStyle = roof; t.beginPath();
            if (hs.kind < 0.6) { t.moveTo(hs.x - 0.05 * s, hs.top + 0.02 * s); t.lineTo(hs.x + hs.w / 2, hs.top - hs.rh); t.lineTo(hs.x + hs.w + 0.05 * s, hs.top + 0.02 * s); }
            else if (hs.kind < 0.85) { t.moveTo(hs.x - 0.04 * s, hs.top + 0.02 * s); t.lineTo(hs.x + hs.w * 0.2, hs.top - hs.rh * 0.6); t.lineTo(hs.x + hs.w * 0.8, hs.top - hs.rh * 0.6); t.lineTo(hs.x + hs.w + 0.04 * s, hs.top + 0.02 * s); }
            else { t.moveTo(hs.x + hs.w * 0.3, hs.top); t.lineTo(hs.x + hs.w / 2, hs.top - hs.rh * 2.2); t.lineTo(hs.x + hs.w * 0.7, hs.top); t.rect(hs.x + hs.w * 0.3, hs.top - 0.01 * s, hs.w * 0.4, 0.05 * s); }
            t.closePath(); t.fill();
            t.strokeStyle = rim; t.lineWidth = Math.max(1, 0.018 * s); t.stroke();
          }
          for (i = 0; i < Lx.chim.length; i++) {
            var ch = Lx.chim[i];
            if (ch.row !== row) continue;
            t.fillStyle = roof; t.fillRect(ch.x - 0.05 * s, ch.y, 0.1 * s, 0.35 * s);
            t.fillRect(ch.x - 0.065 * s, ch.y - 0.03 * s, 0.13 * s, 0.05 * s);
          }
          // dark window panes (they light up later)
          for (i = 0; i < Lx.tw.length; i++) if (Lx.tw[i].row === row) { var tw = Lx.tw[i]; t.fillStyle = row ? '#1C1438' : '#150F2C'; t.fillRect(tw.x, tw.y, tw.w, tw.h); }
        }
        // a faint mist line between the rows
        var mist = t.createLinearGradient(0, H - 1.25 * s, 0, H - 0.6 * s);
        mist.addColorStop(0, hexA(glow, 0)); mist.addColorStop(0.5, hexA(glow, 0.07)); mist.addColorStop(1, hexA(glow, 0));
        t.fillStyle = mist; t.fillRect(0, H - 1.25 * s, W, 0.65 * s);
        buildFront(frontL.getContext('2d'), framesL.getContext('2d'));
      }

      // ── the two front houses (walls + roofs with the window cut out) and the window dressing ──
      function winPath(c, cx, grow) {
        var w = Lx.ww / 2 + grow, y0 = Lx.sill + grow * 0.3, yt = Lx.wtop + Lx.ww / 2;
        c.beginPath(); c.moveTo(cx - w, y0); c.lineTo(cx - w, yt); c.arc(cx, yt, w, Math.PI, 0); c.lineTo(cx + w, y0); c.closePath();
      }
      function buildFront(f, fr) {
        var houses = [{ x0: Lx.lx0, x1: Lx.lx1, wx: Lx.lwx, wall: mixHex('#8E5876', primary, 0.15), wallDk: '#4E2A48', roof: '#3E2250', roofLt: '#6A3C72', cur: mixHex('#FF8DB8', primary, 0.3), chimS: 1 },
                      { x0: Lx.rx0, x1: Lx.rx1, wx: Lx.rwx, wall: mixHex('#5A6AA6', glow, 0.15), wallDk: '#2C305E', roof: '#2A2858', roofLt: '#4E4C8E', cur: mixHex('#7FC8FF', glow, 0.3), chimS: -1 }];
        houses.forEach(function (hs, n) {
          var cx = (hs.x0 + hs.x1) / 2, i, k, x;
          // wall
          var wg = f.createLinearGradient(0, Lx.eave, 0, H);
          wg.addColorStop(0, hs.wallDk); wg.addColorStop(0.35, hs.wall); wg.addColorStop(1, hs.wallDk);
          f.fillStyle = wg; f.fillRect(hs.x0, Lx.eave - 0.02 * s, hs.x1 - hs.x0, H - Lx.eave + 2);
          // siding lines
          f.strokeStyle = 'rgba(0,0,0,.14)'; f.lineWidth = Math.max(1, 0.012 * s);
          for (k = 1; k < 12; k++) { var ly = Lx.eave + k * 0.16 * s; if (ly > H) break; f.beginPath(); f.moveTo(hs.x0, ly); f.lineTo(hs.x1, ly); f.stroke(); }
          f.strokeStyle = 'rgba(0,0,0,.35)'; f.lineWidth = Math.max(1.5, 0.03 * s);
          f.beginPath(); f.moveTo(hs.x0 + 0.01 * s, Lx.eave); f.lineTo(hs.x0 + 0.01 * s, H); f.moveTo(hs.x1 - 0.01 * s, Lx.eave); f.lineTo(hs.x1 - 0.01 * s, H); f.stroke();
          // chimney (behind the roof edge)
          var chx = cx + hs.chimS * 0.45 * s;
          f.fillStyle = '#5A2E3A'; f.fillRect(chx - 0.11 * s, Lx.peak - 0.05 * s, 0.22 * s, 0.6 * s);
          f.fillStyle = '#6E3A44'; f.fillRect(chx - 0.14 * s, Lx.peak - 0.1 * s, 0.28 * s, 0.08 * s);
          f.strokeStyle = 'rgba(0,0,0,.3)'; f.lineWidth = Math.max(1, 0.01 * s);
          for (k = 0; k < 4; k++) { f.beginPath(); f.moveTo(chx - 0.11 * s, Lx.peak + k * 0.1 * s + 0.05 * s); f.lineTo(chx + 0.11 * s, Lx.peak + k * 0.1 * s + 0.05 * s); f.stroke(); }
          // roof (gable) with tile scallops
          var rl = hs.x0 - 0.12 * s, rr = hs.x1 + 0.12 * s, ry = Lx.eave + 0.04 * s;
          var roofP = function () { f.beginPath(); f.moveTo(rl, ry); f.lineTo(cx, Lx.peak); f.lineTo(rr, ry); f.closePath(); };
          roofP();
          var rg = f.createLinearGradient(0, Lx.peak, 0, ry);
          rg.addColorStop(0, hs.roofLt); rg.addColorStop(1, hs.roof);
          f.fillStyle = rg; f.fill();
          f.save(); roofP(); f.clip();
          f.strokeStyle = 'rgba(0,0,0,.28)'; f.lineWidth = Math.max(1, 0.016 * s);
          for (k = 0; k < 9; k++) {
            var yy = Lx.peak + (k + 1) * 0.1 * s;
            f.beginPath();
            for (x = rl - 0.1 * s + (k % 2) * 0.07 * s; x < rr + 0.1 * s; x += 0.14 * s) { f.moveTo(x, yy); f.quadraticCurveTo(x + 0.07 * s, yy + 0.07 * s, x + 0.14 * s, yy); }
            f.stroke();
          }
          f.restore();
          f.strokeStyle = 'rgba(230,210,255,.45)'; f.lineWidth = Math.max(1.2, 0.025 * s);
          f.beginPath(); f.moveTo(rl, ry); f.lineTo(cx, Lx.peak); f.lineTo(rr, ry); f.stroke();
          f.fillStyle = '#2A1A36'; f.fillRect(rl, ry - 0.01 * s, rr - rl, 0.06 * s);
          // a little round attic window in the gable
          var aw = 0.13 * s, ay = Lx.peak + (ry - Lx.peak) * 0.62;
          if (cx > 0.2 * s && cx < W - 0.2 * s) {
            f.fillStyle = '#FFD98A'; f.beginPath(); f.arc(cx, ay, aw, 0, TAU); f.fill();
            f.strokeStyle = '#F3E3C8'; f.lineWidth = 0.04 * s; f.stroke();
            f.beginPath(); f.moveTo(cx - aw, ay); f.lineTo(cx + aw, ay); f.moveTo(cx, ay - aw); f.lineTo(cx, ay + aw); f.lineWidth = 0.025 * s; f.stroke();
          }
          // cut the window opening
          f.globalCompositeOperation = 'destination-out';
          winPath(f, hs.wx, 0); f.fill();
          f.globalCompositeOperation = 'source-over';

          // ── window dressing (in front of the friend) ──
          var w2 = Lx.ww / 2, yt = Lx.wtop + w2;
          // curtains, tied back
          for (k = -1; k <= 1; k += 2) {
            var ex = hs.wx + k * w2;
            fr.beginPath(); fr.moveTo(ex, Lx.wtop + w2 * 0.35); fr.lineTo(ex, Lx.sill);
            fr.quadraticCurveTo(ex - k * 0.08 * s, Lx.sill - 0.35 * s, ex - k * 0.05 * s, Lx.sill - 0.62 * s);
            fr.quadraticCurveTo(ex - k * 0.24 * s, Lx.sill - 0.9 * s, ex - k * 0.2 * s, Lx.wtop + w2 * 0.3);
            fr.closePath();
            var cg = fr.createLinearGradient(ex, 0, ex - k * 0.25 * s, 0);
            cg.addColorStop(0, mixHex(hs.cur, '#2A1030', 0.3)); cg.addColorStop(0.6, hs.cur); cg.addColorStop(1, mixHex(hs.cur, '#FFFFFF', 0.3));
            fr.fillStyle = cg; fr.fill(); fr.strokeStyle = mixHex(hs.cur, '#2A1030', 0.55); fr.lineWidth = 0.018 * s; fr.stroke();
            fr.strokeStyle = hexA(mixHex(hs.cur, '#2A1030', 0.5), 0.5); fr.lineWidth = 0.012 * s;
            fr.beginPath(); fr.moveTo(ex - k * 0.08 * s, Lx.wtop + w2 * 0.5); fr.quadraticCurveTo(ex - k * 0.14 * s, Lx.sill - 0.8 * s, ex - k * 0.04 * s, Lx.sill - 0.62 * s); fr.stroke();
            fr.fillStyle = '#FFD24A'; fr.beginPath(); fr.ellipse(ex - k * 0.06 * s, Lx.sill - 0.62 * s, 0.05 * s, 0.035 * s, 0, 0, TAU); fr.fill();
          }
          // frame
          winPath(fr, hs.wx, 0.04 * s);
          fr.lineWidth = 0.1 * s; fr.strokeStyle = '#3A2238'; fr.stroke();
          fr.lineWidth = 0.065 * s; fr.strokeStyle = '#F6E7CF'; fr.stroke();
          fr.strokeStyle = 'rgba(255,255,255,.6)'; fr.lineWidth = 0.015 * s;
          fr.beginPath(); fr.arc(hs.wx, yt, w2 + 0.02 * s, Math.PI * 1.1, Math.PI * 1.45); fr.stroke();
          fr.fillStyle = '#F6E7CF'; fr.strokeStyle = '#3A2238'; fr.lineWidth = 0.02 * s;
          fr.beginPath(); fr.moveTo(hs.wx - 0.07 * s, Lx.wtop - 0.06 * s); fr.lineTo(hs.wx + 0.07 * s, Lx.wtop - 0.06 * s); fr.lineTo(hs.wx + 0.05 * s, Lx.wtop + 0.06 * s); fr.lineTo(hs.wx - 0.05 * s, Lx.wtop + 0.06 * s); fr.closePath(); fr.fill(); fr.stroke();
          // sill
          var sl = hs.wx - w2 - 0.14 * s, sw = Lx.ww + 0.28 * s;
          fr.fillStyle = 'rgba(0,0,0,.3)'; fr.fillRect(sl + 0.03 * s, Lx.sill + 0.1 * s, sw - 0.06 * s, 0.05 * s);
          var sg = fr.createLinearGradient(0, Lx.sill - 0.02 * s, 0, Lx.sill + 0.1 * s);
          sg.addColorStop(0, '#FFF6E6'); sg.addColorStop(1, '#D8C2A0');
          fr.fillStyle = sg; fr.beginPath(); fr.moveTo(sl, Lx.sill - 0.02 * s); fr.lineTo(sl + sw, Lx.sill - 0.02 * s); fr.lineTo(sl + sw - 0.02 * s, Lx.sill + 0.1 * s); fr.lineTo(sl + 0.02 * s, Lx.sill + 0.1 * s); fr.closePath();
          fr.fill(); fr.strokeStyle = '#3A2238'; fr.lineWidth = 0.02 * s; fr.stroke();
          // flower box
          var by = Lx.sill + 0.15 * s, bw = Lx.ww * 0.92, bh = 0.22 * s;
          var fcol = [primary, accent, pink, glow, '#FFFFFF'];
          for (k = 0; k < 7; k++) {
            var fx = hs.wx - bw / 2 + (k + 0.5) / 7 * bw, fy = by - 0.04 * s - (k % 2) * 0.05 * s;
            fr.fillStyle = '#3E8A52'; fr.beginPath(); fr.ellipse(fx - 0.05 * s, fy + 0.05 * s, 0.06 * s, 0.025 * s, -0.5, 0, TAU); fr.ellipse(fx + 0.06 * s, fy + 0.06 * s, 0.06 * s, 0.025 * s, 0.5, 0, TAU); fr.fill();
            fr.fillStyle = fcol[(k + n * 2) % fcol.length];
            for (i = 0; i < 5; i++) { var a = i / 5 * TAU; fr.beginPath(); fr.arc(fx + Math.cos(a) * 0.035 * s, fy + Math.sin(a) * 0.035 * s, 0.03 * s, 0, TAU); fr.fill(); }
            fr.fillStyle = '#FFE36A'; fr.beginPath(); fr.arc(fx, fy, 0.022 * s, 0, TAU); fr.fill();
          }
          var bg = fr.createLinearGradient(0, by, 0, by + bh);
          bg.addColorStop(0, '#A8643C'); bg.addColorStop(1, '#6A3A22');
          fr.fillStyle = bg; fr.fillRect(hs.wx - bw / 2, by, bw, bh);
          fr.strokeStyle = '#3A1E12'; fr.lineWidth = 0.02 * s; fr.strokeRect(hs.wx - bw / 2, by, bw, bh);
          fr.fillStyle = 'rgba(255,255,255,.18)'; fr.fillRect(hs.wx - bw / 2 + 0.03 * s, by + 0.03 * s, bw - 0.06 * s, 0.03 * s);
          fr.fillStyle = hexA(n ? glow : primary, 0.85); heartShape(fr, hs.wx, by + bh * 0.55, 0.05 * s); fr.fill();
        });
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

      // sprites (off-DOM): warm glow, soft smoke
      function mkGlow(c0, c1, c2, c3) {
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, c0); gr.addColorStop(0.2, c1); gr.addColorStop(0.5, c2); gr.addColorStop(1, c3);
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
      }
      var spr = mkGlow('rgba(255,255,240,1)', 'rgba(255,240,190,.8)', 'rgba(255,220,140,.25)', 'rgba(255,220,140,0)');
      var warm = mkGlow('rgba(255,214,140,.9)', 'rgba(255,190,110,.5)', 'rgba(255,170,90,.15)', 'rgba(255,170,90,0)');
      var smoke = mkGlow('rgba(200,190,230,.5)', 'rgba(190,180,225,.4)', 'rgba(180,170,220,.15)', 'rgba(180,170,220,0)');

      // ─── the friends' poses (kitten units, origin on the sill under the window centre) ───
      var BST = { lp: [-0.2, -0.04], rp: [0.2, -0.04], tilt: 0, hy: 0, open: 1, happy: false, mouth: 0, lx: 0, ly: 0, ear: 0 };
      var KST = { lp: [-0.2, -0.04], rp: [0.2, -0.04], tilt: 0, hy: 0, open: 1, happy: false, mouth: 0, lx: 0, ly: 0, ear: 0 };
      var REST_R = [0.2, -0.04], BACK_R = [0.38, -0.98], OUT_R = [0.66, -0.66];
      function bunnyArm(t, out) {
        var q1 = prog(t, T.wind), tr = ms(T.rel);
        if (t < tr) {
          var e = easeInOut(q1);
          out[0] = lerp(REST_R[0], BACK_R[0], e); out[1] = lerp(REST_R[1], BACK_R[1], e);
          var q2 = clamp01((t - ms(T.wind[1])) / (tr - ms(T.wind[1])));
          if (q2 > 0) { var e2 = q2 * q2; out[0] = lerp(BACK_R[0], OUT_R[0], e2); out[1] = lerp(BACK_R[1], OUT_R[1], e2); }
        } else {
          var q3 = clamp01((t - tr) / 380), e3 = easeInOut(q3);
          out[0] = lerp(OUT_R[0], 0.42, e3); out[1] = lerp(OUT_R[1], -0.86, e3);
          var wq = prog(t, T.bwave);
          if (wq > 0 && wq < 1) out[0] += Math.sin(wq * Math.PI * 7) * 0.08 * Math.sin(wq * Math.PI);
        }
        return out;
      }
      function relPoint() {
        var a = bunnyArm(ms(T.rel) - 0.5, [0, 0]);
        return [Lx.lwx + (a[0] + 0.24) * kU, Lx.sill + (a[1] - 0.06) * kU];
      }
      function catchPoint() { return [Lx.rwx - 0.05 * kU, Lx.sill - 0.5 * kU]; }

      // the hero plane: position + heading at time t (out: x, y, heading, mode 0 held / 1 flying / 2 hugged)
      var PP = [0, 0, 0, 0];
      function heroPlane(t, out) {
        var tr = ms(T.rel);
        if (t < tr) {
          var a = bunnyArm(t, [0, 0]), wind = prog(t, T.wind);
          out[0] = Lx.lwx + (a[0] + 0.24) * kU; out[1] = Lx.sill + (a[1] - 0.06) * kU; out[2] = -0.35 - 0.5 * Math.sin(Math.PI * wind) * (t < ms(T.wind[1]) ? 1 : 0); out[3] = 0;
          return out;
        }
        if (t < ms(T.glide[1])) { var q = prog(t, T.glide); segAt(segA, q * (0.55 + 0.45 * q), TMP); }
        else if (t < tHeart) segAt(segH, prog(t, T.heart), TMP);
        else if (t < tLand) { var qb = prog(t, T.sweep); segAt(segB, 1 - Math.pow(1 - qb, 1.7), TMP); }
        else {
          var C = catchPoint(), hq = easeInOut(clamp01((t - tLand) / 260));
          var hx = Lx.rwx + 0.02 * kU, hy = Lx.sill - 0.36 * kU;
          segAt(segB, 1, TMP);
          out[0] = lerp(C[0], hx, hq); out[1] = lerp(C[1], hy, hq);
          out[2] = lerp(TMP[2], Math.PI + 0.62, hq); out[3] = 2;
          return out;
        }
        out[0] = TMP[0]; out[1] = TMP[1]; out[2] = TMP[2]; out[3] = 1;
        return out;
      }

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

      fit();
      window.addEventListener('resize', fit);

      // ─── drawing helpers ───
      function glowDot(img, x, y, r, a) {
        if (a <= 0 || r <= 0) return;
        ctx.globalAlpha = a > 1 ? 1 : a;
        ctx.drawImage(img, x - r, y - r, r * 2, r * 2);
        ctx.globalAlpha = 1;
      }
      // the paper plane (m = 0) unfolding into a paper bird (m = 1); flap -1..1
      var VA = [0, 0, 0, 0, 0, 0];
      function tri(A, B, m, flap) {
        for (var i = 0; i < 3; i++) { VA[i * 2] = lerp(A[i][0], B[i][0], m); VA[i * 2 + 1] = lerp(A[i][1], B[i][1], m); }
        ctx.beginPath(); ctx.moveTo(VA[0], VA[1]); ctx.lineTo(VA[2], VA[3]); ctx.lineTo(VA[4], VA[5]); ctx.closePath();
      }
      function drawPaper(x, y, ang, size, col, m, flap, doodle, upright) {
        var ca = Math.cos(ang), fy = 1;
        if (upright) { fy = Math.max(-1, Math.min(1, ca * 4)); if (Math.abs(fy) < 0.3) fy = fy < 0 ? -0.3 : 0.3; }
        var fw = flap * m;
        var B_FAR = [[0.12, -0.05], [-0.04, -0.06 - 0.5 * fw], [-0.17, -0.04]];
        var B_NEAR = [[0.08, -0.02], [-0.26, -0.02 - 0.6 * fw], [-0.2, 0.03]];
        var B_BODY = [[0.46, -0.05], [-0.48, -0.12], [-0.02, 0.17]];
        var light = mixHex(col, '#FFFFFF', 0.58), mid = mixHex(col, '#FFFFFF', 0.3), dark = mixHex(col, '#FFFFFF', 0.08), line = mixHex(col, '#24143A', 0.62);
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(size, size * fy);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.lineWidth = 0.035; ctx.strokeStyle = line;
        tri(PL_FAR, B_FAR, m, flap); ctx.fillStyle = dark; ctx.fill(); ctx.stroke();
        tri(PL_KEEL, B_BODY, m, flap); ctx.fillStyle = mid; ctx.fill(); ctx.stroke();
        tri(PL_NEAR, B_NEAR, m, flap);
        var g = ctx.createLinearGradient(0.5, 0, -0.5, -0.28);
        g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.35, light); g.addColorStop(1, mixHex(light, col, 0.25));
        ctx.fillStyle = g; ctx.fill(); ctx.stroke();
        if (m < 0.6) {
          var k = 1 - m / 0.6;
          ctx.strokeStyle = hexA(line, 0.45 * k); ctx.lineWidth = 0.018;
          ctx.beginPath(); ctx.moveTo(0.48, -0.005); ctx.lineTo(-0.46, -0.12); ctx.stroke();
          ctx.strokeStyle = 'rgba(255,255,255,' + (0.7 * k).toFixed(3) + ')';
          ctx.beginPath(); ctx.moveTo(0.46, 0.01); ctx.lineTo(-0.27, 0.04); ctx.stroke();
          if (doodle) {
            ctx.fillStyle = hexA('#FF5E9A', 0.85 * k);
            heartShape(ctx, -0.18, -0.12, 0.055); ctx.fill();
            heartShape(ctx, 0.08, -0.06, 0.04); ctx.fill();
            ctx.strokeStyle = hexA('#FF5E9A', 0.6 * k); ctx.lineWidth = 0.012;
            ctx.beginPath(); ctx.moveTo(-0.38, -0.16); ctx.quadraticCurveTo(-0.33, -0.22, -0.3, -0.15); ctx.quadraticCurveTo(-0.27, -0.08, -0.24, -0.18); ctx.stroke();
          }
        }
        if (m > 0.5) {      // bird's eye + beak tick
          ctx.fillStyle = hexA(line, (m - 0.5) * 2); ctx.beginPath(); ctx.arc(0.27, -0.02, 0.028, 0, TAU); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,' + ((m - 0.5) * 1.6).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(0.28, -0.03, 0.01, 0, TAU); ctx.fill();
        }
        ctx.restore();
      }

      // ── the friends ──
      function eye(ex, ey, rx, ry, st, side, C) {
        ctx.lineCap = 'round';
        if (st.happy) {
          ctx.strokeStyle = C.line; ctx.lineWidth = 0.034;
          ctx.beginPath(); ctx.arc(ex, ey + 0.035, 0.06, Math.PI + 0.4, TAU - 0.4); ctx.stroke();
          return;
        }
        var o = st.open;
        if (o < 0.2) {
          ctx.strokeStyle = C.line; ctx.lineWidth = 0.03;
          ctx.beginPath(); ctx.arc(ex, ey - 0.02, 0.058, 0.42, Math.PI - 0.42); ctx.stroke();
          return;
        }
        var cy = ey + ry * (1 - o) * 0.5, ryo = ry * o;
        ctx.save();
        ctx.beginPath(); ctx.ellipse(ex, cy, rx, ryo, 0, 0, TAU); ctx.clip();
        var g = ctx.createLinearGradient(0, ey - ry, 0, ey + ry);
        g.addColorStop(0, C.iris0); g.addColorStop(0.72, C.iris1); g.addColorStop(1, mixHex(C.iris1, '#FFFFFF', 0.45));
        ctx.fillStyle = g; ctx.fillRect(ex - rx, cy - ryo, rx * 2, ryo * 2);
        var lx = st.lx * 0.018, ly = st.ly * 0.016;
        ctx.fillStyle = '#140C1E'; ctx.beginPath(); ctx.ellipse(ex + lx, ey + ly + 0.004, rx * 0.54, ry * 0.66, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(ex + rx * 0.28 + lx, ey - ry * 0.34 + ly, rx * 0.44, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(ex - rx * 0.34 + lx, ey + ry * 0.32 + ly, rx * 0.19, 0, TAU); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = C.line; ctx.lineWidth = 0.024;
        ctx.beginPath(); ctx.ellipse(ex, cy, rx, ryo, 0, 0, TAU); ctx.stroke();
        ctx.lineWidth = 0.018;
        var ox0 = ex + side * rx * 0.8, oy0 = cy - ryo * 0.55;
        ctx.beginPath(); ctx.moveTo(ox0, oy0); ctx.lineTo(ox0 + side * 0.042, oy0 - 0.034);
        ctx.moveTo(ex + side * rx * 0.97, cy - ryo * 0.18); ctx.lineTo(ex + side * rx * 0.97 + side * 0.048, cy - ryo * 0.18 - 0.012);
        ctx.stroke();
      }
      var EP = [];
      for (var ep0 = 0; ep0 <= 25; ep0++) EP.push([0, 0]);
      function bunnyEar(bx, by, ang, len, bend, wid, fill, inner, line) {
        // a long ear built along a bending centre-line
        var i, n = 12, dx = Math.sin(ang), dy = -Math.cos(ang);
        var cxp = bx + dx * len * 0.55, cyp = by + dy * len * 0.55;
        var ta = ang + bend, tx = cxp + Math.sin(ta) * len * 0.5, ty = cyp - Math.cos(ta) * len * 0.5;
        function side(sg, k) {
          for (i = 0; i <= n; i++) {
            var u = i / n, m = 1 - u;
            var px = m * m * bx + 2 * m * u * cxp + u * u * tx, py = m * m * by + 2 * m * u * cyp + u * u * ty;
            var gx = 2 * m * (cxp - bx) + 2 * u * (tx - cxp), gy = 2 * m * (cyp - by) + 2 * u * (ty - cyp), gl = Math.sqrt(gx * gx + gy * gy) || 1;
            var w = wid * k * Math.sin(Math.PI * (0.12 + 0.88 * u)) * (u < 0.15 ? 0.85 : 1);
            EP[sg > 0 ? i : 2 * n + 1 - i][0] = px - gy / gl * w * sg; EP[sg > 0 ? i : 2 * n + 1 - i][1] = py + gx / gl * w * sg;
          }
        }
        for (var pass = 0; pass < 2; pass++) {
          var k = pass ? 0.55 : 1;
          side(1, k); side(-1, k);
          ctx.beginPath(); ctx.moveTo(EP[0][0], EP[0][1]);
          for (i = 1; i <= 2 * n + 1; i++) ctx.lineTo(EP[i][0], EP[i][1]);
          ctx.closePath();
          if (pass) { ctx.fillStyle = inner; ctx.fill(); }
          else { ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 0.03; ctx.strokeStyle = line; ctx.stroke(); }
        }
      }
      function head(C, st, bow) {
        var sd, i;
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        if (C.cat) {
          for (sd = -1; sd <= 1; sd += 2) {
            ctx.save(); ctx.translate(sd * 0.19, -0.14); ctx.rotate(sd * (0.32 + st.ear));
            var w = 0.125;
            ctx.beginPath(); ctx.moveTo(-w, 0.06); ctx.quadraticCurveTo(-w * 0.55, -0.16, -0.01, -0.27);
            ctx.quadraticCurveTo(0.01, -0.285, 0.025, -0.265); ctx.quadraticCurveTo(w * 0.6, -0.15, w, 0.06); ctx.closePath();
            ctx.fillStyle = sd > 0 ? C.patch : C.fur; ctx.fill(); ctx.lineWidth = 0.03; ctx.strokeStyle = C.line; ctx.stroke();
            ctx.beginPath(); ctx.moveTo(-w * 0.55, 0.03); ctx.quadraticCurveTo(-w * 0.3, -0.11, 0.004, -0.19); ctx.quadraticCurveTo(w * 0.32, -0.1, w * 0.55, 0.03); ctx.closePath();
            ctx.fillStyle = C.earIn; ctx.fill();
            ctx.restore();
          }
        } else {
          bunnyEar(-0.11, -0.18, -0.16 - st.ear * 0.5, 0.56, -0.12, 0.1, C.fur, C.earIn, C.line);
          bunnyEar(0.11, -0.18, 0.24 + st.ear, 0.54, 0.75 + st.ear, 0.1, C.fur, C.earIn, C.line);
        }
        function hp() {
          ctx.beginPath();
          if (C.cat) {
            ctx.ellipse(0, 0, 0.315, 0.262, 0, 0, TAU);
            for (var q = -1; q <= 1; q += 2) {
              for (var m = 0; m < 6; m++) { var f = CHEEK[q > 0 ? m : 5 - m]; if (m) ctx.lineTo(q * f[0], f[1]); else ctx.moveTo(q * f[0], f[1]); }
              ctx.closePath();
            }
          } else {
            ctx.ellipse(0, -0.01, 0.3, 0.265, 0, 0, TAU);
            ctx.moveTo(-0.1, 0.1); ctx.ellipse(-0.17, 0.1, 0.15, 0.12, 0, 0, TAU);
            ctx.moveTo(0.32, 0.1); ctx.ellipse(0.17, 0.1, 0.15, 0.12, 0, 0, TAU);
          }
        }
        hp(); ctx.lineWidth = 0.06; ctx.strokeStyle = C.line; ctx.stroke();
        var hg = ctx.createRadialGradient(-0.08, -0.1, 0.02, 0, 0.02, 0.36);
        hg.addColorStop(0, '#FFFFFF'); hg.addColorStop(0.6, C.fur); hg.addColorStop(1, C.furSh);
        hp(); ctx.fillStyle = hg; ctx.fill();
        if (C.patch) {
          ctx.save(); hp(); ctx.clip();
          ctx.fillStyle = C.patch; ctx.beginPath(); ctx.ellipse(0.2, -0.17, 0.19, 0.14, 0.45, 0, TAU); ctx.fill();
          ctx.fillStyle = hexA(C.patchDk, 0.35); ctx.beginPath(); ctx.ellipse(0.25, -0.13, 0.11, 0.06, 0.45, 0, TAU); ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(-0.1, -0.16, 0.07, 0.03, -0.3, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,120,165,.55)';
        ctx.beginPath(); ctx.ellipse(-0.2, 0.085, 0.056, 0.03, 0, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.ellipse(0.2, 0.085, 0.056, 0.03, 0, 0, TAU); ctx.fill();
        eye(-0.125, -0.005, 0.075, 0.09, st, -1, C);
        eye(0.125, -0.005, 0.075, 0.09, st, 1, C);
        // nose + mouth
        ctx.beginPath(); ctx.moveTo(-0.032, 0.068); ctx.lineTo(0.032, 0.068); ctx.quadraticCurveTo(0.03, 0.082, 0, 0.098); ctx.quadraticCurveTo(-0.03, 0.082, -0.032, 0.068); ctx.closePath();
        ctx.fillStyle = C.nose; ctx.fill(); ctx.lineWidth = 0.014; ctx.strokeStyle = C.line; ctx.stroke();
        ctx.strokeStyle = C.line; ctx.lineWidth = 0.018;
        if (st.mouth) {
          ctx.beginPath(); ctx.moveTo(-0.065, 0.115);
          ctx.quadraticCurveTo(0, 0.25, 0.065, 0.115); ctx.quadraticCurveTo(0, 0.135, -0.065, 0.115); ctx.closePath();
          ctx.fillStyle = '#7A2446'; ctx.fill();
          ctx.save(); ctx.clip(); ctx.fillStyle = '#FF8DAE'; ctx.beginPath(); ctx.ellipse(0, 0.21, 0.045, 0.035, 0, 0, TAU); ctx.fill(); ctx.restore();
          ctx.stroke();
          if (!C.cat) { ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-0.028, 0.12, 0.026, 0.03); ctx.fillRect(0.002, 0.12, 0.026, 0.03); }
          ctx.beginPath(); ctx.moveTo(0, 0.098); ctx.lineTo(0, 0.12); ctx.stroke();
        } else {
          ctx.beginPath(); ctx.moveTo(0, 0.098); ctx.lineTo(0, 0.115);
          ctx.moveTo(-0.06, 0.105); ctx.quadraticCurveTo(-0.03, 0.15, 0, 0.115); ctx.quadraticCurveTo(0.03, 0.15, 0.06, 0.105); ctx.stroke();
        }
        ctx.strokeStyle = hexA(C.line, 0.45); ctx.lineWidth = 0.01;
        ctx.beginPath();
        for (sd = -1; sd <= 1; sd += 2) for (i = 0; i < 2; i++) {
          var wx = sd * 0.13, wy = 0.09 + i * 0.025;
          ctx.moveTo(wx, wy); ctx.quadraticCurveTo(wx + sd * 0.1, wy - 0.02 + i * 0.015, wx + sd * (C.cat ? 0.24 : 0.18), wy - 0.035 + i * 0.04);
        }
        ctx.stroke();
        if (bow) {      // a ribbon bow on the kitten, a little flower on the bunny
          if (C.cat) ribbon(bow, -0.2, -0.24, -0.45, 1.15);
          else flower(-0.2, -0.22, bow);
        }
      }
      function ribbon(col, x, y, ang, sc) {
        var dk = mixHex(col, '#3E0B26', 0.5), lt = mixHex(col, '#FFFFFF', 0.5);
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(sc, sc);
        ctx.lineWidth = 0.02; ctx.strokeStyle = '#4A2440';
        for (var k = -1; k <= 1; k += 2) {
          ctx.beginPath(); ctx.moveTo(0, 0);
          ctx.bezierCurveTo(k * 0.05, -0.085, k * 0.135, -0.07, k * 0.125, 0.0);
          ctx.bezierCurveTo(k * 0.12, 0.065, k * 0.045, 0.05, 0, 0);
          var g = ctx.createLinearGradient(0, -0.08, 0, 0.08); g.addColorStop(0, lt); g.addColorStop(0.5, col); g.addColorStop(1, dk);
          ctx.fillStyle = g; ctx.fill(); ctx.stroke();
        }
        ctx.beginPath(); ctx.ellipse(0, 0, 0.033, 0.03, 0, 0, TAU); ctx.fillStyle = col; ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      function flower(x, y, col) {
        ctx.fillStyle = col; ctx.strokeStyle = mixHex(col, '#3A1030', 0.55); ctx.lineWidth = 0.014;
        for (var k = 0; k < 5; k++) { var a = k / 5 * TAU - 0.3; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 0.05, y + Math.sin(a) * 0.05, 0.042, 0, TAU); ctx.fill(); ctx.stroke(); }
        ctx.fillStyle = '#FFE36A'; ctx.beginPath(); ctx.arc(x, y, 0.032, 0, TAU); ctx.fill(); ctx.stroke();
      }
      function body(C) {
        ctx.beginPath(); ctx.ellipse(0, -0.12, 0.34, 0.42, 0, 0, TAU);
        ctx.lineWidth = 0.06; ctx.strokeStyle = C.line; ctx.stroke();
        var g = ctx.createLinearGradient(0, -0.54, 0, 0.1);
        g.addColorStop(0, C.fur); g.addColorStop(1, C.furSh);
        ctx.fillStyle = g; ctx.fill();
        ctx.fillStyle = C.bib; ctx.beginPath(); ctx.ellipse(0, -0.26, 0.17, 0.2, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = hexA(C.line, 0.3); ctx.lineWidth = 0.014;
        ctx.beginPath(); ctx.moveTo(-0.05, -0.42); ctx.lineTo(-0.02, -0.38); ctx.lineTo(0.01, -0.42); ctx.lineTo(0.04, -0.38); ctx.stroke();
      }
      function arm(C, sx, sy, px, py) {
        ctx.lineCap = 'round';
        ctx.strokeStyle = C.line; ctx.lineWidth = 0.15; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(px, py); ctx.stroke();
        ctx.strokeStyle = C.fur; ctx.lineWidth = 0.1; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(px, py, 0.085, 0.072, 0, 0, TAU);
        ctx.fillStyle = C.fur; ctx.fill(); ctx.lineWidth = 0.026; ctx.strokeStyle = C.line; ctx.stroke();
        ctx.strokeStyle = hexA(C.line, 0.5); ctx.lineWidth = 0.012;
        ctx.beginPath(); ctx.moveTo(px - 0.025, py + 0.01); ctx.lineTo(px - 0.025, py + 0.055); ctx.moveTo(px + 0.025, py + 0.01); ctx.lineTo(px + 0.025, py + 0.055); ctx.stroke();
      }
      function friend(C, st, wx, bow, phase) {
        // phase 0: body + head (inside the window), phase 1: arms + paws (over the sill)
        ctx.save(); ctx.translate(wx, Lx.sill); ctx.scale(kU, kU);
        if (phase === 0) {
          body(C);
          ctx.save(); ctx.translate(0, -0.7 + st.hy); ctx.rotate(st.tilt); head(C, st, bow); ctx.restore();
        } else {
          arm(C, -0.24, -0.36, st.lp[0], st.lp[1]);
          arm(C, 0.24, -0.36, st.rp[0], st.rp[1]);
        }
        ctx.restore();
      }
      function lookAt(st, wx, x, y) {
        var dx = x - wx, dy = y - (Lx.sill - 0.7 * kU), l = Math.sqrt(dx * dx + dy * dy) || 1;
        st.lx = dx / l; st.ly = dy / l;
      }

      // ─── particles (fixed pools) ───
      var sparks = [];
      for (var sp0 = 0; sp0 < 26; sp0++) sparks.push({ u: Math.random(), r: rnd(0.04, 0.09), ph: rnd(0, TAU), rate: rnd(3, 6) });
      var hugHearts = [];
      for (var hh0 = 0; hh0 < 5; hh0++) hugHearts.push({ dx: rnd(-0.35, 0.35), dl: hh0 * 130, r: rnd(0.06, 0.1), sw: rnd(0, TAU) });
      var breeze = [];
      for (var br0 = 0; br0 < 3; br0++) breeze.push({ dy: (br0 - 1) * 0.22, dl: br0 * 60, len: rnd(0.9, 1.3) });

      // contrail along a path, from f0 to f1 (fractions), with a glow + a bright core
      function trail(S, f0, f1, col, a, wide) {
        if (f1 <= f0 || a <= 0) return;
        var i0 = Math.floor(f0 * (S.n - 1)), i1 = Math.ceil(f1 * (S.n - 1));
        segAt(S, f1, TMP);
        ctx.beginPath(); ctx.moveTo(S.x[i0], S.y[i0]);
        for (var i = i0 + 1; i < i1; i++) ctx.lineTo(S.x[i], S.y[i]);
        ctx.lineTo(TMP[0], TMP[1]);
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.strokeStyle = hexA(col, 0.26 * a); ctx.lineWidth = wide; ctx.stroke();
        ctx.strokeStyle = hexA(col, 0.5 * a); ctx.lineWidth = wide * 0.5; ctx.stroke();
        ctx.strokeStyle = hexA(mixHex(col, '#FFFFFF', 0.6), 0.9 * a); ctx.lineWidth = Math.max(1.5, wide * 0.22); ctx.stroke();
      }
      // a short fading wake behind the plane (last `back` of the path)
      function wake(S, f, back, col) {
        for (var k = 0; k < 8; k++) {
          var fa = f - back * k / 8, fb = f - back * (k + 1) / 8;
          if (fa <= 0) break;
          segAt(S, Math.max(0, fb), TMP); var x0 = TMP[0], y0 = TMP[1];
          segAt(S, fa, TMP);
          ctx.strokeStyle = hexA(col, 0.55 * (1 - k / 8)); ctx.lineWidth = (2.4 - k * 0.22) * unit + 1;
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(TMP[0], TMP[1]); ctx.stroke();
        }
      }
      // squadron plane k (−2..2) at time t: position on the approach / star, heading; out: x, y, ang, starU (−1 = approach)
      var SQP = [0, 0, 0, 0];
      var TS0 = 0, TS1 = 0;
      function squadPlane(k, t, out) {
        var tau = t - Math.abs(k) * LAG, off = k * 0.1 * s;
        var tA0 = ms(T.squad[0]), tA1 = ms(T.squad[1]);
        TS0 = tA1; TS1 = ms(T.star[1]);
        if (tau < tA1) {
          var q = clamp01((tau - tA0) / (tA1 - tA0));
          segAt(segQ, q, TMP);
          var nx = -Math.sin(TMP[2]), ny = Math.cos(TMP[2]);
          out[0] = TMP[0] - nx * off; out[1] = TMP[1] - ny * off; out[2] = TMP[2]; out[3] = -1;
          return out;
        }
        var u = 0.8 + clamp01((tau - TS0) / (TS1 - TS0)) + Math.max(0, tau - TS1) / (TS1 - TS0) * 0.35;
        starAt(u, TMP);
        out[0] = Lx.sx + TMP[0] * Lx.sR + TMP[2] * off; out[1] = Lx.sy + TMP[1] * Lx.sR + TMP[3] * off; out[2] = TMP[4]; out[3] = u;
        return out;
      }
      var SQ_SIZE = 0.5;
      var BANG = [-2.75, -1.25, -2.05, -0.55, 0.25];   // where each paper bird flutters to, around the moon
      var BORD = [0, 3, 1, 4, 2];                      // and in which order they take off

      var raf = 0, killed = false, t0 = performance.now();
      var HP = [0, 0, 0, 0], AP = [0, 0];

      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280);
        cv.style.opacity = Math.min(clamp01(t / 220), gFade).toFixed(3);
        ctx.clearRect(0, 0, W, H);
        var i, k, q;
        var night = smooth(t / ms(T.night));
        heroPlane(t, HP);

        // 1. sky: night wash + moon, dusk glow fading, stars coming out
        ctx.drawImage(skyL, 0, 0, W, H);
        ctx.globalAlpha = 1 - 0.62 * night; ctx.drawImage(duskL, 0, 0, W, H); ctx.globalAlpha = 1;
        for (i = 0; i < Lx.stars.length; i++) {
          var S0 = Lx.stars[i], sa = clamp01((night - S0.on) * 3) * (0.55 + 0.45 * Math.sin(t / 1000 * S0.rate + S0.tw));
          if (sa <= 0) continue;
          ctx.fillStyle = 'rgba(255,250,235,' + (0.85 * sa).toFixed(3) + ')';
          if (S0.big) { sparkPath(ctx, S0.x, S0.y, S0.r * 2.6 * Math.max(0.8, unit)); ctx.fill(); }
          else { ctx.beginPath(); ctx.arc(S0.x, S0.y, S0.r * 0.8, 0, TAU); ctx.fill(); }
        }
        ctx.globalCompositeOperation = 'lighter';
        glowDot(spr, Lx.mx, Lx.my, Lx.mr * 2.6, 0.18 + 0.2 * night);
        ctx.globalCompositeOperation = 'source-over';

        // 2. the town: rows of roofs, windows lighting up, chimney smoke
        ctx.drawImage(townL, 0, 0, W, H);
        for (i = 0; i < Lx.tw.length; i++) {
          var Wn = Lx.tw[i], wa = clamp01((t / dur - Wn.on * (T.night / 0.62)) * 8);
          if (wa <= 0) continue;
          ctx.fillStyle = 'rgba(255,' + (Wn.row ? 206 : 190) + ',120,' + (wa * (0.75 + 0.12 * Math.sin(t * 0.003 + Wn.tw))).toFixed(3) + ')';
          ctx.fillRect(Wn.x, Wn.y, Wn.w, Wn.h);
        }
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < Lx.tw.length; i++) {
          var Wm = Lx.tw[i], wb = clamp01((t / dur - Wm.on * (T.night / 0.62)) * 8);
          if (wb > 0 && Wm.row) glowDot(warm, Wm.x + Wm.w / 2, Wm.y + Wm.h / 2, 0.16 * s, 0.25 * wb);
        }
        ctx.globalCompositeOperation = 'source-over';
        for (i = 0; i < Lx.chim.length; i++) {
          var Ch = Lx.chim[i];
          if (Ch.row === 2) continue;
          for (k = 0; k < 5; k++) {
            var age = ((t / 1000 * 0.45 + k / 5 + Ch.ph) % 1);
            glowDot(smoke, Ch.x + age * 0.35 * s + Math.sin(age * 5 + Ch.ph) * 0.05 * s, Ch.y - age * 0.7 * s, (0.08 + 0.18 * age) * s, 0.5 * (1 - age) * Math.min(1, age * 5));
          }
        }

        // 3. the heart contrail (and the squadron's star ribbon, super): light drawn over the far town
        var hfade = T.hfade ? 1 - prog(t, T.hfade) : 1;
        if (t > ms(T.heart[0]) && hfade > 0) {
          var hq = prog(t, T.heart), hd = clamp01((t - tHeart) / 400);
          var beat = hd > 0 ? 0.75 + 0.25 * Math.sin((t - tHeart) * 0.008) : 1;
          ctx.globalCompositeOperation = 'lighter';
          if (hd > 0) {
            ctx.beginPath();
            for (i = 0; i < segH.n; i += 3) { if (i) ctx.lineTo(segH.x[i], segH.y[i]); else ctx.moveTo(segH.x[i], segH.y[i]); }
            ctx.closePath(); ctx.fillStyle = hexA(pink, 0.08 * hd * hfade); ctx.fill();
          }
          trail(segH, 0, hq, pink, hfade * beat, (0.16 + 0.06 * hd) * s);
          ctx.globalCompositeOperation = 'source-over';
          if (hd > 0) {      // glitter along the finished heart
            ctx.globalCompositeOperation = 'lighter';
            for (i = 0; i < sparks.length; i++) {
              var P = sparks[i], tw = Math.sin(t / 1000 * P.rate + P.ph);
              if (tw < 0.25) continue;
              segAt(segH, P.u, TMP);
              ctx.fillStyle = hexA(i % 3 ? '#FFFFFF' : accent, hd * hfade * (tw - 0.25) * 1.3);
              sparkPath(ctx, TMP[0] + Math.sin(P.ph) * 0.12 * s, TMP[1] + Math.cos(P.ph) * 0.12 * s, P.r * s * tw); ctx.fill();
            }
            ctx.globalCompositeOperation = 'source-over';
          }
        }
        if (T.star && t > ms(T.squad[1])) {
          var sd = clamp01((t - ms(T.star[1]) - 4 * LAG) / 400);
          ctx.globalCompositeOperation = 'lighter';
          for (k = -2; k <= 2; k++) {
            var tau = t - Math.abs(k) * LAG, uEnd = 0.8 + clamp01((tau - ms(T.squad[1])) / (ms(T.star[1]) - ms(T.squad[1])));
            if (uEnd <= 0.8) continue;
            var off = k * 0.1 * s, col = SQ[k + 2];
            ctx.beginPath();
            for (var u = 0.8; u < uEnd; u += 1 / 240) { starAt(u, TMP); var px = Lx.sx + TMP[0] * Lx.sR + TMP[2] * off, py = Lx.sy + TMP[1] * Lx.sR + TMP[3] * off; if (u === 0.8) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
            starAt(uEnd, TMP); ctx.lineTo(Lx.sx + TMP[0] * Lx.sR + TMP[2] * off, Lx.sy + TMP[1] * Lx.sR + TMP[3] * off);
            ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            ctx.strokeStyle = hexA(col, 0.3); ctx.lineWidth = 0.13 * s; ctx.stroke();
            ctx.strokeStyle = hexA(mixHex(col, '#FFFFFF', 0.35), 0.95); ctx.lineWidth = 0.05 * s; ctx.stroke();
          }
          if (sd > 0) {
            ctx.beginPath();
            for (i = 0; i <= 120; i++) { starAt(i / 120, TMP); var qx = Lx.sx + TMP[0] * Lx.sR, qy = Lx.sy + TMP[1] * Lx.sR; if (i) ctx.lineTo(qx, qy); else ctx.moveTo(qx, qy); }
            ctx.closePath(); ctx.fillStyle = hexA(accent, 0.1 * sd * (0.8 + 0.2 * Math.sin(t * 0.008))); ctx.fill();
            for (i = 0; i < 10; i++) {
              var tw2 = Math.sin(t * 0.006 + i * 2.3);
              if (tw2 < 0.3) continue;
              starAt(i / 10 + 0.05, TMP);
              ctx.fillStyle = hexA(i % 2 ? '#FFFFFF' : accent, sd * (tw2 - 0.3) * 1.3);
              sparkPath(ctx, Lx.sx + TMP[0] * Lx.sR * 1.18, Lx.sy + TMP[1] * Lx.sR * 1.18, 0.11 * s * tw2); ctx.fill();
            }
          }
          ctx.globalCompositeOperation = 'source-over';
        }

        // 4. the front houses, lit windows and the two friends
        ctx.drawImage(frontL, 0, 0, W, H);
        var wins = [Lx.lwx, Lx.rwx];
        for (k = 0; k < 2; k++) {
          ctx.save(); winPath(ctx, wins[k], 0); ctx.clip();
          var ig = ctx.createRadialGradient(wins[k], Lx.wtop + Lx.wh * 0.35, 0.05 * s, wins[k], Lx.wtop + Lx.wh * 0.5, Lx.wh * 0.85);
          ig.addColorStop(0, '#FFF1C8'); ig.addColorStop(0.55, '#FFCB78'); ig.addColorStop(1, '#D9834A');
          ctx.fillStyle = ig; ctx.fillRect(wins[k] - Lx.ww, Lx.wtop - 0.1 * s, Lx.ww * 2, Lx.wh + 0.2 * s);
          // a little framed picture + lamp glow behind the friend
          ctx.fillStyle = 'rgba(160,80,40,.35)'; ctx.fillRect(wins[k] + (k ? -0.42 : 0.26) * s, Lx.wtop + 0.45 * s, 0.16 * s, 0.13 * s);
          ctx.fillStyle = hexA(k ? glow : pink, 0.6); heartShape(ctx, wins[k] + (k ? -0.34 : 0.34) * s, Lx.wtop + 0.515 * s, 0.035 * s); ctx.fill();
          if (k === 0) {        // the bunny
            var ba = bunnyArm(t, BST.rp);
            var thrown = t > ms(T.rel);
            BST.happy = (t > ms(T.rel) + 120 && t < ms(T.rel) + 650) || (t > tLand + 100);
            BST.mouth = thrown ? 1 : 0;
            BST.tilt = -0.06 + 0.06 * Math.sin(t * 0.003) + (t < ms(T.rel) ? 0.1 * prog(t, T.wind) : 0);
            BST.hy = 0; BST.ear = 0.08 * Math.sin(t * 0.004);
            lookAt(BST, wins[0], HP[0], HP[1]);
            var bq = ((t + 400) % 2600) / 170; BST.open = bq > 0 && bq < 1 ? Math.abs(Math.cos(bq * Math.PI)) : 1;
            BST.lp[0] = -0.2; BST.lp[1] = -0.04;
            friend(BUN, BST, wins[0], accent, 0);
          } else {              // the kitten
            var landed = t >= tLand, reach = clamp01((t - tLand + 0.07 * dur) / (0.07 * dur));
            KST.happy = landed && t > tLand + 150;
            KST.mouth = landed ? 1 : reach > 0.2 ? 1 : 0;
            if (!landed) { lookAt(KST, wins[1], HP[0], HP[1]); KST.tilt = 0.05 * Math.sin(t * 0.0025) - 0.12 * KST.lx * reach; KST.hy = 0; }
            else {
              var sq = (t - tLand) / 1000;
              KST.tilt = -0.14 + 0.06 * Math.sin(t * 0.006); KST.hy = 0.02 * Math.exp(-4 * sq) * Math.sin(sq * 20); KST.lx = 0; KST.ly = 0.3;
            }
            KST.ear = landed ? 0.12 * Math.exp(-3 * (t - tLand) / 1000) * Math.sin((t - tLand) * 0.02) : 0.05 * Math.sin(t * 0.004);
            var kb = ((t + 1300) % 2900) / 170; KST.open = kb > 0 && kb < 1 ? Math.abs(Math.cos(kb * Math.PI)) : 1;
            if (!landed) {
              var e = easeOut(reach);
              KST.lp[0] = lerp(-0.2, -0.16, e); KST.lp[1] = lerp(-0.04, -0.58, e);
              KST.rp[0] = lerp(0.2, 0.2, e); KST.rp[1] = lerp(-0.04, -0.66, e);
            } else {
              var hgq = easeOutBack(clamp01((t - tLand) / 280));
              KST.lp[0] = lerp(-0.16, -0.17, hgq); KST.lp[1] = lerp(-0.58, -0.34, hgq);
              KST.rp[0] = lerp(0.2, 0.16, hgq); KST.rp[1] = lerp(-0.66, -0.46, hgq);
            }
            friend(KIT, KST, wins[1], pink, 0);
          }
          ctx.restore();
        }
        ctx.drawImage(framesL, 0, 0, W, H);
        // held plane (bunny before the throw, kitten after the catch), then arms + paws over the sill
        if (HP[3] === 0) drawPaper(HP[0], HP[1], HP[2], 0.6 * s, heroCol, 0, 0, true, true);
        friend(BUN, BST, wins[0], accent, 1);
        if (HP[3] === 2) drawPaper(HP[0], HP[1], HP[2], 0.6 * s, heroCol, 0, 0, true, true);
        friend(KIT, KST, wins[1], pink, 1);
        if (HP[3] === 2) {      // the paw that holds it goes over the plane
          ctx.save(); ctx.translate(wins[1], Lx.sill); ctx.scale(kU, kU); arm(KIT, 0.24, -0.36, KST.rp[0], KST.rp[1]); ctx.restore();
        }
        // window light spilling onto the walls
        ctx.globalCompositeOperation = 'lighter';
        for (k = 0; k < 2; k++) glowDot(warm, wins[k], Lx.wtop + Lx.wh * 0.55, Lx.ww * 1.15, 0.22 + 0.12 * night);
        ctx.globalCompositeOperation = 'source-over';
        for (i = 0; i < Lx.chim.length; i++) {
          var Cf = Lx.chim[i];
          if (Cf.row !== 2) continue;
          for (k = 0; k < 6; k++) {
            var ag = ((t / 1000 * 0.4 + k / 6 + Cf.ph) % 1);
            glowDot(smoke, Cf.x + ag * 0.45 * s + Math.sin(ag * 5 + Cf.ph) * 0.06 * s, Cf.y - 0.15 * s - ag * 0.85 * s, (0.1 + 0.22 * ag) * s, 0.55 * (1 - ag) * Math.min(1, ag * 5));
          }
        }

        // 5. the hero plane in flight: a breeze at the launch, a little wake behind it
        var tr = ms(T.rel);
        if (t > tr - 120 && t < tr + 500) {
          ctx.lineCap = 'round';
          for (k = 0; k < breeze.length; k++) {
            var bq2 = (t - tr + 120 - breeze[k].dl) / 520;
            if (bq2 <= 0 || bq2 >= 1) continue;
            var bx = Lx.lwx + 0.35 * s + bq2 * 1.0 * s, by = Lx.sill - 0.75 * s + breeze[k].dy * s - bq2 * 0.3 * s, bl = breeze[k].len * 0.35 * s;
            ctx.strokeStyle = 'rgba(235,245,255,' + (0.6 * Math.sin(bq2 * Math.PI)).toFixed(3) + ')'; ctx.lineWidth = 0.025 * s;
            ctx.beginPath(); ctx.moveTo(bx - bl, by + 0.05 * s); ctx.quadraticCurveTo(bx - bl * 0.3, by - 0.06 * s, bx + bl * 0.2, by);
            ctx.arc(bx + bl * 0.2, by - 0.06 * s, 0.06 * s, Math.PI / 2, -Math.PI * 0.9, true); ctx.stroke();
          }
        }
        if (HP[3] === 1) {
          ctx.globalCompositeOperation = 'lighter';
          if (t < ms(T.glide[1])) { q = prog(t, T.glide); wake(segA, q * (0.55 + 0.45 * q), 0.25, '#FFFFFF'); }
          else if (t >= tHeart) { var qb2 = prog(t, T.sweep); wake(segB, 1 - Math.pow(1 - qb2, 1.7), 0.12, accent); }
          glowDot(spr, HP[0], HP[1], 0.45 * s, 0.35);
          ctx.globalCompositeOperation = 'source-over';
          var inHeart = t >= ms(T.heart[0]) && t < tHeart;
          var big = Math.min(clamp01((t - tr) / 350), clamp01((tLand - t) / 350));
          drawPaper(HP[0], HP[1], HP[2] + Math.sin(t * 0.012) * 0.06, (0.6 + 0.14 * big) * s, heroCol, 0, 0, true, !inHeart);
        }
        // hearts popping up from the hug
        if (t > tLand) {
          for (k = 0; k < hugHearts.length; k++) {
            var Hh = hugHearts[k], hq2 = (t - tLand - 120 - Hh.dl) / 1100;
            if (hq2 <= 0 || hq2 >= 1) continue;
            var hx = Lx.rwx + Hh.dx * s + Math.sin(hq2 * 6 + Hh.sw) * 0.08 * s, hy = Lx.wtop + 0.1 * s - hq2 * 0.9 * s;
            ctx.globalAlpha = Math.min(1, (1 - hq2) * 2.5);
            heartShape(ctx, hx, hy, Hh.r * s * easeOutBack(clamp01(hq2 * 4)));
            ctx.fillStyle = k % 2 ? '#FF6FA6' : pink; ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1; ctx.stroke();
            ctx.globalAlpha = 1;
          }
        }

        // 6. super: the squadron → star → paper birds flying off to the moon
        if (T.squad && t > ms(T.squad[0])) {
          var unf = prog(t, T.unfold), bq3 = prog(t, T.birds);
          for (k = 2; k >= -2; k--) {
            squadPlane(k, t, SQP);
            var x = SQP[0], y = SQP[1], ang = SQP[2], m = 0, flap = 0, sz = SQ_SIZE * s, al = 1;
            if (unf > 0) {
              m = easeInOut(unf); sz *= 1 + 0.3 * m;
              var bk = clamp01((bq3 - BORD[k + 2] * 0.07) / 0.72), eb = easeInOut(bk);
              var ba2 = BANG[k + 2];
              var tx = Math.max(0.35 * s, Math.min(W - 0.35 * s, Lx.mx + Math.cos(ba2) * 0.95 * s)), ty = Math.max(Lx.top + 0.3 * s, Lx.my + Math.sin(ba2) * 0.8 * s);
              var mx = lerp(x, tx, 0.45) + 0.3 * s * k, my = Math.min(y, ty) - 0.45 * s;
              if (bk > 0) {
                var mm = 1 - eb;
                x = mm * mm * SQP[0] + 2 * mm * eb * mx + eb * eb * tx; y = mm * mm * SQP[1] + 2 * mm * eb * my + eb * eb * ty;
                y = Math.max(y, Lx.top + 0.25 * s);
                var dx2 = 2 * mm * (mx - SQP[0]) + 2 * eb * (tx - mx), dy2 = 2 * mm * (my - SQP[1]) + 2 * eb * (ty - my);
                ang = lerp(ang, Math.atan2(dy2, dx2) * 0.35, Math.min(1, bk * 4));
                sz *= 1 - 0.3 * eb; al = 1 - smooth((bk - 0.7) / 0.3);
              } else ang = ang * (1 - m * 0.7);
              flap = Math.sin(t * 0.026 + k * 1.3);
              if (unf < 1) { ctx.globalCompositeOperation = 'lighter'; glowDot(spr, x, y, 0.5 * s * Math.sin(unf * Math.PI), 0.8); ctx.globalCompositeOperation = 'source-over'; }
            }
            if (al <= 0) continue;
            if (SQP[3] < 0 && unf <= 0) { ctx.globalCompositeOperation = 'lighter'; glowDot(spr, x, y, 0.3 * s, 0.25); ctx.globalCompositeOperation = 'source-over'; }
            ctx.globalAlpha = al;
            drawPaper(x, y, ang, sz, SQ[k + 2], m, flap, false, true);
            ctx.globalAlpha = 1;
          }
        }

        // 7. praise + points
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
        [skyL, duskL, townL, frontL, framesL].forEach(function (c) { c.width = c.height = 0; });
        spr = null; warm = null; smoke = null;
      };
    }
  });
})();
