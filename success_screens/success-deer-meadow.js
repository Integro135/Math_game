/* success-deer-meadow.js — מסך הצלחה: צְבִיָּה בַּיַּעַר הַקָּסוּם 🦌
   קרחת יער קסומה בלילה: ירח גדול ורך מאחורי צלליות עצים גבוהות וערפיליות,
   שני גזעים כהים ממסגרים את הקרחת, פטריות זוהרות לרגליהם, קרקע של אזוב רך,
   קרני ירח וגחליליות מרחפות. צְבִיָּה קטנה וחמודה (פרווה חומה-חמה עם נקודות
   לבנות על הגב, עיניים גדולות ונוצצות עם ריסים, אוזניים גדולות עם פנים ורוד,
   סומק ורגליים דקות) יוצאת מאחורי הגזע בצעדים קצת מתנדנדים — ובכל מקום שהפרסות
   נוגעות בו פורח פרח זוהר בצבעי הסקין. היא עוצרת, מרימה את הראש, האוזניים
   מרפרפות, ופרפר זוהר יורד מהירח ונוחת לה על האף: היא מביטה בו בפוזילה מצחיקה
   ואז מחייכת חיוך גדול עם עיניים צוחקות ולבבות קטנים.
   בסופר: טבעת אור פורחת על פני כל הקרחת ופרחים נפתחים מסביב, הפרפר קופץ אל
   ראשה כמו סיכה, אמא-צביה נכנסת בצעדים רכים ונעמדת לידה, הן מתכופפות ונוגעות
   באף — לב ורוד זוהר עולה ביניהן מול הירח, ועלי כותרת נושרים בעדינות.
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
  // deterministic randomness so the forest keeps its shape between resizes
  var seed = 1;
  function srnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function sr(a, b) { return a + srnd() * (b - a); }

  // ─── the deer, in "deer units" (1 = s px for the fawn), facing +x, origin on the ground under the body ───
  // legs: hip (hx,hy), upper/lower bone, front (knee bends forward) / hind (hock bends back), near/far side,
  // home = standing foot x, o = gait phase offset (lateral-sequence walk)
  var FAWN = {
    k: 1,
    body: [0, -0.84, 0.4, 0.215], chest: [0.23, -0.87, 0.205], rump: [-0.24, -0.89, 0.205], belly: [0.0, -0.74, 0.27, 0.12],
    legs: [{ hx: 0.21, hy: -0.78, a: 0.37, b: 0.43, front: true, near: true, home: 0.22, o: 0.25 },
           { hx: 0.11, hy: -0.78, a: 0.37, b: 0.43, front: true, near: false, home: 0.12, o: 0.75 },
           { hx: -0.22, hy: -0.81, a: 0.35, b: 0.47, front: false, near: true, home: -0.23, o: 0.0 },
           { hx: -0.32, hy: -0.81, a: 0.35, b: 0.47, front: false, near: false, home: -0.33, o: 0.5 }],
    lw: [0.064, 0.039, 0.033], thigh: 0.14,
    nb: [0.25, -0.94], nlen: 0.33, nw: [0.12, 0.094],
    hs: 1, hoff: [0.06, -0.2],
    tail: [-0.42, -0.97],
    spots: [[-0.3, -0.98, 0.03], [-0.19, -1.015, 0.033], [-0.07, -1.025, 0.034], [0.05, -1.015, 0.032], [0.16, -0.99, 0.027],
            [-0.36, -0.89, 0.025], [-0.25, -0.915, 0.03], [-0.13, -0.925, 0.031], [-0.01, -0.925, 0.03], [0.1, -0.915, 0.027],
            [-0.3, -0.815, 0.022], [-0.18, -0.825, 0.025], [-0.06, -0.83, 0.024], [0.05, -0.825, 0.02]],
    lashes: 3
  };
  var MOM = {
    k: 1.28,
    body: [0, -1.0, 0.43, 0.22], chest: [0.26, -1.03, 0.21], rump: [-0.26, -1.05, 0.21], belly: [0.0, -0.9, 0.29, 0.12],
    legs: [{ hx: 0.23, hy: -0.95, a: 0.45, b: 0.52, front: true, near: true, home: 0.24, o: 0.25 },
           { hx: 0.13, hy: -0.95, a: 0.45, b: 0.52, front: true, near: false, home: 0.14, o: 0.75 },
           { hx: -0.24, hy: -0.98, a: 0.43, b: 0.57, front: false, near: true, home: -0.25, o: 0.0 },
           { hx: -0.34, hy: -0.98, a: 0.43, b: 0.57, front: false, near: false, home: -0.35, o: 0.5 }],
    lw: [0.068, 0.04, 0.034], thigh: 0.15,
    nb: [0.28, -1.11], nlen: 0.46, nw: [0.12, 0.09],
    hs: 0.86, hoff: [0.06, -0.19],
    tail: [-0.44, -1.13],
    spots: [],
    lashes: 3
  };
  var FAWN_C = { coat: '#CB7C3C', light: '#EDA867', shade: '#9A5426', far: '#A35D2B', cream: '#FCE7CA', line: '#3B1A0A',
                 earIn: '#F9A9BB', blush: 'rgba(255,105,140,.55)', hoof: '#3A2013', nose: '#2B1409', lash: '#241005', spot: 'rgba(255,248,234,.92)' };
  var MOM_C  = { coat: '#AC6633', light: '#CE8B53', shade: '#7A421F', far: '#87491F', cream: '#F4DDBD', line: '#331607',
                 earIn: '#F2A0AE', blush: 'rgba(255,105,140,.42)', hoof: '#2E190E', nose: '#241007', lash: '#1F0D04', spot: 'rgba(255,240,220,.5)' };

  // head-frame landmarks (before the head scale): eyes [x, y, rx, ry], the nose tip, the top of the head
  var EYE_L = [-0.1, 0.0, 0.088, 0.105], EYE_R = [0.155, -0.012, 0.076, 0.098];
  var NOSE_TIP = [0.352, 0.095], NOSE_TOP = [0.335, 0.05], HEAD_TOP = [-0.02, -0.3];

  // gait: lateral-sequence walk; feet are planted for DUTY of every cycle
  var DUTY = 0.62, STEP_H = 0.1, FET = 0.06;
  var FD = 2.6, FST = 0.78, MD = 2.2, MST = 0.95;          // walk distance / stride (stage units) — fawn, mother
  function walkEase(q) { q = clamp01(q); return 1 - Math.pow(1 - q, 1.6); }
  function walkInv(e) { return 1 - Math.pow(1 - clamp01(e), 1 / 1.6); }
  function gait(P, trav, st, settle, out) {
    var phi = trav / st;
    for (var i = 0; i < 4; i++) {
      var L = P.legs[i], p = phi + L.o, n = Math.floor(p), f = p - n;
      var A = L.home * P.k + (n - L.o + DUTY / 2) * st, fx, lift = 0;
      if (f < DUTY) fx = A;
      else { var q = (f - DUTY) / (1 - DUTY); fx = lerp(A, A + st, smooth(q)); lift = STEP_H * Math.sin(Math.PI * q); }
      var lx = lerp((fx - trav) / P.k, L.home, settle);
      lift *= 1 - settle;
      out[i][0] = lx; out[i][1] = -FET - lift; out[i][2] = lift;
    }
  }

  // head transform (deer-local units) from body roll/bob + neck & head angles
  function headXf(D) {
    var P = D.P, c = Math.cos(D.roll), sn = Math.sin(D.roll);
    var bx = P.nb[0] - P.body[0], by = P.nb[1] - P.body[1];
    var nbx = P.body[0] + bx * c - by * sn, nby = P.body[1] + bx * sn + by * c + D.bob;
    var na = D.nang + D.roll, ntx = nbx + Math.cos(na) * P.nlen, nty = nby + Math.sin(na) * P.nlen;
    var ha = D.hang + D.roll, ch = Math.cos(ha), sh = Math.sin(ha);
    D.nbx = nbx; D.nby = nby; D.ntx = ntx; D.nty = nty; D.ha = ha;
    D.hox = ntx + P.hoff[0] * ch - P.hoff[1] * sh; D.hoy = nty + P.hoff[0] * sh + P.hoff[1] * ch;
  }
  function headWorld(D, hx, hy, out) {
    var P = D.P, ch = Math.cos(D.ha), sh = Math.sin(D.ha), x = hx * P.hs, y = hy * P.hs;
    out[0] = D.x + D.dir * D.sc * (D.hox + x * ch - y * sh);
    out[1] = D.y + D.sc * (D.hoy + x * sh + y * ch);
    return out;
  }
  // the touch-noses pose (super): the fawn lifts her chin, the mother bows until the noses meet
  var F_REACH = { nang: -1.32, hang: -0.3 }, M_UP = -1.12;
  function momHeadAng(a) { return 0.1 + 0.55 * (a - M_UP); }
  var TOUCH = (function () {
    var o = [0, 0];
    var tf = { P: FAWN, roll: 0, bob: 0, nang: F_REACH.nang, hang: F_REACH.hang, x: 0, y: 0, sc: 1, dir: 1 };
    headXf(tf); headWorld(tf, NOSE_TIP[0], NOSE_TIP[1], o);
    var nf = [o[0], o[1]], bow = 0.3;
    var tm = { P: MOM, roll: 0, bob: 0, nang: 0, hang: 0, x: 0, y: 0, sc: MOM.k, dir: 1 };
    for (var a = M_UP; a < 0.3; a += 0.002) {
      tm.nang = a; tm.hang = momHeadAng(a); headXf(tm); headWorld(tm, NOSE_TIP[0], NOSE_TIP[1], o);
      if (o[1] >= nf[1]) { bow = a; break; }
    }
    return { nf: nf, bow: bow, dx: nf[0] + o[0] };
  })();

  window.SUCCESS.styles.push({
    name: 'deer-meadow',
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
      var LETTERS = praise.replace(/[֑-ׇ]/g, '').length;
      var pink = mixHex('#FF7FB8', primary, 0.2);
      var FCOL = [primary, accent, glow, pink];
      var stemCol = mixHex('#3E9D68', glow, 0.25), leafCol = mixHex('#4DB57A', glow, 0.2);

      // ─── timeline (fractions of dur) ───
      var T = isSuper
        ? { walk: [0, 0.27], settle: [0.24, 0.31], look: [0.27, 0.32], ears: [0.29, 0.335, 0.6, 0.78], blink: 0.14, txt: 0.2,
            fly: [0.2, 0.375], cross: [0.375, 0.42], smile: 0.41, happy: [0.43, 0.53],
            ring: [0.44, 0.6], hop: [0.56, 0.635], mom: [0.47, 0.66], momSettle: [0.62, 0.7], bow: [0.645, 0.72],
            reach: [0.645, 0.72], touch: 0.72, happy2: [0.735, 1.01], petals: [0.6, 0.86] }
        : { walk: [0, 0.42], settle: [0.38, 0.47], look: [0.42, 0.49], ears: [0.44, 0.5, 0.84], blink: 0.22, txt: 0.3,
            fly: [0.3, 0.6], cross: [0.6, 0.67], smile: 0.655, happy: [0.69, 0.92] };
      function ms(f) { return f * dur; }
      function prog(t, r) { return r ? clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)) : 0; }

      // ─── canvas, DPR-aware, re-fitted on resize; static scenery in three off-DOM layers ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var back = document.createElement('canvas'), mid = document.createElement('canvas'), fore = document.createElement('canvas');
      var mist = document.createElement('canvas');
      var W = 0, H = 0, unit = 1, DPR = 1, s = 100;
      var Lx = { mush: [] };
      var flowersB = [], flowersF = [];
      var SPAN = isSuper ? 2.95 : 2.62, BELOW = 0.5;

      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        var top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        s = Math.min((H * 0.97 - top) / (SPAN + BELOW), W / (isSuper ? 3.9 : 3.0));
        var extra = Math.max(0, H * 0.97 - top - (SPAN + BELOW) * s);
        Lx.top = top; Lx.cx = W / 2;
        Lx.gy = top + SPAN * s + extra * 0.68;
        Lx.hor = Lx.gy - 0.42 * s;
        Lx.tcol = Math.min(W * 0.5, LETTERS * tf * 0.31 + 28);
        // where the fawn (and in super the mother) stop — the pair is centred
        Lx.fu = isSuper ? -(-0.52 + TOUCH.dx + 0.6 * MOM.k) / 2 : -0.15;
        Lx.mu = Lx.fu + TOUCH.dx;
        Lx.fStart = Lx.fu - FD; Lx.mStart = Lx.mu + MD;
        Lx.tw = Math.max(16, 0.2 * s);
        Lx.xTL = Math.max(W * 0.04, Lx.cx + (Lx.fStart + 0.1) * s);
        Lx.xTR = isSuper ? Math.min(W * 0.96, Lx.cx + (Lx.mStart - 0.1) * s) : W - Lx.xTL;
        // the big moon behind the trees (its halo stays under the clear line)
        Lx.mr = Math.min((isSuper ? 0.72 : 0.66) * s, W * 0.24);
        Lx.mx = Lx.cx + (isSuper ? Lx.fu + TOUCH.nf[0] : Lx.fu + 0.95) * s;
        Lx.mx = Math.min(W - Lx.mr * 0.75, Math.max(Lx.mr * 0.75, Lx.mx));
        Lx.my = Math.max(top + 1.45 * Lx.mr, Lx.gy - 1.95 * s);
        buildFlowers();
      }

      // ─── flowers: one blooms wherever a hoof touches down; super: a ring of them all over the clearing ───
      function stepFlowers(P, D, st, startU, dir, ta, tb, list) {
        for (var i = 0; i < 4; i++) {
          var L = P.legs[i];
          for (var k = 1; k < 60; k++) {
            var tr = (k - L.o) * st;
            if (tr > D + 1e-6) break;
            var ft = L.home * P.k + (k - L.o + DUTY / 2) * st;
            var ux = startU + dir * ft;
            if (Lx.cx + ux * s < -0.1 * s || Lx.cx + ux * s > W + 0.1 * s) continue;
            list.push({ ux: ux + sr(-0.03, 0.03), uy: L.near ? sr(0.05, 0.09) : sr(-0.07, -0.04), t0: ta + walkInv(tr / D) * (tb - ta),
                        c: 0, sz: sr(0.1, 0.125), ph: sr(0, TAU), step: true });
          }
        }
      }
      function buildFlowers() {
        seed = 4242;
        var all = [], i;
        stepFlowers(FAWN, FD, FST, Lx.fStart, 1, ms(T.walk[0]), ms(T.walk[1]), all);
        if (isSuper) stepFlowers(MOM, MD, MST, Lx.mStart, -1, ms(T.mom[0]), ms(T.mom[1]), all);
        all.sort(function (a, b) { return a.t0 - b.t0; });
        for (i = 0; i < all.length; i++) all[i].c = i % 4;
        if (isSuper) {
          var Wu = W / s, bot = Math.min(0.62, (H - Lx.gy) / s - 0.12), ring = [], maxD = 0, N = 50;
          for (i = 0; i < N; i++) {
            var ux = -Wu / 2 + (i + sr(0.15, 0.85)) / N * Wu, uy = sr(-0.36, bot);
            var nearF = ux > Lx.fu - 0.62 && ux < Lx.fu + 0.5, nearM = ux > Lx.mu - 0.75 && ux < Lx.mu + 0.65;
            if ((nearF || nearM) && uy > -0.12 && uy < 0.14) uy = uy < 0.01 ? sr(-0.36, -0.16) : sr(0.18, Math.max(0.2, bot));
            var d = Math.sqrt((ux - Lx.fu) * (ux - Lx.fu) + (uy / 0.3) * (uy / 0.3));
            maxD = Math.max(maxD, d);
            ring.push({ ux: ux, uy: uy, d: d, c: i % 4, sz: sr(0.09, 0.14), ph: sr(0, TAU), step: false, t0: 0 });
          }
          Lx.rMax = maxD + 0.35;
          for (i = 0; i < ring.length; i++) {
            var e = ring[i].d / Lx.rMax;
            ring[i].t0 = ms(T.ring[0]) + (1 - Math.cbrt(1 - e)) * ms(T.ring[1] - T.ring[0]);
            all.push(ring[i]);
          }
        }
        flowersB.length = 0; flowersF.length = 0;
        all.sort(function (a, b) { return a.uy - b.uy; });
        for (i = 0; i < all.length; i++) (all[i].uy < 0 ? flowersB : flowersF).push(all[i]);
      }

      // ─── static scenery ───
      function softTree(c, x, base, h, w, fill, rim, rdx) {
        var n = 6, j;
        function canopy(dx, dy) {
          c.beginPath();
          for (j = 0; j < n; j++) {
            var f = j / (n - 1), cy = base - h * (0.34 + 0.52 * f) + dy, rr = w * 0.5 * (1 - 0.55 * f * f);
            var cxx = x + dx + Math.sin(j * 2.1 + x * 0.01) * w * 0.07;
            c.moveTo(cxx + rr, cy); c.arc(cxx, cy, rr, 0, TAU);
          }
          c.moveTo(x + dx - w * 0.26 + w * 0.3, base - h * 0.42 + dy); c.arc(x + dx - w * 0.26, base - h * 0.42 + dy, w * 0.3, 0, TAU);
          c.moveTo(x + dx + w * 0.28 + w * 0.28, base - h * 0.5 + dy); c.arc(x + dx + w * 0.28, base - h * 0.5 + dy, w * 0.28, 0, TAU);
        }
        c.fillStyle = fill; c.fillRect(x - w * 0.05, base - h * 0.4, w * 0.1, h * 0.4 + 2);
        if (rim) { c.fillStyle = rim; canopy(rdx, -Math.abs(rdx) * 0.7); c.fill(); }
        c.fillStyle = fill; canopy(0, 0); c.fill();
      }
      function firTree(c, x, base, h, w, fill, rim, rdx) {
        function tiers(dx, dy) {
          c.beginPath();
          for (var j = 0; j < 5; j++) {
            var f = j / 5, ty = base - h * 0.14 - f * h * 0.66 + dy, tw = w * (1 - f * 0.72) * 0.5, th = h * 0.32;
            c.moveTo(x + dx - tw, ty); c.quadraticCurveTo(x + dx, ty + th * 0.14, x + dx + tw, ty);
            c.quadraticCurveTo(x + dx + tw * 0.3, ty - th * 0.5, x + dx, ty - th);
            c.quadraticCurveTo(x + dx - tw * 0.3, ty - th * 0.5, x + dx - tw, ty);
          }
        }
        c.fillStyle = fill; c.fillRect(x - w * 0.04, base - h * 0.2, w * 0.08, h * 0.2 + 2);
        if (rim) { c.fillStyle = rim; tiers(rdx * 0.35, -Math.abs(rdx) * 1.1); c.fill(); }
        c.fillStyle = fill; tiers(0, 0); c.fill();
      }
      function mushroom(c, x, y, h, col, lean, glowList) {
        var capX = x + lean * h, capY = y - h * 0.62, rw = h * 0.5, rh = h * 0.38;
        var line = mixHex(col, '#0A0418', 0.7);
        c.lineJoin = 'round'; c.lineCap = 'round';
        // stem
        var sg = c.createLinearGradient(x - h * 0.12, 0, x + h * 0.12, 0);
        sg.addColorStop(0, '#CFC6DE'); sg.addColorStop(0.45, '#FBF6FF'); sg.addColorStop(1, '#ABA2C2');
        c.beginPath(); c.moveTo(x - h * 0.11, y + h * 0.02);
        c.quadraticCurveTo(x - h * 0.13 + lean * h * 0.4, y - h * 0.32, capX - h * 0.08, capY + rh * 0.1);
        c.lineTo(capX + h * 0.08, capY + rh * 0.1);
        c.quadraticCurveTo(x + h * 0.13 + lean * h * 0.4, y - h * 0.32, x + h * 0.11, y + h * 0.02); c.closePath();
        c.fillStyle = sg; c.fill(); c.lineWidth = Math.max(1, h * 0.045); c.strokeStyle = line; c.stroke();
        // glowing gills under the cap
        c.fillStyle = mixHex(col, '#FFFFFF', 0.55);
        c.beginPath(); c.ellipse(capX, capY + rh * 0.12, rw * 0.92, rh * 0.26, 0, 0, TAU); c.fill();
        // cap
        c.beginPath(); c.moveTo(capX - rw, capY + rh * 0.1);
        c.bezierCurveTo(capX - rw * 1.02, capY - rh * 1.3, capX + rw * 1.02, capY - rh * 1.3, capX + rw, capY + rh * 0.1);
        c.quadraticCurveTo(capX, capY - rh * 0.12, capX - rw, capY + rh * 0.1); c.closePath();
        var cg = c.createRadialGradient(capX - rw * 0.3, capY - rh * 0.7, rh * 0.1, capX, capY, rw * 1.1);
        cg.addColorStop(0, mixHex(col, '#FFFFFF', 0.75)); cg.addColorStop(0.45, mixHex(col, '#FFFFFF', 0.2)); cg.addColorStop(1, mixHex(col, '#1A0A30', 0.25));
        c.fillStyle = cg; c.fill(); c.strokeStyle = line; c.stroke();
        // dots + shine
        c.fillStyle = 'rgba(255,255,255,.85)';
        c.beginPath();
        c.ellipse(capX - rw * 0.45, capY - rh * 0.35, rw * 0.13, rh * 0.11, -0.3, 0, TAU);
        c.moveTo(capX + rw * 0.2 + rw * 0.16, capY - rh * 0.62); c.ellipse(capX + rw * 0.2, capY - rh * 0.62, rw * 0.16, rh * 0.12, 0.2, 0, TAU);
        c.moveTo(capX + rw * 0.62 + rw * 0.1, capY - rh * 0.18); c.ellipse(capX + rw * 0.62, capY - rh * 0.18, rw * 0.1, rh * 0.09, 0.5, 0, TAU);
        c.fill();
        if (glowList) glowList.push({ x: capX, y: capY - rh * 0.2, r: h * 1.25, c: col === glow ? 0 : 1, ph: srnd() * TAU });
      }
      function fern(c, x, y, len, ang, col) {
        c.save(); c.translate(x, y); c.rotate(ang);
        c.strokeStyle = col; c.fillStyle = col; c.lineCap = 'round';
        c.lineWidth = Math.max(1, len * 0.03);
        c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * 0.35, -len * 0.05, len, len * 0.22); c.stroke();
        for (var k = 1; k < 11; k++) {
          var u = k / 11, px = lerp(0, len, u), py = len * (0.22 * u * u - 0.05 * u * (1 - u) * 2);
          var ll = len * 0.2 * (1 - u * 0.75);
          c.beginPath(); c.ellipse(px, py - ll * 0.45, ll * 0.18, ll * 0.5, 0.5, 0, TAU); c.fill();
          c.beginPath(); c.ellipse(px, py + ll * 0.45, ll * 0.18, ll * 0.5, -0.5, 0, TAU); c.fill();
        }
        c.restore();
      }
      function groundY(x) { return Lx.hor + s * 0.035 * Math.sin(x / W * 7 + 1.3) + s * 0.02 * Math.sin(x / W * 17 + 0.4); }
      // a big old trunk at the edge of the clearing: leans out toward the top, flared roots, bark, moss, ivy,
      // and a leafy bough in the top corner (kept outside the text column) with little glowing bell-flowers
      function bigTrunk(c, x, side) {
        var w = Lx.tw, gyR = Lx.gy + 0.2 * s, lit = -side, y, k, j;
        function tx(y) { var u = 1 - clamp01(y / gyR); return x + side * w * 0.6 * u * u; }
        function hw(y) { var u = clamp01(y / gyR); return w * (0.74 + 0.34 * u * u * u * u); }
        var yb = gyR - w * 0.45, xl = tx(yb) - hw(yb), xr = tx(yb) + hw(yb);
        c.save();
        c.beginPath(); c.moveTo(tx(-10) - hw(-10), -10);
        for (y = 0; y < yb; y += 14) c.lineTo(tx(y) - hw(y), y);
        c.lineTo(xl, yb);
        c.quadraticCurveTo(xl - w * 0.2, gyR + w * 0.05, xl - w * 1.55, gyR + w * 0.42);
        c.quadraticCurveTo(xl - w * 0.35, gyR + w * 0.48, xl + w * 0.1, gyR + w * 0.95);
        c.lineTo(xl + w * 0.1, H + 10); c.lineTo(xr - w * 0.1, H + 10); c.lineTo(xr - w * 0.1, gyR + w * 0.95);
        c.quadraticCurveTo(xr + w * 0.35, gyR + w * 0.48, xr + w * 1.55, gyR + w * 0.42);
        c.quadraticCurveTo(xr + w * 0.2, gyR + w * 0.05, xr, yb);
        for (y = Math.floor(yb / 14) * 14; y >= 0; y -= 14) c.lineTo(tx(y) + hw(y), y);
        c.lineTo(tx(-10) + hw(-10), -10);
        c.closePath();
        var tg = c.createLinearGradient(x - w * 1.1 * lit, 0, x + w * 1.1 * lit, 0);
        tg.addColorStop(0, '#06050E'); tg.addColorStop(0.5, '#13112A'); tg.addColorStop(0.82, mixHex('#1F1C40', glow, 0.12)); tg.addColorStop(1, mixHex('#34305E', glow, 0.3));
        c.fillStyle = tg; c.fill();
        c.save(); c.clip();
        c.lineCap = 'round'; c.lineJoin = 'round';
        for (k = -2; k <= 2; k++) {                 // bark grooves following the trunk's lean
          for (var pass = 0; pass < 2; pass++) {
            c.strokeStyle = pass ? hexA(mixHex(glow, '#FFFFFF', 0.4), 0.05 + 0.1 * clamp01(k * lit / 2 + 0.5)) : 'rgba(0,0,0,.4)';
            c.lineWidth = Math.max(1, w * (pass ? 0.035 : 0.07));
            c.beginPath();
            for (y = -10; y <= gyR + w; y += 12) {
              var bx = tx(y) + k * hw(y) * 0.4 + Math.sin(y * 0.022 + k * 1.7) * w * 0.07 + (pass ? lit * w * 0.05 : 0);
              if (y === -10) c.moveTo(bx, y); else c.lineTo(bx, y);
            }
            c.stroke();
          }
        }
        // knot hole
        var ky = Lx.gy - 1.25 * s;
        c.fillStyle = 'rgba(0,0,0,.6)'; c.beginPath(); c.ellipse(tx(ky) + lit * w * 0.18, ky, w * 0.15, w * 0.28, 0, 0, TAU); c.fill();
        c.strokeStyle = hexA(mixHex(glow, '#FFFFFF', 0.3), 0.22); c.lineWidth = Math.max(1, w * 0.05); c.stroke();
        // moss on the roots
        for (j = 0; j < 9; j++) {
          var mxp = lerp(xl - w * 0.9, xr + w * 0.9, j / 8), myp = gyR + w * (0.28 - 0.2 * Math.cos(j / 8 * Math.PI)) - w * 0.25;
          c.fillStyle = hexA(mixHex('#3E8E63', glow, 0.3), 0.55); c.beginPath(); c.ellipse(mxp, myp, w * 0.45, w * 0.16, 0, 0, TAU); c.fill();
        }
        c.restore();
        // moonlit rim on the clearing side
        c.strokeStyle = hexA(mixHex(glow, '#FFFFFF', 0.55), 0.5); c.lineWidth = Math.max(1.2, w * 0.07);
        c.beginPath(); c.moveTo(tx(-10) + lit * hw(-10), -10);
        for (y = 0; y <= yb; y += 14) c.lineTo(tx(y) + lit * hw(y), y);
        var xe = lit > 0 ? xr : xl;
        c.quadraticCurveTo(xe + lit * w * 0.2, gyR + w * 0.05, xe + lit * w * 1.55, gyR + w * 0.42);
        c.stroke();
        // ivy winding up the trunk
        var iyTop = Math.max(Lx.top + 0.6 * s, Lx.gy - 2.6 * s), ivy = mixHex('#2F7A50', glow, 0.15);
        c.strokeStyle = '#173D29'; c.lineWidth = Math.max(1, w * 0.06);
        c.beginPath();
        for (y = gyR; y >= iyTop; y -= 8) {
          var vx = tx(y) + Math.sin((y - gyR) / (0.55 * s) * Math.PI + (side > 0 ? 1 : 0)) * hw(y) * 0.88;
          if (y === gyR) c.moveTo(vx, y); else c.lineTo(vx, y);
        }
        c.stroke();
        for (y = gyR - 0.08 * s, j = 0; y >= iyTop; y -= 0.11 * s, j++) {
          var lvx = tx(y) + Math.sin((y - gyR) / (0.55 * s) * Math.PI + (side > 0 ? 1 : 0)) * hw(y) * 0.88, ls = w * 0.2;
          var la = (j % 2 ? 0.9 : -0.9) + (j % 2 ? 0 : Math.PI);
          c.save(); c.translate(lvx, y); c.rotate(la);
          c.fillStyle = ivy; heartShape(c, ls * 0.7, 0, ls * 0.7); c.fill();
          c.strokeStyle = hexA(mixHex(glow, '#FFFFFF', 0.5), 0.35); c.lineWidth = 1; c.stroke();
          c.restore();
        }
        // leafy bough in the top corner
        var lim = side < 0 ? Lx.cx - Lx.tcol - 14 : Lx.cx + Lx.tcol + 14;
        var reach = Math.max(w * 1.2, (lim - tx(0)) * lit);
        var blobs = [];
        for (j = 0; j < 11; j++) {
          var f = j / 10, br = s * (0.3 - 0.13 * f);
          var bxx = tx(0) + lit * Math.max(-w, Math.min(reach - br, (reach + w * 1.5) * f - w * 1.5));
          blobs.push([bxx, s * (0.02 + 0.22 * f * (1 - f) * 2 + 0.07 * Math.sin(j * 2.3)) - 0.06 * s * (1 - f), br]);
        }
        c.strokeStyle = '#0B1023'; c.lineWidth = Math.max(2, w * 0.25); c.lineCap = 'round';
        c.beginPath(); c.moveTo(tx(0.3 * s), 0.3 * s); c.quadraticCurveTo(tx(0.1 * s) + lit * reach * 0.4, 0.22 * s, blobs[8][0], blobs[8][1]); c.stroke();
        function bough(dx, dy) { c.beginPath(); for (j = 0; j < blobs.length; j++) { c.moveTo(blobs[j][0] + dx + blobs[j][2], blobs[j][1] + dy); c.arc(blobs[j][0] + dx, blobs[j][1] + dy, blobs[j][2], 0, TAU); } }
        c.fillStyle = hexA(mixHex(glow, '#FFFFFF', 0.4), 0.35); bough(lit * Math.max(1.5, 2.5 * unit), Math.max(1.5, 2.5 * unit)); c.fill();
        c.fillStyle = mixHex('#0E1633', glow, 0.06); bough(0, 0); c.fill();
        for (j = 0; j < 26; j++) {                  // leaf texture
          var bj = blobs[j % blobs.length], lx = bj[0] + sr(-0.8, 0.8) * bj[2], ly = bj[1] + sr(-0.6, 0.8) * bj[2];
          c.fillStyle = j % 2 ? 'rgba(0,0,0,.3)' : hexA(mixHex('#3A6E8C', glow, 0.3), 0.3);
          c.beginPath(); c.ellipse(lx, ly, bj[2] * 0.22, bj[2] * 0.1, sr(-0.6, 0.6), 0, TAU); c.fill();
        }
        // hanging vines with little glowing bell-flowers
        for (j = 0; j < 3; j++) {
          var hb = blobs[2 + j * 3], vx0 = hb[0] + sr(-0.3, 0.3) * hb[2], vy0 = hb[1] + hb[2] * 0.6, vl = s * sr(0.35, 0.65);
          c.strokeStyle = '#173D29'; c.lineWidth = Math.max(1, w * 0.045);
          c.beginPath(); c.moveTo(vx0, vy0); c.quadraticCurveTo(vx0 + lit * vl * 0.15, vy0 + vl * 0.5, vx0, vy0 + vl); c.stroke();
          for (k = 1; k <= 3; k++) {
            var lyv = vy0 + vl * k / 3.4, lxv = vx0 + lit * vl * 0.15 * Math.sin(k / 3.4 * Math.PI) * 0.9;
            c.fillStyle = ivy; c.save(); c.translate(lxv, lyv); c.rotate(k % 2 ? 0.7 : -0.7 + Math.PI); heartShape(c, w * 0.12, 0, w * 0.12); c.fill(); c.restore();
          }
          var bc = j % 2 ? mixHex(primary, '#FFFFFF', 0.35) : mixHex(glow, '#FFFFFF', 0.35), by2 = vy0 + vl, bsz2 = Math.max(4, s * 0.055);
          c.fillStyle = bc; c.beginPath();
          c.moveTo(vx0 - bsz2, by2 + bsz2 * 1.1); c.quadraticCurveTo(vx0 - bsz2, by2, vx0, by2 - bsz2 * 0.15);
          c.quadraticCurveTo(vx0 + bsz2, by2, vx0 + bsz2, by2 + bsz2 * 1.1);
          c.quadraticCurveTo(vx0, by2 + bsz2 * 0.8, vx0 - bsz2, by2 + bsz2 * 1.1); c.fill();
          c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(vx0, by2 + bsz2 * 1.05, bsz2 * 0.22, 0, TAU); c.fill();
          Lx.mush.push({ x: vx0, y: by2 + bsz2 * 0.5, r: bsz2 * 4, c: j % 2, ph: srnd() * TAU });
        }
        c.restore();
      }

      function buildLayers() {
        back.width = mid.width = fore.width = cv.width; back.height = mid.height = fore.height = cv.height;
        var b = back.getContext('2d'), m = mid.getContext('2d'), f = fore.getContext('2d'), i, x, y, h;
        b.setTransform(DPR, 0, 0, DPR, 0, 0); m.setTransform(DPR, 0, 0, DPR, 0, 0); f.setTransform(DPR, 0, 0, DPR, 0, 0);
        seed = 777;
        Lx.mush.length = 0;
        var hor = Lx.hor, gy = Lx.gy, cx = Lx.cx, top = Lx.top, mx = Lx.mx, my = Lx.my, mr = Lx.mr;
        // sky wash rising from the treeline (fades to nothing well under the text)
        var sk = b.createLinearGradient(0, top, 0, hor);
        sk.addColorStop(0, hexA(glow, 0)); sk.addColorStop(0.55, hexA(mixHex(glow, primary, 0.45), 0.06)); sk.addColorStop(1, hexA(glow, 0.17));
        b.fillStyle = sk; b.fillRect(0, top, W, hor - top + 2);
        for (i = 0; i < 110; i++) {
          x = srnd() * W; y = srnd() * (hor - 0.5 * s);
          if (y < top + 6 && Math.abs(x - cx) < Lx.tcol) continue;
          b.fillStyle = 'rgba(255,255,255,' + sr(0.12, 0.55).toFixed(2) + ')';
          b.beginPath(); b.arc(x, y, sr(0.4, 1.15) * Math.max(0.8, unit), 0, TAU); b.fill();
        }
        // the moon: halo, pearly disc, faint maria
        var hg = b.createRadialGradient(mx, my, mr * 0.92, mx, my, mr * 1.45);
        hg.addColorStop(0, 'rgba(255,246,222,.3)'); hg.addColorStop(0.35, 'rgba(255,240,214,.1)'); hg.addColorStop(1, 'rgba(255,240,214,0)');
        b.fillStyle = hg; b.beginPath(); b.arc(mx, my, mr * 1.45, 0, TAU); b.fill();
        var dg = b.createRadialGradient(mx - mr * 0.3, my - mr * 0.35, mr * 0.1, mx, my, mr);
        dg.addColorStop(0, '#FFFFF6'); dg.addColorStop(0.6, mixHex('#FBF2DA', accent, 0.08)); dg.addColorStop(1, mixHex('#EADBB6', accent, 0.15));
        b.fillStyle = dg; b.beginPath(); b.arc(mx, my, mr, 0, TAU); b.fill();
        b.fillStyle = 'rgba(200,184,150,.2)';
        [[-0.32, -0.2, 0.26, 0.2], [0.22, 0.12, 0.3, 0.22], [-0.05, 0.45, 0.16, 0.11], [0.4, -0.38, 0.12, 0.1], [-0.45, 0.25, 0.1, 0.08], [0.05, -0.55, 0.09, 0.07]].forEach(function (q) {
          b.beginPath(); b.ellipse(mx + q[0] * mr, my + q[1] * mr, q[2] * mr, q[3] * mr, 0.3, 0, TAU); b.fill();
        });
        b.strokeStyle = 'rgba(255,255,240,.6)'; b.lineWidth = Math.max(1, mr * 0.025);
        b.beginPath(); b.arc(mx, my, mr * 0.985, 0, TAU); b.stroke();
        // soft glow behind the treeline
        b.save(); b.translate(cx, hor); b.scale(W * 0.75, s * 1.1);
        var tgl = b.createRadialGradient(0, 0, 0, 0, 0, 1);
        tgl.addColorStop(0, hexA(mixHex(glow, '#FFFFFF', 0.3), 0.16)); tgl.addColorStop(1, hexA(glow, 0));
        b.fillStyle = tgl; b.beginPath(); b.arc(0, 0, 1, 0, TAU); b.fill(); b.restore();
        // far misty treeline: soft round trees + firs, taller toward the sides, in front of the moon's lower edge
        var colA = mixHex('#2C3868', glow, 0.14), rimA = hexA(mixHex(glow, '#FFFFFF', 0.6), 0.3);
        x = -0.15 * s;
        while (x < W + 0.3 * s) {
          var ef = Math.min(1, Math.abs(x - cx) / (W * 0.5));
          h = s * (0.95 + 0.8 * ef * ef + sr(-0.08, 0.3));
          if (Math.abs(x - mx) < mr * 1.05) h = Math.min(h, Math.max(s * 0.7, hor + 0.06 * s - (my + mr * 0.25)));   // the moon peeks over them
          var rdx = (mx > x ? 1 : -1) * Math.max(1.2, 2 * unit);
          if (srnd() < 0.4) firTree(b, x, hor + 0.06 * s, h * 1.06, h * 0.44, colA, rimA, rdx);
          else softTree(b, x, hor + 0.06 * s, h, h * 0.44, colA, rimA, rdx);
          x += s * sr(0.26, 0.4);
        }
        // fog in front of them
        var fg = b.createLinearGradient(0, hor - 0.9 * s, 0, hor + 0.1 * s);
        fg.addColorStop(0, hexA(glow, 0)); fg.addColorStop(0.7, hexA(mixHex(glow, '#FFFFFF', 0.3), 0.13)); fg.addColorStop(1, hexA(mixHex(glow, '#FFFFFF', 0.4), 0.2));
        b.fillStyle = fg; b.fillRect(0, hor - 0.9 * s, W, s);
        // nearer, darker and taller trees toward the edges (never inside the text column above the clear line)
        var colB = mixHex('#161B3C', primary, 0.08), rimB = hexA(mixHex(glow, '#FFFFFF', 0.4), 0.32);
        [[0.07, 2.4], [0.2, 1.75], [0.8, 1.85], [0.93, 2.5], [0.33, 1.25], [0.66, 1.3]].forEach(function (q, j) {
          var tx = W * q[0] + sr(-0.05, 0.05) * s, th = s * q[1];
          var hw = th * 0.21;
          if (Math.abs(tx - cx) < Lx.tcol + hw) th = Math.min(th, hor + 0.1 * s - top - 8);
          if (Math.abs(tx - mx) < mr * 0.9 + hw) th = Math.min(th, hor + 0.12 * s - (my + mr * 0.45));   // keep the moon in view
          var rdx2 = (mx > tx ? 1 : -1) * Math.max(1.4, 2.4 * unit);
          if (j % 2) firTree(b, tx, hor + 0.12 * s, th, th * 0.42, colB, rimB, rdx2);
          else softTree(b, tx, hor + 0.12 * s, th, th * 0.42, colB, rimB, rdx2);
        });

        // ── mid layer: the mossy clearing floor ──
        var gg = m.createLinearGradient(0, hor - 0.05 * s, 0, H);
        gg.addColorStop(0, mixHex('#24503F', glow, 0.18)); gg.addColorStop(0.18, mixHex('#173A2E', glow, 0.08)); gg.addColorStop(0.6, '#0E2219'); gg.addColorStop(1, '#07120D');
        m.fillStyle = gg; m.beginPath(); m.moveTo(-5, H + 5);
        for (x = -5; x <= W + 10; x += 6) m.lineTo(x, groundY(x));
        m.lineTo(W + 10, H + 5); m.closePath(); m.fill();
        // moonlit mossy rim along the far edge
        m.strokeStyle = hexA(mixHex(glow, '#C8FFE0', 0.5), 0.35); m.lineWidth = Math.max(1, 1.6 * unit);
        m.beginPath(); for (x = -5; x <= W + 10; x += 6) { if (x === -5) m.moveTo(x, groundY(x) + 1); else m.lineTo(x, groundY(x) + 1); } m.stroke();
        // moonlight pool in the clearing
        m.save(); m.translate(cx + (Lx.fu + (isSuper ? 1.0 : 0.2)) * s, gy - 0.02 * s); m.scale(s * (isSuper ? 3.0 : 2.3), s * 0.55);
        var pg = m.createRadialGradient(0, 0, 0, 0, 0, 1);
        pg.addColorStop(0, hexA(mixHex(glow, '#FFFFFF', 0.6), 0.2)); pg.addColorStop(0.6, hexA(mixHex(glow, '#FFFFFF', 0.4), 0.07)); pg.addColorStop(1, hexA(glow, 0));
        m.fillStyle = pg; m.beginPath(); m.arc(0, 0, 1, 0, TAU); m.fill(); m.restore();
        // moss texture + tiny glowing moss dots
        for (i = 0; i < 260; i++) {
          x = srnd() * W; var gyx = groundY(x), dy = Math.pow(srnd(), 1.6) * (H - gyx);
          y = gyx + dy + 2;
          var sz = (1.2 + dy / s * 2.2) * Math.max(0.8, unit) * sr(0.7, 1.4);
          m.fillStyle = i % 3 ? 'rgba(0,0,0,.22)' : hexA(mixHex('#5FC08A', glow, 0.3), 0.16);
          m.beginPath(); m.ellipse(x, y, sz * 1.8, sz * 0.8, 0, 0, TAU); m.fill();
        }
        for (i = 0; i < 70; i++) {
          x = srnd() * W; y = groundY(x) + Math.pow(srnd(), 1.3) * (H - groundY(x));
          m.fillStyle = hexA(i % 4 ? mixHex(glow, '#D8FFE8', 0.5) : accent, sr(0.25, 0.6));
          m.beginPath(); m.arc(x, y, sr(0.6, 1.5) * Math.max(0.8, unit), 0, TAU); m.fill();
        }
        // grass tufts along the far edge and scattered
        m.lineCap = 'round';
        for (i = 0; i < 46; i++) {
          x = (i + srnd()) / 46 * W; y = groundY(x) + 2 + srnd() * 0.25 * s;
          var th2 = s * sr(0.06, 0.12);
          for (var bl = -2; bl <= 2; bl++) {
            m.strokeStyle = bl % 2 ? '#13362A' : '#1C4A38'; m.lineWidth = Math.max(1, th2 * 0.12);
            m.beginPath(); m.moveTo(x + bl * th2 * 0.12, y);
            m.quadraticCurveTo(x + bl * th2 * 0.2, y - th2 * 0.6, x + bl * th2 * 0.45, y - th2 * (1 - Math.abs(bl) * 0.15)); m.stroke();
          }
        }
        // a few small mushrooms at the far edge
        [[0.28, 0.07], [0.31, 0.05], [0.71, 0.06], [0.74, 0.08], [0.5 + (isSuper ? 0.3 : -0.33), 0.05]].forEach(function (q, j) {
          var mxx = W * q[0];
          mushroom(m, mxx, groundY(mxx) + 0.07 * s, s * q[1] * 1.6, j % 2 ? mixHex(primary, '#FFFFFF', 0.15) : glow, sr(-0.15, 0.15), Lx.mush);
        });
        // ── fore layer: two big trunks framing the clearing, root mushrooms, foreground ferns ──
        bigTrunk(f, Lx.xTL, -1);
        bigTrunk(f, Lx.xTR, 1);
        var gyR = Lx.gy + 0.2 * s, tw = Lx.tw;
        [[-1, Lx.xTL], [1, Lx.xTR]].forEach(function (q) {
          var sd = q[0], tx = q[1], into = -sd;
          mushroom(f, tx + into * tw * 1.35, gyR + tw * 0.62, s * 0.26, glow, into * 0.08, Lx.mush);
          mushroom(f, tx + into * tw * 2.05, gyR + tw * 0.72, s * 0.17, mixHex(primary, '#FFFFFF', 0.15), into * 0.18, Lx.mush);
          mushroom(f, tx + into * tw * 0.75, gyR + tw * 0.85, s * 0.13, glow, -into * 0.12, Lx.mush);
        });
        var fc = '#050D09';
        fern(f, -0.05 * s, H + 0.05 * s, s * 0.9, -0.75, fc);
        fern(f, 0.05 * s, H + 0.1 * s, s * 0.7, -0.35, fc);
        fern(f, W + 0.05 * s, H + 0.05 * s, s * 0.9, Math.PI + 0.75, fc);
        fern(f, W - 0.05 * s, H + 0.1 * s, s * 0.7, Math.PI + 0.35, fc);
        // drifting mist strip
        mist.width = Math.max(1, Math.round(W * 1.6)); mist.height = Math.max(1, Math.round(0.7 * s));
        var mg = mist.getContext('2d');
        for (i = 0; i < 14; i++) {
          var ex = (i / 14) * mist.width, ew = s * sr(0.9, 1.7), eh = s * sr(0.12, 0.22);
          var eg = mg.createRadialGradient(ex, mist.height / 2, 0, ex, mist.height / 2, ew);
          eg.addColorStop(0, hexA(mixHex(glow, '#FFFFFF', 0.5), 0.09)); eg.addColorStop(1, hexA(glow, 0));
          mg.save(); mg.translate(ex, mist.height / 2); mg.scale(1, eh / ew); mg.translate(-ex, -mist.height / 2);
          mg.fillStyle = eg; mg.beginPath(); mg.arc(ex, mist.height / 2, ew, 0, TAU); mg.fill(); mg.restore();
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

      // ─── sprites (off-DOM) ───
      function mkGlow(c0, c1, c2, c3) {
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, c0); gr.addColorStop(0.2, c1); gr.addColorStop(0.5, c2); gr.addColorStop(1, c3);
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
      }
      function mkFlower(col) {
        var c = document.createElement('canvas'); c.width = c.height = 112;
        var g = c.getContext('2d'); g.translate(56, 56); g.scale(1, 0.84);
        var lt = mixHex(col, '#FFFFFF', 0.72), dk = mixHex(col, '#1A0A2A', 0.4);
        g.lineJoin = 'round';
        for (var k = 0; k < 5; k++) {
          g.save(); g.rotate(-Math.PI / 2 + k * TAU / 5);
          var pg = g.createLinearGradient(0, 0, 47, 0);
          pg.addColorStop(0, '#FFFFFF'); pg.addColorStop(0.32, lt); pg.addColorStop(1, col);
          g.beginPath(); g.moveTo(3, 0);
          g.bezierCurveTo(9, -17, 33, -25, 45, -11);
          g.quadraticCurveTo(48, -4, 41, 0);
          g.quadraticCurveTo(48, 4, 45, 11);
          g.bezierCurveTo(33, 25, 9, 17, 3, 0); g.closePath();
          g.fillStyle = pg; g.fill();
          g.strokeStyle = hexA(dk, 0.75); g.lineWidth = 2.6; g.stroke();
          g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2;
          g.beginPath(); g.moveTo(10, 0); g.quadraticCurveTo(20, -2, 28, -1); g.stroke();
          g.restore();
        }
        var cg = g.createRadialGradient(-3, -3, 1, 0, 0, 12);
        cg.addColorStop(0, '#FFFCE4'); cg.addColorStop(0.55, '#FFD964'); cg.addColorStop(1, '#F0A232');
        g.fillStyle = cg; g.beginPath(); g.arc(0, 0, 12, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(170,95,20,.75)'; g.lineWidth = 2; g.stroke();
        g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(-4, -4, 3.4, 0, TAU); g.fill();
        return c;
      }
      var glowF = FCOL.map(function (c) { return mkGlow('rgba(255,255,255,1)', hexA(mixHex(c, '#FFFFFF', 0.4), 0.75), hexA(c, 0.22), hexA(c, 0)); });
      var flowerSpr = FCOL.map(mkFlower);
      var bfGlow = mkGlow('rgba(255,255,255,1)', hexA(mixHex(glow, '#FFFFFF', 0.5), 0.8), hexA(glow, 0.26), hexA(glow, 0));
      var flyGlow = mkGlow('rgba(250,255,220,1)', 'rgba(220,255,140,.75)', 'rgba(170,240,90,.2)', 'rgba(170,240,90,0)');
      var pinkGlow = mkGlow('rgba(255,250,252,1)', hexA(mixHex(pink, '#FFFFFF', 0.5), 0.8), hexA(pink, 0.26), hexA(pink, 0));
      var streak = (function () {
        var c = document.createElement('canvas'); c.width = 32; c.height = 128;
        var g = c.getContext('2d'), lg = g.createLinearGradient(0, 128, 0, 0);
        lg.addColorStop(0, 'rgba(255,255,255,1)'); lg.addColorStop(0.25, hexA(mixHex(glow, '#FFFFFF', 0.5), 0.55)); lg.addColorStop(1, hexA(glow, 0));
        g.fillStyle = lg; g.fillRect(0, 0, 32, 128);
        g.globalCompositeOperation = 'destination-in';
        var hg = g.createLinearGradient(0, 0, 32, 0);
        hg.addColorStop(0, 'rgba(0,0,0,0)'); hg.addColorStop(0.5, 'rgba(0,0,0,1)'); hg.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = hg; g.fillRect(0, 0, 32, 128);
        return c;
      })();
      var mushGlow = [mkGlow(hexA(mixHex(glow, '#FFFFFF', 0.5), 0.9), hexA(glow, 0.5), hexA(glow, 0.14), hexA(glow, 0)),
                      mkGlow(hexA(mixHex(primary, '#FFFFFF', 0.5), 0.9), hexA(primary, 0.5), hexA(primary, 0.14), hexA(primary, 0))];

      fit();
      window.addEventListener('resize', fit);

      // butterfly wing gradients live in the butterfly's unit frame, so they are made once
      var bfUp = ctx.createRadialGradient(0.15, -0.2, 0.02, 0.2, -0.25, 1.05);
      bfUp.addColorStop(0, '#FFFFFF'); bfUp.addColorStop(0.2, mixHex(glow, '#FFFFFF', 0.5)); bfUp.addColorStop(0.62, glow); bfUp.addColorStop(1, mixHex(glow, primary, 0.7));
      var bfLo = ctx.createRadialGradient(0.1, 0.15, 0.02, 0.15, 0.2, 0.85);
      bfLo.addColorStop(0, '#FFFFFF'); bfLo.addColorStop(0.25, mixHex(primary, '#FFFFFF', 0.45)); bfLo.addColorStop(1, primary);
      var bfLine = mixHex(primary, '#160626', 0.65);

      // ─── particles ───
      var twk = [];
      for (var si = 0; si < 30; si++)
        twk.push({ x: Math.random(), y: Math.random(), tw: rnd(0, TAU), rate: rnd(2, 4.5), size: rnd(0.8, 1.6), col: si % 3 === 0 ? glow : si % 4 === 0 ? accent : '#FFFFFF' });
      var flies = [], NFL = isSuper ? 22 : 14;
      for (var fi = 0; fi < NFL; fi++)
        flies.push({ x: (fi + rnd(0.1, 0.9)) / NFL, y: rnd(0, 1), ph: rnd(0, TAU), sp: rnd(0.6, 1.3), r: rnd(0.8, 1.3), dl: rnd(0, 0.25) });
      var petals = [];
      if (isSuper) for (var pi = 0; pi < 64; pi++)
        petals.push({ x: rnd(-0.03, 1.03), y: rnd(0, 1), t0: ms(T.petals[0] + rnd(0, T.petals[1] - T.petals[0])), vy: rnd(0.28, 0.5), amp: rnd(0.08, 0.2),
                      fr: rnd(1.5, 3), ph: rnd(0, TAU), rot: rnd(0, TAU), vr: rnd(-3, 3), sz: rnd(0.045, 0.075), heart: pi % 4 === 0,
                      col: ['#FFB5D3', '#FFD8E8', mixHex(primary, '#FFFFFF', 0.45), '#FFFFFF', pink, mixHex(accent, '#FFFFFF', 0.4)][pi % 6] });
      var hearts = [];
      for (var hi = 0; hi < 3; hi++) hearts.push({ dx: (hi - 1) * 0.22, dl: hi * 130, sp: rnd(0.8, 1.1), ph: rnd(0, TAU) });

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
      // a tapered limb segment (same winding as arc(), so overlapping pieces never cancel out)
      function capsule(ax, ay, ar, bx, by, br) {
        var dx = bx - ax, dy = by - ay, d = Math.sqrt(dx * dx + dy * dy) || 1e-6, nx = -dy / d, ny = dx / d;
        ctx.moveTo(ax - nx * ar, ay - ny * ar); ctx.lineTo(bx - nx * br, by - ny * br);
        ctx.lineTo(bx + nx * br, by + ny * br); ctx.lineTo(ax + nx * ar, ay + ny * ar); ctx.closePath();
        circ(ax, ay, ar); circ(bx, by, br);
      }

      // body roll/bob about the body centre
      var cR = 1, sR = 0, cBob = 0, BCX = 0, BCY = -0.9, BT_ = [0, 0];
      function BT(x, y) { var dx = x - BCX, dy = y - BCY; BT_[0] = BCX + dx * cR - dy * sR; BT_[1] = BCY + dx * sR + dy * cR + cBob; return BT_; }
      function ik(hx, hy, fx, fy, a, b, front, wob) {
        var dx = fx - hx, dy = fy - hy, d = Math.sqrt(dx * dx + dy * dy), dd = Math.min(d, (a + b) * 0.999);
        var al = Math.acos(Math.max(-1, Math.min(1, (a * a + dd * dd - b * b) / (2 * a * dd || 1e-6))));
        var ang = Math.atan2(dy, dx) + (front ? -al : al);
        return [hx + Math.cos(ang) * a + wob, hy + Math.sin(ang) * a];
      }
      function legPath(Lg, g) {
        capsule(Lg[0], Lg[1], Lg[2] + g, Lg[3], Lg[4], Lg[5] + g);
        capsule(Lg[3], Lg[4], Lg[5] + g, Lg[6], Lg[7], Lg[8] + g);
        circ(Lg[3], Lg[4], Lg[5] * 1.22 + g);
      }
      function hoof(Lg, lift, C) {
        var th = Math.atan2(Lg[6] - Lg[3], Lg[7] - Lg[4]) * clamp01(lift / 0.03);
        ctx.save(); ctx.translate(Lg[6], Lg[7]); ctx.rotate(-th);
        ctx.beginPath(); ctx.moveTo(-0.033, -0.006); ctx.lineTo(0.035, -0.006);
        ctx.quadraticCurveTo(0.052, 0.04, 0.048, FET); ctx.lineTo(-0.04, FET);
        ctx.quadraticCurveTo(-0.046, 0.026, -0.033, -0.006); ctx.closePath();
        ctx.fillStyle = C.hoof; ctx.fill(); ctx.lineWidth = 0.018; ctx.strokeStyle = C.line; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fillRect(-0.02, 0.008, 0.014, 0.03);
        ctx.restore();
      }
      function ear(x, y, ang, len, wid, fill, inner, line) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
        ctx.beginPath(); ctx.moveTo(0, -wid * 0.42);
        ctx.bezierCurveTo(len * 0.35, -wid * 1.25, len * 0.92, -wid * 0.7, len, 0);
        ctx.bezierCurveTo(len * 0.92, wid * 0.7, len * 0.35, wid * 1.25, 0, wid * 0.42); ctx.closePath();
        ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 0.026; ctx.strokeStyle = line; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(len * 0.12, 0);
        ctx.bezierCurveTo(len * 0.35, -wid * 0.78, len * 0.8, -wid * 0.42, len * 0.86, 0);
        ctx.bezierCurveTo(len * 0.8, wid * 0.42, len * 0.35, wid * 0.78, len * 0.12, 0);
        var ig = ctx.createLinearGradient(0, 0, len, 0);
        ig.addColorStop(0, mixHex(inner, '#B05A6A', 0.25)); ig.addColorStop(1, inner);
        ctx.fillStyle = ig; ctx.fill();
        ctx.restore();
      }
      function headPath(g) {
        circ(0, 0, 0.3 + g);
        ell(0.05, 0.1, 0.27 + g, 0.2 + g, 0);
        ell(0.2, 0.15, 0.16 + g, 0.12 + g, -0.1);
      }
      // E: { mode 0 open / 1 closed / 2 happy, open 0..1, lx, ly (unit look vector, head frame) }
      function eye(ex, ey, rx, ry, side, E, C, nl) {
        var i;
        ctx.lineCap = 'round'; ctx.strokeStyle = C.lash;
        if (E.mode === 2 || (E.mode === 0 && E.open < 0.14)) {
          var hap = E.mode === 2, ay = hap ? ey + ry * 0.35 : ey - ry * 0.3;
          ctx.lineWidth = 0.032;
          ctx.beginPath();
          if (hap) ctx.arc(ex, ay, rx * 0.95, Math.PI + 0.5, TAU - 0.5); else ctx.arc(ex, ay, rx * 0.95, 0.45, Math.PI - 0.45);
          ctx.stroke();
          var oa = hap ? (side < 0 ? Math.PI + 0.5 : TAU - 0.5) : (side < 0 ? Math.PI - 0.45 : 0.45);
          var ox = ex + Math.cos(oa) * rx * 0.95, oy = ay + Math.sin(oa) * rx * 0.95;
          ctx.lineWidth = 0.02;
          ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + side * 0.045, oy + (hap ? -0.03 : 0.025));
          ctx.moveTo(ox, oy); ctx.lineTo(ox + side * 0.052, oy + (hap ? 0.004 : -0.004)); ctx.stroke();
          return;
        }
        var o = Math.min(1, E.open), ryo = ry * o, cy = ey + ry * (1 - o) * 0.45;
        ctx.save();
        ctx.beginPath(); ctx.ellipse(ex, cy, rx, ryo, 0, 0, TAU); ctx.clip();
        ctx.fillStyle = '#FFFDF8'; ctx.fillRect(ex - rx, cy - ryo, rx * 2, ryo * 2);
        var ir = ry * 0.8, ix = ex + E.lx * rx * 0.32, iy = ey + 0.012 + E.ly * ry * 0.24;
        var ig = ctx.createRadialGradient(ix, iy + ir * 0.35, ir * 0.05, ix, iy, ir);
        ig.addColorStop(0, '#9A6236'); ig.addColorStop(0.5, '#55280E'); ig.addColorStop(1, '#1E0A03');
        ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(ix, iy, ir, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(214,150,90,.45)'; ctx.beginPath(); ctx.ellipse(ix, iy + ir * 0.55, ir * 0.62, ir * 0.3, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#120501'; ctx.beginPath(); ctx.arc(ix, iy + ir * 0.04, ir * 0.48, 0, TAU); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(ix - ir * 0.34, iy - ir * 0.4, ir * 0.36, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(ix + ir * 0.36, iy + ir * 0.34, ir * 0.15, 0, TAU); ctx.fill();
        sparkPath(ctx, ix + ir * 0.4, iy - ir * 0.52, ir * 0.22); ctx.fill();
        ctx.fillStyle = 'rgba(70,30,10,.18)'; ctx.beginPath(); ctx.ellipse(ex, cy - ryo, rx * 1.1, ryo * 0.42, 0, 0, TAU); ctx.fill();
        ctx.restore();
        ctx.lineWidth = 0.03;
        ctx.beginPath(); ctx.ellipse(ex, cy, rx, ryo, 0, Math.PI * 1.03, Math.PI * 1.97); ctx.stroke();
        ctx.strokeStyle = hexA(C.line, 0.4); ctx.lineWidth = 0.013;
        ctx.beginPath(); ctx.ellipse(ex, cy, rx, ryo, 0, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke();
        ctx.strokeStyle = C.lash; ctx.lineWidth = 0.019;
        for (i = 0; i < nl; i++) {
          var la = side < 0 ? Math.PI + 0.16 + i * 0.34 : TAU - 0.16 - i * 0.34;
          var lx0 = ex + Math.cos(la) * rx, ly0 = cy + Math.sin(la) * ryo;
          var dx = Math.cos(la) + side * 0.5, dy = Math.sin(la) - 0.6, dl = Math.sqrt(dx * dx + dy * dy);
          var len = 0.06 - i * 0.011;
          dx /= dl; dy /= dl;
          ctx.beginPath(); ctx.moveTo(lx0, ly0);
          ctx.quadraticCurveTo(lx0 + dx * len * 0.6, ly0 + dy * len * 0.6, lx0 + dx * len + side * 0.012, ly0 + dy * len - 0.012);
          ctx.stroke();
        }
      }

      // ─── one deer (fawn or mother) ───
      var LG = [[], [], [], []];
      function drawDeer(D) {
        var P = D.P, C = D.C, i, b, LW = 0.026;
        cR = Math.cos(D.roll); sR = Math.sin(D.roll); cBob = D.bob; BCX = P.body[0]; BCY = P.body[1];
        headXf(D);
        ctx.save();
        ctx.translate(D.x, D.y); ctx.scale(D.dir * D.sc, D.sc);
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.globalAlpha = D.alpha;
        // soft shadow on the moss
        ctx.fillStyle = 'rgba(0,0,0,.32)'; ctx.beginPath(); ctx.ellipse(-0.04, 0.005, 0.58, 0.055, 0, 0, TAU); ctx.fill();
        for (i = 0; i < 4; i++) {
          var L = P.legs[i], hp = BT(L.hx, L.hy), hx0 = hp[0], hy0 = hp[1], f = D.feet[i];
          var kn = ik(hx0, hy0, f[0], f[1], L.a, L.b, L.front, D.wob[i]);
          var Lg = LG[i];
          Lg[0] = hx0; Lg[1] = hy0; Lg[2] = P.lw[0]; Lg[3] = kn[0]; Lg[4] = kn[1]; Lg[5] = P.lw[1]; Lg[6] = f[0]; Lg[7] = f[1]; Lg[8] = P.lw[2];
        }
        // far legs (a shade darker)
        ctx.fillStyle = C.line; ctx.beginPath(); legPath(LG[1], LW); legPath(LG[3], LW); ctx.fill();
        ctx.fillStyle = C.far; ctx.beginPath(); legPath(LG[1], 0); legPath(LG[3], 0); ctx.fill();
        hoof(LG[1], D.feet[1][2], C); hoof(LG[3], D.feet[3][2], C);
        // tail (white fluff underneath)
        b = BT(P.tail[0], P.tail[1]);
        ctx.save(); ctx.translate(b[0], b[1]); ctx.rotate(D.tail + D.roll);
        ctx.beginPath(); ctx.moveTo(0.04, 0.03);
        ctx.bezierCurveTo(-0.06, 0.02, -0.12, -0.07, -0.08, -0.16);
        ctx.bezierCurveTo(-0.02, -0.13, 0.05, -0.06, 0.04, 0.03); ctx.closePath();
        ctx.fillStyle = C.coat; ctx.fill(); ctx.lineWidth = LW; ctx.strokeStyle = C.line; ctx.stroke();
        ctx.fillStyle = C.cream; ctx.beginPath(); ctx.ellipse(-0.035, -0.045, 0.022, 0.055, 0.55, 0, TAU); ctx.fill();
        ctx.restore();
        // ears (behind the head)
        var hs = P.hs;
        ctx.save(); ctx.translate(D.hox, D.hoy); ctx.rotate(D.ha); ctx.scale(hs, hs);
        ear(0.165, -0.21, -0.52 + D.earR, 0.4, 0.155, mixHex(C.coat, C.shade, 0.25), C.earIn, C.line);
        ear(-0.17, -0.18, -2.62 - D.earL, 0.42, 0.16, C.coat, C.earIn, C.line);
        ctx.restore();
        // the one-piece silhouette: outline pass, fill pass, then a clip for the shading
        var sil = function (g) {
          ctx.beginPath();
          var q = BT(P.body[0], P.body[1]); ell(q[0], q[1], P.body[2] + g, P.body[3] + g, D.roll);
          q = BT(P.chest[0], P.chest[1]); circ(q[0], q[1], P.chest[2] + g);
          q = BT(P.rump[0], P.rump[1]); circ(q[0], q[1], P.rump[2] + g);
          q = BT(P.belly[0], P.belly[1]); ell(q[0], q[1], P.belly[2] + g, P.belly[3] + g, D.roll);
          q = BT(P.legs[2].hx + 0.02, P.legs[2].hy - 0.02); circ(q[0], q[1], P.thigh + g);
          legPath(LG[0], g); legPath(LG[2], g);
          capsule(D.nbx, D.nby, P.nw[0] + g, D.ntx, D.nty, P.nw[1] + g);
          ctx.save(); ctx.translate(D.hox, D.hoy); ctx.rotate(D.ha); ctx.scale(hs, hs); headPath(g / hs); ctx.restore();
        };
        ctx.fillStyle = C.line; sil(LW); ctx.fill();
        var gr = ctx.createLinearGradient(0, D.hoy - 0.3, 0, 0);
        gr.addColorStop(0, C.light); gr.addColorStop(0.25, C.coat); gr.addColorStop(0.62, C.coat); gr.addColorStop(0.86, C.shade); gr.addColorStop(1, mixHex(C.shade, C.cream, 0.25));
        ctx.fillStyle = gr; sil(0); ctx.fill();
        ctx.save(); ctx.clip();
        // body volume: lit back, cream belly, darker underside
        b = BT(P.body[0] + 0.05, P.body[1] - 0.12);
        var vg = ctx.createRadialGradient(b[0], b[1], 0.03, b[0], b[1] + 0.05, 0.55);
        vg.addColorStop(0, 'rgba(255,226,180,.32)'); vg.addColorStop(0.7, 'rgba(255,226,180,0)'); vg.addColorStop(1, 'rgba(255,226,180,0)');
        ctx.fillStyle = vg; ctx.beginPath(); circ(b[0], b[1] + 0.05, 0.55); ctx.fill();
        b = BT(P.body[0] + 0.02, P.body[1] + 0.2);
        ctx.fillStyle = hexA(C.cream, 0.85); ctx.beginPath(); ell(b[0], b[1], 0.33, 0.085, D.roll); ctx.fill();
        // pale throat
        var tx = lerp(D.nbx, D.ntx, 0.45), ty = lerp(D.nby, D.nty, 0.45), na = Math.atan2(D.nty - D.nby, D.ntx - D.nbx);
        ctx.fillStyle = hexA(C.cream, 0.7); ctx.beginPath();
        ell(tx + Math.cos(na + 1.5708) * 0.07, ty + Math.sin(na + 1.5708) * 0.07, 0.17, 0.055, na); ctx.fill();
        // fawn spots
        ctx.fillStyle = C.spot; ctx.beginPath();
        for (i = 0; i < P.spots.length; i++) { var sp = P.spots[i]; b = BT(sp[0], sp[1]); ell(b[0], b[1], sp[2] * 1.3, sp[2], D.roll - 0.08); }
        ctx.fill();
        // lighter lower legs
        var lgr = ctx.createLinearGradient(0, -0.4, 0, -0.06);
        lgr.addColorStop(0, hexA(C.cream, 0)); lgr.addColorStop(1, hexA(C.cream, 0.35));
        ctx.fillStyle = lgr; ctx.fillRect(-0.7, -0.4, 1.4, 0.36);
        // head: muzzle, eye rings, crown shine, warm glow from the butterfly
        ctx.save(); ctx.translate(D.hox, D.hoy); ctx.rotate(D.ha); ctx.scale(hs, hs);
        var mg = ctx.createRadialGradient(0.24, 0.12, 0.02, 0.2, 0.16, 0.18);
        mg.addColorStop(0, mixHex(C.cream, '#FFFFFF', 0.5)); mg.addColorStop(0.55, C.cream); mg.addColorStop(1, hexA(C.cream, 0.55));
        ctx.fillStyle = mg; ctx.beginPath(); ell(0.2, 0.16, 0.152, 0.108, -0.1); ctx.fill();
        ctx.fillStyle = hexA(C.cream, 0.42); ctx.beginPath();
        ell(EYE_L[0], EYE_L[1] + 0.006, EYE_L[2] + 0.032, EYE_L[3] + 0.03, 0); ell(EYE_R[0], EYE_R[1] + 0.006, EYE_R[2] + 0.028, EYE_R[3] + 0.028, 0); ctx.fill();
        ctx.fillStyle = 'rgba(255,240,215,.3)'; ctx.beginPath(); ell(-0.1, -0.2, 0.11, 0.045, -0.45); ctx.fill();
        if (D.faceGlow > 0) {
          ctx.globalCompositeOperation = 'lighter';
          var fgl = ctx.createRadialGradient(NOSE_TOP[0], NOSE_TOP[1] - 0.08, 0, NOSE_TOP[0], NOSE_TOP[1] - 0.08, 0.55);
          fgl.addColorStop(0, hexA(mixHex(glow, '#FFFFFF', 0.5), 0.22 * D.faceGlow)); fgl.addColorStop(1, hexA(glow, 0));
          ctx.fillStyle = fgl; ctx.fillRect(-0.4, -0.5, 1.0, 1.0);
          ctx.globalCompositeOperation = 'source-over';
        }
        ctx.restore();
        // soft moonlight on the side that faces the moon
        var mlx = (Lx.mx - D.x) / (D.dir * D.sc), mly = (Lx.my - D.y) / D.sc;
        var mdd = Math.sqrt(mlx * mlx + (mly + 1.2) * (mly + 1.2));
        var rl = ctx.createRadialGradient(mlx, mly, Math.max(0.01, mdd - 1.05), mlx, mly, mdd + 0.25);
        rl.addColorStop(0, 'rgba(255,246,222,.3)'); rl.addColorStop(1, 'rgba(255,246,222,0)');
        ctx.fillStyle = rl; ctx.fillRect(-1, -2.4, 2.2, 2.5);
        ctx.restore();   // clip

        // face details on top
        ctx.save(); ctx.translate(D.hox, D.hoy); ctx.rotate(D.ha); ctx.scale(hs, hs);
        // a soft little tuft of fur on top
        ctx.beginPath(); ctx.moveTo(-0.12, -0.265);
        ctx.quadraticCurveTo(-0.12, -0.35, -0.05, -0.335); ctx.quadraticCurveTo(-0.03, -0.39, 0.03, -0.35);
        ctx.quadraticCurveTo(0.09, -0.36, 0.09, -0.28); ctx.closePath();
        ctx.fillStyle = C.coat; ctx.fill(); ctx.lineWidth = 0.022; ctx.strokeStyle = C.line; ctx.stroke();
        ctx.fillStyle = 'rgba(255,235,200,.45)'; ctx.beginPath(); ell(-0.04, -0.33, 0.035, 0.014, -0.3); ctx.fill();
        ctx.fillStyle = D.blushC; ctx.beginPath(); ell(-0.175, 0.115, 0.068, 0.038, 0); ell(0.215, 0.075, 0.05, 0.03, -0.2); ctx.fill();
        eye(EYE_L[0], EYE_L[1], EYE_L[2], EYE_L[3], -1, D.eyeL, C, P.lashes);
        eye(EYE_R[0], EYE_R[1], EYE_R[2], EYE_R[3], 1, D.eyeR, C, P.lashes);
        // nose
        ctx.beginPath(); ctx.moveTo(0.245, 0.072);
        ctx.quadraticCurveTo(0.3, 0.04, 0.354, 0.07);
        ctx.quadraticCurveTo(0.358, 0.12, 0.3, 0.13);
        ctx.quadraticCurveTo(0.244, 0.12, 0.245, 0.072); ctx.closePath();
        ctx.fillStyle = C.nose; ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ell(0.282, 0.066, 0.024, 0.012, -0.15); ctx.fill();
        // mouth: a little "ω", or a big open smile
        ctx.strokeStyle = C.line; ctx.lineWidth = 0.02;
        var sm = D.smile;
        if (sm < 0.5) {
          ctx.beginPath(); ctx.moveTo(0.3, 0.13); ctx.lineTo(0.3, 0.152);
          ctx.moveTo(0.248, 0.162); ctx.quadraticCurveTo(0.274, 0.19 + sm * 0.03, 0.3, 0.152);
          ctx.quadraticCurveTo(0.326, 0.19 + sm * 0.03, 0.352, 0.16); ctx.stroke();
        } else {
          var d = (sm - 0.5) / 0.5;
          ctx.beginPath(); ctx.moveTo(0.3, 0.13); ctx.lineTo(0.3, 0.152); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0.236, 0.158);
          ctx.quadraticCurveTo(0.3, 0.17, 0.364, 0.152);
          ctx.quadraticCurveTo(0.35, 0.2 + 0.07 * d, 0.296, 0.205 + 0.06 * d);
          ctx.quadraticCurveTo(0.244, 0.2 + 0.05 * d, 0.236, 0.158); ctx.closePath();
          ctx.fillStyle = '#6A1E18'; ctx.fill();
          ctx.save(); ctx.clip();
          ctx.fillStyle = '#FF8A98'; ctx.beginPath(); ell(0.298, 0.215 + 0.05 * d, 0.045, 0.03, 0); ctx.fill();
          ctx.restore();
          ctx.stroke();
        }
        ctx.restore();
        // near hooves
        hoof(LG[0], D.feet[0][2], C); hoof(LG[2], D.feet[2][2], C);
        ctx.restore();
      }

      // ─── the glowing butterfly (unit frame: half-span = 1) ───
      function drawButterfly(x, y, sz, flap, rot, a, gA) {
        if (a <= 0) return;
        ctx.globalCompositeOperation = 'lighter';
        glowDot(bfGlow, x, y, sz * 3.2, gA * a);
        ctx.globalCompositeOperation = 'source-over';
        ctx.save(); ctx.globalAlpha = a;
        ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sz, sz);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        var fx = 0.16 + 0.84 * Math.abs(flap);
        for (var sd = -1; sd <= 1; sd += 2) {
          ctx.save(); ctx.scale(sd * fx, 1);
          ctx.beginPath(); ctx.moveTo(0.04, 0.05);
          ctx.bezierCurveTo(0.55, 0.02, 0.85, 0.55, 0.52, 0.8);
          ctx.bezierCurveTo(0.3, 0.95, 0.08, 0.52, 0.04, 0.14); ctx.closePath();
          ctx.fillStyle = bfLo; ctx.fill(); ctx.lineWidth = 0.07; ctx.strokeStyle = bfLine; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0.04, 0.03);
          ctx.bezierCurveTo(0.18, -0.78, 1.05, -1.02, 1.0, -0.42);
          ctx.bezierCurveTo(0.98, -0.04, 0.5, 0.12, 0.04, 0.09); ctx.closePath();
          ctx.fillStyle = bfUp; ctx.fill(); ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,.9)';
          ctx.beginPath(); circ(0.74, -0.56, 0.085); circ(0.87, -0.33, 0.06); circ(0.46, 0.58, 0.065); ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = '#2C1640';
        ctx.beginPath(); ell(0, 0.12, 0.085, 0.4, 0); circ(0, -0.33, 0.12); ctx.fill();
        ctx.strokeStyle = '#2C1640'; ctx.lineWidth = 0.05;
        ctx.beginPath(); ctx.moveTo(-0.04, -0.42); ctx.quadraticCurveTo(-0.12, -0.7, -0.3, -0.78);
        ctx.moveTo(0.04, -0.42); ctx.quadraticCurveTo(0.12, -0.7, 0.3, -0.78); ctx.stroke();
        ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); circ(-0.3, -0.78, 0.07); circ(0.3, -0.78, 0.07); ctx.fill();
        ctx.restore();
      }

      function drawFlower(F, t) {
        var q = (t - F.t0) / 560;
        if (q <= 0) return;
        var X = Lx.cx + F.ux * s, Y = Lx.gy + F.uy * s;
        var R = F.sz * s * (0.85 + 0.45 * clamp01((F.uy + 0.4) / 1.0));
        if (q < 0.75 && F.step) {   // a little ring of light where the hoof touched
          var pq = q / 0.75;
          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = hexA(mixHex(FCOL[F.c], '#FFFFFF', 0.4), 0.75 * (1 - pq)); ctx.lineWidth = Math.max(1, R * 0.16 * (1 - pq));
          ctx.beginPath(); ctx.ellipse(X, Y, R * (0.4 + 2.2 * easeOut(pq)), R * (0.12 + 0.6 * easeOut(pq)), 0, 0, TAU); ctx.stroke();
          ctx.globalCompositeOperation = 'source-over';
        }
        var qs = easeOut(q / 0.45), qb = clamp01((q - 0.15) / 0.85);
        var hh = R * 1.45 * qs, sway = Math.sin(t * 0.0021 + F.ph) * R * 0.15 * qs;
        var hx = X + sway, hy = Y - hh;
        ctx.strokeStyle = stemCol; ctx.lineWidth = Math.max(1, R * 0.14); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(X, Y); ctx.quadraticCurveTo(X - sway * 0.3, Y - hh * 0.55, hx, hy); ctx.stroke();
        ctx.fillStyle = leafCol; ctx.beginPath();
        ell(X - R * 0.24 * qs, Y - hh * 0.25, R * 0.27 * qs + 0.1, R * 0.1 * qs + 0.1, -0.45);
        ell(X + R * 0.24 * qs, Y - hh * 0.4, R * 0.25 * qs + 0.1, R * 0.09 * qs + 0.1, 0.45); ctx.fill();
        if (qb <= 0) return;
        var pulse = 0.85 + 0.15 * Math.sin(t * 0.004 + F.ph * 2);
        ctx.globalCompositeOperation = 'lighter';
        glowDot(glowF[F.c], hx, hy, R * (2.4 + 1.2 * Math.max(0, 1 - qb * 1.6)), (0.6 + 0.4 * Math.max(0, 1 - qb * 1.5)) * pulse * Math.min(1, qb * 3));
        ctx.globalCompositeOperation = 'source-over';
        var sc = easeOutBack(qb) * R / 47;
        if (sc > 0) {
          ctx.save(); ctx.translate(hx, hy); ctx.rotate((1 - easeOut(qb)) * -1.4 + sway / R * 0.4); ctx.scale(sc, sc);
          ctx.drawImage(flowerSpr[F.c], -56, -56);
          ctx.restore();
        }
        if (qb < 0.8) {
          var kq = qb / 0.8;
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = hexA(F.c % 2 ? '#FFFFFF' : accent, 1 - kq);
          for (var k = 0; k < 4; k++) {
            var ka = F.ph + k * TAU / 4, kr = R * (0.8 + 1.4 * easeOut(kq));
            sparkPath(ctx, hx + Math.cos(ka) * kr, hy + Math.sin(ka) * kr * 0.8, R * 0.3 * (1 - kq * 0.5)); ctx.fill();
          }
          ctx.globalCompositeOperation = 'source-over';
        }
      }

      function ringHalf(t, near) {     // super: the ring of light sweeping over the clearing
        var rq = prog(t, T.ring);
        if (rq <= 0 || rq >= 1) return;
        var R = Lx.rMax * easeOut(rq) * s, ox = Lx.cx + Lx.fu * s, oy = Lx.gy, a = 1 - rq * rq;
        var a0 = near ? 0 : Math.PI, a1 = near ? Math.PI : TAU;
        ctx.globalCompositeOperation = 'lighter';
        if (!near) {
          ctx.save(); ctx.translate(ox, oy); ctx.scale(R, R * 0.3);
          var lg = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
          lg.addColorStop(0, hexA(mixHex(glow, '#FFFFFF', 0.5), 0)); lg.addColorStop(0.75, hexA(mixHex(glow, '#FFFFFF', 0.4), 0.1 * a)); lg.addColorStop(1, hexA(accent, 0.22 * a));
          ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill();
          ctx.restore();
        }
        var lws = [0.24 * s, 0.08 * s, Math.max(1.2, 0.012 * s)], cols = [hexA(glow, 0.26 * a), hexA(accent, 0.45 * a), hexA('#FFFFFF', 0.75 * a)];
        for (var p = 0; p < 3; p++) {
          ctx.strokeStyle = cols[p]; ctx.lineWidth = lws[p];
          ctx.beginPath(); ctx.ellipse(ox, oy, R, R * 0.3, 0, a0, a1); ctx.stroke();
        }
        // a curtain of light rising off the ring as it sweeps outward
        for (var c2 = 0; c2 < 22; c2++) {
          var ca = a0 + (c2 + 0.5) / 22 * Math.PI, cw = 0.2 * s, chh = s * (0.38 + 0.18 * Math.sin(c2 * 1.9 + t * 0.006)) * (0.6 + 0.4 * a);
          ctx.globalAlpha = 0.5 * a;
          ctx.drawImage(streak, ox + Math.cos(ca) * R - cw / 2, oy + Math.sin(ca) * R * 0.3 - chh, cw, chh);
        }
        ctx.globalAlpha = 1;
        for (var k = 0; k < 14; k++) {
          var ka = a0 + (k + 0.5) / 14 * Math.PI, tw = 0.5 + 0.5 * Math.sin(t * 0.02 + k * 2.3);
          ctx.fillStyle = hexA(k % 3 ? '#FFFFFF' : accent, a * tw);
          sparkPath(ctx, ox + Math.cos(ka) * R, oy + Math.sin(ka) * R * 0.3 - 0.04 * s, 0.07 * s * (0.5 + tw)); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
      }

      // ─── per-deer animation state ───
      function mkDeer(P, C, dir) {
        return { P: P, C: C, dir: dir, x: 0, y: 0, sc: 1, roll: 0, bob: 0, nang: -1.2, hang: 0, alpha: 1,
                 feet: [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]], wob: [0, 0, 0, 0], tail: 0, earL: 0, earR: 0,
                 eyeL: { mode: 0, open: 1, lx: 0.6, ly: 0.1 }, eyeR: { mode: 0, open: 1, lx: 0.6, ly: 0.1 },
                 smile: 0.3, faceGlow: 0, blushC: C.blush };
      }
      var DF = mkDeer(FAWN, FAWN_C, 1), DM = mkDeer(MOM, MOM_C, -1);
      function earFlick(t, times, lag) {
        var v = 0;
        for (var i = 0; i < times.length; i++) {
          var q = (t - ms(times[i]) - lag) / 340;
          if (q > 0 && q < 1) v += 0.42 * Math.sin(q * Math.PI * 3) * (1 - q);
        }
        return v;
      }
      function blinkAt(t, at) { var q = (t - ms(at)) / 200; return q > 0 && q < 1 ? Math.abs(Math.cos(q * Math.PI)) : 1; }
      function lookAt(D, E, eyeP, wx, wy) {
        var lx = (wx - D.x) / (D.dir * D.sc), ly = (wy - D.y) / D.sc;
        var dx = lx - D.hox, dy = ly - D.hoy, ch = Math.cos(D.ha), sh = Math.sin(D.ha);
        var hx = (dx * ch + dy * sh) / D.P.hs - eyeP[0], hy = (-dx * sh + dy * ch) / D.P.hs - eyeP[1];
        var l = Math.sqrt(hx * hx + hy * hy) || 1;
        E.lx = hx / l; E.ly = hy / l;
      }
      function catm(p0, p1, p2, p3, u) {
        var u2 = u * u, u3 = u2 * u;
        return 0.5 * (2 * p1 + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u2 + (-p0 + 3 * p1 - 3 * p2 + p3) * u3);
      }
      var PX = [], PY = [], BP = [0, 0], NP = [0, 0], HP = [0, 0];
      function pathAt(u) {
        var n = PX.length - 1, f = clamp01(u) * n, i = Math.min(n - 1, Math.floor(f)), v = f - i;
        var a = Math.max(0, i - 1), d = Math.min(n, i + 2);
        BP[0] = catm(PX[a], PX[i], PX[i + 1], PX[d], v); BP[1] = catm(PY[a], PY[i], PY[i + 1], PY[d], v);
        return BP;
      }

      var raf = 0, killed = false, t0 = performance.now();
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280);
        cv.style.opacity = Math.min(clamp01(t / 220), gFade).toFixed(3);
        ctx.clearRect(0, 0, W, H);
        var i, k, q;

        // 1. sky, moon, far forest
        ctx.drawImage(back, 0, 0, W, H);
        for (i = 0; i < twk.length; i++) {
          var S0 = twk[i], sx = S0.x * W, sy = S0.y * (Lx.hor - 0.8 * s);
          if (sy < Lx.top + 8 && Math.abs(sx - Lx.cx) < Lx.tcol) continue;
          var kk = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t / 1000 * S0.rate + S0.tw));
          ctx.fillStyle = hexA(S0.col, 0.75 * kk);
          sparkPath(ctx, sx, sy, S0.size * 2.4 * unit + 0.6); ctx.fill();
        }
        ctx.globalAlpha = 0.9;
        ctx.drawImage(mist, -W * 0.3 + Math.sin(t * 0.00035) * W * 0.12, Lx.hor - 0.55 * s, W * 1.6, 0.7 * s);
        ctx.globalAlpha = 1;
        // 2. the clearing floor
        ctx.drawImage(mid, 0, 0, W, H);
        var ringQ = isSuper ? prog(t, T.ring) : 0, ringR = Lx.rMax ? Lx.rMax * easeOut(ringQ) : 0;
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < Lx.mush.length; i++) {
          var M = Lx.mush[i], boost = 0;
          if (ringQ > 0 && ringQ < 1) {
            var mdx = (M.x - Lx.cx) / s - Lx.fu, mdy = (M.y - Lx.gy) / s / 0.3;
            boost = clamp01(1 - Math.abs(Math.sqrt(mdx * mdx + mdy * mdy) - ringR) / 0.8) * 0.6;
          }
          glowDot(mushGlow[M.c], M.x, M.y, M.r * (1 + 0.3 * boost), 0.42 + 0.14 * Math.sin(t * 0.0023 + M.ph) + boost);
        }
        ctx.globalCompositeOperation = 'source-over';
        if (isSuper) ringHalf(t, false);
        for (i = 0; i < flowersB.length; i++) drawFlower(flowersB[i], t);

        // 3. the fawn's state
        var qW = prog(t, T.walk), trav = FD * walkEase(qW), ph = trav / FST;
        var stl = smooth(prog(t, T.settle)), wk = 1 - stl;
        gait(FAWN, trav, FST, stl, DF.feet);
        var sT = (t - ms(T.settle[0])) / 1000, sw = sT > 0 ? Math.exp(-3.2 * sT) * Math.sin(TAU * 2.2 * sT) : 0;
        DF.x = Lx.cx + (Lx.fStart + trav) * s; DF.y = Lx.gy; DF.sc = s;
        DF.roll = 0.035 * Math.sin(ph * TAU) * wk + 0.05 * sw;
        DF.bob = -0.028 * Math.abs(Math.sin(ph * TAU * 2)) * wk + 0.012 * sw + 0.006 * Math.sin(t * 0.004) * stl;
        for (i = 0; i < 4; i++) DF.wob[i] = 0.032 * Math.sin(ph * TAU * 1.5 + i * 1.9) * wk + 0.04 * sw * (i % 2 ? 1 : -1);
        var ql = easeInOut(prog(t, T.look));
        var nang = lerp(-1.2 + 0.04 * Math.sin(ph * TAU * 2) * wk, -1.34, ql);
        var hang = lerp(0.1 + 0.07 * Math.sin(ph * TAU * 2 + 0.8) * wk, -0.32, ql);
        var tLand = ms(T.cross[0]), sinceL = t - tLand;
        var qd = easeOut(prog(t, [T.cross[0], T.cross[0] + 0.05]));
        hang = lerp(hang, -0.04, qd); nang = lerp(nang, -1.27, qd);
        var qsm = prog(t, [T.smile, T.smile + 0.09]);
        hang += 0.09 * easeOutBack(qsm) - 0.03 * Math.sin(t * 0.003) * qsm;
        if (isSuper) {
          var qr = easeInOut(prog(t, T.reach));
          nang = lerp(nang, F_REACH.nang, qr); hang = lerp(hang, F_REACH.hang, qr);
        }
        DF.nang = nang; DF.hang = hang;
        DF.earR = earFlick(t, T.ears, 0) + 0.1 * Math.sin(ph * TAU * 2) * wk + 0.04 * Math.sin(t * 0.002);
        DF.earL = earFlick(t, T.ears, 70) + 0.1 * Math.sin(ph * TAU * 2 + 0.5) * wk + 0.04 * Math.sin(t * 0.0023 + 1);
        DF.tail = -0.1 + 0.25 * Math.sin(ph * TAU * 2) * wk + (t > ms(T.smile) ? 0.3 * Math.sin(t * 0.03) * Math.exp(-(t - ms(T.smile)) / 900) : 0);
        DF.smile = t > ms(T.smile) ? 0.3 + 0.7 * clamp01(easeOutBack(qsm)) : 0.3;
        if (isSuper && t > ms(T.reach[0])) DF.smile = lerp(DF.smile, 0.45, clamp01(prog(t, T.reach) * 3));   // closed smile for the nose-boop
        DF.alpha = 1;
        headXf(DF);

        // 4. the butterfly
        var bfx = 0, bfy = 0, bfA = 0, bfFlap = 0, bfRot = 0, bsz = 0.165 * s, flying = false, bfu = 0;
        if (t >= ms(T.fly[0])) {
          headWorld(DF, NOSE_TOP[0], NOSE_TOP[1], NP);
          var landX = NP[0] + 0.01 * s, landY = NP[1] - bsz * 0.6;
          var bq = prog(t, T.fly);
          if (bq < 1) {
            flying = true;
            var minY = Lx.top + 0.5 * s;
            PX.length = 0; PY.length = 0;
            PX.push(Lx.mx + Lx.mr * 0.25); PY.push(Math.max(minY, Lx.my - Lx.mr * 0.15));
            PX.push(landX + 0.95 * s); PY.push(Math.max(minY, landY - 1.05 * s));
            PX.push(landX + 0.2 * s); PY.push(Math.max(minY, landY - 0.95 * s));
            PX.push(landX + 0.62 * s); PY.push(Math.max(minY, landY - 0.5 * s));
            PX.push(landX + 0.25 * s); PY.push(Math.max(minY, landY - 0.28 * s));
            PX.push(landX); PY.push(landY);
            bfu = 1 - Math.pow(1 - bq, 1.7);
            pathAt(bfu);
            bfx = BP[0]; bfy = BP[1] + Math.sin(bq * TAU * 5) * 0.05 * s * (1 - bq);
            bfA = clamp01(bq / 0.1);
            bfFlap = Math.sin(t * 0.05);
            pathAt(Math.min(1, bfu + 0.01));
            bfRot = Math.max(-0.5, Math.min(0.5, (BP[0] - bfx) / s * 6)) * (1 - bq);
          } else {
            bfx = landX; bfy = landY; bfA = 1;
            bfFlap = 0.2 + 0.5 * Math.abs(Math.sin(sinceL * 0.0055));
            bfRot = DF.ha * 0.6 + 0.22;
            if (isSuper) {      // hop up onto her head like a hair-clip
              headWorld(DF, HEAD_TOP[0] + 0.05, HEAD_TOP[1], HP);
              var topX = HP[0], topY = HP[1] - bsz * 0.7, hq = prog(t, T.hop);
              if (hq >= 1) { bfx = topX; bfy = topY; bfRot = DF.ha * 0.7; bfFlap = 0.3 + 0.5 * Math.abs(Math.sin(t * 0.005)); }
              else if (hq > 0) {
                flying = true;
                PX.length = 0; PY.length = 0;
                PX.push(landX); PY.push(landY);
                PX.push(landX + 0.35 * s); PY.push(landY - 0.5 * s);
                PX.push(topX + 0.3 * s); PY.push(topY - 0.55 * s);
                PX.push(topX); PY.push(topY);
                bfu = easeInOut(hq); pathAt(bfu);
                bfx = BP[0]; bfy = BP[1]; bfFlap = Math.sin(t * 0.05); bfRot = 0.2 * Math.sin(hq * TAU);
              }
            }
          }
        }
        // eyes: follow the butterfly, cross-eyed when it lands, then a happy squint
        var E0 = DF.eyeL, E1 = DF.eyeR, open = blinkAt(t, T.blink);
        E0.mode = E1.mode = 0; E0.open = E1.open = open;
        if (bfA > 0 && t < tLand) { lookAt(DF, E0, EYE_L, bfx, bfy); lookAt(DF, E1, EYE_R, bfx, bfy); }
        else if (t < ms(T.look[0])) { E0.lx = E1.lx = 0.75; E0.ly = E1.ly = 0.15; }
        else if (t >= tLand && t < ms(T.happy[0])) { E0.lx = 0.72; E0.ly = 0.6; E1.lx = -0.62; E1.ly = 0.62; }
        else { E0.lx = E1.lx = 0.7; E0.ly = E1.ly = isSuper && t > ms(T.happy[1]) ? -0.35 : 0.1; }
        if ((t > ms(T.happy[0]) && t < ms(T.happy[1])) || (isSuper && t > ms(T.happy2[0]))) E0.mode = E1.mode = 2;
        DF.faceGlow = t >= tLand ? (0.7 + 0.3 * Math.sin(t * 0.006)) * (isSuper ? 1 - prog(t, T.hop) * 0.7 : 1) * clamp01(sinceL / 200) : 0;
        DF.blushC = t > ms(T.smile) ? 'rgba(255,95,135,.7)' : FAWN_C.blush;

        // 5. super: the mother walks in, bows, and they touch noses
        var drawMom = isSuper && t >= ms(T.mom[0]);
        if (drawMom) {
          var qM = prog(t, T.mom), travM = MD * walkEase(qM), phM = travM / MST, stlM = smooth(prog(t, T.momSettle)), wkM = 1 - stlM;
          gait(MOM, travM, MST, stlM, DM.feet);
          DM.x = Lx.cx + (Lx.mStart - travM) * s; DM.y = Lx.gy; DM.sc = s * MOM.k;
          DM.roll = 0.018 * Math.sin(phM * TAU) * wkM;
          DM.bob = -0.02 * Math.abs(Math.sin(phM * TAU * 2)) * wkM + 0.004 * Math.sin(t * 0.0035) * stlM;
          for (i = 0; i < 4; i++) DM.wob[i] = 0;
          var qb2 = easeInOut(prog(t, T.bow));
          DM.nang = lerp(M_UP + 0.03 * Math.sin(phM * TAU * 2) * wkM, TOUCH.bow, qb2);
          DM.hang = momHeadAng(DM.nang) + 0.04 * Math.sin(phM * TAU * 2 + 0.6) * wkM;
          DM.earR = earFlick(t, [0.66, 0.8], 0) + 0.08 * Math.sin(phM * TAU * 2) * wkM;
          DM.earL = earFlick(t, [0.66, 0.8], 60) + 0.08 * Math.sin(phM * TAU * 2 + 0.5) * wkM;
          DM.tail = -0.1 + 0.18 * Math.sin(t * 0.012);
          DM.alpha = clamp01(qM / 0.08 + 0.4);
          var EM0 = DM.eyeL, EM1 = DM.eyeR;
          EM0.mode = EM1.mode = t > ms(T.touch) + 60 ? 2 : 0; EM0.open = EM1.open = 0.82 * blinkAt(t, 0.6);
          EM0.lx = EM1.lx = 0.8; EM0.ly = EM1.ly = 0.35;
          DM.smile = t > ms(T.touch) ? 0.3 + 0.15 * clamp01((t - ms(T.touch)) / 300) : 0.3;
          DM.blushC = t > ms(T.touch) ? 'rgba(255,95,135,.6)' : MOM_C.blush;
          drawDeer(DM);
          if (t < ms(T.touch)) { E0.lx = E1.lx = 0.85; E0.ly = E1.ly = qr > 0 ? -0.3 : 0.05; }
        }
        // 6. the fawn
        drawDeer(DF);
        for (i = 0; i < flowersF.length; i++) drawFlower(flowersF[i], t);
        if (isSuper) ringHalf(t, true);

        // 7. butterfly (+ a sparkly trail while it flies)
        if (bfA > 0) {
          if (flying) {
            ctx.globalCompositeOperation = 'lighter';
            for (k = 1; k <= 7; k++) {
              var tu = bfu - k * 0.018;
              if (tu <= 0) break;
              pathAt(tu);
              glowDot(bfGlow, BP[0], BP[1] + bsz * 0.3, bsz * (0.55 - k * 0.05), 0.55 * (1 - k / 8) * bfA);
              if (k % 2) { ctx.fillStyle = hexA(k % 4 === 1 ? '#FFFFFF' : accent, 0.8 * (1 - k / 8) * bfA); sparkPath(ctx, BP[0] + Math.sin(k * 2.7 + t * 0.01) * bsz * 0.3, BP[1] + bsz * 0.4, bsz * 0.22); ctx.fill(); }
            }
            ctx.globalCompositeOperation = 'source-over';
          }
          drawButterfly(bfx, bfy, bsz, bfFlap, bfRot, bfA, flying ? 0.8 : 0.26 + 0.08 * Math.sin(t * 0.006));
        }

        // 8. framing trunks, root mushrooms, ferns
        ctx.drawImage(fore, 0, 0, W, H);
        ctx.globalCompositeOperation = 'lighter';
        // fireflies drifting over the clearing
        for (i = 0; i < flies.length; i++) {
          var Fl = flies[i], fa = clamp01((t / dur - Fl.dl) * 5);
          if (fa <= 0) continue;
          var fy0 = Math.max(Lx.top + 0.35 * s, Lx.hor - 1.5 * s + Fl.y * 1.9 * s);
          var fxp = Fl.x * W + Math.sin(t * 0.0007 * Fl.sp + Fl.ph) * 0.06 * W;
          var fyp = fy0 + Math.sin(t * 0.0012 * Fl.sp + Fl.ph * 1.7) * 0.1 * s;
          var fb = (0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * 0.0042 * Fl.sp + Fl.ph * 3), 2)) * fa;
          glowDot(flyGlow, fxp, fyp, 11 * Fl.r * unit + 4, 0.75 * fb);
          ctx.fillStyle = hexA('#FBFFD8', fb); ctx.beginPath(); ctx.arc(fxp, fyp, 1.5 * unit + 0.6, 0, TAU); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';

        // 9. the landing: sparkles + little hearts above her head
        if (sinceL > 0 && sinceL < 900) {
          var lq = sinceL / 900;
          ctx.globalCompositeOperation = 'lighter';
          glowDot(bfGlow, NP[0], NP[1] - 0.06 * s, s * (0.25 + 0.4 * easeOut(lq)), 0.8 * (1 - lq));
          for (k = 0; k < 9; k++) {
            var la = -Math.PI / 2 + (k - 4) * 0.36, lr = s * (0.12 + 0.42 * easeOut(lq));
            ctx.fillStyle = hexA(k % 3 === 0 ? accent : k % 3 === 1 ? '#FFFFFF' : glow, 1 - lq);
            sparkPath(ctx, NP[0] + Math.cos(la) * lr, NP[1] - 0.06 * s + Math.sin(la) * lr, s * 0.05 * (1 - lq * 0.5)); ctx.fill();
          }
          ctx.globalCompositeOperation = 'source-over';
        }
        var tSm = ms(T.smile) + 80;
        if (t > tSm) {
          headWorld(DF, HEAD_TOP[0], HEAD_TOP[1], HP);
          for (k = 0; k < hearts.length; k++) {
            var Hh = hearts[k], hq2 = (t - tSm - Hh.dl) / (isSuper ? 1100 : 900);
            if (hq2 <= 0 || hq2 >= 1) continue;
            var hxp = HP[0] + (Hh.dx + Math.sin(hq2 * 5 + Hh.ph) * 0.06) * s, hyp = HP[1] - (0.1 + 0.38 * easeOut(hq2) * Hh.sp) * s;
            var ha = Math.min(1, hq2 * 5) * (1 - hq2);
            ctx.globalCompositeOperation = 'lighter'; glowDot(pinkGlow, hxp, hyp, 0.14 * s, 0.6 * ha); ctx.globalCompositeOperation = 'source-over';
            ctx.globalAlpha = ha; ctx.fillStyle = k % 2 ? '#FF8DB9' : pink;
            heartShape(ctx, hxp, hyp, 0.085 * s * easeOutBack(Math.min(1, hq2 * 3))); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.arc(hxp - 0.022 * s, hyp - 0.02 * s, 0.012 * s, 0, TAU); ctx.fill();
            ctx.globalAlpha = 1;
          }
        }

        // 10. super: the nose-touch heart in front of the moon, then drifting petals
        if (isSuper) {
          var tT = ms(T.touch), sinceT = t - tT;
          if (sinceT > 0) {
            headWorld(DF, NOSE_TIP[0], NOSE_TIP[1], NP);
            var tx0 = NP[0], ty0 = NP[1], hx3 = tx0 - 0.1 * s;
            ctx.globalCompositeOperation = 'lighter';
            var fq = clamp01(sinceT / 600);
            if (fq < 1) {
              glowDot(pinkGlow, tx0, ty0, s * (0.15 + 0.55 * easeOut(fq)), 0.55 * (1 - fq) * (1 - fq));
              ctx.strokeStyle = hexA(mixHex(pink, '#FFFFFF', 0.5), 0.8 * (1 - fq) * (1 - fq)); ctx.lineWidth = Math.max(1.2, 0.025 * s * (1 - fq));
              ctx.beginPath(); ctx.arc(tx0, ty0, s * (0.08 + 0.5 * easeOut(fq)), 0, TAU); ctx.stroke();
              for (k = 0; k < 10; k++) {
                var ka2 = k / 10 * TAU, kr2 = s * (0.1 + 0.55 * easeOut(fq));
                ctx.fillStyle = hexA(k % 2 ? '#FFFFFF' : accent, 1 - fq);
                sparkPath(ctx, tx0 + Math.cos(ka2) * kr2, ty0 + Math.sin(ka2) * kr2, s * 0.05 * (1 - fq * 0.5)); ctx.fill();
              }
            }
            var hq3 = clamp01(sinceT / 520), hy3 = ty0 - (0.2 + 0.72 * easeOut(clamp01(sinceT / 1000))) * s;
            var beat = 1 + 0.08 * Math.pow(Math.max(0, Math.sin(sinceT * 0.009)), 6);
            var hr3 = 0.21 * s * easeOutBack(hq3) * beat;
            glowDot(pinkGlow, hx3, hy3, hr3 * 2.0, 0.45 * hq3);
            for (k = 0; k < 6; k++) {          // a few glints circling the heart
              var ga = sinceT * 0.0022 + k * TAU / 6, gr2 = hr3 * 1.55;
              ctx.fillStyle = hexA(k % 2 ? '#FFFFFF' : accent, 0.85 * hq3 * (0.5 + 0.5 * Math.sin(sinceT * 0.012 + k * 2)));
              sparkPath(ctx, hx3 + Math.cos(ga) * gr2, hy3 + Math.sin(ga) * gr2 * 0.8, hr3 * 0.22); ctx.fill();
            }
            ctx.globalCompositeOperation = 'source-over';
            if (hr3 > 0) {
              var hgr = ctx.createRadialGradient(hx3 - hr3 * 0.35, hy3 - hr3 * 0.4, hr3 * 0.05, hx3, hy3, hr3 * 1.2);
              hgr.addColorStop(0, '#FFFFFF'); hgr.addColorStop(0.3, mixHex(pink, '#FFFFFF', 0.4)); hgr.addColorStop(1, mixHex(pink, '#D81B6A', 0.35));
              heartShape(ctx, hx3, hy3, hr3); ctx.fillStyle = hgr; ctx.fill();
              ctx.lineWidth = Math.max(1.2, hr3 * 0.1); ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.stroke();
            }
          }
          for (i = 0; i < petals.length; i++) {
            var Pt = petals[i], pt = (t - Pt.t0) / 1000;
            if (pt <= 0) continue;
            var py0 = Lx.top + 0.12 * s + Pt.y * (Lx.gy - 0.6 * s - Lx.top);
            var ppy = py0 + Pt.vy * s * pt + 0.15 * s * pt * pt;
            var ppx = Pt.x * W + Math.sin(pt * Pt.fr + Pt.ph) * Pt.amp * s + pt * 0.1 * s;
            var pa = clamp01(pt * 3) * clamp01((Lx.gy + 0.5 * s - ppy) / (0.3 * s));
            if (pa <= 0) continue;
            var pr = Pt.sz * s, flip = Math.cos(pt * 4 + Pt.ph);
            ctx.save(); ctx.translate(ppx, ppy); ctx.rotate(Pt.rot + Pt.vr * pt); ctx.scale(1, 0.35 + 0.65 * Math.abs(flip));
            ctx.globalAlpha = pa; ctx.fillStyle = Pt.col;
            if (Pt.heart) heartShape(ctx, 0, 0, pr * 0.8);
            else { ctx.beginPath(); ctx.moveTo(0, -pr); ctx.quadraticCurveTo(pr * 0.9, -pr * 0.2, 0, pr); ctx.quadraticCurveTo(-pr * 0.9, -pr * 0.2, 0, -pr); }
            ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(-pr * 0.15, -pr * 0.3, pr * 0.18, pr * 0.32, 0, 0, TAU); ctx.fill();
            ctx.restore();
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
        back.width = back.height = 0; mid.width = mid.height = 0; fore.width = fore.height = 0; mist.width = mist.height = 0;
        glowF = flowerSpr = mushGlow = null; streak = null; bfGlow = flyGlow = pinkGlow = null;
      };
    }
  });
})();
