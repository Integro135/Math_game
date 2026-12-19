/* success-campfire-smores.js — מסך הצלחה: מְדוּרָה וּמַרְשְׁמֶלּוֹ 🔥
   לילת קמפינג ביער אורנים תחת שמי כוכבים: אוהל קטן שזוהר בחום מבפנים (דלת פתוחה,
   פנס קטן ושרשרת נורות צבעוניות), מדורה מתפצפצת עם להבות רב-שכבתיות שרוקדות בתוך
   טבעת אבנים, וגזע עץ שמשמש ספסל. דובון חמוד ושועלון קטן (עיניים גדולות ונוצצות
   שמשקפות את האש, סומק, אוזניים רכות, זנב שועל פרוותי) יושבים על הגזע וקולים
   מרשמלו על מקלות — המרשמלו תופחים ומזהיבים. הדובון מרים את המקל, שני ביסקוויטים
   וקוביית שוקולד עפים מהצלחת ו"סקוויש!" — סמור עם שוקולד נמס. הוא שובר אותו לשניים
   ונותן חצי לשועלון, הם עושים "לחיים" באמצע (ניצוץ ולבבות), נוגסים ומחייכים עם
   לחיים מלאות — ובינתיים ניצוצות עולים מהמדורה, הופכים לכוכבים ומתחברים לקבוצת
   כוכבים בצורת לב.
   בסופר: גחליליות יוצאות מהעשב ורוקדות סביבם, ינשוף על ענף מתעורר ומשמיע "הוּ-הוּ"
   עם תווים קטנים, כוכבים נופלים חוצים את השמיים, וניצוצות המדורה מסתחררים למעלה
   ונאספים ללב גדול וזוהר.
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
  function elasticOut(x) { x = clamp01(x); return x >= 1 ? 1 : 1 - Math.exp(-6 * x) * Math.cos(x * TAU * 1.25); }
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
  // five-point star with softly rounded tips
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
  function rrect(c, x, y, w, h, r) {
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  // deterministic randomness so the forest keeps its shape between resizes
  var seed = 1;
  function srnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function sr(a, b) { return a + srnd() * (b - a); }

  // heart curve: 12 constellation points spaced by arc length from the top notch + a 60-point outline
  var HEART = (function () {
    var N = 720, xs = [], ys = [], cl = [0], i, j = 0, k;
    for (i = 0; i <= N; i++) {
      var t = i / N * TAU, sn = Math.sin(t);
      xs.push(16 * sn * sn * sn);
      ys.push(-(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)));
      if (i) cl.push(cl[i - 1] + Math.sqrt((xs[i] - xs[i - 1]) * (xs[i] - xs[i - 1]) + (ys[i] - ys[i - 1]) * (ys[i] - ys[i - 1])));
    }
    var tot = cl[N], pts = [], out = [], top = 1e9, bot = -1e9;
    function at(want) {
      while (j < N - 1 && cl[j + 1] < want) j++;
      var f = (want - cl[j]) / ((cl[j + 1] - cl[j]) || 1);
      return [lerp(xs[j], xs[j + 1], f), lerp(ys[j], ys[j + 1], f)];
    }
    for (k = 0; k < 12; k++) pts.push(at(tot * k / 12));
    j = 0;
    for (k = 0; k < 60; k++) out.push(at(tot * k / 60));
    for (k = 0; k <= N; k++) { top = Math.min(top, ys[k]); bot = Math.max(bot, ys[k]); }
    return { pts: pts, out: out, top: top, bot: bot };
  })();

  // ─── the two friends (colours) ───
  var BEAR = { coat: '#B8743C', light: '#E2A466', shade: '#7A4520', line: '#3A1C0B', muzzle: '#F7DFB9', muzzleSh: '#DDB27C',
               belly: '#EBC690', earIn: '#E9A383', pad: '#F3CBA3', nose: '#2B140A', blush: 'rgba(255,105,120,.5)',
               iris1: '#8C5631', iris2: '#4A240F', iris0: '#1B0A03', sock: '#B8743C' };
  var FOXC = { coat: '#F2863A', light: '#FFB772', shade: '#C2561C', line: '#3E1806', white: '#FFF7EC', whiteSh: '#EDD8C2',
               sock: '#4A2A1C', earIn: '#FFE7D6', tip: '#3A2016', pad: '#9C6A58', nose: '#1E0E07', blush: 'rgba(255,95,120,.55)',
               iris1: '#C27A30', iris2: '#6A3410', iris0: '#251003' };
  // fox head outline (right half, quadratic segments [cx, cy, x, y] from the crown down to the chin)
  var FOX_HEAD = [[0.2, -0.32, 0.31, -0.21], [0.38, -0.11, 0.38, -0.01], [0.42, 0.07, 0.49, 0.12], [0.41, 0.15, 0.37, 0.15],
                  [0.4, 0.2, 0.42, 0.25], [0.3, 0.28, 0.17, 0.28], [0.08, 0.31, 0, 0.31]];

  window.SUCCESS.styles.push({
    name: 'campfire-smores',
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
      var pink = mixHex('#FF7FB0', primary, 0.25);
      var tentCol = mixHex(primary, '#E2685E', 0.4), tentDk = mixHex(tentCol, '#170A22', 0.5), tentLine = mixHex(tentCol, '#12061A', 0.8);
      var BULB = [accent, pink, glow, '#FFF3C0', primary];

      // ─── timeline (fractions of dur) ───
      var T = isSuper
        ? { toast: [0.02, 0.22], lift: [0.2, 0.26], plant: [0.22, 0.29], fly: [0.245, 0.3], squish: 0.3,
            slide: [0.31, 0.335], drop: [0.335, 0.37], brk: 0.345, hop: [0.35, 0.395], clink: [0.395, 0.425], hit: 0.425,
            bite: [0.445, 0.475], munchEnd: 0.6, rise: [0.27, 0.43], lines: [0.43, 0.5], txt: 0.24,
            blinks: [0.12, 0.52, 0.8], ff: 0.47, owl: 0.5, hoots: [0.55, 0.63], shoot: [0.56, 0.65, 0.74],
            look: [0.54, 0.65], swirl: [0.63, 0.77], up: 0.69 }
        : { toast: [0.02, 0.34], lift: [0.32, 0.41], plant: [0.35, 0.45], fly: [0.39, 0.47], squish: 0.47,
            slide: [0.485, 0.515], drop: [0.515, 0.565], brk: 0.53, hop: [0.54, 0.615], clink: [0.615, 0.66], hit: 0.66,
            bite: [0.69, 0.735], munchEnd: 2, rise: [0.38, 0.62], lines: [0.62, 0.74], txt: 0.36,
            blinks: [0.2], ff: null, owl: null, hoots: [], shoot: [], look: null, swirl: null, up: null };
      function ms(f) { return f * dur; }
      function prog(t, r) { return r ? clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)) : 0; }
      function bump(dt, amp, d) { return dt > 0 && dt < d ? amp * Math.sin(Math.PI * dt / d) : 0; }

      // ─── stage geometry, in "camp units" (1 = s px), origin at the middle of the log seat ───
      var CX = 0.8;                                   // the cub sits at -CX, the fox at +CX
      var P_S = [-0.24, -0.76], P_F = [0.37, -0.72], HIT_Y = -0.8;
      var CS_H0 = [-0.76, -0.3], CS_M0 = [-0.19, -0.5], CS_H1 = [-0.84, -0.42];
      var FS_H0 = [0.76, -0.3], FS_M0 = [0.19, -0.5], FS_P = [[0.84, 0.47], [0.37, -0.01]];
      var CS_REST = [[-1.36, 0.48], [-0.76, 0.54]];
      var KIT = [-1.4, -0.01];
      var FIRE_Y = 0.6;
      var SW = 0.42, BH = 0.068, CH = 0.036, PUFF = 1.28;
      var SROT0 = Math.atan2(P_S[1] - CS_H1[1], P_S[0] - CS_H1[0]);

      // ─── canvas, DPR-aware, re-fitted on resize; static scenery in four off-DOM layers ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var back = document.createElement('canvas'), mid = document.createElement('canvas');
      var fireB = document.createElement('canvas'), fore = document.createElement('canvas');
      var W = 0, H = 0, unit = 1, DPR = 1, s = 100;
      var Lx = { bulbs: [] };
      var SPAN_UP = 2.45, SPAN_DN = 0.92;

      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        var top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        var avail = H * 0.975 - top;
        s = Math.min(avail / (SPAN_UP + SPAN_DN), W / (W < H ? 3.9 : 3.45), H * 0.2);
        var extra = Math.max(0, avail - (SPAN_UP + SPAN_DN) * s);
        Lx.top = top; Lx.cx = W / 2;
        Lx.ly = top + SPAN_UP * s + extra * 0.72;
        Lx.wu = W / s;
        Lx.topU = (top - Lx.ly) / s;
        Lx.botU = (H - Lx.ly) / s;
        Lx.hor = -0.3 - Math.min(0.45, extra / s * 0.22);           // forest floor behind the camp
        Lx.tk = Lx.wu < 4.6 ? 0.8 : 0.95;
        Lx.tentX = -Math.min(2.1, Lx.wu / 2 - 0.82 * Lx.tk);
        Lx.pineX = Math.min(2.6, Lx.wu / 2 - 0.18);
        Lx.owlX = Math.min(1.78, Lx.wu / 2 - 0.3); Lx.owlY = -1.55;
        // the hearts live between the clear line and the friends' heads
        var hTopU = Lx.topU + 8 / s + 0.12, hBotU = -1.12, avH = hBotU - hTopU, HH = HEART.bot - HEART.top;
        var bk = Math.min(Math.min(avH / 1.07, 1.8) / HH, (Lx.owlX - 0.34) / 16, (Lx.wu / 2 - 0.12) / 16);
        Lx.bk = bk;
        var hTopY = hTopU + Math.max(0, avH - bk * HH) * 0.62;
        Lx.hcy = hTopY - HEART.top * bk;
        Lx.ck = bk * (isSuper ? 0.74 : 0.92);
        Lx.ccy = Lx.hcy + (HEART.top + HEART.bot) / 2 * (bk - Lx.ck);
        Lx.hmid = Lx.hcy + (HEART.top + HEART.bot) / 2 * bk;
        Lx.cp = HEART.pts.map(function (p) { return [p[0] * Lx.ck, Lx.ccy + p[1] * Lx.ck]; });
        Lx.bp = HEART.pts.map(function (p) { return [p[0] * bk, Lx.hcy + p[1] * bk]; });
        Lx.bo = HEART.out.map(function (p) { return [p[0] * bk, Lx.hcy + p[1] * bk]; });
        // a sky band for the shooting stars (px)
        Lx.skyA = top + 30; Lx.skyB = Math.max(Lx.skyA + 60, Lx.ly - 1.65 * s);
      }

      // ─── static scenery ───
      function pine(c, x, base, h, w, fill, rim, rdx) {
        function tiers(dx, dy) {
          c.beginPath();
          for (var j = 0; j < 5; j++) {
            var f = j / 5, ty = base - h * 0.14 - f * h * 0.66 + dy, tw = w * (1 - f * 0.72) * 0.5, th = h * 0.32;
            c.moveTo(x + dx - tw, ty); c.quadraticCurveTo(x + dx, ty + th * 0.26, x + dx + tw, ty);
            c.quadraticCurveTo(x + dx + tw * 0.5, ty - th * 0.42, x + dx, ty - th);
            c.quadraticCurveTo(x + dx - tw * 0.5, ty - th * 0.42, x + dx - tw, ty);
          }
        }
        c.fillStyle = fill; c.fillRect(x - w * 0.05, base - h * 0.2, w * 0.1, h * 0.2 + 0.02);
        if (rim) { c.fillStyle = rim; tiers(rdx * 0.35, -Math.abs(rdx) * 1.1); c.fill(); }
        c.fillStyle = fill; tiers(0, 0); c.fill();
      }
      function tuft(c, x, y, h, col, tip) {
        c.lineCap = 'round';
        for (var k = -2; k <= 2; k++) {
          var lean = k * 0.3 + sr(-0.1, 0.1), hh = h * (1 - Math.abs(k) * 0.17);
          c.strokeStyle = col; c.lineWidth = h * 0.13;
          c.beginPath(); c.moveTo(x + k * h * 0.08, y);
          c.quadraticCurveTo(x + k * h * 0.12 + lean * h * 0.3, y - hh * 0.6, x + k * h * 0.1 + lean * h * 0.8, y - hh); c.stroke();
          if (tip) {
            c.strokeStyle = tip; c.lineWidth = h * 0.06;
            c.beginPath(); c.moveTo(x + k * h * 0.1 + lean * h * 0.55, y - hh * 0.7); c.lineTo(x + k * h * 0.1 + lean * h * 0.8, y - hh); c.stroke();
          }
        }
      }
      function stone(c, x, y, w, h, lit) {
        var line = '#1C1622';
        c.beginPath();
        c.moveTo(x - w, y + h * 0.3);
        c.bezierCurveTo(x - w * 1.05, y - h * 0.7, x - w * 0.3, y - h * 1.05, x + w * 0.2, y - h);
        c.bezierCurveTo(x + w * 0.9, y - h * 0.95, x + w * 1.05, y - h * 0.2, x + w, y + h * 0.35);
        c.quadraticCurveTo(x, y + h * 0.75, x - w, y + h * 0.3); c.closePath();
        var g = c.createLinearGradient(0, y - h, 0, y + h * 0.6);
        g.addColorStop(0, '#8F8698'); g.addColorStop(0.5, '#5F586B'); g.addColorStop(1, '#3A3444');
        c.fillStyle = g; c.fill();
        c.lineWidth = 0.022; c.strokeStyle = line; c.stroke();
        c.save(); c.clip();
        c.fillStyle = 'rgba(255,160,80,' + lit.toFixed(3) + ')';
        c.beginPath(); c.ellipse(x - w * 0.1, y - h * 0.85, w * 0.95, h * 0.55, 0, 0, TAU); c.fill();
        c.fillStyle = 'rgba(255,255,255,.18)';
        c.beginPath(); c.ellipse(x - w * 0.35, y - h * 0.55, w * 0.25, h * 0.14, -0.3, 0, TAU); c.fill();
        c.restore();
      }
      function drawTent(c, x0, y0, k) {
        c.save(); c.translate(x0, y0); c.scale(k, k);
        c.lineJoin = 'round'; c.lineCap = 'round';
        var A = [-0.32, -1.12], Lp = [-0.96, 0], R = [0.28, 0], B = [0.66, -1.0], BR = [1.06, -0.05];
        c.fillStyle = 'rgba(0,0,0,.38)'; c.beginPath(); c.ellipse(0.05, 0.02, 1.2, 0.1, 0, 0, TAU); c.fill();
        // guy ropes + stakes
        c.strokeStyle = 'rgba(230,210,190,.45)'; c.lineWidth = 0.012;
        c.beginPath(); c.moveTo(A[0] - 0.05, A[1] + 0.1); c.lineTo(-1.32, 0.06); c.moveTo(B[0] + 0.02, B[1] + 0.05); c.lineTo(1.42, 0.0); c.stroke();
        c.fillStyle = '#6A4A30'; c.fillRect(-1.35, 0.0, 0.035, 0.09); c.fillRect(1.4, -0.06, 0.035, 0.09);
        // side panel, lit from within
        c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.quadraticCurveTo(0.92, -0.5, BR[0], BR[1]);
        c.lineTo(R[0], R[1]); c.quadraticCurveTo(0.0, -0.56, A[0], A[1]); c.closePath();
        var sg = c.createLinearGradient(0, -1.1, 0, 0);
        sg.addColorStop(0, tentDk); sg.addColorStop(0.55, mixHex(tentDk, '#FFB060', 0.2)); sg.addColorStop(1, mixHex(tentDk, '#FFB060', 0.34));
        c.fillStyle = sg; c.fill(); c.strokeStyle = tentLine; c.lineWidth = 0.035; c.stroke();
        c.strokeStyle = hexA(tentLine, 0.55); c.lineWidth = 0.016;
        c.beginPath(); c.moveTo(0.17, -1.06); c.quadraticCurveTo(0.42, -0.5, 0.66, -0.02); c.stroke();
        // front face
        c.beginPath(); c.moveTo(A[0], A[1]); c.quadraticCurveTo(-0.62, -0.52, Lp[0], Lp[1]); c.lineTo(R[0], R[1]);
        c.quadraticCurveTo(0.0, -0.56, A[0], A[1]); c.closePath();
        var fg = c.createRadialGradient(-0.33, -0.22, 0.05, -0.33, -0.4, 1.05);
        fg.addColorStop(0, mixHex(tentCol, '#FFD27A', 0.6)); fg.addColorStop(0.45, mixHex(tentCol, '#FFB060', 0.28)); fg.addColorStop(1, mixHex(tentCol, '#1A0C22', 0.3));
        c.fillStyle = fg; c.fill(); c.strokeStyle = tentLine; c.lineWidth = 0.035; c.stroke();
        // door opening with the warm inside
        c.beginPath(); c.moveTo(-0.33, -0.86); c.quadraticCurveTo(-0.5, -0.36, -0.64, 0); c.lineTo(-0.02, 0);
        c.quadraticCurveTo(-0.16, -0.36, -0.33, -0.86); c.closePath();
        var dg = c.createRadialGradient(-0.33, -0.22, 0.02, -0.33, -0.3, 0.75);
        dg.addColorStop(0, '#FFF7CF'); dg.addColorStop(0.35, '#FFD475'); dg.addColorStop(0.75, '#F39A3A'); dg.addColorStop(1, '#B4541E');
        c.fillStyle = dg; c.fill();
        c.save(); c.clip();
        c.fillStyle = mixHex(glow, '#2A2A60', 0.35);                   // a sleeping bag
        c.beginPath(); c.ellipse(-0.3, -0.03, 0.32, 0.09, 0, 0, TAU); c.fill();
        c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-0.36, -0.07, 0.16, 0.03, 0, 0, TAU); c.fill();
        c.fillStyle = '#FFF2DA'; c.beginPath(); c.ellipse(-0.47, -0.1, 0.1, 0.055, -0.2, 0, TAU); c.fill();   // pillow
        c.strokeStyle = '#7A4A20'; c.lineWidth = 0.012; c.beginPath(); c.moveTo(-0.33, -0.86); c.lineTo(-0.33, -0.6); c.stroke();
        c.fillStyle = '#FFFBEA'; c.beginPath(); c.ellipse(-0.33, -0.55, 0.045, 0.06, 0, 0, TAU); c.fill();   // little lantern
        c.strokeStyle = '#7A4A20'; c.lineWidth = 0.014; c.beginPath(); c.moveTo(-0.37, -0.6); c.lineTo(-0.29, -0.6); c.moveTo(-0.37, -0.5); c.lineTo(-0.29, -0.5); c.stroke();
        c.restore();
        c.strokeStyle = tentLine; c.lineWidth = 0.03; c.stroke();
        // rolled-back flaps with little ties
        var flap = mixHex(tentCol, '#FFE0B0', 0.25);
        c.beginPath(); c.moveTo(-0.33, -0.86); c.quadraticCurveTo(-0.56, -0.38, -0.66, 0); c.lineTo(-0.78, 0);
        c.quadraticCurveTo(-0.64, -0.42, -0.36, -0.92); c.closePath();
        c.moveTo(-0.33, -0.86); c.quadraticCurveTo(-0.1, -0.38, 0.0, 0); c.lineTo(0.12, 0);
        c.quadraticCurveTo(-0.02, -0.42, -0.3, -0.92); c.closePath();
        c.fillStyle = flap; c.fill(); c.strokeStyle = tentLine; c.lineWidth = 0.022; c.stroke();
        c.strokeStyle = '#F6E2C4'; c.lineWidth = 0.02;
        c.beginPath(); c.moveTo(-0.66, -0.36); c.lineTo(-0.55, -0.4); c.moveTo(0.0, -0.36); c.lineTo(-0.11, -0.4); c.stroke();
        // ridge pole + little pennant
        c.strokeStyle = '#4A3020'; c.lineWidth = 0.025; c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(A[0], A[1] - 0.2); c.stroke();
        c.fillStyle = accent; c.beginPath(); c.moveTo(A[0], A[1] - 0.2); c.lineTo(A[0] + 0.2, A[1] - 0.15); c.lineTo(A[0], A[1] - 0.1); c.closePath(); c.fill();
        c.strokeStyle = hexA(mixHex(accent, '#000000', 0.5), 0.8); c.lineWidth = 0.01; c.stroke();
        // a string of fairy lights along the ridge and the front edge
        var pts = [], i;
        for (i = 0; i <= 5; i++) { var u = i / 5; pts.push([lerp(A[0], B[0], u), lerp(A[1], B[1], u) + 0.07 * Math.sin(Math.PI * u) + 0.03]); }
        for (i = 1; i <= 4; i++) { var v = i / 5; pts.push([lerp(A[0], Lp[0], v) - 0.02 - 0.06 * Math.sin(Math.PI * v), lerp(A[1], Lp[1], v)]); }
        c.strokeStyle = 'rgba(40,24,20,.8)'; c.lineWidth = 0.01; c.beginPath();
        for (i = 0; i <= 5; i++) { if (i) c.lineTo(pts[i][0], pts[i][1]); else c.moveTo(pts[i][0], pts[i][1]); }
        c.moveTo(pts[0][0], pts[0][1]);
        for (i = 6; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
        c.stroke();
        for (i = 0; i < pts.length; i++) {
          var col = BULB[i % BULB.length];
          c.fillStyle = col; c.beginPath(); c.ellipse(pts[i][0], pts[i][1] + 0.025, 0.022, 0.03, 0, 0, TAU); c.fill();
          c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(pts[i][0] - 0.006, pts[i][1] + 0.015, 0.007, 0, TAU); c.fill();
          Lx.bulbs.push([x0 + pts[i][0] * k, y0 + (pts[i][1] + 0.025) * k, i % BULB.length, sr(0, TAU)]);
        }
        c.restore();
      }
      function drawLog(c) {
        var x0 = -1.62, x1 = 1.6, yT = -0.03, yB = 0.28, yc = (yT + yB) / 2, r = (yB - yT) / 2;
        c.lineJoin = 'round'; c.lineCap = 'round';
        c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(0, yB + 0.02, 1.75, 0.07, 0, 0, TAU); c.fill();
        c.beginPath(); c.moveTo(x0 + 0.05, yT); c.lineTo(x1, yT); c.lineTo(x1, yB); c.lineTo(x0 + 0.05, yB);
        c.quadraticCurveTo(x0 - 0.06, yc, x0 + 0.05, yT); c.closePath();
        var g = c.createLinearGradient(0, yT, 0, yB);
        g.addColorStop(0, '#9A6A40'); g.addColorStop(0.25, '#6E4528'); g.addColorStop(0.7, '#4A2D18'); g.addColorStop(1, '#2C1A0D');
        c.fillStyle = g; c.fill(); c.strokeStyle = '#1E1007'; c.lineWidth = 0.028; c.stroke();
        c.save(); c.clip();
        c.strokeStyle = 'rgba(30,14,5,.55)'; c.lineWidth = 0.012;
        for (var i = 0; i < 9; i++) {
          var yy = yT + 0.04 + i * 0.03 + sr(-0.008, 0.008), xa = sr(-1.6, 0.6);
          c.beginPath(); c.moveTo(xa, yy);
          c.bezierCurveTo(xa + 0.3, yy + sr(-0.02, 0.02), xa + 0.6, yy + sr(-0.02, 0.02), xa + sr(0.7, 1.1), yy); c.stroke();
        }
        c.strokeStyle = 'rgba(255,190,120,.25)'; c.lineWidth = 0.014;
        c.beginPath(); c.moveTo(x0 + 0.1, yT + 0.025); c.lineTo(x1 - 0.05, yT + 0.025); c.stroke();
        c.restore();
        // knots + moss
        c.fillStyle = '#3A2212'; c.beginPath(); c.ellipse(-0.25, 0.15, 0.06, 0.035, 0, 0, TAU); c.ellipse(1.05, 0.11, 0.05, 0.03, 0, 0, TAU); c.fill();
        c.strokeStyle = '#24130A'; c.lineWidth = 0.012; c.beginPath(); c.ellipse(-0.25, 0.15, 0.035, 0.018, 0, 0, TAU); c.stroke();
        [[-1.15, 0.16], [0.05, 0.18], [1.3, 0.15]].forEach(function (m0) {
          c.fillStyle = '#3F6A3A';
          c.beginPath(); c.ellipse(m0[0], yT + 0.01, m0[1], 0.03, 0, Math.PI, TAU); c.fill();
          c.fillStyle = 'rgba(160,220,120,.35)'; c.beginPath(); c.ellipse(m0[0] - 0.02, yT - 0.005, m0[1] * 0.6, 0.012, 0, 0, TAU); c.fill();
        });
        // a little twig with a leaf on the front
        c.strokeStyle = '#3A2212'; c.lineWidth = 0.022; c.beginPath(); c.moveTo(0.4, 0.1); c.quadraticCurveTo(0.45, 0.0, 0.52, -0.05); c.stroke();
        c.fillStyle = '#5E9A4A'; c.beginPath(); c.ellipse(0.55, -0.07, 0.045, 0.022, -0.6, 0, TAU); c.fill();
        // the cut end with its rings
        c.beginPath(); c.ellipse(x1, yc, 0.075, r, 0, 0, TAU);
        c.fillStyle = '#D6A468'; c.fill(); c.strokeStyle = '#1E1007'; c.lineWidth = 0.024; c.stroke();
        c.strokeStyle = 'rgba(140,90,40,.8)'; c.lineWidth = 0.009;
        for (var rg = 1; rg <= 3; rg++) { c.beginPath(); c.ellipse(x1 + 0.004, yc, 0.075 * rg / 4, r * rg / 4, 0, 0, TAU); c.stroke(); }
      }
      function drawKit(c) {
        var x = KIT[0], y = KIT[1];
        c.lineJoin = 'round';
        c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(x, y + 0.015, 0.17, 0.035, 0, 0, TAU); c.fill();
        c.beginPath(); c.ellipse(x, y, 0.16, 0.04, 0, 0, TAU);
        var pg = c.createLinearGradient(0, y - 0.04, 0, y + 0.04);
        pg.addColorStop(0, '#E9EEF8'); pg.addColorStop(1, '#9AA6BE');
        c.fillStyle = pg; c.fill(); c.strokeStyle = '#3C3A50'; c.lineWidth = 0.016; c.stroke();
        // two graham crackers on the plate
        for (var k = 0; k < 2; k++) {
          var by = y - 0.03 - k * 0.04, bx = x - 0.02 + k * 0.01;
          c.beginPath(); rrect(c, bx - 0.1, by - 0.02, 0.2, 0.04, 0.012);
          c.fillStyle = k ? '#EBB673' : '#D8964E'; c.fill(); c.strokeStyle = '#6A3814'; c.lineWidth = 0.012; c.stroke();
          c.fillStyle = 'rgba(120,62,20,.7)';
          for (var d = 0; d < 3; d++) { c.beginPath(); c.arc(bx - 0.06 + d * 0.06, by, 0.006, 0, TAU); c.fill(); }
        }
        // a chocolate bar leaning on them, half in its wrapper
        c.save(); c.translate(x + 0.11, y - 0.09); c.rotate(0.22);
        c.beginPath(); rrect(c, -0.045, -0.08, 0.09, 0.16, 0.012); c.fillStyle = '#5A2C14'; c.fill(); c.strokeStyle = '#2A1206'; c.lineWidth = 0.012; c.stroke();
        c.strokeStyle = 'rgba(30,10,4,.6)'; c.lineWidth = 0.007;
        c.beginPath(); c.moveTo(0, -0.08); c.lineTo(0, 0.0); c.moveTo(-0.045, -0.04); c.lineTo(0.045, -0.04); c.moveTo(-0.045, 0.0); c.lineTo(0.045, 0.0); c.stroke();
        c.beginPath(); rrect(c, -0.05, 0.0, 0.1, 0.085, 0.01); c.fillStyle = mixHex(primary, '#D8304A', 0.45); c.fill(); c.strokeStyle = '#2A1206'; c.stroke();
        c.fillStyle = accent; c.fillRect(-0.05, 0.03, 0.1, 0.022);
        c.restore();
      }

      function buildLayers() {
        var L = [back, mid, fireB, fore], i, x, k;
        for (i = 0; i < 4; i++) { L[i].width = cv.width; L[i].height = cv.height; }
        var b = back.getContext('2d'), m = mid.getContext('2d'), fb = fireB.getContext('2d'), fo = fore.getContext('2d');
        seed = 2024; Lx.bulbs.length = 0;
        var horPx = Lx.ly + Lx.hor * s;
        // ── sky (px) ──
        b.setTransform(DPR, 0, 0, DPR, 0, 0);
        b.save(); b.translate(Lx.cx, horPx); b.scale(W * 0.8, H * 0.55);
        var cg = b.createRadialGradient(0, 0, 0, 0, 0, 1);
        cg.addColorStop(0, hexA(accent, 0.2)); cg.addColorStop(0.4, hexA(primary, 0.09)); cg.addColorStop(1, hexA(primary, 0));
        b.fillStyle = cg; b.beginPath(); b.arc(0, 0, 1, 0, TAU); b.fill(); b.restore();
        b.save(); b.translate(W * 0.5, Lx.top + (horPx - Lx.top) * 0.35); b.rotate(-0.3);
        var mw = b.createLinearGradient(0, -H * 0.1, 0, H * 0.1);
        mw.addColorStop(0, hexA(glow, 0)); mw.addColorStop(0.5, hexA(glow, 0.07)); mw.addColorStop(1, hexA(glow, 0));
        b.fillStyle = mw; b.fillRect(-W, -H * 0.1, W * 2, H * 0.2);
        for (i = 0; i < 140; i++) {
          var ux = sr(-0.75, 0.75) * Math.max(W, H), uy = (srnd() + srnd() + srnd() - 1.5) * H * 0.06;
          b.fillStyle = 'rgba(255,255,255,' + sr(0.12, 0.5).toFixed(2) + ')';
          b.beginPath(); b.arc(ux, uy, sr(0.4, 1.1) * Math.max(0.8, unit), 0, TAU); b.fill();
        }
        b.restore();
        for (i = 0; i < 80; i++) {
          b.fillStyle = 'rgba(255,255,255,' + sr(0.15, 0.6).toFixed(2) + ')';
          b.beginPath(); b.arc(srnd() * W, srnd() * horPx, sr(0.4, 1.25), 0, TAU); b.fill();
        }
        // ── forest, ground, tent, the owl's pine (camp units) ──
        b.setTransform(DPR * s, 0, 0, DPR * s, DPR * Lx.cx, DPR * Lx.ly);
        var hor = Lx.hor, half = Lx.wu / 2 + 0.4, maxH = function (base) { return (base - Lx.topU - 0.06) / 0.99; };
        var farC = mixHex('#211C40', primary, 0.12), farR = hexA(glow, 0.22);
        for (x = -half; x < half; x += sr(0.2, 0.32)) {
          var bs = hor + sr(-0.02, 0.03), hh = sr(0.85, 1.45) * (Math.abs(x) < 1.3 ? 0.72 : 1);
          pine(b, x, bs, Math.min(hh, maxH(bs)), hh * 0.56, farC, farR, -0.025);
        }
        var nearC = '#130F26';
        for (x = -half; x < half; x += sr(0.32, 0.5)) {
          if (Math.abs(x) < 1.15) continue;
          var bn = hor + 0.1 + sr(0, 0.05), hn = sr(1.35, 2.0);
          pine(b, x, bn, Math.min(hn, maxH(bn)), hn * 0.58, nearC, 'rgba(255,150,80,.32)', x < 0 ? 0.03 : -0.03);
        }
        // ground: forest floor + the firelit clearing
        var gb = Lx.botU + 0.2;
        b.beginPath(); b.moveTo(-half - 1, gb);
        for (x = -half - 1; x <= half + 1; x += 0.1) b.lineTo(x, hor + 0.03 * Math.sin(x * 2.3 + 0.5) + 0.02 * Math.sin(x * 6.1));
        b.lineTo(half + 1, gb); b.closePath();
        var gg = b.createLinearGradient(0, hor, 0, gb);
        gg.addColorStop(0, mixHex('#1E2B22', primary, 0.08)); gg.addColorStop(0.4, '#151D17'); gg.addColorStop(1, '#0B0F0C');
        b.fillStyle = gg; b.fill();
        b.strokeStyle = hexA(glow, 0.18); b.lineWidth = 0.012; b.stroke();
        b.save(); b.translate(0, FIRE_Y - 0.05); b.scale(2.4, 0.8);
        var dg = b.createRadialGradient(0, 0, 0, 0, 0, 1);
        dg.addColorStop(0, 'rgba(96,64,38,.75)'); dg.addColorStop(0.55, 'rgba(70,48,30,.35)'); dg.addColorStop(1, 'rgba(60,40,25,0)');
        b.fillStyle = dg; b.beginPath(); b.arc(0, 0, 1, 0, TAU); b.fill(); b.restore();
        for (i = 0; i < 22; i++) {
          var tx0 = sr(-half, half), ty0 = sr(hor + 0.06, gb - 0.2);
          if (Math.abs(tx0) < 1.8 && ty0 > -0.1 && ty0 < 0.95) continue;
          tuft(b, tx0, ty0, sr(0.06, 0.12), '#1F3524', 'rgba(170,220,150,.22)');
        }
        for (x = -half; x < half; x += sr(0.18, 0.4)) tuft(b, x, hor + 0.04, sr(0.05, 0.09), '#1A2C20', 'rgba(150,200,140,.2)');
        // the tent
        drawTent(b, Lx.tentX, hor + 0.24, Lx.tk);
        // the owl's pine on the right, with a branch reaching in
        var pb = hor + 0.3, ph2 = Math.min(3.0, maxH(pb));
        b.fillStyle = '#1A1428'; b.fillRect(Lx.pineX - 0.07, pb - ph2 * 0.9, 0.14, ph2 * 0.9 + 0.02);
        pine(b, Lx.pineX, pb, ph2, 1.3, '#16122A', 'rgba(255,150,80,.28)', -0.035);
        var bx0 = Lx.pineX, by0 = Lx.owlY + 0.05, bx1 = Lx.owlX - 0.34;
        b.lineCap = 'round';
        b.strokeStyle = '#2A1C16'; b.lineWidth = 0.06;
        b.beginPath(); b.moveTo(bx0, by0 + 0.03); b.quadraticCurveTo((bx0 + bx1) / 2, by0 - 0.02, bx1, by0 - 0.04); b.stroke();
        b.strokeStyle = 'rgba(255,190,130,.3)'; b.lineWidth = 0.014;
        b.beginPath(); b.moveTo(bx0, by0); b.quadraticCurveTo((bx0 + bx1) / 2, by0 - 0.045, bx1, by0 - 0.06); b.stroke();
        b.strokeStyle = '#2A1C16'; b.lineWidth = 0.03;
        b.beginPath(); b.moveTo(bx1 + 0.12, by0 - 0.03); b.quadraticCurveTo(bx1 - 0.02, by0 - 0.12, bx1 - 0.1, by0 - 0.2); b.stroke();
        b.strokeStyle = '#25452E'; b.lineWidth = 0.016;
        for (k = 0; k < 14; k++) {
          var nx = bx1 - 0.08 + (k % 7) * 0.025, ny = by0 - 0.17 + Math.floor(k / 7) * 0.06 + (k % 7) * 0.008, na = -2.2 + (k % 7) * 0.35;
          b.beginPath(); b.moveTo(nx, ny); b.lineTo(nx + Math.cos(na) * 0.08, ny + Math.sin(na) * 0.08); b.stroke();
        }
        b.fillStyle = '#5A3A22'; b.beginPath(); b.ellipse(bx1 + 0.22, by0 + 0.06, 0.03, 0.05, 0.1, 0, TAU); b.fill();
        b.strokeStyle = '#2A1A0E'; b.lineWidth = 0.008;
        for (k = 0; k < 3; k++) { b.beginPath(); b.moveTo(bx1 + 0.19, by0 + 0.03 + k * 0.025); b.lineTo(bx1 + 0.25, by0 + 0.04 + k * 0.025); b.stroke(); }

        // ── mid: the log bench + the s'more kit ──
        m.setTransform(DPR * s, 0, 0, DPR * s, DPR * Lx.cx, DPR * Lx.ly);
        drawLog(m); drawKit(m);

        // ── fire, back half: stones + firewood + coals ──
        fb.setTransform(DPR * s, 0, 0, DPR * s, DPR * Lx.cx, DPR * Lx.ly);
        var ST = [];
        seed = 99;
        for (k = 0; k < 12; k++) {
          var a = k / 12 * TAU + 0.13, sx0 = Math.cos(a) * 0.56, sy0 = FIRE_Y + Math.sin(a) * 0.14;
          ST.push({ x: sx0, y: sy0, w: sr(0.085, 0.11) * (Math.sin(a) > 0 ? 1.15 : 0.9), h: sr(0.06, 0.08) * (Math.sin(a) > 0 ? 1.1 : 0.85), back: Math.sin(a) < 0.05, a: a });
        }
        ST.sort(function (p, q) { return p.y - q.y; });
        for (k = 0; k < ST.length; k++) if (ST[k].back) stone(fb, ST[k].x, ST[k].y, ST[k].w, ST[k].h, 0.35);
        fb.fillStyle = 'rgba(255,120,40,.5)'; fb.beginPath(); fb.ellipse(0, FIRE_Y + 0.02, 0.4, 0.09, 0, 0, TAU); fb.fill();
        fb.lineCap = 'round';
        [[-0.36, 0.7, 0.3, 0.5, 0.07], [0.36, 0.7, -0.28, 0.5, 0.07], [-0.05, 0.72, 0.06, 0.45, 0.06]].forEach(function (w0) {
          fb.strokeStyle = '#2A170B'; fb.lineWidth = w0[4] * 2 + 0.03; fb.beginPath(); fb.moveTo(w0[0], w0[1]); fb.lineTo(w0[2], w0[3]); fb.stroke();
          fb.strokeStyle = '#6A4224'; fb.lineWidth = w0[4] * 2; fb.stroke();
          fb.strokeStyle = 'rgba(255,140,60,.6)'; fb.lineWidth = w0[4] * 0.6;
          fb.beginPath(); fb.moveTo(lerp(w0[0], w0[2], 0.45), lerp(w0[1], w0[3], 0.45) - 0.02); fb.lineTo(w0[2], w0[3] - 0.02); fb.stroke();
          fb.fillStyle = '#E8C08A'; fb.beginPath(); fb.ellipse(w0[0], w0[1], w0[4] * 0.6, w0[4], 0, 0, TAU); fb.fill();
          fb.strokeStyle = '#2A170B'; fb.lineWidth = 0.014; fb.stroke();
        });
        // ── fore: the front stones + grass in the corners ──
        fo.setTransform(DPR * s, 0, 0, DPR * s, DPR * Lx.cx, DPR * Lx.ly);
        for (k = 0; k < ST.length; k++) if (!ST[k].back) stone(fo, ST[k].x, ST[k].y, ST[k].w, ST[k].h, 0.45);
        seed = 7;
        for (i = 0; i < 10; i++) {
          var fx0 = (i % 2 ? 1 : -1) * sr(Lx.wu / 2 - 0.7, Lx.wu / 2 + 0.05), fy0 = Lx.botU - sr(0.02, 0.25);
          tuft(fo, fx0, fy0, sr(0.12, 0.2), '#1C3022', 'rgba(255,190,120,.2)');
        }
      }

      function fit() {
        W = root.clientWidth || window.innerWidth || 342;
        H = root.clientHeight || window.innerHeight || 455;
        DPR = Math.min(window.devicePixelRatio || 1, 2);
        cv.width = Math.max(1, Math.round(W * DPR));
        cv.height = Math.max(1, Math.round(H * DPR));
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
      var spr = mkGlow('rgba(255,255,236,1)', 'rgba(255,234,165,.8)', 'rgba(255,208,115,.24)', 'rgba(255,208,115,0)');
      var fireG = mkGlow('rgba(255,236,170,1)', 'rgba(255,176,80,.7)', 'rgba(255,110,40,.22)', 'rgba(255,90,30,0)');
      var emb = mkGlow('rgba(255,250,220,1)', 'rgba(255,196,96,.85)', 'rgba(255,120,40,.28)', 'rgba(255,100,30,0)');
      var fly = mkGlow('rgba(250,255,220,1)', 'rgba(220,255,130,.75)', 'rgba(170,240,90,.2)', 'rgba(170,240,90,0)');
      var pinkG = mkGlow('rgba(255,250,252,1)', hexA(mixHex(pink, '#FFFFFF', 0.5), 0.8), hexA(pink, 0.26), hexA(pink, 0));
      var bulbG = BULB.map(function (c) { return mkGlow('rgba(255,255,255,1)', hexA(mixHex(c, '#FFFFFF', 0.4), 0.8), hexA(c, 0.25), hexA(c, 0)); });

      fit();
      window.addEventListener('resize', fit);

      // ─── particles ───
      var twk = [];
      for (var ti = 0; ti < 30; ti++)
        twk.push({ x: Math.random(), y: Math.random(), tw: rnd(0, TAU), rate: rnd(2, 4.5), size: rnd(0.8, 1.6), col: ti % 3 === 0 ? glow : ti % 4 === 0 ? accent : '#FFFFFF' });
      var sparks = [];
      for (var si = 0; si < 26; si++)
        sparks.push({ per: rnd(0.9, 1.6), off: Math.random(), x0: rnd(-0.14, 0.14), rise: rnd(0.75, 1.3), amp: rnd(0.05, 0.14), ph: rnd(0, TAU), drift: rnd(-0.18, 0.18), sz: rnd(0.012, 0.022) });
      var licks = [];
      for (var li = 0; li < 4; li++) licks.push({ per: rnd(0.45, 0.7), off: li / 4, x0: rnd(-0.12, 0.12), ph: rnd(0, TAU) });
      // the twelve sparks that become the heart's stars
      var hs = [], order = [6, 3, 9, 0, 5, 7, 2, 10, 4, 8, 1, 11];
      for (var hi = 0; hi < 12; hi++) {
        var kk = order[hi];
        hs.push({ k: kk, l0: T.rise[0] + (T.rise[1] - T.rise[0]) * 0.55 * hi / 11, x0: rnd(-0.1, 0.1), wob: rnd(0, TAU),
                  col: ['#FFFFFF', '#FFE9A8', accent, '#FFF6D8', glow, '#FFD9A0'][hi % 6], tw: rnd(0, TAU), rate: rnd(3, 6) });
      }
      var flies = [];
      if (isSuper) for (var fi = 0; fi < 20; fi++)
        flies.push({ rx: rnd(1.1, 1.6), ry: rnd(0.3, 0.62), cy: rnd(-0.95, -0.45), w: rnd(0.6, 1.1) * (fi % 2 ? 1 : -1), ph: rnd(0, TAU),
                     sx: rnd(-1.6, 1.6), sy: rnd(0.3, 0.7), dl: rnd(0, 0.35), bl: rnd(2, 4), r: rnd(0.8, 1.3) });
      var swirl = [];
      if (isSuper) for (var wi = 0; wi < 60; wi++)
        swirl.push({ k: (wi * 23) % 60, l0: wi / 60 * 0.45, ph: rnd(0, TAU), rad: rnd(0.25, 0.45), col: [accent, '#FFFFFF', pink, '#FFD27D'][wi % 4] });
      var notes = [];
      if (isSuper) for (var ni = 0; ni < 6; ni++)
        notes.push({ h: ni < 3 ? 0 : 1, dl: (ni % 3) * 90, dx: -0.15 - (ni % 3) * 0.12 + rnd(-0.03, 0.03), ph: rnd(0, TAU), col: [accent, pink, glow][ni % 3], r: rnd(0.035, 0.045) });
      var crumbs = [];
      function addCrumbs(n, at, x, y, spread) {
        for (var i = 0; i < n; i++) crumbs.push({ at: at, x: x, y: y, vx: rnd(-spread, spread), vy: rnd(-0.45, -0.1), sz: rnd(0.008, 0.016), rot: rnd(0, TAU) });
      }
      addCrumbs(6, ms(T.brk), P_S[0], P_S[1], 0.35);
      addCrumbs(5, ms(lerp(T.bite[0], T.bite[1], 0.5)), -0.72, -0.76, 0.3);
      addCrumbs(5, ms(lerp(T.bite[0], T.bite[1], 0.5)), 0.72, -0.76, 0.3);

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
      function pset() { ctx.setTransform(DPR, 0, 0, DPR, 0, 0); }
      function gset() { ctx.setTransform(DPR * s, 0, 0, DPR * s, DPR * Lx.cx, DPR * Lx.ly); }
      function glowDot(img, x, y, r, a) {
        if (a <= 0 || r <= 0) return;
        ctx.globalAlpha = a > 1 ? 1 : a;
        ctx.drawImage(img, x - r, y - r, r * 2, r * 2);
        ctx.globalAlpha = 1;
      }
      function circ(x, y, r) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); }
      function ell(x, y, rx, ry, rot) { ctx.moveTo(x + rx * Math.cos(rot), y + rx * Math.sin(rot)); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); }
      function capsule(ax, ay, ar, bx, by, br) {
        var dx = bx - ax, dy = by - ay, d = Math.sqrt(dx * dx + dy * dy) || 1e-6, nx = -dy / d, ny = dx / d;
        ctx.moveTo(ax - nx * ar, ay - ny * ar); ctx.lineTo(bx - nx * br, by - ny * br);
        ctx.lineTo(bx + nx * br, by + ny * br); ctx.lineTo(ax + nx * ar, ay + ny * ar); ctx.closePath();
        circ(ax, ay, ar); circ(bx, by, br);
      }

      // ─── the fire ───
      var FLAYERS = [
        { c0: '#D8381A', c1: '#FF7426', c2: '#FFA63A', h: 0.86, tong: [[0, 0.2, 1], [-0.15, 0.13, 0.72], [0.16, 0.13, 0.78], [-0.27, 0.08, 0.45], [0.27, 0.08, 0.5], [0.06, 0.11, 0.9]] },
        { c0: '#FF7A1C', c1: '#FFA628', c2: '#FFD04A', h: 0.64, tong: [[0, 0.16, 1], [-0.12, 0.1, 0.72], [0.13, 0.1, 0.76], [-0.03, 0.09, 0.88]] },
        { c0: '#FFC23A', c1: '#FFE170', c2: '#FFF4B8', h: 0.42, tong: [[0, 0.12, 1], [-0.07, 0.07, 0.72], [0.08, 0.07, 0.76]] },
        { c0: '#FFF3C8', c1: '#FFFBEA', c2: '#FFFFFF', h: 0.21, tong: [[0, 0.07, 1]] }
      ];
      FLAYERS.forEach(function (L) { L.ph = L.tong.map(function () { return [rnd(0, TAU), rnd(0, TAU), rnd(0, TAU), rnd(0.8, 1.25)]; }); });
      function tongue(x, y, w, h, sway) {
        ctx.moveTo(x - w, y);
        ctx.bezierCurveTo(x - w * 1.15, y - h * 0.42, x - w * 0.25 + sway * 0.4, y - h * 0.68, x + sway, y - h);
        ctx.bezierCurveTo(x + w * 0.25 + sway * 0.4, y - h * 0.68, x + w * 1.15, y - h * 0.42, x + w, y);
        ctx.quadraticCurveTo(x, y + w * 0.7, x - w, y);
        ctx.closePath();
      }
      function drawFlames(t, fl, boost) {
        var by = FIRE_Y - 0.03;
        for (var li = 0; li < FLAYERS.length; li++) {
          var L = FLAYERS[li], H0 = L.h * (0.88 + 0.14 * fl) * boost;
          var g = ctx.createLinearGradient(0, by, 0, by - H0);
          g.addColorStop(0, L.c0); g.addColorStop(0.45, L.c1); g.addColorStop(1, L.c2);
          ctx.fillStyle = g; ctx.beginPath();
          for (var j = 0; j < L.tong.length; j++) {
            var q = L.tong[j], P = L.ph[j], sp = P[3];
            var hh = H0 * q[2] * (1 + 0.13 * Math.sin(t * 0.011 * sp + P[0]) + 0.07 * Math.sin(t * 0.027 * sp + P[1]));
            var sway = (0.07 * Math.sin(t * 0.0075 * sp + P[2]) + 0.035 * Math.sin(t * 0.019 * sp + P[0])) * hh;
            tongue(q[0] * (1 + 0.06 * Math.sin(t * 0.005 + P[1])), by, q[1], hh, sway);
          }
          ctx.fill();
        }
        // little licks of flame that break off and float up
        for (var k = 0; k < licks.length; k++) {
          var Lk = licks[k], q2 = ((t / 1000) / Lk.per + Lk.off) % 1;
          var ly = by - 0.86 * boost * (0.62 + 0.5 * q2), lx = Lk.x0 + 0.05 * Math.sin(q2 * 6 + Lk.ph), lw = 0.05 * (1 - q2);
          if (lw <= 0.004) continue;
          ctx.globalAlpha = 0.9 * (1 - q2);
          ctx.fillStyle = q2 < 0.4 ? '#FFB43A' : '#FF8A2A';
          ctx.beginPath(); tongue(lx, ly, lw, lw * 3.2, 0); ctx.fill();
          ctx.globalAlpha = 1;
        }
      }

      // ─── the s'more pieces ───
      function biscuit(cx, cy, w, h) {
        ctx.beginPath(); rrect(ctx, cx - w / 2, cy - h / 2, w, h, h * 0.32);
        var g = ctx.createLinearGradient(0, cy - h / 2, 0, cy + h / 2);
        g.addColorStop(0, '#F0BE7A'); g.addColorStop(1, '#C9853F');
        ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = '#6A3814'; ctx.lineWidth = 0.016; ctx.stroke();
        ctx.fillStyle = 'rgba(120,60,20,.75)';
        for (var k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(cx - w * 0.36 + k * w * 0.24, cy - h * 0.02, 0.0075, 0, TAU); ctx.fill(); }
        ctx.fillStyle = 'rgba(255,245,215,.5)'; ctx.beginPath(); ctx.ellipse(cx - w * 0.15, cy - h * 0.3, w * 0.28, h * 0.1, 0, 0, TAU); ctx.fill();
      }
      function chocolate(cx, cy, w, h, drip) {
        ctx.beginPath(); rrect(ctx, cx - w / 2, cy - h / 2, w, h, h * 0.3);
        if (drip > 0) {
          [[-0.08, 1], [0.035, 0.7], [0.1, 0.5]].forEach(function (d) {
            var dx = cx + d[0] * w / 0.28, dl = (0.025 + 0.055 * drip) * d[1];
            ctx.moveTo(dx - 0.018, cy + h / 2 - 0.004);
            ctx.quadraticCurveTo(dx - 0.016, cy + h / 2 + dl * 0.7, dx, cy + h / 2 + dl);
            ctx.quadraticCurveTo(dx + 0.016, cy + h / 2 + dl * 0.7, dx + 0.018, cy + h / 2 - 0.004);
            ctx.closePath();
          });
        }
        var g = ctx.createLinearGradient(0, cy - h / 2, 0, cy + h / 2);
        g.addColorStop(0, '#7A3E1C'); g.addColorStop(1, '#3E1A0A');
        ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = '#260E04'; ctx.lineWidth = 0.012; ctx.stroke();
        ctx.fillStyle = 'rgba(255,220,190,.35)'; ctx.beginPath(); ctx.ellipse(cx - w * 0.2, cy - h * 0.2, w * 0.18, h * 0.15, 0, 0, TAU); ctx.fill();
      }
      function marshCols(toast) {
        return [mixHex('#FFFFFF', '#FFD991', toast), mixHex('#EEE6E2', '#E7A04C', toast), mixHex('#B3A39C', '#8E5220', toast)];
      }
      function marshLayer(cx, cy, w, h, toast) {
        var cols = marshCols(toast);
        ctx.beginPath(); rrect(ctx, cx - w / 2, cy - h / 2, w, h, Math.min(w, h) * 0.48);
        var g = ctx.createLinearGradient(0, cy - h / 2, 0, cy + h / 2);
        g.addColorStop(0, cols[0]); g.addColorStop(1, cols[1]);
        ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = cols[2]; ctx.lineWidth = 0.016; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(cx - w * 0.2, cy - h * 0.18, w * 0.2, h * 0.16, 0, 0, TAU); ctx.fill();
      }
      function marshmallow(x, y, ang, puff, toast, sqx, sqy) {
        var w = 0.085 * puff * sqx, h = 0.075 * puff * sqy, r = Math.min(w, h) * 0.75;
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
        var cols = marshCols(toast);
        ctx.beginPath(); rrect(ctx, -w, -h, 2 * w, 2 * h, r);
        var g = ctx.createLinearGradient(0, -h, 0, h); g.addColorStop(0, cols[0]); g.addColorStop(1, cols[1]);
        ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = cols[2]; ctx.lineWidth = 0.018; ctx.stroke();
        if (toast > 0.25) {
          ctx.save(); ctx.clip();
          ctx.fillStyle = 'rgba(176,96,34,' + (0.5 * (toast - 0.25)).toFixed(3) + ')';
          ctx.beginPath(); ell(-w * 0.5, h * 0.55, w * 0.45, h * 0.3, 0.2); ell(w * 0.45, h * 0.4, w * 0.35, h * 0.35, -0.3); ell(w * 0.1, -h * 0.75, w * 0.4, h * 0.2, 0); ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.ellipse(-w * 0.35, -h * 0.45, w * 0.35, h * 0.18, 0, 0, TAU); ctx.fill();
        ctx.restore();
      }
      var JAG = [[0.004, -0.2], [0.012, -0.09], [-0.012, -0.045], [0.014, 0.0], [-0.008, 0.045], [0.01, 0.09], [0.0, 0.2]];
      // a s'more: part 0 = whole, -1 = left half, +1 = right half; (x,y) = the piece's centre
      function smore(x, y, rot, part, sq, toast, drip, bite, sc) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
        if (part) ctx.translate(-part * SW / 4, 0);
        var mh = Math.max(0.055, lerp(0.15 * PUFF, 0.078, sq)), mw = lerp(0.22, 0.47, Math.min(1.1, sq));
        var yTop = -(mh / 2 + CH + BH / 2) + 0.006, yCh = -(mh / 2 + CH / 2) + 0.004, yBot = mh / 2 + BH / 2 - 0.004;
        var i;
        if (part) {
          ctx.beginPath(); ctx.moveTo(part * 0.4, -0.3);
          for (i = 0; i < JAG.length; i++) ctx.lineTo(JAG[i][0], JAG[i][1]);
          ctx.lineTo(part * 0.4, 0.3); ctx.closePath(); ctx.clip();
        }
        if (bite > 0) {               // a scalloped bite out of the outer edge (three little tooth-bumps)
          var sd = part || -1, bxe = sd * SW / 2, by0 = yTop - BH / 2 - 0.02, by1 = mh * 0.3, seg = (by1 - by0) / 3, dep = 0.085 * bite;
          ctx.beginPath(); ctx.rect(-0.4, -0.4, 0.8, 0.8);
          ctx.moveTo(bxe + sd * 0.05, by0); ctx.lineTo(bxe, by0);
          for (i = 0; i < 3; i++) ctx.ellipse(bxe, by0 + (i + 0.5) * seg, dep * (i === 1 ? 1.1 : 0.9), seg / 2, 0, -Math.PI / 2, Math.PI / 2, sd > 0);
          ctx.lineTo(bxe + sd * 0.05, by1); ctx.closePath();
          ctx.clip('evenodd');
        }
        biscuit(0, yBot, SW, BH);
        marshLayer(0, 0, mw, mh, toast);
        chocolate(0, yCh, SW * 0.86, CH, drip);
        biscuit(0, yTop, SW, BH);
        ctx.restore();
      }
      function smoreYs(sq) {
        var mh = Math.max(0.055, lerp(0.15 * PUFF, 0.078, sq));
        return [-(mh / 2 + CH + BH / 2) + 0.006, -(mh / 2 + CH / 2) + 0.004, mh / 2 + BH / 2 - 0.004];
      }
      function stick(h, m, a) {
        var dx = m[0] - h[0], dy = m[1] - h[1], d = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / d, uy = dy / d;
        var ex = m[0] + ux * 0.07, ey = m[1] + uy * 0.07;
        ctx.globalAlpha = a;
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#2A160A'; ctx.lineWidth = 0.05;
        ctx.beginPath(); ctx.moveTo(h[0], h[1]); ctx.lineTo(ex, ey);
        var tx = lerp(h[0], m[0], 0.42), ty = lerp(h[1], m[1], 0.42);
        ctx.moveTo(tx, ty); ctx.lineTo(tx - uy * 0.07 + ux * 0.04, ty + ux * 0.07 + uy * 0.04); ctx.stroke();
        ctx.strokeStyle = '#94623A'; ctx.lineWidth = 0.025; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,214,160,.55)'; ctx.lineWidth = 0.008;
        ctx.beginPath(); ctx.moveTo(h[0] - uy * 0.006, h[1] + ux * 0.006 - 0.004); ctx.lineTo(ex - uy * 0.006, ey + ux * 0.006 - 0.004); ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // ─── the friends ───
      function bodyP() { ell(0, -0.3, 0.335, 0.335, 0); ell(0, -0.47, 0.25, 0.22, 0); }
      function foxHeadPath(hx, hy) {
        var P = FOX_HEAD, i;
        ctx.moveTo(hx, hy - 0.31);
        for (i = 0; i < P.length; i++) ctx.quadraticCurveTo(hx + P[i][0], hy + P[i][1], hx + P[i][2], hy + P[i][3]);
        for (i = P.length - 1; i >= 0; i--) {
          var ex = i ? P[i - 1][2] : 0, ey = i ? P[i - 1][3] : -0.31;
          ctx.quadraticCurveTo(hx - P[i][0], hy + P[i][1], hx - ex, hy + ey);
        }
        ctx.closePath();
      }
      function headPath(D, hx, hy) {
        if (D.kind) foxHeadPath(hx, hy); else ell(hx, hy, 0.385, 0.335, 0);
        if (D.puff > 0.02) {
          var pr = 0.135 * D.puff, cx0 = D.turn * 0.035;
          circ(hx - 0.27 + cx0, hy + 0.13, pr); circ(hx + 0.27 + cx0, hy + 0.13, pr);
        }
      }
      function eye(ex, ey, rx, ry, E, C, lashSide) {
        ctx.lineCap = 'round';
        if (E.happy) {
          ctx.strokeStyle = C.line; ctx.lineWidth = 0.034;
          ctx.beginPath(); ctx.arc(ex, ey + ry * 0.45, rx * 0.95, Math.PI + 0.45, TAU - 0.45); ctx.stroke();
          return;
        }
        var o = E.open;
        if (o < 0.15) {
          ctx.strokeStyle = C.line; ctx.lineWidth = 0.03;
          ctx.beginPath(); ctx.arc(ex, ey - ry * 0.3, rx * 0.95, 0.45, Math.PI - 0.45); ctx.stroke();
          return;
        }
        var ryo = ry * o, cy = ey + ry * (1 - o) * 0.45;
        ctx.save();
        ctx.beginPath(); ctx.ellipse(ex, cy, rx, ryo, 0, 0, TAU);
        ctx.fillStyle = '#FFFDF8'; ctx.fill(); ctx.clip();
        var ir = ry * 0.84 * (E.big || 1), ix = ex + E.lx * rx * 0.28, iy = ey + 0.006 + E.ly * ry * 0.2;
        var ig = ctx.createRadialGradient(ix, iy + ir * 0.45, ir * 0.05, ix, iy, ir);
        ig.addColorStop(0, C.iris1); ig.addColorStop(0.55, C.iris2); ig.addColorStop(1, C.iris0);
        ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(ix, iy, ir, 0, TAU); ctx.fill();
        ctx.fillStyle = '#0D0401'; ctx.beginPath(); ctx.arc(ix, iy + ir * 0.05, ir * 0.5, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,160,70,.8)'; ctx.beginPath(); ctx.ellipse(ix, iy + ir * 0.64, ir * 0.48, ir * 0.18, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(ix - ir * 0.32, iy - ir * 0.36, ir * 0.38, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(ix + ir * 0.38, iy + ir * 0.24, ir * 0.15, 0, TAU); ctx.fill();
        sparkPath(ctx, ix + ir * 0.42, iy - ir * 0.5, ir * 0.24); ctx.fill();
        ctx.fillStyle = 'rgba(60,25,10,.22)'; ctx.beginPath(); ctx.ellipse(ex, cy - ryo, rx * 1.1, ryo * 0.45, 0, 0, TAU); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = C.line; ctx.lineWidth = 0.032;
        ctx.beginPath(); ctx.ellipse(ex, cy, rx, ryo, 0, Math.PI * 1.04, Math.PI * 1.96); ctx.stroke();
        if (lashSide) {
          ctx.lineWidth = 0.018;
          for (var i = 0; i < 2; i++) {
            var la = lashSide < 0 ? Math.PI + 0.22 + i * 0.36 : TAU - 0.22 - i * 0.36;
            var lx0 = ex + Math.cos(la) * rx, ly0 = cy + Math.sin(la) * ryo;
            ctx.beginPath(); ctx.moveTo(lx0, ly0); ctx.lineTo(lx0 + lashSide * 0.04, ly0 - 0.03 + i * 0.008); ctx.stroke();
          }
        }
      }
      function mouth(mx, my, M, C, k) {
        ctx.strokeStyle = C.line; ctx.lineWidth = 0.022; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        if (M.open > 0.05) {
          var w = 0.075 * k, h = 0.065 * M.open * k;
          ctx.beginPath(); ctx.moveTo(mx - w, my + 0.018);
          ctx.quadraticCurveTo(mx, my + 0.018 + h * 2.2, mx + w, my + 0.018);
          ctx.quadraticCurveTo(mx, my + 0.032, mx - w, my + 0.018); ctx.closePath();
          ctx.fillStyle = '#5E1A14'; ctx.fill();
          ctx.save(); ctx.clip(); ctx.fillStyle = '#FF8A95'; ctx.beginPath(); ctx.ellipse(mx, my + 0.02 + h * 1.5, w * 0.6, h * 0.7, 0, 0, TAU); ctx.fill(); ctx.restore();
          ctx.stroke();
        } else if (M.munch > 0) {
          var cw = Math.sin(M.chew) * 0.012;
          ctx.beginPath(); ctx.moveTo(mx - 0.045 + cw, my + 0.026);
          ctx.quadraticCurveTo(mx - 0.022 + cw, my + 0.046, mx + cw, my + 0.03);
          ctx.quadraticCurveTo(mx + 0.022 + cw, my + 0.046, mx + 0.045 + cw, my + 0.024); ctx.stroke();
        } else {
          var sm = M.smile * 0.014;
          ctx.beginPath(); ctx.moveTo(mx, my - 0.004); ctx.lineTo(mx, my + 0.024);
          ctx.moveTo(mx - 0.055 * k, my + 0.016); ctx.quadraticCurveTo(mx - 0.028 * k, my + 0.048 + sm, mx, my + 0.024);
          ctx.quadraticCurveTo(mx + 0.028 * k, my + 0.048 + sm, mx + 0.055 * k, my + 0.016); ctx.stroke();
        }
      }
      function foxTail(D, C) {
        ctx.save(); ctx.translate(0.2, -0.08); ctx.rotate(D.tail);
        var N = 16, P = [], i;
        for (i = 0; i <= N; i++) {
          var u = i / N, m = 1 - u;
          var x = 3 * m * m * u * 0.5 + 3 * m * u * u * 0.66 + u * u * u * 0.4;
          var y = 3 * m * m * u * 0.06 + 3 * m * u * u * -0.36 + u * u * u * -0.64;
          P.push([x, y, 0.06 + 0.12 * Math.sin(Math.PI * Math.pow(u, 0.75)) + 0.02 * u]);
        }
        ctx.fillStyle = C.line; ctx.beginPath();
        for (i = 0; i <= N; i++) circ(P[i][0], P[i][1], P[i][2] + 0.026);
        ctx.fill();
        var tg = ctx.createLinearGradient(0, 0, 0.5, -0.6);
        tg.addColorStop(0, C.shade); tg.addColorStop(0.5, C.coat); tg.addColorStop(1, C.light);
        ctx.fillStyle = tg; ctx.beginPath();
        for (i = 0; i <= N; i++) circ(P[i][0], P[i][1], P[i][2]);
        ctx.fill();
        ctx.save(); ctx.clip();
        ctx.fillStyle = C.white; ctx.beginPath();
        for (i = 12; i <= N; i++) circ(P[i][0] + 0.01, P[i][1] - 0.01, P[i][2] * 1.15);
        ctx.fill();
        ctx.strokeStyle = hexA(C.shade, 0.5); ctx.lineWidth = 0.014;
        for (i = 3; i < 11; i += 3) { ctx.beginPath(); ctx.arc(P[i][0] - 0.03, P[i][1] + 0.02, P[i][2] * 0.6, -0.3, 1.2); ctx.stroke(); }
        ctx.restore();
        ctx.restore();
      }
      function foxEar(hx, hy, side, ang, C) {
        ctx.save(); ctx.translate(hx + side * 0.2, hy - 0.17); ctx.rotate(side * ang); ctx.scale(side, 1);
        ctx.beginPath(); ctx.moveTo(-0.13, 0.04);
        ctx.quadraticCurveTo(-0.07, -0.2, 0.1, -0.37); ctx.quadraticCurveTo(0.15, -0.4, 0.16, -0.34);
        ctx.quadraticCurveTo(0.19, -0.12, 0.14, 0.07); ctx.closePath();
        ctx.strokeStyle = C.line; ctx.lineWidth = 0.05; ctx.stroke();
        ctx.fillStyle = C.coat; ctx.fill();
        ctx.save(); ctx.clip();
        ctx.fillStyle = C.tip; ctx.beginPath(); ctx.moveTo(-0.2, -0.24); ctx.quadraticCurveTo(0.05, -0.2, 0.25, -0.3); ctx.lineTo(0.25, -0.5); ctx.lineTo(-0.2, -0.5); ctx.closePath(); ctx.fill();
        ctx.restore();
        ctx.beginPath(); ctx.moveTo(-0.06, 0.03); ctx.quadraticCurveTo(-0.02, -0.14, 0.1, -0.25); ctx.quadraticCurveTo(0.13, -0.1, 0.09, 0.05); ctx.closePath();
        ctx.fillStyle = C.earIn; ctx.fill();
        ctx.restore();
      }
      function bearEar(hx, hy, side, ang, C) {
        var ex = hx + side * 0.27 + Math.sin(ang) * 0.03 * side, ey = hy - 0.25 - Math.abs(ang) * 0.02;
        ctx.beginPath(); circ(ex, ey, 0.125);
        ctx.strokeStyle = C.line; ctx.lineWidth = 0.05; ctx.stroke();
        ctx.fillStyle = C.coat; ctx.fill();
        ctx.fillStyle = C.earIn; ctx.beginPath(); circ(ex - side * 0.012, ey + 0.012, 0.07); ctx.fill();
      }
      // fire light on a critter, in its local frame
      function fireLight(D, pathFn, fl) {
        var dx = -D.x, dy = 0.15 - D.bob, c = Math.cos(D.lean), sn = Math.sin(D.lean);
        var lx = dx * c + dy * sn, ly = -dx * sn + dy * c;
        ctx.save(); ctx.beginPath(); pathFn(); ctx.clip();
        var g = ctx.createRadialGradient(lx, ly, 0.05, lx, ly, 1.3);
        g.addColorStop(0, 'rgba(255,170,80,' + (0.5 * fl).toFixed(3) + ')'); g.addColorStop(0.5, 'rgba(255,140,60,' + (0.16 * fl).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,140,60,0)');
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = g; ctx.fillRect(-0.7, -1.5, 1.4, 1.75);
        ctx.globalCompositeOperation = 'source-over';
        ctx.restore();
      }
      function drawCritter(D, fl) {
        var fox = D.kind === 1, C = fox ? FOXC : BEAR, tu = D.turn, tx = tu * 0.075, LW = 0.052;
        var hx = tu * 0.025, hy = -0.92 + D.hb, i;
        ctx.save();
        ctx.translate(D.x, D.bob); ctx.rotate(D.lean);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        ctx.fillStyle = 'rgba(20,8,2,.35)'; ctx.beginPath(); ell(0, 0.0, 0.36, 0.05, 0); ctx.fill();
        if (fox) foxTail(D, C);
        // body
        ctx.beginPath(); bodyP(); ctx.strokeStyle = C.line; ctx.lineWidth = LW; ctx.stroke();
        var bg = ctx.createRadialGradient(-0.1, -0.5, 0.04, 0, -0.32, 0.46);
        bg.addColorStop(0, C.light); bg.addColorStop(0.5, C.coat); bg.addColorStop(1, C.shade);
        ctx.fillStyle = bg; ctx.fill();
        if (fox) {
          ctx.beginPath(); ctx.moveTo(-0.15, -0.62); ctx.quadraticCurveTo(-0.2, -0.3, 0, -0.1); ctx.quadraticCurveTo(0.2, -0.3, 0.15, -0.62); ctx.closePath();
          var wg = ctx.createLinearGradient(0, -0.62, 0, -0.1); wg.addColorStop(0, C.white); wg.addColorStop(1, C.whiteSh);
          ctx.fillStyle = wg; ctx.fill();
        } else {
          ctx.beginPath(); ell(0, -0.25, 0.2, 0.2, 0);
          var tg = ctx.createRadialGradient(-0.04, -0.3, 0.02, 0, -0.25, 0.22); tg.addColorStop(0, '#F6DDB0'); tg.addColorStop(1, C.belly);
          ctx.fillStyle = tg; ctx.fill();
        }
        fireLight(D, bodyP, fl);
        // head (tilts about the neck)
        ctx.save(); ctx.translate(0, -0.62); ctx.rotate(D.tilt); ctx.translate(0, 0.62);
        if (fox) { foxEar(hx, hy, -1, D.earA, C); foxEar(hx, hy, 1, D.earA * 0.8, C); }
        else { bearEar(hx, hy, -1, D.earA, C); bearEar(hx, hy, 1, D.earA * 0.8, C); }
        ctx.beginPath(); headPath(D, hx, hy);
        ctx.strokeStyle = C.line; ctx.lineWidth = LW; ctx.stroke();
        var hg = ctx.createRadialGradient(hx - 0.1, hy - 0.16, 0.04, hx, hy, 0.46);
        hg.addColorStop(0, C.light); hg.addColorStop(0.55, C.coat); hg.addColorStop(1, C.shade);
        ctx.fillStyle = hg; ctx.fill();
        ctx.save(); ctx.beginPath(); headPath(D, hx, hy); ctx.clip();
        if (fox) {
          ctx.beginPath(); ell(hx - 0.19 + tx, hy + 0.16, 0.25, 0.15, 0); ell(hx + 0.19 + tx, hy + 0.16, 0.25, 0.15, 0);
          if (D.puff > 0.02) { circ(hx - 0.27 + tu * 0.035, hy + 0.13, 0.135 * D.puff); circ(hx + 0.27 + tu * 0.035, hy + 0.13, 0.135 * D.puff); }
          var fg = ctx.createLinearGradient(0, hy, 0, hy + 0.32); fg.addColorStop(0, C.white); fg.addColorStop(1, C.whiteSh);
          ctx.fillStyle = fg; ctx.fill();
        } else {
          ctx.beginPath(); ell(hx + tx * 1.1, hy + 0.135, 0.165, 0.118, 0);
          var mg = ctx.createRadialGradient(hx + tx * 1.1 - 0.03, hy + 0.1, 0.02, hx + tx * 1.1, hy + 0.135, 0.17);
          mg.addColorStop(0, C.muzzle); mg.addColorStop(0.8, C.muzzle); mg.addColorStop(1, C.muzzleSh);
          ctx.fillStyle = mg; ctx.fill();
        }
        ctx.restore();
        fireLight(D, function () { headPath(D, hx, hy); }, fl * 0.85);
        ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.beginPath(); ell(hx - 0.12, hy - 0.2, 0.11, 0.045, -0.35); ctx.fill();
        // face
        var eyY = hy + (fox ? -0.06 : -0.04), eyX = 0.152, near = tu < 0 ? 1 : -1;
        for (var sd = -1; sd <= 1; sd += 2) {
          var far = sd === (tu > 0 ? 1 : -1), k = far ? 0.9 : 1;
          eye(hx + sd * eyX * (far ? 0.9 : 1) + tx, eyY, 0.074 * k, 0.09 * k, D.E, C, fox ? sd : 0);
        }
        var bl = 0.5 + 0.5 * D.puff;
        ctx.fillStyle = C.blush;
        ctx.beginPath(); ell(hx - 0.25 - 0.03 * D.puff + tx * 0.6, hy + 0.08, 0.068, 0.04 * (1 + 0.3 * D.puff), 0); ell(hx + 0.25 + 0.03 * D.puff + tx * 0.6, hy + 0.08, 0.068, 0.04 * (1 + 0.3 * D.puff), 0);
        ctx.globalAlpha = bl; ctx.fill(); ctx.globalAlpha = 1;
        var nx = hx + tx * 1.3, ny = hy + (fox ? 0.085 : 0.075);
        if (fox) {
          ctx.fillStyle = C.nose; ctx.beginPath(); ell(nx, ny, 0.048, 0.034, 0); ctx.fill();
        } else {
          ctx.beginPath(); ctx.moveTo(nx - 0.055, ny - 0.024); ctx.quadraticCurveTo(nx, ny - 0.05, nx + 0.055, ny - 0.024);
          ctx.quadraticCurveTo(nx + 0.05, ny + 0.028, nx, ny + 0.038); ctx.quadraticCurveTo(nx - 0.05, ny + 0.028, nx - 0.055, ny - 0.024); ctx.closePath();
          ctx.fillStyle = C.nose; ctx.fill();
        }
        ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ell(nx - 0.015, ny - 0.016, 0.017, 0.009, -0.2); ctx.fill();
        mouth(nx, ny + 0.03, D.M, C, fox ? 0.85 : 1);
        if (D.puff > 0.3) {                    // shiny full cheeks
          ctx.fillStyle = 'rgba(255,255,255,' + (0.35 * D.puff).toFixed(3) + ')';
          ctx.beginPath(); ell(hx - 0.31 + tu * 0.035, hy + 0.08, 0.03, 0.016, -0.5); ell(hx + 0.29 + tu * 0.035, hy + 0.08, 0.03, 0.016, 0.5); ctx.fill();
        }
        ctx.restore();   // head tilt
        // feet (soles to the viewer)
        for (i = -1; i <= 1; i += 2) {
          var fx = i * 0.17, fy = 0.08 + (i < 0 ? 1 : -1) * D.kick * 0.025;
          ctx.beginPath(); ell(fx, fy, 0.115, 0.1, i * 0.15);
          ctx.strokeStyle = C.line; ctx.lineWidth = LW; ctx.stroke();
          ctx.fillStyle = fox ? C.sock : C.coat; ctx.fill();
          ctx.fillStyle = C.pad;
          ctx.beginPath(); ell(fx, fy + 0.025, 0.055, 0.042, 0); circ(fx - 0.055, fy - 0.04, 0.021); circ(fx, fy - 0.055, 0.023); circ(fx + 0.055, fy - 0.04, 0.021); ctx.fill();
        }
        ctx.restore();
      }
      function shoulder(D, sd) {
        var lx = sd * 0.215, ly = -0.5, c = Math.cos(D.lean), sn = Math.sin(D.lean);
        return [D.x + lx * c - ly * sn, D.bob + lx * sn + ly * c];
      }
      function arm(D, sd, p) {
        var sh = shoulder(D, sd), C = D.kind ? FOXC : BEAR;
        ctx.lineJoin = 'round';
        ctx.beginPath(); capsule(sh[0], sh[1], 0.07, p[0], p[1], 0.06);
        ctx.strokeStyle = C.line; ctx.lineWidth = 0.05; ctx.stroke();
        var g = ctx.createLinearGradient(sh[0], sh[1], p[0], p[1]);
        if (D.kind) { g.addColorStop(0, C.coat); g.addColorStop(0.45, C.coat); g.addColorStop(0.62, C.sock); g.addColorStop(1, C.sock); }
        else { g.addColorStop(0, C.shade); g.addColorStop(0.4, C.coat); g.addColorStop(1, C.light); }
        ctx.fillStyle = g; ctx.fill();
      }
      function paw(D, p) {
        var C = D.kind ? FOXC : BEAR;
        ctx.beginPath(); circ(p[0], p[1], 0.066);
        ctx.strokeStyle = C.line; ctx.lineWidth = 0.045; ctx.stroke();
        ctx.fillStyle = D.kind ? C.sock : C.light; ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.beginPath(); circ(p[0] - 0.02, p[1] - 0.025, 0.02); ctx.fill();
      }

      // ─── the owl ───
      function drawOwl(x, y, k, st) {
        var line = '#2A1A14', body = mixHex('#8C6A5A', primary, 0.15), face = '#D8B89A', belly = '#EEDCC6', wing = mixHex('#6A4C40', primary, 0.12);
        ctx.save(); ctx.translate(x, y); ctx.scale(k * (1 - 0.06 * st.hoot), k * (1 + 0.1 * st.hoot));
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        ctx.rotate(st.tilt * 0.3);
        // body + tufts
        ctx.beginPath(); ell(0, -0.48, 0.36, 0.47, 0);
        ctx.moveTo(-0.3, -0.78); ctx.lineTo(-0.27, -1.02); ctx.lineTo(-0.1, -0.88); ctx.closePath();
        ctx.moveTo(0.3, -0.78); ctx.lineTo(0.27, -1.02); ctx.lineTo(0.1, -0.88); ctx.closePath();
        ctx.strokeStyle = line; ctx.lineWidth = 0.07; ctx.stroke();
        var g = ctx.createRadialGradient(-0.08, -0.62, 0.05, 0, -0.48, 0.55);
        g.addColorStop(0, mixHex(body, '#FFFFFF', 0.25)); g.addColorStop(1, mixHex(body, '#1A0E10', 0.25));
        ctx.fillStyle = g; ctx.fill();
        ctx.fillStyle = belly; ctx.beginPath(); ell(0, -0.3, 0.22, 0.25, 0); ctx.fill();
        ctx.strokeStyle = hexA(mixHex(body, '#000000', 0.2), 0.7); ctx.lineWidth = 0.025;
        for (var r0 = 0; r0 < 3; r0++) for (var c0 = -1; c0 <= 1; c0++) {
          var vx = c0 * 0.1 + (r0 % 2) * 0.05, vy = -0.4 + r0 * 0.1;
          if (Math.abs(vx) > 0.16) continue;
          ctx.beginPath(); ctx.moveTo(vx - 0.03, vy); ctx.lineTo(vx, vy + 0.03); ctx.lineTo(vx + 0.03, vy); ctx.stroke();
        }
        ctx.fillStyle = wing;
        ctx.beginPath(); ell(-0.31, -0.42, 0.1, 0.25, 0.18 - st.flap); ell(0.31, -0.42, 0.1, 0.25, -0.18 + st.flap); ctx.fill();
        ctx.strokeStyle = line; ctx.lineWidth = 0.04; ctx.stroke();
        // face disc + eyes
        ctx.fillStyle = face; ctx.beginPath(); circ(-0.14, -0.66, 0.18); circ(0.14, -0.66, 0.18); ctx.fill();
        for (var sd = -1; sd <= 1; sd += 2) {
          var ex = sd * 0.14, ey = -0.66;
          if (st.open < 0.2) {
            ctx.strokeStyle = line; ctx.lineWidth = 0.045;
            ctx.beginPath(); ctx.arc(ex, ey - 0.03, 0.085, 0.4, Math.PI - 0.4); ctx.stroke();
          } else {
            ctx.save(); ctx.beginPath(); ctx.ellipse(ex, ey, 0.125, 0.125 * st.open, 0, 0, TAU); ctx.clip();
            ctx.fillStyle = '#FFC83A'; ctx.fillRect(ex - 0.13, ey - 0.13, 0.26, 0.26);
            ctx.fillStyle = '#1A0A04'; ctx.beginPath(); ctx.arc(ex + st.lx * 0.02, ey + 0.005, 0.08, 0, TAU); ctx.fill();
            ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(ex - 0.03 + st.lx * 0.02, ey - 0.035, 0.035, 0, TAU); ctx.fill();
            ctx.beginPath(); ctx.arc(ex + 0.035 + st.lx * 0.02, ey + 0.035, 0.014, 0, TAU); ctx.fill();
            ctx.restore();
            ctx.strokeStyle = line; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.ellipse(ex, ey, 0.125, 0.125 * st.open, 0, 0, TAU); ctx.stroke();
          }
        }
        // beak (opens on a hoot)
        ctx.fillStyle = '#F2A03A'; ctx.strokeStyle = line; ctx.lineWidth = 0.025;
        ctx.beginPath(); ctx.moveTo(-0.045, -0.58); ctx.lineTo(0.045, -0.58); ctx.lineTo(0, -0.5 + 0.03 * st.hoot); ctx.closePath(); ctx.fill(); ctx.stroke();
        if (st.hoot > 0.2) { ctx.fillStyle = '#5E1A14'; ctx.beginPath(); ell(0, -0.48 + 0.03 * st.hoot, 0.03, 0.025 * st.hoot, 0); ctx.fill(); }
        ctx.fillStyle = 'rgba(255,120,140,.35)'; ctx.beginPath(); ell(-0.24, -0.55, 0.05, 0.025, 0); ell(0.24, -0.55, 0.05, 0.025, 0); ctx.fill();
        // toes
        ctx.strokeStyle = '#E08A2A'; ctx.lineWidth = 0.035;
        for (var tt = -1; tt <= 1; tt++) { ctx.beginPath(); ctx.moveTo(-0.1 + tt * 0.035, -0.04); ctx.lineTo(-0.1 + tt * 0.04, 0.02); ctx.moveTo(0.1 + tt * 0.035, -0.04); ctx.lineTo(0.1 + tt * 0.04, 0.02); ctx.stroke(); }
        ctx.restore();
      }
      function note(x, y, r, col, a, rot) {
        if (a <= 0) return;
        ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = a;
        ctx.globalCompositeOperation = 'lighter'; glowDot(spr, 0, -r, r * 3.2, 0.35 * a); ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = a;
        ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.72, -0.4, 0, TAU); ctx.fill();
        ctx.lineWidth = r * 0.34; ctx.beginPath(); ctx.moveTo(r * 0.86, -r * 0.15); ctx.lineTo(r * 0.86, -r * 2.6);
        ctx.quadraticCurveTo(r * 1.9, -r * 2.1, r * 1.65, -r * 1.2); ctx.stroke();
        ctx.restore(); ctx.globalAlpha = 1;
      }
      function zee(x, y, r, a) {
        if (a <= 0) return;
        ctx.strokeStyle = 'rgba(235,235,255,' + a.toFixed(3) + ')'; ctx.lineWidth = r * 0.28; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y - r); ctx.lineTo(x - r, y + r); ctx.lineTo(x + r, y + r); ctx.stroke();
      }

      // ─── per-frame state ───
      var CUB_D = { kind: 0, x: -CX, bob: 0, lean: 0, turn: 0.8, hb: 0, tilt: 0, earA: 0, puff: 0, kick: 0, tail: 0,
                    E: { open: 1, happy: false, lx: 0, ly: 0, big: 1 }, M: { smile: 0.6, open: 0, munch: 0, chew: 0 } };
      var FOX_D = { kind: 1, x: CX, bob: 0, lean: 0, turn: -0.8, hb: 0, tilt: 0, earA: 0, puff: 0, kick: 0, tail: 0,
                    E: { open: 1, happy: false, lx: 0, ly: 0, big: 1 }, M: { smile: 0.6, open: 0, munch: 0, chew: 0 } };
      function look(D, tx, ty) {
        var c = Math.cos(D.lean), sn = Math.sin(D.lean);
        var hxw = D.x + 0.92 * sn, hyw = D.bob - 0.95 * c;
        var dx = tx - hxw, dy = ty - hyw, d = Math.sqrt(dx * dx + dy * dy) || 1;
        D.E.lx = (dx * c + dy * sn) / d; D.E.ly = (-dx * sn + dy * c) / d;
      }
      function blinkAt(t, list, lag) {
        var v = 1;
        for (var i = 0; i < list.length; i++) { var q = (t - ms(list[i]) - lag) / 190; if (q > 0 && q < 1) v = Math.min(v, Math.abs(Math.cos(q * Math.PI))); }
        return v;
      }
      function halfPos(side, t) {   // side -1 = the cub's half, +1 = the fox's half → [x, y, rot]
        var sep = 0.022 * easeOut(clamp01((t - ms(T.brk)) / 160));
        var x = P_S[0] + side * (SW / 4 + sep), y = P_S[1], r = 0;
        if (side > 0) {
          var e = easeInOut(prog(t, T.hop));
          x = lerp(x, P_F[0], e); y = lerp(y, P_F[1], e) - 0.34 * Math.sin(Math.PI * e); r = -0.6 * Math.sin(Math.PI * e);
          y += bump(t - ms(T.hop[1]), 0.03, 220);
        }
        var qC = easeInOut(prog(t, T.clink));
        x = lerp(x, side * (SW / 4 + 0.004), qC); y = lerp(y, HIT_Y, qC);
        x += side * bump(t - ms(T.hit), 0.05, 240);
        var bq = prog(t, T.bite);
        if (bq > 0) {
          if (bq < 0.5) { var e1 = easeInOut(bq / 0.5); x = lerp(x, side * 0.62, e1); y = lerp(y, -0.79, e1); }
          else { var e2 = easeInOut((bq - 0.5) / 0.5); x = lerp(side * 0.62, side * 0.46, e2); y = lerp(-0.79, -0.6, e2); }
        }
        return [x, y, r];
      }
      function rot2(px, py, a) { var c = Math.cos(a), sn = Math.sin(a); return [px * c - py * sn, px * sn + py * c]; }

      var raf = 0, killed = false, t0 = performance.now();
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280), i, k, e, a;
        cv.style.opacity = Math.min(clamp01(t / 220), gFade).toFixed(3);
        pset(); ctx.clearRect(0, 0, W, H);

        // 1. sky
        ctx.drawImage(back, 0, 0, W, H);
        var horPx = Lx.ly + Lx.hor * s;
        for (i = 0; i < twk.length; i++) {
          var s0 = twk[i], kk2 = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t / 1000 * s0.rate + s0.tw));
          ctx.fillStyle = hexA(s0.col, 0.7 * kk2);
          sparkPath(ctx, s0.x * W, s0.y * (horPx - 1.2 * s), s0.size * 2.3 * unit + 0.5); ctx.fill();
        }
        // super: shooting stars (inside the sky band, below the clear line)
        for (k = 0; k < T.shoot.length; k++) {
          var sq0 = (t - ms(T.shoot[k])) / (0.13 * dur);
          if (sq0 <= 0 || sq0 >= 1) continue;
          var bandH = Lx.skyB - Lx.skyA;
          var SP = [[0.06, 0.12, 0.36, 0.8], [0.94, 0.05, 0.64, 0.72], [0.2, 0.0, 0.46, 0.55]][k];
          var hx0 = W * SP[0], hy0 = Lx.skyA + bandH * SP[1], hx1 = W * SP[2], hy1 = Lx.skyA + bandH * SP[3];
          var ep = easeOut(sq0), px0 = lerp(hx0, hx1, ep), py0 = lerp(hy0, hy1, ep);
          var ddx = hx1 - hx0, ddy = hy1 - hy0, dd = Math.sqrt(ddx * ddx + ddy * ddy), tl = Math.min(dd * 0.55, 160) * (1 - sq0 * 0.4);
          var fa = sq0 < 0.15 ? sq0 / 0.15 : 1 - Math.max(0, sq0 - 0.6) / 0.4;
          var lg = ctx.createLinearGradient(px0, py0, px0 - ddx / dd * tl, py0 - ddy / dd * tl);
          lg.addColorStop(0, 'rgba(255,255,255,' + (0.95 * fa).toFixed(3) + ')'); lg.addColorStop(0.3, hexA(mixHex(glow, '#FFFFFF', 0.5), 0.5 * fa)); lg.addColorStop(1, hexA(glow, 0));
          ctx.strokeStyle = lg; ctx.lineWidth = 2.6 * unit + 1; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(px0, py0); ctx.lineTo(px0 - ddx / dd * tl, py0 - ddy / dd * tl); ctx.stroke();
          ctx.globalCompositeOperation = 'lighter';
          glowDot(spr, px0, py0, 16 * unit + 6, fa);
          ctx.fillStyle = 'rgba(255,255,255,' + fa.toFixed(3) + ')'; sparkPath(ctx, px0, py0, 9 * unit + 3); ctx.fill();
          ctx.globalCompositeOperation = 'source-over';
        }

        gset();
        var fl = 0.82 + 0.1 * Math.sin(t * 0.013) + 0.06 * Math.sin(t * 0.029 + 1.3) + 0.04 * Math.sin(t * 0.047 + 0.4);
        var tS = ms(T.squish), sinceS = t - tS, tH = ms(T.hit), sinceH = t - tH;

        // ── story state ──
        var qT = prog(t, T.toast), puff = 1 + (PUFF - 1) * easeOut(qT), toast = smooth(qT);
        var wob = qT > 0 && qT < 1 ? 0.06 * Math.sin(t * 0.03) * Math.sin(Math.PI * qT) : 0;
        var tw1 = Math.sin(t * 0.0055) * 0.016, tw2 = Math.sin(t * 0.0049 + 1.7) * 0.016;
        // the cub's stick: toast → lift → slide out of the s'more → drop on the ground
        var qL = easeInOut(prog(t, T.lift)), qSl = prog(t, T.slide), qD = prog(t, T.drop);
        var cH = [lerp(CS_H0[0], CS_H1[0], qL), lerp(CS_H0[1] + tw1 * 0.3, CS_H1[1], qL)];
        var cM = [lerp(CS_M0[0], P_S[0], qL), lerp(CS_M0[1] + tw1, P_S[1], qL)];
        var cAng = Math.atan2(cM[1] - cH[1], cM[0] - cH[0]);
        if (qSl > 0) {
          var dl0 = 0.26 * easeInOut(qSl), ux0 = Math.cos(cAng), uy0 = Math.sin(cAng);
          cH = [cH[0] - ux0 * dl0, cH[1] - uy0 * dl0]; cM = [cM[0] - ux0 * dl0, cM[1] - uy0 * dl0];
        }
        var cHold = [lerp(cH[0], cM[0], 0.28), lerp(cH[1], cM[1], 0.28)], cHold2 = [lerp(cH[0], cM[0], 0.6), lerp(cH[1], cM[1], 0.6)];
        if (qD > 0) {
          e = easeIn(qD);
          var bo = qD > 0.7 ? Math.sin((qD - 0.7) / 0.3 * Math.PI) * 0.05 : 0;
          cH = [lerp(cH[0], CS_REST[0][0], e), lerp(cH[1], CS_REST[0][1], e) - bo];
          cM = [lerp(cM[0], CS_REST[1][0], e), lerp(cM[1], CS_REST[1][1], e) - bo];
        }
        // the fox's stick: toast → planted in the ground next to the fire
        var qP = prog(t, T.plant), eP = easeInOut(qP);
        var fH = [lerp(FS_H0[0], FS_P[0][0], eP), lerp(FS_H0[1] + tw2 * 0.3, FS_P[0][1], eP)];
        var fM = [lerp(FS_M0[0], FS_P[1][0], eP), lerp(FS_M0[1] + tw2, FS_P[1][1], eP)];
        var fAng = Math.atan2(fM[1] - fH[1], fM[0] - fH[0]);
        // the s'more
        var sqE = sinceS > 0 ? elasticOut(clamp01(sinceS / 320)) : 0;
        var sRot = SROT0 * (1 - easeInOut(prog(t, T.slide)));
        var drip = clamp01(sinceS / 700);
        var brkT = ms(T.brk), broken = t >= brkT;
        var hC = halfPos(-1, t), hF = halfPos(1, t);
        var bitten = prog(t, T.bite) >= 0.5 ? easeOutBack(clamp01((t - ms(lerp(T.bite[0], T.bite[1], 0.5))) / 160)) : 0;
        var munchOn = clamp01((t - ms(lerp(T.bite[0], T.bite[1], 0.5))) / 140) * (1 - clamp01((t - ms(T.munchEnd)) / 200));
        var clk = smooth(prog(t, T.clink)) * (1 - smooth(clamp01((sinceH - 120) / 280)));

        // ── the friends' poses ──
        var Cd = CUB_D, Fd = FOX_D;
        var chew = t * 0.022;
        var upQ = T.up ? smooth(clamp01((t - ms(T.up)) / 400)) : 0;
        Cd.lean = 0.05 * (1 - qL) + 0.2 * clk + munchOn * 0.04 * Math.sin(t * 0.006) + 0.07 * upQ;
        Fd.lean = -0.05 * (1 - eP) - 0.2 * clk - munchOn * 0.04 * Math.sin(t * 0.006 + 1) - 0.07 * upQ;
        Cd.bob = 0.006 * Math.sin(t * 0.005) - bump(sinceS, 0.05, 280) - bump(sinceH, 0.04, 260) - munchOn * 0.012 * Math.abs(Math.sin(chew));
        Fd.bob = 0.006 * Math.sin(t * 0.005 + 1.2) - bump(t - ms(T.hop[1]), 0.05, 280) - bump(sinceH, 0.04, 260) - munchOn * 0.012 * Math.abs(Math.sin(chew + 1));
        Cd.puff = Fd.puff = munchOn * (0.85 + 0.15 * Math.abs(Math.sin(chew)));
        Cd.M.munch = Fd.M.munch = munchOn > 0.5 ? 1 : 0; Cd.M.chew = chew; Fd.M.chew = chew + 1;
        Cd.tilt = 0.1 * munchOn + 0.08 * upQ; Fd.tilt = -0.1 * munchOn - 0.08 * upQ;
        Cd.kick = Fd.kick = (munchOn + upQ * 0.6) * Math.sin(t * 0.016);
        Cd.hb = Fd.hb = 0;
        var cOpen = (sinceS > 0 && sinceS < 0.09 * dur ? 1 : 0) || (sinceH > -60 && sinceH < 0.06 * dur ? 1 : 0) || (upQ > 0.5 && munchOn < 0.5 ? 1 : 0);
        var fOpen = (sinceS > 60 && sinceS < 0.06 * dur ? 1 : 0) || (t > ms(T.hop[1]) - 40 && t < ms(T.hop[1]) + 0.08 * dur ? 1 : 0) ||
                    (sinceH > -60 && sinceH < 0.06 * dur ? 1 : 0) || (upQ > 0.5 && munchOn < 0.5 ? 1 : 0);
        Cd.M.open = munchOn > 0.5 ? 0 : cOpen; Fd.M.open = munchOn > 0.5 ? 0 : fOpen;
        Cd.E.happy = Fd.E.happy = (sinceH > 30 && sinceH < 0.05 * dur) || munchOn > 0.5;
        Cd.E.open = blinkAt(t, T.blinks, 0); Fd.E.open = blinkAt(t, T.blinks, 140);
        Cd.E.big = Fd.E.big = 1 + 0.06 * upQ;
        Cd.earA = 0.35 * bump(sinceS, 1, 300) + 0.3 * bump(sinceH, 1, 260) + 0.06 * Math.sin(t * 0.004);
        Fd.earA = 0.3 * bump(t - ms(T.hop[1]), 1, 300) + 0.25 * Math.sin(clamp01(sinceH / 320) * Math.PI * 3) * (sinceH > 0 && sinceH < 320 ? 1 : 0) + 0.05 * Math.sin(t * 0.0045 + 1);
        Fd.tail = 0.08 * Math.sin(t * 0.004) + 0.22 * Math.exp(-3 * Math.max(0, (t - ms(T.hop[1])) / 1000)) * Math.sin((t - ms(T.hop[1])) * 0.02) * (t > ms(T.hop[1]) ? 1 : 0) + 0.1 * munchOn * Math.sin(t * 0.012);
        // where they look
        if (t < ms(T.lift[1])) { look(Cd, cM[0], cM[1]); }
        else if (!broken) look(Cd, P_S[0], P_S[1]);
        else if (t < ms(T.hop[1])) look(Cd, hF[0], hF[1]);
        else if (t < tH) look(Cd, 0, HIT_Y);
        else look(Cd, Fd.x, -0.9);
        if (t < ms(T.plant[0])) look(Fd, fM[0], fM[1]);
        else if (t < ms(T.hop[0])) look(Fd, P_S[0], P_S[1]);
        else if (t < ms(T.hop[1])) look(Fd, hF[0], hF[1]);
        else if (t < tH) look(Fd, 0, HIT_Y);
        else look(Fd, Cd.x, -0.9);
        if (T.look && t > ms(T.look[0]) && t < ms(T.look[1])) { look(Cd, Lx.owlX, Lx.owlY - 0.3); look(Fd, Lx.owlX, Lx.owlY - 0.3); }
        if (upQ > 0) { look(Cd, 0, Lx.hmid); look(Fd, 0, Lx.hmid); }

        // paws (camp units)
        var cpIn, cpOut, fpIn, fpOut, lapC = [-1.0, -0.3], lapF = [1.0, -0.3];
        var gripC = function (hp) { var o = rot2(-SW / 4 - 0.025, 0.035, hp[2]); return [hp[0] + o[0], hp[1] + o[1]]; };
        var gripF = function (hp) { var o = rot2(SW / 4 + 0.025, 0.035, hp[2]); return [hp[0] + o[0], hp[1] + o[1]]; };
        if (t < tS) cpIn = cHold2;
        else {
          var gW = rot2(-SW / 2 - 0.025, 0.035, sRot), gWp = [P_S[0] + gW[0], P_S[1] + gW[1]];
          var grab = smooth(sinceS / 160), from = [lerp(cH[0], cM[0], 0.6), lerp(cH[1], cM[1], 0.6)];
          cpIn = broken ? gripC(hC) : [lerp(from[0], gWp[0], grab), lerp(from[1], gWp[1], grab)];
        }
        var waveC = smooth(prog(t, T.clink)) * (1 - smooth(clamp01((sinceH - 160) / 260)));
        var waveU = upQ * (0.5 + 0.5 * Math.sin(t * 0.012));
        if (t < ms(T.drop[0])) cpOut = cHold;
        else {
          var rq = easeOut(clamp01((t - ms(T.drop[0])) / 300));
          cpOut = [lerp(cHold[0], lapC[0], rq), lerp(cHold[1], lapC[1], rq)];
          cpOut = [lerp(cpOut[0], -1.15, Math.max(waveC, waveU)), lerp(cpOut[1], -0.78, Math.max(waveC, waveU))];
        }
        var fHold = [lerp(fH[0], fM[0], 0.28), lerp(fH[1], fM[1], 0.28)], fHold2 = [lerp(fH[0], fM[0], 0.6), lerp(fH[1], fM[1], 0.6)];
        var rel = smooth((qP - 0.22) / 0.55), ready = [0.53, -0.6];
        fpIn = [lerp(fHold2[0], ready[0], rel), lerp(fHold2[1], ready[1], rel)];
        if (t > ms(T.hop[0])) {
          var reach = smooth((prog(t, T.hop) - 0.35) / 0.65), gf = gripF(hF);
          fpIn = [lerp(fpIn[0], gf[0], reach), lerp(fpIn[1], gf[1], reach)];
        }
        fpOut = [lerp(fHold[0], lapF[0], rel), lerp(fHold[1], lapF[1], rel)];
        fpOut = [lerp(fpOut[0], 1.15, Math.max(waveC, waveU)), lerp(fpOut[1], -0.78, Math.max(waveC, waveU))];

        // 2. tent glow + fairy lights
        ctx.globalCompositeOperation = 'lighter';
        var tdx = Lx.tentX - 0.33 * Lx.tk, tdy = Lx.hor + 0.24 - 0.3 * Lx.tk;
        glowDot(fireG, tdx, tdy, 0.75 * Lx.tk * (0.95 + 0.08 * fl), 0.32 + 0.1 * fl);
        for (i = 0; i < Lx.bulbs.length; i++) {
          var B0 = Lx.bulbs[i], bb = 0.55 + 0.45 * Math.sin(t * 0.004 + B0[3]);
          glowDot(bulbG[B0[2]], B0[0], B0[1], 0.07 * Lx.tk, 0.55 * bb);
        }
        ctx.globalCompositeOperation = 'source-over';

        // 3. the owl on its branch (asleep; in super it wakes and hoots)
        var owlAwake = T.owl ? clamp01((t - ms(T.owl)) / 220) : 0;
        var hoot = 0;
        for (k = 0; k < T.hoots.length; k++) hoot = Math.max(hoot, bump(t - ms(T.hoots[k]), 1, 380));
        var oLook = Lx.owlX > 0 ? -1 : 1;
        drawOwl(Lx.owlX, Lx.owlY, 0.4, { open: owlAwake * blinkAt(t, isSuper ? [0.58, 0.82] : [], 0), hoot: hoot, tilt: owlAwake * 0.25 * Math.sin(t * 0.004),
                                         flap: hoot * 0.4, lx: oLook * owlAwake });
        if (owlAwake < 1) {
          for (k = 0; k < 3; k++) {
            var zq = ((t / 1000) * 0.55 + k / 3) % 1;
            zee(Math.min(Lx.wu / 2 - 0.07, Lx.owlX + 0.1 + zq * 0.12 * (k % 2 ? 1 : -0.6)), Lx.owlY - 0.42 - zq * 0.36, 0.022 + zq * 0.018, 0.8 * Math.sin(Math.PI * zq) * (1 - owlAwake));
          }
        }
        // super: hoot notes float up toward the friends
        for (k = 0; k < notes.length; k++) {
          var N0 = notes[k], nq = (t - ms(T.hoots[N0.h]) - N0.dl) / 950;
          if (nq <= 0 || nq >= 1) continue;
          var nx0 = Lx.owlX - 0.04 + N0.dx * easeOut(nq) * 2.2, ny0 = Lx.owlY - 0.28 - 0.5 * easeOut(nq);
          ny0 = Math.max(ny0, Lx.topU + 0.3);
          note(nx0 + 0.03 * Math.sin(nq * 8 + N0.ph), ny0, N0.r, N0.col, Math.min(1, nq * 5) * (1 - Math.max(0, nq - 0.6) / 0.4), 0.25 * Math.sin(nq * 6 + N0.ph));
        }

        // 4. the heart in the sky: twelve spark-stars, constellation lines; super: the big glowing heart
        var bigE = T.swirl ? easeInOut(clamp01((t - ms(T.swirl[0])) / (0.55 * (T.swirl[1] - T.swirl[0]) * dur))) : 0;
        var bigDone = T.swirl ? clamp01((t - ms(T.swirl[1])) / 350) : 0;
        var beat = 1 + 0.05 * bigDone * Math.pow(Math.max(0, Math.sin((t - (T.swirl ? ms(T.swirl[1]) : 0)) * 0.009)), 6);
        var hp = [];
        for (k = 0; k < 12; k++) {
          var cpk = Lx.cp[k], bpk = Lx.bp[k];
          hp.push([lerp(cpk[0], bpk[0], bigE) * beat, Lx.hmid + (lerp(cpk[1], bpk[1], bigE) - Lx.hmid) * beat]);
        }
        if (bigDone > 0) {
          ctx.save(); ctx.translate(0, Lx.hmid); ctx.scale(beat, beat); ctx.translate(0, -Lx.hmid);
          ctx.globalCompositeOperation = 'lighter';
          ctx.beginPath();
          for (i = 0; i < Lx.bo.length; i++) { if (i) ctx.lineTo(Lx.bo[i][0], Lx.bo[i][1]); else ctx.moveTo(Lx.bo[i][0], Lx.bo[i][1]); }
          ctx.closePath();
          var hg2 = ctx.createRadialGradient(0, Lx.hmid - 0.1 * Lx.bk * 29, 0.02, 0, Lx.hmid, Lx.bk * 20);
          hg2.addColorStop(0, hexA(mixHex(pink, '#FFFFFF', 0.4), 0.55 * bigDone)); hg2.addColorStop(0.6, hexA(pink, 0.3 * bigDone)); hg2.addColorStop(1, hexA(primary, 0.16 * bigDone));
          ctx.fillStyle = hg2; ctx.fill();
          ctx.lineJoin = 'round';
          ctx.strokeStyle = hexA(pink, 0.4 * bigDone); ctx.lineWidth = 0.08; ctx.stroke();
          ctx.strokeStyle = 'rgba(255,240,220,' + (0.85 * bigDone).toFixed(3) + ')'; ctx.lineWidth = 0.02; ctx.stroke();
          ctx.globalCompositeOperation = 'source-over';
          ctx.restore();
          var fq = clamp01((t - ms(T.swirl[1])) / 600);
          if (fq < 1) { ctx.globalCompositeOperation = 'lighter'; glowDot(pinkG, 0, Lx.hmid, Lx.bk * 16 * (1 + 0.6 * easeOut(fq)), 0.9 * (1 - fq)); ctx.globalCompositeOperation = 'source-over'; }
        }
        var lp = prog(t, T.lines) * 6, linesDone = clamp01((t - ms(T.lines[1])) / 400);
        if (lp > 0) {
          ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
          for (var pass = 0; pass < 2; pass++) {
            ctx.strokeStyle = pass ? 'rgba(255,240,200,.8)' : hexA(primary, 0.35);
            ctx.lineWidth = pass ? 0.012 : 0.04;
            ctx.beginPath();
            for (var sd2 = 0; sd2 < 2; sd2++) {
              for (var j = 0; j < 6; j++) {
                var fj = clamp01(lp - j);
                if (fj <= 0) break;
                var a0 = hp[sd2 ? (12 - j) % 12 : j], a1 = hp[sd2 ? 11 - j : j + 1];
                ctx.moveTo(a0[0], a0[1]); ctx.lineTo(lerp(a0[0], a1[0], fj), lerp(a0[1], a1[1], fj));
              }
            }
            ctx.stroke();
          }
          if (linesDone > 0 && bigDone <= 0) {
            ctx.fillStyle = hexA(primary, (0.08 + 0.04 * Math.sin(t * 0.008)) * linesDone);
            ctx.beginPath();
            for (i = 0; i < 12; i++) { if (i) ctx.lineTo(hp[i][0], hp[i][1]); else ctx.moveTo(hp[i][0], hp[i][1]); }
            ctx.closePath(); ctx.fill();
          }
          ctx.globalCompositeOperation = 'source-over';
        }
        // the twelve star-sparks: rise out of the fire, glide to their places, pop into stars
        var travel = 0.45 * (T.rise[1] - T.rise[0]) * dur;
        for (k = 0; k < hs.length; k++) {
          var S1 = hs[k], tl0 = t - ms(S1.l0);
          if (tl0 <= 0) continue;
          var u = clamp01(tl0 / travel), tgt = hp[S1.k];
          var sx = S1.x0, sy = 0.05, cx1 = sx + (tgt[0] - sx) * 0.1, cy1 = tgt[1] + 0.35;
          var ue = easeInOut(u), m1 = 1 - ue;
          var px = m1 * m1 * sx + 2 * m1 * ue * cx1 + ue * ue * tgt[0], py = m1 * m1 * sy + 2 * m1 * ue * cy1 + ue * ue * tgt[1];
          px += 0.04 * Math.sin(u * 9 + S1.wob) * (1 - u);
          ctx.globalCompositeOperation = 'lighter';
          if (u < 1) {
            glowDot(emb, px, py, 0.07, 0.95);
            for (var tr = 1; tr <= 3; tr++) {
              var uu = easeInOut(clamp01(u - tr * 0.04)), mm = 1 - uu;
              glowDot(emb, mm * mm * sx + 2 * mm * uu * cx1 + uu * uu * tgt[0], mm * mm * sy + 2 * mm * uu * cy1 + uu * uu * tgt[1], 0.05 - tr * 0.01, 0.5 - tr * 0.13);
            }
            ctx.fillStyle = '#FFF4D0'; ctx.beginPath(); ctx.arc(px, py, 0.014, 0, TAU); ctx.fill();
          } else {
            var pop = easeOutBack(clamp01((tl0 - travel) / 280));
            var tw0 = 0.8 + 0.2 * Math.sin(t / 1000 * S1.rate + S1.tw) + 0.25 * linesDone + 0.2 * bigDone;
            var rr = 0.05 * pop * tw0;
            glowDot(spr, px, py, rr * 3.2, 0.6);
            ctx.globalCompositeOperation = 'source-over';
            starPath(ctx, px, py, rr, Math.sin(t * 0.002 + S1.tw) * 0.2, 0.48, 0.16);
            ctx.fillStyle = S1.col; ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.arc(px - rr * 0.15, py - rr * 0.2, rr * 0.22, 0, TAU); ctx.fill();
          }
          ctx.globalCompositeOperation = 'source-over';
        }

        // 5. firelight pooling on the ground
        ctx.globalCompositeOperation = 'lighter';
        ctx.save(); ctx.translate(0, FIRE_Y); ctx.scale(1, 0.32);
        glowDot(fireG, 0, 0, 2.3 * (0.94 + 0.08 * fl), 0.42 + 0.12 * fl);
        ctx.restore();
        ctx.globalCompositeOperation = 'source-over';

        // 6. the log bench + kit
        pset(); ctx.drawImage(mid, 0, 0, W, H); gset();

        // 7. the friends
        drawCritter(Cd, fl); arm(Cd, -1, cpOut); arm(Cd, 1, cpIn);
        drawCritter(Fd, fl); arm(Fd, 1, fpOut); arm(Fd, -1, fpIn);

        // 8. the fire: back stones + wood, flames, front stones
        pset(); ctx.drawImage(fireB, 0, 0, W, H); gset();
        var boost = 1 + (T.swirl ? 0.25 * bump(t - ms(T.swirl[0]), 1, 0.6 * (T.swirl[1] - T.swirl[0]) * dur) : 0) + 0.12 * bump(sinceH, 1, 400);
        ctx.globalCompositeOperation = 'lighter';
        glowDot(fireG, 0, FIRE_Y - 0.35, 1.25 * (0.92 + 0.1 * fl) * boost, 0.55 + 0.1 * fl);
        ctx.globalCompositeOperation = 'source-over';
        drawFlames(t, fl, boost);
        pset(); ctx.drawImage(fore, 0, 0, W, H); gset();
        ctx.globalCompositeOperation = 'lighter';
        glowDot(fireG, 0, FIRE_Y - 0.2, 0.75 * (0.92 + 0.1 * fl), 0.35);
        ctx.globalCompositeOperation = 'source-over';

        // 9. sticks, marshmallows, the s'more, paws on top
        stick(fH, fM, 1);
        marshmallow(fM[0], fM[1], fAng, puff * (1 + wob), toast, 1, 1);
        stick(cH, cM, 1);
        if (t < tS) marshmallow(cM[0], cM[1], cAng, puff * (1 - wob), toast, 1, 1);
        // the biscuits + chocolate fly over from the plate
        var qF = prog(t, T.fly);
        if (qF > 0 && t < tS) {
          var Y0 = smoreYs(0);
          var PC = [[0, 0.7, KIT[0] - 0.02, KIT[1] - 0.03, Y0[2], 0], [0.15, 0.85, KIT[0] - 0.01, KIT[1] - 0.07, Y0[0], 0], [0.3, 1.0, KIT[0] + 0.11, KIT[1] - 0.09, Y0[1], 1]];
          for (k = 0; k < 3; k++) {
            var pc = PC[k], pq = clamp01((qF - pc[0]) / (pc[1] - pc[0]));
            var off = rot2(0, pc[4], SROT0), dx2 = P_S[0] + off[0], dy2 = P_S[1] + off[1];
            var pe = easeInOut(pq), pxx = lerp(pc[2], dx2, pe), pyy = lerp(pc[3], dy2, pe) - 0.95 * Math.sin(Math.PI * Math.pow(pe, 0.8));
            var prr = (SROT0 + TAU) * pe, psc = lerp(0.48, 1, pe);
            ctx.save(); ctx.translate(pxx, pyy); ctx.rotate(prr); ctx.scale(psc, psc);
            if (pc[5]) chocolate(0, 0, SW * 0.86, CH, 0); else biscuit(0, 0, SW, BH);
            ctx.restore();
            if (pq > 0 && pq < 1) { ctx.globalCompositeOperation = 'lighter'; glowDot(spr, pxx, pyy, 0.12, 0.35); ctx.globalCompositeOperation = 'source-over'; }
          }
        }
        if (t >= tS && !broken) smore(P_S[0], P_S[1], sRot, 0, sqE, toast, drip, 0, 1);
        if (broken) {
          smore(hC[0], hC[1], hC[2], -1, sqE, toast, drip, bitten, 1);
          smore(hF[0], hF[1], hF[2], 1, sqE, toast, drip, bitten, 1);
        }
        paw(Cd, cpOut); paw(Cd, cpIn); paw(Fd, fpOut); paw(Fd, fpIn);

        // 10. bursts: squish puff, clink sparkle, crumbs
        ctx.globalCompositeOperation = 'lighter';
        if (sinceS > 0 && sinceS < 650) {
          var q1 = sinceS / 650;
          glowDot(spr, P_S[0], P_S[1], 0.18 + 0.3 * easeOut(q1), 0.85 * (1 - q1));
          ctx.strokeStyle = 'rgba(255,250,235,' + (0.8 * (1 - q1)).toFixed(3) + ')'; ctx.lineWidth = 0.02 * (1 - q1) + 0.004;
          ctx.beginPath(); ctx.ellipse(P_S[0], P_S[1], 0.2 + 0.25 * easeOut(q1), 0.12 + 0.15 * easeOut(q1), sRot, 0, TAU); ctx.stroke();
          for (k = 0; k < 7; k++) {
            var ka = k / 7 * TAU + 0.3, kr = 0.18 + 0.32 * easeOut(q1);
            ctx.fillStyle = hexA(k % 2 ? accent : '#FFFFFF', 1 - q1);
            sparkPath(ctx, P_S[0] + Math.cos(ka) * kr, P_S[1] + Math.sin(ka) * kr * 0.75, 0.045 * (1 - q1 * 0.5)); ctx.fill();
          }
        }
        if (sinceH > 0 && sinceH < 900) {
          var q2 = sinceH / 900;
          glowDot(spr, 0, HIT_Y, 0.2 + 0.45 * easeOut(q2), 1 - q2);
          ctx.fillStyle = 'rgba(255,248,210,' + (0.85 * (1 - q2)).toFixed(3) + ')';
          for (k = 0; k < 10; k++) {
            var ra = k / 10 * TAU + 0.15, l0 = 0.12, l1 = (0.2 + 0.28 * easeOut(q2)) * (k % 2 ? 0.7 : 1);
            ctx.beginPath(); ctx.moveTo(Math.cos(ra - 0.07) * l0, HIT_Y + Math.sin(ra - 0.07) * l0);
            ctx.lineTo(Math.cos(ra) * l1, HIT_Y + Math.sin(ra) * l1);
            ctx.lineTo(Math.cos(ra + 0.07) * l0, HIT_Y + Math.sin(ra + 0.07) * l0); ctx.closePath(); ctx.fill();
          }
          for (k = 0; k < 8; k++) {
            var sa = k / 8 * TAU + 0.5, srr = 0.16 + 0.3 * easeOut(q2);
            ctx.fillStyle = hexA(k % 3 === 0 ? accent : k % 3 === 1 ? '#FFFFFF' : glow, 1 - q2);
            sparkPath(ctx, Math.cos(sa) * srr, HIT_Y + Math.sin(sa) * srr, 0.04 * (1 - q2 * 0.5)); ctx.fill();
          }
        }
        ctx.globalCompositeOperation = 'source-over';
        if (sinceH > 0 && sinceH < 1300) {
          for (k = 0; k < 3; k++) {
            var hq = (sinceH - k * 110) / 1100;
            if (hq <= 0 || hq >= 1) continue;
            var hx2 = (k - 1) * 0.14 + 0.03 * Math.sin(hq * 7 + k), hy2 = HIT_Y - 0.12 - 0.42 * easeOut(hq);
            var hr = 0.045 * easeOutBack(clamp01(hq * 4)) * (k === 1 ? 1.3 : 1);
            ctx.globalAlpha = 1 - Math.max(0, hq - 0.6) / 0.4;
            heartShape(ctx, hx2, hy2, hr); ctx.fillStyle = k === 1 ? pink : mixHex(pink, primary, 0.5); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.arc(hx2 - hr * 0.35, hy2 - hr * 0.3, hr * 0.2, 0, TAU); ctx.fill();
            ctx.globalAlpha = 1;
          }
        }
        for (k = 0; k < crumbs.length; k++) {
          var Cr = crumbs[k], ct = (t - Cr.at) / 1000;
          if (ct <= 0 || ct > 0.9) continue;
          var crx = Cr.x + Cr.vx * ct, cry = Cr.y + Cr.vy * ct + 1.6 * ct * ct;
          ctx.globalAlpha = 1 - ct / 0.9;
          ctx.fillStyle = k % 3 ? '#D89A55' : '#6A3418';
          ctx.save(); ctx.translate(crx, cry); ctx.rotate(Cr.rot + ct * 6); ctx.fillRect(-Cr.sz, -Cr.sz, Cr.sz * 2, Cr.sz * 2); ctx.restore();
          ctx.globalAlpha = 1;
        }

        // 11. sparks rising from the fire
        ctx.globalCompositeOperation = 'lighter';
        var sIn = clamp01(t / 300);
        for (k = 0; k < sparks.length; k++) {
          var Sp = sparks[k], sq = ((t / 1000) / Sp.per + Sp.off) % 1;
          var spx = Sp.x0 + Math.sin(sq * 5 + Sp.ph) * Sp.amp * sq + Sp.drift * sq, spy = FIRE_Y - 0.4 - sq * Sp.rise * boost;
          var sa2 = Math.pow(1 - sq, 1.3) * (0.6 + 0.4 * Math.sin(t * 0.03 + Sp.ph)) * sIn;
          glowDot(emb, spx, spy, Sp.sz * 3.2, sa2);
          ctx.fillStyle = 'rgba(255,240,200,' + sa2.toFixed(3) + ')'; ctx.beginPath(); ctx.arc(spx, spy, Sp.sz * 0.45, 0, TAU); ctx.fill();
        }
        // super: sparks swirl up out of the fire into the big heart
        if (T.swirl) {
          var swD = (T.swirl[1] - T.swirl[0]) * dur, sw0 = ms(T.swirl[0]);
          for (k = 0; k < swirl.length; k++) {
            var Sw = swirl[k], st0 = t - sw0 - Sw.l0 * swD;
            if (st0 <= 0) continue;
            var wu = clamp01(st0 / (0.5 * swD)), tg2 = Lx.bo[Sw.k];
            var ang = Sw.ph + wu * TAU * 1.4, rad = Sw.rad * Math.sin(Math.PI * Math.min(1, wu * 1.2)) + 0.05;
            var spX = Math.cos(ang) * rad, spY = lerp(0.1, Lx.hmid, easeOut(wu)) + Math.sin(ang) * rad * 0.25;
            var cvg = smooth((wu - 0.45) / 0.55);
            var wx = lerp(spX, tg2[0] * beat, cvg), wy = lerp(spY, Lx.hmid + (tg2[1] - Lx.hmid) * beat, cvg);
            var wa = wu < 1 ? 0.95 : 0.55 + 0.4 * Math.sin(t * 0.01 + Sw.ph);
            glowDot(Sw.col === pink ? pinkG : emb, wx, wy, wu < 1 ? 0.06 : 0.045, wa);
            ctx.fillStyle = 'rgba(255,250,235,' + wa.toFixed(3) + ')'; ctx.beginPath(); ctx.arc(wx, wy, 0.009, 0, TAU); ctx.fill();
          }
        }
        // super: fireflies come out of the grass and dance around the friends
        if (T.ff) {
          var ffT = (t - ms(T.ff)) / 1000;
          if (ffT > 0) {
            var xl = Lx.wu / 2 - 0.08;
            for (k = 0; k < flies.length; k++) {
              var F = flies[k], fT = ffT - F.dl;
              if (fT <= 0) continue;
              var oa = F.ph + F.w * fT * 1.6, ox = Math.cos(oa) * F.rx, oy = F.cy + Math.sin(oa) * F.ry + 0.05 * Math.sin(fT * 3 + F.ph);
              var em = easeInOut(fT / 0.9);
              var ffx = Math.max(-xl, Math.min(xl, lerp(F.sx, ox, em))), ffy = lerp(F.sy, oy, em);
              var fb = (0.45 + 0.55 * Math.pow(0.5 + 0.5 * Math.sin(fT * F.bl * 2 + F.ph), 2)) * clamp01(fT * 3);
              var depth = 0.75 + 0.25 * Math.sin(oa) * em;
              glowDot(fly, ffx, ffy, 0.14 * F.r * depth, fb * (0.55 + 0.45 * depth));
              ctx.fillStyle = 'rgba(250,255,215,' + fb.toFixed(3) + ')'; ctx.beginPath(); ctx.arc(ffx, ffy, 0.016 * F.r * depth, 0, TAU); ctx.fill();
            }
          }
        }
        ctx.globalCompositeOperation = 'source-over';

        // 12. praise + points
        var tp = clamp01((t - txtAt) / 320);
        txt.style.transform = 'translate(-50%,-50%) scale(' + (tp > 0 ? easeOutBack(tp) * (1 + 0.03 * Math.sin(t * 0.004)) : 0) + ')';
        txt.style.opacity = String(Math.min(tp * 2, 1) * gFade);
        if (ptsEl) {
          var pq2 = clamp01((t - txtAt - 280) / 300);
          ptsEl.style.transform = 'translate(-50%,-50%) scale(' + (pq2 > 0 ? easeOutBack(pq2) : 0) + ')';
          ptsEl.style.opacity = String(Math.min(pq2 * 2, 1) * gFade);
        }
        if (t < dur) raf = requestAnimationFrame(frame);
        else { pset(); ctx.clearRect(0, 0, W, H); }
      }
      raf = requestAnimationFrame(frame);

      return function cleanup() {
        killed = true;
        cancelAnimationFrame(raf);
        window.removeEventListener('resize', fit);
        if (cv.parentNode) cv.parentNode.removeChild(cv);
        if (txt.parentNode) txt.parentNode.removeChild(txt);
        if (ptsEl && ptsEl.parentNode) ptsEl.parentNode.removeChild(ptsEl);
        back.width = back.height = 0; mid.width = mid.height = 0; fireB.width = fireB.height = 0; fore.width = fore.height = 0;
        spr = fireG = emb = fly = pinkG = null; bulbG = null;
      };
    }
  });
})();
