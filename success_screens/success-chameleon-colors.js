/* success-chameleon-colors.js — מסך הצלחה: זִיקִית קֶשֶׁת 🦎
   גן לילי קסום: אורות בוקה רכים, שיחים כהים וגחליליות. גפן ג'ונגל עבה חוצה את
   המסך ומסתלסלת בקצה לספירלה, עם עלים, קנוקנות וכמה פרחים ורודים. עליה יושבת
   זיקית ירוקה וחמודה (ראש גדול עם קסדה מעוגלת, חיוך, סומק, רגלי "כפפה" שאוחזות
   בגפן, זנב מתולתל). עיני הצריח שלה מסתובבות כל אחת לכיוון אחר בצורה מצחיקה,
   ואז גל צבעי קשת עובר בגוף פס אחרי פס — מקצה הזנב ועד הראש (עם הבזק אור בחזית
   הגל) — והזנב מתלפף לספירלה מסודרת. כוכב זהוב זוהר מופיע; שתי העיניים ננעלות
   עליו, והיא יורה לשון ארוכה וורודה ותופסת אותו — הכוכב מתפוצץ לנצנצי קשת.
   בסוף היא מחייכת בעיניים עצומות מאושר, עם פסי קשת על כל הגוף.
   בסופר: גל הצבעים עובר פעמיים (בפעם השנייה בצבעי הסקין עם ברק נוצץ), ניצנים
   פורחים לאורך הגפן, היא תופסת שלושה כוכבים ברצף (עין אחת כבר מציצה לכוכב הבא),
   והנצנצים מתאספים ללב קשת זוהר ופועם.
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
  function easeIn(x) { x = clamp01(x); return x * x * x; }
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
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    var r = Math.round(r1 + (r2 - r1) * t), g = Math.round(g1 + (g2 - g1) * t), b = Math.round(b1 + (b2 - b1) * t);
    return '#' + (1 << 24 | r << 16 | g << 8 | b).toString(16).slice(1);
  }
  function hsl(h, s, l) {
    h = ((h % 360) + 360) % 360;
    var c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2, r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; } else if (h < 120) { r = x; g = c; } else if (h < 180) { g = c; b = x; }
    else if (h < 240) { g = x; b = c; } else if (h < 300) { r = x; b = c; } else { r = c; b = x; }
    return '#' + (1 << 24 | Math.round((r + m) * 255) << 16 | Math.round((g + m) * 255) << 8 | Math.round((b + m) * 255)).toString(16).slice(1);
  }
  function sparkPath(ctx, x, y, r) {
    ctx.beginPath(); ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r);
    ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.closePath();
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
  var seed = 3;
  function srnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

  // heart outline, normalised (x ∈ [-1,1], centred), evenly spaced by arc length from the top notch
  var HP = (function () {
    var N = 900, xs = [], ys = [], cl = [0], i, j = 0, out = [];
    for (i = 0; i <= N; i++) {
      var t = i / N * TAU, sn = Math.sin(t);
      xs.push(sn * sn * sn);
      ys.push(-(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16 - 0.16);
      if (i) cl.push(cl[i - 1] + Math.sqrt((xs[i] - xs[i - 1]) * (xs[i] - xs[i - 1]) + (ys[i] - ys[i - 1]) * (ys[i] - ys[i - 1])));
    }
    var M = 240, tot = cl[N];
    for (i = 0; i < M; i++) {
      var want = tot * i / M;
      while (j < N - 1 && cl[j + 1] < want) j++;
      var f = clamp01((want - cl[j]) / ((cl[j + 1] - cl[j]) || 1));
      out.push([lerp(xs[j], xs[j + 1], f), lerp(ys[j], ys[j + 1], f)]);
    }
    return out;
  })();
  function hpAt(f) { f = ((f % 1) + 1) % 1; return HP[Math.min(HP.length - 1, Math.floor(f * HP.length))]; }

  // ─── the chameleon, in "chameleon units" (1 = c px), facing +x, origin on the vine top under her belly ───
  var NT = 6, NBODY = 7, NB = NT + NBODY;                     // colour bands: tail (tip→base), then body stripes + head
  var SLAB = [-0.66, -0.505, -0.35, -0.195, -0.04, 0.115, 0.27, 1.0];   // body band edges (x), the last band is the whole head
  var MOUTH = [0.885, -0.305], EYE_N = [0.56, -0.47], EYE_F = [0.72, -0.62], TAIL0 = [-0.6, -0.27];
  var LEGS = [[0.2, -0.2, 0.27, 1], [-0.42, -0.2, -0.47, 1], [0.08, -0.2, 0.13, 0], [-0.52, -0.2, -0.58, 0]];  // hip x,y, foot x, near?
  var RAINBOW = [276, 252, 228, 204, 182, 154, 122, 88, 54, 34, 14, 352, 330].map(function (h) { return hsl(h, 0.88, 0.6); });
  var BASE = []; for (var bi0 = 0; bi0 < NB; bi0++) BASE.push(bi0 % 2 ? '#7FD660' : '#6CC653');
  BASE[NB - 1] = '#86DA66';
  // back-crest bump positions (x along the back)
  var CREST = [-0.5, -0.38, -0.26, -0.14, -0.02, 0.1, 0.21];
  function backY(x) { var u = (x + 0.6) / 0.9; return -0.3 - 0.33 * Math.sin(Math.PI * clamp01(u) * 0.92 + 0.12) + 0.06 * u; }

  window.SUCCESS.styles.push({
    name: 'chameleon-colors',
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
      var pink = mixHex('#FF6FB0', primary, 0.25);
      var PALB = [];   // the second (super) wave: the skin's colours, band by band
      var pc = [primary, glow, accent, pink];
      for (var pb = 0; pb < NB; pb++) PALB.push(pc[pb % 4]);
      PALB[NB - 1] = mixHex(pink, primary, 0.35);

      // ─── timeline (fractions of dur) ───
      var T = isSuper
        ? { wave1: [0.05, 0.25], curl: [0.1, 0.27], wave2: [0.53, 0.73], heart: [0.57, 0.73], txt: 0.3, eyesOpen: 0.76,
            swN: [[0, -2.2], [0.05, 0.7], [0.1, -1.3], [0.15, 2.5]], swF: [[0, 1.4], [0.04, -0.5], [0.09, 2.7], [0.14, -1.7]],
            stars: [{ at: 0.17, hit: 0.31 }, { at: 0.29, hit: 0.4 }, { at: 0.38, hit: 0.49 }],
            bloom: [0.2, 0.25, 0.3, 0.36, 0.42] }
        : { wave1: [0.08, 0.4], curl: [0.16, 0.42], wave2: null, heart: null, txt: 0.44, eyesOpen: null,
            swN: [[0, -2.2], [0.07, 0.7], [0.15, -1.3], [0.23, 2.5]], swF: [[0, 1.4], [0.05, -0.5], [0.13, 2.7], [0.2, -1.7]],
            stars: [{ at: 0.26, hit: 0.5 }], bloom: [] };
      function ms(f) { return f * dur; }
      function prog(t, r) { return r ? clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)) : 0; }
      var SHOT = 120, BACK = 190;   // tongue: out (ms) and back (ms)

      // ─── canvas, DPR-aware, re-fitted on resize ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var back = document.createElement('canvas'), vineL = document.createElement('canvas');
      var W = 0, H = 0, DPR = 1, unit = 1;
      var Lx = {};

      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        var top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        var avail = H - top, land = W > H * 1.05;
        var c = Math.min(W * (land ? 0.25 : 0.4), avail * (land ? 0.45 : 0.36));
        Lx.top = top; Lx.c = c; Lx.land = land;
        Lx.chX = W * (land ? 0.36 : 0.44);
        Lx.vy = top + avail * (land ? 0.68 : isSuper ? 0.7 : 0.64);
        Lx.mx = Lx.chX + MOUTH[0] * c; Lx.my = Lx.vy + MOUTH[1] * c;
        var sr = 0.12 * c;   // star radius
        Lx.sr = sr;
        var offs = land ? (isSuper ? [[0.95, -0.62], [0.42, -1.12], [1.32, -0.14]] : [[0.98, -0.62]])
                        : (isSuper ? [[0.32, -1.2], [-0.06, -1.72], [0.6, -0.6]] : [[0.36, -1.18]]);
        Lx.st = offs.map(function (o) {
          // (the catch burst reaches ~0.34c above the star: keep it under the clear line)
          var m = Math.max(2.4 * sr, 0.36 * c) + 4;
          return [Math.max(m, Math.min(W - m, Lx.mx + o[0] * c)), Math.max(top + 0.36 * c + 4, Lx.my + o[1] * c)];
        });
        // the rainbow heart (super): beside the head on wide screens, above it on tall ones
        if (land) {
          var x0 = Lx.mx + 0.05 * c;
          Lx.hR = Math.max(20, Math.min(0.7 * c, (Lx.vy - 0.2 * c - (top + 14)) / 1.85, (W - 10 - x0) / 2.16));
          Lx.hcx = Math.min(W - 10 - 1.08 * Lx.hR, (x0 + W - 10) / 2);
          Lx.hcy = top + 14 + 0.95 * Lx.hR;
        } else {
          Lx.hR = Math.max(20, Math.min(0.42 * W, (Lx.vy - 0.78 * c - (top + 14)) / 1.85));
          Lx.hcx = W / 2; Lx.hcy = top + 14 + 0.95 * Lx.hR;
        }
      }

      // ─── the vine (centre line + width), built once per layout ───
      var VINE = [];
      function buildVine() {
        var c = Lx.c, vcy = Lx.vy + 0.055 * c, x, i;
        var xL = -0.06 * W, xr = Math.min(W - 0.5 * c, Lx.chX + 2.0 * c), xa = Lx.chX - 0.85 * c, xb = Lx.chX + 0.55 * c;
        VINE = [];
        for (x = xL; x <= xr; x += 5) {
          var y = vcy + 0.3 * c * smooth((xa - x) / Math.max(1, xa - xL)) - 0.13 * c * smooth((x - xb) / Math.max(1, xr - xb)) +
                  0.012 * c * Math.sin(x / c * 3.1) * (x < xa || x > xb ? 1 : 0);
          VINE.push([x, y, 0.11 * c]);
        }
        // the curl: keeps turning down and back with growing curvature
        var n = VINE.length, px = VINE[n - 1][0], py = VINE[n - 1][1];
        var th = Math.atan2(py - VINE[n - 2][1], px - VINE[n - 2][0]), R0 = 0.3 * c, Lc = 1.25 * c, ds = 4;
        for (var sl = ds; sl <= Lc; sl += ds) {
          var f = sl / Lc;
          th += ds / R0 * (1 + 2.6 * Math.pow(f, 1.5));
          px += Math.cos(th) * ds; py += Math.sin(th) * ds;
          VINE.push([px, py, 0.11 * c * lerp(1, 0.22, Math.pow(f, 0.8))]);
        }
        Lx.vineN = n;   // index where the curl starts
      }
      function vineAt(f) {   // point on the vine at fraction f of its points
        var k = Math.max(1, Math.min(VINE.length - 1, Math.round(f * (VINE.length - 1))));
        var a = VINE[k - 1], b = VINE[k];
        return [b[0], b[1], Math.atan2(b[1] - a[1], b[0] - a[0]), b[2]];
      }

      // a jungle leaf: stem at (0,0), tip at (len,0) in its own frame
      function leaf(g, x, y, ang, len, wid, dark) {
        g.save(); g.translate(x, y); g.rotate(ang);
        g.lineJoin = 'round'; g.lineCap = 'round';
        g.beginPath(); g.moveTo(0, 0);
        g.bezierCurveTo(len * 0.25, -wid * 1.1, len * 0.75, -wid * 0.9, len, 0);
        g.bezierCurveTo(len * 0.75, wid * 0.9, len * 0.25, wid * 1.1, 0, 0);
        g.closePath();
        var lg = g.createLinearGradient(0, -wid, 0, wid);
        lg.addColorStop(0, dark ? '#2F7D45' : '#58B85A'); lg.addColorStop(0.5, dark ? '#25683A' : '#3F9C4C'); lg.addColorStop(1, dark ? '#1B5530' : '#2E7F3E');
        g.fillStyle = lg; g.fill();
        g.strokeStyle = '#183A25'; g.lineWidth = Math.max(1, len * 0.035); g.stroke();
        g.strokeStyle = 'rgba(200,255,190,.45)'; g.lineWidth = Math.max(0.8, len * 0.02);
        g.beginPath(); g.moveTo(len * 0.06, 0); g.quadraticCurveTo(len * 0.5, -wid * 0.08, len * 0.94, 0); g.stroke();
        g.strokeStyle = 'rgba(200,255,190,.25)'; g.lineWidth = Math.max(0.6, len * 0.014);
        g.beginPath();
        for (var k = 1; k <= 3; k++) {
          var vx = len * (0.18 + k * 0.18);
          g.moveTo(vx, 0); g.quadraticCurveTo(vx + len * 0.08, -wid * 0.35, vx + len * 0.12, -wid * 0.6);
          g.moveTo(vx, 0); g.quadraticCurveTo(vx + len * 0.08, wid * 0.35, vx + len * 0.12, wid * 0.6);
        }
        g.stroke();
        g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.ellipse(len * 0.42, -wid * 0.42, len * 0.16, wid * 0.16, 0, 0, TAU); g.fill();
        g.restore();
      }
      // flower sprite (five round petals), pre-rendered per colour
      function mkFlower(col) {
        var S = 120, cnv = document.createElement('canvas'); cnv.width = cnv.height = S;
        var g = cnv.getContext('2d'), R = S * 0.44, k;
        g.translate(S / 2, S / 2); g.lineJoin = 'round';
        for (k = 0; k < 5; k++) {
          g.save(); g.rotate(k * TAU / 5 - Math.PI / 2);
          g.beginPath(); g.moveTo(0, 0);
          g.bezierCurveTo(R * 0.55, -R * 0.42, R * 1.08, -R * 0.36, R, 0);
          g.bezierCurveTo(R * 1.08, R * 0.36, R * 0.55, R * 0.42, 0, 0);
          var pg = g.createLinearGradient(0, 0, R, 0);
          pg.addColorStop(0, mixHex(col, '#6A1240', 0.35)); pg.addColorStop(0.45, col); pg.addColorStop(1, mixHex(col, '#FFFFFF', 0.55));
          g.fillStyle = pg; g.fill();
          g.strokeStyle = mixHex(col, '#3A0A24', 0.6); g.lineWidth = S * 0.018; g.stroke();
          g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = S * 0.012;
          g.beginPath(); g.moveTo(R * 0.2, 0); g.lineTo(R * 0.8, 0); g.stroke();
          g.restore();
        }
        var cg = g.createRadialGradient(-S * 0.02, -S * 0.02, 1, 0, 0, S * 0.12);
        cg.addColorStop(0, '#FFF8C8'); cg.addColorStop(1, '#F2B23A');
        g.fillStyle = cg; g.beginPath(); g.arc(0, 0, S * 0.1, 0, TAU); g.fill();
        g.fillStyle = '#FFF1A0';
        for (k = 0; k < 6; k++) { var a = k * TAU / 6; g.beginPath(); g.arc(Math.cos(a) * S * 0.15, Math.sin(a) * S * 0.15, S * 0.022, 0, TAU); g.fill(); }
        return cnv;
      }
      var FLOWER_COLS = [pink, mixHex(primary, '#FF9AD5', 0.35), mixHex('#FF8A5C', accent, 0.3)];
      var flowerSpr = FLOWER_COLS.map(mkFlower);
      // flowers on the vine: [fraction along the vine, side (-1 up / 1 down), sprite, size, super-bloom index]
      var FLW = [[0.07, -1, 0, 0.36, -1], [0.93, -1, 1, 0.3, -1], [0.2, 1, 2, 0.3, -1]];
      if (isSuper) FLW = FLW.concat([[0.13, -1, 1, 0.38, 0], [0.62, 1, 0, 0.38, 1], [0.27, -1, 2, 0.36, 2], [0.75, 1, 1, 0.42, 3], [0.86, -1, 0, 0.34, 4]]);

      function buildLayers() {
        back.width = vineL.width = cv.width; back.height = vineL.height = cv.height;
        var b = back.getContext('2d'), v = vineL.getContext('2d'), i, k;
        b.setTransform(DPR, 0, 0, DPR, 0, 0); v.setTransform(DPR, 0, 0, DPR, 0, 0);
        seed = 3;
        var c = Lx.c, top = Lx.top;
        // night-garden glow: a soft green-teal haze rising from the foliage + bokeh lights
        var hz = b.createLinearGradient(0, top + (H - top) * 0.25, 0, H);
        hz.addColorStop(0, 'rgba(40,120,90,0)'); hz.addColorStop(0.6, hexA(mixHex('#2E8C6A', glow, 0.25), 0.12)); hz.addColorStop(1, hexA(mixHex('#2E8C6A', primary, 0.2), 0.2));
        b.fillStyle = hz; b.fillRect(0, top, W, H - top);
        for (i = 0; i < 16; i++) {
          var bx = srnd() * W, by = top + 30 + srnd() * (H - top - 30), br = c * (0.05 + srnd() * 0.16);
          var bc = [glow, primary, accent, '#7CF0B8', pink][i % 5], ba = 0.07 + srnd() * 0.08;
          var bg = b.createRadialGradient(bx, by, 0, bx, by, br);
          bg.addColorStop(0, hexA(bc, ba)); bg.addColorStop(0.72, hexA(bc, ba * 1.1)); bg.addColorStop(0.9, hexA(bc, ba * 1.35)); bg.addColorStop(1, hexA(bc, 0));
          b.fillStyle = bg; b.beginPath(); b.arc(bx, by, br, 0, TAU); b.fill();
        }
        // dark foliage in the lower corners (big leaves fanning up), faintly rim-lit
        function fan(x0, y0, dir, sc) {
          for (k = 0; k < 6; k++) {
            var ang = -Math.PI / 2 + dir * (0.15 + k * 0.28) + (srnd() - 0.5) * 0.15, len = sc * (0.9 + srnd() * 0.5);
            b.save(); b.translate(x0, y0); b.rotate(ang);
            b.beginPath(); b.moveTo(0, 0);
            b.bezierCurveTo(len * 0.3, -len * 0.3, len * 0.75, -len * 0.22, len, 0);
            b.bezierCurveTo(len * 0.75, len * 0.22, len * 0.3, len * 0.3, 0, 0);
            b.fillStyle = k % 2 ? '#0E2A20' : '#123326'; b.fill();
            b.strokeStyle = hexA(mixHex('#5FE0A0', glow, 0.4), 0.22); b.lineWidth = 1.2 * unit + 0.4; b.stroke();
            b.strokeStyle = 'rgba(120,220,170,.12)'; b.beginPath(); b.moveTo(len * 0.05, 0); b.lineTo(len * 0.92, 0); b.stroke();
            b.restore();
          }
        }
        fan(-0.05 * c, H + 0.1 * c, 1, c * 1.1);
        fan(W + 0.05 * c, H + 0.1 * c, -1, c * 1.0);
        fan(W * 0.55, H + 0.25 * c, 1, c * 0.7);

        // ── the vine: outline, body, light along the top; tendrils; leaves; static flowers ──
        buildVine();
        var V = VINE;
        // leaves hanging under the vine (behind it)
        var LV = [[0.04, 1, 0.9], [0.12, 1, 1.0], [0.24, 1, 0.85], [0.31, 1, 0.75], [0.44, 1, 0.8], [0.52, 1, 0.95], [0.66, 1, 0.8], [0.8, 1, 0.7],
                  [0.02, -1, 0.8], [0.16, -1, 0.75], [0.7, -1, 0.65], [0.86, -1, 0.6]];
        var chA = Lx.chX - 0.9 * c, chB = Lx.chX + 1.0 * c;
        for (i = 0; i < LV.length; i++) {
          var P = vineAt(LV[i][0] * Lx.vineN / V.length);
          if (LV[i][1] < 0 && P[0] > chA && P[0] < chB + 1.2 * c) continue;     // nothing pointing up near her or her stars
          var side = LV[i][1], la = P[2] + side * (0.9 + 0.5 * srnd()) * (i % 2 ? 1 : 0.8);
          if (side > 0) la = Math.PI / 2 + (i % 2 ? -0.7 : 0.6) + (srnd() - 0.5) * 0.3;
          else la = -Math.PI / 2 + (i % 2 ? -0.8 : 0.7);
          leaf(v, P[0], P[1] + side * P[3] * 0.25, la, c * 0.3 * LV[i][2], c * 0.11 * LV[i][2], side > 0);
        }
        // tendrils (thin curls)
        v.lineCap = 'round';
        [[0.09, -1], [0.36, 1], [0.58, 1], [0.95, -1]].forEach(function (Td, ti) {
          var P2 = vineAt(Td[0] * Lx.vineN / V.length);
          if (Td[1] < 0 && P2[0] > chA && P2[0] < chB + 1.2 * c) return;
          var x = P2[0], y = P2[1], th = Td[1] < 0 ? -Math.PI / 2 - 0.4 : Math.PI / 2 + 0.3, r = 0.11 * c;
          v.strokeStyle = '#2F7A35'; v.lineWidth = Math.max(1.2, 0.018 * c);
          v.beginPath(); v.moveTo(x, y);
          for (var s2 = 0; s2 < 40; s2++) { th += (Td[1] < 0 ? 1 : -1) * (0.05 + s2 * 0.006); x += Math.cos(th) * r * 0.08; y += Math.sin(th) * r * 0.08; v.lineTo(x, y); }
          v.stroke();
        });
        // vine body (outline pass, fill pass, top light, bark lines)
        function vineStroke(col, extra, dy, wf) {
          v.strokeStyle = col;
          for (var j = 1; j < V.length; j++) {
            v.lineWidth = V[j][2] * wf + extra;
            v.beginPath(); v.moveTo(V[j - 1][0], V[j - 1][1] + dy * V[j][2]); v.lineTo(V[j][0], V[j][1] + dy * V[j][2]); v.stroke();
          }
        }
        vineStroke('#173A1E', 0.035 * c, 0, 1);
        vineStroke('#3E8A3C', 0, 0, 1);
        vineStroke('#2E6E30', 0, 0.22, 0.5);
        vineStroke('#6DBA5A', 0, -0.2, 0.42);
        vineStroke('rgba(210,255,180,.5)', 0, -0.3, 0.12);
        v.strokeStyle = 'rgba(25,70,30,.55)'; v.lineWidth = Math.max(1, 0.012 * c);
        for (i = 3; i < V.length - 6; i += 7) {
          var Q = V[i], wq = Q[2];
          v.beginPath(); v.moveTo(Q[0] - wq * 0.1, Q[1] - wq * 0.42); v.quadraticCurveTo(Q[0] + wq * 0.18, Q[1], Q[0] - wq * 0.06, Q[1] + wq * 0.42); v.stroke();
        }
        // a few leaves sprouting up/out in front of the vine (away from her)
        [[0.005, -0.5], [0.08, -1.0], [0.97, -0.6]].forEach(function (Lf, li) {
          var P3 = vineAt(Lf[0] * Lx.vineN / V.length);
          if (P3[0] > chA && P3[0] < chB + 1.2 * c) return;
          leaf(v, P3[0], P3[1] - P3[3] * 0.3, -Math.PI / 2 + Lf[1] * 0.9 * (li % 2 ? -1 : 1), c * 0.26, c * 0.1, false);
        });
        // leaves along the curl
        for (k = 0; k < 3; k++) {
          var P4 = V[Math.min(V.length - 1, Lx.vineN + 10 + k * 22)];
          leaf(v, P4[0], P4[1], (k % 2 ? 1 : -1) * 0.8 + (k === 1 ? Math.PI : 0), c * 0.22, c * 0.085, k === 1);
        }
        // static open flowers (normal + super)
        for (i = 0; i < FLW.length; i++) {
          if (FLW[i][4] >= 0) continue;
          var F = flowerPos(FLW[i]);
          v.save(); v.translate(F[0], F[1]); v.rotate(F[2]);
          v.drawImage(flowerSpr[FLW[i][2]], -F[3], -F[3], F[3] * 2, F[3] * 2);
          v.restore();
        }
      }
      function flowerPos(Fd) {
        var P = vineAt(Fd[0]);
        var off = Fd[1] * P[3] * 0.55, r = Lx.c * Fd[3] * 0.5;
        return [P[0], P[1] + off, Fd[1] * 0.3 + P[2] * 0.3, r];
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

      // ─── sprites ───
      function mkGlow(c0, c1, c2, c3) {
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, c0); gr.addColorStop(0.2, c1); gr.addColorStop(0.5, c2); gr.addColorStop(1, c3);
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
      }
      var sprGold = mkGlow('rgba(255,255,236,1)', 'rgba(255,234,165,.8)', 'rgba(255,208,115,.24)', 'rgba(255,208,115,0)');
      var sprWhite = mkGlow('rgba(255,255,255,1)', 'rgba(255,255,255,.7)', 'rgba(255,255,255,.16)', 'rgba(255,255,255,0)');
      var sprFly = mkGlow('rgba(250,255,220,1)', 'rgba(220,255,130,.75)', 'rgba(170,240,90,.2)', 'rgba(170,240,90,0)');

      // ─── particles ───
      var flies = [];
      for (var fi = 0; fi < 12; fi++) flies.push({ x: Math.random(), y: Math.random(), ph: Math.random() * TAU, sp: 0.6 + Math.random() * 0.8, r: 0.7 + Math.random() * 0.6 });
      var NS = 20, sparks = [];
      for (var si = 0; si < T.stars.length; si++)
        for (var sk = 0; sk < NS; sk++) {
          var hi = sk * T.stars.length + si;          // heart slot: bursts interleave around the heart
          sparks.push({ b: si, a: sk / NS * TAU + (Math.random() - 0.5) * 0.25, sp: 0.55 + Math.random() * 0.5, slot: hi,
                        hue: hi / (NS * T.stars.length) * 360, tw: Math.random() * TAU, sz: 0.75 + Math.random() * 0.5, dl: Math.random() * 0.08 });
        }
      var NSL = NS * T.stars.length;

      // ─── praise + points ───
      var txt = document.createElement('div');
      txt.dir = 'rtl';
      txt.textContent = praise;
      txt.style.cssText =
        'position:absolute;left:50%;top:13%;transform:translate(-50%,-50%) scale(0);opacity:0;' +
        'font-weight:900;white-space:nowrap;text-align:center;will-change:transform,opacity;' +
        'color:' + textCol + ';font-size:' + (isSuper ? 'clamp(34px,8vw,84px)' : 'clamp(28px,5.6vw,58px)') + ';' +
        'text-shadow:0 0 18px ' + hexA(primary, 0.95) + ',0 0 46px ' + hexA('#7CF0B8', 0.5) + ',0 2px 5px rgba(0,0,0,.45)';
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
      var OUT = '#25233A', OW = 0.024;

      // band colours for this frame
      var bandCol = new Array(NB), bandHi = new Float32Array(NB);
      function computeBands(t) {
        var q1 = prog(t, T.wave1), w1 = -1.2 + (NB + 2.4) * easeInOut(q1);
        var q2 = T.wave2 ? prog(t, T.wave2) : 0, w2 = -1.2 + (NB + 2.4) * easeInOut(q2);
        for (var i = 0; i < NB; i++) {
          var col = mixHex(BASE[i], RAINBOW[i], smooth(w1 - i + 0.5));
          var h = q1 > 0 && q1 < 1 ? Math.exp(-(w1 - i - 0.3) * (w1 - i - 0.3) * 1.6) : 0;
          if (q2 > 0) {
            col = mixHex(col, PALB[i], smooth(w2 - i + 0.5));
            if (q2 < 1) h = Math.max(h, Math.exp(-(w2 - i - 0.3) * (w2 - i - 0.3) * 1.6));
          }
          // after the second wave: a slow shimmer keeps running down the stripes
          if (q2 >= 1) h = Math.max(h, 0.55 * Math.pow(Math.max(0, Math.sin((t - ms(T.wave2[1])) * 0.006 - i * 0.7)), 8));
          bandCol[i] = col; bandHi[i] = h;
        }
      }
      function tailBand(f) { return Math.max(0, Math.min(NT - 1, NT - 1 - Math.floor(f * NT))); }
      function xBand(x) { for (var j = 0; j < NBODY; j++) if (x < SLAB[j + 1]) return NT + j; return NB - 1; }

      // tail centre line (local units): from the rump, curling down and under with growing curvature
      var TN = 64, tX = new Float32Array(TN), tY = new Float32Array(TN), tR = new Float32Array(TN);
      function buildTail(curl, wag) {
        var L = 1.3, ds = L / (TN - 1), th = Math.PI - 0.32 + wag, x = TAIL0[0] + 0.04, y = TAIL0[1];
        for (var i = 0; i < TN; i++) {
          var f = i / (TN - 1);
          tX[i] = x; tY[i] = y; tR[i] = lerp(0.082, 0.022, Math.pow(f, 0.85));
          th -= ds * curl * (1.4 + 13 * f * f) * 1.0;
          x += Math.cos(th) * ds; y += Math.sin(th) * ds;
        }
      }
      function bodyPath() {
        ctx.beginPath();
        ctx.moveTo(-0.62, -0.31);
        ctx.bezierCurveTo(-0.5, -0.6, 0.02, -0.7, 0.3, -0.54);
        ctx.bezierCurveTo(0.3, -0.64, 0.34, -0.74, 0.44, -0.75);          // casque
        ctx.bezierCurveTo(0.62, -0.75, 0.86, -0.55, 0.9, -0.36);           // forehead → snout
        ctx.bezierCurveTo(0.92, -0.27, 0.84, -0.2, 0.68, -0.19);           // snout → jaw
        ctx.bezierCurveTo(0.52, -0.18, 0.4, -0.12, 0.3, -0.14);            // chin → chest
        ctx.bezierCurveTo(0.1, -0.06, -0.3, -0.06, -0.5, -0.13);           // belly
        ctx.bezierCurveTo(-0.58, -0.16, -0.63, -0.22, -0.62, -0.31);
        ctx.closePath();
      }
      function crestPath(g) {
        for (var i = 0; i < CREST.length; i++) {
          var x = CREST[i], y = backY(x) + 0.012, r = 0.032 - i * 0.0015 + g;
          ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU);
        }
      }
      function legLine(L, g) {
        var a = 0.045 + g;
        ctx.lineWidth = a * 2;
        ctx.beginPath(); ctx.moveTo(L[0], L[1]); ctx.quadraticCurveTo(L[0] + (L[2] - L[0]) * 0.2 + 0.05, (L[1] - 0.02) * 0.5, L[2], -0.03); ctx.stroke();
        // mitten grip: two pads pinching the vine
        ctx.beginPath(); ctx.ellipse(L[2] + 0.038, 0.0, 0.042 + g, 0.032 + g, 0.5, 0, TAU); ctx.ellipse(L[2] - 0.036, 0.012, 0.04 + g, 0.03 + g, -0.5, 0, TAU); ctx.fill();
      }
      function turret(x, y, r, col, ang, happy, look) {
        ctx.beginPath(); ctx.arc(x, y, r + OW, 0, TAU); ctx.fillStyle = OUT; ctx.fill();
        var tg = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
        tg.addColorStop(0, mixHex(col, '#FFFFFF', 0.45)); tg.addColorStop(1, mixHex(col, '#1E3A20', 0.12));
        ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = tg; ctx.fill();
        if (happy) {
          ctx.strokeStyle = OUT; ctx.lineWidth = r * 0.22; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.arc(x, y + r * 0.22, r * 0.5, Math.PI + 0.5, TAU - 0.5); ctx.stroke();
          return;
        }
        var px = x + Math.cos(ang) * r * 0.4, py = y + Math.sin(ang) * r * 0.4;
        ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
        ctx.strokeStyle = hexA(mixHex(col, '#1E3A20', 0.5), 0.45); ctx.lineWidth = r * 0.07;
        ctx.beginPath(); ctx.arc(px, py, r * 0.7, 0, TAU); ctx.stroke();
        ctx.beginPath(); ctx.arc(px, py, r * 0.95, 0, TAU); ctx.stroke();
        ctx.restore();
        var pr = r * 0.52;
        ctx.beginPath(); ctx.arc(px, py, pr, 0, TAU);
        var pg = ctx.createRadialGradient(px - pr * 0.2, py - pr * 0.3, pr * 0.1, px, py, pr);
        pg.addColorStop(0, '#4A3A6A'); pg.addColorStop(0.6, '#1E1830'); pg.addColorStop(1, '#120E1E');
        ctx.fillStyle = pg; ctx.fill();
        ctx.fillStyle = hexA(look, 0.55); ctx.beginPath(); ctx.ellipse(px, py + pr * 0.55, pr * 0.62, pr * 0.3, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(px + pr * 0.32, py - pr * 0.34, pr * 0.36, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(px - pr * 0.36, py + pr * 0.28, pr * 0.15, 0, TAU); ctx.fill();
      }

      // the whole chameleon. st: curl, wag, angN, angF, happy, mouth (0..1), recoil, breath
      // stripe edges bow gently (like real chameleon bands); the head band is one piece
      function seamX(i, y) { return i <= 0 ? -1.1 : i >= NBODY ? 1.2 : SLAB[i] + 0.07 * Math.sin((y + 0.45) * 5.2) - 0.03; }
      function slabPath(i, pad) {
        ctx.beginPath();
        for (var k = 0; k <= 8; k++) { var y = -0.9 + k * 0.125; if (k) ctx.lineTo(seamX(i, y) - pad, y); else ctx.moveTo(seamX(i, y) - pad, y); }
        for (k = 8; k >= 0; k--) { var y2 = -0.9 + k * 0.125; ctx.lineTo(seamX(i + 1, y2) + pad, y2); }
        ctx.closePath();
      }
      function drawCham(st) {
        var c = Lx.c, i, k, L;
        ctx.save();
        ctx.translate(Lx.chX - st.recoil * 0.035 * c, Lx.vy); ctx.scale(c, c);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        // far legs (behind), a shade darker
        for (i = 2; i < 4; i++) {
          L = LEGS[i];
          ctx.strokeStyle = OUT; ctx.fillStyle = OUT; legLine(L, OW);
          var fc = mixHex(bandCol[xBand(L[0])], '#1A2A1A', 0.25);
          ctx.strokeStyle = fc; ctx.fillStyle = fc; legLine(L, 0);
        }
        ctx.save(); ctx.translate(0, -0.0); ctx.scale(1, 1 + st.breath);
        // far eye turret (peeks over the head)
        turret(EYE_F[0], EYE_F[1], 0.1, bandCol[NB - 1], st.angF, st.happy, '#7CF0B8');
        // outline pass: tail + crest + body
        buildTail(st.curl, st.wag);
        ctx.fillStyle = OUT; ctx.beginPath();
        for (i = 0; i < TN; i++) { ctx.moveTo(tX[i] + tR[i] + OW, tY[i]); ctx.arc(tX[i], tY[i], tR[i] + OW, 0, TAU); }
        crestPath(OW); ctx.fill();
        bodyPath(); ctx.lineWidth = OW * 2; ctx.strokeStyle = OUT; ctx.stroke(); ctx.fill();
        // fill pass: tail (banded), crest, then the body in stripes
        for (i = 0; i < TN; i++) {
          var tb = tailBand(i / (TN - 1));
          ctx.fillStyle = bandCol[tb]; ctx.beginPath(); ctx.arc(tX[i], tY[i], tR[i], 0, TAU); ctx.fill();
        }
        ctx.lineWidth = 0.012; ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.beginPath();
        for (i = 1; i < TN - 4; i++) { var nx = tY[i + 1] - tY[i - 1], ny = -(tX[i + 1] - tX[i - 1]), nl = Math.sqrt(nx * nx + ny * ny) || 1;
          var hx = tX[i] - nx / nl * tR[i] * 0.45, hy = tY[i] - ny / nl * tR[i] * 0.45;
          if (i === 1) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy); }
        ctx.stroke();
        for (i = 0; i < CREST.length; i++) {
          ctx.fillStyle = mixHex(bandCol[xBand(CREST[i])], '#FFFFFF', 0.15);
          ctx.beginPath(); ctx.arc(CREST[i], backY(CREST[i]) + 0.012, 0.032 - i * 0.0015, 0, TAU); ctx.fill();
        }
        bodyPath();
        ctx.save(); ctx.clip();
        for (i = 0; i < NBODY; i++) { ctx.fillStyle = bandCol[NT + i]; slabPath(i, 0.003); ctx.fill(); }
        // wave-front glints running through the stripes
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < NBODY; i++) {
          if (bandHi[NT + i] < 0.02) continue;
          ctx.fillStyle = 'rgba(255,255,255,' + (0.55 * bandHi[NT + i]).toFixed(3) + ')';
          slabPath(i, 0); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
        // soft stripe seams, belly light, back highlight, underside shade, scale dots
        ctx.strokeStyle = 'rgba(30,40,40,.14)'; ctx.lineWidth = 0.014;
        ctx.beginPath();
        for (i = 1; i < NBODY; i++) for (k = 0; k <= 8; k++) { var yy = -0.9 + k * 0.125; if (k) ctx.lineTo(seamX(i, yy), yy); else ctx.moveTo(seamX(i, yy), yy); }
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,235,.3)'; ctx.beginPath(); ctx.ellipse(-0.08, -0.12, 0.58, 0.075, 0.02, 0, TAU); ctx.fill();
        ctx.fillStyle = gHi; ctx.fillRect(-0.7, -0.8, 1.7, 0.6);
        ctx.fillStyle = gLow; ctx.fillRect(-0.7, -0.4, 1.7, 0.4);
        ctx.fillStyle = 'rgba(255,255,255,.3)';
        for (i = 0; i < DOTS.length; i++) { ctx.beginPath(); ctx.arc(DOTS[i][0], DOTS[i][1], DOTS[i][2], 0, TAU); ctx.fill(); }
        ctx.restore();
        // head details: casque fold, nostril, smile, blush
        ctx.strokeStyle = hexA(OUT, 0.5); ctx.lineWidth = 0.014;
        ctx.beginPath(); ctx.moveTo(0.35, -0.63); ctx.quadraticCurveTo(0.42, -0.57, 0.5, -0.6); ctx.stroke();
        ctx.fillStyle = hexA(OUT, 0.75); ctx.beginPath(); ctx.ellipse(0.84, -0.4, 0.014, 0.009, -0.4, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,120,160,.55)'; ctx.beginPath(); ctx.ellipse(0.67, -0.29, 0.055, 0.03, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.65)'; ctx.beginPath(); ctx.arc(0.685, -0.298, 0.009, 0, TAU); ctx.fill();
        ctx.strokeStyle = OUT; ctx.lineWidth = 0.018;
        if (st.mouth > 0.05) {
          ctx.fillStyle = '#5A1E3A';
          ctx.beginPath(); ctx.ellipse(MOUTH[0] - 0.015, MOUTH[1] + 0.01, 0.035 + 0.02 * st.mouth, 0.012 + 0.03 * st.mouth, -0.2, 0, TAU); ctx.fill(); ctx.stroke();
        }
        ctx.beginPath(); ctx.moveTo(0.885, -0.3);
        ctx.quadraticCurveTo(0.78, -0.24 + 0.02 * st.grin, 0.63, -0.28 - 0.01 * st.grin);
        ctx.quadraticCurveTo(0.6, -0.29, 0.6, -0.32);
        ctx.stroke();
        // near eye turret
        turret(EYE_N[0], EYE_N[1], 0.14, bandCol[NB - 1], st.angN, st.happy, '#7CF0B8');
        ctx.restore();   // breath
        // near legs (in front)
        for (i = 0; i < 2; i++) {
          L = LEGS[i];
          ctx.strokeStyle = OUT; ctx.fillStyle = OUT; legLine(L, OW);
          var lc = bandCol[xBand(L[0])];
          ctx.strokeStyle = lc; ctx.fillStyle = lc; legLine(L, 0);
          ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.ellipse(L[2] + 0.03, -0.012, 0.018, 0.01, 0.5, 0, TAU); ctx.fill();
        }
        ctx.restore();
      }
      var gHi = ctx.createRadialGradient(0.0, -0.62, 0.02, 0.0, -0.55, 0.62);
      gHi.addColorStop(0, 'rgba(255,255,255,.26)'); gHi.addColorStop(1, 'rgba(255,255,255,0)');
      var gLow = ctx.createLinearGradient(0, -0.34, 0, -0.06);
      gLow.addColorStop(0, 'rgba(20,30,50,0)'); gLow.addColorStop(1, 'rgba(20,30,50,.22)');
      var DOTS = [[-0.42, -0.42, 0.022], [-0.3, -0.5, 0.016], [-0.18, -0.38, 0.02], [-0.05, -0.52, 0.017], [0.06, -0.4, 0.022],
                  [0.18, -0.48, 0.015], [-0.36, -0.28, 0.014], [0.12, -0.28, 0.016], [0.48, -0.66, 0.014], [0.7, -0.5, 0.012]];

      var TWK = [[-0.3, -0.52, 0], [0.06, -0.6, 0.37], [0.46, -0.7, 0.71], [-0.5, -0.36, 0.55], [0.18, -0.3, 0.18], [0.76, -0.46, 0.86]];
      function drawStar(x, y, r, rot, a, flash) {
        if (a <= 0) return;
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        glowDot(sprGold, x, y, r * (3.2 + 0.2 * Math.sin(rot * 9)) * (1 + flash), 0.85 * a);
        ctx.restore();
        ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = a;
        var g = ctx.createRadialGradient(-r * 0.25, -r * 0.3, r * 0.05, 0, 0, r * 1.05);
        g.addColorStop(0, '#FFFDEB'); g.addColorStop(0.45, '#FFE36B'); g.addColorStop(1, '#F6A825');
        ctx.lineJoin = 'round';
        starPath(ctx, 0, 0, r, 0, 0.5, 0.2);
        ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = '#E08A1C'; ctx.lineWidth = Math.max(1, r * 0.09); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.ellipse(-r * 0.2, -r * 0.33, r * 0.17, r * 0.08, -0.5, 0, TAU); ctx.fill();
        ctx.restore();
      }
      function heartPt(slot, beat) {
        var p = hpAt(slot / NSL);
        return [Lx.hcx + p[0] * Lx.hR * beat, Lx.hcy + p[1] * Lx.hR * beat];
      }
      // eye angle from the swivel keyframes (snappy turns, then holds, with a little jitter)
      function swivelAng(K, t) {
        var f = t / dur, i = 0;
        while (i < K.length - 1 && f >= K[i + 1][0]) i++;
        var prev = i > 0 ? K[i - 1][1] : K[0][1], q = i > 0 ? clamp01((t - ms(K[i][0])) / 140) : 1;
        return lerp(prev, K[i][1], easeInOut(q)) + 0.12 * Math.sin(t * 0.009 + i);
      }
      function angTo(ex, ey, x, y) { return Math.atan2(y - ey, x - ex); }

      var raf = 0, killed = false, t0 = performance.now();
      var st = { curl: 0, wag: 0, angN: 0, angF: 0, happy: false, mouth: 0, recoil: 0, breath: 0, grin: 0 };
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280);
        cv.style.opacity = Math.min(clamp01(t / 220), gFade).toFixed(3);
        ctx.clearRect(0, 0, W, H);
        var c = Lx.c, i, k, S = T.stars;
        computeBands(t);

        // 1. garden + fireflies
        ctx.drawImage(back, 0, 0, W, H);
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < flies.length; i++) {
          var F = flies[i];
          var fx = F.x * W + Math.sin(t * 0.0006 * F.sp + F.ph) * 0.06 * W;
          var fy = Lx.top + 20 + F.y * (H - Lx.top - 20) + Math.sin(t * 0.0011 * F.sp + F.ph * 1.7) * 0.05 * c;
          var fa = 0.3 + 0.7 * Math.pow(0.5 + 0.5 * Math.sin(t * 0.004 * F.sp + F.ph * 3), 2);
          glowDot(sprFly, fx, fy, (10 * F.r) * unit + 4, 0.7 * fa);
        }
        ctx.restore();

        // 2. the vine (+ super: buds bloom along it)
        ctx.drawImage(vineL, 0, 0, W, H);
        for (i = 0; i < FLW.length; i++) {
          var Fd = FLW[i];
          if (Fd[4] < 0) continue;
          var bq = clamp01((t - ms(T.bloom[Fd[4]])) / 420), Fp = flowerPos(Fd);
          ctx.save(); ctx.translate(Fp[0], Fp[1]); ctx.rotate(Fp[2] + (1 - easeOut(bq)) * 1.2);
          if (bq < 0.6) {   // the bud: a closed teardrop that swells, then opens
            var bs = Fp[3] * 0.5 * (1 + 0.4 * Math.sin(bq * 12) * bq) * (1 - smooth((bq - 0.35) / 0.25));
            if (bs > 0.5) {
              ctx.fillStyle = mixHex(FLOWER_COLS[Fd[2]], '#3A8A3A', 0.25); ctx.strokeStyle = '#183A25'; ctx.lineWidth = Math.max(1, bs * 0.12);
              ctx.beginPath(); ctx.moveTo(0, bs * 0.9); ctx.bezierCurveTo(bs * 0.9, bs * 0.3, bs * 0.4, -bs * 0.8, 0, -bs); ctx.bezierCurveTo(-bs * 0.4, -bs * 0.8, -bs * 0.9, bs * 0.3, 0, bs * 0.9);
              ctx.fill(); ctx.stroke();
            }
          }
          var fs = bq > 0.3 ? easeOutBack(clamp01((bq - 0.3) / 0.7)) : 0;
          if (fs > 0) {
            ctx.drawImage(flowerSpr[Fd[2]], -Fp[3] * fs, -Fp[3] * fs, Fp[3] * 2 * fs, Fp[3] * 2 * fs);
            if (bq < 1) {
              ctx.globalCompositeOperation = 'lighter'; glowDot(sprWhite, 0, 0, Fp[3] * 2.2, 0.75 * (1 - bq));
              for (k = 0; k < 6; k++) {   // a little pop of pollen sparkles
                var pa = k * TAU / 6 + 0.3, pd = Fp[3] * (0.9 + 1.2 * easeOut(bq));
                ctx.fillStyle = hexA(k % 2 ? '#FFF6B0' : '#FFFFFF', 0.95 * (1 - bq));
                sparkPath(ctx, Math.cos(pa) * pd, Math.sin(pa) * pd, Fp[3] * 0.22 * (1 - 0.5 * bq)); ctx.fill();
              }
              ctx.globalCompositeOperation = 'source-over';
            }
          }
          ctx.restore();
        }

        // 3. which star is she after?
        var cur = -1;
        for (i = 0; i < S.length; i++) if (t < ms(S[i].hit) + BACK) { cur = i; break; }
        var lastHit = ms(S[S.length - 1].hit);
        var eNx = Lx.chX + EYE_N[0] * c, eNy = Lx.vy + EYE_N[1] * c, eFx = Lx.chX + EYE_F[0] * c, eFy = Lx.vy + EYE_F[1] * c;
        var swN = swivelAng(T.swN, t), swF = swivelAng(T.swF, t);
        var angN = swN, angF = swF;
        if (cur >= 0) {
          var sp = Lx.st[cur], ap = ms(S[cur].at), lockQ = easeInOut(clamp01((t - ap - 120) / 200));
          var aN = angTo(eNx, eNy, sp[0], sp[1]), aF = angTo(eFx, eFy, sp[0], sp[1]);
          if (cur > 0) lockQ = 1;
          angN = lerp(swN, aN, lockQ); angF = lerp(swF, aF, lockQ);
          // the far eye already peeks at the next star while the near one stays on target
          if (cur + 1 < S.length) {
            var nx2 = Lx.st[cur + 1], g2 = smooth((t - ms(S[cur + 1].at) - 60) / 160) * (1 - smooth((t - (ms(S[cur].hit) - SHOT - 260)) / 160));
            angF = lerp(angF, angTo(eFx, eFy, nx2[0], nx2[1]), g2);
          }
        } else {
          var lp = Lx.st[S.length - 1];
          angN = angTo(eNx, eNy, lp[0], lp[1]); angF = angTo(eFx, eFy, lp[0], lp[1]);
          if (T.heart) { angN = angTo(eNx, eNy, Lx.hcx, Lx.hcy); angF = angTo(eFx, eFy, Lx.hcx, Lx.hcy); }
        }
        // tongue state
        var tongue = null, mouth = 0, recoil = 0;
        for (i = 0; i < S.length; i++) {
          var th = ms(S[i].hit), ts = th - SHOT, dtS = t - ts;
          if (dtS > -90 && dtS < SHOT + BACK + 60) {
            mouth = Math.max(mouth, clamp01((dtS + 90) / 90) * (1 - clamp01((dtS - SHOT - BACK) / 60)));
            recoil = Math.max(recoil, Math.sin(Math.PI * clamp01((dtS + 60) / (SHOT + BACK + 120))));
            if (dtS > 0 && dtS < SHOT + BACK) {
              var ext = dtS < SHOT ? easeOut(dtS / SHOT) : 1 - easeIn((dtS - SHOT) / BACK);
              tongue = { e: ext, x: Lx.st[i][0], y: Lx.st[i][1], out: dtS < SHOT };
            }
          }
        }
        var happy = t > lastHit + 220 && !(T.eyesOpen && t > ms(T.eyesOpen));
        if (T.eyesOpen && t > ms(T.eyesOpen)) {
          var bq2 = (t - ms(T.eyesOpen + 0.08)) / 180;
          happy = bq2 > 0 && bq2 < 1;
        }
        st.curl = 0.42 + 0.58 * Math.min(1.04, easeOutBack(prog(t, T.curl)));
        st.wag = 0.06 * Math.sin(t * 0.004) * (1 - 0.6 * prog(t, T.curl));
        st.angN = angN; st.angF = angF; st.happy = happy; st.mouth = mouth; st.recoil = recoil;
        st.breath = 0.012 * Math.sin(t * 0.004); st.grin = t > lastHit ? clamp01((t - lastHit) / 300) : 0;

        // 4. stars waiting to be caught
        for (i = 0; i < S.length; i++) {
          var a0 = ms(S[i].at), h0 = ms(S[i].hit);
          if (t < a0 || t > h0) continue;
          var qa = clamp01((t - a0) / 380), P = Lx.st[i];
          var bob = Math.sin((t - a0) * 0.005 + i) * 0.03 * c;
          var pr = Lx.sr * easeOutBack(qa);
          if (qa < 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(sprWhite, P[0], P[1], Lx.sr * 4 * qa, 0.8 * (1 - qa)); ctx.restore(); }
          if (pr > 0) drawStar(P[0], P[1] + bob, pr, Math.sin(t * 0.003 + i) * 0.2, 1, 0);
        }

        // 5. the chameleon + her tongue (+ happy twinkles on her stripes at the end)
        drawCham(st);
        if (t > lastHit + 250) {
          var twq = clamp01((t - lastHit - 250) / 300);
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          for (k = 0; k < TWK.length; k++) {
            var tph = (t * 0.0016 + TWK[k][2]) % 1, tw1 = Math.sin(Math.PI * tph);
            var twx = Lx.chX + TWK[k][0] * c, twy = Lx.vy + TWK[k][1] * c;
            glowDot(sprWhite, twx, twy, 0.07 * c * tw1, 0.5 * tw1 * twq);
            ctx.fillStyle = hexA('#FFFFFF', 0.95 * tw1 * twq);
            sparkPath(ctx, twx, twy, 0.045 * c * tw1); ctx.fill();
          }
          ctx.restore();
        }
        if (tongue) {
          var mX = Lx.mx - recoil * 0.035 * c, mY = Lx.my + 0.008 * c, tx = lerp(mX, tongue.x, tongue.e), ty = lerp(mY, tongue.y, tongue.e);
          var dx = tx - mX, dy = ty - mY, dl = Math.sqrt(dx * dx + dy * dy) || 1, sag = (tongue.out ? 0.12 : 0.05) * dl * (1 - tongue.e);
          var cxq = (mX + tx) / 2 - dy / dl * sag, cyq = (mY + ty) / 2 + dx / dl * sag;
          ctx.lineCap = 'round';
          ctx.strokeStyle = OUT; ctx.lineWidth = 0.058 * c;
          ctx.beginPath(); ctx.moveTo(mX, mY); ctx.quadraticCurveTo(cxq, cyq, tx, ty); ctx.stroke();
          ctx.strokeStyle = '#FF6E9C'; ctx.lineWidth = 0.04 * c; ctx.stroke();
          ctx.strokeStyle = 'rgba(255,210,225,.8)'; ctx.lineWidth = 0.011 * c;
          ctx.beginPath(); ctx.moveTo(mX, mY - 0.008 * c); ctx.quadraticCurveTo(cxq, cyq - 0.008 * c, tx, ty - 0.008 * c); ctx.stroke();
          ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(tx, ty, 0.07 * c, 0, TAU); ctx.fill();
          var tg = ctx.createRadialGradient(tx - 0.02 * c, ty - 0.025 * c, 0.005 * c, tx, ty, 0.06 * c);
          tg.addColorStop(0, '#FFC2D6'); tg.addColorStop(1, '#FF5F93');
          ctx.fillStyle = tg; ctx.beginPath(); ctx.arc(tx, ty, 0.055 * c, 0, TAU); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(tx - 0.018 * c, ty - 0.02 * c, 0.014 * c, 0, TAU); ctx.fill();
        }

        // 6. bursts: flash + ring, then rainbow sparkles (super: they gather into a rainbow heart)
        var hq = T.heart ? prog(t, T.heart) : 0, hDone = T.heart ? clamp01((t - ms(T.heart[1])) / 300) : 0;
        var hb = T.heart ? (t - ms(T.heart[1])) % 1000 : 0;
        var beat = 1 + (hDone > 0 ? 0.045 * (Math.exp(-hb / 90) + 0.7 * (hb > 220 ? Math.exp(-(hb - 220) / 110) : 0)) : 0);
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < S.length; i++) {
          var sinceH = t - ms(S[i].hit), P2 = Lx.st[i];
          if (sinceH <= 0 || sinceH > 700) continue;
          var fq = sinceH / 520;
          if (fq < 1) glowDot(sprGold, P2[0], P2[1], c * (0.15 + 0.32 * easeOut(fq)), 0.95 * (1 - fq));
          for (k = 0; k < 2; k++) {
            var rq = (sinceH - k * 110) / 560;
            if (rq <= 0 || rq >= 1) continue;
            var rr = c * (0.08 + 0.26 * easeOut(rq)), ra = 0.85 * Math.pow(1 - rq, 1.4);
            ctx.lineWidth = (1 + 3.5 * (1 - rq)) * unit * 1.5 + 0.6;
            if (k) { ctx.strokeStyle = hexA('#FFFFFF', ra); ctx.beginPath(); ctx.arc(P2[0], P2[1], rr, 0, TAU); ctx.stroke(); continue; }
            for (var seg = 0; seg < 12; seg++) {   // the first ring is a rainbow
              ctx.strokeStyle = hexA(RAINBOW[seg], ra);
              ctx.beginPath(); ctx.arc(P2[0], P2[1], rr, seg * TAU / 12 + rq * 2, (seg + 1.05) * TAU / 12 + rq * 2); ctx.stroke();
            }
          }
        }
        // the heart's glow + rainbow outline once it has gathered
        if (hq > 0.6) {
          var ha = clamp01((hq - 0.6) / 0.4);
          var hg = ctx.createRadialGradient(Lx.hcx, Lx.hcy - 0.15 * Lx.hR, 0, Lx.hcx, Lx.hcy, Lx.hR * 1.1);
          hg.addColorStop(0, hexA(mixHex(pink, '#FFFFFF', 0.4), 0.3 * ha)); hg.addColorStop(1, hexA(primary, 0.05 * ha));
          ctx.beginPath();
          for (k = 0; k < HP.length; k += 4) { var hpp = HP[k]; var hx2 = Lx.hcx + hpp[0] * Lx.hR * beat, hy2 = Lx.hcy + hpp[1] * Lx.hR * beat; if (k) ctx.lineTo(hx2, hy2); else ctx.moveTo(hx2, hy2); }
          ctx.closePath(); ctx.fillStyle = hg; ctx.fill();
          ctx.lineCap = 'round';
          for (var pass = 0; pass < 2; pass++) {
            ctx.lineWidth = pass ? Math.max(1.5, 2.2 * unit) : Math.max(4, 0.07 * Lx.hR);
            for (k = 0; k < HP.length; k += 6) {
              var p0 = HP[k], p1 = HP[(k + 6) % HP.length];
              ctx.strokeStyle = hexA(hsl(k / HP.length * 360, 0.9, pass ? 0.8 : 0.62), (pass ? 0.9 : 0.35) * ha);
              ctx.beginPath(); ctx.moveTo(Lx.hcx + p0[0] * Lx.hR * beat, Lx.hcy + p0[1] * Lx.hR * beat); ctx.lineTo(Lx.hcx + p1[0] * Lx.hR * beat, Lx.hcy + p1[1] * Lx.hR * beat); ctx.stroke();
            }
          }
        }
        ctx.restore();
        for (i = 0; i < sparks.length; i++) {
          var Sp = sparks[i], sinceB = (t - ms(S[Sp.b].hit)) / 1000 - Sp.dl;
          if (sinceB <= 0) continue;
          var o = Lx.st[Sp.b], tau = (1 - Math.exp(-3.2 * sinceB)) / 3.2;
          var sn = Math.sin(Sp.a);   // (upward spread kept short so nothing crosses the text's clear line)
          var sx = o[0] + Math.cos(Sp.a) * Sp.sp * c * 1.6 * tau, sy = o[1] + sn * Sp.sp * c * (sn < 0 ? 0.7 : 1.3) * tau + (T.heart ? 0 : sinceB * sinceB * 0.25 * c);
          var sa = T.heart ? clamp01(sinceB * 8) : clamp01(sinceB * 8) * clamp01((1.15 - sinceB) / 0.45);
          var col = hsl(Sp.hue, 0.9, 0.7), sz = 0.045 * c * Sp.sz * (T.heart ? 1 : 1 - 0.4 * clamp01(sinceB));
          if (T.heart) {
            var gq = easeInOut(clamp01((t - ms(T.heart[0]) - (Sp.slot / NSL) * 0.25 * ms(T.heart[1] - T.heart[0])) / (0.75 * ms(T.heart[1] - T.heart[0]))));
            if (gq > 0) { var hp2 = heartPt(Sp.slot, beat); sx = lerp(sx, hp2[0], gq); sy = lerp(sy, hp2[1], gq) - Math.sin(Math.PI * gq) * 0.15 * c; }
            sz *= 1 + 0.15 * gq;
          }
          if (sa <= 0) continue;
          var tw = 0.6 + 0.4 * Math.sin(t * 0.012 + Sp.tw);
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          glowDot(sprWhite, sx, sy, sz * 2.4, 0.35 * sa * tw);
          ctx.restore();
          ctx.fillStyle = hexA(col, sa); sparkPath(ctx, sx, sy, sz * (0.75 + 0.5 * tw)); ctx.fill();
          ctx.fillStyle = hexA('#FFFFFF', 0.8 * sa * tw); ctx.beginPath(); ctx.arc(sx, sy, sz * 0.18, 0, TAU); ctx.fill();
        }

        // 7. praise + points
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
        back.width = back.height = 0; vineL.width = vineL.height = 0;
        sprGold = sprWhite = sprFly = null; flowerSpr = null;
      };
    }
  });
})();
