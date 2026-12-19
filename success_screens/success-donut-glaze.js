/* success-donut-glaze.js — מסך הצלחה: דּוֹנָאטִים מְזֻגָּגִים 🍩
   דלפק מאפייה חמים בלילה: קיר אריחים רכים, סוכך מפוספס עם גלים ונורות קטנות,
   מנורה תלויה שמטילה עיגול אור חם על הדלפק, שלט ניאון זוהר בצורת דונאט, דלפק
   שיש בגוון מנטה, קערת זיגוג ורוד, קערת שוקולד ומעמד עוגות מחרסינה באמצע.
   דונאט זהוב ופשוט עם פרצוף חמוד (עיניים גדולות ונוצצות, סומק וחיוך) קופץ פנימה,
   מזנק לקערת הזיגוג הוורוד — "פלופ!" עם התזה — ויוצא ממנה מבריק עם טיפות זיגוג
   שמטפטפות; מעליו מופיעה מפזרת סוכריות שמנערת סוכריות צבעוניות שקופצות ונדבקות
   לזיגוג. במקביל דונאט שני טובל בשוקולד ומקבל סוכריות לבנות. שניהם קופצים אל
   המעמד, השני נוחת על הראשון, דובדבן מבריק נוחת למעלה, והם מביטים זה בזה
   ומחייכים בעיניים צוחקות, עם לב קטן ביניהם.
   בסופר: עוד שלושה דונאטים מזוגגים (לימון, מנטה ולילך) קופצים אחד אחרי השני
   ובונים מגדל של חמישה — כל אחד נוחת בקפיצה והמגדל מתנדנד — שקית זילוף מציירת
   למעלה לב גדול של קצפת, דובדבן נוחת עליו, ו"זיקוקים" של סוכריות צבעוניות
   מתפוצצים מעל המעמד.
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
  function sparkPath(c, x, y, r) {
    c.beginPath(); c.moveTo(x, y - r);
    c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r);
    c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.closePath();
  }
  function heartShape(c, x, y, r) {            // filled heart, point down, centred on (x,y)
    c.beginPath();
    c.moveTo(x, y + r * 0.9);
    c.bezierCurveTo(x - r * 1.25, y + r * 0.05, x - r * 0.75, y - r * 1.05, x, y - r * 0.45);
    c.bezierCurveTo(x + r * 0.75, y - r * 1.05, x + r * 1.25, y + r * 0.05, x, y + r * 0.9);
    c.closePath();
  }
  function circ(c, x, y, r) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); }
  function ell(c, x, y, rx, ry, rot) { rot = rot || 0; c.moveTo(x + rx * Math.cos(rot), y + rx * Math.sin(rot)); c.ellipse(x, y, rx, ry, rot, 0, TAU); }
  function rrect(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  var seed = 1;
  function srnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function sr(a, b) { return a + srnd() * (b - a); }

  // ─── the donut, in donut units (1 = its outer radius), origin at the centre of the top surface, y down ───
  // top surface: ellipse (0,0,1,DRY); the side band is DT deep, so the bottom of the donut sits at y = DRY + DT = 1
  var DRY = 0.64, DTH = 0.36, HOLE = [0, -0.25, 0.26, 0.135];
  var EYE = [0.3, 0.17], BLUSH = [0.58, 0.33], MOUTH = [0, 0.35];
  var R0 = 0.42;                                 // a normal donut's radius in scene units
  var GLAZES = {
    pink:  { c: '#FF8DC3', d: '#D2559A', l: '#FFD3EA', dark: false },
    choc:  { c: '#7B4228', d: '#4C2212', l: '#B98462', dark: true },
    lemon: { c: '#FFE47C', d: '#DDB236', l: '#FFF8D2', dark: false },
    mint:  { c: '#8AEBC6', d: '#45B48B', l: '#DAFFF1', dark: false },
    lilac: { c: '#C8A4FF', d: '#8D63D6', l: '#EFE4FF', dark: false }
  };
  var RAINBOW = ['#FF5C8A', '#FFD34D', '#5FE0AE', '#5CC8FF', '#B48CFF', '#FFFFFF', '#FF9A3C'];
  var WHITES = ['#FFFFFF', '#FFF4E4', '#FFE3F1', '#FFFFFF'];
  var BOWL = { h: 0.36, rx: 0.58, ry: 0.15, base: 0.3 };
  var PLATE = { y: -0.36, rx: 0.7, ry: 0.16 };
  var NIGHT = '#160C1E';

  window.SUCCESS.styles.push({
    name: 'donut-glaze',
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
      var stripeCol = mixHex('#FF7FB6', primary, 0.35);

      // ─── timeline (fractions of dur) ───
      var T = isSuper
        ? { A: { e1: [0, 0.045], e2: [0.045, 0.09], jump: [0.09, 0.135], sink: [0.135, 0.165], rise: [0.165, 0.205], hop: [0.32, 0.37] },
            B: { e1: [0.025, 0.07], e2: [0.07, 0.115], jump: [0.115, 0.16], sink: [0.16, 0.19], rise: [0.19, 0.23], hop: [0.35, 0.4] },
            shA: [0.205, 0.31], shB: [0.23, 0.335], txt: 0.2,
            extra: [[0.42, 0.48], [0.48, 0.54], [0.54, 0.6]], look: [0.41, 0.6], pipe: [0.6, 0.63, 0.72, 0.75],
            cherry: [0.735, 0.775], happy: 0.76, fire: [0.765, 0.8, 0.835], blink: [0.13, 0.5, 0.92] }
        : { A: { e1: [0, 0.065], e2: [0.065, 0.13], jump: [0.13, 0.2], sink: [0.2, 0.245], rise: [0.245, 0.31], hop: [0.48, 0.56] },
            B: { e1: [0.04, 0.1], e2: [0.1, 0.16], jump: [0.16, 0.23], sink: [0.23, 0.275], rise: [0.275, 0.34], hop: [0.53, 0.61] },
            shA: [0.31, 0.47], shB: [0.345, 0.505], txt: 0.3,
            cherry: [0.6, 0.655], look: [0.625, 0.71], happy: 0.71, blink: [0.18, 0.9] };
      function ms(f) { return f * dur; }
      function prog(t, r) { return r ? clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)) : 0; }

      // ─── canvas, DPR-aware, re-fitted on resize ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var back = document.createElement('canvas');
      var W = 0, H = 0, unit = 1, DPR = 1, s = 100, cx = 0, gy = 0;
      var Lx = {};
      var AWN = 0.24, SPAN = isSuper ? 2.95 : 2.1, BELOW = 0.78;

      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        var top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        s = Math.min((H * 0.975 - top) / (SPAN + BELOW), W / (W > H ? 4.4 : 3.3));
        var extra = Math.max(0, H * 0.975 - top - (SPAN + BELOW) * s);
        Lx.top = top; cx = W / 2;
        gy = top + SPAN * s + extra * 0.72;
        Lx.Wu = W / 2 / s;
        Lx.awn = top;                                    // the awning hangs from the clear line
        Lx.wallBot = gy - 0.3 * s;                        // where the wall meets the counter
        Lx.front = gy + 0.56 * s;                         // the counter's front lip
        Lx.bx = Math.min(1.62, Math.max(0.98, Lx.Wu - 0.62));
        Lx.by = Lx.bx < 1.35 ? 0.34 : 0.08;
        Lx.lampU = -Math.min(0.98, Lx.Wu - 0.45);        // the lamp hangs to one side, the neon sign on the other
        Lx.lampY = Math.max(top + AWN * s + 0.32 * s, Math.min(gy - (isSuper ? 3.0 : 1.95) * s, top + AWN * s + 0.9 * s));
        Lx.neon = [cx + Math.min(1.0, Lx.Wu - 0.42) * s, Lx.lampY + 0.04 * s, 0.25 * s];
        Lx.tcol = Math.min(W * 0.5, LETTERS * tf * 0.31 + 28);
        planStack();
      }

      // ─── scenery (pre-rendered) ───
      function buildBack() {
        back.width = cv.width; back.height = cv.height;
        var b = back.getContext('2d'), i, j, x, y;
        b.setTransform(DPR, 0, 0, DPR, 0, 0);
        seed = 2024;
        var top = Lx.awn, wb = Lx.wallBot, aw = AWN * s;
        // tiled wall (soft rose-lilac subway tiles), fading into the night toward the awning
        var wg = b.createLinearGradient(0, top, 0, wb);
        wg.addColorStop(0, mixHex('#3B2340', primary, 0.12)); wg.addColorStop(1, mixHex('#5A3550', primary, 0.15));
        b.fillStyle = wg; b.fillRect(0, top, W, wb - top + 1);
        var tw = 0.3 * s, th = 0.15 * s, row = 0;
        for (y = wb - th; y > top - th; y -= th, row++) {
          for (x = (row % 2 ? -tw / 2 : 0) - tw; x < W + tw; x += tw) {
            var shade = sr(-0.04, 0.04);
            b.fillStyle = hexA(mixHex('#7A4E6E', primary, 0.15), 0.42 + shade);
            b.beginPath(); rrect(b, x + 1.2, y + 1.2, tw - 2.4, th - 2.4, Math.max(1.5, th * 0.14)); b.fill();
            b.fillStyle = 'rgba(255,230,240,.06)'; b.fillRect(x + 3, y + 2.5, tw - 6, Math.max(1, th * 0.12));
          }
        }
        // a darker band of tiles at the counter (backsplash trim)
        b.fillStyle = hexA(mixHex('#2A1530', primary, 0.1), 0.55); b.fillRect(0, wb - 0.06 * s, W, 0.06 * s);
        b.fillStyle = 'rgba(255,220,235,.18)'; b.fillRect(0, wb - 0.06 * s, W, Math.max(1, 0.008 * s));
        // a little shelf with jars on the far side (wide screens)
        if (Lx.Wu > 2.3) {
          [-1, 1].forEach(function (sd) {
            var sx0 = cx + sd * (Lx.Wu - 0.55) * s, sy0 = wb - 0.95 * s, sw = 0.8 * s;
            b.fillStyle = 'rgba(0,0,0,.25)'; b.fillRect(sx0 - sw / 2, sy0 + 0.035 * s, sw, 0.04 * s);
            b.fillStyle = mixHex('#8A5A3C', NIGHT, 0.35); b.fillRect(sx0 - sw / 2, sy0, sw, 0.04 * s);
            b.fillStyle = 'rgba(255,220,180,.25)'; b.fillRect(sx0 - sw / 2, sy0, sw, Math.max(1, 0.008 * s));
            for (var k = 0; k < 3; k++) {
              var jx = sx0 + (k - 1) * 0.24 * s, jh = (0.2 + 0.05 * (k % 2)) * s, jw = 0.15 * s;
              var jc = [mixHex('#FF8DC3', NIGHT, 0.4), mixHex('#FFE27A', NIGHT, 0.45), mixHex('#8AEBC6', NIGHT, 0.45)][(k + (sd > 0 ? 1 : 0)) % 3];
              b.fillStyle = hexA('#FFFFFF', 0.12); b.beginPath(); rrect(b, jx - jw / 2, sy0 - jh, jw, jh, jw * 0.2); b.fill();
              b.fillStyle = jc; b.beginPath(); rrect(b, jx - jw / 2 + 2, sy0 - jh * 0.62, jw - 4, jh * 0.6, jw * 0.15); b.fill();
              b.fillStyle = mixHex(stripeCol, NIGHT, 0.35); b.beginPath(); rrect(b, jx - jw * 0.55, sy0 - jh - 0.04 * s, jw * 1.1, 0.05 * s, 0.015 * s); b.fill();
              b.strokeStyle = 'rgba(255,255,255,.3)'; b.lineWidth = Math.max(1, 0.01 * s);
              b.beginPath(); b.moveTo(jx - jw * 0.28, sy0 - jh * 0.85); b.lineTo(jx - jw * 0.28, sy0 - jh * 0.3); b.stroke();
            }
          });
        }
        // a glowing neon donut sign on the wall (pink ring + hole, little neon sprinkles)
        (function () {
          var nx = Lx.neon[0], ny = Lx.neon[1], nr = Lx.neon[2];
          var ng = b.createRadialGradient(nx, ny, 0, nx, ny, nr * 2.1);
          ng.addColorStop(0, 'rgba(255,120,200,.22)'); ng.addColorStop(0.55, 'rgba(255,110,190,.08)'); ng.addColorStop(1, 'rgba(255,110,190,0)');
          b.fillStyle = ng; b.beginPath(); b.arc(nx, ny, nr * 2.1, 0, TAU); b.fill();
          b.lineCap = 'round';
          function tube(path, col, core) {
            var ws = [[0.2, 0.06], [0.12, 0.12], [0.075, 0.25]];
            for (var q = 0; q < ws.length; q++) { b.strokeStyle = hexA(col, ws[q][1]); b.lineWidth = ws[q][0] * nr; path(); b.stroke(); }
            b.strokeStyle = col; b.lineWidth = Math.max(1.5, 0.05 * nr); path(); b.stroke();
            b.strokeStyle = core; b.lineWidth = Math.max(1, 0.022 * nr); path(); b.stroke();
          }
          var pink = mixHex('#FF6FC0', primary, 0.12);
          tube(function () { b.beginPath(); b.arc(nx, ny, nr, 0, TAU); }, pink, '#FFE3F3');
          tube(function () { b.beginPath(); b.arc(nx, ny, nr * 0.4, 0, TAU); }, pink, '#FFE3F3');
          var NC = ['#7FE9FF', '#FFE873', '#8CFFC8', '#FFFFFF', '#C9A8FF', '#7FE9FF', '#FFE873'];
          for (var q = 0; q < NC.length; q++) {
            var na = -2.6 + q * 0.78, nd = nr * (q % 2 ? 0.62 : 0.78), da = 0.6 + q * 0.9;
            var sx1 = nx + Math.cos(na) * nd, sy1 = ny + Math.sin(na) * nd, dl = nr * 0.09;
            tube(function () { b.beginPath(); b.moveTo(sx1 - Math.cos(da) * dl, sy1 - Math.sin(da) * dl); b.lineTo(sx1 + Math.cos(da) * dl, sy1 + Math.sin(da) * dl); }, NC[q], '#FFFFFF');
          }
          b.lineCap = 'butt';
          // two tiny wall clips holding it
          b.fillStyle = 'rgba(30,14,24,.8)';
          [-1, 1].forEach(function (sd) { b.beginPath(); rrect(b, nx + sd * nr * 0.72 - 0.02 * s, ny - nr * 0.78, 0.04 * s, 0.05 * s, 0.01 * s); b.fill(); });
        })();
        // warm pendant-lamp light on the wall and the counter
        var lx = cx + Lx.lampU * s, ly = Lx.lampY;
        b.save(); b.translate(lx, ly); b.scale(1.5, 1);
        var lg = b.createRadialGradient(0, 0.1 * s, 0, 0, 0.1 * s, 1.9 * s);
        lg.addColorStop(0, 'rgba(255,214,150,.32)'); lg.addColorStop(0.45, 'rgba(255,190,130,.1)'); lg.addColorStop(1, 'rgba(255,190,130,0)');
        b.fillStyle = lg; b.beginPath(); b.arc(0, 0.1 * s, 1.9 * s, 0, TAU); b.fill(); b.restore();
        // the counter top: mint marble, lit by the lamp
        var cg = b.createLinearGradient(0, wb, 0, Lx.front);
        cg.addColorStop(0, mixHex('#8FD3BE', NIGHT, 0.5)); cg.addColorStop(1, mixHex('#D2F5E6', NIGHT, 0.36));
        b.fillStyle = cg; b.fillRect(0, wb, W, Lx.front - wb);
        b.strokeStyle = 'rgba(255,255,255,.12)'; b.lineWidth = Math.max(1, 0.01 * s);
        for (i = 0; i < 7; i++) {
          x = srnd() * W; y = lerp(wb, Lx.front, srnd());
          b.beginPath(); b.moveTo(x, y); b.bezierCurveTo(x + 0.3 * s, y + sr(-0.08, 0.08) * s, x + 0.6 * s, y + sr(-0.08, 0.08) * s, x + sr(0.8, 1.3) * s, y + sr(-0.05, 0.05) * s); b.stroke();
        }
        b.save(); b.translate(cx + Lx.lampU * s * 0.45, gy + 0.08 * s); b.scale(2.6 * s, 0.42 * s);
        var pg = b.createRadialGradient(0, 0, 0, 0, 0, 1);
        pg.addColorStop(0, 'rgba(255,222,170,.34)'); pg.addColorStop(0.6, 'rgba(255,210,160,.1)'); pg.addColorStop(1, 'rgba(255,210,160,0)');
        b.fillStyle = pg; b.beginPath(); b.arc(0, 0, 1, 0, TAU); b.fill(); b.restore();
        // the counter's front: pastel panel with a rounded lip
        var fg = b.createLinearGradient(0, Lx.front, 0, H);
        fg.addColorStop(0, mixHex('#8A4F72', primary, 0.15)); fg.addColorStop(1, mixHex('#3A1D33', primary, 0.1));
        b.fillStyle = fg; b.fillRect(0, Lx.front, W, H - Lx.front + 2);
        var pw = 0.5 * s;
        for (x = cx - Math.ceil(W / pw / 2 + 1) * pw; x < W + pw; x += pw) {
          b.fillStyle = 'rgba(0,0,0,.16)'; b.fillRect(x - 1, Lx.front + 0.1 * s, 2.5, H);
          b.fillStyle = 'rgba(255,220,240,.07)'; b.fillRect(x + 1.5, Lx.front + 0.1 * s, Math.max(1, 0.02 * s), H);
        }
        var lip = b.createLinearGradient(0, Lx.front - 0.02 * s, 0, Lx.front + 0.08 * s);
        lip.addColorStop(0, mixHex('#FFF0EA', NIGHT, 0.3)); lip.addColorStop(1, mixHex('#C79A9A', NIGHT, 0.45));
        b.fillStyle = lip; b.fillRect(0, Lx.front - 0.02 * s, W, 0.1 * s);
        b.fillStyle = 'rgba(255,255,255,.35)'; b.fillRect(0, Lx.front - 0.02 * s, W, Math.max(1, 0.01 * s));
        b.fillStyle = 'rgba(0,0,0,.3)'; b.fillRect(0, Lx.front + 0.08 * s, W, Math.max(1.5, 0.025 * s));
        // the striped awning along the top, scalloped, with a soft shadow on the wall
        var sw2 = 0.34 * s, n = Math.ceil(W / sw2) + 2, x0 = cx - (n / 2) * sw2;
        b.fillStyle = 'rgba(0,0,0,.28)';
        b.beginPath(); b.rect(0, top, W, aw * 0.7 + 0.05 * s);
        for (i = 0; i < n; i++) circ(b, x0 + (i + 0.5) * sw2, top + aw * 0.7 + 0.05 * s, sw2 / 2);
        b.fill();
        for (i = 0; i < n; i++) {
          var ax = x0 + i * sw2, col = i % 2 ? mixHex('#FFF3E8', NIGHT, 0.18) : stripeCol;
          var ag = b.createLinearGradient(0, top, 0, top + aw);
          ag.addColorStop(0, mixHex(col, '#000000', 0.25)); ag.addColorStop(0.5, col); ag.addColorStop(1, mixHex(col, '#000000', 0.1));
          b.fillStyle = ag; b.beginPath(); b.rect(ax, top, sw2 + 0.5, aw * 0.7);
          b.arc(ax + sw2 / 2, top + aw * 0.7, sw2 / 2, 0, Math.PI); b.fill();
          b.strokeStyle = 'rgba(60,10,40,.45)'; b.lineWidth = Math.max(1, 0.01 * s);
          b.beginPath(); b.arc(ax + sw2 / 2, top + aw * 0.7, sw2 / 2, 0.05, Math.PI - 0.05); b.stroke();
          b.strokeStyle = 'rgba(255,255,255,.28)'; b.lineWidth = Math.max(1, 0.008 * s);
          b.beginPath(); b.arc(ax + sw2 / 2, top + aw * 0.7 - 0.012 * s, sw2 / 2 - 0.02 * s, 0.4, Math.PI - 0.4); b.stroke();
        }
        b.fillStyle = mixHex('#E2B7C9', NIGHT, 0.35); b.fillRect(0, top - 0.02 * s, W, 0.045 * s);
        b.fillStyle = 'rgba(255,255,255,.3)'; b.fillRect(0, top - 0.02 * s, W, Math.max(1, 0.008 * s));
        // string of tiny bulbs along the scallops
        Lx.bulbs = [];
        for (i = 0; i < n; i++) {
          var bx = x0 + i * sw2, byy = top + aw * 0.7 + 0.015 * s;
          if (bx < -10 || bx > W + 10) continue;
          Lx.bulbs.push([bx, byy + 0.06 * s, i]);
        }
        b.strokeStyle = 'rgba(40,20,30,.7)'; b.lineWidth = Math.max(1, 0.008 * s);
        b.beginPath();
        for (i = 0; i < n; i++) {
          var b0 = x0 + i * sw2;
          if (i === 0) b.moveTo(b0, top + aw * 0.7 + 0.075 * s); else b.quadraticCurveTo(b0 - sw2 / 2, top + aw * 0.7 + 0.12 * s, b0, top + aw * 0.7 + 0.075 * s);
        }
        b.stroke();
        // the pendant lamp
        b.strokeStyle = '#1A0E14'; b.lineWidth = Math.max(1.5, 0.014 * s);
        b.beginPath(); b.moveTo(lx, top + aw * 0.5); b.lineTo(lx, ly - 0.17 * s); b.stroke();
        var shw = 0.24 * s, shh = 0.17 * s;
        b.fillStyle = mixHex('#2A1520', NIGHT, 0.2);
        b.beginPath(); b.moveTo(lx - shw - 3, ly + 2); b.bezierCurveTo(lx - shw * 0.9, ly - shh * 1.1, lx + shw * 0.9, ly - shh * 1.1, lx + shw + 3, ly + 2); b.closePath(); b.fill();
        var sg2 = b.createLinearGradient(lx - shw, 0, lx + shw, 0);
        sg2.addColorStop(0, mixHex('#FFB3CF', primary, 0.25)); sg2.addColorStop(0.5, mixHex('#FFD8E6', primary, 0.15)); sg2.addColorStop(1, mixHex('#C9719A', primary, 0.3));
        b.fillStyle = sg2;
        b.beginPath(); b.moveTo(lx - shw, ly); b.bezierCurveTo(lx - shw * 0.88, ly - shh, lx + shw * 0.88, ly - shh, lx + shw, ly); b.closePath(); b.fill();
        b.fillStyle = mixHex('#3A1A28', primary, 0.1); b.beginPath(); rrect(b, lx - 0.03 * s, ly - shh * 0.98, 0.06 * s, 0.05 * s, 0.01 * s); b.fill();
        b.fillStyle = 'rgba(255,255,255,.35)';
        b.beginPath(); b.ellipse(lx - shw * 0.45, ly - shh * 0.45, shw * 0.18, shh * 0.12, -0.5, 0, TAU); b.fill();
        b.fillStyle = '#FFF4D6'; b.beginPath(); b.ellipse(lx, ly + 0.01 * s, shw * 0.36, 0.045 * s, 0, 0, TAU); b.fill();
        Lx.bulb = [lx, ly + 0.02 * s];
      }

      // ─── characters + props ───
      var DN = [];
      function mkDonut(id, k, glaze, sprCols, preSprinkled) {
        var D = { id: id, k: k, glaze: glaze, gl: 0, cols: sprCols, spr: [], drips: [], wob: rnd(0, TAU), x: 0, y: 0, sx: 1, sy: 1, rot: 0,
                  eye: 'open', open: 1, lx: 0, ly: 0, mo: 0, vis: false, clipY: null, ground: 0, air: 0 };
        var nd = 6 + (id % 2);
        for (var i = 0; i < nd; i++) {
          var a = lerp(0.14, 0.86, (i + rnd(0.2, 0.8)) / nd) * Math.PI;
          D.drips.push({ a: a, len: rnd(0.1, 0.27) * (Math.abs(a - Math.PI / 2) < 0.6 ? 1 : 0.8), w: rnd(0.065, 0.095) });
        }
        if (preSprinkled) { D.gl = 1; for (i = 0; i < 26; i++) D.spr.push(sprTarget(D, sprCols[i % sprCols.length])); }
        return D;
      }
      function sprTarget(D, col) {        // a random spot on the glaze ring, away from the face
        for (var n = 0; n < 40; n++) {
          var a = rnd(0, TAU), r = Math.sqrt(rnd(0.12, 1)) * 0.86, x = Math.cos(a) * r, y = Math.sin(a) * r * DRY;
          var hx = (x - HOLE[0]) / (HOLE[2] + 0.09), hy = (y - HOLE[1]) / (HOLE[3] + 0.07);
          if (hx * hx + hy * hy < 1) continue;
          var fx = x / 0.8, fy = (y - 0.27) / 0.3;
          if (fx * fx + fy * fy < 1) continue;
          return { u: x, v: y, a: rnd(0, Math.PI), col: col, t: 0 };
        }
        return { u: 0.6, v: -0.2, a: 0.5, col: col, t: 0 };
      }
      var A = mkDonut(0, 1, 'pink', RAINBOW, false), B = mkDonut(1, 0.9, 'choc', WHITES, false);
      DN.push(A, B);
      if (isSuper) {
        DN.push(mkDonut(2, 0.8, 'lemon', ['#FF6FA5', '#5CC8FF', '#FFFFFF', '#B48CFF'], true));
        DN.push(mkDonut(3, 0.72, 'mint', ['#7B4228', '#FF6FA5', '#FFFFFF', '#FFD34D'], true));
        DN.push(mkDonut(4, 0.64, 'lilac', ['#FFFFFF', '#FFE066', '#FF8DC3', '#5FE0AE'], true));
      }
      var stackY = [];                     // bottom y of each donut on the stand (scene units)
      function planStack() {
        var yb = PLATE.y;
        for (var i = 0; i < DN.length; i++) {
          stackY[i] = yb;
          var c = yb - 1.0 * R0 * DN[i].k;           // top-surface centre
          yb = c + (isSuper ? 0.09 : -0.02) * R0 * DN[i].k;   // sit a little back so the face below still shows
        }
        Lx.topC = yb - (isSuper ? 0.09 : -0.02) * R0 * DN[DN.length - 1].k;   // the top donut's surface centre
      }

      // shaker sprinkles: emitted from the shaker, fly to a spot on the donut (or miss onto the counter)
      var falls = [];
      function planFalls(D, sh, n) {
        for (var i = 0; i < n; i++) {
          var miss = i % 6 === 5, col = D.cols[i % D.cols.length];
          falls.push({ D: D, sh: sh, te: lerp(sh[0] + (sh[1] - sh[0]) * 0.2, sh[0] + (sh[1] - sh[0]) * 0.8, i / n) * dur + rnd(-15, 15),
                       ft: rnd(150, 230), tgt: miss ? null : sprTarget(D, col), col: col, mx: rnd(0.45, 0.75) * (i % 2 ? 1 : -1), a0: rnd(0, TAU), w: rnd(-14, 14), stuck: false });
        }
      }
      planFalls(A, T.shA, isSuper ? 34 : 30);
      planFalls(B, T.shB, isSuper ? 34 : 30);
      falls.sort(function (p, q) { return p.te - q.te; });

      // super: sprinkle fireworks
      var fireworks = [];
      if (isSuper) T.fire.forEach(function (f, i) {
        var P = { t0: ms(f), pos: i, parts: [] };
        for (var k = 0; k < 36; k++) P.parts.push({ a: k / 36 * TAU + rnd(-0.08, 0.08), v: k % 2 ? rnd(0.85, 1.1) : rnd(0.6, 0.8), col: RAINBOW[k % RAINBOW.length], w: rnd(-9, 9) });
        fireworks.push(P);
      });

      function fit() {
        W = root.clientWidth || window.innerWidth || 342;
        H = root.clientHeight || window.innerHeight || 455;
        DPR = Math.min(window.devicePixelRatio || 1, 2);
        cv.width = Math.max(1, Math.round(W * DPR));
        cv.height = Math.max(1, Math.round(H * DPR));
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        unit = Math.min(W, H) / 800;
        layout();
        buildBack();
      }
      fit();
      window.addEventListener('resize', fit);

      function mkGlow(c0, c1, c2, c3) {
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, c0); gr.addColorStop(0.2, c1); gr.addColorStop(0.5, c2); gr.addColorStop(1, c3);
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
      }
      var warm = mkGlow('rgba(255,250,230,1)', 'rgba(255,224,170,.8)', 'rgba(255,190,120,.22)', 'rgba(255,190,120,0)');
      var pinkG = mkGlow('rgba(255,248,252,1)', 'rgba(255,196,228,.8)', hexA(mixHex('#FF8DC3', primary, 0.3), 0.25), hexA(primary, 0));

      // ─── praise + points ───
      var txt = document.createElement('div');
      txt.dir = 'rtl';
      txt.textContent = praise;
      txt.style.cssText =
        'position:absolute;left:50%;top:13%;transform:translate(-50%,-50%) scale(0);opacity:0;' +
        'font-weight:900;white-space:nowrap;text-align:center;will-change:transform,opacity;' +
        'color:' + textCol + ';font-size:' + (isSuper ? 'clamp(34px,8vw,84px)' : 'clamp(28px,5.6vw,58px)') + ';' +
        'text-shadow:0 0 18px ' + hexA(primary, 0.95) + ',0 0 46px ' + hexA('#FF9AC8', 0.5) + ',0 2px 5px rgba(0,0,0,.45)';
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
      function X(u) { return cx + u * s; }
      function Y(v) { return gy + v * s; }

      // the donut body (dough), glaze, sprinkles and face — in donut units
      function bodyPath() {
        ctx.beginPath(); ctx.ellipse(0, 0, 1, DRY, 0, Math.PI, TAU); ctx.lineTo(1, DTH);
        ctx.ellipse(0, DTH, 1, DRY, 0, 0, Math.PI); ctx.closePath();
      }
      function glazePath(D) {
        var N = 40, k, a, r;
        ctx.beginPath();
        for (k = 0; k <= N; k++) {
          a = k / N * TAU; r = 0.93 + 0.03 * Math.sin(a * 7 + D.wob) + 0.015 * Math.sin(a * 3 - D.wob);
          if (k) ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r * DRY); else ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r * DRY);
        }
        ctx.closePath();
        ctx.moveTo(HOLE[0] + HOLE[2] + 0.1, HOLE[1]);
        ctx.ellipse(HOLE[0], HOLE[1], HOLE[2] + 0.1, HOLE[3] + 0.07, 0, 0, TAU, true);
      }
      function dripsPath(D, grow) {
        ctx.beginPath();
        for (var i = 0; i < D.drips.length; i++) {
          var d = D.drips[i], ax = Math.cos(d.a) * 0.92, ay = Math.sin(d.a) * 0.92 * DRY, L = d.len * grow;
          if (L < 0.02) continue;
          rrect(ctx, ax - d.w, ay - 0.06, d.w * 2, L + 0.06, d.w);
        }
      }
      function drawEye(x, y, D, side, dark) {
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        var ink = '#2A0E08';
        if (D.eye === 'happy' || D.eye === 'squeeze' || D.open < 0.16) {
          var pth = function () {
            ctx.beginPath();
            if (D.eye === 'happy') ctx.arc(x, y + 0.05, 0.1, Math.PI + 0.4, TAU - 0.4);
            else if (D.eye === 'squeeze') { ctx.moveTo(x - side * 0.08, y - 0.07); ctx.lineTo(x + side * 0.06, y); ctx.lineTo(x - side * 0.08, y + 0.07); }
            else ctx.arc(x, y - 0.03, 0.095, 0.35, Math.PI - 0.35);
          };
          if (dark) { pth(); ctx.strokeStyle = 'rgba(255,238,226,.9)'; ctx.lineWidth = 0.075; ctx.stroke(); }
          pth(); ctx.strokeStyle = ink; ctx.lineWidth = 0.042; ctx.stroke();
          return;
        }
        var o = D.open, ex = x + D.lx * 0.03, ey = y + D.ly * 0.03, rx = 0.125, ry = 0.15 * o;
        if (dark) { ctx.fillStyle = 'rgba(255,238,226,.95)'; ctx.beginPath(); ctx.ellipse(ex, ey, rx + 0.03, ry + 0.03, 0, 0, TAU); ctx.fill(); }
        var g = ctx.createLinearGradient(0, ey - ry, 0, ey + ry);
        g.addColorStop(0, '#1E0804'); g.addColorStop(0.65, '#4A1E10'); g.addColorStop(1, '#8A4A2A');
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0, 0, TAU); ctx.fill();
        ctx.save(); ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0, 0, TAU); ctx.clip();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(ex - 0.04, ey - 0.05 * o, 0.05, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(ex + 0.045, ey + 0.055 * o, 0.022, 0, TAU); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = ink; ctx.lineWidth = 0.03;
        var la = side > 0 ? -0.5 : Math.PI + 0.5, lx0 = ex + Math.cos(la) * rx * 0.95, ly0 = ey + Math.sin(la) * ry * 0.95;
        ctx.beginPath(); ctx.moveTo(lx0, ly0); ctx.lineTo(lx0 + side * 0.05, ly0 - 0.035); ctx.stroke();
      }
      function drawMouth(D, dark) {
        var mx = MOUTH[0], my = MOUTH[1], mo = D.mo, ink = '#3A1206';
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        if (mo < 0.06) {
          var p0 = function () { ctx.beginPath(); ctx.arc(mx, my - 0.06, 0.085, 0.24 * Math.PI, 0.76 * Math.PI); };
          if (dark) { p0(); ctx.strokeStyle = 'rgba(255,238,226,.9)'; ctx.lineWidth = 0.07; ctx.stroke(); }
          p0(); ctx.strokeStyle = ink; ctx.lineWidth = 0.036; ctx.stroke();
          return;
        }
        var w = 0.07 + 0.06 * mo, d = 0.04 + 0.11 * mo, y0 = my - 0.03;
        ctx.beginPath(); ctx.moveTo(mx - w, y0); ctx.quadraticCurveTo(mx, y0 + 0.02, mx + w, y0);
        ctx.bezierCurveTo(mx + w * 0.92, y0 + d * 1.3, mx - w * 0.92, y0 + d * 1.3, mx - w, y0); ctx.closePath();
        if (dark) { ctx.strokeStyle = 'rgba(255,238,226,.9)'; ctx.lineWidth = 0.07; ctx.stroke(); }
        ctx.fillStyle = '#5A1420'; ctx.fill();
        ctx.save(); ctx.clip();
        ctx.fillStyle = '#FF7F98'; ctx.beginPath(); ctx.ellipse(mx, y0 + d * 1.1, w * 0.58, d * 0.48, 0, 0, TAU); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = ink; ctx.lineWidth = 0.032; ctx.stroke();
      }
      function drawDonut(D, t) {
        if (!D.vis) return;
        var Rp = R0 * D.k * s;
        ctx.save();
        if (D.clipY !== null) { ctx.beginPath(); ctx.rect(0, 0, W, D.clipY); ctx.clip(); }
        ctx.translate(X(D.x), Y(D.y)); ctx.rotate(D.rot); ctx.scale(Rp * D.sx, Rp * D.sy); ctx.translate(0, -1);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        var G = D.glaze && D.gl > 0 ? GLAZES[D.glaze] : null;
        // body outline + dough
        bodyPath(); ctx.strokeStyle = '#4E2410'; ctx.lineWidth = 0.075; ctx.stroke();
        var sg = ctx.createLinearGradient(0, 0, 0, 1);
        sg.addColorStop(0, '#E9A250'); sg.addColorStop(0.7, '#C9802F'); sg.addColorStop(1, '#A9621F');
        ctx.fillStyle = sg; ctx.fill();
        // the pale fried ring round the middle
        ctx.strokeStyle = 'rgba(255,232,176,.85)'; ctx.lineWidth = 0.09;
        ctx.beginPath(); ctx.ellipse(0, DTH * 0.55, 0.995, DRY, 0, 0.06 * Math.PI, 0.94 * Math.PI); ctx.stroke();
        // top surface
        var tg = ctx.createRadialGradient(HOLE[0], HOLE[1] + 0.05, 0.2, 0, 0, 1.05);
        tg.addColorStop(0, '#B8702C'); tg.addColorStop(0.3, '#E49E4C'); tg.addColorStop(0.75, '#F5BD6A'); tg.addColorStop(1, '#DF9844');
        ctx.fillStyle = tg; ctx.beginPath(); ctx.ellipse(0, 0, 1, DRY, 0, 0, TAU); ctx.fill();
        // the hole: far inner wall + dark through-hole
        ctx.save(); ctx.beginPath(); ctx.ellipse(HOLE[0], HOLE[1], HOLE[2], HOLE[3], 0, 0, TAU); ctx.clip();
        ctx.fillStyle = '#9C5A24'; ctx.fillRect(-0.4, -0.5, 0.8, 0.6);
        ctx.fillStyle = '#2E1206'; ctx.beginPath(); ctx.ellipse(HOLE[0], HOLE[1] + 0.085, HOLE[2], HOLE[3], 0, 0, TAU); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = 'rgba(78,36,16,.6)'; ctx.lineWidth = 0.03;
        ctx.beginPath(); ctx.ellipse(HOLE[0], HOLE[1], HOLE[2], HOLE[3], 0, 0, TAU); ctx.stroke();
        if (G) {
          var grow = easeOut(D.gl);
          // drips over the front edge, then the glaze
          ctx.fillStyle = G.d; ctx.save(); ctx.translate(0, 0.025); dripsPath(D, grow); ctx.fill(); ctx.restore();
          ctx.fillStyle = G.c; dripsPath(D, grow); ctx.fill();
          ctx.fillStyle = G.d; ctx.save(); ctx.translate(0, 0.03); glazePath(D); ctx.fill('evenodd'); ctx.restore();
          var gg = ctx.createRadialGradient(-0.3, -0.25, 0.05, 0, 0, 1.0);
          gg.addColorStop(0, G.l); gg.addColorStop(0.35, G.c); gg.addColorStop(1, mixHex(G.c, G.d, 0.4));
          ctx.fillStyle = gg; glazePath(D); ctx.fill('evenodd');
          // stuck sprinkles
          if (D.spr.length) {
            ctx.save(); glazePath(D); ctx.clip('evenodd');
            ctx.lineWidth = 0.05;
            for (var i = 0; i < D.spr.length; i++) {
              var q = D.spr[i];
              if (q.t > t) continue;
              var bq = clamp01((t - q.t) / 120), lift = Math.sin(bq * Math.PI) * 0.06 * (1 - bq);
              ctx.strokeStyle = q.col === '#FFFFFF' && !G.dark ? '#FFFFFF' : q.col;
              ctx.beginPath(); ctx.moveTo(q.u - Math.cos(q.a) * 0.055, q.v - lift - Math.sin(q.a) * 0.03); ctx.lineTo(q.u + Math.cos(q.a) * 0.055, q.v - lift + Math.sin(q.a) * 0.03); ctx.stroke();
            }
            ctx.restore();
          }
          // gloss
          ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 0.05;
          ctx.beginPath(); ctx.ellipse(0, 0, 0.74, 0.74 * DRY, 0, Math.PI * 1.08, Math.PI * 1.36); ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(-0.48, -0.36, 0.035, 0, TAU); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.6)';
          for (i = 0; i < D.drips.length; i += 2) {
            var dd = D.drips[i], dl = dd.len * grow;
            if (dl > 0.08) { ctx.beginPath(); ctx.ellipse(Math.cos(dd.a) * 0.92 - dd.w * 0.35, Math.sin(dd.a) * 0.92 * DRY + dl * 0.55, dd.w * 0.22, dl * 0.22, 0, 0, TAU); ctx.fill(); }
          }
        } else {
          ctx.fillStyle = 'rgba(255,240,200,.35)'; ctx.beginPath(); ctx.ellipse(-0.42, -0.3, 0.16, 0.06, -0.4, 0, TAU); ctx.fill();
        }
        // face
        var dark = !!(G && G.dark);
        var bl = D.blush || 0;
        ctx.fillStyle = hexA('#FF5E95', 0.5 + 0.25 * bl);
        ctx.beginPath(); ell(ctx, -BLUSH[0], BLUSH[1], 0.13 * (1 + 0.2 * bl), 0.07 * (1 + 0.2 * bl)); ell(ctx, BLUSH[0], BLUSH[1], 0.13 * (1 + 0.2 * bl), 0.07 * (1 + 0.2 * bl)); ctx.fill();
        drawEye(-EYE[0], EYE[1], D, -1, dark);
        drawEye(EYE[0], EYE[1], D, 1, dark);
        drawMouth(D, dark);
        ctx.restore();
      }
      function donutShadow(D) {
        if (!D.vis || D.clipY !== null) return;
        var h = Math.max(0, D.ground - D.y), k = 1 / (1 + h * 3);
        ctx.fillStyle = 'rgba(20,6,12,' + (0.32 * k).toFixed(3) + ')';
        ctx.beginPath(); ctx.ellipse(X(D.x), Y(D.ground) - 0.01 * s, R0 * D.k * s * 0.95 * k, R0 * D.k * s * 0.22 * k, 0, 0, TAU); ctx.fill();
      }

      // bowls: back (inside + glaze surface) and front (ceramic body)
      var BWL = [{ side: -1, glaze: 'pink', band: mixHex('#FF8DC3', primary, 0.25), rip: [] }, { side: 1, glaze: 'choc', band: mixHex('#7DC4FF', glow, 0.35), rip: [] }];
      function bowlBack(Bw, t) {
        var x = X(Bw.side * Lx.bx), ry = Y(Lx.by - BOWL.h), rx = BOWL.rx * s, rr = BOWL.ry * s, G = GLAZES[Bw.glaze];
        ctx.fillStyle = 'rgba(20,6,12,.3)'; ctx.beginPath(); ctx.ellipse(x + 0.03 * s, Y(Lx.by) + 0.01 * s, BOWL.base * s * 1.3, 0.07 * s, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#E8D8E4'; ctx.beginPath(); ctx.ellipse(x, ry, rx, rr, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#B9A3B8'; ctx.beginPath(); ctx.ellipse(x, ry + 0.02 * s, rx * 0.94, rr * 0.86, 0, Math.PI, TAU); ctx.fill();
        var gl = ctx.createLinearGradient(0, ry - rr, 0, ry + rr);
        gl.addColorStop(0, mixHex(G.c, G.d, 0.45)); gl.addColorStop(1, G.c);
        ctx.fillStyle = gl; ctx.beginPath(); ctx.ellipse(x, ry + 0.035 * s, rx * 0.9, rr * 0.78, 0, 0, TAU); ctx.fill();
        // ripples where something splashed in
        for (var i = 0; i < Bw.rip.length; i++) {
          var rq = (t - Bw.rip[i]) / 600;
          if (rq <= 0 || rq >= 1) continue;
          ctx.strokeStyle = hexA(G.l, 0.7 * (1 - rq)); ctx.lineWidth = Math.max(1, 0.015 * s);
          ctx.beginPath(); ctx.ellipse(x, ry + 0.035 * s, rx * (0.3 + 0.55 * easeOut(rq)), rr * (0.25 + 0.45 * easeOut(rq)), 0, 0, TAU); ctx.stroke();
        }
        ctx.fillStyle = hexA(G.l, 0.55); ctx.beginPath(); ctx.ellipse(x - rx * 0.4, ry + 0.01 * s, rx * 0.22, rr * 0.18, -0.1, 0, TAU); ctx.fill();
      }
      function bowlFront(Bw) {
        var x = X(Bw.side * Lx.bx), yb = Y(Lx.by), ry = Y(Lx.by - BOWL.h), rx = BOWL.rx * s, rr = BOWL.ry * s, bw = BOWL.base * s;
        function body() {
          ctx.beginPath(); ctx.moveTo(x - rx, ry);
          ctx.bezierCurveTo(x - rx, ry + (yb - ry) * 0.75, x - bw * 1.1, yb, x - bw, yb);
          ctx.lineTo(x + bw, yb);
          ctx.bezierCurveTo(x + bw * 1.1, yb, x + rx, ry + (yb - ry) * 0.75, x + rx, ry);
          ctx.ellipse(x, ry, rx, rr, 0, 0, Math.PI); ctx.closePath();
        }
        body(); ctx.strokeStyle = '#3A1830'; ctx.lineWidth = Math.max(2, 0.022 * s); ctx.lineJoin = 'round'; ctx.stroke();
        var bg = ctx.createLinearGradient(x - rx, 0, x + rx, 0);
        bg.addColorStop(0, '#FFF6FB'); bg.addColorStop(0.55, '#F1E1EC'); bg.addColorStop(1, '#BFA7BE');
        ctx.fillStyle = bg; ctx.fill();
        ctx.save(); body(); ctx.clip();
        ctx.fillStyle = Bw.band; ctx.beginPath(); ctx.ellipse(x, ry + (yb - ry) * 0.42, rx * 1.1, rr * 1.0, 0, 0, Math.PI); ctx.ellipse(x, ry + (yb - ry) * 0.42 + 0.075 * s, rx * 1.1, rr * 1.0, 0, Math.PI, 0, true); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.9)';
        for (var k = -2; k <= 2; k++) { heartShape(ctx, x + k * rx * 0.36, ry + (yb - ry) * 0.42 + rr * 0.95 + 0.04 * s - Math.abs(k) * 0.012 * s, 0.025 * s); ctx.fill(); }
        ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(x - rx * 0.55, ry + (yb - ry) * 0.3, rx * 0.08, (yb - ry) * 0.22, 0.2, 0, TAU); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = Math.max(1.5, 0.016 * s);
        ctx.beginPath(); ctx.ellipse(x, ry, rx - 0.01 * s, rr - 0.005 * s, 0, 0.1, Math.PI - 0.1); ctx.stroke();
      }
      // the porcelain cake stand
      function drawStand() {
        var x = X(0), b = Y(0.04), py = Y(PLATE.y), prx = PLATE.rx * s, pry = PLATE.ry * s;
        var porc = mixHex('#FFE6F2', primary, 0.12), porcD = mixHex('#C99AB8', primary, 0.2);
        ctx.fillStyle = 'rgba(20,6,12,.3)'; ctx.beginPath(); ctx.ellipse(x + 0.03 * s, b + 0.01 * s, 0.42 * s, 0.08 * s, 0, 0, TAU); ctx.fill();
        ctx.lineJoin = 'round';
        // foot
        ctx.beginPath(); ctx.ellipse(x, b - 0.02 * s, 0.34 * s, 0.075 * s, 0, 0, TAU);
        ctx.fillStyle = '#3A1830'; ctx.fill();
        var fg = ctx.createLinearGradient(x - 0.34 * s, 0, x + 0.34 * s, 0); fg.addColorStop(0, porc); fg.addColorStop(1, porcD);
        ctx.fillStyle = fg; ctx.beginPath(); ctx.ellipse(x, b - 0.03 * s, 0.32 * s, 0.065 * s, 0, 0, TAU); ctx.fill();
        // stem with a little knob
        ctx.beginPath(); ctx.moveTo(x - 0.1 * s, b - 0.05 * s); ctx.quadraticCurveTo(x - 0.04 * s, b - 0.18 * s, x - 0.05 * s, py + 0.04 * s);
        ctx.lineTo(x + 0.05 * s, py + 0.04 * s); ctx.quadraticCurveTo(x + 0.04 * s, b - 0.18 * s, x + 0.1 * s, b - 0.05 * s); ctx.closePath();
        ctx.strokeStyle = '#3A1830'; ctx.lineWidth = Math.max(2, 0.02 * s); ctx.stroke();
        var sgr = ctx.createLinearGradient(x - 0.1 * s, 0, x + 0.1 * s, 0); sgr.addColorStop(0, porc); sgr.addColorStop(1, porcD);
        ctx.fillStyle = sgr; ctx.fill();
        ctx.fillStyle = '#3A1830'; ctx.beginPath(); ctx.ellipse(x, Y(-0.17), 0.085 * s, 0.045 * s, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = porc; ctx.beginPath(); ctx.ellipse(x, Y(-0.17), 0.072 * s, 0.035 * s, 0, 0, TAU); ctx.fill();
        // plate: underside, scalloped rim, top
        ctx.fillStyle = '#3A1830'; ctx.beginPath(); ctx.ellipse(x, py + 0.035 * s, prx + 0.015 * s, pry + 0.03 * s, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = porcD; ctx.beginPath(); ctx.ellipse(x, py + 0.03 * s, prx, pry + 0.02 * s, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = porc; ctx.beginPath(); ctx.ellipse(x, py, prx, pry, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = stripeCol; ctx.lineWidth = Math.max(1.5, 0.02 * s);
        ctx.beginPath(); ctx.ellipse(x, py, prx * 0.86, pry * 0.84, 0, 0, TAU); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.85)';
        for (var k = 0; k < 14; k++) {
          var a = Math.PI * (0.04 + 0.92 * k / 13);
          ctx.beginPath(); ctx.arc(x + Math.cos(a) * prx * 0.99, py + Math.sin(a) * pry * 0.99 + 0.012 * s, 0.022 * s, 0, TAU); ctx.fill();
        }
        ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = Math.max(1, 0.012 * s);
        ctx.beginPath(); ctx.ellipse(x, py, prx * 0.7, pry * 0.6, 0, Math.PI * 1.1, Math.PI * 1.45); ctx.stroke();
      }
      // sprinkle shaker: a glass jar with a pink lid, drawn around its centre; rot = 0 lid up
      function drawShaker(x, y, rot, k, cols) {
        if (k <= 0.01) return;
        var u = s * k;
        ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(u, u);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        ctx.fillStyle = '#3A1830'; ctx.beginPath(); rrect(ctx, -0.115, -0.14, 0.23, 0.31, 0.05); ctx.fill();
        ctx.fillStyle = 'rgba(235,245,255,.92)'; ctx.beginPath(); rrect(ctx, -0.1, -0.13, 0.2, 0.29, 0.04); ctx.fill();
        ctx.save(); ctx.beginPath(); rrect(ctx, -0.1, -0.13, 0.2, 0.29, 0.04); ctx.clip();
        ctx.lineWidth = 0.02;
        for (var i = 0; i < 26; i++) {
          var px = ((i * 0.37) % 1) * 0.18 - 0.09, py = 0.15 - ((i * 0.61) % 1) * 0.17;
          ctx.strokeStyle = cols[i % cols.length] === '#FFFFFF' ? '#E8E0F0' : cols[i % cols.length];
          ctx.beginPath(); ctx.moveTo(px - 0.015, py - 0.008 * (i % 3 - 1)); ctx.lineTo(px + 0.015, py + 0.008 * (i % 3 - 1)); ctx.stroke();
        }
        ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(-0.075, -0.11, 0.025, 0.24);
        ctx.restore();
        // label heart
        ctx.fillStyle = stripeCol; heartShape(ctx, 0.02, 0.01, 0.045); ctx.fill();
        // lid
        ctx.fillStyle = '#3A1830'; ctx.beginPath(); rrect(ctx, -0.125, -0.2, 0.25, 0.08, 0.03); ctx.fill();
        ctx.beginPath(); ctx.ellipse(0, -0.2, 0.11, 0.07, 0, Math.PI, TAU); ctx.fill();
        var lg = ctx.createLinearGradient(-0.12, 0, 0.12, 0); lg.addColorStop(0, mixHex('#FFB3D4', primary, 0.2)); lg.addColorStop(1, mixHex('#D9609E', primary, 0.25));
        ctx.fillStyle = lg; ctx.beginPath(); rrect(ctx, -0.112, -0.19, 0.224, 0.06, 0.025); ctx.fill();
        ctx.beginPath(); ctx.ellipse(0, -0.195, 0.098, 0.06, 0, Math.PI, TAU); ctx.fill();
        ctx.fillStyle = '#3A1830';
        for (i = -1; i <= 1; i++) { ctx.beginPath(); ctx.arc(i * 0.04, -0.225 + Math.abs(i) * 0.012, 0.011, 0, TAU); ctx.fill(); }
        ctx.restore();
      }
      function drawCherry(x, y, sc, rot) {
        var u = s * sc;
        ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(u, u);
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#3A1A0A'; ctx.lineWidth = 0.032;
        ctx.beginPath(); ctx.moveTo(0, -0.07); ctx.quadraticCurveTo(0.02, -0.17, 0.08, -0.21); ctx.stroke();
        ctx.strokeStyle = '#6FA83A'; ctx.lineWidth = 0.018; ctx.stroke();
        ctx.fillStyle = '#5FBF5A'; ctx.strokeStyle = '#25501E'; ctx.lineWidth = 0.012;
        ctx.beginPath(); ctx.moveTo(0.075, -0.2); ctx.quadraticCurveTo(0.14, -0.26, 0.19, -0.2); ctx.quadraticCurveTo(0.13, -0.16, 0.075, -0.2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#4A0A14'; ctx.beginPath(); ctx.arc(0, 0, 0.098, 0, TAU); ctx.fill();
        var cg = ctx.createRadialGradient(-0.03, -0.035, 0.01, 0, 0, 0.09);
        cg.addColorStop(0, '#FF8A9A'); cg.addColorStop(0.45, '#F0213F'); cg.addColorStop(1, '#A60A26');
        ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(0, 0, 0.085, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.ellipse(-0.035, -0.035, 0.025, 0.014, -0.7, 0, TAU); ctx.fill();
        ctx.restore();
      }
      // super: piping bag (tip at origin, pointing down) and the cream heart
      function drawBag(x, y, rot, squeeze, k) {
        if (k <= 0.01) return;
        var u = s * k;
        ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(u, u);
        ctx.lineJoin = 'round';
        var wb = 0.2 * (1 - 0.15 * squeeze);
        function cone() { ctx.beginPath(); ctx.moveTo(-0.025, -0.06); ctx.lineTo(-wb, -0.5); ctx.quadraticCurveTo(0, -0.58, wb, -0.5); ctx.lineTo(0.025, -0.06); ctx.closePath(); }
        cone(); ctx.strokeStyle = '#3A1830'; ctx.lineWidth = 0.035; ctx.stroke();
        ctx.fillStyle = '#FFF7FB'; ctx.fill();
        ctx.save(); cone(); ctx.clip();
        ctx.strokeStyle = stripeCol; ctx.lineWidth = 0.045;
        for (var i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 0.09, -0.06); ctx.lineTo(i * 0.09 + 0.12, -0.6); ctx.stroke(); }
        ctx.fillStyle = 'rgba(80,20,60,.18)'; ctx.fillRect(0.04, -0.6, 0.2, 0.6);
        ctx.restore();
        ctx.fillStyle = '#3A1830'; ctx.beginPath(); ctx.ellipse(0, -0.53, 0.07, 0.04, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = stripeCol; ctx.beginPath(); ctx.moveTo(-0.05, -0.54); ctx.lineTo(-0.1, -0.65); ctx.lineTo(0, -0.6); ctx.lineTo(0.1, -0.65); ctx.lineTo(0.05, -0.54); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#C8CCD8'; ctx.beginPath(); ctx.moveTo(-0.035, -0.08); ctx.lineTo(0.035, -0.08); ctx.lineTo(0.012, 0); ctx.lineTo(-0.012, 0); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#3A1830'; ctx.lineWidth = 0.015; ctx.stroke();
        ctx.restore();
      }
      function bagExt(r) {           // how far above its tip the tilted piping bag reaches (in bag units)
        return Math.max(0.2 * Math.sin(r) + 0.5 * Math.cos(r), 0.1 * Math.sin(r) + 0.66 * Math.cos(r)) + 0.03;
      }
      function creamHeart(x, y, r, fill, t) {      // upright piped heart, revealed from the bottom up
        if (fill <= 0) return;
        ctx.save();
        ctx.beginPath(); ctx.rect(x - r * 2, y + r - fill * r * 2.2, r * 4, r * 2.4); ctx.clip();
        heartShape(ctx, x, y, r * 1.1); ctx.fillStyle = '#7A2E50'; ctx.fill();
        var hg = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
        hg.addColorStop(0, '#FFFFFF'); hg.addColorStop(0.45, '#FFE3EF'); hg.addColorStop(1, '#F4AFCD');
        heartShape(ctx, x, y, r); ctx.fillStyle = hg; ctx.fill();
        ctx.save(); heartShape(ctx, x, y, r); ctx.clip();
        ctx.strokeStyle = 'rgba(210,110,150,.45)'; ctx.lineWidth = Math.max(1, r * 0.07);
        for (var k = 0; k < 6; k++) {
          var yy = y + r * 0.85 - k * r * 0.33;
          ctx.beginPath(); ctx.moveTo(x - r * 1.2, yy + r * 0.12); ctx.quadraticCurveTo(x, yy - r * 0.18, x + r * 1.2, yy + r * 0.12); ctx.stroke();
        }
        ctx.restore();
        ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.ellipse(x - r * 0.45, y - r * 0.3, r * 0.17, r * 0.09, -0.7, 0, TAU); ctx.fill();
        ctx.restore();
      }

      // ─── donut motion: entrance hops, the dunk, perching on the bowl, hopping onto the stand ───
      var HOP = { e: 0.32, j: 0.55, hop: 0.6 };
      function landSquash(D, tl, t, amt) {
        var q = (t - tl) / 1000;
        if (q < 0 || q > 0.6) return;
        var v = amt * Math.exp(-7 * q) * Math.cos(TAU * 2.6 * q);
        D.sy -= v; D.sx += v * 0.7;
      }
      function crouch(D, tStart, t, amt) {
        var q = (tStart - t) / 90;
        if (q > 0 && q < 1) { var v = amt * Math.sin((1 - q) * Math.PI * 0.5); D.sy -= v; D.sx += v * 0.6; }
      }
      function arcPos(D, t, r, x0, y0, x1, y1, h) {
        var q = prog(t, r), e = smooth(q * 0.9 + q * 0.1);
        var yMin = (Lx.top - gy) / s + R0 * D.k * 2.25;          // the whole donut stays under the clear line
        h = Math.max(0.15, Math.min(h, lerp(y0, y1, 0.5) - yMin));
        D.x = lerp(x0, x1, q); D.y = Math.max(yMin, lerp(y0, y1, e) - h * 4 * q * (1 - q));
        var st = Math.sin(q * Math.PI);
        D.sy += 0.12 * st; D.sx -= 0.08 * st;
        return q;
      }
      // the dunking donut's story; side = -1 (A, pink) / +1 (B, chocolate)
      function updateDunker(D, P, side, t, Bw, idx) {
        var bx = side * Lx.bx, rimY = Lx.by - BOWL.h, gl = rimY + 0.035, perchY = rimY + BOWL.ry * 0.55;
        var xs = side * (Lx.Wu + 0.7), x1 = lerp(xs, bx, 0.42), x2 = lerp(xs, bx, 0.74), yc = Lx.by + 0.02;
        D.sx = 1; D.sy = 1; D.rot = 0; D.clipY = null; D.vis = true; D.ground = yc;
        D.eye = 'open'; D.lx = -side * 0.6; D.ly = 0; D.mo = 0;
        var tj = ms(P.jump[1]), tr = ms(P.rise[0]), tp = ms(P.hop[0]);
        if (t < ms(P.e1[1])) { arcPos(D, t, P.e1, xs, yc, x1, yc, 0.3); D.rot = side * -0.1 * Math.sin(prog(t, P.e1) * Math.PI); }
        else if (t < ms(P.e2[1])) { arcPos(D, t, P.e2, x1, yc, x2, yc, 0.3); landSquash(D, ms(P.e2[0]), t, 0.22); D.rot = side * -0.1 * Math.sin(prog(t, P.e2) * Math.PI); }
        else if (t < tj) {
          crouch(D, ms(P.jump[0]) + 90, t, 0.2);
          var q = arcPos(D, t, P.jump, x2, yc, bx, gl + 0.2, 0.75);
          D.rot = side * -0.5 * smooth(q) * 0.6; D.ground = q < 0.6 ? yc : gl;
          D.eye = q > 0.6 ? 'squeeze' : 'open'; D.mo = q < 0.6 ? 0.55 : 0; D.ly = -0.6;
        } else if (t < tr) {                            // under the glaze
          var sq = prog(t, P.sink);
          D.x = bx; D.y = gl + 0.2 + 0.55 * easeIn(sq * 1.5); D.rot = side * -0.3 * (1 - sq);
          D.clipY = Y(gl) + 0.01 * s; D.eye = 'squeeze'; D.ground = gl;
        } else if (t < ms(P.rise[1])) {                 // pops out glazed and settles on the bowl
          var rq = prog(t, P.rise);
          D.x = bx; D.y = lerp(gl + 0.5, perchY, easeOutBack(rq)); D.ground = perchY;
          D.clipY = rq < 0.5 ? Y(gl) + 0.01 * s : null;
          D.gl = clamp01(rq * 1.4); D.eye = rq < 0.35 ? 'squeeze' : 'open'; D.mo = rq > 0.35 ? 0.65 : 0; D.ly = -0.4;
          D.sy += 0.18 * Math.sin(rq * Math.PI) * (1 - rq); D.sx -= 0.1 * Math.sin(rq * Math.PI) * (1 - rq);
        } else if (t < tp + 1) {                        // perched: sprinkles!
          D.x = bx; D.y = perchY; D.ground = perchY; D.gl = 1;
          landSquash(D, ms(P.rise[1]), t, 0.14);
          D.ly = -1; D.lx = side * 0.2; D.mo = 0.5;
          crouch(D, tp, t, 0.18);
        } else {
          var target = stackY[idx], hq = prog(t, P.hop);
          if (hq < 1) {
            arcPos(D, t, P.hop, bx, perchY, 0, target, 0.55 + (idx ? 0.25 : 0));
            D.ground = hq > 0.5 ? target : perchY; D.rot = side * 0.12 * Math.sin(hq * Math.PI);
            D.eye = 'open'; D.mo = 0.6; D.lx = -side * 0.8; D.ly = -0.2;
          } else {
            D.x = 0; D.y = target; D.ground = target;
            landSquash(D, ms(P.hop[1]), t, 0.2);
          }
          D.gl = 1;
        }
        if (t >= tr) D.gl = Math.max(D.gl, t < ms(P.rise[1]) ? D.gl : 1);
        return D;
      }
      // the stack wobbles when something lands on it
      var stackHits = [];
      function stackWobble(t, below) {
        var v = 0;
        for (var i = 0; i < stackHits.length; i++) {
          if (stackHits[i][1] <= below) continue;
          var q = (t - stackHits[i][0]) / 1000;
          if (q > 0 && q < 0.7) v += 0.06 * Math.exp(-6 * q) * Math.sin(TAU * 2.4 * q);
        }
        return v;
      }
      stackHits.push([ms(T.A.hop[1]), 0], [ms(T.B.hop[1]), 1]);
      if (isSuper) T.extra.forEach(function (r, i) { stackHits.push([ms(r[1]), i + 2]); });
      function blinkAt(t, off) {
        for (var i = 0; i < T.blink.length; i++) { var q = (t - ms(T.blink[i]) - off) / 170; if (q > 0 && q < 1) return Math.abs(Math.cos(q * Math.PI)); }
        return 1;
      }

      var raf = 0, killed = false, t0 = performance.now();
      var splash = [];
      [[A, T.A, BWL[0]], [B, T.B, BWL[1]]].forEach(function (z) {
        z[2].rip.push(ms(z[1].sink[0]), ms(z[1].rise[0]));
        for (var k = 0; k < 12; k++) splash.push({ bw: z[2], t0: ms(z[1].sink[0]) + rnd(0, 40), a: lerp(-Math.PI * 0.92, -Math.PI * 0.08, k / 11) + rnd(-0.1, 0.1), v: rnd(0.5, 1.0), r: rnd(0.025, 0.045) });
        for (k = 0; k < 6; k++) splash.push({ bw: z[2], t0: ms(z[1].rise[0]) + rnd(0, 30), a: lerp(-Math.PI * 0.85, -Math.PI * 0.15, k / 5) + rnd(-0.1, 0.1), v: rnd(0.35, 0.7), r: rnd(0.02, 0.035) });
      });
      var hearts = [];
      for (var hi = 0; hi < 3; hi++) hearts.push({ dl: hi * 140, dx: (hi - 1) * 0.16, ph: rnd(0, TAU) });

      function frame(now) {
        if (killed) return;
        var t = Math.max(0, now - t0), gFade = clamp01((dur - t) / 280);
        cv.style.opacity = Math.min(clamp01(t / 220), gFade).toFixed(3);
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        ctx.clearRect(0, 0, W, H);
        var i, k, q;

        // ── donut states ──
        updateDunker(A, T.A, -1, t, BWL[0], 0);
        updateDunker(B, T.B, 1, t, BWL[1], 1);
        A.open = blinkAt(t, 0); B.open = blinkAt(t, 60);
        for (i = 2; i < DN.length; i++) {               // super: three more donuts bounce onto the tower
          var D = DN[i], r = T.extra[i - 2], side = i % 2 ? 1 : -1, qq = prog(t, r);
          D.sx = 1; D.sy = 1; D.rot = 0; D.clipY = null; D.eye = 'open'; D.mo = 0.5; D.lx = -side * 0.7; D.ly = 0;
          D.vis = t > ms(r[0]); D.open = blinkAt(t, i * 40);
          if (qq < 1) {
            var xs2 = side * (Lx.Wu + 0.6);
            arcPos(D, t, r, xs2, Lx.by - 0.4, 0, stackY[i], 1.1 + 0.15 * i);
            D.rot = -side * 0.5 * Math.sin(qq * Math.PI);
            D.ground = stackY[i];
          } else { D.x = 0; D.y = stackY[i]; D.ground = stackY[i]; landSquash(D, ms(r[1]), t, 0.22); D.lx = 0; D.ly = 0.5; }
        }
        // the tower wobbles as things land on it; everyone on the stand sways together
        for (i = 0; i < DN.length; i++) {
          var Dd = DN[i];
          var onStand = Dd.y === stackY[i] && Dd.x === 0;
          if (onStand) { var wv = stackWobble(t, i); Dd.sy -= wv; Dd.sx += wv * 0.6; Dd.rot += wv * 0.4 * (i % 2 ? 1 : -1); }
        }
        // looking at each other, then happy
        var lq = T.look ? prog(t, T.look) : 0;
        if (lq > 0 && !isSuper) { A.ly = -1; A.lx = 0.2; B.ly = 1; B.lx = -0.2; A.blush = B.blush = smooth(lq); A.mo = B.mo = 0.3; }
        if (isSuper && lq > 0) { for (i = 0; i < DN.length; i++) if (DN[i].x === 0) { DN[i].ly = i ? 0.8 : -0.8; DN[i].blush = smooth(lq); } }
        if (t > ms(T.happy)) {
          for (i = 0; i < DN.length; i++) { var Dh = DN[i]; if (Dh.x !== 0) continue; Dh.eye = 'happy'; Dh.mo = 0.55; Dh.blush = 1; }
          var hq2 = (t - ms(T.happy)) / 1000;
          if (hq2 > 0.55) for (i = 0; i < DN.length; i++) { DN[i].eye = 'open'; DN[i].mo = 0.4; DN[i].lx = 0; DN[i].ly = 0; DN[i].open = blinkAt(t, i * 50); }
        }

        // 1. the bakery
        ctx.drawImage(back, 0, 0, W, H);
        // lamp glow + twinkling bulbs
        ctx.globalCompositeOperation = 'lighter';
        glowDot(warm, Lx.bulb[0], Lx.bulb[1], s * (0.42 + 0.02 * Math.sin(t * 0.006)), 0.75);
        glowDot(pinkG, Lx.neon[0], Lx.neon[1], Lx.neon[2] * 1.5, 0.22 + 0.06 * Math.sin(t * 0.009));
        var BC = ['#FFD27D', '#FF9AC8', '#9AE6FF', '#C8A4FF', '#FFF2B0'];
        for (i = 0; i < Lx.bulbs.length; i++) {
          var bb = Lx.bulbs[i], tw = 0.55 + 0.45 * Math.sin(t * 0.004 + bb[2] * 1.7);
          glowDot(warm, bb[0], bb[1], s * 0.07, 0.35 * tw);
          ctx.fillStyle = hexA(BC[bb[2] % BC.length], 0.75 + 0.25 * tw);
          ctx.beginPath(); ctx.ellipse(bb[0], bb[1], Math.max(1.5, 0.018 * s), Math.max(2, 0.026 * s), 0, 0, TAU); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';

        // 2. stand + bowls (backs), donuts dunking inside, bowl fronts
        drawStand();
        bowlBack(BWL[0], t); bowlBack(BWL[1], t);
        var inA = A.clipY !== null, inB = B.clipY !== null;
        if (inA) drawDonut(A, t);
        if (inB) drawDonut(B, t);
        bowlFront(BWL[0]); bowlFront(BWL[1]);
        // splashes of glaze
        for (i = 0; i < splash.length; i++) {
          var sp = splash[i], sq = (t - sp.t0) / 520;
          if (sq <= 0 || sq >= 1) continue;
          var G = GLAZES[sp.bw.glaze], bx0 = X(sp.bw.side * Lx.bx), by0 = Y(Lx.by - BOWL.h);
          var px = bx0 + Math.cos(sp.a) * sp.v * 0.6 * s * sq, py = by0 + Math.sin(sp.a) * sp.v * 0.9 * s * sq + 2.6 * s * sq * sq;
          var pr = sp.r * s * (1 - sq * 0.4);
          var flo = Y(Lx.by + 0.04 + sp.r * 2);           // drops that reach the counter become little splats
          if (py > flo && Math.abs(px - bx0) > BOWL.rx * s * 0.9) {
            ctx.globalAlpha = clamp01((1 - sq) * 3);
            ctx.fillStyle = G.c; ctx.beginPath(); ctx.ellipse(px, flo, pr * 1.4, pr * 0.5, 0, 0, TAU); ctx.fill();
            ctx.globalAlpha = 1; continue;
          }
          if (py > flo || (Math.abs(px - bx0) < BOWL.rx * s * 0.95 && py > by0 + 0.02 * s)) continue;   // fell back into the bowl
          ctx.fillStyle = G.d; ctx.beginPath(); ctx.arc(px, py + pr * 0.2, pr * 1.12, 0, TAU); ctx.fill();
          ctx.fillStyle = G.c; ctx.beginPath(); ctx.arc(px, py, pr, 0, TAU); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(px - pr * 0.3, py - pr * 0.3, pr * 0.3, 0, TAU); ctx.fill();
        }
        // 3. donuts (shadows, then bodies, bottom of the stack first)
        for (i = 0; i < DN.length; i++) if (!(i === 0 && inA) && !(i === 1 && inB)) donutShadow(DN[i]);
        var order = DN.slice().sort(function (p, q2) {
          var ps = p.x === 0 ? 1 : 0, qs = q2.x === 0 ? 1 : 0;
          if (ps !== qs) return ps - qs;
          return p.id - q2.id;
        });
        for (i = 0; i < order.length; i++) { var Do = order[i]; if ((Do === A && inA) || (Do === B && inB)) continue; drawDonut(Do, t); }

        // 4. sprinkle shakers + falling sprinkles
        [[A, T.shA, RAINBOW, -1], [B, T.shB, WHITES, 1]].forEach(function (z) {
          var r2 = z[1], qa = prog(t, r2);
          if (qa <= 0 || qa >= 1) return;
          var D2 = z[0], inq = clamp01(qa / 0.18), outq = clamp01((qa - 0.85) / 0.15);
          var kk = easeOutBack(inq) * (1 - easeIn(outq)) * (W > H ? 1.15 : 1.25);
          var tilt = -z[3] * Math.PI * 0.84 * smooth(clamp01((qa - 0.1) / 0.15));
          var shake = qa > 0.2 && qa < 0.85 ? Math.sin(t * 0.06) : 0;
          var shx = X(D2.x) - z[3] * 0.06 * s, shy = Y(D2.y - R0 * D2.k * 1.0 - 0.5) + shake * 0.03 * s;
          drawShaker(shx + shake * 0.025 * s, shy, tilt + shake * 0.22, kk, z[2]);
          z[0].shk = [shx, shy, tilt];
        });
        ctx.lineCap = 'round';
        for (i = 0; i < falls.length; i++) {
          var f = falls[i], ft = t - f.te;
          if (ft < 0) continue;
          var Df = f.D, Rp = R0 * Df.k;
          var sx0 = X(Df.x) + f.mx * 0.04 * s, sy0 = Y(Df.y - Rp - 0.3);
          var fq = ft / f.ft, ex, ey;
          if (f.tgt) {
            if (fq >= 1) { if (!f.stuck) { f.stuck = true; f.tgt.t = f.te + f.ft; Df.spr.push(f.tgt); } continue; }
            ex = X(Df.x) + f.tgt.u * Rp * s; ey = Y(Df.y - Rp) + f.tgt.v * Rp * s;
          } else {
            // a miss lands on the counter just in front of its bowl (fixed spot, so it stays put when the donut hops away)
            var bsx = (Df === A ? -1 : 1) * Lx.bx;
            ex = X(bsx + f.mx * 0.55); ey = Y(Lx.by + 0.05 + (Math.abs(f.mx) - 0.45) * 0.25);
            if (fq >= 1) {   // a miss: bounces once on the counter, then lies there
              var bq = (fq - 1) * f.ft / 260;
              var bx2 = ex + f.mx * 0.12 * s * Math.min(1, bq), by2 = ey - Math.max(0, Math.sin(Math.min(1, bq) * Math.PI)) * 0.08 * s;
              ctx.strokeStyle = f.col === '#FFFFFF' ? '#FFFFFF' : f.col; ctx.lineWidth = Math.max(1.4, 0.016 * s);
              var aa = f.a0 + f.w * Math.min(bq, 1) * 0.3;
              ctx.beginPath(); ctx.moveTo(bx2 - Math.cos(aa) * 0.02 * s, by2 - Math.sin(aa) * 0.02 * s); ctx.lineTo(bx2 + Math.cos(aa) * 0.02 * s, by2 + Math.sin(aa) * 0.02 * s); ctx.stroke();
              continue;
            }
          }
          var px2 = lerp(sx0, ex, fq), py2 = lerp(sy0, ey, fq * fq);
          var ang = f.a0 + f.w * ft / 1000;
          ctx.strokeStyle = f.col; ctx.lineWidth = Math.max(1.4, 0.017 * s);
          ctx.beginPath(); ctx.moveTo(px2 - Math.cos(ang) * 0.022 * s, py2 - Math.sin(ang) * 0.022 * s); ctx.lineTo(px2 + Math.cos(ang) * 0.022 * s, py2 + Math.sin(ang) * 0.022 * s); ctx.stroke();
        }

        // 5. super: the piping bag pipes a cream heart on the top donut
        var topD = DN[DN.length - 1];
        var heartR = 0.185, hx = X(0), hyBase = Y(Lx.topC - 0.04);   // heart sits on the top donut
        var hFill = 0;
        if (isSuper) {
          var p = T.pipe, pin = prog(t, [p[0], p[1]]), pq = prog(t, [p[1], p[2]]), pout = prog(t, [p[2], p[3]]);
          hFill = pq;
          var hcy = hyBase - heartR * s * 0.95;
          if (hFill > 0) {
            creamHeart(hx, hcy + (topD.y - stackY[DN.length - 1]) * s, heartR * s, smooth(hFill), t);
          }
          if (pin > 0 && pout < 1) {
            var kb = easeOutBack(pin) * (1 - easeIn(pout)), bk = kb * 0.95;
            var tipY = hcy + heartR * s * 0.9 - smooth(hFill) * heartR * s * 2.05 - 0.02 * s;
            var bxp = hx + Math.sin(pq * TAU * 2) * heartR * s * 0.6 * (pq > 0 && pq < 1 ? 1 : 0);
            // the bag leans in from the upper right; it leans further when the clear line is close, so it never reaches the text
            var tyy = tipY - (1 - pin) * 0.12 * s - pout * 0.12 * s;
            var avail = tyy - Lx.top - 4, rb = 0.65;
            while (rb < 1.15 && bagExt(rb) * bk * s > avail) rb += 0.05;
            if (bagExt(rb) * bk * s > avail) bk = Math.max(0.25, avail / (bagExt(rb) * s));
            drawBag(bxp + (1 - pin) * 0.6 * s + pout * 0.55 * s, tyy, rb, pq > 0 && pq < 1 ? 0.5 + 0.5 * Math.sin(t * 0.03) : 0, bk);
          }
        }
        // 6. the cherry on top
        var cr = prog(t, T.cherry);
        if (cr > 0) {
          var cTop = isSuper ? hyBase - heartR * s * 0.95 - heartR * s * 0.45 - 0.07 * s + (topD.y - stackY[DN.length - 1]) * s
                             : Y(B.y) - R0 * B.k * s * B.sy - 0.48 * R0 * B.k * s - 0.06 * s;
          var cxp = X(0) + (isSuper ? 0 : 0.04 * s);
          var cy = cr < 1 ? lerp(Math.max(cTop - 0.9 * s, Math.min(cTop, Lx.top + 0.3 * s)), cTop, easeIn(cr)) : cTop - 0.05 * s * Math.exp(-(t - ms(T.cherry[1])) / 120) * Math.abs(Math.sin((t - ms(T.cherry[1])) * 0.02));
          drawCherry(cxp, cy, 1.05, 0.15 * Math.sin(t * 0.004));
          var lq2 = (t - ms(T.cherry[1])) / 600;
          if (lq2 > 0 && lq2 < 1) {
            ctx.globalCompositeOperation = 'lighter';
            glowDot(warm, cxp, cy, Math.min(s * (0.25 + 0.3 * easeOut(lq2)), (cy - Lx.top) / 0.75), 0.8 * (1 - lq2));
            for (k = 0; k < 8; k++) {
              var ka = k / 8 * TAU + 0.4, kr = Math.min(s * (0.14 + 0.2 * easeOut(lq2)), (cy - Lx.top) / 0.8 - 0.05 * s);
              ctx.fillStyle = hexA(k % 2 ? '#FFFFFF' : accent, 1 - lq2);
              sparkPath(ctx, cxp + Math.cos(ka) * kr, cy + Math.sin(ka) * kr * 0.8, s * 0.04 * (1 - lq2 * 0.5)); ctx.fill();
            }
            ctx.globalCompositeOperation = 'source-over';
          }
        }
        // 7. little hearts between the two when they smile (normal) / above the tower (super)
        if (t > ms(T.happy)) {
          for (i = 0; i < hearts.length; i++) {
            var hq3 = (t - ms(T.happy) - hearts[i].dl) / 900;
            if (hq3 <= 0 || hq3 >= 1) continue;
            var hxx = X((i % 2 ? 1 : -1) * ((isSuper ? 0.5 : 0.52) + 0.1 * i) + hearts[i].dx * 0.2) + Math.sin(hq3 * 6 + hearts[i].ph) * 0.03 * s;
            var hyy = Y((isSuper ? Lx.topC + 0.2 : stackY[1] - 0.25) - 0.45 * easeOut(hq3));
            var hr2 = s * 0.055 * easeOutBack(clamp01(hq3 * 3));
            ctx.globalAlpha = Math.min(1, (1 - hq3) * 2.5);
            heartShape(ctx, hxx, hyy, hr2 * 1.2); ctx.fillStyle = '#6A1438'; ctx.fill();
            heartShape(ctx, hxx, hyy, hr2); ctx.fillStyle = i % 2 ? '#FF7FB2' : mixHex('#FF8FC8', primary, 0.3); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.arc(hxx - hr2 * 0.35, hyy - hr2 * 0.3, hr2 * 0.2, 0, TAU); ctx.fill();
            ctx.globalAlpha = 1;
          }
        }
        // 8. super: sprinkle fireworks over the stand
        for (i = 0; i < fireworks.length; i++) {
          var FW = fireworks[i], fq2 = (t - FW.t0) / 1000;
          if (fq2 <= 0 || fq2 >= 1) continue;
          // left-low, right-middle, left-high: around the tower, never over the cherry
          var fx = X([-1, 1, -0.58][FW.pos] * Math.min(1.1, Lx.Wu - 0.5)), fy = Y([Lx.topC + 0.55, Lx.topC + 0.12, Lx.topC - 0.32][FW.pos]);
          fy = Math.max(fy, Lx.top + 0.58 * s);
          var rq2 = clamp01(fq2 / 0.2);
          if (rq2 < 1) {             // a rocket of sparkle climbs to the burst point
            var ry0 = Y(PLATE.y), rxp = lerp(X(0), fx, rq2), ryp = lerp(ry0, fy, easeOut(rq2));
            ctx.globalCompositeOperation = 'lighter';
            for (k = 0; k < 4; k++) glowDot(warm, lerp(X(0), fx, Math.max(0, rq2 - k * 0.05)), lerp(ry0, fy, easeOut(Math.max(0, rq2 - k * 0.05))), s * (0.06 - k * 0.01), 0.9 - k * 0.2);
            ctx.globalCompositeOperation = 'source-over';
            continue;
          }
          var bq3 = (fq2 - 0.2) / 0.8, room = Math.max(4, fy - Lx.top);
          ctx.globalCompositeOperation = 'lighter';
          if (bq3 < 0.4) glowDot(i === 1 ? warm : pinkG, fx, fy, Math.min(room, s * (0.18 + 0.32 * easeOut(bq3 / 0.4))), 0.85 * (1 - bq3 / 0.4));
          ctx.globalCompositeOperation = 'source-over';
          ctx.lineWidth = Math.max(1.6, 0.02 * s);
          var ex2 = easeOut(Math.min(1, bq3 * 1.6)), sag = 0.3 * s * bq3 * bq3;
          ctx.globalAlpha = clamp01((1 - bq3) * 2.2);
          for (k = 0; k < FW.parts.length; k++) {
            var fp = FW.parts[k], d = fp.v * 0.44 * s * ex2;
            var ca = Math.cos(fp.a), sa = Math.sin(fp.a);
            var fxp = fx + ca * d, fyp = fy + sa * d * 0.9 + sag;
            var fa = bq3 < 0.25 ? fp.a : fp.a + fp.w * (bq3 - 0.25);      // shoots out along its path, then tumbles
            var hl = 0.024 * s * (bq3 < 0.25 ? 1.4 : 1);
            ctx.strokeStyle = fp.col;
            ctx.beginPath(); ctx.moveTo(fxp - Math.cos(fa) * hl, fyp - Math.sin(fa) * hl); ctx.lineTo(fxp + Math.cos(fa) * hl, fyp + Math.sin(fa) * hl); ctx.stroke();
            if (k % 3 === 0) {          // an inner ring of twinkling sugar stars
              var d2 = d * 0.55, tw2 = 0.6 + 0.4 * Math.sin(t * 0.025 + k);
              ctx.fillStyle = k % 2 ? '#FFFFFF' : '#FFF1A8';
              sparkPath(ctx, fx + Math.cos(fp.a + 0.2) * d2, fy + Math.sin(fp.a + 0.2) * d2 * 0.9 + sag * 0.8, s * 0.03 * (1 - bq3 * 0.6) * tw2); ctx.fill();
            }
          }
          ctx.globalAlpha = 1;
        }

        // 9. praise + points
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
        warm = pinkG = null;
      };
    }
  });
})();
