/* success-pancake-flip.js — מסך הצלחה: מִגְדַּל פַּנְקֵייקִים 🥞
   רגע מתוק במטבח בלילה: על מפת משבצות ורודה עומדת צלחת חרסינה לבנה, ולידה
   מרחפת מחבת קטנה בצבע פסטל עם פנקייק מבעבע. המחבת מקפיצה פנקייקים זהובים
   ותפוחים גבוה באוויר — כל אחד מסתחרר בסלטה (האליפסה נמעכת ומתהפכת כמו
   סיבוב בתלת-ממד) ונוחת בקפיצה רכה על ערימה שגדלה ל-3. אחריהם עף פנקייק
   בצורת לב עם פרצוף חמוד (עיניים גדולות ונוצצות, סומק, חיוך) ונוחת עומד על
   הערימה, פוקח עיניים וממצמץ. קוביית חמאה נופלת ונמסה, כד קטן שופך סירופ
   מייפל מבריק שזולג בפלגים במורד הדפנות, תותים קופצים למעלה, והאדים מהפנקייקים
   החמים מסתלסלים ללב.
   בסופר: ערימה של 5, סלסלת קצפת שמזלפת את עצמה קומה אחרי קומה, אוכמניות
   שקופצות ומתגלגלות לצלחת, סוכריות צבעוניות בצבעי הקשת וברק נוצץ שעובר על
   הערימה.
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
  function easeIn(x) { x = clamp01(x); return x * x; }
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
  function heartPath(ctx, x, y, r) {          // heart, point down: tip at y+0.9r, lobes up to ≈ y-0.75r, width ≈ ±0.9r
    ctx.beginPath();
    ctx.moveTo(x, y + r * 0.9);
    ctx.bezierCurveTo(x - r * 1.25, y + r * 0.05, x - r * 0.75, y - r * 1.05, x, y - r * 0.45);
    ctx.bezierCurveTo(x + r * 0.75, y - r * 1.05, x + r * 1.25, y + r * 0.05, x, y + r * 0.9);
    ctx.closePath();
  }
  // classic heart curve, ≈ ±1 wide, point down
  function heartXY(a) {
    var sn = Math.sin(a);
    return [sn * sn * sn, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16];
  }
  var HB = (function () { var lo = 1e9, hi = -1e9; for (var i = 0; i <= 360; i++) { var p = heartXY(i / 360 * TAU); lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); } return [lo, hi]; })();

  // ─── geometry, in "kitchen units" (1 = s px), origin = centre of the plate's top, y up = negative ───
  var R = 0.56, RY = 0.15, PH = 0.185;         // pancake radius, top-face half height (perspective), thickness
  var PSI0 = Math.asin(RY / R), CS0 = Math.cos(PSI0);
  var PAN = [-0.92, -0.46];                     // pan rim centre at rest (its handle reaches ≈0.7 further left)
  var HR = 0.31, HEART_H = 1.65 * HR;           // heart pancake: heartPath size, total height
  var SPOTS = [[-0.35, -0.2, 0.08], [0.3, -0.35, 0.06], [0.1, 0.3, 0.09], [-0.5, 0.25, 0.05], [0.55, 0.1, 0.06], [-0.1, -0.55, 0.05], [0.2, 0.62, 0.05]];
  var BUBBLES = [[-0.4, -0.1, 0.05], [0.2, -0.3, 0.04], [0.35, 0.25, 0.05], [-0.15, 0.35, 0.035], [-0.05, -0.05, 0.03], [0.5, -0.05, 0.03]];

  window.SUCCESS.styles.push({
    name: 'pancake-flip',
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

      var LINE = '#7E3F12';
      var PANC = mixHex('#FF9CC6', primary, 0.3), PANC_DK = mixHex(PANC, '#3A1240', 0.4), PANC_LT = mixHex(PANC, '#FFFFFF', 0.5);
      var JUGC = mixHex(glow, '#BFE4FF', 0.45), JUG_DK = mixHex(JUGC, '#22305A', 0.38);
      var NP = isSuper ? 5 : 3;
      var SPAN = isSuper ? 2.02 : 1.9;

      // ─── timeline (fractions of dur) ───
      var T = isSuper
        ? { toss: [], air: 0.075, gap: 0.062, first: 0.03, heart: [0.335, 0.42], plop: 0.045, panIn: [0, 0.045], panOut: [0.42, 0.52],
            butter: [0.4, 0.445], melt: [0.445, 0.92], jugIn: [0.43, 0.48], pour: [0.47, 0.565], jugOut: [0.565, 0.63], pool: [0.49, 0.58], riv: 0.51,
            cream: [0.58, 0.7], berries: [0.69, 0.72, 0.75], blue: 0.71, sprinkle: [0.73, 0.86], shine: [0.84, 0.93], steam: [0.76, 0.9],
            txt: 0.3, eyes: 0.44, blink: 0.62, happy: 0.82 }
        : { toss: [], air: 0.115, gap: 0.1, first: 0.035, heart: [0.33, 0.46], plop: 0.06, panIn: [0, 0.05], panOut: [0.45, 0.58],
            butter: [0.43, 0.49], melt: [0.49, 0.97], jugIn: [0.46, 0.51], pour: [0.5, 0.63], jugOut: [0.63, 0.7], pool: [0.52, 0.63], riv: 0.55,
            cream: null, berries: [0.6, 0.635, 0.67], blue: 0, sprinkle: null, shine: null, steam: [0.66, 0.82],
            txt: 0.4, eyes: 0.5, blink: 0.73, happy: 0.84 };
      for (var ti = 0; ti < NP; ti++) T.toss.push([T.first + ti * T.gap, T.first + ti * T.gap + T.air]);
      function ms(f) { return f * dur; }
      function prog(t, r) { return r ? clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)) : 0; }

      // ─── nominal stack (no squash): pancake k's bottom-face centre, its own size jitter ───
      var stackX = [], stackR = [], baseY = [];
      for (var k0 = 0; k0 < NP; k0++) { stackX.push([0.01, -0.02, 0.02, -0.012, 0.015][k0]); stackR.push(R * [1.02, 0.98, 1.0, 0.97, 0.99][k0]); baseY.push(-k0 * PH * CS0); }
      var TOP_Y = -NP * PH * CS0;                                 // top face centre of the finished stack
      var HEART_BASE = [isSuper ? -0.14 : 0.0, TOP_Y - RY * 0.42]; // the heart pancake stands at the back of the top
      var CREAM_X = 0.21;                                         // super: the cream swirl sits front-right of the heart
      var STEAM_TIP = HEART_BASE[1] - HEART_H - 0.06, STEAM_S = 0.4 / (HB[1] - HB[0]);
      var STEAM_C = STEAM_TIP - HB[1] * STEAM_S;                  // heart-curve origin so its tip sits at STEAM_TIP

      // flights: from the pan to the stack, arc height solved so the pancake never pokes above the clear line
      // one full somersault: quick off the pan, the golden underside faces us at the top of the arc, settles slowly to land
      function flipEase(q) { return q + 0.21 * Math.sin(Math.PI * q); }
      function flightAt(F, q, o) {
        o.x = lerp(F.x0, F.x1, q); o.y = lerp(F.y0, F.y1, q) - F.arc * 4 * q * (1 - q);
        if (F.heart) {
          o.sx = Math.cos(TAU * 2 * flipEase(q)); o.rot = lerp(-0.7, -0.05, easeInOut(q)) + 0.25 * Math.sin(q * Math.PI);
          o.r = lerp(0.6, 1, easeOut(clamp01(q * 2)));
        } else {
          o.psi = PSI0 + TAU * flipEase(q); o.rot = 0.28 * Math.sin(q * Math.PI) * (1 - q * 0.5);
          o.r = lerp(0.6 * R, F.r1, easeOut(clamp01(q * 2.2)));
        }
        return o;
      }
      var fo = { x: 0, y: 0, psi: 0, rot: 0, r: 0, sx: 1 };
      function topOf(F, q) {
        flightAt(F, q, fo);
        if (F.heart) return fo.y - HEART_H * fo.r - 0.02;
        var sn = Math.sin(fo.psi), off = PH * Math.cos(fo.psi);
        return fo.y - fo.r * Math.abs(sn) + Math.min(0, off) - Math.abs(Math.sin(fo.rot)) * fo.r * 0.5 - 0.02;
      }
      function solveArc(F) {
        var lo = 0.1, hi = 1.6;
        for (var it = 0; it < 18; it++) {
          F.arc = (lo + hi) / 2;
          var ok = true;
          for (var q = 0; q <= 1.0001; q += 0.025) if (topOf(F, q) < -SPAN + 0.02) { ok = false; break; }
          if (ok) lo = F.arc; else hi = F.arc;
        }
        F.arc = lo;
      }
      var flights = [];
      for (var fk = 0; fk < NP; fk++) {
        var F = { x0: PAN[0] + 0.02, y0: PAN[1] - 0.01, x1: stackX[fk], y1: baseY[fk] - PH * CS0, r1: stackR[fk], heart: false,
                  t0: T.toss[fk][0], t1: T.toss[fk][1] };
        solveArc(F); flights.push(F);
      }
      var HF = { x0: PAN[0] + 0.02, y0: PAN[1] - 0.05, x1: HEART_BASE[0], y1: HEART_BASE[1], heart: true, t0: T.heart[0], t1: T.heart[1] };
      solveArc(HF);

      // ─── canvas, DPR-aware, re-fitted on resize ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var back = document.createElement('canvas'), table = document.createElement('canvas');
      var plate = null, jug = null;
      var W = 0, H = 0, unit = 1, DPR = 1, s = 100, CX = 0, PY = 0, top = 0, shiftU = 0, MARG = 0;

      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        var bottom = H * 0.86, half = W * 0.5 - 8, XLn = 1.64, XRn = 0.84, XRj = 1.12;
        var sH = Math.min((bottom - top) / SPAN, H * 0.42);
        if (sH <= half / XLn) { s = sH; shiftU = 0; }
        else { s = Math.min(sH, half / ((XLn + XRn) / 2)); shiftU = Math.max(0, XLn - half / s); }
        s = Math.min(s, half / XRj);
        PY = top + SPAN * s + Math.max(0, bottom - top - SPAN * s) * (W < H * 0.7 ? 0.38 : 0.62);
        CX = W * 0.5;
        unit = Math.min(W, H) / 800;
        MARG = Math.ceil(shiftU * s) + 4;
      }

      function mkCanvas(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }

      function buildLayers() {
        back.width = cv.width; back.height = cv.height;
        var b = back.getContext('2d'), i;
        b.setTransform(DPR, 0, 0, DPR, 0, 0);
        // warm kitchen glow behind the stack + soft bokeh fairy lights
        b.save(); b.translate(CX, PY - 0.7 * s); b.scale(Math.max(W * 0.55, 2.2 * s), 1.7 * s);
        var wg = b.createRadialGradient(0, 0, 0, 0, 0, 1);
        wg.addColorStop(0, 'rgba(255,190,110,.2)'); wg.addColorStop(0.45, hexA(primary, 0.08)); wg.addColorStop(1, hexA(primary, 0));
        b.fillStyle = wg; b.beginPath(); b.arc(0, 0, 1, 0, TAU); b.fill(); b.restore();
        var BC = [accent, primary, glow, '#FFB3D1', '#FFE3A3'];
        for (i = 0; i < 16; i++) {
          var bx = rnd(0.03, 0.97) * W, by = top + 10 + Math.random() * (PY - 0.55 * s - top - 10), br = s * rnd(0.05, 0.13);
          if (Math.abs(bx - CX) < 0.6 * s && by > PY - 1.3 * s) continue;
          var bg = b.createRadialGradient(bx, by, 0, bx, by, br);
          var bc = BC[i % 5];
          bg.addColorStop(0, hexA(bc, 0.17)); bg.addColorStop(0.7, hexA(bc, 0.11)); bg.addColorStop(1, hexA(bc, 0));
          b.fillStyle = bg; b.beginPath(); b.arc(bx, by, br, 0, TAU); b.fill();
          b.strokeStyle = hexA(bc, 0.12); b.lineWidth = 1; b.beginPath(); b.arc(bx, by, br * 0.82, 0, TAU); b.stroke();
        }
        for (i = 0; i < 40; i++) {
          b.fillStyle = 'rgba(255,240,220,' + rnd(0.12, 0.45).toFixed(2) + ')';
          b.beginPath(); b.arc(Math.random() * W, top + Math.random() * (PY - top), rnd(0.4, 1.1) * Math.max(0.8, unit), 0, TAU); b.fill();
        }

        // ── the table: a gingham cloth in perspective, lit around the plate ──
        var TW2 = W + MARG * 2;
        table.width = Math.ceil(TW2 * DPR); table.height = cv.height;
        var g = table.getContext('2d');
        g.setTransform(DPR, 0, 0, DPR, 0, 0);
        var backY = PY - 0.5 * s, cx = CX + MARG, vpY = backY - 3.2 * s;
        var cloth = mixHex('#4A2A5E', primary, 0.22), stripe = mixHex(primary, '#FFD1E6', 0.55);
        g.fillStyle = cloth; g.fillRect(0, backY, TW2, H - backY + 2);
        g.save(); g.beginPath(); g.rect(0, backY, TW2, H - backY + 2); g.clip();
        var cell = 0.16 * s, nx = Math.ceil(TW2 / cell * 2.2) + 4;
        g.fillStyle = hexA(stripe, 0.16);
        for (i = -nx; i <= nx; i += 2) {                       // vertical stripes converge on the vanishing point
          var x0 = cx + i * cell * 0.55, x1 = cx + (i + 1) * cell * 0.55;
          var kb = (H - vpY) / (backY - vpY);
          g.beginPath(); g.moveTo(cx + (x0 - cx), backY); g.lineTo(cx + (x1 - cx), backY);
          g.lineTo(cx + (x1 - cx) * kb, H + 2); g.lineTo(cx + (x0 - cx) * kb, H + 2); g.closePath(); g.fill();
        }
        var rows = 14;
        for (i = 0; i < rows; i += 2) {                       // horizontal stripes get taller toward us
          var y0 = backY + (H - backY) * Math.pow(i / rows, 1.5), y1 = backY + (H - backY) * Math.pow((i + 1) / rows, 1.5);
          g.fillRect(0, y0, TW2, y1 - y0);
        }
        g.restore();
        // light pool + vignette toward the edges and the far edge
        var lp = g.createRadialGradient(cx, PY + 0.1 * s, 0.1 * s, cx, PY + 0.1 * s, Math.max(1.8 * s, W * 0.45));
        lp.addColorStop(0, 'rgba(255,200,140,.28)'); lp.addColorStop(0.5, 'rgba(255,190,140,.08)'); lp.addColorStop(1, 'rgba(255,190,140,0)');
        g.fillStyle = lp; g.fillRect(0, backY, TW2, H - backY + 2);
        var vg = g.createLinearGradient(0, backY, 0, backY + 0.5 * s);
        vg.addColorStop(0, 'rgba(10,4,18,.55)'); vg.addColorStop(1, 'rgba(10,4,18,0)');
        g.fillStyle = vg; g.fillRect(0, backY, TW2, 0.5 * s);
        g.fillStyle = hexA(stripe, 0.35); g.fillRect(0, backY - 1, TW2, Math.max(1, 1.4 * unit));
        var sv = g.createLinearGradient(0, 0, TW2, 0);
        sv.addColorStop(0, 'rgba(6,2,12,.5)'); sv.addColorStop(0.25, 'rgba(6,2,12,0)'); sv.addColorStop(0.75, 'rgba(6,2,12,0)'); sv.addColorStop(1, 'rgba(6,2,12,.5)');
        g.fillStyle = sv; g.fillRect(0, backY, TW2, H - backY + 2);

        // ── plate sprite (units: x ±0.9, y −0.3 … 0.32) ──
        var k = s * DPR;
        plate = { c: mkCanvas(1.9 * k, 0.66 * k), x0: -0.95, y0: -0.32 };
        var p = plate.c.getContext('2d');
        p.setTransform(k, 0, 0, k, 0.95 * k, 0.32 * k);
        p.fillStyle = 'rgba(20,6,25,.35)'; p.beginPath(); p.ellipse(0.03, 0.08, 0.9, 0.23, 0, 0, TAU); p.fill();
        var pg = p.createLinearGradient(0, -0.24, 0, 0.26);
        pg.addColorStop(0, '#FFFFFF'); pg.addColorStop(0.7, '#F3EEF7'); pg.addColorStop(1, '#D6CCE2');
        p.fillStyle = '#B9AECB'; p.beginPath(); p.ellipse(0, 0.03, 0.85, 0.235, 0, 0, TAU); p.fill();       // plate edge (thickness)
        p.fillStyle = pg; p.beginPath(); p.ellipse(0, 0, 0.85, 0.225, 0, 0, TAU); p.fill();
        p.strokeStyle = mixHex(primary, '#FF8DC0', 0.4); p.lineWidth = 0.022;
        p.beginPath(); p.ellipse(0, 0, 0.78, 0.2, 0, 0, TAU); p.stroke();
        p.strokeStyle = 'rgba(255,255,255,.9)'; p.lineWidth = 0.01; p.beginPath(); p.ellipse(0, 0, 0.75, 0.19, 0, 0, TAU); p.stroke();
        var wg2 = p.createRadialGradient(-0.1, -0.05, 0.05, 0, 0, 0.62);
        wg2.addColorStop(0, '#FFFFFF'); wg2.addColorStop(1, '#E9E1F0');
        p.fillStyle = wg2; p.beginPath(); p.ellipse(0, 0.005, 0.6, 0.155, 0, 0, TAU); p.fill();
        p.strokeStyle = 'rgba(150,130,180,.35)'; p.lineWidth = 0.01; p.beginPath(); p.ellipse(0, 0.005, 0.6, 0.155, 0, 0, TAU); p.stroke();
        p.fillStyle = 'rgba(255,255,255,.85)'; p.beginPath(); p.ellipse(-0.45, -0.12, 0.14, 0.03, -0.15, 0, TAU); p.fill();
        for (i = 0; i < 12; i++) {                            // tiny painted hearts on the rim
          var a = i / 12 * TAU, hx = Math.cos(a) * 0.815, hy = Math.sin(a) * 0.212;
          p.fillStyle = hexA(mixHex(primary, '#FF6FA8', 0.5), 0.75); heartPath(p, hx, hy, 0.022); p.fill();
        }

        // ── syrup jug sprite (units: x −0.28 … 0.3, y −0.42 … 0.04; origin = bottom centre; spout on the left) ──
        jug = { c: mkCanvas(0.6 * k, 0.48 * k), x0: -0.28, y0: -0.43 };
        var j = jug.c.getContext('2d');
        j.setTransform(k, 0, 0, k, 0.28 * k, 0.43 * k);
        j.lineJoin = 'round'; j.lineCap = 'round';
        function body() {
          j.beginPath(); j.moveTo(-0.1, -0.33);
          j.quadraticCurveTo(-0.12, -0.27, -0.16, -0.2); j.bezierCurveTo(-0.23, -0.1, -0.19, -0.005, -0.12, 0);
          j.lineTo(0.12, 0); j.bezierCurveTo(0.19, -0.005, 0.23, -0.1, 0.16, -0.2);
          j.quadraticCurveTo(0.12, -0.27, 0.1, -0.33); j.closePath();
        }
        j.strokeStyle = JUG_DK; j.lineWidth = 0.05;                      // handle
        j.beginPath(); j.moveTo(0.11, -0.28); j.bezierCurveTo(0.3, -0.3, 0.3, -0.08, 0.15, -0.08); j.stroke();
        j.strokeStyle = JUGC; j.lineWidth = 0.028; j.stroke();
        var jg = j.createLinearGradient(-0.2, 0, 0.2, 0);
        jg.addColorStop(0, mixHex(JUGC, '#FFFFFF', 0.25)); jg.addColorStop(0.35, mixHex(JUGC, '#FFFFFF', 0.55)); jg.addColorStop(1, JUG_DK);
        body(); j.fillStyle = jg; j.fill(); j.lineWidth = 0.016; j.strokeStyle = JUG_DK; j.stroke();
        j.fillStyle = mixHex(JUGC, '#FFFFFF', 0.6);                       // rim + spout
        j.beginPath(); j.ellipse(0, -0.335, 0.105, 0.028, 0, 0, TAU); j.fill(); j.stroke();
        j.beginPath(); j.moveTo(-0.09, -0.35); j.quadraticCurveTo(-0.17, -0.37, -0.2, -0.4); j.quadraticCurveTo(-0.15, -0.31, -0.1, -0.31); j.closePath();
        j.fill(); j.stroke();
        j.fillStyle = '#B8601A'; j.beginPath(); j.ellipse(0, -0.335, 0.075, 0.016, 0, 0, TAU); j.fill();       // syrup inside
        j.fillStyle = '#FF7FB2'; heartPath(j, 0, -0.14, 0.06); j.fill();
        j.fillStyle = 'rgba(255,255,255,.55)'; j.beginPath(); j.ellipse(-0.1, -0.16, 0.025, 0.07, 0.25, 0, TAU); j.fill();
        j.fillStyle = 'rgba(255,255,255,.4)'; j.beginPath(); j.ellipse(-0.02, -0.165, 0.016, 0.01, 0, 0, TAU); j.fill();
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

      function mkGlow(col) {
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.2, hexA(col, 0.8)); gr.addColorStop(0.5, hexA(col, 0.22)); gr.addColorStop(1, hexA(col, 0));
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
      }
      var sprWarm = mkGlow('#FFC870'), sprPink = mkGlow('#FF8FC4'), sprWhite = mkGlow('#FFF6E8');

      // ─── particles ───
      var twinkles = [];
      for (var tw0 = 0; tw0 < 22; tw0++) twinkles.push({ x: Math.random(), y: Math.random(), ph: rnd(0, TAU), rate: rnd(2, 4.5), sz: rnd(0.8, 2), col: tw0 % 3 ? '#FFF2D8' : accent });
      // rivulets: angle round the front rim, length factor, width, start delay (fraction of dur)
      var RIV = [[-1.05, 0.42, 0.062, 0.02], [-0.62, 0.78, 0.07, 0.0], [-0.2, 0.3, 0.066, 0.06], [0.35, 0.95, 0.072, 0.01], [0.78, 0.5, 0.064, 0.05], [1.12, 0.66, 0.058, 0.03]];
      // strawberries: x, dy from the top face (idx 2: on the plate; super idx 1: crowning the cream), halved?, size
      var BERRY = isSuper ? [[-0.36, 0.07, 0, 0.18], [CREAM_X + 0.03, 0, 1, 0.16], [0.7, 0.12, 0, 0.17]]
                          : [[-0.3, 0.05, 0, 0.19], [0.32, 0.06, 1, 0.18], [0.7, 0.12, 0, 0.17]];
      var blues = [];
      if (isSuper) [[-0.42, 0.04, -0.72, 0.1], [0.36, 0.07, 0.74, 0.08], [-0.5, 0.0, -0.5, -1], [0.45, 0.02, 0.6, 0.15], [-0.25, 0.08, -0.55, 0.16], [0.5, -0.02, 0.5, -1], [-0.55, 0.03, -0.8, 0.05]]
        .forEach(function (B, i) { blues.push({ x: B[0], dy: B[1], ex: B[2], ey: B[3], at: T.blue + i * 0.017, ph: rnd(0, TAU) }); });
      var sprinkles = [];
      var SPC = ['#FF5D7A', '#FFA44D', '#FFE35A', '#6FDB8A', '#58B8FF', '#A57CFF', '#FF8FD0'];
      if (isSuper) for (var sp = 0; sp < 34; sp++) {
        var sa = rnd(0, TAU), sr = Math.sqrt(Math.random());
        sprinkles.push({ a: sa, r: sr, at: rnd(0, 1), rot: rnd(0, Math.PI), vr: rnd(-8, 8), col: SPC[sp % SPC.length], on: sp % 3 });
      }
      var crumbs = [];
      for (var cr = 0; cr < 8; cr++) crumbs.push({ a: Math.PI + 0.25 + cr / 7 * (Math.PI - 0.5), sp: rnd(0.6, 1.1), sz: rnd(0.012, 0.022) });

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

      // ─── drawing helpers (unit space) ───
      function glowDot(img, x, y, r, a) {
        if (a <= 0 || r <= 0) return;
        ctx.globalAlpha = a > 1 ? 1 : a;
        ctx.drawImage(img, x - r, y - r, r * 2, r * 2);
        ctx.globalAlpha = 1;
      }
      function ell(x, y, rx, ry) { ctx.moveTo(x + rx, y); ctx.ellipse(x, y, Math.max(0.0005, rx), Math.max(0.0005, ry), 0, 0, TAU); }
      // a pancake as a thick disc: (x,y) = centre of the top face, psi = tilt (PSI0 = resting), bulge = puffiness
      function pancake(x, y, r, psi, h, rot, raw) {
        var sn = Math.sin(psi), cs = Math.cos(psi), fry = Math.max(0.004, r * Math.abs(sn)), off = h * cs;
        var topVis = sn > 0, bul = 0.05 * Math.abs(cs) * h / PH;
        ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot);
        function hull(gr) {
          ctx.beginPath();
          ell(0, 0, r + gr, fry + gr); ell(0, off, r * 0.97 + gr, fry * 0.97 + gr);
          var a = Math.min(0, off), b = Math.max(0, off);
          // same (clockwise) winding as the ellipses, so the overlaps never punch holes
          ctx.moveTo(-r - gr, a); ctx.lineTo(r + gr, a); ctx.quadraticCurveTo(r + gr + bul, (a + b) / 2, r * 0.97 + gr, b);
          ctx.lineTo(-r * 0.97 - gr, b); ctx.quadraticCurveTo(-r - gr - bul, (a + b) / 2, -r - gr, a); ctx.closePath();
        }
        ctx.fillStyle = LINE; hull(0.014); ctx.fill();
        var sg0 = off < 0 ? -1 : 1, ga0 = sg0 * fry * 0.55, gb0 = off + sg0 * fry;
        var bg = ctx.createLinearGradient(0, ga0, 0, Math.abs(gb0 - ga0) < 0.002 ? ga0 + 0.002 : gb0);
        bg.addColorStop(0, '#DE9444'); bg.addColorStop(0.14, '#FBE0A6'); bg.addColorStop(0.55, '#F6D089'); bg.addColorStop(0.86, '#EBB466'); bg.addColorStop(1, '#C47434');
        ctx.fillStyle = bg; hull(0); ctx.fill();
        // the visible face
        var fy = topVis ? 0 : off;
        var fg = ctx.createRadialGradient(-r * 0.18, fy - fry * 0.3, r * 0.05, 0, fy, r * 1.02);
        if (topVis || raw) { fg.addColorStop(0, raw ? '#FBE3A8' : '#F9CD78'); fg.addColorStop(0.55, raw ? '#F6D48E' : '#EEA953'); fg.addColorStop(1, raw ? '#E9B76A' : '#D3843A'); }
        else { fg.addColorStop(0, '#F6C470'); fg.addColorStop(0.6, '#E9A04F'); fg.addColorStop(0.9, '#D88B3E'); fg.addColorStop(1, '#F2CF8C'); }
        ctx.fillStyle = fg; ctx.beginPath(); ell(0, fy, r, fry); ctx.fill();
        if (fry > 0.03) {
          ctx.save(); ctx.beginPath(); ell(0, fy, r, fry); ctx.clip();
          if (raw) {
            ctx.strokeStyle = 'rgba(200,130,50,.55)'; ctx.lineWidth = 0.008;
            for (var b2 = 0; b2 < BUBBLES.length; b2++) {
              var B = BUBBLES[b2]; ctx.beginPath(); ctx.ellipse(B[0] * r, fy + B[1] * fry, B[2] * r * 0.5, B[2] * fry * 0.5, 0, 0, TAU); ctx.stroke();
            }
          } else {
            ctx.fillStyle = topVis ? 'rgba(170,85,20,.22)' : 'rgba(255,220,150,.2)';
            ctx.beginPath();
            for (var i = 0; i < SPOTS.length; i++) { var S = SPOTS[i]; ell(S[0] * r, fy + S[1] * fry, S[2] * r, S[2] * fry * 1.2); }
            ctx.fill();
          }
          ctx.fillStyle = 'rgba(255,248,220,.38)'; ctx.beginPath(); ctx.ellipse(-r * 0.35, fy - fry * 0.38, r * 0.2, fry * 0.16, -0.12, 0, TAU); ctx.fill();
          ctx.restore();
        }
        ctx.lineWidth = 0.008; ctx.strokeStyle = 'rgba(150,75,20,.45)';
        ctx.beginPath(); ctx.ellipse(0, fy, r, fry, 0, 0.15, Math.PI - 0.15); ctx.stroke();
        ctx.restore();
      }
      // the heart pancake with a face; (x,y) = bottom tip, sx = flip (cos), face: {open, happy, smile}
      function heartCake(x, y, sx, rot, sq, face) {
        var r = HR;
        ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(Math.max(0.03, Math.abs(sx)) * (1 + sq * 0.5), 1 - sq);
        var cy = -0.9 * r;                         // heartPath centre so the tip sits on the origin
        var dx = sx < 0 ? -0.035 : 0.035;
        ctx.lineJoin = 'round';
        // thickness (offset back copy), outline, face
        heartPath(ctx, dx * 0.6, cy + 0.03, r * 1.04); ctx.fillStyle = LINE; ctx.fill();
        heartPath(ctx, dx * 0.6, cy + 0.03, r); ctx.fillStyle = '#E5AA5E'; ctx.fill();
        heartPath(ctx, 0, cy, r * 1.04); ctx.fillStyle = LINE; ctx.fill();
        var g = ctx.createRadialGradient(-r * 0.25, cy - r * 0.25, r * 0.05, 0, cy, r * 1.05);
        if (sx >= 0) { g.addColorStop(0, '#FAD58A'); g.addColorStop(0.55, '#EFAE58'); g.addColorStop(1, '#D3843A'); }
        else { g.addColorStop(0, '#E4A050'); g.addColorStop(1, '#B9692A'); }
        heartPath(ctx, 0, cy, r); ctx.fillStyle = g; ctx.fill();
        ctx.save(); heartPath(ctx, 0, cy, r); ctx.clip();
        ctx.fillStyle = 'rgba(170,85,20,.2)'; ctx.beginPath();
        ell(-r * 0.5, cy - r * 0.35, r * 0.09, r * 0.07); ell(r * 0.45, cy - r * 0.1, r * 0.07, r * 0.06); ell(-r * 0.1, cy + r * 0.5, r * 0.08, r * 0.06); ctx.fill();
        ctx.fillStyle = 'rgba(255,250,225,.45)'; ctx.beginPath(); ctx.ellipse(-r * 0.45, cy - r * 0.42, r * 0.17, r * 0.08, -0.5, 0, TAU); ctx.fill();
        ctx.restore();
        if (sx > 0.25 && face) {
          var fx = 0, fyc = cy - r * 0.08, ex = r * 0.34, er = r * 0.15;
          ctx.lineCap = 'round';
          // blush
          ctx.fillStyle = 'rgba(255,110,140,.55)';
          ctx.beginPath(); ell(-ex - r * 0.12, fyc + r * 0.28, r * 0.15, r * 0.085); ell(ex + r * 0.12, fyc + r * 0.28, r * 0.15, r * 0.085); ctx.fill();
          for (var e = -1; e <= 1; e += 2) {
            var exx = fx + e * ex;
            if (face.happy || face.open < 0.15) {
              ctx.strokeStyle = '#3A1606'; ctx.lineWidth = r * 0.075;
              ctx.beginPath();
              if (face.happy) ctx.arc(exx, fyc + er * 0.35, er * 0.85, Math.PI + 0.35, TAU - 0.35);
              else ctx.arc(exx, fyc - er * 0.2, er * 0.85, 0.35, Math.PI - 0.35);
              ctx.stroke();
            } else {
              var o = Math.min(1, face.open);
              ctx.save(); ctx.beginPath(); ctx.ellipse(exx, fyc + er * (1 - o) * 0.4, er * 0.95, er * 1.15 * o, 0, 0, TAU); ctx.clip();
              var ig = ctx.createRadialGradient(exx - er * 0.2, fyc - er * 0.3, er * 0.1, exx, fyc, er * 1.2);
              ig.addColorStop(0, '#6A3A1A'); ig.addColorStop(0.6, '#2E1306'); ig.addColorStop(1, '#170700');
              ctx.fillStyle = ig; ctx.fillRect(exx - er, fyc - er * 1.2, er * 2, er * 2.4);
              ctx.fillStyle = '#FFFFFF';
              ctx.beginPath(); ctx.arc(exx - er * 0.3, fyc - er * 0.42, er * 0.38, 0, TAU); ctx.fill();
              ctx.beginPath(); ctx.arc(exx + er * 0.35, fyc + er * 0.4, er * 0.17, 0, TAU); ctx.fill();
              ctx.restore();
            }
          }
          // mouth: little open smile with a pink tongue
          var my = fyc + r * 0.25, mw = r * (0.13 + 0.05 * face.smile);
          ctx.beginPath(); ctx.moveTo(fx - mw, my); ctx.quadraticCurveTo(fx, my + mw * (1.1 + 0.4 * face.smile), fx + mw, my); ctx.closePath();
          ctx.fillStyle = '#5A1A0A'; ctx.fill();
          ctx.save(); ctx.clip(); ctx.fillStyle = '#FF7E8E'; ctx.beginPath(); ctx.ellipse(fx, my + mw * 0.95, mw * 0.6, mw * 0.4, 0, 0, TAU); ctx.fill(); ctx.restore();
          ctx.strokeStyle = '#3A1606'; ctx.lineWidth = r * 0.04; ctx.stroke();
        }
        ctx.restore();
      }
      function strawberry(x, y, sz, halved, sq, rot) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(sz * (1 + sq * 0.4), sz * (1 - sq));
        // unit berry: tip at (0,0.5), shoulders at y≈-0.35
        function shape(g0) {
          ctx.beginPath(); ctx.moveTo(0, 0.52 + g0);
          ctx.bezierCurveTo(-0.32 - g0, 0.42 + g0, -0.58 - g0, -0.05, -0.46 - g0, -0.3 - g0);
          ctx.bezierCurveTo(-0.36, -0.5 - g0, 0.36, -0.5 - g0, 0.46 + g0, -0.3 - g0);
          ctx.bezierCurveTo(0.58 + g0, -0.05, 0.32 + g0, 0.42 + g0, 0, 0.52 + g0); ctx.closePath();
        }
        ctx.lineJoin = 'round';
        shape(0.06); ctx.fillStyle = '#6E0F22'; ctx.fill();
        var g = ctx.createRadialGradient(-0.15, -0.15, 0.05, 0, 0, 0.6);
        g.addColorStop(0, '#FF7E8C'); g.addColorStop(0.55, '#F2364F'); g.addColorStop(1, '#BF1834');
        shape(0); ctx.fillStyle = g; ctx.fill();
        if (halved) {
          ctx.save(); shape(-0.07); ctx.clip();
          var hg = ctx.createRadialGradient(0, -0.05, 0.02, 0, 0, 0.5);
          hg.addColorStop(0, '#FFF3F4'); hg.addColorStop(0.5, '#FFC2CC'); hg.addColorStop(1, '#FF6E84');
          ctx.fillStyle = hg; ctx.fillRect(-0.6, -0.6, 1.2, 1.2);
          ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 0.06;
          ctx.beginPath(); ctx.moveTo(0, -0.32); ctx.quadraticCurveTo(0.02, 0.05, 0, 0.36); ctx.stroke();
          ctx.restore();
        } else {
          ctx.fillStyle = '#FFE88A';
          [[-0.2, -0.12], [0.12, -0.2], [0.3, 0.02], [-0.32, 0.1], [0.0, 0.05], [-0.08, 0.28], [0.16, 0.22], [0.0, -0.3]].forEach(function (p) {
            ctx.beginPath(); ctx.ellipse(p[0], p[1], 0.03, 0.045, p[0] * 0.8, 0, TAU); ctx.fill();
          });
          ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(-0.22, -0.2, 0.08, 0.13, 0.5, 0, TAU); ctx.fill();
        }
        // leafy calyx + stem
        ctx.fillStyle = '#2E8A3E';
        for (var i = 0; i < 5; i++) {
          var a = -Math.PI / 2 + (i - 2) * 0.62;
          ctx.save(); ctx.translate(0, -0.4); ctx.rotate(a + Math.PI / 2);
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(0.1, 0.12, 0, 0.3); ctx.quadraticCurveTo(-0.1, 0.12, 0, 0); ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = '#4DB45E'; ctx.beginPath(); ctx.ellipse(0, -0.42, 0.14, 0.06, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#2E7A36'; ctx.lineWidth = 0.06; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(0, -0.44); ctx.quadraticCurveTo(0.02, -0.56, 0.08, -0.62); ctx.stroke();
        ctx.restore();
      }
      function blueberry(x, y, r) {
        ctx.fillStyle = '#16123C'; ctx.beginPath(); ctx.arc(x, y, r + 0.008, 0, TAU); ctx.fill();
        var g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
        g.addColorStop(0, '#9AA6F2'); g.addColorStop(0.45, '#4D57C2'); g.addColorStop(1, '#262A7A');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
        ctx.fillStyle = '#1C1850'; starPath(ctx, x + r * 0.15, y - r * 0.35, r * 0.32, 0.3, 0.45, 0.1); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(x - r * 0.42, y - r * 0.05, r * 0.14, r * 0.24, 0.4, 0, TAU); ctx.fill();
      }
      function butter(x, y, m, sq) {
        // puddle first (grows as it melts), then the softening cube
        var pr = 0.09 + 0.2 * easeOut(m);
        ctx.fillStyle = 'rgba(255,226,120,' + (0.5 + 0.4 * m).toFixed(3) + ')';
        ctx.beginPath(); ctx.ellipse(x, y + 0.004, pr, pr * 0.28, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,230,' + (0.55 * m).toFixed(3) + ')';
        ctx.beginPath(); ctx.ellipse(x - pr * 0.3, y - pr * 0.06, pr * 0.35, pr * 0.06, 0, 0, TAU); ctx.fill();
        if (m >= 0.98) return;
        var w = 0.11 * (1 + 0.25 * m) * (1 + sq * 0.5), hgt = 0.1 * (1 - 0.82 * m) * (1 - sq), d = 0.055 * (1 - 0.4 * m), top2 = w * (1 - 0.3 * m);
        var y0 = y - hgt;
        ctx.lineJoin = 'round';
        ctx.beginPath();                           // front + top as one soft block
        ctx.moveTo(x - w, y); ctx.lineTo(x - top2, y0); ctx.quadraticCurveTo(x - top2, y0 - d, x - top2 + 0.02, y0 - d);
        ctx.lineTo(x + top2 - 0.02, y0 - d); ctx.quadraticCurveTo(x + top2, y0 - d, x + top2, y0); ctx.lineTo(x + w, y); ctx.closePath();
        var bgd = ctx.createLinearGradient(0, y0 - d, 0, y);
        bgd.addColorStop(0, '#FFF8C8'); bgd.addColorStop(0.35, '#FFF1A6'); bgd.addColorStop(0.4, '#FFE27A'); bgd.addColorStop(1, '#F2C64E');
        ctx.fillStyle = bgd; ctx.fill(); ctx.strokeStyle = '#B98A1E'; ctx.lineWidth = 0.008; ctx.stroke();
        ctx.strokeStyle = 'rgba(200,150,40,.5)'; ctx.beginPath(); ctx.moveTo(x - top2, y0); ctx.lineTo(x + top2, y0); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.ellipse(x - top2 * 0.4, y0 - d * 0.55, top2 * 0.3, d * 0.18, 0, 0, TAU); ctx.fill();
      }
      function syrupBlob(cx, cy, rx, ry, t, ph) {
        ctx.beginPath();
        for (var i = 0; i <= 14; i++) {
          var a = i / 14 * TAU, w = 1 + 0.07 * Math.sin(a * 3 + ph) + 0.04 * Math.sin(a * 5 + t * 0.002 + ph);
          var px = cx + Math.cos(a) * rx * w, py = cy + Math.sin(a) * ry * w;
          if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
        }
        ctx.closePath();
      }
      var SY_D = '#8E3B0C', SY = '#C8671B', SY_L = '#F0A04A';
      function rivulet(x, y0, len, w, t, ph) {
        if (len <= 0.005) return;
        var wig = function (yy) { return Math.sin(yy * 22 + ph) * 0.008; };
        var y1 = y0 + len, bulb = w * 0.85;
        ctx.beginPath();
        ctx.moveTo(x - w * 0.55, y0 - 0.01);
        for (var k = 1; k <= 6; k++) { var yy = y0 + len * k / 6; ctx.lineTo(x - w * 0.5 + wig(yy), yy - (k === 6 ? bulb * 0.4 : 0)); }
        ctx.arc(x + wig(y1), y1, bulb, Math.PI, 0, true);
        for (k = 6; k >= 0; k--) { var y2 = y0 + len * k / 6; ctx.lineTo(x + w * 0.5 + wig(y2), y2 - (k === 6 ? bulb * 0.4 : 0)); }
        ctx.lineTo(x + w * 0.55, y0 - 0.01); ctx.closePath();
        var g = ctx.createLinearGradient(x - w, 0, x + w, 0);
        g.addColorStop(0, SY_D); g.addColorStop(0.35, SY_L); g.addColorStop(0.65, SY); g.addColorStop(1, SY_D);
        ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = 'rgba(110,40,6,.6)'; ctx.lineWidth = 0.006; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,240,210,.75)'; ctx.lineWidth = w * 0.2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x - w * 0.18 + wig(y0 + 0.02), y0 + 0.02); ctx.lineTo(x - w * 0.18 + wig(y1 - bulb), y1 - bulb * 0.6); ctx.stroke();
        ctx.fillStyle = 'rgba(255,250,230,.85)'; ctx.beginPath(); ctx.arc(x - bulb * 0.35 + wig(y1), y1 - bulb * 0.1, bulb * 0.25, 0, TAU); ctx.fill();
      }
      function creamTier(cx, cy, rx, h, k) {
        var ry = rx * 0.4;
        // a puffy ring: shadowed under-roll + bright top roll
        ctx.fillStyle = '#C9B8DA'; ctx.beginPath(); ctx.ellipse(cx, cy + 0.008, rx + 0.012, ry + h * 0.5 + 0.012, 0, 0, TAU); ctx.fill();
        var g = ctx.createLinearGradient(0, cy - h - ry, 0, cy + ry + h * 0.4);
        g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.55, '#FBF7FF'); g.addColorStop(1, '#DCCDEB');
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy - h * 0.2, rx, ry + h * 0.5, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(190,170,215,.7)'; ctx.lineWidth = 0.008;
        ctx.beginPath(); ctx.ellipse(cx, cy - h * 0.1, rx * 0.8, ry * 0.75 + h * 0.3, 0, 0.2 + k, Math.PI - 0.4 + k); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.beginPath(); ctx.ellipse(cx - rx * 0.4, cy - h * 0.45 - ry * 0.4, rx * 0.28, h * 0.16, -0.2, 0, TAU); ctx.fill();
      }

      // ─── state helpers ───
      function landed(k, t) { return t >= ms(flights[k].t1); }
      function bounceAt(age, amp) { return age < 0 ? 0 : amp * Math.exp(-age / 95) * Math.cos(age * 0.028); }
      var stackY = new Float64Array(6), stackTopY = new Float64Array(6), stackRR = new Float64Array(6), stackH = new Float64Array(6);

      var raf = 0, killed = false, t0 = performance.now();
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280);
        cv.style.opacity = Math.min(clamp01(t / 200), gFade).toFixed(3);
        ctx.clearRect(0, 0, W, H);
        var i, k, q;

        // 1. backdrop: warm glow, bokeh, twinkles
        ctx.drawImage(back, 0, 0, W, H);
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < twinkles.length; i++) {
          var tw = twinkles[i], ta = 0.5 + 0.5 * Math.sin(t / 1000 * tw.rate + tw.ph);
          ctx.fillStyle = hexA(tw.col, 0.65 * ta);
          sparkPath(ctx, tw.x * W, top + tw.y * (PY - 0.6 * s - top), (tw.sz * 2.2 + 1.5 * ta) * unit + 0.6); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';

        // camera: shifted right while the pan is on screen (narrow screens), recentred when it leaves
        var cam = shiftU * (1 - easeInOut(prog(t, T.panOut)));
        ctx.drawImage(table, 0, 0, table.width, table.height, -MARG + cam * s, 0, table.width / DPR, H);
        ctx.save(); ctx.translate(CX + cam * s, PY); ctx.scale(s, s);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        ctx.drawImage(plate.c, plate.x0, plate.y0, plate.c.width / (s * DPR), plate.c.height / (s * DPR));

        // 2. the stack (bottom → top) with landing squash rippling down
        var nOn = 0;
        for (k = 0; k < NP; k++) if (landed(k, t)) nOn = k + 1;
        var heartLand = ms(T.heart[1]), heartOn = t >= heartLand;
        var y = 0;
        for (k = 0; k < nOn; k++) {
          var sq = bounceAt(t - ms(flights[k].t1), 0.3);
          for (var j2 = k + 1; j2 < nOn; j2++) sq += bounceAt(t - ms(flights[j2].t1), 0.13 / (j2 - k));
          if (heartOn) sq += bounceAt(t - heartLand, 0.05);
          var hh = PH * (1 - sq);
          stackY[k] = y; stackH[k] = hh; stackRR[k] = stackR[k] * (1 + 0.45 * sq);
          stackTopY[k] = y - hh * CS0;
          y = stackTopY[k];
        }
        var topY = nOn ? stackTopY[nOn - 1] : 0, topX = nOn ? stackX[nOn - 1] : 0, topR = nOn ? stackRR[nOn - 1] : R;
        // soft shadow on the plate
        if (nOn) { ctx.fillStyle = 'rgba(120,70,40,.25)'; ctx.beginPath(); ctx.ellipse(0.03, 0.03, R * 1.05, RY * 1.1, 0, 0, TAU); ctx.fill(); }

        // steam: wisps rise from the warm stack, then curl into a heart (behind the heart pancake)
        var stq = prog(t, T.steam);
        if (nOn >= 2) {
          var wispA = clamp01((t - ms(flights[1].t1)) / 400) * (1 - 0.25 * clamp01((t - ms(T.steam[1]) - 300) / 600));
          var morph = easeInOut(stq);
          var drift = stq > 0 ? -0.03 * easeOut(clamp01((t - ms(T.steam[1])) / 900)) : 0;
          for (var side = -1; side <= 1; side += 2) {
            var NW = 26;
            for (var pass = 0; pass < 3; pass++) {
              ctx.strokeStyle = pass === 0 ? 'rgba(255,255,255,' + (0.07 * wispA).toFixed(3) + ')' : pass === 1 ? 'rgba(255,255,255,' + (0.16 * wispA).toFixed(3) + ')' : 'rgba(255,250,252,' + (0.5 * wispA).toFixed(3) + ')';
              ctx.lineWidth = pass === 0 ? 0.09 : pass === 1 ? 0.045 : 0.014;
              ctx.beginPath();
              for (i = 0; i <= NW; i++) {
                var u = i / NW;
                var rise = ((t * 0.00045 + (side > 0 ? 0.5 : 0)) % 1);
                var wl = 0.75 * (0.45 + 0.55 * (1 - morph));
                var wx = topX + side * 0.12 + Math.sin(u * 7 - t * 0.004 + side) * 0.05 * u + side * 0.06 * u;
                var wy = topY - 0.02 - u * wl;
                var hp = heartXY(Math.PI + side * -1 * u * Math.PI);
                var hx2 = HEART_BASE[0] + hp[0] * STEAM_S * 0.95, hy2 = STEAM_C + hp[1] * STEAM_S + drift + Math.sin(u * 9 + t * 0.005) * 0.006;
                var px = lerp(wx, hx2, morph), py = lerp(wy, hy2, morph);
                if (morph < 1 && i > NW * (0.55 + 0.45 * Math.max(morph, rise * (1 - morph)))) break;
                if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
              }
              ctx.stroke();
            }
          }
          if (stq >= 1) {                                       // the finished steam heart blushes softly
            var bq = clamp01((t - ms(T.steam[1])) / 500);
            ctx.globalCompositeOperation = 'lighter';
            glowDot(sprPink, HEART_BASE[0], STEAM_C + drift + 0.02, 0.3, 0.35 * Math.sin(bq * Math.PI) + 0.12);
            ctx.globalCompositeOperation = 'source-over';
          }
        }

        for (k = 0; k < nOn; k++) pancake(stackX[k], stackTopY[k], stackRR[k], PSI0, stackH[k], 0, false);

        // syrup pool on top + rivulets down the sides
        var poolQ = prog(t, T.pool);
        if (nOn && poolQ > 0) {
          var pe = easeOut(poolQ), prx = topR * 0.9 * pe, pry = prx * RY / R;
          var pcx = topX + 0.3 * (1 - pe) + 0.02, pcy = topY + 0.03 * (1 - pe) + 0.006;
          syrupBlob(pcx, pcy, prx, pry, t, 1.3);
          var sg = ctx.createRadialGradient(pcx - prx * 0.3, pcy - pry * 0.3, 0.01, pcx, pcy, prx);
          sg.addColorStop(0, '#F3A955'); sg.addColorStop(0.6, SY); sg.addColorStop(1, SY_D);
          ctx.fillStyle = sg; ctx.fill();
          ctx.strokeStyle = 'rgba(255,240,210,.7)'; ctx.lineWidth = 0.012;
          ctx.beginPath(); ctx.ellipse(pcx - prx * 0.25, pcy - pry * 0.35, prx * 0.45, pry * 0.3, 0, Math.PI * 1.1, Math.PI * 1.75); ctx.stroke();
          // syrup spilling over the front rim
          var lipQ = clamp01((poolQ - 0.6) / 0.4);
          if (lipQ > 0) {
            ctx.strokeStyle = SY_D; ctx.lineWidth = 0.05 * lipQ;
            ctx.beginPath(); ctx.ellipse(topX, topY + 0.008, topR * 0.985, RY * 1.02, 0, 0.3, Math.PI - 0.3); ctx.stroke();
            ctx.strokeStyle = SY; ctx.lineWidth = 0.034 * lipQ; ctx.stroke();
            ctx.strokeStyle = 'rgba(255,236,200,.7)'; ctx.lineWidth = 0.008;
            ctx.beginPath(); ctx.ellipse(topX, topY + 0.0, topR * 0.985, RY * 1.02, 0, 0.6, 1.4); ctx.stroke();
          }
          var rq0 = t - ms(T.riv);
          if (rq0 > 0) {
            for (i = 0; i < RIV.length; i++) {
              var RV = RIV[i], rt = (rq0 - RV[3] * dur) / (0.22 * dur);
              if (rt <= 0) continue;
              var th = RV[0], rxp = topX + Math.sin(th) * topR * 0.96, ry0 = topY + Math.cos(th) * RY * 1.0;
              var maxL = Math.min(RV[1] * -topY * 0.9, -topY - 0.07 - (ry0 - topY) * 0.3);
              rivulet(rxp, ry0, maxL * easeOut(rt), RV[2], t, i * 1.7);
            }
          }
        }

        // the heart pancake standing on top
        var hq = (t - ms(HF.t0)) / (ms(HF.t1) - ms(HF.t0));
        var faceSt = { open: 1, happy: false, smile: 0 };
        if (heartOn) {
          var hs = bounceAt(t - heartLand, 0.22);
          var eo = clamp01((t - ms(T.eyes)) / 160);
          var bl = (t - ms(T.blink)) / 200;
          faceSt.open = eo * (bl > 0 && bl < 1 ? Math.abs(Math.cos(bl * Math.PI)) : 1);
          faceSt.happy = t > ms(T.happy) || t < ms(T.eyes);
          faceSt.smile = clamp01((t - heartLand) / 300);
          var hx = topX + HEART_BASE[0], hyb = topY - RY * 0.42;
          heartCake(hx, hyb, 1, -0.05 + Math.sin(t * 0.004) * 0.02 * clamp01((t - heartLand) / 500), hs, faceSt);
        }

        // butter pat drops and melts
        var bq2 = prog(t, T.butter);
        if (nOn && bq2 > 0) {
          var bxp = topX + 0.06, byTop = topY + 0.045;
          var byp = bq2 < 1 ? lerp(-SPAN + 0.25, byTop, easeIn(bq2)) : byTop;
          var bsq = bounceAt(t - ms(T.butter[1]), 0.25);
          butter(bxp, byp, prog(t, T.melt), bsq);
        }

        // super: whipped cream swirl pipes itself on, tier by tier
        var creamTop = topY;
        if (T.cream) {
          var cq = prog(t, T.cream);
          if (cq > 0) {
            var ccx = topX + CREAM_X, ccy = topY + 0.075, tiers = [[0.24, 0.095], [0.19, 0.088], [0.14, 0.082], [0.095, 0.078]], cy2 = ccy;
            for (k = 0; k < tiers.length; k++) {
              var tq = clamp01(cq * 5 - k);
              if (tq <= 0) break;
              var sc2 = easeOutBack(tq);
              creamTier(ccx + Math.sin(k * 1.3) * 0.01, cy2, tiers[k][0] * sc2, tiers[k][1] * sc2, k * 0.7);
              cy2 -= tiers[k][1] * 0.95 * sc2;
            }
            var tipQ = clamp01(cq * 5 - 4);
            if (tipQ > 0) {                                   // the curly tip
              var te = easeOutBack(tipQ);
              ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#D9C9EA'; ctx.lineWidth = 0.008;
              ctx.beginPath(); ctx.moveTo(ccx - 0.07 * te, cy2 + 0.01);
              ctx.quadraticCurveTo(ccx - 0.06 * te, cy2 - 0.08 * te, ccx + 0.02 * te, cy2 - 0.12 * te);
              ctx.quadraticCurveTo(ccx + 0.05 * te, cy2 - 0.135 * te, ccx + 0.035 * te, cy2 - 0.105 * te);
              ctx.quadraticCurveTo(ccx + 0.07 * te, cy2 - 0.04 * te, ccx + 0.07 * te, cy2 + 0.01);
              ctx.closePath(); ctx.fill(); ctx.stroke();
              ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.beginPath(); ctx.ellipse(ccx - 0.02, cy2 - 0.06 * te, 0.018, 0.03 * te, 0.3, 0, TAU); ctx.fill();
            }
            creamTop = cy2 + 0.02;
            if (cq < 1) {                                     // a sparkle where the cream is being piped
              var pa = cq * TAU * 4.5, pr2 = 0.22 * (1 - cq);
              ctx.globalCompositeOperation = 'lighter';
              glowDot(sprWhite, ccx + Math.cos(pa) * pr2, cy2 + Math.sin(pa) * pr2 * 0.4 - 0.02, 0.07, 0.9);
              ctx.globalCompositeOperation = 'source-over';
            }
            // sprinkles that have landed on the cream / top
            if (T.sprinkle) {
              for (i = 0; i < sprinkles.length; i++) {
                var SP = sprinkles[i], st0 = ms(lerp(T.sprinkle[0], T.sprinkle[1] - 0.04, SP.at)), sa2 = t - st0;
                if (sa2 <= 0) continue;
                var lx = SP.on ? ccx + Math.cos(SP.a) * SP.r * 0.2 : topX + Math.cos(SP.a) * SP.r * topR * 0.8;
                var lyRest = SP.on ? ccy - 0.05 - (1 - SP.r) * 0.2 + Math.sin(SP.a) * SP.r * 0.06 : topY + Math.sin(SP.a) * SP.r * RY * 0.8;
                var fallT = 260, fq = clamp01(sa2 / fallT);
                var ly2 = lerp(lyRest - 0.7, lyRest, easeIn(fq));
                var rot2 = SP.rot + (fq < 1 ? SP.vr * sa2 / 1000 : SP.vr * fallT / 1000);
                ctx.save(); ctx.translate(lx, ly2); ctx.rotate(rot2);
                ctx.fillStyle = SP.col; ctx.beginPath();
                ctx.moveTo(-0.022, -0.007); ctx.lineTo(0.022, -0.007); ctx.arc(0.022, 0, 0.007, -Math.PI / 2, Math.PI / 2); ctx.lineTo(-0.022, 0.007); ctx.arc(-0.022, 0, 0.007, Math.PI / 2, -Math.PI / 2);
                ctx.fill(); ctx.restore();
              }
            }
          }
        }

        // strawberries hop on (two on top, one beside the stack on the plate)
        for (i = 0; i < BERRY.length; i++) {
          var Bt = ms(T.berries[i]), bq3 = (t - Bt) / 260;
          if (bq3 <= 0 || !nOn) continue;
          var BR = BERRY[i], onPlate = i === 2;
          var restY = onPlate ? 0.12 : isSuper && i === 1 ? creamTop : topY + BR[1];
          var bx3 = onPlate ? BR[0] : topX + BR[0];
          var from3 = Math.max(restY - 0.8, -SPAN + BR[3] * 1.25);
          var by3 = bq3 < 1 ? lerp(from3, restY, easeIn(bq3)) : restY - Math.max(0, Math.sin((bq3 - 1) * 260 * 0.016)) * 0.05 * Math.exp(-(bq3 - 1) * 2.5);
          var bsq2 = bounceAt(t - Bt - 260, 0.2);
          strawberry(bx3, by3 - BR[3] * 0.48, BR[3], BR[2] === 1, bsq2, BR[2] === 1 ? 0.25 : (i ? 0.3 : -0.35));
        }

        // super: blueberries drop, bounce off the stack and roll onto the plate
        for (i = 0; i < blues.length; i++) {
          var BL = blues[i], ba = (t - ms(BL.at)) / 1000;
          if (ba <= 0 || !nOn) continue;
          var br = 0.045, bxx, byy;
          var hitY = topY + BL.dy, fallD = 0.24;
          if (ba < fallD) { bxx = topX + BL.x; byy = lerp(hitY - 0.9, hitY, easeIn(ba / fallD)); }
          else if (BL.ey < 0) {                               // stays on top with a little hop
            var hb = ba - fallD; bxx = topX + BL.x; byy = hitY - Math.abs(Math.sin(hb * 14)) * 0.05 * Math.exp(-hb * 6);
          } else {                                            // bounces off, arcs down to the plate, small hops
            var ft = ba - fallD, flyD = 0.42;
            if (ft < flyD) {
              var fq3 = ft / flyD;
              bxx = lerp(topX + BL.x, BL.ex, fq3);
              byy = lerp(hitY, BL.ey, fq3) - 4 * 0.22 * fq3 * (1 - fq3);
            } else {
              var ht = ft - flyD; bxx = BL.ex + Math.sign(BL.ex) * 0.04 * (1 - Math.exp(-ht * 4));
              byy = BL.ey - Math.abs(Math.sin(ht * 13)) * 0.05 * Math.exp(-ht * 5);
            }
          }
          blueberry(bxx, byy - br, br);
        }

        // super: a sparkle shine runs across the stack
        if (T.shine) {
          var shq = prog(t, T.shine);
          if (shq > 0 && shq < 1 && nOn) {
            ctx.save();
            ctx.beginPath(); ctx.moveTo(-R * 1.05, 0.02); ctx.lineTo(-R * 1.05, topY); ctx.ellipse(topX, topY, R * 1.05, RY * 1.05, 0, Math.PI, TAU);
            ctx.lineTo(R * 1.05, 0.02); ctx.ellipse(0, 0.02, R * 1.05, RY, 0, 0, Math.PI); ctx.closePath(); ctx.clip();
            ctx.globalCompositeOperation = 'lighter';
            var sx2 = lerp(-R * 1.6, R * 1.6, easeInOut(shq));
            var shg = ctx.createLinearGradient(sx2 - 0.18, 0, sx2 + 0.18, 0);
            shg.addColorStop(0, 'rgba(255,255,255,0)'); shg.addColorStop(0.5, 'rgba(255,250,235,.55)'); shg.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.fillStyle = shg; ctx.save(); ctx.translate(sx2, topY / 2); ctx.transform(1, 0, -0.5, 1, 0, 0); ctx.fillRect(-0.18, topY / 2 - 0.2, 0.36, -topY + 0.4); ctx.restore();
            ctx.restore();
          }
          if (shq > 0) {
            ctx.globalCompositeOperation = 'lighter';
            for (i = 0; i < 6; i++) {
              var gq = (t - ms(T.shine[0]) - i * 110) / 520;
              if (gq <= 0 || gq >= 1) continue;
              var gxp = [-0.5, 0.45, -0.2, 0.55, -0.55, 0.2][i] * R, gyp = topY * [0.2, 0.45, 0.7, 0.1, 0.55, 0.95][i];
              ctx.fillStyle = 'rgba(255,255,255,' + (Math.sin(gq * Math.PI)).toFixed(3) + ')';
              sparkPath(ctx, gxp, gyp, 0.07 * Math.sin(gq * Math.PI)); ctx.fill();
            }
            ctx.globalCompositeOperation = 'source-over';
          }
        }

        // landing puffs: sparkles + crumbs where each pancake lands
        ctx.globalCompositeOperation = 'lighter';
        for (k = 0; k <= NP; k++) {
          var lt = k < NP ? ms(flights[k].t1) : heartLand, la = (t - lt) / 480;
          if (la <= 0 || la >= 1) continue;
          var ly = k < NP ? stackTopY[Math.min(k, nOn - 1)] + PH * 0.5 : topY - 0.1, lr = k < NP ? R : 0.3;
          for (i = 0; i < 8; i++) {
            var aa = i / 8 * TAU + k, rr2 = lr * (1.02 + 0.35 * easeOut(la));
            ctx.fillStyle = hexA(i % 2 ? accent : '#FFFFFF', 0.9 * (1 - la));
            sparkPath(ctx, Math.cos(aa) * rr2 + (k < NP ? stackX[k] : 0), ly + Math.sin(aa) * rr2 * 0.32, 0.035 * (1 - la * 0.6)); ctx.fill();
          }
        }
        ctx.globalCompositeOperation = 'source-over';

        // 3. flying pancakes (in front of everything on the table)
        for (k = 0; k < NP; k++) {
          var Fk = flights[k], fq4 = (t - ms(Fk.t0)) / (ms(Fk.t1) - ms(Fk.t0));
          if (fq4 <= 0 || fq4 >= 1) continue;
          flightAt(Fk, fq4, fo);
          pancake(fo.x, fo.y, fo.r, fo.psi, PH * lerp(0.7, 1, clamp01(fq4 * 2)), fo.rot, false);
          // whoosh lines trailing the spin
          ctx.strokeStyle = 'rgba(255,240,215,' + (0.45 * Math.sin(fq4 * Math.PI)).toFixed(3) + ')'; ctx.lineWidth = 0.012;
          var vx = Fk.x1 - Fk.x0, vy = (Fk.y1 - Fk.y0) - Fk.arc * 4 * (1 - 2 * fq4), vl = Math.sqrt(vx * vx + vy * vy) || 1;
          for (i = -1; i <= 1; i++) {
            var ox = -vy / vl * i * fo.r * 0.55, oy = vx / vl * i * fo.r * 0.55;
            ctx.beginPath(); ctx.moveTo(fo.x + ox - vx / vl * fo.r * 1.05, fo.y + oy - vy / vl * fo.r * 1.05);
            ctx.lineTo(fo.x + ox - vx / vl * fo.r * (1.35 + 0.1 * i * i), fo.y + oy - vy / vl * fo.r * (1.35 + 0.1 * i * i)); ctx.stroke();
          }
        }
        if (hq > 0 && hq < 1) {
          flightAt(HF, hq, fo);
          heartCake(fo.x, fo.y, fo.sx, fo.rot, 0, { open: 0, happy: true, smile: 1 });
        }

        // 4. the pan: slides in, sizzles, flicks each pancake up, then glides away
        var pin = easeOut(prog(t, T.panIn)), pout = easeInOut(prog(t, T.panOut));
        if (pout < 1) {
          var flick = 0, lift = 0;
          var allT = flights.map(function (F0) { return F0.t0; }).concat([HF.t0]);
          for (i = 0; i < allT.length; i++) {
            var d = (t - ms(allT[i])) / 260;
            if (d > -0.5 && d < 0) { flick += 0.1 * Math.sin(Math.PI * (-d) / 0.5); lift += 0.02 * Math.sin(Math.PI * (-d) / 0.5); }
            else if (d >= 0 && d < 1) { flick -= 0.42 * Math.sin(Math.PI * Math.min(1, d * 1.6)) * (1 - d * 0.4); lift -= 0.07 * Math.sin(Math.PI * d); }
          }
          var pxp = PAN[0] - (1 - pin) * 1.2 - pout * 1.4, pyp = PAN[1] + lift + pout * 0.35 + Math.sin(t * 0.004) * 0.012;
          ctx.save(); ctx.translate(pxp, pyp);
          ctx.globalAlpha = 1 - pout * 0.6;
          ctx.translate(-0.62, 0.22); ctx.rotate(flick); ctx.translate(0.62, -0.22);
          // handle (toward the viewer, down-left)
          ctx.strokeStyle = '#3A2242'; ctx.lineWidth = 0.064; ctx.beginPath(); ctx.moveTo(-0.37, 0.04); ctx.lineTo(-0.52, 0.15); ctx.stroke();
          ctx.strokeStyle = PANC_DK; ctx.lineWidth = 0.04; ctx.stroke();
          ctx.strokeStyle = '#2A1F14'; ctx.lineWidth = 0.1; ctx.beginPath(); ctx.moveTo(-0.5, 0.14); ctx.lineTo(-0.66, 0.27); ctx.stroke();
          ctx.strokeStyle = '#B9774A'; ctx.lineWidth = 0.075; ctx.stroke();
          ctx.strokeStyle = 'rgba(255,220,180,.5)'; ctx.lineWidth = 0.02; ctx.beginPath(); ctx.moveTo(-0.51, 0.13); ctx.lineTo(-0.63, 0.23); ctx.stroke();
          ctx.fillStyle = '#2A1F14'; ctx.beginPath(); ctx.arc(-0.63, 0.245, 0.012, 0, TAU); ctx.fill();
          // body: pastel outside, dark non-stick inside
          var prx2 = 0.4, pry2 = 0.11;
          ctx.fillStyle = '#3A2242'; ctx.beginPath(); ctx.moveTo(-prx2 - 0.015, 0); ctx.quadraticCurveTo(-prx2 + 0.02, 0.13, -0.3, 0.145);
          ctx.lineTo(0.3, 0.145); ctx.quadraticCurveTo(prx2 - 0.02, 0.13, prx2 + 0.015, 0); ctx.closePath(); ctx.fill();
          var pgr = ctx.createLinearGradient(-prx2, 0, prx2, 0);
          pgr.addColorStop(0, PANC_DK); pgr.addColorStop(0.3, PANC_LT); pgr.addColorStop(0.6, PANC); pgr.addColorStop(1, PANC_DK);
          ctx.fillStyle = pgr; ctx.beginPath(); ctx.moveTo(-prx2, 0); ctx.quadraticCurveTo(-prx2 + 0.03, 0.12, -0.3, 0.13);
          ctx.lineTo(0.3, 0.13); ctx.quadraticCurveTo(prx2 - 0.03, 0.12, prx2, 0); ctx.closePath(); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.ellipse(-0.2, 0.075, 0.1, 0.018, 0.1, 0, TAU); ctx.fill();
          ctx.fillStyle = '#FFFFFF'; heartPath(ctx, 0.17, 0.07, 0.03); ctx.fill();
          ctx.fillStyle = '#3A2242'; ctx.beginPath(); ctx.ellipse(0, 0, prx2 + 0.016, pry2 + 0.016, 0, 0, TAU); ctx.fill();
          ctx.fillStyle = PANC_LT; ctx.beginPath(); ctx.ellipse(0, 0, prx2, pry2, 0, 0, TAU); ctx.fill();
          var ig2 = ctx.createRadialGradient(-0.1, -0.03, 0.02, 0, 0.01, prx2);
          ig2.addColorStop(0, '#5D566E'); ig2.addColorStop(1, '#2A2436');
          ctx.fillStyle = ig2; ctx.beginPath(); ctx.ellipse(0, 0.008, prx2 - 0.03, pry2 - 0.022, 0, 0, TAU); ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 0.01; ctx.beginPath(); ctx.ellipse(0, 0.008, prx2 - 0.07, pry2 - 0.045, 0, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke();
          // the pancake sizzling in the pan (between plop and toss)
          var inPan = -1;
          for (i = 0; i < allT.length; i++) {
            var tossAt = ms(allT[i]), plopAt = tossAt - ms(T.plop);
            if (t >= plopAt && t < tossAt) inPan = i;
          }
          if (inPan >= 0) {
            var pq = clamp01((t - (ms(allT[inPan]) - ms(T.plop))) / 120);
            ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0.008, prx2 - 0.03, pry2 - 0.022, 0, 0, TAU);
            if (inPan >= NP) ctx.rect(-0.5, -0.6, 1, 0.6);
            ctx.clip();
            if (inPan < NP) pancake(0.01, 0.0, 0.6 * R * easeOutBack(pq), PSI0, PH * 0.5, 0, true);
            else heartCake(0.01, 0.06, 1, 0, 0.55 * (1 - pq), { open: 0, happy: true, smile: 0 });
            ctx.restore();
            // sizzle: tiny pops + a curl of steam
            ctx.globalCompositeOperation = 'lighter';
            for (k = 0; k < 4; k++) {
              var zq = ((t * 0.003 + k * 0.27) % 1);
              ctx.fillStyle = 'rgba(255,240,200,' + (0.8 * (1 - zq)).toFixed(3) + ')';
              sparkPath(ctx, -0.25 + k * 0.17 + Math.sin(k * 5) * 0.04, -0.03 - zq * 0.12, 0.02 * (1 - zq)); ctx.fill();
            }
            ctx.globalCompositeOperation = 'source-over';
            for (var wp = 0; wp < 2; wp++) {
              ctx.strokeStyle = wp ? 'rgba(255,255,255,.4)' : 'rgba(255,255,255,.1)'; ctx.lineWidth = wp ? 0.014 : 0.05;
              ctx.beginPath();
              for (k = 0; k <= 10; k++) { var su = k / 10, sxs = Math.sin(su * 6 - t * 0.006) * 0.04 * su + 0.05, sys = -0.06 - su * 0.3; if (k) ctx.lineTo(sxs, sys); else ctx.moveTo(sxs, sys); }
              ctx.stroke();
            }
          }
          ctx.restore();
        }

        // 5. the syrup jug pours
        var jin = prog(t, T.jugIn), jout = prog(t, T.jugOut);
        if (jin > 0 && jout < 1 && nOn) {
          var pourQ = prog(t, T.pour);
          var tilt = -0.95 * easeInOut(clamp01(pourQ * 5)) * (1 - easeInOut(clamp01((t - ms(T.pour[1])) / 180)));
          var jx = lerp(1.35, 0.8, easeOut(jin)) + 0.6 * easeIn(jout), jy = topY - 0.3 - 0.35 * easeIn(jout) - (1 - easeOut(jin)) * 0.25;
          var ja = clamp01(jin * 3) * (1 - jout);
          // stream from the spout down onto the front-right of the stack
          var jc = Math.cos(tilt), js = Math.sin(tilt);
          var spx = jx - 0.2 * jc + 0.4 * js, spy = jy - 0.2 * js - 0.4 * jc;
          var POUR_X = topX + 0.3, POUR_Y = topY + 0.035;
          var head = clamp01((t - ms(T.pour[0]) - 0.2 * (ms(T.pour[1]) - ms(T.pour[0]))) / 150);
          var tail = clamp01((t - ms(T.pour[1]) + 40) / 200);
          if (head > 0 && tail < 1) {
            var u0 = easeIn(tail), u1 = head, NS = 12;
            for (var sp2 = 0; sp2 < 3; sp2++) {
              ctx.strokeStyle = sp2 === 0 ? SY_D : sp2 === 1 ? SY : 'rgba(255,232,190,.85)';
              ctx.lineWidth = sp2 === 0 ? 0.044 : sp2 === 1 ? 0.03 : 0.008;
              ctx.beginPath();
              for (i = 0; i <= NS; i++) {
                var uu = lerp(u0, u1, i / NS), xs = spx + (POUR_X - spx) * (1 - Math.pow(1 - uu, 3)) + Math.sin(uu * 9 - t * 0.02) * 0.004;
                var ys = lerp(spy, POUR_Y, uu);
                if (i) ctx.lineTo(xs - (sp2 === 2 ? 0.006 : 0), ys); else ctx.moveTo(xs - (sp2 === 2 ? 0.006 : 0), ys);
              }
              ctx.stroke();
            }
            if (u1 >= 1) {                                    // a little splash ring where it lands
              ctx.strokeStyle = 'rgba(255,220,160,.6)'; ctx.lineWidth = 0.008;
              ctx.beginPath(); ctx.ellipse(POUR_X, POUR_Y, 0.05 + 0.01 * Math.sin(t * 0.03), 0.014, 0, 0, TAU); ctx.stroke();
            }
          }
          ctx.save(); ctx.globalAlpha = ja; ctx.translate(jx, jy); ctx.rotate(tilt);
          ctx.drawImage(jug.c, jug.x0, jug.y0, jug.c.width / (s * DPR), jug.c.height / (s * DPR));
          ctx.restore();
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
      raf = requestAnimationFrame(frame);

      return function cleanup() {
        killed = true;
        cancelAnimationFrame(raf);
        window.removeEventListener('resize', fit);
        if (cv.parentNode) cv.parentNode.removeChild(cv);
        if (txt.parentNode) txt.parentNode.removeChild(txt);
        if (ptsEl && ptsEl.parentNode) ptsEl.parentNode.removeChild(ptsEl);
        back.width = back.height = 0; table.width = table.height = 0;
        plate = null; jug = null; sprWarm = sprPink = sprWhite = null;
      };
    }
  });
})();
