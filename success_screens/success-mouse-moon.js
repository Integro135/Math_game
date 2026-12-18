/* success-mouse-moon.js — מסך הצלחה: עַכְבָּרָה וְהַיָּרֵחַ 🐭🌙
   לילה של ספר סיפורים. עכברונת אפורה קטנה (אוזניים גדולות ועגולות בבטנה ורודה,
   פפיון על הראש, עיניים גדולות ונוצצות, אף ורוד, שפם, שתי שיניים קדמיות וזנב ארוך
   ומסולסל) עומדת על ראש גבעה דשאית ליד סולם עץ קטן. ירח סהר נמוך תלוי בשמיים —
   והוא עשוי גבינה! (צהוב רך עם חורים, עובי של פרוסת גבינה וזוהר חמים).
   היא דוחפת את הסולם — "טוק!" — והוא נשען על קרן הסהר; היא מטפסת שלב אחרי שלב,
   קופצת ומתיישבת על קרן הירח כשרגליה משתלשלות, תולשת פירור גבינה (נשאר סימן
   נגיסה בירח), מכרסמת אותו בשתי הכפות כשהלחיים מתנפחות ופירורים נושרים — ואז
   מנופפת לשלום בחיוך גדול בזמן שכוכבים קטנים מנצנצים סביבה.
   בסופר: הירח מתנדנד בעדינות כמו נדנדה (והיא בועטת ברגליים וצוחקת), קרן אור ירח
   נפרשת למטה כמו מגלשה — והיא גולשת עליה בידיים למעלה עד הדשא, והכוכבים הסמוכים
   מתאספים ללב זוהר בתוך זרועות הסהר.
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
  function rot2(x, y, a) { var c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c]; }
  var seed = 7;
  function srnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function segDist(px, py, ax, ay, bx, by) {
    var vx = bx - ax, vy = by - ay, u = clamp01(((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy || 1));
    return Math.sqrt(Math.pow(px - ax - vx * u, 2) + Math.pow(py - ay - vy * u, 2));
  }

  // ─── scene geometry in "mouse units" (1 = her standing height), origin = the ladder's foot, y down ───
  // the cheese moon: outer disc minus an offset "cut" disc → a fat crescent, tilted so its lower horn reaches toward the hill
  var MR = 1.3, ROT = 0.52, CUT_D = 0.5, CUT_R = 0.82;
  var TIP_X = (CUT_R * CUT_R - 1 - CUT_D * CUT_D) / (2 * CUT_D), TIP_Y = Math.sqrt(1 - TIP_X * TIP_X);
  var A_OUT = Math.atan2(TIP_Y, TIP_X), A_IN = Math.atan2(TIP_Y, TIP_X + CUT_D);
  function innerUn(phi) { return [(-CUT_D + CUT_R * Math.cos(phi)), CUT_R * Math.sin(phi)]; }   // on the concave edge (unrotated, MR units)
  function innerPt(phi) { var p = innerUn(phi); return rot2(p[0] * MR, p[1] * MR, ROT); }
  var PHI_SEAT = 0.98, PHI_LAD = 1.5, PHI_BITE = 0.7;
  var LAD_C = [0.5, -1.62];                                     // where the ladder rests on the horn
  var LAD_REL = innerPt(PHI_LAD), SEAT_REL = innerPt(PHI_SEAT);
  var MOON = [LAD_C[0] - LAD_REL[0], LAD_C[1] - LAD_REL[1]];
  var HOL_REL = rot2(-CUT_D * MR, 0, ROT), HOL = [MOON[0] + HOL_REL[0], MOON[1] + HOL_REL[1]];
  var SEAT = [MOON[0] + SEAT_REL[0], MOON[1] + SEAT_REL[1]];
  var BITE_REL = innerPt(PHI_BITE), BITE = [MOON[0] + BITE_REL[0], MOON[1] + BITE_REL[1]];
  var RUNG = 0.27, LHW = 0.32, LEXT = 0.17, LANG0 = -0.1, MS = 1.15;   // MS: the mouse is drawn a little larger than 1 unit
  var LANG = Math.atan2(LAD_C[0], -LAD_C[1]), LLEN = Math.sqrt(LAD_C[0] * LAD_C[0] + LAD_C[1] * LAD_C[1]) + LEXT;
  var START = -0.62, LAND = 2.42;
  function hillF(x) { return 0.07 * (x - 0.3) * (x - 0.3) + 0.018 * Math.sin(x * 2.3 + 0.4); }
  var HILL0 = hillF(0);
  function hillH(x) { return hillF(x) - HILL0; }
  // the moonbeam slide (super): cubic from the seat down to the grass
  var BM = [[SEAT[0] + 0.03, SEAT[1] + 0.02], [SEAT[0] + 0.2, SEAT[1] + 0.85], [LAND - 1.0, hillH(LAND - 0.14) - 0.02], [LAND - 0.14, hillH(LAND - 0.14) - 0.02]];
  function beamPt(u, out) {
    var v = 1 - u, a = v * v * v, b = 3 * v * v * u, c = 3 * v * u * u, d = u * u * u;
    out[0] = a * BM[0][0] + b * BM[1][0] + c * BM[2][0] + d * BM[3][0];
    out[1] = a * BM[0][1] + b * BM[1][1] + c * BM[2][1] + d * BM[3][1];
    var tx = 3 * v * v * (BM[1][0] - BM[0][0]) + 6 * v * u * (BM[2][0] - BM[1][0]) + 3 * u * u * (BM[3][0] - BM[2][0]);
    var ty = 3 * v * v * (BM[1][1] - BM[0][1]) + 6 * v * u * (BM[2][1] - BM[1][1]) + 3 * u * u * (BM[3][1] - BM[2][1]);
    out[2] = Math.atan2(ty, tx);
    return out;
  }
  // cheese holes on the face (unrotated, MR units): x, y, r
  var HOLES = [[0.62, -0.25, 0.13], [0.55, 0.36, 0.1], [0.82, 0.06, 0.07], [0.3, -0.71, 0.085], [0.22, 0.79, 0.075],
               [0.7, -0.52, 0.055], [0.4, 0.62, 0.045], [-0.02, -0.9, 0.04], [0.36, 0.1, 0.05], [0.16, -0.42, 0.04]];
  var PORES = [[0.47, -0.05, 0.02], [0.75, 0.32, 0.018], [0.12, 0.6, 0.02], [0.5, -0.55, 0.016], [0.86, -0.25, 0.017],
               [0.08, -0.7, 0.015], [0.3, 0.42, 0.016], [0.65, 0.6, 0.02], [0.05, 0.88, 0.014], [0.45, -0.85, 0.014]];
  var NOTCHES = [[0.42, 0.075], [-0.62, 0.06]];        // rim notches: angle, radius

  // heart constellation: 16 points evenly spaced by arc length, starting at the top notch
  var HEART = (function () {
    var N = 720, xs = [], ys = [], cl = [0], i, j = 0, k;
    for (i = 0; i <= N; i++) {
      var t = i / N * TAU, sn = Math.sin(t);
      xs.push(16 * sn * sn * sn);
      ys.push(-(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)));
      if (i) cl.push(cl[i - 1] + Math.sqrt((xs[i] - xs[i - 1]) * (xs[i] - xs[i - 1]) + (ys[i] - ys[i - 1]) * (ys[i] - ys[i - 1])));
    }
    var tot = cl[N], pts = [], out = [];
    for (k = 0; k < 16; k++) {
      var want = tot * k / 16;
      while (cl[j + 1] < want) j++;
      var f = (want - cl[j]) / ((cl[j + 1] - cl[j]) || 1);
      pts.push([lerp(xs[j], xs[j + 1], f), lerp(ys[j], ys[j + 1], f)]);
    }
    for (k = 0; k < N; k += 12) out.push([xs[k], ys[k]]);
    return { pts: pts, out: out };
  })();
  var HK = 0.048, HC = [HOL[0] - 0.02, HOL[1] - 2.5 * HK - 0.02];

  // the mouse's colours
  var FUR = '#B9B2CE', FUR_LT = '#E6E0F2', FUR_SH = '#8B83A6', BELLY = '#F6F1FB', LINE = '#463B5E',
      PINK = '#FFB4CB', PINK_LT = '#FFDCE7', PINK_DK = '#EC85AB', NOSE = '#FF7AA5', TAILC = '#EFB6CB';
  var LW = 0.026;

  window.SUCCESS.styles.push({
    name: 'mouse-moon',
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
      var bowCol = mixHex('#FF5C9E', primary, 0.3), bowDk = mixHex(bowCol, '#3E0B26', 0.5), bowLt = mixHex(bowCol, '#FFFFFF', 0.5);
      var heartCol = mixHex('#FF78B4', primary, 0.35), heartHi = mixHex(heartCol, '#FFFFFF', 0.55);

      // ─── timeline (ms of the 2700 / 4500 run, scaled to dur) ───
      var K = dur / (isSuper ? 4500 : 2700);
      var T = isSuper
        ? { push: [170, 520], tok: 520, hop1: [560, 700], climb: [700, 1340], hopS: [1340, 1540],
            reach: [1540, 1660], bite: 1630, toMouth: [1660, 1760], nibble: [1760, 2180], burst: 2040,
            wave: [2180, 2460], rock: [2400, 3200], beam: [3060, 3320], slide: [3300, 3720], hopL: [3720, 3880],
            glide: [3340, 3880], lines: [3820, 4100], txt: 1250, blink: [900, 2900] }
        : { push: [110, 360], tok: 360, hop1: [390, 500], climb: [500, 1020], hopS: [1020, 1200],
            reach: [1200, 1310], bite: 1285, toMouth: [1310, 1400], nibble: [1400, 1800], burst: 1650,
            wave: [1800, 2700], txt: 1080, blink: [700, 2350] };
      function ms(v) { return v * K; }
      function seg(t, r) { return clamp01((t - ms(r[0])) / (ms(r[1]) - ms(r[0]))); }
      function blinkAt(t, at) { var q = (t - ms(at)) / 180; return q > 0 && q < 1 ? Math.abs(Math.cos(q * Math.PI)) : 1; }

      // ─── canvas, DPR-aware, re-fitted on resize ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var back = document.createElement('canvas'), front = document.createElement('canvas');
      var moonA = document.createElement('canvas'), moonB = document.createElement('canvas');
      var cloudS = document.createElement('canvas');
      var W = 0, H = 0, DPR = 1, unit = 1, h = 100, ox = 0, oy = 0, top = 0, moonHalf = 0;
      var UP = 3.56, DOWN = 0.62, X0 = -1.1, X1 = 3.06;
      function X(x) { return ox + x * h; }
      function Y(y) { return oy + y * h; }

      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        h = Math.min((H * 0.975 - top) / (UP + DOWN), W * 0.95 / (X1 - X0), H * 0.21);
        oy = top + UP * h + Math.max(0, H * 0.975 - top - (UP + DOWN) * h) * 0.5;
        ox = W * 0.5 - (X0 + X1) / 2 * h;
      }

      function hillPx(px) { return Y(hillH((px - ox) / h)); }

      function buildMoon(c, bite) {
        var R = MR * h * DPR, pad = Math.ceil(0.14 * R), size = Math.ceil(2 * R + 2 * pad);
        c.width = c.height = size; moonHalf = size / 2 / DPR;
        var g = c.getContext('2d');
        g.setTransform(1, 0, 0, 1, size / 2, size / 2);
        g.lineJoin = 'round'; g.lineCap = 'round';
        function cres() { g.beginPath(); g.arc(0, 0, R, -A_OUT, A_OUT, false); g.arc(-CUT_D * R, 0, CUT_R * R, A_IN, -A_IN, true); g.closePath(); }
        var lw = Math.max(1.3 * DPR, R * 0.02), i;
        // the cheese slab's side (thickness), offset down-right
        var SX = R * 0.03, SY = R * 0.065;
        g.save(); g.translate(SX, SY); cres();
        var sg = g.createLinearGradient(0, -R, 0, R);
        sg.addColorStop(0, '#EAA73C'); sg.addColorStop(1, '#C97A22');
        g.fillStyle = sg; g.fill(); g.lineWidth = lw; g.strokeStyle = '#8A4A12'; g.stroke(); g.restore();
        // face
        cres();
        var fg = g.createRadialGradient(0.1 * R, -0.15 * R, 0.05 * R, 0.2 * R, 0.1 * R, 1.15 * R);
        fg.addColorStop(0, '#FFF8CF'); fg.addColorStop(0.45, '#FFE58A'); fg.addColorStop(0.85, '#FFD059'); fg.addColorStop(1, '#F6BD45');
        g.fillStyle = fg; g.fill();
        // holes, pores
        g.save(); cres(); g.clip();
        for (i = 0; i < HOLES.length; i++) hole(g, HOLES[i][0] * R, HOLES[i][1] * R, HOLES[i][2] * R);
        for (i = 0; i < PORES.length; i++) {
          g.fillStyle = 'rgba(214,140,40,.55)'; g.beginPath(); g.arc(PORES[i][0] * R, PORES[i][1] * R, PORES[i][2] * R, 0, TAU); g.fill();
          g.fillStyle = 'rgba(255,248,210,.7)'; g.beginPath(); g.arc(PORES[i][0] * R + PORES[i][2] * R * 0.3, PORES[i][1] * R + PORES[i][2] * R * 0.35, PORES[i][2] * R * 0.45, 0, TAU); g.fill();
        }
        // moon-glow sheen along the concave edge + a glossy streak on the outer rim
        g.strokeStyle = 'rgba(255,255,235,.55)'; g.lineWidth = R * 0.05;
        g.beginPath(); g.arc(-CUT_D * R, 0, CUT_R * R + R * 0.03, A_IN - 0.25, -A_IN + 0.25, true); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = R * 0.04;
        g.beginPath(); g.arc(0, 0, R * 0.9, -1.25, -0.55); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = R * 0.025;
        g.beginPath(); g.arc(0, 0, R * 0.9, -0.42, -0.25); g.stroke();
        g.restore();
        g.lineWidth = lw; g.strokeStyle = '#A35A14'; cres(); g.stroke();
        // rim notches (bitten-cheese edge) and, on the "after" sprite, her bite on the horn
        var cuts = [];
        for (i = 0; i < NOTCHES.length; i++) cuts.push([Math.cos(NOTCHES[i][0]) * R * 1.01, Math.sin(NOTCHES[i][0]) * R * 1.01, NOTCHES[i][1] * R]);
        if (bite) {
          var p = innerUn(PHI_BITE), nx = -CUT_D - p[0], ny = -p[1], nl = Math.sqrt(nx * nx + ny * ny);
          nx /= nl; ny /= nl;
          var cx = (p[0] + nx * 0.012) * R, cy = (p[1] + ny * 0.012) * R, tx = -ny, ty = nx;
          cuts.push([cx - tx * 0.062 * R, cy - ty * 0.062 * R, 0.05 * R], [cx, cy - 0 * R, 0.058 * R], [cx + tx * 0.062 * R, cy + ty * 0.062 * R, 0.05 * R]);
        }
        g.globalCompositeOperation = 'destination-out';
        g.beginPath();
        for (i = 0; i < cuts.length; i++) { g.moveTo(cuts[i][0] + cuts[i][2], cuts[i][1]); g.arc(cuts[i][0], cuts[i][1], cuts[i][2], 0, TAU); }
        g.fill();
        g.globalCompositeOperation = 'source-atop';
        for (i = 0; i < cuts.length; i++) {
          g.strokeStyle = '#E39A33'; g.lineWidth = R * 0.05;
          g.beginPath(); g.arc(cuts[i][0], cuts[i][1], cuts[i][2] + R * 0.02, 0, TAU); g.stroke();
          g.strokeStyle = '#A35A14'; g.lineWidth = lw * 2;
          g.beginPath(); g.arc(cuts[i][0], cuts[i][1], cuts[i][2], 0, TAU); g.stroke();
        }
        g.globalCompositeOperation = 'source-over';
      }
      function hole(g, x, y, r) {
        var hg = g.createLinearGradient(x - r, y - r, x + r * 0.6, y + r * 0.8);
        hg.addColorStop(0, '#BF6E19'); hg.addColorStop(0.55, '#E19634'); hg.addColorStop(1, '#F7C057');
        g.fillStyle = hg; g.beginPath(); g.ellipse(x, y, r, r * 0.9, -0.3, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(255,250,215,.9)'; g.lineWidth = r * 0.17;
        g.beginPath(); g.ellipse(x, y, r * 0.98, r * 0.88, -0.3, 0.15, 1.95); g.stroke();
        g.strokeStyle = 'rgba(150,75,10,.4)'; g.lineWidth = r * 0.12;
        g.beginPath(); g.ellipse(x, y, r * 0.98, r * 0.88, -0.3, 3.4, 5.0); g.stroke();
      }

      function buildLayers() {
        back.width = front.width = cv.width; back.height = front.height = cv.height;
        var b = back.getContext('2d'), f = front.getContext('2d'), i, x;
        b.setTransform(DPR, 0, 0, DPR, 0, 0); f.setTransform(DPR, 0, 0, DPR, 0, 0);
        var crest = Y(0);
        // a faint milky-way band
        b.save(); b.translate(W * 0.5, H * 0.36); b.rotate(-0.42);
        var mb = b.createLinearGradient(0, -H * 0.14, 0, H * 0.14);
        mb.addColorStop(0, hexA(glow, 0)); mb.addColorStop(0.5, hexA(glow, 0.06)); mb.addColorStop(1, hexA(glow, 0));
        b.fillStyle = mb; b.fillRect(-W, -H * 0.14, W * 2, H * 0.28);
        for (i = 0; i < 140; i++) {
          var ux = rnd(-0.75, 0.75) * Math.max(W, H), uy = (Math.random() + Math.random() + Math.random() - 1.5) * H * 0.07;
          b.fillStyle = 'rgba(255,255,255,' + rnd(0.12, 0.5).toFixed(2) + ')';
          b.beginPath(); b.arc(ux, uy, rnd(0.4, 1.1) * Math.max(0.8, unit), 0, TAU); b.fill();
        }
        b.restore();
        for (i = 0; i < 70; i++) {
          b.fillStyle = 'rgba(255,255,255,' + rnd(0.15, 0.55).toFixed(2) + ')';
          b.beginPath(); b.arc(Math.random() * W, Math.random() * crest, rnd(0.4, 1.2), 0, TAU); b.fill();
        }
        // the moon's warm halo
        var mx = X(MOON[0]), my = Y(MOON[1]), R = MR * h;
        var hg = b.createRadialGradient(mx, my, R * 0.4, mx, my, R * 2.3);
        hg.addColorStop(0, 'rgba(255,232,150,.3)'); hg.addColorStop(0.35, 'rgba(255,214,120,.12)'); hg.addColorStop(1, 'rgba(255,214,120,0)');
        b.fillStyle = hg; b.fillRect(mx - R * 2.4, my - R * 2.4, R * 4.8, R * 4.8);
        // a soft glow behind the hill
        b.save(); b.translate(W * 0.5, crest + h * 0.1); b.scale(W * 0.75, h * 1.3);
        var gg = b.createRadialGradient(0, 0, 0, 0, 0, 1);
        gg.addColorStop(0, hexA(primary, 0.16)); gg.addColorStop(0.5, hexA(glow, 0.06)); gg.addColorStop(1, hexA(glow, 0));
        b.fillStyle = gg; b.beginPath(); b.arc(0, 0, 1, 0, TAU); b.fill(); b.restore();
        // far hills
        function farY(px, k) { return crest + h * (k ? 0.1 : -0.12) + h * 0.16 * Math.sin(px / W * (k ? 6.1 : 4.2) + (k ? 2.1 : 0.7)) + h * 0.05 * Math.sin(px / W * 15 + k); }
        for (var k = 0; k < 2; k++) {
          var fh = b.createLinearGradient(0, crest - h * 0.4, 0, H);
          fh.addColorStop(0, k ? '#1C2440' : '#26294A'); fh.addColorStop(1, '#0B0D1C');
          b.fillStyle = fh; b.beginPath(); b.moveTo(-5, H + 5);
          for (x = -5; x <= W + 10; x += 6) b.lineTo(x, farY(x, k));
          b.lineTo(W + 10, H + 5); b.closePath(); b.fill();
          b.strokeStyle = hexA(k ? glow : primary, 0.22); b.lineWidth = 1.1; b.beginPath();
          for (x = -5; x <= W + 10; x += 6) { if (x === -5) b.moveTo(x, farY(x, k)); else b.lineTo(x, farY(x, k)); }
          b.stroke();
        }

        // near hill (grassy, moonlit rim)
        var ng = f.createLinearGradient(0, crest - 4, 0, H);
        ng.addColorStop(0, '#3C6E45'); ng.addColorStop(0.12, '#2A5234'); ng.addColorStop(0.5, '#173322'); ng.addColorStop(1, '#0A1810');
        f.fillStyle = ng; f.beginPath(); f.moveTo(-5, H + 5);
        for (x = -5; x <= W + 10; x += 5) f.lineTo(x, hillPx(x));
        f.lineTo(W + 10, H + 5); f.closePath(); f.fill();
        // moonlight pooling on the hill under the moon
        f.save(); f.globalCompositeOperation = 'lighter';
        var pl = f.createRadialGradient(mx, crest, 0, mx, crest, R * 1.8);
        pl.addColorStop(0, 'rgba(255,226,140,.16)'); pl.addColorStop(1, 'rgba(255,226,140,0)');
        f.fillStyle = pl; f.fillRect(mx - R * 1.8, crest - R * 1.8, R * 3.6, R * 3.6);
        f.restore();
        f.lineCap = 'round'; f.lineJoin = 'round';
        f.strokeStyle = 'rgba(255,236,160,.12)'; f.lineWidth = 7 * unit + 3; f.beginPath();
        for (x = -5; x <= W + 10; x += 5) { if (x === -5) f.moveTo(x, hillPx(x) + 2); else f.lineTo(x, hillPx(x) + 2); }
        f.stroke();
        f.strokeStyle = 'rgba(240,255,190,.55)'; f.lineWidth = 1.5 * unit + 0.6; f.stroke();
        // grass tufts + tiny flowers along the crest
        var nt = Math.round(W / (h * 0.28));
        for (i = 0; i < nt; i++) {
          var gx0 = (i + Math.random() * 0.8) / nt * W;
          tuftAt(f, gx0, hillPx(gx0) + 2, h * rnd(0.07, 0.12), '#3F7148', 'rgba(230,255,170,.4)');
        }
        var FL = [[-0.95, '#FFFFFF'], [-0.35, '#FFC6DD'], [0.75, '#E9DBFF'], [1.35, '#FFFFFF'], [1.95, '#FFC6DD'], [2.85, '#E9DBFF'], [-1.6, '#FFFFFF'], [3.4, '#FFC6DD']];
        for (i = 0; i < FL.length; i++) {
          var fx = X(FL[i][0]);
          if (fx < -10 || fx > W + 10) continue;
          flower(f, fx, hillPx(fx) + h * 0.06, h * 0.045, FL[i][1]);
        }
        // a soft lilac cloud sprite
        var cw = Math.ceil(h * 1.5 * DPR), ch = Math.ceil(h * 0.62 * DPR);
        cloudS.width = cw; cloudS.height = ch;
        var cg = cloudS.getContext('2d');
        cg.setTransform(DPR, 0, 0, DPR, 0, 0);
        var bl = [[0.25, 0.42, 0.17], [0.5, 0.33, 0.24], [0.8, 0.4, 0.2], [1.05, 0.44, 0.15], [0.62, 0.47, 0.18], [0.38, 0.49, 0.14]];
        function cloud(dx, dy, col) {
          cg.fillStyle = col; cg.beginPath();
          for (var j = 0; j < bl.length; j++) { cg.moveTo(bl[j][0] * h + dx + bl[j][2] * h, bl[j][1] * h + dy); cg.arc(bl[j][0] * h + dx, bl[j][1] * h + dy, bl[j][2] * h, 0, TAU); }
          cg.fill();
        }
        cloud(0, -h * 0.02, 'rgba(255,236,190,.38)');
        var clg = cg.createLinearGradient(0, h * 0.1, 0, h * 0.62);
        clg.addColorStop(0, '#6C6596'); clg.addColorStop(1, '#3A3564');
        cloud(0, 0, clg);
      }
      function tuftAt(c, x, y, hh0, col, tip) {
        c.lineCap = 'round';
        for (var k = -2; k <= 2; k++) {
          var lean = k * 0.32 + rnd(-0.1, 0.1), hh = hh0 * (1 - Math.abs(k) * 0.18);
          c.strokeStyle = col; c.lineWidth = Math.max(1, hh0 * 0.14);
          c.beginPath(); c.moveTo(x + k * hh0 * 0.08, y);
          c.quadraticCurveTo(x + k * hh0 * 0.12 + lean * hh0 * 0.3, y - hh * 0.6, x + k * hh0 * 0.1 + lean * hh0 * 0.8, y - hh);
          c.stroke();
          c.strokeStyle = tip; c.lineWidth = Math.max(0.6, hh0 * 0.06);
          c.beginPath(); c.moveTo(x + k * hh0 * 0.1 + lean * hh0 * 0.55, y - hh * 0.72); c.lineTo(x + k * hh0 * 0.1 + lean * hh0 * 0.8, y - hh); c.stroke();
        }
      }
      function flower(c, x, y, r, col) {
        c.strokeStyle = '#2E5A36'; c.lineWidth = Math.max(1, r * 0.25);
        c.beginPath(); c.moveTo(x, y + r * 2.2); c.quadraticCurveTo(x - r * 0.3, y + r, x, y); c.stroke();
        var gr = c.createRadialGradient(x, y, 0, x, y, r * 3);
        gr.addColorStop(0, 'rgba(255,250,220,.35)'); gr.addColorStop(1, 'rgba(255,250,220,0)');
        c.fillStyle = gr; c.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
        c.fillStyle = col;
        for (var k = 0; k < 5; k++) { var a = k / 5 * TAU; c.beginPath(); c.arc(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.5, 0, TAU); c.fill(); }
        c.fillStyle = '#FFD45E'; c.beginPath(); c.arc(x, y, r * 0.38, 0, TAU); c.fill();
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
        buildMoon(moonA, false);
        buildMoon(moonB, true);
      }
      fit();
      window.addEventListener('resize', fit);

      // glow sprites (off-DOM)
      function mkGlow(c0, c1, c2, c3) {
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, c0); gr.addColorStop(0.2, c1); gr.addColorStop(0.5, c2); gr.addColorStop(1, c3);
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
      }
      var spr = mkGlow('rgba(255,255,236,1)', 'rgba(255,234,165,.8)', 'rgba(255,208,115,.24)', 'rgba(255,208,115,0)');
      var sprPink = mkGlow('rgba(255,250,252,1)', hexA(heartHi, 0.8), hexA(heartCol, 0.25), hexA(heartCol, 0));

      // ─── particles / stars ───
      var bgStars = [];
      for (var bs = 0; bs < 34; bs++)
        bgStars.push({ x: Math.random(), y: Math.random(), tw: Math.random() * TAU, rate: 2 + Math.random() * 4,
                       size: 0.8 + Math.random() * 1.5, color: bs % 3 === 0 ? glow : bs % 4 === 0 ? accent : '#FFFFFF' });
      // the nearby stars (deterministic, in mouse units) — in the super they gather into the heart
      var SCOL = ['#FFE27A', '#FFFFFF', accent, '#FFF3B8', glow, '#FFD45E'];
      var near = [];
      seed = 7;
      for (var tries = 0; near.length < 16 && tries < 6000; tries++) {
        var sx0 = lerp(-0.95, 2.98, srnd()), sy0 = lerp(-3.42, -0.6, srnd());
        if (sy0 > hillH(sx0) - 0.4) continue;
        var dm = Math.sqrt(Math.pow(sx0 - MOON[0], 2) + Math.pow(sy0 - MOON[1], 2)), dh = Math.sqrt(Math.pow(sx0 - HOL[0], 2) + Math.pow(sy0 - HOL[1], 2));
        if (dm < MR + 0.17 && dh > CUT_R * MR - 0.17) continue;
        if (sx0 < -0.1 && sy0 > -1.25) continue;
        if (Math.sqrt(Math.pow(sx0 - SEAT[0], 2) + Math.pow(sy0 - SEAT[1] + 0.6, 2)) < 0.8) continue;
        if (sx0 > 0.8 && sy0 > -1.05) continue;
        if (segDist(sx0, sy0, -0.3, 0, LAD_C[0] + 0.3, LAD_C[1]) < 0.42 || segDist(sx0, sy0, 0.3, 0, LAD_C[0] - 0.3, LAD_C[1]) < 0.42) continue;
        var okp = true;
        for (var nj = 0; nj < near.length; nj++) if (Math.sqrt(Math.pow(sx0 - near[nj].x, 2) + Math.pow(sy0 - near[nj].y, 2)) < 0.48) { okp = false; break; }
        if (!okp) continue;
        near.push({ x: sx0, y: sy0, r: lerp(0.05, 0.08, srnd()), tw: srnd() * TAU, rate: lerp(2.5, 5, srnd()), rot: srnd() * 0.6 - 0.3,
                    col: SCOL[near.length % SCOL.length], hp: -1, ang: Math.atan2(sy0 - HC[1], sx0 - HC[0]) });
      }
      // match stars ↔ heart points by angle around the heart's centre (no crossings)
      (function () {
        var hp = HEART.pts.map(function (p, i) { return { i: i, a: Math.atan2(p[1] * HK - 0.12, p[0] * HK) }; });
        hp.sort(function (a, b) { return a.a - b.a; });
        var ns = near.slice().sort(function (a, b) { return a.ang - b.ang; });
        var n = Math.min(ns.length, hp.length);
        for (var i = 0; i < n; i++) ns[i].hp = hp[Math.round(i * hp.length / n) % hp.length].i;
      })();
      // stars that pop out around her when she has eaten
      var burst = [];
      for (var bi = 0; bi < 9; bi++) {
        var ba = -Math.PI / 2 + (bi - 4) * 0.42 + rnd(-0.08, 0.08);
        burst.push({ a: ba, d: rnd(0.62, 0.82), r: rnd(0.055, 0.085), col: SCOL[(bi + 2) % SCOL.length], tw: rnd(0, TAU), rate: rnd(3, 6), dl: bi * 22, spin: rnd(-3, 3) });
      }
      // crumbs (mouse units): tok at the horn, the bite, the nibbling
      var crumbs = [];
      function addCrumb(t0, x, y, vx, vy, r, col) { crumbs.push({ t0: t0, x: x, y: y, vx: vx, vy: vy, r: r, col: col }); }
      var ci;
      for (ci = 0; ci < 5; ci++) addCrumb(ms(T.tok), LAD_C[0] + rnd(-0.12, 0.12), LAD_C[1] + rnd(-0.05, 0.05), rnd(-0.5, 0.5), rnd(-1.1, -0.4), rnd(0.014, 0.024), ci % 2 ? '#FFD966' : '#F5B544');
      for (ci = 0; ci < 6; ci++) addCrumb(ms(T.bite), BITE[0] + rnd(-0.05, 0.05), BITE[1] + rnd(-0.04, 0.02), rnd(-0.4, 0.6), rnd(-1.2, -0.5), rnd(0.014, 0.026), ci % 2 ? '#FFE07A' : '#F2B13F');
      for (ci = 0; ci < 9; ci++) addCrumb(ms(T.nibble[0] + (T.nibble[1] - T.nibble[0]) * (ci + 0.5) / 9), SEAT[0] + rnd(-0.06, 0.06), SEAT[1] - 0.47 + rnd(-0.02, 0.03),
                                           rnd(-0.55, 0.55), rnd(-0.6, -0.1), rnd(0.011, 0.02), ci % 2 ? '#FFE07A' : '#F2B13F');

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

      // ─── drawing helpers ───
      function glowDot(img, x, y, r, a) {
        if (a <= 0 || r <= 0) return;
        ctx.globalAlpha = a > 1 ? 1 : a;
        ctx.drawImage(img, x - r, y - r, r * 2, r * 2);
        ctx.globalAlpha = 1;
      }
      function littleStar(x, y, r, rot, col, a, gl) {
        if (a <= 0) return;
        ctx.globalCompositeOperation = 'lighter';
        glowDot(spr, x, y, r * 3.2 * (gl || 1), 0.55 * a);
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = a > 1 ? 1 : a;
        starPath(ctx, x, y, r, rot, 0.48, 0.16);
        ctx.fillStyle = col; ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(x - r * 0.15, y - r * 0.2, r * 0.22, 0, TAU); ctx.fill();
        ctx.globalAlpha = 1;
      }
      function moonPt(rel, a) { var p = rot2(rel[0], rel[1], a); return [MOON[0] + p[0], MOON[1] + p[1]]; }

      // the wooden ladder: ang from vertical (+ = top to the right), len along its axis (mouse units)
      function drawLadder(ang, len) {
        var ax = Math.sin(ang), ay = -Math.cos(ang), px = Math.cos(ang), py = Math.sin(ang);
        function P(d, s) { return [X(ax * d + px * s * LHW), Y(ay * d + py * s * LHW)]; }
        var n = Math.floor((len - 0.1) / RUNG), k, s, a, b, pass;
        ctx.lineCap = 'round';
        for (pass = 0; pass < 3; pass++) {
          ctx.strokeStyle = pass === 0 ? '#4A2A12' : pass === 1 ? '#B57A43' : 'rgba(255,214,160,.55)';
          ctx.lineWidth = (pass === 0 ? 0.095 : pass === 1 ? 0.055 : 0.016) * h;
          ctx.beginPath();
          for (k = 1; k <= n; k++) {
            a = P(k * RUNG + (pass === 2 ? -0.012 : 0), -1); b = P(k * RUNG + (pass === 2 ? -0.012 : 0), 1);
            ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
          }
          ctx.stroke();
        }
        for (pass = 0; pass < 3; pass++) {
          ctx.strokeStyle = pass === 0 ? '#4A2A12' : pass === 1 ? '#C98D52' : 'rgba(255,226,175,.7)';
          ctx.lineWidth = (pass === 0 ? 0.115 : pass === 1 ? 0.072 : 0.02) * h;
          ctx.beginPath();
          for (s = -1; s <= 1; s += 2) {
            var o = pass === 2 ? -0.018 : 0;
            a = P(0.01, s); b = P(len, s);
            ctx.moveTo(a[0] + px * o * h, a[1] + py * o * h); ctx.lineTo(b[0] + px * o * h, b[1] + py * o * h);
          }
          ctx.stroke();
        }
        // wood-grain nicks
        ctx.strokeStyle = 'rgba(90,50,20,.45)'; ctx.lineWidth = 0.012 * h; ctx.beginPath();
        for (s = -1; s <= 1; s += 2) for (k = 0; k < 3; k++) {
          var d0 = 0.3 + k * 0.52 + (s > 0 ? 0.2 : 0);
          a = P(d0, s); b = P(d0 + 0.12, s);
          ctx.moveTo(a[0] + px * 0.012 * h, a[1] + py * 0.012 * h); ctx.lineTo(b[0] + px * 0.012 * h, b[1] + py * 0.012 * h);
        }
        ctx.stroke();
      }

      // ─── the mouse ───
      // m: x,y (origin, mouse units) · rot · sq (squash) · yaw · hx,hy,ht (head offset/tilt) · lx,ly (look) · open · happy · mouth · chew
      //    sit · front (arms over the face) · hold (cheese piece) · hand[lx,ly,rx,ry] · foot[lx,ly,rx,ry] · tailA, tailC, tailP · ear
      function newM() {
        return { x: 0, y: 0, rot: 0, sq: 1, yaw: 0, hx: 0, hy: 0, ht: 0, lx: 0, ly: 0, open: 1, happy: 0, mouth: 0, chew: 0,
                 sit: 0, front: 0, hold: 0, ear: 0, tailA: 0, tailC: 0, tailP: 0, hand: [-0.2, -0.15, 0.2, -0.15], foot: [-0.09, 0, 0.09, 0] };
      }
      var KEYS = ['x', 'y', 'rot', 'sq', 'yaw', 'hx', 'hy', 'ht', 'lx', 'ly', 'open', 'happy', 'mouth', 'chew', 'sit', 'front', 'hold', 'ear', 'tailA', 'tailC', 'tailP'];
      function blend(d, a, b, f) {
        var i;
        for (i = 0; i < KEYS.length; i++) d[KEYS[i]] = lerp(a[KEYS[i]], b[KEYS[i]], f);
        for (i = 0; i < 4; i++) { d.hand[i] = lerp(a.hand[i], b.hand[i], f); d.foot[i] = lerp(a.foot[i], b.foot[i], f); }
      }
      function setLocal(arr, i, wx, wy, m) {
        var dx = (wx - m.x) / MS, dy = (wy - m.y) / MS, c = Math.cos(-m.rot), s = Math.sin(-m.rot);
        arr[i] = dx * c - dy * s; arr[i + 1] = dx * s + dy * c;
      }
      function reach(arr, i, sx, sy, maxL) {
        var dx = arr[i] - sx, dy = arr[i + 1] - sy, l = Math.sqrt(dx * dx + dy * dy);
        if (l > maxL) { arr[i] = sx + dx / l * maxL; arr[i + 1] = sy + dy / l * maxL; }
      }

      var TX = new Float64Array(26), TY = new Float64Array(26);
      function drawTail(m, by) {
        var n = 25, step = 0.034, a = m.tailA, x = 0.1 * Math.cos(a), y = by + 0.14, i;
        TX[0] = x; TY[0] = y;
        for (i = 1; i <= n; i++) {
          var u = i / n;
          a += m.tailC * (0.03 + 0.42 * Math.pow(u, 3)) + 0.09 * Math.sin(m.tailP - u * 5) * u;
          x += Math.cos(a) * step * (1 - 0.35 * u); y += Math.sin(a) * step * (1 - 0.35 * u);
          TX[i] = x; TY[i] = y;
        }
        for (var pass = 0; pass < 2; pass++) {
          ctx.strokeStyle = pass ? TAILC : LINE;
          for (i = 1; i <= n; i++) {
            ctx.lineWidth = lerp(0.042, 0.016, i / n) + (pass ? 0 : LW * 1.6);
            ctx.beginPath(); ctx.moveTo(TX[i - 1], TY[i - 1]); ctx.lineTo(TX[i], TY[i]); ctx.stroke();
          }
        }
        ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 0.008; ctx.beginPath();
        for (i = 2; i < n - 6; i++) { if (i === 2) ctx.moveTo(TX[i], TY[i] - 0.008); else ctx.lineTo(TX[i], TY[i] - 0.008); }
        ctx.stroke();
      }
      function limb(x0, y0, x1, y1, w, bend) {
        var mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = x1 - x0, dy = y1 - y0;
        var cx = mx - dy * bend, cy = my + dx * bend;
        ctx.lineWidth = w + LW * 2; ctx.strokeStyle = LINE;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1); ctx.stroke();
        ctx.lineWidth = w; ctx.strokeStyle = FUR; ctx.stroke();
      }
      function paw(x, y, r) {
        ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
        ctx.fillStyle = PINK; ctx.fill(); ctx.lineWidth = LW * 0.8; ctx.strokeStyle = LINE; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.3, 0, TAU); ctx.fill();
      }
      function drawArms(m, by) {
        var sy = by - 0.085;
        limb(-0.115, sy, m.hand[0], m.hand[1], 0.075, 0.12);
        limb(0.115, sy, m.hand[2], m.hand[3], 0.075, -0.12);
        paw(m.hand[0], m.hand[1], 0.043);
        paw(m.hand[2], m.hand[3], 0.043);
        if (m.hold > 0.02) cheesePiece(m);
      }
      function cheesePiece(m) {
        var px, py;
        if (m.front > 0.5) { px = (m.hand[0] + m.hand[2]) / 2; py = (m.hand[1] + m.hand[3]) / 2 - 0.05; }
        else { px = m.hand[2] + 0.01; py = m.hand[3] - 0.06; }
        var r = 0.115 * Math.sqrt(m.hold);
        ctx.save(); ctx.translate(px, py); ctx.rotate(-0.25);
        ctx.beginPath(); ctx.moveTo(-r, r * 0.55); ctx.lineTo(r, r * 0.55); ctx.lineTo(r * 0.15, -r * 0.85); ctx.closePath();
        var g = ctx.createLinearGradient(0, -r, 0, r);
        g.addColorStop(0, '#FFF3B0'); g.addColorStop(1, '#F7C04A');
        ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = LW * 0.8; ctx.strokeStyle = '#A35A14'; ctx.stroke();
        ctx.fillStyle = '#E39A33'; ctx.beginPath(); ctx.arc(r * 0.05, r * 0.15, r * 0.2, 0, TAU); ctx.fill();
        ctx.restore();
      }
      function drawLegs(m, by) {
        var hy = by + 0.135;
        limb(-0.08, hy, m.foot[0], m.foot[1] - 0.02, 0.085, 0);
        limb(0.08, hy, m.foot[2], m.foot[3] - 0.02, 0.085, 0);
      }
      function drawFeet(m) {
        for (var s = 0; s < 2; s++) {
          var fx = m.foot[s * 2], fy = m.foot[s * 2 + 1], sd = s ? 1 : -1;
          ctx.save(); ctx.translate(fx, fy);
          if (m.sit > 0.5) {
            ctx.rotate(sd * 0.15);
            ctx.beginPath(); ctx.ellipse(0, 0.01, 0.056, 0.068, 0, 0, TAU);
            ctx.fillStyle = PINK; ctx.fill(); ctx.lineWidth = LW * 0.85; ctx.strokeStyle = LINE; ctx.stroke();
            ctx.fillStyle = PINK_DK;
            ctx.beginPath(); ctx.ellipse(0, 0.026, 0.026, 0.022, 0, 0, TAU); ctx.fill();
            for (var k = -1; k <= 1; k++) { ctx.beginPath(); ctx.arc(k * 0.022, -0.026 + Math.abs(k) * 0.008, 0.011, 0, TAU); ctx.fill(); }
          } else {
            ctx.rotate(sd * 0.12);
            ctx.beginPath(); ctx.ellipse(sd * 0.02, -0.005, 0.078, 0.042, 0, 0, TAU);
            ctx.fillStyle = PINK; ctx.fill(); ctx.lineWidth = LW * 0.85; ctx.strokeStyle = LINE; ctx.stroke();
            ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(sd * 0.0, -0.02, 0.03, 0.012, 0, 0, TAU); ctx.fill();
          }
          ctx.restore();
        }
      }
      function drawEar(x, y, r, ang, inner) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
        ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU);
        var g = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
        g.addColorStop(0, FUR_LT); g.addColorStop(0.7, FUR); g.addColorStop(1, FUR_SH);
        ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = LW; ctx.strokeStyle = LINE; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0, r * 0.06, r * 0.7 * inner, r * 0.72, 0, 0, TAU);
        var pg = ctx.createRadialGradient(0, r * 0.15, r * 0.05, 0, r * 0.06, r * 0.75);
        pg.addColorStop(0, PINK_LT); pg.addColorStop(0.6, PINK); pg.addColorStop(1, PINK_DK);
        ctx.fillStyle = pg; ctx.fill();
        ctx.restore();
      }
      function drawEye(ex, ey, rx, ry, m, side) {
        ctx.lineCap = 'round';
        if (m.happy > 0.5) {
          ctx.strokeStyle = LINE; ctx.lineWidth = 0.026;
          ctx.beginPath(); ctx.arc(ex, ey + 0.03, 0.052, Math.PI + 0.4, TAU - 0.4); ctx.stroke();
          return;
        }
        var o = m.open;
        if (o < 0.2) {
          ctx.strokeStyle = LINE; ctx.lineWidth = 0.024;
          ctx.beginPath(); ctx.arc(ex, ey - 0.02, 0.05, 0.4, Math.PI - 0.4); ctx.stroke();
          return;
        }
        var cy = ey + ry * (1 - o) * 0.5, ryo = ry * o;
        ctx.save();
        ctx.beginPath(); ctx.ellipse(ex, cy, rx, ryo, 0, 0, TAU); ctx.clip();
        var g = ctx.createLinearGradient(0, ey - ry, 0, ey + ry);
        g.addColorStop(0, '#1E1632'); g.addColorStop(0.55, '#2E2350'); g.addColorStop(1, '#5D4A9E');
        ctx.fillStyle = g; ctx.fillRect(ex - rx, cy - ryo, rx * 2, ryo * 2);
        var lx = m.lx * 0.012, ly = m.ly * 0.012;
        ctx.fillStyle = 'rgba(170,150,240,.55)'; ctx.beginPath(); ctx.ellipse(ex + lx, ey + ry * 0.55 + ly, rx * 0.6, ry * 0.28, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(ex + rx * 0.28 + lx, ey - ry * 0.32 + ly, rx * 0.42, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(ex - rx * 0.36 + lx, ey + ry * 0.3 + ly, rx * 0.18, 0, TAU); ctx.fill();
        ctx.restore();
        // lashes at the outer corner
        ctx.strokeStyle = LINE; ctx.lineWidth = 0.014;
        var ox0 = ex + side * rx * 0.78, oy0 = cy - ryo * 0.55;
        ctx.beginPath(); ctx.moveTo(ox0, oy0); ctx.lineTo(ox0 + side * 0.034, oy0 - 0.03);
        ctx.moveTo(ex + side * rx * 0.95, cy - ryo * 0.2); ctx.lineTo(ex + side * rx * 0.95 + side * 0.038, cy - ryo * 0.2 - 0.012);
        ctx.stroke();
      }
      function drawHead(m) {
        var yaw = m.yaw, chew = m.chew, i;
        // ears (behind)
        var ew = m.ear;
        drawEar(-0.215 + yaw * 0.035, -0.19, 0.165 * (1 - Math.max(0, yaw) * 0.12), -0.25 - ew, 1 - Math.max(0, yaw) * 0.25);
        drawEar(0.215 + yaw * 0.035, -0.19, 0.165 * (1 - Math.max(0, -yaw) * 0.12), 0.25 + ew, 1 - Math.max(0, -yaw) * 0.25);
        // head silhouette (+ puffed cheeks): outline then fill
        var ck = 0.075 + 0.06 * chew, cxo = 0.17 + 0.012 * chew, cyo = 0.085 + 0.01 * chew;
        function headPath() {
          ctx.beginPath(); ctx.ellipse(0, 0, 0.275, 0.24, 0, 0, TAU);
          ctx.moveTo(-cxo + yaw * 0.03 + ck, cyo); ctx.arc(-cxo + yaw * 0.03, cyo, ck, 0, TAU);
          ctx.moveTo(cxo + yaw * 0.03 + ck, cyo); ctx.arc(cxo + yaw * 0.03, cyo, ck, 0, TAU);
        }
        headPath(); ctx.lineWidth = LW * 2; ctx.strokeStyle = LINE; ctx.stroke();
        var g = ctx.createRadialGradient(-0.07, -0.1, 0.02, 0, 0.02, 0.33);
        g.addColorStop(0, FUR_LT); g.addColorStop(0.55, FUR); g.addColorStop(1, FUR_SH);
        ctx.fillStyle = g; headPath(); ctx.fill();
        // muzzle + forehead shine
        var nx = yaw * 0.1;
        ctx.fillStyle = hexA(BELLY, 0.85); ctx.beginPath(); ctx.ellipse(nx, 0.105, 0.13 + 0.03 * chew, 0.085, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.ellipse(-0.09 + yaw * 0.03, -0.14, 0.075, 0.035, -0.3, 0, TAU); ctx.fill();
        // blush
        ctx.fillStyle = 'rgba(255,120,165,' + (0.5 + 0.15 * chew).toFixed(3) + ')';
        ctx.beginPath(); ctx.ellipse(-0.175 + yaw * 0.05, 0.075 + 0.01 * chew, 0.055 + 0.015 * chew, 0.03 + 0.008 * chew, 0, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.ellipse(0.175 + yaw * 0.05, 0.075 + 0.01 * chew, 0.055 + 0.015 * chew, 0.03 + 0.008 * chew, 0, 0, TAU); ctx.fill();
        // eyes
        var far = Math.abs(yaw) * 0.22;
        drawEye(-0.105 + yaw * 0.07, -0.005, 0.06 * (1 - (yaw > 0 ? far : 0)), 0.074, m, -1);
        drawEye(0.105 + yaw * 0.07, -0.005, 0.06 * (1 - (yaw < 0 ? far : 0)), 0.074, m, 1);
        // whiskers
        ctx.strokeStyle = hexA(LINE, 0.55); ctx.lineWidth = 0.009;
        ctx.beginPath();
        for (var s = -1; s <= 1; s += 2) for (i = 0; i < 3; i++) {
          var wx0 = nx + s * 0.06, wy0 = 0.1 + i * 0.012, wl = 0.2 + 0.03 * chew;
          ctx.moveTo(wx0, wy0); ctx.quadraticCurveTo(wx0 + s * wl * 0.5, wy0 - 0.02 + i * 0.012, wx0 + s * wl, wy0 - 0.035 + i * 0.035);
        }
        ctx.stroke();
        // nose
        ctx.beginPath(); ctx.ellipse(nx, 0.078, 0.036, 0.026, 0, 0, TAU);
        ctx.fillStyle = NOSE; ctx.fill(); ctx.lineWidth = LW * 0.6; ctx.strokeStyle = LINE; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.ellipse(nx - 0.01, 0.07, 0.012, 0.007, -0.3, 0, TAU); ctx.fill();
        // mouth
        var my = 0.12;
        ctx.strokeStyle = LINE; ctx.lineWidth = 0.014;
        if (m.mouth > 0.5) {
          var o = 0.6 + 0.4 * clamp01((m.mouth - 0.5) * 2);
          ctx.beginPath(); ctx.moveTo(nx - 0.065, my);
          ctx.quadraticCurveTo(nx, my + 0.15 * o, nx + 0.065, my);
          ctx.quadraticCurveTo(nx, my + 0.02, nx - 0.065, my); ctx.closePath();
          ctx.fillStyle = '#7A2446'; ctx.fill();
          ctx.save(); ctx.clip();
          ctx.fillStyle = '#FF8DAE'; ctx.beginPath(); ctx.ellipse(nx, my + 0.11 * o, 0.04, 0.032, 0, 0, TAU); ctx.fill();
          ctx.fillStyle = '#FFFFFF'; ctx.fillRect(nx - 0.022, my, 0.02, 0.028); ctx.fillRect(nx + 0.002, my, 0.02, 0.028);
          ctx.restore();
          ctx.stroke();
        } else {
          var wob = chew > 0 ? Math.sin(m.tailP * 9) * 0.008 * chew : 0;
          // buck teeth peeking under the "w"
          ctx.fillStyle = '#FFFFFF'; ctx.lineWidth = 0.008;
          ctx.beginPath(); ctx.rect(nx - 0.021, my + 0.003 + wob, 0.02, 0.03); ctx.rect(nx + 0.001, my + 0.003 + wob, 0.02, 0.03);
          ctx.fill(); ctx.stroke();
          ctx.lineWidth = 0.014;
          ctx.beginPath(); ctx.moveTo(nx, 0.1); ctx.lineTo(nx, my + wob);
          ctx.moveTo(nx - 0.055, my - 0.008); ctx.quadraticCurveTo(nx - 0.028, my + 0.03 + wob, nx, my + wob);
          ctx.quadraticCurveTo(nx + 0.028, my + 0.03 + wob, nx + 0.055, my - 0.008);
          ctx.stroke();
        }
        // the bow
        drawBow(0.13 + yaw * 0.03, -0.215, 0.35);
      }
      function drawBow(x, y, ang) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(1.3, 1.3);
        var g = ctx.createLinearGradient(0, -0.08, 0, 0.08);
        g.addColorStop(0, bowLt); g.addColorStop(0.5, bowCol); g.addColorStop(1, bowDk);
        ctx.lineWidth = LW * 0.85; ctx.strokeStyle = LINE;
        // ribbon tails
        ctx.fillStyle = bowCol;
        ctx.beginPath(); ctx.moveTo(-0.01, 0.01); ctx.lineTo(-0.06, 0.1); ctx.lineTo(-0.03, 0.095); ctx.lineTo(-0.02, 0.11); ctx.lineTo(0.012, 0.015); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0.01, 0.01); ctx.lineTo(0.065, 0.095); ctx.lineTo(0.035, 0.093); ctx.lineTo(0.03, 0.11); ctx.lineTo(-0.008, 0.015); ctx.closePath(); ctx.fill(); ctx.stroke();
        // loops
        for (var s = -1; s <= 1; s += 2) {
          ctx.beginPath(); ctx.moveTo(0, 0);
          ctx.bezierCurveTo(s * 0.05, -0.085, s * 0.135, -0.07, s * 0.125, 0.0);
          ctx.bezierCurveTo(s * 0.12, 0.065, s * 0.045, 0.05, 0, 0);
          ctx.fillStyle = g; ctx.fill(); ctx.stroke();
          ctx.strokeStyle = hexA(bowDk, 0.6); ctx.lineWidth = 0.01;
          ctx.beginPath(); ctx.moveTo(s * 0.03, -0.005); ctx.quadraticCurveTo(s * 0.07, -0.02, s * 0.09, 0.01); ctx.stroke();
          ctx.lineWidth = LW * 0.85; ctx.strokeStyle = LINE;
          ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.ellipse(s * 0.075, -0.035, 0.022, 0.011, s * 0.3, 0, TAU); ctx.fill();
        }
        ctx.beginPath(); ctx.ellipse(0, 0, 0.033, 0.03, 0, 0, TAU); ctx.fillStyle = bowCol; ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(-0.01, -0.01, 0.01, 0, TAU); ctx.fill();
        ctx.restore();
      }
      function drawMouse(m) {
        ctx.save();
        ctx.translate(X(m.x), Y(m.y)); ctx.rotate(m.rot);
        ctx.scale(h * MS * (1 + (1 - m.sq) * 0.7), h * MS * m.sq);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        var by = lerp(-0.21, -0.165, m.sit);
        drawTail(m, by);
        drawLegs(m, by);
        // body (pear): outline then fill
        function bodyPath() {
          ctx.beginPath(); ctx.ellipse(0, by + 0.03, 0.172, 0.17, 0, 0, TAU);
          ctx.moveTo(0.128, by - 0.07); ctx.ellipse(0, by - 0.07, 0.128, 0.12, 0, 0, TAU);
        }
        bodyPath(); ctx.lineWidth = LW * 2; ctx.strokeStyle = LINE; ctx.stroke();
        var bg = ctx.createRadialGradient(-0.06, by - 0.08, 0.02, 0, by + 0.02, 0.22);
        bg.addColorStop(0, FUR_LT); bg.addColorStop(0.6, FUR); bg.addColorStop(1, FUR_SH);
        ctx.fillStyle = bg; bodyPath(); ctx.fill();
        ctx.fillStyle = hexA(BELLY, 0.92); ctx.beginPath(); ctx.ellipse(m.yaw * 0.03, by + 0.045, 0.11, 0.115, 0, 0, TAU); ctx.fill();
        drawFeet(m);
        if (m.front < 0.5) drawArms(m, by);
        ctx.save(); ctx.translate(m.hx + m.yaw * 0.025, by - 0.37 + m.hy); ctx.rotate(m.ht);
        drawHead(m);
        ctx.restore();
        if (m.front >= 0.5) drawArms(m, by);
        ctx.restore();
      }

      // ─── poses ───
      var Mo = newM(), PA = newM(), PB = newM();
      function standPose(m, t, lAng) {
        var pq = seg(t, T.push), ta = t - ms(T.tok);
        m.x = START + 0.07 * easeOut(pq); m.y = hillH(m.x);
        m.rot = 0.14 * Math.sin(Math.PI * clamp01(pq * 1.05)); m.sq = 1; m.sit = 0;
        m.yaw = 0.35; m.hx = 0; m.hy = 0; m.ht = -0.05; m.lx = 0.7; m.ly = -0.6;
        m.open = blinkAt(t, 60); m.happy = 0; m.mouth = 0; m.chew = 0; m.front = 0; m.hold = 0; m.ear = 0;
        m.tailA = Math.PI + 0.45; m.tailC = 1.3; m.tailP = t * 0.005;
        var sn = Math.sin(lAng), cs = Math.cos(lAng);
        setLocal(m.hand, 0, sn * 0.4 - cs * LHW, -cs * 0.4 - sn * LHW, m);
        setLocal(m.hand, 2, sn * 0.55 - cs * LHW, -cs * 0.55 - sn * LHW, m);
        reach(m.hand, 0, -0.115, -0.295, 0.38); reach(m.hand, 2, 0.115, -0.295, 0.4);
        m.foot[0] = -0.1; m.foot[1] = 0; m.foot[2] = 0.09; m.foot[3] = 0;
        if (ta > 0) {          // "tok!" — a happy little bounce
          var bq = clamp01(ta / ms(140));
          m.sq = 1 - 0.08 * Math.sin(bq * Math.PI); m.mouth = 1; m.ly = -0.8;
          m.ear = 0.15 * Math.sin(bq * Math.PI * 2);
        }
      }
      function climbPose(m, c, t) {
        var k = Math.floor(c), q = c - k;
        if (k >= 5) { k = 4; q = 1; }
        var sn = Math.sin(LANG), cs = Math.cos(LANG);
        var e = easeInOut(q), lead = k % 2 ? 1 : -1;
        var dB = (k + e) * RUNG;
        m.x = sn * dB; m.y = -cs * dB;
        m.rot = LANG * 0.7 + Math.sin(q * Math.PI) * 0.05 * lead; m.sq = 1 - 0.04 * Math.sin(q * Math.PI); m.sit = 0;
        m.yaw = 0.3; m.hx = 0; m.hy = 0; m.ht = -0.12; m.lx = 0.4; m.ly = -0.8;
        m.open = 1; m.happy = 0; m.mouth = 0; m.chew = 0; m.front = 0; m.hold = 0; m.ear = 0.08 * Math.sin(q * Math.PI * 2);
        m.tailA = Math.PI * 0.62 + 0.25 * Math.sin(t * 0.006); m.tailC = 0.8; m.tailP = t * 0.006;
        var dL = (k + easeInOut(clamp01(q * 1.6))) * RUNG, dT = (k + easeInOut(clamp01(q * 1.6 - 0.6))) * RUNG;
        var knee = Math.sin(Math.PI * clamp01(q * 1.6)) * 0.06;
        var fl = lead < 0 ? dL : dT, fr = lead < 0 ? dT : dL;
        setLocal(m.foot, 0, sn * fl - cs * 0.1, -cs * fl - sn * 0.1, m);
        setLocal(m.foot, 2, sn * fr + cs * 0.1, -cs * fr + sn * 0.1, m);
        if (lead < 0) m.foot[1] -= knee; else m.foot[3] -= knee;
        var hL = (k + 1.45 + easeInOut(clamp01(q * 1.7 - 0.05))) * RUNG, hT = (k + 1.45 + easeInOut(clamp01(q * 1.7 - 0.7))) * RUNG;
        var hl = lead > 0 ? hL : hT, hr = lead > 0 ? hT : hL;
        setLocal(m.hand, 0, sn * hl - cs * LHW, -cs * hl - sn * LHW, m);
        setLocal(m.hand, 2, sn * hr + cs * LHW, -cs * hr + sn * LHW, m);
      }
      function sitPose(m, t, mang) {
        var s = moonPt(SEAT_REL, mang);
        m.x = s[0]; m.y = s[1]; m.rot = mang; m.sq = 1; m.sit = 1;
        m.yaw = 0; m.hx = 0; m.hy = 0; m.ht = 0.04 * Math.sin(t * 0.004); m.lx = 0; m.ly = 0.2;
        m.open = 1; m.happy = 0; m.mouth = 0; m.chew = 0; m.front = 0; m.hold = 0; m.ear = 0;
        m.tailA = 0.15; m.tailC = 1.1; m.tailP = t * 0.004;
        var sw = Math.sin(t * 0.009) * 0.035;
        m.foot[0] = -0.085 + sw; m.foot[1] = 0.21; m.foot[2] = 0.085 - sw; m.foot[3] = 0.21;
        m.hand[0] = -0.215; m.hand[1] = -0.02; m.hand[2] = 0.215; m.hand[3] = -0.02;
      }
      function pose(t, mang) {
        var m = Mo, q;
        var lAngNow = lerp(LANG0, LANG, easeIn(seg(t, T.push)));
        if (t < ms(T.hop1[0])) { standPose(m, t, lAngNow); return m; }
        if (t < ms(T.hop1[1])) {          // hop onto the first rung
          q = seg(t, T.hop1);
          standPose(PA, ms(T.hop1[0]), LANG); climbPose(PB, 1, t);
          blend(m, PA, PB, easeInOut(q));
          m.y -= Math.sin(q * Math.PI) * 0.14; m.sq = 1 + 0.06 * Math.sin(q * Math.PI);
          return m;
        }
        if (t < ms(T.climb[1])) {         // rung by rung
          q = seg(t, T.climb);
          climbPose(m, 1 + q * 4, t);
          return m;
        }
        if (t < ms(T.hopS[1])) {          // hop onto the horn and sit
          q = seg(t, T.hopS);
          climbPose(PA, 5, t); sitPose(PB, t, mang);
          var e = easeInOut(q);
          blend(m, PA, PB, e);
          m.y -= Math.sin(q * Math.PI) * 0.26;
          m.sq = q < 0.8 ? 1 + 0.05 * Math.sin(q / 0.8 * Math.PI) : 1 - 0.12 * Math.sin((q - 0.8) / 0.2 * Math.PI);
          m.mouth = Math.sin(q * Math.PI) > 0.4 ? 1 : 0;
          return m;
        }
        sitPose(m, t, mang);
        var ld = clamp01((t - ms(T.hopS[1])) / 160);
        if (ld < 1) m.sq = 1 - 0.1 * Math.sin(ld * Math.PI) * (1 - ld);
        // reach for a crumb of moon to her right
        var rq = seg(t, T.reach), bitten = t >= ms(T.bite);
        if (rq > 0 && t < ms(T.toMouth[1])) {
          var bl = moonPt(BITE_REL, mang), sh = Math.sin(Math.PI * Math.min(1, rq * 1.1));
          m.rot += 0.16 * (bitten ? 1 - seg(t, T.toMouth) : easeInOut(rq * 1.4));
          m.yaw = 0.45 * (bitten ? 1 - seg(t, T.toMouth) : easeInOut(rq * 1.5)); m.lx = 0.8 * m.yaw; m.ly = 0.6;
          if (!bitten) {
            var tx = 0, ty = 0, arr = [0, 0];
            setLocal(arr, 0, bl[0], bl[1], m);
            m.hand[2] = lerp(0.215, arr[0] - 0.01, easeInOut(rq * 1.3)); m.hand[3] = lerp(-0.02, arr[1] - 0.03, easeInOut(rq * 1.3));
            tx = sh; ty = tx;
          } else {
            m.hold = 1;
          }
        }
        var tm = seg(t, T.toMouth), nb = seg(t, T.nibble);
        if (tm > 0 && t < ms(T.nibble[1])) {
          var e2 = easeInOut(tm), jig = nb > 0 && nb < 1 ? Math.abs(Math.sin(t * 0.032)) * 0.022 : 0;
          if (tm < 1) { m.hand[2] = lerp(m.hand[2], 0.04, e2); m.hand[3] = lerp(m.hand[3], -0.42, e2); }
          else { m.hand[2] = 0.04; m.hand[3] = -0.42 - jig; }
          m.hand[0] = lerp(-0.215, -0.04, e2); m.hand[1] = lerp(-0.02, -0.42 - jig, e2);
          m.front = tm > 0.3 ? 1 : 0; m.hold = 1 - 0.7 * nb * nb;
          m.chew = clamp01(tm * 2) * (nb < 1 ? 0.75 + 0.25 * Math.abs(Math.sin(t * 0.032)) : 1);
          m.happy = nb > 0.15 ? 1 : 0; m.ly = 0.5; m.hy = -jig * 0.4;
          m.ear = 0.06 * Math.sin(t * 0.032);
        }
        if (t >= ms(T.nibble[1])) {       // all gone — a big smile and a wave
          var wq = clamp01((t - ms(T.nibble[1])) / 200), ch = 1 - clamp01((t - ms(T.nibble[1])) / 350);
          m.chew = 0.9 * ch; m.mouth = ch < 0.6 ? 1 : 0; m.happy = (t - ms(T.nibble[1])) < ms(300) ? 1 : 0;
          var wa = -0.8 + 0.32 * Math.sin((t - ms(T.nibble[1])) * 0.016);
          m.hand[2] = lerp(0.04, 0.115 + Math.cos(wa) * 0.44, easeOut(wq)); m.hand[3] = lerp(-0.42, -0.25 + Math.sin(wa) * 0.44, easeOut(wq));
          m.hand[0] = lerp(-0.04, -0.215, easeOut(wq)); m.hand[1] = lerp(-0.42, -0.02, easeOut(wq));
          m.front = 0; m.ht = 0.08 * Math.sin((t - ms(T.nibble[1])) * 0.008); m.ly = 0; m.lx = 0;
          m.ear = 0.1 * Math.sin((t - ms(T.nibble[1])) * 0.016);
        }
        if (!isSuper) return m;
        // super: rocking like a swing — legs kick, she laughs
        var rk = seg(t, T.rock);
        if (rk > 0 && t < ms(T.slide[0])) {
          var hold2 = easeInOut(clamp01(rk * 4));
          m.hand[2] = lerp(m.hand[2], 0.215, hold2); m.hand[3] = lerp(m.hand[3], -0.02, hold2);
          m.hand[0] = -0.215; m.hand[1] = -0.02;
          var kick = Math.sin(rk * TAU * 1.5) * 0.09;
          m.foot[0] = -0.085 + kick * 0.6; m.foot[1] = 0.2 - Math.abs(kick); m.foot[2] = 0.085 + kick * 0.6; m.foot[3] = 0.2 - Math.abs(kick);
          m.mouth = 1; m.happy = 1; m.chew = 0; m.ht = mang * 0.8;
        }
        var bq = seg(t, T.beam);
        if (bq > 0 && t < ms(T.slide[0])) { m.happy = 0; m.mouth = 1; m.yaw = 0.35 * easeOut(bq); m.lx = 0.6; m.ly = 0.9; }
        var sq = seg(t, T.slide);
        if (sq > 0) {
          var u = smooth(sq), bp = beamPt(u, [0, 0, 0]);
          sitPose(m, t, 0);
          m.x = bp[0]; m.y = bp[1] - 0.01; m.rot = bp[2] * 0.22 - 0.1;
          m.yaw = 0.4; m.mouth = 1; m.happy = 1; m.lx = 0.6;
          var wig = Math.sin(t * 0.02) * 0.03;
          m.hand[0] = -0.44; m.hand[1] = -0.6 + wig; m.hand[2] = 0.45; m.hand[3] = -0.64 - wig;
          m.foot[0] = 0.13; m.foot[1] = 0.06; m.foot[2] = 0.27; m.foot[3] = 0.04;
          m.ear = -0.15 - 0.05 * Math.sin(t * 0.03); m.tailA = Math.PI + 0.55; m.tailC = 1.0;
          if (t >= ms(T.slide[1])) {      // hop off the end, land, cheer
            var lq = seg(t, T.hopL), after = t - ms(T.hopL[1]);
            var e3 = easeInOut(lq);
            PA.x = m.x; PA.y = m.y;
            m.x = lerp(BM[3][0], LAND, e3); m.y = lerp(BM[3][1], hillH(LAND), e3) - Math.sin(lq * Math.PI) * 0.22;
            m.rot = lerp(m.rot, 0, e3); m.sit = 1 - e3; m.yaw = lerp(0.4, 0.05, e3);
            m.foot[0] = lerp(0.13, -0.1, e3); m.foot[1] = lerp(0.06, 0, e3); m.foot[2] = lerp(0.27, 0.09, e3); m.foot[3] = lerp(0.04, 0, e3);
            m.tailA = lerp(Math.PI + 0.55, Math.PI + 0.35, e3); m.tailC = lerp(1.0, 1.3, e3);
            if (after > 0) {
              var hop = Math.max(0, Math.sin(after * 0.011)) * 0.12 * clamp01(1 - after / 700);
              m.y -= hop; m.sq = 1 - 0.1 * Math.exp(-after / 90);
              var wv = Math.sin(after * 0.018) * 0.25;
              m.hand[0] = -0.42 - wv * 0.12; m.hand[1] = -0.6 + wv * 0.2; m.hand[2] = 0.42 + wv * 0.12; m.hand[3] = -0.6 - wv * 0.2;
              m.happy = after < 350 ? 1 : 0; m.mouth = 1; m.lx = -0.2; m.ly = -0.6; m.ht = 0.06 * Math.sin(after * 0.009);
            }
          }
        }
        return m;
      }

      var raf = 0, killed = false, t0 = performance.now();
      var BP = [0, 0, 0], BQ = [0, 0, 0];
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280);
        cv.style.opacity = Math.min(clamp01(t / 200), gFade).toFixed(3);
        ctx.clearRect(0, 0, W, H);
        var i, k, q;

        // moon motion: a jiggle when the ladder lands; the super's gentle swing
        var tk = (t - ms(T.tok)) / 1000;
        var mang = tk > 0 ? 0.03 * Math.exp(-7 * tk) * Math.sin(TAU * 3.2 * tk) : 0;
        if (T.rock) { var rq0 = seg(t, T.rock); if (rq0 > 0 && rq0 < 1) mang += 0.13 * Math.sin(rq0 * TAU * 1.5) * Math.sin(rq0 * Math.PI); }
        var bitten = t >= ms(T.bite);

        // 1. sky
        ctx.drawImage(back, 0, 0, W, H);
        var skyBot = Y(0) - h * 0.2;
        for (i = 0; i < bgStars.length; i++) {
          var s0 = bgStars[i], tw0 = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t / 1000 * s0.rate + s0.tw));
          ctx.fillStyle = hexA(s0.color, 0.7 * tw0);
          sparkPath(ctx, s0.x * W, s0.y * skyBot, s0.size * 2.3 * unit + 0.5); ctx.fill();
        }
        // drifting clouds
        var cw = cloudS.width / DPR, chh = cloudS.height / DPR;
        ctx.globalAlpha = 0.85;
        ctx.drawImage(cloudS, X(-0.95) + t * 0.006 * unit, Y(-3.25), cw, chh);
        ctx.drawImage(cloudS, X(2.35) - t * 0.005 * unit, Y(-1.55), cw * 0.8, chh * 0.8);
        ctx.globalAlpha = 1;

        // 2. super: the heart constellation (behind the moon, inside its arms)
        var glQ = T.glide ? seg(t, T.glide) : 0, lnQ = T.lines ? seg(t, T.lines) : 0;
        var heartDone = T.lines ? clamp01((t - ms(T.lines[1])) / 300) : 0;
        if (lnQ > 0) {
          var hpts = HEART.pts;
          if (heartDone > 0) {
            var beat = 0.5 + 0.5 * Math.sin((t - ms(T.lines[1])) * 0.01);
            ctx.globalCompositeOperation = 'lighter';
            glowDot(sprPink, X(HC[0]), Y(HC[1] + 0.12), h * (0.95 + 0.08 * beat), (0.35 + 0.12 * beat) * heartDone);
            ctx.fillStyle = hexA(heartCol, (0.2 + 0.1 * beat) * heartDone);
            ctx.beginPath();
            for (i = 0; i < HEART.out.length; i++) {
              var ho = HEART.out[i], hx0 = X(HC[0] + ho[0] * HK), hy0 = Y(HC[1] + ho[1] * HK);
              if (i) ctx.lineTo(hx0, hy0); else ctx.moveTo(hx0, hy0);
            }
            ctx.closePath(); ctx.fill();
            ctx.globalCompositeOperation = 'source-over';
          }
          var lp = lnQ * 8;
          ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
          for (var pass = 0; pass < 2; pass++) {
            ctx.strokeStyle = pass ? 'rgba(255,240,225,.95)' : hexA(heartCol, 0.6);
            ctx.lineWidth = pass ? Math.max(1.5, 0.022 * h) : Math.max(5, 0.09 * h);
            ctx.beginPath();
            for (var sd = 0; sd < 2; sd++) {
              for (var j = 0; j < 8; j++) {
                var f = clamp01(lp - j);
                if (f <= 0) break;
                var a0 = hpts[sd ? (16 - j) % 16 : j], a1 = hpts[sd ? 15 - j : j + 1];
                var ax0 = X(HC[0] + a0[0] * HK), ay0 = Y(HC[1] + a0[1] * HK), ax1 = X(HC[0] + a1[0] * HK), ay1 = Y(HC[1] + a1[1] * HK);
                ctx.moveTo(ax0, ay0); ctx.lineTo(lerp(ax0, ax1, f), lerp(ay0, ay1, f));
              }
            }
            ctx.stroke();
          }
          ctx.globalCompositeOperation = 'source-over';
        }

        // 3. the nearby stars (twinkle; flash in turn at the focal moment; super: glide into the heart)
        var bt0 = t - ms(T.burst);
        for (i = 0; i < near.length; i++) {
          var N = near[i], nx = N.x, ny = N.y, tw = 0.7 + 0.3 * Math.sin(t / 1000 * N.rate + N.tw), sc = 1;
          var fl = bt0 - Math.sqrt(Math.pow(N.x - SEAT[0], 2) + Math.pow(N.y - SEAT[1], 2)) * 160;
          if (fl > 0 && fl < 420) sc += 0.6 * Math.sin(fl / 420 * Math.PI);
          var gq = 0;
          if (glQ > 0 && N.hp >= 0) {
            gq = easeInOut(clamp01((t - ms(T.glide[0]) - (N.hp % 8) * 22) / (ms(T.glide[1]) - ms(T.glide[0]) - 180)));
            var hp = HEART.pts[N.hp];
            nx = lerp(nx, HC[0] + hp[0] * HK, gq); ny = lerp(ny, HC[1] + hp[1] * HK, gq) - Math.sin(gq * Math.PI) * 0.15;
            if (heartDone > 0) { tw = 1; sc *= 1.15 + 0.18 * Math.sin((t - ms(T.lines[1])) * 0.01); }
          }
          var aIn = clamp01((t - 80 - i * 25) / 300);
          littleStar(X(nx), Y(ny), N.r * h * sc * (0.85 + 0.15 * tw), N.rot + (gq ? gq * TAU * 0.5 : 0) + 0.15 * Math.sin(t * 0.002 + i), N.col, aIn * (0.55 + 0.45 * tw));
          if (fl > 0 && fl < 420) {
            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = hexA('#FFFFF0', 0.85 * Math.sin(fl / 420 * Math.PI));
            sparkPath(ctx, X(nx), Y(ny), N.r * h * 2.1); ctx.fill();
            ctx.globalCompositeOperation = 'source-over';
          }
        }

        // 4. the cheese moon
        var mxp = X(MOON[0]), myp = Y(MOON[1]);
        var bflash = bitten ? Math.max(0, 1 - (t - ms(T.bite)) / 500) : 0;
        ctx.globalCompositeOperation = 'lighter';
        glowDot(spr, mxp + 0.15 * h, myp + 0.1 * h, MR * h * 1.25, 0.22 + 0.04 * Math.sin(t * 0.003) + 0.15 * bflash + 0.12 * heartDone);
        ctx.globalCompositeOperation = 'source-over';
        ctx.save(); ctx.translate(mxp, myp); ctx.rotate(ROT + mang);
        ctx.drawImage(bitten ? moonB : moonA, -moonHalf, -moonHalf, moonHalf * 2, moonHalf * 2);
        ctx.restore();

        // 5. hill
        ctx.drawImage(front, 0, 0, W, H);

        // 6. the ladder: tipped over onto the horn, a "tok" bounce, then it follows the swinging moon
        var lt = moonPt(LAD_REL, mang), lAng = Math.atan2(lt[0], -lt[1]);
        var pq = seg(t, T.push);
        if (pq < 1) lAng = lerp(LANG0, LANG, easeIn(pq));
        if (tk > 0) lAng -= 0.05 * Math.exp(-9 * tk) * Math.abs(Math.sin(TAU * 2.6 * tk));
        drawLadder(lAng, LLEN);
        // grass in front of the ladder's feet
        ctx.lineCap = 'round';
        for (i = 0; i < 4; i++) {
          var gx1 = X([-0.36, -0.24, 0.26, 0.36][i]), gy1 = hillPx(gx1) + 0.03 * h;
          for (var bl = -1; bl <= 1; bl++) {
            var sw = Math.sin(t * 0.003 + i + bl) * 0.012 * h, hh = h * (0.09 - Math.abs(bl) * 0.02);
            ctx.strokeStyle = '#3E7047'; ctx.lineWidth = Math.max(1.2, h * 0.016);
            ctx.beginPath(); ctx.moveTo(gx1 + bl * 0.02 * h, gy1);
            ctx.quadraticCurveTo(gx1 + bl * 0.03 * h, gy1 - hh * 0.6, gx1 + bl * 0.05 * h + sw, gy1 - hh); ctx.stroke();
          }
        }

        // 7. super: the moonbeam slide
        if (T.beam) {
          var bq = seg(t, T.beam);
          if (bq > 0) {
            var umax = easeOut(bq), NB = 34, bw = 0.15 * h;
            var landDim = 1 - 0.4 * clamp01((t - ms(T.hopL[1])) / 400);
            ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            // glow body
            for (var gp = 0; gp < 3; gp++) {
              ctx.strokeStyle = gp === 0 ? hexA(glow, 0.1 * landDim) : gp === 1 ? 'rgba(255,240,190,' + (0.16 * landDim).toFixed(3) + ')' : 'rgba(255,250,225,' + (0.22 * landDim).toFixed(3) + ')';
              ctx.lineWidth = (gp === 0 ? 0.55 : gp === 1 ? 0.32 : 0.18) * h;
              ctx.beginPath();
              for (k = 0; k <= NB; k++) { beamPt(umax * k / NB, BP); if (k) ctx.lineTo(X(BP[0]), Y(BP[1])); else ctx.moveTo(X(BP[0]), Y(BP[1])); }
              ctx.stroke();
            }
            // bright slide rails
            ctx.strokeStyle = 'rgba(255,252,230,' + (0.85 * landDim).toFixed(3) + ')'; ctx.lineWidth = Math.max(1.5, 0.022 * h);
            ctx.beginPath();
            for (var rs = -1; rs <= 1; rs += 2) {
              for (k = 0; k <= NB; k++) {
                beamPt(umax * k / NB, BP);
                var nxv = -Math.sin(BP[2]), nyv = Math.cos(BP[2]), wv2 = bw * (0.9 + 0.3 * k / NB) * 0.5;
                var px2 = X(BP[0]) + nxv * wv2 * rs, py2 = Y(BP[1]) + nyv * wv2 * rs;
                if (k) ctx.lineTo(px2, py2); else ctx.moveTo(px2, py2);
              }
            }
            ctx.stroke();
            // sparkles riding down the beam
            for (k = 0; k < 9; k++) {
              var su = ((k / 9 + t * 0.0005) % 1);
              if (su > umax) continue;
              beamPt(su, BP);
              var tw2 = 0.5 + 0.5 * Math.sin(t * 0.012 + k * 2.1);
              ctx.fillStyle = hexA(k % 3 ? '#FFFFFF' : accent, landDim * (0.4 + 0.6 * tw2));
              sparkPath(ctx, X(BP[0]) + Math.sin(k * 3.1) * bw * 0.3, Y(BP[1]) + Math.cos(k * 2.3) * bw * 0.2, h * 0.03 * (0.6 + tw2)); ctx.fill();
            }
            // the unfurling tip
            if (bq < 1) { beamPt(umax, BP); glowDot(spr, X(BP[0]), Y(BP[1]), 0.35 * h, 0.9 * (1 - bq * 0.5)); }
            // a pool of light where it touches the grass
            beamPt(1, BP);
            glowDot(spr, X(BP[0]), Y(BP[1]), 0.5 * h, 0.35 * clamp01((bq - 0.7) * 3.3) * landDim);
            ctx.restore();
          }
        }

        // 8. the mouse
        var m = pose(t, mang);
        // super: a sparkle trail behind her on the slide
        if (T.slide) {
          var slq = seg(t, T.slide);
          if (slq > 0 && t < ms(T.slide[1]) + 400) {
            ctx.globalCompositeOperation = 'lighter';
            var uu = smooth(slq);
            for (k = 1; k <= 7; k++) {
              var uk = uu - k * 0.035;
              if (uk <= 0) break;
              beamPt(uk, BQ);
              var ta2 = (1 - k / 8) * (1 - clamp01((t - ms(T.slide[1])) / 400));
              ctx.fillStyle = hexA(k % 2 ? accent : '#FFFFFF', ta2);
              sparkPath(ctx, X(BQ[0]), Y(BQ[1]) - 0.1 * h, h * 0.04 * (1 - k / 10)); ctx.fill();
            }
            ctx.globalCompositeOperation = 'source-over';
          }
        }
        drawMouse(m);

        // 9. "tok!" where the ladder meets the horn; the bite flash
        var tq = (t - ms(T.tok)) / 450;
        if (tq > 0 && tq < 1) {
          ctx.globalCompositeOperation = 'lighter';
          var cx0 = X(LAD_C[0]), cy0 = Y(LAD_C[1]);
          glowDot(spr, cx0, cy0, h * (0.15 + 0.35 * easeOut(tq)), 0.8 * (1 - tq));
          for (k = 0; k < 6; k++) {
            var ka = -Math.PI / 2 + (k - 2.5) * 0.55, kr = h * (0.1 + 0.32 * easeOut(tq));
            ctx.fillStyle = hexA(k % 2 ? accent : '#FFFFFF', 1 - tq);
            sparkPath(ctx, cx0 + Math.cos(ka) * kr, cy0 + Math.sin(ka) * kr, h * 0.035 * (1 - tq * 0.5)); ctx.fill();
          }
          ctx.globalCompositeOperation = 'source-over';
        }
        var bq2 = (t - ms(T.bite)) / 420;
        if (bq2 > 0 && bq2 < 1) {
          var bw2 = moonPt(BITE_REL, mang);
          ctx.globalCompositeOperation = 'lighter';
          glowDot(spr, X(bw2[0]), Y(bw2[1]), h * (0.1 + 0.25 * easeOut(bq2)), 0.9 * (1 - bq2));
          ctx.fillStyle = hexA('#FFFFFF', 1 - bq2);
          sparkPath(ctx, X(bw2[0]) + 0.05 * h, Y(bw2[1]) - 0.08 * h, h * 0.05 * (1 - bq2 * 0.5)); ctx.fill();
          ctx.globalCompositeOperation = 'source-over';
        }
        // crumbs
        for (i = 0; i < crumbs.length; i++) {
          var C = crumbs[i], ct = (t - C.t0) / 1000;
          if (ct <= 0 || ct > 0.75) continue;
          var cxp = C.x + C.vx * ct, cyp = C.y + C.vy * ct + 2.6 * ct * ct;
          ctx.globalAlpha = clamp01((0.75 - ct) * 5);
          ctx.fillStyle = C.col; ctx.beginPath(); ctx.arc(X(cxp), Y(cyp), C.r * h, 0, TAU); ctx.fill();
          ctx.globalAlpha = 1;
        }

        // 10. the twinkling stars that pop out around her
        var bt = t - ms(T.burst);
        if (bt > 0) {
          var bfade = T.rock ? 1 - seg(t, [T.rock[0] + 300, T.rock[1]]) : 1;
          var hc = [SEAT[0], SEAT[1] - 0.62];
          if (bt < 600) {
            ctx.globalCompositeOperation = 'lighter';
            glowDot(spr, X(hc[0]), Y(hc[1]), h * (0.3 + 0.6 * easeOut(bt / 600)), 0.5 * (1 - bt / 600));
            ctx.globalCompositeOperation = 'source-over';
          }
          for (i = 0; i < burst.length; i++) {
            var Bs = burst[i], bq3 = clamp01((bt - Bs.dl) / 380);
            if (bq3 <= 0 || bfade <= 0) continue;
            var dd = Bs.d * easeOutBack(bq3), twb = 0.75 + 0.25 * Math.sin(t / 1000 * Bs.rate + Bs.tw);
            var bxp = X(hc[0] + Math.cos(Bs.a) * dd * 1.1), byp = Y(hc[1] + Math.sin(Bs.a) * dd * 0.85);
            littleStar(bxp, byp, Bs.r * h * twb * Math.min(1, bq3 * 1.5), Bs.spin * (1 - bq3) + 0.2 * Math.sin(t * 0.003 + i), Bs.col, bfade * Math.min(1, bq3 * 2));
            if (Math.sin(t / 1000 * Bs.rate * 0.8 + Bs.tw * 2) > 0.9) {
              ctx.globalCompositeOperation = 'lighter';
              ctx.fillStyle = 'rgba(255,255,240,' + (0.8 * bfade).toFixed(3) + ')'; sparkPath(ctx, bxp, byp, Bs.r * h * 2.4); ctx.fill();
              ctx.globalCompositeOperation = 'source-over';
            }
          }
        }

        // 11. praise + points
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
        moonA.width = moonA.height = 0; moonB.width = moonB.height = 0; cloudS.width = cloudS.height = 0;
        spr = null; sprPink = null;
      };
    }
  });
})();
