/* success-star-fishing.js — מסך הצלחה: דּוּבּוֹן דַּיָּג כּוֹכָבִים 🎣⭐
   לילה רך מעל ים של עננים. דובון חום, עגלגל ורך (עיניים גדולות ומבריקות עם
   ניצוצות, סומק ורוד, אף שוקולד וצעיף סרוג קטן שמתנופף ברוח) יושב בתוך סירה
   שהיא סהר ירח זהוב המיטלטל על העננים, וכפות הרגליים הקטנות שלו מציצות מעל
   הדופן. הוא מניף את חכת הקסם לאחור ומטיל — המצוף עף בקשת נוצצת ונוחת על
   העננים בפּוּף רך עם אדוות. המצוף מתנדנד… נקישה — וְהוֹפּ! סימן קריאה קופץ מעל
   הראש, החכה מתכופפת, הדובון מושך בכל הכוח (עיניים מכווצות, הסליל מסתובב,
   אור זהוב בוקע מתוך העננים) — ומתוך העננים מזנק כוכב זהוב וחייכן, מתהפך
   באוויר ונוחת היישר בזרועות הדובון בפרץ ניצוצות; הדובון מחבק אותו חזק בעיניים
   צוחקות ולבבות קטנים עולים מהחיבוק.
   בסופר: יחד עם הכוכב קופצים מהעננים שני כוכבונים ונתלים על קצה הסהר כמו
   פנסים זוהרים, והדובון תולה שם גם את הכוכב הגדול; אז הוא מטיל שוב ודג לב
   ורוד וזוהר, מחבק אותו — וסירת הירח מפליגה על פני העננים ומשאירה שובל של
   אבקת כוכבים, כשהפנסים מתנדנדים ברוח.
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
  function elasticOut(x) { x = clamp01(x); return x >= 1 ? 1 : 1 - Math.exp(-6 * x) * Math.cos(x * TAU * 1.25); }
  function bump(x) { return x <= 0 || x >= 1 ? 0 : Math.sin(Math.PI * x); }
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
  function heartPath(c, x, y, r) {             // point down, centred on (x,y)
    c.beginPath();
    c.moveTo(x, y + r * 0.92);
    c.bezierCurveTo(x - r * 1.3, y + r * 0.05, x - r * 0.78, y - r * 1.08, x, y - r * 0.42);
    c.bezierCurveTo(x + r * 0.78, y - r * 1.08, x + r * 1.3, y + r * 0.05, x, y + r * 0.92);
    c.closePath();
  }

  var seed = 1;
  function srnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

  // ─── scene geometry, in "boat units" (1 = s px); origin = the boat on the cloud line, y down ───
  var P0 = [-0.12, -0.1];           // the bear's seat (bottom of its body)
  var PIV = [-0.04, -0.27];          // rod butt, in the bear's lap
  var ROD_L = 1.5, RN = 16;
  var RP = [0, -0.3];               // the boat rocks about this point
  var HORN = [-1.27, -1.27];        // back horn tip — the lantern string hangs from here
  var SURF = -0.1;                  // the cloud-sea surface the float rests on
  var HUG_B = [0.03, -0.24];         // where a catch is hugged (body space)
  var ROD_UP = -1.0, ROD_BACK = -1.42, ROD_FWD = -0.46, ROD_REST = -0.74, ROD_TUG = -1.16;
  var ARC = 1.25;                   // height of the catch's flip into the arms
  var SLOTS = [0.25, 0.46, 0.7];    // lantern string: baby star, baby star, big star (centre distance)
  var SLOT_R = [0.072, 0.068, 0.12];
  var SCROLL = 1.0;                 // how far (screen widths) the cloud sea scrolls past while sailing

  function crescentPath(c) {
    c.beginPath();
    c.moveTo(HORN[0], HORN[1]);
    c.bezierCurveTo(-1.1, -0.78, -0.86, 0.2, -0.05, 0.22);
    c.bezierCurveTo(0.72, 0.24, 1.12, -0.36, 1.08, -0.92);
    c.bezierCurveTo(0.86, -0.44, 0.46, -0.1, -0.08, -0.1);
    c.bezierCurveTo(-0.62, -0.1, -1.0, -0.56, HORN[0], HORN[1]);
    c.closePath();
  }
  function crescentOuter(c) {
    c.beginPath(); c.moveTo(HORN[0], HORN[1]);
    c.bezierCurveTo(-1.1, -0.78, -0.86, 0.2, -0.05, 0.22);
    c.bezierCurveTo(0.72, 0.24, 1.12, -0.36, 1.08, -0.92);
  }
  function crescentInner(c) {
    c.beginPath(); c.moveTo(1.08, -0.92);
    c.bezierCurveTo(0.86, -0.44, 0.46, -0.1, -0.08, -0.1);
    c.bezierCurveTo(-0.62, -0.1, -1.0, -0.56, HORN[0], HORN[1]);
  }

  var FUR = '#B5773F', FUR_LT = '#E0A96B', FUR_SH = '#7A4721', LINE = '#4B2913';
  var CREAM = '#FFE9CC', CREAM_SH = '#E8BD8A', PAD = '#F3A6A1', NOSE = '#3A1F11', EYE = '#24120A';
  var LW = 0.02;

  window.SUCCESS.styles.push({
    name: 'star-fishing',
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
      var scarfCol = mixHex('#FF5A7D', primary, 0.3), scarfSh = mixHex(scarfCol, '#3B0A22', 0.38), scarfLt = mixHex(scarfCol, '#FFFFFF', 0.5);
      var heartCol = mixHex('#FF6FAE', primary, 0.3), heartHi = mixHex(heartCol, '#FFFFFF', 0.55), heartSh = mixHex(heartCol, '#9C1550', 0.4);
      var CL = {        // cloud palettes: far bank, the sea, the near bank
        far:   { rim: mixHex('#9C95D6', glow, 0.2), light: mixHex('#6E67AE', glow, 0.12), base: mixHex('#4A4384', primary, 0.15), shade: '#251F4C', glint: '#C9C3FF' },
        mid:   { rim: '#F4F1FF', light: mixHex('#C9C4F2', glow, 0.15), base: mixHex('#8F89D0', glow, 0.15), shade: mixHex('#39327A', primary, 0.2), glint: '#FFFFFF' },
        front: { rim: '#FFFFFF', light: mixHex('#D6D1F8', glow, 0.12), base: mixHex('#A39DDE', glow, 0.12), shade: mixHex('#463E8A', primary, 0.2), glint: '#FFFFFF' }
      };

      // ─── timeline (fractions of dur) ───
      var T = isSuper
        ? { C1: { start: ROD_UP, w: [0.02, 0.065], c: [0.065, 0.13], crel: 0.083, nib: [0.148], bite: 0.168, te: 0.232, fl: [0.232, 0.318], relF: 0.2, kind: 0 },
            C2: { start: ROD_REST, w: [0.462, 0.492], c: [0.492, 0.538], crel: 0.503, nib: [0.556], bite: 0.572, te: 0.618, fl: [0.618, 0.698], relF: 0.2, kind: 1 },
            babies: 0.105, toChain: [0.4, 0.468], release: [0.4, 0.432, 0.47], sail: [0.68, 0.94], txt: 0.24,
            blinks: [0.03, 0.44], lookUp: [0.33, 0.46] }
        : { C1: { start: ROD_UP, w: [0.03, 0.12], c: [0.12, 0.235], crel: 0.152, nib: [0.278, 0.306], bite: 0.335, te: 0.43, fl: [0.43, 0.57], relF: 0.2, kind: 0 },
            C2: null, babies: 0, toChain: null, release: null, sail: null, txt: 0.42, blinks: [0.255], lookUp: null };
      function ms(f) { return f * dur; }
      function prog(t, r) { return r ? clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)) : 0; }
      T.C1.fx = 0; if (T.C2) T.C2.fx = 0;

      // ─── canvas, DPR-aware, re-fitted on resize ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var back = document.createElement('canvas');
      var farL = document.createElement('canvas'), midL = document.createElement('canvas'), frontL = document.createElement('canvas');
      var moonSpr = document.createElement('canvas'), foamSpr = document.createElement('canvas');
      var W = 0, H = 0, unit = 1, DPR = 1;
      var Lx = { s: 100, cx: 0, cy: 0, top: 0, fx: 1.8 };

      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        var top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        var port = W < H;
        var fx = port ? 1.32 : 1.8;
        var left = 1.58, right = fx + 0.34, UP = 1.95, DOWN = 0.45;
        var s = Math.min((H * 0.97 - top) / (UP + DOWN), W * 0.96 / (left + right), H * 0.32);
        var spare = Math.max(0, H * 0.97 - top - (UP + DOWN) * s);
        Lx.s = s; Lx.top = top; Lx.fx = fx;
        Lx.cy = top + UP * s + spare * 0.42;
        Lx.cx = W * 0.5 + (left - right) * 0.5 * s;
        T.C1.fx = fx; if (T.C2) T.C2.fx = fx - (port ? 0.12 : 0.28);
      }

      // a cloud puff: soft ball lit from the upper left with a moonlit rim
      function paintPuff(g, x, y, r, C, a) {
        if (r <= 0) return;
        var gr = g.createRadialGradient(x - r * 0.35, y - r * 0.5, r * 0.08, x, y, r * 1.05);
        gr.addColorStop(0, C.light); gr.addColorStop(0.5, C.base); gr.addColorStop(1, C.shade);
        g.globalAlpha = a == null ? 1 : a;
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
        g.strokeStyle = C.rim; g.lineWidth = Math.max(1, r * 0.07);
        g.beginPath(); g.arc(x, y, r - g.lineWidth * 0.5, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
        g.globalAlpha = 1;
      }
      // a lumpy cloud bank: the union of the bumps (plus a solid body below them), lit rim on top,
      // a smooth vertical shade inside, and a soft roundness glint on each bump
      function cloudUnion(g, list, C, yb, a) {
        var n = list.length, i, rA = 0, yA = 0, x0 = 1e9, x1 = -1e9;
        for (i = 0; i < n; i++) { rA += list[i][2]; yA += list[i][1]; x0 = Math.min(x0, list[i][0] - list[i][2]); x1 = Math.max(x1, list[i][0] + list[i][2]); }
        rA /= n; yA /= n;
        function U(dy) {
          g.beginPath();
          for (var k = 0; k < n; k++) { var p = list[k]; g.moveTo(p[0] + p[2], p[1] + dy); g.arc(p[0], p[1] + dy, p[2], 0, TAU); }
          if (yb > yA) g.rect(x0, yA + dy, x1 - x0, yb - yA);
        }
        g.globalAlpha = a;
        g.fillStyle = C.rim; U(0); g.fill();
        g.save(); U(0); g.clip();
        var gr = g.createLinearGradient(0, yA - rA, 0, yA + rA * 1.4);
        gr.addColorStop(0, C.light); gr.addColorStop(0.35, C.base); gr.addColorStop(1, C.shade);
        g.fillStyle = gr; U(rA * 0.13); g.fill();
        for (i = 0; i < n; i++) {
          var p = list[i], hx = p[0] - p[2] * 0.25, hy = p[1] - p[2] * 0.35;
          var hg = g.createRadialGradient(hx, hy, 0, hx, hy, p[2] * 0.75);
          hg.addColorStop(0, hexA(C.glint, 0.22)); hg.addColorStop(1, hexA(C.glint, 0));
          g.fillStyle = hg; g.fillRect(hx - p[2], hy - p[2], p[2] * 2, p[2] * 2);
        }
        g.restore();
        g.globalAlpha = 1;
      }
      // one cloud bank, tiled horizontally with period W (so it can scroll)
      function paintBank(cvs, y0, y1, rows, C, sd) {
        cvs.width = Math.max(1, Math.round(W * DPR)); cvs.height = Math.max(1, Math.round((y1 - y0) * DPR));
        var g = cvs.getContext('2d');
        g.setTransform(DPR, 0, 0, DPR, 0, -y0 * DPR);
        seed = sd;
        for (var ri = 0; ri < rows.length; ri++) {
          var R = rows[ri], x = -srnd() * R.step, list = [], base = [];
          while (x < W) {
            var big = srnd() < 0.22 ? 1.35 : 1;
            base.push([x, R.y + (srnd() - 0.5) * R.jy - (big - 1) * R.r0 * 0.6, (R.r0 + (R.r1 - R.r0) * srnd()) * big]);
            x += R.step * (0.7 + 0.5 * srnd()) * (big > 1 ? 1.25 : 1);
          }
          for (var k = 0; k < base.length; k++)
            for (var w = -1; w <= 1; w++) {
              var xx = base[k][0] + w * W;
              if (xx + base[k][2] >= -2 && xx - base[k][2] <= W + 2) list.push([xx, base[k][1], base[k][2]]);
            }
          cloudUnion(g, list, C, ri === rows.length - 1 ? y1 : R.y + R.r1 * 2.2, R.a);
        }
        return y0;
      }
      var farY0 = 0, midY0 = 0, frontY0 = 0;
      function buildLayers() {
        var s = Lx.s, cy = Lx.cy, i;
        // sky: nebula glows, a field of tiny stars, a few distant wisps
        back.width = cv.width; back.height = cv.height;
        var b = back.getContext('2d');
        b.setTransform(DPR, 0, 0, DPR, 0, 0);
        [[0.18, 0.3, primary, 0.13, 0.55], [0.82, 0.42, glow, 0.1, 0.5], [0.5, 0.75, accent, 0.06, 0.6]].forEach(function (n) {
          b.save(); b.translate(W * n[0], H * n[1]); b.scale(W * n[4], H * n[4] * 0.6);
          var ng = b.createRadialGradient(0, 0, 0, 0, 0, 1);
          ng.addColorStop(0, hexA(n[2], n[3])); ng.addColorStop(1, hexA(n[2], 0));
          b.fillStyle = ng; b.beginPath(); b.arc(0, 0, 1, 0, TAU); b.fill(); b.restore();
        });
        seed = 404;
        for (i = 0; i < 150; i++) {
          b.fillStyle = 'rgba(255,255,255,' + (0.15 + srnd() * 0.45).toFixed(2) + ')';
          b.beginPath(); b.arc(srnd() * W, srnd() * cy, (0.4 + srnd() * 0.9) * Math.max(0.8, unit), 0, TAU); b.fill();
        }
        var wisps = [[0.08, 0.5], [0.9, 0.62], [0.66, 0.28]];
        for (i = 0; i < wisps.length; i++) {
          var wx = W * wisps[i][0], wy = Lx.top + (cy - Lx.top) * wisps[i][1], wr = s * 0.06, wl = [];
          for (var k = 0; k < 5; k++) wl.push([wx + (k - 2) * wr * 1.05, wy + Math.abs(k - 2) * wr * 0.3, wr * (1.15 - Math.abs(k - 2) * 0.2)]);
          cloudUnion(b, wl, CL.far, wy + wr * 0.6, 0.45);
        }
        // the three cloud banks
        farY0 = paintBank(farL, cy - 0.5 * s, cy + 0.15 * s,
          [{ y: cy - 0.27 * s, r0: 0.055 * s, r1: 0.09 * s, step: 0.1 * s, jy: 0.05 * s, a: 0.9 },
           { y: cy - 0.17 * s, r0: 0.07 * s, r1: 0.11 * s, step: 0.13 * s, jy: 0.04 * s, a: 1 }], CL.far, 101);
        midY0 = paintBank(midL, cy - 0.3 * s, H + 2,
          [{ y: cy + (SURF + 0.1) * s, r0: 0.08 * s, r1: 0.12 * s, step: 0.12 * s, jy: 0.03 * s, a: 1 },
           { y: cy + (SURF + 0.27) * s, r0: 0.12 * s, r1: 0.17 * s, step: 0.17 * s, jy: 0.04 * s, a: 1 },
           { y: cy + (SURF + 0.48) * s, r0: 0.15 * s, r1: 0.21 * s, step: 0.22 * s, jy: 0.05 * s, a: 1 }], CL.mid, 202);
        var fr = [], fy = cy + 0.28 * s, fk = 1;
        while (fy - 0.2 * s < H) { fr.push({ y: fy, r0: 0.11 * s * fk, r1: 0.17 * s * fk, step: 0.17 * s * fk, jy: 0.05 * s, a: 1 }); fy += 0.24 * s * fk; fk *= 1.3; }
        frontY0 = paintBank(frontL, cy + 0.04 * s, H + 2, fr, CL.front, 303);
        // cloud foam hugging the hull (moves with the boat)
        var fl = [[-0.88, 0.2, 0.12], [-0.56, 0.17, 0.15], [-0.22, 0.2, 0.13], [0.12, 0.18, 0.15], [0.46, 0.2, 0.13], [0.78, 0.17, 0.12]];
        foamSpr.width = Math.ceil(2.1 * s * DPR); foamSpr.height = Math.ceil(0.5 * s * DPR);
        var fg = foamSpr.getContext('2d');
        fg.setTransform(DPR, 0, 0, DPR, 1.05 * s * DPR, 0.05 * s * DPR);
        cloudUnion(fg, fl.map(function (p) { return [p[0] * s, p[1] * s, p[2] * s]; }), CL.front, 0.45 * s, 1);
        // the crescent moon boat
        var k2 = s * DPR, x0 = -1.42, y0 = -1.44, bw = 2.7, bh = 1.8;
        moonSpr.width = Math.ceil(bw * k2); moonSpr.height = Math.ceil(bh * k2);
        var m = moonSpr.getContext('2d');
        m.setTransform(k2, 0, 0, k2, -x0 * k2, -y0 * k2);
        m.lineJoin = 'round'; m.lineCap = 'round';
        var mg = m.createRadialGradient(-0.35, -0.75, 0.05, -0.1, -0.3, 1.45);
        mg.addColorStop(0, '#FFFBE3'); mg.addColorStop(0.35, '#FFE992'); mg.addColorStop(0.7, '#FAC655'); mg.addColorStop(1, '#EE9F33');
        crescentPath(m); m.fillStyle = mg; m.fill();
        m.save(); crescentPath(m); m.clip();
        m.strokeStyle = 'rgba(214,120,28,.32)'; m.lineWidth = 0.16; crescentOuter(m); m.stroke();
        m.strokeStyle = 'rgba(214,120,28,.22)'; m.lineWidth = 0.3; crescentOuter(m); m.stroke();
        m.strokeStyle = 'rgba(255,255,240,.85)'; m.lineWidth = 0.06; crescentInner(m); m.stroke();
        [[-0.6, 0.0, 0.06], [0.34, 0.06, 0.05], [-0.98, -0.5, 0.04], [0.8, -0.32, 0.04], [-0.2, 0.1, 0.032], [0.05, -0.01, 0.022], [0.62, -0.08, 0.026]].forEach(function (q) {
          m.fillStyle = 'rgba(214,138,44,.32)'; m.beginPath(); m.ellipse(q[0], q[1], q[2], q[2] * 0.8, 0.2, 0, TAU); m.fill();
          m.strokeStyle = 'rgba(255,248,215,.7)'; m.lineWidth = q[2] * 0.25;
          m.beginPath(); m.ellipse(q[0], q[1], q[2], q[2] * 0.8, 0.2, 0.2, 1.9); m.stroke();
        });
        m.restore();
        crescentPath(m); m.strokeStyle = '#B9701E'; m.lineWidth = 0.024; m.stroke();
        m.fillStyle = 'rgba(255,255,255,.8)';
        m.beginPath(); m.ellipse(-0.98, -0.82, 0.025, 0.1, 0.35, 0, TAU); m.fill();
        m.beginPath(); m.ellipse(0.93, -0.58, 0.018, 0.07, -0.35, 0, TAU); m.fill();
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

      // sprites (off-DOM): warm glow, pink glow, splash puff
      function mkGlow(c0, c1, c2) {
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, c0); gr.addColorStop(0.22, c1); gr.addColorStop(0.55, c2); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
      }
      var spr = mkGlow('rgba(255,255,236,1)', 'rgba(255,234,165,.8)', 'rgba(255,208,115,.22)');
      var sprPink = mkGlow('rgba(255,250,252,1)', hexA(heartHi, 0.8), hexA(heartCol, 0.25));
      var sprGold = mkGlow('rgba(255,236,150,1)', 'rgba(255,196,60,.75)', 'rgba(255,170,40,.25)');
      var sprCool = mkGlow('rgba(255,255,255,1)', 'rgba(225,235,255,.6)', hexA(glow, 0.18));
      var puffSpr = document.createElement('canvas'); puffSpr.width = puffSpr.height = 64;
      (function () {
        var g = puffSpr.getContext('2d'), gr = g.createRadialGradient(24, 20, 3, 32, 32, 31);
        gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(0.55, mixHex('#E4E0FF', glow, 0.15)); gr.addColorStop(1, mixHex('#9A94D4', primary, 0.15));
        g.fillStyle = gr; g.beginPath(); g.arc(32, 32, 31, 0, TAU); g.fill();
      })();

      // ─── particles / fixed randomness ───
      var tw = [];
      for (var bs = 0; bs < 26; bs++)
        tw.push({ x: Math.random(), y: Math.random(), ph: Math.random() * TAU, rate: 2 + Math.random() * 4, size: 0.8 + Math.random() * 1.4,
                  col: bs % 3 === 0 ? accent : bs % 4 === 0 ? glow : '#FFFFFF' });
      var dust = [];
      if (isSuper) for (var di = 0; di < 100; di++)
        dust.push({ at: di / 100, jx: Math.random() - 0.5, jy: Math.random() - 0.5, ph: Math.random() * TAU, r: 0.5 + Math.random() * 0.8,
                    col: ['#FFF4C2', '#FFFFFF', accent, glow, '#FFE27A', heartHi][di % 6] });
      var trail = [];
      for (var ti = 0; ti < 16; ti++) trail.push({ j: (Math.random() - 0.5) * 0.06, ph: Math.random() * TAU, col: ti % 3 === 0 ? accent : ti % 3 === 1 ? '#FFFFFF' : '#FFF1B0' });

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

      function glowDot(img, x, y, r, a) {
        if (a <= 0 || r <= 0) return;
        ctx.globalAlpha = a > 1 ? 1 : a;
        ctx.drawImage(img, x - r, y - r, r * 2, r * 2);
        ctx.globalAlpha = 1;
      }

      // ═══════════════ pure pose functions of time ═══════════════
      function cycAt(t) { return T.C2 && t >= ms(T.C2.w[0]) ? T.C2 : T.C1; }
      function relMs(C) { return ms(C.fl[0]) + C.relF * (ms(C.fl[1]) - ms(C.fl[0])); }
      function sailP(t) { return T.sail ? easeInOut(prog(t, T.sail)) : 0; }
      function sailEnv(t) { return T.sail ? bump(prog(t, T.sail)) : 0; }
      // boat transform: [dx, bob, rock]
      var XF = [0, 0, 0];
      function boatXf(t, o) {
        var se = sailEnv(t), amp = 1 + 1.3 * se;
        o[0] = 0.26 * sailP(t);
        o[1] = Math.sin(t * 0.0027) * 0.022 * amp;
        o[2] = Math.sin(t * 0.0021 + 0.6) * 0.022 * amp + 0.03 * se;
        // the boat dips toward the line while the bear tugs
        var C = cycAt(t), tb = ms(C.bite), rel = relMs(C);
        o[2] += 0.035 * clamp01((t - tb) / 220) * (1 - clamp01((t - rel) / 400));
        return o;
      }
      function toScene(x, y, xf, out) {
        var c = Math.cos(xf[2]), sn = Math.sin(xf[2]), dx = x - RP[0], dy = y - RP[1];
        out[0] = RP[0] + dx * c - dy * sn + xf[0]; out[1] = RP[1] + dx * sn + dy * c + xf[1];
        return out;
      }
      function rodPose(t, o) {
        var C = cycAt(t), th, bend = 0, q;
        var w0 = ms(C.w[0]), w1 = ms(C.w[1]), c1 = ms(C.c[1]), tb = ms(C.bite), te = ms(C.te), rel = relMs(C);
        if (t < w0) th = C.start + 0.03 * Math.sin(t * 0.004);
        else if (t < w1) th = lerp(C.start, ROD_BACK, easeInOut((t - w0) / (w1 - w0)));
        else if (t < c1) {
          q = (t - w1) / (c1 - w1);
          if (q < 0.4) { th = lerp(ROD_BACK, ROD_FWD, easeOut(q / 0.4)); bend = -0.32 * bump(q / 0.4); }
          else { var q2 = (q - 0.4) / 0.6; th = lerp(ROD_FWD, ROD_REST, elasticOut(q2)); bend = 0.12 * Math.sin(q2 * TAU * 1.5) * (1 - q2); }
        } else if (t < tb) {
          th = ROD_REST + 0.012 * Math.sin(t * 0.004);
          for (var i = 0; i < C.nib.length; i++) { var k = bump((t - ms(C.nib[i])) / 170); th += 0.05 * k; bend += 0.14 * k; }
        } else if (t < te) {
          q = (t - tb) / (te - tb);
          if (q < 0.18) { var d = easeOut(q / 0.18); th = ROD_REST + 0.16 * d; bend = 0.42 * d; }
          else { var p = easeInOut((q - 0.18) / 0.82); th = lerp(ROD_REST + 0.16, ROD_TUG, p) + 0.025 * Math.sin(t * 0.07); bend = 0.42 + 0.06 * Math.sin(t * 0.05) + 0.06 * p; }
        } else if (t < rel) {
          q = (t - te) / (rel - te);
          th = ROD_TUG - 0.1 * easeOut(q); bend = lerp(0.48, 0.18, q);
        } else {
          var tau = (t - rel) / 1000, a0 = ROD_TUG - 0.1 - ROD_REST;
          th = ROD_REST + a0 * Math.exp(-4.5 * tau) * Math.cos(TAU * 1.6 * tau);
          bend = 0.18 * Math.exp(-6 * tau) * Math.cos(TAU * 2.6 * tau);
        }
        o[0] = th; o[1] = bend; return o;
      }
      var RX = new Float64Array(RN + 1), RY = new Float64Array(RN + 1), RA = new Float64Array(RN + 1);
      function buildRod(th, bend) {
        var x = PIV[0], y = PIV[1], ds = ROD_L / RN;
        RX[0] = x; RY[0] = y; RA[0] = th;
        for (var i = 1; i <= RN; i++) {
          var a = th + bend * Math.pow((i - 0.5) / RN, 1.7);
          x += Math.cos(a) * ds; y += Math.sin(a) * ds;
          RX[i] = x; RY[i] = y; RA[i] = th + bend * Math.pow(i / RN, 1.7);
        }
      }
      function rodAt(u, o) {
        var f = clamp01(u) * RN, i = Math.min(RN - 1, Math.floor(f)), k = f - i;
        o[0] = lerp(RX[i], RX[i + 1], k); o[1] = lerp(RY[i], RY[i + 1], k); o[2] = lerp(RA[i], RA[i + 1], k);
        return o;
      }
      var tmpRP = [0, 0], tmpXF = [0, 0, 0], tmpS = [0, 0];
      function tipSceneAt(t, out) {          // rod tip in scene units at time t (rebuilds the rod arrays)
        rodPose(t, tmpRP); buildRod(tmpRP[0], tmpRP[1]); boatXf(t, tmpXF);
        return toScene(RX[RN], RY[RN], tmpXF, out);
      }

      // body pose (set each frame) + body space → boat space
      var BS = { lean: 0, sqx: 1, sqy: 1, by: 0 };
      function bodyPt(x, y, out) {
        var px = x * BS.sqx, py = y * BS.sqy + BS.by, c = Math.cos(BS.lean), sn = Math.sin(BS.lean);
        out = out || [0, 0];
        out[0] = P0[0] + px * c - py * sn; out[1] = P0[1] + px * sn + py * c;
        return out;
      }

      // ═══════════════ drawing (boat units unless noted) ═══════════════
      function drawBody() {
        var c = ctx;
        c.save(); c.translate(P0[0], P0[1]); c.rotate(BS.lean); c.translate(0, BS.by); c.scale(BS.sqx, BS.sqy);
        c.beginPath(); c.ellipse(0, -0.27, 0.275, 0.29, 0, 0, TAU);
        var g = c.createRadialGradient(-0.09, -0.4, 0.03, 0, -0.27, 0.34);
        g.addColorStop(0, FUR_LT); g.addColorStop(0.55, FUR); g.addColorStop(1, FUR_SH);
        c.fillStyle = g; c.fill(); c.lineWidth = LW; c.strokeStyle = LINE; c.stroke();
        c.beginPath(); c.ellipse(0.01, -0.21, 0.17, 0.165, 0, 0, TAU);
        var bg = c.createRadialGradient(-0.03, -0.28, 0.02, 0.01, -0.21, 0.18);
        bg.addColorStop(0, '#FFF7E8'); bg.addColorStop(0.6, CREAM); bg.addColorStop(1, CREAM_SH);
        c.fillStyle = bg; c.fill();
        c.restore();
      }
      function drawFeet() {
        var c = ctx;
        for (var sd = -1; sd <= 1; sd += 2) {
          var p = bodyPt(sd * 0.135, -0.035);
          c.save(); c.translate(p[0], p[1]); c.rotate(BS.lean + sd * 0.12);
          c.beginPath(); c.ellipse(0, 0, 0.085, 0.078, 0, 0, TAU);
          var g = c.createRadialGradient(-0.03, -0.035, 0.01, 0, 0, 0.09);
          g.addColorStop(0, FUR_LT); g.addColorStop(1, FUR);
          c.fillStyle = g; c.fill(); c.lineWidth = LW; c.strokeStyle = LINE; c.stroke();
          c.fillStyle = PAD;
          c.beginPath(); c.ellipse(0, 0.018, 0.045, 0.036, 0, 0, TAU); c.fill();
          for (var k = -1; k <= 1; k++) { c.beginPath(); c.arc(k * 0.035, -0.035 - (k ? 0 : 0.008), 0.016, 0, TAU); c.fill(); }
          c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(-0.012, 0.008, 0.014, 0.008, -0.4, 0, TAU); c.fill();
          c.restore();
        }
      }
      function drawScarf(t, wind) {
        var c = ctx;
        c.save(); c.translate(P0[0], P0[1]); c.rotate(BS.lean); c.translate(0, BS.by); c.scale(BS.sqx, BS.sqy);
        c.lineJoin = 'round'; c.lineCap = 'round';
        // the tail, fluttering (blown back by the wind while sailing)
        var n = 8, Lp = [], Rp = [], i;
        for (i = 0; i <= n; i++) {
          var u = i / n, fl = Math.sin(t * 0.011 - u * 3.2) * (0.02 + 0.03 * wind) * u;
          var x = 0.15 + (0.12 - 0.42 * wind) * u + fl, y = -0.385 + (0.25 - 0.13 * wind) * u + fl * 0.5;
          var a = Math.atan2(0.25 - 0.13 * wind, 0.12 - 0.42 * wind) + Math.PI / 2, w = 0.042 - 0.004 * u;
          Lp.push([x + Math.cos(a) * w, y + Math.sin(a) * w]); Rp.push([x - Math.cos(a) * w, y - Math.sin(a) * w]);
        }
        function tailPath() {
          c.beginPath(); c.moveTo(Lp[0][0], Lp[0][1]);
          for (i = 1; i <= n; i++) c.lineTo(Lp[i][0], Lp[i][1]);
          for (i = n; i >= 0; i--) c.lineTo(Rp[i][0], Rp[i][1]);
          c.closePath();
        }
        tailPath(); c.fillStyle = scarfCol; c.fill(); c.lineWidth = LW * 0.8; c.strokeStyle = scarfSh; c.stroke();
        c.save(); tailPath(); c.clip();
        c.strokeStyle = scarfLt; c.lineWidth = 0.028;
        [3, 5].forEach(function (k) { c.beginPath(); c.moveTo(Lp[k][0], Lp[k][1]); c.lineTo(Rp[k][0], Rp[k][1]); c.stroke(); });
        c.restore();
        c.strokeStyle = scarfSh; c.lineWidth = 0.012;
        for (i = -2; i <= 2; i++) {
          var ex = (Lp[n][0] + Rp[n][0]) / 2 + i * 0.014, ey = (Lp[n][1] + Rp[n][1]) / 2;
          c.beginPath(); c.moveTo(ex, ey); c.lineTo(ex + 0.006 - 0.02 * wind, ey + 0.035); c.stroke();
        }
        // the band round the neck
        c.beginPath();
        c.moveTo(-0.225, -0.47); c.quadraticCurveTo(0, -0.39, 0.225, -0.47);
        c.lineTo(0.21, -0.37); c.quadraticCurveTo(0, -0.285, -0.21, -0.37); c.closePath();
        var sg = c.createLinearGradient(0, -0.46, 0, -0.3);
        sg.addColorStop(0, scarfLt); sg.addColorStop(0.35, scarfCol); sg.addColorStop(1, scarfSh);
        c.fillStyle = sg; c.fill(); c.lineWidth = LW * 0.8; c.strokeStyle = mixHex(scarfSh, '#000000', 0.2); c.stroke();
        c.strokeStyle = hexA(scarfSh, 0.55); c.lineWidth = 0.008;
        for (i = -4; i <= 4; i++) {
          var kx = i * 0.045, ky = -0.4 + Math.abs(kx) * 0.3;
          c.beginPath(); c.moveTo(kx - 0.012, ky - 0.01); c.lineTo(kx, ky + 0.025); c.lineTo(kx + 0.012, ky - 0.01); c.stroke();
        }
        // the knot
        c.beginPath(); c.ellipse(0.15, -0.37, 0.05, 0.042, 0.3, 0, TAU);
        c.fillStyle = scarfCol; c.fill(); c.lineWidth = LW * 0.8; c.strokeStyle = scarfSh; c.stroke();
        c.fillStyle = hexA('#FFFFFF', 0.35); c.beginPath(); c.ellipse(0.14, -0.385, 0.02, 0.01, 0.3, 0, TAU); c.fill();
        c.restore();
      }
      function drawArmsPaws(pL, pR) {
        var c = ctx, sL = bodyPt(-0.19, -0.42), sR = bodyPt(0.19, -0.42);
        c.lineCap = 'round';
        c.strokeStyle = LINE; c.lineWidth = 0.13;
        c.beginPath(); c.moveTo(sL[0], sL[1]); c.lineTo(pL[0], pL[1]); c.moveTo(sR[0], sR[1]); c.lineTo(pR[0], pR[1]); c.stroke();
        c.strokeStyle = FUR; c.lineWidth = 0.13 - LW * 2; c.stroke();
        c.fillStyle = FUR;
        c.beginPath(); c.arc(sL[0], sL[1], 0.056, 0, TAU); c.arc(sR[0], sR[1], 0.056, 0, TAU); c.fill();
        c.strokeStyle = 'rgba(255,220,170,.35)'; c.lineWidth = 0.022;
        c.beginPath(); c.moveTo(lerp(sL[0], pL[0], 0.2), lerp(sL[1], pL[1], 0.2) - 0.03); c.lineTo(lerp(sL[0], pL[0], 0.75), lerp(sL[1], pL[1], 0.75) - 0.03);
        c.moveTo(lerp(sR[0], pR[0], 0.2), lerp(sR[1], pR[1], 0.2) - 0.03); c.lineTo(lerp(sR[0], pR[0], 0.75), lerp(sR[1], pR[1], 0.75) - 0.03); c.stroke();
        [pL, pR].forEach(function (p) {
          c.beginPath(); c.arc(p[0], p[1], 0.07, 0, TAU);
          var g = c.createRadialGradient(p[0] - 0.025, p[1] - 0.03, 0.005, p[0], p[1], 0.075);
          g.addColorStop(0, FUR_LT); g.addColorStop(1, FUR);
          c.fillStyle = g; c.fill(); c.lineWidth = LW; c.strokeStyle = LINE; c.stroke();
        });
      }
      function bearEye(c, x, y, st, side) {
        c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = EYE;
        if (st.eye === 'happy') {
          c.lineWidth = 0.028; c.beginPath(); c.arc(x, y + 0.028, 0.05, Math.PI + 0.32, TAU - 0.32); c.stroke(); return;
        }
        if (st.eye === 'squint') {
          c.lineWidth = 0.028; c.beginPath();
          c.moveTo(x - side * 0.04, y - 0.036); c.lineTo(x + side * 0.032, y); c.lineTo(x - side * 0.04, y + 0.036); c.stroke(); return;
        }
        var big = st.eye === 'wide' ? 1.14 : 1, o = st.open;
        if (o < 0.2) { c.lineWidth = 0.024; c.beginPath(); c.arc(x, y - 0.02, 0.048, 0.35, Math.PI - 0.35); c.stroke(); return; }
        var rx = 0.056 * big, ry = 0.068 * big * o;
        c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU);
        var g = c.createLinearGradient(0, y - ry, 0, y + ry);
        g.addColorStop(0, '#120804'); g.addColorStop(0.55, '#2E170A'); g.addColorStop(1, '#7B4724');
        c.fillStyle = g; c.fill(); c.clip();
        c.fillStyle = '#FFFFFF';
        c.beginPath(); c.arc(x - 0.017 * big, y - 0.024 * big, 0.022 * big, 0, TAU); c.fill();
        c.beginPath(); c.arc(x + 0.02 * big, y + 0.024 * big, 0.0105 * big, 0, TAU); c.fill();
        if (st.eye === 'wide') { c.fillStyle = 'rgba(255,255,255,.9)'; sparkPath(c, x + 0.022, y - 0.03, 0.016); c.fill(); }
        c.restore();
      }
      function drawHead(st) {
        var c = ctx, h = bodyPt(0, -0.73);
        c.save(); c.translate(h[0], h[1]); c.rotate(BS.lean + st.tilt);
        c.lineJoin = 'round'; c.lineCap = 'round';
        var fx = st.turn * 0.045, fy = st.nod * 0.03;
        // ears
        for (var sd = -1; sd <= 1; sd += 2) {
          c.save(); c.translate(sd * 0.2, -0.19); c.rotate(sd * (0.32 + st.ear));
          c.beginPath(); c.arc(0, -0.035, 0.1, 0, TAU);
          c.fillStyle = FUR; c.fill(); c.lineWidth = LW; c.strokeStyle = LINE; c.stroke();
          c.beginPath(); c.arc(0, -0.03, 0.056, 0, TAU); c.fillStyle = '#E9A08A'; c.fill();
          c.restore();
        }
        // head
        c.beginPath(); c.ellipse(0, 0, 0.315, 0.29, 0, 0, TAU);
        var g = c.createRadialGradient(-0.1 + fx * 0.4, -0.14, 0.03, 0, 0.02, 0.36);
        g.addColorStop(0, FUR_LT); g.addColorStop(0.58, FUR); g.addColorStop(1, FUR_SH);
        c.fillStyle = g; c.fill(); c.lineWidth = LW; c.strokeStyle = LINE; c.stroke();
        // little tuft on top
        c.beginPath(); c.moveTo(-0.06, -0.275);
        c.quadraticCurveTo(-0.05, -0.345, 0.0, -0.33); c.quadraticCurveTo(0.03, -0.375, 0.065, -0.3);
        c.quadraticCurveTo(0.0, -0.31, -0.06, -0.275); c.closePath();
        c.fillStyle = FUR; c.fill(); c.lineWidth = LW * 0.8; c.stroke();
        c.fillStyle = 'rgba(255,236,200,.38)'; c.beginPath(); c.ellipse(-0.13, -0.165, 0.085, 0.038, -0.5, 0, TAU); c.fill();
        // muzzle
        c.beginPath(); c.ellipse(fx, 0.09 + fy, 0.135, 0.1, 0, 0, TAU);
        var mg = c.createRadialGradient(fx - 0.03, 0.06 + fy, 0.01, fx, 0.09 + fy, 0.14);
        mg.addColorStop(0, '#FFF8EC'); mg.addColorStop(0.7, CREAM); mg.addColorStop(1, CREAM_SH);
        c.fillStyle = mg; c.fill(); c.lineWidth = LW * 0.6; c.strokeStyle = hexA(LINE, 0.35); c.stroke();
        // blush
        c.fillStyle = st.mouth === 'effort' ? 'rgba(255,90,110,.6)' : 'rgba(255,120,140,.45)';
        c.beginPath(); c.ellipse(fx - 0.205, 0.075 + fy, 0.062, 0.035, 0, 0, TAU); c.ellipse(fx + 0.205, 0.075 + fy, 0.062, 0.035, 0, 0, TAU); c.fill();
        // eyes
        bearEye(c, fx - 0.125, -0.02 + fy, st, -1);
        bearEye(c, fx + 0.125, -0.02 + fy, st, 1);
        // nose
        var ny = 0.045 + fy;
        c.beginPath(); c.moveTo(fx - 0.047, ny - 0.016);
        c.quadraticCurveTo(fx, ny - 0.034, fx + 0.047, ny - 0.016);
        c.quadraticCurveTo(fx + 0.042, ny + 0.018, fx, ny + 0.032);
        c.quadraticCurveTo(fx - 0.042, ny + 0.018, fx - 0.047, ny - 0.016); c.closePath();
        c.fillStyle = NOSE; c.fill();
        c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(fx - 0.014, ny - 0.012, 0.014, 0.007, -0.2, 0, TAU); c.fill();
        // mouth
        var my = ny + 0.032;
        c.strokeStyle = LINE; c.lineWidth = 0.016;
        c.beginPath(); c.moveTo(fx, my); c.lineTo(fx, my + 0.022); c.stroke();
        if (st.mouth === 'open') {
          c.beginPath(); c.moveTo(fx - 0.062, my + 0.02);
          c.quadraticCurveTo(fx, my + 0.045, fx + 0.062, my + 0.02);
          c.quadraticCurveTo(fx + 0.052, my + 0.12, fx, my + 0.125);
          c.quadraticCurveTo(fx - 0.052, my + 0.12, fx - 0.062, my + 0.02); c.closePath();
          c.fillStyle = '#6B2414'; c.fill();
          c.save(); c.clip(); c.fillStyle = '#FF8C94'; c.beginPath(); c.ellipse(fx, my + 0.12, 0.042, 0.032, 0, 0, TAU); c.fill(); c.restore();
          c.lineWidth = 0.014; c.stroke();
        } else if (st.mouth === 'o') {
          c.beginPath(); c.ellipse(fx, my + 0.055, 0.024, 0.03, 0, 0, TAU);
          c.fillStyle = '#6B2414'; c.fill(); c.lineWidth = 0.012; c.stroke();
        } else if (st.mouth === 'effort') {
          c.lineWidth = 0.016; c.beginPath(); c.moveTo(fx - 0.055, my + 0.04);
          c.quadraticCurveTo(fx - 0.028, my + 0.018, fx, my + 0.04); c.quadraticCurveTo(fx + 0.028, my + 0.062, fx + 0.055, my + 0.04); c.stroke();
        } else {
          c.beginPath(); c.moveTo(fx + 0.056, my + 0.022); c.arc(fx + 0.028, my + 0.022, 0.028, 0, Math.PI, false);
          c.moveTo(fx, my + 0.022); c.arc(fx - 0.028, my + 0.022, 0.028, 0, Math.PI, false); c.stroke();
        }
        c.restore();
      }
      function drawRod(spin) {
        var c = ctx, i, L = [], R = [];
        for (i = -2; i <= RN; i++) {
          var x, y, a = i < 0 ? RA[0] : RA[i];
          if (i < 0) { x = RX[0] + Math.cos(a) * i * 0.05; y = RY[0] + Math.sin(a) * i * 0.05; } else { x = RX[i]; y = RY[i]; }
          var u = Math.max(0, i / RN), w = lerp(0.034, 0.011, Math.pow(u, 0.8)) * 0.5, nx = -Math.sin(a), ny = Math.cos(a);
          L.push([x + nx * w, y + ny * w]); R.push([x - nx * w, y - ny * w]);
        }
        c.lineJoin = 'round'; c.lineCap = 'round';
        c.beginPath(); c.moveTo(L[0][0], L[0][1]);
        for (i = 1; i < L.length; i++) c.lineTo(L[i][0], L[i][1]);
        for (i = R.length - 1; i >= 0; i--) c.lineTo(R[i][0], R[i][1]);
        c.closePath();
        c.fillStyle = '#D9944C'; c.fill(); c.lineWidth = 0.012; c.strokeStyle = '#5C3112'; c.stroke();
        c.strokeStyle = 'rgba(255,236,190,.65)'; c.lineWidth = 0.008;
        c.beginPath(); c.moveTo(L[3][0], L[3][1]); for (i = 4; i < L.length - 1; i++) c.lineTo(lerp(L[i][0], R[i][0], 0.3), lerp(L[i][1], R[i][1], 0.3)); c.stroke();
        // cork grip
        var p = [0, 0, 0], q = [0, 0, 0];
        c.strokeStyle = '#5C3112'; c.lineWidth = 0.05;
        c.beginPath(); c.moveTo(L[0][0] * 0.5 + R[0][0] * 0.5, L[0][1] * 0.5 + R[0][1] * 0.5); rodAt(0.17, p); c.lineTo(p[0], p[1]); c.stroke();
        c.strokeStyle = '#9A6239'; c.lineWidth = 0.05 - 0.02; c.stroke();
        c.strokeStyle = 'rgba(70,35,12,.6)'; c.lineWidth = 0.008;
        for (i = 0; i < 4; i++) {
          rodAt(0.02 + i * 0.045, p);
          var nx2 = -Math.sin(p[2]) * 0.024, ny2 = Math.cos(p[2]) * 0.024;
          c.beginPath(); c.moveTo(p[0] - nx2, p[1] - ny2); c.lineTo(p[0] + nx2, p[1] + ny2); c.stroke();
        }
        // guides
        c.strokeStyle = '#E8E3F2'; c.lineWidth = 0.007;
        [0.42, 0.62, 0.8].forEach(function (u) {
          rodAt(u, q); var nx3 = -Math.sin(q[2]), ny3 = Math.cos(q[2]);
          c.beginPath(); c.arc(q[0] + nx3 * 0.022, q[1] + ny3 * 0.022, 0.011, 0, TAU); c.stroke();
        });
        // the reel (crank spins while reeling in)
        rodAt(0.11, q);
        var nx4 = -Math.sin(q[2]), ny4 = Math.cos(q[2]), rx = q[0] + nx4 * 0.06, ry = q[1] + ny4 * 0.06;
        c.beginPath(); c.arc(rx, ry, 0.05, 0, TAU);
        var rg = c.createRadialGradient(rx - 0.015, ry - 0.02, 0.005, rx, ry, 0.05);
        rg.addColorStop(0, '#FFFFFF'); rg.addColorStop(0.5, '#C9C4DA'); rg.addColorStop(1, '#7D7894');
        c.fillStyle = rg; c.fill(); c.lineWidth = 0.012; c.strokeStyle = '#3E3A52'; c.stroke();
        c.fillStyle = scarfCol; c.beginPath(); c.arc(rx, ry, 0.018, 0, TAU); c.fill();
        var hx = rx + Math.cos(spin) * 0.042, hy = ry + Math.sin(spin) * 0.042;
        c.strokeStyle = '#3E3A52'; c.lineWidth = 0.012; c.beginPath(); c.moveTo(rx, ry); c.lineTo(hx, hy); c.stroke();
        c.fillStyle = '#FFD27D'; c.beginPath(); c.arc(hx, hy, 0.014, 0, TAU); c.fill(); c.stroke();
      }
      function drawFloat(x, y, r, a, tilt) {
        if (a <= 0) return;
        var c = ctx;
        c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(tilt);
        c.strokeStyle = '#3B2A3A'; c.lineWidth = r * 0.16; c.lineCap = 'round';
        c.beginPath(); c.moveTo(0, -r); c.lineTo(0, -r * 1.7); c.stroke();
        c.fillStyle = '#FFD27D'; c.beginPath(); c.arc(0, -r * 1.75, r * 0.22, 0, TAU); c.fill();
        c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = '#FFFFFF'; c.fill();
        c.save(); c.clip(); c.fillStyle = '#FF4F64'; c.fillRect(-r, -r, 2 * r, r); c.restore();
        c.lineWidth = r * 0.16; c.strokeStyle = '#3B2A3A'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke();
        c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(-r * 0.35, -r * 0.45, r * 0.28, r * 0.15, -0.6, 0, TAU); c.fill();
        c.restore();
      }
      // a smiling star (kind 0) or a glowing heart (kind 1) with a little face
      function drawCatch(kind, x, y, r, rot, sq, face, gA) {
        var c = ctx;
        if (gA > 0) {
          c.globalCompositeOperation = 'lighter';
          glowDot(kind ? sprPink : spr, x, y, r * 2.4, gA);
          c.globalCompositeOperation = 'source-over';
        }
        c.save(); c.translate(x, y); c.rotate(rot); c.scale(1 + sq, 1 - sq);
        c.lineJoin = 'round';
        var g = c.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.05, 0, 0, r * 1.05);
        if (kind) {
          heartPath(c, 0, r * 0.05, r * 1.05);
          g.addColorStop(0, '#FFF2F8'); g.addColorStop(0.45, heartHi); g.addColorStop(1, heartSh);
          c.fillStyle = g; c.fill(); c.strokeStyle = mixHex(heartSh, '#000000', 0.25); c.lineWidth = Math.max(0.006, r * 0.07); c.stroke();
          c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-r * 0.42, -r * 0.42, r * 0.18, r * 0.09, -0.7, 0, TAU); c.fill();
        } else {
          starPath(c, 0, 0, r, 0, 0.52, 0.22);
          g.addColorStop(0, '#FFFCE6'); g.addColorStop(0.45, '#FFE25C'); g.addColorStop(1, '#F59E22');
          c.fillStyle = g; c.fill(); c.strokeStyle = '#B85A0A'; c.lineWidth = Math.max(0.007, r * 0.085); c.stroke();
          starPath(c, 0, 0, r * 0.84, 0, 0.52, 0.22);
          c.strokeStyle = 'rgba(255,253,225,.6)'; c.lineWidth = Math.max(0.004, r * 0.05); c.stroke();
          c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(-r * 0.18, -r * 0.42, r * 0.15, r * 0.07, -0.5, 0, TAU); c.fill();
        }
        if (face) {
          var ey = kind ? -r * 0.05 : r * 0.02, ex = r * 0.24, fc = kind ? '#5A1030' : '#5A2A06';
          c.fillStyle = kind ? 'rgba(255,255,255,.45)' : 'rgba(255,120,110,.5)';
          c.beginPath(); c.ellipse(-r * 0.4, ey + r * 0.2, r * 0.13, r * 0.075, 0, 0, TAU); c.ellipse(r * 0.4, ey + r * 0.2, r * 0.13, r * 0.075, 0, 0, TAU); c.fill();
          c.strokeStyle = fc; c.fillStyle = fc; c.lineCap = 'round'; c.lineWidth = r * 0.075;
          if (face === 2) {
            c.beginPath(); c.arc(-ex, ey + r * 0.05, r * 0.11, Math.PI + 0.3, TAU - 0.3); c.stroke();
            c.beginPath(); c.arc(ex, ey + r * 0.05, r * 0.11, Math.PI + 0.3, TAU - 0.3); c.stroke();
          } else {
            c.beginPath(); c.ellipse(-ex, ey, r * 0.085, r * 0.115, 0, 0, TAU); c.ellipse(ex, ey, r * 0.085, r * 0.115, 0, 0, TAU); c.fill();
            c.fillStyle = '#FFFFFF';
            c.beginPath(); c.arc(-ex - r * 0.025, ey - r * 0.04, r * 0.038, 0, TAU); c.arc(ex - r * 0.025, ey - r * 0.04, r * 0.038, 0, TAU); c.fill();
          }
          c.beginPath(); c.arc(0, ey + r * 0.13, r * 0.13, 0.25, Math.PI - 0.25); c.stroke();
        }
        c.restore();
      }
      function chainPhi(t, xf) {
        var p = -xf[2] + 0.07 * Math.sin(t * 0.0023) + 0.2 * sailEnv(t);
        if (T.toChain) {
          var arr = [ms(T.C1.fl[1] - 0.02), ms(T.toChain[1])];
          for (var i = 0; i < arr.length; i++) { var a = (t - arr[i]) / 1000; if (a > 0) p += 0.22 * Math.exp(-3 * a) * Math.sin(a * TAU * 1.3); }
        }
        return p;
      }
      function slotPos(k, phi, out) {
        out[0] = HORN[0] - 0.01 - Math.sin(phi) * SLOTS[k]; out[1] = HORN[1] + 0.01 + Math.cos(phi) * SLOTS[k];
        return out;
      }
      function babyArrive(k) { return ms(T.C1.te) + 90 * k + ms(T.babies); }

      // little cloud splash (scene units)
      function splash(x, y, age, big, n) {
        var q = age / (450 + 250 * big);
        if (q <= 0 || q >= 1) return;
        var c = ctx;
        for (var k = 0; k < n; k++) {
          var a = -Math.PI / 2 + ((k + 0.5) / n - 0.5) * 2.6, d = (0.07 + 0.14 * big) * easeOut(q);
          var px = x + Math.cos(a) * d * 1.4, py = y + Math.sin(a) * d * 0.8 - (0.05 + 0.08 * big) * bump(q) * (1 - Math.abs(Math.cos(a)));
          var r = (0.03 + 0.03 * big) * (1 - 0.45 * q) * (0.8 + 0.4 * ((k * 7) % 3) / 2);
          c.globalAlpha = (1 - q) * 0.95;
          c.drawImage(puffSpr, px - r, py - r, r * 2, r * 2);
        }
        c.globalAlpha = 1;
        c.globalCompositeOperation = 'lighter';
        for (k = 0; k < 6; k++) {
          var a2 = -Math.PI / 2 + (k / 5 - 0.5) * 2.0, d2 = (0.1 + 0.2 * big) * easeOut(q);
          c.fillStyle = hexA(k % 2 ? accent : '#FFFFFF', 1 - q);
          sparkPath(c, x + Math.cos(a2) * d2, y + Math.sin(a2) * d2 - 0.05 * bump(q), (0.022 + 0.015 * big) * (1 - 0.5 * q)); c.fill();
        }
        c.globalCompositeOperation = 'source-over';
      }
      function burst(x, y, age, pink) {
        var c = ctx, q = age / 750;
        if (q <= 0 || q >= 1) return;
        c.globalCompositeOperation = 'lighter';
        if (q < 0.6) glowDot(pink ? sprPink : spr, x, y, 0.25 + 0.4 * easeOut(q / 0.6), 0.9 * (1 - q / 0.6));
        c.strokeStyle = hexA(pink ? heartHi : '#FFF6D2', 0.8 * Math.pow(1 - q, 1.5));
        c.lineWidth = (0.025 * (1 - q) + 0.004);
        c.beginPath(); c.arc(x, y, 0.16 + 0.34 * easeOut(q), 0, TAU); c.stroke();
        for (var k = 0; k < 10; k++) {
          var a = k / 10 * TAU + 0.3, d = 0.2 + 0.36 * easeOut(q);
          c.fillStyle = hexA(k % 3 === 0 ? accent : k % 3 === 1 ? '#FFFFFF' : (pink ? heartHi : glow), 1 - q);
          sparkPath(c, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.85, 0.045 * (1 - 0.5 * q)); c.fill();
        }
        c.globalCompositeOperation = 'source-over';
      }
      function hearts(x, y, land, t) {
        var c = ctx;
        var HX = [-0.4, 0.44, -0.3, 0.33, -0.48];
        for (var k = 0; k < 5; k++) {
          var q = (t - land - 80 - k * 150) / 1100;
          if (q <= 0 || q >= 1) continue;
          var hx = x + HX[k] * (0.55 + 0.45 * easeOut(q * 2)) + Math.sin(q * 7 + k) * 0.035, hy = y - 0.12 - (0.75 + 0.1 * (k % 2)) * easeOut(q);
          var r = (k % 2 ? 0.066 : 0.08) * (0.5 + 0.5 * easeOutBack(clamp01(q * 4)));
          c.globalAlpha = clamp01((1 - q) * 2.5) * clamp01(q * 8);
          c.fillStyle = k % 2 ? heartCol : '#FF8DBC'; heartPath(c, hx, hy, r); c.fill();
          c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = r * 0.12; c.stroke();
          c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(hx - r * 0.38, hy - r * 0.35, r * 0.2, r * 0.11, -0.6, 0, TAU); c.fill();
          c.globalAlpha = 1;
        }
      }
      function exclaim(x, y, age) {
        var q = age / 620;
        if (q <= 0 || q >= 1) return;
        var c = ctx, sc = easeOutBack(clamp01(q / 0.3)) * (1 - 0.25 * clamp01((q - 0.75) / 0.25)), a = 1 - clamp01((q - 0.75) / 0.25);
        c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(0.15 * Math.sin(q * 20) * (1 - q)); c.scale(sc, sc);
        c.lineJoin = 'round'; c.lineCap = 'round';
        c.beginPath(); c.moveTo(-0.045, -0.2); c.lineTo(0.045, -0.2); c.lineTo(0.022, 0.02); c.lineTo(-0.022, 0.02); c.closePath();
        c.fillStyle = '#FFD84A'; c.fill(); c.strokeStyle = '#7A3E08'; c.lineWidth = 0.018; c.stroke();
        c.beginPath(); c.arc(0, 0.075, 0.032, 0, TAU); c.fill(); c.stroke();
        c.strokeStyle = '#FFF2B0'; c.lineWidth = 0.016;
        for (var k = 0; k < 3; k++) {
          var aa = -Math.PI / 2 + (k - 1) * 0.75 + (k === 1 ? 0 : 0), r0 = 0.25, r1 = 0.32;
          if (k === 1) continue;
          c.beginPath(); c.moveTo(Math.cos(aa) * r0, -0.06 + Math.sin(aa) * r0); c.lineTo(Math.cos(aa) * r1, -0.06 + Math.sin(aa) * r1); c.stroke();
        }
        c.beginPath(); c.moveTo(-0.17, -0.12); c.lineTo(-0.23, -0.16); c.moveTo(0.17, -0.12); c.lineTo(0.23, -0.16); c.stroke();
        c.restore();
      }

      // ═══════════════ frame ═══════════════
      var raf = 0, killed = false, t0 = performance.now();
      var rp = [0, 0], pa = [0, 0], pb = [0, 0], pc = [0, 0], pd = [0, 0], tmp = [0, 0], tipS = [0, 0], relTip = [0, 0, 0];
      var gL = [0, 0], gR = [0, 0];
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280);
        cv.style.opacity = Math.min(clamp01(t / 200), gFade).toFixed(3);
        ctx.clearRect(0, 0, W, H);
        var s = Lx.s, i, q, k;
        var C = cycAt(t), cw1 = ms(C.w[1]), cc1 = ms(C.c[1]), crel = ms(C.crel), ctb = ms(C.bite), cte = ms(C.te);
        var cf0 = ms(C.fl[0]), cf1 = ms(C.fl[1]), crl = relMs(C);
        var L1 = ms(T.C1.fl[1]), L2 = T.C2 ? ms(T.C2.fl[1]) : 1e9;

        // ── 1. sky ──
        ctx.drawImage(back, 0, 0, W, H);
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < tw.length; i++) {
          var S0 = tw[i], kk = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t / 1000 * S0.rate + S0.ph));
          ctx.fillStyle = hexA(S0.col, 0.75 * kk);
          sparkPath(ctx, S0.x * W, S0.y * (Lx.cy - 0.4 * s), S0.size * 2.4 * unit + 0.6); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';

        // ── 2. cloud banks behind the boat (they scroll while sailing) ──
        var off = sailP(t) * W * SCROLL;
        function bank(cvs, y0, o) {
          var x = -(((o % W) + W) % W), hh = cvs.height / DPR;
          ctx.drawImage(cvs, x, y0, W, hh); ctx.drawImage(cvs, x + W, y0, W, hh);
        }
        bank(farL, farY0, off * 0.4);
        bank(midL, midY0, off);

        // ── scene space ──
        ctx.save(); ctx.translate(Lx.cx, Lx.cy); ctx.scale(s, s);
        boatXf(t, XF);
        var se = sailEnv(t);
        var bx = XF[0], tugW = clamp01((t - ctb - 80) / 200) * (1 - clamp01((t - crl) / 350));

        // moonlight pooled on the clouds + the boat's own glow
        ctx.globalCompositeOperation = 'lighter';
        glowDot(spr, bx - 0.05, -0.35, 1.7, 0.28);
        glowDot(sprCool, bx - 0.05, 0.0, 1.3, 0.2);
        ctx.globalCompositeOperation = 'source-over';

        // ripples where the float rests + light glowing up through the clouds while the bear reels
        var fxL = C.fx, fyL = SURF + 0.005;
        if (t > cc1 - 30 && t < cte + 600) {
          ctx.lineWidth = 0.008;
          for (k = 0; k < 3; k++) {
            var rq = ((t - cc1) / 900 + k / 3) % 1;
            var rA = 0.55 * (1 - rq) * clamp01((t - cc1) / 150) * (1 - clamp01((t - cte) / 600));
            ctx.strokeStyle = hexA(k % 2 ? '#FFFFFF' : glow, rA);
            ctx.beginPath(); ctx.ellipse(fxL, fyL + 0.012, 0.06 + 0.26 * rq, (0.06 + 0.26 * rq) * 0.24, 0, 0, TAU); ctx.stroke();
          }
        }
        if (t > ctb && t < cte + 400) {
          var ug = clamp01((t - ctb) / (cte - ctb)) * (1 - clamp01((t - cte) / 400));
          ctx.globalCompositeOperation = 'lighter';
          glowDot(C.kind ? sprPink : sprGold, fxL, fyL + 0.06, 0.25 + 0.3 * ug + 0.03 * Math.sin(t * 0.03), 0.9 * ug);
          ctx.globalCompositeOperation = 'source-over';
          for (k = 0; k < 4; k++) {
            var bq = ((t - ctb) / 380 + k / 4) % 1;
            ctx.globalAlpha = 0.85 * bump(bq) * clamp01((t - ctb) / 150) * (1 - clamp01((t - cte) / 200));
            var br = 0.03 + 0.02 * bump(bq);
            ctx.drawImage(puffSpr, fxL + (k - 1.5) * 0.07 - br, fyL - 0.02 - 0.06 * bq - br, br * 2, br * 2);
          }
          ctx.globalAlpha = 1;
        }

        // stardust wake (super, sailing) — left behind on the clouds as the boat sails on
        if (T.sail && t > ms(T.sail[0])) {
          var sa0 = ms(T.sail[0]), sa1 = ms(T.sail[1]) - 300, LIFE = 1500, sNow = sailP(t);
          var wakeAt = function (born, o, ey, ph) {
            boatXf(born, tmpXF); toScene(-0.92 - 0.12 * ey, -0.3 + 0.3 * ey, tmpXF, o);
            var age = clamp01((t - born) / LIFE);
            o[0] -= (sNow - sailP(born)) * W * SCROLL / s;
            o[1] += Math.sin(born * 0.017 + ph) * (0.05 + 0.07 * age) + 0.08 * age;
            return o;
          };
          ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
          // two glowing ribbons of stardust twisting behind the stern
          var passes = [[hexA(accent, 1), 0.14, 0.16, 0], [hexA('#FFE9A0', 1), 0.05, 0.45, 0], ['#FFFFFF', 0.016, 0.85, 0],
                        [hexA(primary, 1), 0.12, 0.16, Math.PI], [hexA(heartHi, 1), 0.04, 0.42, Math.PI], ['#FFFFFF', 0.014, 0.7, Math.PI]];
          for (var ps = 0; ps < passes.length; ps++) {
            ctx.strokeStyle = passes[ps][0]; ctx.lineWidth = passes[ps][1];
            var prevOk = false;
            for (var ag = 0; ag <= LIFE; ag += 50) {
              var bn = t - ag;
              if (bn < sa0 || bn > sa1 + 300) { prevOk = false; continue; }
              wakeAt(bn, pb, 0, passes[ps][3]);
              if (prevOk) {
                ctx.globalAlpha = passes[ps][2] * (1 - ag / LIFE) * clamp01((bn - sa0) / 250) * clamp01((sa1 + 300 - bn) / 300);
                ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pb[0], pb[1]); ctx.stroke();
              }
              pa[0] = pb[0]; pa[1] = pb[1]; prevOk = true;
            }
          }
          ctx.globalAlpha = 1;
          for (i = 0; i < dust.length; i++) {
            var D = dust[i], born = lerp(sa0, sa1, D.at), age = t - born;
            if (age < 0 || age > LIFE) continue;
            wakeAt(born, tmp, D.jy * 1.6, D.ph);
            var aq = age / LIFE;
            var dx = tmp[0] + D.jx * 0.18, dy = tmp[1] - 0.3 * easeOut(aq) + Math.sin(age * 0.006 + D.ph) * 0.03;
            var da = (1 - aq) * clamp01(age / 120) * (0.65 + 0.35 * Math.sin(age * 0.02 + D.ph));
            glowDot(spr, dx, dy, 0.1 * D.r * (1.4 - aq), da * 0.75);
            ctx.fillStyle = hexA(D.col, da);
            sparkPath(ctx, dx, dy, 0.045 * D.r * (1 - 0.4 * aq)); ctx.fill();
          }
          ctx.globalCompositeOperation = 'source-over';
        }

        // ── 3. the boat: bear, crescent, rod ──
        rodPose(t, rp);
        // body pose
        var tH1 = (t - L1) / 1000, tH2 = (t - L2) / 1000, tH = t >= L2 ? tH2 : tH1;
        var sq = tH > 0 ? 0.08 * Math.exp(-5 * tH) * Math.sin(TAU * 2.2 * tH) : 0;
        BS.lean = -0.11 * tugW + 0.025 * Math.sin(t * 0.06) * tugW + (t > crl ? -0.06 * Math.exp(-4 * (t - crl) / 1000) * Math.sin((t - crl) * 0.012) : 0);
        BS.sqx = 1 + sq; BS.sqy = 1 - sq + 0.012 * Math.sin(t * 0.004); BS.by = 0;
        var hugS = toScene.apply(null, bodyPt(HUG_B[0], HUG_B[1]).concat([XF, [0, 0]]));

        ctx.save();
        ctx.translate(XF[0], XF[1]); ctx.translate(RP[0], RP[1]); ctx.rotate(XF[2]); ctx.translate(-RP[0], -RP[1]);
        drawBody();
        ctx.drawImage(moonSpr, -1.42, -1.44, moonSpr.width / (s * DPR), moonSpr.height / (s * DPR));

        // super: the lantern string on the back horn
        if (T.toChain) {
          var phi = chainPhi(t, XF), have = 0;
          for (k = 0; k < 3; k++) { var arrT = k < 2 ? babyArrive(k) + ms(0.11) : ms(T.toChain[1]); if (t >= arrT) have = k + 1; }
          if (have) {
            slotPos(have - 1, phi, pa);
            ctx.strokeStyle = 'rgba(255,240,200,.85)'; ctx.lineWidth = 0.008;
            ctx.beginPath(); ctx.moveTo(HORN[0] - 0.01, HORN[1] + 0.01); ctx.lineTo(pa[0], pa[1]); ctx.stroke();
            for (k = 0; k < have; k++) {
              slotPos(k, phi, pa);
              var lt = 0.8 + 0.2 * Math.sin(t * 0.006 + k * 2) + 0.35 * bump(prog(t, [0.86, 0.95]));
              ctx.globalCompositeOperation = 'lighter';
              glowDot(spr, pa[0], pa[1], SLOT_R[k] * 3.6, 0.55 * lt);
              ctx.globalCompositeOperation = 'source-over';
              drawCatch(0, pa[0], pa[1], SLOT_R[k], -phi + 0.1 * Math.sin(t * 0.004 + k), 0, 2, 0);
            }
          }
        }
        drawFeet();
        buildRod(rp[0], rp[1]);
        var spin = t * (tugW > 0 ? 0.035 : 0.003);
        drawRod(spin);
        drawScarf(t, 0.6 * se);
        // what is in the bear's arms
        var held = -1;
        if (t >= L1 && (!T.toChain || t < ms(T.toChain[0]))) held = 0;
        if (t >= L2) held = 1;
        if (held >= 0) {
          var lt2 = held ? tH2 : tH1, hp = bodyPt(HUG_B[0], HUG_B[1], pc);
          var hs = 1 + 0.12 * Math.exp(-6 * lt2) * Math.sin(TAU * 2.4 * lt2);
          drawCatch(held, hp[0], hp[1] + 0.005, 0.26 * hs, 0.06 * Math.sin(t * 0.004), 0, 2, 0.5 + 0.15 * Math.sin(t * 0.006));
        }
        // paws: on the rod grip → open wide → hug (→ super: toss the star up, back to the rod …)
        rodAt(0.05, pa); rodAt(0.165, pb);
        gL[0] = pa[0] - 0.01; gL[1] = pa[1] + 0.01; gR[0] = pb[0]; gR[1] = pb[1];
        var opL = bodyPt(-0.36, -0.58), opR = bodyPt(0.38, -0.6), hgL = bodyPt(-0.24, -0.15), hgR = bodyPt(0.3, -0.18);
        var pL = gL.slice(), pR = gR.slice();
        function blend(aL, aR, w) { if (w <= 0) return; pL[0] = lerp(pL[0], aL[0], w); pL[1] = lerp(pL[1], aL[1], w); pR[0] = lerp(pR[0], aR[0], w); pR[1] = lerp(pR[1], aR[1], w); }
        blend(opL, opR, easeOut(clamp01((t - (L1 - 280)) / 200)));
        blend(hgL, hgR, easeOutBack(clamp01((t - (L1 - 40)) / 180)));
        if (T.release) {
          blend([hgL[0] - 0.05, hgL[1] - 0.2], [hgR[0] + 0.02, hgR[1] - 0.24], easeOut(prog(t, [T.release[0], T.release[1]])));
          blend(gL, gR, easeInOut(prog(t, [T.release[1], T.release[2]])));
          blend(opL, opR, easeOut(clamp01((t - (L2 - 280)) / 200)));
          blend(hgL, hgR, easeOutBack(clamp01((t - (L2 - 40)) / 180)));
        }
        drawArmsPaws(pL, pR);

        // where is everyone? (for the bear's gaze)
        var lineMode, fltX = 0, fltY = 0, fltA = 1;
        tipSceneAt(t, tipS);              // (rebuilds the rod — restore it right after)
        buildRod(rp[0], rp[1]);
        var item = null;                  // catch in flight: {kind,x,y,r,rot}
        if (t < crel) {
          lineMode = 0; fltX = tipS[0] + 0.03 * Math.sin(t * 0.005) + (t > ms(C.w[0]) && t < cw1 ? 0.05 : 0); fltY = tipS[1] + 0.24;
        } else if (t < cc1) {
          lineMode = 1;
        } else if (t < ctb) {
          lineMode = 2; fltX = fxL; fltY = fyL - 0.012 + 0.012 * Math.sin(t * 0.006);
          for (k = 0; k < C.nib.length; k++) fltY += 0.035 * bump((t - ms(C.nib[k])) / 170);
        } else if (t < cte) {
          lineMode = 3; q = (t - ctb) / (cte - ctb); fltX = fxL; fltY = fyL + 0.07 * easeOut(q / 0.15); fltA = 1 - clamp01(q / 0.12);
        } else {
          lineMode = t < crl ? 4 : 5;
        }
        if (t >= cte && t < cf1) {
          q = clamp01((t - cf0) / (cf1 - cf0));
          var sx0 = fxL, sy0 = SURF + 0.04;
          item = { kind: C.kind, x: lerp(sx0, hugS[0], smooth(q)), y: lerp(sy0, hugS[1], q) - ARC * 4 * q * (1 - q),
                   r: 0.26 * (0.5 + 0.5 * easeOut(q / 0.5)), rot: -TAU * easeInOut(clamp01((q - 0.18) / 0.82)) };
        }
        var lookX, lookY;
        bodyPt(0, -0.73, tmp); toScene(tmp[0], tmp[1], XF, pc);
        if (item) { lookX = item.x; lookY = item.y; }
        else if (lineMode === 1) { lookX = fxL; lookY = fyL; }
        else if (lineMode <= 3) { lookX = lineMode === 0 ? pc[0] + 1 : fltX; lookY = lineMode === 0 ? pc[1] + 0.3 : fltY; }
        else { lookX = pc[0] + 0.1; lookY = pc[1] + 0.8; }
        if (T.lookUp && t > ms(T.lookUp[0]) && t < ms(T.lookUp[1])) { lookX = pc[0] - 1; lookY = pc[1] - 0.1; }
        if (T.sail && t > ms(T.sail[0]) + 300 && t > L2 + 600) { lookX = pc[0] + 1; lookY = pc[1] + 0.25; }
        var ldx = lookX - pc[0], ldy = lookY - pc[1];
        var turn = Math.max(-1, Math.min(1, ldx / 0.7)), nod = Math.max(-1, Math.min(1, ldy / 0.9));
        // expression
        var st = { eye: 'open', open: 1, mouth: 'smile', tilt: 0.07 * turn, turn: turn, nod: nod, ear: 0 };
        if (t > ctb && t < ctb + 280) { st.eye = 'wide'; st.mouth = 'o'; }
        else if (t >= ctb + 280 && t < crl) { st.eye = 'squint'; st.mouth = 'effort'; }
        else if (t >= crl && t < cf1) { st.eye = 'wide'; st.mouth = 'open'; }
        if (held >= 0 || (T.toChain && t >= L1 && t < ms(T.toChain[0]) + 200)) {
          var hq = clamp01((t >= L2 ? tH2 : tH1) / 0.25);
          st.eye = 'happy'; st.mouth = 'open'; st.tilt = lerp(st.tilt, 0.15 + 0.04 * Math.sin(t * 0.005), hq); st.turn *= 1 - hq; st.nod = lerp(nod, 0.35, hq);
        }
        if (T.lookUp && t > ms(T.lookUp[0]) + 150 && t < ms(T.lookUp[1]) && held < 0) { st.eye = 'wide'; st.mouth = 'open'; }
        for (k = 0; k < T.blinks.length; k++) { var bq2 = (t - ms(T.blinks[k])) / 180; if (bq2 > 0 && bq2 < 1 && st.eye === 'open') st.open = Math.abs(Math.cos(bq2 * Math.PI)); }
        var ea = (t - ctb) / 1000; if (ea > 0 && ea < 0.6) st.ear = -0.35 * Math.exp(-5 * ea) * Math.sin(ea * TAU * 3);
        if (held >= 0) st.ear += 0.06 * Math.sin(t * 0.008);
        drawHead(st);
        ctx.restore();   // boat

        // cloud foam round the hull
        ctx.drawImage(foamSpr, bx - 1.05, -0.05 + XF[1] * 0.5 + 0.008 * Math.sin(t * 0.004), foamSpr.width / (s * DPR), foamSpr.height / (s * DPR));

        // ── 4. the line, the float, the catch in flight ──
        var lx0 = tipS[0], ly0 = tipS[1], lx1, ly1, cxq, cyq;
        var px0 = 0, py0 = 0;
        var path = function (u, o) { o[0] = lerp(px0, fxL, u); o[1] = lerp(py0, fyL - 0.012, u) - 0.5 * 4 * u * (1 - u); return o; };
        if (t > crel && t < cc1 + 700) {
          // the cast leaves a glittering arc that lingers a moment after the float lands
          tipSceneAt(crel, relTip); buildRod(rp[0], rp[1]);
          px0 = relTip[0]; py0 = relTip[1];
          var qa = clamp01((t - crel) / (cc1 - crel)), fadeA = 1 - clamp01((t - cc1) / 700);
          ctx.globalCompositeOperation = 'lighter';
          for (k = 0; k <= 26; k++) {
            var ua = k / 26;
            if (ua > qa) break;
            path(ua, pc);
            var tw2 = 0.5 + 0.5 * Math.sin(t * 0.022 + k * 1.9);
            ctx.fillStyle = hexA(k % 3 ? '#FFF3C4' : accent, 0.85 * fadeA * (0.35 + 0.65 * tw2));
            sparkPath(ctx, pc[0], pc[1], 0.014 + 0.016 * tw2); ctx.fill();
          }
          ctx.globalCompositeOperation = 'source-over';
        }
        if (lineMode === 1) {
          q = clamp01((t - crel) / (cc1 - crel));
          path(q, pa); fltX = pa[0]; fltY = pa[1];
          path(q * 0.5, pb);
          lx1 = fltX; ly1 = fltY; cxq = 2 * pb[0] - (lx0 + lx1) / 2; cyq = 2 * pb[1] - (ly0 + ly1) / 2 + 0.06;
          // the sparkling arc
          ctx.globalCompositeOperation = 'lighter';
          for (k = 0; k < trail.length; k++) {
            var u = q - k * 0.035;
            if (u < 0) break;
            path(u, pc);
            var ta = (1 - k / trail.length) * (0.6 + 0.4 * Math.sin(t * 0.03 + trail[k].ph));
            glowDot(spr, pc[0], pc[1] + trail[k].j, 0.06, ta * 0.7);
            ctx.fillStyle = hexA(trail[k].col, ta);
            sparkPath(ctx, pc[0], pc[1] + trail[k].j, 0.028 * (1 - k / trail.length * 0.6)); ctx.fill();
          }
          ctx.globalCompositeOperation = 'source-over';
        } else if (lineMode === 4) {
          lx1 = item.x; ly1 = item.y - item.r * 0.95; cxq = (lx0 + lx1) / 2; cyq = (ly0 + ly1) / 2;
          fltX = lerp(lx0, lx1, 0.82); fltY = lerp(ly0, ly1, 0.82);
        } else if (lineMode === 5) {
          // released: the float springs back to dangle under the tip
          var rT = (t - crl) / 1000, qq = C.relF;
          var f0x = lerp(fxL, hugS[0], smooth(qq)), f0y = lerp(SURF + 0.04, hugS[1], qq) - ARC * 4 * qq * (1 - qq) - 0.17;
          var sp = elasticOut(clamp01(rT / 0.7));
          fltX = lerp(f0x, lx0 + 0.02 * Math.sin(t * 0.005), sp); fltY = lerp(f0y, ly0 + 0.24, sp);
          lx1 = fltX; ly1 = fltY; cxq = (lx0 + lx1) / 2 + 0.05 * (1 - sp); cyq = (ly0 + ly1) / 2 + 0.08 * (1 - sp);
        } else {
          lx1 = fltX; ly1 = fltY;
          var sag = lineMode === 2 ? 0.16 : lineMode === 3 ? 0.0 : 0.01;
          cxq = (lx0 + lx1) / 2; cyq = (ly0 + ly1) / 2 + sag;
          if (lineMode === 3) { cxq += 0.01 * Math.sin(t * 0.08); }
        }
        ctx.lineCap = 'round';
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = hexA(accent, 0.28); ctx.lineWidth = 3.5 / s;
        ctx.beginPath(); ctx.moveTo(lx0, ly0); ctx.quadraticCurveTo(cxq, cyq, lx1, ly1); ctx.stroke();
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = 'rgba(255,250,228,.95)'; ctx.lineWidth = 1.3 / s; ctx.stroke();
        // the rod-tip bead
        ctx.globalCompositeOperation = 'lighter';
        glowDot(spr, lx0, ly0, 0.06, 0.8);
        ctx.globalCompositeOperation = 'source-over';
        if (lineMode !== 4 || true) drawFloat(fltX, fltY, 0.048, fltA, lineMode === 1 ? (t - crel) * 0.01 : lineMode === 2 ? 0.15 * Math.sin(t * 0.006) : 0);
        if (item) {
          var ia = clamp01((t - cte) / 90);
          drawCatch(item.kind, item.x, item.y, item.r * (0.5 + 0.5 * ia), item.rot, 0, t < crl ? 1 : 1, 0.75 * ia);
        }
        // super: the baby stars leap out with the first catch and hang themselves on the horn
        if (T.babies) {
          var phi2 = chainPhi(t, XF);
          for (k = 0; k < 2; k++) {
            var b0 = ms(T.C1.te) + 90 * k, b1 = babyArrive(k) + ms(0.11);
            if (t < b0 || t >= b1) continue;
            q = (t - b0) / (b1 - b0);
            slotPos(k, phi2, tmp); toScene(tmp[0], tmp[1], XF, pa);
            var bxp = lerp(fxL + (k ? 0.12 : -0.1), pa[0], smooth(q)), byp = lerp(SURF + 0.03, pa[1], q) - (0.9 + 0.3 * k) * 4 * q * (1 - q);
            ctx.globalCompositeOperation = 'lighter';
            for (var tr = 1; tr <= 4; tr++) {
              var qt = Math.max(0, q - tr * 0.03);
              glowDot(spr, lerp(fxL, pa[0], smooth(qt)), lerp(SURF, pa[1], qt) - (0.9 + 0.3 * k) * 4 * qt * (1 - qt), 0.09, 0.35 * (1 - tr / 5));
            }
            ctx.globalCompositeOperation = 'source-over';
            drawCatch(0, bxp, byp, SLOT_R[k] * (0.4 + 0.6 * easeOut(q * 3)), -TAU * q * (k ? 1 : -1), 0, 1, 0.6);
          }
        }
        // super: the big star floats up to the horn
        if (T.toChain && t >= ms(T.toChain[0]) && t < ms(T.toChain[1])) {
          q = prog(t, T.toChain);
          bodyPt(HUG_B[0], HUG_B[1], tmp); toScene(tmp[0], tmp[1], XF, pa);
          slotPos(2, chainPhi(t, XF), tmp); toScene(tmp[0], tmp[1], XF, pb);
          // slides out to the bear's side first (never across its face), then hops up onto the string
          var tx = lerp(pa[0], pb[0], easeOut(q)), ty = lerp(pa[1], pb[1], q * q) - 0.55 * 4 * q * (1 - q) * clamp01(q * 2.5);
          ctx.globalCompositeOperation = 'lighter';
          for (k = 1; k <= 4; k++) {
            var qk = Math.max(0, q - k * 0.05);
            glowDot(spr, lerp(pa[0], pb[0], easeOut(qk)), lerp(pa[1], pb[1], qk * qk) - 0.55 * 4 * qk * (1 - qk) * clamp01(qk * 2.5), 0.1, 0.4 * (1 - k / 5));
          }
          ctx.globalCompositeOperation = 'source-over';
          drawCatch(0, tx, ty, lerp(0.26, SLOT_R[2], easeInOut(q)), 0.25 * Math.sin(q * Math.PI), 0, 2, 0.6);
        }
        ctx.restore();   // scene

        // ── 5. the near cloud bank ──
        bank(frontL, frontY0, off * 1.45);

        // ── 6. splashes, bursts, hearts, "!" (scene space) ──
        ctx.save(); ctx.translate(Lx.cx, Lx.cy); ctx.scale(s, s);
        var cycs = T.C2 ? [T.C1, T.C2] : [T.C1];
        for (i = 0; i < cycs.length; i++) {
          var Cc = cycs[i];
          splash(Cc.fx, SURF, t - ms(Cc.c[1]), 0, 7);
          splash(Cc.fx, SURF, t - ms(Cc.te), 1, 11);
          bodyPt(0.4, -1.2, tmp); toScene(tmp[0], tmp[1], XF, pa);
          exclaim(pa[0] + 0.05, pa[1], t - ms(Cc.bite));
          bodyPt(HUG_B[0], HUG_B[1], tmp); toScene(tmp[0], tmp[1], XF, pa);
          var Ld = ms(Cc.fl[1]);
          burst(pa[0], pa[1], t - Ld, Cc.kind === 1);
          hearts(pa[0], pa[1], Ld, t);
        }
        if (T.toChain) {
          var phi3 = chainPhi(t, XF);
          for (k = 0; k < 3; k++) {
            var at2 = k < 2 ? babyArrive(k) + ms(0.11) : ms(T.toChain[1]), aq2 = (t - at2) / 500;
            if (aq2 <= 0 || aq2 >= 1) continue;
            slotPos(k, phi3, tmp); toScene(tmp[0], tmp[1], XF, pa);
            ctx.globalCompositeOperation = 'lighter';
            glowDot(spr, pa[0], pa[1], 0.12 + 0.2 * easeOut(aq2), 0.8 * (1 - aq2));
            for (var sk = 0; sk < 6; sk++) {
              var ska = sk / 6 * TAU, skd = 0.08 + 0.14 * easeOut(aq2);
              ctx.fillStyle = hexA(sk % 2 ? accent : '#FFFFFF', 1 - aq2);
              sparkPath(ctx, pa[0] + Math.cos(ska) * skd, pa[1] + Math.sin(ska) * skd, 0.03 * (1 - 0.5 * aq2)); ctx.fill();
            }
            ctx.globalCompositeOperation = 'source-over';
          }
        }
        ctx.restore();

        // ── 7. praise + points ──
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
        back.width = back.height = 0; farL.width = farL.height = 0; midL.width = midL.height = 0;
        frontL.width = frontL.height = 0; moonSpr.width = moonSpr.height = 0;
        spr = sprPink = sprCool = sprGold = puffSpr = null;
        foamSpr.width = foamSpr.height = 0;
      };
    }
  });
})();
