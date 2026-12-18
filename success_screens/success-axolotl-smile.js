/* success-axolotl-smile.js — מסך הצלחה: אַקְסוֹלוֹטְל מְחַיֵּךְ 💗
   בריכה תת-מימית זוהרת: קרני אור רכות יורדות מפני המים ומנצנצות, צמחי מים
   מתנודדים (סרטי ואליסנריה ירוקים וגבעולים עם עלים עגולים שקצותיהם ורודים),
   חלוקי נחל צבעוניים, אבנים עם טחב וכדורי מרימו על הקרקעית, ובועות קטנות
   עולות. אקסולוטל ורוד וחמוד (מבט חזית: ראש רחב ושטוח, עיני נקודה קטנות עם
   ניצוצות, חיוך רחב, לחיים סמוקות, שלושה זימים נוצתיים ומסולסלים מכל צד בוורוד
   עמוק שמתנופפים, ידיים זעירות עם ארבע אצבעות וזנב עם סנפיר שקוף) שוחה למעלה
   אל תוך אלומת האור, ממצמץ, מחייך חיוך ענק עם עיניים צוחקות וידיים למעלה,
   מנפח לחיים ונושף בועה גדולה בצורת לב — הבועה הססגונית מתנדנדת, צפה למעלה
   ומתפוצצת לנצנצים, לבבונים וטיפות, והאקסולוטל קופץ משמחה.
   בסופר: שני אקסולוטלים נוספים (זהוב וסגלגל) שוחים פנימה משני הצדדים, השלושה
   רוקדים במעגל (מסתובבים זה סביב זה בעומק, כל אחד עושה סיבוב-פירואט), כל אחד
   נושף בועות קטנות שמתאספות מעליהם ללב גדול וזוהר; הלב פועם ומתפוצץ למטר של
   בועות זעירות וכוכבים, והשלושה מריעים.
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
  // plump heart, point down: spans x ±0.76r, y −0.62r … +0.9r around (x, y)
  function heartPath(ctx, x, y, r) {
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
  // deterministic noise so the scenery keeps its shapes on resize
  var seed = 7;
  function srnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

  // super: the big bubble heart — 18 points evenly spaced by arc length (k = 0 top notch, k = 9 bottom tip)
  var NHP = 18;
  var HEART = (function () {
    var N = 720, xs = [], ys = [], cl = [0], i, j = 0, k;
    for (i = 0; i <= N; i++) {
      var t = i / N * TAU, sn = Math.sin(t);
      xs.push(16 * sn * sn * sn);
      ys.push(-(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)));
      if (i) cl.push(cl[i - 1] + Math.sqrt((xs[i] - xs[i - 1]) * (xs[i] - xs[i - 1]) + (ys[i] - ys[i - 1]) * (ys[i] - ys[i - 1])));
    }
    var tot = cl[N], pts = [], out = [], top = 1e9, bot = -1e9;
    for (k = 0; k < NHP; k++) {
      var want = tot * k / NHP;
      while (cl[j + 1] < want) j++;
      var f = (want - cl[j]) / ((cl[j + 1] - cl[j]) || 1);
      pts.push([lerp(xs[j], xs[j + 1], f), lerp(ys[j], ys[j + 1], f)]);
    }
    for (k = 0; k < N; k += 10) out.push([xs[k], ys[k]]);
    for (k = 0; k <= N; k++) { top = Math.min(top, ys[k]); bot = Math.max(bot, ys[k]); }
    return { pts: pts, out: out, top: top, bot: bot };
  })();
  // the bubbles fill the outline symmetrically from the bottom tip up to the top notch
  var ORDER = [9];
  (function () { for (var m = 1; m <= 8; m++) { ORDER.push(9 + m, 9 - m); } ORDER.push(0); })();
  var HH = 1.2;            // big heart height (group units)

  // ─── the axolotls (local units: head centre at 0,0, head ≈ 1.1 wide, y down) ───
  var PINK  = { body: '#FFB9D3', light: '#FFE8F1', shade: '#EC88B1', belly: '#FFDDEA', line: '#87305C', fin: '#FFCDE0',
                mouth: '#7A1E48', tongue: '#FF7CA8', blush: '#FF5A98', eye: '#2A0D1F', freckle: '#E87EAA' };
  var GOLD  = { body: '#FFD878', light: '#FFF5D0', shade: '#EBAA42', belly: '#FFEDB8', line: '#83500F', fin: '#FFE7A8',
                mouth: '#7A3410', tongue: '#FF8A78', blush: '#FF7A5E', eye: '#2D1606', freckle: '#E3A345', gill: '#FF8A5C' };
  var LILAC = { body: '#D7C4FF', light: '#F4EEFF', shade: '#AD92EC', belly: '#EAE2FF', line: '#48308E', fin: '#E4D8FF',
                mouth: '#45206C', tongue: '#FF8CC0', blush: '#FF74B6', eye: '#1D1235', freckle: '#B69AEE', gill: '#9D6BFF' };
  // gills (right side; the left side mirrors): base x, base y, angle, length
  var GILLS = [[0.32, -0.285, -1.1, 0.42], [0.455, -0.165, -0.53, 0.5], [0.515, -0.025, 0.02, 0.42]];
  var LW = 0.028;          // outline width
  var ARM = { rest: [0.37, 0.5, 0.45, 0.61], tuck: [0.3, 0.56, 0.29, 0.73], up: [0.5, 0.45, 0.52, 0.25] };
  var LEG = { rest: [0.33, 0.88, 0.4, 0.99], tuck: [0.26, 0.95, 0.25, 1.06] };

  window.SUCCESS.styles.push({
    name: 'axolotl-smile',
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
      var praise = opts.praise || 'כָּל הַכָּבוֹד!';
      var hasPts = typeof opts.points === 'number';

      var gillPink = mixHex('#FF4F94', primary, 0.3);
      var heartCol = mixHex('#FF6FAE', primary, 0.3);
      var heartHi  = mixHex(heartCol, '#FFFFFF', 0.6);
      var waterCol = mixHex('#2EA3B5', glow, 0.4);
      var lightCol = mixHex('#E9FCFF', glow, 0.25);
      var tipPink  = mixHex('#FF86B4', primary, 0.35);
      function withGills(base, gill) {
        var o = {}, k;
        for (k in base) o[k] = base[k];
        o.gill = gill; o.gillDk = mixHex(gill, base.line, 0.2); o.gillTip = mixHex(gill, '#FFFFFF', 0.55);
        return o;
      }
      var CP = withGills(PINK, gillPink), CG = withGills(GOLD, GOLD.gill), CL = withGills(LILAC, mixHex(LILAC.gill, primary, 0.2));

      // ─── timeline (fractions of dur) ───
      var T = isSuper
        ? { swim: [0, 0.15], blink: 0.155, smile: 0.19, txt: 0.18, blow: [0.27, 0.315], rise: [0.315, 0.4], pop: 0.4, blink2: 2,
            friends: [0.37, 0.52], gather: [0.42, 0.52], dance: [0.49, 0.75], emit: 0.44, emitGap: 0.055, emitStep: 0.01, fly: 0.1,
            lines: [0.7, 0.74], bigPop: 0.83 }
        : { swim: [0, 0.27], blink: 0.28, smile: 0.33, txt: 0.3, blow: [0.465, 0.55], rise: [0.55, 0.715], pop: 0.715, blink2: 0.9 };
      function ms(f) { return f * dur; }
      function prog(t, r) { return r ? clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)) : 0; }
      function blinkAt(t, at) { var q = (t - ms(at)) / 190; return q > 0 && q < 1 ? Math.abs(Math.cos(q * Math.PI)) : 1; }

      // ─── canvas, DPR-aware, re-fitted on resize ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var back = document.createElement('canvas');
      var W = 0, H = 0, unit = 1, DPR = 1;
      var Lx = {};

      // ─── scenery (fractions — laid out on fit) ───
      seed = 41;
      var RIBS = [];
      function addClump(x0, n, hMin, hMax, lean, tone) {
        for (var i = 0; i < n; i++)
          RIBS.push({ x: x0 + (srnd() - 0.5) * 0.06, h: lerp(hMin, hMax, srnd()), w: lerp(9, 15, srnd()), ph: srnd() * TAU,
                      sp: lerp(0.7, 1.3, srnd()), lean: lean + (srnd() - 0.5) * 0.14, tone: tone, grad: null });
      }
      addClump(0.04, 5, 0.5, 1.0, 0.06, 0); addClump(0.22, 3, 0.25, 0.45, -0.04, 1);
      addClump(0.96, 5, 0.5, 0.95, -0.06, 0); addClump(0.79, 3, 0.25, 0.45, 0.04, 1);
      var STEMS = [{ x: 0.12, h: 0.66, n: 9, lean: 0.05, ph: 0.4, sp: 0.9, k: 1 }, { x: 0.155, h: 0.46, n: 7, lean: -0.06, ph: 2.0, sp: 1.1, k: 0.9 },
                   { x: 0.88, h: 0.62, n: 9, lean: -0.05, ph: 1.3, sp: 1.0, k: 1 }, { x: 0.845, h: 0.42, n: 6, lean: 0.07, ph: 3.1, sp: 1.2, k: 0.85 }];
      var LEAFC = [];
      for (var lc = 0; lc <= 10; lc++) {
        var lu = lc / 10;
        LEAFC.push(lu > 0.5 ? mixHex('#3FA06C', tipPink, smooth((lu - 0.5) / 0.5)) : mixHex('#2E8457', '#3FA06C', lu * 2));
      }
      var FGB = [{ x: -0.012, h: 0.3, w: 26, ph: 0.3, sp: 0.8, lean: 0.1 }, { x: 0.035, h: 0.2, w: 20, ph: 1.9, sp: 1.1, lean: 0.16 },
                 { x: 1.012, h: 0.28, w: 26, ph: 2.6, sp: 0.9, lean: -0.1 }, { x: 0.965, h: 0.18, w: 20, ph: 4.0, sp: 1.2, lean: -0.15 }];
      var amb = [];
      var AMBX = [0.05, 0.12, 0.2, 0.8, 0.88, 0.95, 0.3, 0.7, 0.42, 0.58, 0.08, 0.92, 0.25, 0.75, 0.15, 0.85];
      for (var ai = 0; ai < AMBX.length; ai++)
        amb.push({ x: AMBX[ai] + rnd(-0.02, 0.02), sp: rnd(0.05, 0.1), r: rnd(2.2, 6.5), ph: rnd(0, TAU), off: Math.random() });
      var motes = [];
      for (var mi = 0; mi < 30; mi++)
        motes.push({ x: Math.random(), y: Math.random(), ph: rnd(0, TAU), sp: rnd(0.5, 1.4), r: rnd(0.6, 1.6), col: mi % 4 === 0 ? glow : '#FFFFFF' });
      // pop pieces (the first heart bubble)
      var POPC = ['#FFFFFF', heartHi, accent, '#FFFFFF', glow, heartCol];
      var popP = [];
      for (var pi = 0; pi < 22; pi++)
        popP.push({ a: pi / 22 * TAU + rnd(-0.12, 0.12), sp: rnd(0.55, 1), kind: pi % 3, col: POPC[pi % POPC.length], spin: rnd(-6, 6), r: rnd(0.7, 1.2) });
      // super: the shower out of the big heart
      var shower = [];
      if (isSuper) {
        var SHC = ['#FFE27A', '#FFFFFF', accent, heartHi, glow, '#FFD45E'];
        for (var si = 0; si < 54; si++)
          shower.push({ k: si % NHP, f: rnd(0.35, 1.05), da: rnd(-0.35, 0.35), sp: rnd(0.55, 1.15), star: si % 3 !== 0,
                        col: SHC[si % SHC.length], r: rnd(0.7, 1.25), spin: rnd(-5, 5), ph: rnd(0, TAU) });
      }
      // super: each axolotl in turn blows a stream of 6 bubbles (pink → gold → lilac); they fill the heart from the tip up
      var OWN = [];
      for (var oj = 0; oj < NHP; oj++) OWN.push(Math.floor(oj / 6));
      function emitT(j) { return ms(T.emit + Math.floor(j / 6) * T.emitGap + (j % 6) * T.emitStep); }

      function floorLine(x) { return Lx.floorY + H * 0.016 * Math.sin(x / W * 5.3 + 0.8) + H * 0.008 * Math.sin(x / W * 13 + 2); }
      function topFade(y) { return clamp01((y - Lx.top) / (14 + 0.1 * Lx.s)); }

      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        var top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        var bot = H * 0.975, avail = bot - top;
        var UP = 1.92, DN = 1.32;         // head centre → top of the heart pop / → tail tip
        var sN = Math.min(H * 0.3, W * 0.42, avail / (UP + DN)), s = sN;   // gills span ~±0.95s
        Lx.top = top; Lx.cx = W / 2;
        if (isSuper) {
          var portrait = W < H * 0.9;
          Lx.Rx = portrait ? 0.88 : 1.45; Lx.Ry = portrait ? 0.62 : 0.55;
          var GUP = Lx.Ry + 0.45 + HH + 0.32, GDN = Lx.Ry + 1.6;
          var g = Math.min(avail / (GUP + GDN), W * 0.96 / (2 * Lx.Rx + 1.84), sN * 0.88);
          s = Math.min(sN, g / 0.8);
          Lx.g = g;
          Lx.Yg = top + GUP * g + Math.max(0, avail - (GUP + GDN) * g) * 0.45;
          var hk = HH * g / (HEART.bot - HEART.top), hBot = Lx.Yg - (Lx.Ry + 0.45) * g;
          Lx.hk = hk; Lx.hcx = W / 2; Lx.hcy = hBot - HEART.bot * hk;
          Lx.hp = HEART.pts.map(function (p) { return [Lx.hcx + p[0] * hk, Lx.hcy + p[1] * hk]; });
          Lx.hmx = W / 2; Lx.hmy = Lx.hcy + (HEART.top + HEART.bot) / 2 * hk;
        }
        Lx.s = s;
        Lx.xA = W / 2;
        Lx.Ya = top + UP * s + Math.max(0, avail - (UP + DN) * s) * 0.45;
        Lx.px = Lx.xA + 0.06 * s;
        Lx.py = Lx.Ya - 1.3 * s;
        Lx.floorY = Math.max(H * 0.8, Math.min(H * 0.9, (isSuper ? Math.max(Lx.Ya, Lx.Yg) : Lx.Ya) + 0.9 * s));
        Lx.plantTop = top + 18;
      }

      function buildLayers() {
        back.width = cv.width; back.height = cv.height;
        var b = back.getContext('2d'), i, x;
        b.setTransform(DPR, 0, 0, DPR, 0, 0);
        seed = 101;
        // water: a gentle tint, brighter toward the surface
        var wg = b.createLinearGradient(0, 0, 0, H);
        wg.addColorStop(0, hexA(lightCol, 0.17)); wg.addColorStop(0.13, hexA(waterCol, 0.12));
        wg.addColorStop(0.55, hexA(waterCol, 0.075)); wg.addColorStop(1, hexA(mixHex(waterCol, '#05161C', 0.55), 0.22));
        b.fillStyle = wg; b.fillRect(0, 0, W, H);
        b.save(); b.translate(W / 2, Lx.Ya - 0.3 * Lx.s); b.scale(Math.max(W, H) * 0.55, Math.max(W, H) * 0.42);
        var dg = b.createRadialGradient(0, 0, 0, 0, 0, 1);
        dg.addColorStop(0, hexA(waterCol, 0.17)); dg.addColorStop(1, hexA(waterCol, 0));
        b.fillStyle = dg; b.beginPath(); b.arc(0, 0, 1, 0, TAU); b.fill(); b.restore();
        // far rocks + faint fronds in the blue distance
        var fy = Lx.floorY - H * 0.045;
        var farC = mixHex('#0D3A44', waterCol, 0.25);
        for (i = 0; i < 30; i++) {
          x = srnd() * W;
          var fh = H * (0.08 + 0.2 * srnd()), fw = (5 + 6 * srnd()) * unit + 1, fl = (srnd() - 0.5) * 0.5;
          b.fillStyle = hexA(farC, 0.45);
          b.beginPath(); b.moveTo(x - fw, fy + 6);
          b.quadraticCurveTo(x - fw * 0.4 + fl * fh * 0.3, fy - fh * 0.55, x + fl * fh * 0.5, fy - fh);
          b.quadraticCurveTo(x + fw * 0.4 + fl * fh * 0.3, fy - fh * 0.5, x + fw, fy + 6); b.closePath(); b.fill();
        }
        b.fillStyle = hexA(farC, 0.7);
        b.beginPath(); b.moveTo(-5, H + 5);
        for (x = -5; x <= W + 10; x += 6) b.lineTo(x, fy + H * 0.028 * Math.sin(x / W * 3.1 + 0.4) + H * 0.016 * Math.sin(x / W * 8.7 + 1.3));
        b.lineTo(W + 10, H + 5); b.closePath(); b.fill();
        // sand bank
        var sandTop = mixHex('#A8936C', waterCol, 0.22);
        var sg = b.createLinearGradient(0, Lx.floorY - H * 0.03, 0, H);
        sg.addColorStop(0, sandTop); sg.addColorStop(0.35, mixHex('#5A4C38', waterCol, 0.18)); sg.addColorStop(1, '#1A1612');
        b.fillStyle = sg; b.beginPath(); b.moveTo(-5, H + 5);
        for (x = -5; x <= W + 10; x += 5) b.lineTo(x, floorLine(x));
        b.lineTo(W + 10, H + 5); b.closePath(); b.fill();
        b.lineCap = 'round'; b.lineJoin = 'round';
        b.strokeStyle = hexA(lightCol, 0.35); b.lineWidth = 1.4 * unit + 0.6; b.beginPath();
        for (x = -5; x <= W + 10; x += 5) { if (x === -5) b.moveTo(x, floorLine(x) + 1); else b.lineTo(x, floorLine(x) + 1); }
        b.stroke();
        // sand grains
        for (i = 0; i < 160; i++) {
          x = srnd() * W; var gy = floorLine(x) + srnd() * (H - floorLine(x));
          b.fillStyle = srnd() < 0.5 ? 'rgba(255,240,205,.16)' : 'rgba(20,14,8,.25)';
          b.fillRect(x, gy, 1.4 * unit + 0.4, 1.4 * unit + 0.4);
        }
        // two mossy stones
        [[0.17, 0.075, 0.9], [0.83, 0.06, 1.1]].forEach(function (S) {
          var sx = S[0] * W, rr = S[1] * Math.min(W * 1.3, H), sy = floorLine(sx) + rr * 0.25;
          b.fillStyle = 'rgba(0,0,0,.3)'; b.beginPath(); b.ellipse(sx + rr * 0.1, sy + rr * 0.42, rr * 1.15, rr * 0.25, 0, 0, TAU); b.fill();
          var stg = b.createRadialGradient(sx - rr * 0.35, sy - rr * 0.5, rr * 0.1, sx, sy, rr * 1.2);
          stg.addColorStop(0, mixHex('#8C98A6', waterCol, 0.2)); stg.addColorStop(0.6, '#4A5562'); stg.addColorStop(1, '#232A33');
          b.fillStyle = stg; b.beginPath();
          b.moveTo(sx - rr * 1.1, sy + rr * 0.4);
          b.bezierCurveTo(sx - rr * 1.2, sy - rr * 0.5, sx - rr * 0.4, sy - rr * 0.85, sx + rr * 0.15, sy - rr * 0.8);
          b.bezierCurveTo(sx + rr * 0.85, sy - rr * 0.75, sx + rr * 1.15, sy - rr * 0.1, sx + rr * 1.05, sy + rr * 0.4);
          b.closePath(); b.fill();
          b.strokeStyle = 'rgba(20,24,30,.7)'; b.lineWidth = 1.2 * unit + 0.5; b.stroke();
          // moss cap
          b.fillStyle = '#3E8A4E';
          b.beginPath();
          for (var mk = 0; mk < 9; mk++) {
            var mx = sx - rr * 0.75 + mk * rr * 0.19, my = sy - rr * (0.62 + 0.16 * Math.sin(mk / 8 * Math.PI)) + (mk % 2) * rr * 0.04;
            b.moveTo(mx + rr * 0.16, my); b.arc(mx, my, rr * 0.16, 0, TAU);
          }
          b.fill();
          b.fillStyle = 'rgba(170,230,140,.45)';
          b.beginPath();
          for (mk = 0; mk < 9; mk += 2) { var mx2 = sx - rr * 0.78 + mk * rr * 0.19, my2 = sy - rr * (0.68 + 0.16 * Math.sin(mk / 8 * Math.PI)); b.moveTo(mx2 + rr * 0.06, my2); b.arc(mx2, my2, rr * 0.06, 0, TAU); }
          b.fill();
          b.fillStyle = 'rgba(255,255,255,.18)'; b.beginPath(); b.ellipse(sx - rr * 0.45, sy - rr * 0.25, rr * 0.25, rr * 0.1, -0.5, 0, TAU); b.fill();
        });
        // marimo moss balls
        [[0.3, 0.032], [0.345, 0.022], [0.69, 0.028]].forEach(function (M) {
          var mx = M[0] * W, mr = M[1] * Math.min(W * 1.4, H), my = floorLine(mx) + mr * 0.2;
          b.fillStyle = 'rgba(0,0,0,.3)'; b.beginPath(); b.ellipse(mx, my + mr * 0.9, mr * 1.1, mr * 0.25, 0, 0, TAU); b.fill();
          b.strokeStyle = '#2E7A3A'; b.lineWidth = Math.max(1, mr * 0.09);
          b.beginPath();
          for (var fz = 0; fz < 36; fz++) { var fa = fz / 36 * TAU; b.moveTo(mx + Math.cos(fa) * mr * 0.9, my + Math.sin(fa) * mr * 0.9); b.lineTo(mx + Math.cos(fa + 0.05) * mr * 1.12, my + Math.sin(fa + 0.05) * mr * 1.12); }
          b.stroke();
          var mg = b.createRadialGradient(mx - mr * 0.35, my - mr * 0.4, mr * 0.1, mx, my, mr);
          mg.addColorStop(0, '#9BE07E'); mg.addColorStop(0.55, '#4FA851'); mg.addColorStop(1, '#22652E');
          b.fillStyle = mg; b.beginPath(); b.arc(mx, my, mr, 0, TAU); b.fill();
          b.fillStyle = 'rgba(230,255,200,.35)'; b.beginPath(); b.ellipse(mx - mr * 0.35, my - mr * 0.42, mr * 0.3, mr * 0.16, -0.6, 0, TAU); b.fill();
        });
        // pebbles (sorted front to back by y)
        var PC = ['#B9C2CE', '#C9AE92', '#A99CC4', '#D7C9B0', '#93B2A8', mixHex(primary, '#B0B8C8', 0.55), '#E0B7B0', '#8EA0B8'];
        var peb = [];
        for (i = 0; i < 46; i++) {
          x = srnd() * W;
          var depth = Math.pow(srnd(), 1.6), py = floorLine(x) + 4 + depth * (H - floorLine(x) - 4);
          peb.push([x, py, (4 + 9 * srnd()) * unit * (0.7 + 0.8 * depth) + 1.5, PC[i % PC.length], srnd() * 0.6 - 0.3]);
        }
        peb.sort(function (p, q) { return p[1] - q[1]; });
        for (i = 0; i < peb.length; i++) {
          var P = peb[i], pr = P[2];
          b.fillStyle = 'rgba(0,0,0,.35)'; b.beginPath(); b.ellipse(P[0] + pr * 0.15, P[1] + pr * 0.45, pr * 1.05, pr * 0.35, 0, 0, TAU); b.fill();
          var pg = b.createRadialGradient(P[0] - pr * 0.35, P[1] - pr * 0.35, pr * 0.1, P[0], P[1], pr * 1.1);
          pg.addColorStop(0, mixHex(P[3], '#FFFFFF', 0.35)); pg.addColorStop(0.55, P[3]); pg.addColorStop(1, mixHex(P[3], '#1A1A22', 0.55));
          b.fillStyle = pg; b.beginPath(); b.ellipse(P[0], P[1], pr * 1.15, pr * 0.78, P[4], 0, TAU); b.fill();
          b.fillStyle = 'rgba(255,255,255,.45)'; b.beginPath(); b.ellipse(P[0] - pr * 0.4, P[1] - pr * 0.32, pr * 0.32, pr * 0.14, -0.4, 0, TAU); b.fill();
        }
        // plants: cache their vertical gradients for this size
        for (i = 0; i < RIBS.length; i++) {
          var R = RIBS[i], y0 = floorLine(R.x * W) + 6 * unit, h = R.h * (y0 - Lx.plantTop);
          var rg = ctx.createLinearGradient(0, y0, 0, y0 - h);
          if (R.tone) { rg.addColorStop(0, '#0E3A38'); rg.addColorStop(0.45, mixHex('#24857C', waterCol, 0.15)); rg.addColorStop(1, '#86E6D2'); }
          else { rg.addColorStop(0, '#0F3A2C'); rg.addColorStop(0.5, mixHex('#2C8A5C', waterCol, 0.12)); rg.addColorStop(1, '#86DFA4'); }
          R.grad = rg;
        }
        for (i = 0; i < FGB.length; i++) {
          var F = FGB[i], fg = ctx.createLinearGradient(0, H, 0, H * (1 - F.h));
          fg.addColorStop(0, '#04140F'); fg.addColorStop(0.6, '#0C3326'); fg.addColorStop(1, '#1F6146');
          F.grad = fg;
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
      fit();
      window.addEventListener('resize', fit);

      // ─── sprites (off-DOM) ───
      function mkGlow(c0, c1, c2) {
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, c0); gr.addColorStop(0.22, c1); gr.addColorStop(0.55, c2); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
      }
      var sprLight = mkGlow('rgba(255,255,255,1)', hexA(lightCol, 0.7), hexA(waterCol, 0.2));
      var sprPink  = mkGlow('rgba(255,250,252,1)', hexA(heartHi, 0.8), hexA(heartCol, 0.25));
      var sprGold  = mkGlow('rgba(255,255,236,1)', 'rgba(255,234,165,.8)', 'rgba(255,208,115,.22)');
      var bub = document.createElement('canvas'); bub.width = bub.height = 64;
      (function () {
        var g = bub.getContext('2d');
        var f = g.createRadialGradient(26, 24, 2, 32, 32, 30);
        f.addColorStop(0, 'rgba(255,255,255,0.04)'); f.addColorStop(0.72, hexA(lightCol, 0.1));
        f.addColorStop(0.92, hexA(lightCol, 0.45)); f.addColorStop(1, hexA(lightCol, 0));
        g.fillStyle = f; g.beginPath(); g.arc(32, 32, 30, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 2.4; g.beginPath(); g.arc(32, 32, 27.5, 0, TAU); g.stroke();
        g.fillStyle = 'rgba(255,255,255,0.92)'; g.beginPath(); g.ellipse(22, 20, 7.5, 3.6, -0.75, 0, TAU); g.fill();
        g.beginPath(); g.arc(42, 43, 2.6, 0, TAU); g.fill();
      })();
      var beam = document.createElement('canvas'); beam.width = 128; beam.height = 512;
      (function () {
        var g = beam.getContext('2d');
        for (var y = 0; y < 512; y += 2) {
          var v = y / 512, wf = 0.35 + 0.65 * v, a = Math.pow(1 - v, 1.25) * Math.min(1, 0.35 + v * 6);
          var hw = 64 * wf, lg = g.createLinearGradient(64 - hw, 0, 64 + hw, 0);
          lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.5, 'rgba(255,255,255,' + a.toFixed(3) + ')'); lg.addColorStop(1, 'rgba(255,255,255,0)');
          g.fillStyle = lg; g.fillRect(64 - hw, y, hw * 2, 2);
        }
        g.globalCompositeOperation = 'source-in'; g.fillStyle = lightCol; g.fillRect(0, 0, 128, 512);
      })();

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

      function glowDot(img, x, y, r, a) {
        if (a <= 0 || r <= 0) return;
        ctx.globalAlpha = a > 1 ? 1 : a;
        ctx.drawImage(img, x - r, y - r, r * 2, r * 2);
        ctx.globalAlpha = 1;
      }

      // ═══════════════ the axolotl ═══════════════
      // gradients live in local units, so they are made once per colour set
      function mkGrads(C) {
        var g = {};
        g.head = ctx.createRadialGradient(-0.15, -0.22, 0.04, 0, -0.02, 0.7);
        g.head.addColorStop(0, C.light); g.head.addColorStop(0.42, C.body); g.head.addColorStop(0.85, C.body); g.head.addColorStop(1, C.shade);
        g.body = ctx.createRadialGradient(-0.1, 0.4, 0.04, 0, 0.6, 0.6);
        g.body.addColorStop(0, C.light); g.body.addColorStop(0.5, C.body); g.body.addColorStop(1, C.shade);
        g.tail = ctx.createLinearGradient(0, 0.8, 0.4, 1.5);
        g.tail.addColorStop(0, C.body); g.tail.addColorStop(1, C.shade);
        g.limb = ctx.createLinearGradient(0, 0.3, 0, 1.05);
        g.limb.addColorStop(0, C.body); g.limb.addColorStop(1, mixHex(C.body, C.shade, 0.5));
        return g;
      }
      var GP = mkGrads(CP), GG = mkGrads(CG), GLL = mkGrads(CL);

      // tail centre-line + widths
      var TN = 18;
      var TX = new Float64Array(TN + 1), TY = new Float64Array(TN + 1), TNX = new Float64Array(TN + 1), TNY = new Float64Array(TN + 1);
      var TWC = new Float64Array(TN + 1), TWF = new Float64Array(TN + 1);
      function tailGeom(st) {
        var i;
        for (i = 0; i <= TN; i++) {
          var u = i / TN, wave = st.tailAmp * Math.sin(st.tailPh - u * 3.4) * (0.25 + u);
          TX[i] = st.curl * u * u * 1.0 + wave * 0.45;
          TY[i] = 0.8 + u * 0.6 - Math.abs(st.curl) * u * u * 0.25;
          TWC[i] = lerp(0.16, 0.022, Math.pow(u, 0.85));
          TWF[i] = TWC[i] + 0.1 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.04)), 0.8) * Math.min(1, u / 0.12) + 0.01;
        }
        for (i = 0; i <= TN; i++) {
          var a = Math.max(0, i - 1), b = Math.min(TN, i + 1), tx = TX[b] - TX[a], ty = TY[b] - TY[a], tl = Math.sqrt(tx * tx + ty * ty) || 1;
          TNX[i] = -ty / tl; TNY[i] = tx / tl;
        }
      }
      function tailPath(Wd) {
        var i;
        ctx.beginPath();
        ctx.moveTo(TX[0] + TNX[0] * Wd[0], TY[0] + TNY[0] * Wd[0]);
        for (i = 1; i <= TN; i++) ctx.lineTo(TX[i] + TNX[i] * Wd[i], TY[i] + TNY[i] * Wd[i]);
        var ex = TX[TN] + (TX[TN] - TX[TN - 1]) * 0.8, ey = TY[TN] + (TY[TN] - TY[TN - 1]) * 0.8;
        ctx.quadraticCurveTo(ex, ey, TX[TN] - TNX[TN] * Wd[TN], TY[TN] - TNY[TN] * Wd[TN]);
        for (i = TN - 1; i >= 0; i--) ctx.lineTo(TX[i] - TNX[i] * Wd[i], TY[i] - TNY[i] * Wd[i]);
        ctx.closePath();
      }

      // gills: 6 stalks + feathery filaments
      var GN = 6;
      var gB = new Float64Array(36), fil = new Float64Array(6 * (GN * 2 + 1) * 6), nFil = 0;
      function gillGeom(st) {
        var fx = st.turn * 0.07, gi = 0, i, k, sd, sg;
        nFil = 0;
        for (sd = -1; sd <= 1; sd += 2) {
          for (i = 0; i < 3; i++) {
            var G = GILLS[i], nearK = 1 - 0.12 * st.turn * sd;
            var bx = sd * G[0] * (1 - 0.06 * st.turn * sd) + fx * 0.7, by = G[1];
            var wig = st.gillAmp * Math.sin(st.gillPh + i * 1.3 + (sd > 0 ? 0 : 2.1));
            var a = G[2] + st.sweep * (0.55 + i * 0.14) + wig + (st.spread - 1) * (i - 1) * 1.3;
            var L = G[3] * nearK * (0.92 + 0.08 * st.spread);
            var ca = Math.cos(a), sa = Math.sin(a), dx = sd * ca, dy = sa, px = -sd * sa, py = ca;
            var tx = bx + dx * L, ty = by + dy * L;
            var bend = 0.55 * st.gillAmp * Math.sin(st.gillPh * 1.3 + i * 2.1 + sd) + 0.22 * st.sweep;
            var cx = (bx + tx) / 2 + px * bend * L, cy = (by + ty) / 2 + py * bend * L;
            gB[gi] = bx; gB[gi + 1] = by; gB[gi + 2] = cx; gB[gi + 3] = cy; gB[gi + 4] = tx; gB[gi + 5] = ty; gi += 6;
            for (k = 0; k < GN; k++) {
              var u = 0.22 + 0.72 * k / (GN - 1), m = 1 - u;
              var Px = m * m * bx + 2 * m * u * cx + u * u * tx, Py = m * m * by + 2 * m * u * cy + u * u * ty;
              var Dx = 2 * m * (cx - bx) + 2 * u * (tx - cx), Dy = 2 * m * (cy - by) + 2 * u * (ty - cy), Dl = Math.sqrt(Dx * Dx + Dy * Dy) || 1;
              Dx /= Dl; Dy /= Dl;
              for (sg = -1; sg <= 1; sg += 2) {
                var Nx = -Dy * sg, Ny = Dx * sg;
                var len = (0.13 - 0.065 * u) * (0.9 + 0.1 * st.spread) * (1 + 0.16 * Math.sin(st.gillPh * 2.1 + k * 1.7 + sg + i * 2));
                var o = nFil * 6;
                fil[o] = Px; fil[o + 1] = Py;
                fil[o + 2] = Px + Nx * len * 0.62 + Dx * len * 0.1; fil[o + 3] = Py + Ny * len * 0.62 + Dy * len * 0.1;
                fil[o + 4] = Px + (Nx * 0.8 + Dx * 0.6) * len; fil[o + 5] = Py + (Ny * 0.8 + Dy * 0.6) * len;
                nFil++;
              }
            }
            var D2x = tx - cx, D2y = ty - cy, D2l = Math.sqrt(D2x * D2x + D2y * D2y) || 1, o2 = nFil * 6;
            D2x /= D2l; D2y /= D2l;
            fil[o2] = tx; fil[o2 + 1] = ty; fil[o2 + 2] = tx + D2x * 0.03; fil[o2 + 3] = ty + D2y * 0.03;
            fil[o2 + 4] = tx + D2x * 0.065; fil[o2 + 5] = ty + D2y * 0.065;
            nFil++;
          }
        }
      }
      function filPath(tips) {
        ctx.beginPath();
        for (var i = 0; i < nFil; i++) {
          var o = i * 6;
          if (tips) {
            ctx.moveTo(0.25 * fil[o] + 0.5 * fil[o + 2] + 0.25 * fil[o + 4], 0.25 * fil[o + 1] + 0.5 * fil[o + 3] + 0.25 * fil[o + 5]);
            ctx.quadraticCurveTo((fil[o + 2] + fil[o + 4]) / 2, (fil[o + 3] + fil[o + 5]) / 2, fil[o + 4], fil[o + 5]);
          } else {
            ctx.moveTo(fil[o], fil[o + 1]); ctx.quadraticCurveTo(fil[o + 2], fil[o + 3], fil[o + 4], fil[o + 5]);
          }
        }
      }
      function stalkPath() {
        ctx.beginPath();
        for (var i = 0; i < 36; i += 6) { ctx.moveTo(gB[i], gB[i + 1]); ctx.quadraticCurveTo(gB[i + 2], gB[i + 3], gB[i + 4], gB[i + 5]); }
      }
      function drawGills(C) {
        ctx.strokeStyle = C.line;
        ctx.lineWidth = 0.036 + LW * 2; filPath(false); ctx.stroke();
        ctx.lineWidth = 0.064 + LW * 2; stalkPath(); ctx.stroke();
        ctx.strokeStyle = C.gillDk; ctx.lineWidth = 0.064; stalkPath(); ctx.stroke();
        ctx.strokeStyle = C.gill; ctx.lineWidth = 0.036; filPath(false); ctx.stroke();
        ctx.strokeStyle = C.gillTip; ctx.lineWidth = 0.02; filPath(true); ctx.stroke();
      }

      function headPath(px) {
        ctx.beginPath();
        ctx.moveTo(0, -0.37);
        ctx.bezierCurveTo(0.3, -0.385, 0.535 + px, -0.27, 0.545 + px, -0.03);
        ctx.bezierCurveTo(0.555 + px, 0.2, 0.33 + px, 0.35, 0, 0.35);
        ctx.bezierCurveTo(-0.33 - px, 0.35, -0.555 - px, 0.2, -0.545 - px, -0.03);
        ctx.bezierCurveTo(-0.535 - px, -0.27, -0.3, -0.385, 0, -0.37);
        ctx.closePath();
      }
      function bodyPath() {
        ctx.beginPath();
        ctx.moveTo(-0.29, 0.1);
        ctx.bezierCurveTo(-0.37, 0.42, -0.33, 0.78, -0.15, 0.94);
        ctx.quadraticCurveTo(0, 1.03, 0.15, 0.94);
        ctx.bezierCurveTo(0.33, 0.78, 0.37, 0.42, 0.29, 0.1);
        ctx.closePath();
      }
      // limbs: [shoulder/hip, elbow/knee, hand/foot] per side
      var LB = new Float64Array(28);
      function limbGeom(st) {
        var sd, j = 0, a = st.arms, P0 = ARM.rest, P1 = a < 0 ? ARM.tuck : ARM.up, q = Math.abs(a);
        for (sd = -1; sd <= 1; sd += 2) {
          var ex = lerp(P0[0], P1[0], q), ey = lerp(P0[1], P1[1], q), hx = lerp(P0[2], P1[2], q), hy = lerp(P0[3], P1[3], q);
          var w = st.wave * sd, dx = hx - ex, dy = hy - ey, cw = Math.cos(w), sw = Math.sin(w);
          hx = ex + dx * cw - dy * sw; hy = ey + dx * sw + dy * cw;
          LB[j] = sd * 0.25; LB[j + 1] = 0.38; LB[j + 2] = sd * ex; LB[j + 3] = ey; LB[j + 4] = sd * hx; LB[j + 5] = hy;
          LB[j + 6] = Math.atan2(hy - ey, sd * (hx - ex)); j += 7;
        }
        var lq = clamp01(st.swim);
        for (sd = -1; sd <= 1; sd += 2) {
          var kx = lerp(LEG.rest[0], LEG.tuck[0], lq), ky = lerp(LEG.rest[1], LEG.tuck[1], lq);
          var fx = lerp(LEG.rest[2], LEG.tuck[2], lq), fy = lerp(LEG.rest[3], LEG.tuck[3], lq) + 0.02 * Math.sin(st.tailPh + sd);
          LB[j] = sd * 0.19; LB[j + 1] = 0.8; LB[j + 2] = sd * kx; LB[j + 3] = ky; LB[j + 4] = sd * fx; LB[j + 5] = fy;
          LB[j + 6] = Math.atan2(fy - ky, sd * (fx - kx)); j += 7;
        }
      }
      function limbs(from, to, C, G, wArm) {
        var j, f, pass;
        for (pass = 0; pass < 2; pass++) {
          var g = pass ? 0 : LW;
          ctx.strokeStyle = pass ? G.limb : C.line; ctx.fillStyle = pass ? C.body : C.line;
          for (j = from; j < to; j += 7) {
            var sd = LB[j] < 0 ? -1 : 1, hx = LB[j + 4], hy = LB[j + 5], ang = LB[j + 6];
            var dirx = Math.cos(ang) * sd, diry = Math.sin(ang);
            ctx.lineWidth = wArm + 2 * g;
            ctx.beginPath(); ctx.moveTo(LB[j], LB[j + 1]); ctx.quadraticCurveTo(LB[j + 2], LB[j + 3], hx, hy); ctx.stroke();
            // four little fingers fanned around the forearm direction — each its own convex fill
            // (overlapping finger shapes batched into one path made the Intel/ANGLE GPU drop the canvas context)
            var base = Math.atan2(diry, dirx);
            for (f = 0; f < 4; f++) {
              var fa = base + (f - 1.5) * 0.46;
              ctx.beginPath(); ctx.ellipse(hx + Math.cos(fa) * 0.05, hy + Math.sin(fa) * 0.05, 0.046 + g, 0.018 + g, fa, 0, TAU); ctx.fill();
            }
            ctx.beginPath(); ctx.arc(hx, hy, 0.05 + g, 0, TAU); ctx.fill();
          }
        }
        // pale fingertips
        ctx.fillStyle = C.light;
        ctx.beginPath();
        for (j = from; j < to; j += 7) {
          var sd2 = LB[j] < 0 ? -1 : 1, b2 = Math.atan2(Math.sin(LB[j + 6]), Math.cos(LB[j + 6]) * sd2);
          for (f = 0; f < 4; f++) { var fb = b2 + (f - 1.5) * 0.46, tx = LB[j + 4] + Math.cos(fb) * 0.078, ty = LB[j + 5] + Math.sin(fb) * 0.078; ctx.moveTo(tx + 0.012, ty); ctx.arc(tx, ty, 0.012, 0, TAU); }
        }
        ctx.fill();
      }

      function face(st, C) {
        var fx = st.turn * 0.07, sd, i;
        var lx = st.lookX * 0.018, ly = st.lookY * 0.018;
        // blush
        var ba = 0.4 + 0.22 * st.happy + 0.25 * st.blow;
        ctx.fillStyle = hexA(C.blush, ba);
        ctx.beginPath();
        for (sd = -1; sd <= 1; sd += 2) {
          var bx = sd * 0.335 * (1 - 0.07 * st.turn * sd) + fx;
          ctx.moveTo(bx + 0.09, 0.085); ctx.ellipse(bx, 0.085, 0.085 + 0.02 * st.blow, 0.046 + 0.012 * st.blow, 0, 0, TAU);
        }
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 0.012; ctx.beginPath();
        for (sd = -1; sd <= 1; sd += 2) {
          var bx2 = sd * 0.335 * (1 - 0.07 * st.turn * sd) + fx;
          for (i = 0; i < 3; i++) { ctx.moveTo(bx2 - 0.04 + i * 0.03, 0.098); ctx.lineTo(bx2 - 0.025 + i * 0.03, 0.07); }
        }
        ctx.stroke();
        // eyes: tiny shiny dots
        ctx.lineCap = 'round';
        for (sd = -1; sd <= 1; sd += 2) {
          var ex = sd * 0.25 * (1 - 0.08 * st.turn * sd) + fx, ey = -0.045;
          if (st.happy > 0.5) {
            ctx.strokeStyle = C.eye; ctx.lineWidth = 0.032;
            ctx.beginPath(); ctx.arc(ex, ey + 0.035, 0.058, Math.PI + 0.45, TAU - 0.45); ctx.stroke();
          } else if (st.open < 0.3) {
            ctx.strokeStyle = C.eye; ctx.lineWidth = 0.03;
            ctx.beginPath(); ctx.arc(ex, ey - 0.03, 0.055, 0.5, Math.PI - 0.5); ctx.stroke();
          } else {
            var o = st.open;
            ctx.fillStyle = C.eye; ctx.beginPath(); ctx.ellipse(ex + lx, ey + ly, 0.056, 0.062 * o, 0, 0, TAU); ctx.fill();
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath(); ctx.arc(ex + lx - 0.017, ey + ly - 0.02 * o, 0.021, 0, TAU); ctx.fill();
            ctx.beginPath(); ctx.arc(ex + lx + 0.019, ey + ly + 0.019 * o, 0.009, 0, TAU); ctx.fill();
          }
        }
        // mouth
        var mx = fx, my = 0.11;
        ctx.strokeStyle = C.line; ctx.lineWidth = 0.026;
        if (st.blow > 0.3) {
          var b = st.blow, ox = mx + 0.09 * st.turn;
          ctx.beginPath(); ctx.ellipse(ox, my + 0.04, 0.03 + 0.016 * b, 0.036 + 0.018 * b, 0, 0, TAU);
          ctx.fillStyle = C.mouth; ctx.fill(); ctx.stroke();
          ctx.fillStyle = hexA(C.tongue, 0.8); ctx.beginPath(); ctx.ellipse(ox, my + 0.06, 0.02 * b, 0.012 * b, 0, 0, TAU); ctx.fill();
          return;
        }
        var sm = st.smile, hw = 0.17 + 0.05 * Math.min(1, sm);
        if (sm < 0.18) {
          ctx.beginPath(); ctx.moveTo(mx - hw, my - 0.005); ctx.quadraticCurveTo(mx, my + 0.085, mx + hw, my - 0.005); ctx.stroke();
          ctx.lineWidth = 0.02; ctx.beginPath();
          ctx.moveTo(mx - hw - 0.02, my - 0.025); ctx.quadraticCurveTo(mx - hw - 0.012, my - 0.002, mx - hw + 0.012, my + 0.008);
          ctx.moveTo(mx + hw + 0.02, my - 0.025); ctx.quadraticCurveTo(mx + hw + 0.012, my - 0.002, mx + hw - 0.012, my + 0.008);
          ctx.stroke();
          return;
        }
        var d = 0.05 + 0.19 * sm;
        ctx.beginPath(); ctx.moveTo(mx - hw, my);
        ctx.quadraticCurveTo(mx, my + 0.045, mx + hw, my);
        ctx.bezierCurveTo(mx + hw * 0.62, my + d * 1.25, mx - hw * 0.62, my + d * 1.25, mx - hw, my);
        ctx.closePath();
        ctx.fillStyle = C.mouth; ctx.fill();
        ctx.save(); ctx.clip();
        ctx.fillStyle = C.tongue; ctx.beginPath(); ctx.ellipse(mx, my + d * 1.02, hw * 0.55, d * 0.42, 0, 0, TAU); ctx.fill();
        ctx.restore();
        ctx.stroke();
        ctx.lineWidth = 0.02; ctx.beginPath();
        ctx.moveTo(mx - hw - 0.02, my - 0.028); ctx.quadraticCurveTo(mx - hw - 0.008, my - 0.004, mx - hw + 0.01, my + 0.004);
        ctx.moveTo(mx + hw + 0.02, my - 0.028); ctx.quadraticCurveTo(mx + hw + 0.008, my - 0.004, mx + hw - 0.01, my + 0.004);
        ctx.stroke();
      }

      var FRECK = [[-0.12, -0.28, 0.016], [0.02, -0.31, 0.012], [0.15, -0.27, 0.014], [-0.26, -0.21, 0.011], [0.3, -0.18, 0.01]];
      function drawAxo(st, C, G) {
        var i, sd;
        ctx.save();
        ctx.translate(st.x, st.y); ctx.rotate(st.rot); ctx.scale(st.sc * st.sx, st.sc * st.sy);
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        // tail with its see-through fin
        tailGeom(st);
        tailPath(TWF); ctx.fillStyle = hexA(C.fin, 0.62); ctx.fill();
        ctx.strokeStyle = hexA(C.line, 0.55); ctx.lineWidth = LW * 0.75; ctx.stroke();
        ctx.strokeStyle = hexA(C.line, 0.15); ctx.lineWidth = 0.012; ctx.beginPath();
        for (i = 3; i < TN - 1; i += 2) for (sd = -1; sd <= 1; sd += 2) {
          ctx.moveTo(TX[i] + TNX[i] * TWC[i] * sd, TY[i] + TNY[i] * TWC[i] * sd);
          ctx.lineTo(TX[i + 1] + TNX[i + 1] * TWF[i + 1] * sd * 0.92, TY[i + 1] + TNY[i + 1] * TWF[i + 1] * sd * 0.92);
        }
        ctx.stroke();
        tailPath(TWC); ctx.fillStyle = G.tail; ctx.fill(); ctx.strokeStyle = C.line; ctx.lineWidth = LW; ctx.stroke();
        // hind legs
        limbGeom(st);
        limbs(14, 28, C, G, 0.11);
        // gills (behind the head)
        gillGeom(st); drawGills(C);
        // body
        bodyPath(); ctx.fillStyle = G.body; ctx.fill(); ctx.strokeStyle = C.line; ctx.lineWidth = LW; ctx.stroke();
        ctx.save(); ctx.clip();
        ctx.fillStyle = hexA(C.belly, 0.85); ctx.beginPath(); ctx.ellipse(0, 0.6, 0.19, 0.3, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = hexA(C.shade, 0.5); ctx.lineWidth = 0.012; ctx.beginPath();
        for (i = 0; i < 3; i++) { ctx.moveTo(-0.1, 0.5 + i * 0.1); ctx.quadraticCurveTo(0, 0.53 + i * 0.1, 0.1, 0.5 + i * 0.1); }
        ctx.stroke();
        ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.beginPath(); ctx.ellipse(0, 0.33, 0.36, 0.08, 0, 0, TAU); ctx.fill();
        ctx.restore();
        // head
        var puff = 0.05 * st.blow;
        headPath(puff); ctx.fillStyle = G.head; ctx.fill();
        ctx.save(); ctx.clip();
        if (st.light > 0) {
          var lg = ctx.createLinearGradient(0, -0.42, 0, -0.05);
          lg.addColorStop(0, 'rgba(255,255,255,' + (0.42 * st.light).toFixed(3) + ')'); lg.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = lg; ctx.fillRect(-0.6, -0.42, 1.2, 0.4);
        }
        ctx.fillStyle = hexA(C.freckle, 0.4); ctx.beginPath();
        for (i = 0; i < FRECK.length; i++) { var F = FRECK[i]; ctx.moveTo(F[0] + F[2], F[1]); ctx.arc(F[0], F[1], F[2], 0, TAU); }
        ctx.fill();
        ctx.restore();
        headPath(puff); ctx.strokeStyle = C.line; ctx.lineWidth = LW; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.62)';
        ctx.beginPath(); ctx.ellipse(-0.2, -0.265, 0.13, 0.045, -0.22, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.35)';
        ctx.beginPath(); ctx.ellipse(0.24, -0.27, 0.06, 0.026, 0.3, 0, TAU); ctx.fill();
        face(st, C);
        // arms in front
        limbs(0, 14, C, G, 0.1);
        ctx.restore();
      }

      // ═══════════════ poses ═══════════════
      function mkSt() {
        return { x: 0, y: 0, sc: 1, rot: 0, sx: 1, sy: 1, turn: 0, tailPh: 0, tailAmp: 0.1, curl: 0.3, gillPh: 0, gillAmp: 0.1,
                 sweep: 0, spread: 1, open: 1, happy: 0, smile: 0.08, blow: 0, lookX: 0, lookY: 0, arms: 0, wave: 0, light: 0,
                 depth: 1, swim: 0 };
      }
      function bounce(st, dt) {
        if (dt <= 0) return;
        var q = dt / 1000, b = 0.08 * Math.exp(-7 * q) * Math.sin(TAU * 3 * q);
        st.sy *= 1 + b; st.sx *= 1 - b;
      }
      function poseMain(t, st) {
        var s = Lx.s, qs = prog(t, T.swim), ps = easeOut(qs), sw = 1 - smooth((qs - 0.45) / 0.55);
        var tS = ms(T.smile), b0 = ms(T.blow[0]), b1 = ms(T.blow[1]), tp = ms(T.pop);
        var eS = smooth((t - tS) / 200), eB = smooth((t - b0 + 90) / 150), eW = smooth((t - b1) / 170), eC = smooth((t - tp) / 140);
        var wR = 1 - eS, wS = eS * (1 - eB), wB = eB * (1 - eW), wW = eW * (1 - eC), wC = eC;
        var xoff = Math.min(0.42 * s, Math.max(0, W / 2 - 0.8 * s - 8));   // never swim in with gills off-screen
        st.x = Lx.xA - xoff * (1 - ps) + Math.sin(t * 0.0075) * 0.05 * s * sw;
        st.y = Lx.Ya + 1.1 * s * (1 - ps) + Math.sin(t * 0.0034) * 0.022 * s * (1 - sw);
        if (t > tp) st.y -= Math.sin(Math.min(1, (t - tp) / 440) * Math.PI) * 0.1 * s;
        if (t > tS && t < b0) st.y -= Math.sin(Math.min(1, (t - tS) / 380) * Math.PI) * 0.05 * s;
        st.sc = s * lerp(0.8, 1, ps);
        st.rot = 0.18 * (1 - ps) + Math.sin(t * 0.0075 + 1.2) * 0.07 * sw + 0.035 * Math.sin(t * 0.0023) * (1 - sw);
        st.sx = 1; st.sy = 1; st.depth = 1; st.swim = sw;
        bounce(st, t - tS); bounce(st, t - tp);
        st.tailAmp = 0.09 + 0.24 * sw + 0.07 * (wS + wC);
        st.tailPh = t * 0.0045 + 8 * smooth(qs) + 4 * smooth((t - tS) / 600) + 5 * smooth((t - tp) / 700);
        st.curl = 0.32 + 0.05 * Math.sin(t * 0.0017);
        st.sweep = 0.7 * sw; st.spread = 1 + 0.1 * (wS + wC);
        st.gillAmp = 0.08 + 0.06 * sw + 0.08 * (wS + wC);
        st.gillPh = t * 0.0065 + 5 * smooth(qs) + 6 * smooth((t - tS) / 700) + 6 * smooth((t - tp) / 700);
        st.smile = wR * 0.08 + wS * Math.min(1.05, easeOutBack(clamp01((t - tS) / 230))) + wW * 0.62 + wC;
        st.blow = wB;
        st.happy = (wS > 0.5 || wC > 0.5) ? 1 : 0;
        st.open = blinkAt(t, T.blink) * blinkAt(t, T.blink2);
        if (wB > 0.5) st.open = 0.1;                       // eyes squeezed shut while blowing
        if (t > tp + 750 && wC > 0.5) st.happy = 0;       // eyes open again, still beaming
        st.arms = wR * -sw + wS + wB * 0.25 + wC;
        st.wave = (wS + wC) * Math.sin(t * 0.022) * 0.35;
        st.turn = 0;
        st.lookX = wW * 0.15; st.lookY = -0.4 * wR * (1 - ps) - wW;
        st.light = ps;
      }
      // super: the circle dance
      var SP = { x: 0, y: 0, sc: 1, depth: 0, rot: 0 };
      function danceTh(t) { return Math.PI / 2 + TAU * easeInOut(prog(t, T.dance)); }
      function danceSpot(k, t, o) {
        var th = danceTh(t) + k * TAU / 3, g = Lx.g;
        var dth = (danceTh(t + 20) - danceTh(t - 20)) / 40;
        o.x = Lx.cx + Lx.Rx * g * Math.cos(th);
        o.y = Lx.Yg + Lx.Ry * g * Math.sin(th) + Math.sin(t * 0.006 + k * 2.1) * 0.03 * g;
        o.depth = Math.sin(th);
        o.sc = g * (1 + 0.12 * o.depth);
        var vx = -Math.sin(th) * dth;
        o.rot = Math.max(-0.35, Math.min(0.35, vx * 45)) + 0.05 * Math.sin(t * 0.004 + k * 2);
        var tw0 = 0.55 + k * 0.06;
        o.rot += TAU * easeInOut(prog(t, [tw0, tw0 + 0.08]));          // a little pirouette each
      }
      function danceExpr(k, t, st) {
        var d1 = ms(T.dance[1]), bp = ms(T.bigPop), j;
        st.smile = 1; st.happy = 1; st.blow = 0; st.turn = 0;
        st.arms = 0.82 + 0.18 * Math.sin(t * 0.008 + k * 2); st.wave = Math.sin(t * 0.022 + k) * 0.35;
        st.gillAmp = 0.15; st.gillPh = t * 0.0095 + k * 2; st.spread = 1.08;
        st.tailAmp = 0.17; st.tailPh = t * 0.009 + k; st.curl = k === 2 ? -0.3 : 0.3;
        st.sweep = 0; st.swim = 0; st.open = 1; st.lookX = 0; st.lookY = 0; st.light = 0.7;
        var e0 = emitT(k * 6), e1 = emitT(k * 6 + 5);
        if (t > e0 - 110 && t < e1 + 170) st.blow = clamp01(t < e0 ? 1 + (t - e0) / 110 : 1 - (t - e1 - 70) / 100);
        if (st.blow > 0.3) { st.happy = 0; st.open = 0.1; st.arms = 0.25; }
        if (t > d1 - 120) {                                           // watch the heart gather
          var w = smooth((t - d1 + 120) / 200);
          st.happy = w > 0.5 ? 0 : st.happy; st.smile = lerp(1, 0.62, w); st.arms = lerp(st.arms, 0.15, w); st.lookY = -0.9 * w;
          st.lookX = (Lx.hmx - st.x) / (Lx.g * 2.5);
        }
        if (t > bp) {                                                 // cheer!
          var dt = t - bp;
          st.happy = dt < 900 ? 1 : 0; st.smile = 1; st.arms = 1; st.wave = Math.sin(t * 0.026 + k) * 0.4;
          st.gillPh += 6 * smooth(dt / 600); st.spread = 1.12;
          st.y -= Math.sin(Math.min(1, Math.max(0, dt - k * 70) / 440) * Math.PI) * 0.12 * Lx.g;
          bounce(st, dt - k * 70);
        }
      }
      function poseFriend(k, t, st) {
        var g = Lx.g, sd = k === 1 ? -1 : 1;
        var f0 = ms(T.friends[0]) + (k === 2 ? 110 : 0), f1 = ms(T.friends[1]);
        var q = clamp01((t - f0) / (f1 - f0)), e = easeOut(q), sw = 1 - smooth((q - 0.5) / 0.5);
        danceSpot(k, t, SP);
        st.sx = 1; st.sy = 1;
        st.x = lerp(sd < 0 ? -1.05 * g : W + 1.05 * g, SP.x, e) + Math.sin(t * 0.008 + k) * 0.04 * g * sw;
        st.y = lerp(Lx.Yg + 0.75 * g, SP.y, e) - Math.sin(Math.PI * e) * 0.3 * g;
        st.sc = SP.sc * lerp(0.9, 1, e);
        st.rot = lerp(-sd * 0.4, SP.rot, e);
        st.depth = SP.depth;
        danceExpr(k, t, st);
        st.swim = sw; st.sweep = 0.7 * sw; st.tailAmp = lerp(st.tailAmp, 0.33, sw); st.tailPh += 9 * smooth(q);
        st.arms = lerp(st.arms, -1, sw); if (sw > 0.5) st.happy = 0; st.smile = lerp(st.smile, 0.3, sw);
        if (q < 1) st.lookX = -sd * 0.6 * sw;
      }
      function pose(k, t, st) {
        if (k) { poseFriend(k, t, st); return; }
        poseMain(t, st);
        if (isSuper && t > ms(T.gather[0])) {
          var gq = easeInOut(prog(t, T.gather));
          danceSpot(0, t, SP);
          var x0 = st.x, y0 = st.y, s0 = st.sc, r0 = st.rot;
          danceExpr(0, t, st);
          st.x = lerp(x0, SP.x, gq); st.y = lerp(y0, SP.y, gq) + (st.y - y0) * 0; st.sc = lerp(s0, SP.sc, gq);
          st.rot = lerp(r0, SP.rot, gq); st.depth = SP.depth;
          if (t > ms(T.bigPop)) {                                   // keep the cheer hop from danceExpr
            var dt = t - ms(T.bigPop);
            st.y -= Math.sin(Math.min(1, dt / 440) * Math.PI) * 0.12 * Lx.g;
          }
        }
      }
      function toWorld(st, lx, ly, out) {
        var c = Math.cos(st.rot), sn = Math.sin(st.rot), ax = lx * st.sc * st.sx, ay = ly * st.sc * st.sy;
        out[0] = st.x + ax * c - ay * sn; out[1] = st.y + ax * sn + ay * c;
        return out;
      }
      var MW = [0, 0];
      function mouthW(st) { return toWorld(st, st.turn * 0.16, 0.16, MW); }

      // ═══════════════ the heart bubble (both variants) ═══════════════
      var TMP = mkSt(), HB = { on: false, x: 0, y: 0, r: 0, rot: 0, sx: 1, sy: 1 }, TR = { on: false, x: 0, y: 0, r: 0, rot: 0, sx: 1, sy: 1 };
      var HB_R0 = 0.24, HB_R1 = 0.46, ZIP = 120;
      function heartBubble(t, o) {
        var b0 = ms(T.blow[0]), b1 = ms(T.blow[1]), tp = ms(T.pop), s = Lx.s;
        o.on = t >= b0 && t < tp;
        if (!o.on) return o;
        if (t < b1) {                     // swelling in front of the puckered lips
          poseMain(t, TMP); mouthW(TMP);
          var e = easeOut((t - b0) / (b1 - b0));
          o.r = lerp(0.03, HB_R0, e) * TMP.sc; o.rot = 0;
          o.x = MW[0]; o.y = MW[1] + 0.3 * o.r;
          var jg = 0.05 * Math.sin(t * 0.03);
          o.sx = 1 + jg; o.sy = 1 - jg;
          return o;
        }
        // "bloop!" — it lets go, zips up past the face, then wobbles and floats up into the light
        poseMain(b1, TMP); mouthW(TMP);
        var r0 = HB_R0 * TMP.sc, x0 = MW[0], y0 = MW[1] + 0.3 * r0;
        var zx = Lx.xA + 0.02 * s, zy = Lx.Ya - 0.78 * s, zr = 0.3 * s;
        var zq = clamp01((t - b1) / ZIP), ze = easeOut(zq);
        if (zq < 1) {
          o.x = lerp(x0, zx, ze); o.y = lerp(y0, zy, ze); o.r = lerp(r0, zr, ze); o.rot = 0;
          o.sx = 1 - 0.18 * Math.sin(zq * Math.PI); o.sy = 1 + 0.26 * Math.sin(zq * Math.PI);
          return o;
        }
        var q = (t - b1 - ZIP) / (tp - b1 - ZIP), e2 = easeInOut(q);
        o.x = lerp(zx, Lx.px, e2) + Math.sin(q * TAU) * 0.06 * s;
        o.y = lerp(zy, Lx.py, e2);
        o.r = lerp(zr, HB_R1 * s, easeOut(q * 1.15));
        o.rot = Math.sin((t - b1 - ZIP) * 0.0075) * 0.1;
        var wq = (t - b1 - ZIP) / 1000, wob = 0.12 * Math.exp(-3.5 * wq) * Math.sin(TAU * 3.2 * wq) + 0.03 * Math.sin(t * 0.012);
        o.sx = 1 + wob; o.sy = 1 - wob;
        return o;
      }
      function drawHeartBubble(x, y, r, rot, sx, sy, a, t) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sx, sy);
        ctx.globalCompositeOperation = 'lighter';
        glowDot(sprPink, 0, 0.12 * r, r * 1.7, 0.32 * a);
        ctx.globalCompositeOperation = 'source-over';
        heartPath(ctx, 0, 0, r);
        var fg = ctx.createRadialGradient(-0.25 * r, -0.2 * r, 0.05 * r, 0, 0.1 * r, 1.0 * r);
        fg.addColorStop(0, hexA('#FFFFFF', 0.1 * a)); fg.addColorStop(0.55, hexA(heartCol, 0.16 * a)); fg.addColorStop(1, hexA(heartCol, 0.48 * a));
        ctx.fillStyle = fg; ctx.fill();
        // soap-film sheen drifting across
        var ga = t * 0.0025, cg = Math.cos(ga) * r, sg = Math.sin(ga) * r;
        var film = ctx.createLinearGradient(cg, sg, -cg, -sg);
        film.addColorStop(0, hexA(glow, 0)); film.addColorStop(0.3, hexA(glow, 0.22 * a)); film.addColorStop(0.5, hexA(accent, 0.2 * a));
        film.addColorStop(0.7, hexA(primary, 0.22 * a)); film.addColorStop(1, hexA(primary, 0));
        ctx.save(); ctx.clip();
        ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = film; ctx.fillRect(-r, -r, 2 * r, 2 * r);
        ctx.globalCompositeOperation = 'source-over';
        ctx.restore();
        var ig = ctx.createLinearGradient(sg, -cg, -sg, cg);
        ig.addColorStop(0, hexA(heartHi, a)); ig.addColorStop(0.33, hexA(glow, a)); ig.addColorStop(0.66, hexA(accent, a)); ig.addColorStop(1, hexA(heartCol, a));
        ctx.lineJoin = 'round';
        heartPath(ctx, 0, 0, r);
        ctx.strokeStyle = ig; ctx.lineWidth = Math.max(2.2, 0.085 * r); ctx.stroke();
        ctx.strokeStyle = hexA('#FFFFFF', 0.8 * a); ctx.lineWidth = Math.max(1, 0.026 * r); ctx.stroke();
        ctx.fillStyle = hexA('#FFFFFF', 0.88 * a);
        ctx.beginPath(); ctx.ellipse(-0.4 * r, -0.26 * r, 0.16 * r, 0.065 * r, -0.85, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(-0.2 * r, -0.47 * r, 0.035 * r, 0, TAU); ctx.fill();
        ctx.strokeStyle = hexA('#FFFFFF', 0.5 * a); ctx.lineWidth = Math.max(1, 0.03 * r); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(0.05 * r, 0.05 * r, 0.52 * r, 0.25, 0.85); ctx.stroke();
        ctx.restore();
      }
      function drawPop(t) {
        var dt = t - ms(T.pop);
        if (dt < 0 || dt > 1150) return;
        var s = Lx.s, cx = Lx.px, cy = Lx.py + 0.065 * s, i;
        ctx.globalCompositeOperation = 'lighter';
        glowDot(sprPink, cx, cy, s * (0.32 + 0.24 * easeOut(dt / 300)), 0.95 * (1 - clamp01(dt / 420)));
        glowDot(sprGold, cx, cy, s * 0.3, 0.8 * (1 - clamp01(dt / 220)));
        var rq = clamp01(dt / 560);
        if (rq < 1) {
          ctx.save(); ctx.translate(Lx.px, Lx.py);
          heartPath(ctx, 0, 0, HB_R1 * s * (1 + 0.42 * easeOut(rq)));
          ctx.strokeStyle = hexA(heartHi, 0.9 * Math.pow(1 - rq, 1.5)); ctx.lineWidth = (1 + 4 * (1 - rq)) * unit + 0.6; ctx.stroke();
          ctx.restore();
        }
        ctx.globalCompositeOperation = 'source-over';
        for (i = 0; i < popP.length; i++) {
          var P = popP[i], q = clamp01(dt / (700 + i * 15));
          var d = easeOut(dt / 520) * P.sp * 0.55 * s, ty = dt / 1000;
          var x = cx + Math.cos(P.a) * d, y = cy + Math.sin(P.a) * d * 0.92;
          if (P.kind === 0) y -= ty * ty * 0.25 * s; else y += ty * 0.12 * s;
          var a = (1 - q) * topFade(y);
          if (a <= 0) continue;
          if (P.kind === 0) {
            var br = (0.035 + 0.02 * P.r) * s * (1 - 0.3 * q);
            ctx.globalAlpha = a; ctx.drawImage(bub, x - br, y - br, br * 2, br * 2); ctx.globalAlpha = 1;
          } else if (P.kind === 1) {
            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = hexA(P.col, a); sparkPath(ctx, x, y, 0.068 * s * P.r * (1 - 0.5 * q)); ctx.fill();
            ctx.globalCompositeOperation = 'source-over';
          } else {
            ctx.save(); ctx.translate(x, y); ctx.rotate(P.spin * ty * 0.3);
            heartPath(ctx, 0, 0, 0.05 * s * P.r); ctx.fillStyle = hexA(i % 2 ? heartHi : heartCol, a); ctx.fill();
            ctx.restore();
          }
        }
      }

      // ═══════════════ scenery drawing ═══════════════
      var RN = 16, rX = new Float64Array(RN + 1), rY = new Float64Array(RN + 1), rL = new Float64Array((RN + 1) * 2);
      function ribbon(x0, y0, h, w, lean, ph, fill, rib) {
        var i;
        for (i = 0; i <= RN; i++) {
          var u = i / RN;
          rX[i] = x0 + (lean * u * u + 0.075 * Math.sin(ph - u * 2.3) * Math.pow(u, 1.3)) * h;
          rY[i] = y0 - u * h;
        }
        ctx.beginPath();
        for (i = 0; i <= RN; i++) {
          var a = Math.max(0, i - 1), b = Math.min(RN, i + 1), tx = rX[b] - rX[a], ty = rY[b] - rY[a], tl = Math.sqrt(tx * tx + ty * ty) || 1;
          var wd = w * (1 - 0.86 * Math.pow(i / RN, 1.7)), nx = -ty / tl * wd, ny = tx / tl * wd;
          rL[i * 2] = rX[i] - nx; rL[i * 2 + 1] = rY[i] - ny;
          if (i) ctx.lineTo(rX[i] + nx, rY[i] + ny); else ctx.moveTo(rX[i] + nx, rY[i] + ny);
        }
        ctx.quadraticCurveTo(rX[RN] + (rX[RN] - rX[RN - 1]) * 0.7, rY[RN] + (rY[RN] - rY[RN - 1]) * 0.7, rL[RN * 2], rL[RN * 2 + 1]);
        for (i = RN - 1; i >= 0; i--) ctx.lineTo(rL[i * 2], rL[i * 2 + 1]);
        ctx.closePath();
        ctx.fillStyle = fill; ctx.fill();
        if (rib) {
          ctx.strokeStyle = rib; ctx.lineWidth = Math.max(0.8, w * 0.16);
          ctx.beginPath(); ctx.moveTo(rX[1], rY[1]); for (i = 2; i < RN - 1; i++) ctx.lineTo(rX[i], rY[i]); ctx.stroke();
        }
      }
      var sX = new Float64Array(12), sY = new Float64Array(12);
      function stemPlant(P, t) {
        var x0 = P.x * W, y0 = floorLine(x0) + 4 * unit, h = P.h * (y0 - Lx.plantTop), n = P.n, i, sd;
        var ph = t * 0.0011 * P.sp + P.ph;
        for (i = 0; i <= n; i++) { var u = i / n; sX[i] = x0 + (P.lean * u * u + 0.05 * Math.sin(ph - u * 2) * u) * h; sY[i] = y0 - u * h; }
        ctx.strokeStyle = '#2A6446'; ctx.lineWidth = Math.max(1.2, 2.6 * unit);
        ctx.beginPath(); ctx.moveTo(sX[0], sY[0]); for (i = 1; i <= n; i++) ctx.lineTo(sX[i], sY[i]); ctx.stroke();
        for (i = 1; i <= n; i++) {
          var uu = i / n, L = (15 - 7 * uu) * unit * P.k + 2, ang = 0.85 - 0.45 * uu + 0.12 * Math.sin(ph * 1.3 + i);
          ctx.fillStyle = LEAFC[Math.round(uu * 10)];
          ctx.beginPath();
          for (sd = -1; sd <= 1; sd += 2) {
            var dx = Math.sin(ang) * sd, dy = -Math.cos(ang), cx = sX[i] + dx * L * 0.55, cy = sY[i] + dy * L * 0.55;
            ctx.moveTo(cx + dx * L * 0.55, cy + dy * L * 0.55);
            ctx.ellipse(cx, cy, L * 0.55, L * 0.27, Math.atan2(dy, dx), 0, TAU);
          }
          ctx.fill();
        }
        ctx.fillStyle = LEAFC[10]; ctx.beginPath(); ctx.ellipse(sX[n], sY[n] - 3 * unit, 4 * unit + 1.5, 6 * unit + 2, 0, 0, TAU); ctx.fill();
      }
      var RAYS = [[0.08, 0.1, 0.07, 0.3], [0.24, 0.07, 0.06, 1.7], [0.4, 0.11, 0.065, 2.9], [0.62, 0.08, 0.065, 4.1], [0.78, 0.11, 0.07, 5.3], [0.94, 0.07, 0.06, 0.9]];
      var RAY_ANG = 0.17;
      function drawLight(t, arrive, flash) {
        var i, len = H * 1.2;
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < RAYS.length; i++) {
          var R = RAYS[i], bw = Math.max(46, R[1] * Math.max(W, H * 0.9)), x = R[0] * W + Math.sin(t * 0.0005 + R[3]) * 0.012 * W;
          ctx.save(); ctx.translate(x, -0.03 * H); ctx.rotate(-RAY_ANG);
          ctx.globalAlpha = R[2] * (0.7 + 0.3 * Math.sin(t * 0.0013 + R[3]));
          ctx.drawImage(beam, -bw / 2, 0, bw, len); ctx.restore();
        }
        // the beam the axolotl swims into
        var ty = (isSuper ? (Lx.Ya + Lx.Yg) / 2 : Lx.Ya) + 0.03 * H, x0 = Lx.xA - Math.tan(RAY_ANG) * ty;
        var bw0 = 1.9 * Lx.s;
        ctx.save(); ctx.translate(x0, -0.03 * H); ctx.rotate(-RAY_ANG);
        ctx.globalAlpha = Math.min(1, 0.09 + 0.17 * arrive + flash);
        ctx.drawImage(beam, -bw0 / 2, 0, bw0, ty / Math.cos(RAY_ANG) * 2.1); ctx.restore();
        ctx.globalAlpha = 1;
        // surface shimmer
        ctx.strokeStyle = hexA(lightCol, 0.16); ctx.lineWidth = 1.4 * unit + 0.5;
        ctx.beginPath();
        for (i = 0; i < 3; i++) {
          var yy = H * (0.012 + i * 0.02);
          for (var xx = -10; xx <= W + 20; xx += 14) {
            var wy = yy + Math.sin(xx * 0.03 / Math.max(0.6, unit) + t * 0.002 * (i % 2 ? 1 : -1) + i) * (2 + i) * unit;
            if (xx === -10) ctx.moveTo(xx, wy); else ctx.lineTo(xx, wy);
          }
        }
        ctx.stroke();
        // light pooling on the sand + dancing caustics
        var fx = Lx.xA + Math.tan(RAY_ANG) * (Lx.floorY - (isSuper ? Lx.Yg : Lx.Ya)) * 0.6, fy = Lx.floorY + 0.03 * H;
        ctx.save(); ctx.translate(fx, fy); ctx.scale(Math.min(W * 0.36, 2.3 * Lx.s), 0.05 * H);
        var pg = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
        pg.addColorStop(0, hexA(lightCol, 0.16 + 0.14 * arrive + flash * 0.5)); pg.addColorStop(1, hexA(lightCol, 0));
        ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill(); ctx.restore();
        ctx.strokeStyle = hexA(lightCol, 0.12); ctx.lineWidth = 1.2 * unit + 0.5; ctx.beginPath();
        for (i = 0; i < 9; i++) {
          var cx = (i + 0.5) / 9 * W + Math.sin(t * 0.0012 + i * 1.7) * 14 * unit, cy = floorLine(cx) + (6 + (i % 3) * 9) * unit;
          var cw = (16 + (i % 4) * 7) * unit;
          ctx.moveTo(cx - cw, cy); ctx.quadraticCurveTo(cx, cy - (4 + 3 * Math.sin(t * 0.003 + i)) * unit, cx + cw, cy + 2 * unit);
        }
        ctx.stroke();
        ctx.globalCompositeOperation = 'source-over';
      }

      // ═══════════════ frame ═══════════════
      var stA = [mkSt(), mkSt(), mkSt()], COLS = [CP, CG, CL], GRS = [GP, GG, GLL], ord = [0, 1, 2];
      var raf = 0, killed = false, t0 = performance.now();
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280);
        cv.style.opacity = Math.min(clamp01(t / 220), gFade).toFixed(3);
        ctx.clearRect(0, 0, W, H);
        var s = Lx.s, i, j, k;

        pose(0, t, stA[0]);
        var nAx = 1;
        if (isSuper && t > ms(T.friends[0])) { pose(1, t, stA[1]); pose(2, t, stA[2]); nAx = 3; }
        var arrive = stA[0].light;
        var popDt = t - ms(T.pop), flash = popDt > 0 ? 0.25 * Math.max(0, 1 - popDt / 500) : 0;
        var bpDt = isSuper ? t - ms(T.bigPop) : -1;
        if (bpDt > 0) flash += 0.35 * Math.max(0, 1 - bpDt / 600);

        // 1. water, far scenery, sand + 2. light
        ctx.drawImage(back, 0, 0, W, H);
        drawLight(t, arrive, flash);
        // 3. drifting motes (kept under the text)
        ctx.globalCompositeOperation = 'lighter';
        var mRange = Lx.floorY - Lx.top;
        for (i = 0; i < motes.length; i++) {
          var M = motes[i], my = Lx.floorY - ((M.y * mRange + t * 0.012 * M.sp * unit) % mRange);
          var mx = M.x * W + Math.sin(t * 0.0009 * M.sp + M.ph) * 12 * unit;
          var ma = (0.25 + 0.3 * Math.sin(t * 0.003 * M.sp + M.ph)) * topFade(my - 10);
          if (ma <= 0) continue;
          ctx.fillStyle = hexA(M.col, ma); ctx.beginPath(); ctx.arc(mx, my, M.r * unit + 0.4, 0, TAU); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
        // 4. plants (behind)
        for (i = 0; i < RIBS.length; i++) {
          var R = RIBS[i], rx0 = R.x * W, ry0 = floorLine(rx0) + 6 * unit;
          ribbon(rx0, ry0, R.h * (ry0 - Lx.plantTop), R.w * unit + 1.5, R.lean, t * 0.0011 * R.sp + R.ph, R.grad, 'rgba(200,255,220,.16)');
        }
        for (i = 0; i < STEMS.length; i++) stemPlant(STEMS[i], t);
        // 5. rising bubbles
        var range = Lx.floorY - Lx.top;
        for (i = 0; i < amb.length; i++) {
          var A = amb[i], ay = Lx.floorY - ((A.off * range + t * A.sp * unit * 1.6) % range);
          var ax = A.x * W + Math.sin(t * 0.004 + A.ph) * 4 * unit, ar = A.r * unit + 1;
          var aa = topFade(ay - 20) * clamp01((Lx.floorY - ay) / 30) * 0.85;
          if (aa <= 0) continue;
          ctx.globalAlpha = aa; ctx.drawImage(bub, ax - ar, ay - ar, ar * 2, ar * 2); ctx.globalAlpha = 1;
        }
        // 6. glow of the light around the stage
        ctx.globalCompositeOperation = 'lighter';
        var gcx = stA[0].x, gcy = stA[0].y + 0.25 * stA[0].sc;
        if (nAx === 3) { gcx = lerp(gcx, Lx.cx, 0.6); gcy = lerp(gcy, Lx.Yg + 0.2 * Lx.g, 0.6); }
        glowDot(sprLight, gcx, gcy, 1.45 * s, 0.22 * arrive + flash * 0.6);
        ctx.globalCompositeOperation = 'source-over';

        // 7. the axolotls, back to front
        if (nAx === 3) {
          ord.sort(function (a, b) { return stA[a].depth - stA[b].depth; });
          for (i = 0; i < 3; i++) { k = ord[i]; drawAxo(stA[k], COLS[k], GRS[k]); }
        } else drawAxo(stA[0], CP, GP);

        // 8. super: bubbles gather into the big glowing heart, then it bursts
        if (isSuper && t > emitT(0)) {
          var F = T.fly * dur, l1 = ms(T.lines[1]), g = Lx.g, hmx = Lx.hmx, hmy = Lx.hmy;
          var beat = 1;
          if (t > l1) { var bt = (t - l1) % 640; beat = 1 + 0.07 * Math.exp(-Math.pow((bt - 70) / 55, 2)) + 0.045 * Math.exp(-Math.pow((bt - 260) / 60, 2)); }
          if (bpDt < 0) {
            var done = clamp01((t - l1) / 260);
            // inner glow
            if (done > 0) {
              ctx.save(); ctx.translate(hmx, hmy); ctx.scale(beat, beat); ctx.translate(-hmx, -hmy);
              ctx.globalCompositeOperation = 'lighter';
              ctx.beginPath();
              for (i = 0; i < HEART.out.length; i++) {
                var ho = HEART.out[i], hx = Lx.hcx + ho[0] * Lx.hk, hy = Lx.hcy + ho[1] * Lx.hk;
                if (i) ctx.lineTo(hx, hy); else ctx.moveTo(hx, hy);
              }
              ctx.closePath();
              var hg = ctx.createRadialGradient(hmx - 0.15 * g, hmy - 0.2 * g, 0.05 * g, hmx, hmy, 0.85 * g);
              hg.addColorStop(0, hexA('#FFFFFF', 0.5 * done)); hg.addColorStop(0.4, hexA(heartHi, 0.4 * done)); hg.addColorStop(1, hexA(heartCol, 0.3 * done));
              ctx.fillStyle = hg; ctx.fill();
              ctx.lineJoin = 'round';
              ctx.strokeStyle = hexA(heartCol, 0.35 * done); ctx.lineWidth = 0.16 * g; ctx.stroke();
              ctx.globalCompositeOperation = 'source-over';
              ctx.restore();
            }
            // light threads join the bubbles (from the tip up both sides)
            var lp = prog(t, T.lines) * 9;
            if (lp > 0) {
              ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
              for (var pass = 0; pass < 2; pass++) {
                ctx.strokeStyle = pass ? 'rgba(255,240,250,.9)' : hexA(heartCol, 0.45);
                ctx.lineWidth = (pass ? 1.8 : 7) * unit + (pass ? 0.6 : 1.5);
                ctx.beginPath();
                for (var sd2 = 0; sd2 < 2; sd2++) {
                  for (j = 0; j < 9; j++) {
                    var f = clamp01(lp - j);
                    if (f <= 0) break;
                    var i0 = sd2 ? (9 - j) : (9 + j) % NHP, i1 = sd2 ? (8 - j + NHP) % NHP : (10 + j) % NHP;
                    var A0 = Lx.hp[i0], A1 = Lx.hp[i1];
                    var ax0 = hmx + (A0[0] - hmx) * beat, ay0 = hmy + (A0[1] - hmy) * beat, ax1 = hmx + (A1[0] - hmx) * beat, ay1 = hmy + (A1[1] - hmy) * beat;
                    ctx.moveTo(ax0, ay0); ctx.lineTo(lerp(ax0, ax1, f), lerp(ay0, ay1, f));
                  }
                }
                ctx.stroke();
              }
              ctx.globalCompositeOperation = 'source-over';
            }
            // the little bubbles
            for (j = 0; j < NHP; j++) {
              var te = emitT(j);
              if (t < te) continue;
              var q = clamp01((t - te) / F), eq = easeInOut(q);
              pose(OWN[j], te, TMP); mouthW(TMP);
              var tg = Lx.hp[ORDER[j]], gx = hmx + (tg[0] - hmx) * beat, gy = hmy + (tg[1] - hmy) * beat;
              var bx = lerp(MW[0], gx, eq) + Math.sin(q * Math.PI) * 0.18 * g * (j % 2 ? 1 : -1);
              var by = lerp(MW[1], gy, eq) - Math.sin(q * Math.PI) * 0.1 * g;
              var br = g * lerp(0.035, 0.1, easeOut(q)) * (q >= 1 ? 1 + 0.08 * Math.sin(t * 0.01 + j) : 1);
              ctx.globalCompositeOperation = 'lighter';
              glowDot(sprPink, bx, by, br * 2.4, (0.3 + 0.5 * q) * (1 + 0.4 * done));
              ctx.globalCompositeOperation = 'source-over';
              ctx.drawImage(bub, bx - br, by - br, br * 2, br * 2);
              if (q >= 1 && Math.sin(t * 0.006 + j * 2.3) > 0.9) {
                ctx.globalCompositeOperation = 'lighter';
                ctx.fillStyle = 'rgba(255,255,245,.8)'; sparkPath(ctx, bx + br * 0.4, by - br * 0.4, br * 1.3); ctx.fill();
                ctx.globalCompositeOperation = 'source-over';
              }
            }
          } else {
            // burst: flash, an expanding heart ring, a shower of tiny bubbles and stars
            var bt2 = bpDt / 1000;
            ctx.globalCompositeOperation = 'lighter';
            glowDot(sprPink, hmx, hmy, g * (0.7 + 0.9 * easeOut(bt2 / 0.35)), 0.9 * (1 - clamp01(bt2 / 0.45)));
            glowDot(sprGold, hmx, hmy, g * 0.6, 0.8 * (1 - clamp01(bt2 / 0.25)));
            var rq2 = clamp01(bt2 / 0.6);
            if (rq2 < 1) {
              var rs = 1 + 0.38 * easeOut(rq2);
              ctx.save(); ctx.translate(hmx, hmy); ctx.scale(rs, rs); ctx.translate(-hmx, -hmy);
              ctx.beginPath();
              for (i = 0; i < HEART.out.length; i++) {
                var ho2 = HEART.out[i], hx2 = Lx.hcx + ho2[0] * Lx.hk, hy2 = Lx.hcy + ho2[1] * Lx.hk;
                if (i) ctx.lineTo(hx2, hy2); else ctx.moveTo(hx2, hy2);
              }
              ctx.closePath();
              ctx.strokeStyle = hexA(heartHi, 0.9 * Math.pow(1 - rq2, 1.4)); ctx.lineWidth = ((1 + 5 * (1 - rq2)) * unit + 0.8) / rs; ctx.stroke();
              ctx.restore();
            }
            ctx.globalCompositeOperation = 'source-over';
            var drag = (1 - Math.exp(-3.2 * bt2));
            for (i = 0; i < shower.length; i++) {
              var Sh = shower[i], hp0 = Lx.hp[Sh.k];
              var p0x = hmx + (hp0[0] - hmx) * Sh.f, p0y = hmy + (hp0[1] - hmy) * Sh.f;
              var dx = p0x - hmx, dy = p0y - hmy, dl = Math.sqrt(dx * dx + dy * dy) || 1;
              var ca = Math.cos(Sh.da), sa = Math.sin(Sh.da), ux = (dx * ca - dy * sa) / dl, uy = (dx * sa + dy * ca) / dl;
              var dd = Sh.sp * g * 1.15 * drag;
              var x = p0x + ux * dd, y = p0y + uy * dd * (uy < 0 ? 0.55 : 1);
              if (Sh.star) { y += bt2 * bt2 * 0.9 * g + Math.sin(bt2 * 6 + Sh.ph) * 0.03 * g; x += Math.sin(bt2 * 4 + Sh.ph) * 0.05 * g; }
              else { y -= bt2 * bt2 * 0.5 * g; x += Math.sin(bt2 * 7 + Sh.ph) * 0.04 * g; }
              var sa2 = (1 - smooth((bt2 - 0.3) / 0.45)) * topFade(y);
              if (sa2 <= 0) continue;
              if (Sh.star) {
                ctx.globalCompositeOperation = 'lighter';
                glowDot(sprGold, x, y, 0.13 * g * Sh.r, 0.5 * sa2);
                ctx.globalCompositeOperation = 'source-over';
                ctx.globalAlpha = sa2;
                starPath(ctx, x, y, 0.06 * g * Sh.r, Sh.spin * bt2, 0.48, 0.16);
                ctx.fillStyle = Sh.col; ctx.fill();
                ctx.globalAlpha = 1;
              } else {
                var br2 = 0.045 * g * Sh.r;
                ctx.globalAlpha = sa2; ctx.drawImage(bub, x - br2, y - br2, br2 * 2, br2 * 2); ctx.globalAlpha = 1;
              }
            }
          }
        }

        // 9. the heart bubble and its pop
        heartBubble(t, HB);
        if (HB.on) {
          // a glittering wake of glints + tiny bubbles behind the rising heart
          if (t > ms(T.blow[1])) {
            ctx.globalCompositeOperation = 'lighter';
            for (k = 1; k <= 6; k++) {
              heartBubble(t - k * 55, TR);
              if (!TR.on || t - k * 55 < ms(T.blow[1]) + ZIP) break;
              var gxw = TR.x + Math.sin(t * 0.01 + k * 1.9) * 0.08 * TR.r, gyw = TR.y + 0.75 * TR.r;
              var ga = (1 - k / 7) * 0.9;
              ctx.fillStyle = hexA(k % 2 ? '#FFFFFF' : accent, ga);
              sparkPath(ctx, gxw, gyw, (0.05 + 0.02 * (k % 3)) * s * (1 - k / 9)); ctx.fill();
              glowDot(sprPink, gxw, gyw, 0.1 * s, 0.35 * ga);
            }
            ctx.globalCompositeOperation = 'source-over';
          }
          drawHeartBubble(HB.x, HB.y, HB.r, HB.rot, HB.sx, HB.sy, 1, t);
        }
        drawPop(t);

        // 10. foreground blades at the corners
        for (i = 0; i < FGB.length; i++) {
          var Fb = FGB[i];
          ribbon(Fb.x * W, H + 4, Fb.h * H, Fb.w * unit + 2, Fb.lean, t * 0.0011 * Fb.sp + Fb.ph, Fb.grad, null);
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
        back.width = back.height = 0;
        sprLight = sprPink = sprGold = bub = beam = null;
      };
    }
  });
})();
