/* success-sheep-jump.js — מסך הצלחה: כִּבְשׂוֹנִים קוֹפְצִים 🐑
   אחו לאור הלילה: גבעות מתגלגלות רכות עם שפה כסופה, פרחי תלתן ומרגניות קטנות,
   גחליליות, שיח עגול בצד וגדר עץ קטנה באמצע. כבשונים פלומתיים (צמר כמו ענן
   עשוי בליטות, פנים כהות עם עיניים גדולות ונוצצות, אוזניים ורודות מבפנים,
   ציצת צמר על הראש ופרסות קטנטנות) יוצאים בטפטוף מאחורי השיח, דוהרים וקופצים
   מעל הגדר בקפיצה שמחה — וכל קפיצה משאירה כוכב קטן שעף לשמיים ומנצנץ שם.
   הכבשון האחרון קופץ קפיצת-ענק, מפזר מטר כוכבים — והכוכבים מתחברים בקווי אור
   לקבוצת כוכבים של סהר וכוכבים: הסהר מתמלא באור פנינה, נרדם בחיוך מתוק
   ומאיר את האחו, והכבשונים מסתובבים, מביטים למעלה בעיניים צוחקות וקופצים
   קפיצות שמחה קטנות במקום.
   בסופר: עוד כבשונים קופצים בשרשרת שובבה (הראשונים דוהרים הלאה מחוץ למסך),
   ענן שט בשמיים צומח פרצוף, אוזניים ורגליים והופך לכבשת-ענן שמרחפת לה, קשת
   בענן רכה נפרשת מעל הגבעות — והכוכבים גולשים מהסהר ויוצרים לב זוהר.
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
  function sparkPath(ctx, x, y, r) {
    ctx.beginPath(); ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r);
    ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.closePath();
  }
  // five-point star with softly rounded tips (kids'-book star)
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

  // ─── the crescent-moon constellation (moon radius 1, the bite opening to the right) ───
  var C1X = 0.42, C1Y = -0.12, C1R = 0.86;
  var MOON = (function () {
    function f(a) { var dx = Math.cos(a) - C1X, dy = Math.sin(a) - C1Y; return dx * dx + dy * dy - C1R * C1R; }
    function root(a0, a1) { for (var i = 0; i < 60; i++) { var m = (a0 + a1) / 2; if ((f(a0) < 0) === (f(m) < 0)) a0 = m; else a1 = m; } return (a0 + a1) / 2; }
    var aTop = root(-Math.PI / 2, 0), aBot = root(0, Math.PI / 2);
    var pTop = Math.atan2(Math.sin(aTop) - C1Y, Math.cos(aTop) - C1X), pBot = Math.atan2(Math.sin(aBot) - C1Y, Math.cos(aBot) - C1X);
    if (pBot > pTop) pBot -= TAU;              // the inner arc runs the other way, through its leftmost point
    var pts = [], i;
    for (i = 0; i < 7; i++) { var a = lerp(aBot, aTop + TAU, i / 6); pts.push([Math.cos(a), Math.sin(a)]); }
    for (i = 1; i < 5; i++) { var p = lerp(pTop, pBot, i / 5); pts.push([C1X + Math.cos(p) * C1R, C1Y + Math.sin(p) * C1R]); }
    pts.push([0.5, -0.4]); pts.push([0.74, 0.17]);       // the two bright "and stars" in the bite
    return { aTop: aTop, aBot: aBot, pTop: pTop, pBot: pBot, pts: pts, loopN: 11 };
  })();
  // heart: 13 points evenly spaced by arc length from the top notch; mapped from the moon's points by angle
  var HEART = (function () {
    var N = 720, xs = [], ys = [], cl = [0], i, j = 0, k, out = [];
    for (i = 0; i <= N; i++) {
      var t = i / N * TAU, sn = Math.sin(t);
      xs.push(16 * sn * sn * sn);
      ys.push(-(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) - 2.5);
      if (i) cl.push(cl[i - 1] + Math.sqrt((xs[i] - xs[i - 1]) * (xs[i] - xs[i - 1]) + (ys[i] - ys[i - 1]) * (ys[i] - ys[i - 1])));
    }
    var hk = 1.0 / 16.5, pts = [];
    for (k = 0; k < 13; k++) {
      var want = cl[N] * k / 13;
      while (cl[j + 1] < want) j++;
      var f = (want - cl[j]) / ((cl[j + 1] - cl[j]) || 1);
      pts.push([lerp(xs[j], xs[j + 1], f) * hk - 0.06, lerp(ys[j], ys[j + 1], f) * hk]);
    }
    for (k = 0; k < N; k += 10) out.push([xs[k] * hk - 0.06, ys[k] * hk]);
    // map moon star i → heart slot, matching angular order with the best cyclic shift
    var mp = MOON.pts, ma = [], ha = [];
    for (i = 0; i < 13; i++) { ma.push({ i: i, a: Math.atan2(mp[i][1], mp[i][0] + 0.06) }); ha.push({ i: i, a: Math.atan2(pts[i][1], pts[i][0] + 0.06) }); }
    ma.sort(function (a, b) { return a.a - b.a; }); ha.sort(function (a, b) { return a.a - b.a; });
    var best = 0, bd = 1e9;
    for (var sh = 0; sh < 13; sh++) {
      var d = 0;
      for (i = 0; i < 13; i++) { var A = mp[ma[i].i], B = pts[ha[(i + sh) % 13].i]; d += (A[0] - B[0]) * (A[0] - B[0]) + (A[1] - B[1]) * (A[1] - B[1]); }
      if (d < bd) { bd = d; best = sh; }
    }
    var map = [];
    for (i = 0; i < 13; i++) map[ma[i].i] = ha[(i + best) % 13].i;
    return { pts: pts, out: out, map: map };
  })();

  window.SUCCESS.styles.push({
    name: 'sheep-jump',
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

      var moonLt = mixHex('#FFF9E6', accent, 0.15), moonC = mixHex('#FFE9A8', accent, 0.45);
      var heartC = mixHex('#FF6FAE', primary, 0.35), heartLt = mixHex(heartC, '#FFFFFF', 0.55);
      var lineC = mixHex('#CFE6FF', glow, 0.4);
      var irisC = mixHex('#5A3C7A', glow, 0.3);
      var OUTL = '#A99DCB', FACE = '#3D3451', FACE2 = '#2A2339';
      var STARC = ['#FFFFFF', '#FFE27A', accent, '#FFF3B8', glow];

      // ─── lambs + timeline (fractions of dur) ───
      var NL = isSuper ? 6 : 3;
      var T = isSuper
        ? { hops: [0.07, 0.13, 0.19, 0.26, 0.33, 0.4], lines: [0.52, 0.59], fill: [0.575, 0.63], up: 0.47, happy: 0.6, txt: 0.3,
            cloud: [0.54, 0.63], rain: [0.6, 0.72], glide: [0.67, 0.77], hLines: [0.76, 0.83], hFill: [0.81, 0.86], bounce: 0.8 }
        : { hops: [0.1, 0.2, 0.3], lines: [0.575, 0.65], fill: [0.625, 0.69], up: 0.5, happy: 0.66, txt: 0.42, bounce: 0.74 };
      // which constellation point each regular hop lights; the big leap scatters the rest
      var HOPSTAR = isSuper ? [5, 2, 8, 11, 3] : [4, 11];
      function ms(f) { return f * dur; }
      function prog(t, r) { return r ? clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)) : 0; }

      // ─── canvas, DPR-aware, re-fitted on resize ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var skyL = document.createElement('canvas'), landL = document.createElement('canvas'), frontL = document.createElement('canvas');
      var W = 0, H = 0, DPR = 1, unit = 1, u = 100;
      var L = {};

      function meadowY(x) { return L.gY - 0.78 * u + 0.1 * u * Math.sin(x / W * 5.2 + 0.8) + 0.05 * u * Math.sin(x / W * 13 + 2); }
      function hillY(x) { return L.hz + 0.18 * u * Math.sin(x / W * 4.1 + 2.2) + 0.08 * u * Math.sin(x / W * 9.3 + 0.4); }
      function farY(x) { return L.hz - 0.32 * u + 0.22 * u * Math.sin(x / W * 3.1 + 0.3) + 0.07 * u * Math.sin(x / W * 11 + 1.1); }

      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        var top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        L.top = top;
        // tall screens (phones, portrait tablets) stack: constellation, cloud, hills, lambs with depth
        var tall = W < H * 0.8;
        L.tall = tall;
        u = tall ? Math.min(W * 0.215, (H - top) / 6.6) : Math.min(W * (W > H ? 0.115 : 0.17), (H - top) / 3.85);
        L.gY = H - (tall ? 1.35 : 0.55) * u;
        L.hz = L.gY - 1.45 * u;
        L.bush = 0.62 * u;
        L.fx = tall ? Math.max(W * 0.36, 1.5 * u) : Math.max(W * (W > H ? 0.3 : 0.33), L.bush + 1.15 * u + 0.6 * u);
        // rest spots for the last three lambs (first arrival furthest right + furthest back)
        var xLand = L.fx + 1.4 * u;
        if (tall) {
          L.spotX = [W - 0.52 * u, W - 0.64 * u, xLand + 0.02 * u];
          L.spotDY = [-0.45 * u, 0.75 * u, 0.12 * u]; L.spotSC = [0.86, 1.08, 1];
        } else {
          L.spotX = [W - 0.62 * u, 0, xLand + 0.3 * u];
          L.spotX[1] = (L.spotX[0] + L.spotX[2]) / 2;
          L.spotDY = [-0.44 * u, -0.22 * u, 0]; L.spotSC = [0.84, 0.92, 1];
        }
        L.cs = Math.min(0.72 * u, W * 0.13);
        var leapTop = L.gY - 3.15 * u, apexX = L.fx + 0.1 * u, rgTop = top + 0.12 * u;
        if (tall) {
          // the cloud floats just above the hills; the constellation fills the sky above it
          // (the big leap may pass in front of where the moon will be — it lands before the moon appears)
          L.cy = L.hz - 0.72 * u; L.cx0 = W * 0.76; L.cx1 = W * 0.56;
          L.R = Math.max(0.5 * u, Math.min(W * 0.36, (L.cy - 0.65 * L.cs - 0.1 * u - rgTop) / 2.12));
          L.mx = W * 0.5 + 0.06 * L.R; L.my = rgTop + 1.08 * L.R; L.vert = true;
        } else {
          // the constellation: above the big leap or beside it — whichever is bigger
          var Rv = Math.min((leapTop - 0.15 * u - rgTop) / 2.15, W * 0.33);
          var Rh = Math.min((L.hz - 0.15 * u - rgTop) / 2.15, (W - 0.3 * u - (apexX + 0.8 * u)) / 1.95);
          if (Rv >= Rh) { L.R = Rv; L.mx = W * 0.5 + 0.06 * Rv; L.my = (rgTop + leapTop - 0.15 * u) / 2; L.vert = true; }
          else { L.R = Rh; L.mx = apexX + 0.8 * u + Rh; L.my = (rgTop + L.hz - 0.15 * u) / 2; L.vert = false; }
          // the drifting cloud (super: it turns into a sheep) lives where the sky is free
          if (!L.vert) { L.cy = Math.max(rgTop + 0.45 * u, (rgTop + leapTop) / 2); L.cx0 = W * 0.08; L.cx1 = Math.min(apexX, L.mx - L.R - 0.3 * u); }
          else { L.cy = Math.min(L.hz - 0.55 * u, (L.my + 1.05 * L.R + L.hz) / 2); L.cx0 = W * 0.82; L.cx1 = W * 0.6; }
        }
        // rainbow: a soft arc whose crown stays under the clear line (narrow screens: a smaller, whole arc)
        L.rcx = W * 0.5; L.rcy = L.hz + 0.35 * (L.hz - top); L.rr = L.rcy - (top + 0.1 * u);
        if (L.rr > W * 0.47) { L.rr = W * 0.47; L.rcy = L.hz + 0.15 * L.rr; }
      }

      // ─── static layers ───
      function buildLayers() {
        skyL.width = landL.width = frontL.width = cv.width; skyL.height = landL.height = frontL.height = cv.height;
        var b = skyL.getContext('2d'), l = landL.getContext('2d'), f = frontL.getContext('2d'), i, x;
        b.setTransform(DPR, 0, 0, DPR, 0, 0); l.setTransform(DPR, 0, 0, DPR, 0, 0); f.setTransform(DPR, 0, 0, DPR, 0, 0);
        // sky: horizon glow, a faint milky way, quiet stars
        b.save(); b.translate(W * 0.5, L.hz); b.scale(W * 0.75, (L.hz - L.top) * 0.9);
        var hg = b.createRadialGradient(0, 0, 0, 0, 0, 1);
        hg.addColorStop(0, hexA(glow, 0.2)); hg.addColorStop(0.45, hexA(primary, 0.08)); hg.addColorStop(1, hexA(primary, 0));
        b.fillStyle = hg; b.beginPath(); b.arc(0, 0, 1, 0, TAU); b.fill(); b.restore();
        b.save(); b.translate(W * 0.5, L.top + (L.hz - L.top) * 0.45); b.rotate(-0.32);
        var mb = b.createLinearGradient(0, -H * 0.1, 0, H * 0.1);
        mb.addColorStop(0, hexA(glow, 0)); mb.addColorStop(0.5, hexA(glow, 0.05)); mb.addColorStop(1, hexA(glow, 0));
        b.fillStyle = mb; b.fillRect(-W, -H * 0.1, W * 2, H * 0.2);
        for (i = 0; i < 110; i++) {
          b.fillStyle = 'rgba(255,255,255,' + rnd(0.1, 0.45).toFixed(2) + ')';
          b.beginPath(); b.arc(rnd(-0.7, 0.7) * Math.max(W, H), (Math.random() + Math.random() - 1) * H * 0.07, rnd(0.4, 1.0) * Math.max(0.8, unit), 0, TAU); b.fill();
        }
        b.restore();
        for (i = 0; i < 70; i++) {
          b.fillStyle = 'rgba(255,255,255,' + rnd(0.15, 0.5).toFixed(2) + ')';
          b.beginPath(); b.arc(Math.random() * W, L.top * 0.6 + Math.random() * (L.hz - L.top * 0.6), rnd(0.4, 1.2), 0, TAU); b.fill();
        }

        // land: far hills, near hills, the meadow, flowers, the fence
        var fg = l.createLinearGradient(0, L.hz - 0.6 * u, 0, L.hz + 0.6 * u);
        fg.addColorStop(0, mixHex('#232A5A', glow, 0.12)); fg.addColorStop(1, '#141836');
        l.fillStyle = fg; l.beginPath(); l.moveTo(-5, H + 5);
        for (x = -5; x <= W + 10; x += 6) l.lineTo(x, farY(x));
        l.lineTo(W + 10, H + 5); l.closePath(); l.fill();
        l.strokeStyle = hexA(lineC, 0.3); l.lineWidth = 1.2 * unit + 0.5; l.beginPath();
        for (x = -5; x <= W + 10; x += 6) { if (x === -5) l.moveTo(x, farY(x)); else l.lineTo(x, farY(x)); }
        l.stroke();
        // a few round trees on the far hills
        (L.tall ? [[0.07, 0.32], [0.14, 0.24], [0.96, 0.26]] : [[0.08, 0.32], [0.14, 0.24], [0.71, 0.3], [0.93, 0.26]]).forEach(function (q) {
          var tx = W * q[0], ty = farY(tx) + 0.05 * u, r = q[1] * u;
          l.fillStyle = '#111530'; l.fillRect(tx - r * 0.1, ty - r * 0.9, r * 0.2, r * 0.9);
          l.beginPath(); l.arc(tx, ty - r * 1.2, r * 0.75, 0, TAU); l.arc(tx - r * 0.45, ty - r * 0.9, r * 0.5, 0, TAU); l.arc(tx + r * 0.45, ty - r * 0.92, r * 0.52, 0, TAU); l.fill();
          l.strokeStyle = hexA(lineC, 0.22); l.lineWidth = 1 * unit + 0.4; l.beginPath(); l.arc(tx, ty - r * 1.2, r * 0.75, Math.PI * 1.1, Math.PI * 1.7); l.stroke();
        });
        var mg = l.createLinearGradient(0, L.hz - 0.3 * u, 0, L.hz + 0.8 * u);
        mg.addColorStop(0, '#1C3A44'); mg.addColorStop(1, '#122634');
        l.fillStyle = mg; l.beginPath(); l.moveTo(-5, H + 5);
        for (x = -5; x <= W + 10; x += 6) l.lineTo(x, hillY(x));
        l.lineTo(W + 10, H + 5); l.closePath(); l.fill();
        l.strokeStyle = hexA(lineC, 0.4); l.lineWidth = 1.4 * unit + 0.5; l.beginPath();
        for (x = -5; x <= W + 10; x += 6) { if (x === -5) l.moveTo(x, hillY(x)); else l.lineTo(x, hillY(x)); }
        l.stroke();
        var ng = l.createLinearGradient(0, L.gY - 0.9 * u, 0, H);
        ng.addColorStop(0, '#2B5A3F'); ng.addColorStop(0.35, '#1E4430'); ng.addColorStop(1, '#0F2519');
        l.fillStyle = ng; l.beginPath(); l.moveTo(-5, H + 5);
        for (x = -5; x <= W + 10; x += 5) l.lineTo(x, meadowY(x));
        l.lineTo(W + 10, H + 5); l.closePath(); l.fill();
        l.strokeStyle = 'rgba(200,230,255,.38)'; l.lineWidth = 1.6 * unit + 0.6; l.beginPath();
        for (x = -5; x <= W + 10; x += 5) { if (x === -5) l.moveTo(x, meadowY(x)); else l.lineTo(x, meadowY(x)); }
        l.stroke();
        // soft grass strokes + tiny flowers across the meadow
        l.lineCap = 'round';
        for (i = 0; i < 90; i++) {
          var gx = Math.random() * W, gy = lerp(meadowY(gx) + 0.08 * u, H, Math.pow(Math.random(), 1.4));
          var gh = u * rnd(0.05, 0.11) * (0.6 + 0.6 * (gy - L.hz) / (H - L.hz));
          l.strokeStyle = i % 3 ? 'rgba(120,190,140,.35)' : 'rgba(190,230,255,.25)'; l.lineWidth = Math.max(1, gh * 0.18);
          l.beginPath(); l.moveTo(gx, gy); l.quadraticCurveTo(gx + gh * 0.1, gy - gh * 0.6, gx + gh * 0.3, gy - gh); l.stroke();
          l.beginPath(); l.moveTo(gx + gh * 0.15, gy); l.quadraticCurveTo(gx - gh * 0.15, gy - gh * 0.5, gx - gh * 0.25, gy - gh * 0.85); l.stroke();
        }
        for (i = 0; i < 34; i++) {
          var dx = Math.random() * W, dy = lerp(meadowY(dx) + 0.12 * u, H - 0.05 * u, Math.random());
          var dr = u * 0.028 * (0.7 + 0.6 * (dy - L.hz) / (H - L.hz));
          var col = i % 4 === 0 ? '#FFB3D1' : i % 4 === 1 ? mixHex(primary, '#FFFFFF', 0.5) : '#FFFFFF';
          l.fillStyle = col;
          for (var p = 0; p < 5; p++) { var pa = p / 5 * TAU; l.beginPath(); l.arc(dx + Math.cos(pa) * dr, dy + Math.sin(pa) * dr * 0.7, dr * 0.75, 0, TAU); l.fill(); }
          l.fillStyle = '#FFD84D'; l.beginPath(); l.arc(dx, dy, dr * 0.55, 0, TAU); l.fill();
        }
        drawFence(l);

        // front: the round bush the lambs come from + foreground grass
        drawBush(f, L.bush * 0.15, L.gY + 0.12 * u, u);
        for (i = 0; i < 26; i++) {
          var tx2 = (i + Math.random() * 0.8) / 26 * W, ty2 = H + 0.02 * u, th2 = u * rnd(0.14, 0.26);
          for (var k = -2; k <= 2; k++) {
            f.strokeStyle = k % 2 ? '#183B28' : '#1F4A31'; f.lineWidth = Math.max(1.2, th2 * 0.13); f.lineCap = 'round';
            f.beginPath(); f.moveTo(tx2 + k * th2 * 0.12, ty2);
            f.quadraticCurveTo(tx2 + k * th2 * 0.18, ty2 - th2 * 0.6, tx2 + k * th2 * 0.35 + rnd(-0.1, 0.1) * th2, ty2 - th2 * (1 - Math.abs(k) * 0.15)); f.stroke();
          }
        }
      }
      function drawFence(c) {
        var fx = L.fx, gy = L.gY - 0.02 * u, posts = [-0.27, 0, 0.27], i;
        var wood = '#8C5B37', woodDk = '#5A3720', woodLt = '#C79466', line = '#2A170B';
        c.lineJoin = 'round';
        // shadow
        c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(fx, gy + 0.02 * u, 0.45 * u, 0.06 * u, 0, 0, TAU); c.fill();
        function plank(x0, y0, w, h, round) {
          c.beginPath();
          if (round) { c.moveTo(x0, y0 + h); c.lineTo(x0, y0 + w * 0.5); c.quadraticCurveTo(x0 + w / 2, y0 - w * 0.35, x0 + w, y0 + w * 0.5); c.lineTo(x0 + w, y0 + h); c.closePath(); }
          else c.rect(x0, y0, w, h);
          var g = c.createLinearGradient(x0, 0, x0 + w, 0);
          g.addColorStop(0, woodLt); g.addColorStop(0.35, wood); g.addColorStop(1, woodDk);
          c.fillStyle = g; c.fill(); c.strokeStyle = line; c.lineWidth = Math.max(1.2, 0.022 * u); c.stroke();
        }
        for (i = 0; i < 3; i++) plank(fx + posts[i] * u - 0.055 * u, gy - 0.64 * u, 0.11 * u, 0.64 * u, true);
        [0.47, 0.25].forEach(function (h) {
          var y0 = gy - h * u - 0.05 * u, x0 = fx - 0.38 * u, w = 0.76 * u, hh = 0.095 * u;
          var g = c.createLinearGradient(0, y0, 0, y0 + hh);
          g.addColorStop(0, woodLt); g.addColorStop(0.4, wood); g.addColorStop(1, woodDk);
          c.beginPath(); c.rect(x0, y0, w, hh); c.fillStyle = g; c.fill(); c.strokeStyle = line; c.lineWidth = Math.max(1.2, 0.022 * u); c.stroke();
          c.strokeStyle = 'rgba(60,30,10,.45)'; c.lineWidth = Math.max(0.8, 0.01 * u);
          c.beginPath(); c.moveTo(x0 + w * 0.08, y0 + hh * 0.5); c.quadraticCurveTo(x0 + w * 0.4, y0 + hh * 0.3, x0 + w * 0.62, y0 + hh * 0.55); c.stroke();
          c.fillStyle = '#3A2A20';
          for (var k = 0; k < 3; k++) { c.beginPath(); c.arc(fx + posts[k] * u, y0 + hh * 0.5, 0.014 * u + 0.4, 0, TAU); c.fill(); }
        });
        // moonlit tops of the posts + a little pink flower on the middle post
        c.strokeStyle = 'rgba(220,235,255,.55)'; c.lineWidth = Math.max(1, 0.016 * u);
        for (i = 0; i < 3; i++) { var px = fx + posts[i] * u; c.beginPath(); c.moveTo(px - 0.045 * u, gy - 0.6 * u); c.quadraticCurveTo(px, gy - 0.69 * u, px + 0.03 * u, gy - 0.63 * u); c.stroke(); }
        var fpx = fx + 0.07 * u, fpy = gy - 0.62 * u;
        c.strokeStyle = '#3E9E5A'; c.lineWidth = Math.max(1, 0.018 * u); c.beginPath(); c.moveTo(fx + 0.03 * u, gy - 0.52 * u); c.quadraticCurveTo(fx + 0.09 * u, gy - 0.56 * u, fpx, fpy); c.stroke();
        c.fillStyle = '#FF9CC4';
        for (i = 0; i < 5; i++) { var a = i / 5 * TAU; c.beginPath(); c.arc(fpx + Math.cos(a) * 0.028 * u, fpy + Math.sin(a) * 0.028 * u, 0.024 * u, 0, TAU); c.fill(); }
        c.fillStyle = '#FFE070'; c.beginPath(); c.arc(fpx, fpy, 0.018 * u, 0, TAU); c.fill();
        // grass at the post feet
        c.lineCap = 'round';
        for (i = 0; i < 3; i++) {
          var gx = fx + posts[i] * u;
          for (var k2 = -2; k2 <= 2; k2++) {
            c.strokeStyle = '#2E6A45'; c.lineWidth = Math.max(1, 0.02 * u);
            c.beginPath(); c.moveTo(gx + k2 * 0.02 * u, gy + 0.01 * u); c.quadraticCurveTo(gx + k2 * 0.03 * u, gy - 0.06 * u, gx + k2 * 0.05 * u, gy - (0.1 - Math.abs(k2) * 0.015) * u); c.stroke();
          }
        }
      }
      function drawBush(c, x, y, uu) {
        var blobs = [[0.0, -0.45, 0.5], [0.42, -0.36, 0.4], [-0.35, -0.6, 0.42], [0.15, -0.8, 0.38], [0.62, -0.18, 0.3], [-0.05, -0.12, 0.45]], i;
        c.fillStyle = '#0E2418';
        c.beginPath(); for (i = 0; i < blobs.length; i++) { var q = blobs[i]; c.moveTo(x + (q[0] + q[2] + 0.04) * uu, y + q[1] * uu); c.arc(x + q[0] * uu, y + q[1] * uu, (q[2] + 0.04) * uu, 0, TAU); } c.fill();
        var g = c.createLinearGradient(0, y - 1.2 * uu, 0, y);
        g.addColorStop(0, '#2F6B47'); g.addColorStop(0.55, '#1F4C33'); g.addColorStop(1, '#143523');
        c.fillStyle = g;
        c.beginPath(); for (i = 0; i < blobs.length; i++) { q = blobs[i]; c.moveTo(x + (q[0] + q[2]) * uu, y + q[1] * uu); c.arc(x + q[0] * uu, y + q[1] * uu, q[2] * uu, 0, TAU); } c.fill();
        c.strokeStyle = 'rgba(200,235,255,.35)'; c.lineWidth = Math.max(1, 0.02 * uu);
        for (i = 0; i < 4; i++) { q = blobs[i]; c.beginPath(); c.arc(x + q[0] * uu, y + q[1] * uu, q[2] * uu * 0.97, Math.PI * 1.15, Math.PI * 1.65); c.stroke(); }
        c.fillStyle = 'rgba(10,30,20,.4)';
        for (i = 0; i < 16; i++) { c.beginPath(); c.ellipse(x + rnd(-0.3, 0.7) * uu, y + rnd(-0.9, -0.1) * uu, 0.06 * uu, 0.03 * uu, rnd(0, 3), 0, TAU); c.fill(); }
        for (i = 0; i < 7; i++) {
          var bx = x + rnd(-0.25, 0.75) * uu, by = y + rnd(-0.95, -0.2) * uu, br = 0.035 * uu;
          c.fillStyle = i % 2 ? '#FFC2DA' : '#FFFFFF';
          for (var p = 0; p < 5; p++) { var a = p / 5 * TAU; c.beginPath(); c.arc(bx + Math.cos(a) * br, by + Math.sin(a) * br, br * 0.75, 0, TAU); c.fill(); }
          c.fillStyle = '#FFD84D'; c.beginPath(); c.arc(bx, by, br * 0.55, 0, TAU); c.fill();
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

      // glow sprites (off-DOM)
      function mkGlow(c0, c1, c2) {
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, c0); gr.addColorStop(0.22, c1); gr.addColorStop(0.55, c2); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
      }
      var sprWarm = mkGlow('rgba(255,255,240,1)', 'rgba(255,236,170,.75)', 'rgba(255,210,120,.2)');
      var sprCool = mkGlow('rgba(255,255,255,1)', hexA(mixHex(glow, '#FFFFFF', 0.5), 0.7), hexA(glow, 0.2));
      var sprPink = mkGlow('rgba(255,250,252,1)', hexA(heartLt, 0.75), hexA(heartC, 0.25));
      var sprFly = mkGlow('rgba(250,255,220,1)', 'rgba(220,255,130,.75)', 'rgba(170,240,90,.2)');

      // ─── particles (fractions — resize-safe) ───
      var i0, twk = [];
      for (i0 = 0; i0 < 34; i0++) twk.push({ x: Math.random(), y: Math.random(), ph: rnd(0, TAU), rate: rnd(1.5, 4), r: rnd(0.6, 1.6), col: i0 % 4 === 0 ? accent : i0 % 5 === 0 ? glow : '#FFFFFF' });
      var flies = [];
      for (i0 = 0; i0 < 11; i0++) flies.push({ x: Math.random(), y: rnd(0.15, 0.85), ph: rnd(0, TAU), sp: rnd(0.6, 1.3), r: rnd(0.7, 1.2) });
      // the constellation's stars: which hop sends each one, and when it lands
      var STARS = [], tBig = ms(T.hops[NL - 1]) + 260;
      for (i0 = 0; i0 < 13; i0++) {
        var hk = HOPSTAR.indexOf(i0), S = { i: i0, r: i0 >= 11 ? 0.11 : 0.075, col: i0 >= 11 ? '#FFFFFF' : STARC[i0 % 5], tw: rnd(0, TAU), rate: rnd(2.5, 5) };
        if (hk >= 0) { S.launch = ms(T.hops[hk]) + 220; S.fly = 560; S.from = hk; S.burstA = 0; }
        else { var nb = STARS.filter(function (q) { return q.from === NL - 1; }).length; S.launch = tBig + nb * 18; S.fly = 400; S.from = NL - 1; S.burstA = -2.4 + nb * 0.38; }
        STARS.push(S);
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

      // ─── helpers ───
      function glowDot(img, x, y, r, a) {
        if (a <= 0 || r <= 0) return;
        ctx.globalAlpha = a > 1 ? 1 : a;
        ctx.drawImage(img, x - r, y - r, r * 2, r * 2);
        ctx.globalAlpha = 1;
      }
      function line(x0, y0, x1, y1) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
      function woolPath(cx, cy, rx, ry, n, br, ph) {      // a cloud of bumps around an ellipse
        ctx.moveTo(cx + rx, cy); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU);
        for (var i = 0; i < n; i++) {
          var a = ph + i / n * TAU, bx = cx + Math.cos(a) * rx * 0.93, by = cy + Math.sin(a) * ry * 0.9;
          var r = br * (Math.sin(a) > 0.55 ? 0.72 : 1);
          ctx.moveTo(bx + r, by); ctx.arc(bx, by, r, 0, TAU);
        }
      }
      var woolG = null;
      function woolGrad() {
        if (!woolG) {
          woolG = ctx.createLinearGradient(0, -0.95, 0, -0.2);
          woolG.addColorStop(0, '#FFFFFF'); woolG.addColorStop(0.55, '#F8F5FF'); woolG.addColorStop(0.85, '#E4DDF4'); woolG.addColorStop(1, '#CFC5EA');
        }
        return woolG;
      }
      function earLeaf(x, y, ang, len, wid) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
        ctx.beginPath(); ctx.moveTo(0, -wid * 0.4);
        ctx.quadraticCurveTo(len * 0.55, -wid * 1.25, len, 0); ctx.quadraticCurveTo(len * 0.55, wid * 1.25, 0, wid * 0.4); ctx.closePath();
        ctx.fillStyle = FACE2; ctx.fill(); ctx.strokeStyle = 'rgba(199,189,230,.65)'; ctx.lineWidth = 0.018; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(len * 0.15, 0);
        ctx.quadraticCurveTo(len * 0.55, -wid * 0.62, len * 0.86, 0); ctx.quadraticCurveTo(len * 0.55, wid * 0.62, len * 0.15, 0);
        ctx.fillStyle = '#FF9EC2'; ctx.fill();
        ctx.restore();
      }
      // the lamb's head (head units = lamb units), facing the viewer, centred on the face
      // st: open, happy, mouth, ear, lookX, lookY
      function lambHead(st) {
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        earLeaf(-0.15, -0.03, Math.PI - 0.42 - st.ear, 0.2, 0.075);
        earLeaf(0.15, -0.03, 0.42 + st.ear, 0.2, 0.075);
        // face
        var fg = ctx.createLinearGradient(0, -0.22, 0, 0.2);
        fg.addColorStop(0, '#4B4163'); fg.addColorStop(1, FACE2);
        ctx.beginPath(); ctx.ellipse(0, -0.01, 0.185, 0.2, 0, 0, TAU); ctx.moveTo(0.135, 0.09); ctx.ellipse(0, 0.09, 0.135, 0.1, 0, 0, TAU);
        ctx.strokeStyle = 'rgba(205,195,236,.8)'; ctx.lineWidth = 0.03; ctx.stroke();
        ctx.fillStyle = fg; ctx.fill();
        // muzzle, nose, mouth, blush
        ctx.fillStyle = '#7B6E96'; ctx.beginPath(); ctx.ellipse(0, 0.1, 0.095, 0.068, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.ellipse(-0.02, 0.07, 0.05, 0.02, -0.2, 0, TAU); ctx.fill();
        ctx.fillStyle = '#FF8DB6';
        ctx.beginPath(); ctx.moveTo(-0.028, 0.068); ctx.quadraticCurveTo(0, 0.058, 0.028, 0.068); ctx.quadraticCurveTo(0.01, 0.098, 0, 0.1); ctx.quadraticCurveTo(-0.01, 0.098, -0.028, 0.068); ctx.fill();
        if (st.mouth > 0.05) {
          ctx.fillStyle = '#2A1630';
          ctx.beginPath(); ctx.moveTo(-0.04, 0.118); ctx.quadraticCurveTo(0, 0.112, 0.04, 0.118); ctx.quadraticCurveTo(0.035, 0.118 + 0.06 * st.mouth, 0, 0.12 + 0.065 * st.mouth); ctx.quadraticCurveTo(-0.035, 0.118 + 0.06 * st.mouth, -0.04, 0.118); ctx.fill();
          ctx.save(); ctx.clip(); ctx.fillStyle = '#FF8BA6'; ctx.beginPath(); ctx.ellipse(0, 0.12 + 0.065 * st.mouth, 0.03, 0.025, 0, 0, TAU); ctx.fill(); ctx.restore();
        } else {
          ctx.strokeStyle = '#2A2036'; ctx.lineWidth = 0.014;
          ctx.beginPath(); ctx.moveTo(0, 0.1); ctx.lineTo(0, 0.115);
          ctx.moveTo(-0.032, 0.11); ctx.quadraticCurveTo(-0.016, 0.13, 0, 0.115); ctx.quadraticCurveTo(0.016, 0.13, 0.032, 0.11); ctx.stroke();
        }
        ctx.fillStyle = 'rgba(255,128,178,.7)';
        ctx.beginPath(); ctx.ellipse(-0.125, 0.065, 0.045, 0.026, 0, 0, TAU); ctx.ellipse(0.125, 0.065, 0.045, 0.026, 0, 0, TAU); ctx.fill();
        // big shiny eyes
        for (var side = -1; side <= 1; side += 2) {
          var ex = side * 0.083, ey = -0.025;
          if (st.happy) {
            ctx.strokeStyle = '#F6F0FF'; ctx.lineWidth = 0.026;
            ctx.beginPath(); ctx.arc(ex, ey + 0.025, 0.045, Math.PI + 0.45, TAU - 0.45); ctx.stroke();
            continue;
          }
          var o = Math.max(0.06, Math.min(1, st.open));
          if (o < 0.2) { ctx.strokeStyle = '#F6F0FF'; ctx.lineWidth = 0.022; ctx.beginPath(); ctx.arc(ex, ey - 0.01, 0.045, 0.45, Math.PI - 0.45); ctx.stroke(); continue; }
          ctx.save(); ctx.translate(ex, ey); ctx.scale(1, o);
          ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(0, 0, 0.058, 0.066, 0, 0, TAU); ctx.fill();
          var lx = st.lookX * 0.013, ly = st.lookY * 0.012;
          var ig = ctx.createRadialGradient(lx, ly + 0.02, 0.004, lx, ly, 0.05);
          ig.addColorStop(0, mixHex(irisC, '#FFFFFF', 0.35)); ig.addColorStop(0.5, irisC); ig.addColorStop(1, '#160C20');
          ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(lx, ly + 0.004, 0.047, 0, TAU); ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath(); ctx.arc(lx - 0.017, ly - 0.018, 0.019, 0, TAU); ctx.fill();
          ctx.beginPath(); ctx.arc(lx + 0.018, ly + 0.02, 0.009, 0, TAU); ctx.fill();
          ctx.restore();
        }
        // a fluffy top-knot of wool
        ctx.beginPath();
        [[-0.09, -0.19, 0.075], [0.0, -0.225, 0.085], [0.09, -0.19, 0.072], [-0.15, -0.13, 0.055], [0.15, -0.135, 0.052]].forEach(function (q) { ctx.moveTo(q[0] + q[2], q[1]); ctx.arc(q[0], q[1], q[2], 0, TAU); });
        ctx.strokeStyle = OUTL; ctx.lineWidth = 0.03; ctx.stroke();
        ctx.fillStyle = '#FBF8FF'; ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.ellipse(-0.03, -0.25, 0.04, 0.018, -0.3, 0, TAU); ctx.fill();
      }
      function leg(hx, hy, ang, len, col) {
        var fx = hx + Math.sin(ang) * len, fy = hy + Math.cos(ang) * len;
        ctx.strokeStyle = '#1A1426'; ctx.lineWidth = 0.112; line(hx, hy, fx, fy);
        ctx.strokeStyle = col; ctx.lineWidth = 0.075; line(hx, hy, fx, fy);
        ctx.save(); ctx.translate(fx, fy); ctx.rotate(-ang);
        ctx.fillStyle = '#1A1426'; ctx.beginPath(); ctx.moveTo(-0.05, -0.05); ctx.lineTo(0.05, -0.05); ctx.quadraticCurveTo(0.065, 0.02, 0.045, 0.025); ctx.lineTo(-0.045, 0.025); ctx.quadraticCurveTo(-0.065, 0.02, -0.05, -0.05); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fillRect(-0.03, -0.038, 0.018, 0.03);
        ctx.restore();
      }
      // a whole lamb, lamb units (1 = u px), origin on the ground under the body, facing +x
      // st: ph (trot phase), moving, air, pitch, sq, tilt (head up), open, happy, mouth, ear, lookX, lookY
      function drawLamb(x, y, sc, dir, st) {
        ctx.save();
        ctx.translate(x, y); ctx.scale(dir * sc * u, sc * u);
        ctx.scale(1 + st.sq * 0.6, 1 - st.sq);
        ctx.translate(0, -0.55); ctx.rotate(st.pitch); ctx.translate(0, 0.55);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        var A = st.moving ? 0.55 : 0, ph = st.ph, air = st.air;
        var aNF = lerp(A * Math.sin(ph), 0.95, air), aFF = lerp(A * Math.sin(ph + Math.PI), 0.75, air);
        var aNH = lerp(A * Math.sin(ph + Math.PI), -0.9, air), aFH = lerp(A * Math.sin(ph), -0.7, air);
        var bob = st.moving ? -Math.abs(Math.sin(ph)) * 0.06 : 0;
        ctx.translate(0, bob);
        // tail puff + far legs
        ctx.beginPath(); ctx.moveTo(-0.44 + 0.1, -0.68); ctx.arc(-0.44, -0.68, 0.1, 0, TAU); ctx.moveTo(-0.5 + 0.07, -0.61); ctx.arc(-0.5, -0.61, 0.07, 0, TAU);
        ctx.strokeStyle = OUTL; ctx.lineWidth = 0.04; ctx.stroke(); ctx.fillStyle = '#F4F0FC'; ctx.fill();
        leg(0.17, -0.36, aFF, 0.32, '#342B44'); leg(-0.31, -0.36, aFH, 0.32, '#342B44');
        // the woolly body: outline pass, then fill
        ctx.beginPath(); woolPath(0, -0.56, 0.45, 0.27, 13, 0.125, 0.25);
        ctx.strokeStyle = OUTL; ctx.lineWidth = 0.045; ctx.stroke();
        ctx.fillStyle = woolGrad(); ctx.fill();
        // wool curls + moonlit shine
        ctx.strokeStyle = 'rgba(169,157,203,.5)'; ctx.lineWidth = 0.02;
        [[-0.2, -0.6, 0.06, 0.4], [0.05, -0.68, 0.055, 0.9], [0.22, -0.52, 0.05, 2.2], [-0.05, -0.47, 0.055, 1.6], [-0.3, -0.48, 0.045, 3.2], [0.12, -0.42, 0.045, 0.2]].forEach(function (c) {
          ctx.beginPath(); ctx.arc(c[0], c[1], c[2], c[3], c[3] + 3.6); ctx.stroke();
        });
        ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.beginPath(); ctx.ellipse(-0.12, -0.8, 0.13, 0.045, -0.15, 0, TAU); ctx.fill();
        // near legs
        leg(0.27, -0.35, aNF, 0.33, '#4A3F5C'); leg(-0.21, -0.35, aNH, 0.33, '#4A3F5C');
        // head on the neck, tilting up to the sky
        ctx.save(); ctx.translate(0.4, -0.72); ctx.rotate(-st.tilt); ctx.translate(0.13, -0.09); ctx.scale(1.14, 1.14);
        ctx.rotate(st.pitch * -0.4);
        lambHead(st);
        ctx.restore();
        ctx.restore();
      }

      // ─── lamb motion (pure function of time) ───
      var LS = { x: 0, y: 0, sc: 1, dir: 1, ph: 0, moving: true, air: 0, pitch: 0, sq: 0, idle: -1, lift: 0 };
      function lambAt(k, t, o) {
        var big = k === NL - 1, th = ms(T.hops[k]);
        var len = (big ? 2.8 : 2.3) * u, hd = big ? 600 : 440, lift = (big ? 1.95 : 1.05) * u;
        var x0 = L.fx - len / 2, x1 = L.fx + len / 2, v = 6 * u / 1000, v2 = 4.2 * u / 1000;
        o.air = 0; o.pitch = 0; o.sq = 0; o.lift = 0; o.sc = 1; o.dir = 1; o.moving = true; o.idle = -1; o.ph = 0;
        if (t < th) {
          o.x = x0 - v * (th - t); o.y = L.gY; o.ph = o.x / (0.4 * u);
          var an = clamp01(1 - (th - t) / 100); o.sq = 0.13 * Math.sin(an * Math.PI);
        } else if (t < th + hd) {
          var q = (t - th) / hd;
          o.x = lerp(x0, x1, q); o.lift = 4 * lift * q * (1 - q); o.y = L.gY - o.lift;
          o.air = Math.pow(Math.sin(Math.PI * q), 0.6); o.pitch = -0.42 * (1 - 2 * q); o.sq = -0.07 * Math.sin(Math.PI * q);
          o.moving = false;
        } else {
          var ta = t - th - hd;
          o.sq = ta < 130 ? 0.17 * Math.sin(ta / 130 * Math.PI) : 0;
          var bl = ta > 70 && ta < 300 ? 0.24 * u * Math.sin(Math.PI * (ta - 70) / 230) : 0;
          if (bl > 0) { o.air = 0.5 * Math.sin(Math.PI * (ta - 70) / 230); }
          if (k < NL - 3) {           // super: the chain lambs pronk away off the right edge
            var pp = ((ta + 150) % 340) / 340, pk = Math.sin(Math.PI * pp);
            o.x = x1 + 5.4 * u / 1000 * ta; o.lift = 0.26 * u * pk; o.y = L.gY - o.lift;
            o.air = 0.6 * pk; o.pitch = -0.2 * (1 - 2 * pp) * pk; o.moving = false;
          }
          else {
            var sp = k - (NL - 3), dist = Math.max(0, L.spotX[sp] - x1), tw = dist / v2 + 1;
            var pr = clamp01(ta / tw), pe = pr < 0.8 ? pr / 0.8 * 0.85 : 0.85 + 0.15 * easeOut((pr - 0.8) / 0.2);
            o.x = x1 + dist * pe;
            o.sc = lerp(1, L.spotSC[sp], smooth(pr)); o.y = L.gY + L.spotDY[sp] * smooth(pr) - bl;
            o.ph = o.x / (0.4 * u); o.moving = pr < 1 && bl <= 0;
            if (pr >= 1) {
              o.idle = ta - tw; o.moving = false;
              var tq = clamp01(o.idle / 220);   // a little hop-turn to face the moon
              o.dir = (tq < 0.5 ? 1 : -1) * (0.55 + 0.45 * Math.abs(Math.cos(tq * Math.PI)));
              if (tq > 0 && tq < 1) { var th2 = Math.sin(tq * Math.PI); o.lift = 0.16 * u * o.sc * th2; o.y -= o.lift; o.air = 0.5 * th2; }
            }
          }
        }
        return o;
      }

      // ─── the constellation ───
      var SP = [0, 0];
      function starPos(i, t, out) {      // where constellation star i sits (after it has landed)
        var m = MOON.pts[i], x = L.mx + m[0] * L.R, y = L.my + m[1] * L.R;
        if (T.glide) {
          var g = easeInOut(clamp01((t - ms(T.glide[0]) - (i % 5) * 0.006 * dur) / (0.075 * dur)));
          if (g > 0) { var h = HEART.pts[HEART.map[i]]; x = lerp(x, L.mx + h[0] * L.R, g); y = lerp(y, L.my + h[1] * L.R, g); }
        }
        out[0] = x; out[1] = y; return out;
      }
      function littleStar(x, y, r, rot, col, a) {
        if (a <= 0) return;
        ctx.globalCompositeOperation = 'lighter';
        glowDot(sprWarm, x, y, r * 3.4, 0.55 * a);
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = a;
        starPath(ctx, x, y, r, rot, 0.48, 0.16); ctx.fillStyle = col; ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.arc(x - r * 0.15, y - r * 0.2, r * 0.22, 0, TAU); ctx.fill();
        ctx.globalAlpha = 1;
      }
      function moonPath(k) {           // the crescent outline in world px (k = scale)
        var R = L.R * k;
        ctx.beginPath();
        ctx.arc(L.mx, L.my, R, MOON.aBot, MOON.aTop + TAU, false);
        ctx.arc(L.mx + C1X * R, L.my + C1Y * R, C1R * R, MOON.pTop, MOON.pBot, true);
        ctx.closePath();
      }
      function heartPath() {
        ctx.beginPath();
        for (var i = 0; i < HEART.out.length; i++) { var h = HEART.out[i], x = L.mx + h[0] * L.R, y = L.my + h[1] * L.R; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
        ctx.closePath();
      }

      // ─── the cloud (super: it turns into a floating sheep) ───
      var CLOUDB = [[-0.42, 0.02, 0.26], [-0.16, -0.16, 0.34], [0.2, -0.2, 0.32], [0.46, -0.02, 0.24], [0.02, 0.06, 0.34], [-0.62, 0.1, 0.16], [0.66, 0.1, 0.15]];
      function drawCloud(x, y, w, a, morph, t) {
        if (a <= 0) return;
        ctx.save(); ctx.translate(x, y); ctx.scale(w, w); ctx.globalAlpha = a;
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        var i, bob = morph > 0 ? Math.sin(t * 0.006) * 0.02 * morph : 0;
        if (morph > 0.05) {         // little legs dangling under the cloud + a tail puff
          var lg = morph;
          for (i = 0; i < 4; i++) {
            var lx = [-0.4, -0.22, 0.18, 0.36][i], sw = Math.sin(t * 0.008 + i * 1.7) * 0.25;
            ctx.save(); ctx.translate(lx, 0.22); ctx.rotate(sw * 0.5); ctx.scale(lg, lg);
            ctx.strokeStyle = '#1A1426'; ctx.lineWidth = 0.1; line(0, 0, 0, 0.24);
            ctx.strokeStyle = i % 2 ? '#342B44' : '#4A3F5C'; ctx.lineWidth = 0.065; line(0, 0, 0, 0.24);
            ctx.fillStyle = '#1A1426'; ctx.beginPath(); ctx.ellipse(0, 0.26, 0.045, 0.03, 0, 0, TAU); ctx.fill();
            ctx.restore();
          }
        }
        ctx.beginPath();
        for (i = 0; i < CLOUDB.length; i++) { var q = CLOUDB[i]; ctx.moveTo(q[0] + q[2], q[1] + bob); ctx.arc(q[0], q[1] + bob, q[2], 0, TAU); }
        ctx.moveTo(0.62, 0.17); ctx.ellipse(0, 0.17, 0.62, 0.1, 0, 0, TAU);
        ctx.strokeStyle = hexA(mixHex('#B9B0DA', glow, 0.2), 0.7 + 0.3 * morph); ctx.lineWidth = 0.04; ctx.stroke();
        var cg = ctx.createLinearGradient(0, -0.5, 0, 0.3);
        cg.addColorStop(0, '#FFFFFF'); cg.addColorStop(0.6, mixHex('#E6E1F6', glow, 0.1)); cg.addColorStop(1, mixHex('#C9C1E6', glow, 0.15));
        ctx.fillStyle = cg; ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.ellipse(-0.18, -0.38 + bob, 0.15, 0.05, -0.2, 0, TAU); ctx.fill();
        if (morph > 0.05) {
          ctx.strokeStyle = hexA('#A99DCB', 0.5 * morph); ctx.lineWidth = 0.022;
          [[-0.3, -0.05, 0.07, 0.5], [0.05, -0.15, 0.07, 1.2], [0.28, 0.0, 0.06, 2.4]].forEach(function (c) { ctx.beginPath(); ctx.arc(c[0], c[1] + bob, c[2], c[3], c[3] + 3.6); ctx.stroke(); });
          var bl = (t - ms(T.cloud[1]) - 500) / 170, open = bl > 0 && bl < 1 ? Math.abs(Math.cos(bl * Math.PI)) : 1;
          ctx.save(); ctx.translate(0.62, -0.02 + bob); ctx.scale(1.25 * easeOutBack(morph), 1.25 * easeOutBack(morph)); ctx.rotate(0.12 * Math.sin(t * 0.004));
          lambHead({ open: open, happy: false, mouth: 0.5, ear: 0.15 * Math.sin(t * 0.009), lookX: 0.4, lookY: -0.5 });
          ctx.restore();
        }
        ctx.restore();
        ctx.globalAlpha = 1;
      }

      // ─── main loop ───
      var raf = 0, killed = false, t0 = performance.now();
      var order = [], LST = [];
      for (i0 = 0; i0 < NL; i0++) LST.push({ x: 0, y: 0, sc: 1, dir: 1, ph: 0, moving: true, air: 0, pitch: 0, sq: 0, idle: -1, lift: 0, k: i0 });
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280), i, k;
        cv.style.opacity = Math.min(clamp01(t / 220), gFade).toFixed(3);
        ctx.clearRect(0, 0, W, H);
        var fillA = easeOut(prog(t, T.fill)), hFill = T.hFill ? easeOut(prog(t, T.hFill)) : 0, glideQ = T.glide ? prog(t, T.glide) : 0;
        var moonA = fillA * (1 - smooth(glideQ * 1.4));

        // 1. sky
        ctx.drawImage(skyL, 0, 0, W, H);
        for (i = 0; i < twk.length; i++) {
          var Tw = twk[i], tk = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t / 1000 * Tw.rate + Tw.ph));
          var sx = Tw.x * W, sy = L.top * 0.55 + Tw.y * (L.hz - L.top * 0.55);
          ctx.fillStyle = hexA(Tw.col, 0.75 * tk);
          if (i % 6 === 0) { sparkPath(ctx, sx, sy, (2.2 + 2.2 * tk) * unit + 1); ctx.fill(); }
          else { ctx.beginPath(); ctx.arc(sx, sy, Tw.r * unit + 0.4, 0, TAU); ctx.fill(); }
        }
        // super: a soft rainbow sweeps open behind the hills
        if (T.rain) {
          var rq = prog(t, T.rain);
          if (rq > 0) {
            var RB = ['#FF8FA3', '#FFC27A', '#FFF08A', '#9BE8A0', '#8FD3FF', '#C3A6FF'], bw = L.rr * 0.034, a0 = Math.PI * 1.02, a1 = lerp(a0, Math.PI * 1.98, easeInOut(rq));
            ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, L.hz + 0.2 * u); ctx.clip();
            ctx.lineCap = 'butt';
            for (k = 0; k < RB.length; k++) {
              var rr = L.rr - k * bw;
              ctx.strokeStyle = hexA(RB[k], 0.12); ctx.lineWidth = bw * 1.9; ctx.beginPath(); ctx.arc(L.rcx, L.rcy, rr, a0, a1); ctx.stroke();
              ctx.strokeStyle = hexA(RB[k], 0.24); ctx.lineWidth = bw * 0.9; ctx.stroke();
            }
            ctx.restore();
          }
        }
        // the drifting cloud
        var cMorph = T.cloud ? easeInOut(prog(t, T.cloud)) : 0;
        var cxp = lerp(L.cx0, L.cx1, clamp01(t / dur)) + (L.vert ? -1 : 1) * cMorph * 0.4 * u;
        drawCloud(cxp, L.cy + Math.sin(t * 0.0012) * 0.04 * u, L.cs * (1 + 0.15 * cMorph), 1, cMorph, t);
        if (cMorph > 0 && cMorph < 1) {          // a magic shimmer while the cloud becomes a sheep
          var ma2 = Math.sin(cMorph * Math.PI);
          ctx.globalCompositeOperation = 'lighter';
          for (k = 0; k < 7; k++) {
            var cka = k / 7 * TAU + cMorph * 2.2, ckr = L.cs * (0.75 + 0.35 * cMorph);
            var ckx = cxp + Math.cos(cka) * ckr * 1.15, cky = Math.max(L.top + 0.05 * u, L.cy + Math.sin(cka) * ckr * 0.6);
            ctx.fillStyle = hexA(k % 2 ? '#FFFFFF' : accent, ma2);
            sparkPath(ctx, ckx, cky, L.cs * 0.1 * (0.6 + 0.4 * Math.sin(t * 0.02 + k))); ctx.fill();
          }
          ctx.globalCompositeOperation = 'source-over';
        }

        // 2. constellation: lines, the crescent's glow + sleepy face, the heart, the stars
        var lq = prog(t, T.lines) * MOON.loopN, lineFade = 1 - smooth(glideQ * 1.6);
        if (lq > 0 && lineFade > 0) {
          ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
          for (var pass = 0; pass < 2; pass++) {
            ctx.strokeStyle = pass ? hexA('#FFF6DA', 0.85 * lineFade) : hexA(lineC, 0.3 * lineFade);
            ctx.lineWidth = (pass ? 1.6 : 6) * unit + (pass ? 0.7 : 1.5);
            ctx.beginPath();
            for (k = 0; k < MOON.loopN; k++) {
              var fk = clamp01(lq - k);
              if (fk <= 0) break;
              var A0 = MOON.pts[k], A1 = MOON.pts[(k + 1) % MOON.loopN];
              var ax = L.mx + A0[0] * L.R, ay = L.my + A0[1] * L.R, bx = L.mx + A1[0] * L.R, by = L.my + A1[1] * L.R;
              ctx.moveTo(ax, ay); ctx.lineTo(lerp(ax, bx, fk), lerp(ay, by, fk));
            }
            ctx.stroke();
          }
          ctx.globalCompositeOperation = 'source-over';
        }
        if (moonA > 0) {
          var mbeat = 1 + 0.03 * Math.sin((t - ms(T.fill[0])) * 0.004);
          ctx.globalCompositeOperation = 'lighter';
          glowDot(sprWarm, L.mx - 0.35 * L.R, L.my, L.R * 2.4 * mbeat, 0.32 * moonA);
          ctx.globalCompositeOperation = 'source-over';
          ctx.save(); ctx.globalAlpha = moonA;
          moonPath(1);
          var mgr = ctx.createRadialGradient(L.mx - 0.55 * L.R, L.my - 0.3 * L.R, 0.05 * L.R, L.mx - 0.3 * L.R, L.my, 1.1 * L.R);
          mgr.addColorStop(0, hexA(moonLt, 0.95)); mgr.addColorStop(0.6, hexA(moonC, 0.8)); mgr.addColorStop(1, hexA(mixHex(moonC, accent, 0.5), 0.7));
          ctx.fillStyle = mgr; ctx.fill();
          ctx.strokeStyle = hexA('#FFFFFF', 0.8); ctx.lineWidth = 1.5 * unit + 0.6; ctx.stroke();
          ctx.clip();
          ctx.fillStyle = hexA(mixHex(moonC, '#C9A24A', 0.4), 0.35);
          [[-0.7, -0.45, 0.12], [-0.82, 0.3, 0.09], [-0.48, 0.62, 0.07]].forEach(function (c) { ctx.beginPath(); ctx.arc(L.mx + c[0] * L.R, L.my + c[1] * L.R, c[2] * L.R, 0, TAU); ctx.fill(); });
          // a sleepy little smile
          var fxm = L.mx - 0.58 * L.R, fym = L.my + 0.02 * L.R, fr = L.R;
          var fa = clamp01((moonA - 0.4) / 0.6);
          ctx.globalAlpha = moonA * fa;
          ctx.strokeStyle = '#8A5A2A'; ctx.lineWidth = Math.max(1.5, 0.035 * fr); ctx.lineCap = 'round';
          ctx.beginPath(); ctx.arc(fxm + 0.02 * fr, fym - 0.12 * fr, 0.075 * fr, 0.35, Math.PI - 0.35); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(fxm + 0.075 * fr, fym - 0.1 * fr); ctx.lineTo(fxm + 0.11 * fr, fym - 0.075 * fr); ctx.stroke();
          ctx.beginPath(); ctx.arc(fxm + 0.04 * fr, fym + 0.1 * fr, 0.08 * fr, 0.25, Math.PI * 0.75); ctx.stroke();
          ctx.fillStyle = 'rgba(255,140,170,.55)'; ctx.beginPath(); ctx.ellipse(fxm - 0.1 * fr, fym + 0.02 * fr, 0.07 * fr, 0.04 * fr, 0, 0, TAU); ctx.fill();
          ctx.restore();
        }
        // super: the heart
        if (T.hLines) {
          var hl = prog(t, T.hLines) * 13;
          if (hFill > 0) {
            var hb = 1 + 0.05 * Math.pow(Math.max(0, Math.sin((t - ms(T.hFill[0])) * 0.009)), 4);
            ctx.save(); ctx.translate(L.mx - 0.06 * L.R, L.my); ctx.scale(hb, hb); ctx.translate(-(L.mx - 0.06 * L.R), -L.my);
            ctx.globalCompositeOperation = 'lighter';
            glowDot(sprPink, L.mx - 0.06 * L.R, L.my, L.R * 2.2, 0.45 * hFill);
            heartPath();
            var hg = ctx.createRadialGradient(L.mx - 0.3 * L.R, L.my - 0.4 * L.R, 0.05 * L.R, L.mx, L.my, 1.1 * L.R);
            hg.addColorStop(0, hexA(heartLt, 0.55 * hFill)); hg.addColorStop(1, hexA(heartC, 0.3 * hFill));
            ctx.fillStyle = hg; ctx.fill();
            ctx.globalCompositeOperation = 'source-over';
            ctx.restore();
          }
          if (hl > 0) {
            ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
            for (var pass2 = 0; pass2 < 2; pass2++) {
              ctx.strokeStyle = pass2 ? 'rgba(255,240,248,.9)' : hexA(heartC, 0.4);
              ctx.lineWidth = (pass2 ? 1.6 : 6) * unit + (pass2 ? 0.7 : 1.5);
              ctx.beginPath();
              for (k = 0; k < 13; k++) {
                var fh = clamp01(hl - k);
                if (fh <= 0) break;
                var H0 = HEART.pts[k], H1 = HEART.pts[(k + 1) % 13];
                var hx0 = L.mx + H0[0] * L.R, hy0 = L.my + H0[1] * L.R, hx1 = L.mx + H1[0] * L.R, hy1 = L.my + H1[1] * L.R;
                ctx.moveTo(hx0, hy0); ctx.lineTo(lerp(hx0, hx1, fh), lerp(hy0, hy1, fh));
              }
              ctx.stroke();
            }
            ctx.globalCompositeOperation = 'source-over';
          }
        }

        // 3. the land (hills, meadow, fence) + moonlight once the moon glows
        ctx.drawImage(landL, 0, 0, W, H);
        var lit = Math.max(moonA, hFill * 0.8);
        if (lit > 0) {
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          ctx.translate(L.mx, L.hz); ctx.scale(W * 0.8, H - L.hz + 0.4 * u);
          var lg2 = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
          lg2.addColorStop(0, hexA(hFill > moonA ? heartLt : '#CFE0FF', 0.16 * lit)); lg2.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = lg2; ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill();
          ctx.restore();
        }

        // 4. lambs, back to front
        order.length = 0;
        for (k = 0; k < NL; k++) { lambAt(k, t, LST[k]); if (LST[k].x > -0.8 * u && LST[k].x < W + 0.8 * u) order.push(LST[k]); }
        order.sort(function (a, b) { return a.y - b.y; });
        var upQ = smooth(clamp01((t - ms(T.up)) / 350)), happy = t > ms(T.happy), bounceOn = t > ms(T.bounce);
        for (i = 0; i < order.length; i++) {
          var S = order[i], kk = S.k, rest = S.idle >= 0;
          var bl = (t - ms(T.happy) + 600 - kk * 140) / 170, open = bl > 0 && bl < 1 ? Math.abs(Math.cos(bl * Math.PI)) : 1;
          var hop = 0;
          if (rest && bounceOn) {
            var bp = ((t - ms(T.bounce)) / 1000 * 2.3 + kk * 0.37) % 1;
            hop = bp < 0.45 ? Math.sin(bp / 0.45 * Math.PI) * 0.16 * u * S.sc : 0;
            if (bp < 0.45) S.air = 0.35 * Math.sin(bp / 0.45 * Math.PI);
          }
          // ground shadow
          var shA = 0.32 * (1 - clamp01(S.lift / (2.2 * u)) * 0.6);
          ctx.fillStyle = 'rgba(0,0,0,' + shA.toFixed(3) + ')';
          ctx.beginPath(); ctx.ellipse(S.x, S.y + S.lift + 0.01 * u, 0.48 * u * S.sc * (1 - clamp01(S.lift / (2.5 * u)) * 0.4), 0.07 * u * S.sc, 0, 0, TAU); ctx.fill();
          drawLamb(S.x, S.y - hop, S.sc, S.dir, {
            ph: S.ph, moving: S.moving, air: S.air, pitch: S.pitch, sq: S.sq,
            tilt: rest ? 0.38 * upQ + 0.05 * Math.sin(t * 0.003 + kk) : S.air > 0 ? -0.15 * S.air : 0.06 * Math.sin(S.ph),
            open: open, happy: rest && happy, mouth: S.air > 0.3 || (rest && happy) ? 0.7 : 0,
            ear: 0.25 * Math.sin(t * 0.012 + kk) * (S.moving ? 1 : 0.3) - 0.3 * S.air, lookX: rest ? -0.3 : 0.7, lookY: rest ? -0.9 : -0.2 });
        }

        // 5. stars: launched from a hop's apex, curving up to their place in the constellation
        for (i = 0; i < STARS.length; i++) {
          var St = STARS[i], fq = (t - St.launch) / St.fly;
          if (fq <= 0) continue;
          starPos(St.i, t, SP);
          var r = St.r * L.R;
          if (fq < 1) {
            var src = lambAt(St.from, St.launch, LS), lx0 = src.x + 0.15 * u, ly0 = src.y - 0.9 * u;
            var cxq = St.burstA ? lx0 + Math.cos(St.burstA) * 0.9 * u : lerp(lx0, SP[0], 0.3), cyq = St.burstA ? ly0 + Math.sin(St.burstA) * 0.9 * u - 0.6 * u : Math.min(ly0, SP[1]) - 0.8 * u;
            cyq = Math.max(cyq, L.top + 0.1 * u);
            var e = easeInOut(fq), m = 1 - e;
            var qx = m * m * lx0 + 2 * m * e * cxq + e * e * SP[0], qy = m * m * ly0 + 2 * m * e * cyq + e * e * SP[1];
            qy = Math.max(qy, L.top + r * 1.5);
            ctx.globalCompositeOperation = 'lighter';
            for (k = 1; k <= 4; k++) {
              var e2 = easeInOut(Math.max(0, fq - k * 0.045)), m2 = 1 - e2;
              glowDot(sprCool, m2 * m2 * lx0 + 2 * m2 * e2 * cxq + e2 * e2 * SP[0], Math.max(L.top + r, m2 * m2 * ly0 + 2 * m2 * e2 * cyq + e2 * e2 * SP[1]), r * (2.2 - k * 0.35), 0.5 * (1 - k / 5));
            }
            ctx.globalCompositeOperation = 'source-over';
            littleStar(qx, qy, r * (0.6 + 0.4 * e), fq * 6, St.col, clamp01(fq * 5));
          } else {
            var since = t - St.launch - St.fly;
            var tw2 = 0.82 + 0.18 * Math.sin(t / 1000 * St.rate + St.tw), pop = since < 300 ? 1 + 0.5 * Math.sin(since / 300 * Math.PI) : 1;
            if (since < 380) {
              var rq2 = since / 380;
              ctx.strokeStyle = hexA('#FFF6D8', 0.5 * (1 - rq2)); ctx.lineWidth = (2 * (1 - rq2) + 0.6) * unit + 0.4;
              ctx.beginPath(); ctx.arc(SP[0], SP[1], r * (1.1 + 1.6 * easeOut(rq2)), 0, TAU); ctx.stroke();
            }
            if (St.i >= 11) {     // the two bright "and stars": four-point twinklers
              ctx.globalCompositeOperation = 'lighter';
              glowDot(sprCool, SP[0], SP[1], r * 3.6 * tw2, 0.6);
              ctx.fillStyle = 'rgba(255,255,255,.95)'; sparkPath(ctx, SP[0], SP[1], r * 1.5 * tw2 * pop); ctx.fill();
              ctx.globalCompositeOperation = 'source-over';
            }
            littleStar(SP[0], SP[1], r * tw2 * pop * (St.i >= 11 ? 0.7 : 1), 0.2 * Math.sin(t * 0.002 + St.tw), St.col, 1);
          }
        }
        // the big leap's sparkle burst
        var sb = t - tBig;
        if (sb > 0 && sb < 650) {
          var bq2 = sb / 650, src2 = lambAt(NL - 1, tBig, LS), bxp = src2.x + 0.1 * u, byp = src2.y - 0.75 * u;
          ctx.globalCompositeOperation = 'lighter';
          glowDot(sprWarm, bxp, byp, u * (0.5 + 1.2 * easeOut(bq2)), 0.8 * (1 - bq2) * (1 - bq2));
          for (k = 0; k < 10; k++) {
            var ka = k / 10 * TAU + 0.3, kr = u * (0.3 + 1.0 * easeOut(bq2));
            ctx.fillStyle = hexA(k % 3 === 0 ? accent : k % 3 === 1 ? '#FFFFFF' : glow, 1 - bq2);
            sparkPath(ctx, bxp + Math.cos(ka) * kr, Math.max(L.top + 0.05 * u, byp + Math.sin(ka) * kr), u * 0.07 * (1 - bq2 * 0.5)); ctx.fill();
          }
          ctx.globalCompositeOperation = 'source-over';
        }

        // 6. foreground: the bush, grass; fireflies
        ctx.drawImage(frontL, 0, 0, W, H);
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < flies.length; i++) {
          var Fl = flies[i];
          var fx = Fl.x * W + Math.sin(t * 0.0007 * Fl.sp + Fl.ph) * 0.05 * W;
          var fy = lerp(L.hz, H - 0.1 * u, Fl.y) + Math.sin(t * 0.0013 * Fl.sp + Fl.ph * 1.7) * 0.15 * u;
          var fa = (0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * 0.004 * Fl.sp + Fl.ph * 3), 2)) * clamp01(t / 400);
          glowDot(sprFly, fx, fy, (10 * Fl.r) * unit + 4, 0.7 * fa);
          ctx.fillStyle = hexA('#F6FFD8', fa); ctx.beginPath(); ctx.arc(fx, fy, 1.5 * unit + 0.5, 0, TAU); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';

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
        skyL.width = skyL.height = 0; landL.width = landL.height = 0; frontL.width = frontL.height = 0;
        sprWarm = sprCool = sprPink = sprFly = null;
      };
    }
  });
})();
