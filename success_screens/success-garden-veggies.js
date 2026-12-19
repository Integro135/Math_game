/* success-garden-veggies.js — מסך הצלחה: גִּנַּת יְרָקוֹת שְׂמֵחָה 🥕
   ערוגת ירקות קטנה בלילה: ירח מלא ורך עם הילה, גבעות רחוקות עם עצים עגולים ובית
   קטן עם חלון מואר, גדר כלונסאות מוארת באור ירח עם פרחים מטפסים, ערוגה מוגבהת
   מקרשי עץ עם אדמה כהה ותלמים, וגחליליות מרחפות. משפך קטן וחמוד (עם פרצוף) מתעורר,
   מתרומם, נוטה מעצמו וממטיר מקלחת נוצצת של טיפות כשהוא מרחף לאורך הערוגה: בכל מקום
   שהמים נוחתים מציצים נבטים קטנים, ומכל נקודה מושקית קופץ מהאדמה ירק חמוד עם פרצוף
   — במתיחה ובנחיתה מקפיצה (squash): גזר עם עלים מנוצים, צנונית ורודה, עגבנייה על
   הגבעול המסתלסל שלה ותרמיל אפונה סגור שרועד... ונפתח — ושלוש אפונים קטנות מחייכות
   קופצות אחת-אחת. כולם מנופפים בידיים-עלים, מתנועעים וקופצים בשמחה.
   בסופר: המשפך חוזר למרכז ומשקה שוב — נבט, פרח לבן, ותות שדה ענק ומחייך תופח וגדל
   באמצע; הירקות קופצים למעגל סביבו, מחזיקים שרשרת עלים ופרחים כמו ידיים ורוקדים
   סביבו בסיבוב, והמקלחת של המשפך הופכת לקשת בענן קטנה שמתקמרת מעל כולם.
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
  // stateless per-index randomness (drops, clumps) — the same on every frame
  function hsh(k, n) { var v = Math.sin(k * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); }
  // deterministic randomness so the garden keeps its shape between resizes
  var seed = 1;
  function srnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function sr(a, b) { return a + srnd() * (b - a); }

  // ─── scene geometry in scene units (1 = s px): x from the bed centre, y from the soil line (+ = down) ───
  var ROW = [-1.45, -0.55, 0.4, 1.38];            // carrot, radish, tomato, pea plant (stem base)
  var WET = [-1.45, -0.55, 0.4, 1.52];            // where the shower lands to wake each one
  var KIND = ['carrot', 'radish', 'tomato', 'pea'];
  var VS = 0.85, SZ = [1, 1, 1, 1.1];             // vegetable size in the row (the pea plant a bit bigger)
  var THETA0 = [-2.356, 2.356, 0.785, -0.785];    // super: where each one joins the dance ring
  var STRAW_X = 0.03, STRAW_Y = -0.06;
  var CS = 0.62, CAN_Y = -1.8, REST_TILT = -0.12, POUR = 0.85, SPOUT_A = -0.65, ROSE = [0.86, -0.18];
  var GRAV = 48, V0 = 0.7, SPREAD = 0.55, EMIT = 5;
  var RX = 1.7, RY = 0.22, RB_C = [-1.95, -1.72];
  var SPAN_UP = 2.76, BELOW = 0.52, D_POP = 380, LW = 0.026;
  // arm shoulders (left, right) and stalk length, in each one's own units
  var SH = { carrot: [-0.2, -0.5, 0.2, -0.5, 0.25], radish: [-0.29, -0.27, 0.29, -0.27, 0.24],
             tomato: [-0.35, -0.3, 0.35, -0.3, 0.24], pea: [-0.03, -0.2, 0.03, -0.23, 0.24], straw: [-0.5, -0.62, 0.5, -0.62, 0.3] };
  var WAVE = [1, 1, 1, 0];                        // who waves (the left arm, toward open space)

  function roseAt(tilt, out) {
    var c = Math.cos(tilt), sn = Math.sin(tilt);
    out[0] = (ROSE[0] * c - ROSE[1] * sn) * CS; out[1] = (ROSE[0] * sn + ROSE[1] * c) * CS; return out;
  }
  // mean drop flight from the rose (pouring tilt) down to the soil: time + horizontal reach from the can centre
  var FLY = (function () {
    var r = roseAt(POUR, [0, 0]), a = SPOUT_A + POUR, vx = V0 * Math.cos(a), vy = V0 * Math.sin(a), h = -(CAN_Y + r[1]);
    var tl = (-vy + Math.sqrt(vy * vy + 2 * GRAV * h)) / GRAV;
    return { t: tl * 1000, dx: r[0] + vx * tl };
  })();
  // super: the rainbow the shower turns into — from the rose up over the strawberry, down behind the bed
  var RB = (function () {
    var tilt = -0.1, r = [0, 0], P0 = [0, 0], P2 = [STRAW_X + 2.12, -0.3], C = [0, 0];
    for (var it = 0; it < 4; it++) {
      roseAt(tilt, r); P0 = [RB_C[0] + r[0], RB_C[1] + r[1]];
      C[0] = lerp(P0[0], P2[0], 0.42);
      var lo = -8, hi = P0[1];
      for (var k = 0; k < 40; k++) {
        var mid = (lo + hi) / 2, mn = 0;
        for (var u = 0; u <= 1.0001; u += 0.02) { var y = (1 - u) * (1 - u) * P0[1] + 2 * u * (1 - u) * mid + u * u * P2[1]; if (y < mn) mn = y; }
        if (mn < -2.42) lo = mid; else hi = mid;
      }
      C[1] = (lo + hi) / 2;
      tilt = Math.atan2(C[1] - P0[1], C[0] - P0[0]) - SPOUT_A;
    }
    return { P0: P0, C: C, P2: P2, tilt: tilt };
  })();
  var RBC = ['#FF6B81', '#FFA552', '#FFE36A', '#7BDE7E', '#63BEFF', '#AC8CFF'];

  window.SUCCESS.styles.push({
    name: 'garden-veggies',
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
      var BUDS = [primary, pink, accent, glow];

      // ─── timeline (fractions of dur) ───
      var T = isSuper
        ? { wake: [0, 0.035], tip: [0.03, 0.06], WR: [0.105, 0.23], pop: 0.03,
            rattle: [0.315, 0.335], open: 0.335, txt: 0.2,
            toRb: [0.28, 0.35], rbTilt: [0.345, 0.375], rainbow: [0.37, 0.46], drizzle: [0.4, 0.46],
            Wc: 0.48, sFlower: [0.49, 0.52], sFruit: [0.52, 0.59], sEyes: 0.6, sBlink: 0.86,
            ring: [0.615, 0.68], garland: [0.675, 0.715], dance: [0.68, 0.95], cheer: null, happy: [0.84, 0.94], hearts: 0.7,
            blink: [0.38, 0.72, 0.41, 0.75, 0.44, 0.78, 0.7, 0.9] }
        : { wake: [0, 0.06], tip: [0.05, 0.1], WR: [0.2, 0.44], pop: 0.04,
            rattle: [0.57, 0.6], open: 0.6, txt: 0.36, cheer: [0.63, 0.7], happy: [0.69, 0.87],
            blink: [0.45, 0.9, 0.5, 0.92, 0.55, 0.94, 0.88, 0.95] };
      function ms(f) { return f * dur; }
      function prog(t, r) { return r ? clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)) : 0; }

      // where the shower lands over time: one smooth glide from the first spot to the last
      var i, W0 = ms(T.WR[0]), W3 = ms(T.WR[1]), X0 = WET[0], X3 = WET[3], lastW = W3;
      function landX(t) { var u = clamp01((t - W0) / (W3 - W0)); return X0 + (X3 - X0) * (0.6 * u + 0.4 * smooth(u)); }
      function wetT(x) {
        if (x <= X0) return W0 - 60 - (X0 - x) * 120;
        if (x >= X3) return W3 + 40 + (x - X3) * 120;
        var lo = W0, hi = W3;
        for (var k = 0; k < 30; k++) { var m = (lo + hi) / 2; if (landX(m) < x) lo = m; else hi = m; }
        return (lo + hi) / 2;
      }
      var Wt = WET.map(wetT);
      var pourA = ms(T.tip[0] + (T.tip[1] - T.tip[0]) * 0.6), pourB = lastW - FLY.t + 110;
      T.untip = [pourB / dur, pourB / dur + 0.07];
      var popT = [], landT = [];
      for (i = 0; i < 4; i++) { popT.push(Wt[i] + ms(T.pop)); landT.push(Wt[i] + ms(T.pop) + 0.62 * D_POP); }
      var tOpen = ms(T.open), peaT = [tOpen + 50, tOpen + 140, tOpen + 230];

      // decorative seedlings: they sprout as the shower passes over them
      function bornAt(x) { return wetT(x) + 20; }
      var seedl = [];
      seed = 9137;
      for (var sxu = -2.12; sxu <= 2.15; sxu += 0.3) {
        for (var rowv = 0; rowv < 2; rowv++) {
          var xx = sxu + sr(-0.08, 0.08) + rowv * 0.15, yy = rowv ? sr(0.1, 0.14) : sr(-0.2, -0.16);
          var near = false;
          for (i = 0; i < 4; i++) if (Math.abs(xx - ROW[i]) < (rowv ? 0.36 : 0.2)) near = true;
          if (isSuper && Math.abs(xx - STRAW_X) < 0.5) near = true;
          if (near || srnd() < 0.3) continue;
          seedl.push({ x: xx, y: yy, k: sr(0.13, 0.2), type: Math.floor(sr(0, 2.99)), ph: sr(0, TAU), col: BUDS[Math.floor(sr(0, 3.99))], t0: bornAt(xx) });
        }
      }
      seedl.sort(function (a, b) { return a.y - b.y; });

      // ─── canvas, DPR-aware, re-fitted on resize; static scenery in two off-DOM layers ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var back = document.createElement('canvas'), front = document.createElement('canvas');
      var W = 0, H = 0, unit = 1, DPR = 1, s = 100;
      var Lx = {};

      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        var top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        s = Math.min(W / 5.3, (H * 0.97 - top) / (SPAN_UP + BELOW));
        var extra = Math.max(0, H * 0.97 - top - (SPAN_UP + BELOW) * s);
        Lx.top = top; Lx.cx = W / 2; Lx.extra = extra;
        Lx.gy = top + SPAN_UP * s + extra * 0.58;
        Lx.mr = 0.33 * s + extra * 0.045;
        Lx.mx = Math.min(W - Lx.mr * 1.7, Lx.cx + 1.85 * s);
        Lx.my = Math.max(top + Lx.mr * 1.65, Lx.gy - 2.3 * s - Lx.mr - extra * 0.2);
      }
      function X(u) { return Lx.cx + u * s; }
      function Y(v) { return Lx.gy + v * s; }
      // ─── static scenery ───
      function lolliTree(c, x, base, h, fill, rim) {
        var r = h * 0.36;
        function crown(dx, dy) {
          c.beginPath();
          c.moveTo(x + dx + r, base - h + r + dy); c.arc(x + dx, base - h + r + dy, r, 0, TAU);
          c.moveTo(x + dx - r * 0.45 + r * 0.72, base - h + r * 1.55 + dy); c.arc(x + dx - r * 0.45, base - h + r * 1.55 + dy, r * 0.72, 0, TAU);
          c.moveTo(x + dx + r * 0.5 + r * 0.7, base - h + r * 1.5 + dy); c.arc(x + dx + r * 0.5, base - h + r * 1.5 + dy, r * 0.7, 0, TAU);
        }
        c.fillStyle = fill; c.fillRect(x - h * 0.035, base - h * 0.45, h * 0.07, h * 0.45 + 2);
        c.fillStyle = rim; crown(h * 0.03, -h * 0.025); c.fill();
        c.fillStyle = fill; crown(0, 0); c.fill();
      }
      function smallFlower(c, x, y, r, col, rot) {
        c.fillStyle = mixHex(col, '#FFFFFF', 0.35);
        c.strokeStyle = hexA(mixHex(col, '#1A0A2A', 0.55), 0.8); c.lineWidth = Math.max(0.8, r * 0.18);
        c.beginPath();
        for (var k = 0; k < 5; k++) {
          var a = rot + k * TAU / 5, px = x + Math.cos(a) * r * 0.62, py = y + Math.sin(a) * r * 0.62;
          c.moveTo(px + r * 0.48, py); c.arc(px, py, r * 0.48, 0, TAU);
        }
        c.stroke(); c.fill();
        c.fillStyle = '#FFE27A'; c.beginPath(); c.arc(x, y, r * 0.34, 0, TAU); c.fill();
        c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(x - r * 0.1, y - r * 0.12, r * 0.12, 0, TAU); c.fill();
      }
      function tuft(c, x, y, h, col, tip) {
        c.lineCap = 'round';
        for (var k = -2; k <= 2; k++) {
          var lean = k * 0.3 + sr(-0.1, 0.1), hh = h * (1 - Math.abs(k) * 0.17);
          c.strokeStyle = col; c.lineWidth = Math.max(1, h * 0.13);
          c.beginPath(); c.moveTo(x + k * h * 0.08, y);
          c.quadraticCurveTo(x + k * h * 0.12 + lean * h * 0.3, y - hh * 0.6, x + k * h * 0.1 + lean * h * 0.8, y - hh); c.stroke();
          c.strokeStyle = tip; c.lineWidth = Math.max(0.6, h * 0.05);
          c.beginPath(); c.moveTo(x + k * h * 0.1 + lean * h * 0.55, y - hh * 0.72); c.lineTo(x + k * h * 0.1 + lean * h * 0.8, y - hh); c.stroke();
        }
      }

      function buildLayers() {
        back.width = front.width = cv.width; back.height = front.height = cv.height;
        var b = back.getContext('2d'), f = front.getContext('2d'), i, x, k;
        b.setTransform(DPR, 0, 0, DPR, 0, 0); f.setTransform(DPR, 0, 0, DPR, 0, 0);
        b.lineJoin = f.lineJoin = 'round'; b.lineCap = f.lineCap = 'round';
        seed = 4711;
        var cx = Lx.cx, top = Lx.top;
        // soft sky glow over the garden
        b.save(); b.translate(cx, Y(-1.1)); b.scale(W * 0.8, s * 1.7);
        var hg = b.createRadialGradient(0, 0, 0, 0, 0, 1);
        hg.addColorStop(0, hexA(glow, 0.16)); hg.addColorStop(0.5, hexA(primary, 0.07)); hg.addColorStop(1, hexA(primary, 0));
        b.fillStyle = hg; b.beginPath(); b.arc(0, 0, 1, 0, TAU); b.fill(); b.restore();
        // stars
        for (i = 0; i < 95; i++) {
          b.fillStyle = 'rgba(255,255,255,' + sr(0.15, 0.6).toFixed(2) + ')';
          b.beginPath(); b.arc(sr(0, W), sr(0, Y(-1.15)), sr(0.4, 1.2) * Math.max(0.8, unit), 0, TAU); b.fill();
        }
        // the moon: halo, disc, soft craters and a tiny sleepy face
        var mx = Lx.mx, my = Lx.my, mr = Lx.mr;
        var mh = b.createRadialGradient(mx, my, mr * 0.85, mx, my, mr * 1.62);
        mh.addColorStop(0, 'rgba(255,244,205,.34)'); mh.addColorStop(0.45, 'rgba(255,240,200,.1)'); mh.addColorStop(1, 'rgba(255,240,200,0)');
        b.fillStyle = mh; b.beginPath(); b.arc(mx, my, mr * 1.62, 0, TAU); b.fill();
        var md = b.createRadialGradient(mx - mr * 0.35, my - mr * 0.35, mr * 0.1, mx, my, mr);
        md.addColorStop(0, '#FFFDF2'); md.addColorStop(0.6, '#FFF0BE'); md.addColorStop(1, '#F2D48C');
        b.fillStyle = md; b.beginPath(); b.arc(mx, my, mr, 0, TAU); b.fill();
        b.fillStyle = 'rgba(214,172,104,.28)';
        [[0.38, -0.3, 0.17], [-0.45, 0.32, 0.12], [0.3, 0.5, 0.1], [-0.15, -0.55, 0.08]].forEach(function (q) {
          b.beginPath(); b.ellipse(mx + q[0] * mr, my + q[1] * mr, q[2] * mr, q[2] * mr * 0.8, 0.3, 0, TAU); b.fill();
        });
        b.strokeStyle = 'rgba(150,108,60,.55)'; b.lineWidth = Math.max(1, mr * 0.05);
        b.beginPath(); b.arc(mx - mr * 0.3, my - mr * 0.02, mr * 0.13, 0.35, Math.PI - 0.35); b.stroke();
        b.beginPath(); b.arc(mx + mr * 0.22, my - mr * 0.02, mr * 0.13, 0.35, Math.PI - 0.35); b.stroke();
        b.beginPath(); b.arc(mx - mr * 0.04, my + mr * 0.22, mr * 0.1, 0.4, Math.PI - 0.4); b.stroke();
        b.fillStyle = 'rgba(255,150,150,.3)';
        b.beginPath(); b.ellipse(mx - mr * 0.48, my + mr * 0.17, mr * 0.11, mr * 0.06, 0, 0, TAU); b.fill();
        b.beginPath(); b.ellipse(mx + mr * 0.42, my + mr * 0.17, mr * 0.11, mr * 0.06, 0, 0, TAU); b.fill();
        // far hills
        function farY(xx) { return Y(-1.0) + s * 0.1 * Math.sin(xx / W * 5 + 0.8) + s * 0.05 * Math.sin(xx / W * 13 + 2); }
        var fh = b.createLinearGradient(0, Y(-1.2), 0, Y(-0.3));
        fh.addColorStop(0, mixHex('#2A2C5E', primary, 0.14)); fh.addColorStop(1, mixHex('#141633', primary, 0.08));
        b.fillStyle = fh; b.beginPath(); b.moveTo(-5, H + 5);
        for (x = -5; x <= W + 10; x += 6) b.lineTo(x, farY(x));
        b.lineTo(W + 10, H + 5); b.closePath(); b.fill();
        b.strokeStyle = hexA(mixHex(glow, '#FFFFFF', 0.4), 0.3); b.lineWidth = 1.3; b.beginPath();
        for (x = -5; x <= W + 10; x += 6) { if (x === -5) b.moveTo(x, farY(x)); else b.lineTo(x, farY(x)); }
        b.stroke();
        // round trees on the hill, lit from the moon's side
        var tf = mixHex('#1A2148', primary, 0.12), tr = 'rgba(255,240,205,.2)';
        [[-3.3, 0.85], [-2.75, 0.6], [-1.15, 0.78], [-0.55, 0.55], [0.75, 0.7], [1.3, 0.5], [2.55, 0.82], [3.2, 0.6]].forEach(function (q) {
          var tx = X(q[0]);
          if (tx < -s || tx > W + s) return;
          lolliTree(b, tx, farY(tx) + s * 0.06, q[1] * s, tf, tr);
        });
        // a little cottage with a warm window
        var hx = Math.max(s * 0.45, X(-2.15)), hb = farY(hx) + s * 0.05, hw = 0.5 * s, hh = 0.3 * s;
        b.fillStyle = '#1E1B38'; b.fillRect(hx - hw / 2, hb - hh, hw, hh);
        b.fillStyle = '#1A1630'; b.fillRect(hx + hw * 0.18, hb - hh - 0.26 * s, 0.08 * s, 0.2 * s);
        b.fillStyle = '#2A2147'; b.beginPath(); b.moveTo(hx - hw * 0.62, hb - hh + 2); b.lineTo(hx, hb - hh - 0.27 * s); b.lineTo(hx + hw * 0.62, hb - hh + 2); b.closePath(); b.fill();
        b.strokeStyle = 'rgba(255,240,205,.25)'; b.lineWidth = 1.2; b.beginPath(); b.moveTo(hx, hb - hh - 0.27 * s); b.lineTo(hx + hw * 0.62, hb - hh + 2); b.stroke();
        var wg = b.createRadialGradient(hx - hw * 0.18, hb - hh * 0.5, 0, hx - hw * 0.18, hb - hh * 0.5, s * 0.3);
        wg.addColorStop(0, hexA(accent, 0.45)); wg.addColorStop(1, hexA(accent, 0));
        b.fillStyle = wg; b.fillRect(hx - hw * 0.18 - s * 0.3, hb - hh * 0.5 - s * 0.3, s * 0.6, s * 0.6);
        b.fillStyle = mixHex(accent, '#FFF4D0', 0.5); b.fillRect(hx - hw * 0.3, hb - hh * 0.72, hw * 0.24, hh * 0.42);
        b.fillStyle = '#1E1B38'; b.fillRect(hx - hw * 0.19, hb - hh * 0.72, hw * 0.025, hh * 0.42); b.fillRect(hx - hw * 0.3, hb - hh * 0.52, hw * 0.24, hh * 0.04);
        // the lawn (dark grass) from the fence to the bottom
        var gg = b.createLinearGradient(0, Y(-0.4), 0, H);
        gg.addColorStop(0, mixHex('#21402C', glow, 0.08)); gg.addColorStop(0.4, '#152A1E'); gg.addColorStop(1, '#0A140E');
        b.fillStyle = gg; b.fillRect(0, Y(-0.4), W, H - Y(-0.4) + 2);
        // the picket fence (moonlit, rails behind)
        var pfl = b.createLinearGradient(0, Y(-1.1), 0, Y(-0.25));
        pfl.addColorStop(0, mixHex('#9C94BE', primary, 0.12)); pfl.addColorStop(0.55, mixHex('#625B86', primary, 0.1)); pfl.addColorStop(1, '#302B4C');
        b.fillStyle = '#3E3860';
        b.fillRect(0, Y(-0.88), W, 0.07 * s); b.fillRect(0, Y(-0.47), W, 0.07 * s);
        b.fillStyle = 'rgba(255,246,220,.16)'; b.fillRect(0, Y(-0.88), W, 0.012 * s + 1); b.fillRect(0, Y(-0.47), W, 0.012 * s + 1);
        var pw = 0.15 * s, step = 0.27 * s, line = '#1C1630';
        for (x = X(-0.135) - Math.ceil(X(-0.135) / step) * step - step; x < W + step; x += step) {
          b.beginPath(); b.moveTo(x - pw / 2, Y(-0.25)); b.lineTo(x - pw / 2, Y(-0.98));
          b.quadraticCurveTo(x - pw * 0.2, Y(-1.04), x, Y(-1.1)); b.quadraticCurveTo(x + pw * 0.2, Y(-1.04), x + pw / 2, Y(-0.98));
          b.lineTo(x + pw / 2, Y(-0.25)); b.closePath();
          b.fillStyle = pfl; b.fill(); b.strokeStyle = line; b.lineWidth = 1.2 * unit + 0.6; b.stroke();
          b.strokeStyle = 'rgba(255,248,225,.32)'; b.lineWidth = 1 * unit + 0.5;
          b.beginPath(); b.moveTo(x + pw * 0.34, Y(-0.3)); b.lineTo(x + pw * 0.34, Y(-0.97)); b.quadraticCurveTo(x + pw * 0.14, Y(-1.03), x + pw * 0.02, Y(-1.07)); b.stroke();
          b.fillStyle = 'rgba(30,20,50,.18)'; b.fillRect(x - pw / 2, Y(-0.7), pw * 0.3, s * 0.4);
        }
        // a flowering vine along the top rail
        [[-2.6, -1.2], [0.95, 2.3]].forEach(function (seg) {
          var x0 = X(seg[0]), x1 = X(seg[1]);
          b.strokeStyle = '#2E6A3A'; b.lineWidth = 0.022 * s + 0.6; b.beginPath();
          for (x = x0; x <= x1; x += 4) { var vy = Y(-0.86) + Math.sin((x - x0) / s * 7) * 0.05 * s; if (x === x0) b.moveTo(x, vy); else b.lineTo(x, vy); }
          b.stroke();
          for (k = 0; x0 + k * 0.13 * s <= x1; k++) {
            var lx = x0 + k * 0.13 * s, ly = Y(-0.86) + Math.sin(k * 0.13 * 7) * 0.05 * s;
            b.fillStyle = k % 2 ? '#3E8A48' : '#57A85A';
            b.beginPath(); b.ellipse(lx, ly + (k % 2 ? -1 : 1) * 0.04 * s, 0.05 * s, 0.026 * s, k % 2 ? -0.6 : 0.6, 0, TAU); b.fill();
            if (k % 3 === 1) smallFlower(b, lx, ly - 0.02 * s, 0.05 * s, BUDS[k % 4], k);
          }
        });
        // the raised garden bed: back board, soil, furrows, front board, corner posts
        var L = X(-2.36), R = X(2.36);
        b.fillStyle = '#4A2E1A'; b.fillRect(L, Y(-0.34), R - L, 0.1 * s);
        b.fillStyle = 'rgba(255,230,190,.25)'; b.fillRect(L, Y(-0.34), R - L, 0.014 * s + 1);
        var sg = b.createLinearGradient(0, Y(-0.27), 0, Y(0.22));
        sg.addColorStop(0, '#2A180E'); sg.addColorStop(0.5, '#3E2616'); sg.addColorStop(1, '#4D311D');
        b.fillStyle = sg; b.fillRect(L + 0.04 * s, Y(-0.27), R - L - 0.08 * s, 0.5 * s);
        // furrows (mounds with moonlit crests)
        [-0.17, -0.02, 0.12].forEach(function (rv, ri) {
          for (x = L + 0.06 * s; x < R - 0.06 * s; x += 0.16 * s) {
            var mw = sr(0.09, 0.13) * s, myy = Y(rv) + sr(-0.008, 0.008) * s;
            b.fillStyle = ri === 0 ? '#3A2415' : '#4A2F1C';
            b.beginPath(); b.ellipse(x + 0.08 * s, myy, mw, 0.045 * s, 0, Math.PI, TAU); b.fill();
            b.strokeStyle = 'rgba(190,140,100,' + (0.18 + ri * 0.06).toFixed(2) + ')'; b.lineWidth = 0.012 * s + 0.4;
            b.beginPath(); b.ellipse(x + 0.08 * s, myy, mw * 0.8, 0.035 * s, 0, Math.PI * 1.15, Math.PI * 1.75); b.stroke();
          }
          b.strokeStyle = 'rgba(20,10,4,.45)'; b.lineWidth = 0.02 * s;
          b.beginPath(); b.moveTo(L + 0.06 * s, Y(rv + 0.035)); b.lineTo(R - 0.06 * s, Y(rv + 0.035)); b.stroke();
        });
        for (i = 0; i < 70; i++) {
          var px = sr(L + 0.06 * s, R - 0.06 * s), py = Y(sr(-0.25, 0.19));
          b.fillStyle = i % 5 === 0 ? 'rgba(170,160,150,.55)' : i % 2 ? 'rgba(20,10,4,.5)' : 'rgba(150,105,70,.45)';
          b.beginPath(); b.ellipse(px, py, (i % 5 === 0 ? 0.022 : 0.01) * s, (i % 5 === 0 ? 0.014 : 0.007) * s, 0, 0, TAU); b.fill();
        }
        // front board
        var wd = b.createLinearGradient(0, Y(0.18), 0, Y(0.44));
        wd.addColorStop(0, '#9A6A40'); wd.addColorStop(0.15, '#7E5230'); wd.addColorStop(1, '#4E3018');
        b.fillStyle = wd; b.fillRect(L, Y(0.18), R - L, 0.26 * s);
        b.strokeStyle = 'rgba(40,20,8,.45)'; b.lineWidth = 0.01 * s + 0.4;
        for (k = 0; k < 7; k++) {
          var gy0 = Y(0.24 + k * 0.03);
          b.beginPath(); b.moveTo(L + sr(0, 0.5) * s, gy0);
          for (x = L; x < R; x += 0.3 * s) b.lineTo(x + 0.15 * s, gy0 + sr(-0.006, 0.006) * s);
          b.stroke();
        }
        b.fillStyle = 'rgba(255,236,200,.38)'; b.fillRect(L, Y(0.18), R - L, 0.018 * s + 1);
        b.strokeStyle = '#2E1A0C'; b.lineWidth = 1.2 * unit + 0.6; b.strokeRect(L, Y(0.18), R - L, 0.26 * s);
        // knots + nails
        for (k = 0; k < 5; k++) {
          var nx = lerp(L, R, (k + 0.5) / 5);
          b.fillStyle = 'rgba(40,20,8,.4)'; b.beginPath(); b.ellipse(nx + 0.3 * s, Y(0.32), 0.04 * s, 0.018 * s, 0, 0, TAU); b.fill();
          b.fillStyle = 'rgba(230,220,210,.6)'; b.beginPath(); b.arc(nx, Y(0.24), 0.012 * s + 0.5, 0, TAU); b.fill();
        }
        [L, R].forEach(function (px2) {
          var pg = b.createLinearGradient(px2 - 0.07 * s, 0, px2 + 0.07 * s, 0);
          pg.addColorStop(0, '#5A3A20'); pg.addColorStop(0.5, '#8E623A'); pg.addColorStop(1, '#4A2E18');
          b.fillStyle = pg; b.fillRect(px2 - 0.07 * s, Y(-0.38), 0.14 * s, 0.85 * s);
          b.strokeStyle = '#2E1A0C'; b.strokeRect(px2 - 0.07 * s, Y(-0.38), 0.14 * s, 0.85 * s);
          b.fillStyle = 'rgba(255,236,200,.4)'; b.fillRect(px2 - 0.07 * s, Y(-0.38), 0.14 * s, 0.02 * s + 1);
        });
        // moonlight pooled on the soil
        b.save(); b.translate(X(0), Y(-0.02)); b.scale(2.6 * s, 0.5 * s);
        var pl = b.createRadialGradient(0, 0, 0, 0, 0, 1);
        pl.addColorStop(0, 'rgba(255,236,200,.1)'); pl.addColorStop(1, 'rgba(255,236,200,0)');
        b.fillStyle = pl; b.beginPath(); b.arc(0, 0, 1, 0, TAU); b.fill(); b.restore();

        // foreground (front layer): grass at the foot of the bed, little flowers on the lawn
        f.clearRect(0, 0, W, H);
        for (x = -0.05 * s; x < W + 0.1 * s; x += 0.2 * s)
          tuft(f, x + sr(-0.05, 0.05) * s, Y(0.47) + sr(0, 0.04) * s, s * sr(0.07, 0.12), '#2B5A35', 'rgba(200,240,190,.3)');
        for (i = 0; i < 26; i++) {
          var fx = sr(0, W), fy = sr(Y(0.6), H + 0.02 * s);
          if (fy > H) continue;
          tuft(f, fx, fy, s * sr(0.08, 0.14), '#1E4229', 'rgba(200,240,190,.2)');
        }
        [[-2.62, 0.08], [-2.5, 0.32], [2.55, 0.14], [2.68, 0.36], [-2.75, 0.24], [2.42, 0.4]].forEach(function (q, qi) {
          var fx2 = X(q[0]), fy2 = Y(q[1]);
          if (fx2 < 0.05 * s || fx2 > W - 0.05 * s) return;
          f.strokeStyle = '#2E6A3A'; f.lineWidth = 0.02 * s + 0.5;
          f.beginPath(); f.moveTo(fx2, fy2 + 0.14 * s); f.quadraticCurveTo(fx2 + 0.03 * s, fy2 + 0.07 * s, fx2, fy2); f.stroke();
          smallFlower(f, fx2, fy2, 0.06 * s, BUDS[qi % 4], qi);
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
      fit();
      window.addEventListener('resize', fit);

      // ─── sprites (off-DOM) ───
      function mkGlow(c0, c1, c2, c3) {
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, c0); gr.addColorStop(0.2, c1); gr.addColorStop(0.5, c2); gr.addColorStop(1, c3);
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
      }
      var spr = mkGlow('rgba(255,255,240,1)', 'rgba(255,240,180,.8)', 'rgba(255,215,130,.24)', 'rgba(255,215,130,0)');
      var dropGlow = mkGlow('rgba(255,255,255,1)', hexA(mixHex(glow, '#FFFFFF', 0.5), 0.75), hexA(glow, 0.22), hexA(glow, 0));
      var fly = mkGlow('rgba(250,255,220,1)', 'rgba(220,255,140,.75)', 'rgba(170,240,90,.2)', 'rgba(170,240,90,0)');
      var pinkGlow = mkGlow('rgba(255,250,252,1)', hexA(mixHex(pink, '#FFFFFF', 0.5), 0.8), hexA(pink, 0.26), hexA(pink, 0));
      var dropSpr = (function () {
        var c = document.createElement('canvas'); c.width = 24; c.height = 44;
        var g = c.getContext('2d');
        g.beginPath(); g.moveTo(12, 2); g.bezierCurveTo(14, 14, 21, 24, 21, 32); g.bezierCurveTo(21, 42, 3, 42, 3, 32); g.bezierCurveTo(3, 24, 10, 14, 12, 2); g.closePath();
        var lg = g.createLinearGradient(3, 0, 21, 0);
        lg.addColorStop(0, mixHex(glow, '#FFFFFF', 0.25)); lg.addColorStop(0.45, '#F4FCFF'); lg.addColorStop(1, mixHex(glow, '#3A6AA0', 0.3));
        g.fillStyle = lg; g.fill();
        g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(9, 30, 2.4, 4.5, 0.2, 0, TAU); g.fill();
        return c;
      })();

      // gradients that live in each character's own unit frame, so they are made once
      function lg(x0, y0, x1, y1, st) { var g = ctx.createLinearGradient(x0, y0, x1, y1); for (var k = 0; k < st.length; k += 2) g.addColorStop(st[k], st[k + 1]); return g; }
      function rg(x0, y0, r0, x1, y1, r1, st) { var g = ctx.createRadialGradient(x0, y0, r0, x1, y1, r1); for (var k = 0; k < st.length; k += 2) g.addColorStop(st[k], st[k + 1]); return g; }
      var leafG = lg(0, 0, 0, -1, [0, '#2E863C', 0.5, '#5CC255', 1, '#A4E97E']);
      var carrotG = lg(-0.28, 0, 0.28, 0, [0, '#FFC772', 0.36, '#FF9D3D', 0.72, '#F7791F', 1, '#CF530E']);
      var carrotSh = lg(0, -0.9, 0, 0.07, [0, 'rgba(255,240,200,.28)', 0.3, 'rgba(255,200,120,0)', 0.62, 'rgba(140,40,0,0)', 1, 'rgba(140,40,0,.32)']);
      var radishG = rg(-0.12, -0.42, 0.02, 0, -0.32, 0.42, [0, '#FFB3CD', 0.45, '#F2558C', 1, '#C2215B']);
      var radishW = lg(0, -0.22, 0, 0.01, [0, 'rgba(255,244,248,0)', 0.7, 'rgba(255,244,248,.92)', 1, '#FFF6F9']);
      var tomatoG = rg(-0.14, -0.5, 0.02, 0, -0.35, 0.47, [0, '#FFA48A', 0.42, '#F2432F', 1, '#B8191E']);
      var peaG = rg(-0.35, -0.42, 0.05, 0, 0, 1.05, [0, '#E2FBB6', 0.45, '#8ED85E', 1, '#3F9634']);
      var podG = lg(0, -0.17, 0, 0.17, [0, '#AEEA80', 0.5, '#6CC64C', 1, '#367F30']);
      var podIn = lg(0, -0.1, 0, 0.05, [0, '#F0FFD4', 1, '#B7E890']);
      var strawG = rg(-0.2, -1.0, 0.03, 0, -0.72, 0.86, [0, '#FF97A6', 0.4, '#F2364E', 0.82, '#C3152F', 1, '#990F25']);
      var strawGr = rg(-0.2, -1.0, 0.03, 0, -0.72, 0.86, [0, '#FFFFF2', 0.5, '#F2FAD8', 1, '#C6E6A0']);
      var canBase = mixHex(primary, '#FFFFFF', 0.22), canLight = mixHex(primary, '#FFFFFF', 0.66);
      var canDark = mixHex(primary, '#14062A', 0.42), canLine = mixHex(primary, '#12051F', 0.78);
      var canG = lg(-0.43, 0, 0.43, 0, [0, canDark, 0.2, canBase, 0.4, canLight, 0.62, canBase, 1, mixHex(primary, '#14062A', 0.55)]);
      var eyeG = rg(0, 0.62, 0.05, 0, 0.12, 1.45, [0, mixHex('#5A2E18', glow, 0.4), 0.45, '#2B130A', 1, '#0F0503']);
      var L_LINE = '#1B4A26', STALK = '#58B257';
      var C_LINE = '#7A2A06', R_LINE = '#701238', T_LINE = '#6E0F14', S_LINE = '#6A0F1F';
      var BLUSH = 'rgba(255,110,140,.55)', BLUSH_R = 'rgba(255,190,205,.62)';

      // ─── particles ───
      var twk = [];
      for (var ti = 0; ti < 26; ti++)
        twk.push({ x: Math.random(), y: Math.random(), tw: rnd(0, TAU), rate: rnd(2, 4.5), size: rnd(0.8, 1.6), col: ti % 3 === 0 ? glow : ti % 4 === 0 ? accent : '#FFFFFF' });
      var flies = [], NFL = isSuper ? 20 : 12;
      for (var fi = 0; fi < NFL; fi++)
        flies.push({ x: (fi + rnd(0.1, 0.9)) / NFL, y: rnd(0, 1), ph: rnd(0, TAU), sp: rnd(0.6, 1.3), r: rnd(0.8, 1.3), dl: rnd(0, 0.3) });
      // sparkle bursts: [x, y (scene units), t0 ms, count, reach, big]
      var bursts = [];
      for (i = 0; i < 4; i++) bursts.push([ROW[i] + (i === 3 ? 0.1 : 0), -0.62, landT[i], 7, 0.5, 0]);
      bursts.push([ROW[3] + 0.1, -0.78, tOpen, 12, 0.85, 1]);
      var hearts = [];
      for (i = 0; i < 3; i++) hearts.push([ROW[3] + 0.12 + (i - 1) * 0.22, -0.75, tOpen + 160 + i * 140, i]);
      if (isSuper) {
        bursts.push([STRAW_X, -1.15, ms(T.sFruit[1]), 14, 1.1, 1]);
        bursts.push([RB.P2[0], RB.P2[1], ms(T.rainbow[1]) - 60, 10, 0.45, 0]);
        for (i = 0; i < 7; i++) hearts.push([STRAW_X + (i % 3 - 1) * 0.42, -1.45, ms(T.hearts) + i * 210, i]);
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
      function circ(x, y, r) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); }
      function ell(x, y, rx, ry, rot) { ctx.moveTo(x + rx * Math.cos(rot), y + rx * Math.sin(rot)); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); }

      // kawaii eye: glossy dark oval with two highlights and a glint; F.open (blink), F.happy (^ arc)
      function eyeK(x, y, rx, ry, F) {
        ctx.save(); ctx.translate(x, y); ctx.scale(rx, rx);
        var e = ry / rx;
        ctx.lineCap = 'round';
        if (F.happy) {
          ctx.strokeStyle = '#1E0C05'; ctx.lineWidth = 0.52;
          ctx.beginPath(); ctx.arc(0, e * 0.45, 1.0, Math.PI + 0.55, TAU - 0.55); ctx.stroke();
        } else if (F.open < 0.2) {
          ctx.strokeStyle = '#1E0C05'; ctx.lineWidth = 0.46;
          ctx.beginPath(); ctx.arc(0, -e * 0.3, 0.95, 0.5, Math.PI - 0.5); ctx.stroke();
        } else {
          var o = Math.min(1, F.open), eo = e * o, cy = e * (1 - o) * 0.4;
          ctx.fillStyle = eyeG; ctx.beginPath(); ctx.ellipse(0, cy, 1, eo, 0, 0, TAU); ctx.fill();
          ctx.save(); ctx.clip();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath(); ctx.ellipse(-0.3, cy - eo * 0.38, 0.42, 0.36, -0.35, 0, TAU); ctx.fill();
          ctx.beginPath(); ctx.arc(0.4, cy + eo * 0.42, 0.18, 0, TAU); ctx.fill();
          ctx.globalAlpha = 0.9; sparkPath(ctx, 0.38, cy - eo * 0.5, 0.24); ctx.fill(); ctx.globalAlpha = 1;
          ctx.restore();
        }
        ctx.restore();
      }
      // mouth: sm < 0 surprised "o", 0..0.5 small smile, 0.5..1 open happy mouth with a tongue
      function mouth(x, y, w, sm, line) {
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        if (sm < 0) {
          var oo = 0.6 + 0.4 * Math.min(1, -sm);
          ctx.beginPath(); ctx.ellipse(x, y + w * 0.25, w * 0.42 * oo, w * 0.55 * oo, 0, 0, TAU);
          ctx.fillStyle = '#6B1E22'; ctx.fill(); ctx.strokeStyle = line; ctx.lineWidth = w * 0.22; ctx.stroke();
        } else if (sm < 0.5) {
          ctx.strokeStyle = line; ctx.lineWidth = w * 0.3;
          ctx.beginPath(); ctx.moveTo(x - w * 0.8, y); ctx.quadraticCurveTo(x, y + w * (0.8 + sm), x + w * 0.8, y); ctx.stroke();
        } else {
          var d = (sm - 0.5) / 0.5, hw = w * (0.85 + 0.25 * d), dh = w * (0.75 + 0.7 * d);
          ctx.beginPath(); ctx.moveTo(x - hw, y);
          ctx.quadraticCurveTo(x, y + w * 0.14, x + hw, y);
          ctx.bezierCurveTo(x + hw * 0.85, y + dh * 1.3, x - hw * 0.85, y + dh * 1.3, x - hw, y);
          ctx.closePath();
          ctx.fillStyle = '#6B1E22'; ctx.fill();
          ctx.save(); ctx.clip(); ctx.fillStyle = '#FF8496'; ctx.beginPath(); ctx.ellipse(x, y + dh * 1.02, hw * 0.62, dh * 0.45, 0, 0, TAU); ctx.fill(); ctx.restore();
          ctx.strokeStyle = line; ctx.lineWidth = w * 0.22; ctx.stroke();
        }
      }
      function face(x, y, k, F, line, blush) {
        ctx.fillStyle = blush || BLUSH; ctx.beginPath();
        ell(x - 0.178 * k, y + 0.062 * k, 0.056 * k, 0.031 * k, 0); ell(x + 0.178 * k, y + 0.062 * k, 0.056 * k, 0.031 * k, 0); ctx.fill();
        eyeK(x - 0.105 * k, y, 0.054 * k, 0.068 * k, F); eyeK(x + 0.105 * k, y, 0.054 * k, 0.068 * k, F);
        mouth(x, y + 0.088 * k, 0.046 * k, F.smile, line);
      }
      // a leaf pointing along canvas angle da; w = half-width (fraction of length); lw = outline width (current units)
      function leafPath(w) {
        ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-w * 0.35, -0.3, -w * 1.05, -0.55, -w * 0.75, -0.85);
        ctx.bezierCurveTo(-w * 0.45, -1.06, w * 0.45, -1.06, w * 0.75, -0.85);
        ctx.bezierCurveTo(w * 1.05, -0.55, w * 0.35, -0.3, 0, 0); ctx.closePath();
      }
      function leaf(x, y, da, len, w, lw) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(da + Math.PI / 2); ctx.scale(len, len);
        leafPath(w);
        ctx.lineWidth = 2 * lw / len; ctx.strokeStyle = L_LINE; ctx.stroke();
        ctx.fillStyle = leafG; ctx.fill();
        ctx.strokeStyle = 'rgba(215,255,175,.55)'; ctx.lineWidth = Math.min(0.06, 0.7 * lw / len);
        ctx.beginPath(); ctx.moveTo(0, -0.1); ctx.quadraticCurveTo(w * 0.12, -0.5, 0, -0.84); ctx.stroke();
        ctx.restore();
      }
      // an arm: a little stalk with a leaf for a hand (side = -1 left / +1 right)
      function arm(sx, sy, a, len, side) {
        var ex = sx + Math.cos(a) * len, ey = sy + Math.sin(a) * len;
        var bx = (sx + ex) / 2 + Math.sin(a) * len * 0.16 * side, by = (sy + ey) / 2 - Math.cos(a) * len * 0.16 * side;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(bx, by, ex, ey);
        ctx.strokeStyle = L_LINE; ctx.lineWidth = 0.064; ctx.stroke();
        ctx.strokeStyle = STALK; ctx.lineWidth = 0.032; ctx.stroke();
        var ha = Math.atan2(ey - by, ex - bx);
        leaf(ex - Math.cos(ha) * 0.012, ey - Math.sin(ha) * 0.012, ha, 0.17, 0.42, LW);
      }
      function arms(kind, A) {
        var q = SH[kind];
        arm(q[0], q[1], Math.PI - A.l, q[4], -1);
        arm(q[2], q[3], A.r, q[4], 1);
      }
      // one frond of a carrot top (stem + paired leaflets)
      function frond(x, y, da, len) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(da + Math.PI / 2); ctx.scale(len, len);
        ctx.strokeStyle = L_LINE; ctx.lineWidth = 0.14; ctx.beginPath(); ctx.moveTo(0, 0.05); ctx.quadraticCurveTo(0.04, -0.5, 0, -0.95); ctx.stroke();
        ctx.beginPath();
        for (var k = 0; k < 3; k++) {
          var u = 0.4 + k * 0.22, w = 0.21 - k * 0.035;
          ell(-0.1, -u, w, 0.085, 0.55); ell(0.1, -u, w, 0.085, -0.55);
        }
        ell(0, -0.98, 0.1, 0.17, 0);
        ctx.lineWidth = 2 * LW / len; ctx.strokeStyle = L_LINE; ctx.stroke();
        ctx.fillStyle = leafG; ctx.fill();
        ctx.strokeStyle = '#3E9944'; ctx.lineWidth = 0.06; ctx.beginPath(); ctx.moveTo(0, 0.02); ctx.quadraticCurveTo(0.04, -0.5, 0, -0.92); ctx.stroke();
        ctx.restore();
      }
      function tendril(x, y, k, dir) {
        ctx.save(); ctx.translate(x, y); ctx.scale(k * dir, k);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-0.1, -0.16, 0.04, -0.2); ctx.quadraticCurveTo(0.14, -0.2, 0.11, -0.12);
        ctx.quadraticCurveTo(0.08, -0.07, 0.04, -0.11);
        ctx.strokeStyle = L_LINE; ctx.lineWidth = 0.05; ctx.stroke(); ctx.strokeStyle = STALK; ctx.lineWidth = 0.022; ctx.stroke();
        ctx.restore();
      }

      // ─── the vegetables, each in its own units (origin on the soil under it, y up = negative) ───
      function drawCarrot(V) {
        var sw = V.sway;
        frond(-0.02, -0.8, -Math.PI / 2 - 0.55 + sw * 0.8, 0.4);
        frond(0.02, -0.8, -Math.PI / 2 + 0.55 + sw * 0.8, 0.4);
        frond(0, -0.83, -Math.PI / 2 + sw, 0.5);
        arms('carrot', V.A);
        ctx.beginPath();
        ctx.moveTo(-0.27, -0.72);
        ctx.bezierCurveTo(-0.29, -0.94, 0.29, -0.94, 0.27, -0.72);
        ctx.bezierCurveTo(0.26, -0.42, 0.11, -0.12, 0.018, 0.05);
        ctx.quadraticCurveTo(0, 0.08, -0.018, 0.05);
        ctx.bezierCurveTo(-0.11, -0.12, -0.26, -0.42, -0.27, -0.72);
        ctx.closePath();
        ctx.lineWidth = LW * 2; ctx.strokeStyle = C_LINE; ctx.stroke();
        ctx.fillStyle = carrotG; ctx.fill();
        ctx.save(); ctx.clip();
        ctx.fillStyle = carrotSh; ctx.fillRect(-0.4, -1, 0.8, 1.1);
        ctx.strokeStyle = 'rgba(176,64,8,.55)'; ctx.lineWidth = 0.02; ctx.beginPath();
        ctx.moveTo(-0.27, -0.36); ctx.quadraticCurveTo(-0.2, -0.33, -0.12, -0.36);
        ctx.moveTo(0.25, -0.27); ctx.quadraticCurveTo(0.18, -0.24, 0.1, -0.27);
        ctx.moveTo(-0.2, -0.18); ctx.quadraticCurveTo(-0.14, -0.15, -0.07, -0.18);
        ctx.moveTo(0.13, -0.1); ctx.quadraticCurveTo(0.09, -0.08, 0.04, -0.1);
        ctx.moveTo(0.3, -0.62); ctx.quadraticCurveTo(0.25, -0.59, 0.2, -0.62);
        ctx.moveTo(-0.3, -0.75); ctx.quadraticCurveTo(-0.25, -0.72, -0.2, -0.75);
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ell(-0.15, -0.72, 0.042, 0.085, 0.35); ctx.fill();
        ctx.beginPath(); ell(-0.19, -0.56, 0.02, 0.035, 0.3); ctx.fill();
        face(0, -0.58, 1, V.F, C_LINE);
      }
      function drawRadish(V) {
        var sw = V.sway;
        leaf(-0.04, -0.55, -Math.PI / 2 - 0.62 + sw * 0.8, 0.42, 0.36, LW);
        leaf(0.04, -0.55, -Math.PI / 2 + 0.62 + sw * 0.8, 0.42, 0.36, LW);
        leaf(0, -0.57, -Math.PI / 2 + sw, 0.5, 0.36, LW);
        arms('radish', V.A);
        // root tail curling on the soil
        ctx.beginPath(); ctx.moveTo(0.0, -0.02); ctx.quadraticCurveTo(0.05, 0.05, 0.13, 0.03); ctx.quadraticCurveTo(0.18, 0.01, 0.17, -0.03);
        ctx.strokeStyle = R_LINE; ctx.lineWidth = 0.05; ctx.stroke(); ctx.strokeStyle = '#FFE9F0'; ctx.lineWidth = 0.022; ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, -0.6);
        ctx.bezierCurveTo(0.2, -0.68, 0.36, -0.5, 0.34, -0.3);
        ctx.bezierCurveTo(0.32, -0.12, 0.15, -0.03, 0.03, 0.0);
        ctx.lineTo(-0.03, 0.0);
        ctx.bezierCurveTo(-0.15, -0.03, -0.32, -0.12, -0.34, -0.3);
        ctx.bezierCurveTo(-0.36, -0.5, -0.2, -0.68, 0, -0.6);
        ctx.closePath();
        ctx.lineWidth = LW * 2; ctx.strokeStyle = R_LINE; ctx.stroke();
        ctx.fillStyle = radishG; ctx.fill();
        ctx.save(); ctx.clip(); ctx.fillStyle = radishW; ctx.fillRect(-0.4, -0.3, 0.8, 0.35);
        ctx.strokeStyle = 'rgba(200,120,150,.45)'; ctx.lineWidth = 0.014; ctx.beginPath();
        ctx.moveTo(-0.2, -0.08); ctx.lineTo(-0.12, -0.08); ctx.moveTo(0.08, -0.05); ctx.lineTo(0.16, -0.06); ctx.stroke();
        ctx.restore();
        ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ell(-0.18, -0.44, 0.055, 0.085, 0.55); ctx.fill();
        ctx.beginPath(); ell(-0.25, -0.3, 0.02, 0.03, 0.4); ctx.fill();
        face(0, -0.33, 1.1, V.F, R_LINE);
      }
      function tomLeaf(x, y, da, len) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(da + Math.PI / 2); ctx.scale(len, len);
        ctx.beginPath();
        ell(0, -0.36, 0.17, 0.23, 0); ell(-0.17, -0.6, 0.14, 0.19, -0.5); ell(0.17, -0.62, 0.14, 0.19, 0.5); ell(0, -0.86, 0.13, 0.18, 0);
        ctx.lineWidth = 2 * LW / len; ctx.strokeStyle = L_LINE; ctx.stroke(); ctx.fillStyle = leafG; ctx.fill();
        ctx.strokeStyle = 'rgba(215,255,175,.5)'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(0, -0.15); ctx.lineTo(0, -0.85); ctx.stroke();
        ctx.restore();
      }
      function drawTomato(V) {
        var sw = V.sway;
        // the vine: up from the soil on the left, over the top, holding the tomato
        ctx.beginPath(); ctx.moveTo(-0.24, 0.04); ctx.bezierCurveTo(-0.46, -0.35, -0.4, -0.86, -0.1, -0.88); ctx.quadraticCurveTo(0.0, -0.88, 0.0, -0.72);
        ctx.strokeStyle = L_LINE; ctx.lineWidth = 0.085; ctx.stroke(); ctx.strokeStyle = STALK; ctx.lineWidth = 0.042; ctx.stroke();
        tomLeaf(-0.4, -0.45, Math.PI + 0.55 + sw, 0.3);
        tomLeaf(-0.3, -0.8, -Math.PI / 2 - 0.55 + sw, 0.27);
        tendril(-0.12, -0.9, 0.9, 1);
        arms('tomato', V.A);
        ctx.beginPath();
        ctx.moveTo(0, -0.64);
        ctx.bezierCurveTo(0.12, -0.72, 0.4, -0.66, 0.4, -0.37);
        ctx.bezierCurveTo(0.4, -0.09, 0.2, 0.0, 0, 0.0);
        ctx.bezierCurveTo(-0.2, 0.0, -0.4, -0.09, -0.4, -0.37);
        ctx.bezierCurveTo(-0.4, -0.66, -0.12, -0.72, 0, -0.64);
        ctx.closePath();
        ctx.lineWidth = LW * 2; ctx.strokeStyle = T_LINE; ctx.stroke();
        ctx.fillStyle = tomatoG; ctx.fill();
        ctx.save(); ctx.clip();
        ctx.strokeStyle = 'rgba(140,10,10,.25)'; ctx.lineWidth = 0.02; ctx.beginPath();
        ctx.moveTo(-0.05, -0.64); ctx.quadraticCurveTo(-0.3, -0.55, -0.32, -0.3);
        ctx.moveTo(0.05, -0.64); ctx.quadraticCurveTo(0.3, -0.55, 0.32, -0.3); ctx.stroke();
        ctx.fillStyle = 'rgba(120,0,10,.18)'; ctx.beginPath(); ell(0.05, -0.02, 0.36, 0.12, 0); ctx.fill();
        ctx.restore();
        ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ell(-0.22, -0.5, 0.075, 0.042, -0.65); ctx.fill();
        ctx.beginPath(); ell(-0.3, -0.38, 0.022, 0.022, 0); ctx.fill();
        // star-shaped calyx
        ctx.save(); ctx.translate(0, -0.655);
        ctx.beginPath();
        [[0.3, 0.18], [Math.PI - 0.3, 0.18], [-0.45, 0.14], [-Math.PI + 0.45, 0.14], [-Math.PI / 2, 0.1]].forEach(function (q) {
          var a = q[0], l = q[1], c = Math.cos(a), sn = Math.sin(a), px = -sn, py = c;
          ctx.moveTo(px * 0.035, py * 0.035);
          ctx.quadraticCurveTo(c * l * 0.5 + px * 0.04, sn * l * 0.5 + py * 0.04, c * l, sn * l);
          ctx.quadraticCurveTo(c * l * 0.5 - px * 0.04, sn * l * 0.5 - py * 0.04, -px * 0.035, -py * 0.035);
          ctx.closePath();
        });
        circ(0, 0, 0.05);
        ctx.lineWidth = LW * 1.6; ctx.strokeStyle = L_LINE; ctx.stroke(); ctx.fillStyle = '#4BAE4E'; ctx.fill();
        ctx.restore();
        face(0, -0.33, 1.16, V.F, T_LINE, BLUSH_R);
      }
      function pea(x, y, r, sq, F) {
        ctx.save(); ctx.translate(x, y + r); ctx.scale(r * (1 + sq), r * (1 - sq)); ctx.translate(0, -1);
        ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU);
        ctx.lineWidth = LW * 2 / r; ctx.strokeStyle = L_LINE; ctx.stroke(); ctx.fillStyle = peaG; ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ell(-0.45, -0.5, 0.2, 0.13, -0.6); ctx.fill();
        face(0, -0.06, 3.7, F, L_LINE);
        ctx.restore();
      }
      var PL = 1.15;
      function drawPea(V) {
        // stem up to the pod's end, with a curly tendril
        ctx.beginPath(); ctx.moveTo(0, 0.04); ctx.bezierCurveTo(0.02, -0.2, -0.22, -0.42, -0.47, -0.56);
        ctx.strokeStyle = L_LINE; ctx.lineWidth = 0.085; ctx.stroke(); ctx.strokeStyle = STALK; ctx.lineWidth = 0.042; ctx.stroke();
        tendril(-0.5, -0.62, 1.1, -1);
        arms('pea', V.A);
        ctx.save(); ctx.translate(-0.48, -0.57); ctx.rotate(-0.06 + V.rattle);
        var op = V.open;
        if (op > 0.02) {
          ctx.beginPath(); ctx.moveTo(0.05, 0.012); ctx.quadraticCurveTo(PL * 0.5, -0.11, PL - 0.05, -0.004); ctx.quadraticCurveTo(PL * 0.5, 0.05, 0.05, 0.012);
          ctx.fillStyle = podIn; ctx.fill();
          for (var j = 0; j < 3; j++) if (V.peas[j].vis) pea(0.37 + j * 0.27, -0.005 - 0.085 - V.peas[j].y, 0.16, V.peas[j].sq, V.peas[j].F);
        }
        // lower shell (in front of the peas)
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(PL * 0.5, 0.045, PL, -0.01);
        ctx.bezierCurveTo(PL * 0.86, 0.2, PL * 0.22, 0.24, 0, 0); ctx.closePath();
        ctx.lineWidth = LW * 2; ctx.strokeStyle = L_LINE; ctx.stroke(); ctx.fillStyle = podG; ctx.fill();
        ctx.strokeStyle = 'rgba(230,255,200,.45)'; ctx.lineWidth = 0.022;
        ctx.beginPath(); ctx.moveTo(0.12, 0.06); ctx.quadraticCurveTo(PL * 0.5, 0.13, PL - 0.12, 0.05); ctx.stroke();
        // lid: hinged at the stem end, pops open
        ctx.save(); ctx.rotate(-0.74 * op);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(PL * 0.5, 0.045, PL, -0.01);
        ctx.bezierCurveTo(PL * 0.84, -0.2, PL * 0.2, -0.22, 0, 0); ctx.closePath();
        ctx.lineWidth = LW * 2; ctx.strokeStyle = L_LINE; ctx.stroke(); ctx.fillStyle = podG; ctx.fill();
        ctx.save(); ctx.clip();
        ctx.fillStyle = 'rgba(255,255,255,' + (0.16 * (1 - op)).toFixed(3) + ')';
        ctx.beginPath(); circ(0.3, -0.06, 0.1); circ(0.575, -0.07, 0.1); circ(0.85, -0.05, 0.09); ctx.fill();
        if (op > 0.02) { ctx.fillStyle = hexA('#E8FFC8', op); ctx.beginPath(); ctx.moveTo(0.04, 0.0); ctx.quadraticCurveTo(PL * 0.5, 0.045, PL - 0.04, -0.01); ctx.quadraticCurveTo(PL * 0.5, -0.03, 0.04, 0.0); ctx.fill(); }
        ctx.restore();
        ctx.strokeStyle = 'rgba(240,255,215,.6)'; ctx.lineWidth = 0.024;
        ctx.beginPath(); ctx.moveTo(0.16, -0.09); ctx.quadraticCurveTo(PL * 0.45, -0.16, PL * 0.72, -0.12); ctx.stroke();
        ctx.restore();
        // little calyx at the stem end
        ctx.beginPath();
        [Math.PI - 0.7, Math.PI, Math.PI + 0.7].forEach(function (a) { ell(Math.cos(a) * 0.05, Math.sin(a) * 0.05, 0.075, 0.03, a); });
        ctx.lineWidth = LW * 1.6; ctx.strokeStyle = L_LINE; ctx.stroke(); ctx.fillStyle = '#4BAE4E'; ctx.fill();
        ctx.restore();
      }
      // the giant strawberry (super). V.ripe 0..1 (green → red), V.faceA, V.F, V.A, V.armsK
      var SEEDS = (function () {
        var out = [];
        for (var r = 0; r < 9; r++) for (var c = -4; c <= 4; c++) {
          var x = c * 0.15 + (r % 2 ? 0.075 : 0), y = -1.17 + r * 0.13;
          if (Math.abs(x) < 0.4 && y > -0.98 && y < -0.42) continue;
          out.push([x, y]);
        }
        return out;
      })();
      function strawPath() {
        ctx.beginPath();
        ctx.moveTo(0, -1.3);
        ctx.bezierCurveTo(0.35, -1.42, 0.62, -1.25, 0.58, -0.92);
        ctx.bezierCurveTo(0.55, -0.5, 0.25, -0.06, 0, 0);
        ctx.bezierCurveTo(-0.25, -0.06, -0.55, -0.5, -0.58, -0.92);
        ctx.bezierCurveTo(-0.62, -1.25, -0.35, -1.42, 0, -1.3);
        ctx.closePath();
      }
      function drawStraw(V) {
        if (V.armsK > 0) {
          ctx.save(); ctx.translate(0, -0.62); ctx.scale(V.armsK, V.armsK); ctx.translate(0, 0.62);
          arms('straw', V.A); ctx.restore();
        }
        strawPath();
        ctx.lineWidth = LW * 2; ctx.strokeStyle = mixHex('#1E5A2A', S_LINE, V.ripe); ctx.stroke();
        if (V.ripe < 1) { ctx.fillStyle = strawGr; ctx.fill(); }
        if (V.ripe > 0) { ctx.globalAlpha = V.ripe; ctx.fillStyle = strawG; ctx.fill(); ctx.globalAlpha = 1; }
        ctx.save(); ctx.clip();
        var i, q;
        ctx.fillStyle = 'rgba(110,10,20,' + (0.22 * V.ripe).toFixed(3) + ')';
        ctx.beginPath(); for (i = 0; i < SEEDS.length; i++) { q = SEEDS[i]; ell(q[0], q[1] + 0.025, 0.03, 0.022, 0); } ctx.fill();
        ctx.fillStyle = mixHex('#E8F7A0', '#FFE27A', V.ripe);
        ctx.beginPath(); for (i = 0; i < SEEDS.length; i++) { q = SEEDS[i]; ell(q[0], q[1], 0.019, 0.03, q[0] * 0.5); } ctx.fill();
        ctx.fillStyle = 'rgba(80,0,10,.16)'; ctx.beginPath(); ell(0.12, -0.12, 0.5, 0.22, -0.3); ctx.fill();
        ctx.restore();
        ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ell(-0.33, -1.02, 0.1, 0.055, -0.7); ctx.fill();
        ctx.beginPath(); ell(-0.43, -0.86, 0.03, 0.03, 0); ctx.fill();
        // leafy crown + stem
        ctx.beginPath(); ctx.moveTo(0, -1.3); ctx.quadraticCurveTo(0.02, -1.45, 0.08, -1.53);
        ctx.strokeStyle = L_LINE; ctx.lineWidth = 0.09; ctx.stroke(); ctx.strokeStyle = STALK; ctx.lineWidth = 0.045; ctx.stroke();
        ctx.save(); ctx.translate(0, -1.3); ctx.rotate(V.sway * 0.5);
        ctx.beginPath();
        [-2.75, -2.25, -1.85, -1.29, -0.9, -0.4, 0.1, 3.04].forEach(function (a, k) {
          var l = k % 2 ? 0.3 : 0.25, c = Math.cos(a), sn = Math.sin(a), px = -sn, py = c;
          ctx.moveTo(px * 0.06, py * 0.06);
          ctx.quadraticCurveTo(c * l * 0.5 + px * 0.07, sn * l * 0.5 + py * 0.07, c * l, sn * l + 0.03);
          ctx.quadraticCurveTo(c * l * 0.5 - px * 0.07, sn * l * 0.5 - py * 0.07, -px * 0.06, -py * 0.06);
          ctx.closePath();
        });
        circ(0, 0, 0.08);
        ctx.lineWidth = LW * 2; ctx.strokeStyle = L_LINE; ctx.stroke(); ctx.fillStyle = '#57B653'; ctx.fill();
        ctx.restore();
        if (V.faceA > 0) { ctx.globalAlpha = V.faceA; face(0, -0.74, 1.95, V.F, S_LINE, BLUSH_R); ctx.globalAlpha = 1; }
      }
      // the strawberry plant before the fruit: two big leaves, a stem, a white flower
      function drawStrawPlant(k, fl, petalsOff, t) {
        if (k <= 0) return;
        ctx.save(); ctx.scale(k, k);
        tomLeaf(-0.05, 0, Math.PI + 0.45, 0.42); tomLeaf(0.05, 0, -0.45, 0.42);
        if (fl > 0) {
          var h = 0.42 * fl;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(0.05, -h * 0.5, 0, -h);
          ctx.strokeStyle = L_LINE; ctx.lineWidth = 0.07; ctx.stroke(); ctx.strokeStyle = STALK; ctx.lineWidth = 0.034; ctx.stroke();
          var pk = easeOutBack(clamp01(fl * 1.3 - 0.3));
          for (var j = 0; j < 5; j++) {
            var a = -Math.PI / 2 + j * TAU / 5, dx = 0, dy = 0, al = 1;
            if (petalsOff > 0) { dx = Math.cos(a) * petalsOff * 0.5 + Math.sin(j * 2.1) * 0.1 * petalsOff; dy = petalsOff * petalsOff * 0.6 - 0.2 * petalsOff; al = 1 - petalsOff; }
            if (al <= 0 || pk <= 0) continue;
            ctx.globalAlpha = al;
            ctx.beginPath(); ctx.ellipse(Math.cos(a) * 0.1 * pk + dx, -h + Math.sin(a) * 0.1 * pk + dy, 0.085 * pk, 0.07 * pk, a, 0, TAU);
            ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 0.02; ctx.strokeStyle = 'rgba(150,120,170,.8)'; ctx.stroke();
          }
          ctx.globalAlpha = 1;
          if (petalsOff < 1 && pk > 0) { ctx.fillStyle = '#FFD84E'; ctx.beginPath(); ctx.arc(0, -h, 0.05 * pk, 0, TAU); ctx.fill(); }
        }
        ctx.restore();
      }
      // the watering can (can units; origin = body centre)
      function drawCan(x, y, tilt, F) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); var k = CS * s; ctx.scale(k, k);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        // handle
        ctx.beginPath(); ctx.moveTo(-0.29, -0.27); ctx.bezierCurveTo(-0.3, -0.72, 0.26, -0.72, 0.24, -0.27);
        ctx.strokeStyle = canLine; ctx.lineWidth = 0.15; ctx.stroke(); ctx.strokeStyle = canBase; ctx.lineWidth = 0.085; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 0.028;
        ctx.beginPath(); ctx.moveTo(-0.22, -0.48); ctx.bezierCurveTo(-0.17, -0.62, 0.05, -0.65, 0.12, -0.58); ctx.stroke();
        // spout + rose
        ctx.beginPath(); ctx.moveTo(0.3, 0.12); ctx.lineTo(0.75, -0.16); ctx.lineTo(0.79, -0.07); ctx.lineTo(0.36, 0.28); ctx.closePath();
        ctx.lineWidth = 0.05; ctx.strokeStyle = canLine; ctx.stroke(); ctx.fillStyle = canBase; ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 0.022; ctx.beginPath(); ctx.moveTo(0.36, 0.16); ctx.lineTo(0.73, -0.12); ctx.stroke();
        ctx.save(); ctx.translate(0.77, -0.115); ctx.rotate(SPOUT_A);
        ctx.beginPath(); ctx.moveTo(0, -0.045); ctx.lineTo(0.1, -0.12); ctx.lineTo(0.1, 0.12); ctx.lineTo(0, 0.045); ctx.closePath();
        ctx.lineWidth = 0.045; ctx.strokeStyle = canLine; ctx.stroke(); ctx.fillStyle = mixHex(accent, '#FFFFFF', 0.2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(0.1, 0, 0.035, 0.12, 0, 0, TAU); ctx.fillStyle = mixHex(accent, '#FFFFFF', 0.55); ctx.fill(); ctx.stroke();
        ctx.fillStyle = hexA(mixHex(accent, '#3A2000', 0.6), 0.8);
        ctx.beginPath(); circ(0.1, -0.06, 0.011); circ(0.1, 0, 0.011); circ(0.1, 0.06, 0.011); circ(0.095, -0.03, 0.009); circ(0.095, 0.03, 0.009); ctx.fill();
        ctx.restore();
        // body
        ctx.beginPath();
        ctx.moveTo(-0.28, -0.3); ctx.lineTo(0.28, -0.3); ctx.quadraticCurveTo(0.34, -0.3, 0.345, -0.24);
        ctx.lineTo(0.42, 0.26); ctx.quadraticCurveTo(0.43, 0.34, 0.35, 0.34); ctx.lineTo(-0.35, 0.34);
        ctx.quadraticCurveTo(-0.43, 0.34, -0.42, 0.26); ctx.lineTo(-0.345, -0.24); ctx.quadraticCurveTo(-0.34, -0.3, -0.28, -0.3); ctx.closePath();
        ctx.lineWidth = 0.05; ctx.strokeStyle = canLine; ctx.stroke(); ctx.fillStyle = canG; ctx.fill();
        ctx.save(); ctx.clip();
        ctx.fillStyle = 'rgba(255,255,255,.26)'; ctx.beginPath();
        [[-0.3, -0.16], [0.3, -0.12], [-0.33, 0.12], [0.33, 0.16], [0.02, -0.21], [-0.16, 0.24], [0.17, 0.25]].forEach(function (q) { circ(q[0], q[1], 0.04); });
        ctx.fill();
        ctx.fillStyle = mixHex(accent, '#FFFFFF', 0.15); ctx.fillRect(-0.5, 0.27, 1, 0.08);
        ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(-0.5, 0.27, 1, 0.018);
        ctx.restore();
        ctx.beginPath(); ctx.ellipse(0, -0.3, 0.28, 0.05, 0, 0, TAU); ctx.fillStyle = mixHex(primary, '#14062A', 0.7); ctx.fill();
        ctx.lineWidth = 0.035; ctx.strokeStyle = canLine; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 0.02; ctx.beginPath(); ctx.ellipse(0, -0.3, 0.26, 0.038, 0, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ell(-0.27, -0.05, 0.03, 0.16, 0.08); ctx.fill();
        face(-0.03, 0.02, 1.25, F, canLine);
        ctx.restore();
      }
      // a little seedling (type 0: two leaves, 1: three leaves, 2: with a bud) — k = height in px
      function seedling(x, y, k, type, sw, col) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(sw); ctx.scale(k, k);
        ctx.beginPath(); ctx.moveTo(0, 0.05); ctx.quadraticCurveTo(0.08, -0.45, 0, -0.75);
        ctx.strokeStyle = L_LINE; ctx.lineWidth = 0.17; ctx.stroke(); ctx.strokeStyle = STALK; ctx.lineWidth = 0.08; ctx.stroke();
        leaf(0, -0.72, -Math.PI / 2 - 1.0, 0.5, 0.5, 0.06);
        leaf(0, -0.72, -Math.PI / 2 + 1.0, 0.5, 0.5, 0.06);
        if (type === 1) leaf(0, -0.74, -Math.PI / 2, 0.42, 0.5, 0.06);
        if (type === 2) {
          ctx.beginPath(); ctx.ellipse(0, -0.9, 0.13, 0.18, 0, 0, TAU);
          ctx.fillStyle = mixHex(col, '#FFFFFF', 0.25); ctx.fill(); ctx.lineWidth = 0.06; ctx.strokeStyle = mixHex(col, '#1A0A2A', 0.6); ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.ellipse(-0.04, -0.95, 0.04, 0.07, 0, 0, TAU); ctx.fill();
        }
        ctx.restore();
      }

      // ─── motion ───
      var CQ = { x: 0, y: 0, tilt: 0 }, RQ = [0, 0], H1 = [0, 0], H2 = [0, 0];
      function canAt(t, o) {
        var x = landX(t) - FLY.dx, y = CAN_Y, tilt = REST_TILT;
        var qw = prog(t, T.wake);
        y -= 0.12 * Math.sin(Math.PI * qw);
        tilt += 0.16 * Math.sin(qw * TAU * 2) * (1 - qw);
        var qt = easeInOut(prog(t, T.tip)), qu = easeInOut(prog(t, T.untip));
        tilt += (POUR + 0.035 * Math.sin(t * 0.013) - REST_TILT) * qt * (1 - qu);
        y -= 0.1 * qu - 0.03 * Math.sin(t * 0.0032);
        if (T.toRb) {
          var qr = easeInOut(prog(t, T.toRb));
          x = lerp(x, RB_C[0], qr); y = lerp(y, RB_C[1], qr) - 0.3 * Math.sin(Math.PI * qr);
          tilt = lerp(tilt, RB.tilt + 0.03 * Math.sin(t * 0.004), easeInOut(prog(t, T.rbTilt)));
        }
        o.x = x; o.y = y; o.tilt = tilt; return o;
      }
      var PS = { y: 0, sx: 1, sy: 1, vis: false, clip: false };
      // out of the soil: rise with a stretch, hang, drop, land with a squash that wobbles out
      function popState(t, tp) {
        var q = (t - tp) / D_POP;
        PS.vis = q > 0; PS.clip = q < 0.5;
        if (q <= 0) { PS.y = 1.2; PS.sx = PS.sy = 1; }
        else if (q < 0.42) { PS.y = lerp(1.15, -0.3, easeOut(q / 0.42)); PS.sx = 0.9; PS.sy = 1.14; }
        else if (q < 0.62) { var e2 = (q - 0.42) / 0.2; PS.y = lerp(-0.3, 0, e2 * e2); PS.sx = lerp(0.9, 0.95, e2); PS.sy = lerp(1.14, 1.08, e2); }
        else { var tl = (t - tp - 0.62 * D_POP) / 1000, sq = 0.22 * Math.exp(-7 * tl) * Math.cos(TAU * 2.8 * tl); PS.y = 0; PS.sx = 1 + sq; PS.sy = 1 - sq; }
      }
      function blinkAt(t, at) { var q = (t - at) / 190; return q > 0 && q < 1 ? Math.abs(Math.cos(q * Math.PI)) : 1; }
      function mkF() { return { open: 1, happy: false, smile: 0.3 }; }
      var VP = [], PH = [0.3, 2.1, 4.0, 5.3];
      for (i = 0; i < 4; i++)
        VP.push({ x: 0, y: 0, k: 1, sx: 1, sy: 1, rot: 0, clip: false, sway: 0, d: 0, vis: false, ring: 0, A: { l: 0.85, r: 0.85 }, F: mkF(), open: 0, rattle: 0,
                  peas: [0, 1, 2].map(function () { return { vis: false, y: 0, sq: 0, F: mkF() }; }) });
      function vegPose(i, t) {
        var V = VP[i];
        popState(t, popT[i]);
        V.vis = PS.vis;
        if (!V.vis) return V;
        var lt = landT[i], ph = PH[i], j;
        var settle = clamp01((t - lt - 80) / 260);
        V.x = X(ROW[i]); V.y = Y(PS.y * VS); V.k = VS * SZ[i] * s; V.sx = PS.sx; V.sy = PS.sy; V.clip = PS.clip; V.d = 0; V.ring = 0;
        V.rot = 0.06 * Math.sin(t * 0.0085 + ph) * settle;
        V.sway = 0.08 * Math.sin(t * 0.006 + ph) + (t > lt ? 0.32 * Math.exp(-(t - lt) / 260) * Math.sin((t - lt) * 0.035) : 0);
        var up = -1.15, rest = 0.85, al, ar;
        if (t < lt) { al = ar = lerp(rest, up, smooth((t - popT[i]) / (0.35 * D_POP))); }
        else {
          var bk = lerp(up, rest, smooth((t - lt) / 170));
          ar = bk + 0.1 * Math.sin(t * 0.008 + ph) * settle;
          al = WAVE[i] ? lerp(bk, -0.95 + 0.42 * Math.sin((t - lt) * 0.016 + ph), settle) : ar;
        }
        if (i === 3) { al = ar = lerp(al, 0.45 + 0.25 * Math.sin(t * 0.014 + ph), settle); }
        V.F.open = Math.min(blinkAt(t, ms(T.blink[i * 2])), blinkAt(t, ms(T.blink[i * 2 + 1])));
        V.F.smile = t < lt ? -1 : lerp(0.3, 0.9, smooth((t - lt) / 260));
        V.F.happy = !!T.happy && t > ms(T.happy[0]) + i * 60 && t < ms(T.happy[1]) + i * 60;
        // normal: everyone cheers with both arms up and little hops
        if (T.cheer && i < 3) {
          var c = smooth(prog(t, T.cheer));
          if (c > 0) {
            al = lerp(al, -1.3 + 0.18 * Math.sin(t * 0.02 + ph), c); ar = lerp(ar, -1.3 + 0.18 * Math.sin(t * 0.02 + ph + 1.6), c);
            var hp = Math.max(0, Math.sin((t - ms(T.cheer[0])) * 0.0125 - i * 0.9));
            V.y -= 0.07 * s * hp * hp * c; V.F.smile = lerp(V.F.smile, 1, c);
          }
        }
        // the pea pod: rattles, pops open, three peas pop up one by one
        if (i === 3) {
          var rq = prog(t, T.rattle);
          V.rattle = rq > 0 && rq < 1 ? 0.05 * Math.sin(rq * TAU * 5) : 0;
          var oq = (t - tOpen) / 240;
          V.open = oq <= 0 ? 0 : easeOutBack(clamp01(oq));
          for (j = 0; j < 3; j++) {
            var P = V.peas[j], pq = (t - peaT[j]) / 260;
            P.vis = pq > 0;
            if (!P.vis) continue;
            if (pq < 1) { P.y = lerp(-0.16, 0, easeOutBack(pq)); P.sq = 0; }
            else {
              var tl2 = (t - peaT[j] - 260) / 1000;
              P.sq = 0.16 * Math.exp(-8 * tl2) * Math.cos(TAU * 3 * tl2);
              P.y = 0.035 * Math.max(0, Math.sin((t - peaT[j]) * 0.011 + j * 1.3)) * (T.cheer ? 1 + 1.5 * smooth(prog(t, T.cheer)) : 1);
            }
            P.F.open = blinkAt(t, peaT[j] + 700 + j * 120);
            P.F.happy = V.F.happy && j !== 1;
            P.F.smile = pq < 0.5 ? -1 : 0.9;
          }
        }
        // super: hop into the ring around the strawberry and dance round it
        if (T.ring) {
          var r0 = T.ring[0] + i * 0.012, rq2 = smooth(prog(t, [r0, r0 + 0.065]));
          if (rq2 > 0) {
            var ph = THETA0[i] + Math.PI * 0.5 * easeInOut(prog(t, T.dance)), th = ph + 0.4 * Math.cos(ph); // slow in front, quick behind
            var dn = smooth(prog(t, [T.dance[0] - 0.02, T.dance[0] + 0.04])) * (1 - smooth(prog(t, [0.92, 0.97])));
            var beat = (t - ms(T.dance[0])) / 290 + i * 0.5, hop = Math.abs(Math.sin(Math.PI * beat));
            var xu = lerp(ROW[i], STRAW_X + RX * Math.cos(th), rq2);
            var yu = RY * Math.sin(th) * rq2 - 0.28 * Math.sin(Math.PI * rq2) - 0.09 * hop * dn;
            V.x = X(xu); V.y = Y(yu); V.k = lerp(VS, 0.8 + 0.08 * Math.sin(th), rq2) * SZ[i] * s; V.d = Math.sin(th) * rq2; V.ring = rq2;
            var sq2 = 0.09 * Math.pow(1 - hop, 3) * dn;
            V.sx = 1 + sq2; V.sy = 1 - sq2; V.clip = false;
            V.rot = lerp(V.rot, 0.08 * Math.sin(beat * Math.PI) * dn, rq2);
            var hold = 0.3 + 0.08 * Math.sin(t * 0.01 + ph);
            al = lerp(al, rq2 < 1 ? -1.1 : hold, rq2); ar = lerp(ar, rq2 < 1 ? -1.1 : hold, rq2);
            if (rq2 >= 1) { var hq = smooth(prog(t, [T.ring[1], T.ring[1] + 0.03])); al = lerp(-1.1, hold, hq); ar = lerp(-1.1, hold, hq); }
            V.F.smile = lerp(V.F.smile, 1, rq2);
          }
        }
        V.A.l = al; V.A.r = ar;
        return V;
      }
      function drawVeg(i) {
        var V = VP[i];
        ctx.save();
        if (V.clip) { ctx.beginPath(); ctx.rect(-10, -10, W + 20, Y(0.02) + 10); ctx.clip(); }
        ctx.translate(V.x, V.y); ctx.rotate(V.rot); ctx.scale(V.k * V.sx, V.k * V.sy);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        if (i === 0) drawCarrot(V); else if (i === 1) drawRadish(V); else if (i === 2) drawTomato(V); else drawPea(V);
        ctx.restore();
      }
      function soilLip(i) {
        var x = X(ROW[i]), y = Y(0.03);
        ctx.fillStyle = '#4C301C'; ctx.beginPath(); ctx.ellipse(x, y, 0.16 * s, 0.045 * s, 0, Math.PI, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(200,150,105,.4)'; ctx.lineWidth = 0.014 * s; ctx.beginPath(); ctx.ellipse(x, y, 0.15 * s, 0.04 * s, 0, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
        ctx.fillStyle = '#5E3D24'; ctx.beginPath(); circ(x - 0.12 * s, y + 0.005 * s, 0.022 * s); circ(x + 0.1 * s, y + 0.008 * s, 0.018 * s); circ(x + 0.03 * s, y + 0.012 * s, 0.015 * s); ctx.fill();
      }
      // hand position in screen space (for the leafy garland the dancers hold)
      function handW(V, kind, side, out) {
        var q = SH[kind], a = side < 0 ? Math.PI - V.A.l : V.A.r, L = q[4] + 0.1;
        var lx = ((side < 0 ? q[0] : q[2]) + Math.cos(a) * L) * V.k * V.sx, ly = ((side < 0 ? q[1] : q[3]) + Math.sin(a) * L) * V.k * V.sy;
        var c = Math.cos(V.rot), sn = Math.sin(V.rot);
        out[0] = V.x + lx * c - ly * sn; out[1] = V.y + lx * sn + ly * c; return out;
      }
      var GP = [[1, 2], [2, 3], [3, 0], [0, 1]];
      function garland(g, p) {
        var a = GP[g][0], b = GP[g][1], A = VP[a], B = VP[b], k;
        var wa = smooth(0.5 + (B.x - A.x) / (0.6 * s)), wb = smooth(0.5 + (A.x - B.x) / (0.6 * s));
        handW(A, KIND[a], -1, H1); handW(A, KIND[a], 1, H2);
        var ax = lerp(H1[0], H2[0], wa), ay = lerp(H1[1], H2[1], wa);
        handW(B, KIND[b], -1, H1); handW(B, KIND[b], 1, H2);
        var bx = lerp(H1[0], H2[0], wb), by = lerp(H1[1], H2[1], wb);
        var dl = Math.sqrt((bx - ax) * (bx - ax) + (by - ay) * (by - ay));
        var mx = (ax + bx) / 2, my = (ay + by) / 2 + 0.06 * s + 0.16 * dl;
        var N = 18, n = Math.max(1, Math.round(N * p));
        ctx.beginPath();
        for (k = 0; k <= n; k++) {
          var u = k / N, m = 1 - u, px = m * m * ax + 2 * u * m * mx + u * u * bx, py = m * m * ay + 2 * u * m * my + u * u * by;
          if (k) ctx.lineTo(px, py); else ctx.moveTo(px, py);
        }
        ctx.strokeStyle = L_LINE; ctx.lineWidth = 0.034 * s; ctx.stroke();
        ctx.strokeStyle = STALK; ctx.lineWidth = 0.016 * s; ctx.stroke();
        var NL = Math.max(3, Math.round(dl / (0.12 * s)));
        for (k = 1; k < NL; k++) {
          var uu = k / NL;
          if (uu > p) break;
          var m2 = 1 - uu, lx = m2 * m2 * ax + 2 * uu * m2 * mx + uu * uu * bx, ly = m2 * m2 * ay + 2 * uu * m2 * my + uu * uu * by;
          var tx = 2 * m2 * (mx - ax) + 2 * uu * (bx - mx), ty = 2 * m2 * (my - ay) + 2 * uu * (by - my), ta = Math.atan2(ty, tx);
          if (k % 3 === 2) smallFlower(ctx, lx, ly, 0.05 * s, BUDS[(k + g) % 4], k + g);
          else leaf(lx, ly, ta + (k % 2 ? -1 : 1) * 1.0, 0.1 * s, 0.45, 0.011 * s);
        }
      }
      // the strawberry: plant → flower → fruit that swells into a giant smiling strawberry
      var SV = { sway: 0, ripe: 0, faceA: 0, armsK: 0, A: { l: 0, r: 0 }, F: mkF() };
      function strawDraw(t) {
        var ts = ms(T.Wc) - 40, kq = (t - ts) / 260;
        if (kq <= 0) return;
        var fl = prog(t, T.sFlower), fr = prog(t, T.sFruit), petalsOff = clamp01((t - ms(T.sFruit[0])) / 380);
        var bx = X(STRAW_X), by = Y(STRAW_Y);
        var dn = T.dance ? smooth(prog(t, [T.dance[0] - 0.02, T.dance[0] + 0.04])) * (1 - smooth(prog(t, [0.92, 0.97]))) : 0;
        var beat = (t - ms(T.dance[0])) / 290;
        ctx.save(); ctx.translate(bx, by); ctx.scale(s, s);
        drawStrawPlant(easeOutBack(clamp01(kq)) * 0.95, fl, petalsOff, t);
        ctx.restore();
        if (fr <= 0) return;
        var g = easeOutBack(fr), tl = (t - ms(T.sFruit[1])) / 1000, sq;
        sq = tl > 0 ? 0.13 * Math.exp(-6 * tl) * Math.cos(TAU * 2.4 * tl) : -0.08 * Math.sin(Math.PI * fr);
        sq += 0.05 * Math.pow(1 - Math.abs(Math.sin(Math.PI * beat)), 3) * dn;
        SV.ripe = smooth((fr - 0.08) / 0.5); SV.sway = 0.1 * Math.sin(t * 0.005);
        SV.faceA = clamp01((fr - 0.55) / 0.3);
        var te = ms(T.sEyes);
        SV.F.open = t < te ? 0 : Math.min(clamp01((t - te) / 120), blinkAt(t, ms(T.sBlink)));
        SV.F.smile = t < te ? 0.15 : lerp(0.3, 1, smooth((t - te) / 300));
        SV.F.happy = t > ms(T.happy[0]) - 0.02 * dur && t < ms(T.happy[1]) - 0.02 * dur;
        SV.armsK = easeOutBack(clamp01((t - te - 80) / 300));
        SV.A.l = -1.15 + 0.3 * Math.sin(t * 0.012); SV.A.r = -1.15 + 0.3 * Math.sin(t * 0.012 + 2);
        ctx.save(); ctx.translate(bx, by); ctx.rotate(0.04 * Math.sin(t * 0.006) + 0.05 * Math.sin(beat * Math.PI) * dn);
        ctx.scale(1.25 * s * g * (1 + sq), 1.25 * s * g * (1 - sq));
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        drawStraw(SV);
        ctx.restore();
      }
      var RBX = new Float64Array(49), RBY = new Float64Array(49), RNX = new Float64Array(49), RNY = new Float64Array(49), RBW = new Float64Array(49);
      function bez(u, p0, c, p2) { var m = 1 - u; return m * m * p0 + 2 * u * m * c + u * u * p2; }
      function drawRainbow(t) {
        var rv = easeInOut(prog(t, T.rainbow));
        if (rv <= 0) return;
        canAt(t, CQ); roseAt(CQ.tilt, RQ);
        var p0x = CQ.x + RQ[0], p0y = CQ.y + RQ[1], cx2 = RB.C[0], cy2 = RB.C[1], p2x = RB.P2[0], p2y = RB.P2[1];
        var N = 48, n = Math.max(2, Math.ceil(N * rv)), k, j, bw = 0.055 * s;
        for (k = 0; k <= n; k++) {
          var u = Math.min(rv, k / N), m = 1 - u;
          var tx = 2 * m * (cx2 - p0x) + 2 * u * (p2x - cx2), ty = 2 * m * (cy2 - p0y) + 2 * u * (p2y - cy2), tl = Math.sqrt(tx * tx + ty * ty) || 1;
          RBX[k] = X(bez(u, p0x, cx2, p2x)); RBY[k] = Y(bez(u, p0y, cy2, p2y)); RNX[k] = ty / tl; RNY[k] = -tx / tl;
          RBW[k] = bw * (0.25 + 0.75 * smooth(u / 0.14)) * (0.7 + 0.3 * smooth((1 - u) / 0.12));
        }
        ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); for (k = 0; k <= n; k++) { if (k) ctx.lineTo(RBX[k], RBY[k]); else ctx.moveTo(RBX[k], RBY[k]); }
        ctx.strokeStyle = 'rgba(255,255,255,.07)'; ctx.lineWidth = bw * 10; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.1)'; ctx.lineWidth = bw * 6.5; ctx.stroke();
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 0.9;
        for (j = 0; j < 6; j++) {
          ctx.beginPath();
          for (k = 0; k <= n; k++) { var o1 = (3 - j) * RBW[k] + 0.6; if (k) ctx.lineTo(RBX[k] + RNX[k] * o1, RBY[k] + RNY[k] * o1); else ctx.moveTo(RBX[k] + RNX[k] * o1, RBY[k] + RNY[k] * o1); }
          for (k = n; k >= 0; k--) { var o2 = (2 - j) * RBW[k]; ctx.lineTo(RBX[k] + RNX[k] * o2, RBY[k] + RNY[k] * o2); }
          ctx.closePath(); ctx.fillStyle = RBC[j]; ctx.fill();
        }
        ctx.globalAlpha = 1;
        // a soft white sheen along the top band + sparkles riding the arc
        ctx.globalCompositeOperation = 'lighter';
        ctx.beginPath(); for (k = 0; k <= n; k++) { var o3 = 2.2 * RBW[k]; if (k) ctx.lineTo(RBX[k] + RNX[k] * o3, RBY[k] + RNY[k] * o3); else ctx.moveTo(RBX[k] + RNX[k] * o3, RBY[k] + RNY[k] * o3); }
        ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = Math.max(1, 0.012 * s); ctx.stroke();
        for (j = 0; j < 9; j++) {
          var uu = (t * 0.00032 + j / 9) % 1;
          if (uu > rv) continue;
          var sx2 = X(bez(uu, p0x, cx2, p2x)), sy2 = Y(bez(uu, p0y, cy2, p2y)), tw = 0.6 + 0.4 * Math.sin(t * 0.012 + j * 2);
          ctx.fillStyle = 'rgba(255,255,255,' + (0.85 * tw).toFixed(3) + ')';
          sparkPath(ctx, sx2 + RNX[0] * 0, sy2, 0.05 * s * tw); ctx.fill();
        }
        if (rv < 1) {
          glowDot(spr, RBX[n], RBY[n], 0.32 * s, 0.9);
          ctx.fillStyle = 'rgba(255,255,255,.95)'; sparkPath(ctx, RBX[n], RBY[n], 0.1 * s); ctx.fill();
        } else {
          glowDot(spr, X(p2x), Y(p2y), 0.3 * s * (0.85 + 0.15 * Math.sin(t * 0.008)), 0.45);
        }
        glowDot(dropGlow, X(p0x), Y(p0y), 0.22 * s, 0.6);
        ctx.globalCompositeOperation = 'source-over';
      }

      var ORDER = [], ITEMS = [];
      for (i = 0; i < 9; i++) { ITEMS.push({ d: 0, k: 0, i: 0 }); ORDER.push(ITEMS[i]); }
      function byDepth(a, b) { return a.d - b.d; }
      var CF = mkF(), wakeAt = ms(T.wake[0] + (T.wake[1] - T.wake[0]) * 0.35);
      bursts.push([WET[0] - FLY.dx, CAN_Y - 0.1, wakeAt, 8, 0.55, 0]);

      var raf = 0, killed = false, t0 = performance.now();
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280), k, j;
        cv.style.opacity = Math.min(clamp01(t / 220), gFade).toFixed(3);
        ctx.clearRect(0, 0, W, H);

        // 1. sky, moon, hills, fence, bed
        ctx.drawImage(back, 0, 0, W, H);
        var skyB = Y(-1.15) - Lx.top;
        for (k = 0; k < twk.length; k++) {
          var tw0 = twk[k], kk = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t / 1000 * tw0.rate + tw0.tw));
          ctx.fillStyle = hexA(tw0.col, 0.75 * kk);
          sparkPath(ctx, tw0.x * W, Lx.top + 8 + tw0.y * skyB, tw0.size * 2.4 * unit + 0.6); ctx.fill();
        }

        // 2. super: the rainbow (behind everyone)
        if (T.rainbow) drawRainbow(t);

        // 3. the soil: holes, seedlings at the back
        for (k = 0; k < 4; k++) if (t > popT[k]) {
          ctx.fillStyle = 'rgba(22,12,5,.85)'; ctx.beginPath(); ctx.ellipse(X(ROW[k]), Y(0.018), 0.16 * s, 0.042 * s, 0, 0, TAU); ctx.fill();
        }
        // where the shower lands, the soil glows softly
        var wetA = clamp01((t - pourA - FLY.t) / 120) * (1 - clamp01((t - pourB - FLY.t) / 200));
        if (wetA > 0) {
          ctx.globalCompositeOperation = 'lighter';
          ctx.save(); ctx.translate(X(landX(t)), Y(-0.02)); ctx.scale(1, 0.3);
          glowDot(dropGlow, 0, 0, 0.75 * s, 0.32 * wetA); ctx.restore();
          ctx.globalCompositeOperation = 'source-over';
        }
        function seedlings(front) {
          for (var q = 0; q < seedl.length; q++) {
            var S = seedl[q];
            if ((S.y > 0) !== front || t < S.t0) continue;
            var sk = easeOutBack(clamp01((t - S.t0) / 260)) * (0.72 + 0.28 * smooth((t - S.t0) / 1100));
            seedling(X(S.x), Y(S.y), S.k * s * sk, S.type, 0.08 * Math.sin(t * 0.004 + S.ph), S.col);
            var sa = 1 - (t - S.t0) / 380;
            if (sa > 0) { ctx.globalCompositeOperation = 'lighter'; glowDot(dropGlow, X(S.x), Y(S.y - 0.1), 0.14 * s, 0.6 * sa); ctx.globalCompositeOperation = 'source-over'; }
          }
        }
        seedlings(false);
        // the sprout that comes up where each vegetable will pop out
        for (k = 0; k < 4; k++) {
          var ts = Wt[k] - 40;
          if (t > ts && t < popT[k] + 140) {
            var spk = easeOutBack(clamp01((t - ts) / 200)) * (1 - clamp01((t - popT[k]) / 140));
            if (spk > 0) seedling(X(ROW[k]), Y(0.01), 0.24 * s * spk, 0, 0.1 * Math.sin(t * 0.01), BUDS[k]);
          }
        }

        // 4. the vegetables (+ in super the strawberry and the dance ring, depth-sorted)
        for (k = 0; k < 4; k++) vegPose(k, t);
        var ringing = isSuper && t > ms(T.ring[0]);
        if (!ringing) {
          if (isSuper) strawDraw(t);
          for (k = 0; k < 4; k++) if (VP[k].vis) { drawVeg(k); if (t > landT[k] - 0.1 * D_POP) soilLip(k); }
        } else {
          var gp = smooth(prog(t, T.garland)), n = 0;
          for (k = 0; k < 4; k++) { ITEMS[n].d = VP[k].d; ITEMS[n].k = 0; ITEMS[n].i = k; n++; }
          ITEMS[n].d = -0.001; ITEMS[n].k = 2; ITEMS[n].i = 0; n++;
          if (gp > 0) for (k = 0; k < 4; k++) { ITEMS[n].d = (VP[GP[k][0]].d + VP[GP[k][1]].d) / 2 - 0.06; ITEMS[n].k = 1; ITEMS[n].i = k; n++; }
          ORDER.length = 0; for (k = 0; k < n; k++) ORDER.push(ITEMS[k]);
          ORDER.sort(byDepth);
          for (k = 0; k < n; k++) {
            var it = ORDER[k];
            if (it.k === 0) { drawVeg(it.i); if (VP[it.i].ring <= 0) soilLip(it.i); }
            else if (it.k === 1) garland(it.i, gp);
            else strawDraw(t);
          }
        }
        seedlings(true);

        // 5. clods of soil flung up as each vegetable pops out
        for (k = 0; k < 4; k++) {
          var age = (t - popT[k] - 30) / 1000;
          if (age <= 0 || age > 0.6) continue;
          for (j = 0; j < 9; j++) {
            var hk = k * 9 + j, a = -Math.PI / 2 + (j - 4) * 0.28 + (hsh(hk, 7) - 0.5) * 0.2, v = 1.5 + 0.9 * hsh(hk, 8);
            var cy = Math.sin(a) * v * age + 6 * age * age;
            if (cy > 0.02) continue;
            var cx0 = X(ROW[k] + Math.cos(a) * v * age * 0.6), cy0 = Y(cy), cr = 0.026 * s * (0.7 + 0.6 * hsh(hk, 9));
            ctx.fillStyle = '#5A3A22'; ctx.beginPath(); ctx.arc(cx0, cy0, cr, 0, TAU); ctx.fill();
            ctx.fillStyle = '#9A6C48'; ctx.beginPath(); ctx.arc(cx0 - cr * 0.3, cy0 - cr * 0.3, cr * 0.4, 0, TAU); ctx.fill();
          }
        }

        // 6. the sparkly shower: drops fall from the rose, splash on the soil
        if (t > pourA) {
          var kMax = Math.floor((Math.min(t, pourB) - pourA) / EMIT), kMin = Math.max(0, Math.floor((t - pourA - 650) / EMIT));
          for (k = kMin; k <= kMax; k++) {
            var te = pourA + k * EMIT;
            var vcan = (landX(te + 10) - landX(te - 10)) / 0.02;      // drops keep the can's sideways speed
            canAt(te, CQ); roseAt(CQ.tilt, RQ);
            var sa0 = SPOUT_A + CQ.tilt, da = sa0 + (hsh(k, 1) - 0.5) * 2 * SPREAD, dv = V0 * (0.6 + 0.8 * hsh(k, 2));
            var off = (hsh(k, 6) - 0.5) * 0.16, x0 = CQ.x + RQ[0] - Math.sin(sa0) * off, y0 = CQ.y + RQ[1] + Math.cos(sa0) * off;
            var vx = dv * Math.cos(da) + vcan + (hsh(k, 10) - 0.5) * 1.7, vy = dv * Math.sin(da), land = (hsh(k, 3) - 0.5) * 0.36 - 0.02;
            var tl = (-vy + Math.sqrt(vy * vy + 2 * GRAV * Math.max(0.01, land - y0))) / GRAV, ag = (t - te) / 1000;
            if (ag < tl) {
              var px = X(x0 + vx * ag), py = Y(y0 + vy * ag + 0.5 * GRAV * ag * ag), sz = 0.95 + 0.6 * hsh(k, 4);
              if (hsh(k, 5) < 0.24) {
                ctx.globalCompositeOperation = 'lighter';
                glowDot(dropGlow, px, py, 0.07 * s * sz, 0.8);
                ctx.fillStyle = hexA(hsh(k, 9) < 0.5 ? accent : '#FFFFFF', 0.95);
                sparkPath(ctx, px, py, 0.04 * s * sz * (0.8 + 0.2 * Math.sin(t * 0.03 + k))); ctx.fill();
                ctx.globalCompositeOperation = 'source-over';
              } else {
                ctx.save(); ctx.translate(px, py); ctx.rotate(Math.atan2(vy + GRAV * ag, vx) - Math.PI / 2);
                ctx.drawImage(dropSpr, -0.02 * s * sz, -0.06 * s * sz, 0.04 * s * sz, 0.074 * s * sz);
                ctx.restore();
              }
            } else if (ag < tl + 0.24) {
              var q2 = (ag - tl) / 0.24, lx2 = X(x0 + vx * tl), ly2 = Y(land);
              ctx.strokeStyle = hexA(mixHex(glow, '#FFFFFF', 0.6), 0.7 * (1 - q2)); ctx.lineWidth = Math.max(1, 0.012 * s);
              ctx.beginPath(); ctx.ellipse(lx2, ly2, (0.02 + 0.07 * easeOut(q2)) * s, (0.007 + 0.022 * easeOut(q2)) * s, 0, 0, TAU); ctx.stroke();
              ctx.fillStyle = hexA('#E8F8FF', 0.8 * (1 - q2));
              ctx.beginPath(); circ(lx2 - 0.05 * s * q2, ly2 - 0.08 * s * Math.sin(Math.PI * q2), 0.008 * s + 0.4); circ(lx2 + 0.05 * s * q2, ly2 - 0.07 * s * Math.sin(Math.PI * q2), 0.008 * s + 0.4); ctx.fill();
            }
          }
        }

        // super: magic sparkles drizzle from the rainbow onto the middle of the bed
        if (T.drizzle) {
          var dz0 = ms(T.drizzle[0]), dzL = ms(T.drizzle[1]) - dz0;
          ctx.globalCompositeOperation = 'lighter';
          var pool = clamp01((t - dz0 - 300) / 300) * (1 - clamp01((t - ms(T.sFruit[0])) / 400));
          if (pool > 0) { ctx.save(); ctx.translate(X(STRAW_X), Y(STRAW_Y)); ctx.scale(1, 0.35); glowDot(spr, 0, 0, 0.7 * s, 0.6 * pool); ctx.restore(); }
          for (j = 0; j < 28; j++) {
            var dq = (t - dz0 - dzL * 0.8 * hsh(j, 12)) / 380;
            if (dq <= 0 || dq >= 1) continue;
            var dx0 = STRAW_X - 0.42 + 0.84 * hsh(j, 11), dxx = lerp(dx0, STRAW_X + (dx0 - STRAW_X) * 0.35, dq) + 0.04 * Math.sin(dq * 9 + j);
            var dyy = lerp(-2.12 + 0.1 * hsh(j, 13), STRAW_Y - 0.04, dq * dq);
            var dsz = 0.045 * s * (0.7 + 0.5 * hsh(j, 14)) * (0.6 + 0.4 * Math.sin(t * 0.02 + j));
            glowDot(dropGlow, X(dxx), Y(dyy), dsz * 2.4, 0.7 * (1 - dq * 0.5));
            ctx.fillStyle = j % 3 ? hexA(RBC[j % 6], 0.95) : 'rgba(255,255,255,.95)';
            sparkPath(ctx, X(dxx), Y(dyy), dsz); ctx.fill();
          }
          ctx.globalCompositeOperation = 'source-over';
        }

        // 7. the watering can
        canAt(t, CQ);
        var cpx = X(CQ.x), cpy = Y(CQ.y);
        CF.happy = false; CF.open = 1; CF.smile = 0.6;
        if (t < wakeAt) { CF.open = 0; CF.smile = 0.2; }
        else if (t < ms(T.tip[1])) { CF.open = Math.min(1, (t - wakeAt) / 90); CF.smile = -1; }
        else if (t < ms(T.untip[1])) { CF.happy = true; CF.smile = 0.85; }
        else { CF.open = blinkAt(t, ms(T.untip[1]) + 380); CF.smile = 0.75; }
        if (T.rainbow && t > ms(T.rbTilt[0])) { CF.happy = t > ms(T.rainbow[0]) && t < ms(0.8); CF.open = 1; CF.smile = 1; }
        ctx.globalCompositeOperation = 'lighter';
        glowDot(dropGlow, cpx, cpy, 0.7 * s, 0.16 + 0.5 * Math.max(0, 1 - Math.abs(t - wakeAt) / 300));
        ctx.globalCompositeOperation = 'source-over';
        drawCan(cpx, cpy, CQ.tilt, CF);

        // 8. sparkle bursts + little hearts
        ctx.globalCompositeOperation = 'lighter';
        for (k = 0; k < bursts.length; k++) {
          var B = bursts[k], bq = (t - B[2]) / (B[5] ? 800 : 600);
          if (bq <= 0 || bq >= 1) continue;
          var bx = X(B[0]), by = Y(B[1]), R = B[4] * s * easeOut(bq);
          if (bq < 0.4) glowDot(spr, bx, by, B[4] * s * (0.45 + bq), 0.42 * (1 - bq / 0.4));
          for (j = 0; j < B[3]; j++) {
            var ba = j / B[3] * TAU + k * 0.7, r2 = R * (j % 2 ? 0.72 : 1);
            ctx.fillStyle = hexA([accent, '#FFFFFF', glow, pink][j % 4], 1 - bq);
            sparkPath(ctx, bx + Math.cos(ba) * r2, by + Math.sin(ba) * r2, s * (B[5] ? 0.075 : 0.055) * (1 - bq * 0.6)); ctx.fill();
          }
        }
        ctx.globalCompositeOperation = 'source-over';
        for (k = 0; k < hearts.length; k++) {
          var Hh = hearts[k], hq = (t - Hh[2]) / 1100;
          if (hq <= 0 || hq >= 1) continue;
          var hx = X(Hh[0] + 0.08 * Math.sin(hq * TAU * 1.2 + Hh[3])), hy = Y(Hh[1] - 0.62 * easeOut(hq));
          var ha = Math.min(1, hq * 5) * (1 - smooth((hq - 0.6) / 0.4)), hr = 0.065 * s * (0.6 + 0.4 * easeOutBack(Math.min(1, hq * 3)));
          ctx.globalCompositeOperation = 'lighter'; glowDot(pinkGlow, hx, hy, hr * 3, 0.4 * ha); ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = ha;
          heartShape(ctx, hx, hy, hr); ctx.fillStyle = mixHex(pink, '#FF4F86', 0.35); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.ellipse(hx - hr * 0.4, hy - hr * 0.3, hr * 0.2, hr * 0.13, -0.6, 0, TAU); ctx.fill();
          ctx.globalAlpha = 1;
        }

        // 9. foreground grass + fireflies
        ctx.drawImage(front, 0, 0, W, H);
        ctx.globalCompositeOperation = 'lighter';
        var fTop = Lx.top + 0.25 * s, fSpan = Y(0.35) - fTop;
        for (k = 0; k < flies.length; k++) {
          var F0 = flies[k], fa = clamp01((t / dur - F0.dl * 0.4) * 5);
          if (fa <= 0) continue;
          var fx = F0.x * W + Math.sin(t * 0.0007 * F0.sp + F0.ph) * 0.25 * s;
          var fy = Math.max(Lx.top + 6, fTop + F0.y * fSpan + Math.cos(t * 0.0009 * F0.sp + F0.ph * 1.3) * 0.12 * s);
          var fb = 0.4 + 0.6 * Math.pow(0.5 + 0.5 * Math.sin(t * 0.0021 * F0.sp + F0.ph * 2), 2);
          glowDot(fly, fx, fy, 0.09 * s * F0.r + 3, fa * fb);
          ctx.fillStyle = 'rgba(250,255,215,' + (fa * fb).toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(fx, fy, 0.012 * s * F0.r + 0.6, 0, TAU); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';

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
        back.width = back.height = 0; front.width = front.height = 0;
        spr = null; fly = null; dropGlow = null; pinkGlow = null; dropSpr = null;
      };
    }
  });
})();
