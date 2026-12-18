/* success-wishing-well.js — מסך הצלחה: בְּאֵר מִשְׁאָלוֹת ✨
   גן קסום בלילה: באר משאלות עגולה ועתיקה מאבנים אפורות-סגלגלות (שורות אבנים
   מעוגלות שמתעקלות עם הבאר, כתמי טחב, שפה של אבני כותרת), שני עמודי עץ עם גג
   רעפים קטן ומעוגל, גלגלת עם חבל כרוך ומנואלה, דלי עץ קטן שיושב על שפת הבאר
   וקיסוס פורח שמטפס על העמוד. סביב — דשא, שיחים, צבעונים, חינניות ופעמוניות
   זוהרות, משוכה רחוקה, ירח סהר וגחליליות.
   מטבע זהב נזרק מקדמת המסך (כאילו הילדה זרקה אותו), מתהפך באוויר עם נצנוצים
   ושובל ניצוצות ונופל פנימה — "פְּלִינְק!": קשתות צליל קטנות, אדוות וטיפות. רגע
   אחר כך הבאר נדלקת מבפנים, עמוד אור רך עולה ממנה, וכוכב זוהר ומחייך מרחף
   החוצה, מתנדנד, עוצם עיניים בצחוק — ומתפוצץ לניצוצות, כוכבונים ולבבות קטנים
   שמרחפים ונופלים לאט.
   בסופר: משאלות רבות עולות מהבאר כבועות זוהרות ססגוניות ומתפוצצות לכוכבים,
   קשת בענן נמתחת מתוך הבאר אל קצה הגן, ועלי כותרת ורודים נושרים ברוך.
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
  function heartShape(ctx, x, y, r) {          // small filled heart, point down, centred on (x,y)
    ctx.beginPath();
    ctx.moveTo(x, y + r * 0.9);
    ctx.bezierCurveTo(x - r * 1.25, y + r * 0.05, x - r * 0.75, y - r * 1.05, x, y - r * 0.45);
    ctx.bezierCurveTo(x + r * 0.75, y - r * 1.05, x + r * 1.25, y + r * 0.05, x, y + r * 0.9);
    ctx.closePath();
  }

  // deterministic jitter so the scenery keeps its look between runs / resizes
  var seed = 5;
  function srnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function sr(a, b) { return a + srnd() * (b - a); }

  // ─── the well, in "well units" (1 = s px), origin = ground centre under the well, y down ───
  var KP = 0.27;                                   // perspective: ellipse ry = r · KP
  var RIM_Y = -0.66, RO = 0.8, RI = 0.6, CAP = 0.08;
  var WR = 0.74, BR = 0.78;                        // wall radius under the cap / at the ground (slight flare)
  var POST_X = 0.69, POST_W = 0.1, AXLE_Y = -1.3;
  var EAVE_Y = -1.48, RIDGE_Y = -1.96, EAVE_X = 1.08, RIDGE_X = 0.9;
  var BX = -0.47, BB = RIM_Y + 0.13;               // the bucket sits on the front-left of the rim
  var ENTRY_X = 0.13;                              // where the coin drops in
  var STAR_Y = -2.4, STAR_R = 0.37, BURST = 0.7;   // star rest height; how far its glow / burst may reach above it
  var SPAN_UP = -STAR_Y + BURST + 0.02, FOOT = 0.24;

  function wallPt(th, h) {                         // θ 0 right … π/2 front … π left; h 0 under the cap … 1 ground
    var r = lerp(WR, BR, h), cy = lerp(RIM_Y + CAP, 0, h);
    return [r * Math.cos(th), cy + KP * r * Math.sin(th)];
  }

  window.SUCCESS.styles.push({
    name: 'wishing-well',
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
      var heartCol = mixHex('#FF6FAE', primary, 0.3), heartHi = mixHex(heartCol, '#FFFFFF', 0.55);
      var roofCol = mixHex('#C9566E', primary, 0.22), roofHi = mixHex(roofCol, '#FFD6C8', 0.45), roofLo = mixHex(roofCol, '#2A0F22', 0.45);
      var lightCol = mixHex('#FFE9A8', accent, 0.4);

      // ─── timeline (fractions of dur) ───
      var T = isSuper
        ? { coin: [0.03, 0.17], splash: 0.195, glow: [0.215, 0.3], rise: [0.25, 0.37], happy: 0.385, burst: 0.42, txt: 0.3,
            bub: [0.44, 0.8], rain: [0.5, 0.65], pet: 0.47 }
        : { coin: [0.04, 0.27], splash: 0.31, glow: [0.335, 0.45], rise: [0.4, 0.6], happy: 0.635, burst: 0.68, txt: 0.42,
            bub: null, rain: null, pet: null };
      function ms(f) { return f * dur; }
      function prog(t, r) { return r ? clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)) : 0; }

      // ─── canvas, DPR-aware, re-fitted on resize ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var back = document.createElement('canvas'), topL = document.createElement('canvas'), front = document.createElement('canvas');
      var W = 0, H = 0, unit = 1, DPR = 1;
      var Lx = {};

      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        var top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        var bot = H * 0.975;
        var s = Math.min(H * 0.2, W / 2.55, (bot - top) / (SPAN_UP + FOOT));
        var gy = top + SPAN_UP * s + Math.max(0, bot - top - (SPAN_UP + FOOT) * s) * 0.5;
        Lx.s = s; Lx.gx = W * 0.5; Lx.gy = gy; Lx.top = top;
        Lx.oy = gy + RIM_Y * s;
        Lx.lawnY = gy - 0.42 * s;
        Lx.skyBot = Lx.lawnY - 0.25 * s;
        Lx.mr = Math.max(13, Math.min(W, H) * 0.045);
        if (W >= H) { Lx.mx = W * 0.86; Lx.my = Math.max(H * 0.15, Lx.mr * 2.2); }
        else { Lx.mx = W * 0.84; Lx.my = top + Lx.mr * 1.5; }
        Lx.c0x = Lx.gx - 1.7 * s; Lx.c0y = H + 0.25 * s;
        // super rainbow: out of the well, over to the right edge of the garden
        Lx.rbSx = Lx.gx + 0.04 * s; Lx.rbSy = Lx.oy - 0.02 * s;
        var span = Math.min(2.35 * s, Math.max(1.5 * s, W - Lx.gx - 0.3 * s));
        // narrow screens: start further left in the opening, then shorten, so the whole arc stays on screen
        var over = Lx.rbSx + span + 0.26 * s - W;
        if (over > 0) { var mv = Math.min(over, 0.36 * s); Lx.rbSx -= mv; over -= mv; if (over > 0) span -= over; }
        Lx.rbEx = Lx.rbSx + span; Lx.rbEy = gy + 0.16 * s;
        Lx.rbBw = 0.052 * s;
        var midY = (Lx.rbSy + Lx.rbEy) / 2;
        Lx.rbH = Math.max(0.6 * s, Math.min(1.85 * s, midY - top - 4.4 * Lx.rbBw - 6));
        // only the parts of the overlay layers that hold anything get composited each frame
        Lx.tlX = Math.max(0, Math.floor(Lx.gx - (EAVE_X + 0.2) * s)); Lx.tlY = Math.max(0, Math.floor(gy + (RIDGE_Y - 0.15) * s));
        Lx.tlW = Math.max(1, Math.min(W, Math.ceil(Lx.gx + (EAVE_X + 0.2) * s)) - Lx.tlX);
        Lx.tlH = Math.max(1, Math.min(H, Math.ceil(gy - 0.4 * s)) - Lx.tlY);
        Lx.frY = Math.max(0, Math.min(H - 1, Math.floor(gy - 0.25 * s)));
      }

      // ═════════ static scenery ═════════
      function tuft(c, x, y, h, col, tip) {
        c.lineCap = 'round';
        for (var k = -2; k <= 2; k++) {
          var lean = k * 0.3 + sr(-0.12, 0.12), hh = h * (1 - Math.abs(k) * 0.16);
          c.strokeStyle = col; c.lineWidth = Math.max(1, h * 0.13);
          c.beginPath(); c.moveTo(x + k * h * 0.08, y);
          c.quadraticCurveTo(x + k * h * 0.1 + lean * h * 0.3, y - hh * 0.6, x + k * h * 0.1 + lean * h * 0.75, y - hh);
          c.stroke();
          if (tip) {
            c.strokeStyle = tip; c.lineWidth = Math.max(0.6, h * 0.05);
            c.beginPath(); c.moveTo(x + k * h * 0.1 + lean * h * 0.5, y - hh * 0.7); c.lineTo(x + k * h * 0.1 + lean * h * 0.75, y - hh); c.stroke();
          }
        }
      }
      function leaf(c, x, y, len, wid, ang, col, vein) {
        c.save(); c.translate(x, y); c.rotate(ang);
        c.beginPath(); c.moveTo(0, 0);
        c.quadraticCurveTo(len * 0.5, -wid, len, 0); c.quadraticCurveTo(len * 0.5, wid, 0, 0);
        c.fillStyle = col; c.fill();
        if (vein) { c.strokeStyle = vein; c.lineWidth = wid * 0.2; c.beginPath(); c.moveTo(len * 0.1, 0); c.lineTo(len * 0.85, 0); c.stroke(); }
        c.restore();
      }
      function stem(c, x, y, x2, y2, w) {
        c.strokeStyle = '#2F6B3E'; c.lineWidth = w; c.lineCap = 'round';
        c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + (x2 - x) * 0.2, y + (y2 - y) * 0.6, x2, y2); c.stroke();
      }
      function tulip(c, x, y, h, col) {
        var hx = x + h * sr(-0.12, 0.12), hy = y - h, r = h * 0.2;
        stem(c, x, y, hx, hy + r * 0.6, Math.max(1.2, h * 0.045));
        leaf(c, x, y - h * 0.05, h * 0.5, h * 0.09, -Math.PI / 2 - 0.45, '#2E6E40', 'rgba(140,210,150,.35)');
        leaf(c, x, y - h * 0.02, h * 0.42, h * 0.08, -Math.PI / 2 + 0.5, '#28603A', 'rgba(140,210,150,.3)');
        var dk = mixHex(col, '#2A0A22', 0.35), lt = mixHex(col, '#FFFFFF', 0.45);
        c.save(); c.translate(hx, hy);
        var g = c.createLinearGradient(0, -r * 1.3, 0, r);
        g.addColorStop(0, lt); g.addColorStop(0.5, col); g.addColorStop(1, dk);
        c.beginPath();
        c.moveTo(-r * 0.95, -r * 0.55);
        c.quadraticCurveTo(-r * 1.05, r * 0.85, 0, r * 0.9);
        c.quadraticCurveTo(r * 1.05, r * 0.85, r * 0.95, -r * 0.55);
        c.lineTo(r * 0.5, -r * 0.1); c.lineTo(0, -r * 0.75); c.lineTo(-r * 0.5, -r * 0.1); c.closePath();
        c.fillStyle = g; c.fill();
        c.strokeStyle = hexA(dk, 0.9); c.lineWidth = Math.max(0.8, r * 0.1); c.lineJoin = 'round'; c.stroke();
        c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-r * 0.4, -r * 0.05, r * 0.14, r * 0.38, 0.15, 0, TAU); c.fill();
        c.restore();
      }
      function daisy(c, x, y, h, col) {
        var hx = x + h * sr(-0.15, 0.15), hy = y - h, r = h * 0.2;
        stem(c, x, y, hx, hy, Math.max(1, h * 0.04));
        leaf(c, x, y - h * 0.3, h * 0.3, h * 0.07, -Math.PI / 2 - 0.9, '#2E6E40', null);
        c.save(); c.translate(hx, hy); c.rotate(sr(-0.3, 0.3)); c.scale(1, 0.8);
        for (var k = 0; k < 9; k++) {
          var a = k / 9 * TAU;
          c.save(); c.rotate(a);
          c.fillStyle = col; c.beginPath(); c.ellipse(r * 0.62, 0, r * 0.5, r * 0.19, 0, 0, TAU); c.fill();
          c.strokeStyle = 'rgba(120,100,150,.45)'; c.lineWidth = Math.max(0.5, r * 0.05); c.stroke();
          c.restore();
        }
        var cg = c.createRadialGradient(-r * 0.1, -r * 0.1, 0, 0, 0, r * 0.36);
        cg.addColorStop(0, '#FFF2A0'); cg.addColorStop(1, '#F2A92A');
        c.fillStyle = cg; c.beginPath(); c.arc(0, 0, r * 0.34, 0, TAU); c.fill();
        c.restore();
      }
      function bells(c, x, y, h, col) {
        var tx = x + h * 0.35, ty = y - h;
        c.strokeStyle = '#2F6B3E'; c.lineWidth = Math.max(1, h * 0.04); c.lineCap = 'round';
        c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - h * 0.05, y - h * 1.05, tx, ty + h * 0.08); c.stroke();
        leaf(c, x, y - h * 0.1, h * 0.38, h * 0.08, -Math.PI / 2 - 0.3, '#2E6E40', null);
        for (var k = 0; k < 3; k++) {
          var u = 0.45 + k * 0.22, bx = lerp(x - h * 0.02, tx, u * u), by = lerp(y - h * 0.75, ty + h * 0.08, u) + h * 0.1, br = h * (0.1 - k * 0.012);
          c.strokeStyle = '#2F6B3E'; c.lineWidth = Math.max(0.6, h * 0.02);
          c.beginPath(); c.moveTo(bx, by - br * 1.4); c.lineTo(bx, by - br * 0.7); c.stroke();
          var gg = c.createRadialGradient(bx, by + br * 0.4, 0, bx, by + br * 0.4, br * 3);
          gg.addColorStop(0, hexA(col, 0.4)); gg.addColorStop(1, hexA(col, 0));
          c.fillStyle = gg; c.fillRect(bx - br * 3, by - br * 2.6, br * 6, br * 6);
          c.fillStyle = mixHex(col, '#FFFFFF', 0.55);
          c.beginPath(); c.moveTo(bx - br * 0.55, by - br * 0.6);
          c.quadraticCurveTo(bx - br * 0.7, by + br * 0.4, bx - br * 1.0, by + br * 0.75);
          c.quadraticCurveTo(bx, by + br * 0.45, bx + br * 1.0, by + br * 0.75);
          c.quadraticCurveTo(bx + br * 0.7, by + br * 0.4, bx + br * 0.55, by - br * 0.6);
          c.quadraticCurveTo(bx, by - br * 1.0, bx - br * 0.55, by - br * 0.6); c.fill();
          c.fillStyle = 'rgba(255,255,240,.9)'; c.beginPath(); c.arc(bx, by + br * 0.72, br * 0.18, 0, TAU); c.fill();
        }
      }
      function bush(c, x, y, r) {
        var bl = [[-0.55, -0.35, 0.5], [0.1, -0.62, 0.55], [0.6, -0.32, 0.48], [-0.15, -0.25, 0.55], [0.3, -0.15, 0.45]];
        var i;
        c.fillStyle = '#0D2418';
        for (i = 0; i < bl.length; i++) { c.beginPath(); c.arc(x + bl[i][0] * r, y + bl[i][1] * r, bl[i][2] * r, 0, TAU); c.fill(); }
        for (i = 0; i < bl.length; i++) {
          var g = c.createRadialGradient(x + (bl[i][0] + 0.15) * r, y + (bl[i][1] - 0.2) * r, 0, x + bl[i][0] * r, y + bl[i][1] * r, bl[i][2] * r);
          g.addColorStop(0, 'rgba(70,130,90,.55)'); g.addColorStop(1, 'rgba(30,70,45,0)');
          c.fillStyle = g; c.beginPath(); c.arc(x + bl[i][0] * r, y + bl[i][1] * r, bl[i][2] * r, 0, TAU); c.fill();
        }
        for (i = 0; i < 9; i++) {
          var fx = x + sr(-0.8, 0.9) * r, fy = y + sr(-1.05, -0.1) * r, fr = r * sr(0.05, 0.08);
          c.fillStyle = i % 3 === 0 ? '#FFFFFF' : i % 3 === 1 ? heartHi : mixHex(primary, '#FFFFFF', 0.4);
          for (var k = 0; k < 5; k++) { var a = k / 5 * TAU; c.beginPath(); c.arc(fx + Math.cos(a) * fr * 0.6, fy + Math.sin(a) * fr * 0.6, fr * 0.5, 0, TAU); c.fill(); }
          c.fillStyle = '#FFD86A'; c.beginPath(); c.arc(fx, fy, fr * 0.35, 0, TAU); c.fill();
        }
      }

      // ── the well body: stone wall, the dark opening, the rim of cap stones ──
      function stoneParam(c, th0, th1, h0, h1, map) {
        var pts = [], du = (th1 - th0) * 0.22, dv = (h1 - h0) * 0.3, k, a;
        var cs = [[th0 + du, h0 + dv, Math.PI], [th1 - du, h0 + dv, Math.PI * 1.5], [th1 - du, h1 - dv, 0], [th0 + du, h1 - dv, Math.PI * 0.5]];
        for (var q = 0; q < 4; q++) {
          for (k = 0; k <= 4; k++) { a = cs[q][2] + k / 4 * Math.PI / 2; pts.push([cs[q][0] + Math.cos(a) * du, cs[q][1] + Math.sin(a) * dv]); }
          if (q === 0 || q === 2) {             // long edges: extra samples so they follow the curvature
            var nq = cs[(q + 1) % 4], e0 = pts[pts.length - 1];
            for (k = 1; k < 4; k++) pts.push([lerp(e0[0], nq[0] + Math.cos(nq[2]) * du, k / 4), e0[1]]);
          }
        }
        c.beginPath();
        for (k = 0; k < pts.length; k++) { var p = map(pts[k][0], pts[k][1]); if (k) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }
        c.closePath();
      }
      function stoneCol(tone, sh) { return mixHex('#2E2944', tone, clamp01(sh)); }
      var TONES = ['#9C96B8', '#8D88AC', '#A7A1C2', '#958FB0', '#837E9F'];
      function drawWellBody(c) {
        var k, i, j, p;
        c.lineJoin = 'round'; c.lineCap = 'round';
        // wall silhouette (mortar colour), then the stones
        function wallPath() {
          c.beginPath();
          for (k = 0; k <= 30; k++) { p = wallPt(k / 30 * Math.PI, 0); if (k) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }
          for (k = 0; k <= 30; k++) { p = wallPt(Math.PI - k / 30 * Math.PI, 1); c.lineTo(p[0], p[1]); }
          c.closePath();
        }
        wallPath(); c.fillStyle = '#231F33'; c.fill();
        c.save(); wallPath(); c.clip();
        var rows = [0, 0.27, 0.53, 0.78, 1.04];
        for (j = 0; j < 4; j++) {
          var n = 8, wth = Math.PI / (n - 1.2), off = (j % 2 ? 0.5 : 0) * wth - 0.12;
          for (i = -1; i < n + 1; i++) {
            var th0 = off + i * wth + 0.018, th1 = off + (i + 1) * wth - 0.018 - sr(0, 0.03);
            if (th1 < -0.1 || th0 > Math.PI + 0.1) continue;
            var thm = (th0 + th1) / 2, sh = 0.5 + 0.38 * Math.sin(thm) + 0.14 * Math.cos(thm) - j * 0.04;
            var tone = TONES[Math.floor(srnd() * TONES.length)];
            stoneParam(c, th0, th1, rows[j] + 0.025, rows[j + 1] - 0.025, wallPt);
            var p0 = wallPt(thm, rows[j]), p1 = wallPt(thm, rows[j + 1]);
            var sg = c.createLinearGradient(0, p0[1], 0, p1[1]);
            sg.addColorStop(0, stoneCol(mixHex(tone, '#FFFFFF', 0.18), sh)); sg.addColorStop(1, stoneCol(tone, sh * 0.82));
            c.fillStyle = sg; c.fill();
            c.strokeStyle = 'rgba(20,16,34,.85)'; c.lineWidth = 0.012; c.stroke();
            // top-edge light, a little moss on some stones
            c.save(); c.clip();
            c.strokeStyle = 'rgba(255,255,255,' + (0.1 + 0.12 * sh).toFixed(3) + ')'; c.lineWidth = 0.022;
            c.beginPath();
            for (k = 0; k <= 6; k++) { p = wallPt(lerp(th0 + 0.04, th1 - 0.04, k / 6), rows[j] + 0.045); if (k) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }
            c.stroke();
            if (srnd() < 0.28) {
              var mp = wallPt(lerp(th0, th1, sr(0.25, 0.75)), rows[j] + 0.02);
              c.fillStyle = 'rgba(92,140,80,.75)';
              c.beginPath(); c.ellipse(mp[0], mp[1], 0.09 * Math.max(0.35, Math.sin(thm)), 0.05, 0, 0, TAU); c.fill();
              c.fillStyle = 'rgba(150,200,120,.55)';
              c.beginPath(); c.arc(mp[0] - 0.02, mp[1] - 0.01, 0.018, 0, TAU); c.arc(mp[0] + 0.03, mp[1] + 0.005, 0.013, 0, TAU); c.fill();
            }
            if (srnd() < 0.3) {    // a little crack
              var cp0 = wallPt(lerp(th0, th1, 0.35), lerp(rows[j], rows[j + 1], 0.45));
              c.strokeStyle = 'rgba(40,34,62,.5)'; c.lineWidth = 0.01;
              c.beginPath(); c.moveTo(cp0[0], cp0[1]); c.lineTo(cp0[0] + 0.03, cp0[1] + 0.03); c.lineTo(cp0[0] + 0.02, cp0[1] + 0.06); c.stroke();
            }
            c.restore();
          }
        }
        // cylinder shading: dark sides, a darker band under the cap and at the ground
        var hg = c.createLinearGradient(-BR, 0, BR, 0);
        hg.addColorStop(0, 'rgba(10,6,24,.6)'); hg.addColorStop(0.22, 'rgba(10,6,24,.12)'); hg.addColorStop(0.55, 'rgba(10,6,24,0)');
        hg.addColorStop(0.85, 'rgba(10,6,24,.12)'); hg.addColorStop(1, 'rgba(10,6,24,.45)');
        c.fillStyle = hg; c.fillRect(-BR, RIM_Y, BR * 2, 1);
        var vg = c.createLinearGradient(0, RIM_Y + CAP, 0, BR * KP);
        vg.addColorStop(0, 'rgba(10,6,24,.5)'); vg.addColorStop(0.16, 'rgba(10,6,24,0)'); vg.addColorStop(0.8, 'rgba(10,6,24,0)'); vg.addColorStop(1, 'rgba(10,6,24,.4)');
        c.fillStyle = vg; c.fillRect(-BR, RIM_Y, BR * 2, 1);
        c.restore();
        wallPath(); c.strokeStyle = '#1A1628'; c.lineWidth = 0.022; c.stroke();

        // the opening: inner back wall, deep water, a faint moon glint
        c.save();
        c.beginPath(); c.ellipse(0, RIM_Y, RI, RI * KP, 0, 0, TAU); c.clip();
        var ig = c.createLinearGradient(0, RIM_Y - RI * KP, 0, RIM_Y + RI * KP);
        ig.addColorStop(0, '#3A3556'); ig.addColorStop(0.5, '#1C1930'); ig.addColorStop(1, '#0E0C1C');
        c.fillStyle = ig; c.fillRect(-RI, RIM_Y - RI * KP, RI * 2, RI * KP * 2);
        c.strokeStyle = 'rgba(12,10,24,.7)'; c.lineWidth = 0.012;
        for (k = 1; k <= 3; k++) { c.beginPath(); c.ellipse(0, RIM_Y + k * 0.045, RI, RI * KP, 0, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); }
        for (k = 0; k < 7; k++) {
          var va = Math.PI * (1.15 + k * 0.1), vx = Math.cos(va) * RI, vy = RIM_Y + Math.sin(va) * RI * KP + (k % 2 ? 0.045 : 0);
          c.beginPath(); c.moveTo(vx, vy); c.lineTo(vx, vy + 0.045); c.stroke();
        }
        var wg = c.createLinearGradient(0, RIM_Y + 0.02, 0, RIM_Y + 0.17 + RI * KP);
        wg.addColorStop(0, '#16224A'); wg.addColorStop(1, '#070B1E');
        c.fillStyle = wg; c.beginPath(); c.ellipse(0, RIM_Y + 0.17, RI * 0.98, RI * KP * 0.98, 0, 0, TAU); c.fill();
        c.strokeStyle = hexA(glow, 0.25); c.lineWidth = 0.01;
        c.beginPath(); c.ellipse(0, RIM_Y + 0.17, RI * 0.98, RI * KP * 0.98, 0, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
        c.fillStyle = 'rgba(220,230,255,.35)'; c.beginPath(); c.ellipse(0.22, RIM_Y + 0.115, 0.07, 0.016, 0, 0, TAU); c.fill();
        c.fillStyle = 'rgba(220,230,255,.18)'; c.beginPath(); c.ellipse(0.12, RIM_Y + 0.135, 0.035, 0.008, 0, 0, TAU); c.fill();
        c.restore();

        // cap stones: front face, then the top ring
        var NF = 9;
        for (i = 0; i < NF; i++) {
          var a0 = i / NF * Math.PI + 0.012, a1 = (i + 1) / NF * Math.PI - 0.012, am = (a0 + a1) / 2;
          c.beginPath();
          for (k = 0; k <= 6; k++) { var aa = lerp(a0, a1, k / 6); c[k ? 'lineTo' : 'moveTo'](RO * Math.cos(aa), RIM_Y + KP * RO * Math.sin(aa)); }
          for (k = 6; k >= 0; k--) { var ab = lerp(a0, a1, k / 6); c.lineTo(RO * Math.cos(ab) * 0.985, RIM_Y + CAP + KP * RO * Math.sin(ab)); }
          c.closePath();
          c.fillStyle = stoneCol('#9B95B6', 0.45 + 0.4 * Math.sin(am) + 0.12 * Math.cos(am)); c.fill();
          c.strokeStyle = 'rgba(20,16,34,.85)'; c.lineWidth = 0.012; c.stroke();
        }
        var NT = 16;
        for (i = 0; i < NT; i++) {
          var b0 = i / NT * TAU + 0.1 + 0.014, b1 = (i + 1) / NT * TAU + 0.1 - 0.014, bm = (b0 + b1) / 2;
          c.beginPath();
          for (k = 0; k <= 6; k++) { var ba = lerp(b0, b1, k / 6); c[k ? 'lineTo' : 'moveTo'](RO * Math.cos(ba), RIM_Y + KP * RO * Math.sin(ba)); }
          for (k = 6; k >= 0; k--) { var bb = lerp(b0, b1, k / 6); c.lineTo(RI * Math.cos(bb), RIM_Y + KP * RI * Math.sin(bb)); }
          c.closePath();
          var lit = Math.sin(bm) > 0 ? 0.92 : 0.7;
          c.fillStyle = stoneCol(TONES[i % TONES.length] === '#837E9F' ? '#AFA9C8' : mixHex(TONES[i % TONES.length], '#FFFFFF', 0.22), lit + 0.08 * Math.cos(bm)); c.fill();
          c.strokeStyle = 'rgba(20,16,34,.8)'; c.lineWidth = 0.011; c.stroke();
          c.save(); c.clip();
          c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 0.02;
          c.beginPath();
          for (k = 0; k <= 6; k++) { var bc = lerp(b0, b1, k / 6); c[k ? 'lineTo' : 'moveTo']((RO - 0.035) * Math.cos(bc), RIM_Y + KP * (RO - 0.035) * Math.sin(bc)); }
          c.stroke();
          c.restore();
        }
        c.strokeStyle = 'rgba(10,8,22,.9)'; c.lineWidth = 0.016;
        c.beginPath(); c.ellipse(0, RIM_Y, RI, RI * KP, 0, 0, TAU); c.stroke();
        // a couple of moss tufts hanging over the rim
        c.fillStyle = 'rgba(96,150,84,.85)';
        [[-0.66, 0.4, 0.06], [0.34, 0.95, 0.05], [0.71, 0.3, 0.045]].forEach(function (m) {
          var mx = Math.cos(m[1]) * RO * (m[0] < 0 ? -1 : 1), my = RIM_Y + KP * RO * Math.sin(m[1]) + 0.01;
          c.beginPath(); c.ellipse(mx, my, m[2] * 1.4, m[2] * 0.7, 0, 0, TAU); c.fill();
          c.beginPath(); c.ellipse(mx + 0.02, my + m[2] * 0.7, m[2] * 0.5, m[2] * 0.6, 0, 0, TAU); c.fill();
        });
      }

      // ── posts, winch, rope, bucket, roof, flowering vine ──
      var WOOD = '#9A6638', WOOD_L = '#C38A50', WOOD_D = '#5E3A1C', WOOD_O = '#3A2210';
      function drawWellTop(c) {
        var k, i;
        c.lineJoin = 'round'; c.lineCap = 'round';
        // posts
        [-POST_X, POST_X].forEach(function (x) {
          var y0 = RIM_Y + 0.03, y1 = EAVE_Y - 0.02, w = POST_W;
          var g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
          g.addColorStop(0, WOOD_D); g.addColorStop(0.45, WOOD); g.addColorStop(0.8, WOOD_L); g.addColorStop(1, WOOD);
          c.beginPath(); c.rect(x - w / 2, y1, w, y0 - y1);
          c.fillStyle = g; c.fill(); c.strokeStyle = WOOD_O; c.lineWidth = 0.018; c.stroke();
          c.strokeStyle = 'rgba(58,30,12,.45)'; c.lineWidth = 0.008;
          for (k = 0; k < 3; k++) {
            var gx0 = x - w * 0.28 + k * w * 0.26;
            c.beginPath(); c.moveTo(gx0, y1 + 0.05);
            c.bezierCurveTo(gx0 + 0.012, y1 + 0.3, gx0 - 0.012, y0 - 0.35, gx0 + 0.006, y0 - 0.04); c.stroke();
          }
          c.fillStyle = 'rgba(58,30,12,.55)'; c.beginPath(); c.ellipse(x + w * 0.08, lerp(y1, y0, 0.62), w * 0.13, w * 0.22, 0, 0, TAU); c.fill();
          // a little iron bracket where the post meets the stone
          c.fillStyle = '#4A475C'; c.fillRect(x - w * 0.62, y0 - 0.06, w * 1.24, 0.05);
          c.strokeStyle = '#25222F'; c.lineWidth = 0.01; c.strokeRect(x - w * 0.62, y0 - 0.06, w * 1.24, 0.05);
          c.fillStyle = '#8A87A0'; c.beginPath(); c.arc(x - w * 0.38, y0 - 0.035, 0.009, 0, TAU); c.arc(x + w * 0.38, y0 - 0.035, 0.009, 0, TAU); c.fill();
        });
        // winch axle between the posts, a rope coil, the crank on the right
        var ax0 = -POST_X + POST_W / 2, ax1 = POST_X - POST_W / 2, ah = 0.042;
        var agr = c.createLinearGradient(0, AXLE_Y - ah, 0, AXLE_Y + ah);
        agr.addColorStop(0, WOOD); agr.addColorStop(0.35, WOOD_L); agr.addColorStop(1, WOOD_D);
        c.beginPath(); c.rect(ax0, AXLE_Y - ah, ax1 - ax0, ah * 2); c.fillStyle = agr; c.fill();
        c.strokeStyle = WOOD_O; c.lineWidth = 0.014; c.stroke();
        var rc0 = -0.36, rc1 = 0.02, rh = 0.06;
        var rg = c.createLinearGradient(0, AXLE_Y - rh, 0, AXLE_Y + rh);
        rg.addColorStop(0, '#E8CFA0'); rg.addColorStop(0.4, '#D6B47E'); rg.addColorStop(1, '#8E6B3E');
        c.beginPath(); c.moveTo(rc0, AXLE_Y - rh); c.lineTo(rc1, AXLE_Y - rh); c.quadraticCurveTo(rc1 + 0.03, AXLE_Y, rc1, AXLE_Y + rh);
        c.lineTo(rc0, AXLE_Y + rh); c.quadraticCurveTo(rc0 - 0.03, AXLE_Y, rc0, AXLE_Y - rh); c.closePath();
        c.fillStyle = rg; c.fill(); c.strokeStyle = '#5A3E1E'; c.lineWidth = 0.012; c.stroke();
        c.strokeStyle = 'rgba(90,62,30,.7)'; c.lineWidth = 0.009;
        for (k = rc0 + 0.03; k < rc1; k += 0.034) { c.beginPath(); c.moveTo(k, AXLE_Y - rh); c.quadraticCurveTo(k + 0.02, AXLE_Y, k + 0.008, AXLE_Y + rh); c.stroke(); }
        // crank
        var cx0 = POST_X + POST_W / 2;
        c.fillStyle = WOOD_D; c.beginPath(); c.ellipse(cx0 + 0.012, AXLE_Y, 0.02, 0.05, 0, 0, TAU); c.fill();
        c.strokeStyle = '#2B2935'; c.lineWidth = 0.034;
        c.beginPath(); c.moveTo(cx0, AXLE_Y); c.lineTo(cx0 + 0.13, AXLE_Y); c.lineTo(cx0 + 0.13, AXLE_Y + 0.16); c.stroke();
        c.strokeStyle = '#6C6A80'; c.lineWidth = 0.014;
        c.beginPath(); c.moveTo(cx0, AXLE_Y - 0.006); c.lineTo(cx0 + 0.124, AXLE_Y - 0.006); c.stroke();
        c.fillStyle = WOOD_L; c.strokeStyle = WOOD_O; c.lineWidth = 0.012;
        c.beginPath(); c.rect(cx0 + 0.13 - 0.008, AXLE_Y + 0.13, 0.1, 0.05); c.fill(); c.stroke();
        // rope from the coil down to the bucket handle
        var hx = BX, hy = BB - 0.25 - 0.1;
        c.strokeStyle = '#5A3E1E'; c.lineWidth = 0.032;
        c.beginPath(); c.moveTo(-0.33, AXLE_Y + 0.05); c.quadraticCurveTo(-0.33, (AXLE_Y + hy) / 2 + 0.08, hx, hy); c.stroke();
        c.strokeStyle = '#D9BC8A'; c.lineWidth = 0.02; c.stroke();
        c.strokeStyle = 'rgba(90,62,30,.6)'; c.lineWidth = 0.008; c.setLineDash([0.018, 0.022]); c.stroke(); c.setLineDash([]);
        // bucket
        drawBucket(c, BX, BB);
        // flowering vine climbing the left post
        var vx = -POST_X;
        c.strokeStyle = '#2E6A3C'; c.lineWidth = 0.014;
        c.beginPath();
        for (k = 0; k <= 30; k++) {
          var vy = lerp(RIM_Y + 0.02, EAVE_Y + 0.12, k / 30), vxx = vx + Math.sin(k / 30 * TAU * 1.6) * 0.07;
          if (k) c.lineTo(vxx, vy); else c.moveTo(vxx, vy);
        }
        c.stroke();
        for (k = 1; k < 9; k++) {
          var u = k / 9, ly = lerp(RIM_Y + 0.02, EAVE_Y + 0.12, u), lxx = vx + Math.sin(u * TAU * 1.6) * 0.07;
          leaf(c, lxx, ly, 0.085, 0.035, (k % 2 ? -0.4 : Math.PI + 0.4) + sr(-0.2, 0.2), k % 2 ? '#3E8A50' : '#357A46', 'rgba(170,230,170,.4)');
        }
        [[0.22, heartHi], [0.5, '#FFFFFF'], [0.78, mixHex(primary, '#FFFFFF', 0.35)]].forEach(function (fl) {
          var u2 = fl[0], fy = lerp(RIM_Y + 0.02, EAVE_Y + 0.12, u2), fx = vx + Math.sin(u2 * TAU * 1.6) * 0.07;
          c.fillStyle = fl[1];
          for (var q = 0; q < 5; q++) { var qa = q / 5 * TAU; c.beginPath(); c.arc(fx + Math.cos(qa) * 0.024, fy + Math.sin(qa) * 0.024, 0.02, 0, TAU); c.fill(); }
          c.fillStyle = '#FFD45E'; c.beginPath(); c.arc(fx, fy, 0.014, 0, TAU); c.fill();
        });
        drawRoof(c);
      }
      function drawBucket(c, x, yb) {
        var hgt = 0.23, wt = 0.135, wb = 0.105, yt = yb - hgt;
        c.fillStyle = 'rgba(10,8,20,.4)'; c.beginPath(); c.ellipse(x, yb + 0.005, wb * 1.25, 0.03, 0, 0, TAU); c.fill();
        function body() {
          c.beginPath(); c.moveTo(x - wt, yt);
          c.quadraticCurveTo(x - wt * 1.08, yt + hgt * 0.5, x - wb, yb);
          c.quadraticCurveTo(x, yb + 0.035, x + wb, yb);
          c.quadraticCurveTo(x + wt * 1.08, yt + hgt * 0.5, x + wt, yt);
          c.quadraticCurveTo(x, yt + 0.035, x - wt, yt); c.closePath();
        }
        var g = c.createLinearGradient(x - wt, 0, x + wt, 0);
        g.addColorStop(0, WOOD_D); g.addColorStop(0.5, WOOD); g.addColorStop(0.85, WOOD_L); g.addColorStop(1, WOOD);
        body(); c.fillStyle = g; c.fill();
        c.save(); body(); c.clip();
        c.strokeStyle = 'rgba(58,30,12,.6)'; c.lineWidth = 0.008;
        for (var k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(x + k * wt * 0.4, yt); c.lineTo(x + k * wb * 0.4, yb + 0.03); c.stroke(); }
        [0.24, 0.74].forEach(function (f) {
          var by = lerp(yt, yb, f), bw = lerp(wt, wb, f) * 1.08;
          c.fillStyle = '#4B4960'; c.beginPath(); c.moveTo(x - bw, by - 0.018); c.quadraticCurveTo(x, by + 0.012, x + bw, by - 0.018);
          c.lineTo(x + bw, by + 0.016); c.quadraticCurveTo(x, by + 0.046, x - bw, by + 0.016); c.closePath(); c.fill();
          c.strokeStyle = 'rgba(200,200,230,.45)'; c.lineWidth = 0.007;
          c.beginPath(); c.moveTo(x - bw * 0.6, by - 0.008); c.quadraticCurveTo(x, by + 0.018, x + bw * 0.6, by - 0.008); c.stroke();
        });
        c.restore();
        body(); c.strokeStyle = WOOD_O; c.lineWidth = 0.015; c.stroke();
        c.fillStyle = '#2A1A0E'; c.beginPath(); c.ellipse(x, yt + 0.004, wt * 0.9, 0.03, 0, 0, TAU); c.fill();
        c.strokeStyle = WOOD_L; c.lineWidth = 0.01; c.beginPath(); c.ellipse(x, yt + 0.004, wt * 0.95, 0.033, 0, 0, TAU); c.stroke();
        c.strokeStyle = '#3B3948'; c.lineWidth = 0.016;
        c.beginPath(); c.moveTo(x - wt * 0.95, yt + 0.02); c.bezierCurveTo(x - wt * 0.9, yt - 0.16, x + wt * 0.9, yt - 0.16, x + wt * 0.95, yt + 0.02); c.stroke();
      }
      function drawRoof(c) {
        var k, r, i;
        function hw(y) { return lerp(RIDGE_X, EAVE_X, (y - RIDGE_Y) / (EAVE_Y - RIDGE_Y)); }
        // underside shadow on the posts / axle
        c.fillStyle = 'rgba(10,6,20,.35)';
        c.beginPath(); c.moveTo(-EAVE_X * 0.9, EAVE_Y); c.lineTo(EAVE_X * 0.9, EAVE_Y); c.lineTo(EAVE_X * 0.75, EAVE_Y + 0.16); c.lineTo(-EAVE_X * 0.75, EAVE_Y + 0.16); c.closePath(); c.fill();
        // back gable sliver (gives the roof depth)
        c.fillStyle = '#4A2A1A';
        c.beginPath(); c.moveTo(-RIDGE_X, RIDGE_Y); c.lineTo(RIDGE_X, RIDGE_Y); c.lineTo(RIDGE_X + 0.02, RIDGE_Y - 0.04); c.lineTo(-RIDGE_X - 0.02, RIDGE_Y - 0.04); c.closePath(); c.fill();
        c.save();
        c.beginPath(); c.moveTo(-RIDGE_X, RIDGE_Y - 0.02); c.lineTo(RIDGE_X, RIDGE_Y - 0.02); c.lineTo(EAVE_X + 0.01, EAVE_Y + 0.08); c.lineTo(-EAVE_X - 0.01, EAVE_Y + 0.08); c.closePath(); c.clip();
        var NR = 4, rowH = (EAVE_Y - RIDGE_Y) / NR;
        for (r = 0; r < NR; r++) {
          var yT = RIDGE_Y + r * rowH - 0.01, yB = RIDGE_Y + (r + 1) * rowH + 0.012, n = 8 + (r % 2);
          var wT = hw(yT), wB = hw(yB), off = r % 2 ? 0 : 0.5;
          var rg = c.createLinearGradient(0, yT, 0, yB + 0.05);
          rg.addColorStop(0, roofLo); rg.addColorStop(0.55, roofCol); rg.addColorStop(1, roofHi);
          for (i = -1; i <= n; i++) {
            var u0 = (i + off - 0.5) / (n - 0.0), u1 = (i + off + 0.5) / (n - 0.0);
            if (u1 < -0.05 || u0 > 1.05) continue;
            var xt0 = lerp(-wT, wT, u0), xt1 = lerp(-wT, wT, u1), xb0 = lerp(-wB, wB, u0), xb1 = lerp(-wB, wB, u1);
            c.beginPath(); c.moveTo(xt0, yT); c.lineTo(xt1, yT); c.lineTo(xb1, yB - 0.02);
            c.bezierCurveTo(xb1, yB + 0.045, xb0, yB + 0.045, xb0, yB - 0.02); c.closePath();
            c.fillStyle = rg; c.fill();
            var v = sr(-0.12, 0.12);
            c.fillStyle = v > 0 ? 'rgba(255,230,220,' + (v * 0.8).toFixed(3) + ')' : 'rgba(30,8,24,' + (-v * 1.2).toFixed(3) + ')'; c.fill();
            c.strokeStyle = '#3A1426'; c.lineWidth = 0.013; c.stroke();
            c.strokeStyle = 'rgba(255,225,215,.4)'; c.lineWidth = 0.01;
            c.beginPath(); c.moveTo(xb1 - 0.02, yB - 0.005); c.bezierCurveTo(xb1 - 0.02, yB + 0.025, xb0 + 0.02, yB + 0.025, xb0 + 0.02, yB - 0.005); c.stroke();
          }
        }
        // moonlight from the upper right, shade on the left
        var lg = c.createLinearGradient(-EAVE_X, 0, EAVE_X, 0);
        lg.addColorStop(0, 'rgba(15,6,25,.35)'); lg.addColorStop(0.5, 'rgba(15,6,25,0)'); lg.addColorStop(1, 'rgba(255,240,230,.1)');
        c.fillStyle = lg; c.fillRect(-EAVE_X, RIDGE_Y - 0.1, EAVE_X * 2, 0.7);
        c.restore();
        // barge boards on the slanted edges
        [-1, 1].forEach(function (d) {
          c.strokeStyle = WOOD_O; c.lineWidth = 0.075;
          c.beginPath(); c.moveTo(d * (RIDGE_X + 0.01), RIDGE_Y - 0.01); c.lineTo(d * (EAVE_X + 0.03), EAVE_Y + 0.05); c.stroke();
          c.strokeStyle = d > 0 ? WOOD_L : WOOD; c.lineWidth = 0.048; c.stroke();
          c.strokeStyle = 'rgba(255,230,190,.35)'; c.lineWidth = 0.012;
          c.beginPath(); c.moveTo(d * (RIDGE_X + 0.0), RIDGE_Y - 0.02); c.lineTo(d * (EAVE_X + 0.02), EAVE_Y + 0.035); c.stroke();
        });
        // ridge log with round end caps
        var ry0 = RIDGE_Y - 0.06, ry1 = RIDGE_Y + 0.035, rx = RIDGE_X + 0.09;
        var lgr = c.createLinearGradient(0, ry0, 0, ry1);
        lgr.addColorStop(0, WOOD_L); lgr.addColorStop(0.45, WOOD); lgr.addColorStop(1, WOOD_D);
        c.beginPath(); c.moveTo(-rx, ry0); c.lineTo(rx, ry0); c.lineTo(rx, ry1); c.lineTo(-rx, ry1); c.closePath();
        c.fillStyle = lgr; c.fill(); c.strokeStyle = WOOD_O; c.lineWidth = 0.014; c.stroke();
        [-rx, rx].forEach(function (ex) {
          c.fillStyle = '#D9A86A'; c.beginPath(); c.ellipse(ex, (ry0 + ry1) / 2, 0.03, (ry1 - ry0) / 2 + 0.006, 0, 0, TAU); c.fill();
          c.strokeStyle = WOOD_O; c.lineWidth = 0.012; c.stroke();
          c.strokeStyle = 'rgba(120,70,30,.7)'; c.lineWidth = 0.007;
          c.beginPath(); c.ellipse(ex, (ry0 + ry1) / 2, 0.015, (ry1 - ry0) / 4, 0, 0, TAU); c.stroke();
        });
        c.strokeStyle = 'rgba(255,230,190,.4)'; c.lineWidth = 0.01;
        c.beginPath(); c.moveTo(-rx + 0.04, ry0 + 0.018); c.lineTo(rx - 0.04, ry0 + 0.018); c.stroke();
        // a tiny heart carved on the ridge
        c.fillStyle = 'rgba(70,36,14,.75)'; heartShape(c, 0, (ry0 + ry1) / 2 + 0.002, 0.03); c.fill();
      }

      function buildLayers() {
        seed = 5;
        back.width = topL.width = front.width = cv.width; back.height = topL.height = front.height = cv.height;
        var b = back.getContext('2d'), tp = topL.getContext('2d'), f = front.getContext('2d'), i, x, k;
        b.setTransform(DPR, 0, 0, DPR, 0, 0); tp.setTransform(DPR, 0, 0, DPR, 0, 0); f.setTransform(DPR, 0, 0, DPR, 0, 0);
        var s = Lx.s, gx = Lx.gx, gy = Lx.gy, ly = Lx.lawnY;
        // night sky: glow over the garden + faint stars
        b.save(); b.translate(gx, ly); b.scale(W * 0.75, H * 0.38);
        var hg = b.createRadialGradient(0, 0, 0, 0, 0, 1);
        hg.addColorStop(0, hexA(accent, 0.13)); hg.addColorStop(0.4, hexA(primary, 0.08)); hg.addColorStop(1, hexA(primary, 0));
        b.fillStyle = hg; b.beginPath(); b.arc(0, 0, 1, 0, TAU); b.fill(); b.restore();
        for (i = 0; i < 70; i++) {
          b.fillStyle = 'rgba(255,255,255,' + sr(0.12, 0.5).toFixed(2) + ')';
          b.beginPath(); b.arc(srnd() * W, srnd() * Lx.skyBot, sr(0.4, 1.2), 0, TAU); b.fill();
        }
        // crescent moon
        var mr = Lx.mr, mx = Lx.mx, my = Lx.my;
        var mh = b.createRadialGradient(mx, my, mr * 0.8, mx, my, mr * 3.4);
        mh.addColorStop(0, 'rgba(255,244,214,.2)'); mh.addColorStop(1, 'rgba(255,244,214,0)');
        b.fillStyle = mh; b.fillRect(mx - mr * 3.4, my - mr * 3.4, mr * 6.8, mr * 6.8);
        b.fillStyle = 'rgba(255,246,220,.07)'; b.beginPath(); b.arc(mx, my, mr, 0, TAU); b.fill();
        var mc = document.createElement('canvas'); mc.width = mc.height = Math.ceil(mr * 2.4 * DPR);
        var m = mc.getContext('2d'); m.setTransform(DPR, 0, 0, DPR, 0, 0);
        var mg = m.createRadialGradient(mr * 1.5, mr * 0.9, mr * 0.1, mr * 1.2, mr * 1.2, mr);
        mg.addColorStop(0, '#FFFFF4'); mg.addColorStop(1, '#F6E2AE');
        m.fillStyle = mg; m.beginPath(); m.arc(mr * 1.2, mr * 1.2, mr, 0, TAU); m.fill();
        m.globalCompositeOperation = 'destination-out';
        m.beginPath(); m.arc(mr * 0.78, mr * 0.98, mr * 0.86, 0, TAU); m.fill();
        b.drawImage(mc, mx - mr * 1.2, my - mr * 1.2, mr * 2.4, mr * 2.4);
        mc.width = mc.height = 0;
        // distant round trees + hedge along the far edge of the lawn
        [[-2.15, 1.0], [2.25, 0.9], [-3.3, 0.8], [3.4, 0.85]].forEach(function (tr) {
          var tx = gx + tr[0] * s, u = s * tr[1];
          if (tx < -u || tx > W + u) return;
          b.fillStyle = '#0B1C14'; b.fillRect(tx - u * 0.05, ly - u * 0.9, u * 0.1, u * 0.95);
          var cl = [[0, -1.2, 0.42], [-0.28, -1.0, 0.32], [0.3, -1.02, 0.33], [0, -0.92, 0.36]];
          b.fillStyle = '#0E2419';
          cl.forEach(function (q) { b.beginPath(); b.arc(tx + q[0] * u, ly + q[1] * u, q[2] * u, 0, TAU); b.fill(); });
          cl.forEach(function (q) {
            var qx = tx + q[0] * u, qy = ly + q[1] * u, qr = q[2] * u;
            var tg = b.createRadialGradient(qx + qr * 0.35, qy - qr * 0.4, 0, qx, qy, qr);
            tg.addColorStop(0, 'rgba(70,120,100,.4)'); tg.addColorStop(0.7, 'rgba(40,80,60,.08)'); tg.addColorStop(1, 'rgba(40,80,60,0)');
            b.fillStyle = tg; b.beginPath(); b.arc(qx, qy, qr, 0, TAU); b.fill();
          });
        });
        b.fillStyle = '#0C1F16';
        for (x = -0.2 * s; x < W + 0.3 * s; x += 0.24 * s) {
          var hr = s * (0.2 + 0.07 * Math.sin(x * 0.037 + 1.3) + 0.04 * srnd());
          b.beginPath(); b.arc(x, ly - 0.06 * s, hr, 0, TAU); b.fill();
        }
        b.fillRect(-5, ly - 0.08 * s, W + 10, 0.12 * s);
        // lawn
        function lawnY(xx) { var d = (xx - gx) / (W * 0.5); return ly + 0.06 * s * d * d; }
        var lg = b.createLinearGradient(0, ly, 0, H);
        lg.addColorStop(0, '#1F4030'); lg.addColorStop(0.35, '#132C1F'); lg.addColorStop(1, '#0A1A11');
        b.fillStyle = lg; b.beginPath(); b.moveTo(-5, H + 5);
        for (x = -5; x <= W + 10; x += 8) b.lineTo(x, lawnY(x));
        b.lineTo(W + 10, H + 5); b.closePath(); b.fill();
        b.strokeStyle = 'rgba(170,220,190,.14)'; b.lineWidth = 1.5;
        b.beginPath(); for (x = -5; x <= W + 10; x += 8) { if (x === -5) b.moveTo(x, lawnY(x)); else b.lineTo(x, lawnY(x)); } b.stroke();
        // moonlit pool around the well + grass texture
        b.save(); b.translate(gx, gy); b.scale(1.9 * s, 0.6 * s);
        var pg = b.createRadialGradient(0, 0, 0, 0, 0, 1);
        pg.addColorStop(0, 'rgba(160,200,230,.14)'); pg.addColorStop(1, 'rgba(160,200,230,0)');
        b.fillStyle = pg; b.beginPath(); b.arc(0, 0, 1, 0, TAU); b.fill(); b.restore();
        b.lineCap = 'round';
        for (i = 0; i < 150; i++) {
          var lx0 = srnd() * W, ly0 = lawnY(lx0) + 4 + Math.pow(srnd(), 1.4) * (H - ly), lh = s * sr(0.025, 0.05) * (0.6 + (ly0 - ly) / (H - ly + 1));
          b.strokeStyle = i % 3 ? 'rgba(20,50,32,.9)' : 'rgba(80,140,100,.35)'; b.lineWidth = Math.max(0.8, s * 0.008);
          b.beginPath(); b.moveTo(lx0, ly0); b.lineTo(lx0 + sr(-0.4, 0.4) * lh, ly0 - lh); b.stroke();
        }
        // stepping stones toward the well
        [[0.12, 0.44, 0.17], [-0.1, 0.7, 0.22]].forEach(function (st) {
          var sx = gx + st[0] * s, sy = gy + st[1] * s, srr = st[2] * s;
          b.fillStyle = '#211F30'; b.beginPath(); b.ellipse(sx, sy + srr * 0.08, srr, srr * 0.36, 0, 0, TAU); b.fill();
          var sg = b.createLinearGradient(0, sy - srr * 0.36, 0, sy + srr * 0.3);
          sg.addColorStop(0, '#8A86A4'); sg.addColorStop(1, '#4D4A64');
          b.fillStyle = sg; b.beginPath(); b.ellipse(sx, sy, srr, srr * 0.33, 0, 0, TAU); b.fill();
        });
        // flower beds beside the well (behind it)
        bush(b, gx - 2.0 * s, gy - 0.2 * s, 0.36 * s);
        bush(b, gx + 2.05 * s, gy - 0.18 * s, 0.34 * s);
        bush(b, gx - 1.2 * s, gy - 0.02 * s, 0.3 * s);
        bush(b, gx + 1.25 * s, gy - 0.0 * s, 0.32 * s);
        bells(b, gx - 1.5 * s, gy + 0.08 * s, 0.4 * s, glow);
        bells(b, gx + 1.6 * s, gy + 0.1 * s, 0.38 * s, glow);
        tulip(b, gx - 1.0 * s, gy + 0.1 * s, 0.36 * s, heartCol);
        tulip(b, gx - 1.16 * s, gy + 0.13 * s, 0.3 * s, primary);
        tulip(b, gx + 1.08 * s, gy + 0.12 * s, 0.34 * s, primary);
        daisy(b, gx - 0.9 * s, gy + 0.15 * s, 0.26 * s, '#FFFFFF');
        daisy(b, gx + 1.24 * s, gy + 0.16 * s, 0.28 * s, '#FFFFFF');
        tulip(b, gx + 0.95 * s, gy + 0.15 * s, 0.28 * s, heartCol);
        // contact shadow + the well body
        b.save(); b.translate(gx, gy + 0.03 * s); b.scale(1, 0.3);
        var cs = b.createRadialGradient(0, 0, 0.5 * s, 0, 0, 1.05 * s);
        cs.addColorStop(0, 'rgba(4,6,12,.6)'); cs.addColorStop(1, 'rgba(4,6,12,0)');
        b.fillStyle = cs; b.beginPath(); b.arc(0, 0, 1.05 * s, 0, TAU); b.fill(); b.restore();
        b.save(); b.translate(gx, gy); b.scale(s, s); drawWellBody(b); b.restore();
        // the top layer: posts, winch, bucket, roof
        tp.save(); tp.translate(gx, gy); tp.scale(s, s); drawWellTop(tp); tp.restore();
        // front layer: grass along the well base, flowers at the corners
        for (k = 0; k <= 14; k++) {
          var th = 0.12 + k / 14 * (Math.PI - 0.24), px = gx + Math.cos(th) * BR * s * 1.02, py = gy + KP * BR * s * Math.sin(th) + 0.02 * s;
          tuft(f, px, py, s * sr(0.06, 0.11), '#24573A', 'rgba(150,220,160,.35)');
        }
        tulip(f, gx - 0.74 * s, gy + 0.33 * s, 0.32 * s, heartCol);
        daisy(f, gx - 0.6 * s, gy + 0.36 * s, 0.24 * s, '#FFFFFF');
        daisy(f, gx - 0.88 * s, gy + 0.37 * s, 0.2 * s, mixHex(primary, '#FFFFFF', 0.65));
        tulip(f, gx + 0.78 * s, gy + 0.34 * s, 0.3 * s, primary);
        daisy(f, gx + 0.64 * s, gy + 0.37 * s, 0.22 * s, '#FFFFFF');
        bells(f, gx + 0.9 * s, gy + 0.38 * s, 0.3 * s, glow);
        tulip(f, gx - 1.62 * s, gy + 0.42 * s, 0.36 * s, primary);
        daisy(f, gx - 1.45 * s, gy + 0.45 * s, 0.26 * s, '#FFFFFF');
        tulip(f, gx + 1.6 * s, gy + 0.43 * s, 0.34 * s, heartCol);
        daisy(f, gx + 1.78 * s, gy + 0.46 * s, 0.24 * s, '#FFFFFF');
        for (k = 0; k < 16; k++) {
          var fx = (k + 0.5) / 16 * W + sr(-10, 10);
          if (Math.abs(fx - gx) < 0.5 * s) continue;
          tuft(f, fx, Math.max(gy + 0.4 * s, Math.min(H - 4, gy + sr(0.45, 0.6) * s)), s * sr(0.07, 0.12), '#1E4A31', 'rgba(150,220,160,.3)');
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
      var sprGold = mkGlow('rgba(255,255,236,1)', 'rgba(255,234,165,.8)', 'rgba(255,208,115,.24)', 'rgba(255,208,115,0)');
      var sprPink = mkGlow('rgba(255,250,252,1)', hexA(heartHi, 0.8), hexA(heartCol, 0.25), hexA(heartCol, 0));
      var sprFly = mkGlow('rgba(255,255,225,1)', 'rgba(255,240,150,.7)', 'rgba(230,220,110,.18)', 'rgba(230,220,110,0)');
      var sprCool = mkGlow('rgba(255,255,255,1)', hexA(mixHex(glow, '#FFFFFF', 0.5), 0.75), hexA(glow, 0.22), hexA(glow, 0));
      // the column of light: soft at the sides, fading toward the top
      var colSpr = document.createElement('canvas'); colSpr.width = 96; colSpr.height = 256;
      (function () {
        var g = colSpr.getContext('2d');
        var hg = g.createLinearGradient(0, 0, 96, 0);
        hg.addColorStop(0, hexA(primary, 0)); hg.addColorStop(0.2, hexA(primary, 0.35)); hg.addColorStop(0.38, hexA(lightCol, 0.75));
        hg.addColorStop(0.5, 'rgba(255,252,236,1)'); hg.addColorStop(0.62, hexA(lightCol, 0.75)); hg.addColorStop(0.8, hexA(primary, 0.35)); hg.addColorStop(1, hexA(primary, 0));
        g.fillStyle = hg; g.fillRect(0, 0, 96, 256);
        g.globalCompositeOperation = 'destination-in';
        var vg = g.createLinearGradient(0, 0, 0, 256);
        vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(0.45, 'rgba(0,0,0,.45)'); vg.addColorStop(0.85, 'rgba(0,0,0,.9)'); vg.addColorStop(1, 'rgba(0,0,0,1)');
        g.fillStyle = vg; g.fillRect(0, 0, 96, 256);
      })();
      // wish bubbles (super): iridescent rings with a soft inner light
      var bubSpr = [];
      if (isSuper) {
        [glow, primary, heartCol].forEach(function (col) {
          var c = document.createElement('canvas'); c.width = c.height = 96;
          var g = c.getContext('2d'), R = 40;
          g.translate(48, 48);
          var fg = g.createRadialGradient(0, 0, R * 0.2, 0, 0, R);
          fg.addColorStop(0, hexA(col, 0.06)); fg.addColorStop(0.75, hexA(col, 0.16)); fg.addColorStop(1, hexA(mixHex(col, '#FFFFFF', 0.4), 0.55));
          g.fillStyle = fg; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
          var rg2 = g.createLinearGradient(-R, -R, R, R);
          rg2.addColorStop(0, 'rgba(255,170,220,.95)'); rg2.addColorStop(0.3, 'rgba(255,240,170,.9)'); rg2.addColorStop(0.55, 'rgba(160,255,220,.9)');
          rg2.addColorStop(0.8, 'rgba(150,190,255,.95)'); rg2.addColorStop(1, 'rgba(220,160,255,.95)');
          g.strokeStyle = rg2; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, R - 1.5, 0, TAU); g.stroke();
          g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 4.5; g.lineCap = 'round';
          g.beginPath(); g.arc(0, 0, R * 0.72, Math.PI * 1.12, Math.PI * 1.42); g.stroke();
          g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(R * 0.45, R * 0.42, 3.2, 0, TAU); g.fill();
          bubSpr.push(c);
        });
      }

      // ─── particles ───
      var bgStars = [];
      for (var bs = 0; bs < 26; bs++)
        bgStars.push({ x: Math.random(), y: Math.random(), tw: Math.random() * TAU, rate: 2 + Math.random() * 4,
                       size: 0.8 + Math.random() * 1.4, color: bs % 3 === 0 ? glow : bs % 4 === 0 ? accent : '#FFFFFF' });
      var flies = [];
      for (var fi = 0; fi < (isSuper ? 14 : 10); fi++)
        flies.push({ hx: rnd(-2.1, 2.1), hy: rnd(-1.4, 0.15), ph: rnd(0, TAU), sp: rnd(0.6, 1.4), r: rnd(0.8, 1.3), bl: rnd(2, 4) });
      var motes = [];
      for (var mi = 0; mi < 14; mi++) motes.push({ x: rnd(-0.32, 0.32), ph: Math.random(), sp: rnd(0.5, 0.9), r: rnd(0.6, 1.2), w: rnd(0, TAU) });
      var drops = [];
      for (var di = 0; di < 7; di++) drops.push({ vx: rnd(-0.35, 0.35), vy: rnd(0.75, 1.15), r: rnd(0.012, 0.022) });
      var BCOL = ['#FFFFFF', accent, glow, '#FFF3B8'];
      var bparts = [], NBP = 36;
      for (var bi = 0; bi < NBP; bi++) {
        var kind = bi % 3 === 0 ? 0 : bi % 3 === 1 ? 1 : 2;         // 0 heart, 1 sparkle, 2 little star
        bparts.push({ a: (bi * 0.618034 % 1) * TAU + rnd(-0.15, 0.15), v: 0.28 + 0.72 * Math.sqrt(Math.random()), kind: kind, rot: rnd(-0.4, 0.4), vr: rnd(-2.5, 2.5),
                      size: kind === 0 ? rnd(0.06, 0.095) : rnd(0.05, 0.085), tw: rnd(0, TAU), rate: rnd(5, 9),
                      col: kind === 0 ? [heartCol, heartHi, '#FF8FBF'][bi % 3] : BCOL[bi % BCOL.length], sway: rnd(0, TAU) });
      }
      var bubs = [], petals = [];
      if (isSuper) {
        var NBUB = 14;
        for (var ui = 0; ui < NBUB; ui++) {
          var side = ui % 2 ? 1 : -1;
          bubs.push({ t0: lerp(T.bub[0], T.bub[1], ui / NBUB) + rnd(0, 0.012), x0: rnd(-0.25, 0.25), xe: side * rnd(0.35, 1.65), ye: rnd(STAR_Y - 0.2, -1.65),
                      life: rnd(850, 1200), r: rnd(0.12, 0.165), spr: ui % 3, wob: rnd(0, TAU),
                      col: [accent, '#FFFFFF', heartHi, glow][ui % 4], heart: ui % 4 === 2 });
        }
        for (var pi = 0; pi < 30; pi++)
          petals.push({ x: rnd(0.02, 0.98), y0: rnd(0, 0.55), t0: T.pet + rnd(0, 0.32), vy: rnd(0.22, 0.42), amp: rnd(0.08, 0.2), ph: rnd(0, TAU),
                        rot: rnd(0, TAU), vr: rnd(-2.2, 2.2), size: rnd(0.04, 0.065), col: ['#FFB3D1', '#FFD9E8', heartCol, '#FFFFFF', mixHex(primary, '#FFFFFF', 0.5)][pi % 5] });
      }
      var RB = ['#FF6B8B', '#FFA45C', '#FFE066', '#7EE08A', '#6EC8FF', '#8F8BFF', '#D48CFF'];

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
      // everything above the opening's centre line + the opening itself (things sinking into / rising out of the well)
      function clipWell() {
        ctx.beginPath(); ctx.rect(0, 0, W, Lx.oy);
        ctx.ellipse(Lx.gx, Lx.oy, RI * Lx.s, RI * KP * Lx.s, 0, 0, TAU);
        ctx.clip();
      }
      function drawCoin(x, y, r, spin, tilt, a) {
        var c = Math.cos(spin), sx = Math.max(0.07, Math.abs(c)), side = Math.sin(spin) >= 0 ? 1 : -1;
        var th = r * 0.2 * Math.sqrt(Math.max(0, 1 - c * c)) * side;
        ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(tilt);
        ctx.fillStyle = '#B8741A';
        ctx.beginPath(); ctx.ellipse(th, 0, r * sx, r, 0, 0, TAU); ctx.fill();
        ctx.fillRect(Math.min(0, th), -r, Math.abs(th), r * 2);
        ctx.strokeStyle = 'rgba(255,220,140,.6)'; ctx.lineWidth = Math.max(0.6, r * 0.05);
        for (var k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(Math.min(0, th), k * r * 0.26); ctx.lineTo(Math.max(0, th), k * r * 0.26); ctx.stroke(); }
        var g = ctx.createRadialGradient(-r * 0.3 * sx, -r * 0.35, r * 0.05, 0, 0, r);
        g.addColorStop(0, '#FFF7C8'); g.addColorStop(0.45, '#FFD84E'); g.addColorStop(1, '#E39A1C');
        ctx.beginPath(); ctx.ellipse(0, 0, r * sx, r, 0, 0, TAU);
        ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = '#A9650E'; ctx.lineWidth = Math.max(0.8, r * 0.08); ctx.stroke();
        ctx.strokeStyle = 'rgba(200,120,20,.8)'; ctx.lineWidth = Math.max(0.6, r * 0.05);
        ctx.beginPath(); ctx.ellipse(0, 0, r * 0.74 * sx, r * 0.74, 0, 0, TAU); ctx.stroke();
        ctx.save(); ctx.scale(sx, 1);
        starPath(ctx, 0, r * 0.02, r * 0.42, 0, 0.5, 0.2);
        ctx.fillStyle = '#FFE98E'; ctx.fill(); ctx.strokeStyle = '#C9801A'; ctx.lineWidth = Math.max(0.6, r * 0.05); ctx.stroke();
        ctx.restore();
        ctx.fillStyle = 'rgba(255,255,255,.7)';
        ctx.beginPath(); ctx.ellipse(-r * 0.4 * sx, -r * 0.42, r * 0.16 * sx, r * 0.08, -0.6, 0, TAU); ctx.fill();
        ctx.restore();
      }
      // the wish star with a kawaii face. face: { open 0..1, happy, grin, look }
      function drawWishStar(x, y, r, rot, sx, sy, face, a) {
        if (a <= 0) return;
        ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sx, sy);
        var g = ctx.createRadialGradient(-r * 0.2, -r * 0.3, r * 0.05, 0, 0, r * 1.05);
        g.addColorStop(0, '#FFFEF2'); g.addColorStop(0.5, '#FFE873'); g.addColorStop(1, '#FFB12E');
        ctx.lineJoin = 'round';
        starPath(ctx, 0, 0, r, 0, 0.56, 0.3);
        ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = '#D9821A'; ctx.lineWidth = r * 0.07; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.8)';
        ctx.beginPath(); ctx.ellipse(-r * 0.28, -r * 0.44, r * 0.12, r * 0.055, -0.7, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(-r * 0.45, -r * 0.2, r * 0.035, 0, TAU); ctx.fill();
        // blush
        ctx.fillStyle = 'rgba(255,120,150,.6)';
        ctx.beginPath(); ctx.ellipse(-r * 0.31, r * 0.17, r * 0.11, r * 0.065, 0, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.ellipse(r * 0.31, r * 0.17, r * 0.11, r * 0.065, 0, 0, TAU); ctx.fill();
        // eyes
        var ex = r * 0.17, ey = -r * 0.03, lx = face.lx * r * 0.025, ly = face.ly * r * 0.025;
        ctx.strokeStyle = '#4A2508'; ctx.lineCap = 'round';
        if (face.happy) {
          ctx.lineWidth = r * 0.06;
          ctx.beginPath(); ctx.arc(-ex, ey + r * 0.04, r * 0.08, Math.PI + 0.3, TAU - 0.3); ctx.stroke();
          ctx.beginPath(); ctx.arc(ex, ey + r * 0.04, r * 0.08, Math.PI + 0.3, TAU - 0.3); ctx.stroke();
        } else {
          var o = Math.max(0.1, face.open);
          for (var e = -1; e <= 1; e += 2) {
            ctx.fillStyle = '#3A1C06';
            ctx.beginPath(); ctx.ellipse(e * ex, ey + (1 - o) * r * 0.05, r * 0.075, r * 0.105 * o, 0, 0, TAU); ctx.fill();
            if (o > 0.4) {
              ctx.fillStyle = '#FFFFFF';
              ctx.beginPath(); ctx.arc(e * ex + lx + r * 0.022, ey + ly - r * 0.04, r * 0.034, 0, TAU); ctx.fill();
              ctx.beginPath(); ctx.arc(e * ex + lx - r * 0.025, ey + ly + r * 0.035, r * 0.015, 0, TAU); ctx.fill();
            }
          }
        }
        // mouth
        if (face.grin > 0) {
          var gw = r * 0.12, gd = r * (0.1 + 0.08 * face.grin);
          ctx.beginPath(); ctx.moveTo(-gw, r * 0.12); ctx.quadraticCurveTo(0, r * 0.12 + gd * 1.6, gw, r * 0.12); ctx.closePath();
          ctx.fillStyle = '#7A2A14'; ctx.fill();
          ctx.save(); ctx.clip(); ctx.fillStyle = '#FF8C9A'; ctx.beginPath(); ctx.ellipse(0, r * 0.12 + gd * 0.95, gw * 0.6, gd * 0.45, 0, 0, TAU); ctx.fill(); ctx.restore();
          ctx.strokeStyle = '#4A2508'; ctx.lineWidth = r * 0.035; ctx.stroke();
        } else {
          ctx.strokeStyle = '#4A2508'; ctx.lineWidth = r * 0.045;
          ctx.beginPath(); ctx.arc(0, r * 0.08, r * 0.075, 0.35, Math.PI - 0.35); ctx.stroke();
        }
        ctx.restore();
      }
      function littleStar(x, y, r, rot, col, a) {
        if (a <= 0) return;
        ctx.globalCompositeOperation = 'lighter';
        glowDot(sprGold, x, y, r * 3, 0.5 * a);
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = a;
        starPath(ctx, x, y, r, rot, 0.5, 0.18);
        ctx.fillStyle = col; ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(x - r * 0.15, y - r * 0.2, r * 0.22, 0, TAU); ctx.fill();
        ctx.globalAlpha = 1;
      }
      var cp = { x: 0, y: 0, r: 0, spin: 0, inside: false, a: 1 };
      function coinAt(t) {
        var c0 = ms(T.coin[0]), c1 = ms(T.coin[1]), sp = ms(T.splash), s = Lx.s;
        if (t < c0 || t > sp) return false;
        var P1x = Lx.gx - 0.5 * s, P1y = Lx.gy - 2.0 * s, P2x = Lx.gx + ENTRY_X * s, P2y = Lx.oy - 0.03 * s;
        if (t <= c1) {
          var u = (t - c0) / (c1 - c0), m = 1 - u;
          cp.x = m * m * Lx.c0x + 2 * m * u * P1x + u * u * P2x;
          cp.y = m * m * Lx.c0y + 2 * m * u * P1y + u * u * P2y;
          cp.r = lerp(0.27, 0.09, Math.pow(u, 0.75)) * s; cp.spin = u * 5.25 * TAU; cp.inside = u > 0.85; cp.a = 1;
        } else {
          var d = (t - c1) / (sp - c1);
          cp.x = P2x; cp.y = P2y + d * d * 0.2 * s; cp.r = 0.09 * s * (1 - 0.25 * d); cp.spin = 5.25 * TAU + d * 1.5 * TAU; cp.inside = true; cp.a = 1 - 0.5 * d;
        }
        return true;
      }
      function wellGlow(t) {
        var g = easeOut(prog(t, T.glow)), tb = ms(T.burst);
        if (t > tb) g *= lerp(1, isSuper ? 0.72 : 0.5, easeInOut((t - tb) / 700));
        return g * (0.93 + 0.07 * Math.sin(t * 0.011));
      }
      var sp0 = { x: 0, y: 0 };
      function starPos(t) {
        var s = Lx.s, q = prog(t, T.rise), rEnd = ms(T.rise[1]);
        var e = easeOut(q);
        sp0.x = Lx.gx + 0.02 * s + Math.sin(t * 0.0042) * 0.05 * s * clamp01(q * 2);
        sp0.y = lerp(Lx.oy + 0.08 * s, Lx.gy + STAR_Y * s, e) + (t > rEnd ? Math.sin((t - rEnd) * 0.007) * 0.035 * s : 0);
      }

      var raf = 0, killed = false, t0 = performance.now();
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280);
        cv.style.opacity = Math.min(clamp01(t / 220), gFade).toFixed(3);
        ctx.clearRect(0, 0, W, H);
        var s = Lx.s, gx = Lx.gx, gy = Lx.gy, oy = Lx.oy, i, k;
        var tSplash = ms(T.splash), tb = ms(T.burst), sinceB = t - tb, sinceS = t - tSplash;
        var wg = wellGlow(t);

        // 1. sky, garden, the well body
        ctx.drawImage(back, 0, 0, W, H);
        for (i = 0; i < bgStars.length; i++) {
          var s0 = bgStars[i], kk = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t / 1000 * s0.rate + s0.tw));
          ctx.fillStyle = hexA(s0.color, 0.7 * kk);
          sparkPath(ctx, s0.x * W, s0.y * Lx.skyBot, s0.size * 2.3 * unit + 0.5); ctx.fill();
        }

        // 2. inside the opening: ripples, the sinking coin, the inner light
        ctx.save();
        ctx.beginPath(); ctx.ellipse(gx, oy, RI * s, RI * KP * s, 0, 0, TAU); ctx.clip();
        ctx.globalCompositeOperation = 'lighter';
        if (wg > 0) {
          ctx.save(); ctx.translate(gx, oy + 0.03 * s); ctx.scale(1, KP * 1.15);
          var og = ctx.createRadialGradient(0, 0, 0, 0, 0, RI * s * 1.05);
          og.addColorStop(0, hexA('#FFFBEA', 0.95 * wg)); og.addColorStop(0.35, hexA(lightCol, 0.8 * wg)); og.addColorStop(0.75, hexA(accent, 0.45 * wg)); og.addColorStop(1, hexA(primary, 0.25 * wg));
          ctx.fillStyle = og; ctx.beginPath(); ctx.arc(0, 0, RI * s * 1.1, 0, TAU); ctx.fill();
          ctx.restore();
        }
        if (sinceS > 0 && sinceS < 1300) {
          var wpx = gx + ENTRY_X * s, wpy = oy + 0.09 * s;
          for (k = 0; k < 3; k++) {
            var rq = (sinceS - k * 150) / 900;
            if (rq <= 0 || rq >= 1) continue;
            ctx.strokeStyle = hexA(k % 2 ? '#FFFFFF' : mixHex(glow, '#FFFFFF', 0.4), 0.75 * Math.pow(1 - rq, 1.3));
            ctx.lineWidth = Math.max(1, (2.2 - 1.4 * rq) * unit * 1.3);
            var rr = (0.05 + 0.5 * easeOut(rq)) * s;
            ctx.beginPath(); ctx.ellipse(wpx, wpy, rr, rr * KP * 1.1, 0, 0, TAU); ctx.stroke();
          }
          if (sinceS < 380) glowDot(sprCool, wpx, wpy, 0.25 * s, 0.9 * (1 - sinceS / 380));
        }
        ctx.globalCompositeOperation = 'source-over';
        ctx.restore();

        // 3. posts, winch, bucket, roof
        ctx.drawImage(topL, Lx.tlX * DPR, Lx.tlY * DPR, Lx.tlW * DPR, Lx.tlH * DPR, Lx.tlX, Lx.tlY, Lx.tlW, Lx.tlH);

        // 4. the well's light: spill over stones / roof / lawn, the rising column with motes
        if (wg > 0) {
          ctx.globalCompositeOperation = 'lighter';
          ctx.save(); ctx.translate(gx, oy); ctx.scale(1, 0.62);
          var spg = ctx.createRadialGradient(0, 0, 0.2 * s, 0, 0, 1.65 * s);
          spg.addColorStop(0, hexA(lightCol, 0.28 * wg)); spg.addColorStop(0.5, hexA(primary, 0.1 * wg)); spg.addColorStop(1, hexA(primary, 0));
          ctx.fillStyle = spg; ctx.beginPath(); ctx.arc(0, 0, 1.65 * s, 0, TAU); ctx.fill();
          ctx.restore();
          ctx.strokeStyle = hexA(lightCol, 0.55 * wg); ctx.lineWidth = Math.max(1.2, 0.02 * s);
          ctx.beginPath(); ctx.ellipse(gx, oy, RI * s, RI * KP * s, 0, Math.PI * 1.04, Math.PI * 1.96); ctx.stroke();
          var cq = easeOut(prog(t, [T.glow[0], T.glow[1] + 0.06]));
          var colTop = Math.max(Lx.top + 6, gy + (STAR_Y - 0.4) * s), colH = (oy - colTop) * cq;
          if (colH > 2) {
            var cw = 1.04 * s;
            ctx.globalAlpha = Math.min(1, 1.05 * wg);
            ctx.drawImage(colSpr, gx - cw / 2, oy - colH, cw, colH);
            ctx.globalAlpha = 1;
            for (i = 0; i < motes.length; i++) {
              var M = motes[i], mq = (t / 1000 * M.sp + M.ph) % 1;
              var my = oy - mq * (oy - colTop), mx = gx + (M.x + Math.sin(t * 0.003 + M.w) * 0.04) * s;
              if (my < oy - colH) continue;
              glowDot(sprGold, mx, my, (0.05 + 0.03 * M.r) * s, 0.9 * wg * Math.sin(mq * Math.PI));
            }
          }
          ctx.globalCompositeOperation = 'source-over';
        }

        // 5. plink! a ring of sound + droplets
        if (sinceS > 0 && sinceS < 900) {
          ctx.globalCompositeOperation = 'lighter';
          for (k = 0; k < 2; k++) {
            var sq = (sinceS - k * 140) / 620;
            if (sq <= 0 || sq >= 1) continue;
            var srr = (0.22 + 0.5 * easeOut(sq)) * s, scy = oy - (0.18 + 0.22 * easeOut(sq)) * s;
            ctx.strokeStyle = hexA(k ? glow : '#FFFFFF', 0.75 * Math.pow(1 - sq, 1.5));
            ctx.lineWidth = Math.max(1, (2.4 - 1.6 * sq) * unit * 1.3);
            ctx.beginPath(); ctx.arc(gx + ENTRY_X * s, scy, srr, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
            ctx.beginPath(); ctx.arc(gx + ENTRY_X * s, scy, srr * 0.62, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke();
          }
          var dq = sinceS / 1000;
          ctx.save(); clipWell();
          for (k = 0; k < drops.length; k++) {
            var D = drops[k], dx = gx + ENTRY_X * s + D.vx * dq * s, dy = oy + 0.06 * s - (D.vy * dq - 2.6 * dq * dq) * s;
            if (dq > 0.55) continue;
            glowDot(sprCool, dx, dy, D.r * 4 * s, 0.6 * (1 - dq / 0.55));
            ctx.fillStyle = hexA('#EAF6FF', 1 - dq / 0.55);
            ctx.beginPath(); ctx.arc(dx, dy, D.r * s, 0, TAU); ctx.fill();
          }
          ctx.restore();
          ctx.globalCompositeOperation = 'source-over';
          if (sinceS < 450) {
            var pq = sinceS / 450;
            ctx.fillStyle = hexA('#FFFFFF', 1 - pq);
            sparkPath(ctx, gx + ENTRY_X * s + 0.16 * s, oy - 0.2 * s - pq * 0.12 * s, (0.05 + 0.03 * Math.sin(pq * Math.PI)) * s); ctx.fill();
            sparkPath(ctx, gx + ENTRY_X * s - 0.2 * s, oy - 0.14 * s - pq * 0.1 * s, (0.035 + 0.02 * Math.sin(pq * Math.PI)) * s); ctx.fill();
          }
        }

        // 6. the coin: flips through the air, glints, drops in
        if (coinAt(t)) {
          var c0 = ms(T.coin[0]), c1 = ms(T.coin[1]);
          ctx.globalCompositeOperation = 'lighter';
          for (k = 0; k < 12; k++) {             // a trail of glitter left behind
            var tk = c0 + (k + 0.5) / 12 * (c1 - c0) * 0.92, age = t - tk;
            if (age < 0 || age > 420) continue;
            var cx0 = cp.x, cy0 = cp.y, cr0 = cp.r, cs0 = cp.spin, ci0 = cp.inside, ca0 = cp.a;
            coinAt(tk);
            var ag = age / 420;
            ctx.fillStyle = hexA(k % 3 === 1 ? '#FFFFFF' : accent, 0.9 * (1 - ag));
            sparkPath(ctx, cp.x + Math.sin(k * 2.3) * 0.06 * s, cp.y + ag * 0.1 * s + Math.cos(k * 1.7) * 0.05 * s, s * (0.045 * (1 - ag) + 0.01)); ctx.fill();
            cp.x = cx0; cp.y = cy0; cp.r = cr0; cp.spin = cs0; cp.inside = ci0; cp.a = ca0;
          }
          glowDot(sprGold, cp.x, cp.y, cp.r * 2.6, 0.55 * cp.a);
          ctx.globalCompositeOperation = 'source-over';
          if (cp.inside) { ctx.save(); clipWell(); }
          drawCoin(cp.x, cp.y, cp.r, cp.spin, Math.sin(t * 0.004) * 0.25, cp.a);
          if (cp.inside) ctx.restore();
          var cc = Math.abs(Math.cos(cp.spin));
          if (cc > 0.86 && !cp.inside) {
            var gi = (cc - 0.86) / 0.14;
            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = hexA('#FFFFFF', 0.95 * gi);
            sparkPath(ctx, cp.x + cp.r * 0.45, cp.y - cp.r * 0.5, cp.r * (0.5 + 0.9 * gi)); ctx.fill();
            glowDot(sprGold, cp.x + cp.r * 0.45, cp.y - cp.r * 0.5, cp.r * 1.2, 0.7 * gi);
            ctx.globalCompositeOperation = 'source-over';
          }
        }

        // 7. super: the rainbow arcs out of the well
        if (T.rain) {
          var rq2 = easeInOut(prog(t, T.rain));
          if (rq2 > 0) {
            var NP = 56, bw = Lx.rbBw, sx2 = Lx.rbSx, sy2 = Lx.rbSy, ex2 = Lx.rbEx, ey2 = Lx.rbEy, rh = Lx.rbH;
            var rcx = (sx2 + ex2) / 2, rrx = (ex2 - sx2) / 2;
            var px = [], py = [], nx = [], ny = [];
            for (k = 0; k <= NP; k++) {
              var u = rq2 * k / NP, cu = Math.cos(Math.PI * u), su = Math.sin(Math.PI * u);
              px.push(rcx - rrx * cu); py.push(lerp(sy2, ey2, (1 - cu) / 2) - rh * su);
              var tx = rrx * Math.PI * su, ty = (ey2 - sy2) * Math.PI * su / 2 - rh * Math.PI * cu, tl = Math.sqrt(tx * tx + ty * ty) || 1;
              nx.push(ty / tl); ny.push(-tx / tl);
            }
            var rA = clamp01(prog(t, T.rain) * 4) * (0.92 + 0.08 * Math.sin(t * 0.004));
            ctx.save(); clipWell();
            ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            ctx.strokeStyle = hexA('#FFFFFF', 0.07 * rA); ctx.lineWidth = bw * 8.5;
            ctx.beginPath(); for (k = 0; k <= NP; k++) { if (k) ctx.lineTo(px[k], py[k]); else ctx.moveTo(px[k], py[k]); } ctx.stroke();
            ctx.lineCap = 'butt';
            for (var bnd = 0; bnd < RB.length; bnd++) {
              var o = (3 - bnd) * bw;
              ctx.strokeStyle = hexA(RB[bnd], 0.62 * rA); ctx.lineWidth = bw * 1.12;
              ctx.beginPath();
              for (k = 0; k <= NP; k++) { var qx = px[k] + nx[k] * o, qy = py[k] + ny[k] * o; if (k) ctx.lineTo(qx, qy); else ctx.moveTo(qx, qy); }
              ctx.stroke();
            }
            // shimmer running along the bands
            for (k = 0; k < 9; k++) {
              var su2 = ((k / 9 + t * 0.00022) % 1);
              if (su2 > 1) continue;
              var idx = Math.round(su2 * NP);
              var tw2 = 0.5 + 0.5 * Math.sin(t * 0.011 + k * 2.3);
              ctx.fillStyle = hexA('#FFFFFF', 0.75 * tw2 * rA);
              sparkPath(ctx, px[idx] + nx[idx] * (k % 5 - 2) * bw, py[idx] + ny[idx] * (k % 5 - 2) * bw, bw * (0.5 + 0.6 * tw2)); ctx.fill();
            }
            // the growing tip, then a puff of sparkles where it lands
            if (rq2 < 1) {
              glowDot(sprGold, px[NP], py[NP], bw * 5, 0.9);
              ctx.fillStyle = 'rgba(255,255,255,.95)'; sparkPath(ctx, px[NP], py[NP], bw * 1.8); ctx.fill();
            } else {
              var lq = (t - ms(T.rain[1])) / 900;
              if (lq < 1) {
                glowDot(sprGold, ex2, ey2 - bw, bw * (3 + 6 * easeOut(lq)), 0.85 * (1 - lq));
                for (k = 0; k < 9; k++) {
                  var la = Math.PI + k / 8 * Math.PI, lr = bw * (1.5 + 7 * easeOut(lq));
                  ctx.fillStyle = hexA(RB[k % RB.length], 1 - lq);
                  sparkPath(ctx, ex2 + Math.cos(la) * lr, ey2 - bw + Math.sin(la) * lr * 0.8, bw * 0.9 * (1 - lq * 0.5)); ctx.fill();
                }
              }
            }
            ctx.restore();
            ctx.globalCompositeOperation = 'source-over';
          }
        }

        // 8. super: wishes rise as bubbles and pop into stars
        if (bubs.length) {
          ctx.save(); clipWell();
          for (i = 0; i < bubs.length; i++) {
            var Bb = bubs[i], bt0 = ms(Bb.t0), bq = (t - bt0) / Bb.life;
            if (bq <= 0) continue;
            var bxe = Math.max(W * 0.06, Math.min(W * 0.94, gx + Bb.xe * s));
            if (bq < 1) {
              var bxx = lerp(gx + Bb.x0 * s, bxe, easeInOut(bq)) + Math.sin(bq * 7 + Bb.wob) * 0.05 * s;
              var byy = lerp(oy + 0.05 * s, gy + Bb.ye * s, 1 - Math.pow(1 - bq, 1.5));
              var brr = Bb.r * s * (0.55 + 0.45 * clamp01(bq * 3)) * (1 + 0.05 * Math.sin(t * 0.02 + Bb.wob));
              ctx.globalCompositeOperation = 'lighter';
              glowDot(i % 2 ? sprCool : sprPink, bxx, byy, brr * 1.7, 0.35);
              glowDot(Bb.heart ? sprPink : sprGold, bxx, byy, brr * 0.8, 0.9);
              ctx.globalCompositeOperation = 'source-over';
              ctx.drawImage(bubSpr[Bb.spr], bxx - brr * 1.2, byy - brr * 1.2, brr * 2.4, brr * 2.4);
              // the wish inside: a tiny star or heart
              ctx.fillStyle = Bb.heart ? heartHi : '#FFF8D8';
              if (Bb.heart) heartShape(ctx, bxx, byy, brr * 0.3); else starPath(ctx, bxx, byy, brr * 0.34, Math.sin(t * 0.004 + i) * 0.4, 0.5, 0.2);
              ctx.fill();
            } else {
              var pt = t - bt0 - Bb.life, pxp = bxe, pyp = gy + Bb.ye * s - Math.min(pt, 1500) / 1000 * 0.06 * s;
              if (pt < 320) {
                var ppq = pt / 320;
                ctx.globalCompositeOperation = 'lighter';
                ctx.strokeStyle = hexA('#FFFFFF', 0.8 * (1 - ppq)); ctx.lineWidth = Math.max(1, 1.6 * unit);
                for (k = 0; k < 6; k++) {
                  var pa = k / 6 * TAU + 0.3, r0 = Bb.r * s * (0.8 + 0.9 * ppq), r1 = r0 + Bb.r * s * 0.5 * (1 - ppq);
                  ctx.beginPath(); ctx.moveTo(pxp + Math.cos(pa) * r0, pyp + Math.sin(pa) * r0); ctx.lineTo(pxp + Math.cos(pa) * r1, pyp + Math.sin(pa) * r1); ctx.stroke();
                }
                ctx.globalCompositeOperation = 'source-over';
              }
              var pa2 = clamp01(1 - (pt - 1100) / 500);
              if (pa2 > 0) {
                var psc = easeOutBack(clamp01(pt / 260)), ptw = 0.8 + 0.2 * Math.sin(t * 0.012 + i);
                if (Bb.heart) {
                  ctx.globalCompositeOperation = 'lighter'; glowDot(sprPink, pxp, pyp, Bb.r * s * 2.4 * psc, 0.6 * pa2); ctx.globalCompositeOperation = 'source-over';
                  ctx.globalAlpha = pa2; ctx.fillStyle = heartCol; heartShape(ctx, pxp, pyp, Bb.r * s * 0.75 * psc * ptw); ctx.fill();
                  ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.arc(pxp - Bb.r * s * 0.25 * psc, pyp - Bb.r * s * 0.2 * psc, Bb.r * s * 0.13 * psc, 0, TAU); ctx.fill();
                  ctx.globalAlpha = 1;
                } else littleStar(pxp, pyp, Bb.r * s * 0.7 * psc * ptw, Math.sin(t * 0.003 + i) * 0.3, Bb.col === '#FFFFFF' ? '#FFF6C8' : Bb.col, pa2);
              }
            }
          }
          ctx.restore();
        }

        // 9. the wish star: rises out of the light, giggles, bursts
        var tr0 = ms(T.rise[0]);
        if (t > tr0 && sinceB < 200) {
          starPos(t);
          var q = prog(t, T.rise), rEnd = ms(T.rise[1]);
          var vel = q < 1 ? Math.pow(1 - q, 2) : 0;
          var sc = lerp(0.45, 1, easeOut(q * 1.5));
          var sxs = 1 - 0.14 * vel, sys = 1 + 0.2 * vel;
          var tH = ms(T.happy), happy = t > tH;
          if (happy) { var hq = (t - tH) / 1000; sxs *= 1 + 0.07 * Math.sin(hq * 38) * Math.exp(-hq * 2); sys *= 1 - 0.07 * Math.sin(hq * 38) * Math.exp(-hq * 2); }
          var pop = sinceB > 0 ? sinceB / 200 : 0;
          if (pop > 0) { sc *= 1 + 0.45 * easeOut(pop); }
          var sa = clamp01(q * 6) * (1 - pop);
          var srr2 = STAR_R * s * sc;
          ctx.globalCompositeOperation = 'lighter';
          glowDot(sprGold, sp0.x, sp0.y, Math.min(BURST * 0.95, STAR_R * 2.3 * Math.max(sc, 0.6)) * s, 0.9 * sa);
          ctx.globalCompositeOperation = 'source-over';
          var emerging = sp0.y + srr2 > oy - 0.3 * s;
          if (emerging) { ctx.save(); clipWell(); }
          var bl = (t - rEnd - 120) / 170, open = bl > 0 && bl < 1 ? Math.abs(Math.cos(bl * Math.PI)) : 1;
          drawWishStar(sp0.x, sp0.y, srr2, Math.sin(t * 0.005) * 0.1 + (q < 1 ? Math.sin(q * TAU) * 0.18 * (1 - q) : 0), sxs, sys,
                       { open: open, happy: happy, grin: happy ? clamp01((t - tH) / 150) : 0, lx: 0, ly: q < 1 ? -1 : -0.3 }, sa);
          if (emerging) ctx.restore();
          // little twinkles circling the star while it hovers
          var hov = clamp01((t - rEnd + 150) / 250) * (1 - pop);
          if (hov > 0) {
            ctx.globalCompositeOperation = 'lighter';
            for (k = 0; k < 4; k++) {
              var oa = t * 0.0032 + k / 4 * TAU, otw = 0.5 + 0.5 * Math.sin(t * 0.014 + k * 1.9);
              var ox = sp0.x + Math.cos(oa) * 0.56 * s, oyy = sp0.y + Math.sin(oa) * 0.4 * s;
              ctx.fillStyle = hexA(k % 2 ? '#FFFFFF' : accent, hov * (0.35 + 0.65 * otw));
              sparkPath(ctx, ox, oyy, (0.03 + 0.035 * otw) * s); ctx.fill();
            }
            ctx.globalCompositeOperation = 'source-over';
          }
        }

        // 10. burst: flash, ring, sparkles, little stars and hearts
        if (sinceB > 0) {
          starPos(tb);
          var bx = sp0.x, by = sp0.y, bt = sinceB / 1000;
          ctx.globalCompositeOperation = 'lighter';
          var fq = sinceB / 520;
          if (fq < 1) glowDot(sprGold, bx, by, BURST * s * (0.45 + 0.5 * easeOut(fq)), 0.95 * Math.pow(1 - fq, 1.5));
          var ring = sinceB / 480;
          if (ring < 1) {
            ctx.strokeStyle = hexA('#FFF6D2', 0.75 * Math.pow(1 - ring, 1.6));
            ctx.lineWidth = (0.6 + 2.6 * (1 - ring)) * unit * 1.4 + 0.4;
            ctx.beginPath(); ctx.arc(bx, by, (0.2 + 0.42 * easeOut(ring)) * s, 0, TAU); ctx.stroke();
          }
          // short light rays
          var yq = sinceB / 420;
          if (yq < 1) {
            ctx.fillStyle = 'rgba(255,246,206,' + (0.7 * (1 - yq)).toFixed(3) + ')';
            for (k = 0; k < 12; k++) {
              var ya = k / 12 * TAU + 0.13, l0 = STAR_R * s * 0.7, l1 = (0.3 + 0.36 * easeOut(yq)) * s * (k % 2 ? 0.75 : 1);
              ctx.beginPath(); ctx.moveTo(bx + Math.cos(ya - 0.07) * l0, by + Math.sin(ya - 0.07) * l0);
              ctx.lineTo(bx + Math.cos(ya) * l1, by + Math.sin(ya) * l1);
              ctx.lineTo(bx + Math.cos(ya + 0.07) * l0, by + Math.sin(ya + 0.07) * l0); ctx.closePath(); ctx.fill();
            }
          }
          ctx.globalCompositeOperation = 'source-over';
          var dd = 1 - Math.exp(-4.6 * bt);
          for (i = 0; i < bparts.length; i++) {
            var P = bparts[i];
            var sa0 = Math.sin(P.a), dist = P.v * s * dd;
            var ppx = bx + Math.cos(P.a) * dist * 1.2 + (P.kind === 0 ? Math.sin(bt * 3 + P.sway) * 0.05 * s * clamp01(bt * 2) : 0);
            var ppy = by + sa0 * dist * (sa0 < 0 ? BURST - 0.1 : 0.95) + (P.kind === 0 ? 0.1 : 0.16) * s * bt * bt;
            var pAl = clamp01(sinceB / 90) * clamp01(1 - (bt - (isSuper ? 1.6 : 0.95)) / 0.6);
            if (pAl <= 0) continue;
            var ptw2 = 0.7 + 0.3 * Math.sin(t / 1000 * P.rate + P.tw), psz = P.size * s * (0.6 + 0.4 * clamp01(bt * 5));
            if (P.kind === 0) {
              ctx.globalCompositeOperation = 'lighter'; glowDot(sprPink, ppx, ppy, psz * 2.6, 0.5 * pAl); ctx.globalCompositeOperation = 'source-over';
              ctx.save(); ctx.globalAlpha = pAl; ctx.translate(ppx, ppy); ctx.rotate(P.rot + Math.sin(bt * 4 + P.sway) * 0.25);
              ctx.fillStyle = P.col; heartShape(ctx, 0, 0, psz); ctx.fill();
              ctx.strokeStyle = 'rgba(160,30,90,.5)'; ctx.lineWidth = Math.max(0.6, psz * 0.1); ctx.stroke();
              ctx.fillStyle = 'rgba(255,255,255,.65)'; ctx.beginPath(); ctx.ellipse(-psz * 0.38, -psz * 0.28, psz * 0.18, psz * 0.12, -0.6, 0, TAU); ctx.fill();
              ctx.restore();
            } else if (P.kind === 1) {
              ctx.globalCompositeOperation = 'lighter';
              ctx.fillStyle = hexA(P.col, pAl * ptw2); sparkPath(ctx, ppx, ppy, psz * 1.3 * ptw2); ctx.fill();
              ctx.globalCompositeOperation = 'source-over';
            } else littleStar(ppx, ppy, psz * 0.95, P.rot + P.vr * bt, P.col === '#FFFFFF' ? '#FFF6C8' : P.col, pAl * ptw2);
          }
        }

        // 11. foreground flowers, fireflies, petals
        ctx.drawImage(front, 0, Lx.frY * DPR, front.width, Math.max(1, (H - Lx.frY) * DPR), 0, Lx.frY, W, H - Lx.frY);
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < flies.length; i++) {
          var F = flies[i];
          var fxp = gx + F.hx * s + Math.sin(t * 0.0011 * F.sp + F.ph) * 0.14 * s;
          var fyp = Math.max(Lx.top + 12, gy + F.hy * s + Math.cos(t * 0.0014 * F.sp + F.ph * 1.3) * 0.1 * s);
          var fb = (0.4 + 0.6 * Math.pow(0.5 + 0.5 * Math.sin(t * 0.001 * F.bl + F.ph), 2)) * clamp01(t / 400);
          glowDot(sprFly, fxp, fyp, 10 * unit * F.r + 4, fb * 0.8);
          ctx.fillStyle = 'rgba(255,252,220,' + fb.toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(fxp, fyp, 1.5 * unit * F.r + 0.6, 0, TAU); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
        for (i = 0; i < petals.length; i++) {
          var Pe = petals[i], pt2 = (t - ms(Pe.t0)) / 1000;
          if (pt2 <= 0) continue;
          var pex = Pe.x * W + Math.sin(pt2 * 1.7 + Pe.ph) * Pe.amp * s;
          var pey = Lx.top + 8 + Pe.y0 * (gy - Lx.top) + Pe.vy * s * pt2;
          var pal2 = clamp01(pt2 / 0.4);
          if (pey > H + 10) continue;
          var prr = Pe.size * s, flip = Math.cos(pt2 * 4 + Pe.ph);
          ctx.save(); ctx.translate(pex, pey); ctx.rotate(Pe.rot + Pe.vr * pt2); ctx.scale(1, 0.35 + 0.65 * Math.abs(flip));
          ctx.globalAlpha = pal2;
          ctx.fillStyle = Pe.col;
          ctx.beginPath(); ctx.moveTo(0, -prr); ctx.quadraticCurveTo(prr * 0.95, -prr * 0.2, 0, prr); ctx.quadraticCurveTo(-prr * 0.95, -prr * 0.2, 0, -prr); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.ellipse(-prr * 0.15, -prr * 0.3, prr * 0.16, prr * 0.3, 0, 0, TAU); ctx.fill();
          ctx.restore();
        }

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
        back.width = back.height = 0; topL.width = topL.height = 0; front.width = front.height = 0;
        colSpr.width = colSpr.height = 0;
        sprGold = sprPink = sprFly = sprCool = null; bubSpr.length = 0;
      };
    }
  });
})();
