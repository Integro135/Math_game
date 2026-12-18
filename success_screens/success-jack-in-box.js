/* success-jack-in-box.js — מסך הצלחה: קֻפְסַת הַפְתָּעוֹת 🧸
   פינת משחקים לילית: אלומת זרקור רכה נופלת על שטיח עגול ופסים פסטליים עם
   פרנזים, קוביות משחק וכדור בצד. על השטיח קופסת הפתעות פסטלית (נקודות פולקה,
   כוכב זהב בחזית, סרט קישוט עם חרוזים לאורך השוליים, מכסה תכלת וידית סיבוב בצד).
   המצלמה מתחילה קרוב: הידית מסתובבת ותווי מוזיקה צבעוניים מתעופפים ממנה, הקופסה
   רועדת יותר ויותר והמכסה מקפץ — ופּוֹפּ! המכסה נפתח בבת אחת, המצלמה נסוגה, וראש
   של חד-קרן חמוד על קפיץ מתפתל מזנק החוצה ב"בּוֹיְנְג" (מתיחה וכיווץ, קווי מהירות),
   מתנדנד מצד לצד על הקפיץ ונרגע — עיניים גדולות ונוצצות, רעמה מתולתלת בצבעי
   הערכה, קרן זהב מסולסלת וצווארון מסולסל — בזמן שקונפטי וסרטים מסולסלים עפים.
   בסופר: אחרי הקפיצה הקרן יורה קשת בענן על פני השמיים (נמתחת לגובה במסך צר),
   פיצוצי כוכבים מתפוצצים לאורכה בזה אחר זה, היא נוחתת על ענן קטן ומחייך,
   והחרוזים על שולי הקופסה נדלקים כמו נורות של מרקיזה עם אורות רצים.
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
  function hash(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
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
  function heartShape(ctx, x, y, r) {
    ctx.beginPath();
    ctx.moveTo(x, y + r * 0.9);
    ctx.bezierCurveTo(x - r * 1.25, y + r * 0.05, x - r * 0.75, y - r * 1.05, x, y - r * 0.45);
    ctx.bezierCurveTo(x + r * 0.75, y - r * 1.05, x + r * 1.25, y + r * 0.05, x, y + r * 0.9);
    ctx.closePath();
  }
  // five-point star with softly rounded tips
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

  // ─── geometry, in box units (1 = the box's front width), y down ───
  // the scene origin is the floor under the box, on the unicorn's axis; the box front is centred at BXO
  var DX = 0.36, DY = -0.24, BXO = -DX / 2;             // oblique depth vector (front → back); box front centre
  var OPEN_Y = -1 + DY / 2;                             // centre of the box's top opening (scene coords, x = 0)
  var SPRING_BASE = -0.94, L0 = 0.84, L_START = -1.15;  // spring base (inside the box), rest length, length when hidden
  var HR = 0.56;                                        // unicorn head radius
  var NECK = 1.12;                                      // collar point below the head centre (head units)
  var HORN_TIP = 1.78;                                  // horn tip above the head centre (head units)
  var RB_COLS = ['#FF7FA6', '#FFB36B', '#FFE677', '#8EE59A', '#78C6FF', '#B79BFF'];

  window.SUCCESS.styles.push({
    name: 'jack-in-box',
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

      var pink = '#FF8CC6', mint = '#8FE8D2';
      var LINE = '#3E2558';
      var boxF = mixHex(primary, '#FFFFFF', 0.52), boxF2 = mixHex(primary, '#FFFFFF', 0.3), boxS = mixHex(mixHex(primary, '#FFFFFF', 0.3), '#3A2457', 0.28);
      var lidF = mixHex(glow, '#FFFFFF', 0.45), lidF2 = mixHex(glow, '#FFFFFF', 0.2), lidS = mixHex(glow, '#2A2A60', 0.3);
      var trimC = accent, trimD = mixHex(accent, '#8A4A10', 0.35);
      var MANE = [pink, primary, glow, mint, mixHex(pink, primary, 0.5), accent];
      var CONF = [pink, primary, glow, accent, mint, '#FFFFFF', '#FF9E7A'];

      // ─── timeline (fractions of dur) ───
      var T = isSuper
        ? { crank: [0.025, 0.215], notes: [0.04, 0.2], shake: [0.08, 0.22], pop: 0.22, txt: 0.315, zoom: [0.19, 0.27],
            marquee: 0.3, rb: [0.42, 0.56], bursts: true }
        : { crank: [0.04, 0.355], notes: [0.06, 0.33], shake: [0.13, 0.36], pop: 0.36, txt: 0.51, zoom: [0.31, 0.44],
            marquee: null, rb: null, bursts: false };
      function ms(f) { return f * dur; }
      function prog(t, r) { return r ? clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)) : 0; }
      var tPop = ms(T.pop);

      // ─── canvas, DPR-aware, re-fitted on resize ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var back = document.createElement('canvas'), floorL = document.createElement('canvas'), boxSpr = document.createElement('canvas');
      var W = 0, H = 0, DPR = 1, unit = 1;
      var Lx = {};
      var UP = 3.64, DOWN = 0.56;
      var SPR_X0 = -0.72, SPR_Y0 = -1.36, SPR_W = 1.84, SPR_H = 1.5;    // box sprite bounds (box-local)

      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        var top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        var B = Math.min(H * 0.2, W * 0.27, (H * 0.965 - top) / (UP + DOWN));
        Lx.B = B; Lx.top = top; Lx.cx = W * 0.5;
        Lx.gy = top + UP * B + Math.max(0, H * 0.95 - top - (UP + DOWN) * B) * 0.55;
        Lx.topL = (top - Lx.gy) / B;
        Lx.xMinL = (W * 0.04 - Lx.cx) / B; Lx.xMaxL = (W * 0.96 - Lx.cx) / B;
        // rainbow (super): a circular arc from the resting horn tip, over an apex just under the clear line, down to the right
        var hx = 0, hy = SPRING_BASE - L0 - NECK * HR - HORN_TIP * HR;
        // it lands on a cloud: beside the box on wide screens, higher up (clear of the crank) on narrow ones
        Lx.cloudS = Math.max(0.75, Math.min(1, (Lx.xMaxL - 1.1) / 0.75));
        var ex = Math.min(3.25, Lx.xMaxL - 0.62 * Lx.cloudS), ey = lerp(-2.0, -0.62, clamp01((Lx.xMaxL - 1.7) / 0.6)), yA = Lx.topL + 0.34;
        // a circle through the horn tip and the landing point with its top at yA; on narrow screens it is squeezed
        // sideways (an ellipse, sx < 1) until its right side stays on screen
        var lo, hi, yc = 0, R = 0, xc = 0, sx = 1, a0 = 0, a1 = 0;
        for (; sx > 0.38; sx -= 0.05) {
          var eu = hx + (ex - hx) / sx;
          lo = (hy + yA) / 2 + 1e-4; hi = 40;
          for (var it = 0; it < 70; it++) {
            yc = (lo + hi) / 2; R = yc - yA;
            xc = hx + Math.sqrt(Math.max(0, R * R - (hy - yc) * (hy - yc)));
            var gq = (eu - xc) * (eu - xc) + (ey - yc) * (ey - yc) - R * R;
            if (gq > 0) lo = yc; else hi = yc;
          }
          a0 = Math.atan2(hy - yc, hx - xc); a1 = Math.atan2(ey - yc, eu - xc);
          if (a1 <= 0 || hx + (xc + R - hx) * sx + 0.25 <= Lx.xMaxL + 0.05) break;
        }
        Lx.rb = { xc: hx + (xc - hx) * sx, yc: yc, Rx: R * sx, Ry: R, a0: a0, a1: a1, hx: hx, hy: hy, ex: ex, ey: ey };
        // camera: starts close on the box (crank + notes), pulls back as the lid pops (done before any text shows)
        Lx.Z0 = Math.max(1, Math.min(1.75, 0.92 * W / (2.75 * B), 0.8 * H / (2.7 * B)));
        Lx.Fx = Lx.cx + 0.2 * B; Lx.Fy = Lx.gy - 0.78 * B;
        Lx.Czx = W * 0.5; Lx.Czy = Math.min(H * 0.6, H - 1.3 * B * Lx.Z0);
      }
      var cam = { z: 1, x: 0, y: 0 };
      function camAt(t) {
        var e = easeInOut(prog(t, T.zoom));
        cam.z = lerp(Lx.Z0, 1, e); cam.x = lerp(Lx.Czx, Lx.Fx, e); cam.y = lerp(Lx.Czy, Lx.Fy, e);
      }
      function applyCam(c, k) {
        var z = 1 + (cam.z - 1) * k;
        c.translate(Lx.Fx + (cam.x - Lx.Fx) * k, Lx.Fy + (cam.y - Lx.Fy) * k); c.scale(z, z); c.translate(-Lx.Fx, -Lx.Fy);
      }
      function rbPt(f, off, out) {
        var r = Lx.rb, a = lerp(r.a0, r.a1, f);
        out[0] = r.xc + Math.cos(a) * (r.Rx + off); out[1] = r.yc + Math.sin(a) * (r.Ry + off); return out;
      }

      // ─── box painting (box-local: front-bottom-centre = 0,0) ───
      function rrect(c, x, y, w, h, r) {
        c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
        c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h);
        c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
      }
      var BULBS = [];
      (function () {
        var x0 = -0.43, x1 = 0.43, y0 = -0.93, y1 = -0.07, n, i;
        n = 7; for (i = 0; i < n; i++) BULBS.push([lerp(x0, x1, i / n), y0]);
        n = 7; for (i = 0; i < n; i++) BULBS.push([x1, lerp(y0, y1, i / n)]);
        n = 7; for (i = 0; i < n; i++) BULBS.push([lerp(x1, x0, i / n), y1]);
        n = 7; for (i = 0; i < n; i++) BULBS.push([x0, lerp(y1, y0, i / n)]);
      })();
      function paintBox(c, lw) {
        var i, j;
        c.lineJoin = 'round'; c.lineCap = 'round';
        // right side face (depth-skewed), polka dots in its own plane
        c.save(); c.transform(DX, DY, 0, -1, 0.5, 0);
        c.beginPath(); c.rect(0, 0, 1, 1);
        var sg = c.createLinearGradient(0, 0, 1, 0); sg.addColorStop(0, boxS); sg.addColorStop(1, mixHex(boxS, '#1E1030', 0.25));
        c.fillStyle = sg; c.fill();
        c.save(); c.clip();
        c.fillStyle = hexA('#FFFFFF', 0.5);
        for (i = 0; i < 3; i++) for (j = 0; j < 5; j++) { c.beginPath(); c.ellipse(0.2 + i * 0.3 + (j % 2) * 0.15, 0.12 + j * 0.2, 0.075, 0.045, 0, 0, TAU); c.fill(); }
        c.fillStyle = trimD; c.fillRect(0, 0, 1, 0.07); c.fillRect(0, 0.93, 1, 0.07);
        c.restore();
        c.restore();
        c.beginPath(); c.moveTo(0.5, 0); c.lineTo(0.5 + DX, DY); c.lineTo(0.5 + DX, DY - 1); c.lineTo(0.5, -1); c.closePath();
        c.strokeStyle = LINE; c.lineWidth = lw; c.stroke();
        // front face
        var fg = c.createLinearGradient(0, -1, 0, 0); fg.addColorStop(0, boxF); fg.addColorStop(1, boxF2);
        rrect(c, -0.5, -1, 1, 1, 0.05); c.fillStyle = fg; c.fill();
        c.save(); rrect(c, -0.5, -1, 1, 1, 0.05); c.clip();
        for (j = 0; j < 6; j++) for (i = 0; i < 6; i++) {
          var dx = -0.42 + i * 0.17 + (j % 2) * 0.085, dy = -0.92 + j * 0.17;
          c.fillStyle = (i + j) % 3 === 0 ? hexA(pink, 0.85) : hexA('#FFFFFF', 0.75);
          c.beginPath(); c.arc(dx, dy, 0.04, 0, TAU); c.fill();
        }
        // soft shading + sheen
        var vg = c.createLinearGradient(-0.5, 0, 0.5, 0); vg.addColorStop(0, 'rgba(255,255,255,.22)'); vg.addColorStop(0.5, 'rgba(255,255,255,0)'); vg.addColorStop(1, 'rgba(40,10,70,.16)');
        c.fillStyle = vg; c.fillRect(-0.5, -1, 1, 1);
        c.restore();
        // ribbon trim band around the front, with bead/bulb sockets
        c.save(); rrect(c, -0.5, -1, 1, 1, 0.05); c.clip();
        c.strokeStyle = trimC; c.lineWidth = 0.13; rrect(c, -0.5, -1, 1, 1, 0.05); c.stroke();
        c.strokeStyle = trimD; c.lineWidth = 0.012; rrect(c, -0.43, -0.93, 0.86, 0.86, 0.03); c.stroke();
        c.restore();
        rrect(c, -0.5, -1, 1, 1, 0.05); c.strokeStyle = LINE; c.lineWidth = lw; c.stroke();
        for (i = 0; i < BULBS.length; i++) {
          var b = BULBS[i];
          c.fillStyle = mixHex(trimD, '#3A2457', 0.3); c.beginPath(); c.arc(b[0], b[1] + 0.006, 0.031, 0, TAU); c.fill();
          var bg = c.createRadialGradient(b[0] - 0.01, b[1] - 0.012, 0.002, b[0], b[1], 0.028);
          bg.addColorStop(0, '#FFFFFF'); bg.addColorStop(0.6, '#FFF1D2'); bg.addColorStop(1, '#E8C98E');
          c.fillStyle = bg; c.beginPath(); c.arc(b[0], b[1], 0.026, 0, TAU); c.fill();
        }
        // golden star emblem
        var eg = c.createRadialGradient(-0.06, -0.58, 0.02, 0, -0.5, 0.26);
        eg.addColorStop(0, '#FFFBE0'); eg.addColorStop(0.45, '#FFD860'); eg.addColorStop(1, '#F0A22A');
        starPath(c, 0, -0.5, 0.23, 0, 0.5, 0.22); c.fillStyle = eg; c.fill();
        c.strokeStyle = '#B8731C'; c.lineWidth = lw * 0.9; c.stroke();
        c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(-0.05, -0.6, 0.045, 0.022, -0.5, 0, TAU); c.fill();
        // crank hub on the side face
        var hx = 0.5 + DX * 0.5, hy = -0.55 + DY * 0.5;
        c.fillStyle = trimD; c.beginPath(); c.ellipse(hx, hy, 0.05, 0.09, -0.2, 0, TAU); c.fill();
        c.strokeStyle = LINE; c.lineWidth = lw * 0.8; c.stroke();
      }
      function boxTopPath(c) {   // the opening (box-local)
        c.beginPath(); c.moveTo(-0.5, -1); c.lineTo(0.5, -1); c.lineTo(0.5 + DX, -1 + DY); c.lineTo(-0.5 + DX, -1 + DY); c.closePath();
      }

      function buildLayers() {
        var FS = DPR * Lx.Z0;          // the floor layer + box sprite are rendered sharp enough for the close-up
        back.width = cv.width; back.height = cv.height;
        floorL.width = Math.max(1, Math.round(W * FS)); floorL.height = Math.max(1, Math.round(H * FS));
        var b = back.getContext('2d'), i, B = Lx.B, cx = Lx.cx, gy = Lx.gy;
        b.setTransform(DPR, 0, 0, DPR, 0, 0);
        // spotlight cone from above + warm pool on the floor
        var cg = b.createLinearGradient(0, 0, 0, gy);
        cg.addColorStop(0, hexA('#FFF6E0', 0)); cg.addColorStop(0.45, hexA('#FFF6E0', 0.035)); cg.addColorStop(1, hexA(accent, 0.1));
        b.fillStyle = cg; b.beginPath();
        b.moveTo(cx - 0.35 * B, -10); b.lineTo(cx + 0.35 * B, -10); b.lineTo(cx + 2.1 * B, gy + 0.2 * B); b.lineTo(cx - 2.1 * B, gy + 0.2 * B); b.closePath(); b.fill();
        b.save(); b.translate(cx, gy - 1.6 * B); b.scale(Math.max(W * 0.5, 3 * B), Math.max(H * 0.42, 2.4 * B));
        var rg = b.createRadialGradient(0, 0, 0, 0, 0, 1);
        rg.addColorStop(0, hexA(primary, 0.16)); rg.addColorStop(0.5, hexA(glow, 0.06)); rg.addColorStop(1, hexA(glow, 0));
        b.fillStyle = rg; b.beginPath(); b.arc(0, 0, 1, 0, TAU); b.fill(); b.restore();
        for (i = 0; i < 80; i++) {
          b.fillStyle = 'rgba(255,255,255,' + rnd(0.12, 0.5).toFixed(2) + ')';
          b.beginPath(); b.arc(Math.random() * W, Math.random() * (gy - 0.4 * B), rnd(0.4, 1.2), 0, TAU); b.fill();
        }
        b = floorL.getContext('2d'); b.setTransform(FS, 0, 0, FS, 0, 0);
        // dim floor
        var fg = b.createLinearGradient(0, gy - 0.3 * B, 0, H);
        fg.addColorStop(0, hexA(mixHex(primary, '#120A20', 0.8), 0)); fg.addColorStop(0.25, hexA(mixHex(primary, '#120A20', 0.8), 0.55)); fg.addColorStop(1, hexA('#0A0612', 0.85));
        b.fillStyle = fg; b.fillRect(0, gy - 0.3 * B, W, H - gy + 0.3 * B);
        // the round rug: concentric pastel rings + scalloped fringe
        b.save(); b.translate(cx + 0.05 * B, gy + 0.06 * B);
        var rx = Math.min(1.85 * B, W * 0.47), ry = 0.42 * B;
        b.fillStyle = 'rgba(0,0,0,.35)'; b.beginPath(); b.ellipse(0, 0.06 * B, rx * 1.02, ry * 1.08, 0, 0, TAU); b.fill();
        var RC = [mixHex(primary, '#FFFFFF', 0.35), mixHex(pink, '#FFFFFF', 0.45), mixHex(accent, '#FFFFFF', 0.35), mixHex(glow, '#FFFFFF', 0.4), mixHex(mint, '#FFFFFF', 0.3)];
        for (i = 0; i < 18; i++) {      // fringe tassels
          var fa = i / 18 * TAU, fx = Math.cos(fa) * rx * 1.03, fy = Math.sin(fa) * ry * 1.05;
          b.strokeStyle = mixHex(RC[i % 5], '#3A2457', 0.25); b.lineWidth = Math.max(1, 0.025 * B); b.lineCap = 'round';
          b.beginPath(); b.moveTo(Math.cos(fa) * rx * 0.97, Math.sin(fa) * ry * 0.97); b.lineTo(fx * 1.04, fy * 1.08); b.stroke();
        }
        for (i = 0; i < 5; i++) {
          var k = 1 - i * 0.19;
          b.fillStyle = mixHex(RC[i % 5], '#2A1840', 0.12);
          b.beginPath(); b.ellipse(0, 0, rx * k, ry * k, 0, 0, TAU); b.fill();
          b.strokeStyle = hexA('#FFFFFF', 0.35); b.lineWidth = Math.max(1, 0.012 * B);
          b.setLineDash([0.04 * B, 0.04 * B]); b.beginPath(); b.ellipse(0, 0, rx * k * 0.95, ry * k * 0.93, 0, 0, TAU); b.stroke(); b.setLineDash([]);
        }
        b.strokeStyle = hexA(mixHex(primary, '#2A1840', 0.5), 0.8); b.lineWidth = Math.max(1, 0.018 * B);
        b.beginPath(); b.ellipse(0, 0, rx, ry, 0, 0, TAU); b.stroke();
        // spotlight pool on the rug
        b.globalCompositeOperation = 'lighter';
        var pg = b.createRadialGradient(0, -0.05 * B, 0, 0, -0.05 * B, rx * 0.8);
        pg.addColorStop(0, 'rgba(255,240,210,.16)'); pg.addColorStop(1, 'rgba(255,240,210,0)');
        b.save(); b.scale(1, ry / rx); b.fillStyle = pg; b.beginPath(); b.arc(0, -0.05 * B * rx / ry, rx * 0.8, 0, TAU); b.fill(); b.restore();
        b.globalCompositeOperation = 'source-over';
        b.restore();
        // toys on the rug: two blocks (left) + a striped ball (right)
        function block(x, y, s, col, rot, emblem) {
          b.save(); b.translate(x, y); b.rotate(rot); b.scale(s, s);
          b.lineJoin = 'round';
          b.fillStyle = mixHex(col, '#2A1840', 0.25);
          b.beginPath(); b.moveTo(0.5, 0); b.lineTo(0.72, -0.16); b.lineTo(0.72, -1.16); b.lineTo(0.5, -1); b.closePath(); b.fill();
          b.fillStyle = mixHex(col, '#FFFFFF', 0.35);
          b.beginPath(); b.moveTo(-0.5, -1); b.lineTo(0.5, -1); b.lineTo(0.72, -1.16); b.lineTo(-0.28, -1.16); b.closePath(); b.fill();
          rrect(b, -0.5, -1, 1, 1, 0.08); b.fillStyle = col; b.fill();
          b.strokeStyle = LINE; b.lineWidth = 0.05;
          b.beginPath(); b.moveTo(0.5, 0); b.lineTo(0.72, -0.16); b.lineTo(0.72, -1.16); b.lineTo(-0.28, -1.16); b.lineTo(-0.5, -1); b.moveTo(0.5, -1); b.lineTo(0.72, -1.16); b.stroke();
          rrect(b, -0.5, -1, 1, 1, 0.08); b.stroke();
          rrect(b, -0.38, -0.88, 0.76, 0.76, 0.08); b.strokeStyle = hexA('#FFFFFF', 0.7); b.lineWidth = 0.04; b.stroke();
          b.fillStyle = '#FFFFFF';
          if (emblem === 0) { heartShape(b, 0, -0.5, 0.26); b.fill(); }
          else if (emblem === 1) { starPath(b, 0, -0.5, 0.28, 0, 0.5, 0.2); b.fill(); }
          else { b.beginPath(); b.arc(0, -0.5, 0.2, 0, TAU); b.fill(); }
          b.restore();
        }
        var lx = cx - Math.min(1.32 * B, W * 0.34);
        block(lx, gy + 0.12 * B, 0.36 * B, mixHex(glow, '#FFFFFF', 0.15), 0.03, 0);
        block(lx + 0.4 * B, gy + 0.16 * B, 0.3 * B, mixHex(pink, '#FFFFFF', 0.1), -0.06, 1);
        block(lx + 0.12 * B, gy - 0.24 * B, 0.27 * B, mixHex(accent, '#FFFFFF', 0.1), 0.12, 2);
        var bx = cx + Math.min(1.28 * B, W * 0.36), byy = gy + 0.02 * B, br = 0.2 * B;
        b.save(); b.beginPath(); b.arc(bx, byy - br, br, 0, TAU); b.clip();
        b.fillStyle = mixHex(primary, '#FFFFFF', 0.4); b.fillRect(bx - br, byy - 2 * br, 2 * br, 2 * br);
        b.fillStyle = mixHex(accent, '#FFFFFF', 0.15); b.beginPath(); b.ellipse(bx, byy - br, br * 0.38, br * 1.1, 0.5, 0, TAU); b.fill();
        b.fillStyle = mixHex(pink, '#FFFFFF', 0.15); b.beginPath(); b.ellipse(bx + br * 0.75, byy - br, br * 0.25, br * 1.1, 0.5, 0, TAU); b.ellipse(bx - br * 0.75, byy - br, br * 0.25, br * 1.1, 0.5, 0, TAU); b.fill();
        var bsh = b.createRadialGradient(bx - br * 0.4, byy - br * 1.4, br * 0.1, bx, byy - br, br * 1.1);
        bsh.addColorStop(0, 'rgba(255,255,255,.55)'); bsh.addColorStop(0.5, 'rgba(255,255,255,0)'); bsh.addColorStop(1, 'rgba(30,10,60,.35)');
        b.fillStyle = bsh; b.fillRect(bx - br, byy - 2 * br, 2 * br, 2 * br);
        b.restore();
        b.strokeStyle = LINE; b.lineWidth = Math.max(1.2, 0.018 * B); b.beginPath(); b.arc(bx, byy - br, br, 0, TAU); b.stroke();

        // box sprite
        var S = B * FS;
        boxSpr.width = Math.max(1, Math.ceil(SPR_W * S)); boxSpr.height = Math.max(1, Math.ceil(SPR_H * S));
        var bc = boxSpr.getContext('2d');
        bc.setTransform(S, 0, 0, S, -SPR_X0 * S, -SPR_Y0 * S);
        paintBox(bc, 0.024);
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

      function mkGlow(c0, c1, c2) {
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, c0); gr.addColorStop(0.22, c1); gr.addColorStop(0.55, c2); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
      }
      var sprWarm = mkGlow('rgba(255,255,236,1)', 'rgba(255,236,170,.8)', 'rgba(255,210,120,.22)');
      var sprPink = mkGlow('rgba(255,250,252,1)', hexA(mixHex(pink, '#FFFFFF', 0.5), 0.8), hexA(pink, 0.25));
      var sprCool = mkGlow('rgba(255,255,255,1)', hexA(mixHex(glow, '#FFFFFF', 0.5), 0.75), hexA(glow, 0.22));

      // ─── particles (all analytic in time → deterministic, resize-safe) ───
      var bgStars = [];
      for (var bs = 0; bs < 26; bs++)
        bgStars.push({ x: Math.random(), y: Math.random(), tw: Math.random() * TAU, rate: 2 + Math.random() * 4,
                       size: 0.8 + Math.random() * 1.5, color: bs % 3 === 0 ? glow : bs % 4 === 0 ? accent : '#FFFFFF' });
      var conf = [], NC = isSuper ? 56 : 46;
      for (var ci = 0; ci < NC; ci++)
        conf.push({ ang: -Math.PI / 2 + rnd(-1.05, 1.05), h: rnd(0.9, 1.0), vx: rnd(0.4, 1.9), spin: rnd(6, 14) * (ci % 2 ? 1 : -1),
                    flip: rnd(7, 13), ph: rnd(0, TAU), col: CONF[ci % CONF.length], w: rnd(0.075, 0.11), sway: rnd(0.08, 0.2), fall: rnd(0.7, 1.1), shape: ci % 5 });
      var curls = [];
      for (var si = 0; si < (isSuper ? 9 : 7); si++)
        curls.push({ side: si % 2 ? 1 : -1, h: rnd(0.75, 1.0), vx: rnd(0.7, 1.6), rot: rnd(0, TAU), vr: rnd(-3, 3), ph: rnd(0, TAU), col: CONF[(si * 2 + 1) % CONF.length], len: rnd(0.45, 0.62) });
      var BURST_F = [0.16, 0.34, 0.52, 0.7, 0.86];

      // ─── praise + points ───
      var txt = document.createElement('div');
      txt.dir = 'rtl';
      txt.textContent = praise;
      txt.style.cssText =
        'position:absolute;left:50%;top:13%;transform:translate(-50%,-50%) scale(0);opacity:0;' +
        'font-weight:900;white-space:nowrap;text-align:center;will-change:transform,opacity;' +
        'color:' + textCol + ';font-size:' + (isSuper ? 'clamp(34px,8vw,84px)' : 'clamp(28px,5.6vw,58px)') + ';' +
        'text-shadow:0 0 18px ' + hexA(primary, 0.95) + ',0 0 46px ' + hexA(pink, 0.55) + ',0 2px 5px rgba(0,0,0,.45)';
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
      function ell(x, y, rx, ry, rot) { ctx.moveTo(x + rx * Math.cos(rot), y + rx * Math.sin(rot)); ctx.ellipse(x, y, Math.max(1e-4, rx), Math.max(1e-4, ry), rot, 0, TAU); }

      // the lid, hinged on the box's back-top edge; phi 0 = closed (box-local coords)
      function drawLid(phi) {
        var cph = Math.cos(phi), sph = Math.sin(phi);
        var Fx = -DX * cph, Fy = -DY * cph - 0.64 * sph;           // hinge → front edge
        var Ux = 0.09 * sph, Uy = 0.1 * cph - 0.06 * sph;           // top surface → lid bottom (thickness)
        var hx = DX, hy = -1.1 + DY;                                // hinge origin (back-top, centre x)
        function P(a, b, c) { return [hx + a + Fx * b + Ux * c, hy + Fy * b + Uy * c]; }
        var A = -0.54, Bv = 0.54, p, q, r, s;
        ctx.lineJoin = 'round';
        if (Fy > 0.005) {
          // closed-ish: front lip band, right side, then the top face with dots
          p = P(A, 1, 0); q = P(Bv, 1, 0); r = P(Bv, 1, 1); s = P(A, 1, 1);
          ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.lineTo(r[0], r[1]); ctx.lineTo(s[0], s[1]); ctx.closePath();
          var lg = ctx.createLinearGradient(0, p[1], 0, s[1]); lg.addColorStop(0, trimC); lg.addColorStop(1, trimD);
          ctx.fillStyle = lg; ctx.fill(); ctx.strokeStyle = LINE; ctx.lineWidth = 0.022; ctx.stroke();
          // white stripes on the lip
          ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = 0.035; ctx.beginPath();
          for (var k = -6; k <= 6; k++) { ctx.moveTo(p[0] + 0.5 + k * 0.09, p[1] - 0.02); ctx.lineTo(p[0] + 0.5 + k * 0.09 - 0.08, s[1] + 0.02); }
          ctx.stroke(); ctx.restore();
          p = P(Bv, 1, 0); q = P(Bv, 0, 0); r = P(Bv, 0, 1); s = P(Bv, 1, 1);
          ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.lineTo(r[0], r[1]); ctx.lineTo(s[0], s[1]); ctx.closePath();
          ctx.fillStyle = trimD; ctx.fill(); ctx.stroke();
        }
        // the top face (or the underside once flipped), drawn in its own (a,b) plane
        ctx.save();
        if (Fy <= 0.005) ctx.translate(Ux, Uy);                     // the underside sits one thickness lower
        ctx.transform(1, 0, Fx, Fy, hx, hy);
        ctx.beginPath(); ctx.rect(A, 0, Bv - A, 1);
        if (Fy > 0.005) {
          var tg = ctx.createLinearGradient(0, 0, 0, 1); tg.addColorStop(0, lidF2); tg.addColorStop(1, lidF);
          ctx.fillStyle = tg; ctx.fill();
          ctx.save(); ctx.clip();
          for (var j = 0; j < 3; j++) for (var i = 0; i < 6; i++) {
            ctx.fillStyle = (i + j) % 3 === 0 ? hexA(pink, 0.8) : 'rgba(255,255,255,.8)';
            ctx.beginPath(); ctx.ellipse(A + 0.08 + i * 0.18 + (j % 2) * 0.09, 0.18 + j * 0.32, 0.045, 0.1, 0, 0, TAU); ctx.fill();
          }
          ctx.restore();
        } else {
          var ug = ctx.createLinearGradient(0, 0, 0, 1); ug.addColorStop(0, mixHex(lidF2, '#3A2457', 0.35)); ug.addColorStop(1, mixHex(lidF, '#3A2457', 0.15));
          ctx.fillStyle = ug; ctx.fill();
          ctx.save(); ctx.clip(); ctx.fillStyle = hexA(trimC, 0.9); ctx.fillRect(A, 0.84, Bv - A, 0.16); ctx.restore();
        }
        ctx.restore();
        // outline in screen space
        var c0 = P(A, 0, Fy > 0.005 ? 0 : 1), c1 = P(Bv, 0, Fy > 0.005 ? 0 : 1), c2 = P(Bv, 1, Fy > 0.005 ? 0 : 1), c3 = P(A, 1, Fy > 0.005 ? 0 : 1);
        ctx.beginPath(); ctx.moveTo(c0[0], c0[1]); ctx.lineTo(c1[0], c1[1]); ctx.lineTo(c2[0], c2[1]); ctx.lineTo(c3[0], c3[1]); ctx.closePath();
        ctx.strokeStyle = LINE; ctx.lineWidth = 0.024; ctx.stroke();
        if (Fy <= 0.005) {          // the lip, now on top
          p = P(A, 1, 0); q = P(Bv, 1, 0); r = P(Bv, 1, 1); s = P(A, 1, 1);
          ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.lineTo(r[0], r[1]); ctx.lineTo(s[0], s[1]); ctx.closePath();
          ctx.fillStyle = trimC; ctx.fill(); ctx.strokeStyle = LINE; ctx.lineWidth = 0.02; ctx.stroke();
        }
      }
      // the crank on the side face (box-local); th = arm angle
      function drawCrank(th) {
        var hx = 0.5 + DX * 0.5, hy = -0.55 + DY * 0.5, R = 0.36;
        var ex = hx + R * Math.cos(th) * DX * 1.4, ey = hy + R * Math.cos(th) * DY * 1.4 - R * Math.sin(th);
        ctx.lineCap = 'round';
        // a round hub plate on the side
        ctx.fillStyle = LINE; ctx.beginPath(); ctx.ellipse(hx, hy, 0.105, 0.125, -0.5, 0, TAU); ctx.fill();
        var hg2 = ctx.createRadialGradient(hx - 0.03, hy - 0.04, 0.01, hx, hy, 0.12);
        hg2.addColorStop(0, '#FFF6D6'); hg2.addColorStop(0.6, accent); hg2.addColorStop(1, mixHex(accent, '#7A4A10', 0.45));
        ctx.fillStyle = hg2; ctx.beginPath(); ctx.ellipse(hx, hy, 0.08, 0.1, -0.5, 0, TAU); ctx.fill();
        ctx.strokeStyle = LINE; ctx.lineWidth = 0.095; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(ex, ey); ctx.stroke();
        ctx.strokeStyle = '#EDE6F8'; ctx.lineWidth = 0.05; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 0.016; ctx.beginPath(); ctx.moveTo(hx, hy - 0.012); ctx.lineTo(ex, ey - 0.012); ctx.stroke();
        ctx.fillStyle = LINE; ctx.beginPath(); ctx.arc(hx, hy, 0.055, 0, TAU); ctx.fill();
        ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(hx, hy, 0.032, 0, TAU); ctx.fill();
        // handle sticking out to the right, with a big round knob
        var kx = ex + 0.2, ky = ey - 0.015;
        ctx.strokeStyle = LINE; ctx.lineWidth = 0.08; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(kx, ky); ctx.stroke();
        ctx.strokeStyle = '#EDE6F8'; ctx.lineWidth = 0.04; ctx.stroke();
        var kg = ctx.createRadialGradient(kx - 0.04, ky - 0.045, 0.005, kx + 0.02, ky, 0.11);
        kg.addColorStop(0, '#FFE8F3'); kg.addColorStop(0.5, pink); kg.addColorStop(1, mixHex(pink, '#7A2050', 0.4));
        ctx.fillStyle = LINE; ctx.beginPath(); ctx.ellipse(kx + 0.03, ky, 0.115, 0.1, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = kg; ctx.beginPath(); ctx.ellipse(kx + 0.03, ky, 0.09, 0.077, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.ellipse(kx + 0.005, ky - 0.03, 0.026, 0.016, -0.3, 0, TAU); ctx.fill();
      }

      // the coiled spring along a quadratic axis (scene coords)
      var SPN = 170, SX = new Float64Array(SPN + 1), SY = new Float64Array(SPN + 1), SF = new Uint8Array(SPN + 1);
      function drawSpring(x0, y0, x1, y1) {
        var len = Math.max(0.05, y0 - y1), coils = 6.5, rx = 0.2, ry = 0.065, i;
        var cxp = x0, cyp = lerp(y0, y1, 0.55);
        for (i = 0; i <= SPN; i++) {
          var u = i / SPN, v = 1 - u;
          var ax = v * v * x0 + 2 * v * u * cxp + u * u * x1, ay = v * v * y0 + 2 * v * u * cyp + u * u * y1;
          var tx = 2 * v * (cxp - x0) + 2 * u * (x1 - cxp), ty = 2 * v * (cyp - y0) + 2 * u * (y1 - cyp), tl = Math.sqrt(tx * tx + ty * ty) || 1;
          var nx = -ty / tl, ny = tx / tl, th = u * coils * TAU;
          SX[i] = ax + nx * rx * Math.cos(th); SY[i] = ay + ny * rx * Math.cos(th) + ry * Math.sin(th);
          SF[i] = Math.sin(th) > 0 ? 1 : 0;
        }
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        for (var pass = 0; pass < 2; pass++) {
          var widths = [0.085, 0.05, 0.016], cols = pass ? [LINE, '#F4ECFF', 'rgba(255,255,255,.95)'] : [LINE, '#A996C8', 'rgba(255,255,255,.25)'];
          for (var w = 0; w < 3; w++) {
            ctx.strokeStyle = cols[w]; ctx.lineWidth = widths[w];
            ctx.beginPath();
            var on = false;
            for (i = 0; i <= SPN; i++) {
              if (SF[i] === pass) { if (!on) { ctx.moveTo(SX[Math.max(0, i - 1)], SY[Math.max(0, i - 1)] - (w === 2 ? 0.012 : 0)); on = true; } ctx.lineTo(SX[i], SY[i] - (w === 2 ? 0.012 : 0)); }
              else on = false;
            }
            ctx.stroke();
          }
        }
      }

      // ─── the unicorn head (head-local: centre 0,0, radius 1) ───
      var MANE_C = [];
      (function () {
        var A = [158, 182, 206, 230, 254, 278, 302, 326, 350, 374], i;
        for (i = 0; i < A.length; i++) { var a = A[i] * Math.PI / 180; MANE_C.push([Math.cos(a) * 0.96, -0.05 + Math.sin(a) * 0.96, i === 4 || i === 5 ? 0.3 : 0.33, i]); }
        MANE_C.push([-1.0, 0.5, 0.28, 10], [1.0, 0.5, 0.28, 11], [-0.9, 0.86, 0.22, 12], [0.9, 0.86, 0.22, 13]);
      })();
      function curl(x, y, r, col, dir) {
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
        ctx.fillStyle = hexA('#FFFFFF', 0.35); ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.32, r * 0.35, 0, TAU); ctx.fill();
        ctx.strokeStyle = hexA(mixHex(col, '#2A1040', 0.5), 0.6); ctx.lineWidth = 0.035; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(x + r * 0.05 * dir, y + r * 0.05, r * 0.5, dir > 0 ? 0.3 : Math.PI - 3.4, dir > 0 ? 3.4 : Math.PI - 0.3, dir < 0); ctx.stroke();
      }
      function headSil(g) {
        ctx.beginPath(); circ(0, -0.05, 1 + g); ell(0, 0.5, 0.76 + g, 0.52 + g, 0);
      }
      function unicornHead(st) {
        var i, m;
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        // mane behind the head
        ctx.fillStyle = LINE; ctx.beginPath();
        for (i = 0; i < MANE_C.length; i++) { m = MANE_C[i]; circ(m[0], m[1], m[2] + 0.05); }
        ctx.fill();
        for (i = 0; i < MANE_C.length; i++) { m = MANE_C[i]; curl(m[0], m[1], m[2], MANE[m[3] % MANE.length], m[0] < 0 ? -1 : 1); }
        // ears
        for (var sd = -1; sd <= 1; sd += 2) {
          ctx.save(); ctx.translate(sd * 0.6, -0.78); ctx.rotate(sd * 0.5 + sd * st.ear);
          ctx.beginPath(); ctx.moveTo(-0.17, 0.12); ctx.quadraticCurveTo(-0.2, -0.3, 0, -0.52); ctx.quadraticCurveTo(0.2, -0.3, 0.17, 0.12); ctx.closePath();
          ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.strokeStyle = LINE; ctx.lineWidth = 0.05; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-0.08, 0.06); ctx.quadraticCurveTo(-0.1, -0.22, 0, -0.38); ctx.quadraticCurveTo(0.1, -0.22, 0.08, 0.06); ctx.closePath();
          ctx.fillStyle = '#FFB3D1'; ctx.fill();
          ctx.restore();
        }
        // head
        ctx.fillStyle = LINE; headSil(0.05); ctx.fill();
        var hg = ctx.createRadialGradient(-0.35, -0.45, 0.1, 0, 0.1, 1.35);
        hg.addColorStop(0, '#FFFFFF'); hg.addColorStop(0.55, '#FBF6FF'); hg.addColorStop(1, mixHex(primary, '#FFFFFF', 0.62));
        ctx.fillStyle = hg; headSil(0); ctx.fill();
        // muzzle
        var mg = ctx.createRadialGradient(-0.1, 0.4, 0.05, 0, 0.55, 0.7);
        mg.addColorStop(0, '#FFF0F6'); mg.addColorStop(1, '#FFC9DE');
        ctx.fillStyle = mg; ctx.beginPath(); ell(0, 0.56, 0.62, 0.4, 0); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ell(-0.42, -0.55, 0.2, 0.1, -0.6); ctx.fill();
        // horn: golden spiral cone
        ctx.save();
        ctx.beginPath(); ctx.moveTo(-0.19, -0.84); ctx.quadraticCurveTo(-0.08, -1.3, 0, -HORN_TIP); ctx.quadraticCurveTo(0.08, -1.3, 0.19, -0.84); ctx.closePath();
        var hng = ctx.createLinearGradient(-0.2, 0, 0.2, 0);
        hng.addColorStop(0, '#FFF6C8'); hng.addColorStop(0.45, '#FFD65A'); hng.addColorStop(1, '#E99B22');
        ctx.fillStyle = hng; ctx.fill(); ctx.strokeStyle = '#9A5A12'; ctx.lineWidth = 0.045; ctx.stroke();
        ctx.clip();
        ctx.strokeStyle = 'rgba(176,100,20,.55)'; ctx.lineWidth = 0.05; ctx.beginPath();
        for (i = 0; i < 5; i++) { var yy = -0.9 - i * 0.18; ctx.moveTo(-0.25, yy + 0.02); ctx.quadraticCurveTo(0, yy - 0.07, 0.25, yy - 0.12); }
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 0.025; ctx.beginPath();
        for (i = 0; i < 5; i++) { var y2 = -0.95 - i * 0.18; ctx.moveTo(-0.12, y2); ctx.quadraticCurveTo(-0.02, y2 - 0.05, 0.08, y2 - 0.08); }
        ctx.stroke();
        ctx.restore();
        // forelock curls over the horn base
        ctx.fillStyle = LINE; ctx.beginPath(); circ(-0.33, -0.8, 0.27); circ(0.35, -0.8, 0.26); circ(0.02, -0.7, 0.21); ctx.fill();
        curl(-0.33, -0.8, 0.22, MANE[0], -1); curl(0.35, -0.8, 0.21, MANE[1], 1); curl(0.02, -0.7, 0.17, MANE[2], 1);
        // eyes
        for (sd = -1; sd <= 1; sd += 2) {
          var ex = sd * 0.4, ey = 0.04, erx = 0.21, ery = 0.27;
          if (st.mode === 1) {
            ctx.strokeStyle = '#2A1840'; ctx.lineWidth = 0.07;
            ctx.beginPath(); ctx.arc(ex, ey + 0.1, erx, Math.PI + 0.35, TAU - 0.35); ctx.stroke();
            continue;
          }
          if (st.open < 0.45) {         // a quick blink: a soft closed lid with lashes
            ctx.strokeStyle = '#2A1840'; ctx.lineWidth = 0.065;
            ctx.beginPath(); ctx.arc(ex, ey - 0.06, erx * 1.05, 0.3, Math.PI - 0.3); ctx.stroke();
            ctx.lineWidth = 0.04; ctx.beginPath();
            ctx.moveTo(ex + sd * erx * 0.95, ey + 0.04); ctx.lineTo(ex + sd * (erx + 0.08), ey + 0.07);
            ctx.stroke();
            continue;
          }
          var o = Math.max(0.08, Math.min(1, st.open)), big = st.big || 1, eyo = ey + ery * (1 - o) * 0.5;
          ctx.save();
          ctx.beginPath(); ctx.ellipse(ex, eyo, erx * big, ery * big * o, 0, 0, TAU); ctx.clip();
          var eg = ctx.createLinearGradient(0, ey - ery, 0, ey + ery);
          eg.addColorStop(0, '#1C1030'); eg.addColorStop(0.6, '#3B2066'); eg.addColorStop(1, mixHex(primary, '#3B2066', 0.3));
          ctx.fillStyle = eg; ctx.fillRect(ex - erx * 1.3, ey - ery * 1.3, erx * 2.6, ery * 2.6);
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath(); ctx.arc(ex - erx * 0.28, ey - ery * 0.34, erx * 0.46, 0, TAU); ctx.fill();
          ctx.beginPath(); ctx.arc(ex + erx * 0.34, ey + ery * 0.36, erx * 0.2, 0, TAU); ctx.fill();
          ctx.restore();
          ctx.strokeStyle = '#1C1030'; ctx.lineWidth = 0.045;
          for (var l = 0; l < 3; l++) {
            var la = sd > 0 ? -0.15 - l * 0.38 : Math.PI + 0.15 + l * 0.38, lx = ex + Math.cos(la) * erx * big, ly = eyo + Math.sin(la) * ery * big * o;
            ctx.beginPath(); ctx.moveTo(lx, ly); ctx.quadraticCurveTo(lx + sd * 0.06, ly - 0.03, lx + sd * 0.1, ly - 0.1 + l * 0.02); ctx.stroke();
          }
        }
        // blush, nostrils, mouth
        ctx.fillStyle = 'rgba(255,110,160,.5)'; ctx.beginPath(); ell(-0.66, 0.36, 0.17, 0.1, 0); ell(0.66, 0.36, 0.17, 0.1, 0); ctx.fill();
        ctx.fillStyle = '#E07FA8'; ctx.beginPath(); ell(-0.2, 0.52, 0.065, 0.045, 0.3); ell(0.2, 0.52, 0.065, 0.045, -0.3); ctx.fill();
        var my = 0.74;
        if (st.mouth === 2) {          // big open smile
          ctx.beginPath(); ctx.moveTo(-0.24, my - 0.04); ctx.quadraticCurveTo(0, my + 0.32, 0.24, my - 0.04); ctx.quadraticCurveTo(0, my + 0.04, -0.24, my - 0.04); ctx.closePath();
          ctx.fillStyle = '#6A1F3C'; ctx.fill();
          ctx.save(); ctx.clip(); ctx.fillStyle = '#FF8AA8'; ctx.beginPath(); ell(0, my + 0.2, 0.13, 0.08, 0); ctx.fill(); ctx.restore();
          ctx.strokeStyle = LINE; ctx.lineWidth = 0.04; ctx.stroke();
        } else if (st.mouth === 1) {   // "o!"
          ctx.fillStyle = '#6A1F3C'; ctx.beginPath(); ell(0, my + 0.04, 0.09, 0.11, 0); ctx.fill();
          ctx.fillStyle = '#FF8AA8'; ctx.beginPath(); ell(0, my + 0.1, 0.055, 0.035, 0); ctx.fill();
        } else {
          ctx.strokeStyle = LINE; ctx.lineWidth = 0.045;
          ctx.beginPath(); ctx.arc(0, my - 0.1, 0.17, 0.22 * Math.PI, 0.78 * Math.PI); ctx.stroke();
        }
      }
      // frilly collar ruff (head-local, centre at the neck point 0, NECK)
      function ruff(front) {
        var n = 12, i;
        for (i = 0; i < n; i++) {
          var a = i / n * TAU + 0.13, s = Math.sin(a);
          if ((s > 0) !== front) continue;
          var x = Math.cos(a) * 0.82, y = NECK + s * 0.2;
          ctx.fillStyle = LINE; ctx.beginPath(); ell(x, y, 0.27, 0.2, a); ctx.fill();
          ctx.fillStyle = i % 2 ? mixHex(primary, '#FFFFFF', 0.45) : '#FFFFFF'; ctx.beginPath(); ell(x, y, 0.22, 0.155, a); ctx.fill();
          ctx.fillStyle = i % 2 ? '#FFFFFF' : hexA(pink, 0.8); ctx.beginPath(); circ(x + Math.cos(a) * 0.08, y + Math.sin(a) * 0.05, 0.04); ctx.fill();
        }
        if (front) {        // a pompom in the middle
          var pg = ctx.createRadialGradient(-0.04, NECK + 0.14, 0.01, 0, NECK + 0.2, 0.14);
          pg.addColorStop(0, '#FFFFFF'); pg.addColorStop(0.5, accent); pg.addColorStop(1, mixHex(accent, '#8A4A10', 0.4));
          ctx.fillStyle = LINE; ctx.beginPath(); circ(0, NECK + 0.2, 0.15); ctx.fill();
          ctx.fillStyle = pg; ctx.beginPath(); circ(0, NECK + 0.2, 0.115); ctx.fill();
        }
      }

      // ─── dynamics ───
      // spring length after the pop (box units): launches from inside the box, overshoots, settles
      function springL(tau) {
        if (tau <= 0) return L_START;
        return L0 + (L_START - L0) * Math.exp(-5 * tau) * Math.cos(TAU * 1.9 * tau);
      }
      function sway(tau) { return tau <= 0 ? 0 : 0.2 * Math.exp(-2.6 * tau) * Math.sin(TAU * 1.35 * tau); }
      function tiltAt(tau, t) { return (tau <= 0 ? 0 : 0.3 * Math.exp(-2.6 * tau) * Math.sin(TAU * 1.35 * tau - 0.7)) + 0.04 * Math.sin(t * 0.0032) * clamp01(tau - 0.8); }
      // a puffy kawaii cloud where the rainbow lands (scene coords)
      var PUFFS = [[-0.34, 0.03, 0.19], [-0.14, -0.1, 0.25], [0.13, -0.13, 0.27], [0.36, 0.0, 0.2], [0.0, 0.07, 0.24], [-0.2, 0.09, 0.17], [0.22, 0.09, 0.18]];
      function cloud(x, y, s, t) {
        var i, p;
        ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
        ctx.fillStyle = hexA(mixHex(primary, '#3E2558', 0.3), 0.95); ctx.beginPath();
        for (i = 0; i < PUFFS.length; i++) { p = PUFFS[i]; circ(p[0], p[1], p[2] + 0.035); }
        ctx.fill();
        var cg = ctx.createLinearGradient(0, -0.4, 0, 0.3);
        cg.addColorStop(0, '#FFFFFF'); cg.addColorStop(0.6, '#F6EEFF'); cg.addColorStop(1, mixHex(primary, '#FFFFFF', 0.55));
        ctx.fillStyle = cg; ctx.beginPath();
        for (i = 0; i < PUFFS.length; i++) { p = PUFFS[i]; circ(p[0], p[1], p[2]); }
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ell(-0.16, -0.22, 0.1, 0.05, -0.4); ell(0.12, -0.27, 0.07, 0.035, -0.2); ctx.fill();
        // face
        ctx.strokeStyle = '#3B2350'; ctx.lineWidth = 0.035; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(-0.12, 0.0, 0.05, Math.PI + 0.3, TAU - 0.3); ctx.moveTo(0.17, 0.0); ctx.arc(0.12, 0.0, 0.05, Math.PI + 0.3, TAU - 0.3); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0.04, 0.05, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
        ctx.fillStyle = 'rgba(255,120,170,.5)'; ctx.beginPath(); ell(-0.23, 0.06, 0.06, 0.035, 0); ell(0.23, 0.06, 0.06, 0.035, 0); ctx.fill();
        ctx.restore();
      }
      function noteGlyph(x, y, s, rot, col, kind) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        function body(fill, g) {
          ctx.fillStyle = fill; ctx.strokeStyle = fill;
          if (kind) {
            ctx.beginPath(); ell(-0.35, 0.42, 0.24 + g, 0.17 + g, -0.4); ell(0.35, 0.3, 0.24 + g, 0.17 + g, -0.4); ctx.fill();
            ctx.lineWidth = 0.1 + 2 * g; ctx.beginPath(); ctx.moveTo(-0.15, 0.38); ctx.lineTo(-0.15, -0.5); ctx.moveTo(0.55, 0.26); ctx.lineTo(0.55, -0.62); ctx.stroke();
            ctx.lineWidth = 0.2 + 2 * g; ctx.beginPath(); ctx.moveTo(-0.15, -0.46); ctx.lineTo(0.55, -0.58); ctx.stroke();
          } else {
            ctx.beginPath(); ell(-0.1, 0.4, 0.27 + g, 0.19 + g, -0.4); ctx.fill();
            ctx.lineWidth = 0.1 + 2 * g; ctx.beginPath(); ctx.moveTo(0.13, 0.36); ctx.lineTo(0.13, -0.6); ctx.stroke();
            ctx.lineWidth = 0.1 + 2 * g; ctx.beginPath(); ctx.moveTo(0.13, -0.6); ctx.quadraticCurveTo(0.5, -0.4, 0.42, -0.05); ctx.stroke();
          }
        }
        body('#FFFFFF', 0.06);
        body(col, 0);
        ctx.restore();
      }

      var hp = [0, 0], rp = [0, 0];
      var raf = 0, killed = false, t0 = performance.now();
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280);
        cv.style.opacity = Math.min(clamp01(t / 200), gFade).toFixed(3);
        ctx.clearRect(0, 0, W, H);
        var B = Lx.B, cx = Lx.cx, gy = Lx.gy, i, k, q;
        var tau = (t - tPop) / 1000;

        // 1. room (far layer with a little parallax, then the near floor layer under the full camera)
        camAt(t);
        ctx.save(); applyCam(ctx, 0.3);
        ctx.drawImage(back, 0, 0, W, H);
        for (i = 0; i < bgStars.length; i++) {
          var s0 = bgStars[i], kk = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t / 1000 * s0.rate + s0.tw));
          ctx.fillStyle = hexA(s0.color, 0.7 * kk);
          sparkPath(ctx, s0.x * W, s0.y * (gy - 0.6 * B), s0.size * 2.3 * unit + 0.5); ctx.fill();
        }
        ctx.restore();

        ctx.save(); applyCam(ctx, 1);
        ctx.drawImage(floorL, 0, 0, W, H);
        ctx.translate(cx, gy); ctx.scale(B, B);

        // 2. super: the rainbow from the horn + star bursts along it
        var rbQ = isSuper ? prog(t, T.rb) : 0, rbE = easeOut(rbQ);
        if (isSuper && rbQ > 0) {
          var r = Lx.rb, aEnd = lerp(r.a0, r.a1, rbE), bw = 0.072, fade2 = 0.92 + 0.08 * Math.sin(t * 0.006);
          var aSpan = r.a1 - r.a0, aF = r.a0 + Math.min(aEnd - r.a0, aSpan * 0.1);    // the first stretch fades in out of the horn
          ctx.lineCap = 'butt';
          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = hexA('#FFFFFF', 0.07); ctx.lineWidth = bw * 8;
          ctx.beginPath(); ctx.ellipse(r.xc, r.yc, r.Rx, r.Ry, 0, aF, aEnd); ctx.stroke();
          ctx.globalCompositeOperation = 'source-over';
          var NFS = 7;
          for (k = 0; k < 6; k++) {
            var ro = (2.5 - k) * bw;
            ctx.lineWidth = bw * 1.08;
            for (var fs = 0; fs < NFS; fs++) {
              ctx.strokeStyle = hexA(RB_COLS[k], 0.9 * fade2 * (fs + 0.5) / NFS * (0.35 + 0.65 * (fs + 0.5) / NFS));
              ctx.beginPath(); ctx.ellipse(r.xc, r.yc, r.Rx + ro, r.Ry + ro, 0, lerp(r.a0, aF, fs / NFS), lerp(r.a0, aF, (fs + 1) / NFS) + 0.002); ctx.stroke();
            }
            if (aEnd > aF) {
              ctx.strokeStyle = hexA(RB_COLS[k], 0.9 * fade2);
              ctx.beginPath(); ctx.ellipse(r.xc, r.yc, r.Rx + ro, r.Ry + ro, 0, aF, aEnd); ctx.stroke();
            }
          }
          if (aEnd > aF) {
            ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 0.012;
            ctx.beginPath(); ctx.ellipse(r.xc, r.yc, r.Rx + 3 * bw - 0.01, r.Ry + 3 * bw - 0.01, 0, aF, aEnd); ctx.stroke();
            ctx.beginPath(); ctx.ellipse(r.xc, r.yc, Math.max(0.01, r.Rx - 0.5 * bw), Math.max(0.01, r.Ry - 0.5 * bw), 0, aF, aEnd); ctx.stroke();
          }
          // leading sparkle
          if (rbQ < 1) {
            rbPt(rbE, 0, rp);
            ctx.globalCompositeOperation = 'lighter';
            glowDot(sprWarm, rp[0], rp[1], 0.42, 0.9);
            ctx.fillStyle = '#FFFFFF'; sparkPath(ctx, rp[0], rp[1], 0.16 + 0.04 * Math.sin(t * 0.05)); ctx.fill();
            ctx.globalCompositeOperation = 'source-over';
          }
          // bursts
          for (k = 0; k < BURST_F.length; k++) {
            var tb = ms(T.rb[0]) + (T.rb[1] - T.rb[0]) * dur * BURST_F[k] * 0.62 + 70, bq = (t - tb) / 1000;
            if (bq <= 0 || rbE < BURST_F[k]) continue;
            rbPt(BURST_F[k], 0, rp);
            var bx = rp[0], by = rp[1] - 0.05;
            var bcol = [accent, '#FFFFFF', pink, glow, mint][k];
            ctx.globalCompositeOperation = 'lighter';
            if (bq < 0.5) glowDot(sprWarm, bx, by, 0.3 + 0.5 * easeOut(bq / 0.5), 0.9 * (1 - bq / 0.5));
            if (bq < 0.75) {
              var rq = bq / 0.75;
              for (var ry = 0; ry < 10; ry++) {     // squashed upwards so nothing climbs past the clear line
                var ra = ry / 10 * TAU + k, rr = 0.1 + 0.32 * easeOut(rq), sa2 = Math.sin(ra);
                ctx.fillStyle = hexA(ry % 2 ? '#FFFFFF' : bcol, 1 - rq);
                sparkPath(ctx, bx + Math.cos(ra) * rr, by + sa2 * rr * (sa2 < 0 ? 0.55 : 1), 0.055 * (1 - rq * 0.5)); ctx.fill();
              }
              var rr2 = 0.08 + 0.26 * easeOut(rq);
              ctx.strokeStyle = hexA(bcol, 0.45 * (1 - rq)); ctx.lineWidth = 0.018 * (1 - rq) + 0.004;
              ctx.beginPath(); ctx.ellipse(bx, by, rr2, rr2 * 0.6, 0, 0, TAU); ctx.stroke();
            }
            var twk = 0.85 + 0.15 * Math.sin(t * 0.008 + k * 2);
            glowDot(sprWarm, bx, by, 0.26 * twk, 0.5);
            ctx.globalCompositeOperation = 'source-over';
            var ss = 0.15 * easeOutBack(clamp01(bq / 0.3)) * twk;
            if (ss > 0) {
              var sg = ctx.createRadialGradient(bx - ss * 0.25, by - ss * 0.3, ss * 0.05, bx, by, ss * 1.05);
              sg.addColorStop(0, '#FFFDEB'); sg.addColorStop(0.5, k % 2 ? '#FFFFFF' : '#FFE36B'); sg.addColorStop(1, k % 2 ? mixHex(bcol, '#FFFFFF', 0.3) : '#F6A825');
              starPath(ctx, bx, by, ss, Math.sin(t * 0.002 + k) * 0.2, 0.5, 0.2); ctx.fillStyle = sg; ctx.fill();
              ctx.strokeStyle = hexA(mixHex(bcol, '#7A4A10', 0.5), 0.9); ctx.lineWidth = 0.014; ctx.stroke();
            }
          }
          // the rainbow lands on a happy little cloud
          var clq = clamp01((rbE - 0.72) / 0.26);
          if (clq > 0) {
            var cs = easeOutBack(clq) * Lx.cloudS, cxl = r.ex + 0.04, cyl = r.ey + 0.1 + 0.025 * Math.sin(t * 0.004);
            ctx.globalCompositeOperation = 'lighter';
            glowDot(sprPink, cxl, cyl, 0.75 * cs, 0.4 * clq);
            ctx.globalCompositeOperation = 'source-over';
            cloud(cxl, cyl, cs, t);
            if (clq < 1) {
              ctx.globalCompositeOperation = 'lighter';
              for (k = 0; k < 7; k++) {
                var ca2 = Math.PI + (k + 0.5) / 7 * Math.PI, cr2 = (0.3 + 0.35 * clq) * Lx.cloudS;
                ctx.fillStyle = hexA(k % 2 ? '#FFFFFF' : RB_COLS[k % 6], 1 - clq);
                sparkPath(ctx, cxl + Math.cos(ca2) * cr2 * 1.3, cyl - 0.08 + Math.sin(ca2) * cr2 * 0.7, 0.05); ctx.fill();
              }
              ctx.globalCompositeOperation = 'source-over';
            }
          }
        }

        // 3. box: tremble while the crank turns, recoil at the pop
        var shQ = prog(t, T.shake), amp = Math.pow(smooth(shQ), 1.4) * (tau < 0 ? 1 : 0);
        var shx = amp * (0.035 * Math.sin(t * 0.083) + 0.02 * Math.sin(t * 0.131));
        var shr = amp * (0.05 * Math.sin(t * 0.097 + 1) + 0.025 * Math.sin(t * 0.151));
        var hop = amp * 0.06 * Math.pow(Math.max(0, Math.sin(t * 0.045)), 3);
        var rec = tau > 0 ? Math.exp(-6 * tau) * Math.sin(TAU * 2.2 * tau) : 0;    // recoil bounce after the pop
        var bsx = 1 + 0.08 * rec + amp * 0.02 * Math.sin(t * 0.09), bsy = 1 - 0.1 * rec - amp * 0.02 * Math.sin(t * 0.09);
        // floor shadow
        ctx.fillStyle = 'rgba(10,4,20,.45)'; ctx.beginPath(); ell(BXO + 0.2, 0.02, 0.78 - hop * 1.5, 0.13, 0); ctx.fill();
        function boxT() { ctx.translate(BXO + shx, -hop); ctx.rotate(shr); ctx.scale(bsx, bsy); }
        ctx.save(); boxT();
        var phi;
        if (tau <= 0) phi = amp * 0.16 * Math.pow(Math.max(0, Math.sin(t * 0.061)), 2) + amp * 0.06 * Math.max(0, Math.sin(t * 0.17));
        else phi = 1.95 - 1.95 * Math.exp(-9 * tau) * Math.cos(TAU * 1.6 * tau);
        var lidOpen = tau > 0;
        if (lidOpen) drawLid(phi);
        // the box body
        ctx.drawImage(boxSpr, SPR_X0, SPR_Y0, boxSpr.width / (B * DPR * Lx.Z0), boxSpr.height / (B * DPR * Lx.Z0));
        // the inside, once the lid lifts
        if (tau > 0 || phi > 0.02) {
          boxTopPath(ctx);
          var ig = ctx.createLinearGradient(0, -1.22, 0, -1);
          ig.addColorStop(0, mixHex(primary, '#120822', 0.55)); ig.addColorStop(1, mixHex(primary, '#120822', 0.8));
          ctx.fillStyle = ig; ctx.fill();
          ctx.save(); ctx.clip();
          ctx.fillStyle = hexA(boxS, 0.9); ctx.beginPath(); ctx.moveTo(-0.5 + DX, -1 + DY); ctx.lineTo(0.5 + DX, -1 + DY); ctx.lineTo(0.5 + DX, -1 + DY + 0.07); ctx.lineTo(-0.5 + DX, -1 + DY + 0.07); ctx.closePath(); ctx.fill();
          ctx.globalCompositeOperation = 'lighter';
          var lightA = tau > 0 ? 0.9 * Math.exp(-2.2 * tau) + 0.15 : phi * 4;
          glowDot(sprWarm, DX * 0.5, -1 + DY * 0.5, 0.6, Math.min(1, lightA));
          ctx.globalCompositeOperation = 'source-over';
          ctx.restore();
          boxTopPath(ctx); ctx.strokeStyle = LINE; ctx.lineWidth = 0.024; ctx.stroke();
        }
        // light leaking from under a rattling lid
        if (tau <= 0 && phi > 0.01) {
          ctx.globalCompositeOperation = 'lighter';
          glowDot(sprWarm, 0, -1.02, 0.55 + phi * 2, Math.min(0.9, phi * 6));
          ctx.globalCompositeOperation = 'source-over';
        }
        ctx.restore();
        // spring + unicorn (only above the box's front rim; not squashed by the box's recoil)
        var hornX = 0, hornY = 0;
        if (tau > 0) {
          var L = springL(tau), sw = sway(tau), tl = tiltAt(tau, t);
          var dL = (springL(tau + 0.012) - springL(tau - 0.012)) / 0.024, aL = (springL(tau + 0.012) - 2 * L + springL(tau - 0.012)) / (0.012 * 0.012);
          var stv = clamp01(Math.abs(dL) / 9) * (dL > 0 ? 1 : -0.4) - clamp01(-aL / 260) * 0.6 * (tau > 0.12 ? 1 : 0);
          var sy = 1 + 0.2 * stv, sx = 1 / Math.sqrt(sy);
          var baseY = SPRING_BASE * bsy, colX = DX * 0.5 + sw, colY = baseY - L;
          var hd = (NECK + HORN_TIP) * HR * sy;
          hornX = BXO + colX + Math.sin(tl) * hd; hornY = colY - Math.cos(tl) * hd;
          ctx.save(); ctx.translate(BXO, 0);
          ctx.beginPath(); ctx.rect(-6, -9, 12, 9 - bsy); ctx.clip();           // above the box's front-top edge
          drawSpring(DX * 0.5, baseY + 0.2, colX, colY + 0.04);
          ctx.translate(colX, colY); ctx.rotate(tl); ctx.scale(sx * HR, sy * HR);
          ctx.translate(0, -NECK);
          ruff(false);
          var mode = tau > 0.32 && tau < 1.0 ? 1 : 0;
          var blq = (tau - 1.35) / 0.13, bl = blq > 0 && blq < 1 ? 0 : 1;
          var blq2 = (tau - 2.75) / 0.13; if (blq2 > 0 && blq2 < 1) bl = 0;
          unicornHead({ mode: mode, open: bl, big: tau < 0.32 ? 1.12 : 1, mouth: tau < 0.32 ? 1 : 2, ear: 0.25 * Math.exp(-3 * tau) * Math.sin(TAU * 2.4 * tau) });
          ruff(true);
          ctx.restore();
          // speed lines while it launches
          if (tau < 0.3) {
            var sl = 1 - tau / 0.3;
            ctx.strokeStyle = hexA('#FFFFFF', 0.7 * sl); ctx.lineWidth = 0.03; ctx.lineCap = 'round';
            ctx.beginPath();
            for (k = -1; k <= 1; k += 2) for (var j = 0; j < 3; j++) {
              var lxp = BXO + colX + k * (1.25 + j * 0.16) * HR, lyp = colY - NECK * HR - 0.2 + j * 0.25;
              ctx.moveTo(lxp, lyp); ctx.lineTo(lxp, lyp + 0.35 + 0.2 * sl);
            }
            ctx.stroke();
          }
        }
        ctx.save(); boxT();
        if (!lidOpen) drawLid(phi);
        drawCrank(crankAng(t));
        // super: marquee bulbs light up and chase
        if (isSuper && t > ms(T.marquee)) {
          var mq = (t - ms(T.marquee)) / 1000, chase = Math.floor(t / 110);
          ctx.globalCompositeOperation = 'lighter';
          for (i = 0; i < BULBS.length; i++) {
            var on = clamp01((mq - i * 0.012) * 8);
            if (on <= 0) continue;
            var bright = (i + chase) % 3 === 0 ? 1 : 0.45, bb = BULBS[i];
            glowDot(i % 2 ? sprWarm : sprPink, bb[0], bb[1], 0.07 + 0.05 * bright, on * (0.35 + 0.5 * bright));
            ctx.fillStyle = hexA(bright > 0.5 ? '#FFFFFF' : '#FFF1C8', on);
            ctx.beginPath(); ctx.arc(bb[0], bb[1], 0.024 + 0.008 * bright, 0, TAU); ctx.fill();
          }
          ctx.globalCompositeOperation = 'source-over';
        }
        ctx.restore();   // box transform

        // 4. music notes from the crank
        var nStart = ms(T.notes[0]), nEnd = ms(T.notes[1]), NI = 0.048 * dur * (isSuper ? 0.62 : 1), nLife = 1100;
        for (k = 0; k * NI + nStart <= Math.min(t, nEnd); k++) {
          var te = nStart + k * NI, ag = (t - te) / 1000;
          if (ag < 0 || ag * 1000 > nLife) continue;
          var h1 = hash(k * 3.1), h2 = hash(k * 3.1 + 0.4);
          var nx = BXO + 0.5 + DX * 0.5 + 0.3 + 0.55 * ag * (0.6 + 0.6 * h1) * (k % 3 === 2 ? -1.6 : 1) + 0.08 * Math.sin(ag * 7 + k);
          var ny = -0.75 - 1.1 * ag * (0.75 + 0.4 * h2);
          var na = clamp01(ag * 6) * clamp01((nLife / 1000 - ag) * 3);
          var nsz = 0.24 * (0.85 + 0.3 * h1) * easeOutBack(clamp01(ag * 4));
          ctx.globalAlpha = na * 0.7; ctx.globalCompositeOperation = 'lighter';
          ctx.drawImage(k % 2 ? sprPink : sprCool, nx - 0.34, ny - 0.34, 0.68, 0.68);
          ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = na;
          noteGlyph(nx, ny, nsz, 0.25 * Math.sin(ag * 6 + k), MANE[k % MANE.length], k % 3 === 1 ? 1 : 0);
          ctx.globalAlpha = 1;
        }

        // 5. the POP: flash + confetti + curly streamers
        if (tau > 0) {
          var ox = 0, oy = OPEN_Y;
          if (tau < 0.45) {
            ctx.globalCompositeOperation = 'lighter';
            var fq = tau / 0.45;
            glowDot(sprWarm, ox, oy - 0.25, 0.5 + 1.2 * easeOut(fq), 0.9 * (1 - fq) * (1 - fq));
            ctx.strokeStyle = hexA('#FFFFFF', 0.38 * (1 - fq) * (1 - fq)); ctx.lineWidth = 0.025 * (1 - fq) + 0.004;
            ctx.beginPath(); ctx.ellipse(ox, oy, 0.35 + 0.85 * easeOut(fq), (0.35 + 0.85 * easeOut(fq)) * 0.4, 0, 0, TAU); ctx.stroke();
            // little "pop" rays
            ctx.strokeStyle = hexA('#FFF4C8', 0.9 * (1 - fq)); ctx.lineWidth = 0.04 * (1 - fq) + 0.006; ctx.lineCap = 'round';
            ctx.beginPath();
            for (k = 0; k < 9; k++) {
              var pa = Math.PI + (k + 0.5) / 9 * Math.PI, r0 = 0.55 + 0.6 * easeOut(fq), r1 = r0 + 0.22 * (1 - fq);
              ctx.moveTo(ox + Math.cos(pa) * r0, oy - 0.1 + Math.sin(pa) * r0 * 0.8); ctx.lineTo(ox + Math.cos(pa) * r1, oy - 0.1 + Math.sin(pa) * r1 * 0.8);
            }
            ctx.stroke();
            ctx.globalCompositeOperation = 'source-over';
          }
          var maxH = Math.max(0.6, oy - (Lx.topL + 0.25)), G = 7.5;
          for (i = 0; i < conf.length; i++) {
            var C = conf[i], hh = maxH * C.h * (0.55 + 0.45 * Math.abs(Math.cos(C.ang + Math.PI / 2))), v0 = Math.sqrt(2 * G * hh), ta = v0 / G;
            var dir = Math.cos(C.ang) >= 0 ? 1 : -1;
            var px = ox + dir * C.vx * (1 - Math.exp(-1.6 * tau)) / 1.6 * (0.6 + Math.abs(Math.cos(C.ang)) * 1.6), py;
            if (tau < ta) py = oy - v0 * tau + 0.5 * G * tau * tau;
            else { var tf = tau - ta; py = oy - hh + 0.5 * 1.3 * C.fall * tf * tf + 0.35 * C.fall * tf; px += Math.sin(tf * 4 + C.ph) * C.sway * clamp01(tf * 2); }
            if (py > 0.3) continue;
            var ca = clamp01(tau * 10) * clamp01((0.3 - py) * 4);
            ctx.save(); ctx.translate(px, py); ctx.rotate(C.ph + C.spin * tau);
            ctx.scale(1, Math.cos(C.flip * tau + C.ph));
            ctx.globalAlpha = ca; ctx.fillStyle = C.col;
            if (C.shape === 0) { ctx.beginPath(); circ(0, 0, C.w * 0.5); ctx.fill(); }
            else if (C.shape === 1) { starPath(ctx, 0, 0, C.w * 0.75, 0, 0.5, 0.15); ctx.fill(); }
            else if (C.shape === 2) { heartShape(ctx, 0, 0, C.w * 0.6); ctx.fill(); }
            else ctx.fillRect(-C.w * 0.5, -C.w * 0.25, C.w, C.w * 0.5);
            ctx.restore();
          }
          ctx.globalAlpha = 1;
          ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          for (i = 0; i < curls.length; i++) {
            var S2 = curls[i], h3 = maxH * 0.9 * S2.h, v1 = Math.sqrt(2 * G * h3), ta2 = v1 / G, sx2, sy2;
            sx2 = ox + S2.side * S2.vx * (1 - Math.exp(-1.4 * tau)) / 1.4 * 1.5;
            if (tau < ta2) sy2 = oy - v1 * tau + 0.5 * G * tau * tau;
            else { var tf2 = tau - ta2; sy2 = oy - h3 + 0.45 * tf2 * tf2 + 0.32 * tf2; sx2 += Math.sin(tf2 * 3 + S2.ph) * 0.12; }
            if (sy2 > 0.4) continue;
            var sa = clamp01(tau * 8) * clamp01((0.4 - sy2) * 4), rot = S2.rot + S2.vr * tau;
            ctx.globalAlpha = sa;
            for (var pass = 0; pass < 2; pass++) {
              ctx.strokeStyle = pass ? hexA('#FFFFFF', 0.55) : S2.col; ctx.lineWidth = pass ? 0.015 : 0.052;
              ctx.beginPath();
              for (k = 0; k <= 16; k++) {
                var u = k / 16, lx2 = (u - 0.5) * S2.len, ly2 = 0.07 * Math.sin(u * 13 + S2.ph + tau * 9) - (pass ? 0.012 : 0);
                var wx = sx2 + lx2 * Math.cos(rot) - ly2 * Math.sin(rot), wy = sy2 + lx2 * Math.sin(rot) + ly2 * Math.cos(rot);
                if (k) ctx.lineTo(wx, wy); else ctx.moveTo(wx, wy);
              }
              ctx.stroke();
            }
            ctx.globalAlpha = 1;
          }
          // sparkles around the horn (super: the horn charges before the rainbow)
          var hornGlow = isSuper ? clamp01((t - ms(T.rb[0]) + 350) / 350) * (1 - 0.6 * clamp01((t - ms(T.rb[1])) / 400)) : 0;
          if (tau > 0.35) {
            ctx.globalCompositeOperation = 'lighter';
            glowDot(sprWarm, hornX, hornY + 0.04, 0.2 + 0.2 * hornGlow, 0.35 + 0.6 * hornGlow);
            for (k = 0; k < 3; k++) {
              var gk = Math.pow(Math.max(0, Math.sin(t * 0.007 + k * 2.1)), 4);
              ctx.fillStyle = hexA(k % 2 ? accent : '#FFFFFF', gk);
              sparkPath(ctx, hornX + Math.cos(k * 2.1 + 0.4) * 0.22, hornY + 0.16 + Math.sin(k * 2.1 + 0.4) * 0.12, 0.07 * gk + 0.01); ctx.fill();
            }
            ctx.globalCompositeOperation = 'source-over';
          }
        }
        ctx.restore();

        // 6. praise + points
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
      function crankAng(t) {
        var q = prog(t, T.crank);
        return -TAU * (isSuper ? 2.6 : 3.2) * Math.pow(q, 1.25) - 0.6;
      }
      raf = requestAnimationFrame(frame);

      return function cleanup() {
        killed = true;
        cancelAnimationFrame(raf);
        window.removeEventListener('resize', fit);
        if (cv.parentNode) cv.parentNode.removeChild(cv);
        if (txt.parentNode) txt.parentNode.removeChild(txt);
        if (ptsEl && ptsEl.parentNode) ptsEl.parentNode.removeChild(ptsEl);
        back.width = back.height = 0; floorL.width = floorL.height = 0; boxSpr.width = boxSpr.height = 0;
        sprWarm = sprPink = sprCool = null;
      };
    }
  });
})();
