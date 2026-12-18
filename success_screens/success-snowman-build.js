/* success-snowman-build.js — מסך הצלחה: בּוֹנִים אִישׁ שֶׁלֶג ⛄
   לילה מושלג ושקט: פתיתי שלג נופלים לאט (קרובים ורחוקים), ירח מלא רך, גבעות
   שלג עם עצי אורן מושלגים ובקתה קטנה עם חלון חמים, ושדה שלג רך שמנצנץ. שלושה
   כדורי שלג מתגלגלים פנימה מהצדדים — גדלים תוך כדי גלגול ומשאירים חריצים בשלג —
   ונערמים זה על זה בקפיצה קטנה ובמעיכה; עיני פחם מנצנצות, כפתורים וחיוך של נקודות
   פחם קופצים במקומם, אף גזר "בּוֹיְנְג", צעיף פסים נכרך סביב הצוואר והקצוות שלו
   מתנופפים, כובע צמר ורוד עם פונפון נוחת על הראש, ידיים של ענפים צומחות — ואיש
   השלג מתעורר לחיים: ממצמץ, עוצם עיניים מחייכות, מסמיק ומנופף לשלום.
   בסופר: שלושה כדורים קטנים מתגלגלים יחד מהצד השני ונערמים לבובת-שלג עם פפיון
   ורוד, ריסים ולחיים סמוקות; השניים מתחבקים, ומערבולת של פתיתי שלג מסתחררת
   סביבם ונאספת ללב גדול ונוצץ שעוטף אותם.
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
  function heartShape(ctx, x, y, r) {          // small filled heart, point down, centred on (x,y)
    ctx.beginPath();
    ctx.moveTo(x, y + r * 0.9);
    ctx.bezierCurveTo(x - r * 1.25, y + r * 0.05, x - r * 0.75, y - r * 1.05, x, y - r * 0.45);
    ctx.bezierCurveTo(x + r * 0.75, y - r * 1.05, x + r * 1.25, y + r * 0.05, x, y + r * 0.9);
    ctx.closePath();
  }

  // where each ball starts (y, in u; negative = far back of the field) and how its path bends
  var TRK_S = [[-0.5, 0.22], [0.34, -0.24], [0.24, -0.32]], TRK_G = [[-0.46, 0.2], [0.3, -0.2], [-0.22, 0.26]];
  function quadAt(p, e) { var v = 1 - e; return [v * v * p[0] + 2 * v * e * p[2] + e * e * p[4], v * v * p[1] + 2 * v * e * p[3] + e * e * p[5]]; }

  // ─── the snow-person, in R1 units (1 = bottom-ball radius), origin on the ground under its middle ───
  var R = [1, 0.72, 0.64];
  var CY = [-0.94, 0, 0];
  CY[1] = CY[0] - (R[0] + R[1]) * 0.82;
  CY[2] = CY[1] - (R[1] + R[2]) * 0.84;
  var TOPU = -CY[2] + 2.0 * R[2];               // ground → pompom top
  var SNOW_LINE = '#7A86B6';
  // heart outline (super): 72 points evenly spaced by arc length, starting at the top notch
  var HEART = (function () {
    var N = 720, xs = [], ys = [], cl = [0], i, j = 0, k;
    for (i = 0; i <= N; i++) {
      var t = i / N * TAU, sn = Math.sin(t);
      xs.push(16 * sn * sn * sn);
      ys.push(-(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)));
      if (i) cl.push(cl[i - 1] + Math.sqrt((xs[i] - xs[i - 1]) * (xs[i] - xs[i - 1]) + (ys[i] - ys[i - 1]) * (ys[i] - ys[i - 1])));
    }
    var tot = cl[N], pts = [];
    for (k = 0; k < 72; k++) {
      var want = tot * k / 72;
      while (cl[j + 1] < want) j++;
      var f = (want - cl[j]) / ((cl[j + 1] - cl[j]) || 1);
      pts.push([lerp(xs[j], xs[j + 1], f), lerp(ys[j], ys[j + 1], f)]);
    }
    return pts;
  })();

  window.SUCCESS.styles.push({
    name: 'snowman-build',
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
      var pink = mixHex('#FF7FAE', primary, 0.22), pinkDk = mixHex(pink, '#9C2D5E', 0.45), pinkLt = mixHex(pink, '#FFFFFF', 0.55);
      var stripeB = mixHex('#7FD6E8', glow, 0.35);
      var heartCol = mixHex('#FF6FAE', primary, 0.3), heartHi = mixHex(heartCol, '#FFFFFF', 0.55);

      // ─── timeline (fractions of dur) ───
      var T = isSuper
        ? { roll: [[0.02, 0.11], [0.04, 0.13], [0.07, 0.165]], hop: [null, [0.13, 0.17], [0.17, 0.21]],
            eyes: [0.215, 0.225], buttons: 0.22, smile: [0.23, 0.26], nose: 0.245, scarf: [0.26, 0.3], tails: [0.29, 0.33],
            hat: [0.3, 0.345], arms: [0.33, 0.37], alive: 0.37, happy: [[0.385, 0.46], [0.7, 0.95]], blink: [0.52, 0.97], txt: 0.24,
            g: { roll: [[0.4, 0.5], [0.41, 0.515], [0.42, 0.53]], hop: [null, [0.52, 0.555], [0.55, 0.585]], eyes: [0.59, 0.597], buttons: 0.595,
                 smile: [0.6, 0.62], nose: 0.605, hat: [0.588, 0.628], arms: [0.61, 0.64], alive: 0.635, happy: [[0.69, 0.95]], blink: [0.65] },
            hug: [0.64, 0.7], swirl: [0.64, 0.8] }
        : { roll: [[0.02, 0.2], [0.07, 0.235], [0.13, 0.29]], hop: [null, [0.24, 0.31], [0.31, 0.38]],
            eyes: [0.39, 0.405], buttons: 0.4, smile: [0.42, 0.47], nose: 0.45, scarf: [0.48, 0.55], tails: [0.53, 0.6],
            hat: [0.55, 0.62], arms: [0.58, 0.64], alive: 0.64, happy: [[0.66, 0.79]], blink: [0.88], txt: 0.42,
            g: null, hug: null, swirl: null };
      function ms(f) { return f * dur; }
      function prog(t, r) { return r ? clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)) : 0; }

      // ─── canvas, DPR-aware, re-fitted on resize ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var back = document.createElement('canvas'), front = document.createElement('canvas');
      var W = 0, H = 0, unit = 1, DPR = 1;
      var Lx = {};

      function groundY(x) { return Lx.gy - Lx.u * (0.5 + 0.08 * Math.sin(x / W * 5.3 + 0.7) + 0.05 * Math.sin(x / W * 11.1 + 2.3)); }
      function hillY(x, k) { return Lx.gy - Lx.u * (k ? 1.05 : 1.45) - Lx.u * (k ? 0.22 : 0.35) * Math.sin(x / W * (k ? 4.2 : 2.6) + (k ? 2.0 : 0.4)) - Lx.u * 0.1 * Math.sin(x / W * 9 + 1); }

      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        var top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        var port = W < H * 0.9;
        var gy = H * (port ? 0.86 : 0.885);
        var hu = TOPU + (isSuper ? 0.5 : 0.14);                // the super heart rises a little above the hats
        var wu = isSuper ? 6.0 : 4.5;
        var u = Math.min((gy - top - 6) / hu, W * 0.94 / wu, H * 0.16);
        Lx.top = top; Lx.u = u; Lx.gy = gy; Lx.cx = W / 2;
        Lx.d = isSuper ? 1.18 * u : 0;                         // half the gap between the two snow-people
        Lx.sx = Lx.cx - Lx.d; Lx.gx = Lx.cx + Lx.d;            // snowman, snow-girl
        Lx.gk = 0.86;                                          // snow-girl scale
        // heart of snowflakes: frames both, bottom tip on the snow, lobes just above the hats
        var hTop = Math.max(top + 10, gy - (TOPU + 0.45) * u), hBot = gy + 0.35 * u;
        Lx.hk = (hBot - hTop) / 29; Lx.hkx = Math.min(Lx.hk, (W * 0.44) / 16);
        Lx.hcx = Lx.cx; Lx.hcy = hTop + 12 * Lx.hk;
        Lx.moonR = Math.max(18, Math.min(W, H) * 0.055);
        if (W > H) { Lx.moonX = W * 0.86; Lx.moonY = Math.max(H * 0.18, Lx.moonR * 1.6); }
        else { Lx.moonX = W * 0.8; Lx.moonY = top + Lx.moonR * 1.4; }
      }

      function buildLayers() {
        back.width = front.width = cv.width; back.height = front.height = cv.height;
        var b = back.getContext('2d'), f = front.getContext('2d'), i, x, u = Lx.u;
        b.setTransform(DPR, 0, 0, DPR, 0, 0); f.setTransform(DPR, 0, 0, DPR, 0, 0);
        b.lineCap = f.lineCap = 'round'; b.lineJoin = f.lineJoin = 'round';
        // cold night glow + stars
        var sg = b.createRadialGradient(W * 0.5, Lx.gy - u, 0, W * 0.5, Lx.gy - u, Math.max(W, H) * 0.85);
        sg.addColorStop(0, hexA(glow, 0.2)); sg.addColorStop(0.45, hexA(primary, 0.08)); sg.addColorStop(1, hexA(primary, 0));
        b.fillStyle = sg; b.fillRect(0, 0, W, H);
        for (i = 0; i < 90; i++) {
          b.fillStyle = 'rgba(255,255,255,' + rnd(0.12, 0.5).toFixed(2) + ')';
          b.beginPath(); b.arc(Math.random() * W, Math.random() * (Lx.gy - 1.5 * u), rnd(0.4, 1.2), 0, TAU); b.fill();
        }
        // moon with a soft halo
        var mr = Lx.moonR, hg = b.createRadialGradient(Lx.moonX, Lx.moonY, mr * 0.8, Lx.moonX, Lx.moonY, mr * 3.2);
        hg.addColorStop(0, 'rgba(235,240,255,.3)'); hg.addColorStop(0.4, 'rgba(220,230,255,.1)'); hg.addColorStop(1, 'rgba(220,230,255,0)');
        b.fillStyle = hg; b.fillRect(Lx.moonX - mr * 3.3, Lx.moonY - mr * 3.3, mr * 6.6, mr * 6.6);
        var dg = b.createRadialGradient(Lx.moonX - mr * 0.3, Lx.moonY - mr * 0.35, mr * 0.1, Lx.moonX, Lx.moonY, mr);
        dg.addColorStop(0, '#FFFFFF'); dg.addColorStop(0.6, '#F1F3FF'); dg.addColorStop(1, '#D5DCF5');
        b.fillStyle = dg; b.beginPath(); b.arc(Lx.moonX, Lx.moonY, mr, 0, TAU); b.fill();
        b.fillStyle = 'rgba(170,180,220,.22)';
        [[-0.3, -0.15, 0.24, 0.19], [0.25, 0.12, 0.28, 0.2], [-0.05, 0.45, 0.15, 0.1], [0.4, -0.35, 0.11, 0.09]].forEach(function (c) {
          b.beginPath(); b.ellipse(Lx.moonX + c[0] * mr, Lx.moonY + c[1] * mr, c[2] * mr, c[3] * mr, 0.3, 0, TAU); b.fill();
        });
        // far snowy hills (two layers) with pines and a little cottage
        for (var layer = 0; layer < 2; layer++) {
          var hgr = b.createLinearGradient(0, hillY(W / 2, layer) - u * 0.4, 0, Lx.gy);
          hgr.addColorStop(0, layer ? '#5E6A9C' : '#3C4474'); hgr.addColorStop(1, layer ? '#3A4272' : '#262C52');
          b.fillStyle = hgr; b.beginPath(); b.moveTo(-5, H + 5);
          for (x = -5; x <= W + 10; x += 6) b.lineTo(x, hillY(x, layer));
          b.lineTo(W + 10, H + 5); b.closePath(); b.fill();
          b.strokeStyle = layer ? 'rgba(230,238,255,.45)' : 'rgba(200,215,255,.25)'; b.lineWidth = 1.4; b.beginPath();
          for (x = -5; x <= W + 10; x += 6) { if (x === -5) b.moveTo(x, hillY(x, layer)); else b.lineTo(x, hillY(x, layer)); }
          b.stroke();
          var trees = layer ? [[0.05, 0.75], [0.11, 0.55], [0.9, 0.7], [0.96, 0.85], [0.83, 0.5]] : [[0.2, 0.45], [0.25, 0.35], [0.7, 0.4], [0.76, 0.5], [0.42, 0.3], [0.6, 0.32]];
          trees.forEach(function (tq) {
            var tx = W * tq[0], ty = hillY(tx, layer) + u * 0.06;
            pine(b, tx, ty, u * tq[1] * (layer ? 1.25 : 0.8), layer);
          });
          if (!layer) cottage(b, W * (W > H ? 0.33 : 0.3), hillY(W * 0.33, 0) + u * 0.04, u * 0.42);
        }
        // the snow field
        var sfg = b.createLinearGradient(0, Lx.gy - 0.6 * u, 0, H);
        sfg.addColorStop(0, '#B9C5EC'); sfg.addColorStop(0.18, '#9DABDA'); sfg.addColorStop(0.6, '#6F7DB4'); sfg.addColorStop(1, '#4A568C');
        b.fillStyle = sfg; b.beginPath(); b.moveTo(-5, H + 5);
        for (x = -5; x <= W + 10; x += 6) b.lineTo(x, groundY(x));
        b.lineTo(W + 10, H + 5); b.closePath(); b.fill();
        b.strokeStyle = 'rgba(255,255,255,.75)'; b.lineWidth = 2 * unit + 0.8; b.beginPath();
        for (x = -5; x <= W + 10; x += 6) { if (x === -5) b.moveTo(x, groundY(x)); else b.lineTo(x, groundY(x)); }
        b.stroke();
        // soft drifts + moonlit sheen on the snow
        var sh = b.createRadialGradient(Lx.cx, Lx.gy, 0, Lx.cx, Lx.gy, W * 0.6);
        sh.addColorStop(0, 'rgba(255,255,255,.22)'); sh.addColorStop(1, 'rgba(255,255,255,0)');
        b.fillStyle = sh; b.beginPath(); b.moveTo(-5, H + 5);
        for (x = -5; x <= W + 10; x += 6) b.lineTo(x, groundY(x));
        b.lineTo(W + 10, H + 5); b.closePath(); b.fill();
        // gentle wind-swept drift lines across the field
        for (i = 0; i < 4; i++) {
          var dy0 = Lx.gy + u * (0.45 + i * 0.34);
          if (dy0 > H) break;
          b.strokeStyle = 'rgba(255,255,255,' + (0.15 - i * 0.03).toFixed(2) + ')'; b.lineWidth = 1.5 * unit + 0.6;
          b.beginPath();
          for (x = -5; x <= W + 10; x += 8) {
            var yy = dy0 + u * 0.06 * Math.sin(x / W * (6 + i * 2) + i * 1.7);
            if (x === -5) b.moveTo(x, yy); else b.lineTo(x, yy);
          }
          b.stroke();
        }
        // front: soft snow mounds framing the bottom corners
        [[-0.02, 1], [1.02, -1]].forEach(function (m) {
          var mx = W * m[0], my = Math.min(H + u * 0.15, Lx.gy + u * 1.05), mrx = Math.max(W * 0.2, u * 1.6), mry = u * 0.55;
          var mg = f.createLinearGradient(0, my - mry, 0, my + mry * 0.4);
          mg.addColorStop(0, '#F4F7FF'); mg.addColorStop(0.5, '#C8D2F2'); mg.addColorStop(1, '#8F9CD0');
          f.fillStyle = mg; f.beginPath(); f.ellipse(mx, my, mrx, mry, 0, 0, TAU); f.fill();
          f.strokeStyle = 'rgba(255,255,255,.9)'; f.lineWidth = 2 * unit + 0.6;
          f.beginPath(); f.ellipse(mx, my, mrx, mry, 0, m[1] > 0 ? Math.PI * 1.25 : Math.PI * 1.08, m[1] > 0 ? Math.PI * 1.92 : Math.PI * 1.75); f.stroke();
          for (var k = 0; k < 6; k++) {
            var px = mx + m[1] * mrx * rnd(0.1, 0.8), py = my - mry * rnd(0.3, 0.8);
            f.fillStyle = 'rgba(255,255,255,.9)'; sparkPath(f, px, py, rnd(1.5, 3.5) * unit + 1); f.fill();
          }
        });
      }
      function pine(c, x, y, h, layer) {
        var dark = layer ? '#24405A' : '#1B2E46', snow = layer ? '#E6EDFF' : '#AEBBE0';
        c.fillStyle = '#3A2A22'; c.fillRect(x - h * 0.05, y - h * 0.15, h * 0.1, h * 0.18);
        for (var k = 0; k < 3; k++) {
          var ty = y - h * (0.12 + k * 0.28), w = h * (0.42 - k * 0.1), th = h * 0.42;
          c.fillStyle = dark; c.beginPath(); c.moveTo(x, ty - th); c.lineTo(x + w, ty); c.quadraticCurveTo(x, ty + h * 0.06, x - w, ty); c.closePath(); c.fill();
          c.fillStyle = snow; c.beginPath(); c.moveTo(x, ty - th); c.lineTo(x + w * 0.55, ty - th * 0.45);
          c.quadraticCurveTo(x + w * 0.2, ty - th * 0.32, x, ty - th * 0.4); c.quadraticCurveTo(x - w * 0.25, ty - th * 0.3, x - w * 0.55, ty - th * 0.45); c.closePath(); c.fill();
        }
      }
      function cottage(c, x, y, s) {
        c.fillStyle = '#2A2447'; c.fillRect(x - s * 0.5, y - s * 0.62, s, s * 0.62);
        c.fillStyle = '#E9EFFF'; c.beginPath(); c.moveTo(x - s * 0.66, y - s * 0.58); c.lineTo(x, y - s * 1.08); c.lineTo(x + s * 0.66, y - s * 0.58);
        c.quadraticCurveTo(x, y - s * 0.66, x - s * 0.66, y - s * 0.58); c.fill();
        c.fillStyle = '#2A2447'; c.fillRect(x + s * 0.22, y - s * 1.0, s * 0.12, s * 0.25);
        var wg = c.createRadialGradient(x, y - s * 0.32, 0, x, y - s * 0.32, s * 0.9);
        wg.addColorStop(0, 'rgba(255,200,110,.45)'); wg.addColorStop(1, 'rgba(255,200,110,0)');
        c.fillStyle = wg; c.fillRect(x - s, y - s * 1.2, s * 2, s * 1.4);
        c.fillStyle = '#FFD27A'; c.fillRect(x - s * 0.2, y - s * 0.44, s * 0.4, s * 0.24);
        c.strokeStyle = '#2A2447'; c.lineWidth = Math.max(1, s * 0.04); c.beginPath(); c.moveTo(x, y - s * 0.44); c.lineTo(x, y - s * 0.2); c.moveTo(x - s * 0.2, y - s * 0.32); c.lineTo(x + s * 0.2, y - s * 0.32); c.stroke();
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
      var sprCool = mkGlow('rgba(255,255,255,1)', 'rgba(225,238,255,.7)', hexA(glow, 0.2));
      var sprWarm = mkGlow('rgba(255,255,236,1)', 'rgba(255,236,170,.8)', 'rgba(255,210,120,.22)');
      var sprPink = mkGlow('rgba(255,250,252,1)', hexA(heartHi, 0.8), hexA(heartCol, 0.25));
      // a six-armed snow crystal
      var crystal = document.createElement('canvas'); crystal.width = crystal.height = 64;
      (function () {
        var g = crystal.getContext('2d');
        g.translate(32, 32); g.strokeStyle = '#FFFFFF'; g.lineCap = 'round'; g.lineWidth = 3.2;
        for (var k = 0; k < 6; k++) {
          g.save(); g.rotate(k * TAU / 6);
          g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -27);
          g.moveTo(0, -11); g.lineTo(-7, -18); g.moveTo(0, -11); g.lineTo(7, -18);
          g.moveTo(0, -19); g.lineTo(-5, -24); g.moveTo(0, -19); g.lineTo(5, -24);
          g.stroke(); g.restore();
        }
        g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(0, 0, 4, 0, TAU); g.fill();
      })();

      // ─── particles ───
      var twk = [];
      for (var ti = 0; ti < 22; ti++)
        twk.push({ x: Math.random(), y: Math.pow(Math.random(), 1.2), tw: rnd(0, TAU), rate: rnd(2, 5), size: rnd(0.8, 1.6),
                   col: ti % 3 === 0 ? glow : ti % 4 === 0 ? accent : '#FFFFFF' });
      var snow = [];
      for (var si = 0; si < 80; si++) {
        var z = Math.pow(Math.random(), 1.6);              // 0 far … 1 near
        snow.push({ x: Math.random(), y: Math.random(), z: z, sp: lerp(0.035, 0.11, z), sw: rnd(0.4, 1.2), ph: rnd(0, TAU), cry: z > 0.72 && si % 3 === 0, rot: rnd(0, TAU) });
      }
      var glints = [];
      for (var gi = 0; gi < 26; gi++) glints.push({ x: Math.random(), y: rnd(0.1, 1), tw: rnd(0, TAU), rate: rnd(2, 5) });
      var swirl = [];
      if (isSuper) for (var hi = 0; hi < HEART.length; hi++)
        swirl.push({ k: hi, a0: rnd(0, TAU), r0: rnd(0.55, 0.95), dl: rnd(0, 0.18), spin: rnd(1.6, 2.6) * (hi % 2 ? 1 : -1), tw: rnd(0, TAU), cry: hi % 3 === 0 });
      var sparks = [];
      for (var bk = 0; bk < 14; bk++) sparks.push({ a: bk / 14 * TAU + rnd(-0.1, 0.1), sp: rnd(0.6, 1.2), col: bk % 3 === 0 ? accent : bk % 3 === 1 ? '#FFFFFF' : glow });
      var puffs = [];                       // snow kicked up behind the rolling balls / at each landing
      for (var pi = 0; pi < 10; pi++) puffs.push({ a: rnd(-2.6, -0.5), v: rnd(0.4, 1), r: rnd(0.04, 0.08) });

      // ─── praise + points ───
      var txt = document.createElement('div');
      txt.dir = 'rtl';
      txt.textContent = praise;
      txt.style.cssText =
        'position:absolute;left:50%;top:13%;transform:translate(-50%,-50%) scale(0);opacity:0;' +
        'font-weight:900;white-space:nowrap;text-align:center;will-change:transform,opacity;' +
        'color:' + textCol + ';font-size:' + (isSuper ? 'clamp(34px,8vw,84px)' : 'clamp(28px,5.6vw,58px)') + ';' +
        'text-shadow:0 0 18px ' + hexA(glow, 0.95) + ',0 0 46px ' + hexA(primary, 0.55) + ',0 2px 5px rgba(0,0,0,.45)';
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
      var LUMPS = [[0.55, 0.3, 0.16], [0.42, 1.6, 0.12], [0.66, 2.7, 0.13], [0.3, 3.9, 0.1], [0.6, 4.9, 0.11], [0.2, 5.7, 0.08]];
      // a snowball at (x,y) radius r (px), rolled by angle rot; squash sq (+ = flatter) about its bottom
      function snowBall(x, y, r, rot, sq) {
        ctx.save();
        ctx.translate(x, y + r); ctx.scale(1 + sq, 1 - sq); ctx.translate(0, -r);
        var g = ctx.createRadialGradient(-r * 0.36, -r * 0.42, r * 0.06, -r * 0.05, -r * 0.05, r * 1.06);
        g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.5, '#F3F6FF'); g.addColorStop(0.82, '#D2DBF4'); g.addColorStop(1, '#A9B6E0');
        ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU);
        ctx.fillStyle = g; ctx.fill();
        ctx.save(); ctx.clip();
        // rolled-snow lumps that turn with the ball
        for (var k = 0; k < LUMPS.length; k++) {
          var L = LUMPS[k], a = L[1] + rot, lx = Math.cos(a) * L[0] * r, ly = Math.sin(a) * L[0] * r, lr = L[2] * r;
          ctx.fillStyle = 'rgba(120,135,195,.16)'; ctx.beginPath(); ctx.ellipse(lx + lr * 0.15, ly + lr * 0.22, lr, lr * 0.62, a * 0.3, 0, TAU); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(lx - lr * 0.1, ly - lr * 0.1, lr * 0.75, lr * 0.45, a * 0.3, 0, TAU); ctx.fill();
        }
        // cool bounce light along the bottom, moonlit rim on top
        ctx.strokeStyle = hexA(glow, 0.35); ctx.lineWidth = r * 0.12;
        ctx.beginPath(); ctx.arc(0, 0, r * 0.97, 0.35, Math.PI - 0.35); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = r * 0.05;
        ctx.beginPath(); ctx.arc(0, 0, r * 0.93, Math.PI + 0.5, TAU - 0.6); ctx.stroke();
        ctx.restore();
        ctx.lineWidth = Math.max(1.3, r * 0.035); ctx.strokeStyle = SNOW_LINE;
        ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
        ctx.restore();
      }
      function contactShade(x, y, r, ux, uy, ur) {          // the upper ball's soft shadow on the lower one
        ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
        ctx.fillStyle = 'rgba(80,95,160,.22)';
        ctx.beginPath(); ctx.ellipse(ux, uy + ur * 0.95, ur * 0.95, ur * 0.32, 0, 0, TAU); ctx.fill();
        ctx.restore();
      }
      function coal(x, y, r, a) {
        if (a <= 0) return;
        ctx.save(); ctx.translate(x, y); ctx.scale(a, a);
        var g = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r);
        g.addColorStop(0, '#5A5670'); g.addColorStop(1, '#16141F');
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.92, 0.3, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.arc(-r * 0.32, -r * 0.35, r * 0.25, 0, TAU); ctx.fill();
        ctx.restore();
      }

      // ── one snow-person. x0,gy0 = ground point under its middle; u = px per unit; P = its timeline; st = extra state ──
      function person(x0, gy0, u, P, t, st) {
        var i, b, k;
        var balls = [];
        var alive = t - ms(P.alive);
        for (b = 0; b < 3; b++) {
          var r0 = R[b] * u, side = st.girl ? 1 : (b === 1 ? 1 : -1);
          var rq = prog(t, P.roll[b]);
          if (rq <= 0) { balls.push(null); continue; }
          // each ball rolls in from the far edge of the snow field, curving toward the front, growing as it goes
          var stopX = b === 0 ? 0 : side * (R[0] + R[b] + 0.08 + (b === 2 && st.girl ? 2 * R[1] + 0.1 : 0)) * u;
          var tk = (st.girl ? TRK_G : TRK_S)[b];
          var path = [side * (W * 0.5 + Math.abs(x0 - W / 2) + R[b] * u * 0.3), tk[0] * u, 0, tk[1] * u, stopX, 0];
          path[2] = lerp(path[0], stopX, 0.55);
          var e = easeOut(rq), pp = quadAt(path, e);
          var r = r0 * lerp(0.25, 1, Math.pow(e, 0.8));
          var x = pp[0], cyc = pp[1], y = cyc - r * 0.94;
          var rot = -side * e * Math.abs(path[0] - stopX) / (r0 * 0.6), sq = 0;
          var hq = P.hop[b] ? prog(t, P.hop[b]) : 0;
          if (hq > 0) {
            var he = easeInOut(hq), fy = CY[b] * u;
            x = lerp(stopX, 0, he); y = lerp(-r0 * 0.94, fy, he) - Math.sin(he * Math.PI) * 0.7 * u; cyc = 0;
            rot += -side * he * 1.4;
            sq = hq < 0.25 ? -0.08 * Math.sin(hq / 0.25 * Math.PI) : 0;
          }
          // landing bounce
          var land = P.hop[b] ? t - ms(P.hop[b][1]) : t - ms(P.roll[0][1]);
          if (land > 0 && land < 600) sq = 0.16 * Math.exp(-land / 110) * Math.cos(land / 600 * TAU * 2.2);
          balls.push({ x: x, y: y, cy: cyc, r: r, rot: rot, sq: sq, rq: rq, hq: hq, e: e, path: path, r0: r0, side: side, landed: !P.hop[b] ? rq >= 1 : hq >= 1, land: land });
        }
        // the whole stack wiggles happily once alive; leans in for the hug (super)
        var lean = st.lean || 0, sway = 0, bounce = 0;
        if (alive > 0) {
          sway = Math.sin(alive * 0.007) * 0.035 * Math.min(1, alive / 300);
          bounce = 0.07 * Math.exp(-alive / 260) * Math.abs(Math.sin(alive * 0.018));
        }
        // a stacked ball squashes when the next one lands on it
        for (b = 0; b < 2; b++) {
          var nb = balls[b + 1];
          if (balls[b] && nb && nb.land > 0 && nb.land < 500 && nb.landed) balls[b].sq += 0.08 * Math.exp(-nb.land / 120) * Math.cos(nb.land / 500 * TAU * 2);
        }

        ctx.save();
        ctx.translate(x0, gy0);
        // tracks in the snow (a groove that widens as the ball grew) + ground shadows (not leaning)
        for (b = 0; b < 3; b++) {
          var B = balls[b]; if (!B) continue;
          // gently falling snow slowly softens the old tracks
          ctx.globalAlpha = 1 - 0.55 * clamp01((t - ms(P.roll[b][1]) - 300) / 1400);
          var N = 18, top = [], bot = [];
          for (k = 0; k <= N; k++) {
            var ek = B.e * k / N, pk = quadAt(B.path, ek), rk = B.r0 * lerp(0.25, 1, Math.pow(ek, 0.8));
            top.push([pk[0], pk[1] - 0.12 * rk]); bot.push([pk[0], pk[1] + 0.13 * rk]);
          }
          var grd = ctx.createLinearGradient(B.path[0], 0, B.path[4], 0);
          grd.addColorStop(0, 'rgba(58,70,140,0)'); grd.addColorStop(0.25, 'rgba(58,70,140,.5)'); grd.addColorStop(1, 'rgba(58,70,140,.62)');
          ctx.fillStyle = grd; ctx.beginPath(); ctx.moveTo(top[0][0], top[0][1]);
          for (k = 1; k <= N; k++) ctx.lineTo(top[k][0], top[k][1]);
          for (k = N; k >= 0; k--) ctx.lineTo(bot[k][0], bot[k][1]);
          ctx.closePath(); ctx.fill();
          // packed-snow lips along both edges, with little crumbs
          grd = ctx.createLinearGradient(B.path[0], 0, B.path[4], 0);
          grd.addColorStop(0, 'rgba(255,255,255,0)'); grd.addColorStop(0.35, 'rgba(255,255,255,.6)'); grd.addColorStop(1, 'rgba(255,255,255,.85)');
          ctx.strokeStyle = grd; ctx.lineWidth = Math.max(1.5, 0.04 * u);
          ctx.beginPath(); ctx.moveTo(bot[0][0], bot[0][1]); for (k = 1; k <= N; k++) ctx.lineTo(bot[k][0], bot[k][1]); ctx.stroke();
          ctx.lineWidth = Math.max(1, 0.022 * u);
          ctx.beginPath(); ctx.moveTo(top[0][0], top[0][1]); for (k = 1; k <= N; k++) ctx.lineTo(top[k][0], top[k][1]); ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,.75)';
          for (k = 3; k < N; k += 3) { var rkk = B.r0 * lerp(0.25, 1, Math.pow(B.e * k / N, 0.8)); ctx.beginPath(); ctx.arc(bot[k][0], bot[k][1] + 0.02 * rkk, 0.035 * rkk, 0, TAU); ctx.fill(); }
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = 'rgba(40,50,110,.3)';
        for (b = 0; b < 3; b++) {
          var B2 = balls[b]; if (!B2) continue;
          var hgt = Math.max(0, -(B2.y + B2.r) + B2.cy);
          ctx.beginPath(); ctx.ellipse(B2.x, B2.cy + 0.02 * u, B2.r * 0.95 / (1 + hgt / u), B2.r * 0.16 / (1 + hgt / u), 0, 0, TAU); ctx.fill();
        }
        // snow puffs kicked up behind the rolling balls
        for (b = 0; b < 3; b++) {
          var B3 = balls[b]; if (!B3 || B3.rq >= 1 || B3.rq <= 0) continue;
          for (k = 0; k < 4; k++) {
            var pq = ((t * 0.004 + k / 4) % 1), pa = puffs[k + b * 2];
            ctx.fillStyle = 'rgba(240,245,255,' + (0.75 * (1 - pq) * (1 - B3.rq)).toFixed(3) + ')';
            ctx.beginPath(); ctx.arc(B3.x + B3.side * B3.r * (0.55 + 0.7 * pq), B3.cy - pq * B3.r * 0.6 * pa.v, B3.r * pa.r * 1.4 * (1 + pq), 0, TAU); ctx.fill();
          }
        }
        ctx.rotate(lean + sway);
        ctx.translate(0, -bounce * u);

        // arms (behind the middle ball)
        var armQ = easeOutBack(prog(t, P.arms));
        var wave = alive > 0 ? Math.sin(alive * 0.016) * 0.35 : 0;
        if (armQ > 0 && balls[1] && balls[1].hq >= 1) {
          var hug = st.hug || 0;
          // left arm (viewer's left) and right arm
          for (k = -1; k <= 1; k += 2) {
            if (st.frontArm === k && hug > 0) continue;           // drawn later, in front of the partner
            var ang = k < 0 ? lerp(-0.45 + wave * 0.25 * (st.girl ? 1 : -1), 0.15, hug * (st.girl ? 1 : 0))
                            : lerp(-0.55 - wave, 0.1, hug * (st.girl ? 0 : 1));
            stick(k * R[1] * 0.82 * u, CY[1] * u - R[1] * 0.18 * u, k, ang, armQ, u, hug > 0 && ((k > 0 && !st.girl) || (k < 0 && st.girl)) ? hug : 0);
          }
        }
        // balls, bottom → top, with contact shading
        for (b = 0; b < 3; b++) {
          var Bb = balls[b]; if (!Bb) continue;
          snowBall(Bb.x, Bb.y, Bb.r, Bb.rot, Bb.sq);
          if (b === 1 && Bb.landed) buttons(Bb.x, Bb.y, Bb.r, t, P);
          var up = balls[b + 1];
          if (up && up.landed) contactShade(Bb.x, Bb.y, Bb.r, up.x, up.y, up.r);
        }
        var hb = balls[2];
        if (hb && hb.landed) {
          if (!st.girl) scarf(hb.x, hb.y, hb.r, t, P);
          face(hb.x, hb.y, hb.r, t, P, st, alive);
          if (st.girl) bow(hb.x, hb.y, hb.r, t, P); else hat(hb.x, hb.y, hb.r, t, P, alive);
        }
        ctx.restore();
        st.headX = hb ? hb.x : 0; st.headY = hb ? hb.y : 0;
        return balls;
      }
      function stick(sx, sy, k, ang, q, u, hug) {
        // ang: radians above the horizontal (negative = up); hug bends the forearm around a partner
        var L = 1.18 * u * q, dx = k * Math.cos(ang), dy = Math.sin(ang);
        var ex = sx + dx * L, ey = sy + dy * L;
        var mx = sx + dx * L * 0.55, my = sy + dy * L * 0.55;
        if (hug > 0) { ex = mx + k * Math.cos(ang + 0.9 * hug) * L * 0.45; ey = my + Math.sin(ang + 0.9 * hug) * L * 0.45; }
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        for (var pass = 0; pass < 2; pass++) {
          ctx.strokeStyle = pass ? '#86552E' : '#3E2515';
          ctx.lineWidth = (pass ? 0.07 : 0.11) * u;
          ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, my - 0.04 * u, ex, ey); ctx.stroke();
          if (q > 0.5) {
            var fq = (q - 0.5) / 0.5, ta = Math.atan2(ey - my, ex - mx);
            ctx.lineWidth = (pass ? 0.042 : 0.08) * u;
            ctx.beginPath();
            for (var f = -1; f <= 1; f++) {
              var fa = ta + f * 0.62, fl = (f ? 0.2 : 0.24) * u * fq;
              ctx.moveTo(ex, ey); ctx.lineTo(ex + Math.cos(fa) * fl, ey + Math.sin(fa) * fl);
            }
            // a little side twig
            var twx = sx + (mx - sx) * 0.9, twy = sy + (my - sy) * 0.9 - 0.02 * u;
            ctx.moveTo(twx, twy); ctx.lineTo(twx + k * 0.12 * u * fq, twy - 0.16 * u * fq);
            ctx.stroke();
          }
        }
        ctx.strokeStyle = 'rgba(255,225,190,.35)'; ctx.lineWidth = 0.022 * u;
        ctx.beginPath(); ctx.moveTo(sx, sy - 0.02 * u); ctx.quadraticCurveTo(mx, my - 0.07 * u, lerp(mx, ex, 0.6), lerp(my, ey, 0.6) - 0.025 * u); ctx.stroke();
      }
      function buttons(x, y, r, t, P) {
        for (var k = 0; k < 3; k++) {
          var a = easeOutBack(clamp01((t - ms(P.buttons) - k * 70) / 200));
          coal(x, y + (k - 1) * r * 0.4 - r * 0.02, r * 0.1, a);
        }
      }
      function face(x, y, r, t, P, st, alive) {
        var e0 = easeOutBack(clamp01((t - ms(P.eyes[0])) / 220)), e1 = easeOutBack(clamp01((t - ms(P.eyes[1])) / 220));
        var happy = false, blinkK = 1, i;
        for (i = 0; i < P.happy.length; i++) if (t > ms(P.happy[i][0]) && t < ms(P.happy[i][1])) happy = true;
        var bl = [ms(P.alive) + 20].concat(P.blink.map(ms));
        for (i = 0; i < bl.length; i++) { var bq = (t - bl[i]) / 180; if (bq > 0 && bq < 1) blinkK = Math.abs(Math.cos(bq * Math.PI)); }
        var lookX = st.look || 0;
        // cheeks: rosy (they glow up when alive)
        var ck = clamp01((t - ms(P.eyes[1])) / 300) * (st.girl ? 1 : 0.55 + 0.45 * clamp01(alive / 300));
        if (ck > 0) {
          ctx.fillStyle = 'rgba(255,120,160,' + ((st.girl ? 0.62 : 0.5) * ck).toFixed(3) + ')';
          ctx.beginPath(); ctx.ellipse(x - r * 0.54, y + r * 0.13, r * 0.17, r * 0.1, 0, 0, TAU); ctx.fill();
          ctx.beginPath(); ctx.ellipse(x + r * 0.54, y + r * 0.13, r * 0.17, r * 0.1, 0, 0, TAU); ctx.fill();
          if (st.girl) {
            ctx.fillStyle = 'rgba(255,255,255,.55)';
            ctx.beginPath(); ctx.arc(x - r * 0.54, y + r * 0.12, r * 0.035, 0, TAU); ctx.arc(x + r * 0.46, y + r * 0.12, r * 0.035, 0, TAU); ctx.fill();
          }
        }
        // coal eyes
        [[-1, e0], [1, e1]].forEach(function (E) {
          var ex = x + E[0] * r * 0.31, ey = y - r * 0.14, a = E[1];
          if (a <= 0) return;
          if (happy) {
            ctx.strokeStyle = '#1C1A28'; ctx.lineWidth = r * 0.08; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.arc(ex, ey + r * 0.06, r * 0.14, Math.PI + 0.35, TAU - 0.35); ctx.stroke();
            if (st.girl) lashes(ex, ey - r * 0.02, r, E[0], 1);
            return;
          }
          ctx.save(); ctx.translate(ex, ey); ctx.scale(a, a * Math.max(0.08, blinkK));
          var g = ctx.createRadialGradient(-r * 0.04, -r * 0.06, r * 0.02, 0, 0, r * 0.2);
          g.addColorStop(0, '#4A4660'); g.addColorStop(0.7, '#17151F'); g.addColorStop(1, '#0C0B12');
          ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.15, r * 0.185, 0, 0, TAU); ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath(); ctx.ellipse(-r * 0.045 + lookX * r * 0.03, -r * 0.07, r * 0.058, r * 0.07, -0.3, 0, TAU); ctx.fill();
          ctx.beginPath(); ctx.arc(r * 0.06 + lookX * r * 0.02, r * 0.075, r * 0.028, 0, TAU); ctx.fill();
          ctx.restore();
          if (st.girl && blinkK > 0.3) lashes(ex, ey - r * 0.14 * blinkK, r, E[0], a);
        });
        // carrot nose — boing!
        var nq = clamp01((t - ms(P.nose)) / 420);
        if (nq > 0) {
          var nl = (st.girl ? 0.42 : 0.56) * r * (1 + 0.25 * Math.exp(-nq * 5) * Math.sin(nq * 18)) * easeOutBack(Math.min(1, nq * 2.2));
          var nx = x + r * 0.02, ny = y + r * 0.06, nw = r * (st.girl ? 0.09 : 0.115);
          ctx.save(); ctx.translate(nx, ny); ctx.rotate(0.22 + 0.1 * Math.exp(-nq * 5) * Math.sin(nq * 20));
          var cg = ctx.createLinearGradient(0, -nw, 0, nw);
          cg.addColorStop(0, '#FFB45E'); cg.addColorStop(0.5, '#FF8A2A'); cg.addColorStop(1, '#E2621A');
          ctx.fillStyle = cg; ctx.strokeStyle = '#B2470F'; ctx.lineWidth = r * 0.03;
          ctx.beginPath(); ctx.moveTo(0, -nw); ctx.quadraticCurveTo(nl * 0.6, -nw * 0.55, nl, 0); ctx.quadraticCurveTo(nl * 0.6, nw * 0.6, 0, nw);
          ctx.quadraticCurveTo(-nw * 0.5, 0, 0, -nw); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = 'rgba(160,60,10,.6)'; ctx.lineWidth = r * 0.02;
          for (i = 1; i <= 3; i++) { var rx = nl * i * 0.22; ctx.beginPath(); ctx.moveTo(rx, -nw * (1 - i * 0.22) * 0.8); ctx.lineTo(rx + nl * 0.04, -nw * 0.1); ctx.stroke(); }
          ctx.fillStyle = 'rgba(255,230,190,.55)'; ctx.beginPath(); ctx.ellipse(nl * 0.32, -nw * 0.45, nl * 0.2, nw * 0.16, 0, 0, TAU); ctx.fill();
          ctx.restore();
        }
        // coal smile: dots pop one by one; it widens into a big grin once alive
        var grin = clamp01(alive / 260);
        var sr = r * (0.36 + 0.06 * grin), scy = y + r * 0.06 - grin * r * 0.02;
        var n = st.girl ? 5 : 5;
        for (i = 0; i < n; i++) {
          var dq = easeOutBack(clamp01((t - ms(P.smile[0]) - i * (P.smile[1] - P.smile[0]) * dur / n) / 200));
          var sa = Math.PI * lerp(0.28 - 0.06 * grin, 0.72 + 0.06 * grin, i / (n - 1));
          coal(x + Math.cos(sa) * sr, scy + Math.sin(sa) * sr * (0.9 + 0.15 * grin), r * (0.064 + (i === 2 ? 0.01 : 0)) * (st.girl ? 0.9 : 1), dq);
        }
      }
      function lashes(ex, ey, r, side, a) {
        ctx.strokeStyle = '#1C1A28'; ctx.lineWidth = r * 0.035 * a; ctx.lineCap = 'round';
        for (var k = 0; k < 3; k++) {
          var la = -Math.PI / 2 + side * (0.35 + k * 0.35);
          var lx = ex + Math.cos(la) * r * 0.14, ly = ey + Math.sin(la) * r * 0.05;
          ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + Math.cos(la) * r * 0.1 * a, ly + Math.sin(la) * r * 0.1 * a - r * 0.02); ctx.stroke();
        }
      }
      function scarf(x, y, r, t, P) {
        var wq = prog(t, P.scarf);
        if (wq <= 0) return;
        var ny = y + r * 0.84, rx = r * 0.88, ry = r * 0.26, th = r * 0.44;
        var ang = lerp(Math.PI, 0, easeOut(wq));         // the wrap sweeps round from the left
        // band (front half of a ring around the neck)
        ctx.save();
        ctx.beginPath(); ctx.moveTo(x, ny); ctx.arc(x, ny, rx * 1.6, ang, Math.PI); ctx.closePath(); ctx.clip();
        function band() {
          ctx.beginPath();
          ctx.ellipse(x, ny - th * 0.45, rx, ry, 0, 0, Math.PI);
          ctx.ellipse(x, ny + th * 0.55, rx * 1.02, ry, 0, Math.PI, 0, true);
          ctx.closePath();
        }
        band(); ctx.fillStyle = pink; ctx.fill();
        ctx.save(); band(); ctx.clip();
        ctx.fillStyle = '#FFF6EE';
        for (var k = -6; k <= 6; k++) {
          var sxx = x + k * r * 0.17;
          ctx.beginPath(); ctx.moveTo(sxx - r * 0.035, ny - th); ctx.lineTo(sxx + r * 0.045, ny - th); ctx.lineTo(sxx + r * 0.065, ny + th * 1.2); ctx.lineTo(sxx - r * 0.015, ny + th * 1.2); ctx.closePath(); ctx.fill();
        }
        ctx.fillStyle = stripeB;
        for (k = -6; k <= 6; k++) { var sx2 = x + k * r * 0.17 + r * 0.085; ctx.fillRect(sx2 - r * 0.012, ny - th, r * 0.024, th * 2.4); }
        var sgr = ctx.createLinearGradient(0, ny - th, 0, ny + th);
        sgr.addColorStop(0, 'rgba(255,255,255,.25)'); sgr.addColorStop(0.5, 'rgba(255,255,255,0)'); sgr.addColorStop(1, 'rgba(90,20,60,.25)');
        ctx.fillStyle = sgr; ctx.fillRect(x - rx * 1.2, ny - th, rx * 2.4, th * 2.4);
        ctx.restore();
        band(); ctx.strokeStyle = pinkDk; ctx.lineWidth = r * 0.04; ctx.stroke();
        ctx.restore();
        // the knot and two fluttering ends
        var tq = prog(t, P.tails);
        if (tq > 0) {
          var kx = x + r * 0.42, ky = ny + th * 0.2;
          for (var e = 0; e < 2; e++) {
            var len = r * (e ? 0.8 : 1.05) * easeOutBack(tq), wdt = r * 0.24;
            ctx.save(); ctx.translate(kx + e * r * 0.1, ky); ctx.rotate(e ? -0.18 : 0.12);
            ctx.beginPath();
            var segs = 8, pts = [], f;
            for (f = 0; f <= segs; f++) {
              var v = f / segs, fl = Math.sin(t * 0.012 + v * 3.5 + e * 1.7) * r * 0.07 * v;
              pts.push([fl + v * r * 0.12, v * len]);
            }
            ctx.moveTo(pts[0][0] - wdt / 2, 0);
            for (f = 1; f <= segs; f++) ctx.lineTo(pts[f][0] - wdt / 2, pts[f][1]);
            for (f = segs; f >= 0; f--) ctx.lineTo(pts[f][0] + wdt / 2, pts[f][1]);
            ctx.closePath();
            ctx.fillStyle = pink; ctx.fill();
            ctx.save(); ctx.clip();
            ctx.fillStyle = '#FFF6EE';
            for (f = 1; f < 4; f++) ctx.fillRect(-wdt, len * (f / 4) - r * 0.04, wdt * 3, r * 0.08);
            ctx.restore();
            ctx.strokeStyle = pinkDk; ctx.lineWidth = r * 0.035; ctx.stroke();
            // fringe
            ctx.strokeStyle = pink; ctx.lineWidth = r * 0.035; ctx.lineCap = 'round';
            var lp = pts[segs];
            ctx.beginPath();
            for (f = -2; f <= 2; f++) { ctx.moveTo(lp[0] + f * wdt * 0.2, lp[1]); ctx.lineTo(lp[0] + f * wdt * 0.22 + Math.sin(t * 0.02 + f) * r * 0.02, lp[1] + r * 0.1); }
            ctx.stroke();
            ctx.restore();
          }
          ctx.fillStyle = pink; ctx.strokeStyle = pinkDk; ctx.lineWidth = r * 0.035;
          ctx.beginPath(); ctx.ellipse(kx + r * 0.04, ky, r * 0.13, r * 0.12, 0, 0, TAU); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#FFF6EE'; ctx.fillRect(kx - r * 0.02, ky - r * 0.11, r * 0.05, r * 0.22);
        }
      }
      function hat(x, y, r, t, P, alive) {
        var hq = prog(t, P.hat);
        if (hq <= 0) return;
        var fall = (1 - easeOut(Math.min(1, hq * 1.25))) * r * 1.8;
        var landT = t - ms(P.hat[1]) + 0.2 * (P.hat[1] - P.hat[0]) * dur;
        var sq = landT > 0 ? 0.18 * Math.exp(-landT / 120) * Math.cos(landT * 0.03) : 0;
        var tilt = -0.16 + (alive > 0 ? Math.sin(alive * 0.007) * 0.04 : 0);
        ctx.save();
        ctx.globalAlpha = clamp01(hq * 4);
        ctx.translate(x + r * 0.04, y - r * 0.52 - fall); ctx.rotate(tilt); ctx.scale(1 + sq, 1 - sq);
        // dome
        var dg = ctx.createLinearGradient(-r * 0.6, -r * 0.9, r * 0.6, 0);
        dg.addColorStop(0, pinkLt); dg.addColorStop(0.45, pink); dg.addColorStop(1, pinkDk);
        ctx.beginPath(); ctx.moveTo(-r * 0.66, 0); ctx.bezierCurveTo(-r * 0.7, -r * 0.62, -r * 0.3, -r * 0.95, 0, -r * 0.95);
        ctx.bezierCurveTo(r * 0.3, -r * 0.95, r * 0.7, -r * 0.62, r * 0.66, 0); ctx.closePath();
        ctx.fillStyle = dg; ctx.fill(); ctx.strokeStyle = pinkDk; ctx.lineWidth = r * 0.04; ctx.stroke();
        // knit stitches
        ctx.save(); ctx.clip();
        ctx.strokeStyle = hexA(pinkDk, 0.45); ctx.lineWidth = r * 0.025;
        for (var row = 0; row < 4; row++) {
          var yy = -r * (0.18 + row * 0.2);
          ctx.beginPath();
          for (var c = -5; c <= 5; c++) { var xx = c * r * 0.14 + (row % 2) * r * 0.07; ctx.moveTo(xx - r * 0.05, yy - r * 0.05); ctx.lineTo(xx, yy); ctx.lineTo(xx + r * 0.05, yy - r * 0.05); }
          ctx.stroke();
        }
        ctx.restore();
        // ribbed cuff
        ctx.beginPath(); ctx.moveTo(-r * 0.74, -r * 0.02); ctx.quadraticCurveTo(0, -r * 0.2, r * 0.74, -r * 0.02);
        ctx.lineTo(r * 0.76, r * 0.2); ctx.quadraticCurveTo(0, r * 0.04, -r * 0.76, r * 0.2); ctx.closePath();
        var cgr = ctx.createLinearGradient(0, -r * 0.2, 0, r * 0.2);
        cgr.addColorStop(0, pinkLt); cgr.addColorStop(1, pink);
        ctx.fillStyle = cgr; ctx.fill(); ctx.strokeStyle = pinkDk; ctx.stroke();
        ctx.save(); ctx.clip(); ctx.strokeStyle = hexA(pinkDk, 0.5); ctx.lineWidth = r * 0.03;
        ctx.beginPath(); for (var rb = -7; rb <= 7; rb++) { ctx.moveTo(rb * r * 0.1, -r * 0.2); ctx.lineTo(rb * r * 0.1 + r * 0.01, r * 0.22); } ctx.stroke();
        ctx.restore();
        // pompom (wobbles after landing)
        var pw = landT > 0 ? Math.sin(landT * 0.025) * 0.35 * Math.exp(-landT / 400) : 0;
        if (alive > 0) pw += Math.sin(alive * 0.01) * 0.08;
        ctx.save(); ctx.translate(0, -r * 0.92); ctx.rotate(pw);
        var pr = r * 0.27;
        ctx.beginPath();
        for (var fz = 0; fz <= 16; fz++) { var fa = fz / 16 * TAU, fr = pr * (fz % 2 ? 0.86 : 1.06); if (!fz) ctx.moveTo(Math.cos(fa) * fr, -pr * 0.75 + Math.sin(fa) * fr); else ctx.lineTo(Math.cos(fa) * fr, -pr * 0.75 + Math.sin(fa) * fr); }
        ctx.closePath();
        var pg = ctx.createRadialGradient(-pr * 0.3, -pr * 1.1, pr * 0.1, 0, -pr * 0.75, pr * 1.1);
        pg.addColorStop(0, '#FFFFFF'); pg.addColorStop(0.5, pinkLt); pg.addColorStop(1, pink);
        ctx.fillStyle = pg; ctx.fill(); ctx.strokeStyle = pinkDk; ctx.lineWidth = r * 0.03; ctx.stroke();
        ctx.restore();
        ctx.restore();
        ctx.globalAlpha = 1;
      }
      function bow(x, y, r, t, P) {
        var bq = clamp01((t - ms(P.hat[0])) / ((P.hat[1] - P.hat[0]) * dur));
        if (bq <= 0) return;
        var sc = easeOutBack(bq);
        ctx.save(); ctx.translate(x + r * 0.38, y - r * 0.72); ctx.rotate(0.35 + 0.08 * Math.sin(t * 0.006)); ctx.scale(sc, sc);
        var bc = mixHex('#FF5C93', primary, 0.15), bd = mixHex(bc, '#7A1440', 0.45), bl = mixHex(bc, '#FFFFFF', 0.5);
        ctx.lineJoin = 'round'; ctx.lineWidth = r * 0.04; ctx.strokeStyle = bd;
        // ribbon tails
        [[-1, 0.5], [1, 0.4]].forEach(function (q) {
          ctx.fillStyle = bc; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(q[0] * r * 0.18, r * q[1]); ctx.lineTo(q[0] * r * 0.06, r * (q[1] - 0.06)); ctx.lineTo(q[0] * r * 0.02, r * q[1] * 0.95); ctx.closePath(); ctx.fill(); ctx.stroke();
        });
        // loops
        [-1, 1].forEach(function (k) {
          var lg = ctx.createLinearGradient(0, -r * 0.2, k * r * 0.4, r * 0.2);
          lg.addColorStop(0, bl); lg.addColorStop(1, bc);
          ctx.fillStyle = lg;
          ctx.beginPath(); ctx.moveTo(0, 0);
          ctx.bezierCurveTo(k * r * 0.16, -r * 0.32, k * r * 0.48, -r * 0.3, k * r * 0.44, 0);
          ctx.bezierCurveTo(k * r * 0.48, r * 0.3, k * r * 0.16, r * 0.3, 0, 0);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = hexA(bd, 0.5); ctx.beginPath(); ctx.moveTo(k * r * 0.1, -r * 0.05); ctx.quadraticCurveTo(k * r * 0.25, -r * 0.12, k * r * 0.36, -r * 0.06); ctx.stroke();
          ctx.strokeStyle = bd;
        });
        ctx.fillStyle = bc; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.11, r * 0.13, 0, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.ellipse(-r * 0.03, -r * 0.05, r * 0.04, r * 0.03, -0.4, 0, TAU); ctx.fill();
        ctx.restore();
      }

      var stS = { girl: false, frontArm: 1 }, stG = { girl: true, frontArm: 0 };
      var raf = 0, killed = false, t0 = performance.now();
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280);
        cv.style.opacity = Math.min(clamp01(t / 220), gFade).toFixed(3);
        ctx.clearRect(0, 0, W, H);
        var u = Lx.u, i, k;

        // 1. night, moon, snowy hills, snow field
        ctx.drawImage(back, 0, 0, W, H);
        for (i = 0; i < twk.length; i++) {
          var tk = twk[i], kk = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t / 1000 * tk.rate + tk.tw));
          ctx.fillStyle = hexA(tk.col, 0.75 * kk);
          sparkPath(ctx, tk.x * W, tk.y * (Lx.gy - 1.9 * u), tk.size * 2.4 * unit + 0.6); ctx.fill();
        }
        // glints on the snow
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < glints.length; i++) {
          var Gl = glints[i], gx = Gl.x * W, gyy = groundY(gx) + Gl.y * (H - groundY(gx));
          var gk = Math.pow(0.5 + 0.5 * Math.sin(t / 1000 * Gl.rate + Gl.tw), 6);
          if (gk < 0.05) continue;
          ctx.fillStyle = hexA(i % 3 ? '#FFFFFF' : glow, gk);
          sparkPath(ctx, gx, gyy, (2 + 3 * gk) * unit + 1); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';

        // 2. far falling snow (behind the snow-people)
        snowfall(t, 0);

        // 3. super: the heart of snowflakes forms behind them
        if (isSuper) heartSwirl(t, 0);

        // 4. the snow-people
        var hugQ = isSuper ? easeInOut(prog(t, T.hug)) : 0;
        stS.lean = 0.09 * hugQ; stS.hug = hugQ; stS.look = isSuper && t > ms(T.g.roll[0][0]) ? 1 : 0;
        stG.lean = -0.09 * hugQ; stG.hug = hugQ; stG.look = -1;
        var slide = hugQ * 0.12 * u;
        if (isSuper && t > ms(T.g.roll[0][0])) person(Lx.gx - slide, Lx.gy, u * Lx.gk, T.g, t, stG);
        person(Lx.sx + slide, Lx.gy, u, T, t, stS);
        // the snowman's arm around her shoulder (in front of her)
        if (hugQ > 0) {
          ctx.save(); ctx.translate(Lx.sx + slide, Lx.gy); ctx.rotate(stS.lean + (Math.sin((t - ms(T.alive)) * 0.007) * 0.035));
          stick(R[1] * 0.82 * u, CY[1] * u - R[1] * 0.18 * u, 1, lerp(-0.55, 0.05, hugQ), 1, u, hugQ);
          ctx.restore();
        }

        // 5. alive! sparkle burst around the snowman's head (and the snow-girl's)
        aliveBurst(t, T, Lx.sx + slide + stS.headX * Math.cos(stS.lean), Lx.gy + stS.headY, u);
        if (isSuper) aliveBurst(t, T.g, Lx.gx - slide + stG.headX, Lx.gy + stG.headY, u * Lx.gk);
        // landing puffs of snow when a ball settles on the stack
        landPuffs(t, T, Lx.sx, u);
        if (isSuper) landPuffs(t, T.g, Lx.gx, u * Lx.gk);

        // 6. super: hearts float up from the hug; the finished heart glitters in front too
        if (isSuper) {
          heartSwirl(t, 1);
          var hq = (t - ms(T.hug[1])) / 1300;
          if (hq > 0 && hq < 1) {
            for (k = 0; k < 7; k++) {
              var hx = Lx.cx + Math.sin(k * 2.4 + hq * 5) * u * 0.35 * hq + (k - 3) * u * 0.12;
              var hy = Lx.gy + CY[2] * u - u * 0.2 - hq * u * (0.9 + 0.12 * k);
              if (hy < Lx.top + 12) continue;
              ctx.globalAlpha = Math.sin(hq * Math.PI) * clamp01((hy - Lx.top - 12) / 30);
              ctx.fillStyle = k % 2 ? heartCol : '#FF9CC8';
              heartShape(ctx, hx, hy, u * (0.1 + 0.025 * (k % 3))); ctx.fill();
              ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.arc(hx - u * 0.035, hy - u * 0.03, u * 0.025, 0, TAU); ctx.fill();
            }
            ctx.globalAlpha = 1;
          }
        }

        // 7. near falling snow (in front) + front drifts
        ctx.drawImage(front, 0, 0, W, H);
        snowfall(t, 1);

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

      function snowfall(t, near) {
        var u = Lx.u;
        for (var i = 0; i < snow.length; i++) {
          var S = snow[i];
          if ((S.z > 0.55) !== !!near) continue;
          var y = ((S.y + t / 1000 * S.sp) % 1) * (H + 40) - 20;
          var x = S.x * W + Math.sin(t / 1000 * S.sw + S.ph) * (10 + 20 * S.z) * unit;
          var r = (0.8 + 3.2 * S.z) * unit + 0.5;
          if (y < Lx.top - 6 && near) continue;               // keep the near flakes off the text
          var a = (0.35 + 0.55 * S.z);
          if (S.cry) {
            ctx.globalAlpha = a; ctx.save(); ctx.translate(x, y); ctx.rotate(S.rot + t * 0.0006);
            ctx.drawImage(crystal, -r * 2.4, -r * 2.4, r * 4.8, r * 4.8); ctx.restore(); ctx.globalAlpha = 1;
          } else {
            if (S.z > 0.5) glowDot(sprCool, x, y, r * 2.6, 0.35 * a);
            ctx.fillStyle = 'rgba(255,255,255,' + a.toFixed(3) + ')';
            ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
          }
        }
      }
      function aliveBurst(t, P, hx, hy, u) {
        var q = (t - ms(P.alive)) / 900;
        if (q <= 0 || q >= 1) return;
        ctx.globalCompositeOperation = 'lighter';
        glowDot(sprWarm, hx, hy, u * (0.6 + 1.1 * easeOut(q)), 0.55 * (1 - q) * (1 - q));
        for (var k = 0; k < sparks.length; k++) {
          var B = sparks[k], br = u * (0.7 + 1.0 * B.sp * easeOut(q));
          var sx = hx + Math.cos(B.a) * br, sy = hy + Math.sin(B.a) * br * 0.9 + q * q * 0.3 * u;
          if (sy < Lx.top + 10) continue;
          ctx.fillStyle = hexA(B.col, 1 - q);
          sparkPath(ctx, sx, sy, u * 0.09 * (1 - q * 0.5)); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
      }
      function landPuffs(t, P, x0, u) {
        for (var b = 1; b < 3; b++) {
          var q = (t - ms(P.hop[b][1])) / 500;
          if (q <= 0 || q >= 1) continue;
          var cy = Lx.gy + (CY[b] + R[b] * 0.95) * u;
          for (var k = 0; k < 8; k++) {
            var a = Math.PI + (k / 7) * Math.PI, d = u * R[b] * (0.7 + 0.5 * easeOut(q));
            ctx.fillStyle = 'rgba(245,248,255,' + (0.8 * (1 - q)).toFixed(3) + ')';
            ctx.beginPath(); ctx.arc(x0 + Math.cos(a) * d, cy + Math.sin(a) * d * 0.25 - q * u * 0.15, u * 0.05 * (1 - q * 0.5), 0, TAU); ctx.fill();
          }
        }
        var q0 = (t - ms(P.roll[0][1])) / 500;
        if (q0 > 0 && q0 < 1) for (var k2 = 0; k2 < 8; k2++) {
          var a2 = Math.PI + (k2 / 7) * Math.PI, d2 = u * (0.9 + 0.5 * easeOut(q0));
          ctx.fillStyle = 'rgba(245,248,255,' + (0.7 * (1 - q0)).toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(x0 + Math.cos(a2) * d2, Lx.gy + Math.sin(a2) * d2 * 0.12, u * 0.05, 0, TAU); ctx.fill();
        }
      }
      // super: flakes swirl in from all around and settle on a big heart outline that frames the two
      function heartSwirl(t, frontPass) {
        var q0 = prog(t, T.swirl);
        if (q0 <= 0) return;
        var u = Lx.u, done = clamp01((t - ms(T.swirl[1])) / 400), beat = 1 + 0.04 * Math.pow(Math.max(0, Math.sin((t - ms(T.swirl[1])) * 0.008)), 4) * done;
        if (!frontPass && done > 0) {
          // soft glow filling the heart
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          ctx.beginPath();
          for (var j = 0; j < HEART.length; j++) {
            var hx0 = Lx.hcx + HEART[j][0] * Lx.hkx * beat, hy0 = Lx.hcy + HEART[j][1] * Lx.hk * beat;
            if (j) ctx.lineTo(hx0, hy0); else ctx.moveTo(hx0, hy0);
          }
          ctx.closePath();
          ctx.fillStyle = hexA(heartCol, 0.1 * done); ctx.fill();
          ctx.strokeStyle = hexA(heartHi, 0.25 * done); ctx.lineWidth = 0.12 * u; ctx.stroke();
          ctx.strokeStyle = hexA('#FFFFFF', 0.5 * done); ctx.lineWidth = Math.max(1.2, 0.02 * u); ctx.stroke();
          ctx.restore();
        }
        ctx.globalCompositeOperation = 'lighter';
        for (var i = 0; i < swirl.length; i++) {
          var S = swirl[i];
          if ((i % 2 === 0) !== !frontPass) continue;            // half the flakes pass in front of the pair
          var q = clamp01((q0 - S.dl) / (1 - S.dl)), e = easeInOut(q);
          if (q <= 0) continue;
          var hp = HEART[S.k], tx = Lx.hcx + hp[0] * Lx.hkx * beat, ty = Lx.hcy + hp[1] * Lx.hk * beat;
          var R0 = Math.max(W, H) * 0.55 * S.r0, ang = S.a0 + S.spin * (1 - e) * TAU * 0.5;
          var sx = Lx.hcx + Math.cos(ang) * R0 * (1 - e) * (1 - e), sy = Lx.hcy + Math.sin(ang) * R0 * 0.75 * (1 - e) * (1 - e);
          var x = lerp(sx, tx, e), y = lerp(sy, ty, e);
          if (y < Lx.top + 6) continue;
          var tw = done > 0 ? 0.65 + 0.35 * Math.sin(t * 0.008 + S.tw) : 1;
          var r = u * (S.cry ? 0.11 : 0.06) * (0.6 + 0.4 * e) * (done > 0 ? tw : 1);
          var a = clamp01(q * 4);
          glowDot(i % 4 === 1 ? sprPink : sprCool, x, y, r * 3, 0.55 * a);
          if (S.cry) { ctx.globalAlpha = a; ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.001 + S.tw); ctx.drawImage(crystal, -r * 1.3, -r * 1.3, r * 2.6, r * 2.6); ctx.restore(); ctx.globalAlpha = 1; }
          else { ctx.fillStyle = hexA('#FFFFFF', a); ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0, TAU); ctx.fill(); }
        }
        ctx.globalCompositeOperation = 'source-over';
      }

      raf = requestAnimationFrame(frame);

      return function cleanup() {
        killed = true;
        cancelAnimationFrame(raf);
        window.removeEventListener('resize', fit);
        if (cv.parentNode) cv.parentNode.removeChild(cv);
        if (txt.parentNode) txt.parentNode.removeChild(txt);
        if (ptsEl && ptsEl.parentNode) ptsEl.parentNode.removeChild(ptsEl);
        back.width = back.height = 0; front.width = front.height = 0; crystal.width = crystal.height = 0;
        sprCool = sprWarm = sprPink = null;
      };
    }
  });
})();
