/* success-capybara-spa.js — מסך הצלחה: קַפִּיבָּרָה בַּמַּעְיָן הַחַם ♨️
   לילה חורפי בגן יפני: מעיין חם עגול ומהביל, מוקף אבנים חלקות ומעוגלות עם כיפות
   שלג, פנס אבן שחלונו זוהר בחום, צינור במבוק מתנדנד (שִׁישִׁי-אוֹדוֹשִׁי) על השפה,
   ענף שזיף פורח ומושלג עם פירות יוזו, הרים רחוקים וירח גדול ורך. קפיברה עגולה
   וחומה עם חיוך ישנוני ושלו שוקעת לאט לתוך המים (טבעות אדוות מתפשטות), עוצמת
   עיניים ב"אָהְהְה..." מאושר עם סומק — ואז יוזו כתום קטן נושר מהענף ונוחת לה על
   הראש: העיניים נפתחות בהפתעה, ומיד היא מאזנת אותו בגאווה בעיניים עצומות. האדים
   עולים בסלסולים שהופכים ללבבות קטנים, וצינור הבמבוק נוטה, שופך ומקיש "טוֹק!"
   ששולח טבעת ניצוצות על פני המים.
   בסופר: קפיברה תינוקת חותרת אליה במים ומטפסת לה על הגב, אפרוח צהוב שנמנם על
   הענף מתעורר, עף ונוחת על ראש התינוקת (מגדל מצחיק של שלוש), הענף מיטלטל ועוד
   פירות יוזו נופלים ומתנדנדים במעיין, והאדים מתקבצים ללב אחד גדול וזוהר מעליהן.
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
  // deterministic randomness so the garden keeps its shape between resizes
  var seed = 1;
  function srnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function sr(a, b) { return a + srnd() * (b - a); }

  // ─── colours ───
  var MOM_C = { coat: '#B8774A', light: '#DDA474', shade: '#87512F', line: '#3C2114', muzzle: '#DDB08A', muzzleSh: '#BF8D63',
                nose: '#3E2418', noseTop: '#6E4636', earIn: '#D98C84', blush: 'rgba(255,112,138,', lid: '#C68655' };
  var BABY_C = { coat: '#CC9160', light: '#EFC194', shade: '#9C653C', line: '#43271A', muzzle: '#EECBA6', muzzleSh: '#D3A47A',
                 nose: '#47291C', noseTop: '#7A5040', earIn: '#EC9C98', blush: 'rgba(255,112,150,', lid: '#D89C6B' };

  // the big steam heart (super): 26 points spaced evenly along the classic heart curve
  var HEART = (function () {
    var N = 720, xs = [], ys = [], cl = [0], i, j = 0, k;
    for (i = 0; i <= N; i++) {
      var t = i / N * TAU, sn = Math.sin(t);
      xs.push(16 * sn * sn * sn);
      ys.push(-(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)));
      if (i) cl.push(cl[i - 1] + Math.sqrt((xs[i] - xs[i - 1]) * (xs[i] - xs[i - 1]) + (ys[i] - ys[i - 1]) * (ys[i] - ys[i - 1])));
    }
    var tot = cl[N], pts = [], out = [], top = 1e9, bot = -1e9;
    for (k = 0; k < 26; k++) {
      var want = tot * k / 26;
      while (cl[j + 1] < want) j++;
      var f = (want - cl[j]) / ((cl[j + 1] - cl[j]) || 1);
      pts.push([lerp(xs[j], xs[j + 1], f), lerp(ys[j], ys[j + 1], f)]);
    }
    for (k = 0; k < N; k += 10) out.push([xs[k], ys[k]]);
    for (k = 0; k <= N; k++) { top = Math.min(top, ys[k]); bot = Math.max(bot, ys[k]); }
    return { pts: pts, out: out, top: top, bot: bot };
  })();

  window.SUCCESS.styles.push({
    name: 'capybara-spa',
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
      var waterHi = mixHex('#A6F0E2', glow, 0.25), waterMid = mixHex('#2E9DA3', glow, 0.25), waterDk = mixHex('#0E2E40', primary, 0.12);
      var warm = mixHex('#FFB04E', accent, 0.35);
      var rockLt = mixHex('#9AA2BE', glow, 0.12), rockMid = mixHex('#59607E', primary, 0.06), rockDk = '#22263A';

      // ─── timeline (fractions of dur) ───
      var T = isSuper
        ? { sink: [0, 0.19], ahh: [0.18, 0.27], drop: [0.235, 0.3], surp: [0.3, 0.365], proud: 0.365, fill: [0, 0.33],
            tip: [0.33, 0.37], back: [0.37, 0.4], tok: 0.4, txt: 0.27, curl0: 0.28, blink: 0.1,
            paddle: [0.37, 0.52], climb: [0.52, 0.595], bHappy: 0.6, wake: 0.54, fly: [0.585, 0.675], rain: [0.59, 0.7],
            gather: [0.66, 0.79], heart: 0.79 }
        : { sink: [0, 0.29], ahh: [0.27, 0.4], drop: [0.36, 0.46], surp: [0.46, 0.55], proud: 0.55, fill: [0, 0.5],
            tip: [0.5, 0.56], back: [0.56, 0.6], tok: 0.6, txt: 0.38, curl0: 0.4, blink: 0.14 };
      function ms(f) { return f * dur; }
      function prog(t, r) { return r ? clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)) : 0; }

      // ─── canvas, DPR-aware, re-fitted on resize; static scenery pre-rendered off-DOM ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var back = document.createElement('canvas'), rim = document.createElement('canvas');
      var front = document.createElement('canvas'), brCv = document.createElement('canvas');
      var W = 0, H = 0, unit = 1, DPR = 1, s = 100;
      var Lx = {};
      var UP = isSuper ? 2.66 : 2.36, DOWN = 0.9, MK = 1.1;     // MK: mom's size in s units
      var rocksB = [], rocksF = [], hangs = [], blooms = [];

      function poolBackY(x) { var d = (x - Lx.px) / Lx.prx; return Math.abs(d) >= 1 ? Lx.pcy : Lx.pcy - Lx.pry * Math.sqrt(1 - d * d); }
      function bez(u, out) {
        var m = 1 - u, a = m * m * m, b = 3 * m * m * u, c = 3 * m * u * u, d = u * u * u;
        out[0] = a * Lx.b0[0] + b * Lx.b1[0] + c * Lx.b2[0] + d * Lx.b3[0];
        out[1] = a * Lx.b0[1] + b * Lx.b1[1] + c * Lx.b2[1] + d * Lx.b3[1];
        return out;
      }
      var BZ = [0, 0];
      function branchAtX(x) {       // the branch point above x (bisection; x(u) is monotonic)
        var lo = 0, hi = 1;
        for (var i = 0; i < 24; i++) { var mid = (lo + hi) / 2; if (bez(mid, BZ)[0] < x) lo = mid; else hi = mid; }
        bez(lo, BZ); return [BZ[0], BZ[1], lo];
      }

      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        var top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        s = Math.min((H * 0.985 - top) / (UP + DOWN), W / 3.5);
        var extra = Math.max(0, H * 0.985 - top - (UP + DOWN) * s);
        Lx.top = top;
        Lx.wy = top + UP * s + extra * 0.5;
        Lx.px = W / 2; Lx.cx = W / 2 + 0.42 * s;
        Lx.prx = Math.min(2.4 * s, W * 0.64); Lx.pry = Math.max(0.6 * s, Lx.prx * 0.28);
        Lx.pcy = Lx.wy + Lx.pry - 0.56 * s;             // the back edge stays 0.56 s behind her
        Lx.hor = Lx.wy - 0.92 * s;
        // a big soft moon, upper right
        Lx.mr = Math.min(0.44 * s + extra * 0.12, W * 0.15);
        Lx.mx = Math.min(W - Lx.mr * 1.3, Lx.px + 1.2 * s);
        Lx.my = Math.max(top + Lx.mr * 1.3, Lx.hor - 1.55 * s - extra * 0.45);
        // stone lantern (right, behind the rim) + bamboo spout (left, on the rim)
        Lx.lx = Math.min(Lx.px + 1.95 * s, W - 0.42 * s); Lx.ly = poolBackY(Lx.lx) - 0.1 * s;
        Lx.dx = Math.max(Lx.px - 1.78 * s, 0.5 * s); Lx.dy = poolBackY(Lx.dx) + 0.02 * s;
        // the blossom branch from the left edge, over her head, toward the moon
        var cx = Lx.cx, wy = Lx.wy;
        Lx.b0 = [-0.12 * s, wy - 1.98 * s]; Lx.b1 = [cx - 1.35 * s, wy - 2.3 * s];
        Lx.b2 = [cx - 0.15 * s, wy - 2.2 * s]; Lx.b3 = [cx + 1.0 * s, wy - 1.96 * s];
        // fruit hanging from it: [0] drops on her head; super: the others drop into the pool
        hangs.length = 0;
        var hx = [cx - 0.03 * MK * s, cx + 0.75 * s, cx - 1.45 * s, cx - 2.0 * s];
        for (var i = 0; i < hx.length; i++) {
          if (hx[i] < 0.22 * s || hx[i] > W - 0.2 * s || (!isSuper && (i === 1 || i === 3))) continue;
          var bp = branchAtX(hx[i]);
          var stem = (i ? 0.08 : 0.1) * s, r = (i ? 0.14 : 0.17) * s;
          var lxp = Math.max(Lx.px - Lx.prx * 0.8, Math.min(Lx.px + Lx.prx * 0.8, hx[i]));
          hangs.push({ x: bp[0], by: bp[1], y: bp[1] + stem + r * 0.95, r: r, main: i === 0, k: i,
                       lx: lxp, ly: wy + [0, 0.3, 0.42, 0.2][i] * s, ph: i * 1.7 });
        }
        Lx.chick = branchAtX(cx - 0.95 * s);
        // super: the big steam heart over mom + baby
        Lx.hk = 1.2 * s / 32;
        Lx.hcx = cx - 0.42 * s; Lx.hcy = wy - 1.46 * s - HEART.bot * Lx.hk;
        Lx.hp = HEART.pts.map(function (p) { return [Lx.hcx + p[0] * Lx.hk, Lx.hcy + p[1] * Lx.hk]; });
        // the rocks that ring the pool (back half behind her, front half in front)
        seed = 909;
        rocksB.length = 0; rocksF.length = 0;
        var th = Math.PI - 0.2, rx, ry;
        while (th < TAU + 0.2) {
          var sc = 1 + 0.3 * Math.abs(Math.cos(th));
          rx = s * sr(0.16, 0.26) * sc; ry = rx * sr(0.56, 0.72);
          var bx = Lx.px + (Lx.prx + 0.05 * s) * Math.cos(th), byy = Lx.pcy + (Lx.pry + 0.03 * s) * Math.sin(th) - ry * 0.42;
          if (bx > -rx && bx < W + rx) rocksB.push({ x: bx, y: byy, rx: rx, ry: ry, sn: srnd() < 0.55, j: [sr(0.9, 1.1), sr(0.9, 1.1), sr(0.9, 1.1), sr(0.9, 1.1), sr(0.9, 1.1)] });
          var dl = Math.sqrt(Lx.prx * Lx.prx * Math.sin(th) * Math.sin(th) + Lx.pry * Lx.pry * Math.cos(th) * Math.cos(th)) || 1;
          th += (rx * 1.45) / dl;
        }
        th = -0.2;
        while (th < Math.PI + 0.2) {
          var sc2 = 1 + 0.25 * Math.sin(th);
          rx = s * sr(0.22, 0.34) * sc2; ry = rx * sr(0.55, 0.68);
          var fx = Lx.px + (Lx.prx + 0.07 * s) * Math.cos(th), fy = Lx.pcy + (Lx.pry + 0.04 * s) * Math.sin(th) + ry * 0.3;
          if (fx > -rx && fx < W + rx) rocksF.push({ x: fx, y: fy, rx: rx, ry: ry, sn: srnd() < 0.6, j: [sr(0.9, 1.1), sr(0.9, 1.1), sr(0.9, 1.1), sr(0.9, 1.1), sr(0.9, 1.1)] });
          var dl2 = Math.sqrt(Lx.prx * Lx.prx * Math.sin(th) * Math.sin(th) + Lx.pry * Lx.pry * Math.cos(th) * Math.cos(th)) || 1;
          th += (rx * 1.5) / dl2;
        }
        rocksB.sort(function (a, b) { return a.y - b.y; });
        rocksF.sort(function (a, b) { return a.y - b.y; });
      }

      // ─── static scenery ───
      function rock(c, R) {
        var x = R.x, y = R.y, rx = R.rx, ry = R.ry, j = R.j, k, N = 10, pts = [];
        for (k = 0; k < N; k++) {
          var a = k / N * TAU, jj = j[k % 5], sy = Math.sin(a) > 0 ? 0.82 : 1;
          pts.push([x + Math.cos(a) * rx * jj, y + Math.sin(a) * ry * jj * sy]);
        }
        function path() {
          c.beginPath();
          c.moveTo((pts[N - 1][0] + pts[0][0]) / 2, (pts[N - 1][1] + pts[0][1]) / 2);
          for (var i = 0; i < N; i++) { var p = pts[i], q = pts[(i + 1) % N]; c.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
          c.closePath();
        }
        var g = c.createLinearGradient(x + rx * 0.3, y - ry, x - rx * 0.2, y + ry);
        g.addColorStop(0, rockLt); g.addColorStop(0.45, rockMid); g.addColorStop(1, rockDk);
        path(); c.fillStyle = g; c.fill();
        c.lineWidth = Math.max(1, 1.6 * unit); c.strokeStyle = 'rgba(8,10,24,.7)'; c.stroke();
        c.save(); path(); c.clip();
        // moonlit rim (upper right) + a soft speckle
        c.strokeStyle = 'rgba(225,235,255,.45)'; c.lineWidth = Math.max(1.2, rx * 0.09);
        c.beginPath(); c.ellipse(x - rx * 0.06, y + ry * 0.08, rx * 0.97, ry * 0.97, 0, -1.9, -0.35); c.stroke();
        c.fillStyle = 'rgba(255,255,255,.07)';
        for (k = 0; k < 4; k++) { c.beginPath(); c.arc(x + sr(-0.6, 0.6) * rx, y + sr(-0.3, 0.5) * ry, rx * sr(0.04, 0.08), 0, TAU); c.fill(); }
        // warm wet sheen near the water line
        c.fillStyle = hexA(waterHi, 0.12); c.beginPath(); c.ellipse(x, y + ry * 0.95, rx * 0.9, ry * 0.3, 0, 0, TAU); c.fill();
        c.restore();
        if (R.sn) {        // a soft snow cap with droopy scallops
          var top = y - ry * 0.98;
          c.beginPath();
          c.ellipse(x - rx * 0.02, y + ry * 0.02, rx * 1.0, ry * 1.04, 0, Math.PI + 0.45, TAU - 0.4);
          var ex = x + Math.cos(-0.4) * rx, ey = y + Math.sin(-0.4) * ry;
          c.lineTo(ex, ey);
          c.quadraticCurveTo(x + rx * 0.5, y - ry * 0.25, x + rx * 0.25, y - ry * 0.45);
          c.quadraticCurveTo(x + rx * 0.05, y - ry * 0.2, x - rx * 0.15, y - ry * 0.48);
          c.quadraticCurveTo(x - rx * 0.45, y - ry * 0.3, x - rx * 0.72, y - ry * 0.42);
          c.closePath();
          var sg = c.createLinearGradient(0, top, 0, y - ry * 0.2);
          sg.addColorStop(0, '#FFFFFF'); sg.addColorStop(1, mixHex('#C9D6F2', glow, 0.15));
          c.fillStyle = sg; c.fill();
          c.lineWidth = Math.max(0.8, 1.1 * unit); c.strokeStyle = 'rgba(120,140,190,.55)'; c.stroke();
          c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(x + rx * 0.2, top + ry * 0.16, rx * 0.2, ry * 0.07, -0.15, 0, TAU); c.fill();
        }
      }
      function bambooSeg(c, x0, y0, x1, y1, r, nodes) {    // a bamboo pipe from (x0,y0) to (x1,y1)
        var dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy), a = Math.atan2(dy, dx);
        c.save(); c.translate(x0, y0); c.rotate(a);
        var g = c.createLinearGradient(0, -r, 0, r);
        g.addColorStop(0, '#A9C779'); g.addColorStop(0.35, '#6F9445'); g.addColorStop(1, '#2C4620');
        c.beginPath(); c.moveTo(0, -r); c.lineTo(L, -r); c.lineTo(L, r); c.lineTo(0, r); c.closePath();
        c.fillStyle = g; c.fill(); c.lineWidth = Math.max(1, r * 0.22); c.strokeStyle = '#1E2E16'; c.stroke();
        for (var i = 0; i < nodes.length; i++) {
          var nx = nodes[i] * L;
          c.fillStyle = '#2E4A1F'; c.fillRect(nx - r * 0.18, -r, r * 0.36, r * 2);
          c.fillStyle = 'rgba(220,240,170,.5)'; c.fillRect(nx + r * 0.18, -r * 0.85, r * 0.14, r * 0.9);
        }
        c.restore();
      }
      function lantern(c, x, y, u) {       // tōrō: base, pillar, platform, light box, curled roof, jewel; snow on the roof
        var stoneL = mixHex('#9097B0', glow, 0.1), stoneD = '#3A3F57', ln = 'rgba(10,12,26,.85)';
        function box(cx, cy, w, h, rr) {
          var g = c.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
          g.addColorStop(0, stoneD); g.addColorStop(0.55, stoneL); g.addColorStop(1, mixHex(stoneL, warm, 0.25));
          c.beginPath();
          c.moveTo(cx - w / 2 + rr, cy - h / 2); c.lineTo(cx + w / 2 - rr, cy - h / 2); c.quadraticCurveTo(cx + w / 2, cy - h / 2, cx + w / 2, cy - h / 2 + rr);
          c.lineTo(cx + w / 2, cy + h / 2 - rr); c.quadraticCurveTo(cx + w / 2, cy + h / 2, cx + w / 2 - rr, cy + h / 2);
          c.lineTo(cx - w / 2 + rr, cy + h / 2); c.quadraticCurveTo(cx - w / 2, cy + h / 2, cx - w / 2, cy + h / 2 - rr);
          c.lineTo(cx - w / 2, cy - h / 2 + rr); c.quadraticCurveTo(cx - w / 2, cy - h / 2, cx - w / 2 + rr, cy - h / 2); c.closePath();
          c.fillStyle = g; c.fill(); c.lineWidth = Math.max(1, 1.5 * unit); c.strokeStyle = ln; c.stroke();
        }
        box(x, y - 0.06 * u, 0.5 * u, 0.12 * u, 0.04 * u);             // base
        box(x, y - 0.33 * u, 0.15 * u, 0.44 * u, 0.03 * u);            // pillar
        box(x, y - 0.6 * u, 0.42 * u, 0.1 * u, 0.035 * u);             // platform
        box(x, y - 0.8 * u, 0.3 * u, 0.3 * u, 0.03 * u);               // light box
        // glowing window
        var wg = c.createRadialGradient(x, y - 0.79 * u, 0.01 * u, x, y - 0.8 * u, 0.12 * u);
        wg.addColorStop(0, '#FFF6D8'); wg.addColorStop(0.45, mixHex('#FFD27A', accent, 0.3)); wg.addColorStop(1, warm);
        c.fillStyle = wg; c.fillRect(x - 0.085 * u, y - 0.9 * u, 0.17 * u, 0.19 * u);
        c.strokeStyle = ln; c.lineWidth = Math.max(1, 1.4 * unit); c.strokeRect(x - 0.085 * u, y - 0.9 * u, 0.17 * u, 0.19 * u);
        c.strokeStyle = 'rgba(80,40,10,.55)'; c.lineWidth = Math.max(0.8, 1 * unit);
        c.beginPath(); c.moveTo(x, y - 0.9 * u); c.lineTo(x, y - 0.71 * u); c.stroke();
        // roof with curled corners
        var rg = c.createLinearGradient(0, y - 1.12 * u, 0, y - 0.94 * u);
        rg.addColorStop(0, stoneL); rg.addColorStop(1, stoneD);
        c.beginPath();
        c.moveTo(x - 0.38 * u, y - 0.95 * u);
        c.quadraticCurveTo(x - 0.4 * u, y - 1.02 * u, x - 0.33 * u, y - 1.0 * u);
        c.quadraticCurveTo(x - 0.16 * u, y - 1.06 * u, x - 0.06 * u, y - 1.17 * u);
        c.lineTo(x + 0.06 * u, y - 1.17 * u);
        c.quadraticCurveTo(x + 0.16 * u, y - 1.06 * u, x + 0.33 * u, y - 1.0 * u);
        c.quadraticCurveTo(x + 0.4 * u, y - 1.02 * u, x + 0.38 * u, y - 0.95 * u);
        c.quadraticCurveTo(x, y - 0.92 * u, x - 0.38 * u, y - 0.95 * u); c.closePath();
        c.fillStyle = rg; c.fill(); c.lineWidth = Math.max(1, 1.5 * unit); c.strokeStyle = ln; c.stroke();
        // jewel on top
        c.beginPath(); c.moveTo(x, y - 1.33 * u);
        c.quadraticCurveTo(x + 0.08 * u, y - 1.22 * u, x + 0.055 * u, y - 1.17 * u); c.lineTo(x - 0.055 * u, y - 1.17 * u);
        c.quadraticCurveTo(x - 0.08 * u, y - 1.22 * u, x, y - 1.33 * u); c.closePath();
        c.fillStyle = stoneL; c.fill(); c.strokeStyle = ln; c.stroke();
        // snow on the roof
        c.beginPath();
        c.moveTo(x - 0.34 * u, y - 1.0 * u);
        c.quadraticCurveTo(x - 0.16 * u, y - 1.08 * u, x - 0.05 * u, y - 1.2 * u);
        c.quadraticCurveTo(x, y - 1.23 * u, x + 0.05 * u, y - 1.2 * u);
        c.quadraticCurveTo(x + 0.16 * u, y - 1.08 * u, x + 0.34 * u, y - 1.0 * u);
        c.quadraticCurveTo(x + 0.25 * u, y - 0.99 * u, x + 0.2 * u, y - 1.02 * u);
        c.quadraticCurveTo(x + 0.12 * u, y - 0.98 * u, x + 0.04 * u, y - 1.04 * u);
        c.quadraticCurveTo(x - 0.06 * u, y - 0.99 * u, x - 0.15 * u, y - 1.03 * u);
        c.quadraticCurveTo(x - 0.25 * u, y - 0.98 * u, x - 0.34 * u, y - 1.0 * u); c.closePath();
        c.fillStyle = '#F4F8FF'; c.fill(); c.strokeStyle = 'rgba(120,140,190,.6)'; c.lineWidth = Math.max(0.8, unit); c.stroke();
        // snow on the platform + base
        c.fillStyle = '#EEF3FF';
        c.beginPath(); c.ellipse(x, y - 0.655 * u, 0.2 * u, 0.025 * u, 0, Math.PI, TAU); c.fill();
        c.beginPath(); c.ellipse(x, y - 0.12 * u, 0.24 * u, 0.025 * u, 0, Math.PI, TAU); c.fill();
      }
      function mkBlossom() {             // plum blossom sprite: five round petals, golden stamens
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'); g.translate(32, 32);
        for (var k = 0; k < 5; k++) {
          var a = -Math.PI / 2 + k * TAU / 5, px = Math.cos(a) * 14, py = Math.sin(a) * 14;
          var pg = g.createRadialGradient(px * 0.4, py * 0.4, 1, px, py, 13);
          pg.addColorStop(0, '#FFFFFF'); pg.addColorStop(0.6, mixHex('#FFD3E4', pink, 0.25)); pg.addColorStop(1, mixHex('#FF9CC4', pink, 0.4));
          g.fillStyle = pg; g.beginPath(); g.arc(px, py, 12, 0, TAU); g.fill();
          g.strokeStyle = 'rgba(190,70,120,.55)'; g.lineWidth = 1.4; g.stroke();
        }
        g.fillStyle = '#FFF0F6'; g.beginPath(); g.arc(0, 0, 7, 0, TAU); g.fill();
        g.strokeStyle = '#E8A21F'; g.lineWidth = 1.2;
        for (k = 0; k < 9; k++) {
          var b = k / 9 * TAU;
          g.beginPath(); g.moveTo(Math.cos(b) * 2, Math.sin(b) * 2); g.lineTo(Math.cos(b) * 7.5, Math.sin(b) * 7.5); g.stroke();
          g.fillStyle = '#FFC93A'; g.beginPath(); g.arc(Math.cos(b) * 8, Math.sin(b) * 8, 1.6, 0, TAU); g.fill();
        }
        g.fillStyle = '#FF7FAE'; g.beginPath(); g.arc(0, 0, 2.6, 0, TAU); g.fill();
        return c;
      }
      var blossomSpr = mkBlossom();

      function buildLayers() {
        var lay = [back, rim, front, brCv], i, x, y;
        for (i = 0; i < 4; i++) { lay[i].width = cv.width; lay[i].height = cv.height; }
        var b = back.getContext('2d'), r = rim.getContext('2d'), f = front.getContext('2d'), br = brCv.getContext('2d');
        b.setTransform(DPR, 0, 0, DPR, 0, 0); r.setTransform(DPR, 0, 0, DPR, 0, 0);
        f.setTransform(DPR, 0, 0, DPR, 0, 0); br.setTransform(DPR, 0, 0, DPR, 0, 0);
        seed = 4242;
        var top = Lx.top, hor = Lx.hor, mx = Lx.mx, my = Lx.my, mr = Lx.mr;
        // night-sky wash rising toward the hills (fades out well under the text)
        var sk = b.createLinearGradient(0, top, 0, hor);
        sk.addColorStop(0, hexA(glow, 0)); sk.addColorStop(0.6, hexA(mixHex(glow, primary, 0.4), 0.06)); sk.addColorStop(1, hexA(glow, 0.15));
        b.fillStyle = sk; b.fillRect(0, top, W, hor - top + 2);
        for (i = 0; i < 90; i++) {
          x = srnd() * W; y = top + srnd() * (hor - top);
          b.fillStyle = 'rgba(255,255,255,' + sr(0.12, 0.5).toFixed(2) + ')';
          b.beginPath(); b.arc(x, y, sr(0.4, 1.1) * Math.max(0.8, unit), 0, TAU); b.fill();
        }
        // the moon: halo, pearly disc, faint maria
        var hg = b.createRadialGradient(mx, my, mr * 0.9, mx, my, mr * 1.9);
        hg.addColorStop(0, 'rgba(255,244,220,.28)'); hg.addColorStop(0.3, 'rgba(255,238,210,.09)'); hg.addColorStop(1, 'rgba(255,238,210,0)');
        b.fillStyle = hg; b.beginPath(); b.arc(mx, my, mr * 1.9, 0, TAU); b.fill();
        // (the halo fades out before the clear line, so nothing glows behind the praise)
        var er = b.createLinearGradient(0, top - 20, 0, top + 14);
        er.addColorStop(0, 'rgba(0,0,0,1)'); er.addColorStop(1, 'rgba(0,0,0,0)');
        b.globalCompositeOperation = 'destination-out'; b.fillStyle = er; b.fillRect(0, 0, W, top + 14);
        b.globalCompositeOperation = 'source-over';
        var dg =b.createRadialGradient(mx - mr * 0.3, my - mr * 0.35, mr * 0.1, mx, my, mr);
        dg.addColorStop(0, '#FFFFF4'); dg.addColorStop(0.6, mixHex('#FCF1D6', accent, 0.1)); dg.addColorStop(1, mixHex('#EAD8AE', accent, 0.18));
        b.fillStyle = dg; b.beginPath(); b.arc(mx, my, mr, 0, TAU); b.fill();
        b.fillStyle = 'rgba(200,180,140,.2)';
        [[-0.32, -0.2, 0.26, 0.2], [0.22, 0.12, 0.3, 0.22], [-0.05, 0.45, 0.16, 0.11], [0.4, -0.38, 0.12, 0.1], [-0.45, 0.25, 0.1, 0.08]].forEach(function (q) {
          b.beginPath(); b.ellipse(mx + q[0] * mr, my + q[1] * mr, q[2] * mr, q[3] * mr, 0.3, 0, TAU); b.fill();
        });
        b.strokeStyle = 'rgba(255,255,240,.55)'; b.lineWidth = Math.max(1, mr * 0.025);
        b.beginPath(); b.arc(mx, my, mr * 0.985, 0, TAU); b.stroke();
        // far snowy mountains (two layers)
        function ridge(c, base, peaks, col, rimC, snow) {
          function yAt(xx) {
            var h = 0;
            for (var k = 0; k < peaks.length; k++) {
              var p = peaks[k], d = Math.abs(xx - p[0]) / p[2];
              if (d < 1) h = Math.max(h, p[1] * Math.pow(1 - d, 1.25) * (1 - 0.18 * Math.pow(1 - d, 8)));
            }
            return base - h;
          }
          c.fillStyle = col; c.beginPath(); c.moveTo(-5, base + 4);
          for (var xx = -5; xx <= W + 10; xx += 4) c.lineTo(xx, yAt(xx));
          c.lineTo(W + 10, base + 4); c.closePath(); c.fill();
          if (snow) {     // snow caps: the top of each peak, lighter
            c.save(); c.clip();
            peaks.forEach(function (p) {
              var cap = p[1] * 0.34, sy0 = base - p[1];
              var sgr = c.createLinearGradient(0, sy0, 0, sy0 + cap);
              sgr.addColorStop(0, hexA(mixHex('#E4ECFF', glow, 0.15), 0.55)); sgr.addColorStop(1, hexA('#E4ECFF', 0));
              c.fillStyle = sgr; c.beginPath();
              c.moveTo(p[0] - p[2] * 0.4, sy0 + cap); c.lineTo(p[0], sy0 - 2);
              c.lineTo(p[0] + p[2] * 0.4, sy0 + cap); c.closePath(); c.fill();
            });
            c.restore();
          }
          c.strokeStyle = rimC; c.lineWidth = Math.max(1, 1.3 * unit); c.beginPath();
          for (xx = -5; xx <= W + 10; xx += 4) { if (xx === -5) c.moveTo(xx, yAt(xx)); else c.lineTo(xx, yAt(xx)); }
          c.stroke();
        }
        var pk = [];
        for (x = -0.4 * s; x < W + 0.6 * s; x += s * sr(0.9, 1.4)) pk.push([x, s * sr(0.55, 0.95), s * sr(0.9, 1.4)]);
        ridge(b, hor + 0.02 * s, pk, mixHex('#2A3060', glow, 0.14), hexA(mixHex(glow, '#FFFFFF', 0.5), 0.3), true);
        var pk2 = [];
        for (x = -0.2 * s; x < W + 0.6 * s; x += s * sr(0.7, 1.1)) pk2.push([x, s * sr(0.22, 0.42), s * sr(0.7, 1.1)]);
        ridge(b, hor + 0.04 * s, pk2, mixHex('#1C2148', primary, 0.08), hexA(mixHex(glow, '#FFFFFF', 0.4), 0.28), false);
        // mist along the foot of the hills
        var fg = b.createLinearGradient(0, hor - 0.35 * s, 0, hor + 0.1 * s);
        fg.addColorStop(0, hexA(glow, 0)); fg.addColorStop(1, hexA(mixHex(glow, '#FFFFFF', 0.4), 0.16));
        b.fillStyle = fg; b.fillRect(0, hor - 0.35 * s, W, 0.45 * s);
        // snowy garden floor
        var gg = b.createLinearGradient(0, hor, 0, H);
        gg.addColorStop(0, mixHex('#5A6690', glow, 0.15)); gg.addColorStop(0.25, mixHex('#353E66', glow, 0.1)); gg.addColorStop(1, '#141830');
        b.fillStyle = gg; b.beginPath(); b.moveTo(-5, H + 5);
        for (x = -5; x <= W + 10; x += 8) b.lineTo(x, hor + 0.03 * s * Math.sin(x / W * 6 + 1) + 0.02 * s);
        b.lineTo(W + 10, H + 5); b.closePath(); b.fill();
        b.strokeStyle = 'rgba(230,240,255,.35)'; b.lineWidth = Math.max(1, 1.4 * unit); b.beginPath();
        for (x = -5; x <= W + 10; x += 8) { y = hor + 0.03 * s * Math.sin(x / W * 6 + 1) + 0.02 * s; if (x === -5) b.moveTo(x, y); else b.lineTo(x, y); }
        b.stroke();
        for (i = 0; i < 120; i++) {
          x = srnd() * W; y = hor + 0.05 * s + Math.pow(srnd(), 1.3) * (H - hor);
          b.fillStyle = i % 3 ? 'rgba(255,255,255,.1)' : 'rgba(10,14,34,.25)';
          b.beginPath(); b.ellipse(x, y, sr(2, 6) * unit + 1, sr(0.8, 2) * unit + 0.5, 0, 0, TAU); b.fill();
        }
        // warm lantern light + teal pool glow on the snow
        b.save(); b.translate(Lx.lx, Lx.ly - 0.1 * s); b.scale(1.5 * s, 0.6 * s);
        var lg = b.createRadialGradient(0, 0, 0, 0, 0, 1);
        lg.addColorStop(0, hexA(warm, 0.3)); lg.addColorStop(1, hexA(warm, 0));
        b.fillStyle = lg; b.beginPath(); b.arc(0, 0, 1, 0, TAU); b.fill(); b.restore();
        b.save(); b.translate(Lx.px, Lx.pcy); b.scale(Lx.prx * 1.35, Lx.pry * 1.7);
        var pgl = b.createRadialGradient(0, 0, 0.6, 0, 0, 1);
        pgl.addColorStop(0, hexA(waterHi, 0.2)); pgl.addColorStop(1, hexA(waterHi, 0));
        b.fillStyle = pgl; b.beginPath(); b.arc(0, 0, 1, 0, TAU); b.fill(); b.restore();
        // the pool: dark lip, milky turquoise water, shadow under the back rim
        b.fillStyle = 'rgba(6,10,24,.75)';
        b.beginPath(); b.ellipse(Lx.px, Lx.pcy, Lx.prx + 0.06 * s, Lx.pry + 0.04 * s, 0, 0, TAU); b.fill();
        b.save();
        b.beginPath(); b.ellipse(Lx.px, Lx.pcy, Lx.prx, Lx.pry, 0, 0, TAU); b.clip();
        b.save(); b.translate(Lx.px, Lx.pcy + Lx.pry * 0.1); b.scale(Lx.prx, Lx.pry * 1.1);
        var wgr = b.createRadialGradient(0, 0, 0, 0, 0, 1);
        wgr.addColorStop(0, mixHex(waterHi, waterMid, 0.35)); wgr.addColorStop(0.55, waterMid); wgr.addColorStop(1, waterDk);
        b.fillStyle = wgr; b.fillRect(-1.2, -1.2, 2.4, 2.4); b.restore();
        var bs = b.createLinearGradient(0, Lx.pcy - Lx.pry, 0, Lx.pcy);
        bs.addColorStop(0, 'rgba(4,14,26,.6)'); bs.addColorStop(1, 'rgba(4,14,26,0)');
        b.fillStyle = bs; b.fillRect(Lx.px - Lx.prx, Lx.pcy - Lx.pry, Lx.prx * 2, Lx.pry);
        b.restore();

        // ── rim layer: lantern behind the rim, the back rocks, the bamboo spout's frame ──
        lantern(r, Lx.lx, Lx.ly, s);
        for (i = 0; i < rocksB.length; i++) rock(r, rocksB[i]);
        var dx = Lx.dx, dy = Lx.dy;
        // the feeder pipe (kakei) on a crossed stake, coming in from the left
        r.lineCap = 'round';
        r.strokeStyle = '#3B2A1C'; r.lineWidth = Math.max(2, 0.032 * s);
        r.beginPath(); r.moveTo(dx - 0.6 * s, dy + 0.02 * s); r.lineTo(dx - 0.3 * s, dy - 1.0 * s);
        r.moveTo(dx - 0.24 * s, dy + 0.02 * s); r.lineTo(dx - 0.55 * s, dy - 1.0 * s); r.stroke();
        r.strokeStyle = 'rgba(220,190,150,.35)'; r.lineWidth = Math.max(1, 0.01 * s); r.stroke();
        bambooSeg(r, dx - 1.25 * s, dy - 1.0 * s, dx + 0.6 * s, dy - 0.83 * s, 0.036 * s, [0.3, 0.62, 0.9]);
        r.strokeStyle = '#C9B48A'; r.lineWidth = Math.max(1.2, 0.014 * s);       // rope lashing
        r.beginPath(); r.moveTo(dx - 0.47 * s, dy - 0.99 * s); r.lineTo(dx - 0.38 * s, dy - 0.9 * s); r.moveTo(dx - 0.38 * s, dy - 0.99 * s); r.lineTo(dx - 0.47 * s, dy - 0.9 * s); r.stroke();
        r.fillStyle = '#132010'; r.beginPath(); r.ellipse(dx + 0.6 * s, dy - 0.83 * s, 0.014 * s, 0.034 * s, 0.14, 0, TAU); r.fill();
        r.fillStyle = '#F2F6FF'; r.beginPath(); r.ellipse(dx - 0.2 * s, dy - 0.97 * s, 0.12 * s, 0.022 * s, 0.09, Math.PI, TAU); r.fill();
        // the pivot post
        bambooSeg(r, dx, dy + 0.02 * s, dx, dy - 0.5 * s, 0.042 * s, [0.45]);
        r.fillStyle = '#F2F6FF'; r.beginPath(); r.ellipse(dx, dy - 0.51 * s, 0.052 * s, 0.02 * s, 0, Math.PI, TAU); r.fill();
        rock(r, { x: dx - 0.33 * s, y: dy - 0.15 * s, rx: 0.14 * s, ry: 0.1 * s, sn: false, j: [1, 0.95, 1.05, 1, 0.97] });   // the knocking stone

        // ── front layer: big rocks along the near rim ──
        for (i = 0; i < rocksF.length; i++) rock(f, rocksF[i]);

        // ── branch layer: a snowy plum branch with blossoms, buds and fruit stems ──
        var N = 48, P = [], k;
        for (k = 0; k <= N; k++) { bez(k / N, BZ); P.push([BZ[0], BZ[1]]); }
        br.lineCap = 'round'; br.lineJoin = 'round';
        function twig(u, len, ang, wid) {
          bez(u, BZ);
          var x0 = BZ[0], y0 = BZ[1], x1 = x0 + Math.cos(ang) * len, y1 = y0 + Math.sin(ang) * len;
          br.strokeStyle = '#2E1F1A'; br.lineWidth = wid;
          br.beginPath(); br.moveTo(x0, y0); br.quadraticCurveTo(lerp(x0, x1, 0.5) + Math.sin(ang) * len * 0.15, lerp(y0, y1, 0.5) - Math.cos(ang) * len * 0.15, x1, y1); br.stroke();
          return [x1, y1];
        }
        seed = 31;
        var tips = [twig(0.3, 0.5 * s, -0.55, 0.035 * s), twig(0.52, 0.42 * s, 0.6, 0.03 * s), twig(0.7, 0.36 * s, -0.4, 0.026 * s), twig(0.86, 0.32 * s, 0.45, 0.022 * s), twig(0.16, 0.36 * s, 0.75, 0.03 * s)];
        for (k = 0; k < N; k++) {
          var u = k / N;
          br.strokeStyle = '#2E1F1A'; br.lineWidth = lerp(0.12 * s, 0.03 * s, Math.pow(u, 0.8));
          br.beginPath(); br.moveTo(P[k][0], P[k][1]); br.lineTo(P[k + 1][0], P[k + 1][1]); br.stroke();
        }
        // bark highlight + snow along the top
        for (k = 0; k < N; k++) {
          var u2 = k / N, wdt = lerp(0.12 * s, 0.03 * s, Math.pow(u2, 0.8));
          br.strokeStyle = 'rgba(200,170,160,.3)'; br.lineWidth = wdt * 0.25;
          br.beginPath(); br.moveTo(P[k][0], P[k][1] - wdt * 0.25); br.lineTo(P[k + 1][0], P[k + 1][1] - wdt * 0.25); br.stroke();
          if (k % 9 < 6) {
            br.strokeStyle = '#F3F7FF'; br.lineWidth = wdt * 0.45 + 1;
            br.beginPath(); br.moveTo(P[k][0], P[k][1] - wdt * 0.48); br.lineTo(P[k + 1][0], P[k + 1][1] - wdt * 0.48); br.stroke();
          }
        }
        // fruit stems with a leaf
        for (k = 0; k < hangs.length; k++) {
          var hh = hangs[k];
          br.strokeStyle = '#3A2A1E'; br.lineWidth = Math.max(1.5, 0.018 * s);
          br.beginPath(); br.moveTo(hh.x, hh.by); br.lineTo(hh.x + 0.005 * s, hh.y - hh.r * 0.92); br.stroke();
          br.save(); br.translate(hh.x + 0.01 * s, hh.y - hh.r * 0.95); br.rotate(-0.6);
          var lfg = br.createLinearGradient(0, -0.04 * s, 0.14 * s, 0.03 * s);
          lfg.addColorStop(0, '#5E9E48'); lfg.addColorStop(1, '#2C5A2A');
          br.fillStyle = lfg; br.beginPath(); br.moveTo(0, 0);
          br.quadraticCurveTo(0.07 * s, -0.05 * s, 0.15 * s, 0); br.quadraticCurveTo(0.07 * s, 0.045 * s, 0, 0); br.fill();
          br.strokeStyle = 'rgba(200,240,170,.5)'; br.lineWidth = Math.max(0.6, 0.006 * s);
          br.beginPath(); br.moveTo(0.01 * s, 0); br.lineTo(0.13 * s, 0); br.stroke();
          br.restore();
        }
        // blossoms + buds
        var spots = [];
        for (k = 0; k < 16; k++) { bez(0.14 + k * 0.053, BZ); spots.push([BZ[0] + sr(-0.04, 0.04) * s, BZ[1] + sr(-0.05, 0.06) * s]); }
        tips.forEach(function (tp) { spots.push(tp); });
        for (k = 0; k < spots.length; k++) {
          var sz = s * sr(0.065, 0.095), rot = sr(0, TAU);
          if (k % 4 === 3) {         // a bud
            br.fillStyle = mixHex('#FF7FAE', pink, 0.3); br.beginPath(); br.arc(spots[k][0], spots[k][1], sz * 0.38, 0, TAU); br.fill();
            br.fillStyle = 'rgba(255,255,255,.6)'; br.beginPath(); br.arc(spots[k][0] - sz * 0.12, spots[k][1] - sz * 0.12, sz * 0.12, 0, TAU); br.fill();
            continue;
          }
          br.save(); br.translate(spots[k][0], spots[k][1]); br.rotate(rot);
          br.drawImage(blossomSpr, -sz, -sz, sz * 2, sz * 2); br.restore();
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
      function mkGlow(c0, c1, c2, c3) {
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, c0); gr.addColorStop(0.2, c1); gr.addColorStop(0.5, c2); gr.addColorStop(1, c3);
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
      }
      var warmGlow = mkGlow('rgba(255,250,225,1)', hexA(mixHex(warm, '#FFFFFF', 0.4), 0.7), hexA(warm, 0.22), hexA(warm, 0));
      var spark = mkGlow('rgba(255,255,255,1)', 'rgba(255,250,220,.8)', 'rgba(255,236,170,.22)', 'rgba(255,236,170,0)');
      var puff = mkGlow('rgba(255,255,255,.55)', 'rgba(255,255,255,.42)', 'rgba(240,250,255,.16)', 'rgba(240,250,255,0)');
      var pinkGlow = mkGlow('rgba(255,250,252,1)', hexA(mixHex(pink, '#FFFFFF', 0.5), 0.8), hexA(pink, 0.26), hexA(pink, 0));
      var heartSpr = (function () {
        var c = document.createElement('canvas'); c.width = c.height = 96;
        var g = c.getContext('2d');
        var gr = g.createRadialGradient(48, 50, 0, 48, 50, 48);
        gr.addColorStop(0, hexA(pink, 0.5)); gr.addColorStop(0.45, hexA(pink, 0.16)); gr.addColorStop(1, hexA(pink, 0));
        g.fillStyle = gr; g.fillRect(0, 0, 96, 96);
        var hg = g.createLinearGradient(30, 28, 62, 72);
        hg.addColorStop(0, '#FFFFFF'); hg.addColorStop(0.35, mixHex(pink, '#FFFFFF', 0.45)); hg.addColorStop(1, mixHex(pink, '#D0306E', 0.25));
        heartShape(g, 48, 50, 24); g.fillStyle = hg; g.fill();
        g.lineWidth = 2.2; g.strokeStyle = 'rgba(255,255,255,.85)'; g.stroke();
        g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(38, 40, 5.5, 3.4, -0.6, 0, TAU); g.fill();
        return c;
      })();

      // ─── particles ───
      var twk = [];
      for (var si = 0; si < 26; si++)
        twk.push({ x: Math.random(), y: Math.random(), tw: rnd(0, TAU), rate: rnd(2, 4.5), size: rnd(0.8, 1.5), col: si % 3 === 0 ? glow : si % 4 === 0 ? accent : '#FFFFFF' });
      var puffs = [], NP = isSuper ? 24 : 18;
      for (var pi = 0; pi < NP; pi++) {
        var pa = rnd(0, TAU), pr = Math.sqrt(Math.random()) * 0.85;
        puffs.push({ u: Math.cos(pa) * pr, v: Math.sin(pa) * pr * 0.8, off: rnd(0, 3000), life: rnd(2100, 3000), sz: rnd(0.38, 0.72), sw: rnd(0.12, 0.3), ph: rnd(0, TAU), a: rnd(0.55, 1) });
      }
      var curls = [], CX0 = [-1.5, 0.9, -1.15, 1.25, -1.8, 0.62, -1.35, 1.05], NCU = isSuper ? 8 : 6;
      for (var ci = 0; ci < NCU; ci++)
        curls.push({ x0: CX0[ci], t0: ci * (isSuper ? 230 : 170), life: isSuper ? 1500 : 1250, amp: rnd(0.1, 0.13) * (ci % 2 ? 1 : -1),
                     ph: rnd(0, TAU), L: rnd(1.55, 1.85), hs: rnd(0.12, 0.15) });
      var flakes = [];
      for (var fi = 0; fi < 28; fi++) flakes.push({ x: Math.random(), y: Math.random(), sp: rnd(0.025, 0.06), sw: rnd(0.3, 0.8), ph: rnd(0, TAU), r: rnd(0.8, 2) });
      var gath = [];
      if (isSuper) for (var gi = 0; gi < HEART.pts.length; gi++) {
        var ga = rnd(0, TAU), gr0 = Math.sqrt(Math.random()) * 0.8;
        gath.push({ u: Math.cos(ga) * gr0, v: Math.sin(ga) * gr0 * 0.7, dl: rnd(0, 0.35), ph: rnd(0, TAU) });
      }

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

      // a yuzu: dimpled golden-orange citrus with a nub + leaf, r in px
      function drawYuzu(x, y, r, rot, sq, a) {
        if (a <= 0) return;
        ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1 + sq, 1 - sq);
        var g = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r * 1.05);
        g.addColorStop(0, '#FFF0A0'); g.addColorStop(0.35, '#FFC83A'); g.addColorStop(0.8, '#F49A1C'); g.addColorStop(1, '#D9741A');
        ctx.beginPath(); ctx.ellipse(0, 0, r * 1.04, r * 0.96, 0, 0, TAU);
        ctx.fillStyle = g; ctx.fill();
        ctx.lineWidth = Math.max(1, r * 0.08); ctx.strokeStyle = '#7A3B0C'; ctx.stroke();
        ctx.fillStyle = 'rgba(190,100,20,.35)';
        for (var k = 0; k < 9; k++) { var da = k * 2.4, dr = r * (0.3 + 0.55 * ((k * 0.37) % 1)); ctx.beginPath(); ctx.arc(Math.cos(da) * dr, Math.sin(da) * dr * 0.9, r * 0.05, 0, TAU); ctx.fill(); }
        ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.ellipse(-r * 0.38, -r * 0.42, r * 0.24, r * 0.13, -0.6, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(-r * 0.05, -r * 0.62, r * 0.06, 0, TAU); ctx.fill();
        // nub + little leaf
        ctx.fillStyle = '#5C7A2A'; ctx.beginPath(); ctx.ellipse(0, -r * 0.92, r * 0.13, r * 0.08, 0, 0, TAU); ctx.fill();
        ctx.save(); ctx.translate(r * 0.04, -r * 0.95); ctx.rotate(-0.5);
        var lg = ctx.createLinearGradient(0, -r * 0.2, r * 0.8, r * 0.1);
        lg.addColorStop(0, '#79C15A'); lg.addColorStop(1, '#2F6A2E');
        ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(r * 0.35, -r * 0.32, r * 0.78, -r * 0.05); ctx.quadraticCurveTo(r * 0.38, r * 0.2, 0, 0); ctx.fill();
        ctx.lineWidth = Math.max(0.8, r * 0.05); ctx.strokeStyle = '#24461E'; ctx.stroke();
        ctx.restore();
        ctx.restore();
      }

      // a fluffy yellow chick, r in px; st: open (0 sleep … 1), flap (-1..1 wing), sq, look
      function drawChick(x, y, r, st) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(st.rot || 0); ctx.scale(1 + st.sq, 1 - st.sq);
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        // feet
        if (st.feet) {
          ctx.strokeStyle = '#E58A1E'; ctx.lineWidth = r * 0.12;
          ctx.beginPath(); ctx.moveTo(-r * 0.3, r * 0.85); ctx.lineTo(-r * 0.34, r * 1.08); ctx.moveTo(r * 0.3, r * 0.85); ctx.lineTo(r * 0.34, r * 1.08); ctx.stroke();
        }
        // far wing (flapping)
        var fl = st.flap;
        ctx.fillStyle = '#F1B92A';
        ctx.save(); ctx.translate(r * 0.62, -r * 0.05); ctx.rotate(-0.4 - fl * 1.1);
        ctx.beginPath(); ctx.ellipse(r * 0.3, 0, r * 0.42, r * 0.22, 0, 0, TAU); ctx.fill(); ctx.lineWidth = r * 0.08; ctx.strokeStyle = '#8A5A10'; ctx.stroke();
        ctx.restore();
        // body
        var g = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r * 1.05);
        g.addColorStop(0, '#FFF7C2'); g.addColorStop(0.5, '#FFE15A'); g.addColorStop(1, '#F4B925');
        ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.94, 0, 0, TAU);
        ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = r * 0.09; ctx.strokeStyle = '#8A5A10'; ctx.stroke();
        // head tuft
        ctx.strokeStyle = '#8A5A10'; ctx.lineWidth = r * 0.08;
        ctx.beginPath(); ctx.moveTo(-r * 0.05, -r * 0.92); ctx.quadraticCurveTo(-r * 0.2, -r * 1.25, r * 0.08, -r * 1.22); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(r * 0.06, -r * 0.92); ctx.quadraticCurveTo(r * 0.12, -r * 1.15, r * 0.3, -r * 1.1); ctx.stroke();
        // near wing
        ctx.save(); ctx.translate(-r * 0.62, r * 0.05); ctx.rotate(0.4 + fl * 1.1);
        ctx.beginPath(); ctx.ellipse(-r * 0.28, 0, r * 0.4, r * 0.22, 0, 0, TAU); ctx.fillStyle = '#FFD54A'; ctx.fill();
        ctx.lineWidth = r * 0.08; ctx.strokeStyle = '#8A5A10'; ctx.stroke();
        ctx.restore();
        // eyes
        var ex = r * 0.3, ey = -r * 0.15;
        ctx.fillStyle = '#2A1606'; ctx.strokeStyle = '#2A1606'; ctx.lineWidth = r * 0.09;
        for (var sd = -1; sd <= 1; sd += 2) {
          var px = sd * ex + (st.lx || 0) * r * 0.06;
          if (st.open < 0.3) {
            ctx.beginPath();
            if (st.happy) ctx.arc(px, ey + r * 0.06, r * 0.12, Math.PI + 0.3, TAU - 0.3); else ctx.arc(px, ey - r * 0.04, r * 0.12, 0.3, Math.PI - 0.3);
            ctx.stroke();
          } else {
            ctx.beginPath(); ctx.ellipse(px, ey, r * 0.12, r * 0.15 * st.open, 0, 0, TAU); ctx.fill();
            ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(px - r * 0.04, ey - r * 0.06, r * 0.05, 0, TAU); ctx.fill();
            ctx.fillStyle = '#2A1606';
          }
        }
        // beak + blush
        ctx.fillStyle = '#FF9A2E'; ctx.beginPath();
        ctx.moveTo(-r * 0.13, r * 0.06); ctx.quadraticCurveTo(0, -r * 0.02, r * 0.13, r * 0.06); ctx.quadraticCurveTo(0, r * 0.28, -r * 0.13, r * 0.06); ctx.fill();
        ctx.lineWidth = r * 0.05; ctx.strokeStyle = '#A0520C'; ctx.stroke();
        ctx.fillStyle = 'rgba(255,120,120,.5)';
        ctx.beginPath(); ctx.ellipse(-r * 0.55, r * 0.12, r * 0.14, r * 0.08, 0, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.ellipse(r * 0.55, r * 0.12, r * 0.14, r * 0.08, 0, 0, TAU); ctx.fill();
        ctx.restore();
      }

      // ─── the capybara: a front-facing head on a side-on loaf body (kawaii style) ───
      // units: 1 = D.k px; origin on the water line under the chin. The head (with yuzu / chick) is tilted + squashed.
      function headXf(D) { ctx.translate(0, -0.1); ctx.rotate(D.tilt); ctx.translate(0, 0.1); ctx.scale(D.sqx, D.sqy); }
      // the head in 3/4 view: boxy crown, long deep blunt snout pointing right (clockwise, like ellipse())
      function headPath() {
        ctx.moveTo(-0.36, -0.04);
        ctx.bezierCurveTo(-0.5, -0.18, -0.53, -0.6, -0.45, -0.8);
        ctx.bezierCurveTo(-0.37, -0.98, -0.14, -1.05, 0.08, -1.03);
        ctx.bezierCurveTo(0.3, -1.01, 0.47, -0.92, 0.57, -0.78);
        ctx.bezierCurveTo(0.66, -0.69, 0.74, -0.63, 0.74, -0.49);
        ctx.bezierCurveTo(0.74, -0.35, 0.66, -0.26, 0.54, -0.22);
        ctx.bezierCurveTo(0.43, -0.18, 0.36, -0.08, 0.2, -0.03);
        ctx.bezierCurveTo(0.04, 0.02, -0.24, 0.04, -0.36, -0.04);
        ctx.closePath();
      }
      function capySil(D) {
        ctx.beginPath();
        ell(-0.78, 0.1, 0.66, 0.46, 0);                   // the loaf of her back
        ell(-0.05, 0.15, 0.42, 0.38, 0);                  // chest under the chin
        ctx.save(); headXf(D);
        ell(0.13, -1.0, 0.075, 0.058, 0.25);              // far ear (tiny)
        ell(-0.31, -0.93, 0.092, 0.066, -0.75);           // near ear (tiny)
        headPath();
        ctx.restore();
      }
      function capyEye(ex, ey, rx, ry, side, E, C) {
        ctx.lineCap = 'round';
        if (E.mode === 1 || E.mode === 2) {           // closed: 1 = blissful ‿, 2 = proud ^
          var cy0 = E.mode === 1 ? ey - ry * 0.35 : ey + ry * 0.5;
          ctx.strokeStyle = C.line; ctx.lineWidth = 0.034;
          ctx.beginPath();
          if (E.mode === 1) ctx.arc(ex, cy0, rx * 1.15, 0.32, Math.PI - 0.32); else ctx.arc(ex, cy0, rx * 1.15, Math.PI + 0.38, TAU - 0.38);
          ctx.stroke();
          var a = E.mode === 1 ? (side < 0 ? Math.PI - 0.32 : 0.32) : (side < 0 ? Math.PI + 0.38 : TAU - 0.38);
          var ox = ex + Math.cos(a) * rx * 1.15, oy = cy0 + Math.sin(a) * rx * 1.15;
          ctx.lineWidth = 0.022; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + side * 0.045, oy - 0.03); ctx.stroke();
          return;
        }
        var bg = E.big || 1; rx *= bg; ry *= bg;
        ctx.save();
        ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0, 0, TAU);
        var g = ctx.createRadialGradient(ex - rx * 0.2, ey - ry * 0.3, rx * 0.1, ex, ey, ry * 1.05);
        g.addColorStop(0, '#5E3822'); g.addColorStop(0.6, '#26130A'); g.addColorStop(1, '#100604');
        ctx.fillStyle = g; ctx.fill();
        ctx.clip();
        ctx.fillStyle = 'rgba(200,130,80,.55)'; ctx.beginPath(); ctx.ellipse(ex + E.lx * rx * 0.2, ey + ry * 0.66, rx * 0.72, ry * 0.32, 0, 0, TAU); ctx.fill();
        var hx = ex + E.lx * rx * 0.22, hy = ey + E.ly * ry * 0.2;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.ellipse(hx - rx * 0.28, hy - ry * 0.32, rx * 0.4, ry * 0.34, -0.35, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(hx + rx * 0.36, hy + ry * 0.3, rx * 0.17, 0, TAU); ctx.fill();
        sparkPath(ctx, hx + rx * 0.32, hy - ry * 0.5, rx * 0.2); ctx.fill();
        var o = E.open, lidY = ey - ry + 2 * ry * (1 - o) * 0.9;
        if (o < 0.97) {                                // sleepy heavy lid: a soft dome-shaped edge, drooping outward
          ctx.fillStyle = C.lid;
          ctx.beginPath(); ctx.moveTo(ex - rx * 1.3, ey - ry * 1.4); ctx.lineTo(ex + rx * 1.3, ey - ry * 1.4);
          ctx.lineTo(ex + rx * 1.3, lidY + ry * (side > 0 ? 0.2 : 0.06));
          ctx.quadraticCurveTo(ex, lidY - ry * 0.3, ex - rx * 1.3, lidY + ry * (side < 0 ? 0.2 : 0.06)); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
        ctx.strokeStyle = C.line; ctx.lineWidth = 0.026;
        ctx.beginPath();
        var lo = side < 0 ? 0.16 : 0.05, li = side < 0 ? 0.05 : 0.16;
        if (o < 0.97) { ctx.moveTo(ex - rx * 1.04, lidY + ry * lo); ctx.quadraticCurveTo(ex, lidY - ry * 0.27, ex + rx * 1.04, lidY + ry * li); }
        else ctx.ellipse(ex, ey, rx, ry, 0, Math.PI * 1.05, Math.PI * 1.95);
        ctx.stroke();
        // two little lashes at the outer corner
        ctx.lineWidth = 0.018;
        var la0 = o < 0.97 ? lidY + ry * 0.16 : ey - ry * 0.35, lx0 = ex + side * rx * 0.98, dn = o < 0.97 ? 0.012 : -0.028;
        ctx.beginPath(); ctx.moveTo(lx0, la0); ctx.lineTo(lx0 + side * 0.045, la0 + dn);
        ctx.moveTo(lx0 - side * rx * 0.25, la0 - ry * 0.2); ctx.lineTo(lx0 - side * rx * 0.1 + side * 0.03, la0 - ry * 0.2 + dn - 0.012); ctx.stroke();
        if (bg > 1.05) {     // surprised: little raised brows
          ctx.lineWidth = 0.02; ctx.beginPath();
          ctx.arc(ex, ey - ry * 1.05, rx * 0.9, Math.PI + 0.6, TAU - 0.6); ctx.stroke();
        }
      }

      // D: x, y (world water line), k, lift, tilt, sqx, sqy, C, E (eyes), ahh, smile, blush, ear, yuzu, chick, a (alpha), clip
      function drawCapy(D) {
        var C = D.C, k = D.k, i;
        var ox = D.x, oy = D.y - D.lift * k;
        ctx.save(); ctx.globalAlpha = D.a;
        // submerged: a soft, water-tinted silhouette
        if (D.clip) {
          ctx.save();
          ctx.beginPath(); ctx.rect(-10, D.y, W + 20, H + 10); ctx.clip();
          ctx.translate(ox, oy); ctx.scale(k, k);
          capySil(D); ctx.fillStyle = hexA(mixHex(waterDk, C.shade, 0.3), 0.3); ctx.fill();
          ctx.restore();
          // the water collar around her, drawn before the dry part so its back half hides behind her
          var wl = D.lift, lh = 0.66 * Math.sqrt(Math.max(0, 1 - Math.pow((wl - 0.1) / 0.46, 2)));
          var ch = 0.42 * Math.sqrt(Math.max(0, 1 - Math.pow((wl - 0.15) / 0.38, 2)));
          var left = lh > 0 ? -0.78 - lh : -0.05 - ch, right = ch > 0 ? -0.05 + ch : 0.3;
          if (right - left > 0.05) {
            var cxw = ox + (left + right) / 2 * k, rxw = (right - left) / 2 * k + 0.05 * k;
            ctx.strokeStyle = hexA(waterHi, 0.6); ctx.lineWidth = Math.max(1.2, 0.022 * k);
            ctx.beginPath(); ctx.ellipse(cxw, D.y, rxw, rxw * 0.12, 0, 0, TAU); ctx.stroke();
            ctx.strokeStyle = hexA(waterHi, 0.2); ctx.lineWidth = Math.max(2, 0.05 * k);
            ctx.beginPath(); ctx.ellipse(cxw, D.y + 0.02 * k, rxw * 1.08, rxw * 0.15, 0, 0.1, Math.PI - 0.1); ctx.stroke();
          }
          ctx.beginPath(); ctx.rect(-10, -10, W + 20, D.y + 10); ctx.clip();
        }
        ctx.translate(ox, oy); ctx.scale(k, k);
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        // outline pass (fill + thick stroke) then the fur fill
        capySil(D); ctx.fillStyle = C.line; ctx.fill(); ctx.lineWidth = 0.056; ctx.strokeStyle = C.line; ctx.stroke();
        var gr = ctx.createLinearGradient(0, -1.05, 0, 0.35);
        gr.addColorStop(0, C.light); gr.addColorStop(0.3, C.coat); gr.addColorStop(0.75, C.coat); gr.addColorStop(1, C.shade);
        ctx.fillStyle = gr; ctx.fill();
        ctx.save(); ctx.clip();
        // warm lantern light from the right, cool moonlight from above, coarse fur strokes on her back
        var wg = ctx.createRadialGradient(1.2, -0.7, 0.05, 1.2, -0.7, 1.3);
        wg.addColorStop(0, hexA(warm, 0.45)); wg.addColorStop(1, hexA(warm, 0));
        ctx.fillStyle = wg; ctx.fillRect(-1.6, -1.4, 3, 2.2);
        var mg = ctx.createRadialGradient(-0.7, -0.75, 0.05, -0.7, -0.45, 0.9);
        mg.addColorStop(0, 'rgba(230,236,255,.2)'); mg.addColorStop(1, 'rgba(230,236,255,0)');
        ctx.fillStyle = mg; ctx.fillRect(-1.6, -1.4, 3, 2.2);
        ctx.strokeStyle = hexA(C.shade, 0.6); ctx.lineWidth = 0.02;
        for (i = 0; i < 8; i++) {
          var fx = -1.3 + i * 0.13, fy = -0.12 - 0.17 * Math.sin((i + 0.5) / 8 * Math.PI);
          ctx.beginPath(); ctx.moveTo(fx, fy); ctx.quadraticCurveTo(fx + 0.04, fy - 0.05, fx + 0.1, fy - 0.03); ctx.stroke();
        }
        ctx.strokeStyle = hexA(C.light, 0.65); ctx.lineWidth = 0.022;
        ctx.beginPath(); ctx.ellipse(-0.78, 0.1, 0.6, 0.4, 0, Math.PI + 0.5, TAU - 0.55); ctx.stroke();
        ctx.restore();
        // face (tilted head frame)
        ctx.save(); headXf(D);
        // near inner ear
        ctx.fillStyle = C.earIn; ctx.beginPath(); ell(-0.305, -0.925, 0.05, 0.033, -0.75); ctx.fill();
        // head volume: shade the back of the head, light the snout; crown tufts + shine
        ctx.save(); ctx.beginPath(); headPath(); ctx.clip();
        var hv = ctx.createRadialGradient(0.25, -0.6, 0.1, 0.1, -0.5, 0.72);
        hv.addColorStop(0, 'rgba(255,240,215,.18)'); hv.addColorStop(0.65, 'rgba(255,240,215,0)'); hv.addColorStop(1, hexA(C.shade, 0.45));
        ctx.fillStyle = hv; ctx.fillRect(-0.6, -1.1, 1.4, 1.2);
        // muzzle: the long, deep, lighter snout
        var mz = ctx.createRadialGradient(0.52, -0.52, 0.03, 0.48, -0.44, 0.3);
        mz.addColorStop(0, mixHex(C.muzzle, '#FFFFFF', 0.18)); mz.addColorStop(0.7, C.muzzle); mz.addColorStop(1, hexA(C.muzzleSh, 0));
        ctx.fillStyle = mz; ctx.beginPath(); ell(0.5, -0.46, 0.3, 0.26, 0.1); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = hexA(C.shade, 0.75); ctx.lineWidth = 0.02;
        ctx.beginPath(); ctx.moveTo(-0.12, -1.0); ctx.quadraticCurveTo(-0.1, -0.94, -0.05, -0.93);
        ctx.moveTo(-0.02, -1.01); ctx.quadraticCurveTo(0.0, -0.95, 0.05, -0.94); ctx.stroke();
        ctx.fillStyle = 'rgba(255,246,230,.32)'; ctx.beginPath(); ell(-0.16, -0.9, 0.15, 0.05, -0.2); ctx.fill();
        // blush
        var bl = D.blush;
        ctx.fillStyle = C.blush + (0.35 + 0.45 * bl).toFixed(3) + ')';
        ctx.beginPath(); ell(0.05, -0.45, 0.1 + 0.015 * bl, 0.056 + 0.008 * bl, -0.1); ell(0.62, -0.32, 0.05, 0.035, 0.3); ctx.fill();
        if (bl > 0.6) {
          ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 0.012;
          for (var hl = 0; hl < 3; hl++) { var bx = 0.05 + (hl - 1) * 0.038; ctx.beginPath(); ctx.moveTo(bx + 0.012, -0.475); ctx.lineTo(bx - 0.01, -0.43); ctx.stroke(); }
        }
        // eyes: near (bigger) + far (narrower, by the bridge of the snout)
        capyEye(-0.03, -0.69, 0.082, 0.098, -1, D.E, C);
        capyEye(0.36, -0.745, 0.062, 0.088, 1, D.E, C);
        // broad dark nose on the front of the snout, with nostrils + shine
        ctx.save(); ctx.beginPath(); headPath(); ctx.clip();
        var ng = ctx.createLinearGradient(0, -0.68, 0, -0.52);
        ng.addColorStop(0, C.noseTop); ng.addColorStop(1, C.nose);
        ctx.beginPath(); ell(0.63, -0.6, 0.12, 0.07, 0.35);
        ctx.fillStyle = ng; ctx.fill(); ctx.lineWidth = 0.018; ctx.strokeStyle = C.line; ctx.stroke();
        ctx.fillStyle = '#170A05';
        ctx.beginPath(); ell(0.56, -0.615, 0.034, 0.015, 0.55); ell(0.69, -0.57, 0.026, 0.013, 0.2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ell(0.6, -0.655, 0.045, 0.013, 0.3); ctx.fill();
        ctx.restore();
        // mouth: little "ahh" or a soft ω smile under the snout
        ctx.strokeStyle = C.line; ctx.lineWidth = 0.022;
        if (D.ahh > 0.05) {
          var mh = 0.06 * D.ahh;
          ctx.beginPath(); ctx.moveTo(0.62, -0.535); ctx.lineTo(0.61, -0.485); ctx.stroke();
          ctx.beginPath(); ctx.ellipse(0.585, -0.42, 0.05, mh, 0.15, 0, TAU);
          ctx.fillStyle = '#5A1E16'; ctx.fill();
          ctx.save(); ctx.clip(); ctx.fillStyle = '#FF8A92'; ctx.beginPath(); ctx.ellipse(0.585, -0.42 + mh * 0.8, 0.04, mh * 0.6, 0, 0, TAU); ctx.fill(); ctx.restore();
          ctx.stroke();
        } else {
          var sm = D.smile, my0 = -0.475;
          ctx.beginPath(); ctx.moveTo(0.62, -0.535); ctx.lineTo(0.61, my0); ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(0.5, my0 - 0.012 - 0.025 * sm);
          ctx.quadraticCurveTo(0.55, my0 + 0.05 + 0.02 * sm, 0.61, my0);
          ctx.quadraticCurveTo(0.66, my0 + 0.045 + 0.02 * sm, 0.7, my0 - 0.02 - 0.02 * sm);
          ctx.stroke();
        }
        // whisker dots
        ctx.fillStyle = hexA(C.line, 0.45);
        ctx.beginPath(); circ(0.44, -0.52, 0.009); circ(0.42, -0.48, 0.009); circ(0.46, -0.45, 0.009); ctx.fill();
        // what she balances on her head
        if (D.yuzu) {
          var Y = D.yuzu;
          ctx.save(); ctx.translate(-0.03, -1.02); ctx.rotate(Y.rot); ctx.scale(1 / k, 1 / k);
          drawYuzu(0, -Y.r * 0.8, Y.r, 0, Y.sq, 1);
          ctx.restore();
        }
        if (D.chick) {
          var Ch = D.chick;
          ctx.save(); ctx.translate(-0.03, -1.02); ctx.rotate(Ch.rot0 || 0); ctx.scale(1 / k, 1 / k);
          drawChick(0, -Ch.r * 0.82, Ch.r, Ch);
          ctx.restore();
        }
        ctx.restore();
        ctx.restore();
      }
      // world position of a point in the capybara's head frame (no squash), for attaching / sparkles
      function capyHeadPt(D, hx, hy, out) {
        var c = Math.cos(D.tilt), sn = Math.sin(D.tilt), y0 = hy + 0.1;
        out[0] = D.x + D.k * (hx * c - y0 * sn);
        out[1] = D.y - D.lift * D.k + D.k * (hx * sn + y0 * c - 0.1);
        return out;
      }

      // ─── bamboo spout: the tube on its pivot (angle a) ───
      var A_REST = -0.36, A_TIP = 0.42;
      function drawTube(a) {
        var px = Lx.dx, py = Lx.dy - 0.42 * s, r = 0.062 * s;
        ctx.save(); ctx.translate(px, py); ctx.rotate(a);
        var g = ctx.createLinearGradient(0, -r, 0, r);
        g.addColorStop(0, '#B8D486'); g.addColorStop(0.35, '#77A04A'); g.addColorStop(1, '#2B4A1E');
        ctx.beginPath(); ctx.moveTo(-0.34 * s + r, -r); ctx.lineTo(0.6 * s, -r); ctx.lineTo(0.6 * s - r * 0.5, r); ctx.lineTo(-0.34 * s + r, r);
        ctx.quadraticCurveTo(-0.34 * s, r, -0.34 * s, 0); ctx.quadraticCurveTo(-0.34 * s, -r, -0.34 * s + r, -r); ctx.closePath();
        ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = Math.max(1, r * 0.2); ctx.strokeStyle = '#1C2E14'; ctx.stroke();
        ctx.fillStyle = '#2E4A1F'; ctx.fillRect(0.02 * s, -r, r * 0.35, r * 2); ctx.fillRect(0.33 * s, -r, r * 0.35, r * 2);
        ctx.fillStyle = 'rgba(230,250,190,.45)'; ctx.fillRect(-0.3 * s, -r * 0.7, 0.88 * s, r * 0.22);
        // the slanted open mouth
        ctx.fillStyle = '#16240F'; ctx.beginPath(); ctx.ellipse(0.6 * s - r * 0.25, 0, r * 0.3, r * 0.95, 0.25, 0, TAU); ctx.fill();
        ctx.restore();
        ctx.beginPath(); ctx.arc(px, py, r * 0.4, 0, TAU); ctx.fillStyle = '#3A5226'; ctx.fill();
      }
      function tubeEnd(a, f, out) { out[0] = Lx.dx + Math.cos(a) * f * s; out[1] = Lx.dy - 0.42 * s + Math.sin(a) * f * s; return out; }

      // a ring on the water in the pool's perspective
      function waterRing(x, y, rx, a, wdt, col) {
        if (a <= 0) return;
        ctx.strokeStyle = hexA(col, a); ctx.lineWidth = wdt;
        ctx.beginPath(); ctx.ellipse(x, y, rx, rx * Lx.pry / Lx.prx, 0, 0, TAU); ctx.stroke();
      }
      function curlPt(c, u, out) {
        out[0] = Lx.cx + (c.x0 + c.amp * Math.sin(u * 8 + c.ph) * (0.4 + u)) * s;
        out[1] = Lx.wy + 0.05 * s - u * c.L * s;
        return out;
      }

      var MOM = { x: 0, y: 0, k: 1, lift: 0, tilt: 0, sqx: 1, sqy: 1, C: MOM_C, E: { mode: 0, open: 1, lx: 0, ly: 0, big: 1 },
                  ahh: 0, smile: 0.4, blush: 0.4, yuzu: null, chick: null, a: 1, clip: true };
      var BABY = { x: 0, y: 0, k: 1, lift: 0, tilt: 0, sqx: 1, sqy: 1, C: BABY_C, E: { mode: 0, open: 1, lx: 0.4, ly: 0, big: 1.25 },
                   ahh: 0, smile: 0.7, blush: 0.6, yuzu: null, chick: null, a: 1, clip: true };
      var YZ = { r: 0, rot: 0, sq: 0 }, CHK = { r: 0, open: 1, flap: 0, sq: 0, happy: false, feet: false, rot: 0, rot0: 0, lx: 0 };
      var P1 = [0, 0], P2 = [0, 0];

      var raf = 0, killed = false, t0 = performance.now();
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280);
        cv.style.opacity = Math.min(clamp01(t / 220), gFade).toFixed(3);
        ctx.clearRect(0, 0, W, H);
        var i, q, cx = Lx.cx, wy = Lx.wy;

        // 1. sky, moon, hills, snow, pool
        ctx.drawImage(back, 0, 0, W, H);
        for (i = 0; i < twk.length; i++) {
          var s0 = twk[i], kk = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t / 1000 * s0.rate + s0.tw));
          ctx.fillStyle = hexA(s0.col, 0.65 * kk);
          sparkPath(ctx, s0.x * W, Lx.top + s0.y * (Lx.hor - 0.8 * s - Lx.top), s0.size * 2.3 * unit + 0.5); ctx.fill();
        }
        // 2. water shimmer: moon + lantern reflections, glints
        ctx.save();
        ctx.beginPath(); ctx.ellipse(Lx.px, Lx.pcy, Lx.prx, Lx.pry, 0, 0, TAU); ctx.clip();
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < 9; i++) {
          var ry0 = Lx.pcy - Lx.pry * 0.75 + i * Lx.pry * 0.2, wob = Math.sin(t * 0.003 + i * 1.3) * 0.06 * s;
          ctx.fillStyle = 'rgba(255,248,220,' + (0.16 * (1 - i / 10)).toFixed(3) + ')';
          ctx.beginPath(); ctx.ellipse(Lx.mx + wob, ry0, (0.22 - i * 0.012) * s, 0.018 * s, 0, 0, TAU); ctx.fill();
          ctx.fillStyle = hexA(warm, 0.2 * (1 - i / 10));
          ctx.beginPath(); ctx.ellipse(Lx.lx - 0.05 * s - wob, ry0 + Lx.pry * 0.05, (0.16 - i * 0.01) * s, 0.016 * s, 0, 0, TAU); ctx.fill();
        }
        for (i = 0; i < 14; i++) {
          var ga2 = 0.5 + 0.5 * Math.sin(t * 0.004 + i * 2.1);
          var gx = Lx.px + Math.cos(i * 2.39) * Lx.prx * (0.2 + 0.7 * ((i * 0.618) % 1)), gy = Lx.pcy + Math.sin(i * 2.39) * Lx.pry * 0.75;
          ctx.fillStyle = 'rgba(255,255,255,' + (0.22 * ga2).toFixed(3) + ')';
          ctx.beginPath(); ctx.ellipse(gx + Math.sin(t * 0.001 + i) * 0.05 * s, gy, 0.07 * s, 0.01 * s, 0, 0, TAU); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
        ctx.restore();

        // 3. rim: lantern, back rocks, bamboo frame; lantern glow; a breathing steam haze over the water
        ctx.drawImage(rim, 0, 0, W, H);
        ctx.save(); ctx.translate(Lx.px, Lx.pcy - 0.3 * s); ctx.scale(Lx.prx * 1.05, 0.75 * s);
        ctx.globalAlpha = (0.22 + 0.05 * Math.sin(t * 0.002)) * clamp01(t / 600);
        ctx.drawImage(puff, -1, -1, 2, 2); ctx.globalAlpha = 1; ctx.restore();
        ctx.globalCompositeOperation = 'lighter';
        var flick = 0.85 + 0.1 * Math.sin(t * 0.013) + 0.05 * Math.sin(t * 0.031);
        glowDot(warmGlow, Lx.lx, Lx.ly - 0.8 * s, 0.62 * s * flick, 0.75);
        glowDot(warmGlow, Lx.lx, Lx.ly - 0.8 * s, 0.2 * s, 0.6 * flick);
        ctx.globalCompositeOperation = 'source-over';

        // 4. bamboo spout: fill, tip, pour, "tok"
        var aT, fillQ = prog(t, T.fill), tipQ = prog(t, T.tip), backQ = prog(t, T.back), tokT = ms(T.tok), sinceTok = t - tokT;
        if (t < ms(T.tip[0])) aT = A_REST + 0.07 * easeIn(fillQ) + 0.012 * Math.sin(t * 0.02) * fillQ;
        else if (t < ms(T.back[0])) aT = lerp(A_REST + 0.07, A_TIP, easeIn(clamp01(tipQ / 0.55)));
        else if (t < tokT) aT = lerp(A_TIP, A_REST, easeIn(backQ));
        else { var tt = sinceTok / 1000; aT = A_REST + 0.06 * Math.exp(-7 * tt) * Math.abs(Math.sin(TAU * 2.2 * tt)) * -1; }
        // water trickling from the feeder pipe into the tube (paused while it pours)
        var pouring = t > ms(T.tip[0]) + 0.55 * (ms(T.tip[1]) - ms(T.tip[0])) && t < ms(T.back[0]) + 0.3 * (tokT - ms(T.back[0]));
        var sxp = Lx.dx + 0.6 * s, syp = Lx.dy - 0.8 * s;
        tubeEnd(aT, 0.56, P1);
        if (!pouring && t < ms(T.tip[0])) {
          ctx.strokeStyle = hexA(waterHi, 0.75); ctx.lineWidth = Math.max(1.2, 0.014 * s);
          ctx.beginPath(); ctx.moveTo(sxp, syp + 0.02 * s); ctx.quadraticCurveTo(sxp + 0.01 * s, syp + 0.08 * s, P1[0], P1[1] - 0.04 * s); ctx.stroke();
        }
        if (t >= ms(T.tip[0])) {
          for (i = 0; i < 3; i++) {
            var dq = ((t * 0.0022 + i / 3) % 1), dyy = syp + 0.02 * s + dq * dq * 0.5 * s;
            ctx.fillStyle = hexA(waterHi, 0.8 * (1 - dq)); ctx.beginPath(); ctx.arc(sxp + 0.008 * s, dyy, 0.012 * s, 0, TAU); ctx.fill();
          }
        }
        drawTube(aT);
        if (pouring) {
          tubeEnd(aT, 0.6, P1);
          var px2 = P1[0] + 0.1 * s, py2 = poolBackY(px2) + 0.1 * s;
          ctx.strokeStyle = hexA(waterHi, 0.8); ctx.lineWidth = Math.max(2, 0.04 * s);
          ctx.beginPath(); ctx.moveTo(P1[0], P1[1]); ctx.quadraticCurveTo(P1[0] + 0.1 * s, P1[1], px2, py2); ctx.stroke();
          ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = Math.max(1, 0.012 * s); ctx.stroke();
          for (i = 0; i < 5; i++) {
            var sa = -0.4 - i * 0.55, sd2 = ((t * 0.004 + i * 0.37) % 1) * 0.12 * s;
            ctx.fillStyle = 'rgba(220,255,250,.8)'; ctx.beginPath(); ctx.arc(px2 + Math.cos(sa) * sd2, py2 + Math.sin(sa) * sd2 * 0.6, 0.012 * s, 0, TAU); ctx.fill();
          }
        }

        // the spout's "tok": impact lines at the stone + a sparkle ring across the water
        if (sinceTok > 0 && sinceTok < 1500) {
          // impact lines at the stone
          tubeEnd(A_REST, -0.34, P1);
          var iq = sinceTok / 320;
          if (iq < 1) {
            ctx.strokeStyle = 'rgba(255,255,255,' + (0.9 * (1 - iq)).toFixed(3) + ')'; ctx.lineWidth = Math.max(1.5, 0.018 * s);
            for (i = 0; i < 4; i++) {
              var ia = -Math.PI * 0.95 + i * 0.42, i0 = 0.07 * s + iq * 0.05 * s, i1 = 0.15 * s + iq * 0.08 * s;
              ctx.beginPath(); ctx.moveTo(P1[0] + Math.cos(ia) * i0, P1[1] + Math.sin(ia) * i0); ctx.lineTo(P1[0] + Math.cos(ia) * i1, P1[1] + Math.sin(ia) * i1); ctx.stroke();
            }
          }
          var rpx = Lx.dx + 0.75 * s, rpy = poolBackY(rpx) + 0.14 * s;
          ctx.save();
          ctx.beginPath(); ctx.ellipse(Lx.px, Lx.pcy, Lx.prx, Lx.pry, 0, 0, TAU); ctx.clip();
          ctx.globalCompositeOperation = 'lighter';
          for (var rg = 0; rg < 2; rg++) {
            var rq = (sinceTok - rg * 160) / 1250;
            if (rq <= 0 || rq >= 1) continue;
            var rR = (0.2 + 4.4 * easeOut(rq)) * s;
            waterRing(rpx, rpy, rR, 0.75 * (1 - rq), (rg ? 1.5 : 3.5) * unit * (1 - rq * 0.6) + 0.6, rg ? accent : '#FFF8DA');
            if (!rg) {
              for (i = 0; i < 16; i++) {
                var sa2 = i / 16 * TAU + 0.2, spx = rpx + Math.cos(sa2) * rR, spy = rpy + Math.sin(sa2) * rR * Lx.pry / Lx.prx;
                ctx.fillStyle = hexA(i % 3 === 0 ? accent : i % 3 === 1 ? '#FFFFFF' : glow, 0.95 * (1 - rq));
                sparkPath(ctx, spx, spy, (0.035 + 0.03 * Math.sin(t * 0.02 + i)) * s * (1 - rq * 0.5)); ctx.fill();
              }
            }
          }
          ctx.globalCompositeOperation = 'source-over';
          ctx.restore();
        }

        // 5. the blossom branch (springs when the fruit / the chick leave it) with its hanging fruit
        var bth = 0, sd3 = (t - ms(T.drop[0])) / 1000;
        if (sd3 > 0) bth += 0.012 * Math.exp(-3.5 * sd3) * Math.sin(TAU * 2.2 * sd3);
        if (isSuper) { var sf = (t - ms(T.fly[0])) / 1000; if (sf > 0) bth += 0.02 * Math.exp(-3 * sf) * Math.sin(TAU * 2.4 * sf); }
        ctx.save();
        ctx.translate(Lx.b0[0], Lx.b0[1]); ctx.rotate(bth); ctx.translate(-Lx.b0[0], -Lx.b0[1]);
        ctx.drawImage(brCv, 0, 0, W, H);
        for (i = 0; i < hangs.length; i++) {
          var hg2 = hangs[i];
          var dropAt = hg2.main ? ms(T.drop[0]) : isSuper ? ms(T.rain[0]) + (hg2.k - 1) * 0.035 * dur : 1e9;
          if (t >= dropAt) continue;
          var sway = 0.05 * Math.sin(t * 0.0025 + hg2.ph) + (hg2.main && t > dropAt - 260 ? 0.12 * Math.sin((t - dropAt) * 0.06) : 0);
          ctx.save(); ctx.translate(hg2.x, hg2.by); ctx.rotate(sway);
          drawYuzu(0, hg2.y - hg2.by, hg2.r, -sway * 0.5, 0, 1);
          ctx.restore();
        }
        // super: the chick snoozing on the branch until it wakes
        if (isSuper && t < ms(T.fly[0])) {
          var wk = t > ms(T.wake), wq = (t - ms(T.wake)) / 1000;
          CHK.r = 0.14 * s; CHK.open = wk ? 1 : 0; CHK.happy = false; CHK.flap = wk ? 0.35 * Math.sin(t * 0.04) * clamp01(wq * 3) : 0;
          CHK.sq = wk ? 0 : 0.03 * Math.sin(t * 0.004); CHK.feet = true; CHK.rot = wk ? 0.12 * Math.sin(wq * 20) * Math.exp(-wq * 5) : 0.08; CHK.lx = wk ? 0.5 : 0;
          drawChick(Lx.chick[0], Lx.chick[1] - CHK.r * 1.05, CHK.r, CHK);
        }
        ctx.restore();

        // 6. mom capybara
        var pS = prog(t, T.sink), aQ = prog(t, T.ahh), tPl = ms(T.drop[1]), sincePl = t - tPl;
        MOM.k = MK * s; MOM.x = cx; MOM.y = wy;
        MOM.lift = 0.34 * (1 - easeInOut(pS)) + 0.008 * Math.sin(t * 0.0035) - 0.035 * Math.sin(Math.PI * aQ);
        MOM.ahh = aQ > 0 && aQ < 1 ? Math.pow(Math.sin(Math.PI * aQ), 0.6) : 0;
        var plq = sincePl / 1000, bounce = sincePl > 0 ? 0.075 * Math.exp(-6 * plq) * Math.cos(TAU * 3 * plq) : 0;
        MOM.sqx = 1 + bounce; MOM.sqy = 1 - bounce;
        var proudT = ms(T.proud);
        MOM.tilt = t > proudT ? 0.045 * Math.sin((t - proudT) * 0.0032) * clamp01((t - proudT) / 400) : 0;
        if (sincePl > 0 && t < ms(T.surp[1])) { MOM.E.mode = 0; MOM.E.open = 1; MOM.E.big = 1 + 0.25 * easeOutBack(clamp01(sincePl / 160)); MOM.E.lx = 0; MOM.E.ly = -1; }
        else if (t > proudT) { MOM.E.mode = 2; MOM.E.big = 1; }
        else if (aQ > 0.25) { MOM.E.mode = 1; MOM.E.big = 1; }
        else {
          var bq = (t - ms(T.blink)) / 220;
          MOM.E.mode = 0; MOM.E.big = 1; MOM.E.lx = 0.3; MOM.E.ly = 0.25;
          MOM.E.open = bq > 0 && bq < 1 ? Math.abs(Math.cos(bq * Math.PI)) : 1;
          if (MOM.E.open < 0.12) MOM.E.mode = 1;
        }
        MOM.smile = t > proudT ? 0.4 + 0.6 * clamp01((t - proudT) / 300) : 0.4;
        MOM.blush = 0.35 + 0.5 * clamp01(aQ * 2) + (sincePl > 0 ? 0.15 : 0);
        if (sincePl > 0) {
          var yq = plq;
          YZ.r = hangs[0].r; YZ.sq = 0.22 * Math.exp(-8 * yq) * Math.cos(TAU * 3 * yq);
          YZ.rot = 0.4 * Math.exp(-4 * yq) * Math.sin(TAU * 1.8 * yq) - MOM.tilt * 0.8;
          MOM.yuzu = YZ;
        } else MOM.yuzu = null;
        // ripples as she settles in
        for (i = 0; i < 5; i++) {
          var rt = ms(T.sink[0]) + i * (ms(T.sink[1]) - ms(T.sink[0])) / 4.5 + 80, ra = (t - rt) / 1300;
          if (ra > 0 && ra < 1) waterRing(cx - 0.45 * s, wy + 0.02 * s, (1.1 + 1.3 * easeOut(ra)) * s, 0.45 * (1 - ra), Math.max(1, 2.2 * unit * (1 - ra) + 0.6), waterHi);
        }
        drawCapy(MOM);

        // 7. the falling yuzu → plop on her head
        var hm = hangs[0];
        if (t >= ms(T.drop[0]) && sincePl <= 0) {
          var fq = prog(t, T.drop);
          capyHeadPt(MOM, -0.03, -1.02 - hm.r / MOM.k * 0.8, P2);
          var fy0 = hm.y, fy = lerp(fy0, P2[1], fq * fq), fx2 = lerp(hm.x, P2[0], fq);
          drawYuzu(fx2, fy, hm.r, fq * 0.6, -0.08 * fq, 1);
          ctx.globalCompositeOperation = 'lighter';
          for (i = 1; i <= 3; i++) glowDot(spark, fx2, fy - i * hm.r * 0.55 * fq, hm.r * (0.9 - i * 0.2), 0.18 * fq);
          ctx.globalCompositeOperation = 'source-over';
        }

        // 8. super: baby paddles over, climbs onto mom's back; the chick flies onto the baby's head
        var babyOn = false;
        if (isSuper && t > ms(T.paddle[0])) {
          var ppq = prog(t, T.paddle), clq = prog(t, T.climb);
          var x0 = Math.max(Lx.px - Lx.prx + 0.35 * s, cx - 2.4 * s), x1 = cx - 1.35 * s, xs = cx - 0.88 * s;
          var wyb = wy + 0.14 * s;
          BABY.k = 0.52 * s; BABY.y = wyb; BABY.a = clamp01(ppq * 6);
          var bobb = 0.04 * Math.sin(t * 0.012);
          if (clq <= 0) {
            BABY.x = lerp(x0, x1, easeOut(ppq) * 0.6 + ppq * 0.4);
            BABY.lift = -0.06 + bobb; BABY.tilt = 0.08 * Math.sin(t * 0.012); BABY.sqx = BABY.sqy = 1; BABY.clip = true;
            BABY.E.mode = 0; BABY.E.open = 1; BABY.E.lx = 0.8; BABY.E.ly = -0.2;
            // V-wake behind her
            var wxa = BABY.x - 0.15 * s;
            ctx.strokeStyle = hexA(waterHi, 0.45 * BABY.a * (1 - clq)); ctx.lineWidth = Math.max(1.2, 0.018 * s);
            ctx.beginPath();
            ctx.moveTo(wxa, wyb - 0.02 * s); ctx.quadraticCurveTo(wxa - 0.35 * s, wyb - 0.08 * s, wxa - 0.7 * s, wyb - 0.12 * s);
            ctx.moveTo(wxa, wyb + 0.03 * s); ctx.quadraticCurveTo(wxa - 0.35 * s, wyb + 0.1 * s, wxa - 0.7 * s, wyb + 0.17 * s);
            ctx.stroke();
            for (i = 0; i < 3; i++) {
              var wr = ((t / 520) + i / 3) % 1;
              waterRing(BABY.x - wr * 0.3 * s, wyb + 0.02 * s, (0.3 + 0.5 * wr) * s, 0.35 * (1 - wr) * BABY.a, Math.max(1, 1.5 * unit), waterHi);
            }
          } else {
            babyOn = clq >= 1;
            var seatLift = (wyb - (wy - 0.33 * s - 0.56 * BABY.k * 0.9)) / BABY.k;
            var cq = easeInOut(clq);
            BABY.x = lerp(x1, xs, cq);
            BABY.lift = lerp(-0.06, seatLift, cq) + 0.55 * Math.sin(Math.PI * clq) * (1 - clq * 0.3);
            var lq2 = (t - ms(T.climb[1])) / 1000, sqb = lq2 > 0 ? 0.12 * Math.exp(-7 * lq2) * Math.cos(TAU * 3 * lq2) : (clq < 0.2 ? -0.08 * Math.sin(clq / 0.2 * Math.PI) : 0);
            BABY.sqx = 1 + sqb; BABY.sqy = 1 - sqb; BABY.clip = clq < 1;
            BABY.tilt = (clq < 1 ? -0.15 * Math.sin(Math.PI * clq) : 0.05 * Math.sin(t * 0.004));
            if (t > ms(T.bHappy)) { BABY.E.mode = 2; } else { BABY.E.mode = 0; BABY.E.open = 1; BABY.E.lx = 0.6; BABY.E.ly = -0.5; }
            if (clq > 0 && clq < 0.12) waterRing(BABY.x, wyb + 0.02 * s, (0.35 + 1.2 * clq) * s, 0.5, Math.max(1, 2 * unit), waterHi);
          }
          BABY.smile = 0.8; BABY.blush = t > ms(T.bHappy) ? 0.9 : 0.6;
          // the chick lands on the baby's head
          var flq = prog(t, T.fly), landT = ms(T.fly[1]);
          BABY.chick = null;
          if (t >= landT) {
            var lq3 = (t - landT) / 1000;
            CHK.r = 0.14 * s; CHK.open = t > landT + 380 ? 0 : 1; CHK.happy = true; CHK.flap = lq3 < 0.3 ? 0.6 * Math.sin(lq3 * 60) * (1 - lq3 / 0.3) : 0;
            CHK.sq = 0.18 * Math.exp(-8 * lq3) * Math.cos(TAU * 3 * lq3); CHK.feet = false; CHK.rot = 0; CHK.rot0 = -BABY.tilt * 0.6 + 0.06 * Math.sin(t * 0.005); CHK.lx = 0;
            BABY.chick = CHK;
          }
          drawCapy(BABY);
          if (flq > 0 && t < landT) {
            capyHeadPt(BABY, -0.03, -1.02 - 0.14 * s / BABY.k * 0.82, P2);
            var c0x = Lx.chick[0], c0y = Lx.chick[1] - 0.14 * s * 1.05, fe = easeInOut(flq);
            var ctrlx = lerp(c0x, P2[0], 0.5) + 0.2 * s, ctrly = Math.min(c0y, P2[1]) - 0.55 * s;
            var bx2 = (1 - fe) * (1 - fe) * c0x + 2 * (1 - fe) * fe * ctrlx + fe * fe * P2[0];
            var by2 = (1 - fe) * (1 - fe) * c0y + 2 * (1 - fe) * fe * ctrly + fe * fe * P2[1];
            CHK.r = 0.14 * s; CHK.open = 1; CHK.happy = false; CHK.flap = Math.sin(t * 0.06); CHK.sq = 0; CHK.feet = true; CHK.rot = 0.25 * Math.sin(flq * Math.PI); CHK.lx = 0.6;
            drawChick(bx2, by2, CHK.r, CHK);
          }
        }

        // 9. super: more yuzus rain into the pool and bob
        if (isSuper) {
          for (i = 0; i < hangs.length; i++) {
            var hy = hangs[i];
            if (hy.main) continue;
            var d0 = ms(T.rain[0]) + (hy.k - 1) * 0.035 * dur, fallMs = 360 + hy.k * 40, ft = t - d0;
            if (ft < 0) continue;
            var fq2 = clamp01(ft / fallMs);
            if (fq2 < 1) {
              drawYuzu(lerp(hy.x, hy.lx, fq2), lerp(hy.y, hy.ly - hy.r * 0.35, fq2 * fq2), hy.r, fq2 * 1.4, 0, 1);
            } else {
              var at = (ft - fallMs) / 1000;
              var drift = (hy.lx < cx ? -1 : 1) * Math.min(0.18, at * 0.07) * s;
              var byy2 = hy.ly - hy.r * 0.35 + 0.018 * s * Math.sin(at * 4 + hy.ph) + hy.r * 0.4 * Math.exp(-5 * at) * Math.sin(at * 18);
              ctx.save();
              ctx.beginPath(); ctx.rect(0, 0, W, hy.ly + hy.r * 0.1); ctx.clip();
              drawYuzu(hy.lx + drift, byy2, hy.r, 0.25 * Math.sin(at * 3 + hy.ph), 0.1 * Math.exp(-6 * at), 1);
              ctx.restore();
              ctx.fillStyle = hexA(waterDk, 0.3); ctx.beginPath(); ctx.ellipse(hy.lx + drift, hy.ly + hy.r * 0.08, hy.r * 1.05, hy.r * 0.22, 0, 0, Math.PI); ctx.fill();
              waterRing(hy.lx + drift, hy.ly + hy.r * 0.05, hy.r * 1.1, 0.5, Math.max(1, 1.4 * unit), waterHi);
              for (var rr = 0; rr < 2; rr++) {
                var ra2 = (at - rr * 0.15) / 0.9;
                if (ra2 > 0 && ra2 < 1) waterRing(hy.lx, hy.ly, hy.r * (1.2 + 3.5 * easeOut(ra2)), 0.6 * (1 - ra2), Math.max(1, 2 * unit * (1 - ra2) + 0.5), waterHi);
              }
              if (at < 0.5) {
                for (var dd = 0; dd < 6; dd++) {
                  var da2 = -Math.PI / 2 + (dd - 2.5) * 0.4, dv = at / 0.5;
                  ctx.fillStyle = hexA(waterHi, 0.85 * (1 - dv));
                  ctx.beginPath(); ctx.arc(hy.lx + Math.cos(da2) * dv * 0.35 * s, hy.ly - Math.sin(Math.PI * dv) * 0.25 * s * (1 - Math.abs(dd - 2.5) * 0.15), 0.018 * s, 0, TAU); ctx.fill();
                }
              }
            }
          }
        }

        // 10. near rocks
        ctx.drawImage(front, 0, 0, W, H);

        // 11. steam: soft puffs everywhere, curls that turn into little hearts
        for (i = 0; i < puffs.length; i++) {
          var pf2 = puffs[i], pq = ((t + pf2.off) % pf2.life) / pf2.life;
          var pxp = Lx.px + pf2.u * Lx.prx + Math.sin(pq * 3 + pf2.ph) * pf2.sw * s;
          var pyp = Lx.pcy + pf2.v * Lx.pry - pq * 1.25 * s;
          glowDot(puff, pxp, pyp, pf2.sz * s * (0.6 + 0.9 * pq), 0.45 * pf2.a * Math.sin(Math.PI * pq) * clamp01(t / 500));
        }
        var c0T = ms(T.curl0);
        ctx.lineCap = 'round';
        for (i = 0; i < curls.length; i++) {
          var cu = curls[i], cq2 = (t - c0T - cu.t0) / cu.life;
          if (cq2 <= 0 || cq2 >= 1.25) continue;
          var uh = easeOut(Math.min(1, cq2) / 0.85) * 0.85 + Math.max(0, cq2 - 0.85) * 0.5, ut = Math.max(0, uh - 0.42);
          var ca = clamp01(cq2 * 6) * (1 - clamp01((cq2 - 0.55) / 0.3));
          if (ca > 0) {
            curlPt(cu, ut, P1); curlPt(cu, uh, P2);
            var lgc = ctx.createLinearGradient(0, P1[1], 0, P2[1]), lgw = ctx.createLinearGradient(0, P1[1], 0, P2[1]);
            lgc.addColorStop(0, 'rgba(255,255,255,0)'); lgc.addColorStop(1, 'rgba(255,255,255,' + (0.75 * ca).toFixed(3) + ')');
            lgw.addColorStop(0, 'rgba(240,250,255,0)'); lgw.addColorStop(1, 'rgba(240,250,255,' + (0.2 * ca).toFixed(3) + ')');
            ctx.beginPath();
            for (var ss = 0; ss <= 16; ss++) { curlPt(cu, lerp(ut, uh, ss / 16), P1); if (ss) ctx.lineTo(P1[0], P1[1]); else ctx.moveTo(P1[0], P1[1]); }
            ctx.strokeStyle = lgw; ctx.lineWidth = Math.max(4, 0.11 * s); ctx.stroke();
            ctx.strokeStyle = lgc; ctx.lineWidth = Math.max(1.8, 0.035 * s); ctx.stroke();
          }
          var hq = clamp01((cq2 - 0.45) / 0.22);
          if (hq > 0) {
            curlPt(cu, uh, P2);
            var ha = hq * (1 - clamp01((cq2 - 0.95) / 0.3)), hr = cu.hs * s * easeOutBack(hq) * (1 + 0.06 * Math.sin(t * 0.012 + i));
            if (ha > 0 && hr > 0) {
              ctx.globalAlpha = ha;
              ctx.drawImage(heartSpr, P2[0] - hr * 2, P2[1] - hr * 2, hr * 4, hr * 4);
              ctx.globalAlpha = 1;
            }
          }
        }

        // 12. plop! sparkles around the yuzu
        if (sincePl > 0 && sincePl < 700) {
          capyHeadPt(MOM, -0.03, -1.02 - hm.r / MOM.k * 0.4, P2);
          var kq = sincePl / 700;
          ctx.globalCompositeOperation = 'lighter';
          glowDot(spark, P2[0], P2[1] - hm.r * 0.4, hm.r * (1.6 + 2 * kq), 0.32 * (1 - kq));
          ctx.strokeStyle = hexA('#FFF4C8', 0.8 * (1 - kq)); ctx.lineWidth = Math.max(1, 3 * unit * (1 - kq));
          ctx.beginPath(); ctx.ellipse(P2[0], P2[1], hm.r * (1.2 + 3 * easeOut(kq)), hm.r * (0.8 + 2 * easeOut(kq)), 0, 0, TAU); ctx.stroke();
          for (i = 0; i < 11; i++) {
            var ka = -Math.PI - 0.25 + i / 10 * (Math.PI + 0.5), kr = hm.r * (1.3 + 3.2 * easeOut(kq));
            ctx.fillStyle = hexA(i % 3 === 0 ? accent : i % 3 === 1 ? '#FFFFFF' : pink, 1 - kq);
            sparkPath(ctx, P2[0] + Math.cos(ka) * kr, P2[1] + Math.sin(ka) * kr * 0.8, (i % 2 ? 0.05 : 0.075) * s * (1 - kq * 0.5)); ctx.fill();
          }
          ctx.globalCompositeOperation = 'source-over';
        }
        // 13. super: the steam gathers into one big glowing heart above the family
        if (isSuper && t > ms(T.gather[0])) {
          var gq = prog(t, T.gather), hT = ms(T.heart), hd = clamp01((t - hT) / 450);
          var beat = 1 + 0.035 * Math.sin((t - hT) * 0.009) * hd;
          ctx.globalCompositeOperation = 'lighter';
          if (hd > 0) {
            ctx.save(); ctx.translate(Lx.hcx, Lx.hcy); ctx.scale(beat, beat); ctx.translate(-Lx.hcx, -Lx.hcy);
            ctx.beginPath();
            for (i = 0; i < HEART.out.length; i++) {
              var ho = HEART.out[i], hx3 = Lx.hcx + ho[0] * Lx.hk, hy3 = Lx.hcy + ho[1] * Lx.hk;
              if (i) ctx.lineTo(hx3, hy3); else ctx.moveTo(hx3, hy3);
            }
            ctx.closePath();
            var hfg = ctx.createRadialGradient(Lx.hcx, Lx.hcy + 0.1 * s, 0.05 * s, Lx.hcx, Lx.hcy, 0.75 * s);
            hfg.addColorStop(0, hexA(mixHex(pink, '#FFFFFF', 0.5), 0.34 * hd)); hfg.addColorStop(1, hexA(pink, 0.12 * hd));
            ctx.fillStyle = hfg; ctx.fill();
            ctx.lineJoin = 'round';
            ctx.strokeStyle = hexA(pink, 0.32 * hd); ctx.lineWidth = 0.13 * s; ctx.stroke();
            ctx.strokeStyle = hexA(pink, 0.5 * hd); ctx.lineWidth = 0.07 * s; ctx.stroke();
            ctx.strokeStyle = hexA(mixHex(pink, '#FFFFFF', 0.5), 0.7 * hd); ctx.lineWidth = 0.03 * s; ctx.stroke();
            ctx.strokeStyle = 'rgba(255,255,255,' + (0.9 * hd).toFixed(3) + ')'; ctx.lineWidth = Math.max(1.4, 0.013 * s); ctx.stroke();
            ctx.restore();
            glowDot(pinkGlow, Lx.hcx, Lx.hcy + 0.15 * s, 0.75 * s * beat, 0.45 * hd);
          }
          for (i = 0; i < gath.length; i++) {
            var G = gath[i], gq2 = clamp01((gq - G.dl) / (1 - 0.35));
            if (gq2 <= 0) continue;
            var e2 = easeInOut(gq2), tp2 = Lx.hp[i];
            var sx0 = Lx.px + G.u * Lx.prx, sy0 = Lx.pcy + G.v * Lx.pry;
            var gx2 = lerp(sx0, Lx.hcx + (tp2[0] - Lx.hcx) * beat, e2) + Math.sin(gq2 * 9 + G.ph) * 0.12 * s * (1 - e2);
            var gy2 = lerp(sy0, Lx.hcy + (tp2[1] - Lx.hcy) * beat, e2);
            glowDot(puff, gx2, gy2, 0.34 * s * (1 - 0.68 * e2), 0.6 * (1 - hd * 0.7));
            var tw2 = 0.6 + 0.4 * Math.sin(t * 0.01 + i * 1.7);
            glowDot(spark, gx2, gy2, 0.07 * s * (0.6 + 0.6 * e2), (0.4 + 0.5 * e2) * tw2);
            if (hd > 0 && i % 2 === 0) {
              ctx.fillStyle = 'rgba(255,255,255,' + (0.9 * hd * tw2).toFixed(3) + ')';
              sparkPath(ctx, gx2, gy2, 0.045 * s * tw2); ctx.fill();
            }
          }
          ctx.globalCompositeOperation = 'source-over';
        }

        // 14. gentle snow
        for (i = 0; i < flakes.length; i++) {
          var F = flakes[i], fy3 = Lx.top + ((F.y + t / 1000 * F.sp) % 1) * (H - Lx.top);
          var fx3 = F.x * W + Math.sin(t * 0.001 * F.sw + F.ph) * 0.12 * s;
          ctx.fillStyle = 'rgba(255,255,255,' + (0.55 * clamp01((fy3 - Lx.top) / (0.3 * s))).toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(fx3, fy3, F.r * Math.max(0.8, unit), 0, TAU); ctx.fill();
        }

        // 15. praise + points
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
        back.width = back.height = 0; rim.width = rim.height = 0; front.width = front.height = 0; brCv.width = brCv.height = 0;
        blossomSpr = warmGlow = spark = puff = pinkGlow = heartSpr = null;
      };
    }
  });
})();
