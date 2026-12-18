/* success-hamster-wheel.js — מסך הצלחה: אוֹגֵר בַּגַּלְגַּל 🐹
   פינה חמימה בלילה, על מצע נסורת רך. אוגרת זהובה ועגלגלה (בטן לבנה, אוזניים
   וכפות ורודות, עיניים גדולות ומבריקות, סומק ופפיון קטן על האוזן) רצה בגלגל
   — מהר, יותר מהר! הרגליים הופכות לטשטוש, קווי מהירות, והגלגל מסתחרר עד שהחישורים
   נמרחים. הגלגל מייצר חשמל: ניצוץ רץ לאורך החוט ומדליק שרשרת נורות צבעוניות
   אחת-אחת לרוחב המסך, עד מנורת כוכב גדולה שנדלקת בהבזק אור חמים. האוגרת קופצת
   מהגלגל, נוחתת ליד קערית גרעינים, מתיישבת, שולפת גרעין חמנייה ודוחפת אותו
   ללחי — הלחי מתנפחת בצורה קומית — והיא קורנת מאושר (עיניים צוחקות, ניצוצות
   ולבבות קטנים).
   בסופר: הנורות רצות בצבעי הקשת, אוגרת שנייה (אפרפרה-כסופה) קופצת לגלגל ומתחילה לרוץ,
   וגשם של גרעיני חמנייה ולבבות יורד מלמעלה.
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
  function elasticOut(x) { x = clamp01(x); return x >= 1 ? 1 : 1 - Math.exp(-6 * x) * Math.cos(x * TAU * 1.4); }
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
  // a sunflower seed: striped teardrop, pointy end up, length 2r
  function seedPath(ctx, x, y, r) {
    ctx.beginPath(); ctx.moveTo(x, y - r);
    ctx.bezierCurveTo(x + r * 0.55, y - r * 0.55, x + r * 0.62, y + r * 0.55, x, y + r);
    ctx.bezierCurveTo(x - r * 0.62, y + r * 0.55, x - r * 0.55, y - r * 0.55, x, y - r);
    ctx.closePath();
  }
  function drawSeed(ctx, x, y, r, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    seedPath(ctx, 0, 0, r);
    ctx.fillStyle = '#2E2A30'; ctx.fill();
    ctx.lineWidth = r * 0.12; ctx.strokeStyle = '#141216'; ctx.stroke();
    ctx.strokeStyle = 'rgba(245,240,230,.85)'; ctx.lineWidth = r * 0.13; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.8); ctx.quadraticCurveTo(r * 0.06, 0, 0, r * 0.85);
    ctx.moveTo(-r * 0.3, -r * 0.45); ctx.quadraticCurveTo(-r * 0.36, r * 0.1, -r * 0.24, r * 0.62);
    ctx.moveTo(r * 0.3, -r * 0.45); ctx.quadraticCurveTo(r * 0.36, r * 0.1, r * 0.24, r * 0.62);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(-r * 0.2, -r * 0.3, r * 0.1, r * 0.25, 0.2, 0, TAU); ctx.fill();
    ctx.restore();
  }

  // ─── fur colourways ───
  var GOLDIE = { fur: '#F4B45C', furHi: '#FFDDA2', furSh: '#D98A3A', belly: '#FFF8EE', line: '#6B3B17', pink: '#FFA3B8',
                 pinkSh: '#E57690', earIn: '#FFB6C6', eye: '#1D110B', blush: 'rgba(255,105,135,.55)', far: '#D99A4C' };
  var SILVER = { fur: '#D2CBE0', furHi: '#F6F2FC', furSh: '#9F96B6', belly: '#FFFFFF', line: '#45395A', pink: '#FFA9BE',
                pinkSh: '#E37A96', earIn: '#FFBBCB', eye: '#1A1420', blush: 'rgba(255,110,150,.6)', far: '#ABA2C2' };

  window.SUCCESS.styles.push({
    name: 'hamster-wheel',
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
      var bowCol = mixHex('#FF5FA2', primary, 0.35);
      var wheelCol = mixHex(primary, '#FFFFFF', 0.28), wheelDark = mixHex(primary, '#241433', 0.45);

      // ─── timeline (fractions of dur) ───
      var T = isSuper
        ? { run: 0.26, pulse: [0.05, 0.24], lamp: 0.24, txt: 0.25, hop: [0.28, 0.335], reach: [0.345, 0.375], hold: [0.375, 0.395],
            stuff: [0.395, 0.45], puff: [0.42, 0.49], beam: 0.445, blink: 0.36,
            jump2: [0.5, 0.575], run2: 0.575, rainbow: 0.55, rain: [0.58, 0.84], cheer: 0.62 }
        : { run: 0.4, pulse: [0.09, 0.38], lamp: 0.38, txt: 0.39, hop: [0.44, 0.52], reach: [0.535, 0.58], hold: [0.58, 0.605],
            stuff: [0.605, 0.705], puff: [0.66, 0.76], beam: 0.7, blink: 0.56 };
      function ms(f) { return f * dur; }
      function prog(t, r) { return r ? clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)) : 0; }

      // ─── canvas, DPR-aware, re-fitted on resize ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var back = document.createElement('canvas');
      var W = 0, H = 0, unit = 1, DPR = 1;
      // scene units: s px; x from the centre, heights above the floor
      var Lx = { s: 50, sy: 50, cx: 0, gy: 0, top: 0 };
      var WHEEL = { x: -2.15, y: 1.9, R: 1.62, Ri: 1.38 }, SIT = { x: 0.6 }, DISH = { x: 1.72, r: 0.46 }, LAMP = { x: 2.85, y: 3.2, r: 0.56 };
      var HSC = 1.25;                                                     // one hamster unit, in scene units
      var HOOK = 4.72;                                                    // height of the garland's hooks
      var wire = { X: [], Y: [], C: [], len: 0 }, bulbs = [], anchors = [], lampTop = [0, 0];
      var BULB_COLS = [accent, mixHex(primary, '#FF7BAC', 0.4), glow, '#8CF2A6', mixHex('#FF8FB8', primary, 0.25), '#FFB05A', mixHex(glow, '#B98CFF', 0.5)];
      var RAINBOW = ['#FF5A5A', '#FF9F43', '#FFE34D', '#7CF07C', '#4DD9FF', '#5A8CFF', '#B57CFF', '#FF6FD8'];
      var BULB_ALL = isSuper ? BULB_COLS.concat(RAINBOW) : BULB_COLS;
      var BULB_BOX = [0.36, 0.42], bulbOff = [], bulbOn = [];   // sprite box (scene units), x centred, y from -0.02

      function buildBulbs() {
        var s = Lx.s, br = 0.125 * s, cy = 0.2 * s, bw = BULB_BOX[0] * s, bh = BULB_BOX[1] * s;
        for (var i = 0; i < BULB_ALL.length; i++) {
          for (var on = 0; on < 2; on++) {
            var arr = on ? bulbOn : bulbOff, c = arr[i] || (arr[i] = document.createElement('canvas'));
            c.width = Math.max(1, Math.ceil(bw * DPR)); c.height = Math.max(1, Math.ceil(bh * DPR));
            var g = c.getContext('2d'), col = BULB_ALL[i], off = mixHex(col, '#3A3450', 0.62);
            g.setTransform(DPR, 0, 0, DPR, bw / 2 * DPR, 0.02 * s * DPR);
            g.lineJoin = 'round';
            // socket
            g.fillStyle = '#1E3A28'; g.strokeStyle = '#0A140E'; g.lineWidth = Math.max(0.8, 0.018 * s);
            g.beginPath(); g.rect(-0.045 * s, 0.01 * s, 0.09 * s, 0.085 * s); g.fill(); g.stroke();
            // glass
            g.beginPath(); g.moveTo(-0.05 * s, 0.09 * s);
            g.bezierCurveTo(-br * 1.1, cy - br * 0.2, -br * 0.95, cy + br * 0.9, 0, cy + br * 1.25);
            g.bezierCurveTo(br * 0.95, cy + br * 0.9, br * 1.1, cy - br * 0.2, 0.05 * s, 0.09 * s); g.closePath();
            if (on) {
              var gr = g.createRadialGradient(0, cy + br * 0.2, br * 0.1, 0, cy + br * 0.2, br * 1.3);
              gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(0.45, col); gr.addColorStop(1, mixHex(col, '#000000', 0.15));
              g.fillStyle = gr;
            } else g.fillStyle = off;
            g.fill();
            g.strokeStyle = hexA(mixHex(col, '#000000', 0.55), 0.8); g.stroke();
            g.fillStyle = on ? 'rgba(255,255,255,.75)' : 'rgba(255,255,255,.35)';
            g.beginPath(); g.ellipse(-br * 0.38, cy + br * 0.05, br * 0.14, br * 0.3, 0.2, 0, TAU); g.fill();
          }
        }
      }

      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        var top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        var avail = H - top - 6;
        var s = Math.min(W / 7.5, avail / 5.65);
        var sy = Math.min(avail / 5.65, s * 1.5);                         // the garland may sit higher on tall screens
        var used = (HOOK + 0.45) * sy + 0.5 * s;
        Lx.s = s; Lx.sy = sy; Lx.top = top; Lx.cx = W / 2 + 0.22 * s;
        Lx.gy = top + (HOOK + 0.45) * sy + Math.max(0, avail - used) * 0.5;
      }
      function X(x) { return Lx.cx + x * Lx.s; }
      function Y(h) { return Lx.gy - h * Lx.s; }

      // the wire: from the wheel's hub up to the first hook, two swags of lights, then down to the star lamp
      function buildWire() {
        var s = Lx.s, sy = Lx.sy, gy = Lx.gy;
        var hookY = gy - HOOK * sy, sag = Math.min(0.5 * sy, 0.7 * s);
        anchors = [[X(-3.4), hookY + 0.04 * sy], [X(-0.2), hookY - 0.05 * sy], [X(3.2), hookY + 0.04 * sy]];
        var pts = [], i;
        var hx = X(WHEEL.x), hy = Y(WHEEL.y);
        // hub → first hook (a gentle curve that bows out to the left)
        for (i = 0; i <= 24; i++) {
          var u = i / 24, v = 1 - u;
          var c1x = hx - 0.5 * s, c1y = hy - 1.2 * s, c2x = anchors[0][0] - 0.15 * s, c2y = anchors[0][1] + 0.9 * s;
          pts.push([v * v * v * hx + 3 * v * v * u * c1x + 3 * v * u * u * c2x + u * u * u * anchors[0][0],
                    v * v * v * hy + 3 * v * v * u * c1y + 3 * v * u * u * c2y + u * u * u * anchors[0][1]]);
        }
        function swag(a, b) {
          for (var k = 1; k <= 40; k++) {
            var u = k / 40;
            pts.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u) + sag * 4 * u * (1 - u) * (1 - 0.08 * Math.sin(u * Math.PI * 2))]);
          }
        }
        swag(anchors[0], anchors[1]);
        swag(anchors[1], anchors[2]);
        lampTop = [X(LAMP.x), Y(LAMP.y + LAMP.r * 1.05)];
        for (i = 1; i <= 16; i++) {
          var q = i / 16;
          pts.push([lerp(anchors[2][0], lampTop[0], q) + Math.sin(q * Math.PI) * 0.12 * s, lerp(anchors[2][1], lampTop[1], q)]);
        }
        wire.X = []; wire.Y = []; wire.C = [0];
        for (i = 0; i < pts.length; i++) {
          wire.X.push(pts[i][0]); wire.Y.push(pts[i][1]);
          if (i) wire.C.push(wire.C[i - 1] + Math.sqrt((pts[i][0] - pts[i - 1][0]) * (pts[i][0] - pts[i - 1][0]) + (pts[i][1] - pts[i - 1][1]) * (pts[i][1] - pts[i - 1][1])));
        }
        wire.len = wire.C[wire.C.length - 1];
        // 7 bulbs on each swag, evenly by arc length
        bulbs = [];
        var startIdx = 24, segN = 40;
        for (var sw = 0; sw < 2; sw++) {
          for (var b = 0; b < 7; b++) {
            var idx = startIdx + sw * segN + Math.round((b + 0.5) / 7 * segN);
            bulbs.push({ x: wire.X[idx], y: wire.Y[idx], d: wire.C[idx], i: bulbs.length, ph: Math.random() * TAU });
          }
        }
      }
      function wireAt(d, o) {
        var C = wire.C, n = C.length, lo = 0, hi = n - 1;
        if (d <= 0) { o[0] = wire.X[0]; o[1] = wire.Y[0]; return o; }
        if (d >= wire.len) { o[0] = wire.X[n - 1]; o[1] = wire.Y[n - 1]; return o; }
        while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (C[mid] < d) lo = mid; else hi = mid; }
        var f = (d - C[lo]) / ((C[hi] - C[lo]) || 1);
        o[0] = lerp(wire.X[lo], wire.X[hi], f); o[1] = lerp(wire.Y[lo], wire.Y[hi], f);
        return o;
      }

      function buildLayers() {
        back.width = cv.width; back.height = cv.height;
        var b = back.getContext('2d'), s = Lx.s, gy = Lx.gy, i;
        b.setTransform(DPR, 0, 0, DPR, 0, 0);
        // a soft night-room glow behind the scene
        b.save(); b.translate(W / 2, gy - 2.2 * s); b.scale(Math.max(W * 0.62, 5 * s), Math.max(3.6 * s, (gy - Lx.top) * 0.9));
        var rg = b.createRadialGradient(0, 0, 0, 0, 0, 1);
        rg.addColorStop(0, hexA(mixHex(primary, '#2A1A48', 0.55), 0.35)); rg.addColorStop(0.6, hexA(mixHex(primary, '#1A1030', 0.7), 0.16)); rg.addColorStop(1, 'rgba(20,12,36,0)');
        b.fillStyle = rg; b.beginPath(); b.arc(0, 0, 1, 0, TAU); b.fill(); b.restore();
        // a few soft bokeh dots
        var bk = [[0.08, 0.35, 0.5], [0.93, 0.45, 0.42], [0.18, 0.72, 0.3], [0.82, 0.78, 0.36], [0.5, 0.42, 0.22], [0.65, 0.3, 0.28]];
        for (i = 0; i < bk.length; i++) {
          var bx = bk[i][0] * W, by = Lx.top + bk[i][1] * (gy - Lx.top), br = bk[i][2] * s;
          var bg = b.createRadialGradient(bx, by, 0, bx, by, br);
          bg.addColorStop(0, hexA(i % 2 ? glow : accent, 0.1)); bg.addColorStop(1, hexA(i % 2 ? glow : accent, 0));
          b.fillStyle = bg; b.beginPath(); b.arc(bx, by, br, 0, TAU); b.fill();
        }
        // floor of wood shavings
        function floorY(x) { return gy - 0.02 * s + Math.sin(x / s * 1.7) * 0.05 * s + Math.sin(x / s * 4.3 + 1) * 0.025 * s; }
        var fg = b.createLinearGradient(0, gy - 0.1 * s, 0, H);
        fg.addColorStop(0, '#C99A5E'); fg.addColorStop(0.25, '#9E6E3C'); fg.addColorStop(1, '#4A2E16');
        b.fillStyle = fg; b.beginPath(); b.moveTo(-5, H + 5);
        for (var x = -5; x <= W + 10; x += 6) b.lineTo(x, floorY(x));
        b.lineTo(W + 10, H + 5); b.closePath(); b.fill();
        b.strokeStyle = 'rgba(255,228,180,.55)'; b.lineWidth = Math.max(1, 0.025 * s); b.beginPath();
        for (x = -5; x <= W + 10; x += 6) { if (x === -5) b.moveTo(x, floorY(x)); else b.lineTo(x, floorY(x)); }
        b.stroke();
        // shavings: soft flakes and a few curls
        b.lineCap = 'round';
        for (i = 0; i < 170; i++) {
          var sx = Math.random() * W, depth = Math.pow(Math.random(), 1.5), sy2 = floorY(sx) + 0.03 * s + depth * (H - gy);
          var fa = 0.55 - depth * 0.35, sa = Math.random() * TAU, sl = (0.06 + Math.random() * 0.08) * s * (1 - depth * 0.3);
          if (i % 4 === 0) {
            b.strokeStyle = 'rgba(255,226,170,' + (fa * 0.8).toFixed(3) + ')'; b.lineWidth = Math.max(1, 0.022 * s);
            b.beginPath(); b.arc(sx, sy2, sl * 1.2, sa, sa + 2.2 + Math.random()); b.stroke();
          } else {
            b.fillStyle = i % 3 === 0 ? 'rgba(110,62,26,' + (fa * 0.8).toFixed(3) + ')' : 'rgba(238,196,130,' + fa.toFixed(3) + ')';
            b.beginPath(); b.ellipse(sx, sy2, sl, sl * 0.32, sa * 0.3 - 0.15, 0, TAU); b.fill();
          }
        }
        // wheel stand (behind the wheel)
        var hx = X(WHEEL.x), hy = Y(WHEEL.y);
        b.fillStyle = 'rgba(0,0,0,.32)';
        b.beginPath(); b.ellipse(hx, gy + 0.08 * s, 1.35 * s, 0.14 * s, 0, 0, TAU); b.fill();
        b.lineCap = 'round';
        for (var pass = 0; pass < 2; pass++) {
          b.strokeStyle = pass ? wheelDark : '#160C22'; b.lineWidth = (pass ? 0.12 : 0.19) * s;
          b.beginPath(); b.moveTo(hx - 1.05 * s, gy + 0.02 * s); b.lineTo(hx, hy); b.lineTo(hx + 1.05 * s, gy + 0.02 * s); b.stroke();
        }
        b.strokeStyle = hexA(mixHex(primary, '#FFFFFF', 0.5), 0.45); b.lineWidth = 0.035 * s;
        b.beginPath(); b.moveTo(hx - 0.05 * s, hy + 0.12 * s); b.lineTo(hx - 0.99 * s, gy - 0.02 * s); b.stroke();
        b.fillStyle = '#160C22';
        b.beginPath(); b.ellipse(hx - 1.05 * s, gy + 0.03 * s, 0.16 * s, 0.06 * s, 0, 0, TAU); b.ellipse(hx + 1.05 * s, gy + 0.03 * s, 0.16 * s, 0.06 * s, 0, 0, TAU); b.fill();
        // the seed dish with a little heap of sunflower seeds
        var dx = X(DISH.x), dr = DISH.r * s;
        b.fillStyle = 'rgba(0,0,0,.3)'; b.beginPath(); b.ellipse(dx, gy + 0.06 * s, dr * 1.25, dr * 0.25, 0, 0, TAU); b.fill();
        var seeds = [[-0.45, -0.28, -0.5], [-0.12, -0.36, 0.3], [0.2, -0.3, -0.2], [0.48, -0.24, 0.6], [-0.25, -0.5, 0.9], [0.1, -0.55, -0.7], [0.32, -0.46, 0.2]];
        for (i = 0; i < seeds.length; i++) drawSeed(b, dx + seeds[i][0] * dr, gy - 0.32 * dr + seeds[i][1] * dr, dr * 0.3, seeds[i][2]);
        var dg = b.createLinearGradient(0, gy - 0.5 * dr, 0, gy);
        dg.addColorStop(0, mixHex(bowCol, '#FFFFFF', 0.35)); dg.addColorStop(1, mixHex(bowCol, '#5A1E3A', 0.3));
        b.fillStyle = dg; b.strokeStyle = mixHex(bowCol, '#3A0A24', 0.6); b.lineWidth = Math.max(1, 0.03 * s);
        b.beginPath(); b.moveTo(dx - dr * 1.05, gy - 0.42 * dr);
        b.quadraticCurveTo(dx - dr * 0.95, gy + 0.02 * dr, dx - dr * 0.55, gy + 0.02 * dr);
        b.lineTo(dx + dr * 0.55, gy + 0.02 * dr);
        b.quadraticCurveTo(dx + dr * 0.95, gy + 0.02 * dr, dx + dr * 1.05, gy - 0.42 * dr);
        b.closePath(); b.fill(); b.stroke();
        b.fillStyle = mixHex(bowCol, '#FFFFFF', 0.6);
        b.beginPath(); b.ellipse(dx, gy - 0.42 * dr, dr * 1.05, dr * 0.12, 0, 0, TAU); b.fill(); b.stroke();
        b.fillStyle = 'rgba(255,255,255,.75)';
        for (i = 0; i < 3; i++) { b.beginPath(); b.arc(dx - dr * 0.5 + i * dr * 0.5, gy - 0.18 * dr, dr * 0.07, 0, TAU); b.fill(); }
        // the wire, hooks and the lamp's cord
        b.lineJoin = 'round';
        b.strokeStyle = '#0E1A12'; b.lineWidth = Math.max(2, 0.06 * s); b.beginPath();
        for (i = 0; i < wire.X.length; i++) { if (i) b.lineTo(wire.X[i], wire.Y[i]); else b.moveTo(wire.X[i], wire.Y[i]); }
        b.stroke();
        b.strokeStyle = '#2E5A3A'; b.lineWidth = Math.max(1, 0.03 * s); b.stroke();
        for (i = 0; i < anchors.length; i++) {
          b.fillStyle = '#B9A6C9'; b.beginPath(); b.arc(anchors[i][0], anchors[i][1] - 0.02 * s, 0.06 * s, 0, TAU); b.fill();
          b.fillStyle = 'rgba(255,255,255,.7)'; b.beginPath(); b.arc(anchors[i][0] - 0.02 * s, anchors[i][1] - 0.04 * s, 0.02 * s, 0, TAU); b.fill();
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
        buildWire();
        buildLayers();
        buildBulbs();
      }
      fit();
      window.addEventListener('resize', fit);

      // sprites (off-DOM)
      function mkGlow(col, core) {
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, core || 'rgba(255,255,245,1)'); gr.addColorStop(0.2, hexA(col, 0.85)); gr.addColorStop(0.5, hexA(col, 0.25)); gr.addColorStop(1, hexA(col, 0));
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
      }
      var bulbSpr = BULB_COLS.map(function (c) { return mkGlow(c); });
      var rainSpr = isSuper ? RAINBOW.map(function (c) { return mkGlow(c); }) : null;
      var sprWarm = mkGlow('#FFD27A', 'rgba(255,255,238,1)');
      var sprPink = mkGlow(mixHex('#FF8FC0', primary, 0.25), 'rgba(255,250,252,1)');

      // ─── particles ───
      var popSparks = [];
      for (var ps = 0; ps < 12; ps++) popSparks.push({ a: ps / 12 * TAU + rnd(-0.15, 0.15), sp: rnd(0.7, 1.2) });
      var joy = [];
      for (var jy = 0; jy < 7; jy++) joy.push({ a: -Math.PI / 2 + (jy - 3) * 0.42 + rnd(-0.1, 0.1), sp: rnd(0.75, 1.15), heart: jy % 2 === 0, dl: jy * 40 });
      var rain = [];
      if (isSuper) for (var rn = 0; rn < 34; rn++)
        rain.push({ x: (rn * 0.618034 + 0.05) % 1, at: rnd(0, 1), sp: rnd(0.85, 1.35), rot: rnd(0, TAU), vr: rnd(-2.5, 2.5), ph: rnd(0, TAU),
                    heart: rn % 5 < 2, size: rnd(0.85, 1.2), col: [bowCol, '#FF6F9F', mixHex(primary, '#FFFFFF', 0.2), '#FF8FC0'][rn % 4] });
      var dust = [];
      for (var du = 0; du < 7; du++) dust.push({ a: Math.PI + (du / 6) * Math.PI + rnd(-0.1, 0.1), sp: rnd(0.6, 1.1) });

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
      function circ(x, y, r) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); }
      function ell(x, y, rx, ry, rot) { ctx.moveTo(x + rx * Math.cos(rot), y + rx * Math.sin(rot)); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); }
      function bow(x, y, sc, rot) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
        ctx.fillStyle = bowCol; ctx.strokeStyle = mixHex(bowCol, '#3A0A24', 0.55); ctx.lineWidth = 0.035;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-0.22, -0.2, -0.3, 0.14, 0, 0); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(0.22, -0.2, 0.3, 0.14, 0, 0); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, 0.055, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(-0.14, -0.05, 0.04, 0.025, -0.4, 0, TAU); ctx.fill();
        ctx.restore();
      }
      function eyeOpen(x, y, r, lx, ly, C, open) {
        var o = Math.max(0.08, open);
        ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, r, r * 1.08 * o, 0, 0, TAU); ctx.clip();
        var g = ctx.createRadialGradient(x + lx * r * 0.2, y + ly * r * 0.2 + r * 0.25, r * 0.1, x, y, r * 1.1);
        g.addColorStop(0, '#5B3A2A'); g.addColorStop(0.5, C.eye); g.addColorStop(1, '#000000');
        ctx.fillStyle = g; ctx.fillRect(x - r, y - r * 1.1, r * 2, r * 2.2);
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(x + lx * r * 0.18 - r * 0.28, y + ly * r * 0.18 - r * 0.34, r * 0.36, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(x + lx * r * 0.18 + r * 0.3, y + ly * r * 0.18 + r * 0.32, r * 0.16, 0, TAU); ctx.fill();
        ctx.restore();
      }
      function eyeHappy(x, y, r, C) {
        ctx.strokeStyle = C.eye; ctx.lineWidth = r * 0.42; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(x, y + r * 0.45, r * 0.78, Math.PI + 0.45, TAU - 0.45); ctx.stroke();
      }

      // ═══ hamster, side view, running (facing +x); origin = floor under the body; 1 = hamster unit ═══
      function hamsterRun(x, y, sc, st, C) {
        var ph = st.phase, sp = st.speed, i;
        ctx.save(); ctx.translate(x, y); ctx.rotate(st.rot || 0); ctx.scale(sc, sc);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        var bob = st.tuck ? 0 : -Math.abs(Math.sin(ph)) * 0.05 * (0.4 + sp);
        var stretch = st.stretch || 0;
        ctx.translate(0, bob);
        ctx.scale(1 + stretch * 0.12, 1 - stretch * 0.1);
        // legs: hip → paw; far pair first (behind the body)
        function leg(hx, hy, a, near) {
          var reach = st.tuck ? 0 : 1, px, py;
          if (st.fly) { px = hx + (near ? 0.12 : 0.06) * (hx > 0 ? 1 : -1); py = -0.06; }
          else { px = hx + Math.cos(a) * 0.15 * reach; py = -0.04 - Math.max(0, Math.sin(a)) * 0.1 * reach; }
          if (st.tuck) { px = hx * 0.8; py = hy + 0.06; }
          ctx.strokeStyle = C.line; ctx.lineWidth = 0.15;
          ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(px, py); ctx.stroke();
          ctx.strokeStyle = near ? C.fur : C.far; ctx.lineWidth = 0.1; ctx.stroke();
          ctx.fillStyle = near ? C.pink : C.pinkSh; ctx.strokeStyle = C.line; ctx.lineWidth = 0.03;
          ctx.beginPath(); ctx.ellipse(px + 0.03, py, 0.075, 0.045, 0, 0, TAU); ctx.fill(); ctx.stroke();
        }
        var blur = clamp01((sp - 0.7) / 0.25);
        if (blur < 1) {
          ctx.globalAlpha = 1 - blur;
          leg(0.3, -0.18, ph + Math.PI, false); leg(-0.22, -0.2, ph + Math.PI * 0.5, false);
          ctx.globalAlpha = 1;
        }
        // far ear
        ctx.fillStyle = C.far; ctx.strokeStyle = C.line; ctx.lineWidth = 0.035;
        var earBack = (st.earBack || 0) * 0.6;
        ctx.save(); ctx.translate(0.0, -0.74); ctx.rotate(-0.3 - earBack);
        ctx.beginPath(); ctx.ellipse(0, -0.06, 0.1, 0.12, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
        // the silhouette: outline pass then fill pass
        function sil(g) {
          ctx.beginPath();
          circ(-0.16, -0.42, 0.4 + g);
          circ(0.26, -0.45, 0.34 + g);
          ell(0.08, -0.3, 0.43 + g, 0.27 + g, 0);
          circ(0.38, -0.34, 0.17 + g);
          ell(0.52, -0.4, 0.14 + g, 0.12 + g, 0.1);
          circ(-0.56, -0.33, 0.055 + g);
        }
        ctx.fillStyle = C.line; sil(0.035); ctx.fill();
        var gr = ctx.createLinearGradient(0, -0.85, 0, 0);
        gr.addColorStop(0, C.furHi); gr.addColorStop(0.35, C.fur); gr.addColorStop(1, C.furSh);
        ctx.fillStyle = gr; sil(0); ctx.fill();
        ctx.save(); sil(0); ctx.clip();
        ctx.fillStyle = C.belly;
        ctx.beginPath(); ell(0.2, -0.16, 0.42, 0.2, -0.08); ell(0.5, -0.33, 0.17, 0.12, 0.2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ell(-0.12, -0.7, 0.2, 0.08, -0.3); ctx.fill();
        ctx.restore();
        // near ear (+ bow), eye, nose, mouth, blush, whiskers
        ctx.save(); ctx.translate(0.14, -0.74); ctx.rotate(-0.15 - earBack);
        ctx.fillStyle = C.fur; ctx.strokeStyle = C.line; ctx.lineWidth = 0.035;
        ctx.beginPath(); ctx.ellipse(0, -0.07, 0.11, 0.13, 0, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = C.earIn; ctx.beginPath(); ctx.ellipse(0.01, -0.06, 0.06, 0.08, 0, 0, TAU); ctx.fill();
        ctx.restore();
        if (st.bow) bow(0.04, -0.82, 0.7, -0.4 - earBack);
        if (st.happy) eyeHappy(0.37, -0.53, 0.085, C);
        else eyeOpen(0.37, -0.53, 0.088, 1, 0, C, st.open === undefined ? 1 : st.open);
        ctx.fillStyle = C.blush; ctx.beginPath(); ctx.ellipse(0.4, -0.37, 0.07, 0.04, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = C.pink; ctx.strokeStyle = C.pinkSh; ctx.lineWidth = 0.02;
        ctx.beginPath(); ctx.ellipse(0.655, -0.43, 0.04, 0.033, 0, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = C.line; ctx.lineWidth = 0.022;
        ctx.beginPath(); ctx.moveTo(0.64, -0.39); ctx.quadraticCurveTo(0.62, -0.33, 0.57, -0.34); ctx.stroke();
        ctx.strokeStyle = hexA(C.line, 0.5); ctx.lineWidth = 0.014;
        ctx.beginPath();
        ctx.moveTo(0.6, -0.4); ctx.lineTo(0.8, -0.45); ctx.moveTo(0.6, -0.38); ctx.lineTo(0.8, -0.36);
        ctx.stroke();
        // near legs (or the cartoon whirl of legs at top speed)
        if (blur > 0) {
          ctx.globalAlpha = blur;
          ctx.fillStyle = hexA(C.pink, 0.55);
          ctx.beginPath(); ell(0.3, -0.07, 0.2, 0.09, 0); ell(-0.22, -0.08, 0.2, 0.09, 0); ctx.fill();
          ctx.strokeStyle = hexA(C.line, 0.5); ctx.lineWidth = 0.02;
          for (i = 0; i < 2; i++) {
            var lx0 = i ? -0.22 : 0.3, a0 = ph * 2;
            ctx.beginPath(); ctx.ellipse(lx0, -0.07, 0.17, 0.075, 0, a0, a0 + 2.2); ctx.stroke();
            ctx.beginPath(); ctx.ellipse(lx0, -0.07, 0.17, 0.075, 0, a0 + Math.PI, a0 + Math.PI + 2.2); ctx.stroke();
          }
          ctx.globalAlpha = 1;
        }
        if (blur < 1) {
          ctx.globalAlpha = 1 - blur;
          leg(0.34, -0.16, ph, true); leg(-0.18, -0.18, ph - Math.PI * 0.5, true);
          ctx.globalAlpha = 1;
        }
        ctx.restore();
      }

      // ═══ hamster, front view, sitting up; origin = floor under her ═══
      // st: squash, lean, reach, hold, stuff, puff, beam, open, tilt, seed (0..1 visible)
      function hamsterSit(x, y, sc, st, C) {
        ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        // shadow
        ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(0, 0.02, 0.62, 0.09, 0, 0, TAU); ctx.fill();
        ctx.scale(1 + st.squash * 0.18, 1 - st.squash * 0.2);
        ctx.rotate(st.lean);
        var hb = st.bounce || 0;
        ctx.translate(0, -hb);
        var pf = st.puff, pr = 0.19 + 0.17 * pf, pxc = 0.3 + 0.12 * pf, pyc = -0.78 + 0.03 * pf;
        // feet
        for (var sd = -1; sd <= 1; sd += 2) {
          ctx.fillStyle = C.pink; ctx.strokeStyle = C.line; ctx.lineWidth = 0.03;
          ctx.beginPath(); ctx.ellipse(sd * 0.27, -0.04, 0.13, 0.07, sd * 0.15, 0, TAU); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = hexA(C.pinkSh, 0.9); ctx.lineWidth = 0.016;
          ctx.beginPath(); ctx.moveTo(sd * 0.22, -0.01); ctx.lineTo(sd * 0.22, -0.05); ctx.moveTo(sd * 0.3, -0.005); ctx.lineTo(sd * 0.3, -0.045); ctx.stroke();
        }
        ctx.save(); ctx.translate(0, -0.62); ctx.rotate(st.tilt); ctx.translate(0, 0.62);
        // ears
        for (sd = -1; sd <= 1; sd += 2) {
          ctx.fillStyle = C.fur; ctx.strokeStyle = C.line; ctx.lineWidth = 0.035;
          ctx.beginPath(); ctx.ellipse(sd * 0.27, -1.22, 0.13, 0.14, sd * 0.25, 0, TAU); ctx.fill(); ctx.stroke();
          ctx.fillStyle = C.earIn; ctx.beginPath(); ctx.ellipse(sd * 0.27, -1.21, 0.075, 0.085, sd * 0.25, 0, TAU); ctx.fill();
        }
        ctx.restore();
        function sil(g) {
          ctx.beginPath();
          ell(0, -0.42, 0.54 + g, 0.44 + g, 0);
          ctx.save(); ctx.translate(0, -0.62); ctx.rotate(st.tilt); ctx.translate(0, 0.62);
          circ(0, -0.9, 0.41 + g);
          circ(-0.3, -0.77, 0.19 + g);
          circ(pxc, pyc, pr + g);
          ctx.restore();
        }
        ctx.fillStyle = C.line; sil(0.035); ctx.fill();
        var gr = ctx.createLinearGradient(0, -1.3, 0, 0);
        gr.addColorStop(0, C.furHi); gr.addColorStop(0.3, C.fur); gr.addColorStop(1, C.furSh);
        ctx.fillStyle = gr; sil(0); ctx.fill();
        ctx.save(); sil(0); ctx.clip();
        ctx.fillStyle = C.belly;
        ctx.beginPath(); ell(0, -0.34, 0.36, 0.34, 0); ctx.fill();
        ctx.save(); ctx.translate(0, -0.62); ctx.rotate(st.tilt); ctx.translate(0, 0.62);
        ctx.beginPath(); ell(0, -0.74, 0.25, 0.15, 0); ell(-0.3, -0.7, 0.16, 0.11, 0); ell(pxc - pr * 0.1, pyc + pr * 0.55, pr * 0.72, pr * 0.42, 0); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.4)';
        ctx.beginPath(); ell(-0.12, -1.13, 0.14, 0.06, -0.3); ctx.fill();
        if (pf > 0.05) {
          // the stuffed cheek: a soft crease where it bulges out, and a round shine
          ctx.strokeStyle = hexA(C.furSh, 0.8 * clamp01(pf * 2)); ctx.lineWidth = 0.03;
          ctx.beginPath(); ctx.arc(pxc, pyc, pr * 0.92, Math.PI * 0.55, Math.PI * 1.05); ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,' + (0.55 * clamp01(pf * 2)).toFixed(3) + ')';
          ctx.beginPath(); ell(pxc + pr * 0.28, pyc - pr * 0.42, pr * 0.32, pr * 0.17, -0.6); ctx.fill();
          ctx.beginPath(); circ(pxc + pr * 0.55, pyc - pr * 0.1, pr * 0.07); ctx.fill();
        }
        ctx.restore();
        ctx.restore();
        // face
        ctx.save(); ctx.translate(0, -0.62); ctx.rotate(st.tilt); ctx.translate(0, 0.62);
        if (st.bow) bow(-0.36, -1.12, 0.62, -0.5);
        var ey = -0.95;
        for (sd = -1; sd <= 1; sd += 2) {
          if (st.beam > 0) eyeHappy(sd * 0.17, ey, 0.09, C);
          else eyeOpen(sd * 0.17, ey, 0.092, st.lookX || 0, st.lookY || 0, C, st.open);
        }
        ctx.fillStyle = C.blush;
        ctx.beginPath(); ell(-0.3, -0.83, 0.08, 0.045, 0); ell(pxc - 0.02, -0.83 + 0.01 * pf, 0.08 + 0.03 * pf, 0.045 + 0.015 * pf, 0); ctx.fill();
        // nose + mouth
        ctx.fillStyle = C.pink; ctx.strokeStyle = C.pinkSh; ctx.lineWidth = 0.02;
        ctx.beginPath(); ctx.moveTo(-0.045, -0.85); ctx.quadraticCurveTo(0, -0.875, 0.045, -0.85); ctx.quadraticCurveTo(0.02, -0.8, 0, -0.8); ctx.quadraticCurveTo(-0.02, -0.8, -0.045, -0.85); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = C.line; ctx.lineWidth = 0.022;
        if (st.beam > 0.3) {
          ctx.beginPath(); ctx.moveTo(-0.09, -0.775); ctx.quadraticCurveTo(0, -0.66, 0.09, -0.775); ctx.quadraticCurveTo(0, -0.745, -0.09, -0.775); ctx.closePath();
          ctx.fillStyle = '#7A2E2E'; ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#FF8C9C'; ctx.beginPath(); ctx.ellipse(0, -0.705, 0.04, 0.022, 0, 0, TAU); ctx.fill();
        } else {
          ctx.beginPath(); ctx.moveTo(0, -0.8); ctx.lineTo(0, -0.77);
          ctx.moveTo(-0.07, -0.76); ctx.quadraticCurveTo(-0.035, -0.73, 0, -0.77); ctx.quadraticCurveTo(0.035, -0.73, 0.07, -0.76); ctx.stroke();
        }
        ctx.strokeStyle = hexA(C.line, 0.45); ctx.lineWidth = 0.014;
        ctx.beginPath();
        ctx.moveTo(-0.16, -0.8); ctx.lineTo(-0.38, -0.84); ctx.moveTo(-0.16, -0.77); ctx.lineTo(-0.38, -0.75);
        ctx.moveTo(0.16, -0.8); ctx.lineTo(0.38 + 0.1 * pf, -0.84); ctx.moveTo(0.16, -0.77); ctx.lineTo(0.38 + 0.1 * pf, -0.75);
        ctx.stroke();
        ctx.restore();
        // paws (and the seed)
        var rch = st.reach, hold = st.hold, stf = st.stuff;
        var lpx = lerp(-0.12, 0.3, rch), lpy = lerp(-0.56, -0.2, rch), rpx = lerp(0.12, 0.5, rch), rpy = lerp(-0.56, -0.26, rch);
        if (hold > 0) { lpx = lerp(lpx, -0.07, hold); lpy = lerp(lpy, -0.68, hold); rpx = lerp(rpx, 0.07, hold); rpy = lerp(rpy, -0.68, hold); }
        if (stf > 0) {
          // paws up to the cheek (push!), then back down to the chest
          var go = easeInOut(stf / 0.55), back2 = easeInOut((stf - 0.55) / 0.45);
          lpx = lerp(lerp(lpx, 0.16, go), -0.11, back2); lpy = lerp(lerp(lpy, -0.78, go), -0.6, back2);
          rpx = lerp(lerp(rpx, 0.34, go), 0.11, back2); rpy = lerp(lerp(rpy, -0.74, go), -0.6, back2);
        }
        if (st.seed > 0) {
          var sdx = (lpx + rpx) / 2 + 0.04 * stf, sdy = (lpy + rpy) / 2 - 0.08, ssz = 0.15 * st.seed;
          drawSeed(ctx, sdx, sdy, ssz, 0.25 + Math.min(stf, 0.55) * 1.6);
        }
        ctx.fillStyle = C.pink; ctx.strokeStyle = C.line; ctx.lineWidth = 0.028;
        ctx.beginPath(); ell(lpx, lpy, 0.075, 0.06, 0.3); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ell(rpx, rpy, 0.075, 0.06, -0.3); ctx.fill(); ctx.stroke();
        ctx.restore();
      }

      // ─── the wheel (front view, open side toward us) ───
      function drawWheel(t, ang, speed) {
        var s = Lx.s, hx = X(WHEEL.x), hy = Y(WHEEL.y), R = WHEEL.R * s, Ri = WHEEL.Ri * s, i;
        var blur = clamp01((speed - 0.55) / 0.35);
        // spokes + back
        ctx.lineCap = 'round';
        ctx.strokeStyle = hexA(wheelDark, 0.9); ctx.lineWidth = 0.07 * s;
        ctx.beginPath();
        // (each spoke starts under the hub: six strokes meeting in one point can upset some GPU drivers)
        for (i = 0; i < 6; i++) { var a = ang + i / 6 * TAU, ca = Math.cos(a), sa = Math.sin(a); ctx.moveTo(hx + ca * 0.12 * s, hy + sa * 0.12 * s); ctx.lineTo(hx + ca * Ri, hy + sa * Ri); }
        ctx.globalAlpha = 1 - blur * 0.75; ctx.stroke(); ctx.globalAlpha = 1;
        if (blur > 0) {
          ctx.fillStyle = hexA(wheelDark, 0.28 * blur); ctx.beginPath(); ctx.arc(hx, hy, Ri, 0, TAU); ctx.fill();
        }
        // tread: outer + inner rims with rungs between
        ctx.strokeStyle = '#140A20'; ctx.lineWidth = (R - Ri) + 0.09 * s;
        ctx.beginPath(); ctx.arc(hx, hy, (R + Ri) / 2, 0, TAU); ctx.stroke();
        ctx.strokeStyle = hexA(mixHex(wheelCol, '#2A1A3A', 0.55), 0.95); ctx.lineWidth = (R - Ri);
        ctx.stroke();
        ctx.strokeStyle = wheelCol; ctx.lineWidth = 0.06 * s;
        ctx.beginPath(); ctx.arc(hx, hy, R - 0.03 * s, 0, TAU); ctx.stroke();
        ctx.beginPath(); ctx.arc(hx, hy, Ri + 0.03 * s, 0, TAU); ctx.stroke();
        ctx.strokeStyle = hexA('#FFFFFF', 0.85 * (1 - blur * 0.8)); ctx.lineWidth = 0.035 * s;
        ctx.beginPath();
        for (i = 0; i < 30; i++) { var ra = ang + i / 30 * TAU; ctx.moveTo(hx + Math.cos(ra) * (Ri + 0.04 * s), hy + Math.sin(ra) * (Ri + 0.04 * s)); ctx.lineTo(hx + Math.cos(ra) * (R - 0.04 * s), hy + Math.sin(ra) * (R - 0.04 * s)); }
        ctx.stroke();
        if (blur > 0) {
          ctx.strokeStyle = hexA('#FFFFFF', 0.18 * blur); ctx.lineWidth = (R - Ri) * 0.8;
          ctx.beginPath(); ctx.arc(hx, hy, (R + Ri) / 2, 0, TAU); ctx.stroke();
          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = hexA(mixHex(wheelCol, '#FFFFFF', 0.4), 0.55 * blur); ctx.lineWidth = 0.05 * s;
          for (i = 0; i < 3; i++) {
            var a0 = -ang * 1.0 + i / 3 * TAU;
            ctx.beginPath(); ctx.arc(hx, hy, R + 0.12 * s, a0, a0 + 0.9); ctx.stroke();
          }
          ctx.globalCompositeOperation = 'source-over';
        }
        // gloss
        ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 0.03 * s;
        ctx.beginPath(); ctx.arc(hx, hy, R - 0.02 * s, Math.PI * 1.08, Math.PI * 1.42); ctx.stroke();
        // the hub (a little dynamo that sparks), behind whoever runs in the wheel
        var hg = ctx.createRadialGradient(hx - 0.06 * s, hy - 0.06 * s, 0.01 * s, hx, hy, 0.2 * s);
        hg.addColorStop(0, '#FFFFFF'); hg.addColorStop(0.5, wheelCol); hg.addColorStop(1, wheelDark);
        ctx.fillStyle = hg; ctx.strokeStyle = '#140A20'; ctx.lineWidth = 0.035 * s;
        ctx.beginPath(); ctx.arc(hx, hy, 0.18 * s, 0, TAU); ctx.fill(); ctx.stroke();
        // lightning bolt on the hub
        ctx.fillStyle = speed > 0.3 ? '#FFE24A' : '#B9A05A'; ctx.strokeStyle = '#7A5208'; ctx.lineWidth = 0.015 * s;
        ctx.beginPath();
        ctx.moveTo(hx + 0.03 * s, hy - 0.12 * s); ctx.lineTo(hx - 0.06 * s, hy + 0.02 * s); ctx.lineTo(hx, hy + 0.02 * s);
        ctx.lineTo(hx - 0.03 * s, hy + 0.12 * s); ctx.lineTo(hx + 0.07 * s, hy - 0.03 * s); ctx.lineTo(hx + 0.01 * s, hy - 0.03 * s); ctx.closePath();
        ctx.fill(); ctx.stroke();
        if (speed > 0.35) {
          ctx.globalCompositeOperation = 'lighter';
          glowDot(sprWarm, hx, hy, 0.5 * s * (0.6 + speed * 0.6), 0.35 * speed * (0.7 + 0.3 * Math.sin(t * 0.05)));
          ctx.strokeStyle = 'rgba(255,240,150,' + (0.8 * speed).toFixed(3) + ')'; ctx.lineWidth = 0.02 * s;
          for (i = 0; i < 3; i++) {
            var za = t * 0.013 + i * 2.1, zr = 0.24 * s;
            ctx.beginPath(); ctx.moveTo(hx + Math.cos(za) * zr, hy + Math.sin(za) * zr);
            ctx.lineTo(hx + Math.cos(za + 0.2) * zr * 1.3, hy + Math.sin(za + 0.2) * zr * 1.3);
            ctx.lineTo(hx + Math.cos(za + 0.1) * zr * 1.5, hy + Math.sin(za + 0.1) * zr * 1.5); ctx.stroke();
          }
          ctx.globalCompositeOperation = 'source-over';
        }
      }

      // ─── the star lamp ───
      function drawLamp(t, on, flash) {
        var s = Lx.s, lx = X(LAMP.x), ly = Y(LAMP.y), r = LAMP.r * s;
        var sw = Math.sin(t * 0.0021) * 0.05 + (flash > 0 ? Math.sin(flash * 9) * 0.08 * (1 - flash) : 0);
        var px = lampTop[0], py = lampTop[1];
        ctx.save(); ctx.translate(px, py); ctx.rotate(sw); ctx.translate(-px, -py);
        if (on > 0) {
          ctx.globalCompositeOperation = 'lighter';
          glowDot(sprWarm, lx, ly, r * (4.2 + 0.2 * Math.sin(t * 0.004)), 0.75 * on);
          ctx.fillStyle = 'rgba(255,236,170,' + (0.1 * on).toFixed(3) + ')';
          for (var i = 0; i < 10; i++) {
            var a = t * 0.0004 + i * TAU / 10, l = r * (i % 2 ? 2.4 : 3.3);
            ctx.beginPath(); ctx.moveTo(lx + Math.cos(a - 0.08) * r * 0.7, ly + Math.sin(a - 0.08) * r * 0.7);
            ctx.lineTo(lx + Math.cos(a) * l, ly + Math.sin(a) * l);
            ctx.lineTo(lx + Math.cos(a + 0.08) * r * 0.7, ly + Math.sin(a + 0.08) * r * 0.7); ctx.closePath(); ctx.fill();
          }
          ctx.globalCompositeOperation = 'source-over';
        }
        // cap
        ctx.fillStyle = '#B9A6C9'; ctx.strokeStyle = '#2A1F36'; ctx.lineWidth = 0.03 * s;
        ctx.beginPath(); ctx.rect(px - 0.08 * s, py - 0.02 * s, 0.16 * s, 0.12 * s); ctx.fill(); ctx.stroke();
        var pop = flash > 0 && flash < 1 ? 1 + 0.18 * Math.sin(Math.PI * flash) : 1;
        ctx.save(); ctx.translate(lx, ly); ctx.scale(pop, pop);
        starPath(ctx, 0, 0, r, 0, 0.5, 0.22);
        var g = ctx.createRadialGradient(-r * 0.25, -r * 0.3, r * 0.05, 0, 0, r * 1.05);
        if (on > 0) {
          g.addColorStop(0, '#FFFFF4'); g.addColorStop(0.45, mixHex('#FFE36B', '#7A6E8A', 1 - on)); g.addColorStop(1, mixHex('#F6A825', '#5A4E6A', 1 - on));
        } else { g.addColorStop(0, '#9C93AA'); g.addColorStop(0.5, '#6E6680'); g.addColorStop(1, '#4E4660'); }
        ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = on > 0.5 ? '#E08A1C' : '#2A2236'; ctx.lineWidth = Math.max(1.2, r * 0.08); ctx.lineJoin = 'round'; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,' + (0.35 + 0.4 * on).toFixed(3) + ')';
        ctx.beginPath(); ctx.ellipse(-r * 0.2, -r * 0.33, r * 0.17, r * 0.08, -0.5, 0, TAU); ctx.fill();
        // sleepy face on the lamp that wakes up when it lights
        ctx.strokeStyle = on > 0.5 ? '#9A4A10' : '#2A2236'; ctx.lineWidth = r * 0.07; ctx.lineCap = 'round';
        for (var sd = -1; sd <= 1; sd += 2) {
          ctx.beginPath();
          if (on > 0.5) ctx.arc(sd * r * 0.2, -r * 0.02, r * 0.09, Math.PI + 0.3, TAU - 0.3);
          else { ctx.moveTo(sd * r * 0.2 - r * 0.08, -r * 0.03); ctx.lineTo(sd * r * 0.2 + r * 0.08, -r * 0.03); }
          ctx.stroke();
        }
        ctx.beginPath(); ctx.arc(0, r * 0.1, r * (on > 0.5 ? 0.12 : 0.06), 0.25, Math.PI - 0.25); ctx.stroke();
        if (on > 0.5) {
          ctx.fillStyle = 'rgba(255,120,120,.45)';
          ctx.beginPath(); ctx.ellipse(-r * 0.36, r * 0.12, r * 0.09, r * 0.05, 0, 0, TAU); ctx.ellipse(r * 0.36, r * 0.12, r * 0.09, r * 0.05, 0, 0, TAU); ctx.fill();
        }
        ctx.restore();
        ctx.restore();
      }

      // ─── a fairy-light bulb hanging under the wire (pre-rendered dark + lit sprites, cross-faded) ───
      function drawBulb(B, t, lit, ci, spr, pop) {
        var s = Lx.s, a = Math.sin(t * 0.0024 + B.ph) * 0.1, sc = 1 + 0.25 * pop;
        var bw = BULB_BOX[0] * s, bh = BULB_BOX[1] * s, by = -0.02 * s;
        ctx.save(); ctx.translate(B.x, B.y); ctx.rotate(a);
        if (lit > 0) {
          ctx.globalCompositeOperation = 'lighter';
          glowDot(spr, 0, 0.2 * s, s * (0.55 + 0.25 * pop), 0.85 * lit);
          ctx.globalCompositeOperation = 'source-over';
        }
        if (pop > 0.01) { ctx.translate(0, 0.09 * s); ctx.scale(sc, sc); ctx.translate(0, -0.09 * s); }
        if (lit < 1) ctx.drawImage(bulbOff[ci], -bw / 2, by, bw, bh);
        if (lit > 0) { ctx.globalAlpha = lit > 1 ? 1 : lit; ctx.drawImage(bulbOn[ci], -bw / 2, by, bw, bh); ctx.globalAlpha = 1; }
        ctx.restore();
      }

      // ─── motion ───
      // wheel angle, integrated in closed form: ramp up while she runs, coast after the hop (super: a second ramp)
      var W_MIN = 3.2, W_MAX = 17;    // rad/s
      function wheelAngle(t) {
        var tr = ms(T.run), th = ms(T.hop[0]) + 60, ts = t / 1000, a;
        var Tr = tr / 1000, Th = th / 1000;
        function ramp(x) { return W_MIN * x + (W_MAX - W_MIN) * Tr * Math.pow(x / Tr, 3) / 3; }
        if (ts <= Tr) a = ramp(ts);
        else if (ts <= Th) a = ramp(Tr) + W_MAX * (ts - Tr);
        else a = ramp(Tr) + W_MAX * (Th - Tr) + W_MAX * 0.45 * (1 - Math.exp(-(ts - Th) / 0.45));
        if (isSuper) {
          var T2 = ms(T.run2) / 1000;
          if (ts > T2) { var x2 = Math.min(ts - T2, 0.9); a += W_MIN * x2 + (W_MAX * 0.85 - W_MIN) * 0.9 * Math.pow(x2 / 0.9, 3) / 3 + (ts - T2 > 0.9 ? W_MAX * 0.85 * (ts - T2 - 0.9) : 0); }
        }
        return a;
      }
      function wheelSpeed(t) {        // 0..1 (for blur, sparks, bob)
        var tr = ms(T.run), th = ms(T.hop[0]) + 60, v;
        if (t <= tr) v = lerp(W_MIN, W_MAX, Math.pow(t / tr, 2));
        else if (t <= th) v = W_MAX;
        else v = W_MAX * Math.exp(-(t - th) / 450);
        if (isSuper && t > ms(T.run2)) v = Math.max(v, lerp(W_MIN, W_MAX * 0.85, Math.min(1, Math.pow((t - ms(T.run2)) / 900, 2))));
        return clamp01(v / W_MAX);
      }

      var tmp = [0, 0];
      var raf = 0, killed = false, t0 = performance.now();
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 300);
        cv.style.opacity = Math.min(clamp01(t / 220), gFade).toFixed(3);
        ctx.clearRect(0, 0, W, H);
        var s = Lx.s, gy = Lx.gy, top = Lx.top, i, k;
        var hs = HSC * s;
        var ang = wheelAngle(t), spd = wheelSpeed(t);
        var tLamp = ms(T.lamp), sinceL = t - tLamp, lampOn = clamp01(sinceL / 120), flash = sinceL > 0 ? clamp01(sinceL / 700) : 0;

        // 1. backdrop, floor, stand, dish, wire
        ctx.drawImage(back, 0, 0, W, H);
        // warm light of the lamp + bulbs washing the room
        var litN = 0;
        var pulseD = wire.len * Math.pow(prog(t, T.pulse), 1.35);
        for (k = 0; k < bulbs.length; k++) if (pulseD >= bulbs[k].d) litN++;
        var amb = litN / bulbs.length * 0.5 + lampOn * 0.5;
        if (amb > 0) {
          ctx.globalCompositeOperation = 'lighter';
          glowDot(sprWarm, X(LAMP.x), Y(LAMP.y), s * 3.2, 0.22 * lampOn + (flash > 0 && flash < 1 ? 0.35 * (1 - flash) : 0));
          glowDot(sprWarm, X(0.3), gy - 0.2 * s, s * 3.6, 0.12 * amb);
          ctx.globalCompositeOperation = 'source-over';
        }

        // 2. the electric spark running along the wire
        var pq = prog(t, T.pulse);
        if (pq > 0 && pq < 1) {
          wireAt(pulseD, tmp);
          ctx.globalCompositeOperation = 'lighter';
          glowDot(sprWarm, tmp[0], tmp[1], 0.42 * s, 0.95);
          ctx.fillStyle = '#FFFFFF'; sparkPath(ctx, tmp[0], tmp[1], 0.14 * s * (0.8 + 0.3 * Math.sin(t * 0.06))); ctx.fill();
          for (k = 1; k <= 4; k++) { wireAt(pulseD - k * 0.12 * s, tmp); glowDot(sprWarm, tmp[0], tmp[1], 0.22 * s, 0.45 * (1 - k / 5)); }
          ctx.globalCompositeOperation = 'source-over';
        }

        // 3. fairy lights
        var rainbowQ = isSuper ? clamp01((t - ms(T.rainbow)) / 300) : 0;
        for (k = 0; k < bulbs.length; k++) {
          var B = bulbs[k], since = pulseD >= B.d ? 1 : 0, bci = k % BULB_COLS.length, spr = bulbSpr[bci];
          var tOn = 0;
          if (since) { var frac = B.d / wire.len; tOn = t - (ms(T.pulse[0]) + Math.pow(frac, 1 / 1.35) * (ms(T.pulse[1]) - ms(T.pulse[0]))); }
          var pop = since ? Math.exp(-Math.max(0, tOn) / 140) : 0;
          var lit = since ? 0.75 + 0.25 * Math.sin(t * 0.004 + B.ph) : 0;
          if (rainbowQ > 0) {
            var ci = (k + Math.floor((t - ms(T.rainbow)) / 110)) % RAINBOW.length;
            if (rainbowQ >= 0.5) { bci = BULB_COLS.length + ci; spr = rainSpr[ci]; }
            var chase = 0.5 + 0.5 * Math.cos((k * 0.9 - (t - ms(T.rainbow)) * 0.012));
            lit = lerp(lit, 0.45 + 0.55 * chase, rainbowQ);
          }
          drawBulb(B, t, lit, bci, spr, pop);
        }

        // 4. the star lamp
        drawLamp(t, lampOn, flash);
        if (sinceL > 0 && sinceL < 1000) {
          var lxp = X(LAMP.x), lyp = Y(LAMP.y), lr = LAMP.r * s;
          ctx.globalCompositeOperation = 'lighter';
          for (k = 0; k < 2; k++) {
            var rq = (sinceL - k * 130) / 650;
            if (rq <= 0 || rq >= 1) continue;
            ctx.strokeStyle = hexA(k ? accent : '#FFF6D2', 0.8 * Math.pow(1 - rq, 1.4));
            ctx.lineWidth = (1 + 3 * (1 - rq)) * unit * 1.4 + 0.5;
            ctx.beginPath(); ctx.arc(lxp, lyp, lr * (1.2 + 1.7 * easeOut(rq)), 0, TAU); ctx.stroke();
          }
          var kq = clamp01(sinceL / 750);
          for (k = 0; k < popSparks.length; k++) {
            var P = popSparks[k], kr = lr * (1.25 + 1.35 * easeOut(kq)) * P.sp;
            ctx.fillStyle = hexA(k % 3 === 0 ? accent : k % 3 === 1 ? '#FFFFFF' : glow, 1 - kq);
            sparkPath(ctx, lxp + Math.cos(P.a) * kr, lyp + Math.sin(P.a) * kr, s * 0.09 * (1 - kq * 0.5)); ctx.fill();
          }
          ctx.globalCompositeOperation = 'source-over';
        }

        // 5. the wheel, back half
        drawWheel(t, ang, spd);

        // 6. hamsters
        var hxw = X(WHEEL.x), floorIn = Y(WHEEL.y - WHEEL.Ri) + 0.01 * s;
        var th0 = ms(T.hop[0]), th1 = ms(T.hop[1]);
        var phase = ang * 3.1;
        // a) running inside the wheel
        if (t < th0) {
          var lean = 0.08 + 0.1 * spd;
          // speed lines behind her
          if (spd > 0.3) {
            ctx.strokeStyle = 'rgba(255,255,255,' + (0.5 * (spd - 0.3)).toFixed(3) + ')'; ctx.lineWidth = Math.max(1.2, 0.025 * s); ctx.lineCap = 'round';
            ctx.beginPath();
            for (k = 0; k < 4; k++) {
              var ly2 = floorIn - (0.15 + k * 0.17) * hs, lx2 = hxw - 0.62 * hs - ((t * 0.9 + k * 47) % 60) / 60 * 0.1 * s;
              ctx.moveTo(lx2, ly2); ctx.lineTo(lx2 - (0.22 + 0.2 * spd) * s * (k % 2 ? 0.7 : 1), ly2);
            }
            ctx.stroke();
          }
          hamsterRun(hxw, floorIn, hs, { phase: phase, speed: spd, rot: -lean * 0.4, earBack: spd, bow: true, open: 1 }, GOLDIE);
        } else if (t < th1) {
          // b) the hop: out of the wheel in an arc, landing beside the dish
          var hq = (t - th0) / (th1 - th0), e = easeInOut(hq);
          var x0 = hxw, y0 = floorIn, x1 = X(SIT.x), y1 = gy;
          var hxp = lerp(x0, x1, e), hyp = lerp(y0, y1, e) - Math.sin(Math.PI * hq) * 1.5 * s;
          hamsterRun(hxp, hyp, hs, { phase: 0, speed: 0, rot: lerp(-0.35, 0.35, hq), fly: true, stretch: Math.sin(Math.PI * hq) * 0.8, earBack: 0.8, bow: true, open: 1 }, GOLDIE);
        } else {
          // c) sitting: land, reach into the dish, hold the seed, stuff it into her cheek, beam
          var sinceLand = t - th1;
          var squash = sinceLand < 380 ? Math.exp(-sinceLand / 90) * Math.cos(sinceLand * 0.02) * 0.9 : 0;
          var rq2 = prog(t, T.reach), hq2 = prog(t, T.hold), sq = prog(t, T.stuff), pq2 = prog(t, T.puff);
          var reach = Math.sin(Math.PI * Math.min(1, rq2 * 1.0)) * (rq2 < 1 ? 1 : 0);
          reach = rq2 < 0.5 ? easeInOut(rq2 * 2) : 1 - easeInOut((rq2 - 0.5) * 2) * 0;
          if (hq2 > 0) reach = 1 - easeInOut(hq2);
          var beamF = t > ms(T.beam) ? clamp01((t - ms(T.beam)) / 200) : 0;
          var puff = pq2 > 0 ? elasticOut(pq2) * 1.0 : 0;
          var bl = (t - ms(T.blink)) / 170, open = bl > 0 && bl < 1 ? Math.abs(Math.cos(bl * Math.PI)) : 1;
          var bounce = beamF > 0 ? Math.abs(Math.sin((t - ms(T.beam)) * 0.008)) * 0.06 * Math.exp(-(t - ms(T.beam)) / 900) : 0;
          if (isSuper && t > ms(T.cheer)) bounce += Math.abs(Math.sin((t - ms(T.cheer)) * 0.009)) * 0.07;
          // dust puff on landing
          if (sinceLand < 450) {
            var dq = sinceLand / 450;
            ctx.fillStyle = 'rgba(255,236,200,' + (0.45 * (1 - dq)).toFixed(3) + ')';
            for (k = 0; k < dust.length; k++) {
              var D = dust[k], dr2 = (0.35 + 0.6 * easeOut(dq) * D.sp) * s;
              ctx.beginPath(); ctx.arc(X(SIT.x) + Math.cos(D.a) * dr2, gy - 0.05 * s + Math.sin(D.a) * dr2 * 0.25, (0.07 + 0.08 * dq) * s, 0, TAU); ctx.fill();
            }
          }
          hamsterSit(X(SIT.x), gy, hs, {
            squash: squash, lean: 0.22 * reach * (1 - beamF) - 0.06 * beamF, reach: reach, hold: hq2 > 0 && sq < 1 ? 1 : 0,
            stuff: sq, puff: puff, beam: beamF, open: open, tilt: -0.12 * beamF + Math.sin(t * 0.004) * 0.03,
            seed: hq2 > 0 ? (sq < 0.42 ? 1 : clamp01((0.6 - sq) / 0.18)) : 0, bow: true, bounce: bounce,
            lookX: rq2 > 0 && rq2 < 1 ? 0.6 : 0.2, lookY: rq2 > 0 && rq2 < 1 ? 0.6 : -0.2 }, GOLDIE);
          // beaming: sparkles + little hearts pop around her head
          var sb = t - ms(T.beam);
          if (sb > 0 && sb < 1400) {
            var bq = sb / 1400, cxh = X(SIT.x), cyh = gy - 0.95 * hs;
            ctx.globalCompositeOperation = 'lighter';
            glowDot(sprPink, cxh, cyh, hs * (0.9 + 0.4 * easeOut(bq)), 0.35 * (1 - bq));
            ctx.globalCompositeOperation = 'source-over';
            for (k = 0; k < joy.length; k++) {
              var J = joy[k], jq = clamp01((sb - J.dl) / 1100);
              if (jq <= 0 || jq >= 1) continue;
              var jr = hs * (0.55 + 0.6 * easeOut(jq)) * J.sp;
              var jx = cxh + Math.cos(J.a) * jr, jy = cyh + Math.sin(J.a) * jr - jq * 0.25 * s;
              var ja = jq < 0.7 ? 1 : 1 - (jq - 0.7) / 0.3;
              if (J.heart) {
                ctx.fillStyle = hexA(bowCol, ja); heartShape(ctx, jx, jy, 0.12 * s * (0.6 + 0.4 * easeOutBack(clamp01(jq * 3)))); ctx.fill();
                ctx.fillStyle = 'rgba(255,255,255,' + (0.6 * ja).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(jx - 0.04 * s, jy - 0.03 * s, 0.025 * s, 0, TAU); ctx.fill();
              } else {
                ctx.globalCompositeOperation = 'lighter';
                ctx.fillStyle = hexA(k % 3 ? '#FFFFFF' : accent, ja); sparkPath(ctx, jx, jy, 0.1 * s * (1 - jq * 0.4)); ctx.fill();
                ctx.globalCompositeOperation = 'source-over';
              }
            }
          }
          // the cheek "pomf!" — a little burst at the puffed cheek
          var pfq = pq2 > 0 ? clamp01((t - ms(T.puff[0])) / 420) : 0;
          if (pfq > 0 && pfq < 1) {
            var chx = X(SIT.x) + 0.46 * hs, chy = gy - 0.76 * hs;
            ctx.strokeStyle = 'rgba(255,255,255,' + (0.9 * (1 - pfq)).toFixed(3) + ')'; ctx.lineWidth = Math.max(1.5, 0.035 * s); ctx.lineCap = 'round';
            ctx.beginPath();
            for (k = 0; k < 3; k++) {
              var ca = -0.75 + k * 0.6, c0 = 0.4 * hs + 0.14 * hs * easeOut(pfq), c1 = c0 + 0.16 * hs;
              ctx.moveTo(chx + Math.cos(ca) * c0, chy + Math.sin(ca) * c0); ctx.lineTo(chx + Math.cos(ca) * c1, chy + Math.sin(ca) * c1);
            }
            ctx.stroke();
          }
        }
        // d) super: a second hamster jumps onto the wheel and runs
        if (isSuper) {
          var j0 = ms(T.jump2[0]), j1 = ms(T.jump2[1]);
          if (t > j0) {
            var hs2 = hs * 0.86;
            if (t < j1) {
              var jq2 = (t - j0) / (j1 - j0), je = easeInOut(jq2);
              var sx0 = Math.min(-0.8 * hs2, hxw - 2.4 * s), sy0 = gy - 0.2 * s;
              var jx2 = lerp(sx0, hxw, je), jy2 = lerp(sy0, floorIn, je) - Math.sin(Math.PI * jq2) * 1.3 * s;
              hamsterRun(jx2, jy2, hs2, { phase: 0, speed: 0, rot: lerp(-0.4, 0.2, jq2), fly: true, stretch: Math.sin(Math.PI * jq2) * 0.8, earBack: 0.7, open: 1 }, SILVER);
            } else {
              var spd2 = wheelSpeed(t);
              hamsterRun(hxw, floorIn, hs2, { phase: ang * 3.1, speed: spd2, rot: -(0.08 + 0.1 * spd2) * 0.4, earBack: spd2, open: 1, happy: t - j1 > 500 }, SILVER);
            }
          }
        }

        // 8. super: seeds + hearts rain down (fading in under the clear line)
        if (isSuper) {
          var r0 = ms(T.rain[0]), r1 = ms(T.rain[1]);
          if (t > r0) {
            for (k = 0; k < rain.length; k++) {
              var Rn = rain[k], st0 = lerp(r0, r1, Rn.at), rt = (t - st0) / 1000;
              if (rt <= 0) continue;
              var ry = top + rt * Rn.sp * 2.6 * s, rx = Rn.x * W + Math.sin(rt * 2.2 + Rn.ph) * 0.25 * s;
              var rsz = 0.15 * s * Rn.size;
              var ra = clamp01((ry - top - rsz * 1.5) / (0.5 * s)) * clamp01((gy + 0.3 * s - ry) / (0.4 * s)) * clamp01((dur - t) / 400);
              if (ra <= 0) continue;
              ctx.globalCompositeOperation = 'lighter';
              glowDot(Rn.heart ? sprPink : sprWarm, rx, ry, rsz * 2.6, 0.4 * ra * clamp01((ry - top - rsz * 2.6) / (0.4 * s)));
              ctx.globalCompositeOperation = 'source-over';
              ctx.globalAlpha = ra;
              if (Rn.heart) {
                ctx.save(); ctx.translate(rx, ry); ctx.rotate(Math.sin(rt * 3 + Rn.ph) * 0.3);
                heartShape(ctx, 0, 0, rsz * 1.15); ctx.fillStyle = Rn.col; ctx.fill();
                ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.arc(-rsz * 0.4, -rsz * 0.3, rsz * 0.22, 0, TAU); ctx.fill();
                ctx.restore();
              } else drawSeed(ctx, rx, ry, rsz, Rn.rot + Rn.vr * rt);
              ctx.globalAlpha = 1;
            }
          }
        }

        // 9. praise + points
        var tq = clamp01((t - txtAt) / 320);
        txt.style.transform = 'translate(-50%,-50%) scale(' + (tq > 0 ? easeOutBack(tq) * (1 + 0.03 * Math.sin(t * 0.004)) : 0) + ')';
        txt.style.opacity = String(Math.min(tq * 2, 1) * gFade);
        if (ptsEl) {
          var pq3 = clamp01((t - txtAt - 280) / 300);
          ptsEl.style.transform = 'translate(-50%,-50%) scale(' + (pq3 > 0 ? easeOutBack(pq3) : 0) + ')';
          ptsEl.style.opacity = String(Math.min(pq3 * 2, 1) * gFade);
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
        for (var bi = 0; bi < bulbOff.length; bi++) { bulbOff[bi].width = bulbOff[bi].height = 0; bulbOn[bi].width = bulbOn[bi].height = 0; }
        bulbOff = bulbOn = null;
        bulbSpr = rainSpr = null; sprWarm = sprPink = null;
      };
    }
  });
})();
