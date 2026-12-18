/* success-tiger-cub.js — מסך הצלחה: גּוּר נָמֵר 🐯
   קרחת יער בג'ונגל תחת ירח מלא: עלי בננה ומונסטרה ענקיים במסגרת, צמרות עצים
   כהות עם שוליים מוכספים, ערפל רך, קרני ירח, פטריות זוהרות וגחליליות. גור נמר
   עגלגל וחמוד (פרווה כתומה עם פסים שחורים רכים, לוע וחזה לבנים, אוזניים
   עגולות, עיניים גדולות ונוצצות, אף ורוד וסומק) צופה בפרפר של אור שמרפרף מולו.
   הגור משתופף, מנענע את הישבן (הזנב מצליף), קופץ במתיחה גמישה — מחטיא, נוחת
   במעיכה ומתגלגל קדימה עד שהוא נוחת בישיבה. הפרפר יורד ונוחת לו בדיוק על האף
   — העיניים מתפזלות אליו, "אַ... אַ..." הראש נרתע אחורה — ו"אַפְּצִ'י!": הוא מתעטש
   את הפרפר למטר ניצוצות וכוכבונים. ואז הוא מתיישב בגאווה, חזה בחוץ, עיניים
   צוחקות, ומשמיע "רוֹאַר" זעיר עם פוף קטן של כוכבים.
   בסופר: גורת נמר לבנה קופצת פנימה ומצטרפת למרדף, עלים מסתחררים סביבם
   במערבולת, והאורות מסתלסלים יחד ללב זוהר מעליהם — ושני הגורים שואגים בשמחה.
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
  function heartShape(ctx, x, y, r) {
    ctx.beginPath();
    ctx.moveTo(x, y + r * 0.9);
    ctx.bezierCurveTo(x - r * 1.25, y + r * 0.05, x - r * 0.75, y - r * 1.05, x, y - r * 0.45);
    ctx.bezierCurveTo(x + r * 0.75, y - r * 1.05, x + r * 1.25, y + r * 0.05, x, y + r * 0.9);
    ctx.closePath();
  }
  var seed = 9;
  function srnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function sr(a, b) { return a + srnd() * (b - a); }

  // ─── the cub, in "cub units" (1 = s px), origin on the ground under the cub, facing +x, y down ───
  // pose = [hipX, hipY, chestX, chestY, headX, headY, headRot, nearFrontPaw X,Y, farFrontPaw X,Y,
  //         nearHindPaw X,Y, farHindPaw X,Y, tailAngle (0 = straight back, + = up), tailCurl]
  var NP = 17;
  var STAND  = [-0.26, -0.33, 0.17, -0.35, 0.40, -0.69, -0.05, 0.25, 0, 0.13, 0, -0.24, 0, -0.36, 0, 0.55, 1.0];
  var CROUCH = [-0.28, -0.39, 0.17, -0.22, 0.44, -0.45, 0.13, 0.38, 0, 0.28, 0, -0.21, 0, -0.31, 0, 0.45, 0.8];
  var LOAD   = [-0.29, -0.33, 0.13, -0.18, 0.40, -0.38, 0.16, 0.36, 0, 0.26, 0, -0.19, 0, -0.29, 0, 0.2, 0.6];
  var LEAP   = [-0.34, -0.38, 0.22, -0.43, 0.48, -0.7, -0.2, 0.86, -0.33, 0.8, -0.25, -0.76, -0.14, -0.68, -0.08, 0.1, 0.3];
  var BALL   = [-0.13, -0.3, 0.09, -0.27, 0.1, -0.53, 0.45, 0.24, -0.13, 0.16, -0.1, -0.03, -0.08, -0.14, -0.1, -0.9, 2.6];
  var SIT    = [-0.15, -0.26, 0.05, -0.5, 0.13, -0.9, 0.0, 0.21, 0, 0.1, 0, -0.01, 0, -0.1, 0, -0.1, 2.3];
  var PROUD  = [-0.15, -0.26, 0.07, -0.54, 0.17, -0.97, -0.17, 0.22, 0, 0.1, 0, -0.01, 0, -0.1, 0, 0.15, 2.0];
  var SWIPE  = [-0.15, -0.28, 0.08, -0.55, 0.17, -0.95, -0.28, 0.4, -0.74, 0.1, 0, -0.01, 0, -0.1, 0, 0.45, 1.5];
  function mixP(A, B, t, out) { for (var i = 0; i < NP; i++) out[i] = A[i] + (B[i] - A[i]) * t; return out; }
  function copyP(A, out) { for (var i = 0; i < NP; i++) out[i] = A[i]; return out; }
  var LEAP_END = mixP(LEAP, CROUCH, 0.45, []);
  var PIVY = -0.33, HR = 0.34, FX = 0.05;

  var ORANGE = { coat: '#F8902B', light: '#FFBA62', shade: '#D96A1A', far: '#D07122', line: '#4A220C', stripe: '#33180B',
                 white: '#FFF6E8', whiteSh: '#EED4B6', earIn: '#FFDCCD', nose: '#FF8EA8', noseD: '#D9577A',
                 iris0: '#F2B451', iris1: '#9A5512', iris2: '#2A1204', blush: 'rgba(255,100,128,.5)' };
  var SNOW   = { coat: '#F2EEF4', light: '#FFFFFF', shade: '#CBC3D6', far: '#D3CCDC', line: '#48415C', stripe: '#3A3450',
                 white: '#FFFFFF', whiteSh: '#E3DEEA', earIn: '#FFD6E2', nose: '#FF9DB6', noseD: '#DA6489',
                 iris0: '#A8E6FF', iris1: '#3A8ED0', iris2: '#0C2748', blush: 'rgba(255,120,160,.5)' };

  // heart (super): 14 points evenly spaced by arc length, starting at the top notch
  var HEART = (function () {
    var N = 720, xs = [], ys = [], cl = [0], i, j = 0, k;
    for (i = 0; i <= N; i++) {
      var t = i / N * TAU, sn = Math.sin(t);
      xs.push(16 * sn * sn * sn);
      ys.push(-(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)));
      if (i) cl.push(cl[i - 1] + Math.sqrt((xs[i] - xs[i - 1]) * (xs[i] - xs[i - 1]) + (ys[i] - ys[i - 1]) * (ys[i] - ys[i - 1])));
    }
    var tot = cl[N], pts = [], out = [], top = 1e9, bot = -1e9;
    for (k = 0; k < 14; k++) {
      var want = tot * k / 14;
      while (cl[j + 1] < want) j++;
      var f = (want - cl[j]) / ((cl[j + 1] - cl[j]) || 1);
      pts.push([lerp(xs[j], xs[j + 1], f), lerp(ys[j], ys[j + 1], f)]);
    }
    for (k = 0; k < N; k += 12) out.push([xs[k], ys[k]]);
    for (k = 0; k <= N; k++) { top = Math.min(top, ys[k]); bot = Math.max(bot, ys[k]); }
    return { pts: pts, out: out, top: top, bot: bot };
  })();

  window.SUCCESS.styles.push({
    name: 'tiger-cub',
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
      var bfCol = mixHex(glow, '#FFFFFF', 0.25), bfCol2 = mixHex(primary, glow, 0.35);

      // ─── timeline (fractions of dur; x* in cub units from the centre) ───
      var T = isSuper
        ? { x0: -0.42, x1: 0.2, x2: 0.42, xf: -0.9, bfIn: 0.06,
            crouch: [0.02, 0.06], wig: [0.06, 0.14], load: [0.14, 0.165], leap: [0.165, 0.23], land: [0.23, 0.255], roll: [0.255, 0.32], sit: 0.32,
            hover: [0.24, 0.3], desc: [0.3, 0.35], cross: [0.352, 0.37], ah: [0.367, 0.405], sneeze: 0.405,
            friend: [0.44, 0.54], fWig: [0.54, 0.6], fHop: [0.6, 0.665], fSit: [0.665, 0.71], swipe: [0.49, 0.6],
            whirl: [0.47, 0.8], heart: [0.62, 0.72], proud: [0.73, 0.79], roar: 0.81, fRoar: 0.865, txt: 0.3 }
        : { x0: -0.82, x1: -0.2, x2: 0.02, bfIn: 0.1,
            crouch: [0.03, 0.1], wig: [0.1, 0.235], load: [0.235, 0.275], leap: [0.275, 0.385], land: [0.385, 0.43], roll: [0.43, 0.535], sit: 0.535,
            hover: [0.4, 0.5], desc: [0.5, 0.575], cross: [0.575, 0.6], ah: [0.6, 0.645], sneeze: 0.645,
            proud: [0.7, 0.76], roar: 0.79, txt: 0.42 };
      function ms(f) { return f * dur; }
      function prog(t, r) { return r ? clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)) : 0; }

      // ─── canvas, DPR-aware, re-fitted on resize ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var back = document.createElement('canvas'), front = document.createElement('canvas');
      var W = 0, H = 0, unit = 1, DPR = 1;
      var Lx = {};
      var SPAN = isSuper ? 2.7 : 2.3, FOOT = 0.26;

      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        var top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        var bot = H * 0.97;
        // horizontal reach of the story in units (tail while crouching on the left, sneeze puff on the right)
        var EL = isSuper ? -2.0 : -1.72, ER = isSuper ? 1.3 : 0.95;
        var s = Math.min(H * 0.3, W / 3.15, W / (ER - EL), (bot - top) / (SPAN + FOOT));
        var gy = top + SPAN * s + Math.max(0, bot - top - (SPAN + FOOT) * s) * 0.55;
        Lx.s = s; Lx.cx = W * 0.5; Lx.gy = gy; Lx.top = top;
        Lx.halfU = W * 0.5 / s;                         // half the screen width in cub units
        // on narrow screens nudge the actors right so the crouching tail is not cut by the left edge
        var sh = Math.max(0, -Lx.halfU - EL); sh = Math.min(sh, Math.max(0, Lx.halfU - ER));
        Lx.sh = sh; Lx.ax = Lx.cx + sh * s;
        Lx.mr = Math.max(16, Math.min(W, H) * 0.062);
        if (W >= H) { Lx.mx = W * 0.14; Lx.my = Math.max(H * 0.18, Lx.mr * 1.8); }
        else { Lx.mx = W * 0.17; Lx.my = top + Lx.mr * 1.4; }
        // super heart: above the pair, below the clear line
        var hcx = (T.xf !== undefined ? (T.xf + T.x2) / 2 : 0);
        var hw = Math.min(0.58, Lx.halfU - 0.2), hk = hw / 16;
        var hTop = (top + 10 - gy) / s + 0.12;           // highest allowed heart top (units, with glow room)
        var hBot = -1.55;
        hk = Math.min(hk, (hBot - hTop) / (HEART.bot - HEART.top));
        Lx.hk = hk; Lx.hcx = hcx; Lx.hcy = Math.max(hTop - HEART.top * hk, hBot - HEART.bot * hk - 0.15);
      }

      // ═════════ static scenery ═════════
      function bigLeaf(c, x, y, len, wid, ang, col, rim) {
        c.save(); c.translate(x, y); c.rotate(ang);
        function path() {
          c.beginPath(); c.moveTo(0, 0);
          c.bezierCurveTo(len * 0.18, -wid * 1.05, len * 0.72, -wid * 0.95, len, -wid * 0.05);
          c.bezierCurveTo(len * 0.74, wid * 0.85, len * 0.2, wid * 1.0, 0, 0); c.closePath();
        }
        var g = c.createLinearGradient(0, -wid, 0, wid);
        g.addColorStop(0, mixHex(col, '#9FE0C0', 0.22)); g.addColorStop(0.5, col); g.addColorStop(1, mixHex(col, '#000000', 0.35));
        path(); c.fillStyle = g; c.fill();
        c.save(); path(); c.clip();
        c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = Math.max(1, wid * 0.05);
        for (var k = 1; k < 8; k++) {
          var u = k / 8, mx = len * u, my = -wid * 0.04 * Math.sin(u * Math.PI);
          c.beginPath(); c.moveTo(mx, my); c.quadraticCurveTo(mx + len * 0.08, my - wid * 0.5, mx + len * 0.14, -wid * 1.1); c.stroke();
          c.beginPath(); c.moveTo(mx, my); c.quadraticCurveTo(mx + len * 0.08, my + wid * 0.5, mx + len * 0.14, wid * 1.1); c.stroke();
        }
        c.restore();
        c.strokeStyle = mixHex(col, '#CFFFE6', 0.35); c.lineWidth = Math.max(1, wid * 0.07);
        c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * 0.5, -wid * 0.08, len * 0.97, -wid * 0.05); c.stroke();
        if (rim) {
          c.strokeStyle = rim; c.lineWidth = Math.max(1, wid * 0.06);
          c.beginPath(); c.moveTo(len * 0.05, -wid * 0.3); c.bezierCurveTo(len * 0.2, -wid * 1.0, len * 0.7, -wid * 0.92, len * 0.98, -wid * 0.06); c.stroke();
        }
        c.restore();
      }
      function frond(c, x, y, ang, len, col, rim, droop) {
        c.save(); c.translate(x, y); c.rotate(ang);
        var cx1 = len * 0.5, cy1 = -len * 0.12, ex = len, ey = len * droop;
        c.strokeStyle = col; c.lineWidth = Math.max(1.2, len * 0.025); c.lineCap = 'round';
        c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(cx1, cy1, ex, ey); c.stroke();
        for (var k = 2; k < 15; k++) {
          var u = k / 15, m = 1 - u;
          var px = 2 * m * u * cx1 + u * u * ex, py = 2 * m * u * cy1 + u * u * ey;
          var tx = 2 * m * cx1 + 2 * u * (ex - cx1), ty = 2 * m * cy1 + 2 * u * (ey - cy1), ta = Math.atan2(ty, tx);
          var ll = len * 0.32 * (1 - u * 0.65), lw = ll * 0.17;
          for (var sd = -1; sd <= 1; sd += 2) {
            var la = ta + sd * 0.95 + 0.25;
            c.save(); c.translate(px, py); c.rotate(la);
            c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(ll * 0.5, -lw, ll, lw * 0.4); c.quadraticCurveTo(ll * 0.5, lw * 0.9, 0, 0);
            c.fillStyle = col; c.fill();
            if (rim && sd < 0) { c.strokeStyle = rim; c.lineWidth = Math.max(0.8, lw * 0.25); c.beginPath(); c.moveTo(ll * 0.1, -lw * 0.3); c.quadraticCurveTo(ll * 0.5, -lw, ll, lw * 0.4); c.stroke(); }
            c.restore();
          }
        }
        c.restore();
      }
      function tuft(c, x, y, h, col, tip) {
        c.lineCap = 'round';
        for (var k = -2; k <= 2; k++) {
          var lean = k * 0.3 + sr(-0.12, 0.12), hh = h * (1 - Math.abs(k) * 0.16);
          c.strokeStyle = col; c.lineWidth = Math.max(1, h * 0.12);
          c.beginPath(); c.moveTo(x + k * h * 0.08, y);
          c.quadraticCurveTo(x + k * h * 0.1 + lean * h * 0.3, y - hh * 0.6, x + k * h * 0.1 + lean * h * 0.75, y - hh); c.stroke();
          if (tip) {
            c.strokeStyle = tip; c.lineWidth = Math.max(0.6, h * 0.05);
            c.beginPath(); c.moveTo(x + k * h * 0.1 + lean * h * 0.5, y - hh * 0.7); c.lineTo(x + k * h * 0.1 + lean * h * 0.75, y - hh); c.stroke();
          }
        }
      }
      var MUSH = [];
      function mushrooms(c, x, y, h, col) {
        var caps = [[0, 1, 0.0], [-0.42, 0.7, -0.2], [0.38, 0.55, 0.25]];
        caps.forEach(function (m) {
          var mx = x + m[0] * h, mh = h * m[1], cr = mh * 0.48;
          var gg = c.createRadialGradient(mx, y - mh, 0, mx, y - mh, cr * 3.2);
          gg.addColorStop(0, hexA(col, 0.35)); gg.addColorStop(1, hexA(col, 0));
          c.fillStyle = gg; c.fillRect(mx - cr * 3.2, y - mh - cr * 3.2, cr * 6.4, cr * 6.4);
          c.fillStyle = '#E8E2D8'; c.beginPath(); c.moveTo(mx - cr * 0.22, y); c.quadraticCurveTo(mx - cr * 0.3, y - mh * 0.5, mx - cr * 0.16, y - mh);
          c.lineTo(mx + cr * 0.16, y - mh); c.quadraticCurveTo(mx + cr * 0.3, y - mh * 0.5, mx + cr * 0.22, y); c.closePath(); c.fill();
          var cg = c.createLinearGradient(0, y - mh - cr * 0.8, 0, y - mh + cr * 0.15);
          cg.addColorStop(0, mixHex(col, '#FFFFFF', 0.6)); cg.addColorStop(1, col);
          c.fillStyle = cg; c.beginPath(); c.ellipse(mx, y - mh, cr, cr * 0.7, m[2], Math.PI, TAU); c.closePath(); c.fill();
          c.fillStyle = 'rgba(255,255,255,.8)';
          c.beginPath(); c.arc(mx - cr * 0.35, y - mh - cr * 0.35, cr * 0.13, 0, TAU); c.arc(mx + cr * 0.25, y - mh - cr * 0.45, cr * 0.1, 0, TAU); c.fill();
          MUSH.push([mx, y - mh - cr * 0.2, cr]);
        });
      }
      function flowerDot(c, x, y, r, col) {
        c.fillStyle = col;
        for (var k = 0; k < 5; k++) { var a = k / 5 * TAU; c.beginPath(); c.arc(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.5, 0, TAU); c.fill(); }
        c.fillStyle = '#FFD86A'; c.beginPath(); c.arc(x, y, r * 0.35, 0, TAU); c.fill();
      }

      function buildLayers() {
        seed = 9; MUSH.length = 0;
        back.width = front.width = cv.width; back.height = front.height = cv.height;
        var b = back.getContext('2d'), f = front.getContext('2d'), i, x;
        b.setTransform(DPR, 0, 0, DPR, 0, 0); f.setTransform(DPR, 0, 0, DPR, 0, 0);
        var s = Lx.s, cx = Lx.cx, gy = Lx.gy;
        var treeY = gy - 0.95 * s;                 // base line of the far canopy
        // sky glow + faint stars
        b.save(); b.translate(cx, treeY); b.scale(W * 0.8, H * 0.42);
        var hg = b.createRadialGradient(0, 0, 0, 0, 0, 1);
        hg.addColorStop(0, hexA(glow, 0.14)); hg.addColorStop(0.45, hexA(primary, 0.07)); hg.addColorStop(1, hexA(primary, 0));
        b.fillStyle = hg; b.beginPath(); b.arc(0, 0, 1, 0, TAU); b.fill(); b.restore();
        for (i = 0; i < 70; i++) {
          b.fillStyle = 'rgba(255,255,255,' + sr(0.12, 0.5).toFixed(2) + ')';
          b.beginPath(); b.arc(srnd() * W, srnd() * treeY, sr(0.4, 1.2), 0, TAU); b.fill();
        }
        // full moon with a halo and soft moonbeams into the clearing
        var mr = Lx.mr, mx = Lx.mx, my = Lx.my;
        var mh = b.createRadialGradient(mx, my, mr * 0.9, mx, my, mr * 3.6);
        mh.addColorStop(0, 'rgba(240,250,255,.22)'); mh.addColorStop(1, 'rgba(240,250,255,0)');
        b.fillStyle = mh; b.fillRect(mx - mr * 3.6, my - mr * 3.6, mr * 7.2, mr * 7.2);
        var mg = b.createRadialGradient(mx - mr * 0.3, my - mr * 0.35, mr * 0.1, mx, my, mr);
        mg.addColorStop(0, '#FFFFFA'); mg.addColorStop(0.7, '#F3F1E2'); mg.addColorStop(1, '#DCD9C4');
        b.fillStyle = mg; b.beginPath(); b.arc(mx, my, mr, 0, TAU); b.fill();
        b.fillStyle = 'rgba(190,185,160,.25)';
        [[-0.3, -0.2, 0.24], [0.25, 0.12, 0.3], [-0.05, 0.45, 0.15], [0.4, -0.35, 0.12]].forEach(function (q) { b.beginPath(); b.arc(mx + q[0] * mr, my + q[1] * mr, q[2] * mr, 0, TAU); b.fill(); });
        b.save(); b.globalCompositeOperation = 'lighter';
        var tx = Lx.ax + (T.x2 || 0) * s, ty = gy;
        [-0.18, 0, 0.16].forEach(function (o, k) {
          var a = Math.atan2(ty - my, tx - mx) + o, L = Math.sqrt((tx - mx) * (tx - mx) + (ty - my) * (ty - my)) * 1.15, w0 = mr * 0.5, w1 = s * (0.5 + 0.2 * k);
          var bg = b.createLinearGradient(mx, my, mx + Math.cos(a) * L, my + Math.sin(a) * L);
          bg.addColorStop(0, 'rgba(220,240,255,.035)'); bg.addColorStop(0.5, 'rgba(220,240,255,.018)'); bg.addColorStop(1, 'rgba(220,240,255,0)');
          b.fillStyle = bg; b.beginPath();
          b.moveTo(mx + Math.cos(a + Math.PI / 2) * w0, my + Math.sin(a + Math.PI / 2) * w0);
          b.lineTo(mx + Math.cos(a) * L + Math.cos(a + Math.PI / 2) * w1, my + Math.sin(a) * L + Math.sin(a + Math.PI / 2) * w1);
          b.lineTo(mx + Math.cos(a) * L - Math.cos(a + Math.PI / 2) * w1, my + Math.sin(a) * L - Math.sin(a + Math.PI / 2) * w1);
          b.lineTo(mx - Math.cos(a + Math.PI / 2) * w0, my - Math.sin(a + Math.PI / 2) * w0); b.closePath(); b.fill();
        });
        b.restore();
        // far canopy: rounded crowns + palm tops, moon-rimmed
        var farCol = '#0B2226';
        for (x = -0.3 * s; x < W + 0.4 * s; x += 0.42 * s) {
          var cr = s * sr(0.3, 0.48), cyy = treeY - s * sr(0.05, 0.45);
          b.fillStyle = farCol; b.beginPath(); b.arc(x, cyy, cr, 0, TAU); b.fill();
          var rg = b.createRadialGradient(x - cr * 0.4, cyy - cr * 0.5, 0, x, cyy, cr);
          rg.addColorStop(0, 'rgba(110,170,170,.22)'); rg.addColorStop(0.6, 'rgba(60,110,110,.05)'); rg.addColorStop(1, 'rgba(60,110,110,0)');
          b.fillStyle = rg; b.beginPath(); b.arc(x, cyy, cr, 0, TAU); b.fill();
        }
        [[-1.9, 1.15], [1.75, 1.3], [-3.1, 1.0], [3.0, 1.2]].forEach(function (p) {
          var px = cx + p[0] * s, py = treeY - p[1] * s * 0.4;
          if (px < -s || px > W + s) return;
          b.strokeStyle = farCol; b.lineWidth = Math.max(2, s * 0.06);
          b.beginPath(); b.moveTo(px - s * 0.1, treeY + s * 0.3); b.quadraticCurveTo(px - s * 0.05, py + s * 0.5, px, py); b.stroke();
          for (var k = 0; k < 7; k++) frond(b, px, py, -Math.PI / 2 + (k - 3) * 0.55, s * sr(0.5, 0.7), farCol, 'rgba(130,190,190,.18)', 0.35);
        });
        b.fillStyle = farCol; b.fillRect(-5, treeY, W + 10, gy - treeY);
        // mist band
        var mist = b.createLinearGradient(0, treeY - 0.2 * s, 0, gy);
        mist.addColorStop(0, hexA(glow, 0)); mist.addColorStop(0.55, hexA(mixHex(glow, '#FFFFFF', 0.3), 0.1)); mist.addColorStop(1, hexA(glow, 0.03));
        b.fillStyle = mist; b.fillRect(0, treeY - 0.2 * s, W, gy - treeY + 0.2 * s);
        // mid jungle: big leaves & fronds rising at the sides of the clearing
        var midCol = '#0E2E24', rim = 'rgba(160,230,200,.25)';
        var edgeL = cx - Math.min(1.55, Lx.halfU - 0.05) * s, edgeR = cx + Math.min(1.55, Lx.halfU - 0.05) * s;
        frond(b, edgeL - 0.1 * s, gy - 0.1 * s, -1.2, s * 1.15, midCol, rim, 0.25);
        frond(b, edgeR + 0.1 * s, gy - 0.1 * s, -1.95, s * 1.1, midCol, rim, -0.25);
        bigLeaf(b, edgeL - 0.35 * s, gy, s * 1.0, s * 0.3, -1.05, '#123A2C', rim);
        bigLeaf(b, edgeL - 0.55 * s, gy + 0.05 * s, s * 0.85, s * 0.26, -0.55, '#10342A', rim);
        bigLeaf(b, edgeR + 0.35 * s, gy, s * 1.0, s * 0.3, Math.PI + 1.05, '#123A2C', rim);
        bigLeaf(b, edgeR + 0.6 * s, gy + 0.05 * s, s * 0.85, s * 0.26, Math.PI + 0.6, '#10342A', rim);
        // the clearing floor
        function groundY(xx) { var d = (xx - cx) / (W * 0.5); return gy - 0.2 * s + 0.1 * s * d * d; }
        var gg = b.createLinearGradient(0, gy - 0.25 * s, 0, H);
        gg.addColorStop(0, '#20402B'); gg.addColorStop(0.3, '#16301F'); gg.addColorStop(1, '#0B1910');
        b.fillStyle = gg; b.beginPath(); b.moveTo(-5, H + 5);
        for (x = -5; x <= W + 10; x += 8) b.lineTo(x, groundY(x));
        b.lineTo(W + 10, H + 5); b.closePath(); b.fill();
        b.strokeStyle = 'rgba(170,230,190,.16)'; b.lineWidth = 1.5;
        b.beginPath(); for (x = -5; x <= W + 10; x += 8) { if (x === -5) b.moveTo(x, groundY(x)); else b.lineTo(x, groundY(x)); } b.stroke();
        b.save(); b.translate(tx, gy + 0.02 * s); b.scale(1.7 * s, 0.42 * s);
        var pg = b.createRadialGradient(0, 0, 0, 0, 0, 1);
        pg.addColorStop(0, 'rgba(190,230,220,.16)'); pg.addColorStop(1, 'rgba(190,230,220,0)');
        b.fillStyle = pg; b.beginPath(); b.arc(0, 0, 1, 0, TAU); b.fill(); b.restore();
        b.lineCap = 'round';
        for (i = 0; i < 140; i++) {
          var lx0 = srnd() * W, ly0 = groundY(lx0) + 3 + Math.pow(srnd(), 1.3) * (H - gy + 0.2 * s), lh = s * sr(0.02, 0.045);
          b.strokeStyle = i % 3 ? 'rgba(18,48,30,.9)' : 'rgba(90,160,110,.35)'; b.lineWidth = Math.max(0.8, s * 0.007);
          b.beginPath(); b.moveTo(lx0, ly0); b.lineTo(lx0 + sr(-0.4, 0.4) * lh, ly0 - lh); b.stroke();
        }
        // a mossy stone, glowing mushrooms, tiny flowers, tufts along the back of the clearing
        var stX = cx + Math.min(1.25, Lx.halfU - 0.3) * s, stY = gy - 0.12 * s;
        b.fillStyle = '#26303A'; b.beginPath(); b.ellipse(stX, stY, 0.26 * s, 0.13 * s, 0, Math.PI, TAU); b.closePath(); b.fill();
        b.fillStyle = 'rgba(160,190,210,.18)'; b.beginPath(); b.ellipse(stX + 0.04 * s, stY - 0.08 * s, 0.14 * s, 0.035 * s, -0.15, 0, TAU); b.fill();
        b.fillStyle = '#3F6B3A'; b.beginPath(); b.ellipse(stX - 0.05 * s, stY - 0.11 * s, 0.13 * s, 0.035 * s, 0.1, 0, TAU); b.fill();
        mushrooms(b, cx - Math.min(1.2, Lx.halfU - 0.25) * s, gy - 0.08 * s, 0.16 * s, glow);
        mushrooms(b, stX + 0.28 * s, gy - 0.02 * s, 0.12 * s, mixHex(primary, glow, 0.4));
        for (i = 0; i < 18; i++) {
          var fx0 = srnd() * W, fy0 = groundY(fx0) + sr(0.02, 0.3) * s;
          if (Math.abs(fx0 - tx) < 0.9 * s && fy0 > gy - 0.25 * s) continue;
          flowerDot(b, fx0, fy0, s * sr(0.025, 0.04), i % 3 === 0 ? '#FFFFFF' : i % 3 === 1 ? heartHi : mixHex(primary, '#FFFFFF', 0.45));
        }
        for (i = 0; i < 22; i++) {
          var tx0 = (i + srnd()) / 22 * W;
          tuft(b, tx0, groundY(tx0) + 2, s * sr(0.06, 0.12), '#1D4A30', 'rgba(150,230,170,.3)');
        }
        // front layer: big leaves framing the bottom corners, grass along the bottom
        bigLeaf(f, -0.15 * s, H + 0.05 * s, s * 1.0, s * 0.3, -0.55, '#15432F', 'rgba(170,240,200,.32)');
        frond(f, -0.1 * s, H + 0.1 * s, -0.85, s * 0.95, '#123B29', 'rgba(170,240,200,.25)', 0.3);
        bigLeaf(f, W + 0.15 * s, H + 0.05 * s, s * 1.0, s * 0.3, Math.PI + 0.55, '#15432F', 'rgba(170,240,200,.32)');
        frond(f, W + 0.1 * s, H + 0.1 * s, Math.PI + 0.85, s * 0.95, '#123B29', 'rgba(170,240,200,.25)', -0.3);
        for (i = 0; i < 14; i++) {
          var bx0 = (i + 0.5) / 14 * W + sr(-8, 8);
          tuft(f, bx0, Math.min(H - 3, gy + sr(0.3, 0.42) * s), s * sr(0.08, 0.13), '#1A4630', 'rgba(150,230,170,.3)');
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
        Lx.frY = Math.max(0, Math.min(H - 1, Math.floor(Math.min(gyTop(), H - 1.2 * Lx.s))));
      }
      function gyTop() { return Lx.gy + 0.1 * Lx.s; }
      fit();
      window.addEventListener('resize', fit);

      // ─── sprites (off-DOM) ───
      function mkGlow(c0, c1, c2, c3) {
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, c0); gr.addColorStop(0.2, c1); gr.addColorStop(0.5, c2); gr.addColorStop(1, c3);
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
      }
      var sprWarm = mkGlow('rgba(255,255,236,1)', 'rgba(255,234,165,.8)', 'rgba(255,208,115,.24)', 'rgba(255,208,115,0)');
      var sprCool = mkGlow('rgba(255,255,255,1)', hexA(mixHex(glow, '#FFFFFF', 0.5), 0.8), hexA(glow, 0.25), hexA(glow, 0));
      var sprPink = mkGlow('rgba(255,250,252,1)', hexA(heartHi, 0.8), hexA(heartCol, 0.25), hexA(heartCol, 0));
      var sprFly = mkGlow('rgba(250,255,220,1)', 'rgba(220,255,150,.7)', 'rgba(170,240,110,.18)', 'rgba(170,240,110,0)');
      // a butterfly of light (top view, both wings); flapping = squashing it in x
      function mkButterfly(c1, c2) {
        var c = document.createElement('canvas'); c.width = c.height = 128;
        var g = c.getContext('2d'); g.translate(64, 64);
        for (var sd = -1; sd <= 1; sd += 2) {
          g.save(); g.scale(sd, 1);
          var wg = g.createRadialGradient(10, -4, 2, 18, -6, 52);
          wg.addColorStop(0, 'rgba(255,255,255,.98)'); wg.addColorStop(0.3, hexA(mixHex(c1, '#FFFFFF', 0.5), 0.92)); wg.addColorStop(0.7, hexA(c1, 0.78)); wg.addColorStop(1, hexA(c2, 0.55));
          g.fillStyle = wg; g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2.4; g.lineJoin = 'round';
          g.beginPath(); g.moveTo(3, -4); g.bezierCurveTo(14, -44, 60, -52, 57, -24); g.bezierCurveTo(55, -8, 34, -1, 3, 1); g.closePath(); g.fill(); g.stroke();
          g.beginPath(); g.moveTo(3, 3); g.bezierCurveTo(30, 2, 50, 22, 38, 41); g.bezierCurveTo(28, 52, 10, 34, 3, 9); g.closePath(); g.fill(); g.stroke();
          g.fillStyle = 'rgba(255,255,255,.85)';
          g.beginPath(); g.arc(40, -26, 5.5, 0, TAU); g.arc(26, 22, 4, 0, TAU); g.fill();
          g.fillStyle = hexA(c2, 0.6); g.beginPath(); g.arc(30, -14, 3.2, 0, TAU); g.fill();
          g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 2; g.lineCap = 'round';
          g.beginPath(); g.moveTo(1, -14); g.quadraticCurveTo(6, -30, 14, -36); g.stroke();
          g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(14, -36, 3, 0, TAU); g.fill();
          g.restore();
        }
        g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(0, 4, 4.2, 19, 0, 0, TAU); g.fill();
        g.fillStyle = 'rgba(255,240,200,.9)'; g.beginPath(); g.arc(0, -12, 5, 0, TAU); g.fill();
        return c;
      }
      var bfSpr = mkButterfly(bfCol, bfCol2);
      var miniSpr = isSuper ? mkButterfly(mixHex(accent, '#FFFFFF', 0.2), heartCol) : null;

      // ─── particles ───
      var bgStars = [];
      for (var bs = 0; bs < 24; bs++)
        bgStars.push({ x: Math.random(), y: Math.random(), tw: Math.random() * TAU, rate: 2 + Math.random() * 4,
                       size: 0.8 + Math.random() * 1.4, color: bs % 3 === 0 ? glow : bs % 4 === 0 ? accent : '#FFFFFF' });
      var flies = [];
      for (var fi = 0; fi < (isSuper ? 12 : 9); fi++)
        flies.push({ hx: rnd(-2.2, 2.2), hy: rnd(-1.6, -0.1), ph: rnd(0, TAU), sp: rnd(0.6, 1.4), r: rnd(0.8, 1.3), bl: rnd(2, 4) });
      var SCOL = ['#FFFFFF', accent, bfCol, '#FFF3B8', heartHi, glow];
      var sneezeP = [];
      for (var si = 0; si < 30; si++)
        sneezeP.push({ a: rnd(-1.2, 0.5), v: rnd(0.3, 1.0), kind: si % 3, col: SCOL[si % SCOL.length], size: rnd(0.035, 0.065),
                       rot: rnd(0, TAU), vr: rnd(-4, 4), tw: rnd(0, TAU), rate: rnd(6, 11) });
      var puffs = [];
      for (var pi = 0; pi < 6; pi++) puffs.push({ a: rnd(-0.55, 0.3), d: rnd(0.12, 0.34), r: rnd(0.07, 0.12) });
      var roarP = [];
      for (var ri = 0; ri < 9; ri++) roarP.push({ a: -0.2 - ri / 8 * 1.1 + rnd(-0.08, 0.08), v: rnd(0.3, 0.52), size: rnd(0.035, 0.055), col: ri % 3 === 0 ? '#FFFFFF' : ri % 3 === 1 ? accent : '#FFE27A' });
      var lights = [], leaves = [];
      if (isSuper) {
        for (var li = 0; li < 14; li++)
          lights.push({ a: rnd(-1.3, 0.4), v: rnd(0.35, 0.8), ph: rnd(0, TAU), w1: rnd(1.1, 1.8) * (li % 2 ? 1 : -1), w2: rnd(1.4, 2.2), rx: rnd(0.35, 0.95), ry: rnd(0.15, 0.4),
                        oy: rnd(-1.85, -1.3), flap: rnd(0, TAU), sz: rnd(0.05, 0.065) });
        for (var lv = 0; lv < 24; lv++)
          leaves.push({ th: lv / 24 * TAU + rnd(-0.1, 0.1), r: rnd(0.8, 1.5), h: rnd(0.15, 1.0), size: rnd(0.09, 0.14), spin: rnd(-6, 6), flip: rnd(0, TAU), w: rnd(4.2, 6.2),
                        col: ['#3E9A5A', '#5CB86A', '#2F7F4A', '#8FD06A', '#4FAE7A', '#E39AC0'][lv % 6], dl: rnd(0, 0.08) });
      }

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
      function chain(ax, ay, ar, bx, by, br, g) {
        var d = Math.sqrt((bx - ax) * (bx - ax) + (by - ay) * (by - ay)), n = Math.max(1, Math.ceil(d / (Math.min(ar, br) * 0.45)));
        for (var j = 0; j <= n; j++) { var u = j / n; circ(lerp(ax, bx, u), lerp(ay, by, u), lerp(ar, br, u) + g); }
      }
      function wedge(x0, y0, x1, y1, w) {
        var dx = x1 - x0, dy = y1 - y0, l = Math.sqrt(dx * dx + dy * dy) || 1, px = -dy / l * w / 2, py = dx / l * w / 2;
        var mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
        ctx.moveTo(x0 + px, y0 + py);
        ctx.quadraticCurveTo(mx + px * 0.7, my + py * 0.7, x1, y1);
        ctx.quadraticCurveTo(mx - px * 0.7, my - py * 0.7, x0 - px, y0 - py);
        ctx.closePath();
      }
      function drawBfly(spr, x, y, sz, flap, ang, a) {
        if (a <= 0) return;
        var f = 0.18 + 0.82 * Math.abs(Math.cos(flap));
        ctx.globalCompositeOperation = 'lighter';
        glowDot(sprCool, x, y, sz * 2.7, 0.75 * a);
        ctx.globalCompositeOperation = 'source-over';
        ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(ang); ctx.scale(f, 1);
        ctx.drawImage(spr, -sz, -sz, sz * 2, sz * 2);
        ctx.restore();
      }
      function littleStar(x, y, r, rot, col, a) {
        if (a <= 0) return;
        ctx.globalCompositeOperation = 'lighter';
        glowDot(sprWarm, x, y, r * 3, 0.5 * a);
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = a;
        starPath(ctx, x, y, r, rot, 0.5, 0.18);
        ctx.fillStyle = col; ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(x - r * 0.15, y - r * 0.2, r * 0.22, 0, TAU); ctx.fill();
        ctx.globalAlpha = 1;
      }

      // ─── the cub ───
      function tailPts(P, wag) {
        var bx = P[0] - 0.21, by = P[1] - 0.04, a1 = P[15] + wag, a2 = a1 + P[16];
        var b1x = bx - Math.cos(a1) * 0.24, b1y = by - Math.sin(a1) * 0.24;
        var b2x = b1x - Math.cos(a2) * 0.3, b2y = b1y - Math.sin(a2) * 0.3;
        return [bx, by, b1x, b1y, b2x, b2y];
      }
      function tailAt(Q, u) { var m = 1 - u; return [m * m * Q[0] + 2 * m * u * Q[2] + u * u * Q[4], m * m * Q[1] + 2 * m * u * Q[3] + u * u * Q[5]]; }
      function tailSil(Q, g, u0) {
        for (var j = Math.round((u0 || 0) * 16); j <= 16; j++) { var u = j / 16, p = tailAt(Q, u); circ(p[0], p[1], lerp(0.066, 0.05, u) + g); }
      }
      function eye(ex, ey, side, F, C) {
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        if (F.eye === 1) {                       // happy ^
          ctx.strokeStyle = C.line; ctx.lineWidth = 0.028;
          ctx.beginPath(); ctx.arc(ex, ey + 0.035, 0.058, Math.PI + 0.35, TAU - 0.35); ctx.stroke();
          return;
        }
        if (F.eye === 2) {                       // squeezed > <
          ctx.strokeStyle = C.line; ctx.lineWidth = 0.028;
          var d = side * -1;                     // the point aims at the nose
          ctx.beginPath(); ctx.moveTo(ex - d * 0.05, ey - 0.045); ctx.lineTo(ex + d * 0.035, ey); ctx.lineTo(ex - d * 0.05, ey + 0.04); ctx.stroke();
          return;
        }
        var o = Math.max(0.08, Math.min(1, F.open)), rx = 0.074, ry = 0.09 * o, cy = ey + 0.09 * (1 - o) * 0.5;
        if (o < 0.2) {
          ctx.strokeStyle = C.line; ctx.lineWidth = 0.024;
          ctx.beginPath(); ctx.arc(ex, ey - 0.02, 0.058, 0.4, Math.PI - 0.4); ctx.stroke();
          return;
        }
        ctx.save();
        ctx.beginPath(); ell(ex, cy, rx, ry, 0); ctx.clip();
        ctx.fillStyle = '#FFFFFF'; ctx.fillRect(ex - rx, cy - ry, rx * 2, ry * 2);
        var ix = ex + F.lx * 0.018 - side * F.cross * 0.036, iy = ey + 0.008 + F.ly * 0.018 + F.cross * 0.018;
        var ig = ctx.createRadialGradient(ix - 0.01, iy + 0.03, 0.004, ix, iy, 0.066);
        ig.addColorStop(0, C.iris0); ig.addColorStop(0.5, C.iris1); ig.addColorStop(1, C.iris2);
        ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(ix, iy, 0.064, 0, TAU); ctx.fill();
        ctx.fillStyle = '#120600'; ctx.beginPath(); ctx.arc(ix, iy - 0.004, 0.034, 0, TAU); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(ix + 0.022, iy - 0.026, 0.024, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(ix - 0.024, iy + 0.024, 0.011, 0, TAU); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = C.line; ctx.lineWidth = 0.022;
        ctx.beginPath(); ctx.ellipse(ex, cy, rx, ry, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
        ctx.lineWidth = 0.012; ctx.strokeStyle = hexA(C.line, 0.6);
        ctx.beginPath(); ctx.ellipse(ex, cy, rx, ry, 0, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
        // a little lash at the outer corner
        ctx.strokeStyle = C.line; ctx.lineWidth = 0.016;
        var lx = ex + side * rx * 0.92, ly = cy - ry * 0.35;
        ctx.beginPath(); ctx.moveTo(lx, ly); ctx.quadraticCurveTo(lx + side * 0.03, ly - 0.01, lx + side * 0.04, ly - 0.04); ctx.stroke();
      }
      function ear(x, y, ang, C, flick) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang + flick);
        ctx.beginPath(); ctx.arc(0, 0, 0.108, 0, TAU);
        ctx.fillStyle = C.line; ctx.lineWidth = 0.06; ctx.strokeStyle = C.line; ctx.stroke(); ctx.fill();
        ctx.fillStyle = C.coat; ctx.beginPath(); ctx.arc(0, 0, 0.1, 0, TAU); ctx.fill();
        ctx.strokeStyle = C.stripe; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.arc(0, 0.005, 0.082, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
        ctx.fillStyle = C.earIn; ctx.beginPath(); ctx.ellipse(0, 0.02, 0.058, 0.064, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 0.012;
        ctx.beginPath(); ctx.moveTo(-0.02, 0.06); ctx.lineTo(-0.035, 0.0); ctx.moveTo(0.005, 0.07); ctx.lineTo(0.0, 0.005); ctx.moveTo(0.028, 0.06); ctx.lineTo(0.04, 0.008); ctx.stroke();
        ctx.restore();
      }
      function headSil(g) {
        circ(0, 0, HR + g);
        ell(-0.2, 0.11, 0.15 + g, 0.12 + g, 0.3); ell(FX * 0.5 + 0.2, 0.11, 0.15 + g, 0.12 + g, -0.3);
      }
      // little fluffy cheek tufts (rounded points)
      var TUFT = [[-0.32, 0.06, -0.4, 0.14, -0.3, 0.165], [-0.28, 0.17, -0.34, 0.24, -0.22, 0.215]];
      function cheekTufts(g) {
        ctx.beginPath();
        for (var sd = -1; sd <= 1; sd += 2) {
          for (var k = 0; k < TUFT.length; k++) {
            var q = TUFT[k], o = FX * 0.25;
            ctx.moveTo(o + sd * -q[0], q[1]); ctx.quadraticCurveTo(o + sd * -(q[0] + q[2]) / 2 * 1.04, (q[1] + q[3]) / 2, o + sd * -q[2], q[3]);
            ctx.quadraticCurveTo(o + sd * -(q[2] + q[4]) / 2 * 1.02, (q[3] + q[5]) / 2 + 0.01, o + sd * -q[4], q[5]); ctx.closePath();
          }
        }
        if (g) { ctx.lineWidth = g * 2; ctx.stroke(); }
        ctx.fill();
      }
      function drawHead(P, F, C) {
        ctx.save(); ctx.translate(P[4], P[5]); ctx.rotate(P[6]);
        ear(FX - 0.235, -0.235, -0.42, C, -F.ear);
        ear(FX + 0.215, -0.245, 0.42, C, F.ear);
        // outline + fill
        ctx.fillStyle = C.line; ctx.strokeStyle = C.line; ctx.lineJoin = 'round';
        ctx.beginPath(); headSil(0.028); ctx.fill(); cheekTufts(0.028);
        var hg = ctx.createRadialGradient(FX - 0.08, -0.16, 0.04, 0, 0.02, 0.44);
        hg.addColorStop(0, C.light); hg.addColorStop(0.55, C.coat); hg.addColorStop(1, C.shade);
        ctx.fillStyle = hg; ctx.beginPath(); headSil(0); ctx.fill(); cheekTufts(0);
        ctx.save(); ctx.beginPath(); headSil(0); ctx.clip();
        // stripes: forehead + sides
        ctx.fillStyle = C.stripe; ctx.beginPath();
        wedge(FX, -HR * 1.02, FX, -HR * 0.6, 0.055);
        wedge(FX - 0.115, -HR * 0.96, FX - 0.075, -HR * 0.64, 0.045);
        wedge(FX + 0.115, -HR * 0.96, FX + 0.075, -HR * 0.64, 0.045);
        wedge(-HR * 1.02, -0.11, -HR * 0.62, -0.07, 0.05); wedge(-HR * 1.0, 0.0, -HR * 0.68, 0.02, 0.045);
        wedge(FX + HR * 1.02, -0.11, FX + HR * 0.62, -0.07, 0.05); wedge(FX + HR * 1.0, 0.0, FX + HR * 0.68, 0.02, 0.045);
        ctx.fill();
        // white brows, muzzle, chin
        ctx.fillStyle = C.white;
        ctx.beginPath(); ell(FX - 0.13, -0.135, 0.06, 0.028, 0.15); ell(FX + 0.13, -0.135, 0.06, 0.028, -0.15); ctx.fill();
        var mg = ctx.createLinearGradient(0, 0.03, 0, 0.24);
        mg.addColorStop(0, C.white); mg.addColorStop(1, C.whiteSh);
        ctx.fillStyle = mg; ctx.beginPath();
        ell(FX - 0.068, 0.115, 0.098, 0.078, 0); ell(FX + 0.068, 0.115, 0.098, 0.078, 0); ell(FX, 0.18, 0.075, 0.06, 0);
        ctx.fill();
        // moon-lit sheen on the crown
        ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.beginPath(); ell(FX - 0.12, -0.23, 0.08, 0.035, -0.45); ctx.fill();
        ctx.restore();
        // eyes
        eye(FX - 0.13, -0.035, -1, F, C);
        eye(FX + 0.13, -0.035, 1, F, C);
        // blush
        ctx.fillStyle = C.blush;
        ctx.beginPath(); ell(FX - 0.215, 0.075, 0.06, 0.034, 0); ell(FX + 0.215, 0.075, 0.06, 0.034, 0); ctx.fill();
        // whisker dots
        ctx.fillStyle = hexA(C.line, 0.55);
        for (var k = 0; k < 3; k++) {
          ctx.beginPath(); ctx.arc(FX - 0.085 - (k % 2) * 0.025, 0.105 + k * 0.022, 0.0085, 0, TAU); ctx.arc(FX + 0.085 + (k % 2) * 0.025, 0.105 + k * 0.022, 0.0085, 0, TAU); ctx.fill();
        }
        // mouth
        ctx.strokeStyle = C.line; ctx.lineWidth = 0.018; ctx.lineCap = 'round';
        if (F.mouth === 0) {
          ctx.beginPath(); ctx.moveTo(FX, 0.085); ctx.lineTo(FX, 0.112);
          ctx.moveTo(FX, 0.112); ctx.quadraticCurveTo(FX - 0.03, 0.142, FX - 0.062, 0.106);
          ctx.moveTo(FX, 0.112); ctx.quadraticCurveTo(FX + 0.03, 0.142, FX + 0.062, 0.106); ctx.stroke();
        } else {
          var mo = Math.max(0.15, F.mo), mw = F.mouth === 1 ? 0.035 : F.mouth === 4 ? 0.06 : 0.065, mh = F.mouth === 1 ? 0.04 : F.mouth === 4 ? 0.045 : 0.075;
          ctx.beginPath();
          if (F.mouth === 4) { ctx.moveTo(FX - mw, 0.105); ctx.quadraticCurveTo(FX, 0.105 + mh * 2.2 * mo, FX + mw, 0.105); ctx.quadraticCurveTo(FX, 0.12, FX - mw, 0.105); }
          else ell(FX, 0.112 + mh * mo * 0.75, mw * (0.6 + 0.4 * mo), mh * mo, 0);
          ctx.fillStyle = '#5E1A1E'; ctx.fill();
          ctx.save(); ctx.clip();
          ctx.fillStyle = '#FF8C9C'; ctx.beginPath(); ell(FX, 0.112 + mh * mo * 1.55, mw * 0.75, mh * mo * 0.6, 0); ctx.fill();
          ctx.restore();
          ctx.stroke();
          if (F.mouth === 3 && mo > 0.3) {          // two tiny fangs
            ctx.fillStyle = '#FFFFFF';
            var fy = 0.112 + mh * mo * 0.75 - mh * mo * 0.92;
            ctx.beginPath(); ctx.moveTo(FX - mw * 0.55, fy); ctx.lineTo(FX - mw * 0.35, fy + 0.03); ctx.lineTo(FX - mw * 0.18, fy + 0.002); ctx.closePath();
            ctx.moveTo(FX + mw * 0.55, fy); ctx.lineTo(FX + mw * 0.35, fy + 0.03); ctx.lineTo(FX + mw * 0.18, fy + 0.002); ctx.closePath(); ctx.fill();
          }
        }
        // nose
        var ng = ctx.createLinearGradient(0, 0.03, 0, 0.09);
        ng.addColorStop(0, C.nose); ng.addColorStop(1, C.noseD);
        ctx.beginPath(); ctx.moveTo(FX - 0.042, 0.04); ctx.quadraticCurveTo(FX, 0.025, FX + 0.042, 0.04);
        ctx.quadraticCurveTo(FX + 0.04, 0.062, FX, 0.088); ctx.quadraticCurveTo(FX - 0.04, 0.062, FX - 0.042, 0.04); ctx.closePath();
        ctx.fillStyle = ng; ctx.fill(); ctx.strokeStyle = hexA(C.line, 0.8); ctx.lineWidth = 0.012; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ell(FX - 0.012, 0.044, 0.014, 0.007, 0); ctx.fill();
        ctx.restore();
      }
      // st: { x (units), lift, rot, sqx, sqy, wag }
      function drawCub(ox, oy, sc, dir, P, R, F, C) {
        var i, k;
        ctx.save();
        ctx.translate(ox, oy); ctx.scale(dir * sc, sc);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        var shd = 1 / (1 + R.lift * 2.4);
        ctx.fillStyle = 'rgba(0,0,0,' + (0.34 * shd).toFixed(3) + ')';
        ctx.beginPath(); ctx.ellipse(0.02, 0.01, 0.5 * shd, 0.065 * shd, 0, 0, TAU); ctx.fill();
        ctx.translate(0, -R.lift); ctx.scale(R.sqx, R.sqy);
        ctx.translate(0, PIVY); ctx.rotate(R.rot); ctx.translate(0, -PIVY);
        var hx = P[0], hy = P[1], cx = P[2], cy = P[3], rH = 0.25, rC = 0.225, LW = 0.028;
        // far legs (behind, a shade darker)
        var ff = [cx - 0.03, cy + 0.08, 0.09, P[9] + 0.02, P[10] - 0.072, 0.076], fh = [hx - 0.06, hy + 0.06, 0.12, P[13] + 0.02, P[14] - 0.072, 0.076];
        ctx.fillStyle = C.line; ctx.beginPath(); chain(ff[0], ff[1], ff[2], ff[3], ff[4], ff[5], LW); chain(fh[0], fh[1], fh[2], fh[3], fh[4], fh[5], LW); ctx.fill();
        ctx.fillStyle = C.far; ctx.beginPath(); chain(ff[0], ff[1], ff[2], ff[3], ff[4], ff[5], 0); chain(fh[0], fh[1], fh[2], fh[3], fh[4], fh[5], 0); ctx.fill();
        ctx.fillStyle = mixHex(C.whiteSh, C.far, 0.25); ctx.beginPath(); circ(ff[3], ff[4], 0.07); circ(fh[3], fh[4], 0.07); ctx.fill();
        // tail with rings and a dark tip
        var Q = tailPts(P, R.wag);
        ctx.fillStyle = C.line; ctx.beginPath(); tailSil(Q, LW); ctx.fill();
        ctx.fillStyle = C.coat; ctx.beginPath(); tailSil(Q, 0); ctx.fill();
        ctx.save(); ctx.beginPath(); tailSil(Q, 0); ctx.clip();
        ctx.fillStyle = C.stripe; ctx.beginPath(); tailSil(Q, 0, 0.82); ctx.fill();
        ctx.beginPath();
        [0.3, 0.5, 0.68].forEach(function (u) {
          var p = tailAt(Q, u), p2 = tailAt(Q, u + 0.02), ta = Math.atan2(p2[1] - p[1], p2[0] - p[0]);
          ell(p[0], p[1], 0.022, 0.08, ta);
        });
        ctx.fill();
        ctx.restore();
        // body (spine chain) — outline, fill, then belly / stripes / shading clipped to it
        var bodySil = function (g) { chain(hx, hy + 0.01, rH, cx, cy, rC, g); circ((hx + cx) / 2, (hy + cy) / 2 + 0.04, (rH + rC) / 2 + g); };
        ctx.fillStyle = C.line; ctx.beginPath(); bodySil(LW); ctx.fill();
        var top0 = Math.min(hy, cy) - rH, bot0 = Math.max(hy, cy) + rH;
        var bg = ctx.createLinearGradient(0, top0, 0, bot0);
        bg.addColorStop(0, C.light); bg.addColorStop(0.45, C.coat); bg.addColorStop(1, C.shade);
        ctx.fillStyle = bg; ctx.beginPath(); bodySil(0); ctx.fill();
        ctx.save(); ctx.beginPath(); bodySil(0); ctx.clip();
        var sx = cx - hx, sy = cy - hy, sl = Math.sqrt(sx * sx + sy * sy) || 1; sx /= sl; sy /= sl;
        var ndx = -sy, ndy = sx;                                   // toward the belly
        if (ndy < 0) { ndx = -ndx; ndy = -ndy; }
        ctx.strokeStyle = C.white; ctx.lineWidth = 0.2;
        ctx.beginPath(); ctx.moveTo(hx + ndx * rH * 0.78, hy + ndy * rH * 0.78); ctx.lineTo(cx + ndx * rC * 0.62 + sx * 0.05, cy + ndy * rC * 0.62 + sy * 0.05); ctx.stroke();
        ctx.fillStyle = C.white; ctx.beginPath(); circ(cx + sx * 0.11 + ndx * 0.06, cy + sy * 0.11 + ndy * 0.06, 0.15); ctx.fill();
        ctx.fillStyle = C.stripe; ctx.beginPath();
        for (k = 0; k < 4; k++) {
          var u = 0.14 + k * 0.2, px = lerp(hx, cx, u), py = lerp(hy, cy, u), rr = lerp(rH, rC, u);
          wedge(px - ndx * rr * 1.1 + sx * 0.02, py - ndy * rr * 1.1 + sy * 0.02, px - ndx * rr * 0.3 - sx * 0.04, py - ndy * rr * 0.3 - sy * 0.04, 0.075);
        }
        // haunch stripes
        for (k = 0; k < 2; k++) {
          var ha = Math.atan2(-sy, -sx) + (k ? -0.55 : 0.1), hdx = Math.cos(ha), hdy = Math.sin(ha);
          wedge(hx + hdx * rH * 1.08, hy + hdy * rH * 1.08, hx + hdx * rH * 0.42, hy + hdy * rH * 0.42, 0.065);
        }
        ctx.fill();
        var sg = ctx.createRadialGradient(cx - 0.05, top0 + 0.08, 0.02, (hx + cx) / 2, (hy + cy) / 2, 0.55);
        sg.addColorStop(0, 'rgba(255,245,220,.22)'); sg.addColorStop(0.6, 'rgba(255,245,220,0)'); sg.addColorStop(1, 'rgba(60,20,0,.18)');
        ctx.fillStyle = sg; ctx.fillRect(Math.min(hx, cx) - 0.4, top0 - 0.1, Math.abs(cx - hx) + 0.8, bot0 - top0 + 0.2);
        ctx.restore();
        // near legs on top of the body: hind first, then the front leg in front of it
        var nf = [cx + 0.04, cy + 0.1, 0.1, P[7] + 0.02, P[8] - 0.075, 0.085], nh = [hx + 0.02, hy + 0.05, 0.14, P[11] + 0.02, P[12] - 0.075, 0.085];
        [nh, nf].forEach(function (L) {
          ctx.fillStyle = C.line; ctx.beginPath(); chain(L[0], L[1], L[2], L[3], L[4], L[5], LW); ctx.fill();
          ctx.fillStyle = C.coat; ctx.beginPath(); chain(L[0], L[1], L[2], L[3], L[4], L[5], 0); ctx.fill();
          ctx.save(); ctx.beginPath(); chain(L[0], L[1], L[2], L[3], L[4], L[5], 0); ctx.clip();
          var lx = L[3] - L[0], ly = L[4] - L[1], ll = Math.sqrt(lx * lx + ly * ly) || 1, pxn = -ly / ll, pyn = lx / ll;
          if (pyn > 0) { pxn = -pxn; pyn = -pyn; }
          var mx = lerp(L[0], L[3], 0.45), my = lerp(L[1], L[4], 0.45);
          ctx.fillStyle = C.stripe; ctx.beginPath();
          wedge(mx + pxn * 0.13, my + pyn * 0.13, mx - pxn * 0.02, my - pyn * 0.02, 0.05); ctx.fill();
          ctx.restore();
          // white paw with toe lines
          ctx.fillStyle = C.line; ctx.beginPath(); circ(L[3], L[4], 0.08 + LW * 0.6); ctx.fill();
          ctx.fillStyle = C.white; ctx.beginPath(); circ(L[3], L[4], 0.08); ctx.fill();
          ctx.strokeStyle = hexA(C.line, 0.6); ctx.lineWidth = 0.012;
          ctx.beginPath(); ctx.moveTo(L[3] + 0.03, L[4] + 0.02); ctx.lineTo(L[3] + 0.045, L[4] + 0.06); ctx.moveTo(L[3] + 0.0, L[4] + 0.035); ctx.lineTo(L[3] + 0.005, L[4] + 0.075); ctx.stroke();
        });
        drawHead(P, F, C);
        ctx.restore();
      }
      // cub-local point → screen (same transform chain as drawCub)
      function cubPt(lx, ly, ox, oy, sc, dir, R, out) {
        var y = ly - PIVY, c = Math.cos(R.rot), sn = Math.sin(R.rot);
        var rx = lx * c - y * sn, ry = lx * sn + y * c + PIVY;
        rx *= R.sqx; ry = ry * R.sqy - R.lift;
        out[0] = ox + dir * sc * rx; out[1] = oy + sc * ry;
        return out;
      }
      function headPt(hx, hy, P, out) {
        var c = Math.cos(P[6]), sn = Math.sin(P[6]);
        out[0] = P[4] + hx * c - hy * sn; out[1] = P[5] + hx * sn + hy * c; return out;
      }

      // ─── cub behaviour ───
      function resetState(R, F) {
        R.lift = 0; R.rot = 0; R.sqx = 1; R.sqy = 1; R.wag = 0;
        F.eye = 0; F.open = 1; F.cross = 0; F.mouth = 0; F.mo = 0; F.ear = 0; F.lx = 0; F.ly = 0;
      }
      function blink(t, at) { var q = (t - at) / 170; return q > 0 && q < 1 ? Math.abs(Math.cos(q * Math.PI)) : 1; }
      function cubMain(t, P, R, F) {
        resetState(R, F);
        var q, e;
        R.x = T.x0;
        if (t < ms(T.wig[0])) {
          mixP(STAND, CROUCH, easeInOut(prog(t, T.crouch)), P);
          R.wag = Math.sin(t * 0.008) * 0.25;
        } else if (t < ms(T.load[0])) {
          copyP(CROUCH, P);
          var w = prog(t, T.wig), ph = w * TAU * 3, sw = Math.sin(ph);
          P[0] += sw * 0.055; P[1] -= Math.abs(sw) * 0.03;
          P[11] += sw * 0.02; P[13] += sw * 0.02;
          P[12] -= Math.max(0, sw) * 0.04; P[14] -= Math.max(0, -sw) * 0.04;
          R.wag = Math.sin(ph + 1.2) * 0.45; R.rot = sw * 0.035;
          F.open = 0.86;
        } else if (t < ms(T.leap[0])) {
          q = prog(t, T.load); e = easeInOut(q);
          mixP(CROUCH, LOAD, e, P);
          R.sqy = 1 - 0.1 * e; R.sqx = 1 + 0.06 * e; F.open = 0.8; R.wag = -0.2 * e;
        } else if (t < ms(T.leap[1])) {
          q = prog(t, T.leap);
          R.x = lerp(T.x0, T.x1, q);
          R.lift = 4 * 0.7 * q * (1 - q);
          if (q < 0.6) mixP(LOAD, LEAP, easeOut(q / 0.3), P); else mixP(LEAP, CROUCH, 0.45 * (q - 0.6) / 0.4, P);
          R.rot = lerp(-0.32, 0.38, easeInOut(q));
          var st = Math.sin(Math.PI * clamp01(q * 1.3)); R.sqx = 1 + 0.12 * st; R.sqy = 1 - 0.08 * st;
          F.mouth = 1; F.mo = 1; R.wag = -0.3;
        } else if (t < ms(T.land[1])) {
          q = prog(t, T.land);
          R.x = T.x1;
          mixP(LEAP_END, CROUCH, easeOut(Math.min(1, q * 1.6)), P);
          var bz = Math.exp(-5 * q) * Math.cos(q * 10);
          R.sqy = 1 - 0.24 * bz; R.sqx = 1 + 0.18 * bz;
          R.rot = 0.38 * (1 - easeOut(q * 1.8));
          F.mouth = 1; F.mo = 0.7; F.ear = 0.35 * bz;
        } else if (t < ms(T.roll[1])) {
          q = prog(t, T.roll); e = easeInOut(q);
          if (q < 0.25) mixP(CROUCH, BALL, easeOut(q / 0.25), P);
          else if (q < 0.78) copyP(BALL, P);
          else mixP(BALL, SIT, easeInOut((q - 0.78) / 0.22), P);
          R.rot = e * TAU; R.x = lerp(T.x1, T.x2, e); R.lift = Math.sin(q * Math.PI) * 0.1;
          F.eye = 2; F.mouth = 4; F.mo = 0.6;
        } else {
          R.x = T.x2;
          var pr = easeInOut(prog(t, T.proud));
          mixP(SIT, PROUD, pr, P);
          if (T.swipe) {
            var swq = prog(t, T.swipe);
            if (swq > 0 && swq < 1) {
              var swv = Math.pow(Math.sin(swq * Math.PI * 2), 2);
              mixP(P, SWIPE, swv, P);
              R.lift = 0.12 * Math.max(0, Math.sin(swq * Math.PI * 2 - 0.4)) * (swq < 0.5 ? 1 : 0.6);
              F.mouth = 4; F.mo = 0.7;
            }
          }
          var tsit = (t - ms(T.sit)) / 1000;
          var bz2 = Math.exp(-7 * tsit) * Math.cos(tsit * 16);
          R.sqy = 1 - 0.13 * bz2; R.sqx = 1 + 0.08 * bz2;
          var br = Math.sin(t * 0.005) * 0.007;
          P[3] += br; P[5] += br;
          R.wag = Math.sin(t * 0.004) * 0.18;
          var tS = ms(T.sneeze);
          if (t < tS) {
            F.cross = easeOut(prog(t, T.cross));
            F.open = Math.min(1, blink(t, ms(T.sit) + 120));
            var ah = prog(t, T.ah);
            if (ah > 0) {
              var ae = easeInOut(ah);
              P[6] -= 0.32 * ae; P[4] -= 0.03 * ae; P[5] -= 0.02 * ae;
              F.open = 1 - 0.42 * ae; F.mouth = 1; F.mo = 0.3 + 0.7 * ae;
              P[6] += Math.sin(t * 0.09) * 0.02 * ae;
              F.ear = -0.15 * ae;
            }
          } else {
            var sq = (t - tS) / 1000;
            var hro = sq < 0.07 ? lerp(-0.32, 0.32, easeOut(sq / 0.07)) : 0.32 * Math.exp(-6 * (sq - 0.07)) * Math.cos((sq - 0.07) * 15);
            P[6] += hro * (1 - pr); P[4] += 0.04 * Math.max(0, hro);
            var sqz = Math.exp(-8 * sq);
            R.sqy *= 1 - 0.1 * sqz; R.sqx *= 1 + 0.07 * sqz;
            F.ear = 0.5 * Math.exp(-5 * sq) * Math.sin(sq * 32);
            if (sq < 0.3) { F.eye = 2; F.mouth = 2; F.mo = sq < 0.16 ? 1 : 1 - (sq - 0.16) / 0.14; }
            else {
              F.open = blink(t, tS + 380) * blink(t, tS + 560);
              P[6] += Math.sin((sq - 0.3) * 22) * 0.06 * Math.exp(-5 * (sq - 0.3)) * (1 - pr);     // a little head shake
              F.mouth = 0;
              if (pr > 0.35) { F.eye = 1; F.mouth = 4; F.mo = 0.6; }
            }
            var rq = (t - ms(T.roar)) / 480;
            if (rq > 0 && rq < 1) { var ro = Math.sin(Math.PI * rq); F.mouth = 3; F.mo = ro; F.eye = 1; P[6] += 0.12 * ro; P[4] += 0.03 * ro; F.ear = -0.25 * ro; R.wag += 0.3 * ro; }
          }
        }
      }
      function cubFriend(t, P, R, F) {
        resetState(R, F);
        var q, e;
        var fIn = -(Lx.halfU + Lx.sh + 1.0);
        R.x = T.xf;
        if (t < ms(T.friend[0])) { R.x = -99; return; }
        if (t < ms(T.friend[1])) {
          q = prog(t, T.friend);
          R.x = lerp(fIn, T.xf, easeOut(q));
          var hp = (q * 2.2) % 1, hop = Math.sin(Math.PI * hp) * (q < 0.91 ? 1 : 0);
          R.lift = hop * 0.34 * (1 - q * 0.4);
          mixP(CROUCH, LEAP, hop, P);
          R.rot = lerp(-0.28, 0.28, hp) * hop;
          F.mouth = 4; F.mo = 0.8; R.wag = -0.2;
        } else if (t < ms(T.fWig[1])) {
          copyP(CROUCH, P);
          var w = prog(t, T.fWig), ph = w * TAU * 2.5, sw = Math.sin(ph);
          P[0] += sw * 0.055; P[1] -= Math.abs(sw) * 0.03;
          R.wag = Math.sin(ph + 1.2) * 0.45; R.rot = sw * 0.035;
          var land = clamp01((t - ms(T.friend[1])) / 250);
          R.sqy = 1 - 0.15 * Math.exp(-6 * land) * (land < 1 ? 1 : 0);
          F.mouth = 4; F.mo = 0.5;
        } else if (t < ms(T.fHop[1])) {
          q = prog(t, T.fHop);
          R.lift = 4 * 0.42 * q * (1 - q);
          if (q < 0.55) mixP(LOAD, SWIPE, easeOut(q / 0.35), P); else mixP(SWIPE, CROUCH, (q - 0.55) / 0.45, P);
          R.rot = lerp(-0.35, 0.15, q);
          F.mouth = 1; F.mo = 1;
        } else {
          q = easeOut(prog(t, T.fSit));
          mixP(CROUCH, SIT, q, P);
          var pr = easeInOut(prog(t, T.proud));
          if (pr > 0) mixP(P, PROUD, pr, P);
          var ts = (t - ms(T.fSit[0])) / 1000;
          var bz = Math.exp(-6 * ts) * Math.cos(ts * 15);
          R.sqy = 1 - 0.1 * bz; R.sqx = 1 + 0.06 * bz;
          P[3] += Math.sin(t * 0.0047 + 1) * 0.007; P[5] += Math.sin(t * 0.0047 + 1) * 0.007;
          R.wag = Math.sin(t * 0.0037 + 2) * 0.2;
          F.open = blink(t, ms(T.fSit[1]) + 200);
          if (pr > 0.4) { F.eye = 1; F.mouth = 4; F.mo = 0.6; }
          var rq = (t - ms(T.fRoar)) / 450;
          if (rq > 0 && rq < 1) { var ro = Math.sin(Math.PI * rq); F.mouth = 3; F.mo = ro; F.eye = 1; P[6] += 0.12 * ro; F.ear = -0.25 * ro; }
        }
      }

      // ─── the butterfly's flight (units from the centre / ground) ───
      var BF = { x: 0, y: 0 };
      function bfPath(t, noseU) {
        var u = t / dur, q;
        var X0 = T.x0, X1 = T.x1, X2 = T.x2;
        var tx = X0 + 0.95, ty = -0.95;
        if (u < T.bfIn) {
          q = easeOut(u / T.bfIn);
          BF.x = lerp(Lx.halfU + 0.4, tx, q); BF.y = lerp(-1.55, ty, q) + Math.sin(q * TAU) * 0.12;
        } else if (u < T.leap[0]) {
          q = (t - ms(T.bfIn)) / 1000;
          BF.x = tx + 0.14 * Math.sin(q * 5.5); BF.y = ty + 0.09 * Math.sin(q * 11) - 0.05 * (1 - Math.cos(q * 3));
        } else {
          var ql = (ms(T.leap[0]) - ms(T.bfIn)) / 1000;
          var ax = tx + 0.14 * Math.sin(ql * 5.5), ay = ty + 0.09 * Math.sin(ql * 11) - 0.05 * (1 - Math.cos(ql * 3));
          var dx = X1 - 0.4, dy = -1.8;
          if (u < T.hover[0]) {
            q = easeOut(prog(t, [T.leap[0], T.hover[0]]));
            var m = 1 - q, c1x = X1 + 0.45, c1y = -2.05;
            BF.x = m * m * ax + 2 * m * q * c1x + q * q * dx; BF.y = m * m * ay + 2 * m * q * c1y + q * q * dy;
          } else if (u < T.desc[0]) {
            q = prog(t, T.hover);
            BF.x = lerp(dx, X2 - 0.15, easeInOut(q)) + 0.16 * Math.sin(q * TAU * 1.5);
            BF.y = dy + 0.1 * Math.sin(q * TAU * 2) - 0.04 * Math.sin(q * Math.PI);
          } else {
            q = prog(t, T.desc);
            var hx = X2 - 0.15, hy = dy, e = easeInOut(q);
            BF.x = lerp(hx, noseU[0], e) + 0.12 * Math.sin(q * TAU * 1.2) * (1 - q);
            BF.y = lerp(hy, noseU[1], e) - 0.05 * Math.sin(q * Math.PI);
          }
        }
        return BF;
      }

      // ─── per-frame state buffers ───
      var P1 = copyP(STAND, []), R1 = { x: 0 }, F1 = {}, P2 = copyP(CROUCH, []), R2 = { x: -99 }, F2 = {};
      var Pt = copyP(STAND, []), Rt = { x: 0 }, Ft = {};
      var tmp = [0, 0], tmp2 = [0, 0];
      // nose / mouth of the main cub at the sneeze and the roar (deterministic poses → computed once, in units)
      function featureAt(t, hx, hy) {
        cubMain(t, Pt, Rt, Ft);
        headPt(hx, hy, Pt, tmp2);
        cubPt(tmp2[0], tmp2[1], 0, 0, 1, 1, Rt, tmp);
        return [Rt.x + tmp[0], tmp[1]];
      }
      var NOSE_S = featureAt(ms(T.sneeze), FX, 0.06), MOUTH_R = featureAt(ms(T.roar) + 120, FX, 0.14);
      var fMouth = null;
      if (isSuper) {
        cubFriend(ms(T.fRoar) + 110, Pt, Rt, Ft);
        headPt(FX, 0.14, Pt, tmp2); cubPt(tmp2[0], tmp2[1], 0, 0, 1, 1, Rt, tmp);
        fMouth = [T.xf + tmp[0], tmp[1]];
      }
      function lightPos(L, t, out) {
        var s = Lx.s, tS = ms(T.sneeze), tau = (t - tS) / 1000;
        var bx = NOSE_S[0] + Math.cos(L.a) * L.v * (1 - Math.exp(-4 * tau)), by = NOSE_S[1] + Math.sin(L.a) * L.v * (1 - Math.exp(-4 * tau));
        var ox = Lx.hcx + L.rx * Math.sin(t * 0.001 * L.w1 + L.ph), oy = L.oy + L.ry * Math.sin(t * 0.001 * L.w2 + L.ph * 1.7);
        var k = clamp01((tau - 0.35) / 0.7); k = k * k * (3 - 2 * k);
        var x = lerp(bx, ox, k), y = lerp(by, oy, k);
        var hq = prog(t, T.heart), he = easeInOut(hq);
        if (hq > 0) {
          var hp = HEART.pts[L.idx], tx = Lx.hcx + hp[0] * Lx.hk, ty = Lx.hcy + hp[1] * Lx.hk;
          var sp = (1 - he) * 0.35, sa = t * 0.006 + L.ph;
          x = lerp(x, tx, he) + Math.cos(sa) * sp * Math.sin(he * Math.PI); y = lerp(y, ty, he) + Math.sin(sa) * sp * 0.6 * Math.sin(he * Math.PI);
        }
        out[0] = Lx.ax + x * s; out[1] = Lx.gy + y * s;
        return out;
      }
      for (var lj = 0; lj < lights.length; lj++) lights[lj].idx = lj;

      var raf = 0, killed = false, t0 = performance.now();
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280);
        cv.style.opacity = Math.min(clamp01(t / 220), gFade).toFixed(3);
        ctx.clearRect(0, 0, W, H);
        var s = Lx.s, cx = Lx.ax, gy = Lx.gy, i, k;
        var tS = ms(T.sneeze), sinceS = t - tS;

        // 1. sky, jungle, clearing
        ctx.drawImage(back, 0, 0, W, H);
        for (i = 0; i < bgStars.length; i++) {
          var s0 = bgStars[i], kk = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t / 1000 * s0.rate + s0.tw));
          ctx.fillStyle = hexA(s0.color, 0.7 * kk);
          sparkPath(ctx, s0.x * W, s0.y * (gy - 1.3 * s), s0.size * 2.3 * unit + 0.5); ctx.fill();
        }
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < MUSH.length; i++) glowDot(sprCool, MUSH[i][0], MUSH[i][1], MUSH[i][2] * 3, 0.25 + 0.15 * Math.sin(t * 0.004 + i));
        ctx.globalCompositeOperation = 'source-over';

        // 2. cub states, the butterfly
        cubMain(t, P1, R1, F1);
        if (isSuper) cubFriend(t, P2, R2, F2);
        var ox1 = cx + R1.x * s;
        headPt(FX, 0.01, P1, tmp2); cubPt(tmp2[0], tmp2[1], 0, 0, 1, 1, R1, tmp);
        var noseU = [R1.x + tmp[0], tmp[1]];
        var bfx = 0, bfy = 0, bfA = 0, perched = false;
        if (t < tS) {
          perched = t > ms(T.desc[1]);
          bfPath(t, noseU);
          bfx = cx + (perched ? noseU[0] : BF.x) * s; bfy = gy + (perched ? noseU[1] : BF.y) * s;
          bfA = clamp01(t / 250);
        }
        // where the cubs look
        var lookX = bfx, lookY = bfy;
        if (t >= tS) {
          if (isSuper && sinceS > 300) { lookX = cx + Lx.hcx * s; lookY = gy + (Lx.hcy + 2) * s; }
          else { lookX = ox1 + 2 * s; lookY = gy - 1.1 * s; }
        }
        function aim(F, P, R, ox, dir, tx, ty) {
          headPt(FX, -0.03, P, tmp2); cubPt(tmp2[0], tmp2[1], ox, gy, s, dir, R, tmp);
          var dx = (tx - tmp[0]) * dir, dy = ty - tmp[1], a = Math.atan2(dy, dx) - R.rot - P[6];
          F.lx = Math.cos(a); F.ly = Math.sin(a);
        }
        aim(F1, P1, R1, ox1, 1, lookX, lookY);

        // 3. super: leaves whirling behind the cubs
        var pairX = isSuper ? (T.xf + T.x2) / 2 : 0;
        function drawLeaves(frontSide) {
          var wq = prog(t, T.whirl), tau = (t - ms(T.whirl[0])) / 1000;
          if (wq <= 0) return;
          for (var j = 0; j < leaves.length; j++) {
            var L = leaves[j], lq = clamp01((wq - L.dl) / (1 - L.dl));
            if (lq <= 0) continue;
            var th = L.th + L.w * tau, depth = Math.sin(th);
            if ((depth > 0) !== frontSide) continue;
            var env = Math.sin(lq * Math.PI), rad = L.r * (0.55 + 0.45 * env);
            var lx = cx + (pairX + rad * Math.cos(th)) * s;
            var ly = gy + (-0.08 - (0.25 + 1.15 * L.h) * Math.pow(env, 0.8) + rad * 0.2 * depth) * s;
            var la = clamp01(lq * 6) * clamp01((1 - lq) * 5) * (0.75 + 0.25 * depth);
            if (la <= 0) continue;
            var lsz = L.size * s * (0.85 + 0.15 * depth);
            ctx.save(); ctx.translate(lx, ly); ctx.rotate(L.spin * tau + th); ctx.scale(1, 0.4 + 0.6 * Math.abs(Math.cos(tau * 5 + L.flip)));
            ctx.globalAlpha = la;
            ctx.fillStyle = L.col;
            ctx.beginPath(); ctx.moveTo(-lsz, 0); ctx.quadraticCurveTo(0, -lsz * 0.62, lsz, 0); ctx.quadraticCurveTo(0, lsz * 0.62, -lsz, 0); ctx.fill();
            ctx.strokeStyle = 'rgba(230,255,220,.55)'; ctx.lineWidth = Math.max(0.6, lsz * 0.08);
            ctx.beginPath(); ctx.moveTo(-lsz * 0.85, 0); ctx.lineTo(lsz * 0.8, 0); ctx.stroke();
            ctx.restore();
          }
        }
        if (isSuper) {
          drawLeaves(false);
          // a soft swirl of wind
          var wq2 = prog(t, T.whirl);
          if (wq2 > 0 && wq2 < 1) {
            ctx.strokeStyle = hexA('#DFFFF0', 0.16 * Math.sin(wq2 * Math.PI)); ctx.lineWidth = Math.max(1, 2 * unit);
            for (k = 0; k < 3; k++) {
              var a0 = t * 0.006 + k * 2.1;
              ctx.beginPath(); ctx.ellipse(cx + pairX * s, gy - (0.35 + k * 0.32) * s, (1.25 - k * 0.15) * s, (0.22 - k * 0.03) * s, 0, a0, a0 + 1.6); ctx.stroke();
            }
          }
        }

        // 4. the cubs (the little white friend in front)
        drawCub(ox1, gy, s, 1, P1, R1, F1, ORANGE);
        if (isSuper && R2.x > -50) {
          var ox2 = cx + R2.x * s;
          aim(F2, P2, R2, ox2, 1, t > ms(T.fSit[0]) ? cx + Lx.hcx * s : cx + (Lx.hcx + 0.3) * s, gy + (t > ms(T.fSit[0]) ? Lx.hcy + 2 : -1.6) * s);
          drawCub(ox2, gy, s * 0.9, 1, P2, R2, F2, SNOW);
        }
        if (isSuper) drawLeaves(true);

        // 5. the butterfly of light
        if (t < tS) {
          var dq = prog(t, T.desc);
          var flap = perched ? 1.22 + 0.22 * Math.sin(t * 0.005) : t * 0.024 * (1 - 0.4 * dq);
          var tilt = perched ? P1[6] * 0.6 : Math.sin(t * 0.005) * 0.25 * (1 - dq) + 0.15 * (1 - dq);
          drawBfly(bfSpr, bfx, bfy, lerp(0.13, 0.095, easeInOut(dq)) * s, flap, tilt, bfA);
          // glitter dust behind it
          if (!perched) {
            ctx.globalCompositeOperation = 'lighter';
            for (k = 1; k <= 5; k++) {
              var tk = t - k * 70; if (tk < 0) break;
              var px0, py0;
              if (tk > ms(T.desc[1])) { px0 = noseU[0]; py0 = noseU[1]; } else { bfPath(tk, noseU); px0 = BF.x; py0 = BF.y; }
              var dz = 0.5 + 0.5 * Math.sin(t * 0.02 + k * 1.7);
              ctx.fillStyle = hexA(k % 2 ? '#FFFFFF' : bfCol, 0.6 * (1 - k / 6) * dz);
              sparkPath(ctx, cx + px0 * s, gy + py0 * s + k * 0.015 * s, (0.035 - k * 0.004) * s); ctx.fill();
            }
            ctx.globalCompositeOperation = 'source-over';
          }
        }

        // 6. "ah… ah…" — achoo! puff + burst of sparkles from the nose
        if (t > ms(T.ah[0]) && t < tS) {
          var aq = prog(t, T.ah);
          ctx.fillStyle = hexA('#FFFFFF', 0.85 * aq);
          var nx0 = cx + noseU[0] * s, ny0 = gy + noseU[1] * s;
          sparkPath(ctx, nx0 + 0.2 * s, ny0 - 0.25 * s - aq * 0.05 * s, (0.02 + 0.03 * aq) * s * (0.8 + 0.2 * Math.sin(t * 0.03))); ctx.fill();
        }
        if (sinceS > 0) {
          var bx = cx + NOSE_S[0] * s, by = gy + NOSE_S[1] * s, bt = sinceS / 1000;
          ctx.globalCompositeOperation = 'lighter';
          var fq = sinceS / 420;
          if (fq < 1) {
            glowDot(sprWarm, bx + (0.24 + 0.22 * easeOut(fq)) * s, by - 0.05 * s, s * (0.16 + 0.38 * easeOut(fq)), 0.72 * Math.pow(1 - fq, 1.6));
            glowDot(sprCool, bx + 0.08 * s, by, s * 0.12, 0.8 * (1 - fq));
          }
          ctx.globalCompositeOperation = 'source-over';
          // puff cloud
          var pq = sinceS / 650;
          if (pq < 1) {
            for (k = 0; k < puffs.length; k++) {
              var Pf = puffs[k], pd = (0.08 + Pf.d * easeOut(pq * 1.6)) * s;
              ctx.fillStyle = hexA('#F4FBFF', 0.55 * (1 - pq) * (1 - pq));
              ctx.beginPath(); ctx.arc(bx + Math.cos(Pf.a) * pd + 0.05 * s, by + Math.sin(Pf.a) * pd, Pf.r * s * (0.6 + 0.8 * easeOut(pq)), 0, TAU); ctx.fill();
            }
          }
          var dd = 1 - Math.exp(-4.2 * bt);
          for (k = 0; k < sneezeP.length; k++) {
            var Sp = sneezeP[k];
            var spx = bx + Math.cos(Sp.a) * Sp.v * 1.05 * s * dd, spy = by + Math.sin(Sp.a) * Sp.v * 0.8 * s * dd + 0.2 * s * bt * bt;
            var sa2 = clamp01(sinceS / 60) * clamp01(1 - (bt - (isSuper ? 0.9 : 0.75)) / 0.5);
            if (sa2 <= 0) continue;
            var stw = 0.65 + 0.35 * Math.sin(t / 1000 * Sp.rate + Sp.tw), ssz = Sp.size * s;
            if (Sp.kind === 0) littleStar(spx, spy, ssz * 1.1, Sp.rot + Sp.vr * bt, Sp.col === '#FFFFFF' ? '#FFF4C0' : Sp.col, sa2 * stw);
            else {
              ctx.globalCompositeOperation = 'lighter';
              if (Sp.kind === 1) glowDot(sprCool, spx, spy, ssz * 2.2, 0.5 * sa2);
              ctx.fillStyle = hexA(Sp.col, sa2 * stw); sparkPath(ctx, spx, spy, ssz * (Sp.kind === 1 ? 1.4 : 0.9) * stw); ctx.fill();
              ctx.globalCompositeOperation = 'source-over';
            }
          }
        }

        // 7. a tiny roar: a puff of little stars (and the friend's echo in super)
        function roarPuff(mx, my, at, sc2) {
          var rq = (t - at) / 900;
          if (rq <= 0 || rq >= 1) return;
          var x0 = cx + mx * s, y0 = gy + my * s, e = easeOut(rq * 1.4);
          ctx.strokeStyle = hexA('#FFFFFF', 0.6 * (1 - rq)); ctx.lineWidth = Math.max(1, 2 * unit * sc2); ctx.lineCap = 'round';
          for (k = 0; k < 3; k++) {
            var rr = (0.12 + 0.1 * k + 0.18 * e) * s * sc2;
            ctx.beginPath(); ctx.arc(x0, y0, rr, -0.75, 0.15); ctx.stroke();
          }
          for (k = 0; k < roarP.length; k++) {
            var Rp = roarP[k], d = Rp.v * e * s * sc2;
            littleStar(x0 + Math.cos(Rp.a) * d + 0.04 * s, y0 + Math.sin(Rp.a) * d, Rp.size * s * sc2 * (1 - rq * 0.4), rq * 3 + k, Rp.col === '#FFFFFF' ? '#FFF6CC' : Rp.col, clamp01((1 - rq) * 2.2));
          }
        }
        roarPuff(MOUTH_R[0], MOUTH_R[1], ms(T.roar) + 60, 1);
        if (fMouth) roarPuff(fMouth[0], fMouth[1], ms(T.fRoar) + 60, 0.75);

        // 8. super: the lights flutter, then swirl into a glowing heart above the cubs
        if (isSuper && sinceS > 0) {
          var hq2 = prog(t, T.heart), hDone = clamp01((t - ms(T.heart[1])) / 400);
          var beat = 1 + 0.06 * Math.pow(Math.max(0, Math.sin((t - ms(T.heart[1])) * 0.008)), 4) * hDone;
          if (hDone > 0) {
            ctx.save();
            var hcx = cx + Lx.hcx * s, hcy = gy + Lx.hcy * s;
            ctx.translate(hcx, hcy + 3 * Lx.hk * s); ctx.scale(beat, beat); ctx.translate(-hcx, -hcy - 3 * Lx.hk * s);
            ctx.globalCompositeOperation = 'lighter';
            ctx.beginPath();
            for (k = 0; k < HEART.out.length; k++) {
              var ho = HEART.out[k], hx2 = hcx + ho[0] * Lx.hk * s, hy2 = hcy + ho[1] * Lx.hk * s;
              if (k) ctx.lineTo(hx2, hy2); else ctx.moveTo(hx2, hy2);
            }
            ctx.closePath();
            var hg2 = ctx.createRadialGradient(hcx - 4 * Lx.hk * s, hcy, 0, hcx, hcy + 2 * Lx.hk * s, 18 * Lx.hk * s);
            hg2.addColorStop(0, hexA(heartHi, 0.5 * hDone)); hg2.addColorStop(0.6, hexA(heartCol, 0.3 * hDone)); hg2.addColorStop(1, hexA(primary, 0.12 * hDone));
            ctx.fillStyle = hg2; ctx.fill();
            ctx.lineJoin = 'round';
            ctx.strokeStyle = hexA(heartCol, 0.35 * hDone); ctx.lineWidth = 0.07 * s; ctx.stroke();
            ctx.strokeStyle = hexA('#FFF2F8', 0.9 * hDone); ctx.lineWidth = Math.max(1.5, 0.016 * s); ctx.stroke();
            ctx.restore();
          }
          for (i = 0; i < lights.length; i++) {
            var Lg = lights[i];
            lightPos(Lg, t, tmp);
            var la2 = clamp01(sinceS / 200) * (sinceS < 380 ? 0.6 + 0.4 * sinceS / 380 : 1);
            var lfl = t * 0.02 * (1 - 0.6 * clamp01(hq2 * 1.5)) + Lg.flap;
            if (hDone > 0) {
              var tw3 = 0.7 + 0.3 * Math.sin(t * 0.01 + i);
              ctx.globalCompositeOperation = 'lighter';
              glowDot(sprPink, tmp[0], tmp[1], Lg.sz * s * 3.2 * beat, 0.6 * tw3 * hDone);
              ctx.globalCompositeOperation = 'source-over';
            }
            drawBfly(miniSpr, tmp[0], tmp[1], Lg.sz * s * 1.5, lfl, Math.sin(t * 0.004 + i) * 0.3, la2);
          }
        }

        // 9. foreground leaves, fireflies
        ctx.drawImage(front, 0, Lx.frY * DPR, front.width, Math.max(1, (H - Lx.frY) * DPR), 0, Lx.frY, W, H - Lx.frY);
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < flies.length; i++) {
          var Fy = flies[i];
          var fxp = cx + Fy.hx * s + Math.sin(t * 0.0011 * Fy.sp + Fy.ph) * 0.14 * s;
          var fyp = Math.max(Lx.top + 12, gy + Fy.hy * s + Math.cos(t * 0.0014 * Fy.sp + Fy.ph * 1.3) * 0.1 * s);
          var fb = (0.4 + 0.6 * Math.pow(0.5 + 0.5 * Math.sin(t * 0.001 * Fy.bl + Fy.ph), 2)) * clamp01(t / 400);
          glowDot(sprFly, fxp, fyp, 10 * unit * Fy.r + 4, fb * 0.75);
          ctx.fillStyle = 'rgba(250,255,215,' + fb.toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(fxp, fyp, 1.5 * unit * Fy.r + 0.6, 0, TAU); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';

        // 10. praise + points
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
        back.width = back.height = 0; front.width = front.height = 0;
        bfSpr = miniSpr = null; sprWarm = sprCool = sprPink = sprFly = null;
      };
    }
  });
})();
