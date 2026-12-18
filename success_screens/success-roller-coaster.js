/* success-roller-coaster.js — מסך הצלחה: רַכֶּבֶת הֲרִים 🎢
   לונה-פארק בלילה. מסילת רכבת הרים צבעונית — גבעת עלייה תלולה משמאל, ירידה
   חדה ולולאה אנכית שלמה — על עמודי פלדה ותמוכות סריג, ולאורכה שרשרת נורות
   עגולות בצבעי הסקין, כבויות עד שהקרון עובר. קרון מבריק וחייכן (פרצוף על
   החרטום: עיניים גדולות עם ניצוץ, סומק וחיוך, ופנס קטן) ובו שלושה נוסעים
   חמודים — ארנבונה, חתלתולה ודובון — מטפס בגבעה "קליק-קליק" בקפיצות קטנות
   (ניצוצות זעירים בכל נקישה) והנורות נדלקות מאחוריו אחת-אחת; למעלה הוא נעצר
   ומתנדנד מעל התהום (עיניים גדולות, פה "אוֹ"), צולל — הידיים למעלה והאוזניים
   מתנופפות ברוח — ודוהר בלולאה שלמה (גם הפוך!) ומשאיר שובל אור זוהר, טבעת
   הנורות נדלקת סביבו, הוא בולם בניצוצות בתוך הלולאה, והנורות רצות במרדף
   והזיקוקים מתפוצצים מעל — כולם מנופפים בעיניים צוחקות.
   בסופר: הלולאה בצורת לב; הקרון מקיף אותה פעמיים, ובסיבוב השני הלב כולו נדלק,
   זוהר ופועם; הנורות מתחלפות בצבעי הקשת בריצה, השובל צבעוני, ומופע זיקוקים
   גדול עם זיקוק בצורת לב.
   נרשם לפי החוזה ב-success_screens_spec.md — ללא גלובלים מלבד window.SUCCESS;
   cleanup מסיר הכל (canvas, טקסט, rAF, מאזין resize). קריא מעל הכיסוי הכהה. */
(function () {
  'use strict';
  window.SUCCESS = window.SUCCESS || {};
  window.SUCCESS.styles = window.SUCCESS.styles || [];

  var TAU = Math.PI * 2, DEG = Math.PI / 180;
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
  function hsl2hex(h, s, l) {
    h = ((h % 360) + 360) % 360; s /= 100; l /= 100;
    var c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2, r, g, b;
    if (h < 60) { r = c; g = x; b = 0; } else if (h < 120) { r = x; g = c; b = 0; } else if (h < 180) { r = 0; g = c; b = x; }
    else if (h < 240) { r = 0; g = x; b = c; } else if (h < 300) { r = x; g = 0; b = c; } else { r = c; g = 0; b = x; }
    return '#' + (1 << 24 | Math.round((r + m) * 255) << 16 | Math.round((g + m) * 255) << 8 | Math.round((b + m) * 255)).toString(16).slice(1);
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
  function rrect(ctx, x, y, w, h, r) {
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }

  // ─── track geometry, in "track units" (the loop is ~1.35 tall), y down, the flat rail at y = 0 ───
  // (G: the lift's height/steepness — a taller, steeper lift on narrow portrait screens)
  var R_IN = 0.3, R_CR = 0.24, A_DR = 74 * DEG, R_VA = 0.34;
  // the normal loop: a round loop-the-loop on wide screens, a slightly taller teardrop on narrow ones
  // (tear: entry/exit arcs of radius rb turning a, straight flanks, a top arc of radius rt)
  var G_WIDE = { TOP_H: 1.45, A_IN: 62 * DEG, FLAT: 0.26, tear: { a: 90 * DEG, rb: 0.55, rt: 0.55 } },
      G_NARROW = { TOP_H: 1.8, A_IN: 67 * DEG, FLAT: 0.16, tear: { a: 100 * DEG, rb: 0.47, rt: 0.38 } };
  // heart-shaped loop (super): rounded tip, two straight flanks, two lobes, a rounded notch
  var HA = 48 * DEG, HG = 50 * DEG, HB = Math.PI + HG - HA, HRL = 0.32, HRT = 0.14, HRD = 0.07;
  var STEP = 0.008, BRK = 0.12;           // sample spacing; the car stops BRK units past the loop's bottom

  function builder(rec) {
    var B = { x: 0, y: 0, h: 0, s: 0, X: [], Y: [], HD: [], S: [] };
    function push() { if (rec) { B.X.push(B.x); B.Y.push(B.y); B.HD.push(B.h); B.S.push(B.s); } }
    B.start = function (x, y, h) { B.x = x; B.y = y; B.h = h; push(); };
    B.line = function (L) {
      if (L <= 0) return;
      var n = Math.max(1, Math.ceil(L / STEP)), dx = Math.cos(B.h) * L / n, dy = Math.sin(B.h) * L / n;
      for (var i = 0; i < n; i++) { B.x += dx; B.y += dy; B.s += L / n; push(); }
    };
    B.arc = function (R, dh) {                // turn the heading by dh (canvas sense) on a circle of radius R
      var sg = dh < 0 ? -1 : 1, L = Math.abs(dh) * R, n = Math.max(2, Math.ceil(L / STEP));
      var cx = B.x - sg * R * Math.sin(B.h), cy = B.y + sg * R * Math.cos(B.h), h0 = B.h;
      for (var i = 1; i <= n; i++) {
        var ph = h0 + dh * i / n;
        B.x = cx + sg * R * Math.sin(ph); B.y = cy - sg * R * Math.cos(ph); B.h = ph; B.s += L / n; push();
      }
    };
    return B;
  }
  function heartLoop(B, Ls) {
    B.arc(HRT, -HA); B.line(Ls); B.arc(HRL, -HB); B.arc(HRD, 2 * HG); B.arc(HRL, -HB); B.line(Ls); B.arc(HRT, -HA);
  }
  function tearLoop(B, P, Ls) {
    B.arc(P.rb, -P.a); B.line(Ls); B.arc(P.rt, -(TAU - 2 * P.a)); B.line(Ls); B.arc(P.rb, -P.a);
  }
  // flank lengths that close each loop exactly (both flanks add Ls·cos(angle) to x)
  var HEART_LS = (function () { var B = builder(false); B.start(0, 0, 0); heartLoop(B, 0); return -B.x / (2 * Math.cos(HA)); })();
  function tearLs(P) {
    if (Math.abs(Math.cos(P.a)) < 1e-6) return 0;
    var B = builder(false); B.start(0, 0, 0); tearLoop(B, P, 0); return -B.x / (2 * Math.cos(P.a));
  }
  function buildTrack(G, heart, laps) {
    var B = builder(true), M = { loops: [] }, TOP_H = G.TOP_H, A_IN = G.A_IN;
    B.start(-3, 0, 0);
    B.line(3);
    M.lift0 = B.s; M.lift0x = B.x;
    B.arc(R_IN, -A_IN);
    B.line((TOP_H - (R_IN + R_CR) * (1 - Math.cos(A_IN))) / Math.sin(A_IN));
    M.crest0 = B.s;
    B.arc(R_CR, A_IN);
    M.top = B.s; M.topX = B.x; M.topY = B.y;
    B.arc(R_CR, A_DR);
    B.line((TOP_H - (R_CR + R_VA) * (1 - Math.cos(A_DR))) / Math.sin(A_DR));
    B.arc(R_VA, -A_DR);
    M.valley = B.s;
    B.line(G.FLAT);
    M.loopX = B.x;
    for (var k = 0; k < laps; k++) {
      var a = B.s;
      if (heart) heartLoop(B, HEART_LS); else tearLoop(B, G.tear, tearLs(G.tear));
      M.loops.push([a, B.s]);
      B.x = M.loopX; B.y = 0;
    }
    M.loopLen = M.loops[0][1] - M.loops[0][0];
    B.line(4.5);
    M.end = B.s;
    var i, x0 = 1e9, x1 = -1e9, y0 = 0, ix0 = 0, ix1 = 0;
    for (i = 0; i < B.S.length; i++) {
      if (B.S[i] < M.loops[0][0] || B.S[i] > M.loops[0][1]) continue;
      if (B.X[i] < x0) { x0 = B.X[i]; ix0 = i; }
      if (B.X[i] > x1) { x1 = B.X[i]; ix1 = i; }
      y0 = Math.min(y0, B.Y[i]);
    }
    M.lx0 = x0; M.lx1 = x1; M.ltop = y0; M.lyL = B.Y[ix0]; M.lyR = B.Y[ix1];
    return { X: B.X, Y: B.Y, HD: B.HD, S: B.S, n: B.S.length, m: M };
  }
  function idxAt(P, s) {
    var lo = 0, hi = P.n - 1;
    if (s <= P.S[0]) return 0;
    if (s >= P.S[hi]) return hi - 1;
    while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (P.S[mid] <= s) lo = mid; else hi = mid; }
    return lo;
  }
  function ptAt(P, s, out) {
    var i = idxAt(P, s), f = clamp01((s - P.S[i]) / ((P.S[i + 1] - P.S[i]) || 1));
    out.x = lerp(P.X[i], P.X[i + 1], f); out.y = lerp(P.Y[i], P.Y[i + 1], f); out.h = lerp(P.HD[i], P.HD[i + 1], f); out.i = i;
    return out;
  }

  // 60 points evenly spaced (by arc length) around a unit heart, centred: lobes ≈ −0.85, tip ≈ +0.85
  var HEART_PTS = (function () {
    var N = 720, xs = [], ys = [], cl = [0], i, j = 0, k, out = [];
    for (i = 0; i <= N; i++) {
      var t = i / N * TAU, sn = Math.sin(t);
      xs.push(16 * sn * sn * sn / 17);
      ys.push(-(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17 - 0.15);
      if (i) cl.push(cl[i - 1] + Math.sqrt((xs[i] - xs[i - 1]) * (xs[i] - xs[i - 1]) + (ys[i] - ys[i - 1]) * (ys[i] - ys[i - 1])));
    }
    for (k = 0; k < 60; k++) {
      var want = cl[N] * k / 60;
      while (cl[j + 1] < want) j++;
      var f = (want - cl[j]) / ((cl[j + 1] - cl[j]) || 1);
      out.push([lerp(xs[j], xs[j + 1], f), lerp(ys[j], ys[j + 1], f)]);
    }
    return out;
  })();

  var FUR = {
    bunny:  { fur: '#FFFFFF', sh: '#E6D8F0', inner: '#FFAFCB', line: '#5B3A66' },
    kitten: { fur: '#FFC680', sh: '#F29A4C', inner: '#FFB0BE', line: '#6A3A1E' },
    bear:   { fur: '#C98C5C', sh: '#9E643A', inner: '#F3CDA6', line: '#4A2A16' }
  };

  window.SUCCESS.styles.push({
    name: 'roller-coaster',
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

      var GOLD = '#FFD45E';
      var heartCol = mixHex('#FF6FAE', primary, 0.3), heartHi = mixHex(heartCol, '#FFFFFF', 0.55);
      var railCol = mixHex(primary, '#FFFFFF', 0.3), railHi = mixHex(primary, '#FFFFFF', 0.8), railDk = mixHex(primary, '#140C24', 0.5);
      var steel = mixHex('#463E66', primary, 0.12), steelDk = mixHex('#251E3A', primary, 0.08);
      var carTop = mixHex(primary, '#FFFFFF', 0.4), carBot = mixHex(primary, '#2A1240', 0.42), carLine = mixHex(primary, '#1C0C26', 0.78);
      var BULB = [accent, mixHex(primary, '#FFFFFF', 0.25), glow, GOLD, mixHex(heartCol, '#FFFFFF', 0.25)];
      var HUES = [];
      for (var hh = 0; hh < 12; hh++) HUES.push(hsl2hex(hh * 30, 100, 63));

      // ─── tracks: TD is drawn, TM is ridden (super rides the heart loop twice) ───
      var NARROW = (root.clientWidth || window.innerWidth || 342) < (root.clientHeight || window.innerHeight || 455) * 0.9;
      var G = NARROW ? G_NARROW : G_WIDE, CK = NARROW ? 1.28 : 1.12;     // CK: the car's size vs the track
      var TD = buildTrack(G, isSuper, 1), TM = isSuper ? buildTrack(G, true, 2) : TD, MD = TD.m, M = TM.m;
      var lastLoop = M.loops[M.loops.length - 1];

      // ─── timeline (fractions of dur) ───
      var T = isSuper
        ? { climb: [0.04, 0.235], steps: 8, creep: [0.235, 0.285], ride: [0.305, 0.625], txt: 0.34, blink: 0.13 }
        : { climb: [0.05, 0.35], steps: 7, creep: [0.35, 0.42], ride: [0.445, 0.72], txt: 0.5, blink: 0.22 };
      function ms(f) { return f * dur; }
      function prog(t, r) { return clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)); }
      var tStop = ms(T.ride[1]), RIDE_MS = ms(T.ride[1] - T.ride[0]);

      // ─── motion along TM: chain lift in clicky steps, creep over the crest, then gravity ───
      var sStart = NARROW ? M.lift0 + 0.4 : M.lift0 - 0.03, sChain = M.crest0, sHold = M.top + 0.035;
      var sBrake = lastLoop[1] + 0.005, sStop = lastLoop[1] + BRK;
      var iH = idxAt(TM, sHold), iS = Math.min(TM.n - 1, idxAt(TM, sStop) + 1);
      var phS = [], phT = [], phTot = 0;
      (function () {
        var v2B = 0.45 * 2 * (0 - M.topY + 0.05), vB = Math.sqrt(v2B);
        function v(i) {
          var s = TM.S[i], v2;
          if (s >= sBrake) return Math.max(0.02, vB * Math.pow(clamp01(1 - (s - sBrake) / (sStop - sBrake)), 0.6));
          v2 = 2 * (TM.Y[i] - M.topY + 0.05);
          var r = (s - lastLoop[0] - 0.55 * M.loopLen) / (0.45 * M.loopLen);
          if (r > 0) v2 *= lerp(1, 0.45, clamp01(r));           // the brakes take hold on the last stretch
          return Math.sqrt(Math.max(0.004, v2));
        }
        var tt = 0, vp = v(iH);
        phS.push(TM.S[iH]); phT.push(0);
        for (var i = iH + 1; i <= iS; i++) {
          var vi = v(i), ds = TM.S[i] - TM.S[i - 1];
          tt += ds / Math.max(0.03, (vp + vi) / 2); vp = vi;
          phS.push(Math.min(TM.S[i], sStop)); phT.push(tt);
        }
        phTot = tt;
      })();
      function climbF(p) {
        var n = T.steps, u = clamp01(p) * n, k = Math.floor(u), f = u - k;
        if (k >= n) return 1;
        return (k + smooth(f / 0.6)) / n;
      }
      function sAtTime(t) {
        if (t <= ms(T.climb[1])) return lerp(sStart, sChain, climbF(prog(t, T.climb)));
        if (t <= ms(T.ride[0])) return lerp(sChain, sHold, easeInOut(prog(t, T.creep)));
        var tw = (t - ms(T.ride[0])) / RIDE_MS;
        if (tw >= 1) return sStop;
        var tp = tw * phTot, lo = 0, hi = phT.length - 1;
        while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (phT[mid] <= tp) lo = mid; else hi = mid; }
        return lerp(phS[lo], phS[hi], clamp01((tp - phT[lo]) / ((phT[hi] - phT[lo]) || 1)));
      }
      // when does the car pass a given arc length? (table on a 4 ms grid)
      var TS = 4, NT = Math.ceil(dur / TS) + 1, sTab = new Float64Array(NT);
      for (var ti = 0; ti < NT; ti++) sTab[ti] = sAtTime(ti * TS);
      function passT(s) {
        if (s < sStart) return 120 + (sStart - s) * 260;
        if (s > sStop) return tStop + 90 + (s - sStop) * 230;
        var lo = 0, hi = NT - 1;
        if (sTab[hi] < s) return Infinity;
        while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (sTab[mid] >= s) hi = mid; else lo = mid; }
        return (sTab[lo] >= s ? lo : hi) * TS;
      }
      var tPass = new Float64Array(TM.n);
      (function () { var k = 0; for (var i = 0; i < TM.n; i++) { while (k < NT && sTab[k] < TM.S[i]) k++; tPass[i] = k < NT ? k * TS : Infinity; } })();
      var tBrake = passT(sBrake);
      var tLap2 = isSuper ? passT(M.loops[1][0]) : Infinity, tLap2End = isSuper ? passT(M.loops[1][1]) : Infinity;

      // ─── the light-bulb rail (mounted on the lower spine) ───
      var BOFF = 0.047, BSP = 0.088;
      var bulbs = [];
      (function () {
        var q = {}, k = 0;
        for (var sb = MD.lift0 - 1.4; sb < MD.end - 0.2; sb += BSP, k++) {
          ptAt(TD, sb, q);
          var inLoop = sb >= MD.loops[0][0] && sb <= MD.loops[0][1];
          var sm = sb > MD.loops[0][1] ? sb + (M.loops.length - 1) * M.loopLen : sb;
          bulbs.push({ x: q.x - Math.sin(q.h) * BOFF, y: q.y + Math.cos(q.h) * BOFF, k: k, col: BULB[k % BULB.length], loop: inLoop,
                       t1: passT(sm), t2: isSuper && inLoop ? passT(sb + M.loopLen) : Infinity });
        }
      })();
      var NBULB = bulbs.length, bsx = new Float64Array(NBULB), bsy = new Float64Array(NBULB), bbr = new Float64Array(NBULB), bci = [];

      // ─── fireworks ───
      var FW = [], LAUNCH = 380;
      function addFW(u, v, at, Rk, n, cols, kind) {
        var P = [];
        for (var i = 0; i < n; i++)
          P.push({ a: i / n * TAU + rnd(-0.05, 0.05), sp: kind === 'heart' ? 1 : kind === 'double' && i % 2 ? rnd(0.48, 0.58) : rnd(0.84, 1),
                   c: kind === 'double' ? (i % 2 ? 1 : 0) % cols.length : i % cols.length, ph: rnd(0, TAU) });
        FW.push({ u: u, v: v, at: at, Rk: Rk, n: n, cols: cols, kind: kind, P: P, x0: rnd(-0.1, 0.1), life: kind === 'heart' ? 1.9 : 1.45 });
      }
      var whiteP = mixHex(primary, '#FFFFFF', 0.6);
      if (isSuper) {
        addFW(0.14, 0.5, 0.47, 0.36, 30, [HUES[0], HUES[1]], 'ring');
        addFW(0.86, 0.44, 0.53, 0.36, 30, [HUES[4], HUES[6]], 'ring');
        addFW(0.18, 0.32, 0.635, 0.5, 40, [primary, whiteP], 'double');
        addFW(0.82, 0.28, 0.66, 0.5, 40, [accent, GOLD], 'ring');
        addFW(0.5, 0.02, 0.69, 0.72, 60, [heartCol, heartHi, '#FFFFFF'], 'heart');
        addFW(0.27, 0.58, 0.75, 0.44, 36, [glow, '#FFFFFF'], 'ring');
        addFW(0.74, 0.56, 0.78, 0.46, 36, [HUES[2], HUES[9]], 'double');
        addFW(0.1, 0.16, 0.81, 0.38, 30, [HUES[10], GOLD], 'ring');
        addFW(0.9, 0.14, 0.83, 0.38, 30, [HUES[5], '#FFFFFF'], 'ring');
      } else {
        addFW(0.14, 0.46, 0.625, 0.48, 36, [primary, whiteP], 'ring');
        addFW(0.84, 0.3, 0.675, 0.52, 40, [accent, GOLD], 'double');
        addFW(0.36, 0.1, 0.72, 0.5, 40, [glow, '#FFFFFF'], 'ring');
        addFW(0.64, 0.46, 0.765, 0.4, 32, [heartCol, GOLD], 'ring');
      }

      // ─── canvas, DPR-aware, re-fitted on resize ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var back = document.createElement('canvas'), front = document.createElement('canvas');
      var W = 0, H = 0, unit = 1, DPR = 1;
      var Lx = {}, heartP = null;
      function SX(x) { return Lx.ox + x * Lx.s; }
      function SY(y) { return Lx.gy + y * Lx.s; }

      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        var top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        var ck = CK, q = {};
        ptAt(TD, sStart, q);                         // the car's back end (and its tilted riders) at the start
        var x0 = q.x - ck * (0.36 * Math.cos(q.h) + 0.44 * Math.abs(Math.sin(q.h))) - 0.03, x1 = MD.loopX + Math.max(MD.lx1 - MD.loopX + 0.07, BRK + 0.33 * ck) + 0.08;
        var yT = -(G.TOP_H + 0.5 * ck), yB = 0.17;     // ground → the summit + the car (ears up) on it
        var s = Math.min(W * 0.96 / (x1 - x0), (H * 0.97 - top) / (yB - yT));
        var left = Math.max(0, H * 0.97 - top - (yB - yT) * s);
        Lx.s = s; Lx.ck = ck; Lx.top = top; Lx.narrow = NARROW;
        Lx.ox = W / 2 - (x0 + x1) / 2 * s;
        Lx.gy = top - yT * s + left * 0.72;
        Lx.groundY = Lx.gy + 0.13 * s;
        Lx.fwX0 = W * 0.08; Lx.fwX1 = W * 0.92; Lx.fwY1 = Lx.gy - G.TOP_H * 0.55 * s;
        // the heart loop as one closed path (super glow)
        heartP = null;
        if (isSuper && typeof Path2D !== 'undefined') {
          heartP = new Path2D();
          var a = idxAt(TD, MD.loops[0][0]), b = idxAt(TD, MD.loops[0][1]);
          for (var i = a; i <= b; i++) { if (i === a) heartP.moveTo(SX(TD.X[i]), SY(TD.Y[i])); else heartP.lineTo(SX(TD.X[i]), SY(TD.Y[i])); }
          heartP.closePath();
        }
      }

      // offset polyline along the drawn track (off > 0 = below the rail / outside the loop)
      function railPath(g, s0, s1, off, stepN) {
        var a = idxAt(TD, s0), b = idxAt(TD, s1), first = true;
        g.beginPath();
        for (var i = a; i <= b + 1 && i < TD.n; i += stepN) {
          var x = SX(TD.X[i] - Math.sin(TD.HD[i]) * off), y = SY(TD.Y[i] + Math.cos(TD.HD[i]) * off);
          if (first) { g.moveTo(x, y); first = false; } else g.lineTo(x, y);
        }
      }
      function trackYAtX(x, s0, s1) {          // the rail height above x on a monotonic stretch
        var a = idxAt(TD, s0), b = idxAt(TD, s1);
        for (var i = a; i < b; i++) if ((TD.X[i] - x) * (TD.X[i + 1] - x) <= 0) return lerp(TD.Y[i], TD.Y[i + 1], clamp01((x - TD.X[i]) / ((TD.X[i + 1] - TD.X[i]) || 1)));
        return 0;
      }

      function buildLayers() {
        back.width = front.width = cv.width; back.height = front.height = cv.height;
        var b = back.getContext('2d'), f = front.getContext('2d'), i, k, x, y;
        b.setTransform(DPR, 0, 0, DPR, 0, 0); f.setTransform(DPR, 0, 0, DPR, 0, 0);
        var s = Lx.s, gY = Lx.groundY;
        b.lineCap = f.lineCap = 'round'; b.lineJoin = f.lineJoin = 'round';

        // ═ back: night haze, stars, a faint fairground on the horizon ═
        var hz = b.createRadialGradient(SX(1.4), SY(-0.8), 0, SX(1.4), SY(-0.8), 2.6 * s);
        hz.addColorStop(0, hexA(primary, 0.14)); hz.addColorStop(0.5, hexA(glow, 0.05)); hz.addColorStop(1, hexA(glow, 0));
        b.fillStyle = hz; b.fillRect(0, 0, W, H);
        for (i = 0; i < 110; i++) {
          b.fillStyle = 'rgba(255,255,255,' + rnd(0.12, 0.55).toFixed(2) + ')';
          b.beginPath(); b.arc(Math.random() * W, Math.random() * (gY - 0.2 * s), rnd(0.4, 1.2) * Math.max(0.8, unit), 0, TAU); b.fill();
        }
        // warm glow of the fair along the horizon
        b.save(); b.translate(W * 0.5, gY); b.scale(W * 0.75, 0.9 * s);
        var hg = b.createRadialGradient(0, 0, 0, 0, 0, 1);
        hg.addColorStop(0, hexA(accent, 0.2)); hg.addColorStop(0.5, hexA(primary, 0.08)); hg.addColorStop(1, hexA(primary, 0));
        b.fillStyle = hg; b.beginPath(); b.arc(0, 0, 1, 0, TAU); b.fill(); b.restore();
        // distant ferris wheel (right) — dark silhouette with a few dim lights
        var fx = SX(MD.lx1 + 0.95), fr = 0.64 * s, fy = gY - 0.84 * s;
        b.strokeStyle = hexA(steel, 0.55); b.lineWidth = Math.max(1, 0.016 * s);
        b.beginPath(); b.moveTo(fx - 0.5 * fr, gY); b.lineTo(fx, fy); b.lineTo(fx + 0.5 * fr, gY); b.stroke();
        b.beginPath(); b.arc(fx, fy, fr, 0, TAU); b.stroke();
        b.lineWidth = Math.max(0.8, 0.008 * s);
        b.beginPath(); b.arc(fx, fy, fr * 0.86, 0, TAU);
        for (k = 0; k < 12; k++) { var wa = k / 12 * TAU; b.moveTo(fx, fy); b.lineTo(fx + Math.cos(wa) * fr, fy + Math.sin(wa) * fr); }
        b.stroke();
        for (k = 0; k < 12; k++) {
          var ga = k / 12 * TAU + 0.26, gx = fx + Math.cos(ga) * fr, gy2 = fy + Math.sin(ga) * fr;
          b.fillStyle = hexA(steelDk, 0.8); b.beginPath(); rrect(b, gx - 0.07 * s, gy2 + 0.01 * s, 0.14 * s, 0.1 * s, 0.03 * s); b.fill();
          b.fillStyle = hexA(accent, 0.3); b.fillRect(gx - 0.045 * s, gy2 + 0.03 * s, 0.09 * s, 0.03 * s);
        }
        for (k = 0; k < 24; k++) {
          var la = k / 24 * TAU;
          b.fillStyle = hexA(BULB[k % BULB.length], 0.5);
          b.beginPath(); b.arc(fx + Math.cos(la) * fr, fy + Math.sin(la) * fr, Math.max(1, 0.012 * s), 0, TAU); b.fill();
        }
        b.fillStyle = hexA(accent, 0.5); b.beginPath(); b.arc(fx, fy, 0.04 * s, 0, TAU); b.fill();
        // striped tents on the horizon
        function tent(tx, tw, th, c1, c2) {
          var ty = gY + 0.02 * s;
          b.save();
          b.beginPath(); b.moveTo(tx - tw / 2, ty); b.lineTo(tx - tw / 2, ty - th * 0.45);
          b.quadraticCurveTo(tx - tw * 0.2, ty - th * 0.6, tx, ty - th); b.quadraticCurveTo(tx + tw * 0.2, ty - th * 0.6, tx + tw / 2, ty - th * 0.45);
          b.lineTo(tx + tw / 2, ty); b.closePath();
          b.fillStyle = c1; b.fill(); b.clip();
          b.fillStyle = c2;
          for (var j = -3; j <= 3; j += 2) {
            b.beginPath(); b.moveTo(tx, ty - th); b.lineTo(tx + j * tw / 7 - tw / 14, ty); b.lineTo(tx + j * tw / 7 + tw / 14, ty); b.closePath(); b.fill();
          }
          b.fillStyle = hexA(accent, 0.35); b.beginPath(); b.moveTo(tx - tw * 0.1, ty); b.lineTo(tx - tw * 0.1, ty - th * 0.3);
          b.quadraticCurveTo(tx, ty - th * 0.38, tx + tw * 0.1, ty - th * 0.3); b.lineTo(tx + tw * 0.1, ty); b.closePath(); b.fill();
          b.restore();
          b.strokeStyle = hexA(steel, 0.7); b.lineWidth = Math.max(1, 0.01 * s);
          b.beginPath(); b.moveTo(tx, ty - th); b.lineTo(tx, ty - th - 0.12 * s); b.stroke();
          b.fillStyle = hexA(primary, 0.55); b.beginPath(); b.moveTo(tx, ty - th - 0.12 * s); b.lineTo(tx + 0.09 * s, ty - th - 0.09 * s); b.lineTo(tx, ty - th - 0.06 * s); b.closePath(); b.fill();
        }
        var tA = mixHex('#2E2448', primary, 0.25), tB = mixHex('#3E2C4E', accent, 0.12);
        tent(SX(MD.lift0x - 0.75), 0.75 * s, 0.62 * s, tA, tB);
        tent(SX(MD.lx1 + 2.1), 0.7 * s, 0.56 * s, tA, tB);
        tent(SX(1.55), 0.55 * s, 0.42 * s, hexA(tA, 0.8), hexA(tB, 0.8));

        // ═ front: supports, ground, rails ═
        var postW = Math.max(1.5, 0.024 * s), braceW = Math.max(0.8, 0.009 * s);
        function post(xu, yu) {
          f.strokeStyle = steelDk; f.lineWidth = postW + 2;
          f.beginPath(); f.moveTo(SX(xu), SY(yu)); f.lineTo(SX(xu), gY + 2); f.stroke();
          f.strokeStyle = steel; f.lineWidth = postW;
          f.stroke();
          f.strokeStyle = hexA(primary, 0.35); f.lineWidth = Math.max(0.6, postW * 0.28);
          f.beginPath(); f.moveTo(SX(xu) - postW * 0.25, SY(yu)); f.lineTo(SX(xu) - postW * 0.25, gY); f.stroke();
        }
        // lift + drop: a trestle of posts with X-bracing
        var xs = [], ys = [];
        var xVal = TD.X[idxAt(TD, MD.valley)];
        for (x = MD.lift0x + 0.16; x < xVal - 0.05; x += 0.19) {
          y = trackYAtX(x, MD.lift0, MD.valley);
          if (y > -0.08) continue;
          xs.push(x); ys.push(y + 0.05);
        }
        f.strokeStyle = hexA(steel, 0.75); f.lineWidth = braceW;
        f.beginPath();
        for (k = 0; k + 1 < xs.length; k++) {
          var yTopB = Math.max(ys[k], ys[k + 1]), x0b = SX(xs[k]), x1b = SX(xs[k + 1]);
          var nseg = Math.max(1, Math.round((0.13 - yTopB) / 0.32));
          for (var q = 0; q < nseg; q++) {
            var ya = SY(lerp(yTopB, 0.13, q / nseg)), yb = SY(lerp(yTopB, 0.13, (q + 1) / nseg));
            f.moveTo(x0b, ya); f.lineTo(x1b, yb); f.moveTo(x1b, ya); f.lineTo(x0b, yb);
            f.moveTo(x0b, yb); f.lineTo(x1b, yb);
          }
        }
        f.stroke();
        for (k = 0; k < xs.length; k++) post(xs[k], ys[k]);
        // the loop stands on two legs + short posts under the flats
        post(MD.lx0 + 0.015, MD.lyL); post(MD.lx1 - 0.015, MD.lyR);
        for (x = MD.lift0x - 0.25; SX(x) > -20; x -= 0.38) post(x, 0.05);
        for (x = MD.lx1 + 0.35; SX(x) < W + 20; x += 0.38) post(x, 0.05);
        // ground
        var gg = f.createLinearGradient(0, gY - 4, 0, H);
        gg.addColorStop(0, mixHex('#2A2040', primary, 0.12)); gg.addColorStop(0.2, '#160F26'); gg.addColorStop(1, '#0A0614');
        f.fillStyle = gg; f.beginPath(); f.moveTo(-5, H + 5);
        for (x = -5; x <= W + 10; x += 8) f.lineTo(x, gY + 0.025 * s * Math.sin(x / W * 7 + 0.5));
        f.lineTo(W + 10, H + 5); f.closePath(); f.fill();
        f.strokeStyle = hexA(primary, 0.4); f.lineWidth = Math.max(1, 1.5 * unit);
        f.beginPath();
        for (x = -5; x <= W + 10; x += 8) { var yy = gY + 0.025 * s * Math.sin(x / W * 7 + 0.5); if (x === -5) f.moveTo(x, yy); else f.lineTo(x, yy); }
        f.stroke();
        // little lamp posts with warm globes along the path
        for (k = 0; k < 4; k++) {
          var lxp = [MD.lift0x - 0.45, MD.lift0x - 1.5, MD.lx1 + 0.75, MD.lx1 + 1.6][k];
          var px = SX(lxp), ph = 0.34 * s;
          if (px < -10 || px > W + 10) continue;
          f.strokeStyle = steelDk; f.lineWidth = Math.max(1.2, 0.016 * s);
          f.beginPath(); f.moveTo(px, gY + 0.06 * s); f.lineTo(px, gY - ph); f.stroke();
          var lg = f.createRadialGradient(px, gY - ph, 0, px, gY - ph, 0.16 * s);
          lg.addColorStop(0, 'rgba(255,236,180,.55)'); lg.addColorStop(1, 'rgba(255,236,180,0)');
          f.fillStyle = lg; f.fillRect(px - 0.16 * s, gY - ph - 0.16 * s, 0.32 * s, 0.32 * s);
          f.fillStyle = '#FFF2C8'; f.beginPath(); f.arc(px, gY - ph, Math.max(1.5, 0.028 * s), 0, TAU); f.fill();
        }
        // rails: spine, ties, top rail + shine
        var s0 = MD.lift0 - 3, s1 = MD.end;
        f.strokeStyle = railDk; f.lineWidth = Math.max(2, 0.03 * s);
        railPath(f, s0, s1, BOFF, 2); f.stroke();
        f.strokeStyle = hexA(railDk, 1); f.lineWidth = Math.max(1, 0.012 * s);
        f.beginPath();
        var qq = {};
        for (var st = s0; st < s1; st += 0.055) {
          ptAt(TD, st, qq);
          var nx = -Math.sin(qq.h), ny = Math.cos(qq.h);
          f.moveTo(SX(qq.x), SY(qq.y)); f.lineTo(SX(qq.x + nx * BOFF), SY(qq.y + ny * BOFF));
        }
        f.stroke();
        f.strokeStyle = carLine; f.lineWidth = Math.max(2.5, 0.036 * s);
        railPath(f, s0, s1, 0, 2); f.stroke();
        f.strokeStyle = railCol; f.lineWidth = Math.max(1.8, 0.024 * s); f.stroke();
        f.strokeStyle = hexA(railHi, 0.85); f.lineWidth = Math.max(0.8, 0.007 * s);
        railPath(f, s0, s1, -0.006, 2); f.stroke();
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

      // glow sprites (off-DOM), one per colour
      var sprites = {};
      function spr(col) {
        var c = sprites[col];
        if (c) return c;
        c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.16, hexA(col, 0.9)); gr.addColorStop(0.45, hexA(col, 0.28)); gr.addColorStop(1, hexA(col, 0));
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
        sprites[col] = c; return c;
      }
      var sprWarm = spr('#FFE7A8'), sprWhite = spr('#FFFFFF');
      // a lit bulb in one sprite: soft halo + coloured glass + hot white centre
      var bsprites = {};
      function bulbSpr(col) {
        var c = bsprites[col];
        if (c) return c;
        c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, hexA(col, 0.75)); gr.addColorStop(0.3, hexA(col, 0.32)); gr.addColorStop(1, hexA(col, 0));
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
        g.fillStyle = mixHex(col, '#FFFFFF', 0.12); g.beginPath(); g.arc(32, 32, 7.2, 0, TAU); g.fill();
        var cg = g.createRadialGradient(30.5, 30.5, 0, 31, 31, 4.6);
        cg.addColorStop(0, 'rgba(255,255,255,.95)'); cg.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = cg; g.beginPath(); g.arc(31, 31, 4.6, 0, TAU); g.fill();
        bsprites[col] = c; return c;
      }
      (function () {                         // pre-render every colour used, so frames never create canvases
        var all = BULB.concat(HUES, [glow, primary, heartCol, heartHi, GOLD]), i, j;
        for (i = 0; i < FW.length; i++) for (j = 0; j < FW[i].cols.length; j++) all.push(FW[i].cols[j]);
        for (i = 0; i < all.length; i++) spr(all[i]);
        for (i = 0; i < BULB.length; i++) bulbSpr(BULB[i]);
        for (i = 0; i < HUES.length; i++) bulbSpr(HUES[i]);
      })();

      // twinkling stars
      var tw = [];
      for (var tsi = 0; tsi < 26; tsi++) tw.push({ x: Math.random(), y: Math.random(), ph: rnd(0, TAU), rate: rnd(2, 5), r: rnd(0.8, 1.8), c: tsi % 3 === 0 ? accent : tsi % 4 === 0 ? glow : '#FFFFFF' });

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
      function ell(x, y, rx, ry, rot) { ctx.moveTo(x + rx * Math.cos(rot), y + rx * Math.sin(rot)); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); }

      // eyes: ex 'open' | 'wide' | 'happy' | 'shut'
      function eyes(x1, x2, y, rx, ry, ex, line, k2) {
        var e = [x1, x2], i;
        ctx.lineCap = 'round';
        for (i = 0; i < 2; i++) {
          var sc = i ? k2 : 1, x = e[i];
          if (ex === 'happy') {
            ctx.strokeStyle = line; ctx.lineWidth = ry * 0.55;
            ctx.beginPath(); ctx.arc(x, y + ry * 0.35, rx * 0.95 * sc, Math.PI + 0.35, TAU - 0.35); ctx.stroke();
          } else if (ex === 'shut') {
            ctx.strokeStyle = line; ctx.lineWidth = ry * 0.45;
            ctx.beginPath(); ctx.arc(x, y - ry * 0.3, rx * 0.9 * sc, 0.35, Math.PI - 0.35); ctx.stroke();
          } else {
            var w = ex === 'wide' ? 1.22 : 1;
            ctx.fillStyle = '#2A1530';
            ctx.beginPath(); ctx.ellipse(x, y, rx * w * sc, ry * w, 0, 0, TAU); ctx.fill();
            ctx.fillStyle = 'rgba(120,90,170,.55)';
            ctx.beginPath(); ctx.ellipse(x, y + ry * 0.45 * w, rx * 0.6 * w * sc, ry * 0.32 * w, 0, 0, TAU); ctx.fill();
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath(); ctx.arc(x - rx * 0.3 * sc, y - ry * 0.38, rx * 0.48 * w * sc, 0, TAU); ctx.fill();
            ctx.beginPath(); ctx.arc(x + rx * 0.35 * sc, y + ry * 0.3, rx * 0.2 * w * sc, 0, TAU); ctx.fill();
          }
        }
      }
      function mouth(x, y, w, kind, line) {
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        if (kind === 'o') {
          ctx.fillStyle = '#5A1A2A'; ctx.beginPath(); ctx.ellipse(x, y + w * 0.15, w * 0.32, w * 0.42, 0, 0, TAU); ctx.fill();
        } else if (kind === 'open') {
          ctx.beginPath(); ctx.moveTo(x - w, y - w * 0.15); ctx.quadraticCurveTo(x, y - w * 0.05, x + w, y - w * 0.15);
          ctx.quadraticCurveTo(x + w * 0.85, y + w * 1.25, x, y + w * 1.2); ctx.quadraticCurveTo(x - w * 0.85, y + w * 1.25, x - w, y - w * 0.15);
          ctx.closePath(); ctx.fillStyle = '#6B1F33'; ctx.fill();
          ctx.save(); ctx.clip();
          ctx.fillStyle = '#FF8DA6'; ctx.beginPath(); ctx.ellipse(x, y + w * 1.15, w * 0.62, w * 0.5, 0, 0, TAU); ctx.fill();
          ctx.restore();
          ctx.strokeStyle = line; ctx.lineWidth = w * 0.22; ctx.stroke();
        } else {
          ctx.strokeStyle = line; ctx.lineWidth = w * 0.26;
          ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x - w * 0.5, y + w * 0.75, x, y + w * 0.1);
          ctx.quadraticCurveTo(x + w * 0.5, y + w * 0.75, x + w, y); ctx.stroke();
        }
      }

      // one passenger, in car units (front-facing head on the car's rim)
      function passenger(kind, x, st, idx, t) {
        var C = FUR[kind], hx = x + st.lean, hy = -0.276 + st.bob * (idx % 2 ? -1 : 1), r = 0.058, sd, i;
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        // arms (behind the head): gripping the rim → raised high, waving at the end
        var up = st.arms;
        for (sd = -1; sd <= 1; sd += 2) {
          var wav = st.wave * Math.sin(t * 0.016 + idx * 1.9 + (sd > 0 ? 0 : 1.4));
          var sx = hx + sd * 0.03, sy = -0.212;
          var px = hx + sd * lerp(0.05, 0.078 + 0.014 * wav, up), py = lerp(-0.208, -0.382 + 0.01 * wav, up);
          var mx = (sx + px) / 2 + sd * 0.024 * up, my = (sy + py) / 2;
          ctx.strokeStyle = C.line; ctx.lineWidth = 0.036;
          ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, my, px, py); ctx.stroke();
          ctx.strokeStyle = C.fur; ctx.lineWidth = 0.022; ctx.stroke();
          ctx.beginPath(); ctx.arc(px, py, 0.019, 0, TAU); ctx.fillStyle = C.line; ctx.fill();
          ctx.beginPath(); ctx.arc(px, py, 0.0125, 0, TAU); ctx.fillStyle = C.fur; ctx.fill();
        }
        ctx.save(); ctx.translate(hx, hy); ctx.scale(1.1, 1.1); ctx.translate(-hx, -hy);
        // ears
        if (kind === 'bunny') {
          for (sd = -1; sd <= 1; sd += 2) {
            var ea = -Math.PI / 2 + sd * 0.16 - st.ear + st.flap * Math.sin(t * 0.05 + sd * 1.3);
            var ebx = hx + sd * 0.022, eby = hy - 0.04;
            ctx.save(); ctx.translate(ebx, eby); ctx.rotate(ea);
            ctx.beginPath(); ctx.ellipse(0.062, 0, 0.074, 0.03, 0, 0, TAU); ctx.fillStyle = C.line; ctx.fill();
            ctx.beginPath(); ctx.ellipse(0.062, 0, 0.064, 0.021, 0, 0, TAU); ctx.fillStyle = C.fur; ctx.fill();
            ctx.beginPath(); ctx.ellipse(0.068, 0, 0.046, 0.011, 0, 0, TAU); ctx.fillStyle = C.inner; ctx.fill();
            ctx.restore();
          }
        } else if (kind === 'kitten') {
          for (sd = -1; sd <= 1; sd += 2) {
            var tw2 = 0.006 * Math.sin(t * 0.03 + sd) * (0.4 + st.flap * 3);
            ctx.beginPath(); ctx.moveTo(hx + sd * 0.016, hy - 0.05); ctx.lineTo(hx + sd * 0.056 + tw2, hy - 0.098); ctx.lineTo(hx + sd * 0.058, hy - 0.022); ctx.closePath();
            ctx.fillStyle = C.fur; ctx.fill(); ctx.strokeStyle = C.line; ctx.lineWidth = 0.011; ctx.stroke();
            ctx.beginPath(); ctx.moveTo(hx + sd * 0.028, hy - 0.05); ctx.lineTo(hx + sd * 0.052 + tw2, hy - 0.083); ctx.lineTo(hx + sd * 0.051, hy - 0.04); ctx.closePath();
            ctx.fillStyle = C.inner; ctx.fill();
          }
        } else {
          for (sd = -1; sd <= 1; sd += 2) {
            ctx.beginPath(); ctx.arc(hx + sd * 0.045, hy - 0.043, 0.024, 0, TAU); ctx.fillStyle = C.fur; ctx.fill();
            ctx.strokeStyle = C.line; ctx.lineWidth = 0.011; ctx.stroke();
            ctx.beginPath(); ctx.arc(hx + sd * 0.045, hy - 0.041, 0.012, 0, TAU); ctx.fillStyle = C.inner; ctx.fill();
          }
        }
        // shoulders + head
        ctx.beginPath(); ctx.ellipse(hx, hy + 0.062, 0.046, 0.032, 0, 0, TAU); ctx.fillStyle = C.line; ctx.fill();
        ctx.beginPath(); ctx.ellipse(hx, hy + 0.062, 0.04, 0.026, 0, 0, TAU); ctx.fillStyle = C.sh; ctx.fill();
        var rx = kind === 'kitten' ? r * 1.06 : r, ry = kind === 'kitten' ? r * 0.94 : r;
        ctx.beginPath(); ctx.ellipse(hx, hy, rx + 0.011, ry + 0.011, 0, 0, TAU); ctx.fillStyle = C.line; ctx.fill();
        var hg = ctx.createRadialGradient(hx - 0.018, hy - 0.024, 0.006, hx, hy, rx);
        hg.addColorStop(0, C.fur); hg.addColorStop(0.62, C.fur); hg.addColorStop(1, C.sh);
        ctx.beginPath(); ctx.ellipse(hx, hy, rx, ry, 0, 0, TAU); ctx.fillStyle = hg; ctx.fill();
        if (kind === 'kitten') {
          ctx.strokeStyle = C.sh; ctx.lineWidth = 0.009;
          ctx.beginPath(); ctx.moveTo(hx, hy - 0.053); ctx.lineTo(hx, hy - 0.033);
          ctx.moveTo(hx - 0.014, hy - 0.05); ctx.lineTo(hx - 0.011, hy - 0.035); ctx.moveTo(hx + 0.014, hy - 0.05); ctx.lineTo(hx + 0.011, hy - 0.035); ctx.stroke();
        }
        if (kind === 'bear') { ctx.fillStyle = C.inner; ctx.beginPath(); ctx.ellipse(hx, hy + 0.022, 0.026, 0.019, 0, 0, TAU); ctx.fill(); }
        ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(hx - 0.024, hy - 0.032, 0.014, 0.008, -0.6, 0, TAU); ctx.fill();
        // face
        eyes(hx - 0.022, hx + 0.022, hy + 0.0, 0.0115, 0.0145, st.eyes[idx], C.line, 1);
        ctx.fillStyle = 'rgba(255,105,150,.5)';
        ctx.beginPath(); ell(hx - 0.038, hy + 0.019, 0.012, 0.007, 0); ell(hx + 0.038, hy + 0.019, 0.012, 0.007, 0); ctx.fill();
        ctx.fillStyle = kind === 'bear' ? '#3A2014' : '#FF7FA0';
        ctx.beginPath(); ctx.ellipse(hx, hy + 0.016, kind === 'bear' ? 0.009 : 0.006, kind === 'bear' ? 0.006 : 0.0045, 0, 0, TAU); ctx.fill();
        mouth(hx, hy + 0.027, 0.011, st.mouth, C.line);
        if (kind === 'kitten') {
          ctx.strokeStyle = hexA(C.line, 0.6); ctx.lineWidth = 0.004;
          ctx.beginPath();
          for (i = -1; i <= 1; i += 2) { ctx.moveTo(hx + i * 0.03, hy + 0.017); ctx.lineTo(hx + i * 0.066, hy + 0.01); ctx.moveTo(hx + i * 0.03, hy + 0.024); ctx.lineTo(hx + i * 0.064, hy + 0.028); }
          ctx.stroke();
        }
        ctx.restore();
      }

      // the car: origin on the rail between the wheels, +x forward, up = −y; drawn in car units
      function carBody(g) {
        ctx.beginPath();
        rrect(ctx, -0.278 - g, -0.224 - g, 0.43 + 2 * g, 0.165 + 2 * g, 0.056 + g);
        ell(0.185, -0.148, 0.122 + g, 0.108 + g, 0);
      }
      function drawCar(cx, cy, ang, st, t) {
        var k = Lx.s * Lx.ck, i;
        ctx.save();
        ctx.translate(cx, cy); ctx.rotate(ang); ctx.scale(k, k);
        ctx.translate(0.16, -0.036); ctx.rotate(st.rock); ctx.translate(-0.16, 0.036);
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        // speed lines behind
        if (st.lines > 0.15) {
          ctx.strokeStyle = 'rgba(255,255,255,' + (0.5 * st.lines).toFixed(3) + ')'; ctx.lineWidth = 0.012;
          ctx.beginPath();
          for (i = 0; i < 3; i++) { var ly = -0.1 - i * 0.06, l0 = -0.32 - i * 0.03; ctx.moveTo(l0, ly); ctx.lineTo(l0 - 0.12 - 0.14 * st.lines, ly); }
          ctx.stroke();
        }
        // passengers (behind the car's rim)
        passenger('bear', -0.21, st, 0, t);
        passenger('kitten', -0.088, st, 1, t);
        passenger('bunny', 0.032, st, 2, t);
        // chassis + wheels
        ctx.fillStyle = '#231B30';
        ctx.beginPath(); rrect(ctx, -0.235, -0.078, 0.47, 0.032, 0.014); ctx.fill();
        for (i = -1; i <= 1; i += 2) {
          var wx = i * 0.16, wy = -0.036;
          ctx.beginPath(); ctx.arc(wx, wy, 0.028, 0, TAU); ctx.fillStyle = '#1C1626'; ctx.fill();
          ctx.beginPath(); ctx.arc(wx, wy, 0.02, 0, TAU); ctx.fillStyle = '#5E5674'; ctx.fill();
          ctx.strokeStyle = '#D8D2EA'; ctx.lineWidth = 0.006;
          ctx.beginPath();
          for (var sp = 0; sp < 3; sp++) { var sa = st.wheel + sp * TAU / 3; ctx.moveTo(wx, wy); ctx.lineTo(wx + Math.cos(sa) * 0.017, wy + Math.sin(sa) * 0.017); }
          ctx.stroke();
          ctx.beginPath(); ctx.arc(wx, wy, 0.006, 0, TAU); ctx.fillStyle = '#F4F0FF'; ctx.fill();
        }
        // body: outline pass, fill pass, then gloss + trim
        ctx.fillStyle = carLine; carBody(0.013); ctx.fill();
        var bg = ctx.createLinearGradient(0, -0.26, 0, -0.05);
        bg.addColorStop(0, carTop); bg.addColorStop(0.42, primary); bg.addColorStop(1, carBot);
        ctx.fillStyle = bg; carBody(0); ctx.fill();
        ctx.save(); carBody(0); ctx.clip();
        ctx.fillStyle = hexA(accent, 0.95); ctx.fillRect(-0.3, -0.118, 0.44, 0.022);
        ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(-0.3, -0.118, 0.44, 0.006);
        ctx.fillStyle = 'rgba(40,10,60,.25)'; ctx.fillRect(-0.3, -0.075, 0.7, 0.03);
        ctx.restore();
        // padded rim on top of the tub
        ctx.beginPath(); rrect(ctx, -0.292, -0.236, 0.4, 0.03, 0.015); ctx.fillStyle = carLine; ctx.fill();
        ctx.beginPath(); rrect(ctx, -0.285, -0.231, 0.386, 0.02, 0.01); ctx.fillStyle = mixHex(accent, '#FFFFFF', 0.25); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.45)';
        ctx.beginPath(); ell(-0.1, -0.196, 0.13, 0.011, 0); ctx.fill();
        // star decal
        starPath(ctx, -0.13, -0.158, 0.03, 0.1, 0.48, 0.18); ctx.fillStyle = '#FFFFFF'; ctx.fill();
        starPath(ctx, -0.13, -0.158, 0.02, 0.1, 0.48, 0.18); ctx.fillStyle = GOLD; ctx.fill();
        // headlamp
        ctx.beginPath(); ctx.arc(0.296, -0.118, 0.019, 0, TAU); ctx.fillStyle = carLine; ctx.fill();
        ctx.beginPath(); ctx.arc(0.296, -0.118, 0.013, 0, TAU); ctx.fillStyle = '#FFF6C8'; ctx.fill();
        // nose shine
        ctx.fillStyle = 'rgba(255,255,255,.6)';
        ctx.beginPath(); ell(0.16, -0.22, 0.05, 0.02, -0.35); ctx.fill();
        // the car's face
        eyes(0.172, 0.248, -0.163, 0.026, 0.032, st.carEyes, carLine, 0.84);
        ctx.fillStyle = 'rgba(255,100,150,.55)';
        ctx.beginPath(); ell(0.14, -0.112, 0.024, 0.013, 0); ell(0.278, -0.116, 0.017, 0.012, 0); ctx.fill();
        mouth(0.212, -0.118, 0.028, st.carMouth, carLine);
        // brake sparks
        if (st.brake > 0) {
          for (i = 0; i < 12; i++) {
            var q = (t / 170 + i / 12) % 1, wx2 = i % 2 ? 0.16 : -0.16;
            var spx = wx2 - q * (0.2 + 0.1 * (i % 3)), spy = -0.01 - Math.sin(q * Math.PI) * 0.06 * (1 + i % 3) * 0.6;
            ctx.fillStyle = hexA(i % 3 ? GOLD : '#FFFFFF', st.brake * (1 - q));
            sparkPath(ctx, spx, spy, 0.022 * (1 - q * 0.6)); ctx.fill();
          }
        }
        // click sparks on the chain lift
        if (st.click > 0) {
          for (i = 0; i < 5; i++) {
            var ca = -Math.PI * 0.2 - i * 0.55, cr = 0.03 + 0.05 * (1 - st.click);
            ctx.fillStyle = hexA(i % 2 ? '#FFFFFF' : GOLD, st.click);
            sparkPath(ctx, -0.16 + Math.cos(ca) * cr * 1.2, 0.0 + Math.sin(ca) * cr, 0.016); ctx.fill();
          }
        }
        ctx.restore();
      }

      // fireworks
      function fwXY(F) {
        var R = F.Rk * Lx.s * (Lx.narrow ? 1.12 : 1), up = F.kind === 'heart' ? 0.9 : 1;
        var x = lerp(Lx.fwX0, Lx.fwX1, F.u);
        var y = Math.max(lerp(Lx.top, Lx.fwY1, F.v), Lx.top + 8 + R * up);
        R = Math.min(R, (y - Lx.top - 0.075 * Lx.s - 2) / up);     // the heads' glow stays under the clear line too
        x = Math.max(R * 0.9, Math.min(W - R * 0.9, x));
        return [x, y, R];
      }
      function fwDir(F, i, out) {
        var P = F.P[i];
        if (F.kind === 'heart') { var hp = HEART_PTS[Math.floor(i * 60 / F.n) % 60]; out[0] = hp[0]; out[1] = hp[1]; }
        else { out[0] = Math.cos(P.a) * P.sp; out[1] = Math.sin(P.a) * P.sp; }
        return out;
      }
      var FV = [0, 0];
      function drawFW(F, t) {
        var tb = ms(F.at), tl = tb - LAUNCH;
        if (t < tl) return;
        var p = fwXY(F), x = p[0], y = p[1], R = p[2], s = Lx.s, i, j;
        var c0 = F.cols[0];
        if (t < tb) {                       // the rocket climbing, with a sparkling tail
          for (j = 0; j < 8; j++) {
            var qj = clamp01((t - tl) / LAUNCH - j * 0.03);
            if (qj <= 0) break;
            var ej = easeOut(qj), rx = x + F.x0 * s * (1 - ej) + (j ? Math.sin(t * 0.05 + j) * 0.01 * s : 0), ry = lerp(Lx.groundY, y, ej);
            glowDot(spr(j ? GOLD : '#FFFFFF'), rx, ry, (0.075 - j * 0.007) * s, 0.95 - j * 0.11);
          }
          return;
        }
        var tau = (t - tb) / 1000, life = F.life;
        if (tau > life) return;
        if (tau < 0.4) {
          glowDot(spr(c0), x, y, R * (0.22 + 0.4 * easeOut(tau / 0.22)), 0.42 * (1 - tau / 0.4));
          if (tau < 0.12) { ctx.fillStyle = hexA('#FFFFFF', 0.8 * (1 - tau / 0.12)); sparkPath(ctx, x, y, R * 0.1 * (1 - tau / 0.12) + 0.03 * s); ctx.fill(); }
        }
        var al = Math.pow(clamp01(1 - tau / life), 1.1);
        var d = 1 - Math.exp(-4.4 * tau), tp = Math.max(0, tau - 0.12), dp = Math.max(1 - Math.exp(-4.4 * tp), d * 0.5);
        var drop = 0.2 * R * tau * tau, dropP = 0.2 * R * tp * tp;
        // streaks
        for (var c = 0; c < F.cols.length; c++) {
          for (var pass = 0; pass < 2; pass++) {
            ctx.strokeStyle = pass ? hexA(mixHex(F.cols[c], '#FFFFFF', 0.5), al) : hexA(F.cols[c], al * 0.45 * smooth(tau / 0.25));
            ctx.lineWidth = pass ? Math.max(1.3, 0.011 * s) : Math.max(3, 0.034 * s);
            ctx.beginPath();
            for (i = 0; i < F.n; i++) {
              if (F.P[i].c !== c) continue;
              fwDir(F, i, FV);
              ctx.moveTo(x + FV[0] * R * dp, y + FV[1] * R * dp + dropP); ctx.lineTo(x + FV[0] * R * d, y + FV[1] * R * d + drop);
            }
            ctx.stroke();
          }
        }
        // glowing heads + late crackle
        for (i = 0; i < F.n; i++) {
          var Q = F.P[i];
          fwDir(F, i, FV);
          var px = x + FV[0] * R * d, py = y + FV[1] * R * d + drop;
          var twk = tau > 0.6 ? 0.5 + 0.5 * Math.sin(tau * 36 + Q.ph * 3) : 1;
          glowDot(spr(F.cols[Q.c]), px, py, 0.07 * s, al * twk * smooth(tau / 0.2));
          if (tau > 0.5 && i % 2 === 0) {
            ctx.fillStyle = hexA(i % 4 ? '#FFFFFF' : GOLD, al * twk);
            sparkPath(ctx, px, py, 0.03 * s * twk); ctx.fill();
          }
        }
      }

      function heartbeat(a) {               // a soft two-beat pulse, ms since the heart lit up
        var q = a % 1000;
        return Math.exp(-q / 90) * 0.8 + (q > 220 ? Math.exp(-(q - 220) / 110) * 0.5 : 0);
      }

      var PF = {}, PB = {}, PQ = {};
      var raf = 0, killed = false, t0 = performance.now();
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280);
        cv.style.opacity = Math.min(clamp01(t / 220), gFade).toFixed(3);
        ctx.clearRect(0, 0, W, H);
        var s = Lx.s, i, k;

        // 1. sky + twinkles
        ctx.drawImage(back, 0, 0, W, H);
        for (i = 0; i < tw.length; i++) {
          var S0 = tw[i], kk = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t / 1000 * S0.rate + S0.ph));
          ctx.fillStyle = hexA(S0.c, 0.75 * kk);
          sparkPath(ctx, S0.x * W, S0.y * (Lx.groundY - 0.4 * s), S0.r * 2.4 * unit + 0.6); ctx.fill();
        }

        // 2. fireworks (in the sky, behind the ride)
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < FW.length; i++) drawFW(FW[i], t);
        ctx.globalCompositeOperation = 'source-over';

        // car state
        var sc = sAtTime(t), vNow = (sc - sAtTime(Math.max(0, t - 24))) / 0.024;
        var spd = clamp01((vNow - 1.2) / 6);
        ptAt(TM, sc + 0.16 * Lx.ck, PF); ptAt(TM, sc - 0.16 * Lx.ck, PB);
        var cX = SX((PF.x + PB.x) / 2), cY = SY((PF.y + PB.y) / 2), ang = Math.atan2(PF.y - PB.y, PF.x - PB.x);

        // 3. halo inside the loop as its bulbs light up
        var litLoop = 0, nLoop = 0;
        for (i = 0; i < NBULB; i++) if (bulbs[i].loop) { nLoop++; if (t >= bulbs[i].t1) litLoop++; }
        var lf = nLoop ? litLoop / nLoop : 0;
        if (lf > 0) {
          ctx.globalCompositeOperation = 'lighter';
          var lcx = SX(MD.loopX), lcy = SY(MD.ltop / 2);
          ctx.globalAlpha = 0.32 * lf;
          ctx.drawImage(spr(isSuper ? heartCol : glow), lcx - 1.0 * s, lcy - 0.9 * s, 2.0 * s, 1.8 * s);
          ctx.globalAlpha = 1;
          ctx.globalCompositeOperation = 'source-over';
        }

        // 4. supports, ground, rails
        ctx.drawImage(front, 0, 0, W, H);

        // 5. the lift chain crawling up while the car climbs
        var chainOn = t < ms(T.creep[1]) ? 1 : clamp01(1 - (t - ms(T.creep[1])) / 300);
        if (chainOn > 0) {
          ptAt(TD, MD.lift0 + 0.12, PQ); var c0x = SX(PQ.x - Math.sin(PQ.h) * 0.024), c0y = SY(PQ.y + Math.cos(PQ.h) * 0.024);
          ptAt(TD, MD.crest0, PQ); var c1x = SX(PQ.x - Math.sin(PQ.h) * 0.024), c1y = SY(PQ.y + Math.cos(PQ.h) * 0.024);
          ctx.strokeStyle = hexA('#140E20', 0.9 * chainOn); ctx.lineWidth = Math.max(1.5, 0.014 * s); ctx.lineCap = 'butt';
          ctx.setLineDash([0.02 * s, 0.014 * s]); ctx.lineDashOffset = -Math.min(sc, sChain) * s;
          ctx.beginPath(); ctx.moveTo(c0x, c0y); ctx.lineTo(c1x, c1y); ctx.stroke();
          ctx.setLineDash([]); ctx.lineDashOffset = 0; ctx.lineCap = 'round';
        }

        // 6. super: the heart loop lights up on the second lap, then beats
        if (isSuper && sc > M.loops[1][0]) {
          var hfr = clamp01((sc - M.loops[1][0]) / M.loopLen), hDone = t >= tLap2End, beat = hDone ? heartbeat(t - tLap2End) : 0;
          var hIn = hDone ? clamp01((t - tLap2End) / 350) : 0;
          ctx.globalCompositeOperation = 'lighter';
          if (hIn > 0 && heartP) {
            var hcx = SX(MD.loopX), hcy = SY(MD.ltop * 0.55);
            var hgr = ctx.createRadialGradient(hcx, hcy - 0.1 * s, 0.05 * s, hcx, hcy, 0.75 * s);
            hgr.addColorStop(0, hexA(heartHi, (0.32 + 0.25 * beat) * hIn)); hgr.addColorStop(0.6, hexA(heartCol, (0.18 + 0.15 * beat) * hIn)); hgr.addColorStop(1, hexA(heartCol, 0.06 * hIn));
            ctx.fillStyle = hgr; ctx.fill(heartP);
          }
          var a0 = idxAt(TD, MD.loops[0][0]), a1 = idxAt(TD, MD.loops[0][0] + hfr * MD.loopLen);
          ctx.beginPath();
          for (i = a0; i <= a1; i += 2) { if (i === a0) ctx.moveTo(SX(TD.X[i]), SY(TD.Y[i])); else ctx.lineTo(SX(TD.X[i]), SY(TD.Y[i])); }
          if (hDone) ctx.closePath();
          ctx.lineJoin = 'round'; ctx.lineCap = 'round';
          ctx.strokeStyle = hexA(heartCol, 0.16 + 0.14 * beat); ctx.lineWidth = 0.22 * s; ctx.stroke();
          ctx.strokeStyle = hexA(heartCol, 0.32 + 0.2 * beat); ctx.lineWidth = 0.1 * s; ctx.stroke();
          ctx.strokeStyle = hexA(heartHi, 0.85); ctx.lineWidth = Math.max(2, 0.026 * s); ctx.stroke();
          ctx.globalCompositeOperation = 'source-over';
        }

        // 7. the bulbs: dark glass until the car passes, then a bright flash and a steady glow
        var rB = Math.max(1.6, 0.021 * s), rG = 0.1 * s;
        var rainbow = t >= tLap2, marquee = t >= tStop;
        var nLit = 0;
        ctx.fillStyle = '#2E2444';
        ctx.beginPath();
        for (i = 0; i < NBULB; i++) {
          var Bb = bulbs[i], bx = SX(Bb.x), by = SY(Bb.y);
          if (bx < -20 || bx > W + 20) { bbr[i] = -1; continue; }
          bsx[i] = bx; bsy[i] = by;
          if (t < Bb.t1) { bbr[i] = 0; ctx.moveTo(bx + rB, by); ctx.arc(bx, by, rB, 0, TAU); continue; }
          var br = 1 + 0.9 * Math.exp(-(t - Bb.t1) / 150);
          if (t > Bb.t2) br += 0.9 * Math.exp(-(t - Bb.t2) / 150);
          if (marquee) br *= 0.62 + 0.38 * (0.5 + 0.5 * Math.sin(Bb.k * 1.15 - (t - tStop) * 0.013));
          bbr[i] = br; nLit++;
          bci[i] = rainbow && t > Bb.t1 ? HUES[(((Math.floor((Bb.k * 26 - (t - tLap2) * 0.33) / 30)) % 12) + 12) % 12] : Bb.col;
        }
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.28)';
        ctx.beginPath();
        for (i = 0; i < NBULB; i++) if (bbr[i] === 0) { ctx.moveTo(bsx[i] - rB * 0.25 + rB * 0.3, bsy[i] - rB * 0.3); ctx.arc(bsx[i] - rB * 0.25, bsy[i] - rB * 0.3, rB * 0.3, 0, TAU); }
        ctx.fill();
        if (nLit) {
          ctx.globalCompositeOperation = 'lighter';
          for (i = 0; i < NBULB; i++) if (bbr[i] > 0) glowDot(bulbSpr(bci[i]), bsx[i], bsy[i], rG * (0.8 + 0.25 * bbr[i]), 0.45 + 0.5 * bbr[i]);
          ctx.globalCompositeOperation = 'source-over';
        }

        // 8. glowing light trail behind the car (rainbow on the super's second lap)
        if (t > ms(T.ride[0])) {
          var ic = idxAt(TM, sc), off = 0.13 * Lx.ck, cntT = 0;
          ctx.globalCompositeOperation = 'lighter';
          for (var j = ic; j > iH && cntT < 120; j -= 4, cntT++) {
            var age = t - tPass[j];
            if (age > 620) break;
            var ta = Math.exp(-age / 210) * clamp01((ic - j) / 18);
            if (ta < 0.02) continue;
            var hj = TM.HD[j], tx = SX(TM.X[j] + Math.sin(hj) * off), ty = SY(TM.Y[j] - Math.cos(hj) * off);
            var tc = isSuper && TM.S[j] > M.loops[1][0] ? HUES[Math.floor(j / 14) % 12] : (age < 140 ? glow : primary);
            glowDot(spr(tc), tx, ty, 0.11 * s * (0.6 + 0.4 * ta), 0.5 * ta);
            glowDot(sprWhite, tx, ty, 0.035 * s, 0.55 * ta);
          }
          ctx.globalCompositeOperation = 'source-over';
        }

        // 9. the car + passengers
        var climbEnd = ms(T.climb[1]), creepEnd = ms(T.creep[1]), rideAt = ms(T.ride[0]);
        var rock = 0, click = 0, bob = 0, lean = 0;
        if (t < climbEnd && t > ms(T.climb[0])) {
          var cu = prog(t, T.climb) * T.steps, cf = cu - Math.floor(cu);
          var ck2 = clamp01((cf - 0.58) / 0.22);
          if (ck2 > 0 && ck2 < 1) { click = 1 - ck2; rock = -0.03 * Math.sin(ck2 * Math.PI); bob = 0.004 * Math.sin(ck2 * Math.PI); }
        }
        if (t > creepEnd && t < rideAt + 80) { var hq = (t - creepEnd) / 1000; rock += 0.035 * Math.sin(hq * TAU * 3.2) * clamp01(hq * 8); lean = 0.008; }
        if (t > rideAt && t < tStop) { bob = 0.006 * Math.sin(t * 0.07) * spd; lean = -0.012 * spd; }
        if (t >= tStop) { var aq = (t - tStop) / 1000; rock = 0.16 * Math.exp(-aq * 5.5) * Math.sin(aq * TAU * 1.7); lean = 0.03 * Math.exp(-aq * 5) * Math.sin(aq * TAU * 1.7 + 0.4); bob = 0.008 * Math.abs(Math.sin(t * 0.012)) * clamp01(aq * 3); }
        var phase = t < climbEnd ? 0 : t < rideAt ? 1 : t < tStop ? 2 : 3;
        var blinkQ = (t - ms(T.blink)) / 170, blink = blinkQ > 0 && blinkQ < 1;
        var st = {
          spd: spd, lines: phase === 2 ? spd : 0, rock: rock, click: click, bob: bob, lean: lean,
          wheel: sc / 0.028, ear: phase >= 2 ? 0.35 + 0.9 * spd : 0.05, flap: phase === 2 ? 0.15 + 0.25 * spd : phase === 3 ? 0.08 : 0.03,
          arms: phase < 2 ? 0 : smooth((t - rideAt - 30) / 180), wave: phase === 3 ? clamp01((t - tStop) / 250) : phase === 2 ? 0.4 : 0,
          eyes: phase === 0 ? (blink ? ['shut', 'shut', 'shut'] : ['open', 'open', 'open']) : phase === 1 ? ['wide', 'wide', 'wide'] : phase === 2 ? ['wide', 'happy', 'happy'] : ['happy', 'happy', 'happy'],
          mouth: phase === 0 ? 'smile' : phase === 1 ? 'o' : 'open',
          carEyes: phase === 1 ? 'wide' : phase === 3 ? 'happy' : blink ? 'shut' : 'open',
          carMouth: phase === 0 ? 'smile' : phase === 1 ? 'o' : 'open',
          brake: t > tBrake ? clamp01(1 - (t - tStop) / 220) * clamp01((t - tBrake) / 40) : 0
        };
        // a soft glow so the car always reads on the dark track
        ctx.globalCompositeOperation = 'lighter';
        glowDot(spr(glow), cX + Math.sin(ang) * 0.12 * s * Lx.ck, cY - Math.cos(ang) * 0.12 * s * Lx.ck, 0.4 * s * Lx.ck, 0.16);
        ctx.globalCompositeOperation = 'source-over';
        drawCar(cX, cY, ang, st, t);

        // 10. super: sparkles circling the lit heart
        if (isSuper && t > tLap2End) {
          var sa2 = clamp01((t - tLap2End) / 300), ha = idxAt(TD, MD.loops[0][0]), hb = idxAt(TD, MD.loops[0][1]);
          ctx.globalCompositeOperation = 'lighter';
          for (k = 0; k < 10; k++) {
            var uu = (k / 10 + (t - tLap2End) * 0.00022) % 1, ii = Math.round(lerp(ha, hb, uu));
            var tw3 = 0.5 + 0.5 * Math.sin(t * 0.012 + k * 2.3);
            var hx2 = SX(TD.X[ii] + Math.sin(TD.HD[ii]) * 0.07), hy2 = SY(TD.Y[ii] - Math.cos(TD.HD[ii]) * 0.07);
            glowDot(spr(heartHi), hx2, hy2, 0.07 * s * (0.6 + tw3), 0.7 * sa2 * tw3);
            ctx.fillStyle = hexA(k % 3 === 0 ? GOLD : '#FFFFFF', sa2 * (0.4 + 0.6 * tw3));
            sparkPath(ctx, hx2, hy2, 0.03 * s * (0.5 + tw3)); ctx.fill();
          }
          ctx.globalCompositeOperation = 'source-over';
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
        sprites = {}; bsprites = {}; sprWarm = sprWhite = null; heartP = null;
      };
    }
  });
})();
