/* success-tooth-fairy.js — מסך הצלחה: פֵיַת הַשִּׁנַּיִם 🦷✨
   חדר ילדים חמים בלילה, לאור ירח רך: חלון עם קשת עליונה (בחוץ — ירח מנמנם, כוכבים,
   גבעות ובית קטן עם חלון מואר), וילונות קשורים בסרט, מיטה עם שמיכת טלאים בצבעי הסקין
   וכרית גדולה ותפוחה, דובי ישנוני על השמיכה (עם "ז" קטנים שעולים), ומנורת לילה בצורת
   פטרייה שזוהרת חום על השידה. מתחת לכרית מציצה שן חלב קטנה וחמודה — עיניים נוצצות,
   סומק וחיוך. החלון נפתח, ופיה קטנטנה (כנפיים מנצנצות, שמלת עלי כותרת בצבעי הסקין,
   שרביט עם כוכב, נזר בצורת שן ותיק קטן) נכנסת בלולאה על שובל של אבקת פיות. היא מרימה
   בקסם את פינת הכרית, ובהינף שרביט — השן מרחפת אליה בשמחה ובמקומה מופיע מטבע זהב
   מבריק בהבזק אור. השן נכנסת לתיק, הפיה קורצת ומנופפת, ומפזרת אבקה שהופכת לכוכבים
   מנצנצים בכל החדר.
   בסופר: הדובי מתעורר, מתמתח ומנופף; הפיה עפה אל החלון, מוציאה את השן מהתיק והופכת
   אותה לכוכב בוהק שהיא תולה בשמיים ליד הירח — ומטר של מטבעות זהב קטנים וכוכבים יורד
   על החדר.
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
  function hash(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function sparkPath(c, x, y, r) {
    c.beginPath(); c.moveTo(x, y - r);
    c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r);
    c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.closePath();
  }
  // five-point star with softly rounded tips (kids'-book star)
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
  function heartPath(c, x, y, r) {            // small heart, point down, centred on (x,y)
    c.beginPath();
    c.moveTo(x, y + r * 0.9);
    c.bezierCurveTo(x - r * 1.25, y + r * 0.05, x - r * 0.75, y - r * 1.05, x, y - r * 0.45);
    c.bezierCurveTo(x + r * 0.75, y - r * 1.05, x + r * 1.25, y + r * 0.05, x, y + r * 0.9);
    c.closePath();
  }
  function rrect(c, x, y, w, h, r) {
    c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  // the milk tooth (half-height 1): two cusps on top, two little roots below
  function toothPath(c) {
    c.beginPath();
    c.moveTo(-0.78, -0.35);
    c.bezierCurveTo(-0.86, -0.95, -0.3, -1.08, 0, -0.84);
    c.bezierCurveTo(0.3, -1.08, 0.86, -0.95, 0.78, -0.35);
    c.bezierCurveTo(0.74, 0.1, 0.7, 0.45, 0.58, 0.8);
    c.quadraticCurveTo(0.44, 1.08, 0.3, 0.82);
    c.quadraticCurveTo(0.18, 0.36, 0, 0.36);
    c.quadraticCurveTo(-0.18, 0.36, -0.3, 0.82);
    c.quadraticCurveTo(-0.44, 1.08, -0.58, 0.8);
    c.bezierCurveTo(-0.7, 0.45, -0.74, 0.1, -0.78, -0.35);
    c.closePath();
  }
  // deterministic randomness so the room keeps its look between resizes
  var seed = 1;
  function srnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function sr(a, b) { return a + srnd() * (b - a); }
  // Catmull-Rom through a list of points, u in 0..1
  function crPt(P, u, out) {
    var n = P.length - 1, f = clamp01(u) * n, i = Math.min(n - 1, Math.floor(f)), q = f - i;
    var p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(n, i + 2)], q2 = q * q, q3 = q2 * q;
    for (var k = 0; k < 2; k++)
      out[k] = 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * q + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * q2 + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * q3);
    return out;
  }

  // ─── the stage, in stage units (1 = s px), origin on the floor line, y down ───
  var WX = -0.35, WW = 1.2, WTOP = -2.45, SILL = -1.45;      // window: centre, opening width, casement top, sill
  var WL = WX - WW / 2, WR = WX + WW / 2, WAR = WW / 2;      // the arched transom's radius → apex at WTOP - WAR
  var ROD = -3.24;                                           // curtain rod
  var MAT = -0.86;                                           // sheet line on the mattress
  var QX0 = -1.44, QX1 = 0.47, QTOP = -0.9, QBOT = -0.3;     // quilt
  var HB0 = 1.34, HB1 = 1.64, HBT = -1.95;                   // headboard
  var FB0 = -1.66, FB1 = -1.42, FBT = -1.3;                  // footboard
  var PCX = 0.88, PCY = -1.09, PHW = 0.44, PHH = 0.23;       // pillow
  var PIVX = PCX + PHW, PIVY = PCY + PHH * 0.82;             // it tips up about its right-hand bottom corner
  var TOOTH0 = [0.43, -1.04], TOOTH_R = 0.175, TOOTH_ROT = -0.28;
  var COIN0 = [0.4, -0.995], COIN_R = 0.13;
  var TEDDY = [-0.98, -0.885], TEDDY_K = 0.74;
  var H0 = [-0.08, -1.8];                                    // the fairy's hover spot beside the pillow
  var W1 = [0.56, -2.02];                                    // super: hover spot by the window
  var SP = [-0.12, -2.22];                                   // super: where the tooth becomes a star
  var ST = [WX - 0.17, -2.6];                                 // super: where the new star hangs in the sky
  var MOON = [WX + 0.21, -2.74], MOON_R = 0.16;
  var FS = 0.76;                                             // stage units per fairy unit
  var SPAN_UP = 3.5, SPAN_DN = 0.44;
  // flight: from deep in the night sky, through the window, a loop in the room, then down beside the pillow
  var FLY = [[WX + 0.3, -2.66], [WX + 0.0, -2.3], [WX - 0.4, -2.1], [WX - 0.12, -2.52], [H0[0] + 0.14, -2.3], H0];
  // where the sprinkled dust turns into stars (x is squeezed to fit narrow screens)
  var STARS = [[-2.35, -2.45], [-2.0, -3.02], [-1.78, -1.72], [-1.52, -2.55], [-1.22, -3.12], [-2.38, -1.35],
               [0.78, -3.08], [0.98, -2.42], [1.32, -2.98], [1.62, -2.2], [2.02, -2.86], [2.36, -2.0], [1.2, -1.66], [2.34, -1.38]];

  window.SUCCESS.styles.push({
    name: 'tooth-fairy',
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
      var pink = mixHex('#FF8FC0', primary, 0.2);

      // ─── timeline (fractions of dur) ───
      var T = isSuper
        ? { open: [0.02, 0.085], fly: [0.02, 0.2], lift: [0.2, 0.25], swap: 0.262, lev: [0.262, 0.335], lower: [0.29, 0.35],
            happy: [0.27, 0.33], wink: [0.35, 0.42], wave: [0.335, 0.43], spr: [0.37, 0.45], txt: 0.27,
            wake: [0.45, 0.53], stretch: [0.47, 0.53], tWave: [0.54, 0.78], go: [0.47, 0.57], out: [0.565, 0.605], morph: 0.625,
            hang: [0.645, 0.73], happy2: [0.73, 0.8], wave2: [0.76, 0.93], wink2: [0.82, 0.9], shower: [0.7, 0.9] }
        : { open: [0.03, 0.13], fly: [0.03, 0.33], lift: [0.335, 0.41], swap: 0.44, lev: [0.44, 0.565], lower: [0.5, 0.6],
            happy: [0.45, 0.55], wink: [0.6, 0.7], wave: [0.575, 0.74], spr: [0.62, 0.75], txt: 0.44 };
      function ms(f) { return f * dur; }
      function prog(t, r) { return r ? clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)) : 0; }
      function win(t, r, e) { return r ? smooth((t - r[0] * dur) / e) * smooth((r[1] * dur - t) / e) : 0; }   // soft 0..1 window

      // ─── canvas, DPR-aware, re-fitted on resize; static room in off-DOM layers ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var back = document.createElement('canvas'), mid = document.createElement('canvas'), front = document.createElement('canvas');
      var curL = document.createElement('canvas'), curR = document.createElement('canvas');
      var W = 0, H = 0, DPR = 1, s = 100;
      var Lx = {};

      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        var top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        s = Math.min((H * 0.985 - top) / (SPAN_UP + SPAN_DN), W / 4.1);
        var extra = Math.max(0, H * 0.985 - top - (SPAN_UP + SPAN_DN) * s);
        Lx.top = top;
        Lx.cx = W / 2 - 0.2 * s;
        Lx.fy = top + SPAN_UP * s + extra * 0.55;
        Lx.uL = -Lx.cx / s; Lx.uR = (W - Lx.cx) / s;          // visible stage x range
        Lx.vT = (top - Lx.fy) / s; Lx.vB = (H - Lx.fy) / s;    // clear line / screen bottom in stage y
        Lx.ntx = Math.min(1.98, Lx.uR - 0.3);                  // nightstand (tucked behind the headboard on narrow screens)
        var span = Math.min(2.4, (Lx.uR - Lx.uL) / 2 - 0.18), mid0 = (Lx.uR + Lx.uL) / 2;
        Lx.stars = STARS.map(function (p) { return [mid0 + p[0] / 2.4 * span, Math.max(Lx.vT + 0.2, p[1])]; });
      }

      function stageCtx(c) { c.setTransform(DPR * s, 0, 0, DPR * s, DPR * Lx.cx, DPR * Lx.fy); c.lineJoin = 'round'; c.lineCap = 'round'; }
      function winPath(c, g) {
        c.moveTo(WL - g, SILL + g * 0.3); c.lineTo(WL - g, WTOP);
        c.arc(WX, WTOP, WAR + g, Math.PI, TAU);
        c.lineTo(WR + g, SILL + g * 0.3); c.closePath();
      }

      function buildLayers() {
        back.width = mid.width = front.width = cv.width; back.height = mid.height = front.height = cv.height;
        var b = back.getContext('2d'), m = mid.getContext('2d'), f = front.getContext('2d'), i, j, x, y, g;
        stageCtx(b); stageCtx(m); stageCtx(f);
        seed = 321;
        var uL = Lx.uL - 0.1, uR = Lx.uR + 0.1, vT = Lx.vT, vB = Lx.vB + 0.1;
        var lineDk = mixHex(primary, '#140826', 0.7);

        // ── back: the wall ──
        g = b.createLinearGradient(0, vT, 0, 0);
        g.addColorStop(0, mixHex('#1E1844', primary, 0.12)); g.addColorStop(1, mixHex('#32285E', primary, 0.18));
        b.fillStyle = g; b.fillRect(uL, vT, uR - uL, -vT);
        // wallpaper: soft stripes with tiny stars
        for (x = Math.floor(uL / 0.34) * 0.34; x < uR; x += 0.34) { b.fillStyle = 'rgba(255,255,255,.028)'; b.fillRect(x, vT, 0.17, -vT); }
        b.fillStyle = hexA(mixHex(primary, '#FFFFFF', 0.55), 0.11);
        for (x = Math.floor(uL / 0.34) * 0.34, j = 0; x < uR; x += 0.34, j++)
          for (y = vT + 0.12 + (j % 2) * 0.16; y < -0.15; y += 0.32) { starPath(b, x + 0.085, y, 0.028, 0.2, 0.5, 0.2); b.fill(); }
        // warm nightlight pool on the wall
        g = b.createRadialGradient(Lx.ntx, -1.3, 0, Lx.ntx, -1.3, 1.4);
        g.addColorStop(0, 'rgba(255,190,120,.26)'); g.addColorStop(0.5, 'rgba(255,170,110,.09)'); g.addColorStop(1, 'rgba(255,170,110,0)');
        b.fillStyle = g; b.fillRect(Lx.ntx - 1.4, -2.7, 2.8, 2.7);
        // moonlight spill around the window
        g = b.createRadialGradient(WX, -2.2, 0.3, WX, -2.2, 1.9);
        g.addColorStop(0, hexA(mixHex(glow, '#FFFFFF', 0.55), 0.16)); g.addColorStop(1, hexA(glow, 0));
        b.fillStyle = g; b.fillRect(WX - 1.9, -4.1, 3.8, 3.8);
        // baseboard
        b.fillStyle = mixHex('#4C3F7C', primary, 0.15); b.fillRect(uL, -0.085, uR - uL, 0.085);
        b.fillStyle = 'rgba(255,255,255,.14)'; b.fillRect(uL, -0.085, uR - uL, 0.014);
        // floor: warm planks
        g = b.createLinearGradient(0, 0, 0, Math.max(0.3, vB));
        g.addColorStop(0, '#45304F'); g.addColorStop(1, '#1D1328');
        b.fillStyle = g; b.fillRect(uL, 0, uR - uL, Math.max(0.3, vB));
        b.strokeStyle = 'rgba(10,4,20,.35)'; b.lineWidth = 0.012;
        var py = [0, 0.11, 0.24, 0.4, 0.6, 0.85];
        for (i = 1; i < py.length; i++) {
          b.beginPath(); b.moveTo(uL, py[i]); b.lineTo(uR, py[i]); b.stroke();
          for (x = uL + (i * 0.37) % 0.9; x < uR; x += 0.9 + i * 0.08) { b.beginPath(); b.moveTo(x, py[i - 1]); b.lineTo(x, py[i]); b.stroke(); }
        }
        b.fillStyle = 'rgba(255,220,190,.05)'; for (i = 1; i < py.length; i++) b.fillRect(uL, py[i] + 0.006, uR - uL, 0.01);
        // a round rug in front of the bed
        b.save(); b.translate(0.05, 0.22); b.scale(1, 0.12);
        [[1.45, mixHex(primary, '#3A2458', 0.35)], [1.32, mixHex(pink, '#FFFFFF', 0.25)], [1.05, mixHex(accent, '#FFFFFF', 0.3)],
         [0.78, mixHex(glow, '#FFFFFF', 0.4)], [0.5, mixHex(pink, '#FFFFFF', 0.45)]].forEach(function (q, k) {
          b.fillStyle = q[1]; b.beginPath(); b.arc(0, 0, q[0], 0, TAU); b.fill();
          if (k) { b.strokeStyle = 'rgba(255,255,255,.35)'; b.lineWidth = 0.03; b.setLineDash([0.06, 0.05]); b.stroke(); b.setLineDash([]); }
        });
        b.restore();
        g = b.createLinearGradient(0, 0.04, 0, 0.4);
        g.addColorStop(0, 'rgba(20,8,40,.25)'); g.addColorStop(1, 'rgba(20,8,40,0)');
        b.fillStyle = g; b.fillRect(-1.5, 0.04, 3.1, 0.36);
        // toy blocks on the floor at the foot of the bed
        [[-2.25, -0.0, 0.2, mixHex(glow, '#FFFFFF', 0.25), 0], [-2.02, 0.02, 0.18, mixHex(pink, '#FFFFFF', 0.2), 1], [-2.15, -0.2, 0.17, mixHex(accent, '#FFFFFF', 0.15), 2]].forEach(function (q) {
          var bx = q[0], by = q[1], bs = q[2];
          b.fillStyle = q[3]; b.strokeStyle = lineDk; b.lineWidth = 0.018;
          b.beginPath(); rrect(b, bx - bs / 2, by - bs, bs, bs, 0.025); b.fill(); b.stroke();
          b.fillStyle = 'rgba(255,255,255,.75)';
          if (q[4] === 0) heartPath(b, bx, by - bs / 2, bs * 0.27); else if (q[4] === 1) starPath(b, bx, by - bs / 2, bs * 0.3, 0, 0.5, 0.2); else { b.beginPath(); b.arc(bx, by - bs / 2, bs * 0.22, 0, TAU); }
          b.fill();
          b.fillStyle = 'rgba(20,8,40,.2)'; b.fillRect(bx + bs * 0.22, by - bs + 0.02, bs * 0.26, bs - 0.04);
        });
        // shelf on the left wall: books, a plant and a star lamp
        b.fillStyle = mixHex(accent, '#FFFFFF', 0.25); b.strokeStyle = lineDk; b.lineWidth = 0.018;
        b.beginPath(); rrect(b, -2.62, -2.08, 0.86, 0.06, 0.02); b.fill(); b.stroke();
        [[-2.55, 0.08, 0.34, primary], [-2.46, 0.07, 0.3, glow], [-2.38, 0.09, 0.36, pink], [-2.28, 0.07, 0.27, accent]].forEach(function (q) {
          b.fillStyle = mixHex(q[3], '#FFFFFF', 0.25); b.beginPath(); rrect(b, q[0], -2.08 - q[2], q[1], q[2], 0.015); b.fill(); b.stroke();
          b.fillStyle = 'rgba(255,255,255,.5)'; b.fillRect(q[0] + 0.015, -2.08 - q[2] + 0.06, q[1] - 0.03, 0.02);
        });
        b.fillStyle = '#E9A47A'; b.beginPath(); b.moveTo(-2.06, -2.08); b.lineTo(-2.1, -2.22); b.lineTo(-1.88, -2.22); b.lineTo(-1.92, -2.08); b.closePath(); b.fill(); b.stroke();
        b.fillStyle = '#5DBE8A';
        [[-2.04, -2.36, -0.5], [-1.95, -2.38, 0.4], [-2.0, -2.42, 0]].forEach(function (q) { b.beginPath(); b.ellipse(q[0], q[1], 0.04, 0.11, q[2], 0, TAU); b.fill(); b.stroke(); });
        // a framed picture above the nightstand: rainbow over a cloud
        var pxc = Lx.ntx + 0.02, pyc = -2.42;
        b.fillStyle = mixHex(accent, '#FFFFFF', 0.35); b.beginPath(); rrect(b, pxc - 0.29, pyc - 0.23, 0.58, 0.46, 0.04); b.fill(); b.stroke();
        b.fillStyle = mixHex('#2A2A62', glow, 0.25); b.beginPath(); rrect(b, pxc - 0.22, pyc - 0.16, 0.44, 0.32, 0.02); b.fill();
        [pink, accent, '#9BE6A8', glow, primary].forEach(function (c, k) {
          b.strokeStyle = mixHex(c, '#FFFFFF', 0.2); b.lineWidth = 0.032;
          b.beginPath(); b.arc(pxc, pyc + 0.12, 0.2 - k * 0.032, Math.PI + 0.12, TAU - 0.12); b.stroke();
        });
        b.fillStyle = '#FFFFFF';
        [[-0.13, 0.1, 0.06], [-0.07, 0.08, 0.07], [-0.0, 0.11, 0.05], [0.09, 0.1, 0.055], [0.15, 0.11, 0.045]].forEach(function (q) { b.beginPath(); b.arc(pxc + q[0], pyc + q[1], q[2], 0, TAU); b.fill(); });
        // fade the room's edges into the host's backdrop
        b.save(); b.globalCompositeOperation = 'destination-in';
        g = b.createLinearGradient(-4.0, 0, 3.6, 0);
        g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.12, 'rgba(0,0,0,1)'); g.addColorStop(0.88, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        b.fillStyle = g; b.fillRect(uL - 1, vT - 1, uR - uL + 2, vB - vT + 2);
        g = b.createLinearGradient(0, vT, 0, Math.max(0.5, vB));
        var fz = 0.6 / (Math.max(0.5, vB) - vT);
        g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(fz, 'rgba(0,0,0,1)');
        g.addColorStop(clamp01((0.25 - vT) / (Math.max(0.5, vB) - vT)), 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0.15)');
        b.fillStyle = g; b.fillRect(uL - 1, vT - 1, uR - uL + 2, vB - vT + 2);
        b.restore();

        // ── back: the night sky through the window ──
        b.save(); b.beginPath(); winPath(b, 0); b.clip();
        g = b.createLinearGradient(0, WTOP - WAR, 0, SILL);
        g.addColorStop(0, '#0B1242'); g.addColorStop(0.55, mixHex('#1C2B72', glow, 0.18)); g.addColorStop(1, mixHex('#40468F', primary, 0.3));
        b.fillStyle = g; b.fillRect(WL - 0.1, WTOP - WAR - 0.1, WW + 0.2, SILL - WTOP + WAR + 0.2);
        for (i = 0; i < 46; i++) {
          x = sr(WL, WR); y = sr(WTOP - WAR, SILL - 0.25);
          b.fillStyle = 'rgba(255,255,255,' + sr(0.3, 0.85).toFixed(2) + ')';
          b.beginPath(); b.arc(x, y, sr(0.006, 0.016), 0, TAU); b.fill();
        }
        b.fillStyle = 'rgba(255,255,255,.08)';
        [[WX - 0.25, -2.05, 0.3, 0.06], [WX + 0.05, -2.0, 0.22, 0.07], [WX + 0.35, -2.25, 0.2, 0.045]].forEach(function (q) { b.beginPath(); b.ellipse(q[0], q[1], q[2], q[3], 0, 0, TAU); b.fill(); });
        // the sleepy crescent moon (glow, disc minus a shadow disc, a closed eye and a smile)
        g = b.createRadialGradient(MOON[0], MOON[1], MOON_R * 0.5, MOON[0], MOON[1], MOON_R * 3);
        g.addColorStop(0, 'rgba(255,244,200,.35)'); g.addColorStop(1, 'rgba(255,244,200,0)');
        b.fillStyle = g; b.beginPath(); b.arc(MOON[0], MOON[1], MOON_R * 3, 0, TAU); b.fill();
        var mc = document.createElement('canvas'), mpx = Math.max(8, Math.ceil(MOON_R * 2.4 * s * DPR));
        mc.width = mc.height = mpx;
        var mg = mc.getContext('2d'), mk = mpx / 2.4;
        mg.translate(mpx / 2, mpx / 2); mg.scale(mk, mk);
        g = mg.createRadialGradient(-0.3, -0.3, 0.1, 0, 0, 1);
        g.addColorStop(0, '#FFFCE8'); g.addColorStop(0.7, '#FFEFAE'); g.addColorStop(1, '#F6D77A');
        mg.fillStyle = g; mg.beginPath(); mg.arc(0, 0, 1, 0, TAU); mg.fill();
        mg.globalCompositeOperation = 'destination-out';
        mg.beginPath(); mg.arc(0.55, -0.32, 0.86, 0, TAU); mg.fill();
        mg.globalCompositeOperation = 'source-over';
        mg.strokeStyle = '#9A7A2A'; mg.lineWidth = 0.08; mg.lineCap = 'round';
        mg.beginPath(); mg.arc(-0.5, -0.05, 0.14, 0.3, Math.PI - 0.3); mg.stroke();
        mg.beginPath(); mg.arc(-0.42, 0.35, 0.13, 0.2, Math.PI - 0.6); mg.stroke();
        mg.fillStyle = 'rgba(255,140,140,.45)'; mg.beginPath(); mg.ellipse(-0.6, 0.2, 0.12, 0.07, 0, 0, TAU); mg.fill();
        b.drawImage(mc, MOON[0] - 1.2 * MOON_R, MOON[1] - 1.2 * MOON_R, 2.4 * MOON_R, 2.4 * MOON_R);
        mc.width = mc.height = 0;
        // hills, two round trees and a little house with a lit window
        var hz = SILL - 0.3;
        b.fillStyle = mixHex('#232C68', primary, 0.12); b.beginPath(); b.moveTo(WL - 0.1, SILL + 0.1);
        for (x = WL - 0.1; x <= WR + 0.1; x += 0.04) b.lineTo(x, hz + 0.04 * Math.sin(x * 5.2 + 1) - 0.06 * Math.cos(x * 2.3));
        b.lineTo(WR + 0.1, SILL + 0.1); b.closePath(); b.fill();
        b.fillStyle = '#121942'; b.beginPath(); b.moveTo(WL - 0.1, SILL + 0.1);
        for (x = WL - 0.1; x <= WR + 0.1; x += 0.04) b.lineTo(x, hz + 0.14 + 0.05 * Math.sin(x * 3.4 + 2.2));
        b.lineTo(WR + 0.1, SILL + 0.1); b.closePath(); b.fill();
        b.strokeStyle = hexA(mixHex(glow, '#FFFFFF', 0.5), 0.4); b.lineWidth = 0.01; b.beginPath();
        for (x = WL - 0.1; x <= WR + 0.1; x += 0.04) { y = hz + 0.04 * Math.sin(x * 5.2 + 1) - 0.06 * Math.cos(x * 2.3); if (x === WL - 0.1) b.moveTo(x, y); else b.lineTo(x, y); }
        b.stroke();
        [[WR - 0.16, 0.08], [WR - 0.3, 0.06]].forEach(function (q) {
          var tx = q[0], ty = hz + 0.14 + 0.05 * Math.sin(tx * 3.4 + 2.2);
          b.fillStyle = '#0D1236'; b.fillRect(tx - 0.008, ty - q[1] * 1.2, 0.016, q[1] * 1.2);
          b.beginPath(); b.arc(tx, ty - q[1] * 1.4, q[1] * 0.7, 0, TAU); b.fill();
        });
        var hx = WX + 0.12, hy = hz + 0.12;
        b.fillStyle = '#0F1640'; b.fillRect(hx - 0.07, hy - 0.08, 0.14, 0.1);
        b.beginPath(); b.moveTo(hx - 0.09, hy - 0.08); b.lineTo(hx, hy - 0.15); b.lineTo(hx + 0.09, hy - 0.08); b.closePath(); b.fill();
        b.fillStyle = '#FFD98A'; b.fillRect(hx - 0.022, hy - 0.06, 0.044, 0.036);
        g = b.createRadialGradient(hx, hy - 0.04, 0, hx, hy - 0.04, 0.12);
        g.addColorStop(0, 'rgba(255,214,130,.35)'); g.addColorStop(1, 'rgba(255,214,130,0)');
        b.fillStyle = g; b.fillRect(hx - 0.12, hy - 0.16, 0.24, 0.24);
        b.restore();

        // ── mid: window frame, transom bar, sill and a little flower pot ──
        var frameC = mixHex('#ECE4FA', primary, 0.1), frameSh = mixHex('#B5A6D8', primary, 0.2);
        m.beginPath(); winPath(m, 0.095); winPath(m, 0);
        m.fillStyle = '#21183C'; m.fill('evenodd');
        m.beginPath(); winPath(m, 0.08); winPath(m, 0);
        g = m.createLinearGradient(WL - 0.1, 0, WR + 0.1, 0);
        g.addColorStop(0, frameSh); g.addColorStop(0.2, frameC); g.addColorStop(0.8, frameC); g.addColorStop(1, frameSh);
        m.fillStyle = g; m.fill('evenodd');
        m.strokeStyle = hexA(lineDk, 0.6); m.lineWidth = 0.012; m.stroke();
        m.fillStyle = frameC; m.beginPath(); rrect(m, WL, WTOP - 0.03, WW, 0.06, 0.02); m.fill(); m.stroke();
        // sill
        m.fillStyle = frameSh; m.beginPath(); rrect(m, WL - 0.16, SILL - 0.01, WW + 0.32, 0.11, 0.03); m.fill(); m.stroke();
        m.fillStyle = frameC; m.beginPath(); rrect(m, WL - 0.16, SILL - 0.04, WW + 0.32, 0.06, 0.03); m.fill(); m.stroke();
        // flower pot on the sill
        var fpx = WL + 0.06;
        m.fillStyle = mixHex('#F2A27E', pink, 0.25); m.beginPath(); m.moveTo(fpx - 0.07, SILL - 0.04); m.lineTo(fpx - 0.09, SILL - 0.17);
        m.lineTo(fpx + 0.09, SILL - 0.17); m.lineTo(fpx + 0.07, SILL - 0.04); m.closePath(); m.fill(); m.stroke();
        m.strokeStyle = '#4FA877'; m.lineWidth = 0.014; m.beginPath(); m.moveTo(fpx, SILL - 0.17); m.quadraticCurveTo(fpx - 0.01, SILL - 0.26, fpx + 0.01, SILL - 0.33); m.stroke();
        m.fillStyle = '#6CC995'; m.beginPath(); m.ellipse(fpx - 0.04, SILL - 0.23, 0.04, 0.018, -0.5, 0, TAU); m.fill();
        for (i = 0; i < 5; i++) { m.fillStyle = mixHex(pink, '#FFFFFF', 0.3); m.beginPath(); m.arc(fpx + 0.01 + Math.cos(i * TAU / 5) * 0.035, SILL - 0.34 + Math.sin(i * TAU / 5) * 0.035, 0.026, 0, TAU); m.fill(); }
        m.fillStyle = '#FFE07A'; m.beginPath(); m.arc(fpx + 0.01, SILL - 0.34, 0.022, 0, TAU); m.fill();

        // ── curtains (own sprites, so they can billow when the window opens) ──
        buildCurtain(curL, -1); buildCurtain(curR, 1);

        // ── front: rod + valance, nightstand + lamp, the bed ──
        // rod and finials
        f.strokeStyle = '#B88A2E'; f.lineWidth = 0.045; f.beginPath(); f.moveTo(WL - 0.6, ROD); f.lineTo(WR + 0.6, ROD); f.stroke();
        f.strokeStyle = '#FFD77A'; f.lineWidth = 0.018; f.beginPath(); f.moveTo(WL - 0.6, ROD - 0.008); f.lineTo(WR + 0.6, ROD - 0.008); f.stroke();
        [WL - 0.64, WR + 0.64].forEach(function (fx) {
          g = f.createRadialGradient(fx - 0.015, ROD - 0.02, 0.005, fx, ROD, 0.055);
          g.addColorStop(0, '#FFF2BE'); g.addColorStop(1, '#D59A2C');
          f.fillStyle = g; f.beginPath(); f.arc(fx, ROD, 0.052, 0, TAU); f.fill(); f.strokeStyle = '#8A5A12'; f.lineWidth = 0.012; f.stroke();
        });
        // scalloped valance with pom-poms
        var vx0 = WL - 0.5, vx1 = WR + 0.5, nv = 7, vw = (vx1 - vx0) / nv;
        f.beginPath(); f.moveTo(vx0, ROD - 0.03); f.lineTo(vx1, ROD - 0.03); f.lineTo(vx1, ROD + 0.1);
        for (i = 0; i < nv; i++) { x = vx1 - i * vw; f.quadraticCurveTo(x - vw / 2, ROD + 0.23, x - vw, ROD + 0.1); }
        f.closePath();
        g = f.createLinearGradient(0, ROD - 0.03, 0, ROD + 0.2);
        g.addColorStop(0, mixHex(primary, '#FFFFFF', 0.45)); g.addColorStop(1, mixHex(primary, '#2A1450', 0.15));
        f.fillStyle = g; f.fill(); f.strokeStyle = lineDk; f.lineWidth = 0.016; f.stroke();
        f.strokeStyle = 'rgba(255,255,255,.55)'; f.lineWidth = 0.01; f.setLineDash([0.03, 0.025]);
        f.beginPath(); f.moveTo(vx1 - 0.01, ROD + 0.075);
        for (i = 0; i < nv; i++) { x = vx1 - i * vw; f.quadraticCurveTo(x - vw / 2, ROD + 0.18, x - vw, ROD + 0.075); }
        f.stroke(); f.setLineDash([]);
        for (i = 0; i <= nv; i++) { f.fillStyle = '#FFFFFF'; f.beginPath(); f.arc(vx1 - i * vw, ROD + 0.115, 0.026, 0, TAU); f.fill(); f.strokeStyle = hexA(lineDk, 0.5); f.lineWidth = 0.008; f.stroke(); }

        // nightstand (behind the headboard) with the mushroom lamp
        var nx = Lx.ntx, nsC = mixHex(accent, '#FFFFFF', 0.45), nsSh = mixHex(accent, '#7A4A6A', 0.4);
        f.fillStyle = nsSh; f.strokeStyle = lineDk; f.lineWidth = 0.018;
        f.beginPath(); rrect(f, nx - 0.24, -0.16, 0.06, 0.16, 0.02); f.fill(); f.stroke();
        f.beginPath(); rrect(f, nx + 0.18, -0.16, 0.06, 0.16, 0.02); f.fill(); f.stroke();
        g = f.createLinearGradient(nx - 0.28, 0, nx + 0.28, 0);
        g.addColorStop(0, nsC); g.addColorStop(1, mixHex(nsC, '#FFB880', 0.3));
        f.fillStyle = g; f.beginPath(); rrect(f, nx - 0.27, -0.9, 0.54, 0.76, 0.05); f.fill(); f.stroke();
        f.fillStyle = mixHex(nsC, '#FFFFFF', 0.3); f.beginPath(); rrect(f, nx - 0.31, -0.97, 0.62, 0.08, 0.03); f.fill(); f.stroke();
        f.strokeStyle = hexA(lineDk, 0.45); f.lineWidth = 0.012;
        f.beginPath(); rrect(f, nx - 0.21, -0.8, 0.42, 0.25, 0.03); f.stroke();
        f.beginPath(); rrect(f, nx - 0.21, -0.48, 0.42, 0.25, 0.03); f.stroke();
        [-0.675, -0.355].forEach(function (ky) { f.fillStyle = '#F4C25A'; f.beginPath(); f.arc(nx, ky, 0.028, 0, TAU); f.fill(); f.strokeStyle = '#8A5A12'; f.lineWidth = 0.01; f.stroke(); });
        // the mushroom nightlight
        f.fillStyle = '#FFF2DC'; f.strokeStyle = '#8A4A2A'; f.lineWidth = 0.016;
        f.beginPath(); f.ellipse(nx, -0.975, 0.12, 0.025, 0, 0, TAU); f.fill(); f.stroke();
        f.beginPath(); f.moveTo(nx - 0.05, -0.98); f.quadraticCurveTo(nx - 0.06, -1.1, nx - 0.045, -1.17); f.lineTo(nx + 0.045, -1.17);
        f.quadraticCurveTo(nx + 0.06, -1.1, nx + 0.05, -0.98); f.closePath(); f.fill(); f.stroke();
        g = f.createRadialGradient(nx, -1.15, 0.02, nx, -1.2, 0.22);
        g.addColorStop(0, '#FFF7DE'); g.addColorStop(0.55, mixHex('#FFC07A', accent, 0.35)); g.addColorStop(1, mixHex('#FF8E70', pink, 0.35));
        f.fillStyle = g; f.beginPath(); f.moveTo(nx - 0.2, -1.16);
        f.bezierCurveTo(nx - 0.21, -1.42, nx + 0.21, -1.42, nx + 0.2, -1.16);
        f.quadraticCurveTo(nx, -1.11, nx - 0.2, -1.16); f.closePath(); f.fill(); f.stroke();
        f.fillStyle = 'rgba(255,255,255,.85)';
        [[-0.1, -1.24, 0.03], [0.02, -1.3, 0.036], [0.11, -1.22, 0.026], [-0.03, -1.2, 0.02]].forEach(function (q) { f.beginPath(); f.arc(nx + q[0], q[1], q[2], 0, TAU); f.fill(); });

        // bed: rail and legs
        var wood = mixHex(primary, '#FFFFFF', 0.55), woodSh = mixHex(primary, '#3A2458', 0.25);
        f.strokeStyle = lineDk; f.lineWidth = 0.018;
        g = f.createLinearGradient(0, -0.4, 0, -0.2); g.addColorStop(0, wood); g.addColorStop(1, woodSh);
        f.fillStyle = woodSh; f.beginPath(); rrect(f, -1.48, -0.26, 0.11, 0.26, 0.03); f.fill(); f.stroke();
        f.beginPath(); rrect(f, 1.2, -0.26, 0.11, 0.26, 0.03); f.fill(); f.stroke();
        f.fillStyle = g; f.beginPath(); rrect(f, -1.5, -0.4, 2.88, 0.17, 0.05); f.fill(); f.stroke();
        // mattress + sheet
        g = f.createLinearGradient(0, MAT, 0, -0.38);
        g.addColorStop(0, '#F7F3FF'); g.addColorStop(1, mixHex('#C9BFEA', glow, 0.15));
        f.fillStyle = g; f.beginPath(); rrect(f, -1.46, MAT - 0.02, 2.84, 0.5, 0.08); f.fill(); f.stroke();
        f.strokeStyle = hexA(mixHex(glow, primary, 0.4), 0.55); f.lineWidth = 0.02;
        f.beginPath(); f.moveTo(QX1, MAT + 0.12); f.lineTo(1.34, MAT + 0.12); f.stroke();
        f.strokeStyle = 'rgba(255,255,255,.7)'; f.lineWidth = 0.012; f.setLineDash([0.03, 0.03]);
        f.beginPath(); f.moveTo(QX1, MAT + 0.155); f.lineTo(1.34, MAT + 0.155); f.stroke(); f.setLineDash([]);
        // the patchwork quilt
        var QCOL = [mixHex(primary, '#FFFFFF', 0.42), mixHex(accent, '#FFFFFF', 0.32), mixHex(glow, '#FFFFFF', 0.38), mixHex(pink, '#FFFFFF', 0.4), mixHex(primary, '#FFFFFF', 0.68)];
        var qline = mixHex(primary, '#1A0D30', 0.62);
        var quilt = function (c) {
          c.beginPath();
          c.moveTo(QX0 + 0.07, QTOP + 0.005);
          c.bezierCurveTo(-0.95, QTOP - 0.05, -0.25, QTOP - 0.035, QX1, QTOP + 0.005);
          c.lineTo(QX1 + 0.025, QBOT - 0.04);
          var nq = 9, qw = (QX1 + 0.025 - (QX0 - 0.05)) / nq;
          for (var k = 0; k < nq; k++) { var xa = QX1 + 0.025 - k * qw; c.quadraticCurveTo(xa - qw / 2, QBOT + 0.075, xa - qw, QBOT - 0.04); }
          c.bezierCurveTo(QX0 - 0.07, -0.5, QX0 - 0.06, QTOP + 0.06, QX0 + 0.07, QTOP + 0.005);
          c.closePath();
        };
        f.fillStyle = qline; quilt(f); f.lineWidth = 0.034; f.strokeStyle = qline; f.stroke();
        f.save(); quilt(f); f.clip();
        var rows = [QTOP - 0.06, -0.8, -0.62, -0.44, QBOT + 0.1], cw = 0.255;
        for (var r = 0; r < rows.length - 1; r++) {
          for (x = QX0 - 0.08, j = 0; x < QX1 + 0.05; x += cw, j++) {
            var pc = QCOL[(j + r * 2) % QCOL.length], y0 = rows[r], y1 = rows[r + 1];
            f.fillStyle = pc; f.fillRect(x, y0, cw + 0.003, y1 - y0 + 0.003);
            g = f.createRadialGradient(x + cw * 0.4, y0 + (y1 - y0) * 0.35, 0.01, x + cw / 2, y0 + (y1 - y0) / 2, cw * 0.75);
            g.addColorStop(0, 'rgba(255,255,255,.3)'); g.addColorStop(1, 'rgba(60,30,90,.16)');
            f.fillStyle = g; f.fillRect(x, y0, cw, y1 - y0);
            var mx2 = x + cw / 2, my2 = (y0 + y1) / 2, mt = (j + r) % 3;
            if (r === 0) continue;
            f.fillStyle = 'rgba(255,255,255,.7)';
            if (mt === 0) { heartPath(f, mx2, my2, 0.045); f.fill(); }
            else if (mt === 1) { starPath(f, mx2, my2, 0.05, 0, 0.5, 0.2); f.fill(); }
            else { for (var d = 0; d < 4; d++) { f.beginPath(); f.arc(mx2 + (d % 2 ? 0.05 : -0.05), my2 + (d < 2 ? -0.04 : 0.04), 0.016, 0, TAU); f.fill(); } }
          }
        }
        f.strokeStyle = 'rgba(255,255,255,.75)'; f.lineWidth = 0.011; f.setLineDash([0.028, 0.022]);
        f.beginPath();
        for (r = 1; r < rows.length - 1; r++) { f.moveTo(QX0 - 0.1, rows[r]); f.lineTo(QX1 + 0.05, rows[r]); }
        for (x = QX0 - 0.08 + cw; x < QX1 + 0.05; x += cw) { f.moveTo(x, QTOP - 0.06); f.lineTo(x, QBOT + 0.1); }
        f.stroke(); f.setLineDash([]);
        g = f.createLinearGradient(0, QTOP, 0, QBOT + 0.08);
        g.addColorStop(0, 'rgba(255,255,255,.18)'); g.addColorStop(0.18, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(25,10,55,.3)');
        f.fillStyle = g; f.fillRect(QX0 - 0.1, QTOP - 0.1, QX1 - QX0 + 0.2, QBOT - QTOP + 0.25);
        // turned-down sheet at the head end
        f.fillStyle = '#F8F5FF'; f.fillRect(QX1 - 0.12, QTOP - 0.1, 0.2, QBOT - QTOP + 0.2);
        f.strokeStyle = hexA(mixHex(glow, primary, 0.4), 0.6); f.lineWidth = 0.02; f.beginPath(); f.moveTo(QX1 - 0.06, QTOP - 0.1); f.lineTo(QX1 - 0.06, QBOT + 0.1); f.stroke();
        f.restore();
        f.strokeStyle = qline; f.lineWidth = 0.016; quilt(f); f.stroke();
        f.strokeStyle = qline; f.lineWidth = 0.012; f.beginPath(); f.moveTo(QX1 - 0.12, QTOP - 0.01); f.lineTo(QX1 - 0.12 + 0.012, QBOT - 0.03); f.stroke();
        // lace along the hem
        var nq2 = 9, qw2 = (QX1 + 0.025 - (QX0 - 0.05)) / nq2;
        f.fillStyle = 'rgba(255,255,255,.9)';
        for (i = 0; i < nq2; i++) {
          var xa2 = QX1 + 0.025 - i * qw2 - qw2 / 2;
          for (j = -1; j <= 1; j++) { f.beginPath(); f.arc(xa2 + j * qw2 * 0.28, QBOT + 0.035 - Math.abs(j) * 0.022, 0.017, 0, TAU); f.fill(); }
        }
        // headboard (heart cut-out, ball finial) and footboard
        var board = function (x0, x1, top, heart) {
          var xm = (x0 + x1) / 2;
          f.beginPath(); f.moveTo(x0, 0); f.lineTo(x0, top + 0.16); f.quadraticCurveTo(x0, top, xm, top); f.quadraticCurveTo(x1, top, x1, top + 0.16); f.lineTo(x1, 0); f.closePath();
          g = f.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, mixHex(wood, '#FFFFFF', 0.35)); g.addColorStop(0.5, wood); g.addColorStop(1, woodSh);
          f.fillStyle = g; f.fill(); f.strokeStyle = lineDk; f.lineWidth = 0.02; f.stroke();
          f.strokeStyle = 'rgba(255,255,255,.35)'; f.lineWidth = 0.014; f.beginPath(); f.moveTo(x0 + 0.04, -0.05); f.lineTo(x0 + 0.04, top + 0.16); f.stroke();
          if (heart) { f.fillStyle = mixHex(primary, '#2A1450', 0.35); heartPath(f, xm, top + 0.3, 0.075); f.fill(); f.strokeStyle = lineDk; f.lineWidth = 0.012; f.stroke(); }
          g = f.createRadialGradient(xm - 0.02, top - 0.07, 0.005, xm, top - 0.05, 0.07);
          g.addColorStop(0, '#FFF2BE'); g.addColorStop(1, '#D59A2C');
          f.fillStyle = g; f.beginPath(); f.arc(xm, top - 0.045, 0.06, 0, TAU); f.fill(); f.strokeStyle = '#8A5A12'; f.lineWidth = 0.012; f.stroke();
        };
        board(HB0, HB1, HBT, true);
        board(FB0, FB1, FBT, true);
        // moonbeam through the window across the bed
        f.save(); f.globalCompositeOperation = 'lighter';
        g = f.createLinearGradient(WX, WTOP, WX + 0.9, -0.35);
        g.addColorStop(0, hexA(mixHex(glow, '#FFFFFF', 0.6), 0.13)); g.addColorStop(0.6, hexA(mixHex(glow, '#FFFFFF', 0.6), 0.06)); g.addColorStop(1, hexA(glow, 0));
        f.fillStyle = g; f.beginPath(); f.moveTo(WL + 0.05, WTOP); f.lineTo(WR - 0.05, WTOP); f.lineTo(WR + 0.95, -0.32); f.lineTo(WL + 0.6, -0.32); f.closePath(); f.fill();
        f.restore();
      }

      // curtain sprite: side -1 = left of the window, +1 = right (mirrored)
      function buildCurtain(c, side) {
        var bx0 = WL - 0.56, bx1 = WL + 0.34, by0 = ROD - 0.05, by1 = -1.22;
        c.width = Math.max(1, Math.ceil((bx1 - bx0) * s * DPR)); c.height = Math.max(1, Math.ceil((by1 - by0) * s * DPR));
        var g = c.getContext('2d'), gr, k;
        g.setTransform(DPR * s, 0, 0, DPR * s, -bx0 * DPR * s, -by0 * DPR * s);
        if (side > 0) { g.translate(bx0 + bx1, 0); g.scale(-1, 1); }
        g.lineJoin = 'round'; g.lineCap = 'round';
        var xo = WL - 0.42, xi = WL + 0.26, TX = WL - 0.14, TY = -2.12, CB = -1.3;
        var path = function () {
          g.beginPath(); g.moveTo(xo, ROD + 0.01); g.lineTo(xi, ROD + 0.01);
          g.bezierCurveTo(xi, -2.72, TX + 0.14, -2.36, TX + 0.07, TY);
          g.bezierCurveTo(TX + 0.13, -1.86, WL + 0.11, -1.56, WL + 0.07, CB);
          g.bezierCurveTo(WL - 0.06, CB + 0.05, WL - 0.28, CB - 0.04, WL - 0.46, CB + 0.02);
          g.bezierCurveTo(WL - 0.44, -1.7, TX - 0.12, -1.95, TX - 0.09, TY);
          g.bezierCurveTo(TX - 0.17, -2.4, xo - 0.02, -2.8, xo, ROD + 0.01);
          g.closePath();
        };
        var cc = mixHex(primary, '#FFFFFF', 0.3), cl = mixHex(primary, '#FFFFFF', 0.55), cd = mixHex(primary, '#241040', 0.38);
        gr = g.createLinearGradient(WL - 0.46, 0, WL + 0.26, 0);
        for (k = 0; k <= 8; k++) gr.addColorStop(k / 8, k % 2 ? cd : (k === 0 || k === 8 ? cc : cl));
        g.fillStyle = gr; path(); g.fill();
        g.save(); path(); g.clip();
        g.fillStyle = 'rgba(255,255,255,.3)';
        for (var yy = ROD + 0.08, row = 0; yy < CB; yy += 0.12, row++)
          for (var xx = WL - 0.5 + (row % 2) * 0.07; xx < WL + 0.3; xx += 0.14) { g.beginPath(); g.arc(xx, yy, 0.014, 0, TAU); g.fill(); }
        gr = g.createLinearGradient(0, ROD, 0, CB);
        gr.addColorStop(0, 'rgba(30,10,60,.25)'); gr.addColorStop(0.3, 'rgba(30,10,60,0)'); gr.addColorStop(1, 'rgba(30,10,60,.2)');
        g.fillStyle = gr; g.fillRect(WL - 0.6, ROD, 1.0, CB - ROD + 0.1);
        g.strokeStyle = hexA(cd, 0.6); g.lineWidth = 0.012;
        [[-0.3, -0.04], [-0.12, 0.02], [0.08, 0.06]].forEach(function (q) {
          g.beginPath(); g.moveTo(WL + q[0], ROD + 0.02); g.quadraticCurveTo(WL + q[0] * 0.6, -2.5, TX + q[1], TY);
          g.quadraticCurveTo(TX + q[1] * 2.5, -1.7, WL + q[0] * 1.2 - 0.05, CB); g.stroke();
        });
        g.restore();
        g.strokeStyle = mixHex(primary, '#140826', 0.65); g.lineWidth = 0.016; path(); g.stroke();
        // lace trim down the inner edge
        g.fillStyle = 'rgba(255,255,255,.85)';
        for (k = 0; k <= 10; k++) {
          var u = k / 10, ix, iy;
          if (u < 0.5) { var v = u / 0.5, m1 = 1 - v; ix = m1 * m1 * m1 * xi + 3 * m1 * m1 * v * xi + 3 * m1 * v * v * (TX + 0.14) + v * v * v * (TX + 0.07); iy = m1 * m1 * m1 * (ROD + 0.01) + 3 * m1 * m1 * v * -2.72 + 3 * m1 * v * v * -2.36 + v * v * v * TY; }
          else { var w2 = (u - 0.5) / 0.5, m2 = 1 - w2; ix = m2 * m2 * m2 * (TX + 0.07) + 3 * m2 * m2 * w2 * (TX + 0.13) + 3 * m2 * w2 * w2 * (WL + 0.11) + w2 * w2 * w2 * (WL + 0.07); iy = m2 * m2 * m2 * TY + 3 * m2 * m2 * w2 * -1.86 + 3 * m2 * w2 * w2 * -1.56 + w2 * w2 * w2 * CB; }
          g.beginPath(); g.arc(ix + 0.012, iy, 0.019, 0, TAU); g.fill();
        }
        // tie-back ribbon with a bow
        g.fillStyle = mixHex(accent, '#FFFFFF', 0.15); g.strokeStyle = mixHex(accent, '#5A3010', 0.6); g.lineWidth = 0.012;
        g.beginPath(); g.ellipse(TX, TY, 0.15, 0.042, 0, 0, TAU); g.fill(); g.stroke();
        g.beginPath(); g.ellipse(TX - 0.07, TY - 0.02, 0.07, 0.04, 0.5, 0, TAU); g.fill(); g.stroke();
        g.beginPath(); g.ellipse(TX + 0.07, TY - 0.02, 0.07, 0.04, -0.5, 0, TAU); g.fill(); g.stroke();
        g.beginPath(); g.moveTo(TX - 0.01, TY); g.lineTo(TX - 0.06, TY + 0.13); g.lineTo(TX - 0.02, TY + 0.12); g.closePath(); g.fill(); g.stroke();
        g.beginPath(); g.moveTo(TX + 0.01, TY); g.lineTo(TX + 0.05, TY + 0.14); g.lineTo(TX + 0.08, TY + 0.11); g.closePath(); g.fill(); g.stroke();
        g.beginPath(); g.arc(TX, TY - 0.005, 0.03, 0, TAU); g.fill(); g.stroke();
        c.bx0 = bx0; c.by0 = by0; c.bw = bx1 - bx0; c.bh = by1 - by0;
      }

      function fit() {
        W = root.clientWidth || window.innerWidth || 342;
        H = root.clientHeight || window.innerHeight || 455;
        DPR = Math.min(window.devicePixelRatio || 1, 2);
        cv.width = Math.max(1, Math.round(W * DPR));
        cv.height = Math.max(1, Math.round(H * DPR));
        layout();
        buildLayers();
      }
      fit();
      window.addEventListener('resize', fit);

      // ─── sprites (off-DOM) ───
      function mkGlow(c0, c1, c2, c3) {
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, c0); gr.addColorStop(0.2, c1); gr.addColorStop(0.5, c2); gr.addColorStop(1, c3);
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
      }
      var spr = mkGlow('rgba(255,255,236,1)', 'rgba(255,234,165,.8)', 'rgba(255,208,115,.24)', 'rgba(255,208,115,0)');
      var lampGlow = mkGlow('rgba(255,236,200,.9)', 'rgba(255,200,140,.55)', 'rgba(255,170,110,.16)', 'rgba(255,170,110,0)');
      var aura = mkGlow(hexA(mixHex(glow, '#FFFFFF', 0.6), 0.9), hexA(mixHex(glow, '#FFFFFF', 0.3), 0.5), hexA(glow, 0.14), hexA(glow, 0));
      var pinkGlow = mkGlow('rgba(255,250,252,1)', hexA(mixHex(primary, '#FFFFFF', 0.5), 0.75), hexA(primary, 0.22), hexA(primary, 0));
      var coinSpr = (function () {
        var c = document.createElement('canvas'); c.width = c.height = 128;
        var g = c.getContext('2d'); g.translate(64, 64);
        g.fillStyle = '#B5730E'; g.beginPath(); g.arc(0, 3, 58, 0, TAU); g.fill();
        var cg = g.createRadialGradient(-18, -22, 6, 0, 0, 60);
        cg.addColorStop(0, '#FFF9D8'); cg.addColorStop(0.45, '#FFD94F'); cg.addColorStop(1, '#E39A17');
        g.fillStyle = cg; g.beginPath(); g.arc(0, 0, 57, 0, TAU); g.fill();
        g.strokeStyle = '#9C5F08'; g.lineWidth = 4; g.stroke();
        g.strokeStyle = 'rgba(255,250,215,.85)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 46, 0, TAU); g.stroke();
        g.strokeStyle = 'rgba(170,105,10,.55)'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 42.5, 0, TAU); g.stroke();
        starPath(g, 0, 2.5, 27, 0, 0.5, 0.18); g.fillStyle = '#E9A825'; g.fill(); g.strokeStyle = '#A8670A'; g.lineWidth = 3; g.stroke();
        starPath(g, -1.5, 0, 24, 0, 0.5, 0.18); g.fillStyle = '#FFE68C'; g.fill();
        g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(-22, -29, 14, 6, -0.7, 0, TAU); g.fill();
        return c;
      })();

      // gradients that live in a character's own unit frame are made once
      var wingU = ctx.createRadialGradient(0.05, -0.05, 0.02, 0.32, -0.36, 0.62);
      wingU.addColorStop(0, 'rgba(255,255,255,.95)'); wingU.addColorStop(0.35, hexA(mixHex(glow, '#FFFFFF', 0.5), 0.74));
      wingU.addColorStop(0.75, hexA(mixHex(glow, '#FFFFFF', 0.15), 0.62)); wingU.addColorStop(1, hexA(mixHex(glow, primary, 0.6), 0.7));
      var wingL = ctx.createRadialGradient(0.04, 0.02, 0.02, 0.24, 0.14, 0.42);
      wingL.addColorStop(0, 'rgba(255,255,255,.92)'); wingL.addColorStop(0.45, hexA(mixHex(primary, '#FFFFFF', 0.5), 0.72)); wingL.addColorStop(1, hexA(primary, 0.66));
      var wingLine = hexA(mixHex(glow, '#FFFFFF', 0.75), 0.95);
      var FC = { skin: '#FFE1CE', skinLt: '#FFF3EA', skinSh: '#F4B99D', line: '#6E3427', hair: '#FFC65C', hairLt: '#FFEEA8', hairSh: '#E5952C', hairLine: '#8C4B14',
                 dress: primary, dressLt: mixHex(primary, '#FFFFFF', 0.5), dressDk: mixHex(primary, '#1C0A30', 0.3), dressLine: mixHex(primary, '#1C0A30', 0.66),
                 bag: mixHex('#FF8DBF', accent, 0.2), lash: '#2A1220' };
      FC.bagDk = mixHex(FC.bag, '#5A1030', 0.45);
      var hairG = ctx.createLinearGradient(0, -1.0, 0, -0.28);
      hairG.addColorStop(0, FC.hairLt); hairG.addColorStop(0.35, FC.hair); hairG.addColorStop(1, FC.hairSh);
      var faceG = ctx.createRadialGradient(-0.07, -0.68, 0.02, 0, -0.6, 0.27);
      faceG.addColorStop(0, FC.skinLt); faceG.addColorStop(0.6, FC.skin); faceG.addColorStop(1, FC.skinSh);
      var skirtG = ctx.createLinearGradient(0, -0.08, 0, 0.34);
      skirtG.addColorStop(0, FC.dressLt); skirtG.addColorStop(0.45, FC.dress); skirtG.addColorStop(1, FC.dressDk);
      var bodG = ctx.createLinearGradient(0, -0.34, 0, -0.05);
      bodG.addColorStop(0, mixHex(primary, '#FFFFFF', 0.25)); bodG.addColorStop(1, FC.dressDk);
      var irisG = ctx.createLinearGradient(0, -0.64, 0, -0.53);
      irisG.addColorStop(0, '#2A1240'); irisG.addColorStop(0.55, mixHex(primary, '#3A1A60', 0.5)); irisG.addColorStop(1, mixHex(glow, '#FFFFFF', 0.25));
      var TC = { fur: '#C98B57', lt: '#F3D2A4', sh: '#94592B', line: '#4A2812', pad: '#F9DFC0', nose: '#3A1D0E' };
      var furG = ctx.createRadialGradient(-0.1, -0.62, 0.04, 0, -0.45, 0.62);
      furG.addColorStop(0, '#E0A46B'); furG.addColorStop(0.55, TC.fur); furG.addColorStop(1, TC.sh);
      var toothG = ctx.createRadialGradient(-0.3, -0.45, 0.05, 0, 0, 1.1);
      toothG.addColorStop(0, '#FFFFFF'); toothG.addColorStop(0.6, '#F2F5FF'); toothG.addColorStop(1, '#C9D2EE');
      var pillowG = ctx.createLinearGradient(0, PCY - PHH, 0, PCY + PHH);
      pillowG.addColorStop(0, '#FFFFFF'); pillowG.addColorStop(0.6, '#F1ECFF'); pillowG.addColorStop(1, mixHex('#C7BCEB', glow, 0.18));

      // ─── particles ───
      var TCOL = ['#FFF6C8', '#FFFFFF', accent, mixHex(glow, '#FFFFFF', 0.4), mixHex(primary, '#FFFFFF', 0.45), '#FFD86B'];
      var SCOL = ['#FFE27A', '#FFFFFF', mixHex(primary, '#FFFFFF', 0.4), '#FFF3B8', mixHex(glow, '#FFFFFF', 0.3), accent];
      var skyTw = [];
      for (var k0 = 0; k0 < 7; k0++) skyTw.push({ x: WL + 0.1 + (k0 * 0.618) % 1 * (WW - 0.2), y: WTOP - 0.35 + ((k0 * 0.382) % 1) * 0.75, ph: rnd(0, TAU), rate: rnd(2, 4) });
      var shower = [];
      if (isSuper) for (var k1 = 0; k1 < 38; k1++)
        shower.push({ fx: (k1 * 0.618034 + 0.11) % 1, t0: ms(T.shower[0]) + (k1 / 38) * ms(T.shower[1] - T.shower[0]) + rnd(-60, 60), fd: rnd(1050, 1450),
                      coin: k1 % 2 === 0, sz: k1 % 2 === 0 ? rnd(0.06, 0.085) : rnd(0.05, 0.075), spin: rnd(5, 9), rot: rnd(0, TAU), sway: rnd(0.03, 0.08),
                      ph: rnd(0, TAU), col: SCOL[k1 % SCOL.length], stop: rnd(-0.05, 0.25) });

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

      // ─── drawing helpers (stage units unless noted) ───
      function stageXf() { ctx.setTransform(DPR * s, 0, 0, DPR * s, DPR * Lx.cx, DPR * Lx.fy); }
      function pxXf() { ctx.setTransform(DPR, 0, 0, DPR, 0, 0); }
      function glowDot(img, x, y, r, a) {
        if (a <= 0 || r <= 0) return;
        var ga = ctx.globalAlpha;
        ctx.globalAlpha = ga * (a > 1 ? 1 : a);
        ctx.drawImage(img, x - r, y - r, r * 2, r * 2);
        ctx.globalAlpha = ga;
      }
      function circ(x, y, r) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); }
      function ell(x, y, rx, ry, rot) { ctx.moveTo(x + rx * Math.cos(rot), y + rx * Math.sin(rot)); ctx.ellipse(x, y, Math.max(1e-4, rx), Math.max(1e-4, ry), rot, 0, TAU); }
      function capsule(ax, ay, ar, bx, by, br) {
        var dx = bx - ax, dy = by - ay, d = Math.sqrt(dx * dx + dy * dy) || 1e-6, nx = -dy / d, ny = dx / d;
        ctx.moveTo(ax - nx * ar, ay - ny * ar); ctx.lineTo(bx - nx * br, by - ny * br);
        ctx.lineTo(bx + nx * br, by + ny * br); ctx.lineTo(ax + nx * ar, ay + ny * ar); ctx.closePath();
        circ(ax, ay, ar); circ(bx, by, br);
      }
      function littleStar(x, y, r, rot, col, a) {
        if (a <= 0 || r <= 0) return;
        ctx.globalCompositeOperation = 'lighter';
        glowDot(spr, x, y, r * 3.2, 0.5 * a);
        ctx.globalCompositeOperation = 'source-over';
        var ga = ctx.globalAlpha; ctx.globalAlpha = ga * clamp01(a);
        starPath(ctx, x, y, r, rot, 0.48, 0.16);
        ctx.fillStyle = col; ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(x - r * 0.15, y - r * 0.2, r * 0.22, 0, TAU); ctx.fill();
        ctx.globalAlpha = ga;
      }
      function bigStar(x, y, r, rot, gA, t, sq) {
        ctx.globalCompositeOperation = 'lighter';
        glowDot(spr, x, y, r * (3.4 + 0.2 * Math.sin(t * 0.004)), 0.9 * gA);
        ctx.fillStyle = 'rgba(255,236,170,' + (0.12 * gA).toFixed(3) + ')';
        for (var i = 0; i < 8; i++) {
          var a = t * 0.0004 + i * TAU / 8, l = r * (i % 2 ? 2.2 : 3.1);
          ctx.beginPath(); ctx.moveTo(x + Math.cos(a - 0.1) * r * 0.6, y + Math.sin(a - 0.1) * r * 0.6);
          ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
          ctx.lineTo(x + Math.cos(a + 0.1) * r * 0.6, y + Math.sin(a + 0.1) * r * 0.6); ctx.closePath(); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
        ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1 + (sq || 0), 1 - (sq || 0) * 0.6);
        var g = ctx.createRadialGradient(-r * 0.25, -r * 0.3, r * 0.05, 0, 0, r * 1.05);
        g.addColorStop(0, '#FFFDEB'); g.addColorStop(0.45, '#FFE36B'); g.addColorStop(1, '#F6A825');
        starPath(ctx, 0, 0, r, 0, 0.5, 0.2);
        ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = '#E08A1C'; ctx.lineWidth = r * 0.08; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.75)';
        ctx.beginPath(); ctx.ellipse(-r * 0.2, -r * 0.33, r * 0.17, r * 0.08, -0.5, 0, TAU); ctx.fill();
        // a happy little face on the new star
        ctx.strokeStyle = '#9A5A10'; ctx.lineWidth = r * 0.07;
        ctx.beginPath(); ctx.arc(-r * 0.2, -r * 0.02, r * 0.1, Math.PI + 0.4, TAU - 0.4); ctx.stroke();
        ctx.beginPath(); ctx.arc(r * 0.2, -r * 0.02, r * 0.1, Math.PI + 0.4, TAU - 0.4); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, r * 0.12, r * 0.12, 0.3, Math.PI - 0.3); ctx.stroke();
        ctx.fillStyle = 'rgba(255,120,120,.45)';
        ctx.beginPath(); ctx.ellipse(-r * 0.38, r * 0.12, r * 0.1, r * 0.06, 0, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.ellipse(r * 0.38, r * 0.12, r * 0.1, r * 0.06, 0, 0, TAU); ctx.fill();
        ctx.restore();
      }
      function burst(x, y, since, r0, col) {
        if (since <= 0 || since > 1100) return;
        ctx.globalCompositeOperation = 'lighter';
        var fq = clamp01(since / 520);
        if (fq < 1) glowDot(spr, x, y, r0 * (2.4 + 3 * easeOut(fq)), 0.95 * (1 - fq));
        for (var ri = 0; ri < 3; ri++) {
          var rq = (since - ri * 110) / 640;
          if (rq <= 0 || rq >= 1) continue;
          ctx.strokeStyle = hexA(ri === 1 ? col : '#FFF6D2', 0.85 * Math.pow(1 - rq, 1.4));
          ctx.lineWidth = 0.012 + 0.03 * (1 - rq);
          ctx.beginPath(); ctx.arc(x, y, r0 * (1.2 + 3.2 * easeOut(rq)), 0, TAU); ctx.stroke();
        }
        var yq = clamp01(since / 560);
        if (yq < 1) {
          ctx.fillStyle = 'rgba(255,246,206,' + (0.8 * (1 - yq)).toFixed(3) + ')';
          for (var ry = 0; ry < 12; ry++) {
            var ya = ry / 12 * TAU + 0.12, l0 = r0 * 1.1, l1 = r0 * (1.6 + 3.2 * easeOut(yq)) * (ry % 2 ? 0.65 : 1);
            ctx.beginPath(); ctx.moveTo(x + Math.cos(ya - 0.07) * l0, y + Math.sin(ya - 0.07) * l0);
            ctx.lineTo(x + Math.cos(ya) * l1, y + Math.sin(ya) * l1);
            ctx.lineTo(x + Math.cos(ya + 0.07) * l0, y + Math.sin(ya + 0.07) * l0); ctx.closePath(); ctx.fill();
          }
        }
        var kq = clamp01(since / 760);
        if (kq < 1) {
          for (var sk = 0; sk < 10; sk++) {
            var ka = sk / 10 * TAU + 0.4, kr = r0 * (1.4 + 3.4 * easeOut(kq));
            ctx.fillStyle = hexA(sk % 3 === 0 ? accent : sk % 3 === 1 ? '#FFFFFF' : glow, 1 - kq);
            sparkPath(ctx, x + Math.cos(ka) * kr, y + Math.sin(ka) * kr, r0 * 0.55 * (1 - kq * 0.5)); ctx.fill();
          }
        }
        ctx.globalCompositeOperation = 'source-over';
      }

      // ─── the tooth (stage coords): mood 0 = looking, 1 = happy ^^, 2 = wide-eyed ───
      function drawTooth(x, y, r, rot, mood, lx, ly, a, shine) {
        if (a <= 0 || r <= 0) return;
        ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(r, r);
        var ga = ctx.globalAlpha; ctx.globalAlpha = ga * clamp01(a);
        if (shine > 0) { ctx.globalCompositeOperation = 'lighter'; glowDot(spr, 0, 0, 2.6, shine); ctx.globalCompositeOperation = 'source-over'; }
        toothPath(ctx); ctx.fillStyle = toothG; ctx.fill();
        ctx.strokeStyle = '#5B6A96'; ctx.lineWidth = 0.11; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.beginPath(); ctx.ellipse(-0.42, -0.55, 0.16, 0.08, -0.6, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,120,150,.5)';
        ctx.beginPath(); ctx.ellipse(-0.5, 0.05, 0.14, 0.08, 0, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.ellipse(0.5, 0.05, 0.14, 0.08, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#2A2440'; ctx.fillStyle = '#2A2440'; ctx.lineWidth = 0.09;
        if (mood === 1) {
          ctx.beginPath(); ctx.arc(-0.27, -0.12, 0.12, Math.PI + 0.35, TAU - 0.35); ctx.stroke();
          ctx.beginPath(); ctx.arc(0.27, -0.12, 0.12, Math.PI + 0.35, TAU - 0.35); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-0.15, 0.06); ctx.quadraticCurveTo(0, 0.3, 0.15, 0.06); ctx.closePath();
          ctx.fillStyle = '#B83A5A'; ctx.fill(); ctx.stroke();
        } else {
          var er = mood === 2 ? 0.15 : 0.125;
          for (var sd = -1; sd <= 1; sd += 2) {
            var ex = sd * 0.27 + lx * 0.05, ey = -0.15 + ly * 0.05;
            ctx.fillStyle = '#2A2440'; ctx.beginPath(); ctx.ellipse(ex, ey, er * 0.85, er, 0, 0, TAU); ctx.fill();
            ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(ex - er * 0.3, ey - er * 0.38, er * 0.36, 0, TAU); ctx.fill();
            ctx.beginPath(); ctx.arc(ex + er * 0.3, ey + er * 0.35, er * 0.16, 0, TAU); ctx.fill();
          }
          ctx.strokeStyle = '#2A2440';
          if (mood === 2) { ctx.fillStyle = '#B83A5A'; ctx.beginPath(); ctx.ellipse(0, 0.13, 0.07, 0.08, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
          else { ctx.beginPath(); ctx.arc(0, 0.0, 0.13, 0.4, Math.PI - 0.4); ctx.stroke(); }
        }
        ctx.globalAlpha = ga;
        ctx.restore();
      }
      function drawCoin(x, y, r, sx, a) {
        if (a <= 0 || r <= 0) return;
        var ga = ctx.globalAlpha; ctx.globalAlpha = ga * clamp01(a);
        ctx.save(); ctx.translate(x, y); ctx.scale(Math.max(0.06, Math.abs(sx)), 1);
        ctx.drawImage(coinSpr, -r * 1.1, -r * 1.1, r * 2.2, r * 2.2);
        ctx.restore();
        ctx.globalAlpha = ga;
      }
      function pillowPath(cx, cy, hw, hh) {
        ctx.beginPath();
        ctx.moveTo(cx - hw, cy - hh * 0.72);
        ctx.bezierCurveTo(cx - hw * 0.5, cy - hh * 1.25, cx + hw * 0.5, cy - hh * 1.25, cx + hw, cy - hh * 0.72);
        ctx.bezierCurveTo(cx + hw * 0.86, cy - hh * 0.2, cx + hw * 0.86, cy + hh * 0.3, cx + hw, cy + hh * 0.82);
        ctx.bezierCurveTo(cx + hw * 0.5, cy + hh * 1.08, cx - hw * 0.5, cy + hh * 1.08, cx - hw, cy + hh * 0.82);
        ctx.bezierCurveTo(cx - hw * 0.86, cy + hh * 0.3, cx - hw * 0.86, cy - hh * 0.2, cx - hw, cy - hh * 0.72);
        ctx.closePath();
      }
      function drawPillow(ang, t) {
        ctx.save();
        ctx.beginPath(); ctx.rect(-6, -6, HB0 + 6.005, 12); ctx.clip();
        // soft shadow on the sheet, shrinking as the pillow tips up
        ctx.fillStyle = 'rgba(40,20,80,' + (0.22 * (1 - ang * 1.2)).toFixed(3) + ')';
        ctx.beginPath(); ctx.ellipse(PCX + 0.02 + ang * 0.25, MAT + 0.005, PHW * (1 - ang * 0.6), 0.03, 0, 0, TAU); ctx.fill();
        ctx.translate(PIVX, PIVY); ctx.rotate(ang); ctx.translate(-PIVX, -PIVY);
        var puff = 1 + 0.015 * Math.sin(t * 0.004);
        var line = mixHex(primary, '#2A1A50', 0.62);
        pillowPath(PCX, PCY, PHW, PHH * puff); ctx.fillStyle = pillowG; ctx.fill();
        ctx.strokeStyle = line; ctx.lineWidth = 0.02; ctx.stroke();
        ctx.save(); pillowPath(PCX, PCY, PHW, PHH * puff); ctx.clip();
        ctx.fillStyle = 'rgba(120,100,190,.16)'; ctx.beginPath(); ctx.ellipse(PCX + 0.05, PCY + PHH * 0.9, PHW * 1.1, PHH * 0.55, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.ellipse(PCX - PHW * 0.3, PCY - PHH * 0.55, PHW * 0.42, PHH * 0.2, -0.08, 0, TAU); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = hexA(mixHex(primary, '#FFFFFF', 0.2), 0.7); ctx.lineWidth = 0.01; ctx.setLineDash([0.025, 0.02]);
        pillowPath(PCX, PCY, PHW * 0.84, PHH * puff * 0.7); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = mixHex(pink, '#FFFFFF', 0.25); heartPath(ctx, PCX, PCY - 0.005, 0.05); ctx.fill();
        ctx.strokeStyle = hexA(line, 0.6); ctx.lineWidth = 0.008; ctx.stroke();
        // lace frill on the left end
        ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = hexA(line, 0.5); ctx.lineWidth = 0.008;
        for (var i = 0; i < 4; i++) {
          var fy2 = PCY - PHH * 0.55 + i * PHH * 0.42, fx2 = PCX - PHW - 0.008 + Math.abs(i - 1.5) * 0.012;
          ctx.beginPath(); ctx.arc(fx2, fy2, 0.026, Math.PI * 0.5, Math.PI * 1.5); ctx.closePath(); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
      }
      function pillowCorner(ang, out) {   // the lifted (left, bottom) corner, stage coords
        var px = PCX - PHW - PIVX, py = PCY + PHH * 0.82 - PIVY, c = Math.cos(ang), sn = Math.sin(ang);
        out[0] = PIVX + px * c - py * sn; out[1] = PIVY + px * sn + py * c; return out;
      }

      // ─── the teddy bear (teddy units, origin on the seat) ───
      function drawTeddy(x, y, k, S) {
        ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        var LW = 0.028, br = 1 + S.breathe, i;
        ctx.fillStyle = 'rgba(25,10,50,.28)'; ctx.beginPath(); ctx.ellipse(0.02, -0.01, 0.4, 0.05, 0, 0, TAU); ctx.fill();
        var arm = function (sx, sy, a) {
          ctx.save(); ctx.translate(sx, sy); ctx.rotate(a);
          ctx.fillStyle = TC.line; ctx.beginPath(); ell(0, 0.11, 0.072 + LW, 0.135 + LW, 0); ctx.fill();
          ctx.fillStyle = furG; ctx.beginPath(); ell(0, 0.11, 0.072, 0.135, 0); ctx.fill();
          ctx.fillStyle = TC.pad; ctx.beginPath(); ell(0, 0.19, 0.045, 0.04, 0); ctx.fill();
          ctx.restore();
        };
        var sil = function (g) {
          ctx.beginPath();
          ell(0, -0.33, 0.25 + g, 0.25 * br + g, 0);
          ell(-0.17, -0.1, 0.125 + g, 0.105 + g, -0.25); ell(0.17, -0.1, 0.125 + g, 0.105 + g, 0.25);
        };
        ctx.fillStyle = TC.line; sil(LW); ctx.fill();
        ctx.fillStyle = furG; sil(0); ctx.fill();
        ctx.fillStyle = TC.lt; ctx.beginPath(); ell(0, -0.3, 0.15, 0.15 * br, 0); ctx.fill();
        ctx.fillStyle = mixHex(primary, '#FFFFFF', 0.35); heartPath(ctx, 0.02, -0.28, 0.055); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 0.008; ctx.setLineDash([0.015, 0.012]); ctx.stroke(); ctx.setLineDash([]);
        for (var sd = -1; sd <= 1; sd += 2) {
          ctx.fillStyle = TC.pad; ctx.beginPath(); ell(sd * 0.185, -0.085, 0.072, 0.062, 0); ctx.fill();
          for (i = -1; i <= 1; i++) { ctx.beginPath(); ell(sd * 0.185 + i * 0.04, -0.168 + Math.abs(i) * 0.012, 0.02, 0.018, 0); ctx.fill(); }
        }
        arm(-0.19, -0.43, S.armL);
        arm(0.19, -0.43, S.armR);
        // bow tie
        ctx.fillStyle = primary; ctx.strokeStyle = TC.line; ctx.lineWidth = 0.016;
        ctx.beginPath(); ctx.moveTo(0, -0.5); ctx.bezierCurveTo(-0.06, -0.56, -0.13, -0.56, -0.12, -0.5); ctx.bezierCurveTo(-0.13, -0.44, -0.06, -0.44, 0, -0.5);
        ctx.moveTo(0, -0.5); ctx.bezierCurveTo(0.06, -0.56, 0.13, -0.56, 0.12, -0.5); ctx.bezierCurveTo(0.13, -0.44, 0.06, -0.44, 0, -0.5);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = mixHex(primary, '#FFFFFF', 0.3); ctx.beginPath(); ell(0, -0.5, 0.03, 0.028, 0); ctx.fill(); ctx.stroke();
        // head
        ctx.save(); ctx.translate(0, -0.52); ctx.rotate(S.tilt); ctx.translate(0, 0.52 + S.lift);
        var hs = function (g) { ctx.beginPath(); circ(-0.2, -0.93, 0.088 + g); circ(0.2, -0.93, 0.088 + g); ell(0, -0.74, 0.27 + g, 0.245 + g, 0); };
        ctx.fillStyle = TC.line; hs(LW); ctx.fill();
        ctx.fillStyle = furG; hs(0); ctx.fill();
        ctx.fillStyle = TC.pad; ctx.beginPath(); circ(-0.2, -0.925, 0.05); circ(0.2, -0.925, 0.05); ctx.fill();
        ctx.fillStyle = TC.lt; ctx.beginPath(); ell(0, -0.655, 0.12, 0.088, 0); ctx.fill();
        ctx.fillStyle = 'rgba(255,240,220,.35)'; ctx.beginPath(); ell(-0.1, -0.86, 0.08, 0.04, -0.4); ctx.fill();
        ctx.fillStyle = TC.nose; ctx.beginPath(); ell(0, -0.69, 0.046, 0.032, 0); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ell(-0.014, -0.7, 0.014, 0.008, 0); ctx.fill();
        ctx.strokeStyle = TC.line; ctx.lineWidth = 0.02;
        ctx.beginPath(); ctx.moveTo(0, -0.66); ctx.lineTo(0, -0.638); ctx.stroke();
        if (S.smile > 0.5) {
          ctx.fillStyle = '#7A2A2A'; ctx.beginPath(); ctx.moveTo(-0.05, -0.636); ctx.quadraticCurveTo(0, -0.57, 0.05, -0.636); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else {
          ctx.beginPath(); ctx.arc(-0.024, -0.64, 0.024, 0.1, Math.PI - 0.3); ctx.stroke();
          ctx.beginPath(); ctx.arc(0.024, -0.64, 0.024, 0.3, Math.PI - 0.1); ctx.stroke();
        }
        for (sd = -1; sd <= 1; sd += 2) {
          var ex = sd * 0.105, ey = -0.765;
          ctx.strokeStyle = '#2A1408'; ctx.lineWidth = 0.022;
          if (S.eyes === 0 || S.open < 0.2) { ctx.beginPath(); ctx.arc(ex, ey - 0.018, 0.04, 0.35, Math.PI - 0.35); ctx.stroke(); }
          else if (S.eyes === 2) { ctx.beginPath(); ctx.arc(ex, ey + 0.02, 0.04, Math.PI + 0.35, TAU - 0.35); ctx.stroke(); }
          else {
            ctx.fillStyle = '#20100A'; ctx.beginPath(); ell(ex, ey, 0.04, 0.05 * S.open, 0); ctx.fill();
            ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); circ(ex - 0.013, ey - 0.018 * S.open, 0.015); ctx.fill();
            ctx.beginPath(); circ(ex + 0.014, ey + 0.016 * S.open, 0.007); ctx.fill();
          }
        }
        ctx.fillStyle = 'rgba(255,110,130,.45)';
        ctx.beginPath(); ell(-0.175, -0.67, 0.048, 0.026, 0); ell(0.175, -0.67, 0.048, 0.026, 0); ctx.fill();
        ctx.restore();
        ctx.restore();
      }
      function zee(x, y, w, a) {
        if (a <= 0) return;
        ctx.strokeStyle = 'rgba(255,255,255,' + (0.85 * a).toFixed(3) + ')'; ctx.lineWidth = w * 0.32;
        ctx.beginPath(); ctx.moveTo(x - w, y - w); ctx.lineTo(x + w, y - w); ctx.lineTo(x - w, y + w); ctx.lineTo(x + w, y + w); ctx.stroke();
      }

      // ─── the fairy (fairy units, origin at the waist, facing the viewer) ───
      var SHL = [-0.135, -0.275], SHR = [0.135, -0.275], AP = [0, 0, 0, 0];
      function armPts(S, a1, bend, ext) {
        var l1 = 0.135 + 0.02 * (ext || 0), l2 = 0.13 + 0.02 * (ext || 0);
        AP[0] = S[0] + Math.cos(a1) * l1; AP[1] = S[1] + Math.sin(a1) * l1;
        AP[2] = AP[0] + Math.cos(a1 + bend) * l2; AP[3] = AP[1] + Math.sin(a1 + bend) * l2;
        return AP;
      }
      function toStage(F, lx, ly, out) {
        var k = FS * F.sc, c = Math.cos(F.tilt), sn = Math.sin(F.tilt);
        out[0] = F.x + (lx * c - ly * sn) * k; out[1] = F.y + (lx * sn + ly * c) * k; return out;
      }
      function drawArm(S, a1, bend, ext) {
        var P = armPts(S, a1, bend, ext);
        ctx.fillStyle = FC.line; ctx.beginPath(); capsule(S[0], S[1], 0.036 + 0.017, P[0], P[1], 0.031 + 0.017); capsule(P[0], P[1], 0.031 + 0.017, P[2], P[3], 0.03 + 0.017); circ(P[2], P[3], 0.042 + 0.017); ctx.fill();
        ctx.fillStyle = FC.skin; ctx.beginPath(); capsule(S[0], S[1], 0.036, P[0], P[1], 0.031); capsule(P[0], P[1], 0.031, P[2], P[3], 0.03); circ(P[2], P[3], 0.042); ctx.fill();
        return P;
      }
      function fEye(ex, ey, side, mode, open, lx, ly) {
        var rx = 0.058, ry = 0.074, i;
        ctx.strokeStyle = FC.lash; ctx.lineCap = 'round';
        if (mode === 2 || open < 0.15) {
          var hap = mode === 2;
          ctx.lineWidth = 0.024;
          ctx.beginPath();
          if (hap) ctx.arc(ex, ey + 0.025, 0.05, Math.PI + 0.4, TAU - 0.4); else ctx.arc(ex, ey - 0.012, 0.052, 0.35, Math.PI - 0.35);
          ctx.stroke();
          var oa = hap ? (side < 0 ? Math.PI + 0.4 : TAU - 0.4) : (side < 0 ? Math.PI - 0.35 : 0.35);
          var ox = ex + Math.cos(oa) * 0.05, oy = ey + (hap ? 0.025 : -0.012) + Math.sin(oa) * 0.05;
          ctx.lineWidth = 0.014; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + side * 0.03, oy + (hap ? -0.022 : 0.02)); ctx.stroke();
          return;
        }
        var o = Math.min(1, open), ryo = ry * o, cy = ey + ry * (1 - o) * 0.45;
        ctx.save();
        ctx.beginPath(); ctx.ellipse(ex, cy, rx, ryo, 0, 0, TAU); ctx.clip();
        ctx.fillStyle = '#FFFFFF'; ctx.fillRect(ex - rx, cy - ryo, rx * 2, ryo * 2);
        var ix = ex + lx * 0.014, iy = ey + 0.006 + ly * 0.012, ir = 0.052;
        ctx.save(); ctx.translate(ix - ex, iy - ey); ctx.fillStyle = irisG; ctx.beginPath(); ctx.arc(ex, ey, ir, 0, TAU); ctx.fill(); ctx.restore();
        ctx.fillStyle = '#16061E'; ctx.beginPath(); ctx.arc(ix, iy - 0.004, ir * 0.48, 0, TAU); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(ix - ir * 0.36, iy - ir * 0.42, ir * 0.38, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(ix + ir * 0.38, iy + ir * 0.36, ir * 0.16, 0, TAU); ctx.fill();
        sparkPath(ctx, ix + ir * 0.42, iy - ir * 0.5, ir * 0.22); ctx.fill();
        ctx.restore();
        ctx.lineWidth = 0.024;
        ctx.beginPath(); ctx.ellipse(ex, cy, rx, ryo, 0, Math.PI * 1.04, Math.PI * 1.96); ctx.stroke();
        ctx.lineWidth = 0.014;
        for (i = 0; i < 2; i++) {
          var la = side < 0 ? Math.PI + 0.22 + i * 0.36 : TAU - 0.22 - i * 0.36;
          var lx0 = ex + Math.cos(la) * rx, ly0 = cy + Math.sin(la) * ryo;
          ctx.beginPath(); ctx.moveTo(lx0, ly0); ctx.lineTo(lx0 + side * (0.028 - i * 0.006), ly0 - 0.022 + i * 0.006); ctx.stroke();
        }
      }
      function drawFairy(F, t) {
        var k = FS * F.sc, i, sd;
        ctx.save();
        ctx.translate(F.x, F.y); ctx.rotate(F.tilt); ctx.scale(k, k);
        var ga = ctx.globalAlpha; ctx.globalAlpha = ga * F.alpha;
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        // aura
        ctx.globalCompositeOperation = 'lighter';
        glowDot(aura, 0, -0.32, 1.05 + 0.08 * Math.sin(t * 0.006), 0.45 + 0.3 * F.far);
        ctx.globalCompositeOperation = 'source-over';
        // wings
        var fl = 0.6 + 0.4 * Math.cos(t * 0.055);
        for (sd = -1; sd <= 1; sd += 2) {
          ctx.save(); ctx.translate(sd * 0.04, -0.25); ctx.scale(sd * fl, 1);
          ctx.beginPath(); ctx.moveTo(0, 0);
          ctx.bezierCurveTo(0.0, -0.42, 0.38, -0.76, 0.64, -0.6);
          ctx.bezierCurveTo(0.83, -0.46, 0.55, -0.12, 0, 0);
          ctx.fillStyle = wingU; ctx.fill(); ctx.strokeStyle = wingLine; ctx.lineWidth = 0.022; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, 0.02);
          ctx.bezierCurveTo(0.24, -0.06, 0.5, 0.04, 0.47, 0.25);
          ctx.bezierCurveTo(0.43, 0.4, 0.14, 0.3, 0, 0.02);
          ctx.fillStyle = wingL; ctx.fill(); ctx.stroke();
          ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 0.012;
          ctx.beginPath(); ctx.moveTo(0.03, -0.03); ctx.quadraticCurveTo(0.24, -0.36, 0.56, -0.54);
          ctx.moveTo(0.05, -0.04); ctx.quadraticCurveTo(0.32, -0.2, 0.62, -0.42);
          ctx.moveTo(0.03, 0.03); ctx.quadraticCurveTo(0.22, 0.06, 0.4, 0.22); ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,' + (0.55 + 0.45 * Math.sin(t * 0.013 + sd * 2)).toFixed(3) + ')';
          sparkPath(ctx, 0.44, -0.46, 0.05); ctx.fill();
          sparkPath(ctx, 0.3, 0.14, 0.035); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.75)';
          ctx.beginPath(); circ(0.56, -0.5, 0.014); circ(0.2, -0.3, 0.012); circ(0.38, 0.22, 0.012); ctx.fill();
          ctx.restore();
        }
        // hair (back), bun and side locks
        var hb = function (g) {
          ctx.beginPath(); circ(0, -0.64, 0.31 + g); circ(0, -0.975, 0.1 + g);
          ell(-0.25, -0.46, 0.09 + g, 0.17 + g, 0.15); ell(0.25, -0.46, 0.09 + g, 0.17 + g, -0.15);
          circ(-0.28, -0.32, 0.068 + g); circ(0.28, -0.32, 0.068 + g);
        };
        ctx.fillStyle = FC.hairLine; hb(0.02); ctx.fill();
        ctx.fillStyle = hairG; hb(0); ctx.fill();
        ctx.strokeStyle = hexA(FC.hairSh, 0.8); ctx.lineWidth = 0.014;
        ctx.beginPath(); ctx.arc(0, -0.975, 0.055, -2.4, 0.6); ctx.stroke();
        // legs (dangling, kicking a little) with slippers
        for (sd = -1; sd <= 1; sd += 2) {
          var kick = Math.sin(t * 0.007 + sd * 1.3) * 0.035, lx0 = sd * 0.065, fx0 = lx0 + sd * 0.025 + kick, fy0 = 0.43 - Math.abs(kick) * 0.3;
          ctx.fillStyle = FC.line; ctx.beginPath(); capsule(lx0, 0.18, 0.042 + 0.016, fx0, fy0, 0.032 + 0.016); ctx.fill();
          ctx.fillStyle = FC.skin; ctx.beginPath(); capsule(lx0, 0.18, 0.042, fx0, fy0, 0.032); ctx.fill();
          ctx.fillStyle = FC.dressDk; ctx.strokeStyle = FC.dressLine; ctx.lineWidth = 0.014;
          ctx.beginPath(); ell(fx0 + sd * 0.012, fy0 + 0.02, 0.05, 0.032, sd * 0.3); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); circ(fx0 + sd * 0.035, fy0 + 0.005, 0.017); ctx.fill();
        }
        // underskirt tulle, then the petal skirt
        var sw = Math.sin(t * 0.005) * 0.015 - F.tilt * 0.08;
        ctx.fillStyle = 'rgba(255,255,255,.78)'; ctx.beginPath(); ctx.moveTo(-0.14, -0.04);
        ctx.bezierCurveTo(-0.24, 0.08, -0.33, 0.2, -0.38 + sw, 0.28);
        for (i = 0; i < 7; i++) { var ua = -0.38 + i * 0.76 / 7 + sw, ub = ua + 0.76 / 7; ctx.quadraticCurveTo((ua + ub) / 2, 0.36, ub, 0.28); }
        ctx.bezierCurveTo(0.33, 0.2, 0.24, 0.08, 0.14, -0.04); ctx.closePath(); ctx.fill();
        var skirt = function () {
          ctx.beginPath(); ctx.moveTo(-0.12, -0.07);
          ctx.bezierCurveTo(-0.2, 0.04, -0.3, 0.15, -0.355 + sw, 0.24);
          for (var j = 0; j < 5; j++) { var xa = -0.355 + j * 0.142 + sw, xb = xa + 0.142; ctx.quadraticCurveTo((xa + xb) / 2, 0.345, xb, 0.24); }
          ctx.bezierCurveTo(0.3, 0.15, 0.2, 0.04, 0.12, -0.07); ctx.closePath();
        };
        skirt(); ctx.fillStyle = skirtG; ctx.fill(); ctx.strokeStyle = FC.dressLine; ctx.lineWidth = 0.02; ctx.stroke();
        ctx.save(); skirt(); ctx.clip();
        ctx.strokeStyle = hexA(FC.dressLt, 0.85); ctx.lineWidth = 0.014;
        for (i = 1; i < 5; i++) { var px2 = -0.355 + i * 0.142 + sw; ctx.beginPath(); ctx.moveTo(px2 * 0.35, -0.06); ctx.quadraticCurveTo(px2 * 0.8, 0.1, px2, 0.25); ctx.stroke(); }
        ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ell(-0.1, 0.02, 0.05, 0.12, 0.35); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,' + (0.6 + 0.4 * Math.sin(t * 0.011)).toFixed(3) + ')';
        [[-0.2, 0.16], [0.05, 0.2], [0.21, 0.1], [-0.04, 0.08], [0.14, 0.25], [-0.26, 0.26]].forEach(function (q, j) { sparkPath(ctx, q[0] + sw * 0.6, q[1], j % 2 ? 0.022 : 0.03); ctx.fill(); });
        ctx.restore();
        // bodice + sash with a bow
        ctx.beginPath(); ctx.moveTo(-0.115, -0.05); ctx.lineTo(-0.13, -0.26);
        ctx.quadraticCurveTo(-0.07, -0.335, 0, -0.29); ctx.quadraticCurveTo(0.07, -0.335, 0.13, -0.26);
        ctx.lineTo(0.115, -0.05); ctx.closePath();
        ctx.fillStyle = bodG; ctx.fill(); ctx.strokeStyle = FC.dressLine; ctx.lineWidth = 0.02; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ell(-0.06, -0.2, 0.025, 0.06, 0.2); ctx.fill();
        ctx.fillStyle = mixHex(accent, '#FFFFFF', 0.2); ctx.beginPath(); rrect(ctx, -0.125, -0.095, 0.25, 0.05, 0.02); ctx.fill(); ctx.stroke();
        // neck, shoulders
        ctx.fillStyle = FC.skin; ctx.beginPath(); rrect(ctx, -0.035, -0.4, 0.07, 0.12, 0.03); ctx.fill();
        ctx.fillStyle = 'rgba(200,120,100,.25)'; ctx.fillRect(-0.035, -0.36, 0.07, 0.03);
        // bag strap across the bodice
        ctx.strokeStyle = FC.bagDk; ctx.lineWidth = 0.02; ctx.beginPath(); ctx.moveTo(0.11, -0.28); ctx.quadraticCurveTo(-0.02, -0.12, -0.21, -0.02); ctx.stroke();
        // arms (left: free / waving — in front of her hair when raised, right: the wand)
        var sleeve = function (sd) {
          ctx.fillStyle = FC.dressLt; ctx.strokeStyle = FC.dressLine; ctx.lineWidth = 0.018;
          ctx.beginPath(); ell(sd * 0.135, -0.285, 0.068, 0.058, sd * 0.3); ctx.fill(); ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ell(sd * 0.12, -0.305, 0.028, 0.016, sd * 0.3); ctx.fill();
        };
        var hlx = 0, hly = 0, PL;
        if (!F.armFront) { PL = drawArm(SHL, F.aL1, F.aL2); hlx = PL[2]; hly = PL[3]; }
        var PR = drawArm(SHR, F.aR1, F.aR2);
        var hrx = PR[2], hry = PR[3];
        sleeve(1); if (!F.armFront) sleeve(-1);
        // the bag (squashes when the tooth drops in)
        var bq = F.bag;
        ctx.save(); ctx.translate(-0.25, 0.12); ctx.scale(1 + 0.18 * bq, 1 - 0.2 * bq); ctx.translate(0.25, -0.12);
        ctx.fillStyle = FC.bag; ctx.strokeStyle = FC.bagDk; ctx.lineWidth = 0.018;
        ctx.beginPath(); ctx.moveTo(-0.325, -0.02); ctx.bezierCurveTo(-0.36, 0.08, -0.31, 0.13, -0.25, 0.13);
        ctx.bezierCurveTo(-0.19, 0.13, -0.14, 0.08, -0.175, -0.02); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = mixHex(FC.bag, '#FFFFFF', 0.35); ctx.beginPath(); ell(-0.25, -0.025, 0.085, 0.028, 0); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFFFFF'; heartPath(ctx, -0.25, 0.06, 0.03); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ell(-0.3, 0.04, 0.015, 0.035, 0.3); ctx.fill();
        ctx.restore();
        // ears (pointy), face
        for (sd = -1; sd <= 1; sd += 2) {
          ctx.beginPath(); ctx.moveTo(sd * 0.235, -0.66); ctx.quadraticCurveTo(sd * 0.34, -0.71, sd * 0.38, -0.77);
          ctx.quadraticCurveTo(sd * 0.34, -0.58, sd * 0.235, -0.56); ctx.closePath();
          ctx.fillStyle = FC.skin; ctx.fill(); ctx.strokeStyle = FC.line; ctx.lineWidth = 0.016; ctx.stroke();
          ctx.fillStyle = 'rgba(255,150,150,.4)'; ctx.beginPath(); ell(sd * 0.29, -0.66, 0.025, 0.012, sd * -0.6); ctx.fill();
        }
        ctx.beginPath(); ell(0, -0.6, 0.255, 0.235, 0);
        ctx.fillStyle = faceG; ctx.fill(); ctx.strokeStyle = FC.line; ctx.lineWidth = 0.018; ctx.stroke();
        fEye(-0.1, -0.585, -1, F.eyes === 2 ? 2 : 0, F.open, F.lx, F.ly);
        fEye(0.1, -0.585, 1, F.eyes >= 1 ? 2 : 0, F.open, F.lx, F.ly);
        ctx.fillStyle = 'rgba(255,120,140,.5)'; ctx.beginPath(); ell(-0.165, -0.495, 0.045, 0.025, 0); ell(0.165, -0.495, 0.045, 0.025, 0); ctx.fill();
        ctx.strokeStyle = FC.line; ctx.lineWidth = 0.016;
        if (F.mouth > 0.5) {
          ctx.beginPath(); ctx.moveTo(-0.045, -0.49); ctx.quadraticCurveTo(0, -0.41, 0.045, -0.49); ctx.closePath();
          ctx.fillStyle = '#9A2C40'; ctx.fill(); ctx.stroke();
          ctx.save(); ctx.clip(); ctx.fillStyle = '#FF8C9E'; ctx.beginPath(); ell(0, -0.435, 0.03, 0.02, 0); ctx.fill(); ctx.restore();
        } else { ctx.beginPath(); ctx.arc(0, -0.5, 0.035, 0.45, Math.PI - 0.45); ctx.stroke(); }
        // bangs
        ctx.beginPath(); ctx.moveTo(-0.285, -0.5);
        ctx.arc(0, -0.63, 0.31, Math.PI - 0.43, TAU + 0.43);
        ctx.quadraticCurveTo(0.28, -0.63, 0.205, -0.715);
        ctx.quadraticCurveTo(0.17, -0.66, 0.1, -0.695);
        ctx.quadraticCurveTo(0.05, -0.63, -0.02, -0.705);
        ctx.quadraticCurveTo(-0.09, -0.645, -0.165, -0.7);
        ctx.quadraticCurveTo(-0.25, -0.66, -0.285, -0.5);
        ctx.closePath();
        ctx.fillStyle = hairG; ctx.fill(); ctx.strokeStyle = FC.hairLine; ctx.lineWidth = 0.018; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ell(-0.1, -0.86, 0.09, 0.025, -0.35); ctx.fill();
        // the tooth tiara
        ctx.strokeStyle = '#A8700E'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(-0.17, -0.855); ctx.quadraticCurveTo(0, -0.935, 0.17, -0.855); ctx.stroke();
        ctx.strokeStyle = '#FFD65E'; ctx.lineWidth = 0.028; ctx.stroke();
        for (sd = -1; sd <= 1; sd += 2) { ctx.fillStyle = sd < 0 ? pink : glow; ctx.beginPath(); circ(sd * 0.11, -0.885, 0.024); ctx.fill(); ctx.strokeStyle = '#A8700E'; ctx.lineWidth = 0.01; ctx.stroke(); }
        ctx.save(); ctx.translate(0, -0.965); ctx.scale(0.078, 0.078);
        toothPath(ctx); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.strokeStyle = '#C8901A'; ctx.lineWidth = 0.28; ctx.stroke();
        ctx.fillStyle = 'rgba(190,210,255,.7)'; ctx.beginPath(); ell(0.25, -0.2, 0.25, 0.35, 0); ctx.fill();
        ctx.restore();
        ctx.fillStyle = 'rgba(255,255,255,' + (0.5 + 0.5 * Math.sin(t * 0.009)).toFixed(3) + ')'; sparkPath(ctx, 0.06, -1.04, 0.035); ctx.fill();
        if (F.armFront) { PL = drawArm(SHL, F.aL1, F.aL2, 1); hlx = PL[2]; hly = PL[3]; sleeve(-1); }
        // the wand in her right hand
        var wa = F.wA, wcx = Math.cos(wa), wsy = Math.sin(wa);
        var wx0 = hrx - wcx * 0.05, wy0 = hry - wsy * 0.05, wx1 = hrx + wcx * 0.33, wy1 = hry + wsy * 0.33;
        ctx.strokeStyle = '#8A5A12'; ctx.lineWidth = 0.034; ctx.beginPath(); ctx.moveTo(wx0, wy0); ctx.lineTo(wx1, wy1); ctx.stroke();
        ctx.strokeStyle = '#FFE08A'; ctx.lineWidth = 0.018; ctx.stroke();
        ctx.fillStyle = FC.skin; ctx.strokeStyle = FC.line; ctx.lineWidth = 0.016; ctx.beginPath(); circ(hrx, hry, 0.042); ctx.fill(); ctx.stroke();
        var stx = hrx + wcx * 0.4, sty = hry + wsy * 0.4, swr = 0.085 * (1 + 0.25 * F.cast);
        ctx.globalCompositeOperation = 'lighter';
        glowDot(spr, stx, sty, swr * (3.2 + 2.5 * F.cast), 0.7 + 0.3 * F.cast);
        ctx.globalCompositeOperation = 'source-over';
        starPath(ctx, stx, sty, swr, t * 0.003, 0.5, 0.2);
        ctx.fillStyle = '#FFE35E'; ctx.fill(); ctx.strokeStyle = '#D7881A'; ctx.lineWidth = 0.016; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); circ(stx - swr * 0.2, sty - swr * 0.25, swr * 0.25); ctx.fill();
        // waving hand on top (so it reads)
        ctx.fillStyle = FC.skin; ctx.strokeStyle = FC.line; ctx.lineWidth = 0.016; ctx.beginPath(); circ(hlx, hly, 0.042); ctx.fill(); ctx.stroke();
        F.tipX = stx; F.tipY = sty;
        ctx.globalAlpha = ga;
        ctx.restore();
        toStage(F, F.tipX, F.tipY, tipS);
      }

      // ─── where the fairy is at time t (pure function of t, so the dust trail can sample the past) ───
      var tmp = [0, 0], tipS = [0, 0], tmpS = [0, 0];
      function fpos(t, o) {
        var q, u;
        o.vis = t >= ms(T.fly[0]); o.inside = true; o.sc = 1; o.tilt = 0; o.far = 0;
        var bob = Math.sin(t * 0.0042) * 0.03, bobx = Math.sin(t * 0.0027) * 0.015;
        if (t < ms(T.fly[1])) {
          q = prog(t, T.fly); u = smooth(q);
          crPt(FLY, u, tmp); o.x = tmp[0]; o.y = tmp[1];
          var x0 = o.x;
          crPt(FLY, Math.min(1, u + 0.015), tmp);
          o.tilt = Math.max(-0.38, Math.min(0.38, (tmp[0] - x0) * 9)) * (1 - smooth((q - 0.8) / 0.2));
          o.sc = u < 0.2 ? lerp(0.1, 0.7, smooth(u / 0.2)) : lerp(0.7, 1, smooth((u - 0.2) / 0.16));
          o.far = 1 - smooth(u / 0.22);
          o.inside = u >= 0.2;
          var arr = smooth((q - 0.85) / 0.15); o.y += bob * arr; o.x += bobx * arr;
          return o;
        }
        if (T.go && t >= ms(T.go[0])) {
          q = easeInOut(prog(t, T.go));
          var mq = 1 - q, cxp = (H0[0] + W1[0]) / 2 - 0.3, cyp = Math.min(H0[1], W1[1]) - 0.3;
          o.x = mq * mq * H0[0] + 2 * mq * q * cxp + q * q * W1[0] + bobx;
          o.y = mq * mq * H0[1] + 2 * mq * q * cyp + q * q * W1[1] + bob;
          o.tilt = Math.sin(q * Math.PI) * 0.22;
          return o;
        }
        o.x = H0[0] + bobx; o.y = H0[1] + bob;
        return o;
      }
      var FF = { x: 0, y: 0, sc: 1, tilt: 0, alpha: 1, inside: true, vis: false, far: 0, aL1: 2.0, aL2: 0.3, aR1: 0.5, aR2: -1.1, wA: -0.9,
                 eyes: 0, open: 1, lx: 0, ly: 0, mouth: 0, bag: 0, cast: 0, tipX: 0, tipY: 0 };
      var TR = { x: 0, y: 0, sc: 1, tilt: 0, vis: false, inside: true, far: 0 };
      function lerpAng(a, b, k) { return a + (b - a) * k; }
      function aimArm(F, px, py) {      // point the wand arm at a stage point
        toStage(F, SHR[0], SHR[1], tmpS);
        var d = Math.atan2(py - tmpS[1], px - tmpS[0]) - F.tilt;
        return d;
      }

      // dust trail: one grain every 22 ms, each keeps its own jitter / colour by its index
      var EMIT = 22, NTR = 30;
      function drawTrail(t, outsideOnly) {
        var n0 = Math.floor(t / EMIT);
        ctx.globalCompositeOperation = 'lighter';
        for (var k = 0; k < NTR; k++) {
          var idx = n0 - k, te = idx * EMIT;
          if (te < ms(T.fly[0]) + 30) break;
          fpos(te, TR);
          if (outsideOnly !== !TR.inside) continue;
          var age = (t - te) / 1000, life = 1 - k / NTR;
          var h1 = hash(idx), h2 = hash(idx + 0.37), h3 = hash(idx + 0.71);
          var moving = te < ms(T.fly[1]) || (T.go && te > ms(T.go[0]) && te < ms(T.go[1]));
          var a = life * life * (moving ? 1 : 0.4) * (TR.inside ? 1 : 0.7);
          var x = TR.x + (h1 - 0.5) * 0.14 * TR.sc + Math.sin(age * 4 + h2 * 6) * 0.03;
          var y = TR.y + 0.05 * TR.sc + (h2 - 0.3) * 0.1 * TR.sc + age * 0.28;
          var r = (0.012 + 0.022 * h3) * (0.4 + 0.6 * TR.sc);
          var col = TCOL[Math.floor(h3 * TCOL.length) % TCOL.length];
          glowDot(spr, x, y, r * 3, a * 0.45);
          ctx.fillStyle = hexA(col, a);
          if (h1 > 0.6) { sparkPath(ctx, x, y, r * 1.8); ctx.fill(); } else { ctx.beginPath(); ctx.arc(x, y, r * 0.7, 0, TAU); ctx.fill(); }
        }
        ctx.globalCompositeOperation = 'source-over';
      }

      // the sprinkled dust → stars around the room
      var SPR_O = [H0[0] + 0.33, H0[1] - 0.64];
      function drawSprinkle(t) {
        if (t < ms(T.spr[0])) return;
        var t0s = ms(T.spr[0]) + 120;
        for (var i = 0; i < Lx.stars.length; i++) {
          var G = Lx.stars[i], st0 = t0s + i * 32, e = (t - st0) / 520;
          if (e <= 0) continue;
          var col = SCOL[i % SCOL.length];
          if (e < 1) {
            var ee = easeOut(e), dx = G[0] - SPR_O[0], dy = G[1] - SPR_O[1];
            var bend = 0.35 * Math.sin(Math.PI * ee) * (i % 2 ? 1 : -1);
            var x = SPR_O[0] + dx * ee - dy * bend * 0.3, y = SPR_O[1] + dy * ee + dx * bend * 0.3;
            ctx.globalCompositeOperation = 'lighter';
            glowDot(spr, x, y, 0.08, 0.8);
            for (var tr = 1; tr <= 3; tr++) {
              var e2 = easeOut(Math.max(0, e - tr * 0.05)), b2 = 0.35 * Math.sin(Math.PI * e2) * (i % 2 ? 1 : -1);
              glowDot(spr, SPR_O[0] + dx * e2 - dy * b2 * 0.3, SPR_O[1] + dy * e2 + dx * b2 * 0.3, 0.05, 0.5 * (1 - tr / 4));
            }
            ctx.fillStyle = hexA(col, 1); sparkPath(ctx, x, y, 0.03); ctx.fill();
            ctx.globalCompositeOperation = 'source-over';
          } else {
            var pe = clamp01((e - 1) * 520 / 260), tw = 0.78 + 0.22 * Math.sin(t * 0.006 + i * 1.7);
            var rr = 0.075 * (pe < 1 ? easeOutBack(pe) : tw) * (i % 3 === 0 ? 1.25 : 1);
            littleStar(G[0], G[1], rr, Math.sin(t * 0.002 + i) * 0.25, col, 1);
            if (pe < 1) { ctx.globalCompositeOperation = 'lighter'; glowDot(spr, G[0], G[1], 0.2 * (1 - pe), 0.7 * (1 - pe)); ctx.globalCompositeOperation = 'source-over'; }
            if (Math.sin(t * 0.0045 + i * 2.3) > 0.9) {
              ctx.globalCompositeOperation = 'lighter';
              ctx.fillStyle = 'rgba(255,255,240,.8)'; sparkPath(ctx, G[0], G[1], rr * 2.3); ctx.fill();
              ctx.globalCompositeOperation = 'source-over';
            }
          }
        }
      }

      function casement(side, a) {     // side -1: left casement (hinge on the left), +1: right
        var hx = side < 0 ? WL : WR, w = WW / 2, ca = Math.cos(a), sa = Math.sin(a);
        var fx = hx - side * w * ca, kk = 0.1 * sa;
        var q = function (u, v, o) {
          var tx = lerp(hx, fx, u), ty0 = lerp(WTOP, WTOP - kk, u), ty1 = lerp(SILL, SILL + kk, u);
          o[0] = tx; o[1] = lerp(ty0, ty1, v); return o;
        };
        var A = [0, 0], B = [0, 0], C = [0, 0], D = [0, 0];
        var quad = function (u0, v0, u1, v1) {
          q(u0, v0, A); q(u1, v0, B); q(u1, v1, C); q(u0, v1, D);
          ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.lineTo(C[0], C[1]); ctx.lineTo(D[0], D[1]); ctx.closePath();
        };
        var fc = ca < 0 ? mixHex('#CFC3EC', primary, 0.15) : mixHex('#F0EAFD', primary, 0.08);
        var fu = Math.min(0.4, 0.07 / Math.max(0.08, Math.abs(ca) * w));
        var panes = function () { quad(fu, 0.06, 0.5 - fu * 0.4, 0.48); quad(0.5 + fu * 0.4, 0.06, 1 - fu, 0.48); quad(fu, 0.52, 0.5 - fu * 0.4, 0.94); quad(0.5 + fu * 0.4, 0.52, 1 - fu, 0.94); };
        ctx.beginPath(); quad(0, 0, 1, 1); panes(); ctx.fillStyle = fc; ctx.fill('evenodd');
        ctx.strokeStyle = mixHex(primary, '#140826', 0.6); ctx.lineWidth = 0.012; ctx.stroke();
        ctx.beginPath(); panes();
        ctx.fillStyle = hexA(mixHex(glow, '#FFFFFF', 0.6), 0.12); ctx.fill();
        ctx.save(); ctx.clip();
        ctx.fillStyle = 'rgba(255,255,255,.2)';
        q(0.15, 0.0, A); q(0.4, 1, B);
        ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(A[0] + 0.08 * Math.abs(ca) + 0.02, A[1]); ctx.lineTo(B[0] + 0.08, B[1]); ctx.lineTo(B[0], B[1]); ctx.closePath(); ctx.fill();
        ctx.restore();
      }

      var raf = 0, killed = false, t0 = performance.now();
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280), i;
        cv.style.opacity = Math.min(clamp01(t / 220), gFade).toFixed(3);
        pxXf(); ctx.clearRect(0, 0, W, H);
        ctx.drawImage(back, 0, 0, W, H);
        stageXf();
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';

        // ── timings shared by several layers ──
        var tSwap = ms(T.swap), sinceSwap = t - tSwap;
        var liftQ = prog(t, T.lift), lowQ = prog(t, T.lower);
        var pAng = 0.4 * easeOutBack(liftQ) * (1 - easeOut(lowQ)) + (lowQ > 0 && lowQ < 1 ? 0.03 * Math.sin(lowQ * Math.PI * 2) * (1 - lowQ) : 0);
        fpos(t, FF);
        var levQ = prog(t, T.lev);
        // super: tooth out of the bag → star → hung in the sky
        var outQ = T.out ? prog(t, T.out) : 0, tMorph = T.morph ? ms(T.morph) : 1e9, hangQ = T.hang ? prog(t, T.hang) : 0;
        var starHung = T.hang && hangQ >= 1;
        var starX = 0, starY = 0, starR = 0.1;
        if (T.hang && t >= tMorph) {
          var hq = easeInOut(hangQ), mq = 1 - hq, ccx = (SP[0] + ST[0]) / 2 + 0.05, ccy = Math.min(SP[1], ST[1]) - 0.45;
          starX = mq * mq * SP[0] + 2 * mq * hq * ccx + hq * hq * ST[0];
          starY = mq * mq * SP[1] + 2 * mq * hq * ccy + hq * hq * ST[1];
          starR = 0.13 * lerp(1.2, 1, hq) * (t - tMorph < 260 ? easeOutBack(clamp01((t - tMorph) / 260)) : 1);
          if (starHung) { starX = ST[0]; starY = ST[1] + Math.sin(t * 0.003) * 0.012; }
          curStar[0] = starX; curStar[1] = starY;
        }

        // 1. sky twinkles + (super) the hung star, both outside the window
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < skyTw.length; i++) {
          var sk = skyTw[i], kq = 0.5 + 0.5 * Math.sin(t * 0.001 * sk.rate + sk.ph);
          ctx.fillStyle = 'rgba(255,255,255,' + (0.25 + 0.6 * kq).toFixed(3) + ')';
          sparkPath(ctx, sk.x, sk.y, 0.015 + 0.02 * kq); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
        if (starHung) {
          var sinceH = t - ms(T.hang[1]);
          bigStar(starX, starY, starR, Math.sin(t * 0.002) * 0.12, 0.9 + 0.1 * Math.sin(t * 0.005), t, 0.18 * Math.exp(-6 * sinceH / 1000) * Math.sin(sinceH * 0.03));
        }
        // 2. the fairy while she is still outside, with her trail
        if (FF.vis && !FF.inside) {
          drawTrail(t, true);
          FF.alpha = smooth(prog(t, T.fly) / 0.08);
        }
        if (FF.vis && !FF.inside) poseAndDraw(t, true);

        // 3. window frame, casements, curtains
        pxXf(); ctx.drawImage(mid, 0, 0, W, H); stageXf();
        var oq = prog(t, T.open), oa = 1.95 * easeOutBack(oq) + (oq >= 1 ? 0.04 * Math.sin((t - ms(T.open[1])) * 0.008) * Math.exp(-(t - ms(T.open[1])) / 500) : 0);
        casement(-1, oa); casement(1, oa);
        if (oq > 0 && oq < 1) { ctx.globalCompositeOperation = 'lighter'; glowDot(aura, WX, (WTOP + SILL) / 2, 0.9, 0.6 * Math.sin(oq * Math.PI)); ctx.globalCompositeOperation = 'source-over'; }
        var gust = oq > 0 ? Math.exp(-(t - ms(T.open[0])) / 700) * Math.sin((t - ms(T.open[0])) * 0.007) : 0;
        var sway = Math.sin(t * 0.0016) * 0.012;
        [[curL, -1], [curR, 1]].forEach(function (cc) {
          var c = cc[0], side = cc[1];
          ctx.save();
          ctx.translate(0, ROD); ctx.transform(1, 0, side * (0.1 * gust) + sway, 1, 0, 0); ctx.translate(0, -ROD);
          var bx = side < 0 ? c.bx0 : 2 * WX - c.bx0 - c.bw;
          ctx.drawImage(c, bx, c.by0, c.bw, c.bh);
          ctx.restore();
        });

        // 4. the bed, nightstand and lamp
        pxXf(); ctx.drawImage(front, 0, 0, W, H); stageXf();
        ctx.globalCompositeOperation = 'lighter';
        glowDot(lampGlow, Lx.ntx, -1.24, 0.85 + 0.05 * Math.sin(t * 0.003), 0.75 + 0.15 * Math.sin(t * 0.0042));
        ctx.globalCompositeOperation = 'source-over';

        // 5. the tooth / the coin, under the pillow
        var ccq = clamp01(sinceSwap / 300);
        if (sinceSwap > 0) {
          var gl = 0.5 + 0.5 * Math.sin(t * 0.004);
          ctx.globalCompositeOperation = 'lighter';
          glowDot(spr, COIN0[0], COIN0[1], COIN_R * (3 + gl), 0.55 + 0.25 * gl);
          ctx.globalCompositeOperation = 'source-over';
          drawCoin(COIN0[0], COIN0[1], COIN_R * easeOutBack(ccq), Math.cos((1 - ccq) * Math.PI * 2), 1);
        } else {
          var lk = liftQ > 0 ? 2 : 0, peekT = t / 1000;
          var lookx = FF.vis ? Math.max(-1, Math.min(1, (FF.x - TOOTH0[0]) * 2)) : Math.sin(peekT * 2.2) * 0.8;
          var looky = FF.vis ? -0.8 : 0;
          drawTooth(TOOTH0[0] + Math.sin(peekT * 3) * 0.006, TOOTH0[1] - 0.01 * Math.abs(Math.sin(peekT * 3)), TOOTH_R, TOOTH_ROT + Math.sin(peekT * 2.5) * 0.06, lk, lookx, looky, 1, 0.2 + 0.4 * liftQ);
        }
        drawPillow(pAng, t);
        // magic stream from the wand to the pillow corner while it lifts
        if (liftQ > 0 && sinceSwap < 0) {
          pillowCorner(pAng, tmp);
          var sx0 = tipS[0], sy0 = tipS[1];
          ctx.globalCompositeOperation = 'lighter';
          glowDot(spr, tmp[0], tmp[1], 0.2 + 0.05 * Math.sin(t * 0.02), 0.7 * smooth(liftQ * 3));
          for (i = 0; i < 7; i++) {
            var fq = (i / 7 + t * 0.0025) % 1, wob = Math.sin(fq * Math.PI) * 0.06 * Math.sin(i * 2.1 + t * 0.01);
            var mx3 = lerp(sx0, tmp[0], fq), my3 = lerp(sy0, tmp[1], fq) + wob;
            ctx.fillStyle = hexA(TCOL[i % TCOL.length], 0.9 * smooth(liftQ * 4));
            sparkPath(ctx, mx3, my3, 0.025 + 0.015 * Math.sin(fq * Math.PI)); ctx.fill();
          }
          ctx.globalCompositeOperation = 'source-over';
        }

        // 6. teddy (sleeping; super: wakes up, stretches and waves)
        var wk = T.wake ? prog(t, T.wake) : 0, stq = T.stretch ? win(t, T.stretch, 90) : 0, twq = T.tWave ? win(t, T.tWave, 160) : 0;
        var tblink = T.wake ? (function () { var q = (t - ms(T.wake[0]) - 300) / 220; return q > 0 && q < 1 ? Math.abs(Math.cos(q * Math.PI)) : 1; })() : 1;
        var tEyes = wk <= 0.05 ? 0 : (stq > 0.3 ? 2 : 1);
        drawTeddy(TEDDY[0], TEDDY[1], TEDDY_K, {
          breathe: (1 - wk) * 0.018 * Math.sin(t * 0.0032), tilt: lerp(0.2 + 0.025 * Math.sin(t * 0.0032), -0.05 + 0.04 * Math.sin(t * 0.004), smooth(wk)),
          lift: -0.02 * stq, eyes: tEyes, open: tblink * smooth(wk * 3), smile: wk > 0.4 ? 1 : 0,
          armL: lerp(0.38, 2.7, stq), armR: lerp(lerp(-0.38, -2.7, stq), -2.45 + 0.42 * Math.sin((t - (T.tWave ? ms(T.tWave[0]) : 0)) * 0.016), twq)
        });
        if (wk < 1) {
          for (i = 0; i < 3; i++) {
            var zq = ((t / 1500) + i / 3) % 1, za = Math.sin(zq * Math.PI) * (1 - smooth(wk * 2));
            zee(TEDDY[0] - 0.16 - zq * 0.22 + Math.sin(zq * 6 + i) * 0.03, TEDDY[1] - 0.72 - zq * 0.5, 0.024 + zq * 0.034, za);
          }
        }
        if (T.wake && wk > 0 && wk < 1) { ctx.globalCompositeOperation = 'lighter'; glowDot(spr, TEDDY[0], TEDDY[1] - 0.45, 0.6, 0.5 * Math.sin(wk * Math.PI)); ctx.globalCompositeOperation = 'source-over'; }

        // 7. stars sprinkled around the room
        drawSprinkle(t);

        // 8. the fairy inside the room, her trail, the floating tooth
        if (FF.vis && FF.inside) {
          drawTrail(t, false);
          FF.alpha = 1;
          poseAndDraw(t, false);
        }
        // the tooth floating from under the pillow into her bag
        if (levQ > 0 && levQ < 1) {
          toStage(FF, -0.25, 0.0, tmp);
          var lq = easeInOut(levQ), m1 = 1 - lq, lcx = TOOTH0[0] + 0.12, lcy = Math.min(TOOTH0[1], tmp[1]) - 0.55;
          var tx2 = m1 * m1 * TOOTH0[0] + 2 * m1 * lq * lcx + lq * lq * tmp[0], ty2 = m1 * m1 * TOOTH0[1] + 2 * m1 * lq * lcy + lq * lq * tmp[1];
          var tsc = levQ < 0.55 ? lerp(1, 1.5, easeOut(levQ / 0.55)) : lerp(1.5, 0.3, easeInOut((levQ - 0.55) / 0.45));
          ctx.globalCompositeOperation = 'lighter';
          for (i = 1; i <= 4; i++) {
            var lq2 = easeInOut(Math.max(0, levQ - i * 0.035)), m2 = 1 - lq2;
            glowDot(spr, m2 * m2 * TOOTH0[0] + 2 * m2 * lq2 * lcx + lq2 * lq2 * tmp[0], m2 * m2 * TOOTH0[1] + 2 * m2 * lq2 * lcy + lq2 * lq2 * tmp[1], 0.12 * (1 - i / 5), 0.6);
          }
          ctx.globalCompositeOperation = 'source-over';
          drawTooth(tx2, ty2, TOOTH_R * tsc, TOOTH_ROT * (1 - lq) + Math.sin(levQ * TAU * 1.5) * 0.25, 1, 0, 0, 1, 0.5);
        }
        // super: the tooth pops out of the bag again and becomes a star
        if (T.out && outQ > 0 && t < tMorph + 120) {
          toStage(FF, -0.25, 0.0, tmp);
          var oe = easeOut(outQ), osc = lerp(0.35, 1.3, easeOutBack(outQ));
          var ox2 = lerp(tmp[0], SP[0], oe), oy2 = lerp(tmp[1], SP[1], oe) - Math.sin(outQ * Math.PI) * 0.18;
          var hold = clamp01((t - ms(T.out[1])) / Math.max(1, tMorph - ms(T.out[1])));
          drawTooth(ox2 + Math.sin(t * 0.03) * 0.01 * hold, oy2, TOOTH_R * osc * (1 + 0.15 * hold), Math.sin(t * 0.01) * 0.15, 1, 0, 0, 1 - clamp01((t - tMorph) / 120), 0.4 + hold);
        }
        if (T.hang && t >= tMorph && !starHung) bigStar(starX, starY, starR, Math.sin(t * 0.004) * 0.3 + (1 - hangQ) * 2.5, 1, t, 0);
        if (T.morph) { burst(SP[0], SP[1], t - tMorph, 0.07, accent); burst(ST[0], ST[1], t - ms(T.hang[1]), 0.05, glow); }

        // 9. the swap: a flash of light as the coin appears
        burst(COIN0[0], COIN0[1] - 0.02, sinceSwap, 0.09, accent);
        if (sinceSwap > 500) {
          var gq = ((sinceSwap - 500) % 1100) / 380;
          if (gq < 1) {
            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = 'rgba(255,255,235,' + (0.95 * Math.sin(gq * Math.PI)).toFixed(3) + ')';
            sparkPath(ctx, COIN0[0] + 0.045, COIN0[1] - 0.05, 0.03 + 0.08 * Math.sin(gq * Math.PI)); ctx.fill();
            ctx.globalCompositeOperation = 'source-over';
          }
        }
        // the tooth landing in the bag: a little puff of sparkles
        var bagT = t - ms(T.lev[1]);
        if (bagT > 0 && bagT < 600) {
          toStage(FF, -0.25, 0.0, tmp);
          ctx.globalCompositeOperation = 'lighter';
          var bq2 = bagT / 600;
          for (i = 0; i < 7; i++) {
            var ba = -Math.PI / 2 + (i - 3) * 0.4, br = 0.06 + 0.22 * easeOut(bq2);
            ctx.fillStyle = hexA(TCOL[i % TCOL.length], 1 - bq2);
            sparkPath(ctx, tmp[0] + Math.cos(ba) * br, tmp[1] + Math.sin(ba) * br, 0.03 * (1 - bq2 * 0.5)); ctx.fill();
          }
          ctx.globalCompositeOperation = 'source-over';
        }

        // 10. super: a shower of little gold coins and stars
        if (isSuper) {
          var yTop = Lx.vT + 0.05;
          for (i = 0; i < shower.length; i++) {
            var S0 = shower[i], e = (t - S0.t0) / S0.fd;
            if (e <= 0 || e >= 1) continue;
            var x = Lx.uL + 0.15 + S0.fx * (Lx.uR - Lx.uL - 0.3) + Math.sin(e * 5 + S0.ph) * S0.sway;
            var y = yTop + (S0.stop - yTop) * (e * e * 0.55 + e * 0.45);
            var a = smooth(e / 0.12) * (1 - smooth((e - 0.82) / 0.18));
            if (S0.coin) {
              ctx.globalCompositeOperation = 'lighter'; glowDot(spr, x, y, S0.sz * 2.4, 0.35 * a); ctx.globalCompositeOperation = 'source-over';
              drawCoin(x, y, S0.sz, Math.cos(t * 0.001 * S0.spin + S0.ph), a);
            } else littleStar(x, y, S0.sz, S0.rot + t * 0.001 * S0.spin * 0.4, S0.col, a);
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
        else { pxXf(); ctx.clearRect(0, 0, W, H); }
      }

      // pose the fairy for time t (arms, wand, eyes, mouth) and draw her
      function poseAndDraw(t, outside) {
        var F = FF, k;
        var flyW = 1 - smooth((t - ms(T.fly[1]) + 150) / 250);
        var goW = T.go ? win(t, T.go, 120) : 0;
        // defaults: wand held up and forward, free arm out for balance while flying
        var aR1 = 0.55, aR2 = -1.15, wA = -0.95, aL1 = lerp(1.95, 2.55, Math.max(flyW, goW)), aL2 = lerp(0.35, -0.4, Math.max(flyW, goW));
        var lookX = F.x + 1, lookY = F.y + 0.6;
        // aim at the pillow corner, then follow the floating tooth
        var aimW = win(t, [T.lift[0] - 0.02, T.lev[1]], 140), aim;
        if (aimW > 0) {
          if (t < ms(T.swap)) pillowCorner(0.4 * easeOutBack(prog(t, T.lift)), tmp); else { tmp[0] = TOOTH0[0]; tmp[1] = TOOTH0[1] - 0.25; }
          aim = aimArm(F, tmp[0], tmp[1]);
          var flick = t > ms(T.swap) - 120 && t < ms(T.swap) + 200 ? -0.55 * Math.sin(clamp01((t - ms(T.swap) + 120) / 320) * Math.PI) : 0;
          aR1 = lerpAng(aR1, aim + 0.35, aimW); aR2 = lerpAng(aR2, -0.35, aimW); wA = lerpAng(wA, aim + flick, aimW);
          lookX = tmp[0]; lookY = tmp[1];
        }
        // super: aim at the tooth/star by the window
        if (T.out) {
          var aim2W = win(t, [T.out[0] - 0.01, T.hang[1]], 140);
          if (aim2W > 0) {
            var px3 = t < tMorphG() ? SP[0] : curStar[0], py3 = t < tMorphG() ? SP[1] : curStar[1];
            aim = aimArm(F, px3, py3);
            var flick2 = Math.abs(t - tMorphG()) < 200 ? -0.5 * Math.sin(clamp01((t - tMorphG() + 200) / 400) * Math.PI) : 0;
            aR1 = lerpAng(aR1, aim + 0.35, aim2W); aR2 = lerpAng(aR2, -0.35, aim2W); wA = lerpAng(wA, aim + flick2, aim2W);
            lookX = px3; lookY = py3;
          }
        }
        // sprinkle: wand raised high, twirling
        var sprW = win(t, T.spr, 130);
        if (sprW > 0) {
          var tw = Math.sin((t - ms(T.spr[0])) * 0.022);
          aR1 = lerpAng(aR1, -0.75, sprW); aR2 = lerpAng(aR2, -0.3, sprW); wA = lerpAng(wA, -1.15 + 0.5 * tw, sprW);
          lookX = lerp(lookX, F.x + 0.3, sprW); lookY = lerp(lookY, F.y - 1.2, sprW);
        }
        // waving
        var wvW = Math.max(win(t, T.wave, 150), T.wave2 ? win(t, T.wave2, 150) : 0);
        if (wvW > 0) { aL1 = lerpAng(aL1, -2.85, wvW); aL2 = lerpAng(aL2, 0.55 + 0.38 * Math.sin(t * 0.021), wvW); }
        F.armFront = wvW > 0.35;
        // look at the viewer while winking / waving
        var faceW = Math.max(win(t, T.wink, 100), T.wink2 ? win(t, T.wink2, 100) : 0, wvW * 0.7);
        lookX = lerp(lookX, F.x, faceW); lookY = lerp(lookY, F.y + 0.2, faceW);
        // eyes, mouth
        var happy = (t > ms(T.happy[0]) && t < ms(T.happy[1])) || (T.happy2 && t > ms(T.happy2[0]) && t < ms(T.happy2[1]));
        var wink = (t > ms(T.wink[0]) && t < ms(T.wink[1])) || (T.wink2 && t > ms(T.wink2[0]) && t < ms(T.wink2[1]));
        F.eyes = happy ? 2 : wink ? 1 : 0;
        var bq = ((t + 400) % 1900) / 130; F.open = bq < 1 ? Math.abs(Math.cos(bq * Math.PI)) : 1;
        F.mouth = happy || wink || wvW > 0.5 || sprW > 0.5 ? 1 : 0;
        toStage(F, 0.1, -0.585, tmp);
        var ldx = lookX - tmp[0], ldy = lookY - tmp[1], ll = Math.sqrt(ldx * ldx + ldy * ldy) || 1;
        var c = Math.cos(-F.tilt), sn = Math.sin(-F.tilt);
        F.lx = (ldx * c - ldy * sn) / ll; F.ly = (ldx * sn + ldy * c) / ll;
        F.aR1 = aR1; F.aR2 = aR2; F.wA = wA; F.aL1 = aL1; F.aL2 = aL2;
        var bagT = t - ms(T.lev[1]); F.bag = bagT > 0 && bagT < 450 ? Math.sin(bagT / 450 * Math.PI * 2) * Math.exp(-bagT / 220) : 0;
        if (T.out) { var oT = t - ms(T.out[0]); if (oT > 0 && oT < 450) F.bag = -0.8 * Math.sin(oT / 450 * Math.PI * 2) * Math.exp(-oT / 220); }
        F.cast = Math.max(aimW > 0 ? 0.5 * aimW : 0, sprW, Math.exp(-Math.abs(t - ms(T.swap)) / 160), T.morph ? Math.exp(-Math.abs(t - tMorphG()) / 160) : 0);
        drawFairy(F, t);
      }
      var curStar = [SP[0], SP[1]];
      function tMorphG() { return T.morph ? ms(T.morph) : 1e9; }
      raf = requestAnimationFrame(frame);

      return function cleanup() {
        killed = true;
        cancelAnimationFrame(raf);
        window.removeEventListener('resize', fit);
        if (cv.parentNode) cv.parentNode.removeChild(cv);
        if (txt.parentNode) txt.parentNode.removeChild(txt);
        if (ptsEl && ptsEl.parentNode) ptsEl.parentNode.removeChild(ptsEl);
        back.width = back.height = 0; mid.width = mid.height = 0; front.width = front.height = 0;
        curL.width = curL.height = 0; curR.width = curR.height = 0;
        spr = lampGlow = aura = pinkGlow = coinSpr = null;
      };
    }
  });
})();
