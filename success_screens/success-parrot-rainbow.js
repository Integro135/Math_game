/* success-parrot-rainbow.js — מסך הצלחה: תֻּכִּי צִבְעוֹנִי 🦜
   ג'ונגל טרופי בערב חמים: תוכי מקאו חמוד (מבט חזית: גוף ארגמני עגול ונפוח,
   ראש גדול עם כתמי פנים לבנים, עיניים גדולות ונוצצות עם ניצוצות, לחיים ורודות
   ומקור מעוקל בצבע שנהב; בכנפיים המקופלות פס אדום, פס צהוב ונוצות כחולות, וזנב
   ארוך אדום-כחול) יושב על ענף עבה עם טחב, עלים מבריקים ופרחי היביסקוס, בין
   עלי דקל כהים וגחליליות. הוא מנענע את הראש לקצב (ארבע נקישות קטנות), מתנפח
   ומנער את הנוצות — ואז פורש כנפיים לרוחב: הנוצות הכחולות נפתחות אחת-אחת
   למניפת קשת מלאה (אדום ← כתום ← צהוב ← ירוק ← טורקיז ← כחול ← סגול) בהבזק
   אור והילת קשת, נוצות קשת קטנות ונצנצים עפים החוצה, והוא פותח מקור ושורק —
   תווים מנצנצים יוצאים מהמקור לשני הצדדים ועולים בין הכנפיים, ובסוף עיניים
   צוחקות.
   בסופר: אחרי השריקה הוא מקפל את הכנפיים, שתי ציפורי אהבה ירוקות עם פרצוף
   אפרסק עפות פנימה משני הצדדים (כנפיים מרפרפות), נוחתות על הענף משני צדיו
   ומתכרבלות אליו עם לבבות קטנים, ונוצות קשת מסתחררות מלמטה ומתחברות לזר
   בצורת לב גדול וזוהר שפועם סביב שלושתם.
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
  function heartShape(ctx, x, y, r) {          // small filled heart, point down, centred on (x,y)
    ctx.beginPath();
    ctx.moveTo(x, y + r * 0.9);
    ctx.bezierCurveTo(x - r * 1.25, y + r * 0.05, x - r * 0.75, y - r * 1.05, x, y - r * 0.45);
    ctx.bezierCurveTo(x + r * 0.75, y - r * 1.05, x + r * 1.25, y + r * 0.05, x, y + r * 0.9);
    ctx.closePath();
  }
  // a feather 1 unit long along +x (quill at the origin), half-width w
  function featherPath(c, w) {
    c.beginPath();
    c.moveTo(0, -w * 0.32);
    c.bezierCurveTo(0.26, -w * 1.08, 0.7, -w * 1.06, 0.94, -w * 0.46);
    c.quadraticCurveTo(1.04, 0, 0.94, w * 0.46);
    c.bezierCurveTo(0.7, w * 1.06, 0.26, w * 1.08, 0, w * 0.32);
    c.closePath();
  }

  // ─── the macaw, in "parrot units" (1 = s px), origin on the perch between the feet, y down ───
  var RAINBOW = ['#FF4A5E', '#FF8A38', '#FFD23A', '#6FD85A', '#23C6B2', '#3D8AFF', '#7A5CFF', '#CB62FF'];
  var NF = 8;                                   // flight feathers per wing (outermost k = 0 … innermost)
  var SH = [0.2, -0.74];                        // right shoulder (the left one is mirrored)
  var ARM_FOLD = 1.5, ARM_L0 = 0.22, ARM_L1 = 0.6;
  var FL = [1.0, 0.98, 0.95, 0.9, 0.84, 0.78, 0.72, 0.66];
  var FW = 0.15;
  function thS(k) { return lerp(-0.3, 1.85, k / (NF - 1)); }   // fan angle (spread) relative to the arm
  function thF(k) { return lerp(-0.42, 0.16, k / (NF - 1)); }  // … folded
  function attU(k) { return lerp(1.0, 0.12, k / (NF - 1)); }   // where along the arm the quill sits
  function wingReach(arm) {                     // spread-wing extent (units): max x, min y over the feather tips
    var mx = 0, my = 0;
    for (var k = 0; k < NF; k++) {
      var u = attU(k) * ARM_L1, a = arm + thS(k), L = FL[k] * 1.03;
      var x = SH[0] + Math.cos(arm) * u + Math.cos(a) * L, y = SH[1] + Math.sin(arm) * u + Math.sin(a) * L;
      mx = Math.max(mx, x + FW * 0.7); my = Math.min(my, y - FW * 0.7);
    }
    return { x: mx, y: my };
  }
  // big heart (super): NH points evenly spaced by arc length (from the top dip, clockwise) + tangent angles
  var NH = 40;
  var HEART = (function () {
    var N = 720, xs = [], ys = [], cl = [0], i, j = 0, k;
    for (i = 0; i <= N; i++) {
      var t = i / N * TAU, sn = Math.sin(t);
      xs.push(16 * sn * sn * sn);
      ys.push(-(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)));
      if (i) cl.push(cl[i - 1] + Math.sqrt((xs[i] - xs[i - 1]) * (xs[i] - xs[i - 1]) + (ys[i] - ys[i - 1]) * (ys[i] - ys[i - 1])));
    }
    var tot = cl[N], pts = [], out = [], top = 1e9, bot = -1e9;
    for (k = 0; k < NH; k++) {
      var want = tot * (k + 0.5) / NH;
      while (cl[j + 1] < want) j++;
      var f = (want - cl[j]) / ((cl[j + 1] - cl[j]) || 1);
      pts.push([lerp(xs[j], xs[j + 1], f), lerp(ys[j], ys[j + 1], f), Math.atan2(ys[j + 1] - ys[j], xs[j + 1] - xs[j])]);
    }
    for (k = 0; k < N; k += 8) out.push([xs[k], ys[k]]);
    for (k = 0; k <= N; k++) { top = Math.min(top, ys[k]); bot = Math.max(bot, ys[k]); }
    return { pts: pts, out: out, top: top, bot: bot };
  })();

  window.SUCCESS.styles.push({
    name: 'parrot-rainbow',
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
      var flowerCol = mixHex('#FF3D7A', primary, 0.2);
      var heartCol = mixHex('#FF6FAE', primary, 0.3);

      // ─── timeline (fractions of dur) ───
      var T = isSuper
        ? { beats: [0.03, 0.075, 0.12, 0.165], beatLen: 0.042, fluff: [0.19, 0.26], spread: [0.265, 0.335], burst: 0.318, txt: 0.3,
            whistle: [0.34, 0.49], fold: [0.49, 0.565], birds: [0.44, 0.59], heart: [0.6, 0.765], blink: 0.62,
            happy: [[0.8, 1.01]], lookUp: [0.34, 0.47] }
        : { beats: [0.04, 0.11, 0.18, 0.25], beatLen: 0.064, fluff: [0.28, 0.38], spread: [0.39, 0.5], burst: 0.475, txt: 0.44,
            whistle: [0.5, 0.75], fold: null, birds: null, heart: null, blink: 0.36,
            happy: [[0.79, 1.01]], lookUp: [0.5, 0.72] };
      function ms(f) { return f * dur; }
      function prog(t, r) { return r ? clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)) : 0; }

      // ─── canvas, DPR-aware, re-fitted on resize ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var back = document.createElement('canvas'), mid = document.createElement('canvas'), front = document.createElement('canvas');
      var W = 0, H = 0, unit = 1, DPR = 1;
      var Lx = {};
      var SPR = {};

      function brTop(x) { var d = (x - Lx.px) / Lx.s; return Lx.py + Lx.s * (0.04 * d * d - 0.025 * d); }
      function brThick(x) { var d = (x - Lx.px) / Lx.s; return Lx.s * (0.15 + 0.07 * clamp01(-d / 3)); }

      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        var top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        var port = clamp01((H / W - 0.9) / 0.9);
        Lx.armS = lerp(-0.42, -0.98, port);
        var rch = wingReach(Lx.armS);
        var upU = Math.max(-rch.y + 0.06, 1.72), downU = 0.92;
        var halfW = Math.max(rch.x + 0.06, 1.12);
        var s = Math.min((H * 0.965 - top) / (upU + downU), (W * 0.485) / halfW, H * 0.27);
        var py = top + upU * s + Math.max(0, H * 0.965 - top - (upU + downU) * s) * 0.55;
        Lx.s = s; Lx.px = W * 0.5; Lx.py = py; Lx.top = top; Lx.upU = upU; Lx.halfU = W * 0.5 / s;
        Lx.noteTop = -(upU - 0.04);
        // super heart: a feather wreath framing the three birds, its top lobes under the clear line
        var hTop = -(upU - 0.27), hBot = 0.86;
        var hk = Math.min((hBot - hTop) / (HEART.bot - HEART.top), (Lx.halfU - 0.2) / 16);
        Lx.hk = hk; Lx.hcy = hTop - HEART.top * hk;
        Lx.lbX = Math.min(0.66, Lx.halfU - 0.3);
      }

      // ─── feather sprites (pre-rendered at the current scale; drawn rotated with drawImage) ───
      function mkFeather(c0, c1, c2, w, Lnom, lwU, line, quill) {
        var lp = Math.max(8, Lnom * Lx.s * DPR), pad = Math.ceil(lp * (quill ? 0.2 : 0.05)) + 2, hh = Math.ceil(lp * w * 1.12) + pad;
        var c = document.createElement('canvas');
        c.width = Math.ceil(lp * 1.05) + pad * 2; c.height = hh * 2;
        var g = c.getContext('2d');
        g.translate(pad, hh); g.scale(lp, lp);
        g.lineJoin = 'round'; g.lineCap = 'round';
        if (quill) {                              // a little bare quill for the loose feathers
          g.strokeStyle = line; g.lineWidth = lwU * 2.2 / Lnom;
          g.beginPath(); g.moveTo(-0.16, 0.02); g.quadraticCurveTo(-0.06, 0.012, 0.05, 0); g.stroke();
          g.strokeStyle = mixHex(c0, '#FFFFFF', 0.4); g.lineWidth = lwU * 1.1 / Lnom; g.stroke();
        }
        var gr = g.createLinearGradient(0, 0, 1, 0);
        gr.addColorStop(0, c0); gr.addColorStop(0.5, c1); gr.addColorStop(1, c2);
        featherPath(g, w); g.fillStyle = gr; g.fill();
        g.save(); g.clip();
        g.fillStyle = 'rgba(40,0,70,.13)'; g.fillRect(0, w * 0.15, 1.1, w * 1.2);        // soft shade on the lower vane
        g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(0, -w * 1.2, 1.1, w * 0.75);   // light on the upper vane
        g.restore();
        featherPath(g, w);
        g.lineWidth = lwU / Lnom; g.strokeStyle = line; g.stroke();
        g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = lwU * 0.55 / Lnom;
        g.beginPath(); g.moveTo(0.05, 0); g.quadraticCurveTo(0.5, -w * 0.1, 0.86, -w * 0.02); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = lwU * 0.8 / Lnom;
        g.beginPath(); g.moveTo(0.22, -w * 0.62); g.quadraticCurveTo(0.55, -w * 0.82, 0.8, -w * 0.5); g.stroke();
        return { c: c, x0: -pad / lp, y0: -hh / lp, w: c.width / lp, h: c.height / lp };
      }
      function buildSprites() {
        var FL_LINE = 'rgba(32,12,48,.8)';
        SPR.rb = RAINBOW.map(function (c) { return mkFeather(mixHex(c, '#FFFFFF', 0.45), c, mixHex(c, '#1B0B33', 0.2), FW, 1.0, 0.02, FL_LINE); });
        SPR.blue = mkFeather('#8DCBFF', '#2F7DEB', '#1E4DB0', FW, 1.0, 0.02, FL_LINE);
        SPR.yel = mkFeather('#FFF4AE', '#FFD43B', '#F4A520', 0.3, 0.38, 0.017, FL_LINE);
        SPR.red = mkFeather('#FF8A70', '#E8323C', '#C01E36', 0.38, 0.28, 0.017, FL_LINE);
        SPR.tailC = mkFeather('#FF6B55', '#E8323C', '#2F72E8', 0.12, 0.9, 0.022, FL_LINE);
        SPR.tailS = mkFeather('#E8323C', '#3D8AFF', '#1E4DB0', 0.13, 0.75, 0.022, FL_LINE);
        SPR.loose = RAINBOW.map(function (c) { return mkFeather(mixHex(c, '#FFFFFF', 0.55), c, mixHex(c, '#1B0B33', 0.15), 0.21, 0.26, 0.011, FL_LINE, true); });
        // the soft rainbow behind the open wings (8 concentric bands), drawn with 'lighter'
        var R0 = (Lx.upU - 0.5) * Lx.s, bw = 0.075 * Lx.s, rs = Math.ceil((R0 + bw) * DPR) + 2;
        var rc = document.createElement('canvas'); rc.width = rs * 2; rc.height = rs + Math.ceil(0.25 * Lx.s * DPR);
        var rg = rc.getContext('2d'); rg.translate(rs, rs); rg.scale(DPR, DPR);
        for (var k = 0; k < NF; k++) {
          rg.strokeStyle = hexA(RAINBOW[k], 1); rg.lineWidth = bw;
          rg.beginPath(); rg.arc(0, 0, R0 * (1 - k * 0.075), Math.PI * 1.04, Math.PI * 1.96); rg.stroke();
        }
        SPR.arc = { c: rc, r: rs / DPR, h: rc.height / DPR };
      }
      function spr(S, x, y, ang, L, a) {
        if (a !== undefined && a <= 0.004) return;
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
        if (a !== undefined && a < 1) ctx.globalAlpha *= a;
        ctx.drawImage(S.c, S.x0 * L, S.y0 * L, S.w * L, S.h * L);
        ctx.restore();
      }

      // ─── static scenery: back (glow, stars, palms, bushes), mid (branch, leaves, hibiscus), front (corner leaves) ───
      function leaf(c, x, y, len, ang, wid, c0, c1, rib) {
        c.save(); c.translate(x, y); c.rotate(ang);
        var g = c.createLinearGradient(0, -wid, 0, wid);
        g.addColorStop(0, c0); g.addColorStop(1, c1);
        c.beginPath(); c.moveTo(0, 0);
        c.bezierCurveTo(len * 0.22, -wid * 1.15, len * 0.68, -wid * 0.95, len, 0);
        c.bezierCurveTo(len * 0.68, wid * 0.95, len * 0.22, wid * 1.15, 0, 0);
        c.fillStyle = g; c.fill();
        if (rib) {
          c.strokeStyle = rib; c.lineWidth = Math.max(0.8, wid * 0.09); c.lineCap = 'round';
          c.beginPath(); c.moveTo(len * 0.04, 0); c.quadraticCurveTo(len * 0.5, -wid * 0.1, len * 0.9, 0); c.stroke();
          c.lineWidth = Math.max(0.6, wid * 0.05);
          for (var v = 1; v <= 4; v++) {
            var vx = len * (0.12 + v * 0.16);
            c.beginPath(); c.moveTo(vx, -wid * 0.04); c.quadraticCurveTo(vx + len * 0.08, -wid * 0.45, vx + len * 0.16, -wid * 0.62); c.stroke();
            c.beginPath(); c.moveTo(vx, wid * 0.04); c.quadraticCurveTo(vx + len * 0.08, wid * 0.45, vx + len * 0.16, wid * 0.62); c.stroke();
          }
        }
        c.restore();
      }
      // palm frond: a curving rib with broad drooping leaflets on both sides
      function frond(c, x0, y0, len, ang, bend, lw, col, rim) {
        var n = 13, i, pts = [];
        for (i = 0; i <= n; i++) {
          var u = i / n, a = ang + bend * u;
          pts.push([x0 + Math.cos(ang) * len * u + Math.cos(a + Math.PI / 2) * bend * len * 0.25 * u * u,
                    y0 + Math.sin(ang) * len * u + Math.sin(a + Math.PI / 2) * bend * len * 0.25 * u * u, a]);
        }
        c.lineCap = 'round';
        for (i = 1; i < n; i++) {
          var p = pts[i], u2 = i / n, L = lw * (1 - 0.5 * u2) * (0.75 + 0.25 * Math.sin(u2 * Math.PI));
          for (var sd = -1; sd <= 1; sd += 2) {
            var la = p[2] + sd * 1.05, dx = Math.cos(la) * L, dy = Math.sin(la) * L + L * 0.4;
            var nx = -dy * 0.16, ny = dx * 0.16;
            c.fillStyle = col;
            c.beginPath(); c.moveTo(p[0], p[1]);
            c.quadraticCurveTo(p[0] + dx * 0.45 + nx, p[1] + dy * 0.45 + ny, p[0] + dx, p[1] + dy);
            c.quadraticCurveTo(p[0] + dx * 0.55 - nx, p[1] + dy * 0.55 - ny, p[0], p[1]);
            c.fill();
            if (rim) {
              c.strokeStyle = rim; c.lineWidth = Math.max(0.6, lw * 0.025);
              c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[0] + dx * 0.45 + nx, p[1] + dy * 0.45 + ny, p[0] + dx, p[1] + dy); c.stroke();
            }
          }
        }
        c.strokeStyle = col; c.lineWidth = Math.max(1.5, lw * 0.08);
        c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
        for (i = 1; i <= n; i++) c.lineTo(pts[i][0], pts[i][1]);
        c.stroke();
      }
      function hibiscus(c, x, y, R, rot, col) {
        var dark = mixHex(col, '#4A0420', 0.6), light = mixHex(col, '#FFFFFF', 0.42), i;
        c.save(); c.translate(x, y); c.rotate(rot);
        c.lineJoin = 'round'; c.lineCap = 'round';
        for (i = 0; i < 5; i++) {
          c.save(); c.rotate(i / 5 * TAU - Math.PI / 2 + 0.2);
          var g = c.createRadialGradient(0, 0, R * 0.04, 0, 0, R * 1.02);
          g.addColorStop(0, dark); g.addColorStop(0.28, col); g.addColorStop(0.8, mixHex(col, light, 0.45)); g.addColorStop(1, light);
          c.beginPath(); c.moveTo(0, 0);
          c.bezierCurveTo(R * 0.3, -R * 0.42, R * 0.74, -R * 0.68, R * 0.95, -R * 0.36);
          c.quadraticCurveTo(R * 1.1, -R * 0.16, R * 0.98, R * 0.02);
          c.quadraticCurveTo(R * 1.06, R * 0.24, R * 0.86, R * 0.4);
          c.bezierCurveTo(R * 0.62, R * 0.6, R * 0.3, R * 0.36, 0, 0);
          c.fillStyle = g; c.fill();
          c.strokeStyle = hexA(dark, 0.55); c.lineWidth = Math.max(0.8, R * 0.035); c.stroke();
          c.strokeStyle = hexA(dark, 0.3); c.lineWidth = Math.max(0.6, R * 0.02);
          c.beginPath(); c.moveTo(R * 0.12, 0); c.quadraticCurveTo(R * 0.5, -R * 0.05, R * 0.85, -R * 0.08);
          c.moveTo(R * 0.2, -R * 0.04); c.quadraticCurveTo(R * 0.5, -R * 0.22, R * 0.78, -R * 0.36);
          c.moveTo(R * 0.2, R * 0.04); c.quadraticCurveTo(R * 0.5, R * 0.14, R * 0.8, R * 0.2); c.stroke();
          c.restore();
        }
        c.fillStyle = dark; c.beginPath(); c.arc(0, 0, R * 0.16, 0, TAU); c.fill();
        // stamen column with pollen and stigma dots
        c.strokeStyle = mixHex(col, '#FFE7A0', 0.4); c.lineWidth = Math.max(1, R * 0.06);
        c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(R * 0.25, -R * 0.35, R * 0.42, -R * 0.82); c.stroke();
        c.fillStyle = '#FFD64A';
        for (i = 0; i < 9; i++) { c.beginPath(); c.arc(R * (0.28 + i * 0.016) + Math.sin(i * 2.4) * R * 0.07, -R * (0.5 + i * 0.03), R * 0.04, 0, TAU); c.fill(); }
        c.fillStyle = dark;
        for (i = 0; i < 5; i++) { c.beginPath(); c.arc(R * 0.42 + Math.cos(i * 1.26) * R * 0.07, -R * 0.84 + Math.sin(i * 1.26) * R * 0.07, R * 0.035, 0, TAU); c.fill(); }
        c.restore();
      }
      function buildLayers() {
        back.width = mid.width = front.width = cv.width; back.height = mid.height = front.height = cv.height;
        var b = back.getContext('2d'), m = mid.getContext('2d'), f = front.getContext('2d'), i, x;
        b.setTransform(DPR, 0, 0, DPR, 0, 0); m.setTransform(DPR, 0, 0, DPR, 0, 0); f.setTransform(DPR, 0, 0, DPR, 0, 0);
        var s = Lx.s, px = Lx.px, py = Lx.py;
        // warm sunset glow behind the parrot
        b.save(); b.translate(px, py - 0.6 * s); b.scale(2.6 * s, 1.75 * s);
        var gg = b.createRadialGradient(0, 0, 0, 0, 0, 1);
        gg.addColorStop(0, hexA(accent, 0.24)); gg.addColorStop(0.4, hexA(primary, 0.12)); gg.addColorStop(1, hexA(primary, 0));
        b.fillStyle = gg; b.beginPath(); b.arc(0, 0, 1, 0, TAU); b.fill(); b.restore();
        // a few stars
        for (i = 0; i < 55; i++) {
          b.fillStyle = 'rgba(255,255,255,' + rnd(0.15, 0.55).toFixed(2) + ')';
          b.beginPath(); b.arc(Math.random() * W, Math.random() * (py - 0.4 * s), rnd(0.4, 1.2), 0, TAU); b.fill();
        }
        // tall palm fronds arching in from both sides (far, dark)
        var fl = Math.min(2.5 * s, H - Lx.top - 0.2 * s);
        frond(b, -0.1 * s, H * 1.0, fl, -1.18, 0.9, 0.36 * s, '#103C33', hexA(glow, 0.16));
        frond(b, W + 0.1 * s, H * 1.0, fl, Math.PI + 1.18, -0.9, 0.36 * s, '#103C33', hexA(glow, 0.16));
        frond(b, -0.25 * s, py + 0.15 * s, 1.75 * s, -0.5, 0.7, 0.27 * s, '#164A3E', hexA(accent, 0.16));
        frond(b, W + 0.25 * s, py + 0.15 * s, 1.75 * s, Math.PI + 0.5, -0.7, 0.27 * s, '#164A3E', hexA(accent, 0.16));
        // undergrowth: a dense row of dark broad leaves along the bottom
        var bushTop = py + 0.22 * s;
        var bg = b.createLinearGradient(0, bushTop + 0.3 * s, 0, H);
        bg.addColorStop(0, '#0E2F28'); bg.addColorStop(1, '#061612');
        b.fillStyle = bg; b.fillRect(0, bushTop + 0.35 * s, W, H);
        for (x = -0.3 * s, i = 0; x < W + 0.4 * s; x += 0.28 * s, i++) {
          var d = (x - px) / s, ll = (0.55 + 0.25 * Math.sin(i * 2.3)) * s, ang = -Math.PI / 2 + (d < 0 ? -0.6 : 0.6) * (0.4 + 0.6 * Math.abs(Math.sin(i * 1.7)));
          var by = bushTop + 0.55 * s + Math.sin(i * 1.3) * 0.08 * s;
          leaf(b, x, by, ll, ang, 0.15 * s, i % 2 ? '#1B5546' : '#174C3F', '#0A2620', hexA(glow, 0.12));
        }
        for (x = -0.1 * s, i = 0; x < W + 0.4 * s; x += 0.36 * s, i++) {
          var by2 = bushTop + 0.95 * s + Math.sin(i * 2.1) * 0.06 * s;
          leaf(b, x, by2, (0.6 + 0.2 * Math.sin(i * 1.9)) * s, -Math.PI / 2 + Math.sin(i * 2.7) * 0.7, 0.17 * s, '#123F35', '#071C17', hexA(accent, 0.08));
        }

        // ── the branch ──
        var L0 = -10, L1 = W + 10, bMin = 1e9, bMax = -1e9;
        for (x = L0; x <= L1; x += 6) { bMin = Math.min(bMin, brTop(x)); bMax = Math.max(bMax, brTop(x) + brThick(x)); }
        Lx.midY0 = Math.max(0, Math.floor(bMin - 0.8 * s)); Lx.midY1 = Math.min(H, Math.ceil(bMax + 0.75 * s));
        Lx.frY0 = Math.max(0, Math.floor(H - 0.95 * s));
        m.lineJoin = 'round'; m.lineCap = 'round';
        m.beginPath(); m.moveTo(L0, brTop(L0));
        for (x = L0; x <= L1; x += 6) m.lineTo(x, brTop(x));
        for (x = L1; x >= L0; x -= 6) m.lineTo(x, brTop(x) + brThick(x));
        m.closePath();
        m.fillStyle = '#21110A'; m.save(); m.translate(0, 2.5); m.fill(); m.restore();
        var brg = m.createLinearGradient(0, py - 0.05 * s, 0, py + 0.24 * s);
        brg.addColorStop(0, '#9A6236'); brg.addColorStop(0.35, '#74461F'); brg.addColorStop(1, '#3A2010');
        m.fillStyle = brg; m.fill();
        m.save(); m.clip();
        for (i = 0; i < Math.round(W / (0.14 * s)); i++) {         // bark streaks
          var bx = rnd(0, W), bt = brTop(bx), bth = brThick(bx), bby = bt + bth * rnd(0.2, 0.85), bl = rnd(0.12, 0.35) * s;
          m.strokeStyle = i % 3 ? 'rgba(40,18,6,.45)' : 'rgba(255,210,150,.18)'; m.lineWidth = Math.max(1, s * rnd(0.008, 0.016));
          m.beginPath(); m.moveTo(bx, bby); m.quadraticCurveTo(bx + bl * 0.5, bby - s * 0.02, bx + bl, bby + s * rnd(-0.02, 0.02)); m.stroke();
        }
        m.restore();
        m.strokeStyle = 'rgba(255,214,160,.45)'; m.lineWidth = Math.max(1, 0.018 * s);      // top rim light
        m.beginPath(); for (x = L0; x <= L1; x += 6) { if (x === L0) m.moveTo(x, brTop(x) + 1.5); else m.lineTo(x, brTop(x) + 1.5); } m.stroke();
        var kx = px - 1.05 * s, ky = brTop(kx) + brThick(kx) * 0.5;                          // a knot
        m.fillStyle = '#3E220F'; m.beginPath(); m.ellipse(kx, ky, 0.07 * s, 0.04 * s, 0, 0, TAU); m.fill();
        m.strokeStyle = 'rgba(255,210,150,.25)'; m.lineWidth = Math.max(1, 0.012 * s); m.beginPath(); m.ellipse(kx, ky, 0.05 * s, 0.025 * s, 0, Math.PI, TAU); m.stroke();
        // moss tufts on top (kept away from the parrot's feet and the lovebirds' spots)
        for (i = 0; i < 26; i++) {
          var mx = rnd(0, W), dd = Math.abs(mx - px) / s;
          if (dd < 0.32 || (dd > Lx.lbX - 0.22 && dd < Lx.lbX + 0.22)) continue;
          var mt = brTop(mx) + 0.01 * s;
          m.fillStyle = i % 2 ? '#3F8A3A' : '#2F6E2E';
          for (var mb = 0; mb < 4; mb++) { m.beginPath(); m.arc(mx + (mb - 1.5) * 0.035 * s, mt - rnd(0, 0.02) * s, rnd(0.02, 0.035) * s, Math.PI, TAU); m.fill(); }
        }
        // leaves sprouting from the branch: rising off its ends and hanging under it
        var sides = [-1, 1];
        for (i = 0; i < 2; i++) {
          var sd = sides[i], lx0 = px + sd * Math.min(1.85, Lx.halfU - 0.15) * s;
          leaf(m, lx0, brTop(lx0) + 0.03 * s, 0.62 * s, sd < 0 ? -2.3 : -0.85, 0.13 * s, '#4DB36A', '#1F6E3E', 'rgba(210,255,210,.35)');
          leaf(m, lx0, brTop(lx0) + 0.04 * s, 0.55 * s, sd < 0 ? -1.75 : -1.4, 0.12 * s, '#58C276', '#24774A', 'rgba(210,255,210,.35)');
          var hx0 = px + sd * 1.05 * s;
          leaf(m, hx0, brTop(hx0) + brThick(hx0) * 0.8, 0.5 * s, sd < 0 ? 1.95 : 1.2, 0.11 * s, '#3E9F5C', '#195A33', 'rgba(210,255,210,.3)');
          leaf(m, hx0 + sd * 0.25 * s, brTop(hx0) + brThick(hx0) * 0.7, 0.42 * s, sd < 0 ? 1.4 : 1.7, 0.1 * s, '#47A864', '#1C6038', 'rgba(210,255,210,.3)');
        }
        // hibiscus flowers on the branch
        var fd = Math.min(1.45, Lx.halfU - 0.3);
        hibiscus(m, px - fd * s, brTop(px - fd * s) - 0.02 * s, 0.27 * s, -0.25, flowerCol);
        hibiscus(m, px + (fd + 0.05) * s, brTop(px + (fd + 0.05) * s) - 0.01 * s, 0.24 * s, 0.35, mixHex(flowerCol, '#FF8A3D', 0.35));
        hibiscus(m, px + 0.5 * s, brTop(px + 0.5 * s) + brThick(px + 0.5 * s) + 0.12 * s, 0.17 * s, Math.PI * 0.95, mixHex(flowerCol, '#FFFFFF', 0.12));

        // front: big glossy leaves in the bottom corners
        leaf(f, -0.15 * s, H + 0.1 * s, 1.0 * s, -0.75, 0.22 * s, '#2F8C55', '#0F3D24', 'rgba(200,255,210,.3)');
        leaf(f, 0.1 * s, H + 0.15 * s, 0.8 * s, -1.2, 0.18 * s, '#3A9C60', '#13472B', 'rgba(200,255,210,.3)');
        leaf(f, W + 0.15 * s, H + 0.1 * s, 1.0 * s, Math.PI + 0.75, 0.22 * s, '#2F8C55', '#0F3D24', 'rgba(200,255,210,.3)');
        leaf(f, W - 0.1 * s, H + 0.15 * s, 0.8 * s, Math.PI + 1.2, 0.18 * s, '#3A9C60', '#13472B', 'rgba(200,255,210,.3)');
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
        buildSprites();
      }
      fit();
      window.addEventListener('resize', fit);

      // ─── glow sprites ───
      function mkGlow(c0, c1, c2) {
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, c0); gr.addColorStop(0.22, c1); gr.addColorStop(0.55, c2); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
      }
      var sprWarm = mkGlow('rgba(255,255,236,1)', 'rgba(255,234,165,.8)', 'rgba(255,208,115,.22)');
      var sprFly = mkGlow('rgba(250,255,220,1)', 'rgba(220,255,140,.75)', 'rgba(170,240,90,.2)');

      // ─── gradients in local (unit) space, made once ───
      var HEAD_G = (function () { var g = ctx.createRadialGradient(-0.1, -0.13, 0.02, 0, 0, 0.36); g.addColorStop(0, '#FF7B66'); g.addColorStop(0.55, '#EC3A40'); g.addColorStop(1, '#BA1E33'); return g; })();
      var BODY_G = (function () { var g = ctx.createRadialGradient(-0.06, -0.55, 0.03, 0, -0.45, 0.48); g.addColorStop(0, '#FF8466'); g.addColorStop(0.5, '#EE3D42'); g.addColorStop(1, '#B51C33'); return g; })();
      var EYE_G = (function () { var g = ctx.createRadialGradient(-0.018, -0.024, 0.004, 0, 0, 0.085); g.addColorStop(0, '#7A4A3A'); g.addColorStop(0.5, '#2E1620'); g.addColorStop(1, '#120810'); return g; })();
      var BEAK_G = (function () { var g = ctx.createLinearGradient(0, 0.0, 0, 0.26); g.addColorStop(0, '#FFFBEF'); g.addColorStop(0.55, '#F1DDBA'); g.addColorStop(0.85, '#C9AE8A'); g.addColorStop(1, '#5E4A48'); return g; })();
      var PATCH_G = (function () { var g = ctx.createRadialGradient(-0.03, -0.04, 0.01, 0, 0, 0.15); g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.75, '#FFF7F8'); g.addColorStop(1, '#F6DDE2'); return g; })();
      var ARM_G = (function () { var g = ctx.createLinearGradient(0, -0.07, 0, 0.07); g.addColorStop(0, '#FF8670'); g.addColorStop(0.5, '#E8343E'); g.addColorStop(1, '#B81E33'); return g; })();
      var LB_BODY = (function () { var g = ctx.createLinearGradient(0, -0.42, 0, 0); g.addColorStop(0, '#9BE870'); g.addColorStop(0.6, '#5CC24E'); g.addColorStop(1, '#3A8F3C'); return g; })();
      var LB_FACE = (function () { var g = ctx.createRadialGradient(0.1, -0.42, 0.01, 0.1, -0.38, 0.16); g.addColorStop(0, '#FFD0A8'); g.addColorStop(0.55, '#FF9B6E'); g.addColorStop(1, '#FF6F5A'); return g; })();
      var LINE = '#4A0B1C';

      // ─── particles ───
      var bgStars = [];
      for (var bs = 0; bs < 26; bs++)
        bgStars.push({ x: Math.random(), y: Math.random(), tw: rnd(0, TAU), rate: rnd(2, 5), size: rnd(0.8, 2.2), col: bs % 3 === 0 ? glow : bs % 4 === 0 ? accent : '#FFFFFF' });
      var flies = [];
      for (var fi = 0; fi < (isSuper ? 12 : 9); fi++)
        flies.push({ x: rnd(0.03, 0.97), y: rnd(-0.3, 0.9), ph: rnd(0, TAU), sp: rnd(0.6, 1.3), r: rnd(0.7, 1.2) });
      var NBU = isSuper ? 18 : 16, bursts = [];
      for (var bi = 0; bi < NBU; bi++)
        bursts.push({ side: bi % 2 ? 1 : -1, k: Math.floor(bi / 2) % NF, u: rnd(0.6, 1.0), ang: rnd(-0.5, 0.6), sp: rnd(0.7, 1.4), spin: rnd(-6, 6), ph: rnd(0, TAU),
                      len: rnd(0.2, 0.28), ci: (bi * 3) % NF, fall: rnd(0.25, 0.45) });
      var sparks = [];
      for (var si = 0; si < 22; si++) sparks.push({ a: si / 22 * TAU + rnd(-0.1, 0.1), sp: rnd(0.8, 1.5), col: si % 3 === 0 ? accent : si % 3 === 1 ? '#FFFFFF' : RAINBOW[si % NF], r: rnd(0.035, 0.06) });
      var notes = [], NN = 10;
      for (var ni = 0; ni < NN; ni++) {
        var nc = RAINBOW[(ni * 5) % NF];
        notes.push({ at: T.whistle[0] + (T.whistle[1] - T.whistle[0]) * ni / NN * 0.92, dir: ni % 2 ? 1 : -1, ph: rnd(0, TAU), kind: ni % 3 === 1 ? 1 : 0,
                     col: mixHex(nc, '#FFFFFF', 0.55), line: mixHex(nc, '#2A0A3A', 0.45), sz: rnd(0.14, 0.17), drift: rnd(0.1, 0.25) });
      }
      var fluffs = [];
      for (var fu = 0; fu < 8; fu++) fluffs.push({ a: -Math.PI / 2 + (fu - 3.5) * 0.42 + rnd(-0.1, 0.1), sp: rnd(0.3, 0.55), ph: rnd(0, TAU), rot: rnd(0, TAU) });
      var hfe = [];
      if (isSuper) for (var hi = 0; hi < NH; hi++) {
        var hm = Math.min(hi + 0.5, NH - hi - 0.5) / (NH / 2);          // 0 at the top dip … 1 at the bottom tip (both halves)
        hfe.push({ i: hi, sx: rnd(-1.3, 1.3), sy: rnd(0.7, 1.05), r0: rnd(0.35, 0.7), ph: rnd(0, TAU), spin: rnd(-8, 8),
                   dl: (hi % 20) * 0.007 + rnd(0, 0.02), ci: Math.min(NF - 1, Math.floor(hm * NF)), len: rnd(0.27, 0.32) });
      }
      var lbHearts = [];
      if (isSuper) for (var lh = 0; lh < 6; lh++) lbHearts.push({ side: lh % 2 ? 1 : -1, at: 0.63 + Math.floor(lh / 2) * 0.07, dx: rnd(-0.08, 0.08), sz: rnd(0.05, 0.075) });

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

      // ─── drawing helpers (unit space unless noted) ───
      function glowDot(img, x, y, r, a) {
        if (a <= 0 || r <= 0) return;
        ctx.globalAlpha = a > 1 ? 1 : a;
        ctx.drawImage(img, x - r, y - r, r * 2, r * 2);
        ctx.globalAlpha = 1;
      }
      function fluffEll(cx, cy, rx, ry, n, bump, ph) {
        for (var k = 0; k <= n; k++) {
          var a = ph + k / n * TAU, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
          if (!k) ctx.moveTo(x, y);
          else { var am = ph + (k - 0.5) / n * TAU; ctx.quadraticCurveTo(cx + Math.cos(am) * (rx + bump), cy + Math.sin(am) * (ry + bump), x, y); }
        }
        ctx.closePath();
      }

      // one wing (side ±1), drawn behind the body. st: pe (arm), pf (fan), flap, ruffle
      function drawWing(side, st) {
        var pe = st.pe, pf = st.pf, k, th, uu;
        var arm = lerp(ARM_FOLD, Lx.armS, pe) + st.flap;
        var aL = lerp(ARM_L0, ARM_L1, clamp01(pe)), lsc = lerp(0.58, 1, clamp01(pe));
        ctx.save(); ctx.translate(side * SH[0], SH[1]); ctx.scale(side, 1); ctx.rotate(arm);
        for (k = 0; k < NF; k++) {             // flight feathers: blue when folded, a rainbow as they fan open
          th = lerp(thF(k), thS(k), pf) + st.ruffle * Math.sin(k * 1.7 + st.t * 0.03);
          var ra = clamp01((pf - 0.22 - 0.06 * k) / 0.38);
          var fx = attU(k) * aL, L = FL[k] * lsc;
          if (ra < 1) spr(SPR.blue, fx, 0.02, th, L);
          if (ra > 0) spr(SPR.rb[k], fx, 0.02, th, L, ra);
        }
        // the arm (shoulder → wrist): a tapered scarlet limb under the coverts
        ctx.beginPath();
        ctx.moveTo(-0.04, -0.085); ctx.quadraticCurveTo(aL * 0.5, -0.085, aL + 0.04, -0.035);
        ctx.quadraticCurveTo(aL + 0.07, 0.0, aL + 0.03, 0.03); ctx.quadraticCurveTo(aL * 0.5, 0.06, -0.04, 0.075);
        ctx.closePath();
        ctx.fillStyle = ARM_G; ctx.fill();
        ctx.lineWidth = 0.022; ctx.strokeStyle = LINE; ctx.lineJoin = 'round'; ctx.stroke();
        for (k = 0; k < 6; k++) {                 // yellow covert band
          uu = lerp(1.0, 0.08, k / 5); th = lerp(lerp(-0.3, 0.1, k / 5), lerp(-0.12, 1.55, k / 5), pf);
          spr(SPR.yel, uu * aL - 0.01, 0.03, th, lerp(0.3, 0.38, pe));
        }
        for (k = 0; k < 6; k++) {                 // scarlet coverts (scalloped shoulder)
          uu = lerp(0.95, 0.0, k / 5); th = lerp(lerp(-0.25, 0.1, k / 5), lerp(0.05, 1.35, k / 5), pf);
          spr(SPR.red, uu * aL - 0.03, 0.0, th, lerp(0.21, 0.27, pe));
        }
        // light on the leading edge
        ctx.strokeStyle = 'rgba(255,190,170,.65)'; ctx.lineWidth = 0.022; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(0.02, -0.06); ctx.quadraticCurveTo(aL * 0.5, -0.065, aL, -0.035); ctx.stroke();
        ctx.restore();
      }
      function drawTail(sway) {
        spr(SPR.tailS, -0.04, -0.12, Math.PI / 2 + 0.17 + sway, 0.74);
        spr(SPR.tailS, 0.04, -0.12, Math.PI / 2 - 0.17 + sway, 0.74);
        spr(SPR.tailC, 0, -0.12, Math.PI / 2 + sway * 1.3, 0.9);
      }
      function pEye(ex, ey, st, mirror) {
        var rx = 0.082, ry = 0.096, i;
        ctx.lineCap = 'round';
        if (st.happy) {
          ctx.strokeStyle = '#2A1220'; ctx.lineWidth = 0.03;
          ctx.beginPath(); ctx.arc(ex, ey + 0.035, 0.06, Math.PI + 0.42, TAU - 0.42); ctx.stroke();
          return;
        }
        var o = Math.max(0.06, Math.min(1, st.open));
        if (o < 0.2) {
          ctx.strokeStyle = '#2A1220'; ctx.lineWidth = 0.026;
          ctx.beginPath(); ctx.arc(ex, ey - 0.03, 0.062, 0.45, Math.PI - 0.45); ctx.stroke();
          return;
        }
        var cy = ey + ry * (1 - o) * 0.5, ryo = ry * o;
        ctx.save();
        ctx.beginPath(); ctx.ellipse(ex, cy, rx, ryo, 0, 0, TAU); ctx.clip();
        ctx.fillStyle = '#FFF6D8'; ctx.fillRect(ex - rx, cy - ryo, rx * 2, ryo * 2);   // pale macaw iris ring
        ctx.translate(ex + st.lx * 0.012, ey + st.ly * 0.014);
        ctx.fillStyle = EYE_G; ctx.beginPath(); ctx.ellipse(0, 0, rx * 0.86, ry * 0.88, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(-0.026 * mirror, -0.032, 0.03, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(0.026 * mirror, 0.03, 0.013, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(0.03 * mirror, -0.036, 0.008, 0, TAU); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = '#2A1220'; ctx.lineWidth = 0.02;
        ctx.beginPath(); ctx.ellipse(ex, cy, rx, ryo, 0, 0, TAU); ctx.stroke();
        ctx.lineWidth = 0.016;                    // two little lashes on the outer corner
        for (i = 0; i < 2; i++) {
          var la = mirror > 0 ? -0.55 + i * 0.4 : Math.PI + 0.55 - i * 0.4;
          var lx = ex + Math.cos(la) * rx, ly = cy + Math.sin(la) * ryo;
          ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + Math.cos(la - 0.2 * mirror) * 0.04, ly + Math.sin(la - 0.2 * mirror) * 0.04); ctx.stroke();
        }
      }
      // st: bobX, bobY, tilt, sqx, sqy, fluff, shake, wing state, beak, open, happy, lx, ly
      function drawParrot(st) {
        var f = st.fluff, i;
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        drawWing(-1, st); drawWing(1, st);        // wings behind the body
        var hx = st.bobX + st.shake * 0.012, hy = -1.0 + st.bobY;
        function sil(g) {
          ctx.beginPath();
          ctx.save(); ctx.translate(st.shake * 0.008, -0.05); ctx.scale(st.sqx, st.sqy); ctx.translate(0, 0.05);
          fluffEll(0, -0.45, 0.265 * (1 + 0.12 * f) + g, 0.4 * (1 + 0.05 * f) + g, 18, 0.006 + 0.04 * f, 0.1);
          ctx.restore();
          ctx.save(); ctx.translate(hx, hy); ctx.rotate(st.tilt);
          fluffEll(0, 0, 0.31 * (1 + 0.06 * f) + g, 0.3 * (1 + 0.06 * f) + g, 16, 0.004 + 0.035 * f, -0.2);
          ctx.restore();
        }
        ctx.fillStyle = LINE; sil(0.028); ctx.fill();
        ctx.fillStyle = BODY_G; sil(0); ctx.fill();
        ctx.save(); ctx.clip();
        ctx.strokeStyle = 'rgba(130,12,34,.28)'; ctx.lineWidth = 0.016;      // chest feather scallops
        ctx.beginPath();
        for (var ry = 0; ry < 5; ry++) {
          var yy = -0.66 + ry * 0.11, nx = 4 - (ry % 2);
          for (var rx = 0; rx < nx; rx++) {
            var xx = (rx - (nx - 1) / 2) * 0.11;
            ctx.moveTo(xx - 0.045, yy); ctx.quadraticCurveTo(xx, yy + 0.05, xx + 0.045, yy);
          }
        }
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,190,150,.22)'; ctx.beginPath(); ctx.ellipse(-0.06, -0.5, 0.1, 0.16, -0.2, 0, TAU); ctx.fill();
        // head colour (over the neck) + crown shine
        ctx.save(); ctx.translate(hx, hy); ctx.rotate(st.tilt);
        ctx.fillStyle = HEAD_G; ctx.beginPath(); ctx.ellipse(0, 0, 0.31 * (1 + 0.06 * f), 0.3 * (1 + 0.06 * f), 0, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,220,200,.45)'; ctx.beginPath(); ctx.ellipse(-0.1, -0.2, 0.1, 0.045, -0.5, 0, TAU); ctx.fill();
        ctx.restore();
        ctx.restore();
        // feet gripping the perch
        for (var fs = -1; fs <= 1; fs += 2) {
          var fx = fs * 0.1;
          for (var tw = 0; tw < 2; tw++) {
            var tx0 = fx + (tw ? 0.025 : -0.025), tx1 = fx + (tw ? 0.04 : -0.035);
            ctx.strokeStyle = LINE; ctx.lineWidth = 0.075;
            ctx.beginPath(); ctx.moveTo(tx0, -0.06); ctx.quadraticCurveTo(tx1 + 0.01 * fs, -0.01, tx1, 0.055); ctx.stroke();
            ctx.strokeStyle = '#A99DB8'; ctx.lineWidth = 0.048; ctx.stroke();
            ctx.fillStyle = '#2E2430'; ctx.beginPath(); ctx.arc(tx1, 0.07, 0.018, 0, TAU); ctx.fill();
          }
        }
        // ── face ──
        ctx.save(); ctx.translate(hx, hy); ctx.rotate(st.tilt);
        var fsc = 1 + 0.05 * f;
        ctx.scale(fsc, fsc);
        for (var sd = -1; sd <= 1; sd += 2) {     // white face patches with fine feather lines
          ctx.save(); ctx.translate(sd * 0.135, 0.005); ctx.rotate(sd * 0.22);
          ctx.fillStyle = PATCH_G; ctx.beginPath(); ctx.ellipse(0, 0, 0.13, 0.142, 0, 0, TAU); ctx.fill();
          ctx.strokeStyle = 'rgba(214,120,140,.45)'; ctx.lineWidth = 0.009;
          ctx.setLineDash([0.012, 0.016]);
          ctx.beginPath();
          ctx.moveTo(-0.07 * sd, 0.085); ctx.quadraticCurveTo(0.0, 0.11, 0.07 * sd, 0.08);
          ctx.moveTo(-0.05 * sd, 0.115); ctx.quadraticCurveTo(0.01 * sd, 0.132, 0.06 * sd, 0.108);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        }
        pEye(-0.135, -0.025, st, -1); pEye(0.135, -0.025, st, 1);
        ctx.fillStyle = 'rgba(255,120,150,.5)';   // blush
        ctx.beginPath(); ctx.ellipse(-0.19, 0.085, 0.055, 0.03, -0.15, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.ellipse(0.19, 0.085, 0.055, 0.03, 0.15, 0, TAU); ctx.fill();
        // beak: dark lower mandible (drops open when whistling) under the big ivory hook
        var bo = st.beak;
        if (bo > 0.02) { ctx.fillStyle = '#5A1630'; ctx.beginPath(); ctx.ellipse(0, 0.185 + bo * 0.03, 0.05, 0.03 + bo * 0.035, 0, 0, TAU); ctx.fill(); }
        ctx.fillStyle = '#3A3040'; ctx.strokeStyle = '#1E1624'; ctx.lineWidth = 0.016;
        ctx.beginPath(); ctx.moveTo(-0.075, 0.13 + bo * 0.02);
        ctx.quadraticCurveTo(-0.07, 0.22 + bo * 0.07, 0, 0.235 + bo * 0.08);
        ctx.quadraticCurveTo(0.07, 0.22 + bo * 0.07, 0.075, 0.13 + bo * 0.02);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        if (bo > 0.02) { ctx.fillStyle = '#FF8FA8'; ctx.beginPath(); ctx.ellipse(0, 0.2 + bo * 0.05, 0.03, 0.016 + bo * 0.012, 0, 0, TAU); ctx.fill(); }
        ctx.fillStyle = BEAK_G; ctx.strokeStyle = '#4A3236'; ctx.lineWidth = 0.018;
        ctx.beginPath();
        ctx.moveTo(-0.085, 0.05);
        ctx.bezierCurveTo(-0.08, 0.0, 0.08, 0.0, 0.085, 0.05);
        ctx.bezierCurveTo(0.105, 0.14, 0.06, 0.225, 0.0, 0.255);
        ctx.bezierCurveTo(-0.06, 0.225, -0.105, 0.14, -0.085, 0.05);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(-0.03, 0.09, 0.018, 0.04, 0.15, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(70,40,40,.7)';
        ctx.beginPath(); ctx.ellipse(-0.032, 0.062, 0.01, 0.007, 0, 0, TAU); ctx.ellipse(0.032, 0.062, 0.01, 0.007, 0, 0, TAU); ctx.fill();
        ctx.restore();
        // loose down puffs while fluffing
        if (f > 0.02) {
          for (i = 0; i < fluffs.length; i++) {
            var F = fluffs[i], fr = 0.33 + st.fq * F.sp;
            var fxp = Math.cos(F.a) * fr * 1.2, fyp = -0.65 + Math.sin(F.a) * fr * 0.9 + st.fq * 0.1;
            ctx.save(); ctx.translate(fxp, fyp); ctx.rotate(F.rot + st.fq * 3); ctx.scale(0.09, 0.09);
            ctx.globalAlpha = Math.sin(st.fq * Math.PI) * 0.9;
            ctx.fillStyle = i % 2 ? '#FF8A70' : '#FFD8C8';
            featherPath(ctx, 0.4); ctx.fill();
            ctx.restore();
          }
        }
      }

      // lovebird, facing +x (dir flips), feet on y = 0. st: flap (−1 … 1 wing phase), fly, happy, lean
      function lbFeather(x, y, a, L, w, col) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(L, L);
        featherPath(ctx, w); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 0.016 / L; ctx.strokeStyle = '#1F3F24'; ctx.stroke();
        ctx.restore();
      }
      function lbWing(st, far) {
        var wa = st.fly ? -2.65 + 1.05 * st.flap : 2.7, sp = st.fly ? 0.32 : 0.1;
        var c0 = far ? '#3E8F3E' : '#4DAA48', c1 = far ? '#2A6BB0' : '#3584D6';
        for (var k = 0; k < 4; k++) lbFeather(-0.02, -0.29, wa + (k - 1.5) * sp * 0.5, (st.fly ? 0.3 : 0.24) - k * 0.015, 0.24, k < 2 ? c1 : c0);
        lbFeather(-0.02, -0.29, wa + 0.05, st.fly ? 0.18 : 0.16, 0.4, c0);
      }
      function drawLovebird(x, y, sc, dir, st) {
        ctx.save(); ctx.translate(x, y); ctx.scale(sc * dir, sc); ctx.rotate(st.lean);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        if (st.fly) lbWing(st, true);
        lbFeather(-0.1, -0.12, 2.45, 0.2, 0.3, '#22B3A8');                  // tail
        function sil(g) {
          ctx.beginPath();
          ctx.ellipse(-0.01, -0.2, 0.16 + g, 0.19 + g, -0.25, 0, TAU);
          ctx.moveTo(0.04 + 0.15 + g, -0.42); ctx.arc(0.04, -0.42, 0.15 + g, 0, TAU);
        }
        ctx.fillStyle = '#1F3F24'; sil(0.022); ctx.fill();
        ctx.fillStyle = LB_BODY; sil(0); ctx.fill();
        ctx.save(); ctx.clip();
        ctx.fillStyle = LB_FACE; ctx.beginPath(); ctx.ellipse(0.12, -0.39, 0.13, 0.15, 0.2, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(-0.02, -0.52, 0.06, 0.03, -0.4, 0, TAU); ctx.fill();
        ctx.restore();
        lbWing(st, false);
        if (!st.fly) {
          ctx.strokeStyle = '#7E7690'; ctx.lineWidth = 0.03;
          ctx.beginPath(); ctx.moveTo(-0.02, -0.03); ctx.lineTo(-0.03, 0.03); ctx.moveTo(0.05, -0.03); ctx.lineTo(0.05, 0.03); ctx.stroke();
        }
        ctx.fillStyle = '#F2404A'; ctx.strokeStyle = '#7A1520'; ctx.lineWidth = 0.014;          // beak
        ctx.beginPath(); ctx.moveTo(0.17, -0.46); ctx.quadraticCurveTo(0.26, -0.45, 0.255, -0.37); ctx.quadraticCurveTo(0.22, -0.39, 0.17, -0.37); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(0.2, -0.445, 0.02, 0.008, 0.1, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,110,140,.55)'; ctx.beginPath(); ctx.ellipse(0.1, -0.35, 0.04, 0.022, 0, 0, TAU); ctx.fill();
        if (st.happy) {
          ctx.strokeStyle = '#1E1424'; ctx.lineWidth = 0.022;
          ctx.beginPath(); ctx.arc(0.085, -0.425, 0.035, Math.PI + 0.4, TAU - 0.4); ctx.stroke();
        } else {
          ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(0.085, -0.44, 0.058, 0, TAU); ctx.fill();
          ctx.fillStyle = '#1E1424'; ctx.beginPath(); ctx.ellipse(0.09, -0.44, 0.042, 0.047, 0, 0, TAU); ctx.fill();
          ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(0.1, -0.458, 0.017, 0, TAU); ctx.fill();
          ctx.beginPath(); ctx.arc(0.077, -0.425, 0.008, 0, TAU); ctx.fill();
        }
        ctx.restore();
      }
      function noteShape(x, y, sz, rot, N0, a) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sz, sz);
        ctx.globalAlpha = a; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        var two = N0.kind;
        for (var pass = 0; pass < 2; pass++) {
          var g = pass ? 0 : 0.07, col = pass ? N0.col : N0.line;
          ctx.fillStyle = col; ctx.strokeStyle = col;
          ctx.beginPath(); ctx.ellipse(0, 0, 0.3 + g, 0.22 + g, -0.4, 0, TAU);
          if (two) { ctx.moveTo(1.02 + g, -0.18); ctx.ellipse(0.72, -0.18, 0.3 + g, 0.22 + g, -0.4, 0, TAU); }
          ctx.fill();
          ctx.lineWidth = 0.1 + g * 2;
          ctx.beginPath(); ctx.moveTo(0.26, -0.08); ctx.lineTo(0.26, -1.0);
          if (two) { ctx.moveTo(0.98, -0.26); ctx.lineTo(0.98, -1.18); }
          ctx.stroke();
          if (two) { ctx.lineWidth = 0.2 + g * 2; ctx.beginPath(); ctx.moveTo(0.26, -0.96); ctx.lineTo(0.98, -1.14); ctx.stroke(); }
          else { ctx.beginPath(); ctx.moveTo(0.26, -1.0); ctx.quadraticCurveTo(0.62, -0.78, 0.6, -0.42); ctx.stroke(); }
        }
        ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.ellipse(-0.08, -0.06, 0.09, 0.05, -0.4, 0, TAU); ctx.fill();
        ctx.restore();
      }
      function blinkAt(t, at) { var q = (t - ms(at)) / 180; return q > 0 && q < 1 ? Math.abs(Math.cos(q * Math.PI)) : 1; }
      function inRanges(t, rr) { for (var i = 0; i < rr.length; i++) if (t > ms(rr[i][0]) && t < ms(rr[i][1])) return true; return false; }
      function blitBand(c, y0, y1) {             // draw only the horizontal band of a full-screen layer that has content
        if (y1 <= y0) return;
        var sy = Math.round(y0 * DPR), sh = Math.min(c.height - sy, Math.round((y1 - y0) * DPR));
        if (sh > 0) ctx.drawImage(c, 0, sy, c.width, sh, 0, sy / DPR, W, sh / DPR);
      }
      function topFade(yU, m) { return clamp01((Lx.py + yU * Lx.s - Lx.top) / m); }   // 0 at the clear line

      var raf = 0, killed = false, t0 = performance.now();
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280);
        cv.style.opacity = Math.min(clamp01(t / 220), gFade).toFixed(3);
        ctx.clearRect(0, 0, W, H);
        var s = Lx.s, px = Lx.px, py = Lx.py, i, k, q;
        var tb = ms(T.burst), sinceB = t - tb;

        // ── state ──
        var bv = 0, bs2 = 1;
        for (i = 0; i < T.beats.length; i++) {
          q = (t - ms(T.beats[i])) / ms(T.beatLen);
          if (q > 0 && q < 1) { bv = Math.sin(q * Math.PI); bs2 = i % 2 ? -1 : 1; }
        }
        var fq = prog(t, T.fluff), fl = Math.sin(fq * Math.PI);
        var qs = prog(t, T.spread);
        var pe = qs > 0 ? easeOutBack(qs) : 0, pf = qs > 0.12 ? easeOutBack(clamp01((qs - 0.12) / 0.88)) : 0;
        var qfold = T.fold ? easeInOut(prog(t, T.fold)) : 0;
        pe *= 1 - qfold; pf *= 1 - qfold;
        var openT = ms(T.spread[1]);
        var flap = t > openT ? 0.05 * Math.sin((t - openT) * 0.0065) * (1 - qfold) * clamp01((t - openT) / 300) : 0;
        var wq = prog(t, T.whistle), beak = wq > 0 && wq < 1 ? clamp01(wq * 8) * clamp01((1 - wq) * 8) * (0.55 + 0.45 * Math.abs(Math.sin(t * 0.018))) : 0;
        var lookUp = Math.sin(prog(t, T.lookUp) * Math.PI);
        var st = {
          t: t, bobX: 0.025 * bv * bs2, bobY: 0.075 * bv, tilt: 0.13 * bv * bs2 + 0.03 * Math.sin(t * 0.003),
          sqx: 1 + 0.035 * bv, sqy: 1 - 0.045 * bv, fluff: fl, fq: fq, shake: fl * Math.sin(t * 0.075) * 2,
          pe: pe, pf: pf, flap: flap, ruffle: fl * 0.08,
          beak: beak, open: blinkAt(t, T.blink), happy: inRanges(t, T.happy), lx: 0, ly: -0.2 - 0.7 * lookUp
        };
        var bq = isSuper ? prog(t, T.birds) : 0;
        if (isSuper && bq > 0 && bq < 1) { st.lx = Math.sin(t * 0.004) * 0.8; st.ly = 0.2; }

        // 1. scenery (back) + twinkles
        ctx.drawImage(back, 0, 0, W, H);
        for (i = 0; i < bgStars.length; i++) {
          var S0 = bgStars[i], kk = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t / 1000 * S0.rate + S0.tw));
          ctx.fillStyle = hexA(S0.col, 0.7 * kk);
          sparkPath(ctx, S0.x * W, Lx.top + S0.y * (py - 0.5 * s - Lx.top), S0.size * 2.2 * unit + 0.5); ctx.fill();
        }
        // halo behind the parrot — swells with each beat, blooms when the wings open (kept under the clear line)
        var hcyW = py - 0.85 * s, haloR = Math.min(s * (1.0 + 0.6 * clamp01(pf)), (hcyW - Lx.top) * 1.25);
        var halo = 0.35 + 0.15 * bv + 0.6 * clamp01(pf) + (sinceB > 0 ? 0.6 * Math.exp(-sinceB / 500) : 0);
        ctx.globalCompositeOperation = 'lighter';
        glowDot(sprWarm, px, hcyW, haloR, 0.22 * halo);
        // soft rainbow arcs behind the open wings
        var ra = clamp01((pf - 0.4) / 0.6) * (1 - 0.4 * (isSuper ? prog(t, T.heart) : 0));
        if (ra > 0) {
          var acy = py - 0.45 * s, asc = 0.9 + 0.1 * easeOut(ra), A = SPR.arc;
          ctx.globalAlpha = 0.16 * ra * (0.85 + 0.15 * Math.sin(t * 0.004));
          ctx.drawImage(A.c, px - A.r * asc, acy - A.r * asc, 2 * A.r * asc, A.h * asc);
          ctx.globalAlpha = 1;
        }
        ctx.globalCompositeOperation = 'source-over';

        // 2. super: the feather-wreath heart (behind the birds)
        var hp = isSuper ? prog(t, T.heart) : 0, heartDone = isSuper ? clamp01((t - ms(T.heart[1])) / 350) : 0;
        if (isSuper && hp > 0) {
          var beat = heartDone > 0 ? 1 + 0.035 * Math.pow(Math.max(0, Math.sin((t - ms(T.heart[1])) * 0.0105)), 4) : 1;
          var hkk = Lx.hk * beat;
          ctx.save(); ctx.translate(px, py); ctx.scale(s, s);
          if (heartDone > 0) {
            ctx.globalCompositeOperation = 'lighter';
            ctx.beginPath();
            for (i = 0; i < HEART.out.length; i++) { var ho = HEART.out[i]; if (i) ctx.lineTo(ho[0] * hkk, Lx.hcy + ho[1] * hkk); else ctx.moveTo(ho[0] * hkk, Lx.hcy + ho[1] * hkk); }
            ctx.closePath();
            ctx.fillStyle = hexA(heartCol, (0.1 + 0.04 * (beat - 1) / 0.035) * heartDone); ctx.fill();
            ctx.strokeStyle = hexA(heartCol, 0.3 * heartDone); ctx.lineWidth = 0.16; ctx.stroke();
            ctx.globalCompositeOperation = 'source-over';
          }
          for (i = 0; i < hfe.length; i++) {
            var HF = hfe[i], e0 = clamp01((hp - HF.dl) / 0.8), ee = easeInOut(e0);
            if (e0 <= 0) continue;
            var P = HEART.pts[HF.i], tx = P[0] * hkk, ty = Lx.hcy + P[1] * hkk;
            var sw = (1 - ee) * HF.r0, swa = HF.ph + ee * 7;
            var fx = lerp(HF.sx, tx, ee) + Math.cos(swa) * sw, fy = lerp(HF.sy, ty, ee) + Math.sin(swa) * sw * 0.6;
            var fa = lerp(HF.spin * e0, P[2] - 0.55, ee);
            spr(SPR.rb[HF.ci], fx - Math.cos(fa) * HF.len * 0.45, fy - Math.sin(fa) * HF.len * 0.45, fa, HF.len, clamp01(e0 * 4));
          }
          ctx.restore();
        }

        // 3. the parrot's tail (behind the branch), the branch
        ctx.save(); ctx.translate(px, py); ctx.scale(s, s);
        drawTail(0.04 * Math.sin(t * 0.0032) + 0.05 * bv * bs2);
        ctx.restore();
        blitBand(mid, Lx.midY0, Lx.midY1);

        // 4. super: lovebirds fly in and snuggle up
        if (isSuper && bq > 0) {
          ctx.save(); ctx.translate(px, py); ctx.scale(s, s);
          for (var lb = 0; lb < 2; lb++) {
            var sd = lb ? 1 : -1, delay = lb ? 0.08 : 0;
            var e = clamp01((bq - delay) / 0.92), ei = easeInOut(e);
            if (e <= 0) continue;
            var x0 = sd * (Lx.halfU + 0.45), y0 = -1.35, x1 = sd * Lx.lbX, y1 = (brTop(px + x1 * s) - py) / s;
            var lx = lerp(x0, x1, ei), ly = lerp(y0, y1, ei) - Math.sin(Math.PI * ei) * 0.3;
            var landed = e >= 1, since = t - ms(T.birds[0]) - (delay + 0.92) * (T.birds[1] - T.birds[0]) * dur;
            var hop = 0, lean = 0;
            if (landed) {
              var lq = clamp01(since / 260);
              hop = -Math.sin(lq * Math.PI) * 0.05 * (1 - lq);
              lean = -0.22 * easeOut(clamp01((since - 300) / 400)) + 0.03 * Math.sin(t * 0.006 + lb);
            }
            drawLovebird(lx, ly + hop, 1.0, -sd, { fly: !landed, flap: Math.sin(t * 0.05 + lb * 2), happy: landed && since > 700,
                                                   lean: landed ? lean : -0.2 * Math.sin(Math.PI * ei) });
          }
          ctx.restore();
        }

        // 5. the parrot, then the front corner leaves
        ctx.save(); ctx.translate(px, py); ctx.scale(s, s);
        drawParrot(st);
        ctx.restore();
        blitBand(front, Lx.frY0, H);

        // 6. burst: flash + rings + sparkles + tumbling rainbow feathers (all kept under the clear line)
        ctx.save(); ctx.translate(px, py); ctx.scale(s, s);
        if (sinceB > 0) {
          var cyB = -0.95, Rmax = (py + cyB * s - Lx.top - 4) / s;
          ctx.globalCompositeOperation = 'lighter';
          var fq2 = clamp01(sinceB / 550);
          if (fq2 < 1) {
            glowDot(sprWarm, 0, cyB, Math.min(0.5 + 1.0 * easeOut(fq2), Rmax * 1.2), 0.7 * (1 - fq2));
            for (k = 0; k < 2; k++) {
              var rq = clamp01((sinceB - k * 120) / 650);
              if (rq <= 0 || rq >= 1) continue;
              ctx.strokeStyle = hexA(k ? accent : '#FFFFFF', 0.65 * Math.pow(1 - rq, 1.4));
              ctx.lineWidth = 0.03 * (1 - rq) + 0.006;
              ctx.beginPath(); ctx.arc(0, cyB, Math.min(0.3 + 1.15 * easeOut(rq), Rmax - 0.03), 0, TAU); ctx.stroke();
            }
          }
          var kq = clamp01(sinceB / 900);
          if (kq < 1) {
            for (k = 0; k < sparks.length; k++) {
              var SP = sparks[k], kr = 0.3 + 1.2 * SP.sp * easeOut(kq);
              var sxp = Math.cos(SP.a) * kr, syp = cyB + Math.sin(SP.a) * kr * 0.8 + kq * kq * 0.3;
              var sa = (1 - kq) * topFade(syp - SP.r, 24);
              if (sa <= 0) continue;
              ctx.fillStyle = hexA(SP.col, sa);
              sparkPath(ctx, sxp, syp, SP.r * (1 - kq * 0.5)); ctx.fill();
            }
          }
          ctx.globalCompositeOperation = 'source-over';
          var life = isSuper ? 1500 : 1300;
          if (sinceB < life) {
            var bt = sinceB / 1000, tt = (1 - Math.exp(-3 * bt)) / 3, arm = Lx.armS;
            for (k = 0; k < bursts.length; k++) {
              var B = bursts[k];
              var u0 = attU(B.k) * ARM_L1, a0 = arm + thS(B.k);
              var bx0 = B.side * (SH[0] + Math.cos(arm) * u0 + Math.cos(a0) * FL[B.k] * B.u), by0 = SH[1] + Math.sin(arm) * u0 + Math.sin(a0) * FL[B.k] * B.u;
              var vx = B.side * Math.cos(a0 + B.ang * 0.4) * B.sp * 0.5, vy = Math.sin(a0 + B.ang * 0.4) * B.sp * 0.5 - 0.1;
              var bxp = bx0 + vx * tt * 3 + Math.sin(bt * 5 + B.ph) * 0.1 * bt, byp = by0 + vy * tt * 3 + B.fall * bt * bt * 1.2;
              var ba = clamp01(bt * 8) * clamp01((life - sinceB) / 400) * topFade(byp - B.len, 30);
              spr(SPR.loose[B.ci], bxp, byp, B.spin * bt + B.ph, B.len, ba);
            }
          }
        }

        // 7. beat sparkles beside the head
        if (bv > 0.05) {
          ctx.globalCompositeOperation = 'lighter';
          for (k = -1; k <= 1; k += 2) {
            ctx.fillStyle = hexA(k === bs2 ? accent : '#FFFFFF', bv);
            sparkPath(ctx, k * (0.45 + 0.1 * bv), -1.05 - 0.08 * bv, 0.05 + 0.04 * bv); ctx.fill();
          }
          ctx.globalCompositeOperation = 'source-over';
        }

        // 8. whistle: notes slip out of the beak to both sides, then rise and twirl
        for (k = 0; k < notes.length; k++) {
          var N0 = notes[k], age = (t - ms(N0.at)) / 1000;
          if (age <= 0 || age > 1.4) continue;
          var oq = easeOut(clamp01(age / 0.45));
          var nx = st.bobX + N0.dir * (0.06 + 0.52 * oq + N0.drift * Math.max(0, age - 0.35)) + Math.sin(age * 7 + N0.ph) * 0.05 * clamp01(age * 2);
          var ny = -0.8 - 0.1 * oq - 0.9 * Math.pow(Math.max(0, age - 0.2), 1.1);
          var na = clamp01(age * 8) * clamp01((1.4 - age) / 0.35) * topFade(ny - 0.22, 20);
          if (na <= 0) continue;
          var nsz = N0.sz * (0.3 + 0.7 * easeOutBack(clamp01(age / 0.45)));
          ctx.globalCompositeOperation = 'lighter';
          glowDot(sprWarm, nx + 0.04, ny - 0.07, nsz * 1.6, 0.5 * na);
          ctx.globalCompositeOperation = 'source-over';
          noteShape(nx, ny, nsz, 0.25 * Math.sin(age * 6 + N0.ph), N0, na);
        }
        if (isSuper) {
          // little hearts from the snuggling lovebirds
          for (k = 0; k < lbHearts.length; k++) {
            var LH = lbHearts[k], ha = (t - ms(LH.at)) / 900;
            if (ha <= 0 || ha >= 1) continue;
            ctx.globalAlpha = Math.sin(ha * Math.PI);
            ctx.fillStyle = k % 2 ? '#FF6FAE' : heartCol;
            heartShape(ctx, LH.side * (Lx.lbX * 0.55) + LH.dx + Math.sin(ha * 6) * 0.03, -0.62 - ha * 0.45, LH.sz * (0.6 + 0.4 * easeOutBack(clamp01(ha * 3))));
            ctx.fill();
            ctx.globalAlpha = 1;
          }
          // sparkles riding the finished heart
          if (heartDone > 0) {
            ctx.globalCompositeOperation = 'lighter';
            for (k = 0; k < 12; k++) {
              var su = (k / 12 + t * 0.00016) % 1, ho2 = HEART.out[Math.floor(su * HEART.out.length)];
              var tw2 = 0.5 + 0.5 * Math.sin(t * 0.012 + k * 2.1);
              ctx.fillStyle = hexA(k % 3 === 0 ? accent : '#FFFFFF', heartDone * (0.4 + 0.6 * tw2));
              sparkPath(ctx, ho2[0] * Lx.hk, Lx.hcy + ho2[1] * Lx.hk, 0.05 * (0.5 + tw2)); ctx.fill();
            }
            ctx.globalCompositeOperation = 'source-over';
          }
        }
        ctx.restore();

        // 9. fireflies
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < flies.length; i++) {
          var Fl = flies[i];
          var ffx = Fl.x * W + Math.sin(t * 0.0007 * Fl.sp + Fl.ph) * 0.04 * W;
          var ffy = py + Fl.y * s + Math.sin(t * 0.0012 * Fl.sp + Fl.ph * 1.7) * 0.1 * s;
          if (Math.abs(ffx - px) < 0.5 * s && ffy < py) continue;
          var ffa = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * 0.004 * Fl.sp + Fl.ph * 3), 2);
          glowDot(sprFly, ffx, ffy, 10 * Fl.r * unit + 4, 0.7 * ffa);
          ctx.fillStyle = 'rgba(250,255,215,' + ffa.toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(ffx, ffy, 1.5 * unit + 0.6, 0, TAU); ctx.fill();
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
        back.width = back.height = 0; mid.width = mid.height = 0; front.width = front.height = 0;
        SPR = {}; sprWarm = sprFly = null;
      };
    }
  });
})();
