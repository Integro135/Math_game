/* success-koi-pond.js — מסך הצלחה: דָּגֵי קוֹי 🎏
   בריכה שקטה בלילה, במבט מלמעלה: מים כהים עם השתקפות ירח רכה ונצנוצי כוכבים,
   עלי לוטוס ירוקים עם פרחי לוטוס ורודים ואדוות עדינות. שני דגי קוי חמודים
   (מבט מלמעלה: ראש עגול, עיניים גדולות ומבריקות בצדדים, סומק ורוד, שפמפמים
   קטנים, סנפירים ארוכים ושקופים וזנב פרפר מתנפנף, קשקשים מנצנצים) — אחד לבן
   עם כתמים אדומים-כתומים ואחד זהוב בגוון הסקין — שוחים במעגל זה סביב זה כמו
   יין-יאנג ומשאירים שובל זוהר. המעגל הזוהר מתעקל ללב, הלב נסגר, והשניים
   מחליקים פנימה ונוגעים אף באף: נשיקה! — לב ורוד קטן קופץ, ניצוצות, טבעות
   אדווה מתפשטות על המים, הלב פועם באור והעיניים נעצמות בחיוך.
   בסופר: ריקוד היין-יאנג ארוך יותר עם סרטי אור מסתלסלים, פרחי הלוטוס נפתחים
   ומשחררים פנסים זוהרים שצפים על המים, דג קוי קטן שלישי שוחה פנימה ונצמד
   אליהם, והלב פורח לטבעת של עלי כותרת מאור שנסחפים החוצה.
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
  // deterministic scenery (pads, pebbles) so every run looks composed
  var seed = 1;
  function srnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function srange(a, b) { return a + srnd() * (b - a); }

  // ─── the heart curve in "pond units" (y down), resampled by arc length: u = 0 the top notch, clockwise ───
  var HN = 720, HXs = new Float64Array(HN + 1), HYs = new Float64Array(HN + 1), HPER = 0;
  (function () {
    var M = 6000, xs = [], ys = [], cl = [0], i, j = 0;
    for (i = 0; i <= M; i++) {
      var t = i / M * TAU, sn = Math.sin(t);
      xs.push(16 * sn * sn * sn);
      ys.push(-(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)));
      if (i) cl.push(cl[i - 1] + Math.sqrt((xs[i] - xs[i - 1]) * (xs[i] - xs[i - 1]) + (ys[i] - ys[i - 1]) * (ys[i] - ys[i - 1])));
    }
    HPER = cl[M];
    for (i = 0; i <= HN; i++) {
      var want = HPER * i / HN;
      while (j < M - 1 && cl[j + 1] < want) j++;
      var f = clamp01((want - cl[j]) / ((cl[j + 1] - cl[j]) || 1));
      HXs[i] = lerp(xs[j], xs[j + 1], f); HYs[i] = lerp(ys[j], ys[j + 1], f);
    }
  })();
  function heartPt(u, o) {
    u -= Math.floor(u);
    var f = u * HN, i = Math.min(HN - 1, f | 0), k = f - i;
    o[0] = HXs[i] + (HXs[i + 1] - HXs[i]) * k; o[1] = HYs[i] + (HYs[i + 1] - HYs[i]) * k;
    return o;
  }
  // the yin-yang circle the koi dance on first; it morphs (m: 0 → 1) into the heart
  var CY = 2.5, RC = 12.5, CPER = TAU * RC;
  function loopPt(u, m, o) {
    heartPt(u, o);
    var a = u * TAU, cx = Math.sin(a) * RC, cy = CY - Math.cos(a) * RC;
    o[0] = cx + (o[0] - cx) * m; o[1] = cy + (o[1] - cy) * m;
    return o;
  }

  // ─── the kiss: the two noses touch in the middle of the heart ───
  var MC = [-0.2, 3.2], MANG = 44 * Math.PI / 180, MDX = Math.cos(MANG), MDY = Math.sin(MANG), NOSE_GAP = 1.3;
  function bezTable(p0, p1, p2, p3) {
    var M = 160, xs = [], ys = [], cl = [0], i, j = 0;
    for (i = 0; i <= M; i++) {
      var u = i / M, v = 1 - u;
      xs.push(v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0]);
      ys.push(v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]);
      if (i) cl.push(cl[i - 1] + Math.sqrt((xs[i] - xs[i - 1]) * (xs[i] - xs[i - 1]) + (ys[i] - ys[i - 1]) * (ys[i] - ys[i - 1])));
    }
    var N = 90, X = new Float64Array(N + 1), Y = new Float64Array(N + 1), tot = cl[M];
    for (i = 0; i <= N; i++) {
      var want = tot * i / N;
      while (j < M - 1 && cl[j + 1] < want) j++;
      var f = clamp01((want - cl[j]) / ((cl[j + 1] - cl[j]) || 1));
      X[i] = lerp(xs[j], xs[j + 1], f); Y[i] = lerp(ys[j], ys[j + 1], f);
    }
    return { X: X, Y: Y, N: N, len: tot };
  }
  function bezAt(B, d, o) {                    // point at arc distance d (straight extrapolation beyond the ends)
    var N = B.N, f = d / B.len * N;
    if (f <= 0) { var dx = B.X[1] - B.X[0], dy = B.Y[1] - B.Y[0], l = Math.sqrt(dx * dx + dy * dy) || 1, e = d;
      o[0] = B.X[0] + dx / l * e; o[1] = B.Y[0] + dy / l * e; return o; }
    if (f >= N) { var ex = B.X[N] - B.X[N - 1], ey = B.Y[N] - B.Y[N - 1], el = Math.sqrt(ex * ex + ey * ey) || 1, over = d - B.len;
      o[0] = B.X[N] + ex / el * over; o[1] = B.Y[N] + ey / el * over; return o; }
    var i = f | 0, k = f - i;
    o[0] = B.X[i] + (B.X[i + 1] - B.X[i]) * k; o[1] = B.Y[i] + (B.Y[i + 1] - B.Y[i]) * k;
    return o;
  }
  function peelBez(uPeel, ex, ey, ea, c1, c2) {
    var a = heartPt(uPeel, [0, 0]), b = heartPt(uPeel + 0.002, [0, 0]), z = heartPt(uPeel - 0.002, [0, 0]);
    var tx = b[0] - z[0], ty = b[1] - z[1], tl = Math.sqrt(tx * tx + ty * ty) || 1;
    tx /= tl; ty /= tl;
    return bezTable(a, [a[0] + tx * c1, a[1] + ty * c1], [ex - Math.cos(ea) * c2, ey - Math.sin(ea) * c2], [ex, ey]);
  }
  var U_PEEL_A = 0.95, U_PEEL_B = 1.36;
  var BEZ_A = peelBez(U_PEEL_A, MC[0] - MDX * NOSE_GAP, MC[1] - MDY * NOSE_GAP, MANG, 4, 3.6);
  var BEZ_B = peelBez(U_PEEL_B, MC[0] + MDX * NOSE_GAP, MC[1] + MDY * NOSE_GAP, MANG + Math.PI, 4.2, 4.2);
  // super: the baby koi swims in from the lower left and tucks in beside the kiss
  var BABY_END = [-2.9, 6.0], BABY_A = Math.atan2(MC[1] + 0.2 - BABY_END[1], MC[0] - 0.4 - BABY_END[0]);
  var BEZ_BABY = bezTable([-25, 27], [-16, 25], [BABY_END[0] - Math.cos(BABY_A) * 5, BABY_END[1] - Math.sin(BABY_A) * 5], BABY_END);

  // body half-width profile (fraction of the body length) from the nose (0) to the tail root (1)
  var BW = [[0, 0.118], [0.08, 0.15], [0.28, 0.172], [0.5, 0.152], [0.72, 0.103], [0.88, 0.062], [1, 0.044]];
  function bodyW(f) {
    for (var i = 1; i < BW.length; i++) if (f <= BW[i][0]) {
      var a = BW[i - 1], b = BW[i];
      return lerp(a[1], b[1], smooth((f - a[0]) / (b[0] - a[0])));
    }
    return BW[BW.length - 1][1];
  }
  // the heart outline as a polygon (for drawing it whole and for keeping scenery out of the dance)
  var HPOLY = [];
  for (var hp = 0; hp < 160; hp++) HPOLY.push(heartPt(hp / 160, [0, 0]));

  window.SUCCESS.styles.push({
    name: 'koi-pond',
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
      var heartCol = mixHex('#FF7FB2', primary, 0.3);
      var heartHi = mixHex(heartCol, '#FFFFFF', 0.55);
      var waterCol = mixHex('#0F3F5E', glow, 0.22);

      // koi colourways
      var KOHAKU = { body: '#FFFAF6', shade: '#E4D3D6', patch: '#F24F2B', patchHi: '#FF8E63', line: '#9A4535',
                     fin: '#FFFFFF', finTip: '#FFE6DE', ray: 'rgba(240,150,130,.55)', scale: 'rgba(150,120,150,.3)',
                     glowC: 'rgba(255,236,226,1)', eye: '#2A1420', wake: '#FFE9F0' };
      var GOLD = { body: mixHex('#FFC63A', accent, 0.35), shade: mixHex('#D9861A', accent, 0.15), patch: mixHex('#FF9A2E', accent, 0.2),
                   patchHi: '#FFE9A6', line: '#8C5410', fin: mixHex('#FFE6A8', primary, 0.32), finTip: mixHex('#FFF4D6', primary, 0.3),
                   ray: hexA(mixHex('#E79A2A', primary, 0.3), 0.6), scale: 'rgba(150,90,10,.35)',
                   glowC: 'rgba(255,226,150,1)', eye: '#2A1608', wake: mixHex('#FFE08A', accent, 0.4) };
      var BABY = { body: mixHex('#FFFFFF', glow, 0.1), shade: mixHex('#D8D6EC', glow, 0.2), patch: mixHex(primary, '#FF6FAE', 0.3),
                   patchHi: mixHex(primary, '#FFFFFF', 0.45), line: mixHex(primary, '#1A0A2A', 0.55), fin: mixHex('#FFFFFF', glow, 0.3),
                   finTip: mixHex('#FFFFFF', glow, 0.15), ray: hexA(mixHex(primary, '#FFFFFF', 0.3), 0.55), scale: 'rgba(130,120,170,.3)',
                   glowC: 'rgba(235,230,255,1)', eye: '#1C1430', wake: heartHi };

      // ─── timeline (fractions of dur) ───
      var T = isSuper
        ? { u0: 0.08, peelA: 0.42, meet: 0.53, morph: [0.17, 0.35], txt: 0.2,
            lotus: [0.55, 0.61, 0.67], lotusLen: 0.1, baby: [0.52, 0.66], bloom: [0.73, 0.81] }
        : { u0: 0.47, peelA: 0.44, meet: 0.66, morph: [0.04, 0.33], txt: 0.3 };
      function ms(f) { return f * dur; }
      function prog(t, r) { return r ? clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)) : 0; }
      var tPA = ms(T.peelA), OMEGA = (U_PEEL_A - T.u0) / tPA;         // loops per ms on the dance loop
      var tPB = (U_PEEL_B - 0.5 - T.u0) / OMEGA, tMeet = ms(T.meet);
      var TRAIL0 = 0.5;                                                 // where the lasting heart-trail starts (koi A at the tip; koi B at the notch)

      // ─── canvas, DPR-aware, re-fitted on resize ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var back = document.createElement('canvas'), front = document.createElement('canvas');
      var W = 0, H = 0, unit = 1, DPR = 1;
      var Lx = { hk: 10, ox: 0, oy: 0, top: 0 };
      var pads = [], lotuses = [], moon = { x: 0, y: 0, r: 10 }, drips = [], flies = [];

      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        var top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        var UP = 16.6, DOWN = 20.6;                       // pond units the action reaches above / below the origin (fins + glow included)
        var hk = Math.min((H - 10 - top) / (UP + DOWN), W / 35.5);
        var slack = Math.max(0, H - 10 - top - (UP + DOWN) * hk);
        Lx.hk = hk; Lx.top = top; Lx.ox = W / 2; Lx.oy = top + UP * hk + slack * 0.42;
      }
      function SX(x) { return Lx.ox + x * Lx.hk; }
      function SY(y) { return Lx.oy + y * Lx.hk; }

      // is a screen-space disc (x,y,r) clear of the koi's dance (circle + heart + fins)?
      function clearOfDance(x, y, r) {
        var ux = (x - Lx.ox) / Lx.hk, uy = (y - Lx.oy) / Lx.hk, ur = r / Lx.hk;
        var dc = Math.sqrt(ux * ux + (uy - CY) * (uy - CY));
        if (dc < RC + 2.6 + ur) return false;
        for (var i = 0; i < HPOLY.length; i++) {
          var dx = ux - HPOLY[i][0], dy = uy - HPOLY[i][1];
          if (dx * dx + dy * dy < (ur + 2.4) * (ur + 2.4)) return false;
        }
        // inside the heart?
        var inside = false;
        for (var a = 0, b = HPOLY.length - 1; a < HPOLY.length; b = a++) {
          var pa = HPOLY[a], pb = HPOLY[b];
          if ((pa[1] > uy) !== (pb[1] > uy) && ux < (pb[0] - pa[0]) * (uy - pa[1]) / (pb[1] - pa[1]) + pa[0]) inside = !inside;
        }
        return !inside;
      }

      function placeScenery() {
        seed = 777;
        var hk = Lx.hk, top = Lx.top, i, k;
        // moon reflection: the first free corner
        moon.r = Math.max(13, Math.min(2.5 * hk, Math.min(W, H) * 0.06));
        var cands = [[W * 0.85, top + (H - top) * 0.16], [W * 0.15, top + (H - top) * 0.16], [W * 0.84, H - (H - top) * 0.14],
                     [W * 0.16, H - (H - top) * 0.14], [W * 0.82, top + moon.r * 1.6]];
        moon.x = cands[0][0]; moon.y = cands[0][1];
        for (i = 0; i < cands.length; i++) {
          if (cands[i][1] - moon.r * 2.2 >= top && clearOfDance(cands[i][0], cands[i][1], moon.r * 0.9)) { moon.x = cands[i][0]; moon.y = cands[i][1]; break; }
        }
        // lily pads around the dance
        pads = [];
        var base = Math.max(17, Math.min(46, hk * 3.1));
        for (k = 0; k < 520 && pads.length < 11; k++) {
          var r = base * srange(0.72, 1.3) * (pads.length < 3 ? 1.18 : 1);
          var x = srange(-0.25 * r, W + 0.25 * r), y = srange(top + r * 1.02, H + r * 0.3);
          if (!clearOfDance(x, y, r)) continue;
          var dm = Math.sqrt((x - moon.x) * (x - moon.x) + (y - moon.y) * (y - moon.y));
          if (dm < moon.r * 1.25 + r) continue;
          var ok = true;
          for (i = 0; i < pads.length; i++) {
            var q = pads[i], dd = Math.sqrt((x - q.x) * (x - q.x) + (y - q.y) * (y - q.y));
            if (dd < r + q.r + base * 0.22) { ok = false; break; }
          }
          if (!ok) continue;
          pads.push({ x: x, y: y, r: r, rot: srange(0, TAU), notch: srange(0.42, 0.62), shade: srange(-0.06, 0.06), lotus: false });
        }
        // lotus flowers on the three biggest pads that are fully on screen
        var order = pads.slice().sort(function (a, b) { return b.r - a.r; });
        lotuses = [];
        for (i = 0; i < order.length && lotuses.length < 3; i++) {
          var P = order[i];
          if (P.x - P.r * 0.6 < 0 || P.x + P.r * 0.6 > W || P.y + P.r * 0.5 > H) continue;
          P.lotus = true;
          lotuses.push({ x: P.x + Math.cos(P.rot + 2.2) * P.r * 0.18, y: P.y + Math.sin(P.rot + 2.2) * P.r * 0.18, r: P.r * 0.68,
                         rot: srange(0, TAU), k: lotuses.length });
        }
        // a few dripping ripples somewhere quiet
        drips = [];
        for (k = 0; k < 60 && drips.length < 4; k++) {
          var dx = srange(0.05, 0.95) * W, dy = srange(top + 20, H - 10);
          if (!clearOfDance(dx, dy, hk * 1.5)) continue;
          drips.push({ x: dx, y: dy, at: drips.length * 0.22 + srange(0, 0.12), r: Math.max(2, Math.min(hk * srange(3, 4.6), dy - top - 8)) });
        }
        flies = [];
        for (k = 0; k < 7; k++) flies.push({ x: srange(0.04, 0.96), y: srange(0.1, 0.95), ph: srange(0, TAU), sp: srange(0.6, 1.3), r: srange(0.8, 1.3) });
      }

      function buildLayers() {
        back.width = front.width = cv.width; back.height = front.height = cv.height;
        var b = back.getContext('2d'), f = front.getContext('2d'), i, k;
        b.setTransform(DPR, 0, 0, DPR, 0, 0); f.setTransform(DPR, 0, 0, DPR, 0, 0);
        var top = Lx.top, hk = Lx.hk;
        // the water: deep, a touch of the skin, fading out softly toward the text
        var cy = SY(CY);
        b.save(); b.translate(W / 2, cy); b.scale(Math.max(W * 0.75, 20 * hk), Math.max(H - top, 22 * hk));
        var wg = b.createRadialGradient(0, 0, 0, 0, 0, 1);
        wg.addColorStop(0, hexA(waterCol, 0.62)); wg.addColorStop(0.55, hexA(waterCol, 0.48)); wg.addColorStop(1, hexA(waterCol, 0.3));
        b.fillStyle = wg; b.fillRect(-2, -2, 4, 4); b.restore();
        b.globalCompositeOperation = 'destination-out';
        var fg = b.createLinearGradient(0, top - 70, 0, top + 40);
        fg.addColorStop(0, 'rgba(0,0,0,1)'); fg.addColorStop(1, 'rgba(0,0,0,0)');
        b.fillStyle = fg; b.fillRect(0, 0, W, top + 40);
        b.globalCompositeOperation = 'source-over';
        // pebbles and weed far below the surface
        seed = 4242;
        for (i = 0; i < 46; i++) {
          var px = srange(0, W), py = srange(top + 10, H), pr = srange(0.25, 0.8) * hk;
          b.fillStyle = 'rgba(' + (60 + (srnd() * 30 | 0)) + ',' + (90 + (srnd() * 30 | 0)) + ',' + (110 + (srnd() * 30 | 0)) + ',' + srange(0.06, 0.13).toFixed(3) + ')';
          b.beginPath(); b.ellipse(px, py, pr, pr * srange(0.6, 0.9), srange(0, TAU), 0, TAU); b.fill();
        }
        b.lineCap = 'round';
        for (i = 0; i < 9; i++) {
          var wx = srange(0, W), wy = srange(top + 40, H + 10), wl = srange(3, 6) * hk, wa = srange(-0.6, 0.6) - Math.PI / 2;
          b.strokeStyle = 'rgba(40,110,90,' + srange(0.1, 0.18).toFixed(3) + ')'; b.lineWidth = Math.max(1.2, 0.22 * hk);
          b.beginPath(); b.moveTo(wx, wy);
          b.bezierCurveTo(wx + Math.cos(wa + 0.5) * wl * 0.4, wy + Math.sin(wa + 0.5) * wl * 0.4, wx + Math.cos(wa - 0.5) * wl * 0.7, wy + Math.sin(wa - 0.5) * wl * 0.7, wx + Math.cos(wa) * wl, wy + Math.sin(wa) * wl);
          b.stroke();
        }
        // faint starlight reflected on the surface
        for (i = 0; i < 70; i++) {
          var sx = srange(0, W), sy = srange(top - 10, H);
          b.fillStyle = 'rgba(255,255,255,' + (srange(0.1, 0.45) * clamp01((sy - top + 30) / 60)).toFixed(3) + ')';
          b.beginPath(); b.arc(sx, sy, srange(0.4, 1.15) * Math.max(0.8, unit), 0, TAU); b.fill();
        }
        // slow wave lines
        b.lineWidth = Math.max(1, 1.2 * unit);
        for (i = 0; i < 14; i++) {
          var lx = srange(0, W), ly = srange(top + 20, H), ll = srange(0.05, 0.12) * W;
          b.strokeStyle = hexA(glow, srange(0.05, 0.11));
          b.beginPath(); b.moveTo(lx, ly); b.quadraticCurveTo(lx + ll / 2, ly - 3 * unit - 1, lx + ll, ly); b.stroke();
        }

        // ── front layer: lily pads (the koi glide under them) ──
        for (i = 0; i < pads.length; i++) drawPad(f, pads[i]);
      }
      function drawPad(g, P) {
        var r = P.r, n0 = P.rot, nw = P.notch * 0.55, n1 = P.rot + nw;
        // the pad outline: a slightly wavy disc with a narrow slit to the centre
        function padPath(cx, cy, rr) {
          g.beginPath(); g.moveTo(cx + Math.cos(n0 + nw * 0.5) * rr * 0.1, cy + Math.sin(n0 + nw * 0.5) * rr * 0.1);
          var n = 22, span = TAU - nw;
          for (var k = 0; k <= n; k++) {
            var a = n1 + span * k / n, wob = 1 + 0.025 * Math.sin(a * 5 + P.rot * 3);
            g.lineTo(cx + Math.cos(a) * rr * wob, cy + Math.sin(a) * rr * wob);
          }
          g.closePath();
        }
        // soft shadow + ring of calm water
        padPath(P.x - r * 0.05, P.y + r * 0.11, r); g.fillStyle = 'rgba(0,8,16,.32)'; g.fill();
        g.strokeStyle = hexA(glow, 0.12); g.lineWidth = Math.max(1, r * 0.03);
        g.beginPath(); g.arc(P.x, P.y, r * 1.2, 0, TAU); g.stroke();
        var pg = g.createRadialGradient(P.x - r * 0.25, P.y - r * 0.3, r * 0.05, P.x, P.y, r);
        pg.addColorStop(0, mixHex('#74BE7C', '#FFFFFF', 0.06 + P.shade)); pg.addColorStop(0.55, mixHex('#3A9158', waterCol, 0.12)); pg.addColorStop(1, mixHex('#235E3D', waterCol, 0.15));
        g.lineJoin = 'round';
        padPath(P.x, P.y, r); g.fillStyle = pg; g.fill();
        g.strokeStyle = '#163F28'; g.lineWidth = Math.max(1, r * 0.04); g.stroke();
        // the upturned rim catching moonlight
        g.save(); padPath(P.x, P.y, r); g.clip();
        g.strokeStyle = 'rgba(170,230,160,.32)'; g.lineWidth = Math.max(1, r * 0.11);
        padPath(P.x, P.y, r * 1.0); g.stroke();
        g.restore();
        // veins
        g.strokeStyle = 'rgba(190,240,170,.32)'; g.lineWidth = Math.max(0.7, r * 0.022); g.lineCap = 'round';
        g.beginPath();
        for (var k = 0; k < 9; k++) {
          var a = n1 + (k + 0.5) / 9 * (TAU - nw);
          g.moveTo(P.x + Math.cos(a) * r * 0.08, P.y + Math.sin(a) * r * 0.08);
          g.quadraticCurveTo(P.x + Math.cos(a + 0.1) * r * 0.5, P.y + Math.sin(a + 0.1) * r * 0.5, P.x + Math.cos(a) * r * 0.86, P.y + Math.sin(a) * r * 0.86);
        }
        g.stroke();
        // moonlit sheen + dew drops
        g.strokeStyle = 'rgba(220,255,210,.4)'; g.lineWidth = Math.max(0.8, r * 0.03);
        g.beginPath(); g.arc(P.x, P.y, r * 0.82, Math.PI * 1.1, Math.PI * 1.5); g.stroke();
        for (k = 0; k < 2; k++) {
          var da = P.rot + 3.6 + k * 1.3, dr = r * (0.45 + k * 0.18), dx = P.x + Math.cos(da) * dr, dy = P.y + Math.sin(da) * dr, ds = r * (0.07 - k * 0.02);
          g.fillStyle = 'rgba(200,240,255,.45)'; g.beginPath(); g.arc(dx, dy, ds, 0, TAU); g.fill();
          g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(dx - ds * 0.3, dy - ds * 0.35, ds * 0.35, 0, TAU); g.fill();
        }
      }

      var moonSpr = null;
      function buildMoon() {
        var r = moon.r * DPR, S = Math.ceil(r * 2.4), c = S / 2;
        moonSpr = document.createElement('canvas'); moonSpr.width = moonSpr.height = S;
        var m = moonSpr.getContext('2d');
        var dg = m.createRadialGradient(c - r * 0.25, c - r * 0.3, r * 0.1, c, c, r);
        dg.addColorStop(0, 'rgba(255,255,248,.95)'); dg.addColorStop(0.7, 'rgba(250,244,222,.85)'); dg.addColorStop(0.92, 'rgba(240,230,200,.55)'); dg.addColorStop(1, 'rgba(240,230,200,0)');
        m.fillStyle = dg; m.beginPath(); m.arc(c, c, r, 0, TAU); m.fill();
        m.fillStyle = 'rgba(200,190,160,.2)';
        [[-0.3, -0.15, 0.24, 0.18], [0.22, 0.12, 0.28, 0.2], [-0.05, 0.45, 0.14, 0.1], [0.36, -0.36, 0.11, 0.09]].forEach(function (q) {
          m.beginPath(); m.ellipse(c + q[0] * r, c + q[1] * r, q[2] * r, q[3] * r, 0.3, 0, TAU); m.fill();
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
        placeScenery();
        buildMoon();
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
      var sprWarm = mkGlow('rgba(255,255,235,1)', 'rgba(255,232,170,.8)', 'rgba(255,200,120,.22)');
      var sprPink = mkGlow('rgba(255,250,252,1)', hexA(heartHi, 0.8), hexA(heartCol, 0.25));
      var sprCool = mkGlow('rgba(255,255,255,1)', 'rgba(225,240,255,.7)', hexA(glow, 0.2));
      var sprWhite = mkGlow('rgba(255,252,250,1)', 'rgba(255,240,235,.55)', 'rgba(255,230,230,.12)');
      // light-petal sprites (super): a pointed petal with a soft halo, tip up
      function mkPetal(c0, c1) {
        var c = document.createElement('canvas'); c.width = 64; c.height = 112;
        var g = c.getContext('2d');
        g.translate(32, 100);
        var hg = g.createRadialGradient(0, -44, 4, 0, -44, 46);
        hg.addColorStop(0, hexA(c1, 0.5)); hg.addColorStop(1, hexA(c1, 0));
        g.fillStyle = hg; g.fillRect(-32, -100, 64, 112);
        var pg = g.createLinearGradient(0, 0, 0, -84);
        pg.addColorStop(0, hexA(c1, 0.9)); pg.addColorStop(0.45, hexA(mixHex(c1, '#FFFFFF', 0.5), 0.95)); pg.addColorStop(1, 'rgba(255,255,255,1)');
        g.fillStyle = pg;
        g.beginPath(); g.moveTo(0, -4);
        g.bezierCurveTo(-20, -24, -16, -66, 0, -86);
        g.bezierCurveTo(16, -66, 20, -24, 0, -4); g.fill();
        g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2;
        g.beginPath(); g.moveTo(0, -12); g.quadraticCurveTo(-3, -46, 0, -76); g.stroke();
        return c;
      }
      var petalSpr = isSuper ? [mkPetal('#FFFFFF', heartCol), mkPetal('#FFFFFF', mixHex(accent, '#FFB0D0', 0.25))] : null;

      // ─── particles ───
      var twinkles = [];
      for (var tw = 0; tw < 16; tw++) twinkles.push({ x: Math.random(), y: Math.random(), ph: rnd(0, TAU), rate: rnd(2, 4.5), r: rnd(0.7, 1.3) });
      var kissSparks = [];
      for (var ks = 0; ks < 10; ks++) kissSparks.push({ a: ks / 10 * TAU + rnd(-0.15, 0.15), sp: rnd(0.7, 1.2), heart: ks % 2 === 0 });
      var trailGlints = [];
      for (var tg = 0; tg < 14; tg++) trailGlints.push({ u: tg / 14 + rnd(0, 0.03), ph: rnd(0, TAU), rate: rnd(5, 9) });
      var petals = [];
      if (isSuper) {
        for (var pe = 0; pe < 22; pe++) petals.push({ u: pe / 22, ring: 0, ph: rnd(0, TAU) });
        for (pe = 0; pe < 11; pe++) petals.push({ u: (pe + 0.5) / 11, ring: 1, ph: rnd(0, TAU) });
      }
      var lanterns = [];
      if (isSuper) for (var ln = 0; ln < 9; ln++) lanterns.push({ lot: ln % 3, k: (ln / 3) | 0, sp: rnd(0.85, 1.2), ph: rnd(0, TAU) });

      // ─── praise + points ───
      var txt = document.createElement('div');
      txt.dir = 'rtl';
      txt.textContent = praise;
      txt.style.cssText =
        'position:absolute;left:50%;top:13%;transform:translate(-50%,-50%) scale(0);opacity:0;' +
        'font-weight:900;white-space:nowrap;text-align:center;will-change:transform,opacity;' +
        'color:' + textCol + ';font-size:' + (isSuper ? 'clamp(34px,8vw,84px)' : 'clamp(28px,5.6vw,58px)') + ';' +
        'text-shadow:0 0 18px ' + hexA(heartCol, 0.95) + ',0 0 46px ' + hexA(glow, 0.55) + ',0 2px 5px rgba(0,0,0,.45)';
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

      // ═══ the koi (drawn in pond units) ═══
      var NB = 13, NTL = 6, NSP = NB + NTL;
      var PX = new Float64Array(NSP), PY = new Float64Array(NSP), TX = new Float64Array(NSP), TY = new Float64Array(NSP);
      var NX = new Float64Array(NSP), NY = new Float64Array(NSP), SS = new Float64Array(NSP), WD = new Float64Array(NSP);
      var LXs = new Float64Array(NSP), LYs = new Float64Array(NSP), RXs = new Float64Array(NSP), RYs = new Float64Array(NSP);
      var tmp = [0, 0];

      // where is the point s units behind koi K's head?
      function koiPt(K, s, o) {
        if (K.bez) {
          var d = K.b - s;
          if (d >= 0 || K.uPeel === null) return bezAt(K.bez, d, o);
          return heartPt(K.uPeel + d / HPER, o);
        }
        return loopPt(K.u - s / K.per, K.m, o);
      }
      function tangents() {
        for (var i = 0; i < NSP; i++) {
          var a = i > 0 ? i - 1 : 0, b = i < NSP - 1 ? i + 1 : NSP - 1;
          var tx = PX[a] - PX[b], ty = PY[a] - PY[b], l = Math.sqrt(tx * tx + ty * ty) || 1;
          TX[i] = tx / l; TY[i] = ty / l; NX[i] = -TY[i]; NY[i] = TX[i];
        }
      }
      function buildSpine(K) {
        var LT = K.L + K.Lt, i;
        for (i = 0; i < NSP; i++) {
          var s = i < NB ? i / (NB - 1) * K.L : K.L + (i - NB + 1) / NTL * K.Lt;
          koiPt(K, s, tmp); PX[i] = tmp[0]; PY[i] = tmp[1]; SS[i] = s;
        }
        tangents();
        for (i = 0; i < NSP; i++) {                       // the swimming wave runs from head to tail
          var f = SS[i] / LT, w = K.amp * K.L * Math.pow(f, 1.4) * Math.sin(K.wph - f * 4.6);
          PX[i] += NX[i] * w; PY[i] += NY[i] * w;
        }
        tangents();
        for (i = 0; i < NB; i++) WD[i] = bodyW(i / (NB - 1)) * K.L;
        for (i = NB; i < NSP; i++) WD[i] = WD[NB - 1];
      }
      // a point on the body: f = fraction of body length, r = -1..1 across (+ = the N side)
      var BP = { x: 0, y: 0, tx: 0, ty: 0, nx: 0, ny: 0, w: 0 };
      function bodyAt(f, r) {
        var q = clamp01(f) * (NB - 1), i = Math.min(NB - 2, q | 0), k = q - i;
        BP.tx = lerp(TX[i], TX[i + 1], k); BP.ty = lerp(TY[i], TY[i + 1], k);
        BP.nx = -BP.ty; BP.ny = BP.tx; BP.w = lerp(WD[i], WD[i + 1], k);
        BP.x = lerp(PX[i], PX[i + 1], k) + BP.nx * BP.w * r; BP.y = lerp(PY[i], PY[i + 1], k) + BP.ny * BP.w * r;
        return BP;
      }
      function smoothThrough(xs, ys, i0, i1, first) {
        var st = i1 >= i0 ? 1 : -1, i;
        if (first) ctx.moveTo(xs[i0], ys[i0]); else ctx.lineTo(xs[i0], ys[i0]);
        for (i = i0 + st; i !== i1; i += st) ctx.quadraticCurveTo(xs[i], ys[i], (xs[i] + xs[i + st]) / 2, (ys[i] + ys[i + st]) / 2);
        ctx.lineTo(xs[i1], ys[i1]);
      }
      function bodyPath() {
        ctx.beginPath();
        smoothThrough(LXs, LYs, 0, NB - 1, true);
        ctx.lineTo(RXs[NB - 1], RYs[NB - 1]);
        smoothThrough(RXs, RYs, NB - 1, 0, false);
        var aN = Math.atan2(NY[0], NX[0]);
        ctx.arc(PX[0], PY[0], WD[0], aN + Math.PI, aN + TAU, false);
        ctx.closePath();
      }
      // the long, flowing butterfly tail
      var TLX = new Float64Array(NTL + 1), TLY = new Float64Array(NTL + 1), TRX = new Float64Array(NTL + 1), TRY = new Float64Array(NTL + 1);
      function tailGeom(K, t) {
        for (var j = 0; j <= NTL; j++) {
          var i = NB - 1 + j, g = j / NTL;
          var tw = K.L * lerp(0.04, 0.24, Math.pow(g, 0.75)) * (1 + 0.1 * Math.sin(t * 0.011 + g * 5 + K.ph));
          var tw2 = K.L * lerp(0.04, 0.24, Math.pow(g, 0.75)) * (1 + 0.1 * Math.sin(t * 0.011 + g * 5 + K.ph + 2.1));
          TLX[j] = PX[i] + NX[i] * tw; TLY[j] = PY[i] + NY[i] * tw;
          TRX[j] = PX[i] - NX[i] * tw2; TRY[j] = PY[i] - NY[i] * tw2;
        }
      }
      function tailPath() {
        var e = NSP - 1, n = NSP - 3;
        ctx.beginPath();
        smoothThrough(TLX, TLY, 0, NTL, true);
        ctx.quadraticCurveTo(PX[e] + NX[e] * K_tw * 0.25, PY[e] + NY[e] * K_tw * 0.25, PX[n], PY[n]);
        ctx.quadraticCurveTo(PX[e] - NX[e] * K_tw * 0.25, PY[e] - NY[e] * K_tw * 0.25, TRX[NTL], TRY[NTL]);
        smoothThrough(TRX, TRY, NTL, 0, false);
        ctx.closePath();
      }
      var K_tw = 1;
      function finShape(len, wid) {
        ctx.beginPath();
        ctx.moveTo(0, -wid * 0.2);
        ctx.bezierCurveTo(len * 0.35, -wid * 0.62, len * 0.86, -wid * 0.5, len, wid * 0.08);
        ctx.bezierCurveTo(len * 1.03, wid * 0.68, len * 0.5, wid * 0.95, 0, wid * 0.24);
        ctx.closePath();
      }
      function fin(x, y, ang, len, wid, side, C, a) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(1, side);
        finShape(len, wid);
        var g = ctx.createLinearGradient(0, 0, len, 0);
        g.addColorStop(0, hexA(C.fin, 0.92 * a)); g.addColorStop(0.55, hexA(C.fin, 0.6 * a)); g.addColorStop(1, hexA(C.finTip, 0.38 * a));
        ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,' + (0.6 * a).toFixed(3) + ')'; ctx.lineWidth = len * 0.035; ctx.stroke();
        ctx.strokeStyle = C.ray; ctx.lineWidth = len * 0.025; ctx.globalAlpha = a;
        ctx.beginPath();
        for (var k = 0; k < 4; k++) {
          var q = (k + 0.5) / 4;
          ctx.moveTo(len * (0.05 + 0.04 * q), lerp(-wid * 0.02, wid * 0.08, q));   // distinct starts (rays meeting in one point can upset some GPU drivers)
          ctx.quadraticCurveTo(len * 0.5, lerp(-wid * 0.4, wid * 0.55, q), len * lerp(0.95, 0.62, q * q), lerp(-wid * 0.05, wid * 0.8, q));
        }
        ctx.stroke(); ctx.globalAlpha = 1;
        ctx.restore();
      }

      function drawKoi(K, t, C) {
        var L = K.L, i, a = K.alpha;
        if (a <= 0) return;
        buildSpine(K);
        for (i = 0; i < NB; i++) {
          LXs[i] = PX[i] + NX[i] * WD[i]; LYs[i] = PY[i] + NY[i] * WD[i];
          RXs[i] = PX[i] - NX[i] * WD[i]; RYs[i] = PY[i] - NY[i] * WD[i];
        }
        K_tw = L * 0.24;
        tailGeom(K, t);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        ctx.globalAlpha = a;

        // soft shadow on the pond floor
        ctx.save(); ctx.translate(-0.45, 0.85);
        ctx.fillStyle = 'rgba(0,6,12,.26)';
        bodyPath(); ctx.fill(); tailPath(); ctx.fill();
        ctx.restore();

        // luminous halo along the body (reads over near-black)
        ctx.globalCompositeOperation = 'lighter';
        for (i = 1; i < NB; i += 4) glowDot(sprWhite, PX[i], PY[i], L * 0.42, 0.16 * a);
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = a;

        // tail
        tailPath();
        var e = NSP - 1;
        var tg = ctx.createRadialGradient(PX[NB - 1], PY[NB - 1], 0, PX[NB - 1], PY[NB - 1], K.Lt * 1.15);
        tg.addColorStop(0, hexA(C.body, 0.95)); tg.addColorStop(0.3, hexA(C.fin, 0.75)); tg.addColorStop(1, hexA(C.finTip, 0.3));
        ctx.fillStyle = tg; ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = L * 0.014; ctx.stroke();
        ctx.strokeStyle = C.ray; ctx.lineWidth = L * 0.011;
        ctx.beginPath();
        for (var rr = -2; rr <= 2; rr++) {
          var fr = rr / 2.4;
          for (var j = 0; j <= NTL; j++) {
            var px = lerp(TRX[j], TLX[j], 0.5 + fr * 0.5), py = lerp(TRY[j], TLY[j], 0.5 + fr * 0.5);
            if (rr === 0 && j > NTL - 2) break;
            if (j) ctx.lineTo(px, py); else ctx.moveTo(px, py);
          }
        }
        ctx.stroke();

        // pelvic + pectoral fins (under the body)
        var flap = Math.sin(t * 0.0105 + K.ph), flap2 = Math.sin(t * 0.0105 + K.ph + 1.9);
        var bp = bodyAt(0.6, 0.6), ta = Math.atan2(bp.ty, bp.tx);
        var bx = bp.x, by = bp.y; bodyAt(0.6, -0.6);
        fin(bx, by, ta + Math.PI - 0.75 - 0.12 * flap2, L * 0.19, L * 0.1, -1, C, 0.95);
        fin(BP.x, BP.y, ta + Math.PI + 0.75 + 0.12 * flap, L * 0.19, L * 0.1, 1, C, 0.95);
        bp = bodyAt(0.25, 0.72); ta = Math.atan2(bp.ty, bp.tx); bx = bp.x; by = bp.y; bodyAt(0.25, -0.72);
        fin(bx, by, ta + Math.PI - 0.95 - 0.22 * flap, L * 0.36, L * 0.17, -1, C, 1);
        fin(BP.x, BP.y, ta + Math.PI + 0.95 + 0.22 * flap2, L * 0.36, L * 0.17, 1, C, 1);

        // body: outline pass, fill, then details clipped inside
        bodyPath();
        ctx.strokeStyle = C.line; ctx.lineWidth = L * 0.03; ctx.stroke();
        var c3 = bodyAt(0.3, 0.15);
        var bg = ctx.createRadialGradient(c3.x, c3.y, L * 0.03, c3.x, c3.y, L * 0.62);
        bg.addColorStop(0, mixHex(C.body, '#FFFFFF', 0.35)); bg.addColorStop(0.45, C.body); bg.addColorStop(1, C.shade);
        ctx.fillStyle = bg; ctx.fill();
        ctx.save(); ctx.clip();
        // patches
        if (K.patches) {
          ctx.fillStyle = C.patch; ctx.beginPath();
          for (i = 0; i < K.patches.length; i++) {
            var P = K.patches[i], q = bodyAt(P[0], P[1]);
            ctx.moveTo(q.x + q.tx * P[2] * L * P[3], q.y + q.ty * P[2] * L * P[3]);
            ctx.ellipse(q.x, q.y, P[2] * L * P[3], P[2] * L, Math.atan2(q.ty, q.tx), 0, TAU);
          }
          ctx.fill();
          ctx.fillStyle = hexA(C.patchHi, 0.55); ctx.beginPath();
          for (i = 0; i < K.patches.length; i++) {
            var P2 = K.patches[i], q2 = bodyAt(P2[0] - 0.015, P2[1] + 0.12);
            ctx.moveTo(q2.x + q2.tx * P2[2] * L * 0.5, q2.y + q2.ty * P2[2] * L * 0.5);
            ctx.ellipse(q2.x, q2.y, P2[2] * L * 0.5 * P2[3], P2[2] * L * 0.45, Math.atan2(q2.ty, q2.tx), 0, TAU);
          }
          ctx.fill();
        }
        // scales: a soft net, with a glint wave sweeping down the back
        var band = ((t * 0.00085 + K.ph * 0.2) % 1.5) - 0.25;
        ctx.lineWidth = L * 0.011;
        for (var pass = 0; pass < 2; pass++) {          // pass 0: the soft net; pass 1: scales caught by the glint wave
          ctx.strokeStyle = pass ? 'rgba(255,255,255,.85)' : C.scale;
          ctx.beginPath();
          for (var row = 0; row < 8; row++) {
            var sf = 0.26 + row * 0.077, lit = Math.abs(sf - band) < 0.06;
            if (pass ? !lit : lit) continue;
            for (var col = -2; col <= 2; col++) {
              var sr = col * 0.36 + (row % 2 ? 0.18 : 0);
              if (Math.abs(sr) > 0.82) continue;
              var sq = bodyAt(sf, sr), sa = Math.atan2(-sq.ty, -sq.tx), srad = L * 0.042;
              var scx = sq.x - Math.cos(sa) * srad * 0.6, scy = sq.y - Math.sin(sa) * srad * 0.6;
              ctx.moveTo(scx + Math.cos(sa - 1.15) * srad, scy + Math.sin(sa - 1.15) * srad);
              ctx.arc(scx, scy, srad, sa - 1.15, sa + 1.15);
            }
          }
          ctx.stroke();
        }
        // rim shading + the glossy back
        bodyPath(); ctx.strokeStyle = hexA(C.shade, 0.55); ctx.lineWidth = L * 0.07; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.42)'; ctx.lineWidth = L * 0.07;
        ctx.beginPath();
        for (i = 1; i <= 8; i++) { var hq = bodyAt(i / 11, 0.22); if (i === 1) ctx.moveTo(hq.x, hq.y); else ctx.lineTo(hq.x, hq.y); }
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = L * 0.025;
        ctx.beginPath();
        for (i = 1; i <= 5; i++) { var hq2 = bodyAt(0.04 + i / 18, 0.3); if (i === 1) ctx.moveTo(hq2.x, hq2.y); else ctx.lineTo(hq2.x, hq2.y); }
        ctx.stroke();
        ctx.restore();
        // glints riding the shimmer band
        if (band > 0.22 && band < 0.9) {
          ctx.globalCompositeOperation = 'lighter';
          var gq = bodyAt(band, 0.25 * Math.sin(t * 0.004 + K.ph));
          ctx.fillStyle = 'rgba(255,255,240,' + (0.8 * a).toFixed(3) + ')';
          sparkPath(ctx, gq.x, gq.y, L * 0.05); ctx.fill();
          ctx.globalCompositeOperation = 'source-over';
        }
        // dorsal fin: a fine translucent ribbon along the back
        ctx.strokeStyle = hexA(C.fin, 0.75 * a); ctx.lineWidth = L * 0.04;
        ctx.beginPath();
        for (i = 0; i <= 8; i++) {
          var df = 0.32 + i / 8 * 0.36, dq = bodyAt(df, 0.06 * Math.sin(t * 0.009 + i * 0.8 + K.ph));
          if (i) ctx.lineTo(dq.x, dq.y); else ctx.moveTo(dq.x, dq.y);
        }
        ctx.stroke();
        ctx.strokeStyle = hexA(C.line, 0.35 * a); ctx.lineWidth = L * 0.01; ctx.stroke();

        // face: blush, whiskers, big shiny eyes
        var hx = PX[0], hy = PY[0], htx = TX[0], hty = TY[0], hnx = NX[0], hny = NY[0], w0 = WD[0];
        ctx.fillStyle = 'rgba(255,120,150,.5)';
        for (var sd = -1; sd <= 1; sd += 2) {
          var bq = bodyAt(0.15, 0.58 * sd);
          ctx.beginPath(); ctx.ellipse(bq.x, bq.y, L * 0.05, L * 0.028, Math.atan2(bq.ty, bq.tx), 0, TAU); ctx.fill();
        }
        ctx.strokeStyle = hexA(C.line, 0.7); ctx.lineWidth = L * 0.014;
        ctx.beginPath();
        for (sd = -1; sd <= 1; sd += 2) {
          var wx = hx + htx * w0 * 0.78 + hnx * w0 * 0.52 * sd, wy = hy + hty * w0 * 0.78 + hny * w0 * 0.52 * sd;
          var wv = Math.sin(t * 0.006 + sd + K.ph) * 0.25;
          ctx.moveTo(wx, wy);
          ctx.quadraticCurveTo(wx + htx * L * 0.06 + hnx * L * 0.04 * sd, wy + hty * L * 0.06 + hny * L * 0.04 * sd,
                               wx + htx * L * (0.03 + wv * 0.05) + hnx * L * 0.11 * sd, wy + hty * L * (0.03 + wv * 0.05) + hny * L * 0.11 * sd);
        }
        ctx.stroke();
        var er = L * 0.062;
        for (sd = -1; sd <= 1; sd += 2) {
          var eq = bodyAt(0.085, 0.8 * sd), ex = eq.x, ey = eq.y;
          if (K.happy) {             // content, closed "smiling" eyes
            var ha = Math.atan2(hty, htx);
            ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = er * 0.75;
            ctx.beginPath(); ctx.arc(ex - htx * er * 0.35, ey - hty * er * 0.35, er * 0.62, ha - 1.1, ha + 1.1); ctx.stroke();
            ctx.strokeStyle = C.eye; ctx.lineWidth = er * 0.4;
            ctx.stroke();
            continue;
          }
          ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(ex, ey, er * 1.14, 0, TAU); ctx.fill();
          var ig = ctx.createRadialGradient(ex + htx * er * 0.3, ey + hty * er * 0.3, er * 0.1, ex, ey, er);
          ig.addColorStop(0, '#5A3A52'); ig.addColorStop(0.6, C.eye); ig.addColorStop(1, '#0A0408');
          ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(ex + htx * er * 0.08, ey + hty * er * 0.08, er, 0, TAU); ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath(); ctx.arc(ex + htx * er * 0.38 + hnx * sd * er * 0.12, ey + hty * er * 0.38 + hny * sd * er * 0.12, er * 0.38, 0, TAU); ctx.fill();
          ctx.beginPath(); ctx.arc(ex - htx * er * 0.35 - hnx * sd * er * 0.25, ey - hty * er * 0.35 - hny * sd * er * 0.25, er * 0.16, 0, TAU); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      // ═══ lotus flower, seen from above: open 0 = tight bud … 1 = open bloom ═══
      var LOT_C0 = mixHex('#FFF3F8', primary, 0.06), LOT_C1 = mixHex('#FF7DB4', primary, 0.22), LOT_LN = mixHex('#C2407E', primary, 0.2);
      function lotusPetal(a, len, wid) {
        var dx = Math.cos(a), dy = Math.sin(a), px = -dy, py = dx;
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(dx * len * 0.5 + px * wid, dy * len * 0.5 + py * wid, dx * len, dy * len);
        ctx.quadraticCurveTo(dx * len * 0.5 - px * wid, dy * len * 0.5 - py * wid, 0, 0);
      }
      function lotusRing(n, a0, len, wid, c0, c1) {
        var g = ctx.createRadialGradient(0, 0, len * 0.1, 0, 0, len);
        g.addColorStop(0, c0); g.addColorStop(1, c1);
        // one petal at a time so each overlaps the last (outline per petal)
        for (var k = 0; k < n; k++) {
          ctx.beginPath(); lotusPetal(a0 + k / n * TAU, len, wid);
          ctx.fillStyle = g; ctx.fill(); ctx.stroke();
        }
      }
      var LOT_BUD = mixHex('#F25C9A', primary, 0.2);
      function drawLotus(L0, open, t, glowA) {
        var r = L0.r, o = easeOut(open), x = L0.x, y = L0.y + Math.sin(t * 0.0022 + L0.k) * r * 0.02;
        if (glowA > 0) {
          ctx.globalCompositeOperation = 'lighter';
          glowDot(sprWarm, x, y, r * (1.5 + 0.1 * Math.sin(t * 0.006 + L0.k)), glowA);
          ctx.globalCompositeOperation = 'source-over';
        }
        ctx.save(); ctx.translate(x, y); ctx.rotate(L0.rot + (1 - o) * 0.6);
        ctx.strokeStyle = hexA(LOT_LN, 0.55); ctx.lineWidth = Math.max(0.8, r * 0.025); ctx.lineJoin = 'round';
        var k, n, bud = mixHex(LOT_C1, LOT_BUD, 1 - o);
        // outer ring, middle ring, inner ring (a bud = short, twisted, deeper pink)
        lotusRing(8, 0, r * lerp(0.62, 1, o), r * lerp(0.3, 0.3, o), LOT_C0, bud);
        lotusRing(8, 0.5 / 8 * TAU + (1 - o) * 0.4, r * lerp(0.56, 0.76, o), r * lerp(0.27, 0.27, o), LOT_C0, mixHex(bud, '#FFFFFF', 0.25));
        lotusRing(6, 0.3 + (1 - o) * 0.9, r * lerp(0.46, 0.48, o), r * lerp(0.24, 0.22, o), '#FFFFFF', mixHex(bud, '#FFFFFF', 0.45 * o));
        if (o < 0.6) {           // the bud's closed tip
          ctx.fillStyle = hexA(mixHex(LOT_BUD, '#FFFFFF', 0.2), 1 - o / 0.6);
          ctx.beginPath(); ctx.arc(0, 0, r * 0.2, 0, TAU); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,' + (0.7 * (1 - o / 0.6)).toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(-r * 0.06, -r * 0.07, r * 0.07, 0, TAU); ctx.fill();
        }
        // golden seed pod
        var pr = r * 0.2 * o;
        if (pr > 0.5) {
          var pg = ctx.createRadialGradient(-pr * 0.3, -pr * 0.3, pr * 0.1, 0, 0, pr);
          pg.addColorStop(0, '#FFF6B8'); pg.addColorStop(0.7, '#FFD24A'); pg.addColorStop(1, '#E9A21E');
          ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(0, 0, pr, 0, TAU); ctx.fill();
          ctx.fillStyle = 'rgba(170,110,10,.55)';
          for (k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(Math.cos(k / 6 * TAU) * pr * 0.55, Math.sin(k / 6 * TAU) * pr * 0.55, pr * 0.11, 0, TAU); ctx.fill(); }
          ctx.beginPath(); ctx.arc(0, 0, pr * 0.11, 0, TAU); ctx.fill();
          // stamens
          ctx.strokeStyle = 'rgba(255,220,110,.9)'; ctx.lineWidth = Math.max(0.6, r * 0.018);
          ctx.beginPath();
          for (k = 0; k < 14; k++) { var sa = k / 14 * TAU; ctx.moveTo(Math.cos(sa) * pr * 1.05, Math.sin(sa) * pr * 1.05); ctx.lineTo(Math.cos(sa) * pr * 1.45, Math.sin(sa) * pr * 1.45); }
          ctx.stroke();
        }
        ctx.restore();
      }

      // ═══ the glowing trail along the dance loop ═══
      var tp = [0, 0];
      function loopStroke(u0, u1, m, step) {
        var n = Math.max(1, Math.ceil((u1 - u0) / step)), i;
        loopPt(u0, m, tp); ctx.moveTo(tp[0], tp[1]);
        for (i = 1; i <= n; i++) { loopPt(u0 + (u1 - u0) * i / n, m, tp); ctx.lineTo(tp[0], tp[1]); }
      }
      function glowStroke(passes) {   // passes: [[style, width], …] — stroke the current path several times
        for (var i = 0; i < passes.length; i++) { ctx.strokeStyle = passes[i][0]; ctx.lineWidth = passes[i][1]; ctx.stroke(); }
      }

      // ─── koi state ───
      var KA = { L: 9.8, Lt: 5.0, ph: 0.3, uPeel: U_PEEL_A, bez: null, u: 0, b: 0, m: 0, per: CPER, amp: 0.05, wph: 0, alpha: 1, happy: false,
                 patches: [[0.12, 0, 0.095, 1.1], [0.37, -0.5, 0.085, 1.35], [0.5, 0.42, 0.095, 1.35], [0.67, -0.2, 0.08, 1.3], [0.84, 0.22, 0.055, 1.2]] };
      var KB = { L: 9.8, Lt: 5.0, ph: 2.1, uPeel: U_PEEL_B, bez: null, u: 0, b: 0, m: 0, per: CPER, amp: 0.05, wph: 0, alpha: 1, happy: false,
                 patches: [[0.42, 0.5, 0.065, 1.4], [0.58, -0.45, 0.055, 1.4], [0.74, 0.3, 0.05, 1.3]] };
      var KC = { L: 6.0, Lt: 3.2, ph: 4.0, uPeel: null, bez: BEZ_BABY, u: 0, b: 0, m: 1, per: HPER, amp: 0.06, wph: 0, alpha: 0, happy: false,
                 patches: [[0.13, 0, 0.11, 1.1], [0.45, 0.38, 0.1, 1.3], [0.66, -0.3, 0.085, 1.3]] };
      // approach along a peel curve: smooth decel from the loop speed to rest at the kiss
      function approach(t, tp0, len) {
        var span = tMeet - tp0, x = clamp01((t - tp0) / span), v0 = OMEGA * HPER * span / len;   // normalized start speed
        var a = v0 - 2, b = 3 - 2 * v0;                                                            // Hermite: f(0)=0,f(1)=1,f'(0)=v0,f'(1)=0
        return len * (a * x * x * x + b * x * x + v0 * x);
      }
      function swimPhase(t) { return t < tMeet ? t * 0.0125 : tMeet * 0.0125 + (t - tMeet) * 0.0068; }
      function morphAt(t) { return smooth(prog(t, T.morph)); }
      function updateKoi(K, t, uOff, tPeel, bez) {
        var mm = morphAt(t);
        K.m = mm; K.per = lerp(CPER, HPER, mm);
        if (t < tPeel) { K.bez = null; K.u = T.u0 + uOff + OMEGA * t; }
        else {
          K.bez = bez;
          K.b = approach(Math.min(t, tMeet), tPeel, bez.len);
          if (t > tMeet) K.b -= 0.22 * (0.5 - 0.5 * Math.cos((t - tMeet) * 0.009)) * clamp01((t - tMeet) / 300);
        }
        K.wph = swimPhase(t) + K.ph;
        K.amp = t < tMeet ? 0.055 : lerp(0.055, 0.03, clamp01((t - tMeet) / 500));
        K.happy = t > tMeet + 140;
      }

      var raf = 0, killed = false, t0 = performance.now();
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 300);
        cv.style.opacity = Math.min(clamp01(t / 240), gFade).toFixed(3);
        ctx.clearRect(0, 0, W, H);
        var hk = Lx.hk, top = Lx.top, i, k, q;
        var sinceK = t - tMeet;

        // 1. water, moon reflection, twinkles, drips
        ctx.drawImage(back, 0, 0, W, H);
        ctx.globalCompositeOperation = 'lighter';
        glowDot(sprCool, moon.x, moon.y, moon.r * 3.2, 0.32);
        ctx.globalCompositeOperation = 'source-over';
        var ms2 = moonSpr.width / DPR, sl = 12;
        for (k = 0; k < sl; k++) {
          var sh = ms2 / sl, off = Math.sin(t * 0.0042 + k * 0.7) * moon.r * 0.035;
          ctx.drawImage(moonSpr, 0, k * sh * DPR, moonSpr.width, sh * DPR, moon.x - ms2 / 2 + off, moon.y - ms2 / 2 + k * sh, ms2, sh + 0.6);
        }
        ctx.strokeStyle = hexA(waterCol, 0.22); ctx.lineWidth = Math.max(0.8, moon.r * 0.035);
        for (k = 0; k < 2; k++) {
          var ry = moon.y + (k - 0.5) * moon.r * 0.7 + Math.sin(t * 0.003 + k) * moon.r * 0.05;
          ctx.beginPath(); ctx.moveTo(moon.x - moon.r * 0.7, ry); ctx.quadraticCurveTo(moon.x, ry + moon.r * 0.06, moon.x + moon.r * 0.7, ry); ctx.stroke();
        }
        ctx.globalCompositeOperation = 'lighter';
        for (k = 0; k < 9; k++) {
          var gx = moon.x + Math.sin(k * 7.1 + t * 0.001) * moon.r * 1.6, gy = moon.y + moon.r * (1.2 + k * 0.28);
          var ga = Math.pow(Math.abs(Math.sin(t * 0.004 + k * 2.3)), 4) * 0.6;
          if (gy > H) continue;
          ctx.fillStyle = 'rgba(255,248,225,' + ga.toFixed(3) + ')';
          ctx.beginPath(); ctx.ellipse(gx, gy, moon.r * 0.28, Math.max(0.7, unit), 0, 0, TAU); ctx.fill();
        }
        for (k = 0; k < twinkles.length; k++) {
          var S = twinkles[k], sy = top + 14 + S.y * (H - top - 14), tv = Math.pow(0.5 + 0.5 * Math.sin(t / 1000 * S.rate + S.ph), 3);
          ctx.fillStyle = 'rgba(255,255,255,' + (0.75 * tv).toFixed(3) + ')';
          sparkPath(ctx, S.x * W, sy, (2.5 + 3 * tv) * S.r * unit + 1); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
        ctx.lineWidth = Math.max(1, 1.3 * unit);
        for (k = 0; k < drips.length; k++) {
          var D = drips[k];
          for (var dr = 0; dr < 2; dr++) {
            var dq = (t - D.at * dur - dr * 260) / 1500;
            if (dq <= 0 || dq >= 1) continue;
            ctx.strokeStyle = 'rgba(220,240,255,' + (0.4 * (1 - dq) * (1 - dq)).toFixed(3) + ')';
            ctx.beginPath(); ctx.arc(D.x, D.y, D.r * easeOut(dq) + 1, 0, TAU); ctx.stroke();
          }
        }

        // ═══ pond-unit space ═══
        ctx.save(); ctx.translate(Lx.ox, Lx.oy); ctx.scale(hk, hk);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        updateKoi(KA, t, 0, tPA, BEZ_A);
        updateKoi(KB, t, 0.5, tPB, BEZ_B);
        var mm = morphAt(t), uA = T.u0 + OMEGA * t;

        // 2. trails: short ribbons while they dance, then the lasting heart
        var done = clamp01((t - tPA) / 260);                       // the heart has closed
        var kissF = sinceK > 0 ? Math.exp(-sinceK / 380) : 0;
        var beatT = sinceK > 0 ? sinceK % 1050 : 0;
        var beat = sinceK > 0 ? Math.exp(-beatT / 110) * 0.4 + (beatT > 230 ? Math.exp(-(beatT - 230) / 130) * 0.25 : 0) : 0;
        var bloomQ = isSuper ? prog(t, T.bloom) : 0, heartFade = 1 - 0.75 * smooth(bloomQ);
        ctx.globalCompositeOperation = 'lighter';
        if (t < tPB + 400) {
          // a fading ribbon of light behind each koi — the yin-yang swirl while they circle
          var wl = Math.min(0.42, 0.12 + OMEGA * t), wfade = 1 - clamp01((t - tPB) / 400);
          for (var kk = 0; kk < 2; kk++) {
            var C0 = kk ? GOLD : KOHAKU, uh = Math.min(uA + kk * 0.5, kk ? U_PEEL_B : U_PEEL_A), ws = uh - wl;
            for (q = 0; q < 8; q++) {
              var wa = Math.pow((q + 1) / 8, 1.4) * wfade;
              ctx.beginPath(); loopStroke(ws + q / 8 * wl, ws + (q + 1) / 8 * wl + 0.003, mm, 0.008);
              glowStroke([[hexA(C0.wake, 0.16 * wa), 1.8], [hexA(C0.wake, 0.42 * wa), 0.62], [hexA('#FFFFFF', 0.65 * wa), 0.15]]);
            }
          }
        }
        // the lasting heart-trail (both halves, on the current loop shape)
        var hA = Math.min(uA, U_PEEL_A), hB = Math.min(uA + 0.5, U_PEEL_A + 0.5);
        var lA0 = TRAIL0, lB0 = TRAIL0 + 0.5;
        var heartGlow = (1 + 0.8 * kissF + beat) * heartFade;
        if (done >= 1) {
          ctx.beginPath();
          for (i = 0; i < HPOLY.length; i++) { if (i) ctx.lineTo(HPOLY[i][0], HPOLY[i][1]); else ctx.moveTo(HPOLY[i][0], HPOLY[i][1]); }
          ctx.closePath();
          var fillA = (0.08 + 0.1 * kissF + 0.06 * beat) * heartFade;
          ctx.fillStyle = hexA(heartCol, fillA); ctx.fill();
          glowStroke([[hexA(heartCol, 0.13 * heartGlow), 2.6], [hexA(heartCol, 0.28 * heartGlow), 1.2], [hexA(heartHi, 0.36 * heartGlow), 0.46], [hexA('#FFFFFF', 0.85 * heartFade), 0.13]]);
        } else {
          ctx.beginPath();
          if (hA > lA0) loopStroke(lA0, hA, mm, 0.005);
          if (hB > lB0) loopStroke(lB0, hB, mm, 0.005);
          glowStroke([[hexA(heartCol, 0.13), 2.6], [hexA(heartCol, 0.28), 1.2], [hexA(heartHi, 0.36), 0.46], [hexA('#FFFFFF', 0.85), 0.13]]);
          // bright tips where the light is being laid
          var tips = [[hA, hA > lA0], [hB, hB > lB0]];
          for (k = 0; k < 2; k++) if (tips[k][1]) { loopPt(tips[k][0], mm, tp); glowDot(sprPink, tp[0], tp[1], 2.2, 0.85); }
        }
        // glints riding the trail
        for (k = 0; k < trailGlints.length; k++) {
          var G = trailGlints[k], gu = (G.u + t * 0.00006) % 1;
          var uu = gu < TRAIL0 ? gu + 1 : gu;   // map onto the drawn ranges [TRAIL0, TRAIL0 + 1)
          var shown = done >= 1 || (uu >= lA0 && uu <= hA) || (uu >= lB0 && uu <= hB);
          if (!shown) continue;
          loopPt(uu, done >= 1 ? 1 : mm, tp);
          var gv = Math.pow(0.5 + 0.5 * Math.sin(t * 0.001 * G.rate + G.ph), 2) * heartFade;
          glowDot(sprPink, tp[0], tp[1], 1.4 * (0.6 + gv), 0.7 * gv);
          ctx.fillStyle = hexA(k % 3 ? '#FFFFFF' : accent, 0.4 + 0.6 * gv);
          sparkPath(ctx, tp[0], tp[1], 0.55 * (0.5 + gv)); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';

        // 3. kiss ripple rings on the water
        if (sinceK > 0) {
          for (k = 0; k < 3; k++) {
            var rq = (sinceK - k * 200) / (isSuper ? 1500 : 1150);
            if (rq <= 0 || rq >= 1) continue;
            ctx.strokeStyle = hexA(k % 2 ? '#FFFFFF' : heartHi, 0.6 * Math.pow(1 - rq, 1.4));
            ctx.lineWidth = 0.12 + 0.25 * (1 - rq);
            ctx.beginPath(); ctx.arc(MC[0], MC[1], 1.5 + 14.5 * easeOut(rq), 0, TAU); ctx.stroke();
          }
        }

        // 4. the koi
        if (isSuper) {
          var bq = prog(t, T.baby);
          if (bq > 0) {
            KC.b = BEZ_BABY.len * (1 - Math.pow(1 - bq, 2.2)) - (bq >= 1 ? 0.15 * (0.5 - 0.5 * Math.cos((t - ms(T.baby[1])) * 0.008)) : 0);
            KC.alpha = clamp01(bq * 4); KC.wph = t * 0.014 + KC.ph; KC.amp = lerp(0.07, 0.035, bq); KC.happy = bq >= 1 && t > ms(T.baby[1]) + 250;
            drawKoi(KC, t, BABY);
          }
        }
        drawKoi(KB, t, GOLD);
        drawKoi(KA, t, KOHAKU);

        // 5. the kiss: a little heart pops up between the noses, sparkles fly
        if (sinceK > 0) {
          ctx.globalCompositeOperation = 'lighter';
          var fq = clamp01(sinceK / 600);
          if (fq < 1) glowDot(sprPink, MC[0], MC[1], 2 + 6 * easeOut(fq), 0.95 * (1 - fq));
          var sq2 = clamp01(sinceK / 750);
          if (sq2 < 1) {
            for (k = 0; k < kissSparks.length; k++) {
              var KS = kissSparks[k], kr = (1.2 + 5.5 * easeOut(sq2)) * KS.sp;
              var kx = MC[0] + Math.cos(KS.a) * kr, ky = MC[1] + Math.sin(KS.a) * kr;
              ctx.fillStyle = hexA(KS.heart ? heartHi : (k % 3 ? '#FFFFFF' : accent), 1 - sq2);
              if (KS.heart) heartShape(ctx, kx, ky, 0.55 * (1 - sq2 * 0.4)); else sparkPath(ctx, kx, ky, 0.7 * (1 - sq2 * 0.5));
              ctx.fill();
            }
          }
          ctx.globalCompositeOperation = 'source-over';
          var hq3 = clamp01(sinceK / 420), hrise = easeOut(clamp01(sinceK / 1000));
          var hs = (hq3 > 0 ? easeOutBack(hq3) : 0) * 1.6 * (1 + 0.08 * Math.sin(sinceK * 0.012));
          var hxk = MC[0] + 0.6 + 3.6 * hrise + Math.sin(sinceK * 0.004) * 0.25, hyk = MC[1] - 0.8 - 4.4 * hrise;
          var ha2 = clamp01((dur - t) / 400);
          if (isSuper) ha2 *= 1 - smooth(prog(t, [T.bloom[0], T.bloom[1] + 0.04]));
          if (hs > 0 && ha2 > 0) {
            ctx.globalAlpha = ha2;
            ctx.globalCompositeOperation = 'lighter';
            glowDot(sprPink, hxk, hyk, hs * 2.8, 0.8);
            ctx.globalCompositeOperation = 'source-over';
            ctx.globalAlpha = ha2;
            heartShape(ctx, hxk, hyk, hs);
            var hgr = ctx.createLinearGradient(hxk, hyk - hs, hxk, hyk + hs);
            hgr.addColorStop(0, heartHi); hgr.addColorStop(1, heartCol);
            ctx.fillStyle = hgr; ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 0.12; ctx.stroke();
            ctx.fillStyle = 'rgba(255,255,255,.8)';
            ctx.beginPath(); ctx.ellipse(hxk - hs * 0.38, hyk - hs * 0.3, hs * 0.2, hs * 0.12, -0.6, 0, TAU); ctx.fill();
            ctx.globalAlpha = 1;
          }
        }
        ctx.restore();

        // 6. lily pads (koi glide under them) + lotus flowers
        ctx.drawImage(front, 0, 0, W, H);
        for (k = 0; k < lotuses.length; k++) {
          var L0 = lotuses[k], lo = 1, lg = 0.35;
          if (isSuper) {
            var ls = T.lotus[k], lq = prog(t, [ls, ls + T.lotusLen]);
            lo = lq; lg = 0.2 + 0.6 * lq + (lq > 0 && lq < 1 ? 0.6 * Math.sin(lq * Math.PI) : 0);
          }
          drawLotus(L0, lo, t, lg);
        }

        // 7. super: lanterns float up out of the opened lotuses and drift over the water
        if (isSuper) {
          for (k = 0; k < lanterns.length; k++) {
            var LN = lanterns[k], L1 = lotuses[LN.lot];
            if (!L1) continue;
            var rel = ms(T.lotus[LN.lot] + T.lotusLen * 0.5) + LN.k * 230, lt = (t - rel) / 1000;
            if (lt <= 0) continue;
            // it pops out of the flower, then floats up and away, swaying
            var side = [-1, 1, 0.15][LN.k], lsz = Math.max(11, hk * 1.45) * (0.4 + 0.6 * easeOutBack(clamp01(lt * 2.2)));
            var lxp = L1.x + side * (1 - Math.exp(-lt * 1.4)) * hk * 4.6 * LN.sp + Math.sin(lt * 2.4 + LN.ph) * hk * 0.5;
            var lyp = L1.y - lsz * 0.4 - (1 - Math.exp(-lt * 3)) * hk * 1.6 - lt * hk * (3.4 + LN.k * 0.9) * LN.sp;
            var lal = clamp01(lt * 4) * clamp01((lyp - top - lsz * 2.4) / (lsz * 2)) * clamp01((dur - t) / 450);
            if (lal <= 0) continue;
            var fl = 0.85 + 0.15 * Math.sin(t * 0.019 + LN.ph * 3), lrot = Math.sin(lt * 2.4 + LN.ph + 1) * 0.12;
            ctx.globalCompositeOperation = 'lighter';
            glowDot(sprWarm, lxp, lyp, lsz * 3.6, 0.6 * lal * fl);
            ctx.globalCompositeOperation = 'source-over';
            ctx.save(); ctx.translate(lxp, lyp); ctx.rotate(lrot); ctx.globalAlpha = lal;
            var lw = lsz * 0.82;
            var lgr = ctx.createRadialGradient(-lw * 0.15, lsz * 0.05, lsz * 0.08, 0, 0, lsz * 1.05);
            lgr.addColorStop(0, '#FFFCE6'); lgr.addColorStop(0.45, mixHex('#FFC45A', accent, 0.3)); lgr.addColorStop(1, mixHex('#F0602E', primary, 0.15));
            ctx.fillStyle = lgr; ctx.beginPath(); ctx.ellipse(0, 0, lw, lsz, 0, 0, TAU); ctx.fill();
            ctx.strokeStyle = 'rgba(160,50,25,.5)'; ctx.lineWidth = Math.max(0.7, lsz * 0.06);
            ctx.beginPath();
            ctx.ellipse(0, 0, lw * 0.4, lsz * 0.97, 0, 0, TAU);
            ctx.moveTo(lw * 0.78, -lsz * 0.6); ctx.quadraticCurveTo(lw * 0.95, 0, lw * 0.78, lsz * 0.6);
            ctx.moveTo(-lw * 0.78, -lsz * 0.6); ctx.quadraticCurveTo(-lw * 0.95, 0, -lw * 0.78, lsz * 0.6);
            ctx.stroke();
            ctx.fillStyle = '#D9962C'; ctx.strokeStyle = '#8A4A14'; ctx.lineWidth = Math.max(0.6, lsz * 0.04);
            ctx.beginPath(); ctx.rect(-lw * 0.42, -lsz * 1.1, lw * 0.84, lsz * 0.2); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.rect(-lw * 0.42, lsz * 0.9, lw * 0.84, lsz * 0.2); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = mixHex('#E8504A', primary, 0.3); ctx.lineWidth = Math.max(0.8, lsz * 0.07);
            ctx.beginPath(); ctx.moveTo(0, lsz * 1.1); ctx.quadraticCurveTo(Math.sin(t * 0.006 + LN.ph) * lsz * 0.15, lsz * 1.35, 0, lsz * 1.55); ctx.stroke();
            ctx.fillStyle = 'rgba(255,255,255,.55)';
            ctx.beginPath(); ctx.ellipse(-lw * 0.42, -lsz * 0.35, lw * 0.12, lsz * 0.28, -0.15, 0, TAU); ctx.fill();
            ctx.restore();
            ctx.globalAlpha = 1;
          }
        }

        // 8. super: the heart blooms into a ring of light petals that drift outward
        if (isSuper && bloomQ > 0) {
          var bt = Math.max(0, t - ms(T.bloom[1])) / 1000, eb = easeInOut(bloomQ);
          var ringR = 12.9 + 6.5 * (1 - Math.exp(-bt * 1.1)), spin = bt * 0.18;
          var ringKX = Math.min(1.12, (W / (2 * hk) - 4.6) / 12.9);        // keep the formed ring on narrow screens
          ctx.globalCompositeOperation = 'lighter';
          if (bloomQ < 1) glowDot(sprPink, SX(0), SY(CY), hk * (6 + 10 * eb), 0.5 * Math.sin(bloomQ * Math.PI));
          ctx.globalCompositeOperation = 'source-over';
          for (k = 0; k < petals.length; k++) {
            var PT = petals[k], inner = PT.ring === 1;
            heartPt(PT.u, tp);
            var ang0 = Math.atan2(tp[1] - CY, tp[0]), ang = ang0 + (inner ? -spin * 1.4 : spin);
            var rr2 = (inner ? ringR * 0.7 - 1.5 * (1 - Math.exp(-bt * 1.1)) : ringR) + Math.sin(bt * 2 + PT.ph) * 0.35;
            var ux = lerp(tp[0], Math.cos(ang) * rr2 * ringKX, eb), uy = lerp(tp[1], CY + Math.sin(ang) * rr2 * 0.9, eb);
            var px2 = SX(ux), py2 = SY(uy), prot = lerp(ang0, ang, eb);
            var psz = hk * lerp(1.4, inner ? 3.4 : 5.2, eb) * (1 + 0.08 * Math.sin(t * 0.01 + PT.ph));
            var tipY = py2 + Math.min(0, Math.sin(prot)) * psz * 0.92 - psz * 0.3;       // highest point of the sprite
            var pa = clamp01(bloomQ * 3) * clamp01((tipY - top) / (psz * 0.5)) * clamp01((dur - t) / 500) * (1 - 0.5 * clamp01(bt / 1.2));
            if (inner) pa *= 0.85;
            if (pa <= 0) continue;
            ctx.save(); ctx.translate(px2, py2); ctx.rotate(prot + Math.PI / 2);
            ctx.globalAlpha = pa; ctx.globalCompositeOperation = 'lighter';
            ctx.drawImage(petalSpr[inner ? 1 : 0], -psz * 0.29, -psz * 0.9, psz * 0.57, psz);
            ctx.restore();
          }
          // a spray of sparkles as it opens
          var spq = clamp01((t - ms(T.bloom[0]) - 0.6 * (ms(T.bloom[1]) - ms(T.bloom[0]))) / 900);
          if (spq > 0 && spq < 1) {
            ctx.globalCompositeOperation = 'lighter';
            for (k = 0; k < 16; k++) {
              var sa2 = k / 16 * TAU + 0.2, srr = (12 + 9 * easeOut(spq)) * (k % 2 ? 1 : 0.85);
              var spx = SX(Math.cos(sa2) * srr), spy = SY(CY + Math.sin(sa2) * srr);
              if (spy < top + 8) continue;
              ctx.fillStyle = hexA(k % 3 === 0 ? accent : k % 3 === 1 ? '#FFFFFF' : heartHi, 1 - spq);
              sparkPath(ctx, spx, spy, hk * 0.7 * (1 - spq * 0.5)); ctx.fill();
            }
          }
          ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
        }

        // 9. fireflies drifting over the pond
        ctx.globalCompositeOperation = 'lighter';
        for (k = 0; k < flies.length; k++) {
          var F = flies[k];
          var fx = F.x * W + Math.sin(t * 0.0007 * F.sp + F.ph) * 0.04 * W;
          var fy = top + 30 + F.y * (H - top - 40) + Math.sin(t * 0.0012 * F.sp + F.ph * 1.7) * Math.min(hk * 0.8, 14);
          var fa = (0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * 0.004 * F.sp + F.ph * 3), 2));
          glowDot(sprWarm, fx, fy, (10 * F.r) * unit + 4, 0.7 * fa);
          ctx.fillStyle = 'rgba(255,251,216,' + fa.toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(fx, fy, 1.5 * unit + 0.6, 0, TAU); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';

        // 10. praise + points
        var tq = clamp01((t - txtAt) / 320);
        txt.style.transform = 'translate(-50%,-50%) scale(' + (tq > 0 ? easeOutBack(tq) * (1 + 0.03 * Math.sin(t * 0.004)) : 0) + ')';
        txt.style.opacity = String(Math.min(tq * 2, 1) * gFade);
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
        moonSpr = null; sprWarm = sprPink = sprCool = sprWhite = null; petalSpr = null;
      };
    }
  });
})();
