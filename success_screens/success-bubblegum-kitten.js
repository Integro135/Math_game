/* success-bubblegum-kitten.js — מסך הצלחה: חֲתַלְתּוּלָה וּבוּעַת מַסְטִיק 🐱
   חדר ילדים נעים בלילה: קיר סגלגל-רך עם טפט של לבבות קטנים, חלון מקושת פתוח
   אל שמי לילה (ירח חרמשי, ענן, כוכבים וגגות של עיירה רחוקה עם חלונות דולקים)
   ובו כוכב זהוב אחד שמנצנץ ממש קרוב, וילונות ורודים קשורים בסרט, מוט זהב
   ושרשרת דגלונים צבעונית, שטיח עגול, מנורת-ירח זוהרת על הרצפה וכדור צמר.
   חתלתולה פרוותית בצבע קרם עם כתמים ג'ינג'יים (אוזן ג'ינג'ית, פסים על המצח,
   עיניים ירוקות גדולות ונוצצות, סומק, קולר ורוד עם פעמון) יושבת על כרית עגולה
   ולועסת מסטיק — הלחיים מתנפחות פעם ימינה ופעם שמאלה. אז היא מנפחת לאט בועת
   מסטיק ורודה ומבריקה שגדלה ומתנדנדת עד שהיא גדולה מהראש שלה; העיניים
   מתפזלות אל הבועה והכפות מחבקות אותה — והבועה מרימה אותה בעדינות מהכרית!
   היא מרחפת, קודם מופתעת ואז מאושרת, הרגליים מתנדנדות באוויר — ואז פּוֹפּ!:
   הבועה מתפוצצת לקונפטי של לבבות, חוט מסטיק קטן נדבק לה לאף, והיא נוחתת
   חזרה על הכרית ומצחקקת.
   בסופר: היא שואבת את המסטיק חזרה לפה, לועסת שוב ומנפחת בועה שנייה בצבעי
   קשת מסתלסלים, שנושאת אותה עד החלון; שם היא מושיטה כפה ועושה "בּוּפּ" לכוכב
   (הבזק, טבעות צלצול וניצוצות), הבועה מתפוצצת וגשם של לבבות וכוכבים יורד על
   החדר — והיא נוחתת על הכרית בצחקוק.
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
  function heartPath(c, x, y, r) {            // filled heart, point down, centred on (x,y)
    c.beginPath();
    c.moveTo(x, y + r * 0.9);
    c.bezierCurveTo(x - r * 1.25, y + r * 0.05, x - r * 0.75, y - r * 1.05, x, y - r * 0.45);
    c.bezierCurveTo(x + r * 0.75, y - r * 1.05, x + r * 1.25, y + r * 0.05, x, y + r * 0.9);
    c.closePath();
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
  // deterministic randomness so the scenery keeps its look between resizes
  var seed = 7;
  function srnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function sr(a, b) { return a + srnd() * (b - a); }

  // ─── the kitten, in "kitten units" (1 = k px), origin = the seat point on the cushion, front view ───
  var KC = { fur: '#FFF2DF', furLt: '#FFFCF6', furSh: '#EDCBA4', gin: '#F7A24C', ginDk: '#DA772C', ginLt: '#FFC98A',
             line: '#5B3324', earIn: '#FFADC2', earInLt: '#FFE0E9', nose: '#FF8AA8', pad: '#FF9DB9',
             iris0: '#0C3A37', iris1: '#1E9C80', iris2: '#A8F8DA', pupil: '#091715', lash: '#3A1C12',
             mouth: '#8E2C4C', tongue: '#FF8FAE', bell: '#FFD24A' };
  var GUM = { lt: '#FFE0EF', mid: '#FF8EC2', dk: '#F2569D', edge: '#C2337A' };
  var RAINBOW = ['#FF6FAF', '#FFA867', '#FFE266', '#7EE3A2', '#6CC4FF', '#B48CFF'];
  var LW = 0.022;
  // cheek fluff (right side, clockwise) and the forehead tuft, head-local coordinates
  var CHK = [[0.29, -0.07], [0.375, -0.025], [0.338, 0.02], [0.392, 0.07], [0.33, 0.105], [0.35, 0.158], [0.252, 0.17], [0.16, 0.1], [0.2, -0.05]];
  var TUFT = [[-0.06, -0.25], [-0.035, -0.325], [-0.004, -0.278], [0.03, -0.342], [0.066, -0.25], [0.0, -0.215]];

  window.SUCCESS.styles.push({
    name: 'bubblegum-kitten',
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

      var WALL = mixHex(primary, '#2C1A3C', 0.7);
      var PAPER = mixHex(primary, '#FFD6EC', 0.55);
      var CURT = mixHex(primary, '#FF8DC0', 0.55);
      var CUSH = mixHex(primary, '#FF9AC6', 0.4);
      var RUG = mixHex(glow, '#463565', 0.55);
      var COLLAR = mixHex(primary, '#FF5FA2', 0.55);
      var FLAGS = [mixHex(primary, '#FFFFFF', 0.25), accent, glow, '#FF9EC4', '#8EE3B5', '#FFB38A'];
      var HCOL = ['#FF6FAE', '#FF9CC9', '#FF4F8B', mixHex(primary, '#FFFFFF', 0.2), accent, '#FFFFFF', '#FFC1DC'];

      // ─── timeline (fractions of dur) ───
      var T = isSuper
        ? { blink: 0.015, txt: 0.29, slurp: [0.42, 0.465],
            cyc: [{ chew: [0.03, 0.12], nChew: 3, blow: [0.11, 0.25], R: 0.44, lift: [0.2, 0.3], h: 0.3, pop: 0.3, fall: 0.034, rainbow: 0, dx: 0 },
                  { chew: [0.455, 0.5], nChew: 2, blow: [0.49, 0.62], R: 0.56, lift: [0.575, 0.745], h: 0.82, pop: 0.795, fall: 0.068, rainbow: 1, dx: -0.09,
                    reach: [0.72, 0.765], boop: 0.765 }] }
        : { blink: 0.025, txt: 0.575,
            cyc: [{ chew: [0.04, 0.23], nChew: 3, blow: [0.215, 0.47], R: 0.5, lift: [0.37, 0.6], h: 0.55, pop: 0.6, fall: 0.065, rainbow: 0, dx: 0 }] };
      function ms(f) { return f * dur; }
      function prog(t, r) { return r ? clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)) : 0; }

      // ─── canvas, DPR-aware, re-fitted on resize ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var back = document.createElement('canvas');
      var W = 0, H = 0, unit = 1, DPR = 1;
      var Lx = {};

      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        var top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        var UP = 2.33, DN = 0.52, avail = H * 0.975 - top;
        var k = Math.min(avail / (UP + DN), W / 1.85, H * 0.3);
        var extra = Math.max(0, avail - (UP + DN) * k);
        Lx.top = top; Lx.k = k;
        Lx.cx = W * 0.5; Lx.cy = top + UP * k + extra * 0.55;
        Lx.ww = Math.max(1.18 * k, Math.min(1.55 * k, W * 0.6)); Lx.ah = 0.55 * k;
        Lx.sillY = Lx.cy - 0.92 * k; Lx.archY = Lx.cy - 1.54 * k; Lx.rodY = Lx.cy - 2.22 * k;
        Lx.baseY = Lx.cy - 0.02 * k;
        Lx.stx = Lx.cx + 0.36 * k; Lx.sty = Lx.cy - 1.7 * k;
        Lx.lampX = Lx.cx - 1.3 * k; Lx.lampY = Lx.cy + 0.3 * k;
        Lx.lamp = Lx.lampX - 0.2 * k > 4;
        Lx.yarnX = Lx.cx + 1.08 * k; Lx.yarnY = Lx.cy + 0.34 * k;
        Lx.yarn = Lx.yarnX + 0.14 * k < W - 4;
        // twinkles inside the window opening
        seed = 29; Lx.tw = [];
        for (var i = 0; i < 9; i++) {
          var a = sr(Math.PI * 1.1, Math.PI * 1.9), rr = sr(0.15, 0.85);
          var x = Lx.cx + Math.cos(a) * rr * Lx.ww * 0.5, y = Lx.archY + Math.sin(a) * rr * Lx.ah + sr(0, 0.3) * k;
          if (Math.abs(x - Lx.stx) < 0.18 * k && Math.abs(y - Lx.sty) < 0.18 * k) continue;
          Lx.tw.push([x, y, sr(0.02, 0.035) * k, sr(0, TAU), sr(2, 5)]);
        }
        // wall décor: a framed fish picture (left) and a cat-ear clock (right) when there is room
        Lx.picX = Lx.cx - Lx.ww / 2 - 0.86 * k; Lx.picY = Lx.cy - 1.3 * k;
        Lx.pic = Lx.picX - 0.26 * k > 0;
        Lx.clk = Lx.pic; Lx.clkX = W - Lx.picX; Lx.clkY = Lx.cy - 1.42 * k;
      }
      function winPath(c, g) {
        var wl = Lx.cx - Lx.ww / 2, wr = Lx.cx + Lx.ww / 2;
        c.beginPath(); c.moveTo(wl - g, Lx.sillY + g); c.lineTo(wl - g, Lx.archY);
        c.ellipse(Lx.cx, Lx.archY, Lx.ww / 2 + g, Lx.ah + g, 0, Math.PI, TAU); c.lineTo(wr + g, Lx.sillY + g); c.closePath();
      }

      function buildLayers() {
        back.width = cv.width; back.height = cv.height;
        var b = back.getContext('2d'), k = Lx.k, cx = Lx.cx, cy = Lx.cy, i, x, y, row;
        b.setTransform(DPR, 0, 0, DPR, 0, 0);
        b.lineCap = 'round'; b.lineJoin = 'round';
        var wl = cx - Lx.ww / 2, wr = cx + Lx.ww / 2, ar = Lx.ww / 2, sill = Lx.sillY, archY = Lx.archY, base = Lx.baseY;
        var OL = '#3A1C30', lw = Math.max(1, 0.013 * k);
        seed = 7;

        // 1. the wall: a soft plum glow fading into the dark, faint little-hearts wallpaper
        var gcx = cx, gcy = cy - 1.0 * k, gr = Math.max(W, H) * 0.8;
        var wg = b.createRadialGradient(gcx, gcy, 0, gcx, gcy, gr);
        wg.addColorStop(0, hexA(WALL, 0.7)); wg.addColorStop(0.45, hexA(WALL, 0.42)); wg.addColorStop(1, hexA(WALL, 0));
        b.fillStyle = wg; b.fillRect(0, 0, W, base + 1);
        var spc = 0.3 * k;
        for (y = base - spc * 0.6, row = 0; y > -spc; y -= spc * 0.75, row++) {
          for (x = (row % 2 ? spc * 0.5 : 0) + (cx % spc); x < W + spc; x += spc) {
            var d = Math.sqrt((x - gcx) * (x - gcx) + (y - gcy) * (y - gcy)) / gr;
            if (d > 0.95) continue;
            b.fillStyle = hexA(PAPER, 0.13 * (1 - d) * (1 - d));
            heartPath(b, x, y, 0.026 * k); b.fill();
          }
        }
        // wall décor: a framed fish picture and a cat clock with a tail pendulum
        if (Lx.pic) {
          var fx0 = Lx.picX, fy0 = Lx.picY, fw0 = 0.2 * k, fh0 = 0.16 * k;
          b.strokeStyle = 'rgba(255,230,200,.45)'; b.lineWidth = Math.max(1, 0.008 * k);
          b.beginPath(); b.moveTo(fx0 - fw0 * 0.6, fy0 - fh0); b.lineTo(fx0, fy0 - fh0 - 0.12 * k); b.lineTo(fx0 + fw0 * 0.6, fy0 - fh0); b.stroke();
          b.fillStyle = '#E8B54E'; b.beginPath(); b.arc(fx0, fy0 - fh0 - 0.12 * k, 0.014 * k, 0, TAU); b.fill();
          b.save(); b.translate(fx0, fy0); b.rotate(-0.05);
          b.fillStyle = 'rgba(8,3,12,.35)'; b.fillRect(-fw0 + 0.02 * k, -fh0 + 0.03 * k, fw0 * 2, fh0 * 2);
          b.fillStyle = '#C98A4A'; b.strokeStyle = OL; b.lineWidth = lw; b.fillRect(-fw0, -fh0, fw0 * 2, fh0 * 2); b.strokeRect(-fw0, -fh0, fw0 * 2, fh0 * 2);
          var iw = fw0 - 0.035 * k, ih = fh0 - 0.035 * k;
          var pwg = b.createLinearGradient(0, -ih, 0, ih);
          pwg.addColorStop(0, '#BFE6FF'); pwg.addColorStop(1, '#7FC2EE');
          b.fillStyle = pwg; b.fillRect(-iw, -ih, iw * 2, ih * 2); b.strokeRect(-iw, -ih, iw * 2, ih * 2);
          b.fillStyle = '#FF9A4A'; b.beginPath(); b.ellipse(-0.01 * k, 0.01 * k, 0.085 * k, 0.055 * k, 0, 0, TAU); b.fill(); b.stroke();
          b.beginPath(); b.moveTo(0.07 * k, 0.01 * k); b.lineTo(0.13 * k, -0.035 * k); b.lineTo(0.125 * k, 0.06 * k); b.closePath(); b.fill(); b.stroke();
          b.fillStyle = '#FFFFFF'; b.beginPath(); b.arc(-0.05 * k, -0.005 * k, 0.017 * k, 0, TAU); b.fill();
          b.fillStyle = '#2A1A10'; b.beginPath(); b.arc(-0.054 * k, -0.004 * k, 0.009 * k, 0, TAU); b.fill();
          b.strokeStyle = 'rgba(255,255,255,.85)'; b.lineWidth = Math.max(1, 0.008 * k);
          [[-0.12, -0.06, 0.016], [-0.14, -0.1, 0.011], [-0.11, -0.12, 0.008]].forEach(function (q) { b.beginPath(); b.arc(q[0] * k, q[1] * k, q[2] * k, 0, TAU); b.stroke(); });
          b.restore();
        }
        if (Lx.clk) {
          var kx0 = Lx.clkX, ky0 = Lx.clkY, kr = 0.14 * k, kcol = mixHex(CURT, '#FFFFFF', 0.1);
          b.strokeStyle = OL; b.lineWidth = lw;
          b.save(); b.translate(kx0, ky0 + kr * 0.9); b.rotate(0.18);
          b.strokeStyle = OL; b.lineWidth = 0.05 * k; b.beginPath(); b.moveTo(0, 0); b.quadraticCurveTo(0.05 * k, 0.16 * k, -0.01 * k, 0.3 * k); b.stroke();
          b.strokeStyle = kcol; b.lineWidth = 0.05 * k - 2 * lw; b.stroke();
          b.restore();
          for (var ce = -1; ce <= 1; ce += 2) {
            b.beginPath(); b.moveTo(kx0 + ce * kr * 0.35, ky0 - kr * 0.85); b.lineTo(kx0 + ce * kr * 0.85, ky0 - kr * 1.35); b.lineTo(kx0 + ce * kr * 0.92, ky0 - kr * 0.4); b.closePath();
            b.fillStyle = kcol; b.fill(); b.strokeStyle = OL; b.stroke();
            b.fillStyle = '#FFC7D8'; b.beginPath(); b.moveTo(kx0 + ce * kr * 0.5, ky0 - kr * 0.8); b.lineTo(kx0 + ce * kr * 0.8, ky0 - kr * 1.12); b.lineTo(kx0 + ce * kr * 0.83, ky0 - kr * 0.6); b.closePath(); b.fill();
          }
          b.fillStyle = 'rgba(8,3,12,.3)'; b.beginPath(); b.arc(kx0 + 0.02 * k, ky0 + 0.025 * k, kr, 0, TAU); b.fill();
          b.fillStyle = kcol; b.beginPath(); b.arc(kx0, ky0, kr, 0, TAU); b.fill(); b.stroke();
          b.fillStyle = '#FFF6EA'; b.beginPath(); b.arc(kx0, ky0, kr * 0.78, 0, TAU); b.fill(); b.stroke();
          b.fillStyle = hexA(OL, 0.7);
          for (i = 0; i < 12; i++) { var ca = i / 12 * TAU; b.beginPath(); b.arc(kx0 + Math.cos(ca) * kr * 0.64, ky0 + Math.sin(ca) * kr * 0.64, (i % 3 ? 0.006 : 0.011) * k, 0, TAU); b.fill(); }
          b.strokeStyle = OL; b.lineWidth = Math.max(1, 0.016 * k); b.lineCap = 'round';
          b.beginPath(); b.moveTo(kx0, ky0); b.lineTo(kx0 + kr * 0.3, ky0 - kr * 0.2); b.moveTo(kx0, ky0); b.lineTo(kx0 - kr * 0.06, ky0 - kr * 0.55); b.stroke();
          b.fillStyle = '#FF8AA8'; b.beginPath(); b.arc(kx0, ky0, 0.016 * k, 0, TAU); b.fill();
        }
        // moonlight falling from the window onto the wall and floor
        var lg = b.createLinearGradient(0, sill, 0, cy + 0.5 * k);
        lg.addColorStop(0, 'rgba(180,200,255,.09)'); lg.addColorStop(1, 'rgba(180,200,255,0)');
        b.fillStyle = lg; b.beginPath(); b.moveTo(wl + 0.04 * k, sill); b.lineTo(wr - 0.04 * k, sill);
        b.lineTo(wr + 0.45 * k, cy + 0.5 * k); b.lineTo(wl - 0.45 * k, cy + 0.5 * k); b.closePath(); b.fill();

        // 2. the window: night sky, moon, cloud, stars, a little sleepy town
        b.save(); winPath(b, 0); b.clip();
        var sg = b.createLinearGradient(0, archY - ar, 0, sill);
        sg.addColorStop(0, '#111A47'); sg.addColorStop(0.55, '#232E6B'); sg.addColorStop(1, mixHex(glow, '#3B3F88', 0.72));
        b.fillStyle = sg; b.fillRect(wl - 2, archY - ar - 2, Lx.ww + 4, sill - archY + ar + 4);
        var mx = cx - Lx.ww * 0.27, my = archY - 0.12 * k, mr = 0.105 * k;
        var mg = b.createRadialGradient(mx, my, 0, mx, my, mr * 4);
        mg.addColorStop(0, 'rgba(255,246,205,.35)'); mg.addColorStop(1, 'rgba(255,246,205,0)');
        b.fillStyle = mg; b.fillRect(mx - mr * 4, my - mr * 4, mr * 8, mr * 8);
        b.save(); b.beginPath(); b.arc(mx, my, mr, 0, TAU); b.clip();
        b.fillStyle = '#FFF3C6'; b.fillRect(mx - mr, my - mr, mr * 2, mr * 2);
        b.fillStyle = sg; b.beginPath(); b.arc(mx + mr * 0.48, my - mr * 0.28, mr * 0.88, 0, TAU); b.fill();
        b.restore();
        for (i = 0; i < 26; i++) {
          x = sr(wl, wr); y = sr(archY - ar, sill - 0.25 * k);
          b.fillStyle = 'rgba(255,255,255,' + sr(0.3, 0.8).toFixed(2) + ')';
          b.beginPath(); b.arc(x, y, sr(0.004, 0.009) * k + 0.4, 0, TAU); b.fill();
        }
        // wispy cloud
        b.fillStyle = 'rgba(200,190,255,.14)';
        b.beginPath(); b.ellipse(cx - 0.12 * k, archY + 0.02 * k, 0.24 * k, 0.04 * k, 0, 0, TAU);
        b.ellipse(cx - 0.2 * k, archY - 0.01 * k, 0.11 * k, 0.045 * k, 0, 0, TAU); b.fill();
        // far hills + a little town with lit windows
        b.fillStyle = '#1A1A44';
        b.beginPath(); b.moveTo(wl - 2, sill + 2);
        for (x = wl - 2; x <= wr + 4; x += 4) b.lineTo(x, sill - 0.2 * k - 0.05 * k * Math.sin((x - wl) / k * 4.2 + 0.5));
        b.lineTo(wr + 4, sill + 2); b.closePath(); b.fill();
        var houses = [[-0.36, 0.17, 0.2], [-0.18, 0.13, 0.26], [0.03, 0.15, 0.18], [0.21, 0.12, 0.24], [0.37, 0.16, 0.19]];
        for (i = 0; i < houses.length; i++) {
          var hx = cx + houses[i][0] * Lx.ww, hw = houses[i][1] * k, hh = houses[i][2] * k, hb = sill + 0.01 * k;
          b.fillStyle = i % 2 ? '#141238' : '#18163F';
          b.beginPath(); b.moveTo(hx - hw / 2, hb); b.lineTo(hx - hw / 2, hb - hh); b.lineTo(hx, hb - hh - hw * 0.45);
          b.lineTo(hx + hw / 2, hb - hh); b.lineTo(hx + hw / 2, hb); b.closePath(); b.fill();
          b.fillStyle = i % 2 ? 'rgba(255,214,120,.9)' : 'rgba(255,190,110,.85)';
          var ws = 0.026 * k;
          b.fillRect(hx - hw * 0.25, hb - hh * 0.72, ws, ws * 1.2);
          if (i !== 2) b.fillRect(hx + hw * 0.1, hb - hh * 0.45, ws, ws * 1.2);
        }
        b.restore();
        // frame (painted cream wood) + inner shadow
        b.strokeStyle = OL; b.lineWidth = 0.1 * k; winPath(b, 0.035 * k); b.stroke();
        b.strokeStyle = '#F4E3D2'; b.lineWidth = 0.1 * k - 2 * lw; b.stroke();
        b.strokeStyle = 'rgba(255,255,255,.55)'; b.lineWidth = Math.max(1, 0.012 * k); winPath(b, 0.06 * k); b.stroke();
        b.strokeStyle = 'rgba(80,40,60,.35)'; b.lineWidth = 0.02 * k; winPath(b, 0.0); b.stroke();
        // sill
        var sx0 = wl - 0.14 * k, sw = Lx.ww + 0.28 * k, sy0 = sill + 0.07 * k, sh = 0.075 * k;
        b.fillStyle = 'rgba(10,4,16,.35)'; b.fillRect(sx0 + 0.03 * k, sy0 + sh, sw - 0.06 * k, 0.05 * k);
        b.beginPath(); b.moveTo(sx0 + sh * 0.4, sy0); b.lineTo(sx0 + sw - sh * 0.4, sy0);
        b.quadraticCurveTo(sx0 + sw, sy0, sx0 + sw, sy0 + sh * 0.5); b.quadraticCurveTo(sx0 + sw, sy0 + sh, sx0 + sw - sh * 0.4, sy0 + sh);
        b.lineTo(sx0 + sh * 0.4, sy0 + sh); b.quadraticCurveTo(sx0, sy0 + sh, sx0, sy0 + sh * 0.5); b.quadraticCurveTo(sx0, sy0, sx0 + sh * 0.4, sy0);
        b.closePath();
        var slg = b.createLinearGradient(0, sy0, 0, sy0 + sh);
        slg.addColorStop(0, '#FFF4E8'); slg.addColorStop(1, '#D9BFAE');
        b.fillStyle = slg; b.fill(); b.strokeStyle = OL; b.lineWidth = lw; b.stroke();
        // a little flower pot on the sill
        var px = wr + 0.02 * k, py = sy0, pu = 0.11 * k;
        b.strokeStyle = '#3F7A4E'; b.lineWidth = pu * 0.12;
        b.beginPath(); b.moveTo(px, py - pu * 0.7); b.quadraticCurveTo(px - pu * 0.1, py - pu * 1.3, px + pu * 0.05, py - pu * 1.75); b.stroke();
        b.fillStyle = '#5FB477';
        b.beginPath(); b.ellipse(px - pu * 0.28, py - pu * 1.15, pu * 0.28, pu * 0.12, -0.6, 0, TAU); b.fill();
        b.beginPath(); b.ellipse(px + pu * 0.25, py - pu * 1.35, pu * 0.26, pu * 0.11, 0.6, 0, TAU); b.fill();
        for (i = 0; i < 5; i++) {
          var fa = i / 5 * TAU;
          b.fillStyle = '#FF8FBE'; b.beginPath(); b.ellipse(px + pu * 0.05 + Math.cos(fa) * pu * 0.2, py - pu * 1.78 + Math.sin(fa) * pu * 0.2, pu * 0.17, pu * 0.12, fa, 0, TAU); b.fill();
        }
        b.fillStyle = '#FFE27A'; b.beginPath(); b.arc(px + pu * 0.05, py - pu * 1.78, pu * 0.11, 0, TAU); b.fill();
        b.beginPath(); b.moveTo(px - pu * 0.42, py - pu * 0.8); b.lineTo(px + pu * 0.42, py - pu * 0.8);
        b.lineTo(px + pu * 0.32, py); b.lineTo(px - pu * 0.32, py); b.closePath();
        var pg = b.createLinearGradient(px - pu * 0.4, 0, px + pu * 0.4, 0);
        pg.addColorStop(0, '#E98A5E'); pg.addColorStop(1, '#B85A3A');
        b.fillStyle = pg; b.fill(); b.strokeStyle = OL; b.lineWidth = lw; b.stroke();
        b.fillStyle = '#F7A27A'; b.fillRect(px - pu * 0.46, py - pu * 0.9, pu * 0.92, pu * 0.18);
        b.strokeRect(px - pu * 0.46, py - pu * 0.9, pu * 0.92, pu * 0.18);

        // 3. curtains, tied back with ribbons, from a golden rod
        var rodY = Lx.rodY, tieY = sill - 0.05 * k;
        for (var sd = -1; sd <= 1; sd += 2) {
          var e0 = sd < 0 ? wl : wr;                                     // window edge on this side
          var oT = e0 + sd * 0.44 * k, iT = e0 - sd * 0.06 * k;        // outer / inner edge at the rod
          var tx = e0 + sd * 0.13 * k;                                   // tie point
          var oB = e0 + sd * 0.5 * k, iB = e0 + sd * 0.0 * k;           // at the floor
          var cpath = function () {
            b.beginPath(); b.moveTo(oT, rodY); b.lineTo(iT, rodY);
            b.quadraticCurveTo(iT + sd * 0.02 * k, tieY - 0.45 * k, tx - sd * 0.04 * k, tieY);
            b.quadraticCurveTo(e0 + sd * 0.02 * k, tieY + 0.3 * k, iB, base + 0.02 * k);
            b.lineTo(oB, base + 0.02 * k);
            b.quadraticCurveTo(e0 + sd * 0.38 * k, tieY + 0.25 * k, tx + sd * 0.12 * k, tieY);
            b.quadraticCurveTo(e0 + sd * 0.48 * k, tieY - 0.5 * k, oT, rodY);
            b.closePath();
          };
          var cg = b.createLinearGradient(Math.min(oT, iT), 0, Math.max(oT, iT), 0);
          for (i = 0; i <= 6; i++) cg.addColorStop(i / 6, i % 2 ? mixHex(CURT, '#3A1838', 0.3) : mixHex(CURT, '#FFFFFF', 0.12));
          cpath(); b.fillStyle = cg; b.fill();
          var cs = b.createLinearGradient(0, rodY, 0, base);
          cs.addColorStop(0, 'rgba(30,8,30,0)'); cs.addColorStop(0.6, 'rgba(30,8,30,.08)'); cs.addColorStop(1, 'rgba(30,8,30,.4)');
          b.fillStyle = cs; b.fill();
          b.strokeStyle = OL; b.lineWidth = lw; b.stroke();
          // fold lines
          b.strokeStyle = hexA('#3A1838', 0.3); b.lineWidth = lw * 0.8;
          for (i = 1; i < 4; i++) {
            var fx = lerp(oT, iT, i / 4), fb = lerp(oB, iB, i / 4);
            b.beginPath(); b.moveTo(fx, rodY + 0.04 * k); b.quadraticCurveTo(lerp(fx, tx, 0.7), tieY - 0.3 * k, tx + sd * (0.02 - i * 0.015) * k, tieY - 0.04 * k); b.stroke();
            b.beginPath(); b.moveTo(tx + sd * (0.02 - i * 0.02) * k, tieY + 0.06 * k); b.quadraticCurveTo(lerp(tx, fb, 0.4), tieY + 0.3 * k, fb, base - 0.02 * k); b.stroke();
          }
          // ribbon tie-back with a bow
          b.fillStyle = accent; b.strokeStyle = OL; b.lineWidth = lw;
          b.beginPath(); b.ellipse(tx + sd * 0.04 * k, tieY, 0.17 * k, 0.035 * k, 0, 0, TAU); b.fill(); b.stroke();
          for (var bw = -1; bw <= 1; bw += 2) {
            b.beginPath(); b.moveTo(tx, tieY); b.quadraticCurveTo(tx + bw * 0.06 * k, tieY - 0.09 * k, tx + bw * 0.11 * k, tieY - 0.04 * k);
            b.quadraticCurveTo(tx + bw * 0.1 * k, tieY + 0.02 * k, tx, tieY); b.fill(); b.stroke();
            b.beginPath(); b.moveTo(tx, tieY + 0.01 * k); b.quadraticCurveTo(tx + bw * 0.03 * k, tieY + 0.08 * k, tx + bw * 0.05 * k, tieY + 0.13 * k); b.stroke();
          }
          b.beginPath(); b.arc(tx, tieY, 0.026 * k, 0, TAU); b.fill(); b.stroke();
        }
        // rod + finials
        var r0 = wl - 0.56 * k, r1 = wr + 0.56 * k;
        b.strokeStyle = OL; b.lineWidth = 0.045 * k; b.beginPath(); b.moveTo(r0, rodY); b.lineTo(r1, rodY); b.stroke();
        b.strokeStyle = '#E8B54E'; b.lineWidth = 0.045 * k - 2 * lw; b.stroke();
        b.strokeStyle = 'rgba(255,240,190,.7)'; b.lineWidth = Math.max(1, 0.01 * k); b.beginPath(); b.moveTo(r0, rodY - 0.008 * k); b.lineTo(r1, rodY - 0.008 * k); b.stroke();
        [r0, r1].forEach(function (fx2) {
          var fg = b.createRadialGradient(fx2 - 0.015 * k, rodY - 0.015 * k, 0, fx2, rodY, 0.05 * k);
          fg.addColorStop(0, '#FFF0B8'); fg.addColorStop(1, '#D79A2E');
          b.fillStyle = fg; b.beginPath(); b.arc(fx2, rodY, 0.045 * k, 0, TAU); b.fill(); b.strokeStyle = OL; b.lineWidth = lw; b.stroke();
        });

        // 4. bunting: a swag across the rod, and swags out to the walls
        function bunting(x0, y0, x1, y1, sag, n, off) {
          var qx = (x0 + x1) / 2, qy = (y0 + y1) / 2 + sag * 2;
          b.strokeStyle = 'rgba(255,240,220,.75)'; b.lineWidth = Math.max(1, 0.01 * k);
          b.beginPath(); b.moveTo(x0, y0); b.quadraticCurveTo(qx, qy, x1, y1); b.stroke();
          for (var f = 0; f < n; f++) {
            var u = (f + 0.5) / n, v = 1 - u;
            var fx3 = v * v * x0 + 2 * v * u * qx + u * u * x1, fy3 = v * v * y0 + 2 * v * u * qy + u * u * y1;
            var dx = 2 * v * (qx - x0) + 2 * u * (x1 - qx), dy = 2 * v * (qy - y0) + 2 * u * (y1 - qy), an = Math.atan2(dy, dx);
            var fw = 0.058 * k, fh = 0.14 * k, col = FLAGS[(f + off) % FLAGS.length];
            b.save(); b.translate(fx3, fy3); b.rotate(an * 0.85);
            b.beginPath(); b.moveTo(-fw, 0); b.lineTo(fw, 0); b.quadraticCurveTo(fw * 0.4, fh * 0.6, 0, fh); b.quadraticCurveTo(-fw * 0.4, fh * 0.6, -fw, 0); b.closePath();
            var fgg = b.createLinearGradient(0, 0, 0, fh);
            fgg.addColorStop(0, mixHex(col, '#FFFFFF', 0.25)); fgg.addColorStop(1, mixHex(col, '#40203A', 0.25));
            b.fillStyle = fgg; b.fill(); b.strokeStyle = OL; b.lineWidth = lw * 0.8; b.stroke();
            b.fillStyle = 'rgba(255,255,255,.55)'; b.beginPath(); b.arc(-fw * 0.2, fh * 0.3, fw * 0.18, 0, TAU); b.fill();
            b.restore();
          }
        }
        bunting(r0 + 0.04 * k, rodY + 0.015 * k, r1 - 0.04 * k, rodY + 0.015 * k, 0.06 * k, Math.round((r1 - r0) / (0.15 * k)), 0);
        if (r0 > 0.35 * k) bunting(-0.05 * k, rodY - 0.08 * k, r0 - 0.02 * k, rodY + 0.01 * k, 0.16 * k, Math.max(2, Math.round(r0 / (0.16 * k))), 3);
        if (W - r1 > 0.35 * k) bunting(r1 + 0.02 * k, rodY + 0.01 * k, W + 0.05 * k, rodY - 0.08 * k, 0.16 * k, Math.max(2, Math.round((W - r1) / (0.16 * k))), 1);

        // 5. floor: baseboard + warm wooden boards fading into the dark
        var fgr = b.createLinearGradient(0, base, 0, H);
        fgr.addColorStop(0, '#4A2C40'); fgr.addColorStop(0.35, '#33202F'); fgr.addColorStop(1, '#1A0F18');
        b.fillStyle = fgr; b.fillRect(0, base, W, H - base);
        var vpY = base - 1.6 * k;
        b.strokeStyle = 'rgba(10,4,12,.35)'; b.lineWidth = Math.max(1, 0.01 * k);
        for (i = -14; i <= 14; i++) {
          var xb = cx + i * 0.42 * k, uu = (base - vpY) / (H - vpY);
          b.beginPath(); b.moveTo(cx + (xb - cx) * uu, base); b.lineTo(xb, H); b.stroke();
        }
        b.strokeStyle = 'rgba(255,220,230,.05)';
        for (i = -14; i <= 14; i++) {
          var xb2 = cx + i * 0.42 * k + 0.02 * k, uu2 = (base - vpY) / (H - vpY);
          b.beginPath(); b.moveTo(cx + (xb2 - cx) * uu2, base); b.lineTo(xb2, H); b.stroke();
        }
        b.fillStyle = mixHex(WALL, '#FFFFFF', 0.12); b.fillRect(0, base - 0.06 * k, W, 0.06 * k);
        b.fillStyle = 'rgba(255,255,255,.12)'; b.fillRect(0, base - 0.06 * k, W, Math.max(1, 0.008 * k));
        b.fillStyle = 'rgba(0,0,0,.3)'; b.fillRect(0, base, W, Math.max(1, 0.012 * k));
        // window light pooling on the floor
        var wp = b.createRadialGradient(cx, cy + 0.42 * k, 0, cx, cy + 0.42 * k, 1.3 * k);
        wp.addColorStop(0, 'rgba(170,190,255,.1)'); wp.addColorStop(1, 'rgba(170,190,255,0)');
        b.save(); b.translate(0, cy + 0.42 * k); b.scale(1, 0.3); b.translate(0, -(cy + 0.42 * k));
        b.fillStyle = wp; b.fillRect(cx - 1.3 * k, cy + 0.42 * k - 1.3 * k, 2.6 * k, 2.6 * k); b.restore();
        // side vignette so the room melts into the dark cover
        var vg = b.createLinearGradient(0, 0, W, 0);
        vg.addColorStop(0, 'rgba(6,3,10,.7)'); vg.addColorStop(0.22, 'rgba(6,3,10,0)'); vg.addColorStop(0.78, 'rgba(6,3,10,0)'); vg.addColorStop(1, 'rgba(6,3,10,.7)');
        b.fillStyle = vg; b.fillRect(0, base - 0.06 * k, W, H);

        // 6. round rug with a scalloped border
        var rgx = cx, rgy = cy + 0.27 * k, rrx = Math.min(1.12 * k, W * 0.49), rry = 0.22 * k;
        b.fillStyle = 'rgba(8,3,12,.35)'; b.beginPath(); b.ellipse(rgx, rgy + 0.02 * k, rrx * 1.02, rry * 1.05, 0, 0, TAU); b.fill();
        var nS = 30;
        b.fillStyle = mixHex(RUG, accent, 0.35);
        b.beginPath();
        for (i = 0; i < nS; i++) { var sa = i / nS * TAU; b.moveTo(rgx + Math.cos(sa) * rrx + 0.05 * k, rgy + Math.sin(sa) * rry); b.ellipse(rgx + Math.cos(sa) * rrx, rgy + Math.sin(sa) * rry, 0.05 * k, 0.03 * k, 0, 0, TAU); }
        b.fill();
        var rug = b.createRadialGradient(rgx, rgy - rry * 0.3, 0, rgx, rgy, rrx);
        rug.addColorStop(0, mixHex(RUG, '#FFFFFF', 0.18)); rug.addColorStop(1, RUG);
        b.fillStyle = rug; b.beginPath(); b.ellipse(rgx, rgy, rrx, rry, 0, 0, TAU); b.fill();
        b.strokeStyle = hexA(mixHex(RUG, '#FFFFFF', 0.45), 0.6); b.lineWidth = 0.018 * k;
        b.beginPath(); b.ellipse(rgx, rgy, rrx * 0.84, rry * 0.8, 0, 0, TAU); b.stroke();
        b.setLineDash([0.02 * k, 0.03 * k]); b.lineWidth = 0.012 * k; b.strokeStyle = hexA(accent, 0.55);
        b.beginPath(); b.ellipse(rgx, rgy, rrx * 0.72, rry * 0.68, 0, 0, TAU); b.stroke(); b.setLineDash([]);

        // 7. moon night-light on the floor (left) and a ball of yarn (right)
        if (Lx.lamp) {
          var lx2 = Lx.lampX, ly2 = Lx.lampY, lr = 0.15 * k;
          b.fillStyle = 'rgba(8,3,12,.4)'; b.beginPath(); b.ellipse(lx2, ly2 + 0.02 * k, lr * 1.2, lr * 0.25, 0, 0, TAU); b.fill();
          b.fillStyle = '#7A4A32'; b.strokeStyle = OL; b.lineWidth = lw;
          b.beginPath(); b.ellipse(lx2, ly2 - 0.02 * k, lr * 0.75, lr * 0.22, 0, 0, TAU); b.fill(); b.stroke();
          b.fillRect(lx2 - lr * 0.75, ly2 - 0.07 * k, lr * 1.5, 0.05 * k);
          b.beginPath(); b.ellipse(lx2, ly2 - 0.07 * k, lr * 0.75, lr * 0.22, 0, 0, TAU); b.fillStyle = '#9A6444'; b.fill(); b.stroke();
          var lcy = ly2 - 0.07 * k - lr * 0.95;
          var lgr = b.createRadialGradient(lx2 - lr * 0.3, lcy - lr * 0.35, lr * 0.1, lx2, lcy, lr);
          lgr.addColorStop(0, '#FFFBE6'); lgr.addColorStop(0.7, '#FFE9A8'); lgr.addColorStop(1, '#F2C46A');
          b.fillStyle = lgr; b.beginPath(); b.arc(lx2, lcy, lr, 0, TAU); b.fill();
          b.fillStyle = 'rgba(214,170,90,.35)';
          [[0.3, -0.2, 0.2], [-0.25, 0.25, 0.16], [0.15, 0.4, 0.11], [-0.4, -0.15, 0.1]].forEach(function (c2) {
            b.beginPath(); b.arc(lx2 + c2[0] * lr, lcy + c2[1] * lr, c2[2] * lr, 0, TAU); b.fill();
          });
          Lx.lampC = [lx2, lcy, lr];
        }
        if (Lx.yarn) {
          var yx = Lx.yarnX, yy = Lx.yarnY, yr = 0.12 * k, ycol = mixHex(primary, '#FF7FB0', 0.6);
          b.strokeStyle = ycol; b.lineWidth = 0.014 * k;
          b.beginPath(); b.moveTo(yx - yr * 0.6, yy + yr * 0.7); b.bezierCurveTo(yx - yr * 2, yy + yr * 1.4, yx - yr * 2.5, yy + yr * 0.2, yx - yr * 3.4, yy + yr * 0.9); b.stroke();
          b.fillStyle = 'rgba(8,3,12,.4)'; b.beginPath(); b.ellipse(yx, yy + yr * 0.92, yr * 1.05, yr * 0.25, 0, 0, TAU); b.fill();
          var yg = b.createRadialGradient(yx - yr * 0.35, yy - yr * 0.35, yr * 0.1, yx, yy, yr);
          yg.addColorStop(0, mixHex(ycol, '#FFFFFF', 0.4)); yg.addColorStop(1, mixHex(ycol, '#5A1E44', 0.35));
          b.fillStyle = yg; b.beginPath(); b.arc(yx, yy, yr, 0, TAU); b.fill(); b.strokeStyle = OL; b.lineWidth = lw; b.stroke();
          b.save(); b.beginPath(); b.arc(yx, yy, yr, 0, TAU); b.clip();
          b.strokeStyle = hexA(mixHex(ycol, '#5A1E44', 0.5), 0.7); b.lineWidth = 0.01 * k;
          for (i = 0; i < 6; i++) { b.beginPath(); b.ellipse(yx, yy, yr * 1.1, yr * (0.25 + i * 0.13), 0.7, 0, TAU); b.stroke(); }
          b.strokeStyle = 'rgba(255,255,255,.3)';
          for (i = 0; i < 4; i++) { b.beginPath(); b.ellipse(yx, yy, yr * 1.1, yr * (0.2 + i * 0.18), -0.8, Math.PI, TAU); b.stroke(); }
          b.restore();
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

      // sprites (off-DOM): warm glow, pink glow
      function mkGlow(c0, c1, c2, c3) {
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, c0); gr.addColorStop(0.2, c1); gr.addColorStop(0.5, c2); gr.addColorStop(1, c3);
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
      }
      var spr = mkGlow('rgba(255,255,236,1)', 'rgba(255,234,165,.8)', 'rgba(255,208,115,.24)', 'rgba(255,208,115,0)');
      var pnk = mkGlow('rgba(255,245,250,1)', 'rgba(255,170,210,.75)', 'rgba(255,110,170,.22)', 'rgba(255,110,170,0)');

      // ─── particles: heart confetti per pop (super's second pop also throws stars) ───
      function mkBurst(n, big) {
        var a = [];
        for (var i = 0; i < n; i++) {
          var ang = (i + rnd(-0.3, 0.3)) / n * TAU;                 // born all around the rim, flying outward (a little upward)
          var sp = rnd(1.0, big ? 2.6 : 2.2) * (big && i % 4 === 0 ? 1.3 : 1);
          a.push({ vx: Math.cos(ang) * sp * (big ? 1.3 : 1.1), vy: Math.sin(ang) * sp * 0.75 - rnd(0.5, 1.1), c: rnd(1.9, 2.6), g: rnd(1.1, 1.5) * (big ? 1.25 : 1),
                   ph: rnd(0, TAU), sw: rnd(0.02, 0.06), swf: rnd(3, 6), rot: rnd(-0.5, 0.5), vr: rnd(-3, 3), flf: rnd(4, 9),
                   size: rnd(0.05, 0.088), col: HCOL[i % HCOL.length], star: big && i % 3 === 0, oa: ang, off: rnd(0.7, 1.0) });
        }
        return a;
      }
      var bursts = [mkBurst(isSuper ? 30 : 40, false)];
      if (isSuper) bursts.push(mkBurst(56, true));
      var popO = [null, null];          // bubble centre + radius at each pop (px)
      var shreds = [];
      for (var si = 0; si < 10; si++) shreds.push({ a: si / 10 * TAU + rnd(-0.2, 0.2), v: rnd(1.6, 2.6), r: rnd(0.025, 0.045), rot: rnd(0, TAU) });
      var giggles = [{ dl: 60, sd: -1, ph: rnd(0, TAU) }, { dl: 300, sd: 1, ph: rnd(0, TAU) }, { dl: 560, sd: -1, ph: rnd(0, TAU) }];

      // ─── praise + points ───
      var txt = document.createElement('div');
      txt.dir = 'rtl';
      txt.textContent = praise;
      txt.style.cssText =
        'position:absolute;left:50%;top:13%;transform:translate(-50%,-50%) scale(0);opacity:0;' +
        'font-weight:900;white-space:nowrap;text-align:center;will-change:transform,opacity;' +
        'color:' + textCol + ';font-size:' + (isSuper ? 'clamp(34px,8vw,84px)' : 'clamp(28px,5.6vw,58px)') + ';' +
        'text-shadow:0 0 18px ' + hexA(primary, 0.95) + ',0 0 46px ' + hexA('#FF6FAE', 0.55) + ',0 2px 5px rgba(0,0,0,.45)';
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
      function ell(x, y, rx, ry) { ctx.moveTo(x + rx, y); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); }
      function limb(x0, y0, x1, y1, w, col) {
        ctx.lineCap = 'round';
        ctx.lineWidth = w + LW * 2; ctx.strokeStyle = KC.line;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        ctx.lineWidth = w; ctx.strokeStyle = col; ctx.stroke();
      }
      function topFade(y) { return clamp01((y - Lx.top - 4) / 26); }

      // the cushion: a plump round floor pouf with piping, tufts and tassels (dent = kitten units)
      function drawCushion(dent, lift) {
        var k = Lx.k, x = Lx.cx, y = Lx.cy, d = dent * k;
        var rx = 0.62 * k * (1 + dent * 0.5), ry = 0.15 * k, h = 0.2 * k, ty = y + d * 0.3;
        ctx.fillStyle = 'rgba(8,3,12,.45)'; ctx.beginPath(); ctx.ellipse(x, y + h + 0.04 * k, rx * 1.04, ry * 0.7, 0, 0, TAU); ctx.fill();
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        // body
        ctx.beginPath(); ctx.ellipse(x, ty, rx, ry, 0, Math.PI, TAU);
        ctx.bezierCurveTo(x + rx * 1.07, ty + h * 0.55, x + rx * 0.9, y + h + ry * 0.55, x, y + h + ry * 0.62);
        ctx.bezierCurveTo(x - rx * 0.9, y + h + ry * 0.55, x - rx * 1.07, ty + h * 0.55, x - rx, ty);
        ctx.closePath();
        var sg = ctx.createLinearGradient(0, ty, 0, y + h + ry);
        sg.addColorStop(0, mixHex(CUSH, '#FFFFFF', 0.1)); sg.addColorStop(0.5, CUSH); sg.addColorStop(1, mixHex(CUSH, '#3A1238', 0.45));
        ctx.fillStyle = sg; ctx.fill(); ctx.lineWidth = 0.022 * k; ctx.strokeStyle = '#4A1E3E'; ctx.stroke();
        // top
        var tg = ctx.createRadialGradient(x - rx * 0.25, ty - ry * 0.4, 0, x, ty, rx);
        tg.addColorStop(0, mixHex(CUSH, '#FFFFFF', 0.45)); tg.addColorStop(0.7, mixHex(CUSH, '#FFFFFF', 0.15)); tg.addColorStop(1, CUSH);
        ctx.fillStyle = tg; ctx.beginPath(); ctx.ellipse(x, ty, rx, ry, 0, 0, TAU); ctx.fill();
        // tuft dimples (radial seams) + buttons
        ctx.strokeStyle = hexA(mixHex(CUSH, '#3A1238', 0.5), 0.35); ctx.lineWidth = 0.012 * k;
        for (var i = 0; i < 8; i++) {
          var a = i / 8 * TAU + 0.2;
          ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * rx * 0.2, ty + Math.sin(a) * ry * 0.2); ctx.lineTo(x + Math.cos(a) * rx * 0.92, ty + Math.sin(a) * ry * 0.92); ctx.stroke();
        }
        // the dip under her
        var dg = ctx.createRadialGradient(x, ty + d * 0.6, 0, x, ty + d * 0.6, rx * 0.55);
        dg.addColorStop(0, 'rgba(60,10,50,' + (0.12 + dent * 1.6 * (1 - lift)).toFixed(3) + ')'); dg.addColorStop(1, 'rgba(60,10,50,0)');
        ctx.save(); ctx.translate(x, ty + d * 0.6); ctx.scale(1, ry / rx); ctx.translate(-x, -(ty + d * 0.6));
        ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(x, ty + d * 0.6, rx * 0.55, 0, TAU); ctx.fill(); ctx.restore();
        // piping cord
        ctx.strokeStyle = '#4A1E3E'; ctx.lineWidth = 0.05 * k; ctx.beginPath(); ctx.ellipse(x, ty, rx, ry, 0, 0, TAU); ctx.stroke();
        ctx.strokeStyle = mixHex(accent, '#FFFFFF', 0.25); ctx.lineWidth = 0.032 * k; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 0.01 * k;
        ctx.beginPath(); ctx.ellipse(x, ty - 0.008 * k, rx, ry, 0, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
        // tassels
        for (var s = -1; s <= 1; s += 2) {
          var tx = x + s * rx * 0.97, tyy = ty + 0.03 * k, sw = Math.sin(lift * 3 + s) * 0.02 * k;
          ctx.strokeStyle = '#4A1E3E'; ctx.lineWidth = 0.012 * k;
          ctx.beginPath(); ctx.moveTo(tx, tyy); ctx.lineTo(tx + s * 0.02 * k + sw, tyy + 0.06 * k); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(tx + s * 0.02 * k + sw - 0.025 * k, tyy + 0.15 * k); ctx.lineTo(tx + s * 0.02 * k + sw + 0.025 * k, tyy + 0.15 * k);
          ctx.lineTo(tx + s * 0.02 * k + sw + 0.012 * k, tyy + 0.07 * k); ctx.lineTo(tx + s * 0.02 * k + sw - 0.012 * k, tyy + 0.07 * k); ctx.closePath();
          ctx.fillStyle = accent; ctx.fill(); ctx.stroke();
          ctx.fillStyle = mixHex(accent, '#FFFFFF', 0.4); ctx.beginPath(); ctx.arc(tx + s * 0.02 * k + sw, tyy + 0.065 * k, 0.022 * k, 0, TAU); ctx.fill(); ctx.stroke();
        }
      }

      // ─── the kitten ───
      var TPX = new Float64Array(22), TPY = new Float64Array(22);
      function tailDraw(x0, y0, c1x, c1y, c2x, c2y, x3, y3) {
        var i;
        for (i = 0; i <= 21; i++) {
          var u = i / 21, v = 1 - u;
          TPX[i] = v * v * v * x0 + 3 * v * v * u * c1x + 3 * v * u * u * c2x + u * u * u * x3;
          TPY[i] = v * v * v * y0 + 3 * v * v * u * c1y + 3 * v * u * u * c2y + u * u * u * y3;
        }
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); for (i = 0; i <= 21; i++) { if (i) ctx.lineTo(TPX[i], TPY[i]); else ctx.moveTo(TPX[i], TPY[i]); }
        ctx.lineWidth = 0.11 + LW * 2; ctx.strokeStyle = KC.line; ctx.stroke();
        ctx.lineWidth = 0.11; ctx.strokeStyle = KC.gin; ctx.stroke();
        ctx.strokeStyle = KC.ginDk; ctx.lineWidth = 0.112; ctx.lineCap = 'butt';
        for (i = 4; i < 15; i += 4) { ctx.beginPath(); ctx.moveTo(TPX[i], TPY[i]); ctx.lineTo(TPX[i + 1], TPY[i + 1]); ctx.stroke(); }
        ctx.lineCap = 'round';
        ctx.beginPath(); for (i = 16; i <= 21; i++) { if (i > 16) ctx.lineTo(TPX[i], TPY[i]); else ctx.moveTo(TPX[i], TPY[i]); }
        ctx.lineWidth = 0.108; ctx.strokeStyle = KC.fur; ctx.stroke();
        ctx.beginPath(); for (i = 2; i <= 18; i++) { if (i > 2) ctx.lineTo(TPX[i] - 0.02, TPY[i] - 0.02); else ctx.moveTo(TPX[i] - 0.02, TPY[i] - 0.02); }
        ctx.lineWidth = 0.022; ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.stroke();
      }
      function foot(x, y, fl) {
        var rx = 0.085, ry = lerp(0.05, 0.068, fl);
        ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
        ctx.fillStyle = KC.fur; ctx.fill(); ctx.lineWidth = LW; ctx.strokeStyle = KC.line; ctx.stroke();
        if (fl < 0.5) {
          ctx.strokeStyle = hexA(KC.line, 0.5); ctx.lineWidth = 0.009;
          ctx.beginPath(); ctx.moveTo(x - rx * 0.3, y - ry * 0.1); ctx.lineTo(x - rx * 0.3, y - ry * 0.85);
          ctx.moveTo(x + rx * 0.3, y - ry * 0.1); ctx.lineTo(x + rx * 0.3, y - ry * 0.85); ctx.stroke();
        } else {
          ctx.globalAlpha = smooth((fl - 0.5) * 3);
          ctx.fillStyle = KC.pad;
          ctx.beginPath(); ctx.ellipse(x, y + ry * 0.25, rx * 0.42, ry * 0.36, 0, 0, TAU); ctx.fill();
          circ(x - rx * 0.5, y - ry * 0.35, rx * 0.17); circ(x, y - ry * 0.55, rx * 0.17); circ(x + rx * 0.5, y - ry * 0.35, rx * 0.17); ctx.fill();
          ctx.globalAlpha = 1;
        }
      }
      function paw(x, y, ang, raised) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
        ctx.beginPath(); ctx.ellipse(0, 0, 0.068, 0.052, 0, 0, TAU);
        ctx.fillStyle = KC.fur; ctx.fill(); ctx.lineWidth = LW; ctx.strokeStyle = KC.line; ctx.stroke();
        if (raised) {
          ctx.fillStyle = KC.pad;
          ctx.beginPath(); ctx.ellipse(0, 0.012, 0.028, 0.02, 0, 0, TAU); ctx.fill();
          circ(-0.034, -0.022, 0.011); circ(0, -0.032, 0.011); circ(0.034, -0.022, 0.011); ctx.fill();
        } else {
          ctx.strokeStyle = hexA(KC.line, 0.5); ctx.lineWidth = 0.009;
          ctx.beginPath(); ctx.moveTo(-0.02, -0.05); ctx.lineTo(-0.02, -0.02); ctx.moveTo(0.02, -0.05); ctx.lineTo(0.02, -0.02); ctx.stroke();
        }
        ctx.restore();
      }
      function bodyPath() {
        ctx.beginPath();
        ctx.ellipse(0, -0.29, 0.25, 0.3, 0, 0, TAU);
        ell(-0.165, -0.12, 0.145, 0.12); ell(0.165, -0.12, 0.145, 0.12);
      }
      function earDraw(side, st) {
        ctx.save(); ctx.translate(side * 0.195, -0.17); ctx.rotate(side * (0.34 + st.earA) + st.ear * (side > 0 ? 1 : -0.5));
        ctx.beginPath(); ctx.moveTo(-0.135, 0.07); ctx.quadraticCurveTo(-0.11, -0.12, -0.014, -0.258);
        ctx.quadraticCurveTo(0.006, -0.28, 0.026, -0.252); ctx.quadraticCurveTo(0.11, -0.12, 0.135, 0.07); ctx.closePath();
        ctx.fillStyle = side > 0 ? KC.gin : KC.fur; ctx.fill(); ctx.lineWidth = LW * 1.1; ctx.strokeStyle = KC.line; ctx.stroke();
        if (side > 0) { ctx.save(); ctx.clip(); ctx.fillStyle = hexA(KC.ginLt, 0.6); ctx.beginPath(); ctx.ellipse(-0.06, -0.08, 0.04, 0.12, 0.2, 0, TAU); ctx.fill(); ctx.restore(); }
        ctx.beginPath(); ctx.moveTo(-0.078, 0.04); ctx.quadraticCurveTo(-0.06, -0.1, -0.006, -0.185); ctx.quadraticCurveTo(0.05, -0.1, 0.078, 0.04); ctx.closePath();
        var eg = ctx.createLinearGradient(0, -0.185, 0, 0.04);
        eg.addColorStop(0, KC.earInLt); eg.addColorStop(1, KC.earIn);
        ctx.fillStyle = eg; ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 0.012;
        ctx.beginPath(); ctx.moveTo(-0.025, 0.05); ctx.quadraticCurveTo(-0.04, 0.0, -0.032, -0.06);
        ctx.moveTo(0.012, 0.05); ctx.quadraticCurveTo(0.024, -0.01, 0.016, -0.075);
        ctx.moveTo(0.045, 0.05); ctx.quadraticCurveTo(0.06, 0.02, 0.05, -0.03); ctx.stroke();
        ctx.restore();
      }
      function headPath(st) {
        var i, p;
        ctx.beginPath();
        ctx.ellipse(0, 0, 0.335, 0.275, 0, 0, TAU);
        for (i = 0; i < CHK.length; i++) { p = CHK[i]; if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }
        ctx.closePath();
        for (i = CHK.length - 1; i >= 0; i--) { p = CHK[i]; if (i < CHK.length - 1) ctx.lineTo(-p[0], p[1]); else ctx.moveTo(-p[0], p[1]); }
        ctx.closePath();
        for (i = 0; i < TUFT.length; i++) { p = TUFT[i]; if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }
        ctx.closePath();
        var bl = st.cheekL, br = st.cheekR;
        ell(-0.22 - 0.05 * bl, 0.1, 0.095 + 0.11 * bl, 0.085 + 0.06 * bl);
        ell(0.22 + 0.05 * br, 0.1, 0.095 + 0.11 * br, 0.085 + 0.06 * br);
      }
      function eye(ex, ey, side, st) {
        var rx = 0.09, ry = 0.104, i;
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        if (st.eye === 1) {          // happy, closed ^^
          ctx.strokeStyle = KC.lash; ctx.lineWidth = 0.032;
          ctx.beginPath(); ctx.arc(ex, ey + 0.045, 0.07, Math.PI + 0.5, TAU - 0.5); ctx.stroke();
          var oa = side > 0 ? TAU - 0.5 : Math.PI + 0.5, ox = ex + Math.cos(oa) * 0.07, oy = ey + 0.045 + Math.sin(oa) * 0.07;
          ctx.lineWidth = 0.018; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + side * 0.038, oy - 0.024); ctx.stroke();
          return;
        }
        var sp = st.surp, o = st.open;
        rx *= 1 + 0.1 * sp; ry *= 1 + 0.13 * sp;
        if (o < 0.15) {
          ctx.strokeStyle = KC.lash; ctx.lineWidth = 0.03;
          ctx.beginPath(); ctx.arc(ex, ey - 0.03, 0.07, 0.5, Math.PI - 0.5); ctx.stroke();
          return;
        }
        var ryo = ry * o, cy = ey + ry * (1 - o) * 0.5;
        var elx = Math.max(-1, Math.min(1, st.lx - side * st.cross)), ely = st.ly;
        ctx.save();
        ctx.beginPath(); ctx.ellipse(ex, cy, rx, ryo, 0, 0, TAU); ctx.clip();
        ctx.fillStyle = '#FFFFFF'; ctx.fillRect(ex - rx, cy - ryo, rx * 2, ryo * 2);
        var ir = 1 - 0.32 * sp, ix = ex + elx * rx * (0.22 + 0.3 * sp), iy = ey + ely * ry * (0.2 + 0.25 * sp);
        var ig = ctx.createLinearGradient(0, iy - ry * ir, 0, iy + ry * ir);
        ig.addColorStop(0, KC.iris0); ig.addColorStop(0.55, KC.iris1); ig.addColorStop(1, KC.iris2);
        ctx.fillStyle = ig; ctx.beginPath(); ctx.ellipse(ix, iy, rx * 0.95 * ir, ry * 0.96 * ir, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = KC.pupil; ctx.beginPath(); ctx.ellipse(ix, iy + ry * 0.04, rx * 0.5 * ir * (1 - 0.35 * sp), ry * 0.62 * ir * (1 - 0.35 * sp), 0, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(10,30,40,.3)'; ctx.beginPath(); ctx.ellipse(ex, cy - ryo * 0.98, rx * 1.25, ryo * 0.42, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(ix + rx * 0.3, iy - ry * 0.34, rx * 0.36 * ir, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(ix - rx * 0.36, iy + ry * 0.38, rx * 0.15, 0, TAU); ctx.fill();
        sparkPath(ctx, ix - rx * 0.26, iy - ry * 0.5, rx * 0.2); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = KC.line; ctx.lineWidth = 0.014;
        ctx.beginPath(); ctx.ellipse(ex, cy, rx, ryo, 0, 0, TAU); ctx.stroke();
        ctx.strokeStyle = KC.lash; ctx.lineWidth = 0.03;
        ctx.beginPath(); ctx.ellipse(ex, cy, rx, ryo, 0, Math.PI * 1.06, Math.PI * 1.94); ctx.stroke();
        ctx.lineWidth = 0.017;
        for (i = 0; i < 2; i++) {
          var la = side > 0 ? TAU - 0.28 - i * 0.4 : Math.PI + 0.28 + i * 0.4;
          var lx0 = ex + Math.cos(la) * rx, ly0 = cy + Math.sin(la) * ryo;
          ctx.beginPath(); ctx.moveTo(lx0, ly0); ctx.quadraticCurveTo(lx0 + side * 0.028, ly0 - 0.006, lx0 + side * 0.044, ly0 - 0.032 + i * 0.008); ctx.stroke();
        }
      }
      function gumNose(st) {
        if (st.gum <= 0.01) return;
        var g = st.gum, L = st.strand;
        ctx.save(); ctx.translate(0, 0.088); ctx.scale(g, g);
        ctx.lineCap = 'round';
        if (L > 0.02) {
          ctx.beginPath(); ctx.moveTo(0.02, 0.012);
          ctx.bezierCurveTo(0.06, 0.04 * L, 0.035, 0.1 * L, 0.075 * L + 0.02, 0.16 * L);
          ctx.strokeStyle = GUM.edge; ctx.lineWidth = 0.03; ctx.stroke();
          ctx.strokeStyle = GUM.mid; ctx.lineWidth = 0.017; ctx.stroke();
          ctx.beginPath(); ctx.arc(0.075 * L + 0.02, 0.16 * L + 0.01, 0.018, 0, TAU);
          ctx.fillStyle = GUM.mid; ctx.fill(); ctx.strokeStyle = GUM.edge; ctx.lineWidth = 0.008; ctx.stroke();
        }
        ctx.beginPath(); circ(0, 0, 0.044); circ(-0.034, 0.014, 0.027); circ(0.035, 0.01, 0.029); circ(0.008, 0.032, 0.026);
        ctx.strokeStyle = GUM.edge; ctx.lineWidth = 0.022; ctx.stroke();
        ctx.fillStyle = GUM.mid; ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.ellipse(-0.014, -0.018, 0.016, 0.009, -0.4, 0, TAU); ctx.fill();
        ctx.restore();
        // a stray bit stuck on the left whiskers
        ctx.save(); ctx.translate(-0.25, 0.115); ctx.scale(g, g);
        ctx.beginPath(); circ(0, 0, 0.022); circ(-0.02, 0.006, 0.014);
        ctx.strokeStyle = GUM.edge; ctx.lineWidth = 0.014; ctx.stroke(); ctx.fillStyle = GUM.mid; ctx.fill();
        ctx.restore();
      }
      function drawHead(st, t) {
        var i, s;
        ctx.save(); ctx.translate(0, -0.75 + st.hbob); ctx.rotate(st.tilt);
        earDraw(-1, st); earDraw(1, st);
        headPath(st); ctx.lineWidth = LW * 2; ctx.strokeStyle = KC.line; ctx.lineJoin = 'round'; ctx.stroke();
        var hg = ctx.createRadialGradient(-0.08, -0.12, 0.02, 0, 0.02, 0.42);
        hg.addColorStop(0, KC.furLt); hg.addColorStop(0.55, KC.fur); hg.addColorStop(1, KC.furSh);
        headPath(st); ctx.fillStyle = hg; ctx.fill();
        ctx.save(); headPath(st); ctx.clip();
        ctx.fillStyle = KC.gin; ctx.beginPath(); ctx.ellipse(0.22, -0.2, 0.21, 0.155, 0.55, 0, TAU); ctx.fill();
        ctx.fillStyle = hexA(KC.ginLt, 0.55); ctx.beginPath(); ctx.ellipse(0.16, -0.22, 0.09, 0.05, 0.55, 0, TAU); ctx.fill();
        ctx.fillStyle = KC.gin; ctx.beginPath(); ctx.ellipse(-0.27, -0.13, 0.08, 0.06, -0.5, 0, TAU); ctx.fill();
        ctx.strokeStyle = KC.gin; ctx.lineCap = 'round';
        [[-0.05, -0.255, -0.04, -0.2], [0.0, -0.27, 0.0, -0.185], [0.05, -0.255, 0.04, -0.2]].forEach(function (q) {
          ctx.lineWidth = 0.026; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(q[2], q[3]); ctx.stroke();
        });
        ctx.strokeStyle = KC.ginDk; ctx.lineWidth = 0.02;
        ctx.beginPath(); ctx.moveTo(0.3, -0.12); ctx.lineTo(0.24, -0.1); ctx.moveTo(0.32, -0.06); ctx.lineTo(0.26, -0.05); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath();
        ell(-0.052, 0.14, 0.078, 0.056); ell(0.052, 0.14, 0.078, 0.056); ell(0, 0.188, 0.062, 0.04); ctx.fill();
        ctx.fillStyle = 'rgba(160,90,60,.1)'; ctx.beginPath(); ctx.ellipse(0, 0.27, 0.3, 0.08, 0, 0, TAU); ctx.fill();
        ctx.restore();
        ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(-0.13, -0.17, 0.08, 0.032, -0.35, 0, TAU); ctx.fill();
        // blush
        ctx.fillStyle = 'rgba(255,120,160,' + (0.42 + 0.25 * st.blush).toFixed(3) + ')';
        ctx.beginPath(); ell(-0.222, 0.112, 0.058 + 0.01 * st.blush, 0.032); ell(0.222, 0.112, 0.058 + 0.01 * st.blush, 0.032); ctx.fill();
        // eyes
        eye(-0.13, 0.02, -1, st); eye(0.13, 0.02, 1, st);
        // mouth
        var sh = st.chew * 0.022;
        ctx.strokeStyle = KC.line; ctx.lineWidth = 0.016; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        if (st.mouth === 3) {
          ctx.beginPath(); ctx.moveTo(-0.064, 0.13); ctx.quadraticCurveTo(0, 0.255, 0.064, 0.13); ctx.quadraticCurveTo(0, 0.145, -0.064, 0.13); ctx.closePath();
          ctx.fillStyle = KC.mouth; ctx.fill();
          ctx.save(); ctx.clip(); ctx.fillStyle = KC.tongue; ctx.beginPath(); ctx.ellipse(0, 0.222, 0.046, 0.036, 0, 0, TAU); ctx.fill(); ctx.restore();
          ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, 0.104); ctx.lineTo(0, 0.136); ctx.stroke();
        } else if (st.mouth === 2) {
          ctx.beginPath(); ctx.moveTo(0, 0.104); ctx.lineTo(0, 0.12); ctx.stroke();
          ctx.beginPath(); ctx.ellipse(0, 0.142, 0.026, 0.022, 0, 0, TAU); ctx.fillStyle = KC.mouth; ctx.fill(); ctx.stroke();
        } else {
          if (st.mouth === 1) {
            ctx.fillStyle = GUM.mid; ctx.beginPath(); ctx.ellipse(sh * 2.4 + (st.chew > 0 ? 0.04 : -0.04), 0.14, 0.022, 0.014, 0, 0, TAU); ctx.fill();
            ctx.lineWidth = 0.008; ctx.strokeStyle = GUM.edge; ctx.stroke(); ctx.lineWidth = 0.016; ctx.strokeStyle = KC.line;
          }
          ctx.beginPath(); ctx.moveTo(sh * 0.5, 0.104); ctx.lineTo(sh, 0.126);
          ctx.moveTo(sh - 0.058, 0.12); ctx.quadraticCurveTo(sh - 0.03, 0.16, sh, 0.126); ctx.quadraticCurveTo(sh + 0.03, 0.16, sh + 0.058, 0.12);
          ctx.stroke();
        }
        // nose
        ctx.beginPath(); ctx.moveTo(-0.034, 0.074); ctx.quadraticCurveTo(0, 0.066, 0.034, 0.074);
        ctx.quadraticCurveTo(0.03, 0.09, 0, 0.105); ctx.quadraticCurveTo(-0.03, 0.09, -0.034, 0.074); ctx.closePath();
        ctx.fillStyle = KC.nose; ctx.fill(); ctx.lineWidth = 0.012; ctx.strokeStyle = KC.line; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.ellipse(-0.01, 0.078, 0.011, 0.005, 0, 0, TAU); ctx.fill();
        // whiskers (pale, so they read over the dark room too)
        ctx.strokeStyle = 'rgba(255,248,238,.85)'; ctx.lineWidth = 0.009; ctx.beginPath();
        for (s = -1; s <= 1; s += 2) for (i = 0; i < 3; i++) {
          var wx = s * 0.22, wy = 0.1 + i * 0.026;
          ctx.moveTo(wx, wy); ctx.quadraticCurveTo(wx + s * 0.14, wy - 0.03 + i * 0.012, wx + s * 0.27, wy - 0.05 + i * 0.045);
        }
        ctx.stroke();
        gumNose(st);
        // surprise lines
        if (st.lines > 0.02) {
          ctx.strokeStyle = 'rgba(255,255,255,' + (0.9 * st.lines).toFixed(3) + ')'; ctx.lineWidth = 0.022;
          for (i = 0; i < 3; i++) {
            var la2 = -Math.PI / 2 - 0.62 + i * 0.36 - 0.55, r0 = 0.44, r1 = 0.44 + 0.1 * st.lines;
            ctx.beginPath(); ctx.moveTo(Math.cos(la2) * r0, -0.05 + Math.sin(la2) * r0); ctx.lineTo(Math.cos(la2) * r1, -0.05 + Math.sin(la2) * r1); ctx.stroke();
          }
        }
        ctx.restore();
      }
      function drawBubble(B, st, t) {
        var rx = B.rx, ry = B.ry;
        if (rx < 0.01) return;
        // gum neck from the lips
        ctx.strokeStyle = GUM.edge; ctx.lineWidth = Math.min(0.06, rx * 0.5) + 0.012; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(B.mx, B.my); ctx.lineTo(B.x, B.y - ry * 0.9); ctx.stroke();
        ctx.strokeStyle = GUM.dk; ctx.lineWidth = Math.min(0.06, rx * 0.5); ctx.stroke();
        ctx.save(); ctx.translate(B.x, B.y); ctx.rotate(B.rot);
        var g = ctx.createRadialGradient(-rx * 0.32, -ry * 0.38, rx * 0.04, 0, 0, rx * 1.02);
        if (st.rainbow) {
          g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.4, '#FFE9F4'); g.addColorStop(1, '#FFB8DA');
        } else {
          g.addColorStop(0, GUM.lt); g.addColorStop(0.3, '#FFA6D0'); g.addColorStop(0.78, '#FF73B2'); g.addColorStop(1, GUM.dk);
        }
        ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU);
        ctx.fillStyle = g; ctx.globalAlpha = 0.96; ctx.fill(); ctx.globalAlpha = 1;
        var i, j;
        if (st.rainbow) {
          ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.clip();
          ctx.rotate(t * 0.0014); ctx.scale(1, ry / rx);
          for (i = 0; i < 6; i++) {
            var a0 = i * TAU / 6;
            ctx.beginPath(); ctx.moveTo(0, 0);
            for (j = 1; j <= 14; j++) { var u = j / 14, r = u * rx * 1.2, a = a0 + u * 2.1; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
            for (j = 14; j >= 1; j--) { var u2 = j / 14, r2 = u2 * rx * 1.2, a2 = a0 + TAU / 6 + u2 * 2.1; ctx.lineTo(Math.cos(a2) * r2, Math.sin(a2) * r2); }
            ctx.closePath(); ctx.fillStyle = hexA(RAINBOW[i], 0.7); ctx.fill();
          }
          ctx.restore();
          var cg = ctx.createRadialGradient(-rx * 0.2, -ry * 0.25, 0, 0, 0, rx);
          cg.addColorStop(0, 'rgba(255,255,255,.55)'); cg.addColorStop(0.5, 'rgba(255,255,255,.08)'); cg.addColorStop(0.85, 'rgba(255,255,255,0)'); cg.addColorStop(1, 'rgba(120,60,140,.25)');
          ctx.fillStyle = cg; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.fill();
        }
        // reflected rim light (lower right) + outline
        ctx.save(); ctx.scale(1, ry / rx);
        ctx.strokeStyle = st.rainbow ? 'rgba(255,255,255,.55)' : 'rgba(255,215,235,.7)'; ctx.lineWidth = rx * 0.05;
        ctx.beginPath(); ctx.arc(0, 0, rx * 0.88, 0.25, 1.35); ctx.stroke();
        ctx.restore();
        ctx.strokeStyle = st.rainbow ? '#A0509A' : GUM.edge; ctx.lineWidth = 0.016;
        ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.stroke();
        // highlights: a big soft crescent, a dot and a tiny reflection of the window
        ctx.save(); ctx.scale(1, ry / rx);
        ctx.fillStyle = 'rgba(255,255,255,.78)';
        ctx.beginPath(); ctx.arc(0, 0, rx * 0.8, Math.PI * 1.1, Math.PI * 1.43); ctx.arc(0, 0, rx * 0.64, Math.PI * 1.38, Math.PI * 1.15, true); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.arc(-rx * 0.2, -rx * 0.68, rx * 0.07, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.4)';
        var wx = rx * 0.36, wy = -rx * 0.42, ws = rx * 0.15;
        ctx.beginPath(); ctx.moveTo(wx - ws * 0.5, wy + ws * 0.5); ctx.lineTo(wx - ws * 0.5, wy); ctx.arc(wx, wy, ws * 0.5, Math.PI, TAU); ctx.lineTo(wx + ws * 0.5, wy + ws * 0.5); ctx.closePath(); ctx.fill();
        ctx.restore();
        ctx.restore();
      }

      var st = {};
      var BUB = { x: 0, y: 0, rx: 0, ry: 0, rot: 0, mx: 0, my: 0 };
      var lastBub = { x: 0, y: 0, r: 0 };
      var GRIP = [-0.4, -0.2, 0.4, 0.3, -0.5];   // last bubble grips: left x, y, right x, shoulder-rim x, y
      // full kitten in kitten units, origin = seat point; records the bubble's world position for the pop
      function drawKitten(st, t) {
        var k = Lx.k, i, s;
        ctx.save();
        ctx.translate(st.x, st.y); ctx.scale(k * st.sx, k * st.sy);
        if (st.sway) { ctx.translate(0, -0.25); ctx.rotate(st.sway); ctx.translate(0, 0.25); }
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        var fl = st.fl;
        // head frame → mouth → bubble geometry
        var hy = -0.75 + st.hbob, ct = Math.cos(st.tilt), sn = Math.sin(st.tilt);
        var mx = -sn * 0.15, my = hy + ct * 0.15;
        var R = st.R;
        BUB.mx = mx; BUB.my = my; BUB.rx = R * (1 + st.wob); BUB.ry = R * (1 - st.wob); BUB.rot = st.brot;
        BUB.x = mx; BUB.y = my + 0.02 + BUB.ry;
        // 1. tail (curled on the cushion → hanging and swishing in the air)
        var tsw = Math.sin(st.tailPh) * 0.07;
        ctx.save(); ctx.translate(0, -0.5); ctx.scale(1, st.stretch); ctx.translate(0, 0.5);
        tailDraw(0.18, -0.1, lerp(0.44, 0.26, fl), lerp(-0.05, 0.1, fl), lerp(0.58 + tsw * 0.5, 0.4 + tsw, fl), lerp(-0.28, 0.3, fl),
                 lerp(0.44 + tsw * 1.4, 0.44 + tsw * 2.2, fl), lerp(-0.47, 0.5, fl));
        // 2. dangling hind legs (the feet just peek out under the bubble)
        var legY = R > 0.01 ? BUB.y + BUB.ry + 0.035 : 0.24;
        legY = -0.5 + (legY + 0.5) / st.stretch;
        for (s = -1; s <= 1; s += 2) {
          var kk = st.kick * s * 0.045;
          var fx = lerp(s * 0.225, s * 0.14, fl), fy = lerp(-0.035, legY + kk, fl);
          if (fl > 0.05) { ctx.globalAlpha = smooth(fl * 3); limb(s * 0.13, -0.1, fx, fy - 0.03, 0.1, KC.fur); ctx.globalAlpha = 1; }
        }
        // 3. body
        bodyPath(); ctx.lineWidth = LW * 2; ctx.strokeStyle = KC.line; ctx.stroke();
        var bg = ctx.createRadialGradient(-0.06, -0.42, 0.02, 0, -0.25, 0.42);
        bg.addColorStop(0, KC.furLt); bg.addColorStop(0.6, KC.fur); bg.addColorStop(1, KC.furSh);
        bodyPath(); ctx.fillStyle = bg; ctx.fill();
        ctx.save(); bodyPath(); ctx.clip();
        ctx.fillStyle = KC.gin; ctx.beginPath(); ctx.ellipse(-0.24, -0.34, 0.13, 0.17, 0.3, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.ellipse(0.24, -0.08, 0.1, 0.07, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = KC.ginDk; ctx.lineWidth = 0.022;
        ctx.beginPath(); ctx.moveTo(-0.24, -0.45); ctx.lineTo(-0.17, -0.41); ctx.moveTo(-0.26, -0.37); ctx.lineTo(-0.18, -0.33); ctx.moveTo(-0.26, -0.29); ctx.lineTo(-0.19, -0.26); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.beginPath(); ctx.ellipse(0, -0.35, 0.13, 0.19, 0, 0, TAU); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = hexA(KC.line, 0.3); ctx.lineWidth = 0.011;
        ctx.beginPath(); ctx.moveTo(-0.06, -0.4); ctx.lineTo(-0.03, -0.36); ctx.lineTo(0, -0.4); ctx.lineTo(0.03, -0.36); ctx.lineTo(0.06, -0.4); ctx.stroke();
        // collar
        ctx.strokeStyle = KC.line; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(-0.19, -0.5); ctx.quadraticCurveTo(0, -0.44, 0.19, -0.5); ctx.stroke();
        ctx.strokeStyle = COLLAR; ctx.lineWidth = 0.032; ctx.stroke();
        // 4. hind feet
        for (s = -1; s <= 1; s += 2) {
          var kk2 = st.kick * s * 0.045;
          foot(lerp(s * 0.225, s * 0.14, fl), lerp(-0.035, legY + kk2, fl), fl);
        }
        ctx.restore();   // stretch
        // 5. front legs (arms) — to the paws on the cushion, around the bubble, or up in surprise
        var hold = smooth(st.hold), PW = [];
        if (R > 0.01) {
          GRIP[0] = BUB.x - BUB.rx * 0.95; GRIP[1] = BUB.y - BUB.ry * 0.12; GRIP[2] = BUB.x + BUB.rx * 0.95;
          GRIP[3] = BUB.x + BUB.rx * 0.72; GRIP[4] = BUB.y - BUB.ry * 0.66;
        }
        for (s = -1; s <= 1; s += 2) {
          var px = lerp(s * 0.1, s < 0 ? GRIP[0] : GRIP[2], hold), py = lerp(-0.045, GRIP[1], hold);
          if (st.up > 0) { px = lerp(px, s * 0.36, st.up); py = lerp(py, -0.68, st.up); }
          PW.push([px, py]);
          if (!(s > 0 && st.raise > 0.01)) limb(s * 0.105, -0.42, px, py, 0.095, KC.fur);
        }
        // 6. head
        drawHead(st, t);
        // bell
        ctx.fillStyle = KC.bell; ctx.strokeStyle = KC.line; ctx.lineWidth = 0.012;
        ctx.beginPath(); ctx.arc(0, -0.442, 0.034, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-0.02, -0.438); ctx.lineTo(0.02, -0.438); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(-0.011, -0.454, 0.009, 0, TAU); ctx.fill();
        // 7. bubble
        drawBubble(BUB, st, t);
        if (R > 0.01) {
          var cs = Math.cos(st.sway), ss = Math.sin(st.sway), lx = BUB.x, ly = BUB.y + 0.25;
          lastBub.x = st.x + k * st.sx * (lx * cs - ly * ss);
          lastBub.y = st.y + k * st.sy * (lx * ss + ly * cs - 0.25);
          lastBub.r = R * k;
        }
        // 8. paws in front (holding the bubble / up in surprise)
        for (i = 0; i < 2; i++) {
          s = i ? 1 : -1;
          if (s > 0 && st.raise > 0.01) continue;
          paw(PW[i][0], PW[i][1], hold * s * 0.6 * (1 - st.up) + st.up * s * 0.35, st.up > 0.5);
        }
        // 9. the raised paw (super: boop the star) — reaches out from behind the bubble's shoulder
        if (st.raise > 0.01) {
          var gx = GRIP[3], gy = GRIP[4];
          var rx2 = lerp(GRIP[2], 0.45, st.raise), ry2 = lerp(GRIP[1], -0.88, st.raise);
          limb(gx, gy, rx2, ry2, 0.09, KC.fur);
          paw(rx2, ry2, 0.4 * st.raise, true);
        }
        ctx.restore();
      }

      // ─── poses ───
      function blinkAt(t, at) { var q = (t - ms(at)) / 180; return q > 0 && q < 1 ? Math.abs(Math.cos(q * Math.PI)) : 1; }
      function earFlick(t) {
        var v = 0, list = isSuper ? [0.03, 0.335, 0.46, 0.87] : [0.04, 0.67];
        for (var i = 0; i < list.length; i++) {
          var q = (t - ms(list[i])) / 320;
          if (q > 0 && q < 1) v += 0.4 * Math.sin(q * Math.PI * 3) * (1 - q);
        }
        return v;
      }
      function doCycle(C, t) {
        var k = Lx.k, tb0 = ms(C.blow[0]), tl0 = ms(C.lift[0]), tp = ms(C.pop), tld = tp + ms(C.fall);
        var qc = prog(t, C.chew);
        if (qc > 0 && qc < 1) {
          var ph = Math.sin(qc * TAU * C.nChew), env = Math.min(1, Math.sin(qc * Math.PI) * 3);
          st.chew = ph * env;
          st.cheekL = Math.max(0, st.chew) * 0.9; st.cheekR = Math.max(0, -st.chew) * 0.9;
          st.mouth = 1; st.tilt += 0.06 * st.chew; st.hbob = -0.008 * Math.abs(st.chew);
          st.lx = 0.3 * st.chew; st.ly = -0.15;
        }
        if (t >= tb0 && t < tp) {
          var qb = prog(t, C.blow), gq = qb - Math.sin(qb * TAU * 3) / (TAU * 3) * 0.75;
          st.R = C.R * (0.07 + 0.93 * Math.pow(clamp01(gq), 0.85)) * (1 + 0.05 * clamp01((t - ms(C.blow[1])) / 500));
          var puff = 0.5 - 0.5 * Math.cos(qb * TAU * 3);
          st.cheekL = st.cheekR = qb < 1 ? 0.45 + 0.45 * puff : 0.35;
          st.mouth = 2;
          st.wob = (0.05 * Math.sin(t * 0.027) + 0.03 * Math.sin(t * 0.043 + 1)) * (qb < 1 ? 1 : 0.6);
          st.brot = 0.4 * Math.sin(t * 0.0017);
          st.cross = 0.95 * smooth(qb * 4); st.ly = 0.8 * smooth(qb * 4); st.lx = 0;
          st.hold = clamp01((st.R - 0.17) / 0.15);
          st.rainbow = C.rainbow; st.blush = 0.4 * qb;
        }
        if (t >= tl0 && t < tp) {
          var ql = prog(t, C.lift), e = easeInOut(ql);
          var bob = ql >= 1 ? 0.025 * Math.sin((t - ms(C.lift[1])) * 0.006) : 0;
          st.y = Lx.cy - (C.h * e + bob) * k;
          st.x = Lx.cx + (C.dx * e + (C.dx ? 0.12 * Math.sin(Math.PI * e) : 0)) * k;
          st.fl = smooth(ql * 3); st.stretch = 1 + 0.12 * st.fl;
          st.sway = st.fl * 0.065 * Math.sin((t - tl0) * 0.0055) * (C.reach ? 1 - smooth(prog(t, C.reach) * 2) : 1);
          st.dent = 0.035 * (1 - smooth(ql * 4));
          var sq = ql / (C.reach ? 0.3 : 0.42);
          if (sq < 1) {
            st.surp = Math.sin(Math.min(1, sq * 1.8) * Math.PI / 2) * (1 - smooth((sq - 0.8) * 5));
            st.cross *= 1 - smooth(sq * 2); st.ly = lerp(st.ly, -0.35, smooth(sq * 2)); st.earA = -0.15 * st.surp;
            st.lines = clamp01(sq * 3) * (1 - clamp01((sq - 0.7) * 3.3));
          } else if (!C.reach) {
            st.eye = 1; st.blush = 1; st.kick = Math.sin(t * 0.017); st.earA = 0.04; st.cross = 0; st.ly = 0;
          } else {
            st.cross = 0; st.lx = 0.7; st.ly = -0.75; st.blush = 0.9; st.kick = Math.sin(t * 0.014) * 0.7;
          }
          st.tailPh = t * 0.007;
        }
        if (C.reach) {
          var qr = prog(t, C.reach), tbp = ms(C.boop);
          if (t < tp) {
            if (qr > 0) st.raise = easeOutBack(qr);
            if (t > tbp) { st.eye = 1; st.blush = 1; }
          } else st.raise = Math.max(0, 1 - smooth((t - tp) / 160));
        }
        if (t >= tp) {
          var tau = t - tp, fd = tld - tp;
          var hx = Lx.cx + C.dx * k, h0 = C.h + 0.025 * Math.sin((tp - ms(C.lift[1])) * 0.006);
          if (t < tld) {
            var qf = tau / fd;
            st.y = Lx.cy - h0 * k * (1 - qf * qf);
            st.x = lerp(hx, Lx.cx, easeInOut(qf));
            st.fl = 1; st.stretch = 1.12; st.dent = 0;
            if (tau < 140) { st.surp = 1; st.eye = 0; st.lines = 1; st.lx = 0; st.ly = -0.2; st.cross = 0; }
            else { st.eye = 1; st.mouth = 3; }
            st.earA = -0.12; st.hold = 1 - smooth(qf * 1.5); st.blush = 1;
            st.up = easeOutBack(clamp01(tau / 160));
          } else {
            var tl = t - tld;
            st.hold = 0; st.up = 1 - smooth((tl - 150) / 250);
            st.sy = 1 - 0.17 * Math.exp(-tl / 120) * Math.cos(tl * 0.024);
            st.sx = 1 + (1 - st.sy) * 0.7;
            st.dent = 0.035 + 0.1 * Math.exp(-tl / 140) * Math.max(0, Math.cos(tl * 0.02));
            st.fl = 1 - smooth(tl / 140); st.stretch = 1 + 0.12 * st.fl;
            st.eye = 1; st.mouth = 3; st.blush = 1;
            var gg = Math.min(1, tl / 150);
            st.hbob = 0.013 * Math.sin(tl * 0.055) * gg; st.tilt += 0.07 * Math.sin(tl * 0.011) * gg;
            st.earA = 0.07;
          }
          st.gum = clamp01(easeOutBack(clamp01(tau / 170))); st.strand = smooth(tau / 320);
          st.cheekL = st.cheekR = 0;
        }
      }
      function pose(t) {
        st.x = Lx.cx; st.y = Lx.cy; st.sx = 1; st.sy = 1; st.sway = 0; st.tilt = 0.035 * Math.sin(t * 0.0023); st.hbob = 0;
        st.chew = 0; st.cheekL = 0; st.cheekR = 0; st.mouth = 0; st.eye = 0; st.open = blinkAt(t, T.blink); st.surp = 0;
        st.lx = 0; st.ly = 0.05; st.cross = 0; st.ear = earFlick(t); st.earA = 0; st.hold = 0; st.fl = 0; st.kick = 0;
        st.R = 0; st.wob = 0; st.brot = 0; st.rainbow = 0; st.gum = 0; st.strand = 0; st.raise = 0; st.tailPh = t * 0.004;
        st.dent = 0.035; st.lines = 0; st.stretch = 1; st.blush = 0; st.up = 0;
        var C = T.cyc[0];
        if (T.cyc.length > 1 && t >= ms(T.slurp[0])) {
          C = T.cyc[1];
          if (t < ms(C.blow[0])) {
            var qs = prog(t, T.slurp);
            st.gum = 1 - smooth((qs - 0.45) / 0.55); st.strand = 1 - easeInOut(qs / 0.7);
            if (qs < 1) { st.mouth = 2; st.cross = 0.9 * Math.sin(Math.PI * qs); st.ly = 0.35 * Math.sin(Math.PI * qs); st.blush = 0.6; }
          }
        }
        doCycle(C, t);
        if (st.dent > 0) st.y += st.dent * Lx.k;
      }

      // ─── the star in the window ───
      function drawStar(t) {
        var k = Lx.k, x = Lx.stx, y = Lx.sty, r = 0.088 * k;
        var sinceB = T.cyc[1] && T.cyc[1].boop ? t - ms(T.cyc[1].boop) : -1;
        var sb = sinceB / 1000, pulse = sinceB > 0 ? 0.35 * Math.exp(-5 * sb) * Math.sin(TAU * 2.4 * sb) : 0;
        var flash = sinceB > 0 ? Math.max(0, 1 - sb / 0.6) : 0;
        var rot = Math.sin(t * 0.0021) * 0.12 + (sinceB > 0 ? 0.8 * Math.exp(-4 * sb) * Math.sin(TAU * 1.5 * sb) : 0);
        var tw = 0.85 + 0.15 * Math.sin(t * 0.006);
        ctx.globalCompositeOperation = 'lighter';
        glowDot(spr, x, y, r * (3.4 + 2.5 * flash) * tw, 0.75 + 0.25 * flash);
        ctx.fillStyle = 'rgba(255,236,170,' + (0.12 + 0.2 * flash).toFixed(3) + ')';
        for (var i = 0; i < 8; i++) {
          var a = t * 0.0004 + i * TAU / 8, l = r * (i % 2 ? 1.9 : 2.7) * (1 + flash);
          ctx.beginPath(); ctx.moveTo(x + Math.cos(a - 0.1) * r * 0.6, y + Math.sin(a - 0.1) * r * 0.6);
          ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
          ctx.lineTo(x + Math.cos(a + 0.1) * r * 0.6, y + Math.sin(a + 0.1) * r * 0.6); ctx.closePath(); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
        ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1 + pulse, 1 - pulse * 0.6);
        var g = ctx.createRadialGradient(-r * 0.25, -r * 0.3, r * 0.05, 0, 0, r * 1.05);
        g.addColorStop(0, '#FFFDEB'); g.addColorStop(0.45, '#FFE36B'); g.addColorStop(1, '#F6A825');
        ctx.lineJoin = 'round';
        starPath(ctx, 0, 0, r, 0, 0.5, 0.2);
        ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = '#D9831A'; ctx.lineWidth = Math.max(1, r * 0.09); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.75)';
        ctx.beginPath(); ctx.ellipse(-r * 0.2, -r * 0.33, r * 0.17, r * 0.08, -0.5, 0, TAU); ctx.fill();
        // a sleepy little face
        ctx.strokeStyle = '#8A4A10'; ctx.lineWidth = Math.max(1, r * 0.07); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(-r * 0.2, r * 0.02, r * 0.09, 0.2, Math.PI - 0.2); ctx.moveTo(r * 0.29, r * 0.02); ctx.arc(r * 0.2, r * 0.02, r * 0.09, 0.2, Math.PI - 0.2);
        ctx.moveTo(-r * 0.07, r * 0.2); ctx.quadraticCurveTo(0, r * (0.28 + 0.1 * flash), r * 0.07, r * 0.2); ctx.stroke();
        ctx.restore();
        // boop: chime rings, rays and sparkles
        if (sinceB > 0 && sinceB < 1000) {
          ctx.globalCompositeOperation = 'lighter';
          for (var ri = 0; ri < 3; ri++) {
            var rq = (sinceB - ri * 110) / 600;
            if (rq <= 0 || rq >= 1) continue;
            ctx.strokeStyle = hexA(ri === 1 ? accent : '#FFF6D2', 0.85 * Math.pow(1 - rq, 1.4));
            ctx.lineWidth = (1 + 3 * (1 - rq)) * unit * 1.4 + 0.5;
            ctx.beginPath(); ctx.arc(x, y, r * (1.2 + 2.2 * easeOut(rq)), 0, TAU); ctx.stroke();
          }
          var kq = clamp01(sinceB / 700);
          if (kq < 1) {
            for (var sk = 0; sk < 10; sk++) {
              var ka = sk / 10 * TAU + 0.4, kr = r * (1.4 + 2.3 * easeOut(kq));
              ctx.fillStyle = hexA(sk % 3 === 0 ? accent : sk % 3 === 1 ? '#FFFFFF' : glow, 1 - kq);
              sparkPath(ctx, x + Math.cos(ka) * kr, y + Math.sin(ka) * kr, k * 0.045 * (1 - kq * 0.5)); ctx.fill();
            }
          }
          ctx.globalCompositeOperation = 'source-over';
        }
      }

      // heart / star confetti from a pop (positions are closed-form in time → frame-rate independent)
      function drawBurst(list, O, tau, big) {
        if (!O || tau < 0) return;
        var k = Lx.k, i;
        for (i = 0; i < list.length; i++) {
          var p = list[i], ts = tau / 1000, e = 1 - Math.exp(-p.c * ts);
          var x = O.x + Math.cos(p.oa) * O.r * p.off + p.vx * k * e / p.c + Math.sin(ts * p.swf + p.ph) * p.sw * k * Math.min(1, ts * 1.5);
          var y = O.y + Math.sin(p.oa) * O.r * p.off + (p.g / p.c) * k * ts + (p.vy - p.g / p.c) * k * e / p.c;
          var a = Math.min(1, tau / 60) * topFade(y);
          if (y > H + 20 || a <= 0) continue;
          var sz = p.size * k * Math.min(1, 0.75 + tau / 200), fl = Math.cos(ts * p.flf + p.ph);
          ctx.save(); ctx.translate(x, y); ctx.rotate(p.rot + p.vr * ts); ctx.scale(0.35 + 0.65 * Math.abs(fl), 1);
          ctx.globalAlpha = a;
          if (p.star) {
            starPath(ctx, 0, 0, sz * 1.1, 0, 0.48, 0.18); ctx.fillStyle = fl > 0 ? '#FFE27A' : '#FFC94A'; ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(-sz * 0.2, -sz * 0.25, sz * 0.22, 0, TAU); ctx.fill();
          } else {
            heartPath(ctx, 0, 0, sz); ctx.fillStyle = fl > 0 ? p.col : mixHex(p.col, '#7A1E50', 0.25); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.ellipse(-sz * 0.38, -sz * 0.3, sz * 0.2, sz * 0.12, -0.6, 0, TAU); ctx.fill();
          }
          ctx.restore();
        }
        ctx.globalAlpha = 1;
      }
      // a jagged comic-book burst that flashes behind her for a moment
      function drawBurstStar(O, tau, rainbow) {
        if (!O || tau < 0 || tau > 260) return;
        var q = tau / 260, s = O.r * (1.0 + 0.42 * easeOut(q * 1.6)), n = 14, i;
        ctx.save(); ctx.translate(O.x, O.y); ctx.rotate(0.12);
        ctx.globalAlpha = q < 0.5 ? 1 : 1 - (q - 0.5) / 0.5;
        for (var pass = 0; pass < 2; pass++) {
          var sc = pass ? 0.72 : 1;
          if (rainbow && !pass) {           // rainbow spikes
            for (i = 0; i < n; i++) {
              var a0 = (i * 2 - 1) / (n * 2) * TAU, a1 = i / n * TAU, a2 = (i * 2 + 1) / (n * 2) * TAU, rt = s * (i % 2 ? 1 : 1.08);
              ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a0) * s * 0.66, Math.sin(a0) * s * 0.66);
              ctx.lineTo(Math.cos(a1) * rt, Math.sin(a1) * rt); ctx.lineTo(Math.cos(a2) * s * 0.66, Math.sin(a2) * s * 0.66); ctx.closePath();
              ctx.fillStyle = mixHex(RAINBOW[i % 6], '#FFFFFF', 0.3); ctx.fill();
            }
            continue;
          }
          ctx.beginPath();
          for (i = 0; i < n * 2; i++) {
            var a = i / (n * 2) * TAU, r = s * sc * (i % 2 ? 0.66 : 1) * (i % 4 === 0 ? 1.08 : 1);
            if (i) ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); else ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          }
          ctx.closePath();
          ctx.fillStyle = pass ? (rainbow ? '#FFF8E6' : '#FFFFFF') : '#FFB5D8';
          ctx.fill();
        }
        ctx.restore();
        ctx.globalAlpha = 1;
      }
      function drawPop(O, tau, rainbow) {
        if (!O || tau < 0 || tau > 520) return;
        var k = Lx.k, i;
        ctx.globalCompositeOperation = 'lighter';
        var q = tau / 240;
        if (q < 1) glowDot(pnk, O.x, O.y, O.r * (1.1 + 0.9 * easeOut(q)), (rainbow ? 0.6 : 0.95) * (1 - q));
        for (i = 0; i < 2; i++) {
          var rq = (tau - i * 90) / 380;
          if (rq <= 0 || rq >= 1) continue;
          ctx.strokeStyle = i ? hexA(rainbow ? accent : '#FFFFFF', 0.8 * (1 - rq)) : hexA('#FF9CCB', 0.85 * (1 - rq));
          ctx.lineWidth = (3.5 * (1 - rq) + 1) * unit * 1.5;
          ctx.beginPath(); ctx.arc(O.x, O.y, O.r * (1 + 0.65 * easeOut(rq)), 0, TAU); ctx.stroke();
        }
        // short "pop" dashes
        var dq = clamp01(tau / 260);
        if (dq < 1) {
          ctx.strokeStyle = 'rgba(255,255,255,' + (0.9 * (1 - dq)).toFixed(3) + ')'; ctx.lineWidth = (2.5 * unit + 1); ctx.lineCap = 'round';
          ctx.beginPath();
          for (i = 0; i < 12; i++) {
            var a = i / 12 * TAU + 0.13, r0 = O.r * (1.1 + 0.5 * dq), r1 = r0 + O.r * 0.25 * (1 - dq);
            ctx.moveTo(O.x + Math.cos(a) * r0, O.y + Math.sin(a) * r0); ctx.lineTo(O.x + Math.cos(a) * r1, O.y + Math.sin(a) * r1);
          }
          ctx.stroke();
        }
        ctx.globalCompositeOperation = 'source-over';
        // gum shreds flying off
        var sq = tau / 420;
        if (sq < 1) {
          for (i = 0; i < shreds.length; i++) {
            var S = shreds[i], ts = tau / 1000, e = 1 - Math.exp(-3 * ts);
            var sx = O.x + Math.cos(S.a) * (O.r * 0.9 + S.v * k * e / 3);
            var sy = O.y + Math.sin(S.a) * (O.r * 0.9 + S.v * k * e / 3) + 0.9 * k * ts * ts;
            ctx.save(); ctx.translate(sx, sy); ctx.rotate(S.rot + ts * 6); ctx.globalAlpha = (1 - sq) * topFade(sy);
            ctx.fillStyle = rainbow ? RAINBOW[i % 6] : GUM.mid; ctx.strokeStyle = rainbow ? '#FFFFFF' : GUM.edge; ctx.lineWidth = 0.008 * k;
            var rr = S.r * k * (1 - sq * 0.5);
            ctx.beginPath(); ctx.moveTo(-rr, 0); ctx.quadraticCurveTo(-rr * 0.3, -rr * 0.9, rr * 0.6, -rr * 0.4); ctx.quadraticCurveTo(rr * 1.1, rr * 0.4, 0, rr * 0.5);
            ctx.quadraticCurveTo(-rr * 0.6, rr * 0.7, -rr, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.restore();
          }
          ctx.globalAlpha = 1;
        }
      }

      var raf = 0, killed = false, t0 = performance.now();
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280);
        cv.style.opacity = Math.min(clamp01(t / 200), gFade).toFixed(3);
        ctx.clearRect(0, 0, W, H);
        var k = Lx.k, i;
        pose(t);

        // 1. the room
        ctx.drawImage(back, 0, 0, W, H);
        // window twinkles
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < Lx.tw.length; i++) {
          var tw = Lx.tw[i], kk = 0.3 + 0.7 * Math.pow(0.5 + 0.5 * Math.sin(t / 1000 * tw[4] + tw[3]), 2);
          ctx.fillStyle = 'rgba(255,250,225,' + (0.85 * kk).toFixed(3) + ')';
          sparkPath(ctx, tw[0], tw[1], tw[2] * (0.6 + 0.4 * kk)); ctx.fill();
        }
        // moon night-light glow
        if (Lx.lampC) glowDot(spr, Lx.lampC[0], Lx.lampC[1], Lx.lampC[2] * (3.3 + 0.2 * Math.sin(t * 0.003)), 0.5);
        ctx.globalCompositeOperation = 'source-over';
        // 2. pop centres (from the bubble's last drawn position) + the cartoon "POP" starburst behind her
        for (var ci = 0; ci < T.cyc.length; ci++) {
          var C = T.cyc[ci], tp = ms(C.pop);
          if (t >= tp && !popO[ci]) popO[ci] = { x: lastBub.x || Lx.cx, y: lastBub.y || Lx.cy - (C.h + 0.15) * k, r: lastBub.r || C.R * k };
          if (t >= tp) drawBurstStar(popO[ci], t - tp, C.rainbow);
        }
        // 3. cushion + her shadow
        var liftF = clamp01((Lx.cy - st.y) / (0.8 * k) + 0.05);
        drawCushion(st.dent, liftF);
        var shA = 0.32 * (1 - clamp01((Lx.cy - st.y) / (0.9 * k)));
        if (shA > 0.01) {
          ctx.fillStyle = 'rgba(50,10,40,' + shA.toFixed(3) + ')';
          ctx.beginPath(); ctx.ellipse(st.x, Lx.cy + st.dent * k * 0.5 + 0.015 * k, 0.36 * k * (0.7 + 0.3 * shA / 0.32), 0.075 * k, 0, 0, TAU); ctx.fill();
        }
        // 4. kitten (+ bubble), then the star in the window (in front of a booping paw)
        drawKitten(st, t);
        drawStar(t);

        // 5. pops + confetti
        for (ci = 0; ci < T.cyc.length; ci++) {
          C = T.cyc[ci]; tp = ms(C.pop);
          if (t < tp) continue;
          if (ci === 0 && T.cyc.length > 1 && t > ms(T.cyc[1].pop) + 1200) continue;
          drawPop(popO[ci], t - tp, C.rainbow);
          drawBurst(bursts[ci], popO[ci], t - tp, !!C.rainbow);
        }
        // giggle hearts after each landing
        for (ci = 0; ci < T.cyc.length; ci++) {
          var C2 = T.cyc[ci], tl0 = ms(C2.pop + C2.fall);
          if (t < tl0 || (ci === 0 && T.cyc.length > 1 && t > ms(T.slurp[0]))) continue;
          for (i = 0; i < giggles.length; i++) {
            var G = giggles[i], q = (t - tl0 - G.dl) / 900;
            if (q <= 0 || q >= 1) continue;
            var gx = st.x + G.sd * (0.36 + 0.1 * q) * k + Math.sin(q * 6 + G.ph) * 0.04 * k, gy = Lx.cy - 0.95 * k - q * 0.45 * k;
            ctx.globalAlpha = Math.min(1, q * 5) * (1 - q) * topFade(gy);
            heartPath(ctx, gx, gy, (0.04 + 0.02 * Math.sin(q * Math.PI)) * k); ctx.fillStyle = '#FF7FB4'; ctx.fill();
            ctx.globalAlpha = 1;
          }
        }

        // 6. praise + points
        var tp2 = clamp01((t - txtAt) / 320);
        txt.style.transform = 'translate(-50%,-50%) scale(' + (tp2 > 0 ? easeOutBack(tp2) * (1 + 0.03 * Math.sin(t * 0.004)) : 0) + ')';
        txt.style.opacity = String(Math.min(tp2 * 2, 1) * gFade);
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
        spr = null; pnk = null;
      };
    }
  });
})();
