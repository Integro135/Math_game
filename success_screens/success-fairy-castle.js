/* success-fairy-castle.js — מסך הצלחה: טִירַת אַגָּדוֹת 🏰
   לילה כחלחל מעל גבעה רכה. מערבולת נצנצים מסתחררת על פסגת הגבעה — ומתוכה
   צומחת טירת אגדות פסטלית, מגדל אחרי מגדל: קודם החומה והמבצר עם השער, אחר כך
   זוג צריחים קטנים, זוג מגדלים גבוהים יותר, ולבסוף המגדל המרכזי מזנק למעלה.
   על כל מגדל נוחת בקפיצה גג חרוטי צבעוני (בצבעי ערכת הנושא, רעפים מעוגלים)
   עם פסגה מוזהבת שמצלצלת בניצוץ. החלונות נדלקים אחד-אחד באור חם (ובסוף חלון
   הלב הוורוד שמעל השער), דגלונים נפרשים ומתנופפים ברוח, וגשר הזחלים יורד
   בסיבוב מעל תעלת מים קטנה שמשקפת את האורות. ואז זיקוקים פורחים מעל הצריחים.
   בסופר: קשת בענן נמתחת מעל הטירה, חלק מהזיקוקים מתפוצצים בצורת לב, שביל אור
   זוהר מתגלגל במעלה הגבעה עד לשער, וכוכבונים מנצנצים נושרים כמו נצנצים.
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
  function heartPath(ctx, x, y, r) {          // small heart, point down, centred on (x,y)
    ctx.beginPath();
    ctx.moveTo(x, y + r * 0.9);
    ctx.bezierCurveTo(x - r * 1.25, y + r * 0.05, x - r * 0.75, y - r * 1.05, x, y - r * 0.45);
    ctx.bezierCurveTo(x + r * 0.75, y - r * 1.05, x + r * 1.25, y + r * 0.05, x, y + r * 0.9);
    ctx.closePath();
  }

  // ─── the castle, in "castle units" (1 = s px), origin at the middle of its base, y up = negative ───
  // towers: x, body half-width, body top, roof half-width, roof height, roof colour, flag colour, rise group, flag length
  var TW = [
    { x: 0,     hw: 0.2,   top: -1.6,  rw: 0.275, rh: 0.64, rc: 0, fc: 0, grp: 3, fl: 0.4,  fh: 0.12 },
    { x: -0.53, hw: 0.145, top: -1.18, rw: 0.205, rh: 0.5,  rc: 1, fc: 1, grp: 2, fl: 0.31, fh: 0.095 },
    { x: 0.53,  hw: 0.145, top: -1.18, rw: 0.205, rh: 0.5,  rc: 1, fc: 1, grp: 2, fl: 0.31, fh: 0.095 },
    { x: -0.95, hw: 0.12,  top: -0.86, rw: 0.17,  rh: 0.42, rc: 2, fc: 2, grp: 1, fl: 0.26, fh: 0.085 },
    { x: 0.95,  hw: 0.12,  top: -0.86, rw: 0.17,  rh: 0.42, rc: 2, fc: 2, grp: 1, fl: 0.26, fh: 0.085 }
  ];
  TW.forEach(function (T, i) {
    T.tip = T.top - T.rh; T.pole = T.tip - (i ? 0.22 : 0.2); T.ph = i * 1.7;
  });
  var KEEP_HW = 0.42, KEEP_TOP = -0.8, WALL_HW = 0.97, WALL_TOP = -0.48;
  var GATE_HW = 0.14, GATE_H = 0.38;
  var BR_L = GATE_H, VT = 0.56;                // drawbridge length; how much depth shows on screen (view from a little above)
  // windows: x, y, kind (0 arch, 1 round, 2 heart), w, h, tower index (-1 keep)
  var WIN = [
    [-0.25, -0.5, 0, 0.085, 0.13, -1], [0.25, -0.5, 0, 0.085, 0.13, -1],
    [-0.53, -0.6, 0, 0.085, 0.13, 1], [0.53, -0.6, 0, 0.085, 0.13, 2],
    [-0.95, -0.56, 0, 0.07, 0.115, 3], [0.95, -0.56, 0, 0.07, 0.115, 4],
    [-0.53, -0.92, 0, 0.08, 0.13, 1], [0.53, -0.92, 0, 0.08, 0.13, 2],
    [0, -1.03, 1, 0.1, 0.1, 0], [0, -1.33, 0, 0.11, 0.17, 0],
    [0, -0.615, 2, 0.13, 0.13, -1]
  ];
  // firework spots (units): x, y, radius
  var FWP = [[-1.5, -1.72, 0.48], [1.52, -1.8, 0.48], [-0.74, -2.1, 0.3], [0.8, -2.06, 0.3]];
  var SPAN = 2.5;           // base → the highest thing ever drawn (flag tip, firework sparks, rainbow)
  var XL = 1.22, XR = 1.32; // horizontal extent (left: the moat's rim, right: turret + its pennant)
  // the winding path down the hill (units, gate → viewer)
  var PATH = [[0, 0.2], [0.07, 0.34], [-0.06, 0.5], [0.1, 0.7], [-0.08, 0.95], [0.08, 1.25], [-0.04, 1.65], [0.06, 2.2]];

  function catmull(pts, per) {
    var out = [], i, k;
    for (i = 0; i < pts.length - 1; i++) {
      var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (k = 0; k < per; k++) {
        var u = k / per, u2 = u * u, u3 = u2 * u;
        out.push([0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * u + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * u2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * u3),
                  0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * u + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * u2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * u3)]);
      }
    }
    out.push(pts[pts.length - 1].slice());
    return out;
  }
  var PATHD = catmull(PATH, 8);
  var PATHC = [0];
  for (var pci = 1; pci < PATHD.length; pci++)
    PATHC.push(PATHC[pci - 1] + Math.sqrt(Math.pow(PATHD[pci][0] - PATHD[pci - 1][0], 2) + Math.pow(PATHD[pci][1] - PATHD[pci - 1][1], 2)));
  function pathW(y) { return 0.3 + 0.2 * clamp01((y - 0.2) / 1.6); }
  // heart curve, unit size (≈ ±1), point down
  function heartXY(a) {
    var sn = Math.sin(a);
    return [16 * sn * sn * sn / 17, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 17 - 0.27];
  }

  window.SUCCESS.styles.push({
    name: 'fairy-castle',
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

      // ─── colours ───
      var LINE = '#432862';
      var STONE = mixHex('#FFF3FA', primary, 0.07), STONE_LT = '#FFFFFF';
      var STONE_SH = mixHex('#D7C2EA', primary, 0.22), STONE_DK = mixHex('#A387C8', primary, 0.3);
      var WALL = mixHex('#E6D6F0', primary, 0.16), WALL_SH = mixHex('#B9A0D6', primary, 0.28);
      var ROOF = [mixHex(primary, '#B46BFF', 0.2), mixHex('#FF7DB8', primary, 0.2), mixHex(glow, '#6CB6FF', 0.3)];
      var FLAG = [mixHex('#FF5C9F', primary, 0.15), mixHex(accent, '#FFC44D', 0.3), mixHex(glow, '#FFFFFF', 0.2)];
      var FWC = [accent, '#FF7FBF', glow, mixHex(primary, '#FFFFFF', 0.3), '#FFF0B8', '#9CF5C8'];
      var HEARTC = mixHex('#FF6FAE', primary, 0.25);

      // ─── timeline (fractions of dur) ───
      var T = isSuper
        ? { swirl: [0, 0.27], grp: [[0.02, 0.085], [0.065, 0.125], [0.105, 0.165], [0.145, 0.225]], roofMs: 260, flagMs: 460,
            win0: 0.205, winStep: 0.0115, bridge: [0.245, 0.33], txt: 0.27,
            fw: [[0.33, 0, 0], [0.37, 1, 0], [0.41, 3, 0], [0.55, 0, 1], [0.6, 1, 1], [0.645, 2, 0], [0.69, 3, 1],
                 [0.74, 0, 0], [0.78, 1, 1], [0.82, 2, 1]],
            rainbow: [0.43, 0.56], path: [0.47, 0.61], glitter: [0.55, 0.97] }
        : { swirl: [0, 0.4], grp: [[0.03, 0.13], [0.1, 0.19], [0.16, 0.25], [0.22, 0.33]], roofMs: 230, flagMs: 420,
            win0: 0.3, winStep: 0.017, bridge: [0.36, 0.5], txt: 0.38,
            fw: [[0.48, 0, 0], [0.54, 1, 0], [0.6, 2, 0], [0.66, 3, 0]],
            rainbow: null, path: null, glitter: null };
      function ms(f) { return f * dur; }
      function prog(t, r) { return r ? clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)) : 0; }
      var FW_LIFE = isSuper ? 1250 : 1150, FW_LAUNCH = 250;

      // ─── canvas, DPR-aware, re-fitted on resize ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var back = document.createElement('canvas'), hill = document.createElement('canvas');
      var W = 0, H = 0, unit = 1, DPR = 1, s = 100, CX = 0, GY = 0, top = 0;
      var pieces = [], roofs = [], moon = null;
      var fwPos = [];

      function hillY(d) { return -0.07 + 0.11 * d * d + 0.03 * Math.sin(d * 1.9 + 0.7) * Math.min(1, Math.abs(d)); }   // units
      function farY(x) { return GY - 0.42 * s - H * 0.02 * Math.sin(x / W * 5.1 + 0.4) - H * 0.012 * Math.sin(x / W * 13 + 1.1) + Math.pow((x - CX) / W, 2) * H * 0.25; }

      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        var bottom = H * 0.885;
        s = Math.min((bottom - top) / SPAN, (W * 0.5 - 6) / Math.max(XL, XR) * 1.0, H * 0.32);
        s = Math.min(s, (W - 12) / (XL + XR));
        GY = top + SPAN * s + Math.max(0, bottom - top - SPAN * s) * 0.68;
        CX = W * 0.5 - (XR - XL) * 0.5 * s;
        if (CX - XL * s < 6) CX = 6 + XL * s;
        unit = Math.min(W, H) / 800;
        // firework spots, kept on screen
        fwPos = FWP.map(function (p) {
          var x = CX + p[0] * s, r = p[2] * s;
          x = Math.max(r + 8, Math.min(W - r - 8, x));
          return [(x - CX) / s, p[1], p[2]];
        });
      }

      // ─── piece painters (unit space; g is already transformed) ───
      function cylGrad(g, x, hw, base, light, shade, dark) {
        var gr = g.createLinearGradient(x - hw, 0, x + hw, 0);
        gr.addColorStop(0, shade); gr.addColorStop(0.24, light); gr.addColorStop(0.52, base); gr.addColorStop(0.84, shade); gr.addColorStop(1, dark);
        return gr;
      }
      function bricksCyl(g, x, hw, y0, y1, rowH, col, seed) {
        g.save(); g.beginPath(); g.rect(x - hw, y0, hw * 2, y1 - y0); g.clip();
        g.strokeStyle = col; g.lineWidth = 0.0075; g.lineCap = 'round';
        var r = 0, k;
        for (var y = y1 - rowH; y > y0 + 0.02; y -= rowH, r++) {
          g.beginPath(); g.moveTo(x - hw, y); g.quadraticCurveTo(x, y + 0.02, x + hw, y); g.stroke();
          g.beginPath();
          for (k = 0; k < 5; k++) {
            var th = -Math.PI / 2 + (k + (r % 2 ? 0.5 : 0) + 0.25) * Math.PI / 5;
            if (th > Math.PI / 2 - 0.1) continue;
            var jx = x + Math.sin(th) * hw, off = 0.01 * (1 - Math.pow((jx - x) / hw, 2));
            g.moveTo(jx, y + off + 0.004); g.lineTo(jx, y + rowH + off - 0.004);
          }
          g.stroke();
          // one tinted stone per row
          var sx = x + Math.sin(-1.2 + ((r * 7 + seed) % 5) * 0.55) * hw;
          g.fillStyle = r % 2 ? 'rgba(255,255,255,.28)' : 'rgba(120,90,170,.08)';
          g.fillRect(sx - 0.03, y + 0.012, 0.06, rowH - 0.016);
        }
        g.restore();
      }
      function bricksFlat(g, x0, x1, y0, y1, rowH, bw, col) {
        g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip();
        g.strokeStyle = col; g.lineWidth = 0.0075;
        var r = 0;
        for (var y = y1 - rowH; y > y0 + 0.01; y -= rowH, r++) {
          g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y);
          for (var x = x0 + (r % 2 ? bw * 0.5 : 0); x < x1; x += bw) { g.moveTo(x, y + 0.004); g.lineTo(x, y + rowH - 0.004); }
          g.stroke();
        }
        g.restore();
      }
      function archPath(g, x, y, w, h) {      // centre x,y; arch top
        var r = w / 2, yb = y + h / 2, ya = y - h / 2 + r;
        g.beginPath(); g.moveTo(x - r, yb); g.lineTo(x - r, ya); g.arc(x, ya, r, Math.PI, TAU); g.lineTo(x + r, yb); g.closePath();
      }
      function winShape(g, W0, grow) {
        var x = W0[0], y = W0[1], w = W0[3] + grow * 2, h = W0[4] + grow * 2;
        if (W0[2] === 0) archPath(g, x, y, w, h);
        else if (W0[2] === 1) { g.beginPath(); g.arc(x, y, w / 2, 0, TAU); }
        else heartPath(g, x, y, w * 0.5);
      }
      function darkWindow(g, W0) {
        // stone frame, dark glass, sill
        winShape(g, W0, 0.018); g.fillStyle = STONE_LT; g.fill(); g.lineWidth = 0.014; g.strokeStyle = LINE; g.stroke();
        winShape(g, W0, 0);
        var dg = g.createLinearGradient(0, W0[1] - W0[4] / 2, 0, W0[1] + W0[4] / 2);
        dg.addColorStop(0, '#3A2A64'); dg.addColorStop(1, '#1D1236');
        g.fillStyle = dg; g.fill(); g.lineWidth = 0.012; g.stroke();
        if (W0[2] === 0) {
          g.fillStyle = STONE; g.fillRect(W0[0] - W0[3] / 2 - 0.026, W0[1] + W0[4] / 2 + 0.008, W0[3] + 0.052, 0.026);
          g.lineWidth = 0.011; g.strokeRect(W0[0] - W0[3] / 2 - 0.026, W0[1] + W0[4] / 2 + 0.008, W0[3] + 0.052, 0.026);
        }
        // faint moonlit glint on the glass
        g.fillStyle = 'rgba(200,190,255,.18)';
        g.beginPath(); g.ellipse(W0[0] - W0[3] * 0.18, W0[1] - W0[4] * 0.12, W0[3] * 0.12, W0[4] * 0.2, 0.3, 0, TAU); g.fill();
      }
      function windowsOf(g, ti) { for (var i = 0; i < WIN.length; i++) if (WIN[i][5] === ti) darkWindow(g, WIN[i]); }
      function merlons(g, x0, x1, y, n, h, fill, shade) {
        var step = (x1 - x0) / n, bw = step * 0.58;
        for (var i = 0; i < n; i++) {
          var bx = x0 + i * step + (step - bw) / 2;
          g.fillStyle = fill; g.fillRect(bx, y - h, bw, h + 0.01);
          g.fillStyle = shade; g.fillRect(bx + bw * 0.72, y - h, bw * 0.28, h + 0.01);
          g.lineWidth = 0.014; g.strokeStyle = LINE; g.strokeRect(bx, y - h, bw, h + 0.01);
        }
      }
      function rosesVine(g, x, dir) {          // climbing roses at a turret's foot
        g.strokeStyle = '#2F6B45'; g.lineWidth = 0.013; g.lineCap = 'round';
        g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + dir * 0.06, -0.12, x - dir * 0.04, -0.2, x + dir * 0.03, -0.34); g.stroke();
        var L = [[0.02, -0.07, 0.6], [-0.03, -0.15, -0.7], [0.03, -0.22, 0.8], [-0.01, -0.3, -0.5], [0.05, -0.12, 1.2]];
        for (var i = 0; i < L.length; i++) {
          g.fillStyle = i % 2 ? '#3E8A57' : '#4FA368';
          g.beginPath(); g.ellipse(x + dir * L[i][0], L[i][1], 0.03, 0.015, L[i][2] * dir, 0, TAU); g.fill();
        }
        [[0.0, -0.1], [0.04, -0.25], [-0.02, -0.36], [0.07, -0.04]].forEach(function (p, k) {
          var rx = x + dir * p[0], ry = p[1], rr = k === 2 ? 0.024 : 0.03;
          g.fillStyle = k % 2 ? '#FF8EC0' : '#FF6FAA';
          g.beginPath(); g.arc(rx, ry, rr, 0, TAU); g.fill();
          g.strokeStyle = 'rgba(160,30,90,.55)'; g.lineWidth = 0.008;
          g.beginPath(); g.arc(rx, ry, rr * 0.55, 0.3, 4.6); g.stroke();
          g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(rx - rr * 0.35, ry - rr * 0.35, rr * 0.25, 0, TAU); g.fill();
        });
      }
      function towerBody(g, T, ti) {
        var x = T.x, hw = T.hw, y0 = T.top + 0.06;
        // plinth
        g.fillStyle = STONE_SH; g.fillRect(x - hw - 0.015, -0.06, hw * 2 + 0.03, 0.06);
        g.lineWidth = 0.016; g.strokeStyle = LINE; g.strokeRect(x - hw - 0.015, -0.06, hw * 2 + 0.03, 0.06);
        // body
        g.fillStyle = cylGrad(g, x, hw, STONE, STONE_LT, STONE_SH, STONE_DK);
        g.fillRect(x - hw, y0, hw * 2, -0.06 - y0);
        bricksCyl(g, x, hw, y0, -0.06, 0.075, hexA(STONE_DK, 0.45), ti * 3);
        // ambient occlusion under the collar + at the foot
        var ao = g.createLinearGradient(0, y0, 0, y0 + 0.14);
        ao.addColorStop(0, 'rgba(80,50,120,.28)'); ao.addColorStop(1, 'rgba(80,50,120,0)');
        g.fillStyle = ao; g.fillRect(x - hw, y0, hw * 2, 0.14);
        g.lineWidth = 0.018; g.strokeStyle = LINE; g.strokeRect(x - hw, y0, hw * 2, -0.06 - y0);
        // collar with little corbel arches
        var cw = hw + 0.03;
        g.fillStyle = cylGrad(g, x, cw, STONE, STONE_LT, STONE_SH, STONE_DK);
        g.fillRect(x - cw, T.top, cw * 2, 0.065);
        g.strokeRect(x - cw, T.top, cw * 2, 0.065);
        var n = Math.max(3, Math.round(cw / 0.06)), step = cw * 2 / n;
        g.lineWidth = 0.012;
        for (var i = 0; i < n; i++) {
          var cx = x - cw + step * (i + 0.5);
          g.beginPath(); g.arc(cx, T.top + 0.065, step * 0.36, 0, Math.PI); g.fillStyle = STONE_SH; g.fill(); g.stroke();
        }
        windowsOf(g, ti);
      }
      function roofSprite(g, T) {
        var x = T.x, rw = T.rw, by = T.top + 0.01, tip = T.tip, col = ROOF[T.rc];
        var lt = mixHex(col, '#FFFFFF', 0.5), dk = mixHex(col, '#24103E', 0.42);
        function cone() {
          g.beginPath(); g.moveTo(x - rw, by);
          g.quadraticCurveTo(x - rw * 0.42, by - T.rh * 0.3, x, tip);
          g.quadraticCurveTo(x + rw * 0.42, by - T.rh * 0.3, x + rw, by);
          g.ellipse(x, by, rw, rw * 0.2, 0, 0, Math.PI);
          g.closePath();
        }
        cone();
        var gr = g.createLinearGradient(x - rw, 0, x + rw, 0);
        gr.addColorStop(0, mixHex(col, lt, 0.4)); gr.addColorStop(0.3, lt); gr.addColorStop(0.55, col); gr.addColorStop(1, dk);
        g.fillStyle = gr; g.fill();
        // scalloped shingles
        g.save(); cone(); g.clip();
        var rows = Math.round(T.rh / 0.055);
        for (var r = 1; r <= rows; r++) {
          var f = r / rows, yy = lerp(tip, by, f) + rw * 0.2 * f * 0.6, half = rw * Math.pow(f, 0.85) * 1.02;
          var n = Math.max(2, Math.round(half * 2 / 0.06)), step = half * 2 / n;
          g.strokeStyle = hexA(dk, 0.45); g.lineWidth = 0.009;
          g.beginPath();
          for (var k = 0; k < n; k++) {
            var cx = x - half + step * (k + 0.5) + (r % 2 ? step * 0.5 : 0);
            g.moveTo(cx + step * 0.5, yy - 0.02); g.arc(cx, yy - 0.02, step * 0.5, 0, Math.PI);
          }
          g.stroke();
        }
        // shine streak
        g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 0.028; g.lineCap = 'round';
        g.beginPath(); g.moveTo(x - rw * 0.52, by - 0.03); g.quadraticCurveTo(x - rw * 0.28, by - T.rh * 0.4, x - 0.02, tip + T.rh * 0.18); g.stroke();
        g.restore();
        cone(); g.lineWidth = 0.018; g.strokeStyle = LINE; g.lineJoin = 'round'; g.stroke();
        // gold eave trim
        g.strokeStyle = '#FFD35C'; g.lineWidth = 0.02;
        g.beginPath(); g.ellipse(x, by, rw - 0.012, rw * 0.2 - 0.01, 0, 0.12, Math.PI - 0.12); g.stroke();
        // flag pole + gold finial
        g.strokeStyle = '#6B5A3A'; g.lineWidth = 0.014; g.lineCap = 'round';
        g.beginPath(); g.moveTo(x, tip - 0.06); g.lineTo(x, T.pole); g.stroke();
        g.fillStyle = '#FFE07A'; g.beginPath(); g.arc(x, T.pole, 0.014, 0, TAU); g.fill();
        var fg = g.createRadialGradient(x - 0.012, tip - 0.05, 0.004, x, tip - 0.04, 0.04);
        fg.addColorStop(0, '#FFFBD8'); fg.addColorStop(0.5, '#FFD447'); fg.addColorStop(1, '#C98612');
        g.fillStyle = fg; g.strokeStyle = '#7A4A08'; g.lineWidth = 0.01;
        g.beginPath(); g.moveTo(x - 0.03, tip + 0.012); g.lineTo(x + 0.03, tip + 0.012); g.lineTo(x + 0.012, tip - 0.02); g.lineTo(x - 0.012, tip - 0.02); g.closePath(); g.fill(); g.stroke();
        g.beginPath(); g.arc(x, tip - 0.045, 0.03, 0, TAU); g.fill(); g.stroke();
        g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(x - 0.01, tip - 0.055, 0.009, 0, TAU); g.fill();
      }
      function keepBody(g) {
        var x0 = -KEEP_HW, x1 = KEEP_HW, y0 = KEEP_TOP;
        var gr = g.createLinearGradient(x0, 0, x1, 0);
        gr.addColorStop(0, STONE_SH); gr.addColorStop(0.2, STONE_LT); gr.addColorStop(0.6, STONE); gr.addColorStop(1, STONE_SH);
        g.fillStyle = gr; g.fillRect(x0, y0, x1 - x0, -y0);
        bricksFlat(g, x0, x1, y0 + 0.03, 0, 0.07, 0.14, hexA(STONE_DK, 0.4));
        var ao = g.createLinearGradient(0, y0, 0, y0 + 0.12);
        ao.addColorStop(0, 'rgba(80,50,120,.22)'); ao.addColorStop(1, 'rgba(80,50,120,0)');
        g.fillStyle = ao; g.fillRect(x0, y0, x1 - x0, 0.12);
        g.lineWidth = 0.018; g.strokeStyle = LINE; g.strokeRect(x0, y0, x1 - x0, -y0);
        // cornice + merlons
        g.fillStyle = STONE_LT; g.fillRect(x0 - 0.02, y0 - 0.005, x1 - x0 + 0.04, 0.035);
        g.strokeRect(x0 - 0.02, y0 - 0.005, x1 - x0 + 0.04, 0.035);
        merlons(g, x0 - 0.02, x1 + 0.02, y0 - 0.005, 7, 0.075, STONE, STONE_SH);
        // gate: voussoir ring, keystone, dark opening
        var r = GATE_HW, ya = -GATE_H + r;
        g.beginPath(); g.moveTo(-r - 0.05, 0); g.lineTo(-r - 0.05, ya); g.arc(0, ya, r + 0.05, Math.PI, TAU); g.lineTo(r + 0.05, 0); g.closePath();
        g.fillStyle = STONE_SH; g.fill(); g.lineWidth = 0.016; g.stroke();
        g.strokeStyle = hexA(LINE, 0.6); g.lineWidth = 0.009; g.beginPath();
        for (var k = 1; k < 7; k++) {
          var a = Math.PI + k / 7 * Math.PI;
          g.moveTo(Math.cos(a) * r, ya + Math.sin(a) * r); g.lineTo(Math.cos(a) * (r + 0.05), ya + Math.sin(a) * (r + 0.05));
        }
        g.moveTo(-r - 0.05, -0.12); g.lineTo(-r, -0.12); g.moveTo(r, -0.12); g.lineTo(r + 0.05, -0.12);
        g.stroke();
        g.fillStyle = '#FFD35C'; g.strokeStyle = LINE; g.lineWidth = 0.012;
        g.beginPath(); g.moveTo(-0.028, ya - r - 0.055); g.lineTo(0.028, ya - r - 0.055); g.lineTo(0.02, ya - r + 0.004); g.lineTo(-0.02, ya - r + 0.004); g.closePath(); g.fill(); g.stroke();
        g.beginPath(); g.moveTo(-r, 0); g.lineTo(-r, ya); g.arc(0, ya, r, Math.PI, TAU); g.lineTo(r, 0); g.closePath();
        var dg = g.createLinearGradient(0, -GATE_H, 0, 0);
        dg.addColorStop(0, '#24163E'); dg.addColorStop(1, '#120A22');
        g.fillStyle = dg; g.fill(); g.lineWidth = 0.016; g.strokeStyle = LINE; g.stroke();
        windowsOf(g, -1);
        // little hanging lanterns beside the gate
        [-1, 1].forEach(function (d) {
          var lx = d * 0.27, ly = -0.2;
          g.strokeStyle = LINE; g.lineWidth = 0.01; g.beginPath(); g.moveTo(lx - d * 0.03, ly - 0.06); g.lineTo(lx, ly - 0.06); g.lineTo(lx, ly - 0.035); g.stroke();
          g.fillStyle = '#5A4370'; g.fillRect(lx - 0.022, ly - 0.035, 0.044, 0.012);
          g.fillStyle = '#FFE9A8'; g.fillRect(lx - 0.017, ly - 0.023, 0.034, 0.042);
          g.strokeRect(lx - 0.017, ly - 0.023, 0.034, 0.042);
        });
      }
      function wallBody(g) {
        var x0 = -WALL_HW, x1 = WALL_HW, y0 = WALL_TOP;
        var gr = g.createLinearGradient(0, y0, 0, 0);
        gr.addColorStop(0, WALL); gr.addColorStop(1, WALL_SH);
        g.fillStyle = gr; g.fillRect(x0, y0, x1 - x0, -y0);
        bricksFlat(g, x0, x1, y0 + 0.02, 0, 0.07, 0.13, hexA(STONE_DK, 0.45));
        g.lineWidth = 0.018; g.strokeStyle = LINE; g.strokeRect(x0, y0, x1 - x0, -y0);
        merlons(g, x0, x1, y0, 17, 0.065, WALL, WALL_SH);
        // arrow-slit windows in the visible wall runs
        g.fillStyle = '#2A1C48';
        [-0.76, 0.76].forEach(function (x) { g.fillRect(x - 0.012, -0.34, 0.024, 0.1); g.strokeRect(x - 0.012, -0.34, 0.024, 0.1); });
      }

      // offscreen sprite in castle units
      function mkSprite(x0, y0, x1, y1, fn) {
        var k = s * DPR, c = document.createElement('canvas');
        c.width = Math.max(1, Math.ceil((x1 - x0) * k)); c.height = Math.max(1, Math.ceil((y1 - y0) * k));
        var g = c.getContext('2d');
        g.setTransform(k, 0, 0, k, -x0 * k, -y0 * k);
        g.lineJoin = 'round'; g.lineCap = 'round';
        fn(g);
        return { c: c, x0: x0, y0: y0, w: c.width / k, h: c.height / k };
      }

      function buildLayers() {
        back.width = hill.width = cv.width; back.height = hill.height = cv.height;
        var b = back.getContext('2d'), f = hill.getContext('2d'), i, x;
        b.setTransform(DPR, 0, 0, DPR, 0, 0); f.setTransform(DPR, 0, 0, DPR, 0, 0);
        // ── sky: soft violet glow low behind the castle, stars, far hills ──
        b.save(); b.translate(CX, GY - 0.9 * s); b.scale(Math.max(W * 0.7, 2.4 * s), 1.9 * s);
        var hg = b.createRadialGradient(0, 0, 0, 0, 0, 1);
        hg.addColorStop(0, hexA(primary, 0.2)); hg.addColorStop(0.5, hexA(glow, 0.07)); hg.addColorStop(1, hexA(glow, 0));
        b.fillStyle = hg; b.beginPath(); b.arc(0, 0, 1, 0, TAU); b.fill(); b.restore();
        for (i = 0; i < 110; i++) {
          b.fillStyle = 'rgba(255,255,255,' + rnd(0.15, 0.6).toFixed(2) + ')';
          b.beginPath(); b.arc(Math.random() * W, top - 20 + Math.random() * (GY - top), rnd(0.4, 1.25) * Math.max(0.8, unit), 0, TAU); b.fill();
        }
        moon = null;
        if (W > H * 1.1) {                                   // a crescent moon in the free corner (landscape)
          var mr = 0.12 * s, mx = Math.max(mr * 2, CX - 2.15 * s), my = top + (GY - top) * 0.2 + mr;
          if (mx + mr * 2 < CX + fwPos[0][0] * s - fwPos[0][2] * s) {
            moon = [mx, my, mr];
            b.save(); b.globalCompositeOperation = 'lighter';
            var mg = b.createRadialGradient(mx, my, mr * 0.8, mx, my, mr * 3.2);
            mg.addColorStop(0, 'rgba(255,240,200,.2)'); mg.addColorStop(1, 'rgba(255,240,200,0)');
            b.fillStyle = mg; b.fillRect(mx - mr * 3.2, my - mr * 3.2, mr * 6.4, mr * 6.4); b.restore();
            b.save(); b.beginPath(); b.rect(mx - mr * 2, my - mr * 2, mr * 4, mr * 4); b.arc(mx + mr * 0.48, my - mr * 0.22, mr * 0.86, 0, TAU, true); b.clip();
            var cg = b.createRadialGradient(mx - mr * 0.4, my - mr * 0.2, mr * 0.1, mx, my, mr);
            cg.addColorStop(0, '#FFFDE8'); cg.addColorStop(1, '#FFE6A0');
            b.fillStyle = cg; b.beginPath(); b.arc(mx, my, mr, 0, TAU); b.fill(); b.restore();
          }
        }
        var fh = b.createLinearGradient(0, GY - 0.6 * s, 0, GY + 0.4 * s);
        fh.addColorStop(0, mixHex('#2A2050', primary, 0.12)); fh.addColorStop(1, '#140F2A');
        b.fillStyle = fh; b.beginPath(); b.moveTo(-5, H + 5);
        for (x = -5; x <= W + 10; x += 6) b.lineTo(x, farY(x));
        b.lineTo(W + 10, H + 5); b.closePath(); b.fill();
        b.strokeStyle = hexA(primary, 0.3); b.lineWidth = 1.2; b.beginPath();
        for (x = -5; x <= W + 10; x += 6) { if (x === -5) b.moveTo(x, farY(x)); else b.lineTo(x, farY(x)); }
        b.stroke();

        // ── near hill (front layer): hill, path, moat, bushes, lollipop trees ──
        f.save(); f.translate(CX, GY); f.scale(s, s);
        var xl = -CX / s - 0.1, xr = (W - CX) / s + 0.1, bot = (H - GY) / s + 0.1;
        var ng = f.createLinearGradient(0, -0.1, 0, bot);
        ng.addColorStop(0, mixHex('#3E7466', primary, 0.12)); ng.addColorStop(0.3, mixHex('#24483F', primary, 0.1)); ng.addColorStop(1, '#0F1F1E');
        f.fillStyle = ng; f.beginPath(); f.moveTo(xl, bot);
        for (x = xl; x <= xr + 0.05; x += 0.04) f.lineTo(x, hillY(x));
        f.lineTo(xr, bot); f.closePath(); f.fill();
        f.strokeStyle = hexA(glow, 0.45); f.lineWidth = 0.012; f.beginPath();
        for (x = xl; x <= xr + 0.05; x += 0.04) { if (x === xl) f.moveTo(x, hillY(x) + 0.008); else f.lineTo(x, hillY(x) + 0.008); }
        f.stroke();
        // grass flecks + tiny flowers
        f.lineCap = 'round';
        for (i = 0; i < 260; i++) {
          var gx = rnd(xl, xr), gy = hillY(gx) + Math.pow(Math.random(), 1.6) * (bot - hillY(gx));
          if (Math.abs(gx) < 1.2 && gy < 0.25) continue;
          var gl = 0.02 + 0.03 * clamp01(gy);
          f.strokeStyle = Math.random() < 0.5 ? 'rgba(140,220,170,.16)' : 'rgba(10,30,25,.35)'; f.lineWidth = 0.008;
          f.beginPath(); f.moveTo(gx, gy); f.lineTo(gx + rnd(-0.01, 0.01), gy - gl); f.stroke();
        }
        for (i = 0; i < 70; i++) {
          var fx = rnd(xl, xr), fy = hillY(fx) + 0.04 + Math.pow(Math.random(), 1.4) * (bot - hillY(fx));
          if (Math.abs(fx) < 1.25 && fy < 0.28) continue;
          if (Math.abs(fx - 0.02) < 0.35 && fy > 0.2) continue;
          var fr = 0.008 + 0.01 * clamp01(fy);
          f.fillStyle = ['rgba(255,170,210,.85)', 'rgba(255,255,255,.8)', 'rgba(255,226,130,.8)', hexA(glow, 0.8)][i % 4];
          f.beginPath(); f.arc(fx, fy, fr, 0, TAU); f.fill();
        }
        // cobblestone path down the hill
        f.fillStyle = 'rgba(224,206,236,.22)';
        for (i = 0; i < PATHD.length - 1; i++) {
          var p0 = PATHD[i], p1 = PATHD[i + 1];
          var w0 = pathW(p0[1]) / 2, w1 = pathW(p1[1]) / 2;
          f.beginPath(); f.moveTo(p0[0] - w0, p0[1]); f.lineTo(p1[0] - w1, p1[1] + 0.005); f.lineTo(p1[0] + w1, p1[1] + 0.005); f.lineTo(p0[0] + w0, p0[1]); f.closePath(); f.fill();
        }
        for (i = 1; i < PATHD.length; i++) {
          var pp = PATHD[i], pw = pathW(pp[1]) / 2;
          for (var k = -1; k <= 1; k++) {
            f.fillStyle = 'rgba(245,232,255,' + (0.14 + 0.1 * Math.random()).toFixed(2) + ')';
            f.beginPath(); f.ellipse(pp[0] + k * pw * 0.6 + rnd(-0.02, 0.02), pp[1], pw * 0.26, pw * 0.1, 0, 0, TAU); f.fill();
          }
        }
        // the moat
        function moat() {
          f.beginPath(); f.moveTo(-1.1, -0.005); f.lineTo(1.1, -0.005);
          f.bezierCurveTo(1.24, -0.005, 1.24, 0.1, 1.08, 0.15);
          f.bezierCurveTo(0.8, 0.22, 0.4, 0.225, 0, 0.225);
          f.bezierCurveTo(-0.4, 0.225, -0.8, 0.22, -1.08, 0.15);
          f.bezierCurveTo(-1.24, 0.1, -1.24, -0.005, -1.1, -0.005); f.closePath();
        }
        moat(); f.lineWidth = 0.06; f.strokeStyle = mixHex('#8E7AA8', primary, 0.2); f.stroke();
        f.lineWidth = 0.025; f.strokeStyle = mixHex('#CDBBE0', primary, 0.15); f.stroke();
        var wg = f.createLinearGradient(0, 0, 0, 0.23);
        wg.addColorStop(0, mixHex('#1A2050', glow, 0.12)); wg.addColorStop(1, mixHex('#2C4590', glow, 0.3));
        f.fillStyle = wg; moat(); f.fill();
        f.lineWidth = 0.012; f.strokeStyle = LINE; f.stroke();
        // rim stones
        f.strokeStyle = 'rgba(70,45,100,.5)'; f.lineWidth = 0.008;
        for (i = 0; i < 26; i++) {
          var ra = i / 25, rx2 = lerp(-1.02, 1.02, ra), ry2 = 0.225 - 0.07 * Math.pow(rx2 / 1.08, 4);
          f.beginPath(); f.moveTo(rx2, ry2 + 0.01); f.lineTo(rx2, ry2 + 0.04); f.stroke();
        }
        // round bushes with blossoms and lollipop trees on both slopes
        function bush(bx, by, br) {
          var bg = f.createRadialGradient(bx - br * 0.3, by - br * 0.6, br * 0.1, bx, by - br * 0.3, br * 1.3);
          bg.addColorStop(0, '#5FAE7C'); bg.addColorStop(1, '#1F4A36');
          f.fillStyle = '#18321F'; f.beginPath();
          f.arc(bx - br * 0.55, by - br * 0.35, br * 0.55 + 0.012, 0, TAU); f.arc(bx + br * 0.5, by - br * 0.4, br * 0.6 + 0.012, 0, TAU); f.arc(bx, by - br * 0.7, br * 0.65 + 0.012, 0, TAU);
          f.fill();
          f.fillStyle = bg; f.beginPath();
          f.moveTo(bx, by - br * 0.35); f.arc(bx - br * 0.55, by - br * 0.35, br * 0.55, 0, TAU);
          f.moveTo(bx + br * 1.1, by - br * 0.4); f.arc(bx + br * 0.5, by - br * 0.4, br * 0.6, 0, TAU);
          f.moveTo(bx + br * 0.65, by - br * 0.7); f.arc(bx, by - br * 0.7, br * 0.65, 0, TAU); f.fill();
          for (var q = 0; q < 6; q++) {
            f.fillStyle = q % 2 ? '#FF9ACB' : '#FFFFFF';
            f.beginPath(); f.arc(bx + rnd(-0.8, 0.8) * br, by - rnd(0.3, 1.1) * br, br * 0.1, 0, TAU); f.fill();
          }
        }
        function lolly(lx, sc) {
          var ly = hillY(lx) + 0.03 * sc, r = 0.17 * sc;
          f.fillStyle = '#4A3428'; f.fillRect(lx - 0.018 * sc, ly - 0.32 * sc, 0.036 * sc, 0.32 * sc);
          var tg = f.createRadialGradient(lx - r * 0.35, ly - 0.42 * sc - r * 0.4, r * 0.1, lx, ly - 0.42 * sc, r * 1.05);
          tg.addColorStop(0, '#7FD39C'); tg.addColorStop(0.6, '#3B8A5C'); tg.addColorStop(1, '#1E4D35');
          f.fillStyle = '#163021'; f.beginPath(); f.arc(lx, ly - 0.42 * sc, r + 0.014, 0, TAU); f.fill();
          f.fillStyle = tg; f.beginPath(); f.arc(lx, ly - 0.42 * sc, r, 0, TAU); f.fill();
          f.fillStyle = 'rgba(255,255,255,.3)'; f.beginPath(); f.ellipse(lx - r * 0.4, ly - 0.42 * sc - r * 0.45, r * 0.3, r * 0.15, -0.6, 0, TAU); f.fill();
          for (var q = 0; q < 5; q++) {
            var a = q / 5 * TAU + 0.5;
            f.fillStyle = q % 2 ? '#FFB3D6' : '#FF7FB5';
            f.beginPath(); f.arc(lx + Math.cos(a) * r * 0.6, ly - 0.42 * sc + Math.sin(a) * r * 0.55, r * 0.11, 0, TAU); f.fill();
          }
        }
        [-1.62, 1.68, -2.35, 2.45].forEach(function (lx, i) { lolly(lx, i < 2 ? 1 : 0.8); });
        bush(-1.33, 0.2, 0.12); bush(1.36, 0.2, 0.12); bush(-1.95, hillY(-1.95) + 0.12, 0.1); bush(2.05, hillY(2.05) + 0.13, 0.11);
        bush(-0.55, 0.42, 0.09); bush(0.6, 0.45, 0.1);
        f.restore();

        // ── castle sprites ──
        pieces = [];
        pieces.push({ sp: mkSprite(-TW[0].hw - 0.04, TW[0].top - 0.01, TW[0].hw + 0.04, 0.005, function (g) { towerBody(g, TW[0], 0); }), grp: 3, tw: 0, h: -TW[0].top });
        pieces.push({ sp: mkSprite(-WALL_HW - 0.02, WALL_TOP - 0.08, WALL_HW + 0.02, 0.005, wallBody), grp: 0, tw: -1, h: -WALL_TOP + 0.07 });
        pieces.push({ sp: mkSprite(-KEEP_HW - 0.04, KEEP_TOP - 0.09, KEEP_HW + 0.04, 0.005, keepBody), grp: 0, tw: -1, h: -KEEP_TOP + 0.08 });
        [1, 2, 3, 4].forEach(function (ti) {
          var T0 = TW[ti], ex = ti >= 3 ? 0.12 : 0.04;
          pieces.push({ sp: mkSprite(T0.x - T0.hw - ex, T0.top - 0.01, T0.x + T0.hw + ex, 0.005, function (g) {
            towerBody(g, T0, ti);
            if (ti === 3) rosesVine(g, T0.x - T0.hw - 0.01, -1);
            if (ti === 4) rosesVine(g, T0.x + T0.hw + 0.01, 1);
            if (ti === 1) rosesVine(g, T0.x + T0.hw * 0.3, 1);
          }), grp: T0.grp, tw: ti, h: -T0.top });
        });
        roofs = TW.map(function (T0) {
          return mkSprite(T0.x - T0.rw - 0.03, T0.pole - 0.03, T0.x + T0.rw + 0.03, T0.top + T0.rw * 0.2 + 0.03, function (g) { roofSprite(g, T0); });
        });
      }

      function fit() {
        W = root.clientWidth || window.innerWidth || 342;
        H = root.clientHeight || window.innerHeight || 455;
        DPR = Math.min(window.devicePixelRatio || 1, 2);
        cv.width = Math.max(1, Math.round(W * DPR));
        cv.height = Math.max(1, Math.round(H * DPR));
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        layout();
        buildLayers();
      }
      fit();
      window.addEventListener('resize', fit);

      // ─── glow sprites ───
      function mkGlow(col) {
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.2, hexA(col, 0.85)); gr.addColorStop(0.5, hexA(col, 0.25)); gr.addColorStop(1, hexA(col, 0));
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
      }
      var sprWarm = mkGlow('#FFC860'), sprWhite = mkGlow('#FFF6E0'), sprHeart = mkGlow(HEARTC);
      var sprFW = FWC.map(mkGlow);

      // ─── particles ───
      var bgStars = [];
      for (var bs = 0; bs < 34; bs++)
        bgStars.push({ x: Math.random(), y: Math.random(), tw: rnd(0, TAU), rate: rnd(2, 5), size: rnd(0.8, 2.2), col: bs % 3 === 0 ? glow : bs % 4 === 0 ? accent : '#FFFFFF' });
      var swirl = [];
      for (var si = 0; si < 54; si++)
        swirl.push({ f: Math.pow(si / 53, 0.9), ph: rnd(0, TAU), om: rnd(3.2, 5.2) * (si % 7 === 0 ? -1 : 1), rf: rnd(0.75, 1.1), sz: rnd(0.025, 0.05),
                     col: ['#FFFFFF', accent, glow, '#FFB6DD', '#FFF2B0'][si % 5], tw: rnd(0, TAU) });
      // fireworks: a shell of sparks on a sphere (projected → full, ring-edged bloom) or a flat double heart
      var bursts = T.fw.map(function (F, bi) {
        var heart = F[2] === 1, P = [], k;
        var c1 = heart ? (bi % 2 ? 1 : 3) : [0, 1, 2, 5, 3][bi % 5], c2 = heart ? 4 : [4, 0, 4, 1, 4][bi % 5];
        if (heart) {
          for (k = 0; k < 46; k++) P.push({ hx: heartXY(k / 46 * TAU), hs: 1, col: c1, ph: rnd(0, TAU), w: k % 3 === 0 });
          for (k = 0; k < 22; k++) P.push({ hx: heartXY(k / 22 * TAU), hs: 0.52, col: 4, ph: rnd(0, TAU), w: true });
        } else {
          var n = 66, ga = Math.PI * (3 - Math.sqrt(5));
          for (k = 0; k < n; k++) {
            var z = 1 - 2 * (k + 0.5) / n, r = Math.sqrt(1 - z * z), th = k * ga + bi;
            P.push({ vx: r * Math.cos(th), vy: r * Math.sin(th), col: k % 5 === 0 ? c2 : c1, ph: rnd(0, TAU), w: k % 5 === 0 });
          }
        }
        return { at: ms(F[0]), spot: F[1], heart: heart, P: P, c1: c1, wob: rnd(-0.06, 0.06) };
      });
      var glitter = [];
      if (isSuper) for (var gi = 0; gi < 46; gi++)
        glitter.push({ x: rnd(0.03, 0.97), dl: rnd(0, 0.32), sp: rnd(0.09, 0.17), sw: rnd(0.4, 1.2), ph: rnd(0, TAU), r: rnd(0.022, 0.04),
                       rot: rnd(0, TAU), vr: rnd(-3, 3), col: ['#FFE27A', '#FFFFFF', '#FFB6DD', glow, accent][gi % 5], star: gi % 3 !== 2 });
      var pathSparks = [];
      if (isSuper) for (var ps = 0; ps < 16; ps++) pathSparks.push({ u: Math.random(), sp: rnd(0.2, 0.45), ph: rnd(0, TAU), off: rnd(-0.12, 0.12) });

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

      // ─── drawing helpers (unit space unless noted) ───
      function glowDot(img, x, y, r, a) {
        if (a <= 0 || r <= 0) return;
        ctx.globalAlpha = a > 1 ? 1 : a;
        ctx.drawImage(img, x - r, y - r, r * 2, r * 2);
        ctx.globalAlpha = 1;
      }
      var tState = [];                        // per tower: rise offset, squash, roof pop, flag unfurl
      for (var ts = 0; ts < 5; ts++) tState.push({ dy: 0, sy: 1, roof: 0, flag: 0, up: 0 });
      var grpState = [{ dy: 0, sy: 1, up: 0 }, { dy: 0, sy: 1, up: 0 }, { dy: 0, sy: 1, up: 0 }, { dy: 0, sy: 1, up: 0 }];
      function riseOf(grp, h, t, o) {
        var r = T.grp[grp], q = prog(t, r);
        o.up = q;
        o.dy = (1 - easeOut(q)) * (h + 0.1);
        var bq = (t - ms(r[1])) / 380;
        o.sy = bq > 0 && bq < 1 ? 1 + 0.06 * Math.sin(bq * TAU) * (1 - bq) : 1;
        return o;
      }
      function drawPiece(P, o, alpha) {
        if (o.up <= 0) return;
        ctx.save(); ctx.translate(0, o.dy); ctx.scale(1, o.sy);
        if (alpha < 1) ctx.globalAlpha = alpha;
        ctx.drawImage(P.sp.c, P.sp.x0, P.sp.y0, P.sp.w, P.sp.h);
        ctx.restore();
      }
      function drawRoof(ti, o) {
        var T0 = TW[ti], q = o.roof;
        if (q <= 0) return;
        var sx = easeOutBack(clamp01(q * 1.15)), sy = easeOutBack(q) * (1 + 0.12 * Math.sin(clamp01(q) * Math.PI));
        var R = roofs[ti];
        ctx.save(); ctx.translate(T0.x, T0.top * o.sy + o.dy - (1 - clamp01(q * 1.4)) * 0.25); ctx.scale(sx, sy);
        ctx.drawImage(R.c, R.x0 - T0.x, R.y0 - T0.top, R.w, R.h);
        ctx.restore();
      }
      var FX = new Float64Array(14), FY = new Float64Array(14), FHh = new Float64Array(14), FS = new Float64Array(14);
      function drawFlag(ti, o, t) {
        var T0 = TW[ti], u = o.flag;
        if (u <= 0) return;
        var N = 12, L = T0.fl * easeOutBack(u), hh = T0.fh, px = T0.x + 0.006, py = T0.pole + 0.004, i;
        var droop = (1 - clamp01(u * 1.3)) * 0.12;
        for (i = 0; i <= N; i++) {
          var v = i / N, x = v * L;
          var ph = x * 20 - t * 0.0095 + T0.ph;
          var amp = 0.034 * v * (0.5 + 0.5 * u);
          FX[i] = px + x - 0.01 * v * v * Math.abs(Math.sin(ph));
          FY[i] = py + hh * 0.5 + Math.sin(ph) * amp + droop * v * v;
          FHh[i] = hh * 0.5 * (1 - 0.5 * v);
          FS[i] = Math.cos(ph);
        }
        var col = FLAG[T0.fc];
        function outline() {
          ctx.beginPath(); ctx.moveTo(FX[0], FY[0] - FHh[0]);
          for (var k = 1; k <= N; k++) ctx.lineTo(FX[k], FY[k] - FHh[k]);
          ctx.lineTo(FX[N] - FHh[N] * 0.9, FY[N]);                       // swallowtail notch
          for (k = N; k >= 0; k--) ctx.lineTo(FX[k], FY[k] + FHh[k]);
          ctx.closePath();
        }
        outline();
        ctx.fillStyle = col; ctx.fill();
        ctx.save(); ctx.clip();
        for (i = 0; i < N; i++) {
          var sh = (FS[i] + FS[i + 1]) * 0.5;
          ctx.fillStyle = sh > 0 ? 'rgba(255,255,255,' + (0.38 * sh).toFixed(3) + ')' : 'rgba(40,10,60,' + (-0.3 * sh).toFixed(3) + ')';
          ctx.beginPath(); ctx.moveTo(FX[i], FY[i] - FHh[i] - 0.01); ctx.lineTo(FX[i + 1] + 0.002, FY[i + 1] - FHh[i + 1] - 0.01);
          ctx.lineTo(FX[i + 1] + 0.002, FY[i + 1] + FHh[i + 1] + 0.01); ctx.lineTo(FX[i], FY[i] + FHh[i] + 0.01); ctx.closePath(); ctx.fill();
        }
        if (ti === 0 && L > 0.12) {          // a little heart emblem on the big pennant
          ctx.fillStyle = '#FFFFFF'; heartPath(ctx, FX[3], FY[3] - 0.002, 0.026); ctx.fill();
        }
        ctx.restore();
        outline(); ctx.lineWidth = 0.011; ctx.strokeStyle = LINE; ctx.stroke();
      }
      function winLit(i, t) { return clamp01((t - ms(T.win0 + i * T.winStep)) / 160); }
      function winPos(W0, o) { return o ? [W0[0], W0[1] * o.sy + o.dy] : [W0[0], W0[1]]; }
      function drawLitWindows(t) {
        for (var i = 0; i < WIN.length; i++) {
          var a = winLit(i, t);
          if (a <= 0) continue;
          var W0 = WIN[i], o = W0[5] >= 0 ? tState[W0[5]] : grpState[0];
          var p = winPos(W0, o), flick = 0.92 + 0.08 * Math.sin(t * 0.013 + i * 2.1);
          var heart = W0[2] === 2;
          ctx.save(); ctx.translate(p[0] - W0[0], p[1] - W0[1]);
          winShape(ctx, W0, 0);
          var lg = ctx.createRadialGradient(W0[0], W0[1] + W0[4] * 0.1, 0.004, W0[0], W0[1], W0[4] * 0.75);
          if (heart) { lg.addColorStop(0, '#FFE3F1'); lg.addColorStop(0.35, '#FF86BF'); lg.addColorStop(1, mixHex(HEARTC, '#C21F6E', 0.35)); }
          else { lg.addColorStop(0, '#FFFBE0'); lg.addColorStop(0.5, '#FFD36A'); lg.addColorStop(1, '#F29A2E'); }
          ctx.globalAlpha = a; ctx.fillStyle = lg; ctx.fill();
          ctx.strokeStyle = hexA(LINE, 0.8); ctx.lineWidth = 0.009;
          if (W0[2] === 0) {
            ctx.beginPath(); ctx.moveTo(W0[0], W0[1] - W0[4] * 0.5 + 0.005); ctx.lineTo(W0[0], W0[1] + W0[4] * 0.5);
            ctx.moveTo(W0[0] - W0[3] * 0.5, W0[1] + W0[4] * 0.05); ctx.lineTo(W0[0] + W0[3] * 0.5, W0[1] + W0[4] * 0.05); ctx.stroke();
          } else if (W0[2] === 1) {
            ctx.beginPath(); ctx.moveTo(W0[0] - W0[3] * 0.5, W0[1]); ctx.lineTo(W0[0] + W0[3] * 0.5, W0[1]);
            ctx.moveTo(W0[0], W0[1] - W0[3] * 0.5); ctx.lineTo(W0[0], W0[1] + W0[3] * 0.5); ctx.stroke();
          }
          winShape(ctx, W0, 0); ctx.lineWidth = 0.012; ctx.strokeStyle = LINE; ctx.stroke();
          ctx.globalAlpha = 1;
          ctx.globalCompositeOperation = 'lighter';
          var fl = Math.max(0, 1 - (t - ms(T.win0 + i * T.winStep)) / 380);
          glowDot(heart ? sprHeart : sprWarm, W0[0], W0[1], W0[4] * (1.5 + 1.6 * fl), (0.42 * flick + 0.6 * fl) * a);
          ctx.globalCompositeOperation = 'source-over';
          ctx.restore();
        }
      }
      function bridgeAngle(t) {
        var q = prog(t, T.bridge);
        if (q <= 0) return 0;
        var e = easeInOut(q);
        var bq = (t - ms(T.bridge[1])) / 420;
        return e + (bq > 0 && bq < 1 ? -0.07 * Math.sin(bq * Math.PI * 2) * (1 - bq) : 0);
      }
      var BP = [];
      function bridgePt(u, v, ca, sa) { var k = 1 + 0.16 * sa * v / BR_L; return [u * k, -v * ca + v * sa * VT]; }
      function drawBridge(a, light) {
        var ang = a * Math.PI / 2, ca = Math.cos(ang), sa = Math.sin(ang), hw = GATE_HW, i, p;
        BP.length = 0;
        BP.push(bridgePt(-hw, 0, ca, sa));
        for (i = 0; i <= 12; i++) { var th = Math.PI - i / 12 * Math.PI; BP.push(bridgePt(hw * Math.cos(th), BR_L - hw + hw * Math.sin(th), ca, sa)); }
        BP.push(bridgePt(hw, 0, ca, sa));
        function outline() { ctx.beginPath(); for (var k = 0; k < BP.length; k++) { if (k) ctx.lineTo(BP[k][0], BP[k][1]); else ctx.moveTo(BP[k][0], BP[k][1]); } ctx.closePath(); }
        var proj = -ca + sa * VT;                     // < 0: still standing up, > 0: lying toward us
        outline();
        var gr = ctx.createLinearGradient(0, 0, 0, proj * BR_L || 0.001);
        gr.addColorStop(0, '#9A6234'); gr.addColorStop(1, proj > 0 ? '#D49A5E' : '#B57A44');
        ctx.fillStyle = gr; ctx.fill();
        ctx.save(); ctx.clip();
        ctx.strokeStyle = 'rgba(70,35,10,.6)'; ctx.lineWidth = 0.009;
        ctx.beginPath();
        for (i = -2; i <= 2; i++) {
          if (!i) continue;
          var u = i * hw / 2.5; p = bridgePt(u, 0, ca, sa); ctx.moveTo(p[0], p[1]); p = bridgePt(u, BR_L, ca, sa); ctx.lineTo(p[0], p[1]);
        }
        ctx.moveTo(0, 0); p = bridgePt(0, BR_L, ca, sa); ctx.lineTo(p[0], p[1]);
        ctx.stroke();
        ctx.strokeStyle = '#4E4660'; ctx.lineWidth = 0.022;
        [0.07, 0.25].forEach(function (v) {
          var a0 = bridgePt(-hw, v, ca, sa), a1 = bridgePt(hw, v, ca, sa);
          ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(a1[0], a1[1]); ctx.stroke();
        });
        if (light > 0) {
          ctx.globalCompositeOperation = 'lighter';
          var lg = ctx.createLinearGradient(0, 0, 0, Math.max(0.05, proj * BR_L));
          lg.addColorStop(0, 'rgba(255,200,110,' + (0.5 * light).toFixed(3) + ')'); lg.addColorStop(1, 'rgba(255,200,110,0)');
          ctx.fillStyle = lg; ctx.fillRect(-hw * 1.3, -0.4, hw * 2.6, 0.8);
          ctx.globalCompositeOperation = 'source-over';
        }
        ctx.restore();
        outline(); ctx.lineWidth = 0.014; ctx.strokeStyle = LINE; ctx.stroke();
        // chains from above the gate to the far corners
        for (var sd = -1; sd <= 1; sd += 2) {
          var A = [sd * 0.17, -GATE_H - 0.04], B = bridgePt(sd * hw * 0.9, BR_L - hw * 0.45, ca, sa);
          var dx = B[0] - A[0], dy = B[1] - A[1], L = Math.sqrt(dx * dx + dy * dy);
          if (L < 0.03) continue;
          var n = Math.max(2, Math.round(L / 0.03)), ang2 = Math.atan2(dy, dx);
          for (i = 0; i <= n; i++) {
            var cx = A[0] + dx * i / n, cy = A[1] + dy * i / n + Math.sin(i / n * Math.PI) * 0.015 * sa;
            ctx.strokeStyle = '#3B3350'; ctx.lineWidth = 0.009;
            ctx.beginPath(); ctx.ellipse(cx, cy, 0.016, i % 2 ? 0.004 : 0.009, ang2, 0, TAU); ctx.stroke();
            if (!(i % 2)) { ctx.strokeStyle = 'rgba(220,210,240,.7)'; ctx.lineWidth = 0.004; ctx.beginPath(); ctx.ellipse(cx, cy, 0.012, 0.006, ang2, Math.PI, TAU); ctx.stroke(); }
          }
        }
      }
      function moatPath() {
        ctx.beginPath(); ctx.moveTo(-1.1, 0.0); ctx.lineTo(1.1, 0.0);
        ctx.bezierCurveTo(1.24, 0.0, 1.24, 0.1, 1.08, 0.15);
        ctx.bezierCurveTo(0.8, 0.22, 0.4, 0.225, 0, 0.225);
        ctx.bezierCurveTo(-0.4, 0.225, -0.8, 0.22, -1.08, 0.15);
        ctx.bezierCurveTo(-1.24, 0.1, -1.24, 0.0, -1.1, 0.0); ctx.closePath();
      }
      // firework particle position at age (ms)
      var fp = [0, 0];
      function fwPt(B, P, age, R, bx, by) {
        var tt = age / 1000, f;
        if (B.heart) {
          f = 1 - Math.exp(-age / 140);
          fp[0] = bx + P.hx[0] * R * P.hs * f; fp[1] = by + P.hx[1] * R * P.hs * f + 0.12 * tt * tt;
        } else {
          f = R * (1 - Math.exp(-age / 200));
          fp[0] = bx + P.vx * f; fp[1] = by + P.vy * f + 0.26 * tt * tt;
        }
        return fp;
      }
      function drawFirework(B, t) {
        var bt = t - B.at, spot = fwPos[B.spot], bx = spot[0] + B.wob, by = spot[1], R = spot[2] * (B.heart ? 0.95 : 1);
        if (bt < -FW_LAUNCH || bt > FW_LIFE) return;
        ctx.globalCompositeOperation = 'lighter';
        if (bt < 0) {                                     // the rocket climbs with a sparkly tail
          var lq = 1 + bt / FW_LAUNCH, sx = bx * 0.85, sy = hillY(sx) + 0.1;
          for (var k = 0; k < 8; k++) {
            var qk = clamp01(lq - k * 0.04), ex = easeOut(qk);
            var rx = lerp(sx, bx, qk), ry = lerp(sy, by, ex);
            glowDot(k ? sprFW[4] : sprWhite, rx + Math.sin(k * 1.7 + t * 0.02) * 0.006 * k, ry, (0.06 - k * 0.006), (1 - k / 8) * 0.9);
          }
        } else {
          var q = bt / FW_LIFE, fade = Math.pow(1 - q, 1.2), colB = B.heart ? sprHeart : sprFW[B.c1];
          glowDot(colB, bx, by + 0.05, R * 2.1, 0.22 * fade);                       // the sky lights up in its colour
          if (bt < 320) glowDot(sprWhite, bx, by, R * (0.3 + 0.55 * easeOut(bt / 320)), 0.75 * Math.pow(1 - bt / 320, 1.5));
          ctx.lineCap = 'round';
          var trailMs = B.heart ? 70 : 140;
          for (var i = 0; i < B.P.length; i++) {
            var P = B.P[i];
            var crack = q > 0.5 ? (Math.sin(bt * 0.05 + P.ph * 3) > (P.w ? -0.4 : 0.1) ? 1 : 0.2) : 1;
            var a = fade * crack;
            if (a <= 0.01) continue;
            fwPt(B, P, Math.max(0, bt - trailMs), R, bx, by); var tx = fp[0], ty = fp[1];
            fwPt(B, P, bt, R, bx, by);
            var col = FWC[P.col];
            ctx.strokeStyle = hexA(col, 0.6 * a); ctx.lineWidth = 0.016;
            ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(fp[0], fp[1]); ctx.stroke();
            glowDot(sprFW[P.col], fp[0], fp[1], P.w ? 0.06 : 0.048, a);
            if (P.w) { ctx.fillStyle = 'rgba(255,255,255,' + (0.9 * a).toFixed(3) + ')'; sparkPath(ctx, fp[0], fp[1], 0.03); ctx.fill(); }
          }
        }
        ctx.globalCompositeOperation = 'source-over';
      }

      var raf = 0, killed = false, t0 = performance.now();
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280);
        cv.style.opacity = Math.min(clamp01(t / 200), gFade).toFixed(3);
        ctx.clearRect(0, 0, W, H);
        var i, k;

        // 1. sky
        ctx.drawImage(back, 0, 0, W, H);
        for (i = 0; i < bgStars.length; i++) {
          var s0 = bgStars[i], tw = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t / 1000 * s0.rate + s0.tw));
          var sxp = s0.x * W, syp = top + s0.y * (GY - 0.5 * s - top);
          if (moon && Math.abs(sxp - moon[0]) < moon[2] * 1.6 && Math.abs(syp - moon[1]) < moon[2] * 1.6) continue;
          ctx.fillStyle = hexA(s0.col, 0.75 * tw);
          sparkPath(ctx, sxp, syp, s0.size * 2.2 * unit + 0.6); ctx.fill();
        }

        ctx.save(); ctx.translate(CX, GY); ctx.scale(s, s);
        // castle state
        for (i = 0; i < 4; i++) riseOf(i, i === 0 ? 0.9 : -TW[[0, 3, 1, 0][i]].top, t, grpState[i]);
        for (i = 0; i < 5; i++) {
          var T0 = TW[i], st = tState[i], go = grpState[T0.grp];
          st.up = go.up; st.dy = go.dy; st.sy = go.sy;
          var rt0 = ms(T.grp[T0.grp][1]) - 60;
          st.roof = clamp01((t - rt0) / T.roofMs);
          st.flag = clamp01((t - rt0 - T.roofMs - 40 - (i % 2) * 50) / T.flagMs);
        }
        var nLit = 0;
        for (i = 0; i < WIN.length; i++) nLit += winLit(i, t);
        var ba = bridgeAngle(t), gateLight = smooth((ba - 0.45) / 0.5);

        // 2. warm halo behind the castle grows as the windows light up
        ctx.globalCompositeOperation = 'lighter';
        glowDot(sprWarm, 0, -0.9, 1.6, 0.06 + 0.16 * nLit / WIN.length);
        ctx.globalCompositeOperation = 'source-over';

        // 3. super: rainbow over the castle (behind everything on the hill)
        if (T.rainbow) {
          var rq = prog(t, T.rainbow);
          if (rq > 0) {
            var Ry = (GY - top - 4) / s - 0.0, cyR = 0.95;
            var Rtot = Ry + cyR, rx = Math.min(Rtot * 1.0, (Math.min(CX, W - CX) - 4) / s);
            var RC = ['#FF8E9E', '#FFB877', '#FFE57D', '#A2EBA6', '#8FD0FF', '#A99EFF', '#DDA3FF'];
            var bw = Math.min(0.075, Rtot * 0.035);
            ctx.save();
            ctx.lineCap = 'butt';
            for (k = 0; k < RC.length; k++) {
              var off = k * bw + bw * 0.5, rxk = rx - off, ryk = Rtot - off;
              var L = Math.PI * (rxk + ryk) * 0.5 + 2 * (cyR + 0.6);
              ctx.setLineDash([L * easeInOut(rq), L + 1]);
              ctx.strokeStyle = hexA(RC[k], 0.5 * (0.85 + 0.15 * Math.sin(t * 0.004 + k)));
              ctx.lineWidth = bw * 1.02;
              ctx.beginPath(); ctx.moveTo(-rxk, cyR + 0.6); ctx.lineTo(-rxk, cyR);
              ctx.ellipse(0, cyR, rxk, ryk, 0, Math.PI, TAU);
              ctx.lineTo(rxk, cyR + 0.6); ctx.stroke();
            }
            ctx.setLineDash([]);
            ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = hexA('#FFFFFF', 0.1 * easeOut(rq)); ctx.lineWidth = bw * 7.5;
            ctx.beginPath(); ctx.ellipse(0, cyR, rx - bw * 3.5, Rtot - bw * 3.5, 0, Math.PI, Math.PI + Math.PI * easeInOut(rq)); ctx.stroke();
            ctx.restore();
          }
        }

        // 4. fireworks behind the spires
        for (i = 0; i < bursts.length; i++) drawFirework(bursts[i], t);

        // 5. hill + moat + path (screen space)
        ctx.restore();
        ctx.drawImage(hill, 0, 0, W, H);
        ctx.save(); ctx.translate(CX, GY); ctx.scale(s, s);

        // 6. super: a glowing path of light unrolls up the hill to the gate
        if (T.path) {
          var pq = prog(t, T.path);
          if (pq > 0) {
            // start where the path enters the screen, unroll toward the gate
            var yLimP = (H - GY) / s, n = PATHD.length - 1, i0 = n;
            while (i0 > 1 && PATHD[i0 - 1][1] > yLimP) i0--;
            var tot = PATHC[i0], want = tot * easeInOut(pq), head = null;
            ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            for (var pass = 0; pass < 3; pass++) {
              ctx.strokeStyle = pass === 0 ? hexA(accent, 0.13) : pass === 1 ? 'rgba(255,210,120,.26)' : 'rgba(255,248,220,.75)';
              ctx.lineWidth = pass === 0 ? 0.3 : pass === 1 ? 0.13 : 0.035;
              ctx.beginPath(); ctx.moveTo(PATHD[i0][0], PATHD[i0][1]);
              for (i = i0; i > 0; i--) {
                var dFrom = tot - PATHC[i];
                if (dFrom > want) break;
                var pa = PATHD[i], pb = PATHD[i - 1], f2 = clamp01((want - dFrom) / ((PATHC[i] - PATHC[i - 1]) || 1));
                var ex2 = lerp(pa[0], pb[0], f2), ey2 = lerp(pa[1], pb[1], f2);
                ctx.lineTo(ex2, ey2);
                head = [ex2, ey2];
              }
              ctx.stroke();
            }
            // glowing stepping stones along the lit part
            for (i = i0; i > 0; i -= 2) {
              var dS = tot - PATHC[i];
              if (dS > want) break;
              var sa2 = clamp01((want - dS) / 0.25), pS = PATHD[i], wS = pathW(pS[1]);
              var pulse2 = 0.75 + 0.25 * Math.sin(t * 0.008 - i * 0.6);
              ctx.fillStyle = 'rgba(255,226,150,' + (0.34 * sa2 * pulse2).toFixed(3) + ')';
              ctx.beginPath(); ctx.ellipse(pS[0] + (i % 4 ? -0.2 : 0.2) * wS, pS[1], wS * 0.2, wS * 0.075, 0, 0, TAU); ctx.fill();
            }
            if (head && pq < 1) { glowDot(sprWhite, head[0], head[1], 0.12, 0.95); glowDot(sprWarm, head[0], head[1], 0.26, 0.45); }
            for (i = 0; i < pathSparks.length; i++) {
              var PS = pathSparks[i], di = tot * PS.u;
              if (tot - di > want) continue;
              var idx = 0; while (idx < n - 1 && PATHC[idx + 1] < di) idx++;
              var pp = PATHD[idx], rise = ((t * 0.001 * PS.sp + PS.ph) % 1);
              var spx = pp[0] + PS.off * pathW(pp[1]) * 2, spy = pp[1] - rise * 0.3;
              ctx.fillStyle = hexA('#FFF2C0', 0.85 * Math.sin(rise * Math.PI) * clamp01(pq * 3));
              sparkPath(ctx, spx, spy, 0.028 * (1 - rise * 0.5)); ctx.fill();
            }
            ctx.globalCompositeOperation = 'source-over';
          }
        }

        // 7. swirl of sparkles: the back half (behind the castle)
        var swq = prog(t, T.swirl);
        var swEnv = swq > 0 && swq < 1 ? Math.min(1, swq * 8) * Math.min(1, (1 - swq) * 3.5) : 0;
        var colH = 0.35 + 2.0 * easeOut(clamp01(swq * 1.25));
        function drawSwirl(front) {
          if (swEnv <= 0) return;
          ctx.globalCompositeOperation = 'lighter';
          for (var j = 0; j < swirl.length; j++) {
            var S = swirl[j];
            for (var tr = 3; tr >= 0; tr--) {
              var ang = S.ph + S.om * (t - tr * 22) / 1000, sn = Math.sin(ang);
              if ((sn > 0) !== front) { if (tr === 0) break; else continue; }
              var rxs = (1.28 - 0.6 * S.f) * S.rf, yy = -colH * S.f + sn * 0.12 * (1 - 0.5 * S.f);
              var xx = Math.cos(ang) * rxs;
              var a = swEnv * (front ? 1 : 0.5) * (0.6 + 0.4 * Math.sin(t * 0.01 + S.tw)) * (1 - tr * 0.24);
              if (tr) glowDot(sprWhite, xx, yy, S.sz * (1.6 - tr * 0.25), a * 0.5);
              else {
                glowDot(sprFW[j % 3 === 0 ? 4 : j % 3 === 1 ? 3 : 2], xx, yy, S.sz * 2.4, a * 0.7);
                ctx.fillStyle = hexA(S.col, a); sparkPath(ctx, xx, yy, S.sz * 0.9); ctx.fill();
              }
            }
          }
          ctx.globalCompositeOperation = 'source-over';
        }
        drawSwirl(false);
        // magic ring on the hilltop
        if (swEnv > 0) {
          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = hexA(accent, 0.5 * swEnv); ctx.lineWidth = 0.02;
          ctx.beginPath(); ctx.ellipse(0, 0.005, 1.32 * (0.6 + 0.4 * easeOut(swq * 3)), 0.13, 0, 0, TAU); ctx.stroke();
          ctx.strokeStyle = hexA('#FFFFFF', 0.35 * swEnv); ctx.lineWidth = 0.008; ctx.stroke();
          ctx.globalCompositeOperation = 'source-over';
        }

        // 8. the castle grows out of the hill (clipped at its base)
        ctx.save();
        ctx.beginPath(); ctx.rect(-3, -4, 6, 4.005); ctx.clip();
        for (i = 0; i < pieces.length; i++) {
          var Pc = pieces[i], o = Pc.tw >= 0 ? tState[Pc.tw] : grpState[0];
          drawPiece(Pc, o, 1);
          if (Pc.tw === 0) { drawRoof(0, tState[0]); drawFlag(0, tState[0], t); }
        }
        for (i = 1; i < 5; i++) { drawRoof(i, tState[i]); drawFlag(i, tState[i], t); }
        // the gate: warm light once the bridge is down
        if (gateLight > 0) {
          ctx.globalCompositeOperation = 'lighter';
          ctx.save(); archPath(ctx, 0, -GATE_H / 2, GATE_HW * 2, GATE_H); ctx.clip();
          var gl2 = ctx.createRadialGradient(0, -0.08, 0.01, 0, -0.12, 0.34);
          gl2.addColorStop(0, 'rgba(255,236,170,' + (0.95 * gateLight).toFixed(3) + ')'); gl2.addColorStop(1, 'rgba(255,170,70,' + (0.35 * gateLight).toFixed(3) + ')');
          ctx.fillStyle = gl2; ctx.fillRect(-0.2, -0.45, 0.4, 0.46);
          ctx.restore();
          ctx.globalCompositeOperation = 'source-over';
        }
        drawLitWindows(t);
        // light rising out of the ground where a tower is emerging
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < 4; i++) {
          var up = grpState[i].up;
          if (up <= 0 || up >= 1) continue;
          var e2 = Math.sin(up * Math.PI);
          var xs = i === 0 ? [0] : i === 1 ? [-0.95, 0.95] : i === 2 ? [-0.53, 0.53] : [0];
          var ws = i === 0 ? 0.8 : i === 1 ? 0.2 : i === 2 ? 0.24 : 0.32;
          for (k = 0; k < xs.length; k++) {
            ctx.save(); ctx.translate(xs[k], 0); ctx.scale(ws * 1.6, 0.16);
            glowDot(sprWhite, 0, 0, 1, 0.75 * e2); ctx.restore();
          }
        }
        ctx.globalCompositeOperation = 'source-over';
        ctx.restore();

        // 9. finials chime as each roof lands
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < 5; i++) {
          var cq = (t - ms(T.grp[TW[i].grp][1]) - 60 - T.roofMs * 0.7) / 480;
          if (cq <= 0 || cq >= 1) continue;
          var fxp = TW[i].x, fyp = TW[i].tip - 0.045;
          glowDot(sprWhite, fxp, fyp, 0.1 + 0.18 * easeOut(cq), 0.9 * (1 - cq));
          for (k = 0; k < 6; k++) {
            var ka = k / 6 * TAU - Math.PI / 2, kr = 0.05 + 0.16 * easeOut(cq);
            ctx.fillStyle = hexA(k % 2 ? accent : '#FFFFFF', 1 - cq);
            sparkPath(ctx, fxp + Math.cos(ka) * kr, fyp + Math.sin(ka) * kr, 0.03 * (1 - cq * 0.5)); ctx.fill();
          }
        }
        ctx.globalCompositeOperation = 'source-over';

        // 10. moat: the castle's reflection, window-light streaks, firework glints
        ctx.save(); moatPath(); ctx.clip();
        ctx.save(); ctx.scale(1, -0.9);
        for (i = 0; i < pieces.length; i++) {
          var Pr = pieces[i], orr = Pr.tw >= 0 ? tState[Pr.tw] : grpState[0];
          drawPiece(Pr, orr, 0.32);
        }
        ctx.restore();
        ctx.fillStyle = hexA(mixHex('#1A2050', glow, 0.12), 0.45); ctx.fillRect(-1.4, 0, 2.8, 0.3);
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < WIN.length; i++) {
          var la = winLit(i, t);
          if (la <= 0) continue;
          var wx = WIN[i][0], heartW = WIN[i][2] === 2;
          for (k = 0; k < 5; k++) {
            var wy = 0.025 + k * 0.042, wob = Math.sin(t * 0.006 + k * 1.9 + i) * 0.012;
            ctx.fillStyle = heartW ? hexA(HEARTC, 0.4 * la * (1 - k * 0.15)) : 'rgba(255,205,110,' + (0.42 * la * (1 - k * 0.15)).toFixed(3) + ')';
            ctx.beginPath(); ctx.ellipse(wx + wob, wy, WIN[i][3] * (0.45 + 0.1 * k), 0.008, 0, 0, TAU); ctx.fill();
          }
        }
        if (gateLight > 0) glowDot(sprWarm, 0, 0.1, 0.3, 0.5 * gateLight);
        for (i = 0; i < bursts.length; i++) {
          var Bq = (t - bursts[i].at) / FW_LIFE;
          if (Bq <= 0 || Bq >= 1) continue;
          var bxr = fwPos[bursts[i].spot][0];
          ctx.save(); ctx.translate(bxr * 0.6, 0.12); ctx.scale(1, 0.18);
          glowDot(sprFW[bursts[i].heart ? 1 : bursts[i].c1], 0, 0, 0.55, 0.5 * Math.pow(1 - Bq, 1.5));
          ctx.restore();
        }
        ctx.strokeStyle = 'rgba(220,235,255,.25)'; ctx.lineWidth = 0.007;
        for (k = 0; k < 7; k++) {
          var sxw = ((k * 0.37 + t * 0.00004) % 1) * 2.2 - 1.1, syw = 0.05 + (k % 3) * 0.06;
          ctx.beginPath(); ctx.moveTo(sxw - 0.06, syw); ctx.quadraticCurveTo(sxw, syw - 0.008, sxw + 0.06, syw); ctx.stroke();
        }
        ctx.globalCompositeOperation = 'source-over';
        ctx.restore();

        // 11. the drawbridge swings down over the moat
        if (grpState[0].up >= 1) drawBridge(ba, gateLight);
        else if (grpState[0].up > 0) {
          ctx.save(); ctx.beginPath(); ctx.rect(-3, -4, 6, 4.005); ctx.clip();
          ctx.translate(0, grpState[0].dy); drawBridge(0, 0); ctx.restore();
        }

        // 12. swirl front half
        drawSwirl(true);

        // 13. super: glitter stars falling over everything
        if (T.glitter) {
          var gq0 = t - ms(T.glitter[0]);
          if (gq0 > 0) {
            ctx.globalCompositeOperation = 'lighter';
            for (i = 0; i < glitter.length; i++) {
              var G = glitter[i], ga = gq0 / 1000 - G.dl * dur / 1000;
              if (ga <= 0) continue;
              var gx = (G.x * W - CX) / s + Math.sin(ga * G.sw * 2 + G.ph) * 0.06;
              var gy = (top + 6 - GY) / s + ga * G.sp * H / s;
              var yLim = (H - GY) / s;
              if (gy > yLim) continue;
              var tw2 = 0.55 + 0.45 * Math.sin(ga * 9 + G.ph);
              var gA = Math.min(1, ga * 3) * clamp01((yLim - gy) * 3) * tw2;
              glowDot(sprFW[4], gx, gy, G.r * 2.6, gA * 0.6);
              ctx.fillStyle = hexA(G.col, gA);
              if (G.star) { starPath(ctx, gx, gy, G.r, G.rot + G.vr * ga, 0.5, 0.18); ctx.fill(); }
              else { sparkPath(ctx, gx, gy, G.r * 1.2); ctx.fill(); }
            }
            ctx.globalCompositeOperation = 'source-over';
          }
        }
        ctx.restore();

        // 14. praise + points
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
        back.width = back.height = 0; hill.width = hill.height = 0;
        pieces = []; roofs = []; sprWarm = sprWhite = sprHeart = null; sprFW = [];
      };
    }
  });
})();
