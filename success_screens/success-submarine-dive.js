/* success-submarine-dive.js — מסך הצלחה: צוֹלֶלֶת צְהֻבָּה 🐠
   מתחת למים: קרני אור משתפלות באלכסון מפני המים, חלקיקים זעירים מרחפים ושונית
   אלמוגים חשוכה בתחתית. צוללת צהובה ועגולה (מסמרות, פס צבעוני, אשנבים עגולים
   וגדולים — מבעד לאשנב הקדמי מנופפת חתלתולה-קברניטית בכובע קברניט קטן ליד הגה
   אונייה, פריסקופ שמסתובב ומדחף מזמזם) צוללת פנימה בשובל של בועות, מדליקה פנס
   (הבהוב קטן ואז אור) — והאלומה חושפת את צבעי השונית שמתפשטים סביב, ושולחת
   טבעות סונאר "פינג". החברים-הדגים עונים: דג ליצן מגיח מתוך השושנה, דג נפוח
   מאחורי סלע ודג מנתח כחול מתוך מניפת האלמוג, ולהקת דגים צבעונית שוחה פנימה
   משני הצדדים; כולם שוחים במעגל סביב הצוללת, הדג הנפוח מתנפח משמחה, והלהקה
   מתעקמת ללב זוהר סביב הצוללת — עיניים צוחקות לכולם.
   בסופר: הצוללת עושה לולאה שמחה, הלהקה מתארגנת מחדש לכוכב זהוב, הצוללת עולה
   אל פני המים בהתזה גדולה ומשפריצה מזרקת בועות שהופכת לקשת קטנה מעליה.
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
  function elasticOut(x) { x = clamp01(x); return x >= 1 ? 1 : 1 - Math.exp(-6 * x) * Math.cos(x * TAU * 1.25); }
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
  // five-point star with softly rounded tips (kids'-book star)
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
  // deterministic randomness so the reef keeps its shape between resizes
  var seed = 1;
  function srnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function sr(a, b) { return a + srnd() * (b - a); }

  // ─── formation curves: closed, resampled by arc length, starting at the top and running clockwise ───
  function resample(xs, ys, n) {
    var m = xs.length, cl = [0], i, j = 0, k;
    for (i = 1; i < m; i++) cl.push(cl[i - 1] + Math.sqrt((xs[i] - xs[i - 1]) * (xs[i] - xs[i - 1]) + (ys[i] - ys[i - 1]) * (ys[i] - ys[i - 1])));
    var tot = cl[m - 1] + Math.sqrt((xs[0] - xs[m - 1]) * (xs[0] - xs[m - 1]) + (ys[0] - ys[m - 1]) * (ys[0] - ys[m - 1]));
    xs = xs.concat([xs[0]]); ys = ys.concat([ys[0]]); cl.push(tot);
    var ox = new Float64Array(n), oy = new Float64Array(n);
    for (k = 0; k < n; k++) {
      var want = tot * k / n;
      while (cl[j + 1] < want) j++;
      var f = (want - cl[j]) / ((cl[j + 1] - cl[j]) || 1);
      ox[k] = lerp(xs[j], xs[j + 1], f); oy[k] = lerp(ys[j], ys[j + 1], f);
    }
    return { x: ox, y: oy, n: n };
  }
  function curveAt(C, u, out) {
    u -= Math.floor(u);
    var p = u * C.n, i = Math.floor(p) % C.n, f = p - Math.floor(p), j = (i + 1) % C.n;
    out[0] = lerp(C.x[i], C.x[j], f); out[1] = lerp(C.y[i], C.y[j], f);
    return out;
  }
  // heart: starts at the top notch, right lobe first; x in [-1,1], y in [-0.73,1.06]
  var HEART = (function () {
    var xs = [], ys = [];
    for (var i = 0; i < 720; i++) {
      var t = i / 720 * TAU, sn = Math.sin(t);
      xs.push(sn * sn * sn);
      ys.push(-(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16);
    }
    return resample(xs, ys, 360);
  })();
  // rounded five-point star outline: starts at the top tip; outer radius 1
  var STAR = (function () {
    var V = [], i, k, xs = [], ys = [], RD = 0.2;
    for (i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.5 : 1; V.push([Math.cos(a) * r, Math.sin(a) * r]); }
    for (i = 0; i < 10; i++) {
      var p = V[(i + 9) % 10], c = V[i], n = V[(i + 1) % 10], kk = i % 2 ? RD * 0.5 : RD, kn = i % 2 ? RD : RD * 0.5;
      var ax = c[0] + (p[0] - c[0]) * kk, ay = c[1] + (p[1] - c[1]) * kk, bx = c[0] + (n[0] - c[0]) * kk, by = c[1] + (n[1] - c[1]) * kk;
      for (k = 0; k < 16; k++) { var u = k / 16, m = 1 - u; xs.push(m * m * ax + 2 * m * u * c[0] + u * u * bx); ys.push(m * m * ay + 2 * m * u * c[1] + u * u * by); }
      var ex = n[0] + (c[0] - n[0]) * kn, ey = n[1] + (c[1] - n[1]) * kn;
      for (k = 0; k < 12; k++) { xs.push(lerp(bx, ex, k / 12)); ys.push(lerp(by, ey, k / 12)); }
    }
    var best = 0; for (i = 1; i < xs.length; i++) if (ys[i] < ys[best]) best = i;
    return resample(xs.slice(best).concat(xs.slice(0, best)), ys.slice(best).concat(ys.slice(0, best)), 360);
  })();

  // ─── the submarine, in "sub units" (1 = s px), facing +x, origin at the hull centre ───
  var PORT = [[0.4, -0.1, 0.43], [-0.33, -0.12, 0.19], [-0.82, -0.06, 0.11]];   // x, y, r — the first one holds the captain
  var LAMP = [0.99, 0.25], HATCH = [-0.13, -1.0];
  var SUB = { body: '#FFD23A', light: '#FFF3A8', shade: '#EE9A1E', line: '#5A2F0E', rivet: '#FFF4BE', rivetSh: '#C8781A',
              brass0: '#FFF0B0', brass1: '#E0A43A', brass2: '#9A5E16' };
  // the kitten captain (front view, "kitten units": head ellipse 0.315 × 0.262)
  var CHEEK = [[0.28, -0.02], [0.375, 0.05], [0.3, 0.075], [0.35, 0.135], [0.24, 0.165], [0.2, 0.1]];
  var KIT = { fur: '#FFFFFF', furSh: '#E6DCEC', patch: '#F7A04B', patchDk: '#D9792B', line: '#4A2C3A',
              earIn: '#FFB2C7', nose: '#FF86A6', iris0: '#1E3A7A', iris1: '#5FC8FF', muzzle: '#FFFFFF' };
  var KS = 0.68;   // kitten units → sub units

  window.SUCCESS.styles.push({
    name: 'submarine-dive',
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

      var finCol = mixHex('#FF6E86', primary, 0.35), finDk = mixHex(finCol, '#3A0A22', 0.5);
      var pink = mixHex('#FF7FB8', primary, 0.2);
      var waterHi = mixHex('#36C2E2', glow, 0.3), waterLo = mixHex('#0A2C66', glow, 0.12);
      var SCOL = [primary, accent, glow, pink, mixHex('#6FEFC2', glow, 0.2), mixHex('#FFB066', accent, 0.3)];
      var RAINBOW = ['#FF6B7A', '#FFA24D', '#FFE266', '#6FE08A', '#58B4FF', '#B38CFF'];

      // ─── timeline (fractions of dur) ───
      var T = isSuper
        ? { dive: [0, 0.17], light: 0.17, reveal: [0.18, 0.3], ping: 0.205, peri: [0.18, 0.24], hero: 0.22,
            fish: [0.235, 0.35], heart: [0.33, 0.405], puff: 0.36, txt: 0.3, wave: [[0.02, 0.17], [0.42, 0.45]],
            loop: [0.44, 0.565], star: [0.47, 0.575], rise: [0.6, 0.7], spout: [0.725, 0.785], rainbow: [0.745, 0.86] }
        : { dive: [0, 0.3], light: 0.29, reveal: [0.3, 0.5], ping: 0.345, peri: [0.3, 0.4], hero: 0.37,
            fish: [0.39, 0.58], heart: [0.56, 0.67], puff: 0.6, txt: 0.4, wave: [[0.04, 0.3], [0.7, 0.92]],
            loop: null, star: null, rise: null, spout: null, rainbow: null };
      function ms(f) { return f * dur; }
      function prog(t, r) { return r ? clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)) : 0; }
      var tHeart = ms(T.heart[1]), tStar = T.star ? ms(T.star[1]) : 1e9;

      // ─── canvas, DPR-aware, re-fitted on resize; static scenery pre-rendered off-DOM ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var back = document.createElement('canvas'), raysA = document.createElement('canvas'), raysB = document.createElement('canvas');
      var reefLit = document.createElement('canvas'), reefDim = document.createElement('canvas');
      var W = 0, H = 0, unit = 1, DPR = 1, s = 100, LV = 0;
      var Lx = { el: [], kelp: [], snow: [] };
      var SKY = isSuper ? 1.5 : 0.06, ABOVE = isSuper ? 2.0 : 1.74, BELOW = 2.12;

      function sandY(x) { return H - 0.36 * s + 0.05 * s * Math.sin(x / W * 6.3 + 0.8) + 0.025 * s * Math.sin(x / W * 17 + 2); }

      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        var top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        var span = SKY + ABOVE + BELOW;
        s = Math.min((H - top) / span, W / 4.4, H * 0.165);
        var extra = Math.max(0, H - top - span * s);
        Lx.top = top;
        Lx.surf = top + SKY * s + extra * (isSuper ? 0.2 : 0.06);
        Lx.sx = W * 0.5; Lx.sy = Lx.surf + ABOVE * s + extra * (isSuper ? 0.3 : 0.4);
        Lx.ssy = Lx.surf + 0.3 * s;                         // the sub's centre when it bobs on the surface (super)
        // dive: from the upper left (small = far away) dipping below the rest spot and gliding up into place
        Lx.x0 = -0.9 * s; Lx.y0 = Lx.surf + 0.92 * s;
        Lx.c1x = Lx.x0 + 1.5 * s; Lx.c1y = Lx.y0 + 1.05 * s;
        Lx.c2x = Lx.sx - 1.35 * s; Lx.c2y = Lx.sy + 0.8 * s;
        // the headlight's target on the reef
        Lx.reefY = H - 0.62 * s;
        Lx.hitX = Math.min(Lx.sx + 2.3 * s, W * 0.84); Lx.hitY = Lx.reefY;
        var lx0 = Lx.sx + LAMP[0] * s, ly0 = Lx.sy + LAMP[1] * s;
        Lx.beamA = Math.atan2(Lx.hitY - ly0, Lx.hitX - lx0);
        Lx.beamL = Math.sqrt((Lx.hitY - ly0) * (Lx.hitY - ly0) + (Lx.hitX - lx0) * (Lx.hitX - lx0)) * 1.18;
        Lx.revMax = Math.max(Lx.hitX, W - Lx.hitX) + 0.8 * s;
        // the fish formation (circle → heart → star), centred on the sub
        Lx.fx = Lx.sx; Lx.fy = Lx.sy + 0.12 * s; Lx.crx = 1.85 * s; Lx.cry = 1.55 * s;
        Lx.hk = 1.85 * s; Lx.hy = Lx.sy + 0.15 * s - 0.165 * Lx.hk;
        // the star (super) settles between the surfaced sub's belly and the reef
        var stTop = Lx.ssy + 0.76 * s, stBot = H - 0.42 * s;
        Lx.stR = Math.min(1.85 * s, (stBot - stTop) / 1.81); Lx.sty = stTop + Lx.stR;
        // hiding spots in the reef for the three friends
        Lx.anX = Math.max(0.36 * s, Lx.sx - 2.15 * s); Lx.anY = sandY(Lx.anX) - 0.05 * s;
        Lx.rkX = Lx.sx + 0.95 * s; Lx.rkY = sandY(Lx.rkX) + 0.02 * s;
        Lx.fanX = Math.min(W - 0.38 * s, Lx.sx + 2.2 * s); Lx.fanY = sandY(Lx.fanX) + 0.02 * s;
        // rainbow over the surfaced sub (super)
        Lx.rbx = Lx.sx + 0.22 * s; Lx.rby = Lx.surf + 0.05 * s; Lx.rbR = 1.3 * s; Lx.rbW = 0.32 * s;
        // reef pieces placed in sub units from the centre (only those that fit the width)
        var half = W / 2 / s + 0.4, k;
        var LIST = [['rock', -1.35, 0.95], ['brain', -1.28, 0.34], ['shells', -0.55, 1], ['star', 0.2, 1], ['rock', 0.95, 1.05],
                    ['branch', 1.55, 0.62], ['rock', -2.95, 1.25], ['tubes', -3.05, 1], ['branch', -3.65, 0.95], ['tubes', 2.98, 0.9],
                    ['branch', 3.65, 0.9], ['rock', 4.35, 1.1], ['brain', 4.3, 0.36], ['branch', -4.5, 0.8], ['shells', 2.7, 0.9], ['shells', -2.4, 0.9]];
        Lx.el = [];
        for (k = 0; k < LIST.length; k++) if (Math.abs(LIST[k][1]) < half) Lx.el.push({ type: LIST[k][0], x: Lx.sx + LIST[k][1] * s, sc: LIST[k][2], i: k });
        Lx.kelp = [{ x: W * 0.025, h: 1.75, n: 3, ph: 0 }, { x: W * 0.975, h: 1.6, n: 3, ph: 2 }];
        if (half > 4.4) { Lx.kelp.push({ x: Lx.sx - 4.25 * s, h: 1.35, n: 2, ph: 1 }); Lx.kelp.push({ x: Lx.sx + 4.95 * s, h: 1.45, n: 2, ph: 3 }); }
        LV++;
        if (fish) placeFish();
      }

      // ─── static scenery ───
      function buildLayers() {
        var i, x;
        back.width = reefLit.width = reefDim.width = cv.width; back.height = reefLit.height = reefDim.height = cv.height;
        raysA.width = raysB.width = Math.max(1, Math.round(cv.width / 2)); raysA.height = raysB.height = Math.max(1, Math.round(cv.height / 2));
        var b = back.getContext('2d');
        b.setTransform(DPR, 0, 0, DPR, 0, 0);
        // sky above the surface (super): a warm horizon glow and a few stars
        if (isSuper) buildSky(b);
        // the water body
        var wg = b.createLinearGradient(0, Lx.surf, 0, H);
        wg.addColorStop(0, hexA(waterHi, 0.5)); wg.addColorStop(0.18, hexA(mixHex(waterHi, waterLo, 0.45), 0.4));
        wg.addColorStop(0.6, hexA(waterLo, 0.42)); wg.addColorStop(1, hexA(mixHex(waterLo, '#050A1E', 0.4), 0.62));
        b.fillStyle = wg; b.fillRect(0, Lx.surf, W, H - Lx.surf);
        if (isSuper) sunGlitter(b);
        // far reef mounds + far kelp silhouettes in the blue haze
        seed = 17;
        var fy = H - 0.95 * s;
        b.fillStyle = hexA(mixHex(waterLo, '#16336A', 0.5), 0.75);
        b.beginPath(); b.moveTo(-5, H);
        for (x = -5; x <= W + 10; x += 8) b.lineTo(x, fy + 0.2 * s * Math.sin(x / W * 7.1 + 1.3) + 0.12 * s * Math.sin(x / W * 15.7));
        b.lineTo(W + 10, H); b.closePath(); b.fill();
        b.strokeStyle = hexA(mixHex(waterLo, '#16336A', 0.5), 0.7); b.lineCap = 'round';
        for (i = 0; i < Math.round(W / s * 1.3); i++) {
          var kx = sr(0, W), kh = sr(0.6, 1.4) * s, ky = fy + 0.25 * s;
          b.lineWidth = sr(0.05, 0.09) * s;
          b.beginPath(); b.moveTo(kx, ky);
          b.bezierCurveTo(kx + 0.15 * s, ky - kh * 0.35, kx - 0.15 * s, ky - kh * 0.7, kx + sr(-0.1, 0.1) * s, ky - kh); b.stroke();
        }
        // light rays (two sets, cross-faded each frame for a shimmer) — half resolution, they are soft
        [raysA, raysB].forEach(function (cnv, n) {
          var g = cnv.getContext('2d');
          g.setTransform(DPR / 2, 0, 0, DPR / 2, 0, 0);
          seed = 40 + n * 13;
          var cnt = Math.round(W / s * 1.1) + 3;
          for (var r = 0; r < cnt; r++) {
            var xa = (r + sr(0.1, 0.9)) / cnt * (W + 1.2 * s) - 0.9 * s, wa = sr(0.12, 0.38) * s, slant = 0.42 * (H - Lx.surf);
            var gr = g.createLinearGradient(0, Lx.surf, 0, H);
            var a0 = sr(0.1, 0.2);
            gr.addColorStop(0, 'rgba(215,248,255,' + a0.toFixed(3) + ')'); gr.addColorStop(0.45, 'rgba(190,238,255,' + (a0 * 0.4).toFixed(3) + ')');
            gr.addColorStop(0.9, 'rgba(190,238,255,0)');
            g.fillStyle = gr;
            g.beginPath(); g.moveTo(xa, Lx.surf); g.lineTo(xa + wa, Lx.surf);
            g.lineTo(xa + wa * 2.6 + slant, H); g.lineTo(xa + slant * 0.92, H); g.closePath(); g.fill();
          }
        });
        // the reef: lit (full colour) and a dark copy (before the headlight finds it)
        var g2 = reefLit.getContext('2d');
        g2.setTransform(DPR, 0, 0, DPR, 0, 0);
        buildReef(g2);
        var d = reefDim.getContext('2d');
        d.setTransform(1, 0, 0, 1, 0, 0); d.drawImage(reefLit, 0, 0);
        d.globalCompositeOperation = 'source-atop';
        d.fillStyle = 'rgba(6,16,42,.84)'; d.fillRect(0, 0, reefDim.width, reefDim.height);
        d.globalCompositeOperation = 'source-over';
      }

      // ── the evening sky above the sea (super): sunset glow, a low sun, clouds, a little palm island ──
      function buildSky(b) {
        var hz = Lx.surf, i, top = Lx.top;
        var sg = b.createLinearGradient(0, top, 0, hz);
        sg.addColorStop(0, hexA(primary, 0)); sg.addColorStop(0.45, hexA(primary, 0.07));
        sg.addColorStop(0.8, hexA(mixHex(accent, '#FF8A7A', 0.45), 0.2)); sg.addColorStop(1, hexA(accent, 0.36));
        b.fillStyle = sg; b.fillRect(0, top, W, hz - top);
        seed = 5;
        for (i = 0; i < 22; i++) {
          b.fillStyle = 'rgba(255,255,255,' + sr(0.2, 0.6).toFixed(2) + ')';
          b.beginPath(); b.arc(sr(0, W), sr(top + 4, top + (hz - top) * 0.55), sr(0.5, 1.3), 0, TAU); b.fill();
        }
        // the sun, half set
        var sx = Math.max(0.75 * s, Math.min(W * 0.2, Lx.sx - 2.5 * s)), sr0 = 0.5 * s;
        Lx.sunX = sx;
        b.save(); b.beginPath(); b.rect(0, top, W, hz - top); b.clip();
        var hg = b.createRadialGradient(sx, hz, 0, sx, hz, Math.min(1.45 * s, hz - top));
        hg.addColorStop(0, hexA(accent, 0.5)); hg.addColorStop(0.4, hexA(mixHex(accent, '#FF8A7A', 0.5), 0.16)); hg.addColorStop(1, hexA(accent, 0));
        b.fillStyle = hg; b.fillRect(sx - 1.5 * s, top, 3 * s, hz - top);
        var dg = b.createLinearGradient(0, hz - sr0, 0, hz);
        dg.addColorStop(0, '#FFF4BE'); dg.addColorStop(0.6, mixHex('#FFC46A', accent, 0.3)); dg.addColorStop(1, '#FF8F6A');
        b.fillStyle = dg; b.beginPath(); b.arc(sx, hz + 0.08 * s, sr0, 0, TAU); b.fill();
        b.restore();
        // soft clouds
        [[0.36, 0.62, 0.9], [0.7, 0.85, 0.7], [0.1, 1.0, 0.6]].forEach(function (cl) {
          var cx = W * cl[0], cy = hz - cl[1] * s, w = cl[2] * s;
          b.fillStyle = hexA(mixHex('#FFC2D6', primary, 0.25), 0.22);
          b.beginPath();
          b.ellipse(cx, cy, w * 0.5, w * 0.13, 0, 0, TAU); b.moveTo(cx + w * 0.1 + w * 0.22, cy - w * 0.08);
          b.ellipse(cx + w * 0.1, cy - w * 0.08, w * 0.22, w * 0.14, 0, 0, TAU); b.moveTo(cx - w * 0.15 + w * 0.18, cy - w * 0.05);
          b.ellipse(cx - w * 0.15, cy - w * 0.05, w * 0.18, w * 0.11, 0, 0, TAU);
          b.fill();
        });
        // a little island with a palm tree on the horizon
        var ix = Math.min(W - 0.75 * s, Math.max(W * 0.82, Lx.sx + 2.6 * s)), iw = 0.62 * s, ih = 0.22 * s, isl = '#2B2050';
        b.fillStyle = isl; b.beginPath(); b.ellipse(ix, hz + 0.02 * s, iw, ih, 0, Math.PI, 0); b.fill();
        b.strokeStyle = hexA(accent, 0.45); b.lineWidth = Math.max(1, 0.02 * s);
        b.beginPath(); b.ellipse(ix, hz + 0.02 * s, iw, ih, 0, Math.PI * 1.08, Math.PI * 1.45); b.stroke();
        var tx = ix + 0.08 * s, ty = hz - ih * 0.8, th = 0.72 * s;
        b.strokeStyle = isl; b.lineCap = 'round'; b.lineWidth = 0.07 * s;
        b.beginPath(); b.moveTo(tx, ty + 0.05 * s); b.quadraticCurveTo(tx - 0.02 * s, ty - th * 0.5, tx - 0.16 * s, ty - th); b.stroke();
        b.fillStyle = isl;
        for (i = 0; i < 6; i++) {
          var a = -Math.PI / 2 + (i - 2.5) * 0.62, lx = tx - 0.16 * s, ly = ty - th;
          b.save(); b.translate(lx, ly); b.rotate(a + Math.PI / 2);
          b.beginPath(); b.moveTo(0, 0); b.quadraticCurveTo(0.2 * s, -0.1 * s, 0.42 * s, 0.1 * s); b.quadraticCurveTo(0.2 * s, 0.02 * s, 0, 0); b.fill();
          b.restore();
        }
        b.beginPath(); b.arc(tx - 0.13 * s, ty - th + 0.07 * s, 0.045 * s, 0, TAU); b.arc(tx - 0.2 * s, ty - th + 0.06 * s, 0.04 * s, 0, TAU); b.fill();
      }
      // glitter of the low sun on the water (drawn over the water, super)
      function sunGlitter(b) {
        seed = 9;
        for (var i = 0; i < 26; i++) {
          var y = Lx.surf + Math.pow(srnd(), 1.6) * 0.9 * s, w = (0.5 - (y - Lx.surf) / (2.2 * s)) * s * sr(0.4, 1);
          b.fillStyle = hexA(i % 3 ? accent : '#FFFFFF', sr(0.25, 0.6) * (1 - (y - Lx.surf) / (0.95 * s)));
          b.fillRect(Lx.sunX + sr(-0.5, 0.5) * s - w / 2, y, w, Math.max(1, 0.018 * s));
        }
      }

      // ── reef pieces ──
      function outlineFill(g, path, fill, line, lw) { path(); g.lineWidth = lw * 2; g.strokeStyle = line; g.stroke(); path(); g.fillStyle = fill; g.fill(); }
      function rockAt(g, x, y, w, h) {
        var path = function () {
          g.beginPath();
          g.ellipse(x, y - h * 0.42, w * 0.5, h * 0.58, 0, 0, TAU);
          g.moveTo(x - w * 0.02, y - h * 0.28); g.ellipse(x - w * 0.3, y - h * 0.28, w * 0.3, h * 0.38, 0, 0, TAU);
          g.moveTo(x + w * 0.62, y - h * 0.22); g.ellipse(x + w * 0.32, y - h * 0.22, w * 0.3, h * 0.34, 0, 0, TAU);
        };
        var gr = g.createLinearGradient(0, y - h, 0, y);
        gr.addColorStop(0, '#8E7FC4'); gr.addColorStop(0.45, '#5A4D92'); gr.addColorStop(1, '#2C2458');
        outlineFill(g, path, gr, '#1A1436', 0.022 * s);
        g.save(); path(); g.clip();
        g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.ellipse(x - w * 0.12, y - h * 0.82, w * 0.22, h * 0.1, -0.2, 0, TAU); g.fill();
        for (var i = 0; i < 9; i++) {
          g.fillStyle = i % 3 ? 'rgba(120,220,170,.45)' : 'rgba(255,160,200,.4)';
          g.beginPath(); g.arc(x + sr(-0.45, 0.45) * w, y - sr(0.1, 0.85) * h, sr(0.02, 0.05) * s, 0, TAU); g.fill();
        }
        g.restore();
      }
      function brainAt(g, x, y, r) {
        var path = function () { g.beginPath(); g.ellipse(x, y, r, r * 0.8, 0, Math.PI, 0); g.closePath(); };
        var gr = g.createRadialGradient(x - r * 0.3, y - r * 0.6, r * 0.1, x, y - r * 0.3, r * 1.1);
        gr.addColorStop(0, '#FFD0A8'); gr.addColorStop(0.55, '#FF9A72'); gr.addColorStop(1, '#D9604F');
        outlineFill(g, path, gr, '#5A1E22', 0.02 * s);
        g.save(); path(); g.clip();
        g.strokeStyle = 'rgba(150,40,40,.55)'; g.lineWidth = 0.022 * s;
        for (var k = 0; k < 5; k++) {
          var yy = y - r * 0.12 - k * r * 0.17;
          g.beginPath();
          for (var xx = x - r; xx <= x + r; xx += r * 0.08) { var v = yy + Math.sin((xx - x) / r * 9 + k * 1.7) * r * 0.05; if (xx === x - r) g.moveTo(xx, v); else g.lineTo(xx, v); }
          g.stroke();
        }
        g.restore();
      }
      function branchAt(g, x, y, sc, col) {
        var segs = [];
        (function br(x1, y1, a, len, w, d) {
          var x2 = x1 + Math.cos(a) * len, y2 = y1 + Math.sin(a) * len;
          var bend = sr(-0.25, 0.25) * len;
          segs.push([x1, y1, (x1 + x2) / 2 + bend, (y1 + y2) / 2, x2, y2, w, d]);
          if (d > 0) {
            br(x2, y2, a - sr(0.32, 0.6), len * sr(0.62, 0.78), w * 0.74, d - 1);
            br(x2, y2, a + sr(0.32, 0.6), len * sr(0.62, 0.78), w * 0.74, d - 1);
            if (srnd() < 0.35) br(x2, y2, a + sr(-0.12, 0.12), len * 0.6, w * 0.7, d - 1);
          }
        })(x, y, -Math.PI / 2 + sr(-0.1, 0.1), 0.42 * s * sc, 0.14 * s * sc, 3);
        g.lineCap = 'round';
        var dk = mixHex(col, '#3A0A26', 0.55), lt = mixHex(col, '#FFFFFF', 0.45);
        for (var pass = 0; pass < 3; pass++) {
          for (var i = 0; i < segs.length; i++) {
            var q = segs[i];
            g.strokeStyle = pass === 0 ? dk : pass === 1 ? col : hexA(lt, 0.55);
            g.lineWidth = pass === 0 ? q[6] + 0.045 * s : pass === 1 ? q[6] : q[6] * 0.3;
            g.beginPath();
            if (pass === 2) { g.moveTo(q[0] - q[6] * 0.15, q[1]); g.quadraticCurveTo(q[2] - q[6] * 0.15, q[3], q[4] - q[6] * 0.15, q[5]); }
            else { g.moveTo(q[0], q[1]); g.quadraticCurveTo(q[2], q[3], q[4], q[5]); }
            g.stroke();
            if (pass === 1 && q[7] === 0) { g.fillStyle = lt; g.beginPath(); g.arc(q[4], q[5], q[6] * 0.62, 0, TAU); g.fill(); }
          }
        }
      }
      function fanAt(g, x, y, h, col) {
        // a sea fan: a knobbly translucent membrane spread over branching veins, on a short stem
        var w = h * 1.05, dk = mixHex(col, '#1E0A3A', 0.55), lt = mixHex(col, '#FFFFFF', 0.5), cy = y - 0.08 * h, k;
        var path = function () {
          g.beginPath(); g.moveTo(x - 0.08 * h, y - 0.1 * h);
          for (k = 0; k <= 40; k++) {
            var a = -Math.PI + 0.42 + k / 40 * (Math.PI - 0.84), rr = h * (0.9 + 0.05 * Math.sin(k * 1.9) + 0.03 * Math.sin(k * 4.3));
            g.lineTo(x + Math.cos(a) * rr * w / h, cy + Math.sin(a) * rr);
          }
          g.lineTo(x + 0.08 * h, y - 0.1 * h); g.closePath();
        };
        outlineFill(g, path, hexA(col, 0.55), dk, 0.02 * s);
        var veins = [];
        (function br(x1, y1, a, len, wd, d) {
          var x2 = x1 + Math.cos(a) * len * w / h, y2 = y1 + Math.sin(a) * len;
          veins.push([x1, y1, x2, y2, wd, d]);
          if (d > 0) { br(x2, y2, a - sr(0.28, 0.5), len * 0.76, wd * 0.72, d - 1); br(x2, y2, a + sr(0.28, 0.5), len * 0.76, wd * 0.72, d - 1); }
        })(x, y - 0.1 * h, -Math.PI / 2, h * 0.3, 0.06 * s, 3);
        g.save(); path(); g.clip();
        g.strokeStyle = hexA(lt, 0.3); g.lineWidth = Math.max(0.8, 0.01 * s); g.beginPath();
        for (k = -6; k <= 6; k++) { g.moveTo(x + k * 0.12 * h - h, y - h); g.lineTo(x + k * 0.12 * h + h, y); g.moveTo(x + k * 0.12 * h + h, y - h); g.lineTo(x + k * 0.12 * h - h, y); }
        g.stroke();
        g.lineCap = 'round';
        for (var pass = 0; pass < 2; pass++) {
          for (k = 0; k < veins.length; k++) {
            var v = veins[k];
            g.strokeStyle = pass ? lt : dk; g.lineWidth = pass ? v[4] * 0.55 : v[4];
            g.beginPath(); g.moveTo(v[0], v[1]); g.lineTo(v[2], v[3]); g.stroke();
          }
        }
        g.fillStyle = mixHex(lt, '#FFFFFF', 0.4);
        for (k = 0; k < veins.length; k++) if (veins[k][5] === 0) { g.beginPath(); g.arc(veins[k][2], veins[k][3], 0.025 * s, 0, TAU); g.fill(); }
        g.restore();
        g.strokeStyle = dk; g.lineWidth = 0.08 * s; g.lineCap = 'round';
        g.beginPath(); g.moveTo(x, y + 0.02 * s); g.lineTo(x, y - 0.12 * h); g.stroke();
      }      function tubesAt(g, x, y, sc, col) {
        var TB = [[-0.2, 0.42, 0.1], [0.2, 0.5, 0.1], [0.02, 0.66, 0.12], [-0.08, 0.3, 0.09], [0.12, 0.28, 0.085]];
        var dk = mixHex(col, '#2A1030', 0.6), lt = mixHex(col, '#FFFFFF', 0.5);
        for (var i = 0; i < TB.length; i++) {
          var tx = x + TB[i][0] * s * sc, th = TB[i][1] * s * sc, tr = TB[i][2] * s * sc;
          var path = function () {
            g.beginPath(); g.moveTo(tx - tr, y); g.lineTo(tx - tr * 1.05, y - th); g.ellipse(tx, y - th, tr * 1.05, tr * 0.42, 0, Math.PI, 0, true);
            g.lineTo(tx + tr, y); g.closePath();
          };
          var gr = g.createLinearGradient(tx - tr, 0, tx + tr, 0);
          gr.addColorStop(0, lt); gr.addColorStop(0.45, col); gr.addColorStop(1, dk);
          outlineFill(g, path, gr, '#24102C', 0.018 * s);
          g.fillStyle = dk; g.beginPath(); g.ellipse(tx, y - th, tr * 0.85, tr * 0.32, 0, 0, TAU); g.fill();
          g.strokeStyle = lt; g.lineWidth = 0.02 * s; g.beginPath(); g.ellipse(tx, y - th, tr * 1.02, tr * 0.4, 0, 0, Math.PI); g.stroke();
        }
      }
      function starfishAt(g, x, y, r, rot) {
        starPath(g, x, y, r, rot, 0.46, 0.32);
        g.lineWidth = 0.04 * s; g.strokeStyle = '#7A2A12'; g.stroke();
        var gr = g.createRadialGradient(x - r * 0.2, y - r * 0.25, r * 0.05, x, y, r);
        gr.addColorStop(0, '#FFD39A'); gr.addColorStop(0.6, '#FF9A52'); gr.addColorStop(1, '#F0703A');
        g.fillStyle = gr; g.fill();
        g.fillStyle = 'rgba(255,240,210,.8)';
        for (var k = 0; k < 5; k++) for (var j = 1; j < 3; j++) {
          var a = rot - Math.PI / 2 + k * TAU / 5;
          g.beginPath(); g.arc(x + Math.cos(a) * r * j * 0.3, y + Math.sin(a) * r * j * 0.3, r * 0.06, 0, TAU); g.fill();
        }
      }
      function shellAt(g, x, y, r, rot, col) {
        g.save(); g.translate(x, y); g.rotate(rot);
        var path = function () { g.beginPath(); g.moveTo(-r * 0.25, 0); g.lineTo(-r, -r * 0.55); g.quadraticCurveTo(0, -r * 1.45, r, -r * 0.55); g.lineTo(r * 0.25, 0); g.closePath(); };
        outlineFill(g, path, col, '#6A2A3A', 0.016 * s);
        g.strokeStyle = 'rgba(160,60,80,.55)'; g.lineWidth = 0.016 * s; g.beginPath();
        for (var k = -2; k <= 2; k++) { g.moveTo(0, -r * 0.05); g.lineTo(k * r * 0.38, -r * 0.98 + Math.abs(k) * r * 0.16); }
        g.stroke();
        g.fillStyle = mixHex(col, '#FFFFFF', 0.3); g.fillRect(-r * 0.32, -r * 0.08, r * 0.64, r * 0.14);
        g.restore();
      }
      function grassAt(g, x, y, h, col) {
        g.lineCap = 'round';
        for (var k = -2; k <= 2; k++) {
          g.strokeStyle = k % 2 ? col : mixHex(col, '#FFFFFF', 0.2); g.lineWidth = Math.max(1.2, 0.035 * s);
          g.beginPath(); g.moveTo(x + k * 0.03 * s, y);
          g.quadraticCurveTo(x + k * 0.05 * s, y - h * 0.6, x + k * 0.09 * s + sr(-0.04, 0.04) * s, y - h * (1 - Math.abs(k) * 0.15)); g.stroke();
        }
      }
      function buildReef(g) {
        seed = 23;
        var x, i;
        // sand bed
        var sgr = g.createLinearGradient(0, H - 0.45 * s, 0, H);
        sgr.addColorStop(0, '#F4D9A2'); sgr.addColorStop(0.5, '#DDB077'); sgr.addColorStop(1, '#B98552');
        g.beginPath(); g.moveTo(-5, H + 5);
        for (x = -5; x <= W + 10; x += 6) g.lineTo(x, sandY(x));
        g.lineTo(W + 10, H + 5); g.closePath();
        g.fillStyle = sgr; g.fill();
        g.strokeStyle = 'rgba(255,245,215,.8)'; g.lineWidth = Math.max(1, 0.02 * s); g.beginPath();
        for (x = -5; x <= W + 10; x += 6) { if (x === -5) g.moveTo(x, sandY(x)); else g.lineTo(x, sandY(x)); }
        g.stroke();
        g.strokeStyle = 'rgba(150,100,60,.35)'; g.lineWidth = Math.max(1, 0.014 * s);
        for (i = 0; i < Math.round(W / s * 3); i++) {
          var rx = sr(0, W), ry = sandY(rx) + sr(0.08, 0.3) * s;
          g.beginPath(); g.moveTo(rx - 0.15 * s, ry); g.quadraticCurveTo(rx, ry - 0.04 * s, rx + 0.15 * s, ry); g.stroke();
        }
        // the three hiding spots first (behind), then the rest of the reef
        rockAt(g, Lx.rkX, Lx.rkY, 0.95 * s, 0.62 * s);
        fanAt(g, Lx.fanX, Lx.fanY, 1.05 * s, mixHex('#B06BFF', primary, 0.35));
        // the anemone's rock bed (its tentacles are animated)
        rockAt(g, Lx.anX, Lx.anY + 0.08 * s, 0.7 * s, 0.32 * s);
        for (i = 0; i < Lx.el.length; i++) {
          var E = Lx.el[i], ey = sandY(E.x) + 0.04 * s;
          seed = 100 + E.i * 7;
          if (E.type === 'rock' && Math.abs(E.x - Lx.rkX) > 0.2 * s) rockAt(g, E.x, ey, 0.9 * s * E.sc, 0.5 * s * E.sc);
          else if (E.type === 'brain') brainAt(g, E.x, ey - (E.i === 1 ? 0.3 * s : 0.36 * s), E.sc * s);
          else if (E.type === 'branch') branchAt(g, E.x, ey, E.sc, E.i % 2 ? mixHex('#FF6FA8', primary, 0.25) : mixHex('#FFC14D', accent, 0.3));
          else if (E.type === 'tubes') tubesAt(g, E.x, ey, E.sc, E.i % 2 ? '#3FD6C4' : mixHex('#FFB84D', accent, 0.25));
          else if (E.type === 'star') starfishAt(g, E.x, ey - 0.03 * s, 0.17 * s, 0.25);
          else if (E.type === 'shells') {
            shellAt(g, E.x, ey + 0.02 * s, 0.12 * s, -0.25, '#FFD3DC'); shellAt(g, E.x + 0.22 * s, ey + 0.05 * s, 0.09 * s, 0.3, '#FFF0D8');
            grassAt(g, E.x - 0.25 * s, ey, 0.3 * s, '#3FAE7A');
          }
        }
        // sea grass along the sand
        for (i = 0; i < Math.round(W / s * 1.6); i++) { x = sr(0, W); grassAt(g, x, sandY(x) + 0.06 * s, sr(0.16, 0.3) * s, i % 2 ? '#2E9A6A' : '#45B884'); }
        // front sand lip buries the bases
        g.beginPath(); g.moveTo(-5, H + 5);
        for (x = -5; x <= W + 10; x += 8) g.lineTo(x, H - 0.13 * s + 0.03 * s * Math.sin(x / W * 11 + 1));
        g.lineTo(W + 10, H + 5); g.closePath();
        var lg = g.createLinearGradient(0, H - 0.16 * s, 0, H); lg.addColorStop(0, '#E2B97F'); lg.addColorStop(1, '#A87646');
        g.fillStyle = lg; g.fill();
        for (i = 0; i < Math.round(W / s * 2); i++) {
          g.fillStyle = i % 2 ? 'rgba(255,236,200,.7)' : 'rgba(150,100,70,.5)';
          g.beginPath(); g.ellipse(sr(0, W), H - sr(0.02, 0.1) * s, sr(0.02, 0.045) * s, sr(0.012, 0.03) * s, 0, 0, TAU); g.fill();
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

      // sprites (off-DOM): a warm glow and a bubble
      function mkGlow(c0, c1, c2, c3) {
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, c0); gr.addColorStop(0.2, c1); gr.addColorStop(0.5, c2); gr.addColorStop(1, c3);
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
      }
      var spr = mkGlow('rgba(255,255,240,1)', 'rgba(255,240,190,.8)', 'rgba(255,220,140,.25)', 'rgba(255,220,140,0)');
      var bub = (function () {
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 30);
        gr.addColorStop(0, 'rgba(200,240,255,.06)'); gr.addColorStop(0.68, 'rgba(200,240,255,.2)');
        gr.addColorStop(0.9, 'rgba(235,252,255,.85)'); gr.addColorStop(1, 'rgba(235,252,255,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(32, 32, 30, 0, TAU); g.fill();
        g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(22, 21, 7, 4.5, -0.6, 0, TAU); g.fill();
        g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(42, 42, 2.6, 0, TAU); g.fill();
        return c;
      })();

      // ─── the sub's path: dive in → bob → (super) loop → rise to the surface ───
      var SP = { x: 0, y: 0, rot: 0, sc: 1 }, QP = { x: 0, y: 0, rot: 0, sc: 1 };
      var tA2 = [0, 0], tB2 = [0, 0];
      function divePt(e, out) {
        var m = 1 - e;
        out[0] = m * m * m * Lx.x0 + 3 * m * m * e * Lx.c1x + 3 * m * e * e * Lx.c2x + e * e * e * Lx.sx;
        out[1] = m * m * m * Lx.y0 + 3 * m * m * e * Lx.c1y + 3 * m * e * e * Lx.c2y + e * e * e * Lx.sy;
        return out;
      }
      function subPose(t, P) {
        var q = prog(t, T.dive), e = 1 - Math.pow(1 - q, 2.1);
        divePt(e, tA2); divePt(Math.min(1, e + 0.015), tB2);
        var head = e < 0.985 ? Math.atan2(tB2[1] - tA2[1], tB2[0] - tA2[0]) : 0;
        head = Math.max(-0.42, Math.min(0.5, head));
        P.x = tA2[0]; P.y = tA2[1];
        P.rot = head * (1 - smooth((q - 0.7) / 0.3));
        P.sc = lerp(0.6, 1, smooth(q / 0.8));
        var tau = (t - ms(T.dive[1])) / 1000;
        if (tau > 0) P.rot += -0.1 * Math.exp(-3.5 * tau) * Math.sin(TAU * 1.1 * tau);
        P.y += Math.sin(t * 0.0032) * 0.04 * s * smooth(q);
        P.rot += Math.sin(t * 0.0026 + 1) * 0.025 * smooth(q);
        if (T.loop) {
          var lq = prog(t, T.loop);
          if (lq > 0 && lq < 1) {
            var th = TAU * easeInOut(lq), R = 0.6 * s;
            P.x += R * Math.sin(th); P.y += -R + R * Math.cos(th); P.rot -= th;
          }
        }
        if (T.rise) {
          var rq = prog(t, T.rise);
          if (rq > 0) {
            var re = Math.pow(rq, 1.5), pop = 0.2 * s;
            P.y = lerp(P.y, Lx.ssy - pop, re); P.x += 0.22 * s * smooth(rq);
            P.rot += -0.36 * Math.sin(Math.PI * Math.min(1, rq * 1.08));
            var ta = (t - ms(T.rise[1])) / 1000;
            if (ta > 0) {
              P.y = Lx.ssy - pop * Math.exp(-4.2 * ta) * Math.cos(TAU * 1.25 * ta) + Math.sin(t * 0.0042) * 0.03 * s * (1 - Math.exp(-3 * ta));
              P.rot = 0.1 * Math.exp(-3.8 * ta) * Math.sin(TAU * 1.3 * ta) + Math.sin(t * 0.0033) * 0.025;
            }
          }
        }
        return P;
      }
      function toWorld(P, lx, ly, out) {
        var c = Math.cos(P.rot), sn = Math.sin(P.rot), k = s * P.sc;
        out[0] = P.x + (c * lx - sn * ly) * k; out[1] = P.y + (sn * lx + c * ly) * k;
        return out;
      }
      function lightAt(t) {
        var q = t - ms(T.light);
        if (q < 0) return 0;
        if (q < 50) return 0.9; if (q < 110) return 0.12; if (q < 160) return 1; if (q < 200) return 0.35;
        return 1;
      }

      // ─── the fish: 0 clownfish, 1 blue tang, 2 puffer, then a school in palette colours ───
      var NS = isSuper ? 15 : 13, NF = NS + 3;
      var fish = [];
      (function () {
        var hero = [Math.round(NF * 0.88), Math.round(NF * 0.12), Math.round(NF * 0.5)], used = {}, k, free = [];
        for (k = 0; k < 3; k++) used[hero[k]] = 1;
        for (k = 0; k < NF; k++) if (!used[k]) free.push(k);
        var span = (T.fish[1] - T.fish[0]) * dur;
        for (k = 0; k < NF; k++) {
          var f = { type: k < 3 ? k : 3, slot: (k < 3 ? hero[k] : free[k - 3]) / NF, ph: rnd(0, TAU), bob: rnd(0.7, 1.3),
                    col: SCOL[(k - 3 + SCOL.length) % SCOL.length], swing: k % 2 ? 1 : -1, x0: 0, y0: 0, tA: 0, tB: 0 };
          if (k < 3) { f.tA = ms(T.hero) + k * 0.018 * dur; f.tB = f.tA + span * 0.85 + 0.03 * dur; }
          else { var j = k - 3; f.tA = ms(T.fish[0]) + (j / (NS - 1)) * span * 0.42; f.tB = f.tA + span * 0.58; }
          f.sz = k < 3 ? 0.62 : 0.47;
          fish.push(f);
        }
      })();
      function placeFish() {
        for (var k = 0; k < NF; k++) {
          var f = fish[k];
          if (k === 0) { f.x0 = Lx.anX; f.y0 = Lx.anY + 0.05 * s; }
          else if (k === 1) { f.x0 = Lx.fanX; f.y0 = Lx.fanY - 0.25 * s; }
          else if (k === 2) { f.x0 = Lx.rkX + 0.1 * s; f.y0 = Lx.rkY - 0.05 * s; }
          else {
            var u = f.slot, left = u > 0.5;
            f.x0 = left ? -0.7 * s : W + 0.7 * s;
            f.y0 = Lx.fy + Math.sin(-Math.PI / 2 + u * TAU) * Lx.cry * 1.1 + (k % 3 - 1) * 0.3 * s;
          }
        }
      }
      placeFish();
      var CP = [0, 0];
      function formPt(u, t, out) {
        var a = -Math.PI / 2 + u * TAU;
        var x = Lx.fx + Math.cos(a) * Lx.crx, y = Lx.fy + Math.sin(a) * Lx.cry;
        var mh = easeInOut(prog(t, T.heart));
        if (mh > 0) { curveAt(HEART, u, CP); x = lerp(x, Lx.sx + CP[0] * Lx.hk, mh); y = lerp(y, Lx.hy + CP[1] * Lx.hk, mh); }
        if (T.star) {
          var mst = easeInOut(prog(t, T.star));
          if (mst > 0) { curveAt(STAR, u, CP); x = lerp(x, Lx.sx + CP[0] * Lx.stR, mst); y = lerp(y, Lx.sty + CP[1] * Lx.stR, mst); }
        }
        out[0] = x; out[1] = y; return out;
      }
      function uAt(t) { return 0.06 * Math.max(0, t - ms(T.fish[0])) / 1000 + (T.loop ? 0.14 * easeInOut(prog(t, T.loop)) : 0); }
      function fishPos(f, t, out) {
        formPt(f.slot + uAt(t), t, out);
        var bobY = Math.sin(t * 0.004 * f.bob + f.ph) * 0.035 * s;
        if (t < f.tB) {
          var q = clamp01((t - f.tA) / (f.tB - f.tA));
          if (f.type < 3) {      // rise straight out of the hiding spot, then curve into the slot
            var e = smooth(q), m = 1 - e, cx = f.x0, cy = f.y0 - 1.25 * s;
            out[0] = m * m * f.x0 + 2 * m * e * cx + e * e * out[0];
            out[1] = m * m * f.y0 + 2 * m * e * cy + e * e * out[1];
            bobY *= e;
          } else {
            var e2 = 1 - Math.pow(1 - q, 2.2);
            out[0] = lerp(f.x0, out[0], e2); out[1] = lerp(f.y0, out[1], e2) + Math.sin(Math.PI * e2) * 0.4 * s * f.swing;
            bobY *= e2;
          }
        }
        out[1] += bobY;
        return out;
      }

      // ─── particles ───
      var snow = [];
      for (var sn0 = 0; sn0 < 46; sn0++) snow.push({ x: Math.random(), y: Math.random(), r: rnd(0.5, 1.6), sp: rnd(4, 12), ph: rnd(0, TAU), a: rnd(0.2, 0.55) });
      // bubbles: from the propeller (dense while diving / looping / rising), from the reef, and "hello" bubbles from the three friends
      var bubs = [];
      (function () {
        var t = 0, endT = dur;
        while (t < endT) {
          var fast = t < ms(T.dive[1]) || (T.loop && t > ms(T.loop[0]) && t < ms(T.loop[1])) || (T.rise && t > ms(T.rise[0]) && t < ms(T.rise[1]));
          bubs.push({ t0: t, src: -1, r: rnd(0.035, 0.085), life: rnd(900, 1500), wob: rnd(0.03, 0.08), ph: rnd(0, TAU), jx: rnd(-0.08, 0.08), jy: rnd(-0.12, 0.12), v: rnd(0.9, 1.4), lv: -1, x0: 0, y0: 0 });
          t += fast ? rnd(16, 30) : rnd(80, 140);
        }
        for (var k = 0; k < 9; k++) bubs.push({ t0: rnd(0, dur * 0.85), src: -2 - (k % 3), r: rnd(0.03, 0.06), life: rnd(1400, 2200), wob: rnd(0.03, 0.06), ph: rnd(0, TAU), jx: rnd(-0.1, 0.1), jy: 0, v: rnd(0.6, 0.9), lv: -1, x0: 0, y0: 0 });
        for (k = 0; k < 9; k++) bubs.push({ t0: 0, src: k % 3, ord: Math.floor(k / 3), r: rnd(0.04, 0.07), life: rnd(900, 1300), wob: rnd(0.02, 0.05), ph: rnd(0, TAU), jx: rnd(-0.05, 0.05), jy: 0, v: rnd(0.8, 1.1), lv: -1, x0: 0, y0: 0 });
      })();
      var reefSpots = [[0.2, 0], [0.6, 0], [0.85, 0]];
      // splash droplets + spout bubbles (super)
      var drops = [], spout = [];
      if (isSuper) {
        for (var dk = 0; dk < 26; dk++) drops.push({ vx: rnd(-1.7, 1.7), vy: -rnd(2.2, 3.4), r: rnd(0.03, 0.065), dl: rnd(0, 90), side: rnd(-1.1, 1.1) });
        for (var sk = 0; sk < 30; sk++) spout.push({ band: sk % 6, side: sk % 2 ? 1 : -1, dl: (sk / 30) * 0.42, r: rnd(0.045, 0.07), ph: rnd(0, TAU) });
      }

      // ─── praise + points ───
      var txt = document.createElement('div');
      txt.dir = 'rtl';
      txt.textContent = praise;
      txt.style.cssText =
        'position:absolute;left:50%;top:13%;transform:translate(-50%,-50%) scale(0);opacity:0;' +
        'font-weight:900;white-space:nowrap;text-align:center;will-change:transform,opacity;' +
        'color:' + textCol + ';font-size:' + (isSuper ? 'clamp(34px,8vw,84px)' : 'clamp(28px,5.6vw,58px)') + ';' +
        'text-shadow:0 0 18px ' + hexA(primary, 0.95) + ',0 0 46px ' + hexA(glow, 0.55) + ',0 2px 5px rgba(0,0,0,.45)';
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

      // ── the kitten captain (kitten units) ──
      function kEye(ex, ey, rx, ry, st, side) {
        ctx.lineCap = 'round';
        if (st.happy) {
          ctx.strokeStyle = KIT.line; ctx.lineWidth = 0.034;
          ctx.beginPath(); ctx.arc(ex, ey + 0.035, 0.06, Math.PI + 0.4, TAU - 0.4); ctx.stroke();
          return;
        }
        var o = st.open;
        if (o < 0.2) {
          ctx.strokeStyle = KIT.line; ctx.lineWidth = 0.03;
          ctx.beginPath(); ctx.arc(ex, ey - 0.02, 0.058, 0.42, Math.PI - 0.42); ctx.stroke();
          return;
        }
        var cy = ey + ry * (1 - o) * 0.5, ryo = ry * o;
        ctx.save();
        ctx.beginPath(); ctx.ellipse(ex, cy, rx, ryo, 0, 0, TAU); ctx.clip();
        var g = ctx.createLinearGradient(0, ey - ry, 0, ey + ry);
        g.addColorStop(0, KIT.iris0); g.addColorStop(0.72, KIT.iris1); g.addColorStop(1, mixHex(KIT.iris1, '#FFFFFF', 0.45));
        ctx.fillStyle = g; ctx.fillRect(ex - rx, cy - ryo, rx * 2, ryo * 2);
        var lx = st.lx * 0.016, ly = st.ly * 0.014;
        ctx.fillStyle = '#140C1E'; ctx.beginPath(); ctx.ellipse(ex + lx, ey + ly + 0.004, rx * 0.54, ry * 0.68, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(ex + rx * 0.28 + lx, ey - ry * 0.34 + ly, rx * 0.44, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(ex - rx * 0.34 + lx, ey + ry * 0.32 + ly, rx * 0.19, 0, TAU); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = KIT.line; ctx.lineWidth = 0.024;
        ctx.beginPath(); ctx.ellipse(ex, cy, rx, ryo, 0, 0, TAU); ctx.stroke();
        ctx.lineWidth = 0.018;
        var ox0 = ex + side * rx * 0.8, oy0 = cy - ryo * 0.55;
        ctx.beginPath(); ctx.moveTo(ox0, oy0); ctx.lineTo(ox0 + side * 0.042, oy0 - 0.034);
        ctx.moveTo(ex + side * rx * 0.97, cy - ryo * 0.18); ctx.lineTo(ex + side * rx * 0.97 + side * 0.048, cy - ryo * 0.18 - 0.012);
        ctx.stroke();
      }
      function kHead(st) {
        var sd, i;
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        for (sd = -1; sd <= 1; sd += 2) {
          ctx.save(); ctx.translate(sd * 0.19, -0.14); ctx.rotate(sd * (0.32 + st.ear));
          var w = 0.125;
          ctx.beginPath(); ctx.moveTo(-w, 0.06); ctx.quadraticCurveTo(-w * 0.55, -0.16, -0.01, -0.27);
          ctx.quadraticCurveTo(0.01, -0.285, 0.025, -0.265); ctx.quadraticCurveTo(w * 0.6, -0.15, w, 0.06); ctx.closePath();
          ctx.fillStyle = sd > 0 ? KIT.patch : KIT.fur; ctx.fill(); ctx.lineWidth = 0.03; ctx.strokeStyle = KIT.line; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-w * 0.55, 0.03); ctx.quadraticCurveTo(-w * 0.3, -0.11, 0.004, -0.19); ctx.quadraticCurveTo(w * 0.32, -0.1, w * 0.55, 0.03); ctx.closePath();
          ctx.fillStyle = KIT.earIn; ctx.fill();
          ctx.restore();
        }
        function hp() {
          ctx.beginPath(); ctx.ellipse(0, 0, 0.315, 0.262, 0, 0, TAU);
          for (var q = -1; q <= 1; q += 2) {
            for (var m = 0; m < 6; m++) { var f = CHEEK[q > 0 ? m : 5 - m]; if (m) ctx.lineTo(q * f[0], f[1]); else ctx.moveTo(q * f[0], f[1]); }
            ctx.closePath();
          }
        }
        hp(); ctx.lineWidth = 0.06; ctx.strokeStyle = KIT.line; ctx.stroke();
        var hg = ctx.createRadialGradient(-0.08, -0.1, 0.02, 0, 0.02, 0.36);
        hg.addColorStop(0, '#FFFFFF'); hg.addColorStop(0.6, KIT.fur); hg.addColorStop(1, KIT.furSh);
        hp(); ctx.fillStyle = hg; ctx.fill();
        ctx.save(); hp(); ctx.clip();
        ctx.fillStyle = KIT.patch; ctx.beginPath(); ctx.ellipse(0.2, -0.17, 0.19, 0.14, 0.45, 0, TAU); ctx.fill();
        ctx.fillStyle = hexA(KIT.patchDk, 0.35); ctx.beginPath(); ctx.ellipse(0.25, -0.13, 0.11, 0.06, 0.45, 0, TAU); ctx.fill();
        ctx.restore();
        ctx.fillStyle = 'rgba(255,120,165,.55)';
        ctx.beginPath(); ctx.ellipse(-0.2, 0.085, 0.055, 0.03, 0, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.ellipse(0.2, 0.085, 0.055, 0.03, 0, 0, TAU); ctx.fill();
        kEye(-0.125, -0.005, 0.075, 0.09, st, -1);
        kEye(0.125, -0.005, 0.075, 0.09, st, 1);
        // nose + mouth
        ctx.beginPath(); ctx.moveTo(-0.032, 0.068); ctx.lineTo(0.032, 0.068); ctx.quadraticCurveTo(0.03, 0.082, 0, 0.098); ctx.quadraticCurveTo(-0.03, 0.082, -0.032, 0.068); ctx.closePath();
        ctx.fillStyle = KIT.nose; ctx.fill(); ctx.lineWidth = 0.014; ctx.strokeStyle = KIT.line; ctx.stroke();
        ctx.strokeStyle = KIT.line; ctx.lineWidth = 0.018;
        if (st.mouth) {
          ctx.beginPath(); ctx.moveTo(-0.065, 0.115);
          ctx.quadraticCurveTo(0, 0.25, 0.065, 0.115); ctx.quadraticCurveTo(0, 0.135, -0.065, 0.115); ctx.closePath();
          ctx.fillStyle = '#7A2446'; ctx.fill();
          ctx.save(); ctx.clip(); ctx.fillStyle = '#FF8DAE'; ctx.beginPath(); ctx.ellipse(0, 0.21, 0.045, 0.035, 0, 0, TAU); ctx.fill(); ctx.restore();
          ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, 0.098); ctx.lineTo(0, 0.12); ctx.stroke();
        } else {
          ctx.beginPath(); ctx.moveTo(0, 0.098); ctx.lineTo(0, 0.115);
          ctx.moveTo(-0.06, 0.105); ctx.quadraticCurveTo(-0.03, 0.15, 0, 0.115); ctx.quadraticCurveTo(0.03, 0.15, 0.06, 0.105); ctx.stroke();
        }
        ctx.strokeStyle = hexA(KIT.line, 0.5); ctx.lineWidth = 0.01;
        ctx.beginPath();
        for (sd = -1; sd <= 1; sd += 2) for (i = 0; i < 2; i++) {
          var wx = sd * 0.12, wy = 0.09 + i * 0.025;
          ctx.moveTo(wx, wy); ctx.quadraticCurveTo(wx + sd * 0.12, wy - 0.025 + i * 0.015, wx + sd * 0.24, wy - 0.04 + i * 0.04);
        }
        ctx.stroke();
        // the captain's hat (tilted a little, between the ears)
        ctx.save(); ctx.translate(0.02, -0.215); ctx.rotate(-0.14);
        var crown = function () {
          ctx.beginPath(); ctx.moveTo(-0.17, 0.0);
          ctx.bezierCurveTo(-0.22, -0.11, -0.14, -0.19, 0.0, -0.19);
          ctx.bezierCurveTo(0.15, -0.19, 0.23, -0.11, 0.18, 0.0); ctx.closePath();
        };
        crown(); ctx.lineWidth = 0.05; ctx.strokeStyle = '#1C2450'; ctx.stroke();
        var cg = ctx.createLinearGradient(0, -0.19, 0, 0);
        cg.addColorStop(0, '#FFFFFF'); cg.addColorStop(1, '#D8E0F0');
        crown(); ctx.fillStyle = cg; ctx.fill();
        ctx.save(); crown(); ctx.clip();
        ctx.fillStyle = '#26346E'; ctx.fillRect(-0.25, -0.055, 0.5, 0.06);
        ctx.restore();
        ctx.beginPath(); ctx.moveTo(-0.17, -0.005); ctx.quadraticCurveTo(0.01, 0.09, 0.2, -0.005); ctx.quadraticCurveTo(0.01, 0.035, -0.17, -0.005); ctx.closePath();
        ctx.fillStyle = '#1A2350'; ctx.fill(); ctx.lineWidth = 0.016; ctx.strokeStyle = '#0E1430'; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(0.06, 0.02, 0.06, 0.012, 0.15, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(0.005, -0.1, 0.042, 0, TAU);
        ctx.fillStyle = '#FFD24A'; ctx.fill(); ctx.lineWidth = 0.012; ctx.strokeStyle = '#9A6210'; ctx.stroke();
        ctx.strokeStyle = '#9A6210'; ctx.lineWidth = 0.01; ctx.beginPath();
        ctx.moveTo(0.005, -0.125); ctx.lineTo(0.005, -0.075); ctx.moveTo(-0.015, -0.085); ctx.quadraticCurveTo(0.005, -0.07, 0.025, -0.085); ctx.stroke();
        ctx.restore();
      }
      function paw(x, y, r) {
        ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.92, 0, 0, TAU);
        ctx.fillStyle = KIT.fur; ctx.fill(); ctx.lineWidth = 0.026; ctx.strokeStyle = KIT.line; ctx.stroke();
        ctx.fillStyle = '#FFA9C0';
        ctx.beginPath(); ctx.ellipse(x, y + r * 0.18, r * 0.36, r * 0.28, 0, 0, TAU); ctx.fill();
        for (var k = -1; k <= 1; k++) { ctx.beginPath(); ctx.arc(x + k * r * 0.42, y - r * 0.38 + Math.abs(k) * r * 0.1, r * 0.15, 0, TAU); ctx.fill(); }
      }
      // inside the front porthole: cabin light, ship's wheel, the kitten in a sailor top, a waving paw
      function cabin(st, t) {
        var R = PORT[0][2] - 0.035;
        var ig = ctx.createRadialGradient(-0.1, -0.2, 0.02, 0, 0, R * 1.1);
        ig.addColorStop(0, '#FFF0C2'); ig.addColorStop(0.55, '#FFC86E'); ig.addColorStop(1, '#D98436');
        ctx.fillStyle = ig; ctx.fillRect(-R, -R, R * 2, R * 2);
        ctx.save(); ctx.scale(KS, KS);
        // ship's wheel behind her
        ctx.save(); ctx.translate(-0.36, 0.16); ctx.rotate(t * 0.0006);
        ctx.strokeStyle = '#8A4A1C'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.arc(0, 0, 0.24, 0, TAU); ctx.stroke();
        ctx.lineWidth = 0.035; ctx.beginPath();
        for (var k = 0; k < 8; k++) { var a = k * TAU / 8; ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 0.33, Math.sin(a) * 0.33); }
        ctx.stroke();
        ctx.fillStyle = '#A85E26'; for (k = 0; k < 8; k++) { var a2 = k * TAU / 8; ctx.beginPath(); ctx.arc(Math.cos(a2) * 0.34, Math.sin(a2) * 0.34, 0.035, 0, TAU); ctx.fill(); }
        ctx.beginPath(); ctx.arc(0, 0, 0.06, 0, TAU); ctx.fill();
        ctx.restore();
        // sailor top
        ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.ellipse(0, 0.6, 0.36, 0.3, 0, 0, TAU);
        ctx.fillStyle = '#2E4FA8'; ctx.fill(); ctx.lineWidth = 0.03; ctx.strokeStyle = '#18285A'; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-0.22, 0.36); ctx.lineTo(0, 0.56); ctx.lineTo(0.22, 0.36); ctx.lineTo(0.3, 0.44); ctx.lineTo(0, 0.68); ctx.lineTo(-0.3, 0.44); ctx.closePath();
        ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.strokeStyle = '#18285A'; ctx.lineWidth = 0.02; ctx.stroke();
        ctx.strokeStyle = '#2E4FA8'; ctx.lineWidth = 0.018; ctx.beginPath(); ctx.moveTo(-0.24, 0.43); ctx.lineTo(0, 0.62); ctx.lineTo(0.24, 0.43); ctx.stroke();
        ctx.fillStyle = '#FF5A6E'; ctx.beginPath(); ctx.moveTo(0, 0.56); ctx.lineTo(-0.07, 0.66); ctx.lineTo(0.07, 0.66); ctx.closePath(); ctx.fill();
        // head
        ctx.save(); ctx.translate(0, 0.06 + st.hy); ctx.rotate(st.tilt); kHead(st); ctx.restore();
        // the waving arm
        ctx.save(); ctx.translate(0.24, 0.46); ctx.rotate(st.wave);
        ctx.lineCap = 'round';
        ctx.strokeStyle = KIT.line; ctx.lineWidth = 0.16; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0.12, -0.36); ctx.stroke();
        ctx.strokeStyle = '#2E4FA8'; ctx.lineWidth = 0.11; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0.06, -0.18); ctx.stroke();
        ctx.strokeStyle = KIT.fur; ctx.beginPath(); ctx.moveTo(0.06, -0.18); ctx.lineTo(0.12, -0.36); ctx.stroke();
        paw(0.13, -0.4, 0.09);
        ctx.restore();
        ctx.restore();
      }
      function porthole(x, y, r, inner, st, t) {
        ctx.save(); ctx.translate(x, y);
        ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r - 0.02, 0, TAU); ctx.clip();
        if (inner) cabin(st, t);
        else {
          var gg = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
          gg.addColorStop(0, '#FFE3A0'); gg.addColorStop(0.45, '#F2A85A'); gg.addColorStop(1, '#8A4E3A');
          ctx.fillStyle = gg; ctx.fillRect(-r, -r, r * 2, r * 2);
        }
        // glass: a cool tint and a curved reflection
        ctx.fillStyle = 'rgba(140,215,255,.1)'; ctx.fillRect(-r, -r, r * 2, r * 2);
        ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = r * 0.1; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(0, 0, r * 0.72, Math.PI * 1.08, Math.PI * 1.42); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.arc(-r * 0.2, -r * 0.62, r * 0.05, 0, TAU); ctx.fill();
        ctx.restore();
        // brass ring with rivets
        var bw = r > 0.15 ? r * 0.2 : r * 0.38;
        ctx.lineWidth = bw + 0.05; ctx.strokeStyle = SUB.line; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
        var rg = ctx.createLinearGradient(-r, -r, r, r);
        rg.addColorStop(0, SUB.brass0); rg.addColorStop(0.5, SUB.brass1); rg.addColorStop(1, SUB.brass2);
        ctx.lineWidth = bw; ctx.strokeStyle = rg; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = bw * 0.25;
        ctx.beginPath(); ctx.arc(0, 0, r + bw * 0.1, Math.PI * 1.05, Math.PI * 1.5); ctx.stroke();
        var nr = r > 0.3 ? 10 : r > 0.15 ? 7 : 5;
        for (var k = 0; k < nr; k++) {
          var a = k / nr * TAU + 0.3, rx = Math.cos(a) * r, ry = Math.sin(a) * r;
          ctx.fillStyle = SUB.brass2; ctx.beginPath(); ctx.arc(rx + 0.006, ry + 0.008, bw * 0.2, 0, TAU); ctx.fill();
          ctx.fillStyle = SUB.rivet; ctx.beginPath(); ctx.arc(rx, ry, bw * 0.17, 0, TAU); ctx.fill();
        }
        ctx.restore();
      }
      function hullPath() {
        ctx.beginPath();
        ctx.moveTo(1.02, 0.02);
        ctx.bezierCurveTo(1.02, -0.4, 0.62, -0.66, 0.02, -0.66);
        ctx.bezierCurveTo(-0.55, -0.66, -0.92, -0.42, -1.08, -0.22);
        ctx.quadraticCurveTo(-1.15, -0.11, -1.15, 0.0);
        ctx.quadraticCurveTo(-1.15, 0.11, -1.08, 0.22);
        ctx.bezierCurveTo(-0.92, 0.42, -0.55, 0.64, 0.02, 0.64);
        ctx.bezierCurveTo(0.62, 0.64, 1.02, 0.42, 1.02, 0.02);
        ctx.closePath();
      }
      function rivet(x, y, r) {
        ctx.fillStyle = SUB.rivetSh; ctx.beginPath(); ctx.arc(x + r * 0.35, y + r * 0.45, r, 0, TAU); ctx.fill();
        ctx.fillStyle = SUB.rivet; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
      }
      function finPath(sg) {
        ctx.beginPath(); ctx.moveTo(-0.74, sg * 0.5);
        ctx.quadraticCurveTo(-0.98, sg * 0.8, -1.27, sg * 0.82);
        ctx.quadraticCurveTo(-1.24, sg * 0.5, -1.07, sg * 0.18);
        ctx.closePath();
      }
      // the whole submarine; P = pose, st = { light, prop, peri, kitten state }
      function drawSub(P, t, st) {
        var LW = 0.035, i, k;
        ctx.save();
        ctx.translate(P.x, P.y); ctx.rotate(P.rot); ctx.scale(s * P.sc, s * P.sc);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        // tail fins (behind the hull)
        for (k = -1; k <= 1; k += 2) {
          finPath(k); ctx.lineWidth = LW * 2; ctx.strokeStyle = finDk; ctx.stroke();
          var fg = ctx.createLinearGradient(-0.8, 0, -1.25, k * 0.8);
          fg.addColorStop(0, mixHex(finCol, '#FFFFFF', 0.35)); fg.addColorStop(1, finCol);
          finPath(k); ctx.fillStyle = fg; ctx.fill();
        }
        // propeller: shaft, blur disc, three blades turning about the long axis
        var px = -1.29, ph = st.prop;
        ctx.strokeStyle = SUB.line; ctx.lineWidth = 0.075; ctx.beginPath(); ctx.moveTo(-1.12, 0); ctx.lineTo(px, 0); ctx.stroke();
        ctx.strokeStyle = SUB.brass1; ctx.lineWidth = 0.035; ctx.stroke();
        ctx.fillStyle = 'rgba(255,236,190,.2)'; ctx.beginPath(); ctx.ellipse(px, 0, 0.06, 0.33, 0, 0, TAU); ctx.fill();
        for (var pass = 0; pass < 2; pass++) {
          for (k = 0; k < 3; k++) {
            var a = ph + k * TAU / 3, sy = Math.sin(a), cz = Math.cos(a);
            if ((cz < 0) !== (pass === 0)) continue;
            ctx.beginPath(); ctx.ellipse(px, sy * 0.16, 0.055, Math.abs(sy) * 0.15 + 0.02, 0, 0, TAU);
            ctx.fillStyle = pass ? SUB.brass1 : SUB.brass2; ctx.fill(); ctx.lineWidth = 0.022; ctx.strokeStyle = SUB.line; ctx.stroke();
          }
          if (!pass) { ctx.beginPath(); ctx.ellipse(px - 0.01, 0, 0.05, 0.075, 0, 0, TAU); ctx.fillStyle = SUB.brass0; ctx.fill(); ctx.lineWidth = 0.022; ctx.strokeStyle = SUB.line; ctx.stroke(); }
        }
        // periscope (swivels) behind the tower
        var pk = Math.cos(st.peri);
        ctx.strokeStyle = SUB.line; ctx.lineWidth = 0.11; ctx.beginPath(); ctx.moveTo(0.02, -0.92); ctx.lineTo(0.02, -1.34); ctx.stroke();
        ctx.strokeStyle = '#F2B632'; ctx.lineWidth = 0.065; ctx.stroke();
        ctx.save(); ctx.translate(0.02, -1.38); ctx.scale(pk >= 0 ? Math.max(0.25, pk) : Math.min(-0.25, pk), 1);
        ctx.beginPath(); ctx.moveTo(-0.07, -0.06); ctx.lineTo(0.15, -0.06); ctx.quadraticCurveTo(0.2, -0.06, 0.2, 0); ctx.quadraticCurveTo(0.2, 0.06, 0.15, 0.06); ctx.lineTo(-0.07, 0.06); ctx.closePath();
        ctx.fillStyle = '#FFC93A'; ctx.fill(); ctx.lineWidth = LW * 0.8; ctx.strokeStyle = SUB.line; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0.2, 0, 0.03, 0.05, 0, 0, TAU); ctx.fillStyle = '#8FE3FF'; ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(0.198, -0.018, 0.012, 0, TAU); ctx.fill();
        ctx.restore();
        // conning tower + hatch
        var tower = function () {
          ctx.beginPath(); ctx.moveTo(-0.44, -0.5); ctx.lineTo(-0.38, -0.9);
          ctx.quadraticCurveTo(-0.36, -0.99, -0.26, -0.99); ctx.lineTo(0.06, -0.99);
          ctx.quadraticCurveTo(0.15, -0.99, 0.17, -0.9); ctx.lineTo(0.24, -0.5); ctx.closePath();
        };
        ctx.beginPath(); ctx.ellipse(HATCH[0], HATCH[1] + 0.02, 0.13, 0.065, 0, Math.PI, 0); ctx.closePath();
        ctx.fillStyle = '#F0A82A'; ctx.fill(); ctx.lineWidth = LW; ctx.strokeStyle = SUB.line; ctx.stroke();
        tower(); ctx.lineWidth = LW * 2; ctx.strokeStyle = SUB.line; ctx.stroke();
        var tg = ctx.createLinearGradient(-0.44, 0, 0.24, 0);
        tg.addColorStop(0, SUB.light); tg.addColorStop(0.45, SUB.body); tg.addColorStop(1, SUB.shade);
        tower(); ctx.fillStyle = tg; ctx.fill();
        for (k = 0; k < 4; k++) rivet(-0.3 + k * 0.12, -0.93, 0.02);
        porthole(-0.1, -0.74, 0.08, false, st, t);
        // hull: outline, body gradient, shading, stripe, seams, rivets
        hullPath(); ctx.lineWidth = LW * 2; ctx.strokeStyle = SUB.line; ctx.stroke();
        var hg = ctx.createLinearGradient(0, -0.66, 0, 0.64);
        hg.addColorStop(0, SUB.light); hg.addColorStop(0.3, SUB.body); hg.addColorStop(0.72, '#F8B52A'); hg.addColorStop(1, SUB.shade);
        hullPath(); ctx.fillStyle = hg; ctx.fill();
        ctx.save(); hullPath(); ctx.clip();
        // underwater bounce light on the belly + a darker tail
        var bg2 = ctx.createRadialGradient(0.1, 0.9, 0.1, 0.1, 0.9, 0.75);
        bg2.addColorStop(0, hexA(waterHi, 0.45)); bg2.addColorStop(1, hexA(waterHi, 0));
        ctx.fillStyle = bg2; ctx.fillRect(-1.2, 0.1, 2.3, 0.6);
        var tg2 = ctx.createLinearGradient(-1.15, 0, -0.4, 0);
        tg2.addColorStop(0, 'rgba(160,70,10,.35)'); tg2.addColorStop(1, 'rgba(160,70,10,0)');
        ctx.fillStyle = tg2; ctx.fillRect(-1.2, -0.7, 0.8, 1.4);
        // stripe
        ctx.beginPath(); ctx.moveTo(-1.2, 0.12); ctx.quadraticCurveTo(0, 0.5, 1.12, 0.1); ctx.lineTo(1.12, 0.27);
        ctx.quadraticCurveTo(0, 0.68, -1.2, 0.28); ctx.closePath();
        var sgr = ctx.createLinearGradient(0, 0.2, 0, 0.5);
        sgr.addColorStop(0, mixHex(finCol, '#FFFFFF', 0.25)); sgr.addColorStop(1, finCol);
        ctx.fillStyle = sgr; ctx.fill(); ctx.lineWidth = LW * 0.8; ctx.strokeStyle = finDk; ctx.stroke();
        // seams
        ctx.strokeStyle = 'rgba(150,80,10,.55)'; ctx.lineWidth = 0.02;
        ctx.beginPath(); ctx.moveTo(-0.6, -0.61); ctx.quadraticCurveTo(-0.54, 0, -0.6, 0.6);
        ctx.moveTo(0.88, -0.36); ctx.quadraticCurveTo(0.95, 0, 0.88, 0.36); ctx.stroke();
        // specular highlight along the top
        ctx.fillStyle = 'rgba(255,255,255,.5)';
        ctx.beginPath(); ctx.ellipse(0.02, -0.5, 0.5, 0.075, -0.04, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.35)';
        ctx.beginPath(); ctx.ellipse(0.72, -0.36, 0.1, 0.05, 0.6, 0, TAU); ctx.fill();
        ctx.restore();
        for (i = 0; i < 6; i++) { var ry2 = -0.48 + i * 0.13; rivet(-0.575 + Math.abs(ry2) * -0.06, ry2, 0.022); }
        for (i = 0; i < 4; i++) rivet(0.905, -0.26 + i * 0.17, 0.02);
        for (i = 0; i < 9; i++) { var u = 0.08 + i * 0.105, m = 1 - u; rivet(m * m * -1.2 + 2 * m * u * 0 + u * u * 1.12, m * m * 0.2 + 2 * m * u * 0.59 + u * u * 0.185, 0.02); }
        // side fin
        ctx.beginPath(); ctx.moveTo(-0.42, 0.1); ctx.quadraticCurveTo(-0.78, 0.06, -0.96, 0.28); ctx.quadraticCurveTo(-0.68, 0.34, -0.42, 0.24); ctx.closePath();
        ctx.fillStyle = finCol; ctx.fill(); ctx.lineWidth = LW; ctx.strokeStyle = finDk; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(-0.6, 0.14, 0.12, 0.025, -0.15, 0, TAU); ctx.fill();
        // portholes
        porthole(PORT[1][0], PORT[1][1], PORT[1][2], false, st, t);
        porthole(PORT[2][0], PORT[2][1], PORT[2][2], false, st, t);
        porthole(PORT[0][0], PORT[0][1], PORT[0][2], true, st, t);
        // headlight
        ctx.save(); ctx.translate(LAMP[0], LAMP[1]);
        ctx.beginPath(); ctx.moveTo(-0.08, -0.1); ctx.lineTo(0.04, -0.11); ctx.lineTo(0.04, 0.11); ctx.lineTo(-0.08, 0.1); ctx.closePath();
        ctx.fillStyle = SUB.brass1; ctx.fill(); ctx.lineWidth = LW * 0.8; ctx.strokeStyle = SUB.line; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0.045, 0, 0.045, 0.11, 0, 0, TAU);
        ctx.fillStyle = st.light > 0.5 ? '#FFFBE0' : '#9FB8C8'; ctx.fill(); ctx.stroke();
        ctx.restore();
        ctx.restore();
      }

      // ── fish (fish units: nose at +0.46, tail tip at -0.62) ──
      function fishBody(k) {
        ctx.beginPath();
        ctx.moveTo(0.46, 0.02);
        ctx.bezierCurveTo(0.46, -0.24 * k, 0.2, -0.34 * k, -0.06, -0.31 * k);
        ctx.bezierCurveTo(-0.26, -0.28 * k, -0.36, -0.12 * k, -0.4, 0);
        ctx.bezierCurveTo(-0.36, 0.12 * k, -0.26, 0.27 * k, -0.06, 0.29 * k);
        ctx.bezierCurveTo(0.2, 0.32 * k, 0.46, 0.24 * k, 0.46, 0.02);
        ctx.closePath();
      }
      function tailFin(wag, col, line) {
        ctx.save(); ctx.translate(-0.34, 0); ctx.rotate(wag);
        ctx.beginPath(); ctx.moveTo(0.04, 0);
        ctx.quadraticCurveTo(-0.1, -0.1, -0.28, -0.25);
        ctx.quadraticCurveTo(-0.2, 0, -0.28, 0.25);
        ctx.quadraticCurveTo(-0.1, 0.1, 0.04, 0);
        ctx.closePath();
        ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 0.045; ctx.strokeStyle = line; ctx.stroke();
        ctx.strokeStyle = hexA(line, 0.35); ctx.lineWidth = 0.02; ctx.beginPath();
        ctx.moveTo(-0.04, -0.02); ctx.lineTo(-0.2, -0.16); ctx.moveTo(-0.04, 0.02); ctx.lineTo(-0.2, 0.16); ctx.stroke();
        ctx.restore();
      }
      function finTop(col, line, h) {
        ctx.beginPath(); ctx.moveTo(-0.22, -0.26); ctx.quadraticCurveTo(-0.12, -0.3 - h, 0.12, -0.3); ctx.closePath();
        ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 0.04; ctx.strokeStyle = line; ctx.stroke();
      }
      function finSide(col, line, flap) {
        ctx.save(); ctx.translate(0.04, 0.08); ctx.rotate(0.5 + flap);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-0.1, 0.1, -0.16, 0.02); ctx.quadraticCurveTo(-0.08, -0.04, 0, 0);
        ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 0.03; ctx.strokeStyle = line; ctx.stroke();
        ctx.restore();
      }
      function fishEye(x, y, r, happy, line) {
        if (happy) {
          ctx.strokeStyle = line; ctx.lineWidth = 0.045; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.arc(x, y + r * 0.4, r * 0.7, Math.PI + 0.35, TAU - 0.35); ctx.stroke();
          return;
        }
        ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 0.03; ctx.strokeStyle = line; ctx.stroke();
        ctx.fillStyle = '#16102A'; ctx.beginPath(); ctx.arc(x + r * 0.16, y + r * 0.06, r * 0.66, 0, TAU); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(x + r * 0.32, y - r * 0.26, r * 0.3, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(x - r * 0.05, y + r * 0.32, r * 0.13, 0, TAU); ctx.fill();
      }
      function smile(line) {
        ctx.strokeStyle = line; ctx.lineWidth = 0.035; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(0.43, 0.07); ctx.quadraticCurveTo(0.39, 0.13, 0.33, 0.1); ctx.stroke();
        ctx.fillStyle = 'rgba(255,110,150,.5)'; ctx.beginPath(); ctx.ellipse(0.24, 0.12, 0.06, 0.035, 0, 0, TAU); ctx.fill();
      }
      function drawFish(f, x, y, ang, t, puff) {
        var sz = f.sz * s, ca = Math.cos(ang), face = Math.max(-1, Math.min(1, ca * 3));
        if (Math.abs(face) < 0.22) face = face < 0 ? -0.22 : 0.22;
        var tilt = Math.max(-0.9, Math.min(0.9, Math.atan2(Math.sin(ang), Math.abs(ca))));
        var happy = t > tHeart + 120;
        var wag = Math.sin(t * 0.018 + f.ph) * 0.32, flap = Math.sin(t * 0.014 + f.ph) * 0.35;
        ctx.save(); ctx.translate(x, y); ctx.scale(face * sz, sz); ctx.rotate(tilt);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        var line, g;
        if (f.type === 2) {            // puffer: round, puffs up happily
          var R = 0.3 + 0.14 * puff;
          line = '#6A4410';
          tailFin(wag, '#FFCB5A', line);
          if (puff > 0.05) {
            ctx.fillStyle = '#F2C45E'; ctx.strokeStyle = line; ctx.lineWidth = 0.025;
            for (var k = 0; k < 18; k++) {
              var a = k / 18 * TAU, l = R + 0.08 * puff;
              ctx.beginPath(); ctx.moveTo(Math.cos(a - 0.12) * R * 0.97, Math.sin(a - 0.12) * R * 0.97);
              ctx.lineTo(Math.cos(a) * l, Math.sin(a) * l); ctx.lineTo(Math.cos(a + 0.12) * R * 0.97, Math.sin(a + 0.12) * R * 0.97);
              ctx.fill(); ctx.stroke();
            }
          }
          ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU);
          g = ctx.createRadialGradient(-R * 0.3, -R * 0.4, R * 0.1, 0, 0, R);
          g.addColorStop(0, '#FFF6CF'); g.addColorStop(0.6, '#FFE07A'); g.addColorStop(1, '#F0B642');
          ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 0.045; ctx.strokeStyle = line; ctx.stroke();
          ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.clip();
          ctx.fillStyle = '#FFFBEA'; ctx.beginPath(); ctx.ellipse(0, R * 0.75, R * 0.9, R * 0.5, 0, 0, TAU); ctx.fill();
          ctx.fillStyle = 'rgba(160,100,30,.45)';
          for (k = 0; k < 7; k++) { ctx.beginPath(); ctx.arc(-R * 0.55 + (k % 4) * R * 0.32, -R * 0.55 + Math.floor(k / 4) * R * 0.3, R * 0.07, 0, TAU); ctx.fill(); }
          ctx.restore();
          finSide('#FFCB5A', line, flap);
          fishEye(R * 0.42, -R * 0.2, 0.1 + 0.02 * puff, puff > 0.5 || happy, '#3A2408');
          ctx.fillStyle = 'rgba(255,110,150,.55)'; ctx.beginPath(); ctx.ellipse(R * 0.45, R * 0.25, 0.07, 0.04, 0, 0, TAU); ctx.fill();
          if (puff > 0.4) { ctx.beginPath(); ctx.ellipse(R * 0.86, R * 0.12, 0.04, 0.05, 0, 0, TAU); ctx.fillStyle = '#B0405A'; ctx.fill(); }
          else { ctx.strokeStyle = line; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.moveTo(R * 0.95, R * 0.05); ctx.quadraticCurveTo(R * 0.85, R * 0.2, R * 0.72, R * 0.14); ctx.stroke(); }
          ctx.restore();
          return;
        }
        if (f.type === 0) {            // clownfish
          line = '#2A1206';
          tailFin(wag, '#FF8A1F', line);
          finTop('#FF8A1F', line, 0.12);
          fishBody(1); g = ctx.createLinearGradient(0, -0.32, 0, 0.3);
          g.addColorStop(0, '#FFB766'); g.addColorStop(0.5, '#FF8A1F'); g.addColorStop(1, '#E2620E');
          ctx.fillStyle = g; ctx.fill();
          ctx.save(); fishBody(1); ctx.clip();
          [[0.2, 0.06], [-0.06, 0.07], [-0.32, 0.045]].forEach(function (bd) {
            ctx.beginPath(); ctx.ellipse(bd[0], 0, bd[1], 0.4, 0, 0, TAU);
            ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 0.035; ctx.strokeStyle = line; ctx.stroke();
          });
          ctx.restore();
          fishBody(1); ctx.lineWidth = 0.045; ctx.strokeStyle = line; ctx.stroke();
          finSide('#FF9A3A', line, flap);
        } else if (f.type === 1) {     // blue tang
          line = '#0E1A4A';
          tailFin(wag, '#FFD43B', line);
          finTop('#2F6BFF', line, 0.1);
          fishBody(1.25); g = ctx.createLinearGradient(0, -0.4, 0, 0.36);
          g.addColorStop(0, '#6E9CFF'); g.addColorStop(0.5, '#2F6BFF'); g.addColorStop(1, '#1F45C2');
          ctx.fillStyle = g; ctx.fill();
          ctx.save(); fishBody(1.25); ctx.clip();
          ctx.beginPath(); ctx.moveTo(0.14, -0.1); ctx.bezierCurveTo(0.0, -0.34, -0.3, -0.24, -0.42, -0.06);
          ctx.bezierCurveTo(-0.26, -0.08, -0.1, 0.12, 0.12, 0.02); ctx.closePath();
          ctx.fillStyle = '#121638'; ctx.fill();
          ctx.restore();
          fishBody(1.25); ctx.lineWidth = 0.045; ctx.strokeStyle = line; ctx.stroke();
          finSide('#FFD43B', line, flap);
        } else {                       // a school fish in a palette colour
          var c = f.col;
          line = mixHex(c, '#1A0F2E', 0.62);
          tailFin(wag, mixHex(c, '#FFFFFF', 0.15), line);
          finTop(mixHex(c, '#FFFFFF', 0.3), line, 0.08);
          fishBody(0.95); g = ctx.createLinearGradient(0, -0.3, 0, 0.3);
          g.addColorStop(0, mixHex(c, '#FFFFFF', 0.45)); g.addColorStop(0.55, c); g.addColorStop(1, mixHex(c, '#2A1040', 0.25));
          ctx.fillStyle = g; ctx.fill();
          ctx.save(); fishBody(0.95); ctx.clip();
          ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(0.02, 0, 0.045, 0.34, 0, 0, TAU); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.ellipse(0.05, 0.2, 0.3, 0.09, 0, 0, TAU); ctx.fill();
          ctx.restore();
          fishBody(0.95); ctx.lineWidth = 0.045; ctx.strokeStyle = line; ctx.stroke();
          finSide(mixHex(c, '#FFFFFF', 0.3), line, flap);
        }
        ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.ellipse(0.05, -0.2, 0.14, 0.035, -0.1, 0, TAU); ctx.fill();
        fishEye(0.24, -0.06, 0.1, happy, line);
        smile(line);
        ctx.restore();
      }

      // ── animated reef: kelp ribbons and the clownfish's anemone ──
      var KELP_L = '#3FC27F', KELP_D = '#123A3A';
      function kelpDraw(K, t, lit) {
        var col = mixHex(KELP_D, mixHex(KELP_L, glow, 0.15), lit), dk = mixHex(col, '#06141C', 0.55);
        var by = sandY(K.x) + 0.08 * s;
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        for (var n = 0; n < K.n; n++) {
          var bx = K.x + (n - (K.n - 1) / 2) * 0.16 * s, h = K.h * s * (1 - n * 0.12), seg = 9;
          var px = bx, py = by;
          for (var i = 1; i <= seg; i++) {
            var u = i / seg, sway = Math.sin(t * 0.0016 + K.ph + n * 0.9 + u * 2.2) * 0.22 * s * u;
            var x = bx + sway, y = by - h * u, w = 0.09 * s * (1 - u * 0.55);
            ctx.strokeStyle = dk; ctx.lineWidth = w + 0.035 * s; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke();
            ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke();
            if (i % 2 === 0) {
              var side = (i / 2) % 2 ? 1 : -1;
              ctx.fillStyle = col; ctx.strokeStyle = dk; ctx.lineWidth = 0.018 * s;
              ctx.beginPath(); ctx.ellipse(x + side * 0.08 * s, y + 0.02 * s, 0.1 * s * (1 - u * 0.4), 0.035 * s, side * 0.6, 0, TAU); ctx.fill(); ctx.stroke();
            }
            px = x; py = y;
          }
        }
      }
      function anemoneDraw(t, lit, front) {
        var col = mixHex('#1A1438', mixHex('#E06BFF', primary, 0.3), lit), tip = mixHex('#2A2048', '#FFD0F4', lit), dk = mixHex(col, '#14082A', 0.6);
        var x0 = Lx.anX, y0 = Lx.anY - 0.08 * s, N = 13;
        ctx.lineCap = 'round';
        for (var i = 0; i < N; i++) {
          if ((i % 2 === 0) !== front) continue;
          var a = -Math.PI / 2 + (i - (N - 1) / 2) * 0.17, len = (0.42 + 0.1 * Math.sin(i * 1.7)) * s;
          var sw = Math.sin(t * 0.003 + i * 0.7) * 0.25;
          var bx = x0 + (i - (N - 1) / 2) * 0.045 * s, ex = bx + Math.cos(a + sw) * len, ey = y0 + Math.sin(a + sw) * len;
          var cx = bx + Math.cos(a - sw * 0.5) * len * 0.5, cy = y0 + Math.sin(a - sw * 0.5) * len * 0.5;
          ctx.strokeStyle = dk; ctx.lineWidth = 0.095 * s; ctx.beginPath(); ctx.moveTo(bx, y0); ctx.quadraticCurveTo(cx, cy, ex, ey); ctx.stroke();
          ctx.strokeStyle = col; ctx.lineWidth = 0.06 * s; ctx.stroke();
          ctx.fillStyle = tip; ctx.beginPath(); ctx.arc(ex, ey, 0.04 * s, 0, TAU); ctx.fill();
        }
        if (front) {
          ctx.beginPath(); ctx.ellipse(x0, y0 + 0.04 * s, 0.36 * s, 0.11 * s, 0, 0, TAU);
          ctx.fillStyle = dk; ctx.fill();
          ctx.beginPath(); ctx.ellipse(x0, y0 + 0.03 * s, 0.33 * s, 0.085 * s, 0, 0, TAU);
          ctx.fillStyle = col; ctx.fill();
        }
      }
      function litAt(x, y, R) { var d = Math.sqrt((x - Lx.hitX) * (x - Lx.hitX) + (y - Lx.hitY) * (y - Lx.hitY)); return clamp01((R - d) / (0.8 * s) + 0.5); }

      var raf = 0, killed = false, t0 = performance.now();
      var FP = [0, 0], FQ = [0, 0], WP = [0, 0], WQ = [0, 0];
      var KST = { open: 1, happy: false, mouth: 0, lx: 0, ly: 0, ear: 0, hy: 0, tilt: 0, wave: 0, light: 0, prop: 0, peri: 0 }, SST = KST;

      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280);
        cv.style.opacity = Math.min(clamp01(t / 220), gFade).toFixed(3);
        ctx.clearRect(0, 0, W, H);
        var i, k, f, q;
        subPose(t, SP);
        var light = lightAt(t);
        var revR = Lx.revMax * easeInOut(prog(t, T.reveal));
        var heartDone = clamp01((t - tHeart) / 350), starDone = T.star ? clamp01((t - tStar) / 350) : 0;
        var surfaced = T.rise ? prog(t, T.rise) >= 1 : false;
        var tSplash = T.rise ? ms(T.rise[1]) - 0.025 * dur : 1e9;

        // 1. water, haze and far reef (+ two gulls gliding in the evening sky, super)
        ctx.drawImage(back, 0, 0, W, H);
        if (isSuper) {
          ctx.strokeStyle = 'rgba(255,236,226,.8)'; ctx.lineWidth = Math.max(1.2, 0.024 * s); ctx.lineCap = 'round';
          for (k = 0; k < 2; k++) {
            var gx0 = ((0.3 + k * 0.38 + t * 0.000032 * (k ? 1 : 1.3)) % 1) * W, gy0 = Lx.surf - (0.98 + 0.18 * k) * s + Math.sin(t * 0.002 + k) * 0.05 * s;
            var gw = (0.13 - k * 0.025) * s, fl = Math.sin(t * 0.009 + k * 2) * 0.4;
            ctx.beginPath(); ctx.moveTo(gx0 - gw, gy0 - gw * (0.25 + fl)); ctx.quadraticCurveTo(gx0 - gw * 0.5, gy0 - gw * 0.45, gx0, gy0);
            ctx.quadraticCurveTo(gx0 + gw * 0.5, gy0 - gw * 0.45, gx0 + gw, gy0 - gw * (0.25 + fl)); ctx.stroke();
          }
        }        ctx.save(); ctx.beginPath(); ctx.rect(0, Lx.surf, W, H - Lx.surf); ctx.clip();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.55 + 0.45 * Math.sin(t * 0.0014); ctx.drawImage(raysA, 0, 0, W, H);
        ctx.globalAlpha = 0.55 + 0.45 * Math.sin(t * 0.0011 + 2); ctx.drawImage(raysB, 0, 0, W, H);
        ctx.globalAlpha = 1;
        // drifting specks
        ctx.fillStyle = 'rgba(220,245,255,.5)';
        for (i = 0; i < snow.length; i++) {
          var p = snow[i], yy = Lx.surf + ((p.y * (H - Lx.surf) + t * p.sp * 0.004 * unit * 10) % (H - Lx.surf));
          var xx = p.x * W + Math.sin(t * 0.0009 + p.ph) * 10 * unit;
          ctx.globalAlpha = p.a * (0.6 + 0.4 * Math.sin(t * 0.002 + p.ph));
          ctx.beginPath(); ctx.arc(xx, yy, p.r * Math.max(0.8, unit), 0, TAU); ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';

        // 2. friends rising out of their hiding spots (behind the reef pieces)
        for (k = 0; k < 3; k++) {
          f = fish[k]; q = (t - f.tA) / (f.tB - f.tA);
          if (q <= 0 || q > 0.32) continue;
          fishPos(f, t, FP); fishPos(f, t - 30, FQ);
          drawFish(f, FP[0], FP[1], Math.atan2(FP[1] - FQ[1], FP[0] - FQ[0]), t, 0);
        }

        // 3. the reef: dark until the headlight finds it, then the colours spread out from the beam
        ctx.drawImage(reefDim, 0, 0, W, H);
        var bx0 = 0, by0 = 0, ba = 0;
        if (light > 0) {
          toWorld(SP, LAMP[0] + 0.05, LAMP[1], WP); bx0 = WP[0]; by0 = WP[1];
          ba = Lx.beamA + SP.rot;
        }
        if (revR >= Lx.revMax * 0.999) ctx.drawImage(reefLit, 0, 0, W, H);
        else if (light > 0.5 || revR > 0) {
          ctx.save(); ctx.beginPath();
          if (revR > 0) { ctx.moveTo(Lx.hitX + revR, Lx.hitY); ctx.arc(Lx.hitX, Lx.hitY, revR, 0, TAU); }
          if (light > 0.5) {
            ctx.moveTo(bx0, by0); ctx.lineTo(bx0 + Math.cos(ba - 0.2) * Lx.beamL, by0 + Math.sin(ba - 0.2) * Lx.beamL);
            ctx.lineTo(bx0 + Math.cos(ba + 0.2) * Lx.beamL, by0 + Math.sin(ba + 0.2) * Lx.beamL); ctx.closePath();
          }
          ctx.clip(); ctx.drawImage(reefLit, 0, 0, W, H);
          ctx.restore();
          if (revR > 0) {   // a soft glowing front where the colour spreads
            ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = hexA(glow, 0.18 * (1 - revR / Lx.revMax)); ctx.lineWidth = 0.35 * s;
            ctx.beginPath(); ctx.arc(Lx.hitX, Lx.hitY, revR, 0, TAU); ctx.stroke();
            ctx.globalCompositeOperation = 'source-over';
          }
        }
        for (i = 0; i < Lx.kelp.length; i++) kelpDraw(Lx.kelp[i], t, light > 0.5 ? Math.max(litAt(Lx.kelp[i].x, H - s, revR), 0) : 0);
        var anLit = litAt(Lx.anX, Lx.anY, revR);
        anemoneDraw(t, anLit, false);
        anemoneDraw(t, anLit, true);

        // 4. the headlight beam + its pool of light on the reef
        if (light > 0) {
          ctx.globalCompositeOperation = 'lighter';
          var bl = Lx.beamL, ex1 = bx0 + Math.cos(ba) * bl, ey1 = by0 + Math.sin(ba) * bl;
          var bgr = ctx.createLinearGradient(bx0, by0, ex1, ey1);
          bgr.addColorStop(0, 'rgba(255,250,215,' + (0.5 * light).toFixed(3) + ')'); bgr.addColorStop(0.55, 'rgba(255,244,200,' + (0.17 * light).toFixed(3) + ')');
          bgr.addColorStop(1, 'rgba(255,244,200,0)');
          ctx.fillStyle = bgr; ctx.beginPath();
          ctx.moveTo(bx0 + Math.cos(ba - Math.PI / 2) * 0.07 * s, by0 + Math.sin(ba - Math.PI / 2) * 0.07 * s);
          ctx.lineTo(bx0 + Math.cos(ba - 0.2) * bl, by0 + Math.sin(ba - 0.2) * bl);
          ctx.lineTo(bx0 + Math.cos(ba + 0.2) * bl, by0 + Math.sin(ba + 0.2) * bl);
          ctx.lineTo(bx0 + Math.cos(ba + Math.PI / 2) * 0.07 * s, by0 + Math.sin(ba + Math.PI / 2) * 0.07 * s); ctx.closePath(); ctx.fill();
          var hx = bx0 + Math.cos(ba) * bl / 1.18, hy = by0 + Math.sin(ba) * bl / 1.18;
          ctx.save(); ctx.translate(hx, hy); ctx.scale(1.1 * s, 0.5 * s);
          var pg = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
          pg.addColorStop(0, 'rgba(255,248,210,' + (0.32 * light).toFixed(3) + ')'); pg.addColorStop(1, 'rgba(255,248,210,0)');
          ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill();
          ctx.restore();
          glowDot(spr, bx0, by0, 0.42 * s, 0.9 * light);
          ctx.globalCompositeOperation = 'source-over';
        }

        // 5. the formation's glow: a pink heart, then (super) a golden star
        if (heartDone > 0 && starDone < 1) {
          var hA = heartDone * (1 - (T.star ? easeInOut(prog(t, T.star)) : 0));
          if (hA > 0.01) {
            var beat = 1 + 0.035 * Math.sin((t - tHeart) * 0.011);
            ctx.globalCompositeOperation = 'lighter';
            ctx.beginPath();
            for (i = 0; i <= 90; i++) { curveAt(HEART, i / 90, CP); var px1 = Lx.sx + CP[0] * Lx.hk * beat, py1 = Lx.hy + 0.165 * Lx.hk + (CP[1] - 0.165) * Lx.hk * beat; if (i) ctx.lineTo(px1, py1); else ctx.moveTo(px1, py1); }
            ctx.closePath();
            ctx.fillStyle = hexA(pink, 0.1 * hA); ctx.fill();
            ctx.strokeStyle = hexA(pink, 0.32 * hA); ctx.lineWidth = 0.3 * s; ctx.stroke();
            ctx.strokeStyle = 'rgba(255,225,240,' + (0.55 * hA).toFixed(3) + ')'; ctx.lineWidth = 0.05 * s; ctx.stroke();
            ctx.globalCompositeOperation = 'source-over';
          }
        }
        if (starDone > 0) {
          ctx.globalCompositeOperation = 'lighter';
          ctx.beginPath();
          for (i = 0; i <= 120; i++) { curveAt(STAR, i / 120, CP); var px2 = Lx.sx + CP[0] * Lx.stR, py2 = Lx.sty + CP[1] * Lx.stR; if (i) ctx.lineTo(px2, py2); else ctx.moveTo(px2, py2); }
          ctx.closePath();
          ctx.fillStyle = hexA(accent, 0.1 * starDone); ctx.fill();
          ctx.strokeStyle = hexA(accent, 0.34 * starDone); ctx.lineWidth = 0.3 * s; ctx.stroke();
          ctx.strokeStyle = 'rgba(255,245,205,' + (0.6 * starDone).toFixed(3) + ')'; ctx.lineWidth = 0.05 * s; ctx.stroke();
          ctx.globalCompositeOperation = 'source-over';
        }

        // 6. bubbles (behind the sub)
        for (i = 0; i < bubs.length; i++) {
          var B = bubs[i], bt0 = B.t0;
          if (B.src >= 0) { f = fish[B.src]; bt0 = f.tA + (f.tB - f.tA) * 0.3 + B.ord * 90; }
          var age = t - bt0;
          if (age < 0 || age > B.life) continue;
          if (B.lv !== LV || B.src >= 0 && B.lt !== bt0) {
            if (B.src === -1) { subPose(bt0, QP); toWorld(QP, -1.33 + B.jx, B.jy, WP); B.x0 = WP[0]; B.y0 = WP[1]; }
            else if (B.src <= -2) { var rs = reefSpots[-2 - B.src]; B.x0 = rs[0] * W + B.jx * s; B.y0 = sandY(B.x0); }
            else { fishPos(fish[B.src], bt0, WP); B.x0 = WP[0] + 0.25 * s * fish[B.src].sz; B.y0 = WP[1] - 0.1 * s; }
            B.lv = LV; B.lt = bt0;
          }
          var ag = age / 1000, by1 = B.y0 - ag * B.v * s * (0.8 + ag * 0.5);
          var bx1 = B.x0 + Math.sin(ag * 6 + B.ph) * B.wob * s - (B.src === -1 ? ag * 0.25 * s : 0);
          var br = B.r * s * (0.7 + 0.5 * Math.min(1, ag * 2));
          if (by1 < Lx.surf + br) continue;
          glowDot(bub, bx1, by1, br, Math.min(1, (B.life - age) / 250) * 0.9);
        }
        ctx.restore();   // water clip

        // 7. (super) the little rainbow over the surfaced sub
        if (T.rainbow) {
          var rq = prog(t, T.rainbow);
          if (rq > 0) {
            var ext = easeInOut(rq) * Math.PI / 2;
            ctx.lineCap = 'butt';
            for (k = 0; k < 6; k++) {
              var rr = Lx.rbR - (k + 0.5) * Lx.rbW / 6;
              ctx.strokeStyle = hexA(mixHex(RAINBOW[k], primary, 0.12), 0.82); ctx.lineWidth = Lx.rbW / 6 + 0.6;
              ctx.beginPath(); ctx.arc(Lx.rbx, Lx.rby, rr, -Math.PI / 2 - ext, -Math.PI / 2 + ext); ctx.stroke();
            }
            ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = 'rgba(255,255,255,' + (0.07 * rq).toFixed(3) + ')'; ctx.lineWidth = Lx.rbW * 1.1;
            ctx.beginPath(); ctx.arc(Lx.rbx, Lx.rby, Lx.rbR - Lx.rbW / 2, -Math.PI / 2 - ext, -Math.PI / 2 + ext); ctx.stroke();
            ctx.globalCompositeOperation = 'source-over';
            ctx.lineCap = 'round';
          }
        }

        // 8. the submarine
        var wv = 0;
        for (k = 0; k < T.wave.length; k++) { var wq = prog(t, T.wave[k]); if (wq > 0 && wq < 1) wv = Math.sin(wq * Math.PI * 6) * 0.45 * Math.sin(wq * Math.PI); }
        var looping = T.loop ? prog(t, T.loop) : 0;
        var spoutQ = T.spout ? prog(t, T.spout) : 0;
        KST.happy = (t > tHeart && t < tHeart + 0.32 * dur) || (looping > 0.15 && looping < 0.9) || (spoutQ > 0);
        KST.mouth = KST.happy || (t > ms(T.light) + 200 && t < ms(T.light) + 600) ? 1 : 0;
        var bq = ((t - ms(T.dive[1]) * 0.6) % 2300) / 170;
        KST.open = bq > 0 && bq < 1 ? Math.abs(Math.cos(bq * Math.PI)) : 1;
        KST.lx = t < ms(T.light) ? 0.6 : t < ms(T.fish[0]) ? 0.9 : Math.sin(t * 0.0021) * 0.8;
        KST.ly = t < ms(T.light) ? -0.2 : t < ms(T.fish[0]) ? 0.7 : 0.2;
        KST.wave = -0.15 + wv;
        KST.tilt = 0.12 * Math.sin(t * 0.003) + (KST.happy ? 0.1 * Math.sin(t * 0.012) : 0);
        KST.hy = KST.happy ? -0.02 * Math.abs(Math.sin(t * 0.012)) : 0;
        KST.ear = 0.06 * Math.sin(t * 0.004);
        var pq = prog(t, T.peri);
        SST.light = light; SST.peri = pq > 0 && pq < 1 ? Math.sin(pq * TAU) * Math.PI : 0;
        var spinRate = (t < ms(T.dive[1]) || looping > 0 && looping < 1 || (T.rise && prog(t, T.rise) > 0 && prog(t, T.rise) < 1)) ? 0.05 : 0.022;
        SST.prop = t * spinRate;
        drawSub(SP, t, KST);
        // happy hearts from the porthole when the heart forms
        if (heartDone > 0 && t < tHeart + 1300) {
          for (k = 0; k < 3; k++) {
            var hq = (t - tHeart - k * 180) / 1000;
            if (hq <= 0 || hq > 1) continue;
            toWorld(SP, PORT[0][0] + 0.1 + (k - 1) * 0.18, PORT[0][1] - 0.4, WP);
            var hy2 = WP[1] - hq * 0.75 * s, hs = (0.07 + 0.03 * (k % 2)) * s * easeOutBack(clamp01(hq * 3));
            if (hy2 - hs < Lx.surf) continue;
            ctx.globalAlpha = Math.min(1, (1 - hq) * 3);
            heartShape(ctx, WP[0] + Math.sin(hq * 7 + k) * 0.08 * s, hy2, hs);
            ctx.fillStyle = k === 1 ? '#FF7FB0' : pink; ctx.fill();
            ctx.globalAlpha = 1;
          }
        }
        // the waterline on the surfaced sub (super)
        if (T.rise && t > tSplash - 80) {
          ctx.save(); ctx.translate(SP.x, Lx.surf); ctx.scale(1.9 * s, 1.0 * s);
          var wg2 = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
          wg2.addColorStop(0, hexA(waterHi, 0.5)); wg2.addColorStop(0.7, hexA(waterHi, 0.2)); wg2.addColorStop(1, hexA(waterHi, 0));
          ctx.fillStyle = wg2; ctx.fillRect(-1, 0, 2, 1);
          ctx.restore();
          ctx.strokeStyle = 'rgba(240,252,255,.85)'; ctx.lineWidth = 0.05 * s;
          ctx.beginPath(); ctx.ellipse(SP.x - 0.05 * s, Lx.surf + 0.02 * s, 1.2 * s, 0.1 * s, 0, 0.05, Math.PI - 0.05); ctx.stroke();
          for (k = 0; k < 7; k++) glowDot(bub, SP.x + (k - 3) * 0.33 * s, Lx.surf + 0.06 * s + Math.sin(t * 0.006 + k) * 0.02 * s, 0.05 * s, 0.8);
        }

        // 9. the fish friends + the sonar ping
        ctx.save(); ctx.beginPath(); ctx.rect(0, Lx.surf, W, H - Lx.surf); ctx.clip();
        var puff = elasticOut(clamp01((t - ms(T.puff)) / 500));
        for (k = NF - 1; k >= 0; k--) {
          f = fish[k];
          if (t <= f.tA) continue;
          if (k < 3 && (t - f.tA) / (f.tB - f.tA) <= 0.32) continue;
          fishPos(f, t, FP); fishPos(f, t - 30, FQ);
          drawFish(f, FP[0], FP[1], Math.atan2(FP[1] - FQ[1], FP[0] - FQ[0]), t, k === 2 ? puff : 0);
        }
        var tp0 = ms(T.ping);
        if (t > tp0 && t < tp0 + 1000) {
          subPose(tp0, QP); toWorld(QP, -0.12, -0.2, WP);
          ctx.globalCompositeOperation = 'lighter';
          for (k = 0; k < 3; k++) {
            var rqq = (t - tp0 - k * 130) / 650;
            if (rqq <= 0 || rqq >= 1) continue;
            var rad = s * (0.8 + 1.7 * easeOut(rqq));
            ctx.strokeStyle = hexA(glow, 0.26 * (1 - rqq)); ctx.lineWidth = (0.12 * (1 - rqq) + 0.03) * s;
            ctx.beginPath(); ctx.arc(WP[0], WP[1], rad, 0, TAU); ctx.stroke();
            ctx.strokeStyle = 'rgba(230,250,255,' + (0.7 * Math.pow(1 - rqq, 1.6)).toFixed(3) + ')'; ctx.lineWidth = 0.022 * s;
            ctx.stroke();
          }
          var pf2 = clamp01((t - tp0) / 300);
          toWorld(QP, 0.11, -1.38, WQ);
          if (pf2 < 1) { glowDot(spr, WQ[0], WQ[1], 0.5 * s * easeOut(pf2), 1 - pf2); ctx.fillStyle = 'rgba(255,255,255,' + (1 - pf2).toFixed(3) + ')'; sparkPath(ctx, WQ[0], WQ[1], 0.22 * s * easeOut(pf2)); ctx.fill(); }
          ctx.globalCompositeOperation = 'source-over';
        }
        // sparkles around the finished heart / star
        var shapeA = Math.max(heartDone * (1 - starDone), starDone);
        if (shapeA > 0) {
          ctx.globalCompositeOperation = 'lighter';
          for (k = 0; k < 12; k++) {
            var tw = Math.sin(t * 0.006 + k * 2.1);
            if (tw < 0.2) continue;
            if (starDone > 0) { curveAt(STAR, k / 12 + 0.04, CP); WP[0] = Lx.sx + CP[0] * Lx.stR * 1.12; WP[1] = Lx.sty + CP[1] * Lx.stR * 1.12; }
            else { curveAt(HEART, k / 12 + 0.04, CP); WP[0] = Lx.sx + CP[0] * Lx.hk * 1.12; WP[1] = Lx.hy + CP[1] * Lx.hk * 1.12; }
            ctx.fillStyle = hexA(k % 3 ? '#FFFFFF' : accent, shapeA * (tw - 0.2) * 1.2);
            sparkPath(ctx, WP[0], WP[1], 0.09 * s * tw); ctx.fill();
          }
          ctx.globalCompositeOperation = 'source-over';
        }
        ctx.restore();

        // 10. (super) splash + spout of bubbles becoming the rainbow
        if (T.rise && t > tSplash) {
          var st2 = (t - tSplash) / 1000;
          for (k = 0; k < 3; k++) {
            var rq2 = (st2 - k * 0.14) / 0.9;
            if (rq2 <= 0 || rq2 >= 1) continue;
            ctx.strokeStyle = 'rgba(230,250,255,' + (0.6 * (1 - rq2)).toFixed(3) + ')'; ctx.lineWidth = 0.035 * s;
            ctx.beginPath(); ctx.ellipse(SP.x, Lx.surf + 0.03 * s, s * (1.2 + 1.1 * easeOut(rq2)), s * (0.12 + 0.1 * easeOut(rq2)), 0, 0, TAU); ctx.stroke();
          }
          for (k = 0; k < drops.length; k++) {
            var D = drops[k], dt = st2 - D.dl / 1000;
            if (dt <= 0) continue;
            var dx = SP.x + D.side * s + D.vx * s * dt, dy = Lx.surf - 0.05 * s + D.vy * s * dt + 0.5 * 9 * s * dt * dt;
            if (dy > Lx.surf + 0.05 * s) continue;
            ctx.fillStyle = 'rgba(225,248,255,.9)';
            ctx.beginPath(); ctx.ellipse(dx, dy, D.r * s * 0.8, D.r * s * 1.15, Math.atan2(D.vy + 9 * dt, D.vx) + Math.PI / 2, 0, TAU); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.beginPath(); ctx.arc(dx - D.r * s * 0.25, dy - D.r * s * 0.3, D.r * s * 0.28, 0, TAU); ctx.fill();
          }
        }
        if (T.spout && spoutQ > 0) {
          toWorld(SP, HATCH[0], HATCH[1] - 0.06, WP);
          for (k = 0; k < spout.length; k++) {
            var S0 = spout[k], sq = (t - ms(T.spout[0]) - S0.dl * dur * 0.12) / (0.17 * dur);
            if (sq <= 0 || sq >= 1) continue;
            var rr2 = Lx.rbR - (S0.band + 0.5) * Lx.rbW / 6, sx2, sy2;
            if (sq < 0.35) {                      // up the spout to the top of the arc
              var u2 = sq / 0.35;
              sx2 = lerp(WP[0], Lx.rbx, u2) + Math.sin(u2 * 9 + S0.ph) * 0.04 * s; sy2 = lerp(WP[1], Lx.rby - rr2, easeOut(u2));
            } else {                              // then along the rainbow arc, left or right
              var aa = -Math.PI / 2 + S0.side * (sq - 0.35) / 0.65 * Math.PI / 2;
              sx2 = Lx.rbx + Math.cos(aa) * rr2; sy2 = Lx.rby + Math.sin(aa) * rr2;
            }
            if (sy2 > Lx.surf) continue;
            ctx.globalCompositeOperation = 'lighter';
            glowDot(spr, sx2, sy2, S0.r * s * 2.4, 0.35);
            ctx.globalCompositeOperation = 'source-over';
            glowDot(bub, sx2, sy2, S0.r * s * 1.1, 1);
          }
          // a little burst of sparkles at the top of the spout
          if (spoutQ < 1) {
            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = 'rgba(255,255,255,' + (0.8 * Math.sin(spoutQ * Math.PI)).toFixed(3) + ')';
            sparkPath(ctx, Lx.rbx, Lx.rby - Lx.rbR + 0.05 * s, 0.2 * s * Math.sin(spoutQ * Math.PI)); ctx.fill();
            ctx.globalCompositeOperation = 'source-over';
          }
        }

        // 11. the water surface: a shimmering line with glints
        ctx.globalCompositeOperation = 'lighter';
        ctx.beginPath();
        var A = 0.022 * s;
        for (var x2 = -10; x2 <= W + 12; x2 += 12) {
          var y2 = Lx.surf + A * Math.sin(x2 / W * 14 + t * 0.002) + A * 0.6 * Math.sin(x2 / W * 31 - t * 0.0031);
          if (x2 === -10) ctx.moveTo(x2, y2); else ctx.lineTo(x2, y2);
        }
        ctx.strokeStyle = hexA(waterHi, 0.28); ctx.lineWidth = 7 * unit + 3; ctx.stroke();
        ctx.strokeStyle = 'rgba(215,248,255,.6)'; ctx.lineWidth = 1.5 * unit + 0.8; ctx.stroke();
        for (k = 0; k < 9; k++) {
          var gx = ((k * 0.137 + t * 0.00004 * (k % 2 ? 1 : -1)) % 1 + 1) % 1 * W, ga = Math.sin(t * 0.004 + k * 1.9);
          if (ga > 0.5) { ctx.fillStyle = 'rgba(255,255,255,' + ((ga - 0.5) * 1.4).toFixed(3) + ')'; sparkPath(ctx, gx, Lx.surf, (4 + 4 * ga) * unit + 2); ctx.fill(); }
        }
        ctx.globalCompositeOperation = 'source-over';

        // 12. praise + points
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
        back.width = back.height = 0; raysA.width = raysA.height = 0; raysB.width = raysB.height = 0;
        reefLit.width = reefLit.height = 0; reefDim.width = reefDim.height = 0;
        spr = null; bub = null;
      };
    }
  });
})();
