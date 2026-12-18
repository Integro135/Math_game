/* success-paper-boat.js — מסך הצלחה: סִירַת נְיָר ⛵
   נהר שקט של אור כוכבים תחת ירח סהר: המים מנצנצים בשביל אור של הירח ובהשתקפויות
   כוכבים, בגדות צומחים קני סוף ופלומות סוף שמתנודדים, וגחליליות מרחפות.
   דף נייר משבצות מרובע (גב בצבע הסקין) מרחף מטה ומתקפל לבד בשלושה קיפולים ברורים
   — החצי העליון למטה, שתי הפינות פנימה, השוליים למעלה — לכובע נייר, ואז הכובע
   מסתובב ב"פּוֹף!" נוצץ והופך לסירת נייר חמודה עם עיניים נוצצות וסומק. הסירה נוחתת
   על המים באדוות ובטיפות, שטה למרכז ומשאירה שובל נוצץ, ופנסי לוטוס צפים לאורך
   הנהר נדלקים אחד-אחד כשהיא עוברת לידם. תורן קטן צומח, והדגלון שעליו נפרש ללב זוהר.
   בסופר: צי של סירות נייר קטנות בצבעי הסקין שט פנימה משני הצדדים ומסתדר במבנה V
   מאחוריה, כוכבים נופלים צוללים לנהר והופכים לפנסי לוטוס חדשים — ובסוף האור של
   כל הפנסים מתרומם לשמיים כלבבות זוהרים.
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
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
  function heartPath(c, x, y, r) {          // point down, centred on (x,y)
    c.beginPath();
    c.moveTo(x, y + r * 0.9);
    c.bezierCurveTo(x - r * 1.25, y + r * 0.05, x - r * 0.75, y - r * 1.05, x, y - r * 0.45);
    c.bezierCurveTo(x + r * 0.75, y - r * 1.05, x + r * 1.25, y + r * 0.05, x, y + r * 0.9);
    c.closePath();
  }

  // ─── the folds, in "sheet units": a square sheet [-0.5,0.5]², y down ───
  // 1) top half down  2) both top corners in  3) the brim up (= a paper hat)  4) the hat twirls into a boat
  var BRIM = 0.36, BRIM_UP = 2 * BRIM - 0.5;
  var UL = (function () { var l = Math.sqrt(0.25 + BRIM * BRIM); return [-0.5 / l, BRIM / l]; })();
  function rotAbout(px, py, ux, uy, c) {      // orthographic turn of p about the line through (0,0) along u
    var a = px * ux + py * uy, bx = px - a * ux, by = py - a * uy;
    return [a * ux + bx * c, a * uy + by * c];
  }
  var CORNER_DONE = rotAbout(-0.5, 0, UL[0], UL[1], -1);
  var XI = CORNER_DONE[0] * BRIM / CORNER_DONE[1];          // where the folded corner's edge meets the brim line
  function clipBelow(pts, Y) {                              // keep the part with y <= Y
    var out = [], n = pts.length;
    for (var i = 0; i < n; i++) {
      var a = pts[i], b = pts[(i + 1) % n], ina = a[1] <= Y, inb = b[1] <= Y;
      if (ina) out.push(a);
      if (ina !== inb) { var f = (Y - a[1]) / (b[1] - a[1]); out.push([lerp(a[0], b[0], f), Y]); }
    }
    return out;
  }
  // the boat, in "boat units" (origin near the middle, y down)
  var BOAT_IN = [[-0.64, -0.06], [-0.3, 0.03], [0.3, 0.03], [0.64, -0.06], [0.25, 0.12], [-0.25, 0.12]];
  var BOAT_SAIL = [[0, -0.48], [0.28, 0.13], [-0.28, 0.13]];
  var BOAT_FL = [[0, -0.48], [-0.28, 0.13], [-0.075, 0.13]], BOAT_FR = [[0, -0.48], [0.28, 0.13], [0.075, 0.13]];
  var BOAT_HULL = [[-0.64, -0.06], [-0.25, 0.12], [0.25, 0.12], [0.64, -0.06], [0.43, 0.4], [-0.43, 0.4]];
  var WL = 0.34;                       // boat units: where the hull meets the water
  var C_BOAT = -0.06;                  // the boat's visual centre (so the twirl doesn't jump)

  window.SUCCESS.styles.push({
    name: 'paper-boat',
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

      var heartCol = mixHex('#FF5C9E', primary, 0.3), heartHi = mixHex(heartCol, '#FFFFFF', 0.55);
      var waterCol = mixHex('#24357E', glow, 0.25);
      var GRID = hexA(mixHex(glow, '#4F86D8', 0.45), 0.34), INK = '#2D3558';
      var PC_MAIN = { a: '#FBFDFF', b: mixHex(primary, '#FFFFFF', 0.38), grid: true };
      PC_MAIN.as = mixHex(PC_MAIN.a, '#8A93C0', 0.7); PC_MAIN.bs = mixHex(PC_MAIN.b, '#3A3F78', 0.55);
      function mkPC(col) {
        var pc = { a: mixHex(col, '#FFFFFF', 0.62), b: col, grid: false };
        pc.as = mixHex(pc.a, '#8A93C0', 0.7); pc.bs = mixHex(pc.b, '#3A3F78', 0.55);
        return pc;
      }

      // ─── timeline (fractions of dur) ───
      var T = isSuper
        ? { drift: [0, 0.3], f1: [0.04, 0.095], f2: [0.105, 0.16], f3: [0.17, 0.215], m: [0.225, 0.27], land: 0.3, sail: [0.31, 0.45],
            mast: [0.4, 0.43], heart: [0.43, 0.49], txt: 0.27, blink: 0.36, happy: [0.55, 0.64],
            fin: [0.33, 0.49], fout: [0.38, 0.54], stars: [0.5, 0.56, 0.62], rise: 0.68 }
        : { drift: [0, 0.45], f1: [0.06, 0.15], f2: [0.17, 0.26], f3: [0.28, 0.35], m: [0.36, 0.43], land: 0.45, sail: [0.46, 0.66],
            mast: [0.57, 0.61], heart: [0.61, 0.68], txt: 0.43, blink: 0.53, happy: [0.68, 0.84] };
      function ms(f) { return f * dur; }
      function prog(t, r) { return clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)); }
      var LAND = ms(T.land), MID = ms((T.m[0] + T.m[1]) / 2);

      // ─── canvas ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var bg = document.createElement('canvas'), reedSpr = document.createElement('canvas');
      var W = 0, H = 0, DPR = 1, unit = 1;
      var Lx = {};
      var lanterns = [], fleet = [];

      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        var top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        var UP = 1.95, DN = isSuper ? 0.95 : 0.85;
        var s = Math.min(W * (isSuper ? 0.27 : 0.3), H * 0.27, (H - top - 6) / (UP + DN));
        var slack = Math.max(0, H - top - (UP + DN) * s), wy = top + UP * s + slack * 0.75;
        var cx = W / 2, wide = W > H * 1.1;
        Lx.top = top; Lx.s = s; Lx.wy = wy; Lx.cx = cx;
        Lx.hz = wy - 0.55 * s;
        Lx.nb = Math.min(H - 0.08 * s, wy + 0.85 * s + slack * 0.15);
        Lx.tx = cx;
        Lx.lx = Math.max(cx - 1.2 * s, 0.7 * s);
        Lx.sx0 = cx - 0.15 * s; Lx.sy0 = Math.max(top + 0.75 * s, wy - 1.3 * s - slack * 0.35);
        Lx.ly0 = Lx.hz + 0.07 * s; Lx.ly1 = Lx.nb - 0.1 * s;
        Lx.bd = (wy - Lx.ly0) / (Lx.ly1 - Lx.ly0);
        if (wide) { Lx.mr = Math.min(W, H) * 0.085; Lx.mx = W * 0.84; Lx.my = Math.max(H * 0.21, Lx.mr * 1.6); }
        else { Lx.mr = Math.min(W * 0.11, H * 0.06); Lx.mx = W * 0.8; Lx.my = top + Lx.mr * 1.6; }
        Lx.rs = Math.min(1.35 * s, Math.max(0.7 * s, H - Lx.nb + 0.45 * s));     // foreground reeds height
        // lanterns: x, d = depth (0 far … 1 near)
        var list, i;
        if (isSuper) {
          list = [[-0.9, 0.97], [0.9, 0.97], [-2.3, 0.84], [2.3, 0.84], [-2.45, 0.1], [2.45, 0.1]].map(function (q) { return { x: cx + q[0] * s, d: q[1] }; });
          [[-1.6, 0.7], [1.6, 0.7], [0, 1]].forEach(function (q, k) { list.push({ x: cx + q[0] * s, d: q[1], star: true, k: k }); });
          list = list.filter(function (L) { return Math.abs(L.x - cx) <= W / 2 - 0.25 * s; });
        } else {
          list = [[0.07, 0.55], [0.22, 0.12], [0.36, 0.9], [0.63, 0.12], [0.76, 0.88], [0.93, 0.45]].map(function (q) {
            var x = W * q[0], d = q[1];
            if (Math.abs(x - Lx.tx) < 0.85 * s && d < 0.75) d = 0.92;
            return { x: x, d: d };
          });
        }
        var keep = lanterns;
        lanterns = list;
        for (i = 0; i < lanterns.length; i++) {
          var L = lanterns[i];
          L.y = lerp(Lx.ly0, Lx.ly1, L.d); L.sc = lerp(0.45, 0.85, L.d) * s * 0.42;
          L.ph = keep[i] ? keep[i].ph : rnd(0, TAU);
          L.hr = s * (0.13 + 0.05 * L.d);
          L.endY = top + 2.3 * L.hr + (i % 3) * 0.16 * s + 0.04 * s;
        }
        // rising order: left to right
        var byX = lanterns.slice().sort(function (a, b) { return a.x - b.x; });
        byX.forEach(function (L, k) { L.ro = k; });
        // the fleet's V
        var dx2 = Math.min(1.75 * s, W / 2 - 0.32 * s), dx1 = Math.min(0.95 * s, dx2 * 0.56);
        Lx.fl = [[-dx1, -0.2, 0.64, 0], [dx1, -0.2, 0.64, 1], [-dx2, -0.38, 0.45, 2], [dx2, -0.38, 0.45, 3]];
      }

      // ─── scenery ───
      function reed(c, x, y, h, lean, col, cattail, rim) {
        c.strokeStyle = col; c.lineWidth = Math.max(1, h * 0.022); c.lineCap = 'round';
        var tx = x + lean * h, ty = y - h;
        c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + lean * h * 0.2, y - h * 0.6, tx, ty); c.stroke();
        if (cattail) {
          var a = Math.atan2(ty - (y - h * 0.6), tx - (x + lean * h * 0.2));
          c.save(); c.translate(x + lean * h * 0.86, y - h * 0.86); c.rotate(a + Math.PI / 2);
          c.fillStyle = cattail; c.beginPath(); c.ellipse(0, 0, h * 0.034, h * 0.1, 0, 0, TAU); c.fill();
          if (rim) { c.fillStyle = rim; c.beginPath(); c.ellipse(h * 0.012, -h * 0.02, h * 0.011, h * 0.065, 0, 0, TAU); c.fill(); }
          c.restore();
        }
      }
      function blade(c, x, y, h, lean, col) {
        c.fillStyle = col;
        c.beginPath(); c.moveTo(x - h * 0.025, y);
        c.quadraticCurveTo(x + lean * h * 0.3, y - h * 0.55, x + lean * h, y - h);
        c.quadraticCurveTo(x + lean * h * 0.3 + h * 0.03, y - h * 0.5, x + h * 0.025, y);
        c.closePath(); c.fill();
      }
      function buildLayers() {
        var s = Lx.s, i, x;
        bg.width = cv.width; bg.height = cv.height;
        var b = bg.getContext('2d');
        b.setTransform(DPR, 0, 0, DPR, 0, 0); b.lineCap = 'round'; b.lineJoin = 'round';
        // sky haze over the river
        var sg = b.createLinearGradient(0, 0, 0, Lx.hz);
        sg.addColorStop(0, hexA(glow, 0)); sg.addColorStop(0.6, hexA(mixHex(glow, primary, 0.4), 0.05)); sg.addColorStop(1, hexA(mixHex(glow, '#6A7FD8', 0.4), 0.18));
        b.fillStyle = sg; b.fillRect(0, 0, W, Lx.hz + 2);
        // a faint milky way
        b.save(); b.translate(W * 0.42, Lx.hz * 0.5); b.rotate(-0.32);
        var mw = b.createLinearGradient(0, -H * 0.1, 0, H * 0.1);
        mw.addColorStop(0, hexA(glow, 0)); mw.addColorStop(0.5, hexA(mixHex(glow, primary, 0.3), 0.07)); mw.addColorStop(1, hexA(glow, 0));
        b.fillStyle = mw; b.fillRect(-W, -H * 0.1, W * 2, H * 0.2);
        for (i = 0; i < 140; i++) {
          b.fillStyle = 'rgba(255,255,255,' + rnd(0.1, 0.45).toFixed(2) + ')';
          b.beginPath(); b.arc(rnd(-0.8, 0.8) * W, (Math.random() + Math.random() + Math.random() - 1.5) * H * 0.06, rnd(0.4, 1.0) * Math.max(0.8, unit), 0, TAU); b.fill();
        }
        b.restore();
        for (i = 0; i < 90; i++) {
          b.fillStyle = 'rgba(255,255,255,' + rnd(0.15, 0.55).toFixed(2) + ')';
          b.beginPath(); b.arc(Math.random() * W, Math.random() * (Lx.hz - 0.3 * s), rnd(0.4, 1.2) * Math.max(0.8, unit), 0, TAU); b.fill();
        }
        // thin moonlit clouds
        [[0.22, 0.42, 0.2], [0.62, 0.62, 0.16], [0.86, 0.36, 0.12]].forEach(function (q) {
          var x0 = W * q[0], y0 = Lx.hz * q[1], cw = W * q[2];
          for (var k = 0; k < 4; k++) {
            var ex = x0 + (k - 1.5) * cw * 0.35, ey = y0 + Math.sin(k * 2.1) * cw * 0.03, rx = cw * (0.35 + 0.1 * (k % 2)), ry = cw * 0.07;
            var cg = b.createRadialGradient(ex, ey - ry * 0.3, 0, ex, ey, rx);
            cg.addColorStop(0, hexA(mixHex(glow, '#E6E0FF', 0.5), 0.09)); cg.addColorStop(1, hexA(glow, 0));
            b.fillStyle = cg; b.save(); b.translate(ex, ey); b.scale(1, ry / rx); b.translate(-ex, -ey);
            b.beginPath(); b.arc(ex, ey, rx, 0, TAU); b.fill(); b.restore();
          }
        });
        // crescent moon + halo
        var mr = Lx.mr;
        var hg = b.createRadialGradient(Lx.mx, Lx.my, mr * 0.98, Lx.mx, Lx.my, mr * 2.9);
        hg.addColorStop(0, 'rgba(255,244,214,.22)'); hg.addColorStop(0.3, hexA(mixHex('#FFF0D0', glow, 0.4), 0.08)); hg.addColorStop(1, 'rgba(255,240,210,0)');
        b.fillStyle = hg; b.beginPath(); b.arc(Lx.mx, Lx.my, mr * 2.9, 0, TAU); b.arc(Lx.mx, Lx.my, mr * 0.98, 0, TAU, true); b.fill();
        b.fillStyle = 'rgba(60,66,120,.2)'; b.beginPath(); b.arc(Lx.mx, Lx.my, mr * 0.98, 0, TAU); b.fill();     // the dim, unlit part
        var mz = Math.ceil(mr * 2.2 * DPR), cm = document.createElement('canvas');
        cm.width = cm.height = mz;
        var q = cm.getContext('2d'), mc = mz / 2, r = mr * DPR;
        var dg = q.createRadialGradient(mc - r * 0.4, mc - r * 0.2, r * 0.1, mc, mc, r);
        dg.addColorStop(0, '#FFFDF0'); dg.addColorStop(0.7, '#FDF0C8'); dg.addColorStop(1, '#F2DA9C');
        q.fillStyle = dg; q.beginPath(); q.arc(mc, mc, r, 0, TAU); q.fill();
        q.fillStyle = 'rgba(214,180,120,.28)';
        [[-0.55, 0.1, 0.12], [-0.35, 0.5, 0.09], [-0.7, -0.3, 0.07]].forEach(function (cr) { q.beginPath(); q.arc(mc + cr[0] * r, mc + cr[1] * r, cr[2] * r, 0, TAU); q.fill(); });
        q.globalCompositeOperation = 'destination-out';
        q.beginPath(); q.arc(mc + r * 0.36, mc - r * 0.2, r * 0.93, 0, TAU); q.fill();
        q.globalCompositeOperation = 'source-over';
        b.drawImage(cm, Lx.mx - mz / DPR / 2, Lx.my - mz / DPR / 2, mz / DPR, mz / DPR);
        cm.width = cm.height = 0;
        // far bank: soft hills, a tree line and reeds
        function farY(xx) { return Lx.hz - s * (0.06 + 0.07 * Math.pow(Math.sin(xx / W * 4.3 + 0.8), 2) + 0.02 * Math.sin(xx / W * 19)); }
        b.fillStyle = '#141A38'; b.beginPath(); b.moveTo(-5, Lx.hz + 3);
        for (x = -5; x <= W + 10; x += 6) b.lineTo(x, farY(x) - 0.05 * s * Math.pow(Math.sin(x / W * 2.2 + 2.2), 2));
        b.lineTo(W + 10, Lx.hz + 3); b.closePath(); b.fill();
        for (i = 0; i < Math.ceil(W / (0.09 * s)); i++) {
          var tx = i * 0.09 * s + rnd(-0.03, 0.03) * s, th = s * rnd(0.08, 0.2) * (0.6 + 0.4 * Math.pow(Math.sin(tx / W * 3.1 + 0.5), 2));
          b.fillStyle = i % 3 ? '#10152D' : '#121933'; b.beginPath(); b.ellipse(tx, farY(tx) + 2, th * 0.7, th, 0, 0, TAU); b.fill();
        }
        for (i = 0; i < 80; i++) { var rx = Math.random() * W; reed(b, rx, Lx.hz + 1, s * rnd(0.08, 0.22), rnd(-0.15, 0.15), '#0E1429', Math.random() < 0.3 ? '#1A1830' : null); }
        b.fillStyle = hexA(glow, 0.25); b.fillRect(0, Lx.hz, W, Math.max(1, unit));
        // the river
        var wg = b.createLinearGradient(0, Lx.hz, 0, Lx.nb);
        wg.addColorStop(0, hexA(waterCol, 0.5)); wg.addColorStop(0.2, hexA(waterCol, 0.3)); wg.addColorStop(1, hexA(waterCol, 0.55));
        b.fillStyle = wg; b.fillRect(0, Lx.hz, W, Lx.nb - Lx.hz + 2);
        // the far bank mirrored, softly
        var rg = b.createLinearGradient(0, Lx.hz, 0, Lx.hz + 0.2 * s);
        rg.addColorStop(0, 'rgba(14,20,45,.55)'); rg.addColorStop(1, 'rgba(14,20,45,0)');
        b.fillStyle = rg; b.fillRect(0, Lx.hz, W, 0.2 * s);
        // near bank: a dark shore with grass + cattails
        function nearY(xx) { return Lx.nb + s * (0.03 * Math.sin(xx / W * 7 + 1) + 0.02 * Math.sin(xx / W * 23)); }
        var ng = b.createLinearGradient(0, Lx.nb, 0, H);
        ng.addColorStop(0, '#16203A'); ng.addColorStop(1, '#0A0E1A');
        b.fillStyle = ng; b.beginPath(); b.moveTo(-5, H + 5);
        for (x = -5; x <= W + 10; x += 6) b.lineTo(x, nearY(x));
        b.lineTo(W + 10, H + 5); b.closePath(); b.fill();
        b.strokeStyle = hexA(glow, 0.3); b.lineWidth = Math.max(1, 1.2 * unit);
        b.beginPath(); for (x = -5; x <= W + 10; x += 6) { if (x === -5) b.moveTo(x, nearY(x)); else b.lineTo(x, nearY(x)); } b.stroke();
        for (i = 0; i < 60; i++) {
          var bx = Math.random() * W;
          blade(b, bx, nearY(bx) + 2, s * rnd(0.08, 0.22), rnd(-0.3, 0.3), Math.random() < 0.35 ? '#2A3B5E' : '#1C2844');
        }
        // foreground reed clump (sprite; drawn in both corners, swaying)
        var rs = Lx.rs, rz = Math.ceil(rs * 1.1);
        reedSpr.width = Math.ceil(rz * DPR); reedSpr.height = Math.ceil(rz * DPR);
        var rc = reedSpr.getContext('2d'); rc.setTransform(DPR, 0, 0, DPR, 0, 0);
        var ox = rz * 0.3;
        for (i = 0; i < 11; i++) {
          var hh = rs * (0.4 + 0.38 * Math.pow(Math.sin(i * 1.9 + 1), 2));
          blade(rc, ox + (i - 5) * rs * 0.04, rz, hh, (0.08 + i * 0.045) * (i % 2 ? 1 : -0.5), i % 3 ? '#1E2E50' : '#2E4572');
        }
        for (i = 0; i < 5; i++) reed(rc, ox + (i - 2) * rs * 0.07, rz, rs * (0.72 + 0.12 * (i % 3)), 0.04 + 0.06 * i - 0.08, '#24375E', i === 4 ? null : '#6A4A3C', 'rgba(255,214,170,.35)');
        rc.globalCompositeOperation = 'source-atop';
        var rl = rc.createLinearGradient(0, 0, rz, 0);
        rl.addColorStop(0, 'rgba(160,200,255,0)'); rl.addColorStop(0.45, 'rgba(160,200,255,.16)'); rl.addColorStop(0.7, 'rgba(160,200,255,0)');
        rc.fillStyle = rl; rc.fillRect(0, 0, rz, rz);
        rc.globalCompositeOperation = 'source-over';
        Lx.rz = rz;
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
        gr.addColorStop(0, c0); gr.addColorStop(0.22, c1); gr.addColorStop(0.55, c2); gr.addColorStop(1, c3);
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
      }
      var sprWarm = mkGlow('rgba(255,255,235,1)', 'rgba(255,232,165,.8)', 'rgba(255,200,110,.22)', 'rgba(255,200,110,0)');
      var sprPink = mkGlow('rgba(255,250,252,1)', hexA(heartHi, 0.8), hexA(heartCol, 0.24), hexA(heartCol, 0));
      var sprCool = mkGlow('rgba(255,255,255,1)', 'rgba(225,240,255,.7)', hexA(glow, 0.2), hexA(glow, 0));
      // lotus lantern (lit / unlit)
      function mkLotus(lit) {
        var c = document.createElement('canvas'); c.width = 200; c.height = 150;
        var g = c.getContext('2d');
        g.translate(100, 112);
        g.fillStyle = lit ? '#1E6A52' : '#173A3A'; g.beginPath(); g.ellipse(0, 10, 92, 18, 0, 0, TAU); g.fill();
        g.fillStyle = lit ? '#2E9472' : '#1F4A48'; g.beginPath(); g.ellipse(0, 7, 86, 14, 0, 0, TAU); g.fill();
        function petal(ang, len, wid, c0, c1, line) {
          var dx = Math.sin(ang), dy = -Math.cos(ang), px = -dy, py = dx, tx = dx * len, ty = dy * len;
          var gr = g.createLinearGradient(0, 0, tx, ty); gr.addColorStop(0, c0); gr.addColorStop(1, c1);
          g.fillStyle = gr; g.strokeStyle = line; g.lineWidth = 2;
          g.beginPath(); g.moveTo(0, 0);
          g.quadraticCurveTo(dx * len * 0.5 + px * wid, dy * len * 0.5 + py * wid, tx, ty);
          g.quadraticCurveTo(dx * len * 0.5 - px * wid, dy * len * 0.5 - py * wid, 0, 0);
          g.fill(); g.stroke();
        }
        var P1 = lit ? ['#E85E9A', '#FFD3E6', 'rgba(190,60,120,.55)'] : ['#5A3C66', '#8A6E9A', 'rgba(40,20,60,.6)'];
        var P2 = lit ? ['#F27AAE', '#FFF0F6', 'rgba(200,70,130,.6)'] : ['#64466E', '#9A82AA', 'rgba(40,20,60,.6)'];
        [-1.25, -0.62, 0, 0.62, 1.25].forEach(function (a) { petal(a, 82, 26, P1[0], P1[1], P1[2]); });
        if (lit) {
          var cg = g.createRadialGradient(0, -24, 2, 0, -24, 50);
          cg.addColorStop(0, 'rgba(255,250,215,1)'); cg.addColorStop(0.4, 'rgba(255,214,120,.75)'); cg.addColorStop(1, 'rgba(255,190,90,0)');
          g.fillStyle = cg; g.beginPath(); g.arc(0, -24, 50, 0, TAU); g.fill();
        } else {
          g.fillStyle = '#EDE3D2'; g.fillRect(-7, -36, 14, 22);
          g.strokeStyle = '#3A3040'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -36); g.lineTo(0, -44); g.stroke();
        }
        [-1.45, -0.85, 0.85, 1.45].forEach(function (a) { petal(a, 70, 24, P2[0], P2[1], P2[2]); });
        [-0.32, 0.32].forEach(function (a) { petal(a, 64, 23, lit ? '#FF8DBC' : '#6E5078', lit ? '#FFF6FA' : '#A890B6', P2[2]); });
        return c;
      }
      var lotusLit = mkLotus(true), lotusDark = mkLotus(false);

      // ─── particles / state made once ───
      var twk = [];
      for (var ti = 0; ti < 30; ti++) twk.push({ x: Math.random(), y: Math.pow(Math.random(), 1.1), tw: rnd(0, TAU), rate: rnd(1.5, 4.5), size: rnd(0.8, 2.2), col: ti % 3 === 0 ? glow : ti % 4 === 0 ? accent : '#FFFFFF' });
      var glints = [];
      for (var gi = 0; gi < 54; gi++) glints.push({ x: Math.random(), d: Math.pow(Math.random(), 0.8), tw: rnd(0, TAU), rate: rnd(2, 5), w: rnd(0.5, 1.4), col: gi % 4 === 0 ? accent : gi % 3 === 0 ? glow : '#FFFFFF' });
      var flies = [];
      for (var fi = 0; fi < 10; fi++) flies.push({ x: (fi + rnd(0.1, 0.9)) / 10, y: rnd(-0.3, 0.25), near: fi % 2, ph: rnd(0, TAU), sp: rnd(0.6, 1.3), r: rnd(0.8, 1.3) });
      if (isSuper) {
        var FCOL = [mixHex(accent, '#FFB36B', 0.2), mixHex(glow, '#6FD6FF', 0.3), mixHex('#FF7FB5', primary, 0.25), mixHex(primary, '#9E7BFF', 0.3)];
        for (var fk = 0; fk < 4; fk++) fleet.push({ i: fk, pc: mkPC(FCOL[fk]), ph: rnd(0, TAU), blinkAt: rnd(0.6, 0.9) });
      }
      var drops = [];
      for (var di = 0; di < 12; di++) drops.push({ a: -Math.PI / 2 + (di / 11 - 0.5) * 2.4, v: rnd(0.5, 1.0), r: rnd(0.012, 0.022) });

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
      var TXT_AT = ms(T.txt);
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

      var baseA = 1;                    // < 1 while drawing a reflection
      function glowDot(img, x, y, r, a) {
        if (a <= 0 || r <= 0) return;
        ctx.globalAlpha = (a > 1 ? 1 : a) * baseA;
        ctx.drawImage(img, x - r, y - r, r * 2, r * 2);
        ctx.globalAlpha = baseA;
      }

      // ─── paper ───
      function polyPath(pts) {
        ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
        for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.closePath();
      }
      // f: 0 = the front (white squared paper on the main boat), 1 = the coloured back (little printed stars); sh = light 0..1
      function face(pts, f, sh, PC) {
        if (pts.length < 3) return;
        var c = ctx, i;
        polyPath(pts);
        c.fillStyle = f ? mixHex(PC.bs, PC.b, sh) : mixHex(PC.as, PC.a, sh);
        c.fill();
        if (f || PC.grid) {
          c.save(); c.clip();
          if (!f) {
            c.strokeStyle = GRID; c.lineWidth = 0.007; c.beginPath();
            for (i = -7; i <= 7; i++) { c.moveTo(i / 12 + 0.04, -0.9); c.lineTo(i / 12 + 0.04, 0.7); c.moveTo(-0.9, i / 12 + 0.04); c.lineTo(0.9, i / 12 + 0.04); }
            c.stroke();
            c.strokeStyle = 'rgba(255,143,168,.4)'; c.lineWidth = 0.009; c.beginPath(); c.moveTo(-0.36, -0.9); c.lineTo(-0.36, 0.7); c.stroke();
          } else {
            c.fillStyle = 'rgba(255,255,255,.5)';
            for (i = 0; i < 20; i++) { var sx = -0.6 + (i % 5) * 0.3 + (Math.floor(i / 5) % 2) * 0.15, sy = -0.6 + Math.floor(i / 5) * 0.3; starPath(c, sx, sy, 0.032, 0.2, 0.5, 0.2); c.fill(); }
          }
          c.restore();
        }
        polyPath(pts);
        c.lineWidth = 0.014; c.strokeStyle = INK; c.stroke();
      }
      // the sheet during the three folds (sheet units)
      function drawSheet(f1, f2, f3, PC) {
        var s1 = smooth(f1), s2 = smooth(f2), s3 = smooth(f3);
        var c1 = Math.cos(Math.PI * s1), c2 = Math.cos(Math.PI * s2), c3 = Math.cos(Math.PI * s3);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        if (f2 <= 0) {
          var k1 = 0.5 * (1 + 0.22 * Math.sin(Math.PI * s1));      // the flap swings toward us: its free edge looks wider
          face([[-0.5, 0], [0.5, 0], [0.5, 0.5], [-0.5, 0.5]], 0, 1, PC);
          if (s1 > 0.55) {        // soft shadow of the arriving flap
            ctx.fillStyle = 'rgba(40,50,110,' + (0.18 * Math.sin(Math.PI * s1)).toFixed(3) + ')';
            ctx.fillRect(-0.5, 0, 1, -0.5 * c1 + 0.04);
          }
          face([[-k1, -0.5 * c1], [k1, -0.5 * c1], [0.5, 0], [-0.5, 0]], s1 < 0.5 ? 0 : 1, 0.55 + 0.45 * Math.abs(c1), PC);
          return;
        }
        var body = f3 > 0 ? [[0, 0], [0.5, BRIM], [-0.5, BRIM]] : [[0, 0], [0.5, BRIM], [0.5, 0.5], [-0.5, 0.5], [-0.5, BRIM]];
        if (f3 <= 0) face([[0, 0], [0.5, 0], [0.5, 0.5], [-0.5, 0.5], [-0.5, 0]], 1, 1, PC);
        else face(body, 1, 1, PC);
        var k3 = 0.5 * (1 + 0.16 * Math.sin(Math.PI * s3)), by = BRIM + (0.5 - BRIM) * c3;
        var brim = [[-0.5, BRIM], [0.5, BRIM], [k3, by], [-k3, by]], bf = s3 < 0.5 ? 1 : 0, bsh = 0.55 + 0.45 * Math.abs(c3);
        if (f3 > 0 && s3 < 0.5) face(brim, bf, bsh, PC);
        var qL = rotAbout(-0.5, 0, UL[0], UL[1], c2), qR = [-qL[0], qL[1]];
        var fl = [[0, 0], [-0.5, BRIM], qL], fr = [[0, 0], [0.5, BRIM], qR];
        if (s3 >= 0.5) { fl = clipBelow(fl, BRIM); fr = clipBelow(fr, BRIM); }
        var ff = s2 < 0.5 ? 1 : 0, fsh = 0.55 + 0.45 * Math.abs(c2);
        face(fl, ff, fsh, PC); face(fr, ff, fsh * 0.9, PC);
        if (f3 > 0 && s3 >= 0.5) face(brim, bf, bsh, PC);
      }
      function drawBoatShape(PC) {
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        face(BOAT_IN, 1, 0.45, PC);
        face(BOAT_SAIL, 1, 0.95, PC);
        face(BOAT_FL, 0, 1, PC);
        face(BOAT_FR, 0, 0.82, PC);
        face(BOAT_HULL, 0, 0.97, PC);
        ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 0.018;
        ctx.beginPath(); ctx.moveTo(-0.25, 0.13); ctx.lineTo(-0.41, 0.38); ctx.moveTo(0.25, 0.13); ctx.lineTo(0.41, 0.38); ctx.stroke();
        // a soft highlight along the top of the hull
        ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 0.016;
        ctx.beginPath(); ctx.moveTo(-0.58, -0.02); ctx.lineTo(-0.27, 0.145); ctx.lineTo(0.27, 0.145); ctx.lineTo(0.58, -0.02); ctx.stroke();
      }
      // kawaii face on the hull: open 0..1, blink 0..1 (1 = shut), happy 0..1
      function boatFace(open, blink, happy) {
        var k = Math.max(1 - open, blink), sd, ex, ey = 0.232;
        ctx.lineCap = 'round';
        for (sd = -1; sd <= 1; sd += 2) {
          ex = sd * 0.13;
          ctx.fillStyle = 'rgba(255,110,160,.5)';
          ctx.beginPath(); ctx.ellipse(sd * 0.245, 0.29, 0.055, 0.028, 0, 0, TAU); ctx.fill();
          if (happy > 0.5) {
            ctx.strokeStyle = '#2B2156'; ctx.lineWidth = 0.022;
            ctx.beginPath(); ctx.arc(ex, ey + 0.025, 0.042, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
          } else if (k > 0.8) {
            ctx.strokeStyle = '#2B2156'; ctx.lineWidth = 0.018;
            ctx.beginPath(); ctx.arc(ex, ey - 0.015, 0.04, Math.PI * 0.18, Math.PI * 0.82); ctx.stroke();
          } else {
            var ry = 0.062 * (1 - k);
            var eg = ctx.createLinearGradient(0, ey - ry, 0, ey + ry);
            eg.addColorStop(0, '#1E1640'); eg.addColorStop(1, '#4B3C94');
            ctx.fillStyle = eg; ctx.beginPath(); ctx.ellipse(ex, ey, 0.047, ry, 0, 0, TAU); ctx.fill();
            var f = ry / 0.062;
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath(); ctx.ellipse(ex - 0.015, ey - 0.022 * f, 0.019, 0.019 * f, 0, 0, TAU); ctx.fill();
            ctx.beginPath(); ctx.ellipse(ex + 0.016, ey + 0.02 * f, 0.009, 0.009 * f, 0, 0, TAU); ctx.fill();
          }
        }
        if (happy > 0.5) {
          ctx.beginPath(); ctx.moveTo(-0.04, 0.265); ctx.quadraticCurveTo(0, 0.335, 0.04, 0.265); ctx.closePath();
          ctx.fillStyle = '#D23F72'; ctx.fill(); ctx.strokeStyle = '#2B2156'; ctx.lineWidth = 0.014; ctx.stroke();
        } else {
          ctx.strokeStyle = '#2B2156'; ctx.lineWidth = 0.016;
          ctx.beginPath(); ctx.arc(0, 0.252, 0.032, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke();
        }
      }
      // a finished boat (boat units), optional mast + pennant / heart
      function drawBoat(PC, mast, heart, t, fo, fb, fh) {
        if (mast > 0) {
          var mt = -0.47 - 0.34 * easeOut(mast);
          ctx.strokeStyle = INK; ctx.lineWidth = 0.036; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(0, -0.4); ctx.lineTo(0, mt); ctx.stroke();
          ctx.strokeStyle = '#D79A5E'; ctx.lineWidth = 0.018; ctx.stroke();
        }
        drawBoatShape(PC);
        if (fo > 0) boatFace(fo, fb, fh);
        if (mast <= 0) return;
        if (heart < 1) {          // the little pennant, fluttering
          var pw = 0.24 * clamp01(mast * 1.6 - 0.5) * (1 - heart), wv = Math.sin(t * 0.02) * 0.025;
          if (pw > 0.01) {
            ctx.beginPath(); ctx.moveTo(0, mt); ctx.quadraticCurveTo(pw * 0.5, mt + 0.01 + wv, pw, mt + 0.055); ctx.quadraticCurveTo(pw * 0.5, mt + 0.11 - wv, 0, mt + 0.11); ctx.closePath();
            ctx.fillStyle = heartCol; ctx.fill(); ctx.lineWidth = 0.012; ctx.strokeStyle = INK; ctx.stroke();
          }
        }
        if (heart > 0) {
          var hr = 0.15 * easeOutBack(clamp01(heart)) * (1 + 0.06 * Math.sin(t * 0.009)), hx = 0.17, hy = mt + 0.075;
          ctx.globalCompositeOperation = 'lighter';
          glowDot(sprPink, hx, hy, hr * 4.4, 0.8 * clamp01(heart * 2));
          ctx.globalCompositeOperation = 'source-over';
          ctx.strokeStyle = INK; ctx.lineWidth = 0.014; ctx.beginPath(); ctx.moveTo(0, mt + 0.02); ctx.lineTo(hx - hr * 0.55, hy - hr * 0.25); ctx.stroke();
          heartPath(ctx, hx, hy, hr);
          var hg = ctx.createRadialGradient(hx - hr * 0.3, hy - hr * 0.35, hr * 0.05, hx, hy, hr * 1.2);
          hg.addColorStop(0, '#FFFFFF'); hg.addColorStop(0.35, heartHi); hg.addColorStop(1, heartCol);
          ctx.fillStyle = hg; ctx.fill();
          ctx.lineWidth = 0.014; ctx.strokeStyle = mixHex(heartCol, '#5A1030', 0.5); ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.ellipse(hx - hr * 0.35, hy - hr * 0.35, hr * 0.22, hr * 0.12, -0.6, 0, TAU); ctx.fill();
        }
      }

      // ─── motion ───
      var PB = { x: 0, y: 0, rot: 0, sc: 1, flat: 1, sx: 1, c: 0 };
      function paperPose(t) {       // the sheet while it drifts down, folds and twirls (x,y = its visual centre)
        var p = prog(t, T.drift), e = easeInOut(p), s = Lx.s, m = prog(t, T.m);
        PB.x = lerp(Lx.sx0, Lx.lx, e) + Math.sin(t * 0.0032) * 0.12 * s * (1 - e);
        PB.y = lerp(Lx.sy0, Lx.wy - (WL - C_BOAT) * s, e) + Math.sin(t * 0.005) * 0.03 * s * (1 - e) - 0.14 * s * Math.sin(Math.PI * m);
        var calm = clamp01(1 - (t - ms(T.f1[0]) + 140) / 140);
        PB.rot = Math.sin(t * 0.0041) * 0.32 * calm + Math.sin(t * 0.003) * 0.04 * (1 - p);
        PB.flat = 1 - 0.3 * calm * (0.5 + 0.5 * Math.sin(t * 0.0062));
        PB.sc = 1 + 0.1 * Math.sin(Math.PI * m);
        PB.sx = m < 0.5 ? Math.max(0.002, Math.cos(Math.PI * m)) : Math.max(0.002, easeOutBack(clamp01((m - 0.5) * 2)));
        PB.c = m < 0.5 ? lerp(0, 0.25, smooth(prog(t, T.f1))) - (0.25 - BRIM / 2) * smooth(prog(t, T.f3)) : C_BOAT;
        return PB;
      }
      function boatX(t) { return lerp(Lx.lx, Lx.tx, easeInOut(prog(t, T.sail))); }
      function faceState(t) {
        var open = clamp01((t - MID) / 160);
        var bq = (t - ms(T.blink)) / 170, blink = bq > 0 && bq < 1 ? Math.sin(Math.PI * bq) : 0;
        var hp = t > ms(T.happy[0]) && t < ms(T.happy[1]) ? 1 : 0;
        FS.o = open; FS.b = blink; FS.h = hp;
        return FS;
      }
      var FS = { o: 0, b: 0, h: 0 };
      function lanternLitAt(L) {
        if (L.star) return ms(T.stars[L.k]) + 280;
        var a = LAND + 60, sl = T.sail, s = Lx.s;
        if (L.x <= Lx.lx + 0.1 * s) return a + Math.max(0, (Lx.lx - L.x) / s) * 120;
        if (L.x <= Lx.tx + 0.1 * s) {            // the moment the bow passes it
          var f = clamp01((L.x - 0.1 * s - Lx.lx) / Math.max(1, Lx.tx - Lx.lx)), lo = 0, hi = 1;
          for (var k = 0; k < 14; k++) { var mid = (lo + hi) / 2; if (easeInOut(mid) < f) lo = mid; else hi = mid; }
          return ms(sl[0]) + (sl[1] - sl[0]) * dur * lo;
        }
        return ms(sl[1]) + (L.x - Lx.tx) / s * 140;
      }
      function riseAt(L) { return ms(T.rise) + L.ro * 55; }

      function drawLantern(L, t, lit, alpha) {
        var lw = L.sc * 2.2, lh = lw * 0.75, x = L.x + Math.sin(t * 0.0009 + L.ph) * 0.02 * Lx.s, y = L.y + Math.sin(t * 0.003 + L.ph) * 0.01 * Lx.s;
        if (alpha <= 0) return;
        var flick = 0.82 + 0.18 * Math.sin(t * 0.017 + L.ph * 3);
        if (lit > 0) {
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = 0.5 * lit * flick * alpha;
          ctx.drawImage(sprWarm, x - lw * 0.28, y - lh * 0.05, lw * 0.56, lw * 1.2);     // its light on the water
          ctx.globalAlpha = 1;
          glowDot(sprWarm, x, y - lh * 0.4, lw * 0.75, 0.55 * lit * flick * alpha);
          ctx.globalCompositeOperation = 'source-over';
        }
        ctx.globalAlpha = alpha * (1 - lit);
        if (lit < 1) ctx.drawImage(lotusDark, x - lw / 2, y - lh * 0.75, lw, lh);
        ctx.globalAlpha = alpha * lit;
        if (lit > 0) ctx.drawImage(lotusLit, x - lw / 2, y - lh * 0.75, lw, lh);
        ctx.globalAlpha = 1;
        if (lit > 0) {
          ctx.globalCompositeOperation = 'lighter';
          glowDot(sprWarm, x, y - lh * 0.4, lw * 0.2, 0.9 * lit * flick * alpha);
          ctx.globalCompositeOperation = 'source-over';
        }
      }

      // ─── frame ───
      var raf = 0, killed = false, t0 = performance.now();
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280);
        cv.style.opacity = Math.min(clamp01(t / 220), gFade).toFixed(3);
        ctx.clearRect(0, 0, W, H);
        var s = Lx.s, i, k;

        // 1. sky, moon, banks, river (pre-rendered) + twinkling stars
        ctx.drawImage(bg, 0, 0, W, H);
        var skyB = Lx.hz - 0.3 * s;
        for (i = 0; i < twk.length; i++) {
          var S = twk[i], sx = S.x * W, sy = S.y * skyB, dmx = sx - Lx.mx, dmy = sy - Lx.my;
          if (dmx * dmx + dmy * dmy < Lx.mr * Lx.mr * 3) continue;
          var kk = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t / 1000 * S.rate + S.tw));
          ctx.fillStyle = hexA(S.col, 0.8 * kk);
          sparkPath(ctx, sx, sy, S.size * 2.3 * unit + 0.6); ctx.fill();
        }
        // 2. the river shimmering: moon path, star glints, slow wave lines
        ctx.globalCompositeOperation = 'lighter';
        var wH = Lx.nb - Lx.hz;
        for (i = 0; i < 34; i++) {
          var gq = (i + 0.5 * Math.sin(i * 3.7)) / 33, gy = Lx.hz + 3 + clamp01(gq) * (wH - 6);
          var gw = (0.15 + 0.6 * gq) * Lx.mr * (0.4 + 0.8 * Math.abs(Math.sin(i * 7.3 + t * 0.0021)));
          var gx = Lx.mx + Math.sin(i * 12.9 + t * 0.0011) * Lx.mr * (0.2 + 0.7 * gq);
          ctx.fillStyle = hexA('#FFF3D6', (0.06 + 0.45 * Math.pow(Math.abs(Math.sin(t * 0.0035 + i * 2.3)), 5)) * (1 - gq * 0.4));
          ctx.beginPath(); ctx.ellipse(gx, gy, gw, Math.max(0.7, (0.8 + 1.4 * gq) * unit), 0, 0, TAU); ctx.fill();
        }
        for (i = 0; i < glints.length; i++) {
          var G = glints[i], gx2 = ((G.x + t * 0.000012 * (0.5 + G.d)) % 1) * W, gy2 = Lx.hz + 4 + G.d * (wH - 8);
          var ga = Math.pow(0.5 + 0.5 * Math.sin(t / 1000 * G.rate + G.tw), 3);
          ctx.fillStyle = hexA(G.col, 0.75 * ga);
          sparkPath(ctx, gx2, gy2, (1.2 + 2.6 * G.d) * G.w * unit + 0.5); ctx.fill();
          ctx.fillRect(gx2 - (3 + 6 * G.d) * unit, gy2 - 0.4, (6 + 12 * G.d) * unit, 0.8);
        }
        ctx.globalCompositeOperation = 'source-over';
        ctx.lineWidth = Math.max(1, 1.2 * unit);
        for (i = 0; i < 8; i++) {
          var wq = (i + 0.5) / 8, wy = Lx.hz + Math.pow(wq, 1.3) * wH;
          ctx.strokeStyle = hexA(glow, 0.06 + 0.07 * wq);
          ctx.beginPath();
          for (k = 0; k < 5; k++) {
            var wx = ((k / 5 + i * 0.37 + t * 0.00002 * (i % 2 ? 1 : -1)) % 1 + 1) % 1 * W * 1.2 - W * 0.1, wl = (0.04 + 0.05 * wq) * W;
            ctx.moveTo(wx, wy); ctx.quadraticCurveTo(wx + wl / 2, wy - 2 * unit * (1 + wq), wx + wl, wy);
          }
          ctx.stroke();
        }

        // 3. lanterns behind the boat's lane
        lanternsPass(t, false);

        // 4. super: the lanterns' light rising as hearts (behind the boats, so no face is ever covered), then the little fleet
        if (isSuper) risingHearts(t);
        if (isSuper) for (i = fleet.length - 1; i >= 0; i--) drawFleetBoat(fleet[i], t);

        // 5. the paper: drifting + folding + twirling, then the boat on the water
        var landed = t >= LAND;
        if (!landed) {
          var P = paperPose(t), m = prog(t, T.m);
          ctx.save(); ctx.translate(P.x, P.y); ctx.rotate(P.rot); ctx.scale(s * P.sc * P.sx, s * P.sc * P.flat); ctx.translate(0, -P.c);
          if (m < 0.5) drawSheet(prog(t, T.f1), prog(t, T.f2), prog(t, T.f3), PC_MAIN);
          else { var fs0 = faceState(t); drawBoat(PC_MAIN, 0, 0, t, fs0.o, fs0.b, 0); }
          creaseSparks(t);
          ctx.restore();
        } else drawMainBoat(t);
        boatPop(t);

        // 6. lanterns in front, super extras
        lanternsPass(t, true);
        if (isSuper) shootingStars(t);

        // 7. foreground reeds + fireflies
        var rz = Lx.rz;
        ctx.save(); ctx.translate(-0.06 * rz, H + 0.03 * rz); ctx.rotate(0.03 * Math.sin(t * 0.0013));
        ctx.drawImage(reedSpr, -0.25 * rz, -rz, rz, rz); ctx.restore();
        ctx.save(); ctx.translate(W + 0.06 * rz, H + 0.03 * rz); ctx.scale(-1, 1); ctx.rotate(0.03 * Math.sin(t * 0.0012 + 1.4));
        ctx.drawImage(reedSpr, -0.25 * rz, -rz * 0.88, rz * 0.88, rz * 0.88); ctx.restore();
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < flies.length; i++) {
          var Fl = flies[i];
          var flx = Fl.x * W + Math.sin(t * 0.0007 * Fl.sp + Fl.ph) * 0.05 * W;
          var fly = (Fl.near ? Lx.nb - 0.1 * s : Lx.hz - 0.05 * s) + Fl.y * s * 0.5 + Math.sin(t * 0.0013 * Fl.sp + Fl.ph * 1.7) * 0.06 * s;
          var fa2 = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * 0.0045 * Fl.sp + Fl.ph * 3), 2);
          glowDot(sprWarm, flx, fly, (10 * Fl.r) * unit + 4, 0.7 * fa2);
          ctx.fillStyle = hexA('#FFFBD8', fa2); ctx.beginPath(); ctx.arc(flx, fly, 1.5 * unit + 0.6, 0, TAU); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';

        // 8. praise + points
        var tp = clamp01((t - TXT_AT) / 320);
        txt.style.transform = 'translate(-50%,-50%) scale(' + (tp > 0 ? easeOutBack(tp) * (1 + 0.03 * Math.sin(t * 0.004)) : 0) + ')';
        txt.style.opacity = String(Math.min(tp * 2, 1) * gFade);
        if (ptsEl) {
          var pq2 = clamp01((t - TXT_AT - 280) / 300);
          ptsEl.style.transform = 'translate(-50%,-50%) scale(' + (pq2 > 0 ? easeOutBack(pq2) : 0) + ')';
          ptsEl.style.opacity = String(Math.min(pq2 * 2, 1) * gFade);
        }
        if (t < dur) raf = requestAnimationFrame(frame);
        else ctx.clearRect(0, 0, W, H);
      }

      function lanternsPass(t, front) {
        for (var j = 0; j < lanterns.length; j++) {
          var L = lanterns[j];
          if ((L.d > Lx.bd) !== front) continue;
          var at = lanternLitAt(L), q = (t - at) / 320, lit = clamp01(q), app = 1;
          if (L.star) { app = clamp01((t - at + 40) / 320); lit = app > 0 ? 1 : 0; }
          if (app <= 0) continue;
          if (isSuper) { var rq = (t - riseAt(L)) / 380; if (rq > 0) lit *= 1 - 0.72 * clamp01(rq); }
          if (L.star && app < 1) {
            var sc0 = easeOutBack(app);
            ctx.save(); ctx.translate(L.x, L.y); ctx.scale(sc0, sc0); ctx.translate(-L.x, -L.y);
            drawLantern(L, t, lit, 1); ctx.restore();
          } else drawLantern(L, t, lit, 1);
          var pop = !L.star && q > 0 && q < 1 ? Math.sin(q * Math.PI) : 0;
          if (pop > 0) {
            ctx.globalCompositeOperation = 'lighter';
            glowDot(sprWarm, L.x, L.y - L.sc * 0.7, L.sc * (1 + 1.6 * pop), 0.65 * pop);
            for (var k = 0; k < 5; k++) {
              var a = -Math.PI / 2 + (k - 2) * 0.55, d = L.sc * (0.6 + 1.2 * q);
              ctx.fillStyle = hexA(k % 2 ? accent : '#FFFFFF', pop);
              sparkPath(ctx, L.x + Math.cos(a) * d, L.y - L.sc * 0.7 + Math.sin(a) * d, L.sc * 0.14 * pop); ctx.fill();
            }
            ctx.globalCompositeOperation = 'source-over';
          }
        }
      }
      function drawMainBoat(t) {
        var s = Lx.s, k, bx = boatX(t), sinceL = (t - LAND) / 1000;
        var bob = Math.sin(t * 0.0035) * 0.012 * s + 0.05 * s * Math.exp(-6 * sinceL) * Math.sin(sinceL * 22);
        var brot = Math.sin(t * 0.0029 + 0.6) * 0.035 + 0.1 * Math.exp(-5 * sinceL) * Math.sin(sinceL * 16) - 0.05 * Math.sin(Math.PI * prog(t, T.sail));
        var mast = prog(t, T.mast), heart = prog(t, T.heart), fs = faceState(t);
        // wake: a glittering V trailing from the stern
        ctx.globalCompositeOperation = 'lighter';
        for (k = 1; k <= 26; k++) {
          var age = k * 38, ta = t - age;
          if (ta < LAND) break;
          var px = boatX(ta) - 0.5 * s, spread = age * 0.00028 * s, fa = (1 - k / 27);
          for (var sd = -1; sd <= 1; sd += 2) {
            var wy2 = Lx.wy + 0.02 * s + sd * spread * (sd > 0 ? 0.5 : 0.25), wx2 = px - age * 0.00012 * s;
            var tw = 0.5 + 0.5 * Math.sin(t * 0.02 + k * 1.7 + sd);
            ctx.fillStyle = hexA(k % 3 === 0 ? accent : k % 3 === 1 ? '#FFFFFF' : glow, 0.85 * fa * tw);
            sparkPath(ctx, wx2, wy2, (0.012 + 0.02 * tw) * s * (0.6 + 0.4 * fa)); ctx.fill();
          }
          if (k % 2 === 0) glowDot(sprCool, px, Lx.wy + 0.02 * s, 0.07 * s, 0.25 * fa);
        }
        ctx.globalCompositeOperation = 'source-over';
        // reflection (mirrored, squashed, faint)
        ctx.save();
        ctx.beginPath(); ctx.rect(0, Lx.wy, W, H - Lx.wy); ctx.clip();
        ctx.globalAlpha = baseA = 0.26;
        ctx.translate(bx, Lx.wy + bob * 0.5); ctx.scale(s, -s * 0.7); ctx.rotate(-brot); ctx.translate(0, -WL);
        drawBoat(PC_MAIN, mast, heart, t, 0, 0, 0);
        ctx.restore();
        ctx.globalAlpha = baseA = 1;
        // landing ripples
        for (k = 0; k < 3; k++) {
          var rq = (t - LAND - k * 170) / 1100;
          if (rq <= 0 || rq >= 1) continue;
          ctx.strokeStyle = hexA(k % 2 ? '#FFFFFF' : glow, 0.65 * Math.pow(1 - rq, 1.5)); ctx.lineWidth = Math.max(1, (2.4 - 1.4 * rq) * unit);
          ctx.beginPath(); ctx.ellipse(Lx.lx + (bx - Lx.lx) * 0.3, Lx.wy + 0.02 * s, s * (0.55 + 0.9 * easeOut(rq)), s * (0.08 + 0.13 * easeOut(rq)), 0, 0, TAU); ctx.stroke();
        }
        // the boat
        ctx.save(); ctx.translate(bx, Lx.wy + bob); ctx.rotate(brot); ctx.scale(s, s); ctx.translate(0, -WL);
        drawBoat(PC_MAIN, mast, heart, t, fs.o, fs.b, fs.h);
        ctx.restore();
        // the pennant turning into a heart: a little puff of sparkles + tiny hearts
        var hq = (t - ms(T.heart[0])) / 620;
        if (hq > 0 && hq < 1) {
          var hx = bx + (0.17 * Math.cos(brot) + 0.75 * Math.sin(brot)) * s, hy = Lx.wy + bob - (WL + 0.735) * s;
          ctx.globalCompositeOperation = 'lighter';
          glowDot(sprPink, hx, hy, s * (0.2 + 0.5 * easeOut(hq)), 0.8 * (1 - hq));
          ctx.globalCompositeOperation = 'source-over';
          for (k = 0; k < 8; k++) {
            var ha = k / 8 * TAU + 0.4, hd = s * (0.12 + 0.3 * easeOut(hq)), hxx = hx + Math.cos(ha) * hd, hyy = hy + Math.sin(ha) * hd * 0.8 - 0.06 * s * hq;
            ctx.globalAlpha = 1 - hq * hq;
            if (k % 2) { heartPath(ctx, hxx, hyy, s * 0.035 * (1 - 0.4 * hq)); ctx.fillStyle = k % 4 === 1 ? heartCol : heartHi; ctx.fill(); }
            else { sparkPath(ctx, hxx, hyy, s * 0.04 * (1 - 0.5 * hq)); ctx.fillStyle = k % 4 ? accent : '#FFFFFF'; ctx.fill(); }
          }
          ctx.globalAlpha = 1;
        }
        // waterline glint + splash droplets
        ctx.strokeStyle = 'rgba(230,240,255,.5)'; ctx.lineWidth = Math.max(1, 1.5 * unit);
        ctx.beginPath(); ctx.ellipse(bx, Lx.wy + 0.012 * s + bob, 0.5 * s, 0.045 * s, 0, 0.15, Math.PI - 0.15); ctx.stroke();
        if (sinceL < 0.7) {
          for (k = 0; k < drops.length; k++) {
            var D = drops[k], dxp = Lx.lx + Math.cos(D.a) * D.v * 1.3 * s * sinceL, dyp = Lx.wy - (Math.sin(-D.a) * D.v * 1.5 * sinceL - 3.2 * sinceL * sinceL) * s;
            if (dyp > Lx.wy + 0.02 * s) continue;
            ctx.fillStyle = 'rgba(220,235,255,' + (0.85 * (1 - sinceL / 0.7)).toFixed(3) + ')';
            ctx.beginPath(); ctx.arc(dxp, dyp, D.r * s, 0, TAU); ctx.fill();
          }
        }
      }
      function drawFleetBoat(F, t) {
        var s = Lx.s, P = Lx.fl[F.i], side = P[0] < 0 ? -1 : 1, rng = F.i < 2 ? T.fin : T.fout;
        var q = prog(t, rng);
        if (q <= 0) return;
        var e = easeOut(q), fs = s * P[2];
        var x = lerp(side < 0 ? -0.7 * fs : W + 0.7 * fs, Lx.cx + P[0], e), y = Lx.wy + P[1] * s + Math.sin(t * 0.0035 + F.ph) * 0.01 * s;
        var rot = Math.sin(t * 0.003 + F.ph) * 0.04 - side * 0.06 * Math.sin(Math.PI * q);
        // wake sparkles behind it
        ctx.globalCompositeOperation = 'lighter';
        for (var k = 1; k < 9; k++) {
          var tw = 0.5 + 0.5 * Math.sin(t * 0.02 + k * 2 + F.ph);
          ctx.fillStyle = hexA(k % 2 ? '#FFFFFF' : glow, 0.7 * (1 - k / 9) * tw * (1 - 0.6 * e));
          sparkPath(ctx, x - side * (0.5 + k * 0.11) * fs, y + 0.02 * fs + (k % 2 ? 1 : -1) * k * 0.014 * fs, 0.035 * fs * tw); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
        ctx.save(); ctx.beginPath(); ctx.rect(0, y, W, H - y); ctx.clip();
        ctx.globalAlpha = 0.24; ctx.translate(x, y); ctx.scale(fs, -fs * 0.7); ctx.rotate(-rot); ctx.translate(0, -WL);
        drawBoatShape(F.pc); ctx.restore(); ctx.globalAlpha = 1;
        ctx.strokeStyle = 'rgba(230,240,255,.4)'; ctx.lineWidth = Math.max(1, unit);
        ctx.beginPath(); ctx.ellipse(x, y + 0.012 * fs, 0.5 * fs, 0.045 * fs, 0, 0.15, Math.PI - 0.15); ctx.stroke();
        var bq = (t - dur * F.blinkAt) / 170, blink = bq > 0 && bq < 1 ? Math.sin(Math.PI * bq) : 0;
        var happy = t > ms(T.happy[0]) + F.i * 60 && t < ms(T.happy[1]) + F.i * 60 ? 1 : 0;
        ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(fs, fs); ctx.translate(0, -WL);
        drawBoatShape(F.pc); boatFace(1, blink, happy);
        ctx.restore();
      }
      function creaseSparks(t) {        // in sheet units (inside the paper's transform): a sparkle runs along each fresh crease
        var list = [[T.f1, -0.5, 0, 0.5, 0], [T.f2, -0.5, BRIM, 0, 0], [T.f2, 0, 0, 0.5, BRIM], [T.f3, -0.5, BRIM, 0.5, BRIM]];
        ctx.globalCompositeOperation = 'lighter';
        for (var i = 0; i < list.length; i++) {
          var q = (t - ms(list[i][0][1]) + 60) / 280;
          if (q <= 0 || q >= 1) continue;
          var L = list[i];
          for (var k = 0; k < 6; k++) {
            var u = k / 5, tw = Math.sin(Math.PI * clamp01(q * 1.7 - u * 0.7));
            if (tw <= 0) continue;
            ctx.fillStyle = hexA(k % 2 ? accent : '#FFFFFF', tw);
            sparkPath(ctx, lerp(L[1], L[3], u), lerp(L[2], L[4], u), 0.05 * tw); ctx.fill();
          }
        }
        ctx.globalCompositeOperation = 'source-over';
      }
      function boatPop(t) {             // the sparkly "poof" when the hat twirls into a boat
        var q = (t - MID) / 650;
        if (q <= 0 || q >= 1) return;
        var s = Lx.s, P = paperPose(Math.min(t, LAND - 1)), x = P.x, y = P.y;
        ctx.globalCompositeOperation = 'lighter';
        glowDot(sprWarm, x, y, s * (0.5 + 0.9 * easeOut(q)), 0.75 * Math.pow(1 - q, 2));
        for (var k = 0; k < 12; k++) {
          var a = k / 12 * TAU + 0.3, d = s * (0.3 + 0.6 * easeOut(q));
          ctx.fillStyle = hexA(k % 3 === 0 ? accent : k % 3 === 1 ? '#FFFFFF' : glow, 1 - q);
          if (k % 2) { sparkPath(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.75, s * 0.055 * (1 - 0.5 * q)); ctx.fill(); }
          else { starPath(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.75, s * 0.045 * (1 - 0.4 * q), q * 3, 0.5, 0.2); ctx.fill(); }
        }
        ctx.globalCompositeOperation = 'source-over';
      }
      function shootingStars(t) {
        var s = Lx.s;
        for (var j = 0; j < lanterns.length; j++) {
          var L = lanterns[j];
          if (!L.star) continue;
          var t0s = ms(T.stars[L.k]), q = (t - t0s) / 280;
          if (q <= 0 || q >= 2) continue;
          var sx = L.x + (L.k % 2 ? -1 : 1) * 1.1 * s, sy = Lx.top + 0.1 * s, ex = L.x, ey = L.y - 0.1 * s;
          if (q < 1) {
            var qe = q * q, tq = Math.max(0, q - 0.4), tqe = tq * tq;
            var hx = lerp(sx, ex, qe), hy = lerp(sy, ey, qe), tx = lerp(sx, ex, tqe), ty = lerp(sy, ey, tqe);
            var g = ctx.createLinearGradient(tx, ty, hx, hy);
            g.addColorStop(0, hexA(glow, 0)); g.addColorStop(0.7, hexA(mixHex(glow, '#FFFFFF', 0.5), 0.6)); g.addColorStop(1, 'rgba(255,255,255,1)');
            ctx.strokeStyle = g; ctx.lineCap = 'round';
            ctx.lineWidth = Math.max(2, 0.045 * s); ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(hx, hy); ctx.stroke();
            ctx.globalCompositeOperation = 'lighter';
            glowDot(sprWarm, hx, hy, 0.22 * s, 1);
            for (var k = 1; k <= 4; k++) {
              var u = clamp01(q - k * 0.07), ux = lerp(sx, ex, u * u), uy = lerp(sy, ey, u * u), tw = 0.5 + 0.5 * Math.sin(t * 0.03 + k);
              ctx.fillStyle = hexA(k % 2 ? accent : '#FFFFFF', 0.9 * tw);
              sparkPath(ctx, ux + Math.sin(k * 2.3) * 0.04 * s, uy + Math.cos(k * 1.7) * 0.04 * s, 0.035 * s * tw); ctx.fill();
            }
            ctx.globalCompositeOperation = 'source-over';
            starPath(ctx, hx, hy, 0.07 * s, q * 7, 0.5, 0.2); ctx.fillStyle = '#FFF6C8'; ctx.fill();
          } else {                        // plop!
            var sq = q - 1;
            ctx.strokeStyle = hexA('#FFFFFF', 0.75 * (1 - sq)); ctx.lineWidth = Math.max(1, 2 * unit);
            ctx.beginPath(); ctx.ellipse(L.x, L.y, L.sc * (0.9 + 2.4 * easeOut(sq)), L.sc * (0.16 + 0.42 * easeOut(sq)), 0, 0, TAU); ctx.stroke();
            ctx.globalCompositeOperation = 'lighter';
            glowDot(sprWarm, L.x, L.y - 0.1 * s, L.sc * (1.2 + 2 * sq), 0.85 * (1 - sq));
            ctx.globalCompositeOperation = 'source-over';
          }
        }
      }
      function risingHearts(t) {
        var s = Lx.s;
        for (var i = 0; i < lanterns.length; i++) {
          var L = lanterns[i], q = (t - riseAt(L)) / 1000;
          if (q <= 0) continue;
          var y0 = L.y - L.sc * 0.75, y = lerp(y0, L.endY, easeOut(q / 1.05)), x = L.x + Math.sin(q * 3.2 + L.ph) * 0.07 * s * clamp01(q * 2);
          var r = L.hr * (0.35 + 0.65 * easeOutBack(clamp01(q / 0.4))), al = clamp01(q / 0.12);
          ctx.globalCompositeOperation = 'lighter';
          glowDot(sprPink, x, y, r * 2.3, 0.75 * al);
          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = al;
          heartPath(ctx, x, y, r);
          var hg = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.05, x, y, r * 1.2);
          hg.addColorStop(0, '#FFFFFF'); hg.addColorStop(0.35, i % 2 ? heartHi : mixHex(heartHi, accent, 0.35)); hg.addColorStop(1, i % 2 ? heartCol : mixHex(heartCol, accent, 0.3));
          ctx.fillStyle = hg; ctx.fill();
          ctx.lineWidth = Math.max(1, r * 0.08); ctx.strokeStyle = hexA('#FFFFFF', 0.7); ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.ellipse(x - r * 0.35, y - r * 0.35, r * 0.22, r * 0.12, -0.6, 0, TAU); ctx.fill();
          ctx.globalAlpha = 1;
          ctx.globalCompositeOperation = 'lighter';
          for (var k = 1; k <= 3; k++) {         // a few sparkles trailing below
            var tw = 0.5 + 0.5 * Math.sin(t * 0.02 + k + i);
            ctx.fillStyle = hexA(k % 2 ? accent : '#FFFFFF', al * tw * 0.8 * clamp01(1.4 - q));
            sparkPath(ctx, x + Math.sin(q * 5 + k) * r * 0.5, y + r * (0.9 + k * 0.55), r * 0.25 * tw); ctx.fill();
          }
          ctx.globalCompositeOperation = 'source-over';
        }
      }

      raf = requestAnimationFrame(frame);

      return function cleanup() {
        killed = true;
        cancelAnimationFrame(raf);
        window.removeEventListener('resize', fit);
        if (cv.parentNode) cv.parentNode.removeChild(cv);
        if (txt.parentNode) txt.parentNode.removeChild(txt);
        if (ptsEl && ptsEl.parentNode) ptsEl.parentNode.removeChild(ptsEl);
        bg.width = bg.height = 0; reedSpr.width = reedSpr.height = 0;
        lotusLit = lotusDark = null; sprWarm = sprPink = sprCool = null;
      };
    }
  });
})();
