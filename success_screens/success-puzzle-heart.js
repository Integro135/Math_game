/* success-puzzle-heart.js — מסך הצלחה: פָּאזֶל שֶׁל לֵב 🧩
   פינת משחק קסומה בלילה: כן ציור מעץ עומד על שטיח עגול ורך, בועות אור צבעוניות
   מרחפות ברקע, ומכסה קופסת הפאזל נשען לרגלי הכן (עם התמונה המוקטנת עליו). על הכן
   מסגרת פסטל ריקה עם "צל" קלוש של התמונה. חלקי פאזל אמיתיים (בליטות וחריצים, שוליים
   מוגבהים קלות, ועליהם תמונה מודפסת: קשת בענן מעל לב מחייך עם כוכבים קטנים, עננים
   וגבעות — בצבעי הסקין) עפים פנימה מכל צדי המסך, מסתובבים ונכנסים למקומם אחד-אחד
   ב"קְלִיק" עם הבזק וטבעת אור. האחרון — החלק עם הפנים של הלב — מרחף לאט מלמטה עם
   הילה, ננעץ במקומו, התפרים זוהרים ונעלמים, והתמונה מתעוררת לחיים: הקשת מנצנצת
   בגל של אור, הכוכבים מנצנצים, והלב פועם, ממצמץ ומחייך חיוך גדול.
   בסופר: אחרי שהתמונה שלמה, החלקים מתרוממים מהמסגרת והופכים בענן ניצוצות לפרפרים
   בצבעי החלקים, שמתעופפים במערבולת ונוחתים יחד בצורת לב גדול וזוהר — עם קונפטי.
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
  function heartPath(c, x, y, r) {            // small heart, point down, centred on (x,y)
    c.beginPath();
    c.moveTo(x, y + r * 0.9);
    c.bezierCurveTo(x - r * 1.25, y + r * 0.05, x - r * 0.75, y - r * 1.05, x, y - r * 0.45);
    c.bezierCurveTo(x + r * 0.75, y - r * 1.05, x + r * 1.25, y + r * 0.05, x, y + r * 0.9);
    c.closePath();
  }
  // the picture's big heart: (x,y) = centre of its bounding box, w = width
  function bigHeart(c, x, y, w) {
    var h = w * 0.9, t = y - h * 0.5;
    c.beginPath();
    c.moveTo(x, t + h * 0.24);
    c.bezierCurveTo(x - w * 0.1, t - h * 0.06, x - w * 0.53, t - h * 0.04, x - w * 0.5, t + h * 0.33);
    c.bezierCurveTo(x - w * 0.47, t + h * 0.6, x - w * 0.16, t + h * 0.78, x, t + h);
    c.bezierCurveTo(x + w * 0.16, t + h * 0.78, x + w * 0.47, t + h * 0.6, x + w * 0.5, t + h * 0.33);
    c.bezierCurveTo(x + w * 0.53, t - h * 0.04, x + w * 0.1, t - h * 0.06, x, t + h * 0.24);
    c.closePath();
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
  var seed = 1;
  function srnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function sr(a, b) { return a + srnd() * (b - a); }

  // the super's heart of butterflies: 18 points evenly spaced by arc length, from the top notch
  var NB = 18;
  var HEART = (function () {
    var N = 720, xs = [], ys = [], cl = [0], i, j = 0, k;
    for (i = 0; i <= N; i++) {
      var t = i / N * TAU, sn = Math.sin(t);
      xs.push(16 * sn * sn * sn);
      ys.push(-(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)));
      if (i) cl.push(cl[i - 1] + Math.sqrt((xs[i] - xs[i - 1]) * (xs[i] - xs[i - 1]) + (ys[i] - ys[i - 1]) * (ys[i] - ys[i - 1])));
    }
    var tot = cl[N], pts = [], out = [], top = 1e9, bot = -1e9;
    for (k = 0; k < NB; k++) {
      var want = tot * k / NB;
      while (cl[j + 1] < want) j++;
      var f = (want - cl[j]) / ((cl[j + 1] - cl[j]) || 1);
      pts.push([lerp(xs[j], xs[j + 1], f), lerp(ys[j], ys[j + 1], f)]);
    }
    for (k = 0; k < N; k += 10) out.push([xs[k], ys[k]]);
    for (k = 0; k <= N; k++) { top = Math.min(top, ys[k]); bot = Math.max(bot, ys[k]); }
    return { pts: pts, out: out, top: top, bot: bot };
  })();

  // piece order: corners, then edges; the heart's face (4, the centre) always comes last
  var ORDER = [0, 2, 6, 8, 1, 3, 5, 7];
  var FROM = { 0: [-0.14, 0.42], 2: [1.14, 0.4], 6: [-0.12, 0.98], 8: [1.12, 0.98], 1: [0.22, 1.16], 3: [-0.14, 0.7], 5: [1.14, 0.66], 7: [0.8, 1.16] };

  window.SUCCESS.styles.push({
    name: 'puzzle-heart',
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
      var pinkP = mixHex('#FF7FB6', primary, 0.25);
      var RB = ['#FF6F96', '#FFA45E', mixHex('#FFE066', accent, 0.45), '#7EDC93', mixHex('#68BFFF', glow, 0.5), mixHex('#A47CFF', primary, 0.5)];
      var HEART_MID = mixHex('#FF6FA5', primary, 0.12), HEART_DEEP = mixHex('#E8407F', primary, 0.12);
      var CONF = [primary, accent, glow, pinkP, '#FFFFFF', '#7EDC93'];

      // ─── timeline (fractions of dur) ───
      var T = isSuper
        ? { arr: [0.1, 0.29], fl: 0.1, face: [0.235, 0.37], seam: [0.37, 0.45], xf: [0.4, 0.44], alive: 0.41, smile: [0.42, 0.47],
            blink: [0.5], txt: 0.35, lift: [0.53, 0.008], liftD: 0.055, swirl: 0.77, land: [0.765, 0.84], heart: 0.825, conf: 0.83 }
        : { arr: [0.18, 0.49], fl: 0.16, face: [0.39, 0.6], seam: [0.6, 0.72], xf: [0.645, 0.7], alive: 0.66, smile: [0.66, 0.74],
            blink: [0.79], txt: 0.58, lift: null, liftD: 0, swirl: 0, land: null, heart: 0, conf: 0 };
      function ms(f) { return f * dur; }
      function prog(t, r) { return r ? clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)) : 0; }

      // ─── canvas, DPR-aware, re-fitted on resize ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var back = document.createElement('canvas');
      var pic = document.createElement('canvas'), picBase = document.createElement('canvas');
      var W = 0, H = 0, unit = 1, DPR = 1;
      var Lx = {};
      var spr = [], pieceCol = [], piecePath = [], seamPath = null, M = 8;

      // ─── the pieces + butterflies (timings are fixed; positions come from the layout) ───
      var pieces = [], i, k;
      for (i = 0; i < 9; i++) pieces.push({ r: Math.floor(i / 3), c: i % 3, arrive: 0, fd: 0, rot0: 0, sway: 0 });
      for (k = 0; k < ORDER.length; k++) {
        var P0 = pieces[ORDER[k]];
        P0.arrive = ms(lerp(T.arr[0], T.arr[1], k / (ORDER.length - 1))); P0.fd = ms(T.fl);
        P0.rot0 = (k % 2 ? 1 : -1) * rnd(1.1, 2.3); P0.sway = rnd(-0.12, 0.12);
      }
      pieces[4].arrive = ms(T.face[1]); pieces[4].fd = ms(T.face[1] - T.face[0]); pieces[4].rot0 = 0.35; pieces[4].sway = 0;
      // super: lift-off order (top row first) and the butterflies (two per piece)
      var LIFT_ORDER = [1, 0, 2, 3, 5, 4, 6, 8, 7];
      var bflies = [], conf = [];
      if (isSuper) {
        for (k = 0; k < 9; k++) pieces[LIFT_ORDER[k]].lift0 = ms(T.lift[0] + k * T.lift[1]);
        for (k = 0; k < NB; k++) {
          var pi = Math.floor(k / 2);
          bflies.push({ piece: pi, big: k % 2 === 0, slot: (k * 7) % NB, ph: rnd(0, TAU), w: rnd(1.9, 2.5),
                        rr: rnd(0.32, 0.62), ry: rnd(0.55, 0.8), dx: rnd(-0.25, 0.25), dy: rnd(-0.2, 0.2), fl: rnd(0.025, 0.034), ok: false, x0: 0, y0: 0 });
        }
        for (k = 0; k < 46; k++)
          conf.push({ a: -Math.PI / 2 + rnd(-1.5, 1.5), v: rnd(0.45, 1.0), col: CONF[k % CONF.length], rot: rnd(0, TAU), spin: rnd(-9, 9),
                      w: rnd(0.6, 1.1), h: rnd(0.3, 0.55), flut: rnd(3, 6), ph: rnd(0, TAU), dl: rnd(0, 90), circ: k % 5 === 0 });
      }
      var bokeh = [];
      for (k = 0; k < 20; k++) bokeh.push({ fx: Math.random(), fy: Math.random(), r: rnd(0.025, 0.08), col: k % 4, ph: rnd(0, TAU), sp: rnd(0.4, 1) });

      // ─── layout: the board on its easel, under the clear line ───
      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        var top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        var land = W > H;
        var mTop = isSuper ? 0.2 : 0.12, FR = 0.075, BELOW = 0.5;
        var need = mTop + FR + 1 + FR + BELOW;
        var avail = H * 0.975 - top;
        var bh = Math.min(avail / need, W * (land ? 0.6 : 0.82) * 0.75);
        var bw = bh * 4 / 3;
        var extra = Math.max(0, avail - need * bh);
        Lx.top = top; Lx.land = land; Lx.bw = bw; Lx.bh = bh; Lx.fr = FR * bh;
        Lx.BX = W / 2 - bw / 2; Lx.BY = top + (mTop + FR) * bh + extra * 0.4;
        Lx.cw = bw / 3; Lx.ch = bh / 3; Lx.K = Math.min(Lx.cw, Lx.ch);
        Lx.floor = Lx.BY + bh + Lx.fr + 0.4 * bh;
        Lx.cx = W / 2; Lx.cy = Lx.BY + bh / 2;
        M = Math.ceil(0.3 * Lx.K + 6);
        // rainbow (picture units → screen) for the shimmer clip
        Lx.rcx = Lx.BX + bw * 0.5; Lx.rcy = Lx.BY + bh * 0.8; Lx.rR0 = bw * 0.48; Lx.rR1 = bw * (0.48 - 6 * 0.042);
        // heart of the picture
        Lx.hx = Lx.BX + bw * 0.5; Lx.hy = Lx.BY + bh * 0.6; Lx.hw = bw * 0.4;
        // super: the butterfly heart (centred on the board)
        var hk = Math.min(bh * 1.08 / (HEART.bot - HEART.top), bw * 1.0 / 32);
        Lx.hk = hk; Lx.hcx = Lx.cx; Lx.hcy = Lx.cy - (HEART.top + HEART.bot) / 2 * hk;
        Lx.hp = HEART.pts.map(function (p) { return [Lx.hcx + p[0] * hk, Lx.hcy + p[1] * hk]; });
        Lx.bsz = bh * 0.1;
        buildEdges();
      }

      // jigsaw edges: one shared cubic curve per internal edge (so neighbours fit exactly)
      var EH = [], EV = [];
      function mkEdge(x0, y0, x1, y1, dir, off, sz) {
        var L = Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)), dx = (x1 - x0) / L, dy = (y1 - y0) / L;
        var nx = -dy * dir, ny = dx * dir, kk = Lx.K * sz, c0 = L / 2 + off * L;
        function P(a, v) { return [x0 + dx * (c0 + a) + nx * v, y0 + dy * (c0 + a) + ny * v]; }
        var A = -c0, B = L - c0, pts = [];
        pts.push(P(A + 0.35 * (-0.13 * kk - A), 0.012 * kk), P(-0.21 * kk, -0.018 * kk), P(-0.13 * kk, 0));
        pts.push(P(-0.06 * kk, 0), P(-0.085 * kk, 0.06 * kk), P(-0.085 * kk, 0.11 * kk));
        pts.push(P(-0.15 * kk, 0.19 * kk), P(-0.11 * kk, 0.285 * kk), P(0, 0.285 * kk));
        pts.push(P(0.11 * kk, 0.285 * kk), P(0.15 * kk, 0.19 * kk), P(0.085 * kk, 0.11 * kk));
        pts.push(P(0.085 * kk, 0.06 * kk), P(0.06 * kk, 0), P(0.13 * kk, 0));
        pts.push(P(0.21 * kk, -0.018 * kk), P(B - 0.35 * (B - 0.13 * kk), 0.012 * kk), [x1, y1]);
        return { x0: x0, y0: y0, pts: pts };
      }
      function edgeTo(p, E, rev) {
        var q = E.pts, s2;
        if (!rev) { for (s2 = 0; s2 < 6; s2++) p.bezierCurveTo(q[s2 * 3][0], q[s2 * 3][1], q[s2 * 3 + 1][0], q[s2 * 3 + 1][1], q[s2 * 3 + 2][0], q[s2 * 3 + 2][1]); }
        else {
          for (s2 = 5; s2 >= 0; s2--) {
            var st = s2 ? q[s2 * 3 - 1] : [E.x0, E.y0];
            p.bezierCurveTo(q[s2 * 3 + 1][0], q[s2 * 3 + 1][1], q[s2 * 3][0], q[s2 * 3][1], st[0], st[1]);
          }
        }
      }
      function buildEdges() {
        var cw = Lx.cw, ch = Lx.ch, r, c;
        seed = 3;
        // the face piece (centre) gets knobs on all four sides so the whole face stays on it
        var HD = [[1, -1, 1], [-1, 1, -1]], VD = [[1, 1, -1], [-1, -1, 1]];   // EH[row][col] dir, EV[col][row] dir
        EH = []; EV = [];
        for (r = 0; r < 2; r++) { EH.push([]); for (c = 0; c < 3; c++) EH[r].push(mkEdge(c * cw, (r + 1) * ch, (c + 1) * cw, (r + 1) * ch, HD[r][c], sr(-0.06, 0.06), sr(0.92, 1.04))); }
        for (c = 0; c < 2; c++) { EV.push([]); for (r = 0; r < 3; r++) EV[c].push(mkEdge((c + 1) * cw, r * ch, (c + 1) * cw, (r + 1) * ch, VD[c][r], sr(-0.06, 0.06), sr(0.92, 1.04))); }
        piecePath = [];
        for (var n = 0; n < 9; n++) {
          r = Math.floor(n / 3); c = n % 3;
          var p = new Path2D();
          p.moveTo(c * cw, r * ch);
          if (r === 0) p.lineTo((c + 1) * cw, 0); else edgeTo(p, EH[r - 1][c], false);
          if (c === 2) p.lineTo(3 * cw, (r + 1) * ch); else edgeTo(p, EV[c][r], false);
          if (r === 2) p.lineTo(c * cw, 3 * ch); else edgeTo(p, EH[r][c], true);
          if (c === 0) p.lineTo(0, r * ch); else edgeTo(p, EV[c - 1][r], true);
          p.closePath();
          piecePath.push(p);
        }
        seamPath = new Path2D();
        var all = [].concat(EH[0], EH[1], EV[0], EV[1]);
        for (n = 0; n < all.length; n++) { seamPath.moveTo(all[n].x0, all[n].y0); edgeTo(seamPath, all[n], false); }
      }

      // ─── the printed picture: a rainbow over a smiling heart, stars, clouds, hills ───
      function cloud(g, x, y, s) {
        var B = [[-0.36, 0.06, 0.26], [-0.12, -0.12, 0.34], [0.2, -0.06, 0.3], [0.42, 0.08, 0.22], [0.02, 0.1, 0.3]];
        g.beginPath();
        for (var j = 0; j < B.length; j++) { g.moveTo(x + B[j][0] * s + B[j][2] * s, y + B[j][1] * s); g.arc(x + B[j][0] * s, y + B[j][1] * s, B[j][2] * s, 0, TAU); }
        var cg = g.createLinearGradient(0, y - 0.45 * s, 0, y + 0.4 * s);
        cg.addColorStop(0, '#FFFFFF'); cg.addColorStop(0.6, '#FBF6FF'); cg.addColorStop(1, mixHex('#D9DDFB', glow, 0.3));
        g.fillStyle = cg; g.fill();
        g.strokeStyle = 'rgba(130,110,170,.45)'; g.lineWidth = Math.max(1, s * 0.03); g.stroke();
        g.fillStyle = cg; g.fill();     // fill again so inner arc seams vanish, leaving the outer rim line
      }
      function drawHeart(c, x, y, w, st) {
        bigHeart(c, x, y, w);
        var hg = c.createRadialGradient(x - w * 0.18, y - w * 0.2, w * 0.03, x, y, w * 0.62);
        hg.addColorStop(0, '#FFB8D2'); hg.addColorStop(0.5, HEART_MID); hg.addColorStop(1, HEART_DEEP);
        c.fillStyle = hg; c.fill();
        c.lineWidth = Math.max(1.4, w * 0.024); c.strokeStyle = '#9E1F57'; c.lineJoin = 'round'; c.stroke();
        c.fillStyle = 'rgba(255,255,255,.8)';
        c.beginPath(); c.ellipse(x - w * 0.27, y - w * 0.19, w * 0.075, w * 0.034, -0.75, 0, TAU); c.fill();
        c.beginPath(); c.arc(x - w * 0.17, y - w * 0.27, w * 0.022, 0, TAU); c.fill();
        // blush
        c.fillStyle = 'rgba(255,255,255,0)';
        for (var sd = -1; sd <= 1; sd += 2) {
          var bx = x + sd * w * 0.25, by = y - w * 0.03;
          var bg = c.createRadialGradient(bx, by, 0, bx, by, w * 0.07);
          bg.addColorStop(0, 'rgba(255,60,120,' + (0.35 + 0.35 * st.blush).toFixed(3) + ')'); bg.addColorStop(1, 'rgba(255,60,120,0)');
          c.fillStyle = bg; c.beginPath(); c.ellipse(bx, by, w * 0.07, w * 0.045, 0, 0, TAU); c.fill();
        }
        // eyes
        var ey = y - w * 0.1, erx = w * 0.056, ery = w * 0.07;
        c.lineCap = 'round';
        for (sd = -1; sd <= 1; sd += 2) {
          var ex = x + sd * w * 0.14;
          if (st.happy) {
            c.strokeStyle = '#3A0A22'; c.lineWidth = w * 0.022;
            c.beginPath(); c.arc(ex, ey + ery * 0.4, erx * 0.95, Math.PI + 0.35, TAU - 0.35); c.stroke();
          } else if (st.open < 0.2) {
            c.strokeStyle = '#3A0A22'; c.lineWidth = w * 0.02;
            c.beginPath(); c.arc(ex, ey - ery * 0.15, erx * 0.95, 0.35, Math.PI - 0.35); c.stroke();
          } else {
            var ro = ery * st.open;
            var eg = c.createRadialGradient(ex - erx * 0.3, ey - ro * 0.3, erx * 0.1, ex, ey, ery);
            eg.addColorStop(0, '#6B2A52'); eg.addColorStop(0.6, '#3A0A26'); eg.addColorStop(1, '#22041A');
            c.fillStyle = eg; c.beginPath(); c.ellipse(ex, ey, erx, ro, 0, 0, TAU); c.fill();
            c.fillStyle = '#FFFFFF';
            c.beginPath(); c.ellipse(ex - erx * 0.3, ey - ro * 0.35, erx * 0.38, Math.min(ro * 0.32, erx * 0.34), -0.3, 0, TAU); c.fill();
            c.beginPath(); c.arc(ex + erx * 0.32, ey + ro * 0.38, erx * 0.16, 0, TAU); c.fill();
            c.strokeStyle = '#3A0A22'; c.lineWidth = w * 0.012;
            c.beginPath(); c.moveTo(ex + sd * erx * 0.75, ey - ro * 0.75); c.lineTo(ex + sd * erx * 1.15, ey - ro * 1.05); c.stroke();
          }
        }
        // mouth: small smile → big open smile
        var my = y + w * 0.02, mw = w * (0.075 + 0.035 * st.smile);
        c.strokeStyle = '#3A0A22'; c.lineWidth = w * 0.018;
        if (st.smile > 0.35) {
          var d = (st.smile - 0.35) / 0.65;
          c.beginPath(); c.moveTo(x - mw, my - w * 0.005);
          c.quadraticCurveTo(x, my + w * 0.01, x + mw, my - w * 0.005);
          c.quadraticCurveTo(x, my + w * (0.05 + 0.08 * d), x - mw, my - w * 0.005); c.closePath();
          c.fillStyle = '#6E1236'; c.fill();
          c.save(); c.clip(); c.fillStyle = '#FF86AE';
          c.beginPath(); c.ellipse(x, my + w * (0.05 + 0.07 * d), mw * 0.6, w * 0.035, 0, 0, TAU); c.fill(); c.restore();
          c.stroke();
        } else {
          c.beginPath(); c.moveTo(x - mw, my - w * 0.01); c.quadraticCurveTo(x, my + w * (0.045 + 0.05 * st.smile), x + mw, my - w * 0.01); c.stroke();
        }
      }
      var STARS = [[0.07, 0.11, 0.032], [0.2, 0.05, 0.022], [0.37, 0.09, 0.018], [0.63, 0.08, 0.02], [0.8, 0.05, 0.024], [0.93, 0.13, 0.03], [0.5, 0.05, 0.016]];
      function paintPicture(g, w, h, withHeart) {
        var j;
        var sk = g.createLinearGradient(0, 0, 0, h);
        sk.addColorStop(0, mixHex('#9CC4FF', glow, 0.4)); sk.addColorStop(0.55, mixHex('#DCCFFF', primary, 0.22)); sk.addColorStop(1, mixHex('#FFE0EE', primary, 0.12));
        g.fillStyle = sk; g.fillRect(0, 0, w, h);
        var sg = g.createRadialGradient(w * 0.5, h * 0.62, 0, w * 0.5, h * 0.62, w * 0.42);
        sg.addColorStop(0, 'rgba(255,255,255,.6)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = sg; g.fillRect(0, 0, w, h);
        // tiny background dots
        seed = 17;
        g.fillStyle = 'rgba(255,255,255,.7)';
        for (j = 0; j < 26; j++) { g.beginPath(); g.arc(sr(0, w), sr(0, h * 0.55), sr(0.6, 1.6) * w / 400, 0, TAU); g.fill(); }
        // rainbow
        var rcx = w * 0.5, rcy = h * 0.8, R0 = w * 0.48, bwid = w * 0.042;
        for (j = 0; j < 6; j++) {
          var ro = R0 - j * bwid;
          g.beginPath(); g.arc(rcx, rcy, ro, Math.PI, TAU); g.arc(rcx, rcy, ro - bwid, TAU, Math.PI, true); g.closePath();
          var rg = g.createRadialGradient(rcx, rcy, ro - bwid, rcx, rcy, ro);
          rg.addColorStop(0, mixHex(RB[j], '#000000', 0.06)); rg.addColorStop(0.55, RB[j]); rg.addColorStop(1, mixHex(RB[j], '#FFFFFF', 0.28));
          g.fillStyle = rg; g.fill();
        }
        g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = Math.max(1, w * 0.007);
        for (j = 0; j < 6; j++) { g.beginPath(); g.arc(rcx, rcy, R0 - j * bwid - bwid * 0.28, Math.PI * 1.06, Math.PI * 1.94); g.stroke(); }
        g.strokeStyle = 'rgba(110,50,120,.4)'; g.lineWidth = Math.max(1, w * 0.006);
        g.beginPath(); g.arc(rcx, rcy, R0, Math.PI, TAU); g.stroke();
        g.beginPath(); g.arc(rcx, rcy, R0 - 6 * bwid, Math.PI, TAU); g.stroke();
        // stars
        for (j = 0; j < STARS.length; j++) {
          var S = STARS[j], sx = S[0] * w, sy = S[1] * h, srr = S[2] * w;
          starPath(g, sx, sy, srr, j * 0.3 - 0.4, 0.48, 0.22);
          g.fillStyle = j % 3 === 1 ? '#FFFFFF' : mixHex('#FFE27A', accent, 0.5); g.fill();
          g.strokeStyle = 'rgba(190,120,40,.7)'; g.lineWidth = Math.max(1, srr * 0.14); g.stroke();
          g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(sx - srr * 0.15, sy - srr * 0.2, srr * 0.2, 0, TAU); g.fill();
        }
        // hills with little flowers
        var hb = g.createLinearGradient(0, h * 0.78, 0, h);
        hb.addColorStop(0, mixHex('#A7E8B4', glow, 0.12)); hb.addColorStop(1, mixHex('#6FC88A', glow, 0.12));
        g.fillStyle = hb; g.beginPath(); g.moveTo(0, h);
        g.lineTo(0, h * 0.86); g.quadraticCurveTo(w * 0.25, h * 0.78, w * 0.52, h * 0.87); g.quadraticCurveTo(w * 0.8, h * 0.95, w, h * 0.84); g.lineTo(w, h); g.closePath(); g.fill();
        var hf = g.createLinearGradient(0, h * 0.86, 0, h);
        hf.addColorStop(0, mixHex('#8FDC9F', glow, 0.1)); hf.addColorStop(1, mixHex('#58B776', glow, 0.1));
        g.fillStyle = hf; g.beginPath(); g.moveTo(0, h);
        g.lineTo(0, h * 0.95); g.quadraticCurveTo(w * 0.3, h * 0.86, w * 0.6, h * 0.93); g.quadraticCurveTo(w * 0.85, h * 0.99, w, h * 0.9); g.lineTo(w, h); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(40,120,70,.35)'; g.lineWidth = Math.max(1, w * 0.004); g.stroke();
        seed = 29;
        for (j = 0; j < 16; j++) {
          var fx = sr(0.03, 0.97) * w, fy = h * sr(0.9, 0.98), fr = w * sr(0.008, 0.013), fc = [pinkP, '#FFFFFF', accent, glow][j % 4];
          g.fillStyle = fc;
          for (var pp = 0; pp < 5; pp++) { var pa = pp / 5 * TAU; g.beginPath(); g.arc(fx + Math.cos(pa) * fr, fy + Math.sin(pa) * fr, fr * 0.75, 0, TAU); g.fill(); }
          g.fillStyle = '#FFE27A'; g.beginPath(); g.arc(fx, fy, fr * 0.6, 0, TAU); g.fill();
        }
        // clouds at the rainbow's feet
        cloud(g, w * 0.13, h * 0.79, w * 0.15); cloud(g, w * 0.87, h * 0.79, w * 0.15);
        if (withHeart) drawHeart(g, w * 0.5, h * 0.6, w * 0.4, { open: 1, smile: 0.2, blush: 0.3, happy: false });
      }

      function buildPieces() {
        var bw = Lx.bw, bh = Lx.bh, cw = Lx.cw, ch = Lx.ch, n;
        pic.width = picBase.width = Math.max(1, Math.round(bw * DPR)); pic.height = picBase.height = Math.max(1, Math.round(bh * DPR));
        var g = pic.getContext('2d'); g.setTransform(DPR, 0, 0, DPR, 0, 0); paintPicture(g, bw, bh, true);
        var g2 = picBase.getContext('2d'); g2.setTransform(DPR, 0, 0, DPR, 0, 0); paintPicture(g2, bw, bh, false);
        // each piece's most colourful printed colour (for its butterflies)
        var data = null;
        try { data = g.getImageData(0, 0, pic.width, pic.height).data; } catch (e) { data = null; }
        for (n = 0; n < 9; n++) {
          var r = Math.floor(n / 3), c = n % 3;
          // the piece sprite: printed picture clipped to the jigsaw shape, a bevel and a fine cut line
          var cvp = spr[n] || document.createElement('canvas');
          cvp.width = Math.ceil((cw + 2 * M) * DPR); cvp.height = Math.ceil((ch + 2 * M) * DPR);
          var p = cvp.getContext('2d');
          p.setTransform(DPR, 0, 0, DPR, 0, 0);
          p.translate(M - c * cw, M - r * ch);
          p.save(); p.clip(piecePath[n]);
          p.drawImage(pic, 0, 0, bw, bh);
          var bev = Math.max(2, Lx.K * 0.035);
          var bg = p.createLinearGradient(c * cw, r * ch, (c + 1) * cw, (r + 1) * ch);
          bg.addColorStop(0, 'rgba(255,255,255,.75)'); bg.addColorStop(0.45, 'rgba(255,255,255,.15)'); bg.addColorStop(0.55, 'rgba(60,20,60,.12)'); bg.addColorStop(1, 'rgba(60,20,60,.45)');
          p.strokeStyle = bg; p.lineWidth = bev * 2; p.stroke(piecePath[n]);
          p.restore();
          p.strokeStyle = 'rgba(70,25,65,.55)'; p.lineWidth = 1; p.stroke(piecePath[n]);
          spr[n] = cvp;
          // colour pick: the two most colourful, clearly different printed hues on this piece
          var cand = [];
          if (data) {
            for (var sy = 0; sy < 6; sy++) for (var sx = 0; sx < 6; sx++) {
              var px = Math.min(pic.width - 1, Math.round(((c + (sx + 0.5) / 6) * cw) * DPR)), py = Math.min(pic.height - 1, Math.round(((r + (sy + 0.5) / 6) * ch) * DPR));
              var o = (py * pic.width + px) * 4, R = data[o], G = data[o + 1], B = data[o + 2];
              var mx = Math.max(R, G, B), mn = Math.min(R, G, B), sat = mx ? (mx - mn) / mx : 0;
              if (sat < 0.25) continue;
              var hue = mx === mn ? 0 : mx === R ? ((G - B) / (mx - mn) + 6) % 6 : mx === G ? (B - R) / (mx - mn) + 2 : (R - G) / (mx - mn) + 4;
              cand.push({ h: hue / 6, sc: sat * mx, col: '#' + (1 << 24 | R << 16 | G << 8 | B).toString(16).slice(1) });
            }
          }
          var used = [];
          for (var q2 = 0; q2 < n; q2++) used.push(pieceCol[q2][2], pieceCol[q2][3]);
          function pick(avoid) {
            var best = null, bs = -1;
            for (var ci = 0; ci < cand.length; ci++) {
              var dmin = 1;
              for (var ui = 0; ui < avoid.length; ui++) { var dh = Math.abs(cand[ci].h - avoid[ui]); dmin = Math.min(dmin, Math.min(dh, 1 - dh)); }
              var sc2 = cand[ci].sc * (0.25 + Math.min(0.5, dmin) * 2);
              if (sc2 > bs) { bs = sc2; best = cand[ci]; }
            }
            return best;
          }
          var c1 = pick(used), c2 = c1 ? pick(used.concat([c1.h, c1.h])) : null;
          if (!c1) c1 = { h: 0.92, col: pinkP };
          if (!c2) c2 = c1;
          pieceCol[n] = [c1.col, c2.col, c1.h, c2.h];
        }
      }

      function buildLayers() {
        back.width = cv.width; back.height = cv.height;
        var b = back.getContext('2d'), j;
        b.setTransform(DPR, 0, 0, DPR, 0, 0);
        b.lineJoin = 'round'; b.lineCap = 'round';
        var BX = Lx.BX, BY = Lx.BY, bw = Lx.bw, bh = Lx.bh, fr = Lx.fr, top = Lx.top, cx = Lx.cx, fl = Lx.floor;
        // soft glow behind the easel + floating bokeh (never above the clear line)
        b.save(); b.translate(cx, BY + bh * 0.55); b.scale(Math.max(bw * 1.1, W * 0.5), bh * 1.15);
        var rg = b.createRadialGradient(0, 0, 0, 0, 0, 1);
        rg.addColorStop(0, hexA(mixHex(pinkP, '#FFFFFF', 0.2), 0.24)); rg.addColorStop(0.5, hexA(primary, 0.1)); rg.addColorStop(1, hexA(primary, 0));
        b.fillStyle = rg; b.fillRect(-2, -2, 4, 4); b.restore();
        b.save(); b.beginPath(); b.rect(0, top + 0.1 * bh, W, H); b.clip();
        for (j = 0; j < bokeh.length; j++) {
          var Bk = bokeh[j], bx = Bk.fx * W, by = top + 0.1 * bh + Bk.fy * (H - top), br = Bk.r * Math.max(bh, W * 0.3);
          var bc = [primary, glow, accent, pinkP][Bk.col];
          var bkg = b.createRadialGradient(bx, by, 0, bx, by, br);
          bkg.addColorStop(0, hexA(bc, 0.16)); bkg.addColorStop(0.75, hexA(bc, 0.1)); bkg.addColorStop(1, hexA(bc, 0));
          b.fillStyle = bkg; b.beginPath(); b.arc(bx, by, br, 0, TAU); b.fill();
          b.strokeStyle = hexA(bc, 0.12); b.lineWidth = 1; b.beginPath(); b.arc(bx, by, br * 0.8, 0, TAU); b.stroke();
        }
        b.restore();
        // the round fluffy rug
        var rx = Math.min(W * 0.48, bw * 0.95), ry = bh * 0.14, rcy = fl + 0.03 * bh;
        b.fillStyle = 'rgba(10,0,15,.35)'; b.beginPath(); b.ellipse(cx, rcy + ry * 0.25, rx * 1.02, ry * 1.05, 0, 0, TAU); b.fill();
        var rings = [mixHex('#FFC9DF', primary, 0.35), mixHex('#FFF0F6', primary, 0.12), mixHex('#FFB3D1', primary, 0.4), mixHex('#FFF0F6', glow, 0.12), mixHex('#FFC9DF', glow, 0.35)];
        for (j = 0; j < rings.length; j++) {
          var kk = 1 - j * 0.18;
          b.fillStyle = rings[j]; b.beginPath(); b.ellipse(cx, rcy, rx * kk, ry * kk, 0, 0, TAU); b.fill();
        }
        b.save(); b.beginPath(); b.ellipse(cx, rcy, rx, ry, 0, 0, TAU); b.clip();
        var rsh = b.createLinearGradient(0, rcy - ry, 0, rcy + ry);
        rsh.addColorStop(0, 'rgba(20,0,30,.55)'); rsh.addColorStop(0.5, 'rgba(20,0,30,.25)'); rsh.addColorStop(1, 'rgba(20,0,30,.05)');
        b.fillStyle = rsh; b.fillRect(cx - rx, rcy - ry, rx * 2, ry * 2);
        b.restore();
        b.fillStyle = mixHex('#FFE3EF', primary, 0.15);
        for (j = 0; j < 40; j++) { var fa = j / 40 * TAU; b.beginPath(); b.arc(cx + Math.cos(fa) * rx, rcy + Math.sin(fa) * ry, Math.max(1.5, bh * 0.012), 0, TAU); b.fill(); }
        // the easel: back leg, front legs, crossbar, ledge
        var wood = '#C98A55', woodDk = '#7A4524', lw = Math.max(5, bh * 0.045);
        function plank(x0, y0, x1, y1, wd, c0, c1) {
          var dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy), nx = -dy / L * wd / 2, ny = dx / L * wd / 2;
          var pg = b.createLinearGradient(x0 - nx, y0 - ny, x0 + nx, y0 + ny);
          pg.addColorStop(0, c0); pg.addColorStop(0.45, c1); pg.addColorStop(1, c0);
          b.fillStyle = pg; b.beginPath(); b.moveTo(x0 - nx, y0 - ny); b.lineTo(x1 - nx, y1 - ny); b.lineTo(x1 + nx, y1 + ny); b.lineTo(x0 + nx, y0 + ny); b.closePath(); b.fill();
          b.strokeStyle = 'rgba(60,25,10,.75)'; b.lineWidth = 1; b.stroke();
        }
        var legTop = BY + bh * 0.25, ledgeY = BY + bh + fr;
        plank(cx, legTop, cx + 0.02 * bw, fl - 0.04 * bh, lw * 0.9, '#5B3018', '#8A5530');
        plank(BX + bw * 0.16, legTop, BX - bw * 0.02, fl + 0.02 * bh, lw, woodDk, wood);
        plank(BX + bw * 0.84, legTop, BX + bw * 1.02, fl + 0.02 * bh, lw, woodDk, wood);
        var cbY = lerp(ledgeY, fl, 0.55);
        plank(lerp(BX + bw * 0.16, BX - bw * 0.02, (cbY - legTop) / (fl - legTop)) - lw * 0.3, cbY, lerp(BX + bw * 0.84, BX + bw * 1.02, (cbY - legTop) / (fl - legTop)) + lw * 0.3, cbY, lw * 0.7, woodDk, wood);
        // pastel frame (tray) with an empty, softly shaded bed and a ghost of the picture
        var fx0 = BX - fr, fy0 = BY - fr, fw = bw + 2 * fr, fh = bh + 2 * fr, rad = fr * 0.9;
        b.fillStyle = 'rgba(10,0,15,.35)'; rrect(b, fx0 + 3, fy0 + 6, fw, fh, rad); b.fill();
        var fg = b.createLinearGradient(fx0, fy0, fx0 + fw, fy0 + fh);
        fg.addColorStop(0, mixHex('#FFE4F0', primary, 0.15)); fg.addColorStop(0.5, mixHex('#FFC2DC', primary, 0.3)); fg.addColorStop(1, mixHex('#E99BC0', primary, 0.35));
        b.fillStyle = fg; rrect(b, fx0, fy0, fw, fh, rad); b.fill();
        b.strokeStyle = mixHex('#8A3A6A', primary, 0.2); b.lineWidth = Math.max(1.2, bh * 0.006); b.stroke();
        b.strokeStyle = 'rgba(255,255,255,.6)'; b.lineWidth = Math.max(1, bh * 0.005); rrect(b, fx0 + fr * 0.18, fy0 + fr * 0.18, fw - fr * 0.36, fh - fr * 0.36, rad * 0.7); b.stroke();
        b.fillStyle = mixHex('#3A1C40', primary, 0.15); b.fillRect(BX, BY, bw, bh);
        b.save(); b.beginPath(); b.rect(BX, BY, bw, bh); b.clip();
        b.globalAlpha = 0.1; b.drawImage(pic, BX, BY, bw, bh); b.globalAlpha = 1;
        var ish = b.createLinearGradient(0, BY, 0, BY + bh * 0.12);
        ish.addColorStop(0, 'rgba(0,0,0,.45)'); ish.addColorStop(1, 'rgba(0,0,0,0)');
        b.fillStyle = ish; b.fillRect(BX, BY, bw, bh * 0.12);
        b.translate(BX, BY); b.strokeStyle = 'rgba(255,255,255,.14)'; b.lineWidth = 1; b.setLineDash([4, 4]); b.stroke(seamPath); b.setLineDash([]);
        b.restore();
        // little painted hearts + stars on the frame corners
        [[fx0 + fr * 0.5, fy0 + fr * 0.5], [fx0 + fw - fr * 0.5, fy0 + fr * 0.5], [fx0 + fr * 0.5, fy0 + fh - fr * 0.5], [fx0 + fw - fr * 0.5, fy0 + fh - fr * 0.5]].forEach(function (q, n) {
          if (n % 3 === 0) { heartPath(b, q[0], q[1], fr * 0.32); b.fillStyle = mixHex('#FF6FA5', primary, 0.2); }
          else { starPath(b, q[0], q[1], fr * 0.36, 0, 0.48, 0.22); b.fillStyle = mixHex('#FFE27A', accent, 0.5); }
          b.fill(); b.strokeStyle = 'rgba(120,40,80,.5)'; b.lineWidth = 1; b.stroke();
        });
        for (j = 0; j < 14; j++) {
          var u = (j + 0.5) / 14;
          b.fillStyle = j % 2 ? 'rgba(255,255,255,.7)' : hexA(glow, 0.7);
          b.beginPath(); b.arc(fx0 + fr * 1.4 + u * (fw - fr * 2.8), fy0 + fr * 0.5, fr * 0.09, 0, TAU); b.fill();
          b.beginPath(); b.arc(fx0 + fr * 1.4 + u * (fw - fr * 2.8), fy0 + fh - fr * 0.5, fr * 0.09, 0, TAU); b.fill();
        }
        // the ledge the frame rests on
        var lx0 = BX - fr * 1.6, lwid = bw + fr * 3.2, lh = Math.max(6, bh * 0.05);
        var lg = b.createLinearGradient(0, ledgeY - 2, 0, ledgeY + lh);
        lg.addColorStop(0, '#E9B07C'); lg.addColorStop(0.4, wood); lg.addColorStop(1, woodDk);
        b.fillStyle = lg; rrect(b, lx0, ledgeY - 2, lwid, lh, lh * 0.35); b.fill(); b.strokeStyle = 'rgba(60,25,10,.8)'; b.lineWidth = 1; b.stroke();
        // the puzzle box lid, leaning at the easel's foot (with the picture on it)
        var lidW = bw * 0.36, lidH = bh * 0.27, lidX = Lx.land ? BX - bw * 0.2 : BX + bw * 0.04, lidY = fl + 0.06 * bh;
        b.save(); b.translate(lidX + lidW / 2, lidY); b.rotate(-0.1);
        b.fillStyle = 'rgba(10,0,15,.35)'; b.fillRect(-lidW / 2 + 4, -lidH + 6, lidW, lidH);
        var lb = b.createLinearGradient(0, -lidH, 0, 0);
        lb.addColorStop(0, mixHex(primary, '#FFFFFF', 0.25)); lb.addColorStop(1, mixHex(primary, '#2A0A30', 0.25));
        b.fillStyle = lb; rrect(b, -lidW / 2, -lidH, lidW, lidH, lidH * 0.06); b.fill();
        b.strokeStyle = 'rgba(40,10,40,.7)'; b.lineWidth = 1; b.stroke();
        var pm = lidH * 0.12;
        b.drawImage(pic, -lidW / 2 + pm, -lidH + pm, lidW - 2 * pm, lidH - 2 * pm - lidH * 0.06);
        b.strokeStyle = 'rgba(255,255,255,.85)'; b.lineWidth = Math.max(1, pm * 0.25); b.strokeRect(-lidW / 2 + pm, -lidH + pm, lidW - 2 * pm, lidH - 2 * pm - lidH * 0.06);
        b.fillStyle = 'rgba(255,255,255,.18)'; b.beginPath(); b.moveTo(-lidW / 2, -lidH); b.lineTo(-lidW * 0.1, -lidH); b.lineTo(-lidW * 0.35, 0); b.lineTo(-lidW / 2, 0); b.closePath(); b.fill();
        b.restore();
        // two loose crayons-coloured blocks on the rug (right)
        var blk = bh * 0.1, bkx = Lx.land ? BX + bw * 1.12 : BX + bw * 0.82, bky = fl + 0.07 * bh;
        [[0, 0, glow], [blk * 0.95, -blk * 0.08, accent], [blk * 0.45, -blk * 0.95, pinkP]].forEach(function (q, n) {
          var x = bkx + q[0], y = bky + q[1];
          b.fillStyle = 'rgba(10,0,15,.3)'; b.fillRect(x - blk / 2 + 3, y - blk + 4, blk, blk);
          b.fillStyle = q[2]; rrect(b, x - blk / 2, y - blk, blk, blk, blk * 0.15); b.fill();
          b.fillStyle = 'rgba(0,0,0,.15)'; b.fillRect(x + blk * 0.25, y - blk, blk * 0.25, blk);
          b.strokeStyle = 'rgba(40,10,40,.6)'; b.lineWidth = 1; rrect(b, x - blk / 2, y - blk, blk, blk, blk * 0.15); b.stroke();
          b.fillStyle = 'rgba(255,255,255,.85)';
          if (n === 0) heartPath(b, x - blk * 0.05, y - blk * 0.5, blk * 0.22);
          else if (n === 1) starPath(b, x - blk * 0.05, y - blk * 0.5, blk * 0.28, 0, 0.48, 0.22);
          else { b.beginPath(); b.arc(x - blk * 0.05, y - blk * 0.5, blk * 0.18, 0, TAU); }
          b.fill();
        });
      }
      function rrect(c, x, y, w, h, r) {
        c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
        c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h);
        c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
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
        buildPieces();
        buildLayers();
        for (var j = 0; j < bflies.length; j++) bflies[j].ok = false;
      }

      // ─── sprites (off-DOM) ───
      function mkGlow(c0, c1, c2, c3) {
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, c0); gr.addColorStop(0.2, c1); gr.addColorStop(0.5, c2); gr.addColorStop(1, c3);
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
      }
      var soft = mkGlow('rgba(255,255,255,1)', 'rgba(255,255,255,.55)', 'rgba(255,255,255,.14)', 'rgba(255,255,255,0)');
      var gold = mkGlow('rgba(255,255,235,1)', 'rgba(255,230,150,.75)', 'rgba(255,200,110,.2)', 'rgba(255,200,110,0)');
      var pinkG = mkGlow('rgba(255,235,245,1)', 'rgba(255,160,205,.7)', 'rgba(255,120,185,.2)', 'rgba(255,120,185,0)');
      var shadowS = mkGlow('rgba(15,0,20,.7)', 'rgba(15,0,20,.6)', 'rgba(15,0,20,.3)', 'rgba(15,0,20,0)');
      fit();
      window.addEventListener('resize', fit);

      // ─── praise + points ───
      var txt = document.createElement('div');
      txt.dir = 'rtl';
      txt.textContent = praise;
      txt.style.cssText =
        'position:absolute;left:50%;top:13%;transform:translate(-50%,-50%) scale(0);opacity:0;' +
        'font-weight:900;white-space:nowrap;text-align:center;will-change:transform,opacity;' +
        'color:' + textCol + ';font-size:' + (isSuper ? 'clamp(34px,8vw,84px)' : 'clamp(28px,5.6vw,58px)') + ';' +
        'text-shadow:0 0 18px ' + hexA(primary, 0.95) + ',0 0 46px ' + hexA(pinkP, 0.55) + ',0 2px 5px rgba(0,0,0,.45)';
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
      // where a piece is at time t: {x,y} = its centre on screen, rot, sc, lift (0 = lying in the frame), a
      var PS = { x: 0, y: 0, rot: 0, sc: 1, lift: 0, a: 1, vis: false };
      function pieceAt(n, t) {
        var P = pieces[n], hx = Lx.BX + (P.c + 0.5) * Lx.cw, hy = Lx.BY + (P.r + 0.5) * Lx.ch;
        var q = (t - (P.arrive - P.fd)) / P.fd;
        PS.vis = q > 0; PS.x = hx; PS.y = hy; PS.rot = 0; PS.sc = 1; PS.lift = 0; PS.a = 1;
        if (!PS.vis) return PS;
        if (q < 1) {
          var sx, sy, cx2, cy2, u;
          if (n === 4) {             // the face piece floats up slowly from below, swaying
            u = easeInOut(q);
            sx = hx; sy = H + Lx.ch * 0.9;
            PS.x = hx + Math.sin(q * Math.PI * 2) * 0.18 * Lx.bw * (1 - u);
            PS.y = lerp(sy, hy, u);
            PS.rot = P.rot0 * Math.sin(q * Math.PI * 2.5) * (1 - u);
            PS.sc = 1 + 0.16 * (1 - u);
          } else {
            u = 1 - Math.pow(1 - q, 2.2);
            sx = FROM[n][0] * W; sy = Math.max(Lx.top + Lx.K, FROM[n][1] * H);
            cx2 = lerp(sx, hx, 0.55) + P.sway * W; cy2 = Math.max(Lx.top + Lx.K * 0.9, Math.min(sy, hy) - 0.25 * Math.abs(sx - hx));
            var m1 = 1 - u;
            PS.x = m1 * m1 * sx + 2 * m1 * u * cx2 + u * u * hx;
            PS.y = m1 * m1 * sy + 2 * m1 * u * cy2 + u * u * hy;
            PS.rot = P.rot0 * Math.pow(1 - u, 1.3);
            PS.sc = 1 + 0.2 * (1 - u);
          }
          PS.lift = 1 - u;
          return PS;
        }
        // "click": a small press + pop when it snaps in
        var dq = (t - P.arrive) / 170;
        if (dq < 1) PS.sc = 1 - 0.05 * Math.sin(dq * Math.PI) * (1 - dq) + 0.03 * Math.sin(dq * Math.PI * 2) * (1 - dq);
        // super: lift off the board → poof into butterflies
        if (P.lift0 !== undefined && t > P.lift0) {
          var lq = clamp01((t - P.lift0) / ms(T.liftD)), le = easeOut(lq);
          PS.x = hx + (P.c - 1) * 0.12 * Lx.bw * le;
          PS.y = hy - (0.1 + (2 - P.r) * 0.02) * Lx.bh * le + (P.r - 1) * 0.04 * Lx.bh * le;
          PS.rot = (P.c - 1 || 0.5) * 0.25 * le * Math.sin(lq * Math.PI * 1.5);
          PS.sc = 1 + 0.1 * le; PS.lift = le;
          var pq = (t - P.lift0 - ms(T.liftD)) / 160;
          if (pq > 0) { PS.sc *= 1 - 0.5 * clamp01(pq); PS.a = 1 - clamp01(pq); if (pq >= 1) PS.vis = false; }
        }
        return PS;
      }
      function drawPiece(n, x, y, rot, sc, lift, a) {
        var cw = Lx.cw, ch = Lx.ch;
        if (lift > 0.01) {
          var off = Lx.K * 0.18 * lift;
          ctx.globalAlpha = 0.55 * a * (0.4 + 0.6 * lift);
          ctx.save(); ctx.translate(x + off * 0.6, y + off); ctx.rotate(rot); ctx.scale(sc * 1.05, sc * 1.05);
          ctx.drawImage(shadowS, -cw * 0.62, -ch * 0.62, cw * 1.24, ch * 1.24);
          ctx.restore();
          ctx.globalAlpha = 1;
        }
        ctx.globalAlpha = a;
        ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
        ctx.drawImage(spr[n], -cw / 2 - M, -ch / 2 - M, cw + 2 * M, ch + 2 * M);
        ctx.restore();
        ctx.globalAlpha = 1;
      }
      // a butterfly: wings from the piece colour, open = 0..1 (closing flaps), heading = rotation
      function butterfly(x, y, sz, heading, open, col, a) {
        var lite = mixHex(col, '#FFFFFF', 0.55), dark = mixHex(col, '#3A0A3A', 0.5);
        ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(heading);
        var ow = 0.18 + 0.82 * open;
        for (var sd = -1; sd <= 1; sd += 2) {
          ctx.save(); ctx.scale(sd * ow, 1);
          var wg = ctx.createLinearGradient(0, 0, sz, 0);
          wg.addColorStop(0, lite); wg.addColorStop(0.55, col); wg.addColorStop(1, mixHex(col, '#000000', 0.08));
          ctx.fillStyle = wg; ctx.strokeStyle = dark; ctx.lineWidth = Math.max(1, sz * 0.06) / Math.max(0.3, ow);
          ctx.beginPath(); ctx.moveTo(0, -sz * 0.05);
          ctx.bezierCurveTo(sz * 0.25, -sz * 0.75, sz * 1.0, -sz * 0.85, sz * 0.95, -sz * 0.3);
          ctx.bezierCurveTo(sz * 0.92, -sz * 0.05, sz * 0.45, sz * 0.02, 0, sz * 0.02); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, sz * 0.02);
          ctx.bezierCurveTo(sz * 0.5, sz * 0.02, sz * 0.78, sz * 0.32, sz * 0.55, sz * 0.58);
          ctx.bezierCurveTo(sz * 0.36, sz * 0.76, sz * 0.1, sz * 0.45, 0, sz * 0.2); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,.85)';
          ctx.beginPath(); ctx.arc(sz * 0.62, -sz * 0.42, sz * 0.1, 0, TAU); ctx.fill();
          ctx.beginPath(); ctx.arc(sz * 0.4, sz * 0.32, sz * 0.065, 0, TAU); ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = '#3A1436';
        ctx.beginPath(); ctx.ellipse(0, sz * 0.06, sz * 0.075, sz * 0.36, 0, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(0, -sz * 0.33, sz * 0.09, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#3A1436'; ctx.lineWidth = Math.max(1, sz * 0.045); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-sz * 0.03, -sz * 0.4); ctx.quadraticCurveTo(-sz * 0.12, -sz * 0.62, -sz * 0.24, -sz * 0.66); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(sz * 0.03, -sz * 0.4); ctx.quadraticCurveTo(sz * 0.12, -sz * 0.62, sz * 0.24, -sz * 0.66); ctx.stroke();
        ctx.fillStyle = '#3A1436';
        ctx.beginPath(); ctx.arc(-sz * 0.25, -sz * 0.67, sz * 0.04, 0, TAU); ctx.arc(sz * 0.25, -sz * 0.67, sz * 0.04, 0, TAU); ctx.fill();
        ctx.restore();
      }
      // where butterfly j is at time t (born at its piece's poof; swirls; lands on the heart)
      var BP = { x: 0, y: 0 };
      function bflyAt(j, t) {
        var B = bflies[j], P = pieces[B.piece], born = P.lift0 + ms(T.liftD);
        if (!B.ok) { pieceAt(B.piece, born); B.x0 = PS.x + B.dx * Lx.cw; B.y0 = PS.y + B.dy * Lx.ch; B.ok = true; }
        var age = (t - born) / 1000, cx = Lx.cx, cy = Lx.cy - 0.05 * Lx.bh;
        var a0 = Math.atan2((B.y0 - cy) / 0.75, B.x0 - cx), r0 = Math.sqrt((B.x0 - cx) * (B.x0 - cx) + (B.y0 - cy) * (B.y0 - cy) / 0.5625);
        var rS = B.rr * Math.min(Lx.bw * 1.15, W * 0.46);
        var ang = a0 + B.w * age, rad = lerp(r0, rS, smooth(age / 0.6));
        var x = cx + Math.cos(ang) * rad + Math.sin(t * 0.004 + B.ph) * 0.03 * Lx.bh;
        var y = cy + Math.sin(ang) * rad * 0.7 + Math.sin(t * 0.0065 + B.ph * 1.7) * 0.05 * Lx.bh;
        var lq = clamp01((t - ms(T.land[0]) - (j % 6) * 25) / (ms(T.land[1]) - ms(T.land[0])));
        var e = easeInOut(lq);
        var hp = Lx.hp[B.slot];
        BP.x = lerp(x, hp[0], e); BP.y = Math.max(Lx.top + Lx.bsz * 1.2, lerp(y, hp[1], e));
        BP.e = e;
        return BP;
      }

      var raf = 0, killed = false, t0 = performance.now();
      var OUT = { x: 0, y: 0 };
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280);
        cv.style.opacity = Math.min(clamp01(t / 220), gFade).toFixed(3);
        ctx.clearRect(0, 0, W, H);
        var j, n, q, a, x, y;
        var BX = Lx.BX, BY = Lx.BY, bw = Lx.bw, bh = Lx.bh, K = Lx.K;
        ctx.drawImage(back, 0, 0, W, H);

        // twinkles around the room
        ctx.globalCompositeOperation = 'lighter';
        for (j = 0; j < 7; j++) {
          var tk = 0.5 + 0.5 * Math.sin(t * 0.0035 + j * 2.1);
          x = W * ((j * 0.37 + 0.08) % 1); y = Lx.top + 0.15 * bh + ((j * 0.53 + 0.2) % 1) * (Lx.floor - Lx.top - 0.3 * bh);
          if (Math.abs(x - Lx.cx) < bw * 0.62 && y > BY - Lx.fr * 2 && y < BY + bh + Lx.fr * 2) continue;
          ctx.fillStyle = 'rgba(255,250,235,' + (0.2 + 0.55 * tk).toFixed(3) + ')';
          sparkPath(ctx, x, y, (2.5 + 4 * tk) * Math.max(0.8, unit * 1.3)); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';

        // 1. pieces lying in the frame, then the seamless picture fading in over them
        var faceIn = t >= pieces[4].arrive;
        var cf = smooth(prog(t, T.xf));
        var liftOn = isSuper && t > pieces[LIFT_ORDER[0]].lift0 - 60;
        if (liftOn) cf = 0;
        if (cf < 1) {
          for (n = 0; n < 9; n++) {
            pieceAt(n, t);
            if (!PS.vis || PS.lift > 0.001 || t < pieces[n].arrive) continue;
            drawPiece(n, PS.x, PS.y, PS.rot, PS.sc, 0, PS.a);
          }
        }
        var aliveT = t - ms(T.alive);
        if (cf > 0) {
          ctx.globalAlpha = cf;
          ctx.drawImage(picBase, BX, BY, bw, bh);
          ctx.globalAlpha = 1;
          // the rainbow shimmers: a sweep of light + sparkles riding the bands
          if (aliveT > 0) {
            ctx.save();
            ctx.beginPath(); ctx.arc(Lx.rcx, Lx.rcy, Lx.rR0, Math.PI, TAU); ctx.arc(Lx.rcx, Lx.rcy, Lx.rR1, TAU, Math.PI, true); ctx.closePath(); ctx.clip();
            ctx.globalCompositeOperation = 'lighter';
            var ph = (aliveT / 1100) % 1.25, sxx = BX + bw * (-0.25 + 1.5 * ph);
            var sh = ctx.createLinearGradient(sxx - bw * 0.16, 0, sxx + bw * 0.16, 0);
            sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(0.5, 'rgba(255,255,255,' + (0.55 * cf).toFixed(3) + ')'); sh.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.fillStyle = sh; ctx.fillRect(BX, BY, bw, bh);
            ctx.restore();
            ctx.globalCompositeOperation = 'lighter';
            for (j = 0; j < 6; j++) {
              var sa = Math.PI * (1.08 + 0.84 * (((aliveT / 1600) + j / 6) % 1)), srad = lerp(Lx.rR0, Lx.rR1, (j % 3 + 0.5) / 3);
              var tw2 = Math.sin(((aliveT / 1600) + j / 6) % 1 * Math.PI);
              ctx.fillStyle = 'rgba(255,255,255,' + (0.9 * tw2 * cf).toFixed(3) + ')';
              sparkPath(ctx, Lx.rcx + Math.cos(sa) * srad, Lx.rcy + Math.sin(sa) * srad, K * 0.09 * tw2); ctx.fill();
            }
            for (j = 0; j < STARS.length; j++) {
              var st2 = 0.5 + 0.5 * Math.sin(aliveT * 0.008 + j * 1.9);
              glowDot(gold, BX + STARS[j][0] * bw, BY + STARS[j][1] * bh, STARS[j][2] * bw * (1.4 + 0.8 * st2), 0.45 * st2 * cf);
              ctx.fillStyle = 'rgba(255,255,240,' + (0.8 * st2 * cf).toFixed(3) + ')';
              sparkPath(ctx, BX + STARS[j][0] * bw, BY + STARS[j][1] * bh, STARS[j][2] * bw * (1.2 + 1.2 * st2)); ctx.fill();
            }
            ctx.globalCompositeOperation = 'source-over';
          }
          // the heart comes alive: beats, blinks, smiles big
          var sq = prog(t, T.smile), beat = aliveT > 0 ? Math.pow(Math.max(0, Math.sin(aliveT * 0.0085)), 6) : 0;
          var bl = 1;
          for (j = 0; j < T.blink.length; j++) { q = (t - ms(T.blink[j])) / 200; if (q > 0 && q < 1) bl = Math.abs(Math.cos(q * Math.PI)); }
          ctx.globalAlpha = cf;
          if (aliveT > 0) {
            ctx.globalCompositeOperation = 'lighter';
            glowDot(pinkG, Lx.hx, Lx.hy, Lx.hw * (0.8 + 0.1 * beat), (0.12 + 0.18 * beat) * cf);
            ctx.globalCompositeOperation = 'source-over';
          }
          drawHeart(ctx, Lx.hx, Lx.hy, Lx.hw * (1 + 0.05 * beat + 0.04 * Math.sin(Math.PI * sq)), { open: bl, smile: 0.2 + 0.8 * easeOutBack(sq), blush: 0.3 + 0.7 * sq, happy: false });
          ctx.globalAlpha = 1;
        }
        // the frame's inner rim lights up when the picture is whole
        var seamQ = prog(t, T.seam);
        if (seamQ > 0 && seamQ < 1 && !liftOn) {
          var sa2 = Math.sin(seamQ * Math.PI);
          ctx.save(); ctx.translate(BX, BY);
          ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          ctx.strokeStyle = hexA(accent, 0.45 * sa2); ctx.lineWidth = K * 0.1 * (0.6 + 0.4 * sa2); ctx.stroke(seamPath);
          ctx.strokeStyle = 'rgba(255,255,255,' + (0.95 * sa2).toFixed(3) + ')'; ctx.lineWidth = Math.max(1.5, K * 0.022); ctx.stroke(seamPath);
          ctx.restore();
          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = 'rgba(255,240,200,' + (0.6 * sa2).toFixed(3) + ')'; ctx.lineWidth = Math.max(2, K * 0.04);
          ctx.strokeRect(BX - 1, BY - 1, bw + 2, bh + 2);
          ctx.globalCompositeOperation = 'source-over';
        }
        // super: a quick seam flash as the picture breaks back into pieces
        if (isSuper) {
          var fq = (t - pieces[LIFT_ORDER[0]].lift0 + 80) / 300;
          if (fq > 0 && fq < 1) {
            ctx.save(); ctx.translate(BX, BY); ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = 'rgba(255,255,255,' + (0.9 * Math.sin(fq * Math.PI)).toFixed(3) + ')'; ctx.lineWidth = Math.max(1.5, K * 0.03); ctx.stroke(seamPath);
            ctx.restore(); ctx.globalCompositeOperation = 'source-over';
          }
        }

        // 2. flying pieces (and lifting ones in the super)
        for (j = 0; j <= ORDER.length; j++) {
          n = j < ORDER.length ? ORDER[j] : 4;
          pieceAt(n, t);
          if (!PS.vis || (PS.lift <= 0.001)) continue;
          if (n === 4 && t < pieces[4].arrive) {
            ctx.globalCompositeOperation = 'lighter';
            glowDot(gold, PS.x, PS.y, K * 1.4, 0.6);
            for (k = 1; k <= 4; k++) {
              var sy3 = PS.y + k * K * 0.28, sx3 = PS.x + Math.sin(t * 0.01 + k * 1.7) * K * 0.25;
              ctx.fillStyle = 'rgba(255,245,215,' + (0.7 - k * 0.15).toFixed(3) + ')';
              sparkPath(ctx, sx3, sy3, K * (0.09 - k * 0.012)); ctx.fill();
            }
            ctx.globalCompositeOperation = 'source-over';
          }
          drawPiece(n, PS.x, PS.y, PS.rot, PS.sc, PS.lift, PS.a);
        }

        // 3. click! flash + ring + corner sparks as each piece snaps in
        ctx.globalCompositeOperation = 'lighter';
        for (n = 0; n < 9; n++) {
          var P = pieces[n], dt = t - P.arrive, big = n === 4 ? 1.35 : 1;
          if (dt < 0 || dt > 520 * (n === 4 ? 1.3 : 1)) continue;
          q = dt / (520 * (n === 4 ? 1.3 : 1));
          var hx = BX + (P.c + 0.5) * Lx.cw, hy = BY + (P.r + 0.5) * Lx.ch;
          if (dt < 200 && !liftOn) {      // the piece itself flashes
            ctx.globalAlpha = 0.35 * (1 - dt / 200);
            ctx.drawImage(spr[n], hx - Lx.cw / 2 - M, hy - Lx.ch / 2 - M, Lx.cw + 2 * M, Lx.ch + 2 * M);
            ctx.globalAlpha = 1;
          }
          glowDot(soft, hx, hy, K * 0.9 * big * (0.7 + 0.5 * q), 0.5 * (1 - q) * (1 - q));
          ctx.strokeStyle = hexA(n % 2 ? accent : '#FFFFFF', 0.85 * (1 - q));
          ctx.lineWidth = (1 + 2.2 * (1 - q)) * Math.max(1, unit * 1.2);
          ctx.beginPath(); ctx.arc(hx, hy, K * (0.3 + 0.42 * easeOut(q)) * big, 0, TAU); ctx.stroke();
          for (k = 0; k < 4; k++) {
            var ca = Math.PI / 4 + k * Math.PI / 2, cd = K * (0.55 + 0.45 * easeOut(q)) * big;
            ctx.fillStyle = hexA(k % 2 ? glow : '#FFFFFF', 1 - q);
            sparkPath(ctx, hx + Math.cos(ca) * cd * 1.15, Math.max(Lx.top + 6, hy + Math.sin(ca) * cd), K * 0.1 * big * (1 - 0.6 * q)); ctx.fill();
          }
          if (n === 4) {
            for (k = 0; k < 10; k++) {
              var ba = k / 10 * TAU + 0.2, bd = K * (0.5 + 1.3 * easeOut(q));
              ctx.fillStyle = hexA([accent, '#FFFFFF', pinkP, glow][k % 4], 1 - q);
              sparkPath(ctx, hx + Math.cos(ba) * bd * 1.3, Math.max(Lx.top + 6, hy + Math.sin(ba) * bd), K * 0.12 * (1 - 0.5 * q)); ctx.fill();
            }
          }
        }
        ctx.globalCompositeOperation = 'source-over';
        // happy hearts + sparkles pop around the picture once it is alive
        if (aliveT > 0) {
          for (j = 0; j < 4; j++) {
            var hq = (aliveT - j * 160) / 1000;
            if (hq <= 0 || hq >= 1) continue;
            var hsd = j % 2 ? 1 : -1;
            x = Lx.hx + hsd * Lx.hw * (0.62 + 0.15 * j / 3) + Math.sin(hq * 6 + j) * K * 0.08;
            y = Lx.hy - Lx.hw * 0.25 - easeOut(hq) * K * 0.9;
            var hr = K * (0.11 + 0.02 * j) * easeOutBack(clamp01(hq * 4));
            ctx.globalAlpha = Math.min(1, hq * 6) * (1 - hq) * (isSuper && t > pieces[LIFT_ORDER[0]].lift0 ? 0 : 1);
            heartPath(ctx, x, y, hr); ctx.fillStyle = j % 2 ? pinkP : '#FFFFFF'; ctx.fill();
            ctx.strokeStyle = 'rgba(160,30,90,.6)'; ctx.lineWidth = 1; ctx.stroke();
            ctx.globalAlpha = 1;
          }
        }

        // 4. super: butterflies swirl and land as a big glowing heart, with confetti
        if (isSuper) {
          var hg = clamp01((t - ms(T.heart)) / 450);
          if (hg > 0) {
            var pulse = 1 + 0.04 * Math.sin((t - ms(T.heart)) * 0.009);
            ctx.save(); ctx.translate(Lx.hcx, Lx.hcy); ctx.scale(Lx.hk * 0.9 * pulse, Lx.hk * 0.9 * pulse);
            ctx.beginPath();
            for (j = 0; j < HEART.out.length; j++) { if (j) ctx.lineTo(HEART.out[j][0], HEART.out[j][1]); else ctx.moveTo(HEART.out[j][0], HEART.out[j][1]); }
            ctx.closePath();
            var hgr = ctx.createRadialGradient(-4, -3, 1, 0, 2, 19);
            hgr.addColorStop(0, hexA('#FFFFFF', 0.95 * hg)); hgr.addColorStop(0.4, hexA(mixHex(pinkP, '#FFFFFF', 0.25), 0.9 * hg)); hgr.addColorStop(1, hexA(mixHex(primary, pinkP, 0.4), 0.85 * hg));
            ctx.fillStyle = hgr; ctx.fill();
            ctx.lineWidth = 2.2 / (Lx.hk * 0.9); ctx.strokeStyle = hexA('#FFFFFF', 0.9 * hg); ctx.stroke();
            ctx.fillStyle = hexA('#FFFFFF', 0.7 * hg); ctx.beginPath(); ctx.ellipse(-8.5, -6.5, 3.2, 1.4, -0.75, 0, TAU); ctx.fill();
            ctx.restore();
            ctx.globalCompositeOperation = 'lighter';
            glowDot(pinkG, Lx.hcx, Lx.hcy + 2 * Lx.hk, Lx.hk * 30 * pulse, 0.7 * hg);
            var rq = (t - ms(T.heart)) / 700;
            if (rq > 0 && rq < 1) {
              ctx.strokeStyle = hexA('#FFFFFF', 0.8 * (1 - rq)); ctx.lineWidth = 3 * (1 - rq) + 1;
              ctx.save(); ctx.translate(Lx.hcx, Lx.hcy); var rs = Lx.hk * (0.95 + 0.35 * easeOut(rq)); ctx.scale(rs, rs);
              ctx.beginPath();
              for (j = 0; j < HEART.out.length; j++) { if (j) ctx.lineTo(HEART.out[j][0], HEART.out[j][1]); else ctx.moveTo(HEART.out[j][0], HEART.out[j][1]); }
              ctx.closePath(); ctx.lineWidth = (3 * (1 - rq) + 1) / rs; ctx.stroke(); ctx.restore();
            }
            ctx.globalCompositeOperation = 'source-over';
          }
          // poofs where the pieces turn into butterflies
          ctx.globalCompositeOperation = 'lighter';
          for (n = 0; n < 9; n++) {
            var pt0 = pieces[n].lift0 + ms(T.liftD), pq2 = (t - pt0) / 420;
            if (pq2 <= 0 || pq2 >= 1) continue;
            pieceAt(n, pt0);
            glowDot(soft, PS.x, PS.y, K * (0.6 + 0.5 * pq2), 0.7 * (1 - pq2));
            for (k = 0; k < 6; k++) {
              var pa = k / 6 * TAU + n, pd = K * (0.2 + 0.6 * easeOut(pq2));
              ctx.fillStyle = hexA(k % 2 ? pieceCol[n][k % 4 === 1 ? 0 : 1] : '#FFFFFF', 1 - pq2);
              sparkPath(ctx, PS.x + Math.cos(pa) * pd, Math.max(Lx.top + 6, PS.y + Math.sin(pa) * pd), K * 0.09 * (1 - pq2 * 0.5)); ctx.fill();
            }
          }
          ctx.globalCompositeOperation = 'source-over';
          for (j = 0; j < bflies.length; j++) {
            var B = bflies[j], born = pieces[B.piece].lift0 + ms(T.liftD) + 40;
            if (t < born) continue;
            bflyAt(j, t); var bx0 = BP.x, by0 = BP.y, be = BP.e;
            bflyAt(j, t - 30);
            var head = Math.atan2(by0 - BP.y, bx0 - BP.x) + Math.PI / 2;
            head = Math.atan2(Math.sin(head), Math.cos(head));
            head = lerp(Math.max(-0.9, Math.min(0.9, head)), (bx0 - Lx.hcx) * 0.0006, be);
            var openW = be > 0.95 ? 0.65 + 0.35 * Math.abs(Math.sin(t * 0.006 + B.ph)) : Math.abs(Math.sin(t * B.fl + B.ph));
            var bsz = Lx.bsz * (B.big ? 1 : 0.8) * easeOutBack(clamp01((t - born) / 260));
            ctx.globalCompositeOperation = 'lighter';
            if (be > 0.9) glowDot(soft, bx0, by0, bsz * 2.2, 0.35 * be);
            if (be < 0.98) {      // a glitter trail shows the swirl
              for (k = 1; k <= 5; k++) {
                if (t - k * 45 < born) break;
                bflyAt(j, t - k * 45);
                ctx.fillStyle = hexA(k % 2 ? '#FFFFFF' : pieceCol[B.piece][B.big ? 0 : 1], (0.8 - k * 0.14) * (1 - be));
                sparkPath(ctx, BP.x, BP.y + bsz * 0.1, bsz * (0.32 - k * 0.045)); ctx.fill();
              }
            }
            ctx.globalCompositeOperation = 'source-over';
            butterfly(bx0, by0, bsz, head, openW, pieceCol[B.piece][B.big ? 0 : 1], 1);
          }
          // confetti burst from the heart (with air drag, so it puffs out and flutters down)
          var ct = t - ms(T.conf);
          if (ct > 0) {
            var gc = 1.7 * bh, kd = 2.6, V = 1.9 * bh;
            var room = Lx.hcy - Lx.top - 0.08 * bh;
            for (j = 0; j < conf.length; j++) {
              var Cf = conf[j], te = (ct - Cf.dl) / 1000;
              if (te <= 0) continue;
              var E = (1 - Math.exp(-kd * te)) / kd;
              var vx = Math.cos(Cf.a) * V * Cf.v * 1.35, vy = Math.max(-room * kd, Math.sin(Cf.a) * V * Cf.v);
              x = Lx.hcx + vx * E + Math.sin(te * Cf.flut + Cf.ph) * 0.04 * bh * clamp01(te * 2);
              y = Lx.hcy + vy * E + (gc / kd) * (te - E);
              var ca2 = clamp01(te * 10);
              ctx.save(); ctx.globalAlpha = ca2; ctx.translate(x, y); ctx.rotate(Cf.rot + Cf.spin * te);
              ctx.fillStyle = Cf.col;
              var csz = bh * 0.045;
              if (Cf.circ) { ctx.beginPath(); ctx.arc(0, 0, csz * 0.32, 0, TAU); ctx.fill(); }
              else { ctx.scale(1, Math.abs(Math.sin(te * Cf.flut * 1.3 + Cf.ph)) * 0.8 + 0.2); ctx.fillRect(-csz * Cf.w / 2, -csz * Cf.h / 2, csz * Cf.w, csz * Cf.h); }
              ctx.restore();
            }
          }
        }

        // 5. praise + points
        var tp = clamp01((t - txtAt) / 320);
        txt.style.transform = 'translate(-50%,-50%) scale(' + (tp > 0 ? easeOutBack(tp) * (1 + 0.03 * Math.sin(t * 0.004)) : 0) + ')';
        txt.style.opacity = String(Math.min(tp * 2, 1) * gFade);
        if (ptsEl) {
          var pq3 = clamp01((t - txtAt - 280) / 300);
          ptsEl.style.transform = 'translate(-50%,-50%) scale(' + (pq3 > 0 ? easeOutBack(pq3) : 0) + ')';
          ptsEl.style.opacity = String(Math.min(pq3 * 2, 1) * gFade);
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
        back.width = back.height = 0; pic.width = pic.height = 0; picBase.width = picBase.height = 0;
        for (var j = 0; j < spr.length; j++) spr[j].width = 0;
        soft = gold = pinkG = shadowS = null;
      };
    }
  });
})();
