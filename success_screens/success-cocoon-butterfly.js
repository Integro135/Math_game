/* success-cocoon-butterfly.js — מסך הצלחה: מִזַּחַל לְפַרְפַּר 🐛🦋
   ענף בגינה לילית חלומית (בוקה רכה בצבעי הערכה, כוכבים מנצנצים, אחו כהה
   למטה, ניצנים קטנים על הענף). זחל ירוק עגלגל וחמוד (גוף מפולח עם נקודות
   צהובות ורגליים קטנות, עיניים גדולות ומבריקות, מחושים עם כדורים, לחיים
   ורודות) לועס עלה — "נִגְס!" ועוד נגיסה: סימני נגיסה מעוגלים מופיעים בשולי
   העלה ופירורים עפים. אחר כך הוא מזדקף, פונה אלינו ומסובב סביבו חוטי משי
   זוהרים: הגולם מתמלא מלמטה למעלה, הזחל עוצם עיניים ומנמנם ונבלע בתוכו.
   הגולם זוהר מבפנים, פועם פעמיים כמו לב, נסדק בזיגזג של אור — הכיפה עפה,
   ופרפר גדול ומהמם יוצא: הכנפיים המקומטות נפרשות לכנפיים סימטריות ענקיות
   בצבעי הערכה (מעבר צבע, "עיני טווס", נקודות לבנות בשוליים הכהים) — ועם אותו
   פרצוף חמוד של הזחל! הוא מנפנף פעמיים ועף למעלה בלולאה ומשאיר שובל נצנצים.
   בסופר: שובל הנצנצים של הפרפר מצייר לב גדול וזוהר בשמיים, להקת פרפרים קטנים
   וצבעוניים מצטרפת ומרפרפת סביבו, והניצנים פורחים לפרחים לאורך הענף.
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
  function hash(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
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
  // 4-point sparkle. The four curves' control points sit a hair apart instead of all on the exact centre:
  // with one shared control point, tiny rotated sparkles (the wing twinkles) crashed Chrome's GPU process.
  function sparkPath(ctx, x, y, r) {
    var d = r * 0.06;
    ctx.beginPath(); ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x + d, y - d, x + r, y); ctx.quadraticCurveTo(x + d, y + d, x, y + r);
    ctx.quadraticCurveTo(x - d, y + d, x - r, y); ctx.quadraticCurveTo(x - d, y - d, x, y - r); ctx.closePath();
  }
  function heartShape(ctx, x, y, r) {          // small filled heart, point down, centred on (x,y)
    ctx.beginPath();
    ctx.moveTo(x, y + r * 0.9);
    ctx.bezierCurveTo(x - r * 1.25, y + r * 0.05, x - r * 0.75, y - r * 1.05, x, y - r * 0.45);
    ctx.bezierCurveTo(x + r * 0.75, y - r * 1.05, x + r * 1.25, y + r * 0.05, x, y + r * 0.9);
    ctx.closePath();
  }

  // ─── butterfly wing outlines (right side; butterfly units, body centre = 0,0), sampled once ───
  function bz(p0, p1, p2, p3, u) {
    var v = 1 - u;
    return [v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0],
            v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]];
  }
  function sampleSegs(segs, n) {
    var out = [];
    segs.forEach(function (S) { for (var k = 0; k < n; k++) out.push(bz(S[0], S[1], S[2], S[3], k / n)); });
    return out;
  }
  var FORE_S = [[[0.06, -0.08], [0.16, -0.6], [0.6, -1.08], [1.02, -1.03]],
                [[1.02, -1.03], [1.3, -1.0], [1.28, -0.62], [1.08, -0.42]],
                [[1.08, -0.42], [0.86, -0.2], [0.48, -0.05], [0.06, -0.08]]];
  var HIND_S = [[[0.06, -0.04], [0.5, -0.12], [0.94, 0.06], [0.92, 0.38]],
                [[0.92, 0.38], [0.9, 0.72], [0.56, 0.88], [0.32, 0.76]],
                [[0.32, 0.76], [0.15, 0.66], [0.07, 0.36], [0.06, -0.04]]];
  var FORE = sampleSegs(FORE_S, 26), HIND = sampleSegs(HIND_S, 22);
  function edgeDots(segs, ranges, c, inset) {
    var out = [];
    ranges.forEach(function (R) {
      var S = segs[R[0]];
      for (var k = 0; k < R[3]; k++) {
        var u = lerp(R[1], R[2], R[3] > 1 ? k / (R[3] - 1) : 0), p = bz(S[0], S[1], S[2], S[3], u);
        var dx = c[0] - p[0], dy = c[1] - p[1], d = Math.sqrt(dx * dx + dy * dy) || 1;
        out.push([p[0] + dx / d * inset, p[1] + dy / d * inset, k % 2]);
      }
    });
    return out;
  }
  var FORE_DOTS = edgeDots(FORE_S, [[0, 0.6, 0.94, 4], [1, 0.08, 0.92, 7], [2, 0.08, 0.34, 3]], [0.62, -0.58], 0.05);
  var HIND_DOTS = edgeDots(HIND_S, [[0, 0.72, 1, 3], [1, 0.1, 0.9, 6], [2, 0.08, 0.22, 2]], [0.5, 0.36], 0.048);

  // ─── heart flight path (super): arc-length samples, starting at the top notch, clockwise ───
  var HEART = (function () {
    var N = 720, xs = [], ys = [], cl = [0], i, j = 0;
    for (i = 0; i <= N; i++) {
      var t = i / N * TAU, sn = Math.sin(t);
      xs.push(16 * sn * sn * sn);
      ys.push(-(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)));
      if (i) cl.push(cl[i - 1] + Math.sqrt((xs[i] - xs[i - 1]) * (xs[i] - xs[i - 1]) + (ys[i] - ys[i - 1]) * (ys[i] - ys[i - 1])));
    }
    var top = 1e9, bot = -1e9, M = 180, pts = [];
    for (i = 0; i <= N; i++) { top = Math.min(top, ys[i]); bot = Math.max(bot, ys[i]); }
    for (i = 0; i <= M; i++) {
      var want = cl[N] * i / M;
      while (j < N - 1 && cl[j + 1] < want) j++;
      var f = clamp01((want - cl[j]) / ((cl[j + 1] - cl[j]) || 1));
      pts.push([lerp(xs[j], xs[j + 1], f), lerp(ys[j], ys[j + 1], f)]);
    }
    return { pts: pts, top: top, bot: bot, M: M };
  })();
  var H_TIP = -0.98, H_TOP = -3.12, HK = (H_TIP - H_TOP) / (HEART.bot - HEART.top);
  var HP = HEART.pts.map(function (p) { return [p[0] * HK, H_TIP + (p[1] - HEART.bot) * HK]; });
  function heartPt(u, out) {
    var f = clamp01(u) * HEART.M, i = Math.min(HEART.M - 1, Math.floor(f)), k = f - i;
    out[0] = lerp(HP[i][0], HP[i + 1][0], k); out[1] = lerp(HP[i][1], HP[i + 1][1], k);
    return out;
  }

  // ─── cocoon: right-side outline sampled for a half-width lookup ───
  var COC_R = [[[0, 0.01], [0.3, 0.01], [0.42, -0.3], [0.38, -0.62]], [[0.38, -0.62], [0.34, -0.98], [0.16, -1.22], [0, -1.3]]];
  var COC_PTS = sampleSegs(COC_R, 30).concat([[0, -1.3]]);
  function cocHW(y) {
    if (y >= COC_PTS[0][1]) return 0;
    for (var i = 1; i < COC_PTS.length; i++) {
      var a = COC_PTS[i - 1], b = COC_PTS[i];
      if (y >= b[1]) return lerp(a[0], b[0], (y - a[1]) / ((b[1] - a[1]) || 1));
    }
    return 0;
  }
  var RIM_Y = -0.86;
  var ZZ = [];
  (function () { var hw = cocHW(RIM_Y) + 0.05; for (var j = 0; j <= 8; j++) ZZ.push([-hw + j * hw / 4, RIM_Y + (j % 2 ? -0.065 : 0.045)]); })();

  // ─── the caterpillar (local units, branch top under the cocoon = 0,0, y down) ───
  var SEG_R = [0.2, 0.195, 0.185, 0.17, 0.152, 0.13];
  var SEG_HX = [0.25, 0.062, -0.126, -0.314, -0.502, -0.69];
  var SEG_VX = [-0.01, 0.018, 0.024, 0.012, -0.008, 0];
  var SEG_VY = [-0.86, -0.73, -0.59, -0.45, -0.31, -0.16];
  var HEAD_H = [0.48, -0.29], HEAD_V = [0, -1.08], HEAD_R = 0.27;
  function bTopL(u) { return 0.04 * u + 0.018 * (u > 0 ? u * u : 0); }   // branch top surface (local, y down)

  var CAT = { main: '#86D957', light: '#D2F8A6', shade: '#4C9E3A', line: '#24561F', spot: '#FFE46B',
              foot: '#3E8A31', headL: '#E0FBB8', headM: '#9BE268', headD: '#58AA42' };

  // leaf (the one that gets munched): base on the branch, tilted to the right
  var LEAF = { u: 1.07, rot: 0.36, len: 0.95, wid: 0.33 };
  var BITES = [[-0.19, -0.2], [-0.25, -0.4]];          // bite centres on the leaf's left edge (leaf-local)

  window.SUCCESS.styles.push({
    name: 'cocoon-butterfly',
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

      var pink = '#FF6FB0';
      var bandCol = mixHex(primary, '#170826', 0.8), wingLine = '#22102E';
      var heartCol = mixHex(pink, primary, 0.35), heartHi = mixHex(heartCol, '#FFFFFF', 0.6);
      var silkHi = mixHex(primary, '#FFFFFF', 0.8), silkMid = mixHex(primary, '#FFFFFF', 0.52), silkLine = mixHex(primary, '#3A2457', 0.55);
      var GLIT = ['#FFFFFF', accent, heartHi, mixHex(glow, '#FFFFFF', 0.4), '#FFF3B0'];

      // ─── timeline (fractions of dur) ───
      var T = isSuper
        ? { munch: [0.012, 0.112], bite: [0.045, 0.088], rear: [0.105, 0.145], wrap: [0.125, 0.215], sleep: 0.165, sink: [0.185, 0.215],
            glow: [0.215, 0.29], beat: [0.235, 0.275], crack: [0.272, 0.298], burst: 0.298, emerge: [0.298, 0.34], unfold: [0.332, 0.395],
            txt: 0.315, zoom: [0.2, 0.312], flap: [0.395, 0.452], toNotch: [0.45, 0.495], heart: [0.495, 0.675], toCenter: [0.675, 0.745],
            flock: [0.55, 0.75], bloom: [0.47, 0.73], fly: null }
        : { munch: [0.02, 0.185], bite: [0.075, 0.145], rear: [0.178, 0.245], wrap: [0.205, 0.352], sleep: 0.27, sink: [0.305, 0.352],
            glow: [0.352, 0.462], beat: [0.385, 0.445], crack: [0.448, 0.488], burst: 0.488, emerge: [0.488, 0.552], unfold: [0.54, 0.635],
            txt: 0.53, zoom: [0.33, 0.525], flap: [0.635, 0.745], fly: [0.742, 0.965], toNotch: null, heart: null, toCenter: null, flock: null, bloom: null };
      function ms(f) { return f * dur; }
      function prog(t, r) { return r ? clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)) : 0; }

      // ─── canvas, DPR-aware, re-fitted on resize ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var back = document.createElement('canvas'), front = document.createElement('canvas');
      var W = 0, H = 0, DPR = 1, unit = 1;
      var Lx = {};
      var UP = 3.66, DOWN = 0.42;          // art reach above / below the branch line (units of s)

      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        var top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        var s = Math.min(H * 0.2, W * 0.235, (H * 0.965 - top) / (UP + DOWN));
        Lx.s = s; Lx.top = top; Lx.cx = W * 0.5;
        Lx.by = top + UP * s + Math.max(0, H * 0.95 - top - (UP + DOWN) * s) * 0.5;
        Lx.topL = (top - Lx.by) / s;                      // the clear line in local units
        Lx.xMinL = (W * 0.05 - Lx.cx) / s; Lx.xMaxL = (W * 0.95 - Lx.cx) / s;
        // camera: starts close on the caterpillar + leaf, pulls back while the cocoon glows (done before any text shows)
        Lx.Z0 = Math.max(1, Math.min(1.62, 0.92 * W / (2.72 * s), H * 0.78 / (2.15 * s)));
        Lx.Fx = Lx.cx + 0.22 * s; Lx.Fy = Lx.by - 0.55 * s;
        Lx.Czx = W * 0.5; Lx.Czy = Math.min(H * 0.58, H - 1.15 * s * Lx.Z0);
      }
      var cam = { z: 1, x: 0, y: 0 };
      function camAt(t) {
        var e = easeInOut(prog(t, T.zoom));
        cam.z = lerp(Lx.Z0, 1, e); cam.x = lerp(Lx.Czx, Lx.Fx, e); cam.y = lerp(Lx.Czy, Lx.Fy, e);
        return cam;
      }
      function applyCam(c, k) {          // k = 1 full camera, < 1 parallax for the far layer
        var z = 1 + (cam.z - 1) * k;
        c.translate(Lx.Fx + (cam.x - Lx.Fx) * k, Lx.Fy + (cam.y - Lx.Fy) * k); c.scale(z, z); c.translate(-Lx.Fx, -Lx.Fy);
      }
      function wx(u) { return Lx.cx + u * Lx.s; }
      function bThick(u) { return lerp(0.2, 0.075, clamp01((u + 4) / 5.85)); }

      // flowers along the branch (buds in both variants; they bloom in super)
      var FLW = [{ u: -0.6, h: 0.2, col: accent, ord: 0 }, { u: 0.54, h: 0.17, col: glow, ord: 1 },
                 { u: -1.6, h: 0.17, col: pink, ord: 2 }, { u: 1.5, h: 0.2, col: primary, ord: 3 },
                 { u: -2.2, h: 0.2, col: mixHex(primary, pink, 0.5), ord: 4 }, { u: -2.85, h: 0.16, col: accent, ord: 5 }];

      function leafPath(c, len, wid) {
        c.beginPath(); c.moveTo(0, 0);
        c.bezierCurveTo(-wid * 1.2, -len * 0.18, -wid * 1.27, -len * 0.66, 0, -len);
        c.bezierCurveTo(wid * 1.27, -len * 0.66, wid * 1.2, -len * 0.18, 0, 0);
        c.closePath();
      }
      function paintLeaf(c, len, wid, lw, tone) {
        var g = c.createLinearGradient(-wid, -len * 0.3, wid, -len * 0.6);
        g.addColorStop(0, tone ? '#6FD98F' : '#4DB777'); g.addColorStop(0.5, tone ? '#3DAF6A' : '#2E9A5E'); g.addColorStop(1, '#1C6E43');
        leafPath(c, len, wid); c.fillStyle = g; c.fill();
        c.save(); c.clip();
        c.lineCap = 'round';
        c.strokeStyle = 'rgba(200,255,215,.6)'; c.lineWidth = lw * 0.9;
        c.beginPath(); c.moveTo(0, -len * 0.02); c.quadraticCurveTo(wid * 0.1, -len * 0.5, 0, -len * 0.93); c.stroke();
        c.strokeStyle = 'rgba(200,255,215,.38)'; c.lineWidth = lw * 0.55; c.beginPath();
        for (var k = 1; k <= 4; k++) {         // (left/right veins start a hair apart: no shared start points, see vein())
          var vy = -len * (0.08 + k * 0.165);
          c.moveTo(wid * 0.005, vy + len * 0.004); c.quadraticCurveTo(-wid * 0.4, vy - len * 0.04, -wid * 0.72, vy - len * 0.13);
          c.moveTo(wid * 0.035, vy - len * 0.004); c.quadraticCurveTo(wid * 0.42, vy - len * 0.04, wid * 0.74, vy - len * 0.13);
        }
        c.stroke();
        c.fillStyle = 'rgba(255,255,255,.17)';
        c.beginPath(); c.ellipse(-wid * 0.4, -len * 0.55, wid * 0.16, len * 0.22, 0.12, 0, TAU); c.fill();
        c.restore();
        leafPath(c, len, wid); c.strokeStyle = '#0F4027'; c.lineWidth = lw; c.stroke();
      }

      function buildLayers() {
        var FS = DPR * Lx.Z0;              // the branch layer is rendered sharp enough for the close-up
        back.width = cv.width; back.height = cv.height;
        front.width = Math.max(1, Math.round(W * FS)); front.height = Math.max(1, Math.round(H * FS));
        var b = back.getContext('2d'), f = front.getContext('2d'), i, x, u;
        b.setTransform(DPR, 0, 0, DPR, 0, 0); f.setTransform(FS, 0, 0, FS, 0, 0);
        var s = Lx.s, cx = Lx.cx, by = Lx.by;
        // dreamy glow behind the scene
        b.save(); b.translate(cx, by - 1.7 * s); b.scale(Math.max(W * 0.55, 3.2 * s), Math.max(H * 0.45, 2.4 * s));
        var g = b.createRadialGradient(0, 0, 0, 0, 0, 1);
        g.addColorStop(0, hexA(primary, 0.2)); g.addColorStop(0.45, hexA(glow, 0.08)); g.addColorStop(1, hexA(glow, 0));
        b.fillStyle = g; b.beginPath(); b.arc(0, 0, 1, 0, TAU); b.fill(); b.restore();
        // a few soft bokeh lights, toward the sides
        var BC = [primary, accent, glow, pink];
        for (i = 0; i < 16; i++) {
          var bx = (i % 2 ? rnd(0.0, 0.3) : rnd(0.7, 1)) * W, byy = rnd(H * 0.12, H * 0.85), br = rnd(0.12, 0.34) * s;
          var col = BC[i % 4], bg = b.createRadialGradient(bx, byy, 0, bx, byy, br);
          bg.addColorStop(0, hexA(col, 0.13)); bg.addColorStop(0.6, hexA(col, 0.07)); bg.addColorStop(1, hexA(col, 0));
          b.fillStyle = bg; b.beginPath(); b.arc(bx, byy, br, 0, TAU); b.fill();
        }
        for (i = 0; i < 80; i++) {
          b.fillStyle = 'rgba(255,255,255,' + rnd(0.12, 0.5).toFixed(2) + ')';
          b.beginPath(); b.arc(Math.random() * W, Math.random() * by, rnd(0.4, 1.2), 0, TAU); b.fill();
        }
        // far meadow silhouette with grass + little flowers
        var mt = Math.max(by + 0.3 * s, Math.min(H * 0.87, by + 0.62 * s));
        function mY(xx) { return mt + 0.06 * s * Math.sin(xx / W * 7 + 0.4) + 0.04 * s * Math.sin(xx / W * 17 + 1.3); }
        var mg = b.createLinearGradient(0, mt - 0.1 * s, 0, H);
        mg.addColorStop(0, '#1E1230'); mg.addColorStop(1, '#0C0716');
        b.fillStyle = mg; b.beginPath(); b.moveTo(-5, H + 5);
        for (x = -5; x <= W + 10; x += 6) b.lineTo(x, mY(x));
        b.lineTo(W + 10, H + 5); b.closePath(); b.fill();
        b.strokeStyle = hexA(primary, 0.32); b.lineWidth = 1.4; b.beginPath();
        for (x = -5; x <= W + 10; x += 6) { if (x === -5) b.moveTo(x, mY(x)); else b.lineTo(x, mY(x)); }
        b.stroke();
        b.lineCap = 'round';
        for (i = 0; i < 70; i++) {
          var gx = Math.random() * W, gy = mY(gx) + 2, gh = rnd(0.06, 0.16) * s, lean = rnd(-0.4, 0.4);
          b.strokeStyle = '#2A1B3D'; b.lineWidth = Math.max(1, 0.018 * s);
          b.beginPath(); b.moveTo(gx, gy); b.quadraticCurveTo(gx + lean * gh * 0.3, gy - gh * 0.6, gx + lean * gh, gy - gh); b.stroke();
        }
        for (i = 0; i < 16; i++) {
          var fx = (i + Math.random() * 0.8) / 16 * W, fy = mY(fx) - rnd(0.08, 0.2) * s, fr = rnd(0.035, 0.06) * s;
          b.strokeStyle = '#2A1B3D'; b.lineWidth = Math.max(1, 0.014 * s);
          b.beginPath(); b.moveTo(fx, mY(fx) + 2); b.lineTo(fx, fy); b.stroke();
          b.fillStyle = hexA(BC[i % 4], 0.38);
          for (var pk = 0; pk < 5; pk++) { var pa = pk / 5 * TAU; b.beginPath(); b.arc(fx + Math.cos(pa) * fr, fy + Math.sin(pa) * fr, fr * 0.7, 0, TAU); b.fill(); }
          b.fillStyle = hexA('#FFE9A0', 0.5); b.beginPath(); b.arc(fx, fy, fr * 0.55, 0, TAU); b.fill();
        }

        // ── the branch (front layer) ──
        var uL = (-12 - cx) / s, uR = 1.86;
        function topY(uu) { return by + bTopL(uu) * s; }
        function botY(uu) { return topY(uu) + bThick(uu) * s; }
        // twig up-left with a leaf
        var tU = Math.max(uL + 0.5, -1.25), tB = [wx(tU), topY(tU) + 0.04 * s], tE = [wx(tU - 0.5), topY(tU) - 0.6 * s];
        f.lineCap = 'round';
        f.strokeStyle = '#3A2215'; f.lineWidth = 0.085 * s;
        f.beginPath(); f.moveTo(tB[0], tB[1]); f.quadraticCurveTo(tB[0] - 0.05 * s, tE[1] + 0.25 * s, tE[0], tE[1]); f.stroke();
        f.strokeStyle = '#7A4E33'; f.lineWidth = 0.055 * s; f.stroke();
        f.save(); f.translate(tE[0], tE[1]); f.rotate(-0.7); paintLeaf(f, 0.62 * s, 0.22 * s, Math.max(1, 0.02 * s), 1); f.restore();
        f.save(); f.translate(lerp(tB[0], tE[0], 0.55), lerp(tB[1], tE[1], 0.55)); f.rotate(0.9); paintLeaf(f, 0.46 * s, 0.17 * s, Math.max(1, 0.018 * s), 0); f.restore();
        // twig down-right with hanging leaves
        var dU = 1.3, dB = [wx(dU), botY(dU) - 0.03 * s], dE = [wx(dU + 0.28), botY(dU) + 0.3 * s];
        f.strokeStyle = '#3A2215'; f.lineWidth = 0.06 * s;
        f.beginPath(); f.moveTo(dB[0], dB[1]); f.quadraticCurveTo(dB[0] + 0.2 * s, dB[1] + 0.05 * s, dE[0], dE[1]); f.stroke();
        f.strokeStyle = '#6E4630'; f.lineWidth = 0.035 * s; f.stroke();
        f.save(); f.translate(dE[0], dE[1]); f.rotate(Math.PI - 0.35); paintLeaf(f, 0.5 * s, 0.18 * s, Math.max(1, 0.018 * s), 0); f.restore();
        f.save(); f.translate(lerp(dB[0], dE[0], 0.5), lerp(dB[1], dE[1], 0.5) + 0.02 * s); f.rotate(Math.PI + 0.6); paintLeaf(f, 0.4 * s, 0.15 * s, Math.max(1, 0.016 * s), 1); f.restore();
        // leaves hanging under the branch on the left
        [[-1.9, 2.75, 0.5], [-0.95, 3.4, 0.42], [-3.1, 2.95, 0.46]].forEach(function (q) {
          if (q[0] < uL + 0.2) return;
          f.save(); f.translate(wx(q[0]), botY(q[0]) - 0.02 * s); f.rotate(q[1]); paintLeaf(f, q[2] * s, 0.17 * s, Math.max(1, 0.017 * s), q[0] > -1.5 ? 1 : 0); f.restore();
        });
        // main branch body
        var bgr = f.createLinearGradient(0, by - 0.3 * s, 0, by + 0.3 * s);
        bgr.addColorStop(0, '#A87650'); bgr.addColorStop(0.45, '#744A2F'); bgr.addColorStop(1, '#3B2215');
        f.beginPath();
        for (u = uL; u <= uR; u += 0.04) { if (u === uL) f.moveTo(wx(u), topY(u)); else f.lineTo(wx(u), topY(u)); }
        var tipR = bThick(uR) * s * 0.5;
        f.arc(wx(uR), topY(uR) + tipR, tipR, -Math.PI / 2, Math.PI / 2);
        for (u = uR; u >= uL; u -= 0.04) f.lineTo(wx(u), botY(u));
        f.closePath();
        f.fillStyle = bgr; f.fill();
        f.strokeStyle = '#2A170D'; f.lineWidth = Math.max(1.2, 0.022 * s); f.stroke();
        // warm top light + bark
        f.strokeStyle = 'rgba(255,214,170,.45)'; f.lineWidth = Math.max(1, 0.02 * s); f.beginPath();
        for (u = uL; u <= uR - 0.05; u += 0.04) { var yy = topY(u) + 0.02 * s; if (u === uL) f.moveTo(wx(u), yy); else f.lineTo(wx(u), yy); }
        f.stroke();
        for (i = 0; i < 26; i++) {
          u = lerp(uL, uR - 0.2, (i + Math.random() * 0.7) / 26);
          var bt = bThick(u) * s, bx0 = wx(u), by0 = topY(u) + bt * rnd(0.35, 0.75), bl = rnd(0.12, 0.26) * s;
          f.strokeStyle = 'rgba(40,20,10,.5)'; f.lineWidth = Math.max(1, 0.014 * s);
          f.beginPath(); f.moveTo(bx0, by0); f.quadraticCurveTo(bx0 + bl * 0.5, by0 - bt * 0.12, bx0 + bl, by0); f.stroke();
          f.strokeStyle = 'rgba(255,214,170,.16)'; f.beginPath(); f.moveTo(bx0, by0 - 1.5); f.quadraticCurveTo(bx0 + bl * 0.5, by0 - bt * 0.12 - 1.5, bx0 + bl, by0 - 1.5); f.stroke();
        }
        if (-2.4 > uL + 0.3) {      // a little knot
          var kx = wx(-2.4), ky = topY(-2.4) + bThick(-2.4) * s * 0.5;
          f.fillStyle = '#4A2C1B'; f.beginPath(); f.ellipse(kx, ky, 0.07 * s, 0.045 * s, 0, 0, TAU); f.fill();
          f.strokeStyle = 'rgba(255,214,170,.3)'; f.lineWidth = Math.max(1, 0.012 * s);
          f.beginPath(); f.ellipse(kx, ky, 0.1 * s, 0.065 * s, 0, Math.PI * 1.1, Math.PI * 1.9); f.stroke();
        }
        // flower stems (buds / flowers are drawn live)
        FLW.forEach(function (F) {
          F.on = wx(F.u) > W * 0.04 && wx(F.u) < W * 0.96;
          if (!F.on) return;
          var sx0 = wx(F.u), sy0 = topY(F.u) + 0.02 * s, ex = sx0 + 0.03 * s, ey = topY(F.u) - F.h * s;
          f.strokeStyle = '#1F5A2A'; f.lineWidth = Math.max(1.5, 0.04 * s);
          f.beginPath(); f.moveTo(sx0, sy0); f.quadraticCurveTo(sx0 - 0.05 * s, (sy0 + ey) / 2, ex, ey); f.stroke();
          f.strokeStyle = '#4FB35A'; f.lineWidth = Math.max(1, 0.022 * s); f.stroke();
          f.save(); f.translate(sx0 - 0.01 * s, (sy0 + ey) / 2 + 0.02 * s); f.rotate(-1.1); paintLeaf(f, 0.14 * s, 0.05 * s, Math.max(0.8, 0.01 * s), 1); f.restore();
        });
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

      // glow sprites (off-DOM)
      function mkGlow(c0, c1, c2) {
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, c0); gr.addColorStop(0.22, c1); gr.addColorStop(0.55, c2); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
      }
      var sprWarm = mkGlow('rgba(255,255,236,1)', 'rgba(255,236,170,.8)', 'rgba(255,210,120,.22)');
      var sprPink = mkGlow('rgba(255,250,252,1)', hexA(heartHi, 0.8), hexA(heartCol, 0.25));
      var sprCool = mkGlow('rgba(255,255,255,1)', hexA(mixHex(glow, '#FFFFFF', 0.5), 0.75), hexA(glow, 0.22));

      // ─── wing + cocoon gradients (local units — created once, valid under any transform) ───
      var gFore = ctx.createRadialGradient(0.08, -0.12, 0.04, 0.08, -0.12, 1.32);
      gFore.addColorStop(0, mixHex(glow, '#FFFFFF', 0.55)); gFore.addColorStop(0.3, mixHex(glow, primary, 0.45));
      gFore.addColorStop(0.62, primary); gFore.addColorStop(0.86, mixHex(primary, pink, 0.55)); gFore.addColorStop(1, mixHex(primary, pink, 0.6));
      var gHind = ctx.createRadialGradient(0.08, 0, 0.03, 0.08, 0, 1.0);
      gHind.addColorStop(0, mixHex(glow, '#FFFFFF', 0.5)); gHind.addColorStop(0.35, mixHex(glow, primary, 0.5));
      gHind.addColorStop(0.7, mixHex(primary, pink, 0.35)); gHind.addColorStop(1, mixHex(primary, pink, 0.6));
      var gCoc = ctx.createLinearGradient(-0.4, -0.5, 0.42, -0.4);
      gCoc.addColorStop(0, silkMid); gCoc.addColorStop(0.3, '#FFFDF8'); gCoc.addColorStop(0.62, silkHi); gCoc.addColorStop(1, silkMid);
      var gCocI = ctx.createLinearGradient(-0.3, -1.2, 0.35, -0.1);
      gCocI.addColorStop(0, hexA(glow, 0.0)); gCocI.addColorStop(0.3, hexA(glow, 0.22)); gCocI.addColorStop(0.55, hexA('#FFFFFF', 0));
      gCocI.addColorStop(0.75, hexA(pink, 0.2)); gCocI.addColorStop(1, hexA(primary, 0.25));
      var gCocV = ctx.createLinearGradient(0, -1.3, 0, 0.02);
      gCocV.addColorStop(0, 'rgba(255,255,255,0)'); gCocV.addColorStop(0.6, 'rgba(255,255,255,0)'); gCocV.addColorStop(1, hexA(mixHex(primary, '#2A1840', 0.4), 0.35));
      var gRim = ctx.createRadialGradient(0, RIM_Y, 0.02, 0, RIM_Y, 0.34);
      gRim.addColorStop(0, mixHex(primary, '#120822', 0.45)); gRim.addColorStop(1, mixHex(primary, '#120822', 0.75));

      // ─── particles / extras ───
      var bgStars = [];
      for (var bs = 0; bs < 24; bs++)
        bgStars.push({ x: Math.random(), y: Math.random(), tw: Math.random() * TAU, rate: 2 + Math.random() * 4,
                       size: 0.8 + Math.random() * 1.5, color: bs % 3 === 0 ? glow : bs % 4 === 0 ? accent : '#FFFFFF' });
      var FC = [[primary, mixHex(primary, '#FFFFFF', 0.55)], [accent, '#FFF4C8'], [glow, mixHex(glow, '#FFFFFF', 0.6)],
                ['#FF8FC8', '#FFE0F0'], ['#7FE3C4', '#E2FFF5'], [mixHex(primary, pink, 0.5), '#FFE6F4']];
      var flock = [];
      if (isSuper) for (var fi = 0; fi < 10; fi++)
        flock.push({ side: fi % 2 ? 1 : -1, sy: rnd(-2.9, -1.0), ang: fi / 10 * TAU + 0.3, dl: (fi % 5) * 0.022 + (fi > 4 ? 0.01 : 0),
                     sz: rnd(0.25, 0.32), ci: fi % FC.length, ph: rnd(0, TAU), rate: rnd(0.03, 0.042), cp: rnd(-0.9, 0.9), rx: rnd(0.92, 1.08) });
      // The little butterflies' wings are pre-rendered once per colour and drawn with drawImage. Filling these
      // tiny, mirrored, squashed ellipse paths every frame crashed Chrome's GPU process now and then.
      var WSX0 = -0.04, WSY0 = -0.74, WSW = 0.94, WSH = 1.3, wingSpr = [], wingSprR = 0;
      function ensureWingSprites() {
        var R = Math.max(16, Math.ceil(0.34 * Lx.s * DPR * 1.25)), c, k;
        if (R === wingSprR) return;
        wingSprR = R;
        // [x, y, rx, ry, rot, layer]: layer 0 = dark outline, 1 = main colour, 2 = light inner colour
        var E = [[0.42, -0.32, 0.46, 0.34, -0.55, 0], [0.3, 0.27, 0.3, 0.24, 0.5, 0],
                 [0.42, -0.32, 0.4, 0.28, -0.55, 1], [0.3, 0.27, 0.25, 0.19, 0.5, 1],
                 [0.3, -0.24, 0.2, 0.13, -0.55, 2], [0.22, 0.2, 0.12, 0.09, 0.5, 2],
                 [0.66, -0.5, 0.06, 0.06, 0, 3], [0.42, 0.38, 0.045, 0.045, 0, 3]];
        for (c = 0; c < FC.length; c++) {
          var sp = wingSpr[c] || (wingSpr[c] = document.createElement('canvas'));
          sp.width = Math.ceil(WSW * R); sp.height = Math.ceil(WSH * R);
          var g = sp.getContext('2d');
          g.setTransform(R, 0, 0, R, -WSX0 * R, -WSY0 * R);
          for (k = 0; k < E.length; k++) {
            g.fillStyle = [wingLine, FC[c][0], FC[c][1], '#FFFFFF'][E[k][5]];
            g.beginPath(); g.ellipse(E[k][0], E[k][1], E[k][2], E[k][3], E[k][4], 0, TAU); g.fill();
          }
        }
      }

      // ─── praise + points ───
      var txt = document.createElement('div');
      txt.dir = 'rtl';
      txt.textContent = praise;
      txt.style.cssText =
        'position:absolute;left:50%;top:13%;transform:translate(-50%,-50%) scale(0);opacity:0;' +
        'font-weight:900;white-space:nowrap;text-align:center;will-change:transform,opacity;' +
        'color:' + textCol + ';font-size:' + (isSuper ? 'clamp(34px,8vw,84px)' : 'clamp(28px,5.6vw,58px)') + ';' +
        'text-shadow:0 0 18px ' + hexA(primary, 0.95) + ',0 0 46px ' + hexA(heartCol, 0.55) + ',0 2px 5px rgba(0,0,0,.45)';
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
      function ell(x, y, rx, ry, rot) { ctx.moveTo(x + rx * Math.cos(rot), y + rx * Math.sin(rot)); ctx.ellipse(x, y, Math.max(1e-4, rx), Math.max(1e-4, ry), rot, 0, TAU); }

      // face shared by the caterpillar and the butterfly (head-local: centre 0,0, radius r)
      // mode 0 = open eyes, 1 = sleepy, 2 = happy; look = sideways shift (-1..1); mouth 0..1 open (munch), smile = big open smile
      function face(r, look, mode, open, mouth, smile) {
        var i, lx = look * r;
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        for (i = -1; i <= 1; i += 2) {
          var far = (i < 0) === (look > 0), es = far ? 1 - 0.18 * Math.abs(look) : 1;
          var ex = lx + i * 0.37 * r * (1 - 0.25 * Math.abs(look)), ey = -0.04 * r, erx = 0.2 * r * es, ery = 0.25 * r * es;
          if (mode === 1) {
            ctx.strokeStyle = '#2A1840'; ctx.lineWidth = 0.055 * r;
            ctx.beginPath(); ctx.arc(ex, ey - 0.05 * r, erx * 0.95, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
            ctx.lineWidth = 0.035 * r; ctx.beginPath();
            var la = i > 0 ? 0.18 * Math.PI : 0.82 * Math.PI, lxx = ex + Math.cos(la) * erx * 0.95, lyy = ey - 0.05 * r + Math.sin(la) * erx * 0.95;
            ctx.moveTo(lxx, lyy); ctx.lineTo(lxx + i * 0.07 * r, lyy + 0.05 * r); ctx.stroke();
            continue;
          }
          if (mode === 2) {
            ctx.strokeStyle = '#2A1840'; ctx.lineWidth = 0.06 * r;
            ctx.beginPath(); ctx.arc(ex, ey + 0.07 * r, erx * 0.95, Math.PI + 0.3, TAU - 0.3); ctx.stroke();
            continue;
          }
          var o = Math.max(0.08, Math.min(1, open)), eyo = ey + ery * (1 - o) * 0.5;
          ctx.save();
          ctx.beginPath(); ctx.ellipse(ex, eyo, erx, ery * o, 0, 0, TAU); ctx.clip();
          var eg = ctx.createLinearGradient(0, ey - ery, 0, ey + ery);
          eg.addColorStop(0, '#1C1030'); eg.addColorStop(0.62, '#3A2160'); eg.addColorStop(1, mixHex(primary, '#3A2160', 0.35));
          ctx.fillStyle = eg; ctx.fillRect(ex - erx, ey - ery, erx * 2, ery * 2);
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath(); ctx.arc(ex - erx * 0.28 + look * erx * 0.2, ey - ery * 0.36, erx * 0.46, 0, TAU); ctx.fill();
          ctx.beginPath(); ctx.arc(ex + erx * 0.36 + look * erx * 0.2, ey + ery * 0.38, erx * 0.2, 0, TAU); ctx.fill();
          ctx.restore();
          // lashes on the outer top corner
          ctx.strokeStyle = '#1C1030'; ctx.lineWidth = 0.035 * r;
          var ca = i > 0 ? -0.35 : Math.PI + 0.35, cxx = ex + Math.cos(ca) * erx, cyy = eyo + Math.sin(ca) * ery * o;
          ctx.beginPath(); ctx.moveTo(cxx, cyy); ctx.lineTo(cxx + i * 0.08 * r, cyy - 0.05 * r);
          var cb = i > 0 ? -0.75 : Math.PI + 0.75, cx2 = ex + Math.cos(cb) * erx, cy2 = eyo + Math.sin(cb) * ery * o;
          ctx.moveTo(cx2, cy2); ctx.lineTo(cx2 + i * 0.05 * r, cy2 - 0.08 * r); ctx.stroke();
        }
        // blush
        ctx.fillStyle = 'rgba(255,110,150,.55)';
        ctx.beginPath(); ell(lx - 0.6 * r * (1 - 0.3 * Math.max(0, look)), 0.27 * r, 0.16 * r, 0.095 * r, 0); ell(lx + 0.6 * r * (1 - 0.3 * Math.max(0, -look)), 0.27 * r, 0.16 * r, 0.095 * r, 0); ctx.fill();
        // mouth
        var mx = lx * 0.95, my = 0.34 * r;
        if (mouth > 0.05) {
          ctx.fillStyle = '#6A1F3C'; ctx.beginPath(); ell(mx, my + 0.02 * r, 0.09 * r, (0.03 + 0.08 * mouth) * r, 0); ctx.fill();
          ctx.fillStyle = '#FF8AA8'; ctx.beginPath(); ell(mx, my + (0.04 + 0.05 * mouth) * r, 0.055 * r, 0.03 * mouth * r, 0); ctx.fill();
        } else if (smile > 0) {
          ctx.beginPath(); ctx.moveTo(mx - 0.15 * r, my - 0.02 * r);
          ctx.quadraticCurveTo(mx, my + (0.1 + 0.12 * smile) * r, mx + 0.15 * r, my - 0.02 * r);
          ctx.quadraticCurveTo(mx, my + 0.04 * r, mx - 0.15 * r, my - 0.02 * r); ctx.closePath();
          ctx.fillStyle = '#6A1F3C'; ctx.fill();
          ctx.save(); ctx.clip(); ctx.fillStyle = '#FF8AA8'; ctx.beginPath(); ell(mx, my + (0.1 + 0.1 * smile) * r, 0.08 * r, 0.05 * r, 0); ctx.fill(); ctx.restore();
          ctx.strokeStyle = '#2A1840'; ctx.lineWidth = 0.035 * r; ctx.stroke();
        } else {
          ctx.strokeStyle = '#2A1840'; ctx.lineWidth = 0.045 * r;
          ctx.beginPath(); ctx.arc(mx, my - 0.06 * r, 0.12 * r, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
        }
      }
      function antenna(x0, y0, x1, y1, bend, br) {
        ctx.lineCap = 'round';
        ctx.strokeStyle = CAT.line; ctx.lineWidth = br * 0.55;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2 + bend, (y0 + y1) / 2, x1, y1); ctx.stroke();
        ctx.strokeStyle = CAT.headM; ctx.lineWidth = br * 0.25; ctx.stroke();
        var ag = ctx.createRadialGradient(x1 - br * 0.35, y1 - br * 0.35, br * 0.1, x1, y1, br);
        ag.addColorStop(0, '#FFF6C4'); ag.addColorStop(0.5, '#FFCB45'); ag.addColorStop(1, '#F08A1C');
        ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(x1, y1, br, 0, TAU); ctx.fill();
        ctx.strokeStyle = CAT.line; ctx.lineWidth = br * 0.22; ctx.stroke();
      }
      // green head (caterpillar + butterfly): look 0 = facing us
      function greenHead(x, y, r, look, mode, open, mouth, smile, wig, al) {
        al = al || 1;
        antenna(x - 0.3 * r + look * 0.25 * r, y - 0.78 * r, x - (0.62 * al - look * 0.35) * r + wig * 0.05 * r, y - (0.78 + 0.72 * al) * r, -0.12 * r * al, 0.13 * r);
        antenna(x + 0.3 * r + look * 0.25 * r, y - 0.8 * r, x + (0.66 * al + look * 0.35) * r - wig * 0.05 * r, y - (0.8 + 0.68 * al) * r, 0.12 * r * al, 0.13 * r);
        ctx.fillStyle = CAT.line; ctx.beginPath(); ctx.arc(x, y, r + 0.028, 0, TAU); ctx.fill();
        var hg = ctx.createRadialGradient(x - 0.35 * r, y - 0.4 * r, 0.05 * r, x, y, r * 1.1);
        hg.addColorStop(0, CAT.headL); hg.addColorStop(0.45, CAT.headM); hg.addColorStop(1, CAT.headD);
        ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ell(x - 0.38 * r, y - 0.55 * r, 0.2 * r, 0.1 * r, -0.6); ctx.fill();
        ctx.save(); ctx.translate(x, y); face(r, look, mode, open, mouth, smile); ctx.restore();
      }

      // the caterpillar: st.stand 0..1, st.hdx/hdy head lunge, st.mouth, st.mode, st.sink, st.t
      var SPX = new Float64Array(6), SPY = new Float64Array(6), SW = new Float64Array(6);
      function drawCaterpillar(st) {
        var i, t = st.t;
        var wh = easeInOut(clamp01(st.stand * 1.6));
        for (i = 0; i < 6; i++) {
          var w = easeInOut(clamp01(st.stand * 1.6 - (i + 1) * 0.1)), r = SEG_R[i];
          var hx = SEG_HX[i], hy = bTopL(hx) - r - 0.022 * Math.max(0, Math.sin(t * 0.011 - i * 0.9)) * (1 - st.stand);
          if (i === 0) { hx += st.hdx * 0.35; hy += st.hdy * 0.45; }
          SPX[i] = lerp(hx, SEG_VX[i], w); SPY[i] = lerp(hy, SEG_VY[i] - 0.03 * st.sink, w) - Math.sin(Math.PI * w) * 0.12;
          SW[i] = w;
        }
        var hr = HEAD_R * lerp(1, 0.84, st.sink);
        var Hx = lerp(HEAD_H[0] + st.hdx, HEAD_V[0], wh), Hy = lerp(HEAD_H[1] + st.hdy, HEAD_V[1] + 0.14 * st.sink, wh) - Math.sin(Math.PI * wh) * 0.1;
        // little feet
        var fa = clamp01(1 - st.stand * 2.2);
        if (fa > 0) {
          ctx.globalAlpha = fa;
          for (i = 0; i < 6; i++) {
            var fx = SPX[i], fy = bTopL(fx) - 0.03;
            ctx.fillStyle = CAT.line; ctx.beginPath(); ell(fx - 0.06, fy, 0.055, 0.05, 0); ell(fx + 0.05, fy, 0.055, 0.05, 0); ctx.fill();
            ctx.fillStyle = CAT.foot; ctx.beginPath(); ell(fx - 0.06, fy - 0.004, 0.035, 0.03, 0); ell(fx + 0.05, fy - 0.004, 0.035, 0.03, 0); ctx.fill();
          }
          ctx.globalAlpha = 1;
        }
        // outline pass (one piece), then segments tail → front
        ctx.fillStyle = CAT.line; ctx.beginPath();
        for (i = 0; i < 6; i++) circ(SPX[i], SPY[i], SEG_R[i] + 0.028);
        ctx.fill();
        for (i = 5; i >= 0; i--) {
          var x = SPX[i], y = SPY[i], rr = SEG_R[i];
          var g = ctx.createRadialGradient(x - 0.35 * rr, y - 0.42 * rr, 0.05 * rr, x, y, rr * 1.15);
          g.addColorStop(0, CAT.light); g.addColorStop(0.5, CAT.main); g.addColorStop(1, CAT.shade);
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.fill();
          if (i < 5) { ctx.strokeStyle = hexA(CAT.line, 0.45); ctx.lineWidth = 0.014; ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.stroke(); }
          // spot + shine (rotate toward the front as it stands)
          var sox = lerp(-0.05, 0.34, SW[i]) * rr, soy = lerp(-0.5, -0.12, SW[i]) * rr;
          ctx.fillStyle = CAT.spot; ctx.beginPath(); ell(x + sox, y + soy, 0.22 * rr, 0.17 * rr, 0); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ell(x + sox - 0.05 * rr, y + soy - 0.05 * rr, 0.07 * rr, 0.05 * rr, 0); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ell(x - 0.42 * rr, y - 0.42 * rr, 0.16 * rr, 0.08 * rr, -0.7); ctx.fill();
        }
        greenHead(Hx, Hy, hr, lerp(0.32, 0, wh), st.mode, st.open, st.mouth, 0, Math.sin(t * 0.009));
      }

      function cocoonPath() {
        ctx.beginPath();
        ctx.moveTo(0, 0.01);
        ctx.bezierCurveTo(0.3, 0.01, 0.42, -0.3, 0.38, -0.62);
        ctx.bezierCurveTo(0.34, -0.98, 0.16, -1.22, 0, -1.3);
        ctx.bezierCurveTo(-0.16, -1.22, -0.34, -0.98, -0.38, -0.62);
        ctx.bezierCurveTo(-0.42, -0.3, -0.3, 0.01, 0, 0.01);
        ctx.closePath();
      }
      function paintCocoon(gl) {
        var y, k;
        cocoonPath(); ctx.fillStyle = gCoc; ctx.fill();
        ctx.save(); ctx.clip();
        ctx.fillStyle = gCocV; ctx.fillRect(-0.5, -1.35, 1, 1.4);
        // pearly iridescent sheen
        ctx.fillStyle = gCocI; ctx.fillRect(-0.5, -1.35, 1, 1.4);
        if (gl > 0) {
          ctx.globalCompositeOperation = 'lighter';
          var ig = ctx.createRadialGradient(0, -0.62, 0.02, 0, -0.62, 0.7);
          ig.addColorStop(0, 'rgba(255,250,220,' + (0.85 * gl).toFixed(3) + ')'); ig.addColorStop(0.45, hexA(accent, 0.55 * gl)); ig.addColorStop(1, hexA(primary, 0.1 * gl));
          ctx.fillStyle = ig; ctx.fillRect(-0.5, -1.35, 1, 1.4);
          ctx.globalCompositeOperation = 'source-over';
        }
        // wrapped silk: curved rings + criss-cross threads
        ctx.lineCap = 'round';
        ctx.lineWidth = 0.02;
        for (y = -0.08, k = 0; y > -1.25; y -= 0.105, k++) {
          var hw = cocHW(y) + 0.03, tilt = (k % 2 ? 0.035 : -0.035);
          ctx.strokeStyle = hexA(silkLine, 0.36 * (1 - 0.5 * gl));
          ctx.beginPath(); ctx.moveTo(-hw, y - 0.02 - tilt); ctx.quadraticCurveTo(0, y + 0.07, hw, y - 0.02 + tilt); ctx.stroke();
          ctx.strokeStyle = 'rgba(255,255,255,.75)';
          ctx.beginPath(); ctx.moveTo(-hw, y - 0.035 - tilt); ctx.quadraticCurveTo(0, y + 0.055, hw, y - 0.035 + tilt); ctx.stroke();
        }
        // a band of golden dots (like a real chrysalis)
        ctx.fillStyle = gl > 0 ? '#FFF2B0' : '#F2C13A'; ctx.beginPath();
        for (k = -3; k <= 3; k++) { var dxk = k * 0.085, dyk = -0.47 + 0.04 * (1 - Math.abs(k) / 3); circ(dxk, dyk, 0.026 - Math.abs(k) * 0.003); }
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath();
        for (k = -3; k <= 3; k++) circ(k * 0.085 - 0.008, -0.477 + 0.04 * (1 - Math.abs(k) / 3), 0.008);
        ctx.fill();
        ctx.strokeStyle = hexA(gl > 0 ? '#FFF7D8' : '#FFFFFF', 0.5 + 0.4 * gl); ctx.lineWidth = 0.009;
        ctx.beginPath();
        for (k = -7; k <= 7; k++) {
          ctx.moveTo(-0.45, k * 0.16 - 0.62 - 0.18); ctx.quadraticCurveTo(0, k * 0.16 - 0.62 + 0.05, 0.45, k * 0.16 - 0.62 + 0.18);
          ctx.moveTo(-0.45, k * 0.16 - 0.62 + 0.2); ctx.quadraticCurveTo(0, k * 0.16 - 0.62 + 0.04, 0.45, k * 0.16 - 0.62 - 0.16);
        }
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.62)'; ctx.beginPath(); ell(-0.17, -0.66, 0.06, 0.27, 0.12); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ell(0.2, -0.38, 0.035, 0.1, -0.3); ctx.fill();
        ctx.restore();
        cocoonPath(); ctx.strokeStyle = silkLine; ctx.lineWidth = 0.024; ctx.stroke();
      }
      function zzRegion(up) {
        ctx.beginPath(); ctx.moveTo(-0.7, up ? -2 : 0.5);
        for (var j = 0; j < ZZ.length; j++) ctx.lineTo(j === 0 ? -0.7 : j === ZZ.length - 1 ? 0.7 : ZZ[j][0], ZZ[j][1]);
        ctx.lineTo(0.7, up ? -2 : 0.5); ctx.closePath();
      }
      function silkPad() {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ell(-0.12, 0.005, 0.09, 0.035, 0.1); ell(0.1, 0.005, 0.1, 0.035, -0.1); ell(0, 0.012, 0.12, 0.03, 0); ctx.fill();
        ctx.strokeStyle = hexA(silkLine, 0.5); ctx.lineWidth = 0.01; ctx.stroke();
      }

      // ─── the butterfly ───
      function wingPoly(P, cr, ax, ay) {
        ctx.beginPath();
        for (var k = 0; k < P.length; k++) {
          var x = P[k][0], y = P[k][1];
          if (cr > 0) { var f = 1 + cr * (0.15 * Math.sin(k * 0.95) - 0.08 + 0.06 * Math.sin(k * 2.7 + 1)); x = ax + (x - ax) * f; y = ay + (y - ay) * f; }
          if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y);
        }
        ctx.closePath();
      }
      // the part u0..1 of the quadratic (x0,y0)-(cx,cy)-(ex,ey), same shape, as a new sub-path
      function vein(x0, y0, cx, cy, ex, ey, u0) {
        var v = 1 - u0;
        ctx.moveTo(v * v * x0 + 2 * v * u0 * cx + u0 * u0 * ex, v * v * y0 + 2 * v * u0 * cy + u0 * u0 * ey);
        ctx.quadraticCurveTo(v * cx + u0 * ex, v * cy + u0 * ey, ex, ey);
      }
      function paintWing(fore, cr) {
        var P = fore ? FORE : HIND, ax = 0.06, ay = fore ? -0.08 : -0.04, i, D = fore ? FORE_DOTS : HIND_DOTS;
        wingPoly(P, cr, ax, ay);
        ctx.fillStyle = fore ? gFore : gHind; ctx.fill();
        ctx.save(); ctx.clip();
        ctx.lineCap = 'round';
        // veins
        ctx.strokeStyle = hexA(bandCol, 0.32); ctx.lineWidth = 0.016;
        // (each vein starts a little way along its own curve: several stroked sub-paths sharing one exact start
        //  point crashed Chrome's GPU process at some sizes; the trimmed root is hidden under the body)
        ctx.beginPath();
        if (fore) {
          vein(0.08, -0.1, 0.42, -0.62, 0.92, -0.98, 0.03);
          vein(0.08, -0.1, 0.6, -0.55, 1.12, -0.74, 0.045);
          vein(0.08, -0.1, 0.62, -0.36, 1.06, -0.5, 0.06);
          vein(0.08, -0.1, 0.5, -0.18, 0.86, -0.26, 0.075);
        } else {
          vein(0.08, -0.03, 0.5, 0.02, 0.88, 0.3, 0.03);
          vein(0.08, -0.03, 0.45, 0.22, 0.72, 0.66, 0.045);
          vein(0.08, -0.03, 0.25, 0.3, 0.38, 0.72, 0.06);
        }
        ctx.stroke();
        // dark border band with white dots
        wingPoly(P, cr, ax, ay);
        ctx.strokeStyle = bandCol; ctx.lineWidth = fore ? 0.18 : 0.16; ctx.stroke();
        ctx.fillStyle = '#FFFFFF'; ctx.beginPath();
        for (i = 0; i < D.length; i++) circ(D[i][0], D[i][1], D[i][2] ? 0.019 : 0.027);
        ctx.fill();
        // eye-spot
        var ex = fore ? 0.74 : 0.58, ey = fore ? -0.68 : 0.42, er = fore ? 0.155 : 0.125;
        ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(ex, ey, er, 0, TAU); ctx.fill();
        ctx.fillStyle = bandCol; ctx.beginPath(); ctx.arc(ex, ey, er * 0.66, 0, TAU); ctx.fill();
        ctx.fillStyle = mixHex(glow, '#FFFFFF', 0.35); ctx.beginPath(); ctx.arc(ex, ey, er * 0.34, 0, TAU); ctx.fill();
        ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(ex - er * 0.25, ey - er * 0.28, er * 0.16, 0, TAU); ctx.fill();
        // sheen
        ctx.fillStyle = 'rgba(255,255,255,.22)';
        if (fore) { ctx.beginPath(); ell(0.42, -0.62, 0.3, 0.07, -0.85); ctx.fill(); }
        else { ctx.beginPath(); ell(0.4, 0.12, 0.22, 0.05, 0.35); ctx.fill(); }
        // crumple wrinkles
        if (cr > 0.02) {
          ctx.strokeStyle = hexA(bandCol, 0.55 * cr); ctx.lineWidth = 0.03;
          ctx.beginPath();
          ctx.moveTo(0.2, -0.3); ctx.lineTo(0.55, -0.42); ctx.lineTo(0.62, -0.8);
          ctx.moveTo(0.35, -0.15); ctx.lineTo(0.8, -0.5); ctx.lineTo(0.95, -0.9);
          ctx.moveTo(0.2, 0.2); ctx.lineTo(0.55, 0.3); ctx.lineTo(0.5, 0.62);
          ctx.stroke();
        }
        ctx.restore();
        wingPoly(P, cr, ax, ay);
        ctx.strokeStyle = wingLine; ctx.lineWidth = 0.03; ctx.lineJoin = 'round'; ctx.stroke();
      }
      var WTW = [[0.52, -0.5], [-0.9, -0.78], [0.42, 0.3], [-0.5, 0.48], [0.95, -0.72], [-0.38, -0.36]];
      // st: ws (wing scale), cr (crumple), fold (0 open..1 folded up), flap (wing x-scale), face bits
      function drawButterfly(x, y, sc, tilt, st) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(sc, sc);
        var pass, side;
        for (pass = 0; pass < 2; pass++) {
          var fore = pass === 1, ax = 0.06, ay = fore ? -0.08 : -0.04, rot = -(fore ? 0.85 : 0.5) * st.fold;
          for (side = -1; side <= 1; side += 2) {
            ctx.save(); ctx.scale(side * st.flap, 1);
            ctx.translate(ax, ay); ctx.rotate(rot); ctx.scale(st.ws, st.ws); ctx.translate(-ax, -ay);
            paintWing(fore, st.cr);
            ctx.restore();
          }
        }
        // a few twinkles glinting on the open wings
        if (st.ws > 0.9 && st.cr < 0.05) {
          ctx.globalCompositeOperation = 'lighter';
          for (var g = 0; g < 6; g++) {
            var gk = Math.pow(Math.max(0, Math.sin(st.t * 0.006 + g * 2.1)), 6);
            if (gk < 0.02) continue;
            var gx = WTW[g][0] * st.flap, gy = WTW[g][1];
            ctx.fillStyle = 'rgba(255,255,250,' + gk.toFixed(3) + ')';
            sparkPath(ctx, gx, gy, 0.09 * gk + 0.02); ctx.fill();
          }
          ctx.globalCompositeOperation = 'source-over';
        }
        // body: abdomen segments, fuzzy thorax
        var AB = [[0.5, 0.05, 0.065], [0.39, 0.07, 0.085], [0.26, 0.085, 0.095], [0.11, 0.095, 0.105]], i;
        ctx.fillStyle = CAT.line; ctx.beginPath();
        for (i = 0; i < AB.length; i++) ell(0, AB[i][0], AB[i][1] + 0.025, AB[i][2] + 0.025, 0);
        ell(0, -0.13, 0.145, 0.185, 0); ctx.fill();
        for (i = 0; i < AB.length; i++) {
          var ag = ctx.createRadialGradient(-0.03, AB[i][0] - 0.04, 0.01, 0, AB[i][0], AB[i][1] * 1.2);
          ag.addColorStop(0, CAT.light); ag.addColorStop(0.55, CAT.main); ag.addColorStop(1, CAT.shade);
          ctx.fillStyle = ag; ctx.beginPath(); ell(0, AB[i][0], AB[i][1], AB[i][2], 0); ctx.fill();
          ctx.fillStyle = CAT.spot; ctx.beginPath(); ell(0, AB[i][0] - AB[i][2] * 0.2, AB[i][1] * 0.3, AB[i][2] * 0.22, 0); ctx.fill();
        }
        var tg = ctx.createRadialGradient(-0.04, -0.18, 0.01, 0, -0.13, 0.19);
        tg.addColorStop(0, CAT.light); tg.addColorStop(0.5, CAT.main); tg.addColorStop(1, CAT.shade);
        ctx.fillStyle = tg; ctx.beginPath(); ell(0, -0.13, 0.12, 0.16, 0); ctx.fill();
        ctx.strokeStyle = hexA(CAT.light, 0.7); ctx.lineWidth = 0.012; ctx.beginPath();
        for (i = 0; i < 7; i++) { var fa = -2.6 + i * 0.36; ctx.moveTo(Math.cos(fa) * 0.08, -0.13 + Math.sin(fa) * 0.11); ctx.lineTo(Math.cos(fa) * 0.13, -0.13 + Math.sin(fa) * 0.17); }
        ctx.stroke();
        greenHead(0, -0.44, 0.27, 0, st.mode, st.open, 0, st.smile, st.wig, 1.45);
        ctx.restore();
      }
      function miniButterfly(x, y, sz, ci, flap, rot) {
        var C = FC[ci], sp = wingSpr[ci], dw = sp.width / wingSprR, dh = sp.height / wingSprR;
        ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sz, sz);
        for (var side = -1; side <= 1; side += 2) {
          ctx.save(); ctx.scale(side * flap, 1);
          ctx.drawImage(sp, WSX0, WSY0, dw, dh);
          ctx.restore();
        }
        ctx.fillStyle = wingLine; ctx.beginPath(); ell(0, 0.05, 0.07, 0.3, 0); ctx.fill();
        ctx.strokeStyle = wingLine; ctx.lineWidth = 0.035; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-0.03, -0.22); ctx.quadraticCurveTo(-0.08, -0.45, -0.2, -0.55); ctx.moveTo(0.03, -0.22); ctx.quadraticCurveTo(0.08, -0.45, 0.2, -0.55); ctx.stroke();
        ctx.fillStyle = C[1]; ctx.beginPath(); circ(-0.2, -0.55, 0.045); circ(0.2, -0.55, 0.045); ctx.fill();
        ctx.restore();
      }
      function flowerAt(x, y, r, bloom, col, t, ph) {
        var i;
        if (bloom < 0.35) {        // closed bud with a peek of colour
          var bs = 1 - clamp01((bloom - 0.15) / 0.2) * 0.5;
          ctx.save(); ctx.translate(x, y); ctx.rotate(0.15 + 0.05 * Math.sin(t * 0.002 + ph)); ctx.scale(bs, bs);
          ctx.fillStyle = '#1F5A2A'; ctx.beginPath(); ctx.moveTo(0, 0.03); ctx.bezierCurveTo(-0.11, -0.02, -0.07, -0.2, 0, -0.25); ctx.bezierCurveTo(0.07, -0.2, 0.11, -0.02, 0, 0.03); ctx.fill();
          ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, -0.08); ctx.bezierCurveTo(-0.06, -0.12, -0.05, -0.2, 0, -0.24); ctx.bezierCurveTo(0.05, -0.2, 0.06, -0.12, 0, -0.08); ctx.fill();
          ctx.fillStyle = '#4FB35A'; ctx.beginPath(); ctx.moveTo(0, 0.02); ctx.bezierCurveTo(-0.09, -0.02, -0.07, -0.12, -0.02, -0.14); ctx.lineTo(0, -0.04); ctx.bezierCurveTo(0.02, -0.12, 0.08, -0.1, 0.07, -0.03); ctx.closePath(); ctx.fill();
          ctx.restore();
          if (bloom < 0.15) return;
        }
        var b = clamp01((bloom - 0.15) / 0.85), sc = easeOutBack(b);
        if (sc <= 0) return;
        ctx.save(); ctx.translate(x, y - 0.06); ctx.rotate((1 - b) * 0.9 + 0.05 * Math.sin(t * 0.0018 + ph)); ctx.scale(r * sc, r * sc);
        var pg = ctx.createRadialGradient(0, 0, 0.1, 0, 0, 1.05);
        pg.addColorStop(0, '#FFFFFF'); pg.addColorStop(0.45, mixHex(col, '#FFFFFF', 0.45)); pg.addColorStop(1, col);
        ctx.fillStyle = mixHex(col, '#2A1030', 0.55); ctx.beginPath();
        for (i = 0; i < 5; i++) { var a = i / 5 * TAU - Math.PI / 2; ell(Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0.56, 0.42, a); }
        ctx.fill();
        ctx.fillStyle = pg; ctx.beginPath();
        for (i = 0; i < 5; i++) { var a2 = i / 5 * TAU - Math.PI / 2; ell(Math.cos(a2) * 0.55, Math.sin(a2) * 0.55, 0.48, 0.35, a2); }
        ctx.fill();
        var cg = ctx.createRadialGradient(-0.08, -0.1, 0.02, 0, 0, 0.34);
        cg.addColorStop(0, '#FFF8C8'); cg.addColorStop(0.6, '#FFC63D'); cg.addColorStop(1, '#E98A14');
        ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(0, 0, 0.32, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(160,80,10,.55)'; ctx.beginPath();
        for (i = 0; i < 6; i++) { var da = i / 6 * TAU; circ(Math.cos(da) * 0.17, Math.sin(da) * 0.17, 0.035); }
        ctx.fill();
        ctx.restore();
      }

      // a scalloped bite = three overlapping circles on the leaf edge (leaf-local)
      var BC3 = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
      function biteCircles(B, k) {
        BC3[0][0] = B[0] - 0.045; BC3[0][1] = B[1];         BC3[0][2] = 0.09 * k;
        BC3[1][0] = B[0] - 0.015; BC3[1][1] = B[1] - 0.09;  BC3[1][2] = 0.065 * k;
        BC3[2][0] = B[0] - 0.015; BC3[2][1] = B[1] + 0.09;  BC3[2][2] = 0.065 * k;
      }

      // where the butterfly is at time t (pure, so the glitter trail can sample the past)
      var bp = { x: 0, y: 0, sc: 1 }, HN = heartPt(0, [0, 0]), HOV2 = [0, -2.14], hpt = [0, 0], TRS = 0.48, FINS = 0.74;
      var EM_Y0 = -0.66, EM_Y1 = -1.78, HOV1 = -2.2, BIG = 1.12;
      function bflyPos(t) {
        var x = 0, y = EM_Y1, sc = BIG, a;
        if (t < ms(T.emerge[1])) y = lerp(EM_Y0, EM_Y1, easeOut(prog(t, T.emerge)));
        else if (!isSuper) {
          a = easeInOut(prog(t, T.fly));
          x = 0.62 * Math.sin(a * TAU) * (1 - 0.3 * a);
          y = lerp(EM_Y1, HOV1, a) - 0.24 * Math.sin(a * Math.PI);
          y += 0.035 * Math.sin((t - ms(T.flap[0])) * 0.005) * clamp01((t - ms(T.flap[0])) / 300);
        } else if (t < ms(T.toNotch[1])) {
          a = easeInOut(prog(t, T.toNotch));
          x = 0.28 * Math.sin(a * Math.PI); y = lerp(EM_Y1, HN[1], a); sc = lerp(BIG, TRS, a);
          y += 0.035 * Math.sin((t - ms(T.flap[0])) * 0.005) * clamp01((t - ms(T.flap[0])) / 300) * (1 - a);
        } else if (t < ms(T.heart[1])) {
          heartPt(heartProg(t), hpt); x = hpt[0]; y = hpt[1]; sc = TRS;
        } else {
          a = easeInOut(prog(t, T.toCenter));
          y = lerp(HN[1], HOV2[1], a) + 0.04 * Math.sin((t - ms(T.toCenter[0])) * 0.005) * a; sc = lerp(TRS, FINS, a);
        }
        bp.x = x; bp.y = y; bp.sc = sc;
        return bp;
      }
      function heartProg(t) { var q = prog(t, T.heart); return smooth(q) * 0.6 + q * 0.4; }

      var raf = 0, killed = false, t0 = performance.now();
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280);
        cv.style.opacity = Math.min(clamp01(t / 200), gFade).toFixed(3);
        ctx.clearRect(0, 0, W, H);
        var s = Lx.s, cx = Lx.cx, by = Lx.by, i, k, q, a;

        // 1. sky (slight parallax with the camera) + twinkles
        camAt(t);
        ctx.save(); applyCam(ctx, 0.3); ctx.drawImage(back, 0, 0, W, H); ctx.restore();
        for (i = 0; i < bgStars.length; i++) {
          var s0 = bgStars[i], kk = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t / 1000 * s0.rate + s0.tw));
          ctx.fillStyle = hexA(s0.color, 0.7 * kk);
          sparkPath(ctx, s0.x * W, s0.y * (by - 0.5 * s), s0.size * 2.3 * unit + 0.5); ctx.fill();
        }

        ctx.save(); applyCam(ctx, 1); ctx.translate(cx, by); ctx.scale(s, s);
        var tBurst = ms(T.burst), sinceB = t - tBurst;

        // 2. super: the glowing heart the glitter trail draws
        var hq = isSuper ? heartProg(t) : 0, hDone = isSuper ? clamp01((t - ms(T.heart[1])) / 400) : 0;
        if (isSuper && t > ms(T.heart[0])) {
          var nH = Math.max(1, Math.round(hq * HEART.M)), beat = hDone > 0 ? Math.pow(0.5 + 0.5 * Math.sin((t - ms(T.heart[1])) * 0.008), 3) : 0;
          ctx.globalCompositeOperation = 'lighter';
          if (hDone > 0) {
            ctx.fillStyle = hexA(heartCol, (0.07 + 0.05 * beat) * hDone);
            ctx.beginPath(); for (i = 0; i <= HEART.M; i++) { if (i) ctx.lineTo(HP[i][0], HP[i][1]); else ctx.moveTo(HP[i][0], HP[i][1]); } ctx.fill();
          }
          ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          ctx.beginPath();
          for (i = 0; i <= nH; i++) { if (i) ctx.lineTo(HP[i][0], HP[i][1]); else ctx.moveTo(HP[i][0], HP[i][1]); }
          ctx.strokeStyle = hexA(heartCol, 0.2 + 0.1 * beat); ctx.lineWidth = 0.2; ctx.stroke();
          ctx.strokeStyle = hexA(heartHi, 0.45 + 0.2 * beat); ctx.lineWidth = 0.08; ctx.stroke();
          ctx.strokeStyle = 'rgba(255,250,240,.95)'; ctx.lineWidth = 0.025; ctx.stroke();
          for (k = 0; k < 26; k++) {
            var hi = Math.round(((k / 26 + t * 0.00006) % 1) * HEART.M);
            if (hi > nH) continue;
            var tw2 = 0.5 + 0.5 * Math.sin(t * 0.011 + k * 2.3);
            glowDot(sprPink, HP[hi][0], HP[hi][1], 0.12 * (0.6 + tw2), 0.6 * tw2);
            ctx.fillStyle = hexA(k % 3 ? '#FFFFFF' : accent, 0.4 + 0.6 * tw2);
            sparkPath(ctx, HP[hi][0], HP[hi][1], 0.045 * (0.5 + tw2)); ctx.fill();
          }
          ctx.globalCompositeOperation = 'source-over';
        }

        ctx.restore();
        // 3. the branch
        ctx.save(); applyCam(ctx, 1);
        ctx.drawImage(front, 0, 0, W, H);
        ctx.translate(cx, by); ctx.scale(s, s);

        // 4. buds / flowers
        for (i = 0; i < FLW.length; i++) {
          var F = FLW[i];
          if (!F.on) continue;
          var bl = isSuper ? clamp01((t - ms(T.bloom[0]) - F.ord * 0.042 * dur) / (0.09 * dur)) : 0;
          var fx2 = F.u + 0.03, fy2 = bTopL(F.u) - F.h;
          if (bl > 0.15 && bl < 1) glowDot(sprWarm, fx2, fy2 - 0.06, 0.35 * (1 - bl) + 0.1, 0.5 * Math.sin(bl * Math.PI));
          flowerAt(fx2, fy2, 0.17 + 0.02 * (i % 2), bl, F.col, t, i * 1.7);
          if (bl > 0.15 && bl < 1) {
            ctx.globalCompositeOperation = 'lighter';
            for (k = 0; k < 6; k++) {
              var pa = k / 6 * TAU + i, pr = 0.12 + 0.3 * easeOut((bl - 0.15) / 0.85);
              ctx.fillStyle = hexA(k % 2 ? '#FFFFFF' : accent, 1 - bl);
              sparkPath(ctx, fx2 + Math.cos(pa) * pr, fy2 - 0.06 + Math.sin(pa) * pr, 0.04); ctx.fill();
            }
            ctx.globalCompositeOperation = 'source-over';
          }
        }

        // 5. the leaf, with bite marks
        var bTimes = [ms(T.bite[0]), ms(T.bite[1])];
        var lBx = LEAF.u, lBy = bTopL(LEAF.u) - 0.1;
        ctx.save(); ctx.translate(lBx, lBy + 0.1);
        ctx.strokeStyle = '#1F5A2A'; ctx.lineWidth = 0.045; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(0, 0.02); ctx.quadraticCurveTo(0.01, -0.06, 0.035, -0.1); ctx.stroke();
        ctx.strokeStyle = '#4FB35A'; ctx.lineWidth = 0.022; ctx.stroke();
        ctx.restore();
        ctx.save(); ctx.translate(lBx + 0.035, lBy); ctx.rotate(LEAF.rot + 0.03 * Math.sin(t * 0.004));
        var c3;
        for (k = 0; k < 2; k++) {
          q = clamp01((t - bTimes[k]) / 70);
          if (q <= 0) continue;
          biteCircles(BITES[k], 0.6 + 0.4 * q);
          for (c3 = 0; c3 < 3; c3++) {
            ctx.beginPath(); ctx.rect(-2, -2, 4, 4); ctx.arc(BC3[c3][0], BC3[c3][1], BC3[c3][2], 0, TAU); ctx.clip('evenodd');
          }
        }
        paintLeaf(ctx, LEAF.len, LEAF.wid, 0.022, 1);
        // pale bitten edge
        ctx.save(); leafPath(ctx, LEAF.len, LEAF.wid); ctx.clip();
        ctx.strokeStyle = '#D6F8B4'; ctx.lineWidth = 0.04;
        for (k = 0; k < 2; k++) {
          q = clamp01((t - bTimes[k]) / 70);
          if (q <= 0) continue;
          biteCircles(BITES[k], 0.6 + 0.4 * q);
          ctx.beginPath();
          for (c3 = 0; c3 < 3; c3++) circ(BC3[c3][0], BC3[c3][1], BC3[c3][2]);
          ctx.stroke();
        }
        ctx.restore();
        ctx.restore();
        // crumbs flying from each bite
        var cosR = Math.cos(LEAF.rot), sinR = Math.sin(LEAF.rot);
        for (k = 0; k < 2; k++) {
          var age = (t - bTimes[k]) / 1000;
          if (age <= 0 || age > 0.6) continue;
          var bwx = lBx + 0.035 + BITES[k][0] * cosR - BITES[k][1] * sinR, bwy = lBy + BITES[k][0] * sinR + BITES[k][1] * cosR;
          for (var cb = 0; cb < 6; cb++) {
            var h1 = hash(k * 13 + cb), h2 = hash(k * 13 + cb + 0.5);
            var vx = -0.4 + h1 * 1.1, vy = -0.9 - h2 * 0.6;
            var px = bwx + vx * age, py = bwy + vy * age + 3.2 * age * age;
            ctx.save(); ctx.translate(px, py); ctx.rotate(h1 * 6 + age * 9 * (cb % 2 ? 1 : -1));
            ctx.globalAlpha = 1 - age / 0.6;
            ctx.fillStyle = cb % 3 ? '#5CC97E' : '#A8EFA0';
            ctx.beginPath(); ell(0, 0, 0.035 + 0.015 * h2, 0.02, 0); ctx.fill();
            ctx.restore();
          }
        }

        // 6. caterpillar → cocoon → butterfly
        var rearQ = prog(t, T.rear), wrapQ = prog(t, T.wrap), sinkQ = smooth(prog(t, T.sink));
        var glowQ = prog(t, T.glow), crackQ = prog(t, T.crack);
        var beatV = 0;
        if (t > ms(T.beat[0]) && t < ms(T.burst)) {
          var bt0 = t - ms(T.beat[0]), bgap = (T.beat[1] - T.beat[0]) * dur;
          beatV = Math.exp(-Math.pow((bt0 - 0) / 70, 2)) + Math.exp(-Math.pow((bt0 - bgap * 0.45) / 70, 2)) * 0.8 + Math.exp(-Math.pow((bt0 - bgap) / 80, 2)) * 1.1;
        }
        var cocGlow = clamp01(smooth(glowQ) * 0.75 + beatV * 0.35 + crackQ * 0.3);
        if (t < ms(T.burst)) {
          // halo behind the cocoon
          if (cocGlow > 0) {
            ctx.globalCompositeOperation = 'lighter';
            glowDot(sprWarm, 0, -0.65, 1.1 + 0.5 * cocGlow + 0.25 * beatV, 0.55 * cocGlow + 0.2 * beatV);
            glowDot(sprPink, 0, -0.65, 1.7 + 0.3 * beatV, 0.35 * cocGlow);
            ctx.globalCompositeOperation = 'source-over';
          }
          var wrapY = lerp(0.03, -1.33, wrapQ);
          if (wrapQ < 1) {
            var mouthO = 0, hdx = 0, hdy = 0;
            if (t < ms(T.munch[1])) {
              var mt = t - ms(T.munch[0]);
              mouthO = mt > 0 ? Math.max(0, Math.sin(mt * 0.032)) * 0.9 : 0;
              for (k = 0; k < 2; k++) {
                var lq = (t - bTimes[k]) / 95, lun = Math.exp(-lq * lq * 1.6);
                hdx += 0.17 * lun; hdy += (k ? -0.17 : -0.03) * lun;
                if (lq > -1.1 && lq < 0) mouthO = Math.max(mouthO, 1 + lq * 0.4);
              }
            }
            var mode = t > ms(T.sleep) ? 1 : 0;
            drawCaterpillar({ t: t, stand: easeInOut(rearQ), hdx: hdx, hdy: hdy, mouth: mode ? 0 : mouthO, mode: mode, open: 1, sink: sinkQ });
          }
          if (wrapQ > 0) {
            ctx.save();
            var pb = 1 + 0.07 * beatV, wob = (0.05 * Math.sin(t * 0.03) * clamp01(beatV + crackQ)) + 0.03 * Math.sin(t * 0.004) * glowQ;
            ctx.translate(0, 0.01); ctx.rotate(wob); ctx.scale(pb, pb); ctx.translate(0, -0.01);
            ctx.save(); ctx.beginPath(); ctx.rect(-1, wrapY, 2, 1.6); ctx.clip();
            paintCocoon(cocGlow);
            ctx.restore();
            silkPad();
            // crack of light
            if (crackQ > 0) {
              ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
              var reach = easeOut(crackQ) * 0.5;
              ctx.beginPath();
              var started = false;
              for (k = 0; k < ZZ.length; k++) {
                if (Math.abs(ZZ[k][0]) > reach) continue;
                if (!started) { ctx.moveTo(ZZ[k][0], ZZ[k][1]); started = true; } else ctx.lineTo(ZZ[k][0], ZZ[k][1]);
              }
              ctx.strokeStyle = hexA(accent, 0.7); ctx.lineWidth = 0.11; ctx.stroke();
              ctx.strokeStyle = 'rgba(255,255,245,1)'; ctx.lineWidth = 0.04; ctx.stroke();
              ctx.fillStyle = 'rgba(255,246,210,' + (0.4 * crackQ).toFixed(3) + ')';
              for (k = 0; k < 7; k++) {
                var ra = -Math.PI / 2 + (k - 3) * 0.32, rl = 0.35 + 0.45 * crackQ * (k % 2 ? 0.7 : 1);
                ctx.beginPath(); ctx.moveTo((k - 3) * 0.06 - 0.03, RIM_Y); ctx.lineTo((k - 3) * 0.06 + Math.cos(ra) * rl, RIM_Y + Math.sin(ra) * rl); ctx.lineTo((k - 3) * 0.06 + 0.03, RIM_Y); ctx.fill();
              }
              ctx.globalCompositeOperation = 'source-over';
            }
            ctx.restore();
            // the silk being spun: a bright front + whirling threads
            if (wrapQ < 1) {
              ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
              var fw = cocHW(Math.min(-0.01, wrapY)) + 0.04;
              ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 0.03;
              ctx.beginPath(); ctx.ellipse(0, wrapY, Math.max(0.01, fw), 0.05, 0, 0, TAU); ctx.stroke();
              glowDot(sprCool, 0, wrapY, fw + 0.25, 0.5);
              for (k = 0; k < 6; k++) {
                var ty = wrapY - 0.05 - k * 0.12;
                if (ty < -1.45) break;
                var trx = Math.max(0.08, cocHW(Math.max(-1.25, Math.min(-0.02, ty))) + 0.12 + 0.04 * k), ph0 = t * 0.022 + k * 1.3;
                ctx.strokeStyle = hexA(k % 2 ? mixHex(glow, '#FFFFFF', 0.4) : '#FFFFFF', 0.75 - k * 0.11);
                ctx.lineWidth = 0.016;
                ctx.beginPath(); ctx.ellipse(0, ty, trx, 0.06, (k % 2 ? 0.18 : -0.18), ph0, ph0 + 4.2); ctx.stroke();
                ctx.fillStyle = 'rgba(255,255,255,.9)';
                sparkPath(ctx, Math.cos(ph0 + 4.2) * trx, ty + Math.sin(ph0 + 4.2) * 0.06, 0.05); ctx.fill();
              }
              ctx.globalCompositeOperation = 'source-over';
            }
          }
        } else {
          // ── after the burst: the empty shell, the cap flying off, the butterfly ──
          var shellGlow = clamp01(1 - sinceB / 700);
          var emerging = t < ms(T.unfold[0]);
          var fold = 1 - clamp01(easeOutBack(prog(t, T.unfold)));
          var uq = prog(t, T.unfold);
          var ws = lerp(0.34, 1, easeOutBack(uq)), cr = 1 - smooth(clamp01(uq / 0.75));
          var flap = 1;
          if (t > ms(T.flap[0]) && t < ms(T.flap[1])) {
            var fq = prog(t, T.flap) * 2, ff = fq - Math.floor(fq);
            flap = 1 - 0.8 * Math.pow(Math.sin(ff * Math.PI), 1.4);
          } else if (t >= ms(T.flap[1])) {
            flap = 0.62 + 0.38 * Math.cos((t - ms(T.flap[1])) * (isSuper && t < ms(T.toCenter[1]) ? 0.034 : 0.016));
          }
          var P = bflyPos(t), bx = P.x, by2 = P.y, bsc = P.sc;
          var Pa = bflyPos(t - 30), vxx = (bx - Pa.x) / 0.03;
          bflyPos(t);
          var tilt = Math.max(-0.35, Math.min(0.35, vxx * 0.08));
          var blink = (function () { var bq = (t - ms(T.flap[1]) - 260) / 180; return bq > 0 && bq < 1 ? Math.abs(Math.cos(bq * Math.PI)) : 1; })();
          var happy = t > ms(T.unfold[1]) - 60 && t < ms(T.flap[1]);
          var bst = { ws: ws, cr: cr, fold: fold, flap: flap, mode: happy ? 2 : 0, open: blink, smile: clamp01(uq * 1.5), wig: Math.sin(t * 0.012), t: t };

          // cup interior
          ctx.fillStyle = gRim; ctx.beginPath(); ell(0, RIM_Y + 0.005, cocHW(RIM_Y) * 0.94, 0.075, 0); ctx.fill();
          if (shellGlow > 0) { ctx.globalCompositeOperation = 'lighter'; glowDot(sprWarm, 0, RIM_Y, 0.6, 0.8 * shellGlow); ctx.globalCompositeOperation = 'source-over'; }
          if (emerging) {
            ctx.save(); ctx.beginPath(); ctx.rect(-3, -5, 6, 5 + RIM_Y + 0.02); ctx.clip();
            drawButterfly(bx, by2, bsc, 0, bst);
            ctx.restore();
          }
          // the cup
          ctx.save(); zzRegion(false); ctx.clip(); paintCocoon(shellGlow * 0.6); ctx.restore();
          ctx.strokeStyle = silkLine; ctx.lineWidth = 0.022; ctx.lineJoin = 'round';
          ctx.beginPath(); for (k = 0; k < ZZ.length; k++) { var zx = ZZ[k][0] * (1 - 0.12 * Math.abs(ZZ[k][0])); if (Math.abs(ZZ[k][0]) > cocHW(ZZ[k][1]) + 0.01) continue; if (k && Math.abs(ZZ[k - 1][0]) <= cocHW(ZZ[k - 1][1]) + 0.01) ctx.lineTo(zx, ZZ[k][1]); else ctx.moveTo(zx, ZZ[k][1]); } ctx.stroke();
          silkPad();
          // the cap pops off
          var ca2 = sinceB / 1000;
          if (ca2 < 0.6) {
            ctx.save(); ctx.globalAlpha = clamp01(1 - ca2 / 0.6);
            ctx.translate(-0.7 * ca2, -1.6 * ca2 + 3.2 * ca2 * ca2); ctx.translate(0, -1.05); ctx.rotate(-3.2 * ca2); ctx.translate(0, 1.05);
            zzRegion(true); ctx.clip(); paintCocoon(shellGlow);
            ctx.restore();
          }
          // halo behind the butterfly
          if (!emerging) {
            ctx.globalCompositeOperation = 'lighter';
            glowDot(sprPink, bx, by2 - 0.05 * bsc, 1.25 * bsc, 0.3 + 0.25 * clamp01(1 - (t - ms(T.unfold[1])) / 500));
            ctx.globalCompositeOperation = 'source-over';
            drawButterfly(bx, by2, bsc, tilt, bst);
          }
          // burst flash + sparkle ring
          if (sinceB < 900) {
            ctx.globalCompositeOperation = 'lighter';
            var fq2 = clamp01(sinceB / 500);
            if (fq2 < 1) glowDot(sprWarm, 0, RIM_Y - 0.1, 0.6 + 1.3 * easeOut(fq2), 0.95 * (1 - fq2) * (1 - fq2));
            var yq = clamp01(sinceB / 450);
            if (yq < 1) {
              ctx.fillStyle = 'rgba(255,246,206,' + (0.6 * (1 - yq)).toFixed(3) + ')';
              for (k = 0; k < 12; k++) {
                var ya = k / 12 * TAU + 0.2, l0 = 0.2, l1 = (0.5 + 1.0 * easeOut(yq)) * (k % 2 ? 0.65 : 1);
                ctx.beginPath(); ctx.moveTo(Math.cos(ya - 0.07) * l0, RIM_Y - 0.1 + Math.sin(ya - 0.07) * l0);
                ctx.lineTo(Math.cos(ya) * l1, RIM_Y - 0.1 + Math.sin(ya) * l1);
                ctx.lineTo(Math.cos(ya + 0.07) * l0, RIM_Y - 0.1 + Math.sin(ya + 0.07) * l0); ctx.closePath(); ctx.fill();
              }
            }
            var kq = clamp01(sinceB / 850);
            for (k = 0; k < 14; k++) {
              var ka = k / 14 * TAU + 0.3, kr = 0.25 + 1.05 * easeOut(kq);
              ctx.fillStyle = hexA(GLIT[k % GLIT.length], 1 - kq);
              sparkPath(ctx, Math.cos(ka) * kr, RIM_Y - 0.1 + Math.sin(ka) * kr * 0.85, 0.07 * (1 - kq * 0.5)); ctx.fill();
            }
            ctx.globalCompositeOperation = 'source-over';
          }
          // wings-open sparkle ring
          var oq = (t - ms(T.unfold[0]) - 0.6 * (T.unfold[1] - T.unfold[0]) * dur) / 650;
          if (oq > 0 && oq < 1) {
            ctx.globalCompositeOperation = 'lighter';
            for (k = 0; k < 16; k++) {
              var oa = k / 16 * TAU, orr = 0.9 + 0.75 * easeOut(oq);
              ctx.fillStyle = hexA(GLIT[(k + 2) % GLIT.length], 1 - oq);
              if (k % 4 === 0) { heartShape(ctx, bx + Math.cos(oa) * orr * 1.3, by2 + Math.sin(oa) * orr * 0.95, 0.07 * (1 - oq * 0.4)); }
              else sparkPath(ctx, bx + Math.cos(oa) * orr * 1.3, by2 + Math.sin(oa) * orr * 0.95, 0.06 * (1 - oq * 0.5));
              ctx.fill();
            }
            ctx.globalCompositeOperation = 'source-over';
          }
          // glitter trail
          var tStart = isSuper ? ms(T.toNotch[0]) : ms(T.fly[0]), tEnd = isSuper ? ms(T.toCenter[1]) : dur, life = isSuper ? 650 : 850, EMIT = 16;
          if (t > tStart) {
            ctx.globalCompositeOperation = 'lighter';
            var j1 = Math.floor(Math.min(t, tEnd) / EMIT), j0 = Math.max(Math.ceil(tStart / EMIT), Math.floor((t - life) / EMIT));
            for (var j = j0; j <= j1; j++) {
              var te = j * EMIT, ag2 = t - te;
              if (ag2 < 0 || ag2 > life) continue;
              var pp = bflyPos(te), px2 = pp.x, py2 = pp.y + 0.35 * pp.sc, ps = pp.sc;
              var e1 = hash(j), e2 = hash(j + 0.37), e3 = hash(j + 0.71), A = ag2 / 1000, kl = 1 - ag2 / life;
              px2 += (e1 - 0.5) * 0.4 * ps + (e2 - 0.5) * 0.35 * A;
              py2 += (e3 - 0.5) * 0.22 * ps + 0.2 * A + 0.55 * A * A;
              var tw3 = 0.6 + 0.4 * Math.sin(t * 0.02 + j);
              var col3 = GLIT[j % GLIT.length], sz3 = (0.035 + 0.05 * e2) * Math.sqrt(kl);
              glowDot(j % 2 ? sprPink : sprWarm, px2, py2, sz3 * 3.2, 0.5 * kl * tw3);
              ctx.fillStyle = hexA(col3, kl * tw3);
              if (j % 9 === 0) heartShape(ctx, px2, py2, sz3 * 1.2); else sparkPath(ctx, px2, py2, sz3 * 1.4);
              ctx.fill();
            }
            bflyPos(t);
            ctx.globalCompositeOperation = 'source-over';
          }
        }

        // 7. super: a flock of little butterflies joins
        if (isSuper) {
          ensureWingSprites();
          for (i = 0; i < flock.length; i++) {
            var Fb = flock[i], aq = clamp01((t - ms(T.flock[0]) - Fb.dl * dur) / (0.13 * dur));
            if (aq <= 0) continue;
            var txx = HOV2[0] + Math.cos(Fb.ang) * 1.95 * Fb.rx, tyy = HOV2[1] + Math.sin(Fb.ang) * 1.3;
            txx = Math.max(Lx.xMinL + 0.3, Math.min(Lx.xMaxL - 0.3, txx));
            tyy = Math.max(Lx.topL + 0.32, Math.min(-0.6, tyy));
            var sxx = Fb.side * (Lx.cx / s + 0.5), syy = Fb.sy;
            var ae = easeOut(aq), ctrlX = lerp(sxx, txx, 0.5) + Fb.cp * 0.6, ctrlY = lerp(syy, tyy, 0.5) - 0.5;
            var mx2 = (1 - ae) * (1 - ae) * sxx + 2 * (1 - ae) * ae * ctrlX + ae * ae * txx;
            var my2 = (1 - ae) * (1 - ae) * syy + 2 * (1 - ae) * ae * ctrlY + ae * ae * tyy;
            mx2 += 0.12 * Math.cos(t * 0.0021 + Fb.ph) * ae; my2 += 0.08 * Math.sin(t * 0.0034 + Fb.ph) * ae;
            my2 = Math.max(Lx.topL + 0.3, my2);
            var mfl = 0.2 + 0.8 * Math.abs(Math.cos(t * Fb.rate + Fb.ph));
            ctx.globalCompositeOperation = 'lighter';
            glowDot(sprCool, mx2, my2, Fb.sz * 2.2, 0.22);
            ctx.globalCompositeOperation = 'source-over';
            miniButterfly(mx2, my2, Fb.sz, Fb.ci, mfl, (1 - ae) * -Fb.side * 0.4 + 0.12 * Math.sin(t * 0.003 + Fb.ph));
          }
        }
        ctx.restore();

        // 8. praise + points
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
        for (var wsi = 0; wsi < wingSpr.length; wsi++) wingSpr[wsi].width = wingSpr[wsi].height = 0;
        wingSpr.length = 0;
        sprWarm = sprPink = sprCool = null;
      };
    }
  });
})();
