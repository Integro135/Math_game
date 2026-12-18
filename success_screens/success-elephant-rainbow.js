/* success-elephant-rainbow.js — מסך הצלחה: פִּילוֹן וְקֶשֶׁת 🐘🌈
   לילה לאור ירח-סהר ליד בריכת מים בסוואנה, עם קני סוף ופרחי מים. פילונת תינוקת
   חמודה (מבט צד: עור אפור-לילכי רך, אוזניים גדולות ומתנפנפות עם פנים ורוד, עין
   גדולה ונוצצת עם ריסים, סומק, ציצת שיער קטנה על הראש) עומדת על הגדה. היא טובלת
   את החדק במים ושואבת (בועות קטנות, "גלגולי לגימה" עולים בחדק והלחיים מתנפחות),
   מרימה את החדק גבוה-גבוה ומתיזה מזרקה נוצצת: הטיפות תופסות את האור ויוצרות קשת
   בענן בוהקת שנמתחת מהחדק אל הבריכה, עם נצנוצים והשתקפות במים. הפילונת מנפנפת
   באוזניים בשמחה, עוצמת עיניים מחייכות ומרימה רגל קדמית.
   בסופר: אמא-פילה גדולה עומדת בצד השני של הבריכה ומתיזה גם היא — שתי המזרקות
   מצטלבות בהתפרצות של לבבות, מופיעה קשת כפולה (קשת שנייה חיצונית בסדר צבעים
   הפוך), והטיפות הופכות לבועות סבון צפות וללבבות קטנים.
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
  function cub(a, b, c, d, u) { var v = 1 - u; return v * v * v * a + 3 * v * v * u * b + 3 * v * u * u * c + u * u * u * d; }

  // ─── the elephant, in "elephant units" (1 = s px), facing +x, feet on y = 0 ───
  var BABY = { skin: '#C3BCE0', light: '#EAE6F8', shade: '#9289BF', far: '#A098CA', line: '#4A3F6E', earIn: '#FAB3CC', earIn2: '#F28DB3',
               nail: '#FFF6EA', tuft: '#8D82BC', blush: 'rgba(255,118,165,.55)', iris: '#3A2452', mouth: '#7C2D4B', tongue: '#FF8EA9' };
  var MAMA = { skin: '#AFA8D2', light: '#D9D4EE', shade: '#8179AF', far: '#8F87BC', line: '#3F3563', earIn: '#F5A7C2', earIn2: '#E784AA',
               nail: '#FBF0E2', tuft: '#7C72AA', blush: 'rgba(255,118,165,.45)', iris: '#33204A', mouth: '#6E2643', tongue: '#F98AA4' };
  var HP = [0.16, -0.74];                       // head pivot (neck)
  var TB = [0.6, -0.71];                        // trunk root on the face (head frame)
  // trunk poses: control points P1, P2, P3 (body frame); P0 = trunk root
  var TR_REST  = [0.78, -0.58, 0.8, -0.32, 0.94, -0.33];
  var TR_DIP   = [0.8, -0.5, 0.98, -0.22, 1.06, 0.1];
  var TR_LIFT  = [0.84, -0.98, 0.9, -1.36, 0.98, -1.58];
  var TR_MLIFT = [0.86, -0.94, 1.04, -1.22, 1.12, -1.46];
  var TR_MLIFT_V = [0.76, -1.0, 0.78, -1.38, 0.84, -1.62];   // portrait: mama sprays more upward (less room)
  var TIP = [0.98, -1.58];                      // lifted trunk tip — where the rainbow is born
  var RB = ['#FF7B8E', '#FFAA5C', '#FFE26B', '#8FE39F', '#79C6FF', '#8E8CFF', '#D18AFF'];   // outer → inner
  var NT = 30;                                  // trunk samples

  window.SUCCESS.styles.push({
    name: 'elephant-rainbow',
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
      var waterCol = mixHex('#24457E', glow, 0.25);

      // ─── timeline (fractions of dur) ───
      var T = isSuper
        ? { dip: [0.03, 0.11], suck: [0.11, 0.2], gulps: [0.125, 0.155, 0.185], lift: [0.2, 0.25], spray: [0.25, 0.35], jetEnd: 0.6,
            txt: 0.27, ears: 0.35, happyEye: [[0.36, 0.48], [0.66, 0.8]], foot: [[0.37, 0.5], [0.68, 0.84]], blink: [0.09, 0.55, 0.9],
            m: { dip: [0.15, 0.24], suck: [0.24, 0.32], gulps: [0.25, 0.28, 0.305], lift: [0.32, 0.38], spray: [0.38, 0.47], jetEnd: 0.66,
                 ears: 0.47, happyEye: [[0.5, 0.66], [0.8, 0.95]], blink: [0.12, 0.42, 0.74] },
            outer: [0.45, 0.57], bubbles: [0.48, 0.84] }
        : { dip: [0.05, 0.19], suck: [0.19, 0.33], gulps: [0.21, 0.255, 0.3], lift: [0.33, 0.41], spray: [0.41, 0.56], jetEnd: 0.68,
            txt: 0.42, ears: 0.56, happyEye: [[0.57, 0.76]], foot: [[0.62, 0.8]], blink: [0.12, 0.88],
            m: null, outer: null, bubbles: null };
      function ms(f) { return f * dur; }
      function prog(t, r) { return r ? clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)) : 0; }

      // ─── scene geometry in baby units, relative to the baby's feet (horizontal parts filled in by layout) ───
      var G = { X0: -0.9, pc: [0, 0.2], pr: [0, 0.3], E: [0, 0.2], mx: 0, my: -0.12, msc: 1.3, Em: [0, 0.22] };
      var OUT_O = 9;                                // the second arc sits 9 band-widths outside the first
      var TRD = TR_DIP.slice(), TRDm = TR_DIP.slice(), MLIFT = TR_MLIFT;   // dip poses, aimed into the pond by layout()

      // ─── canvas, DPR-aware, re-fitted on resize ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var back = document.createElement('canvas'), front = document.createElement('canvas');
      var moonSpr = document.createElement('canvas');
      var W = 0, H = 0, unit = 1, DPR = 1;
      var Lx = {};
      var ARC = null, MARC = null;                // rainbow path (baby) + mama's jet path

      // a cubic arch from P0 (going up) to P3 whose highest point is exactly apexY, resampled by arc length
      function buildArc(P0, P3, apexY, k1, k2, n) {
        var dx = P3[0] - P0[0], sg = dx >= 0 ? 1 : -1;
        var x1 = P0[0] + k1 * dx, x2 = P3[0] - k2 * dx;
        function minY(Yc) { var m = 1e9; for (var i = 0; i <= 80; i++) { var y = cub(P0[1], Yc, Yc, P3[1], i / 80); if (y < m) m = y; } return m; }
        var lo = apexY - 4 * Math.abs(P0[1] - apexY) - 4 * Math.abs(dx), hi = Math.min(P0[1], P3[1]), Yc = hi, k;
        for (k = 0; k < 40; k++) { Yc = (lo + hi) / 2; if (minY(Yc) < apexY) lo = Yc; else hi = Yc; }
        var M = 240, dX = [], dY = [], L = [0], i;
        for (i = 0; i <= M; i++) { var u = i / M; dX.push(cub(P0[0], x1, x2, P3[0], u)); dY.push(cub(P0[1], Yc, Yc, P3[1], u)); }
        for (i = 1; i <= M; i++) L.push(L[i - 1] + Math.sqrt((dX[i] - dX[i - 1]) * (dX[i] - dX[i - 1]) + (dY[i] - dY[i - 1]) * (dY[i] - dY[i - 1])));
        var A = { n: n, x: new Float64Array(n), y: new Float64Array(n), nx: new Float64Array(n), ny: new Float64Array(n), len: L[M] }, j = 0;
        for (i = 0; i < n; i++) {
          var want = L[M] * i / (n - 1);
          while (j < M - 1 && L[j + 1] < want) j++;
          var f = clamp01((want - L[j]) / ((L[j + 1] - L[j]) || 1));
          A.x[i] = lerp(dX[j], dX[j + 1], f); A.y[i] = lerp(dY[j], dY[j + 1], f);
        }
        for (i = 0; i < n; i++) {
          var a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), tx = A.x[b] - A.x[a], ty = A.y[b] - A.y[a], tl = Math.sqrt(tx * tx + ty * ty) || 1;
          A.nx[i] = sg * ty / tl; A.ny[i] = -sg * tx / tl;          // outward (up at the apex)
        }
        return A;
      }
      function arcAt(A, u, out) {
        var k = clamp01(u) * (A.n - 1), i = Math.min(A.n - 2, Math.floor(k)), f = k - i;
        out[0] = lerp(A.x[i], A.x[i + 1], f); out[1] = lerp(A.y[i], A.y[i + 1], f);
        out[2] = lerp(A.nx[i], A.nx[i + 1], f); out[3] = lerp(A.ny[i], A.ny[i + 1], f);
        return out;
      }

      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        var top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        var port = W < H * 0.9;                                  // portrait: the pond comes forward, the arch grows taller
        G.pc[1] = port ? 0.45 : 0.2; G.pr[1] = port ? 0.42 : 0.3; G.E[1] = port ? 0.5 : 0.2; G.Em[1] = port ? 0.6 : 0.22;
        var extra = isSuper ? 0.44 : 0;                          // room for the outer arc of the double rainbow
        var needA = 0.25 + extra - TIP[1], needB = G.pc[1] + G.pr[1] + 0.03;   // above the feet (minus the arch) / below (the pond)
        var minWU = isSuper ? (port ? 5.6 : 5.05) : port ? 3.95 : 4.2;
        var s = Math.min(W * 0.94 / minWU, (H * 0.975 - top - 6) / (needA + needB + 0.95), H * 0.28);
        // horizontal story, stretched to the room there is (wide arch on the tablet, compact on a phone)
        var X0 = G.X0, X1 = X0 + W * 0.94 / s, XR;
        if (!isSuper) {
          G.E[0] = port ? 2.45 : Math.max(2.7, Math.min(X1 - 0.72, 4.5));
          XR = G.E[0] + (port ? 0.6 : 0.72);
          G.pc[0] = (0.3 + G.E[0] + 0.5) / 2; G.pr[0] = (G.E[0] + 0.5 - 0.3) / 2;
        } else {
          XR = Math.max(4.15, Math.min(X1, 6.1));
          G.mx = XR - 0.86 * G.msc;
          var pr0 = G.mx - 0.28 * G.msc;
          G.pc[0] = (0.3 + pr0) / 2; G.pr[0] = (pr0 - 0.3) / 2;
          G.E[0] = lerp(TIP[0], pr0, port ? 0.45 : 0.6); G.Em[0] = lerp(0.3, pr0, 0.27);
          MLIFT = port ? TR_MLIFT_V : TR_MLIFT;
        }
        // aim both dips just past the pond's far edge
        function backY(x) { var d = (x - G.pc[0]) / G.pr[0]; return G.pc[1] - G.pr[1] * Math.sqrt(Math.max(0, 1 - d * d)); }
        TRD[5] = Math.max(0.1, backY(TR_DIP[4]) + 0.09); TRD[3] = TRD[5] - 0.32;
        if (isSuper) { TRDm[5] = Math.max(0.1, (backY(G.mx - TR_DIP[4] * G.msc) + 0.09 - G.my) / G.msc); TRDm[3] = TRDm[5] - 0.32; }
        var aw = (G.E[0] - TIP[0]) * s;
        var arcH = Math.min(H * 0.975 - top - 6 - (needA + needB) * s, Math.max(0.95 * s, (port ? 1.45 : 0.75) * aw));
        var apexY = top + 6 + (0.25 + extra) * s;
        var gy = apexY + arcH - TIP[1] * s;
        var bx = (W - (XR - X0) * s) / 2 - X0 * s;
        Lx.top = top; Lx.s = s; Lx.bx = bx; Lx.gy = gy; Lx.apexY = apexY;
        Lx.pcx = bx + G.pc[0] * s; Lx.pcy = gy + G.pc[1] * s; Lx.prx = G.pr[0] * s; Lx.pry = G.pr[1] * s;
        Lx.bw = 0.044 * s;                                         // one rainbow band
        Lx.horizon = gy - 0.5 * s;
        ARC = buildArc([bx + TIP[0] * s, gy + TIP[1] * s], [bx + G.E[0] * s, gy + G.E[1] * s], apexY, 0.06, 0.1, 110);
        if (isSuper) {
          var sm = G.msc * s;
          Lx.mx = bx + G.mx * s; Lx.my = gy + G.my * s; Lx.sm = sm;
          MARC = buildArc([Lx.mx - MLIFT[4] * sm, Lx.my + MLIFT[5] * sm], [bx + G.Em[0] * s, gy + G.Em[1] * s],
                          Math.min(Lx.my + MLIFT[5] * sm - 0.15 * s, apexY + 0.3 * s), 0.12, 0.12, 90);
          // where the two fountains cross, and when mama's jet gets there
          var best = 1e9, bi2 = 0, bj = 0;
          for (var ii = 0; ii < ARC.n; ii += 2) for (var jj = 0; jj < MARC.n; jj += 2) {
            var ddx = ARC.x[ii] - MARC.x[jj], ddy = ARC.y[ii] - MARC.y[jj], d2 = ddx * ddx + ddy * ddy;
            if (d2 < best) { best = d2; bi2 = ii; bj = jj; }
          }
          Lx.cross = [ARC.x[bi2], ARC.y[bi2]];
          var uc = bj / (MARC.n - 1), tc = ms(T.m.spray[1]);
          for (var tt = ms(T.m.spray[0]); tt < ms(T.m.spray[1]); tt += 10) if (headU(tt, T.m) >= uc) { tc = tt; break; }
          Lx.crossT = tc;
        }
        // the moon: upper left corner, never inside the text band
        Lx.moonR = Math.max(16, Math.min(W, H) * 0.05);
        if (W > H) { Lx.moonX = Math.max(W * 0.1, Lx.moonR * 2); Lx.moonY = Math.max(H * 0.17, Lx.moonR * 1.6); }
        else { Lx.moonX = W * 0.14 + Lx.moonR; Lx.moonY = top + Lx.moonR * 1.3; }
      }

      function pondPath(c, grow) {
        c.beginPath(); c.ellipse(Lx.pcx, Lx.pcy, Lx.prx + grow, Lx.pry + grow * 0.45, 0, 0, TAU);
      }
      function farY(x) { return Lx.horizon - Lx.s * (0.16 + 0.1 * Math.sin(x / W * 5.1 + 0.8) + 0.05 * Math.sin(x / W * 13.3 + 2.1)); }

      function buildLayers() {
        back.width = front.width = cv.width; back.height = front.height = cv.height;
        var b = back.getContext('2d'), f = front.getContext('2d'), i, x, s = Lx.s;
        b.setTransform(DPR, 0, 0, DPR, 0, 0); f.setTransform(DPR, 0, 0, DPR, 0, 0);
        b.lineCap = f.lineCap = 'round'; b.lineJoin = f.lineJoin = 'round';
        // night sky glow + static stars
        var sg = b.createRadialGradient(W * 0.55, Lx.horizon, 0, W * 0.55, Lx.horizon, Math.max(W, H) * 0.8);
        sg.addColorStop(0, hexA(glow, 0.16)); sg.addColorStop(0.4, hexA(primary, 0.07)); sg.addColorStop(1, hexA(primary, 0));
        b.fillStyle = sg; b.fillRect(0, 0, W, Lx.horizon + 2);
        for (i = 0; i < 90; i++) {
          b.fillStyle = 'rgba(255,255,255,' + rnd(0.12, 0.5).toFixed(2) + ')';
          b.beginPath(); b.arc(Math.random() * W, Math.random() * (Lx.horizon - s * 0.2), rnd(0.4, 1.2), 0, TAU); b.fill();
        }
        // far hills with a baobab and bushes
        var fh = b.createLinearGradient(0, Lx.horizon - s * 0.35, 0, Lx.horizon + s * 0.2);
        fh.addColorStop(0, '#2A2346'); fh.addColorStop(1, '#17132A');
        b.fillStyle = fh; b.beginPath(); b.moveTo(-5, H + 5);
        for (x = -5; x <= W + 10; x += 6) b.lineTo(x, farY(x));
        b.lineTo(W + 10, H + 5); b.closePath(); b.fill();
        b.strokeStyle = hexA(glow, 0.22); b.lineWidth = 1.2; b.beginPath();
        for (x = -5; x <= W + 10; x += 6) { if (x === -5) b.moveTo(x, farY(x)); else b.lineTo(x, farY(x)); }
        b.stroke();
        baobab(b, W * (W > H ? 0.9 : 0.86), farY(W * 0.88) + 3, s * 0.42);
        baobab(b, W * 0.06, farY(W * 0.06) + 3, s * 0.3);
        b.fillStyle = '#1D1833';
        [[0.22, 0.16], [0.29, 0.12], [0.63, 0.14], [0.7, 0.1]].forEach(function (q) {
          var bxx = W * q[0], by = farY(bxx) + 2, r = s * q[1];
          b.beginPath(); b.arc(bxx, by, r, Math.PI, TAU); b.arc(bxx + r * 0.8, by + r * 0.1, r * 0.7, Math.PI, TAU); b.fill();
        });
        // near ground: a soft dark meadow
        var ng = b.createLinearGradient(0, Lx.horizon, 0, H);
        ng.addColorStop(0, '#2A2C45'); ng.addColorStop(0.3, '#1F2338'); ng.addColorStop(1, '#0E1020');
        b.fillStyle = ng; b.beginPath(); b.moveTo(-5, H + 5);
        for (x = -5; x <= W + 10; x += 8) b.lineTo(x, Lx.horizon + Math.sin(x / W * 6 + 1) * s * 0.03);
        b.lineTo(W + 10, H + 5); b.closePath(); b.fill();
        b.strokeStyle = 'rgba(200,210,255,.18)'; b.lineWidth = 1.4; b.beginPath();
        for (x = -5; x <= W + 10; x += 8) { var hy = Lx.horizon + Math.sin(x / W * 6 + 1) * s * 0.03; if (x === -5) b.moveTo(x, hy); else b.lineTo(x, hy); }
        b.stroke();
        // the waterhole: muddy rim, water, moonlit far edge, shaded near edge
        b.fillStyle = '#3A3354'; pondPath(b, s * 0.09); b.fill();
        b.fillStyle = '#4A4268'; pondPath(b, s * 0.045); b.fill();
        var wg = b.createLinearGradient(0, Lx.pcy - Lx.pry, 0, Lx.pcy + Lx.pry);
        wg.addColorStop(0, mixHex(waterCol, '#9FC3FF', 0.35)); wg.addColorStop(0.35, waterCol); wg.addColorStop(1, mixHex(waterCol, '#0A1430', 0.55));
        b.fillStyle = wg; pondPath(b, 0); b.fill();
        b.save(); pondPath(b, 0); b.clip();
        b.strokeStyle = 'rgba(5,10,30,.35)'; b.lineWidth = s * 0.07;
        b.beginPath(); b.ellipse(Lx.pcx, Lx.pcy - s * 0.03, Lx.prx, Lx.pry, 0, 0.15, Math.PI - 0.15); b.stroke();
        b.restore();
        b.strokeStyle = 'rgba(225,235,255,.45)'; b.lineWidth = 1.3 * unit + 0.6;
        b.beginPath(); b.ellipse(Lx.pcx, Lx.pcy, Lx.prx, Lx.pry, 0, Math.PI + 0.2, TAU - 0.2); b.stroke();
        // lily pads (away from the dip and the splash)
        var pads = isSuper ? [[0.55, 0.55, 0.15], [-0.62, 0.6, 0.12], [0.02, 0.75, 0.1]] : [[0.2, 0.62, 0.15], [-0.35, 0.68, 0.11], [0.75, -0.3, 0.1]];
        pads.forEach(function (p, k) {
          var px = Lx.pcx + p[0] * Lx.prx, py = Lx.pcy + p[1] * Lx.pry, r = p[2] * s;
          b.fillStyle = '#245B4A'; b.beginPath(); b.ellipse(px, py, r, r * 0.38, 0, 0.35, TAU - 0.05); b.lineTo(px, py); b.closePath(); b.fill();
          b.fillStyle = '#3C8A69'; b.beginPath(); b.ellipse(px, py - r * 0.04, r * 0.92, r * 0.33, 0, 0.4, TAU - 0.1); b.lineTo(px, py - r * 0.04); b.closePath(); b.fill();
          b.strokeStyle = 'rgba(150,230,190,.35)'; b.lineWidth = 1; b.beginPath(); b.moveTo(px, py - r * 0.04); b.lineTo(px - r * 0.6, py - r * 0.2); b.moveTo(px, py - r * 0.04); b.lineTo(px - r * 0.5, py + r * 0.15); b.stroke();
          if (k === 0) {         // a little pink water-lily
            var fx = px - r * 0.25, fy = py - r * 0.12;
            [[-1.0, '#F7A1C4'], [1.0, '#F7A1C4'], [-0.45, '#FFC6DD'], [0.45, '#FFC6DD'], [0, '#FFE1EE']].forEach(function (q) {
              b.save(); b.translate(fx, fy); b.rotate(q[0] * 0.75);
              b.fillStyle = q[1]; b.beginPath(); b.moveTo(0, 0); b.quadraticCurveTo(r * 0.2, -r * 0.3, 0, -r * 0.55); b.quadraticCurveTo(-r * 0.2, -r * 0.3, 0, 0); b.fill();
              b.restore();
            });
            b.fillStyle = '#FFE38A'; b.beginPath(); b.arc(fx, fy - r * 0.08, r * 0.08, 0, TAU); b.fill();
          }
        });
        // ground grass tufts (back)
        for (i = 0; i < 18; i++) {
          var tx = (i + Math.random() * 0.8) / 18 * W, ty = Lx.horizon + s * rnd(0.1, 0.35);
          var dxp = (tx - Lx.pcx) / (Lx.prx + s * 0.2), dyp = (ty - Lx.pcy) / (Lx.pry + s * 0.2);
          if (dxp * dxp + dyp * dyp < 1) continue;
          if (Math.abs(tx - Lx.bx) < s * 0.8 && ty > Lx.gy - s * 0.2) continue;
          tuftAt(b, tx, ty, s * rnd(0.07, 0.12), '#2F3A45', 'rgba(190,220,255,.25)');
        }
        // front layer: foreground grass across the bottom
        for (i = 0; i < 30; i++) {
          var fx2 = (i + Math.random() * 0.9) / 30 * W, fy2 = Math.min(H + 4, Lx.pcy + Lx.pry + s * rnd(0.2, 0.9));
          tuftAt(f, fx2, fy2, s * rnd(0.12, 0.2), '#202A36', 'rgba(190,220,255,.22)');
        }
      }
      function tuftAt(c, x, y, h, col, tip) {
        for (var k = -2; k <= 2; k++) {
          var lean = k * 0.32 + rnd(-0.1, 0.1), hh = h * (1 - Math.abs(k) * 0.18);
          c.strokeStyle = col; c.lineWidth = Math.max(1, h * 0.12);
          c.beginPath(); c.moveTo(x + k * h * 0.08, y);
          c.quadraticCurveTo(x + k * h * 0.12 + lean * h * 0.3, y - hh * 0.6, x + k * h * 0.1 + lean * h * 0.8, y - hh); c.stroke();
          c.strokeStyle = tip; c.lineWidth = Math.max(0.6, h * 0.05);
          c.beginPath(); c.moveTo(x + k * h * 0.1 + lean * h * 0.55, y - hh * 0.72); c.lineTo(x + k * h * 0.1 + lean * h * 0.8, y - hh); c.stroke();
        }
      }
      function baobab(c, x, y, u) {
        c.fillStyle = '#1B1730';
        c.beginPath(); c.moveTo(x - u * 0.28, y);
        c.bezierCurveTo(x - u * 0.24, y - u * 0.5, x - u * 0.2, y - u * 0.9, x - u * 0.16, y - u * 1.1);
        c.lineTo(x + u * 0.16, y - u * 1.1);
        c.bezierCurveTo(x + u * 0.2, y - u * 0.9, x + u * 0.24, y - u * 0.5, x + u * 0.28, y); c.closePath(); c.fill();
        c.strokeStyle = '#1B1730'; c.lineCap = 'round';
        [[-0.55, -1.45, 0.07], [-0.2, -1.6, 0.06], [0.2, -1.58, 0.06], [0.58, -1.42, 0.07], [-0.4, -1.25, 0.05], [0.4, -1.27, 0.05]].forEach(function (q) {
          c.lineWidth = q[2] * u; c.beginPath(); c.moveTo(x + q[0] * 0.2 * u, y - u * 1.05);
          c.quadraticCurveTo(x + q[0] * 0.6 * u, y + (q[1] + 0.25) * u, x + q[0] * u, y + q[1] * u); c.stroke();
          c.fillStyle = '#1B1730'; c.beginPath(); c.ellipse(x + q[0] * u, y + q[1] * u - 0.04 * u, 0.16 * u, 0.07 * u, 0, 0, TAU); c.fill();
        });
      }

      function buildMoon() {
        var r = Lx.moonR * DPR, S = Math.ceil(r * 6), c0 = S / 2;
        moonSpr.width = moonSpr.height = S;
        var m = moonSpr.getContext('2d');
        var hg = m.createRadialGradient(c0, c0, r * 0.6, c0, c0, c0);
        hg.addColorStop(0, 'rgba(255,246,215,.30)'); hg.addColorStop(0.4, 'rgba(255,240,205,.1)'); hg.addColorStop(1, 'rgba(255,240,205,0)');
        m.fillStyle = hg; m.fillRect(0, 0, S, S);
        // crescent: a disc with an offset disc punched out (on its own canvas so the halo survives)
        var cc = document.createElement('canvas'); cc.width = cc.height = S;
        var k = cc.getContext('2d');
        var dg = k.createRadialGradient(c0 - r * 0.4, c0 - r * 0.2, r * 0.1, c0, c0, r);
        dg.addColorStop(0, '#FFFDF0'); dg.addColorStop(0.6, '#FFF2C8'); dg.addColorStop(1, '#F4D98E');
        k.fillStyle = dg; k.beginPath(); k.arc(c0, c0, r, 0, TAU); k.fill();
        k.globalCompositeOperation = 'destination-out';
        k.beginPath(); k.arc(c0 + r * 0.48, c0 - r * 0.22, r * 0.86, 0, TAU); k.fill();
        m.drawImage(cc, 0, 0);
        cc.width = cc.height = 0;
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
        buildMoon();
      }
      fit();
      window.addEventListener('resize', fit);

      // sprites (off-DOM)
      function mkGlow(c0, c1, c2) {
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, c0); gr.addColorStop(0.22, c1); gr.addColorStop(0.55, c2); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
      }
      var sprCool = mkGlow('rgba(255,255,255,1)', 'rgba(215,240,255,.75)', hexA(glow, 0.22));
      var sprWarm = mkGlow('rgba(255,255,236,1)', 'rgba(255,236,170,.8)', 'rgba(255,210,120,.22)');
      var sprPink = mkGlow('rgba(255,250,252,1)', hexA(heartHi, 0.8), hexA(heartCol, 0.25));
      var bubble = null;
      if (isSuper) {
        bubble = document.createElement('canvas'); bubble.width = bubble.height = 96;
        var bb = bubble.getContext('2d'), bg = bb.createRadialGradient(48, 48, 20, 48, 48, 46);
        bg.addColorStop(0, 'rgba(255,255,255,0.02)'); bg.addColorStop(0.75, 'rgba(210,235,255,0.12)'); bg.addColorStop(0.93, 'rgba(255,255,255,0.45)'); bg.addColorStop(1, 'rgba(255,255,255,0)');
        bb.fillStyle = bg; bb.beginPath(); bb.arc(48, 48, 46, 0, TAU); bb.fill();
        bb.lineWidth = 3;
        [['rgba(255,140,200,.75)', 0.2, 1.4], ['rgba(140,220,255,.75)', 1.5, 2.9], ['rgba(255,230,120,.6)', 3.0, 3.9], ['rgba(170,140,255,.65)', 4.0, 5.6]].forEach(function (q) {
          bb.strokeStyle = q[0]; bb.beginPath(); bb.arc(48, 48, 42, q[1], q[2]); bb.stroke();
        });
        bb.strokeStyle = 'rgba(255,255,255,.9)'; bb.lineWidth = 4; bb.lineCap = 'round';
        bb.beginPath(); bb.arc(48, 48, 32, Math.PI * 1.1, Math.PI * 1.45); bb.stroke();
        bb.fillStyle = 'rgba(255,255,255,.95)'; bb.beginPath(); bb.arc(66, 66, 4, 0, TAU); bb.fill();
      }

      // ─── particles ───
      var twk = [];
      for (var ti = 0; ti < 26; ti++)
        twk.push({ x: Math.random(), y: Math.pow(Math.random(), 1.2), tw: rnd(0, TAU), rate: rnd(2, 5), size: rnd(0.8, 1.6),
                   col: ti % 3 === 0 ? glow : ti % 4 === 0 ? accent : '#FFFFFF' });
      function mkDrops(n, t0, t1) {
        var a = [];
        for (var i = 0; i < n; i++)
          a.push({ ts: lerp(t0, t1, i / n) + rnd(0, 20), fu: Math.sqrt(Math.random()), off: rnd(-1, 1), vt: rnd(-0.1, 0.25), vn: rnd(-0.15, 0.4),
                   life: rnd(500, 900), r: rnd(0.014, 0.03), band: Math.floor(Math.random() * 7), white: Math.random() < 0.35 });
        return a;
      }
      var drops = mkDrops(isSuper ? 130 : 120, ms(T.spray[0]), ms(T.jetEnd));
      var mDrops = isSuper ? mkDrops(90, ms(T.m.spray[0]), ms(T.m.jetEnd)) : [];
      var sparks = [];
      for (var sk = 0; sk < 16; sk++) sparks.push({ u: 0.06 + 0.9 * (sk + Math.random() * 0.6) / 16, off: rnd(-1.3, 1.3), tw: rnd(0, TAU), rate: rnd(3, 6), big: sk % 4 === 0 });
      var floats = [];                       // super: droplets that turn into bubbles and hearts
      if (isSuper) for (var bi = 0; bi < 40; bi++) {
        var isH = bi % 5 === 1 || bi % 5 === 3;
        floats.push({ arc: bi % 3 === 2 ? 1 : 0, u: rnd(0.14, 0.94), ts: lerp(ms(T.bubbles[0]), ms(T.bubbles[1]), bi / 40) + rnd(0, 80), heart: isH,
                      r: isH ? rnd(0.085, 0.12) : rnd(0.09, 0.17), dx: rnd(-0.3, 0.3), rise: rnd(0.4, 0.75), ph: rnd(0, TAU), life: rnd(1400, 2000),
                      col: [heartCol, '#FF8FC0', '#FFB3D4', heartHi][bi % 4] });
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

      // ── the rainbow: 7 tapered band strips along an arc (indices i0..i1, fractional) ──
      var PA = [0, 0, 0, 0];
      function bandWidthAt(u) { return 0.22 + 0.78 * smooth(u / 0.2); }
      function strip(A, i0, i1, oIn, oOut, scaleFn, mirrorY, squash) {
        var a = Math.max(0, i0), b = Math.min(A.n - 1, i1), i, w, x, y;
        if (b - a < 0.01) return false;
        var ia = Math.floor(a), ib = Math.ceil(b);
        ctx.beginPath();
        for (i = ia; i <= ib; i++) {
          var u = i === ia ? a : i === ib ? b : i;
          arcAt(A, u / (A.n - 1), PA); w = scaleFn(u / (A.n - 1));
          x = PA[0] + PA[2] * oOut * w; y = PA[1] + PA[3] * oOut * w;
          if (mirrorY) y = mirrorY + (mirrorY - y) * squash;
          if (i === ia) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        for (i = ib; i >= ia; i--) {
          var u2 = i === ia ? a : i === ib ? b : i;
          arcAt(A, u2 / (A.n - 1), PA); w = scaleFn(u2 / (A.n - 1));
          x = PA[0] + PA[2] * oIn * w; y = PA[1] + PA[3] * oIn * w;
          if (mirrorY) y = mirrorY + (mirrorY - y) * squash;
          ctx.lineTo(x, y);
        }
        ctx.closePath();
        return true;
      }
      // whole rainbow between i0 and i1. base offset o0 shifts it outward (the second arc); rev = reversed colours
      function rainbow(A, i0, i1, alpha, o0, rev, mirrorY, squash, wfn) {
        if (alpha <= 0) return;
        var bw = Lx.bw, k;
        wfn = wfn || bandWidthAt;
        // soft halo
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = alpha * 0.14;
        ctx.fillStyle = '#E8E0FF';
        if (strip(A, i0, i1, o0 - 3.5 * bw - 0.09 * Lx.s, o0 + 3.5 * bw + 0.09 * Lx.s, wfn, mirrorY, squash)) ctx.fill();
        ctx.globalAlpha = alpha * 0.16;
        if (strip(A, i0, i1, o0 - 3.5 * bw - 0.035 * Lx.s, o0 + 3.5 * bw + 0.035 * Lx.s, wfn, mirrorY, squash)) ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
        for (k = 0; k < 7; k++) {
          var c = RB[rev ? 6 - k : k], oc = o0 + (3 - k) * bw;
          ctx.globalAlpha = alpha * 0.9;
          ctx.fillStyle = c;
          if (strip(A, i0, i1, oc - bw * 0.5 - 0.4, oc + bw * 0.5 + 0.4, wfn, mirrorY, squash)) ctx.fill();
        }
        // glossy highlight along the outer edge + a soft sheen down the middle
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = alpha * 0.45; ctx.fillStyle = '#FFFFFF';
        if (strip(A, i0, i1, o0 + 2.95 * bw, o0 + 3.35 * bw, wfn, mirrorY, squash)) ctx.fill();
        ctx.globalAlpha = alpha * 0.2;
        if (strip(A, i0, i1, o0 + 0.2 * bw, o0 + 0.9 * bw, wfn, mirrorY, squash)) ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
      }
      // a rainbow that fades in behind a moving head (front at fraction u) and can lift off its start (u0)
      function rainbowUpTo(A, u0, u, alpha, o0, rev, mirrorY, squash, wfn) {
        var n1 = A.n - 1, i0 = u0 * n1, i1 = u * n1, fadeN = 0.09 * n1;
        if (i1 - i0 <= 0.01) return;
        var solidEnd = i1 - fadeN;
        if (solidEnd > i0 + 0.01) rainbow(A, i0 + (u0 > 0 ? fadeN * 0.6 : 0), solidEnd, alpha, o0, rev, mirrorY, squash, wfn);
        for (var k = 0; k < 4; k++) {
          var a0 = Math.max(i0, solidEnd + fadeN * k / 4), a1 = Math.max(i0, solidEnd + fadeN * (k + 1) / 4);
          if (a1 - a0 > 0.01) rainbow(A, a0, a1 + 0.3, alpha * (1 - (k + 0.5) / 4), o0, rev, mirrorY, squash, wfn);
        }
        if (u0 > 0) for (var j = 0; j < 3; j++) {
          var b0 = i0 + fadeN * 0.2 * j, b1 = i0 + fadeN * 0.2 * (j + 1);
          if (b1 < solidEnd) rainbow(A, b0, b1 + 0.3, alpha * (j + 0.5) / 3, o0, rev, mirrorY, squash, wfn);
        }
      }

      // ── the water jet: a bright tapered core along the arc up to its head ──
      function jetW(q) { return 1 - 0.35 * q; }
      function jet(A, u, a, wide, t) {
        if (a <= 0 || u <= 0) return;
        var n1 = A.n - 1, s = Lx.s, k;
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.16 * a; ctx.fillStyle = hexA(glow, 1);
        if (strip(A, 0, u * n1, -0.1 * s * wide, 0.1 * s * wide, jetW, 0, 1)) ctx.fill();
        ctx.globalAlpha = 0.32 * a; ctx.fillStyle = mixHex(glow, '#FFFFFF', 0.4);
        if (strip(A, 0, u * n1, -0.045 * s * wide, 0.045 * s * wide, jetW, 0, 1)) ctx.fill();
        ctx.globalAlpha = 0.9 * a; ctx.fillStyle = '#F2FBFF';
        if (strip(A, 0, u * n1, -0.016 * s * wide, 0.016 * s * wide, jetW, 0, 1)) ctx.fill();
        ctx.globalAlpha = 1;
        // beads of water racing along the stream
        if (t !== undefined) {
          for (k = 0; k < 16; k++) {
            var bu = ((t * 0.0011 + k / 16) % 1) * u;
            arcAt(A, bu, PA);
            var wob = Math.sin(t * 0.02 + k * 2.1) * 0.03 * s * wide;
            var bx2 = PA[0] + PA[2] * wob, by2 = PA[1] + PA[3] * wob;
            glowDot(sprCool, bx2, by2, s * 0.07 * wide, 0.55 * a);
            ctx.fillStyle = hexA('#FFFFFF', 0.9 * a); ctx.beginPath(); ctx.arc(bx2, by2, s * 0.018 * wide, 0, TAU); ctx.fill();
          }
        }
        arcAt(A, u, PA);
        glowDot(sprCool, PA[0], PA[1], s * 0.24 * wide, 0.9 * a);
        ctx.globalCompositeOperation = 'source-over';
      }
      function dropletsDraw(list, A, t, uOf, mode) {
        var s = Lx.s, g = 2.4 * s / 1e6, i;
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < list.length; i++) {
          var D = list[i], age = t - D.ts;
          if (age < 0 || age > D.life) continue;
          var uh = uOf(D.ts);
          if (uh <= 0) continue;
          arcAt(A, uh * D.fu, PA);
          var off = D.off * 3.5 * Lx.bw * bandWidthAt(uh * D.fu) * mode;
          var x = PA[0] + PA[2] * off + (PA[2] * D.vn + PA[3] * D.vt) * s * age / 1000;
          var y = PA[1] + PA[3] * off + (PA[3] * D.vn - PA[2] * D.vt) * s * age / 1000 + g * age * age;
          if (y > Lx.pcy + Lx.pry) continue;
          var q = age / D.life, al = (1 - q) * (q < 0.1 ? q * 10 : 1);
          var col = D.white || !mode ? '#EAF8FF' : RB[D.band];
          glowDot(sprCool, x, y, D.r * s * 3.2, 0.35 * al);
          ctx.globalAlpha = al; ctx.fillStyle = col;
          ctx.beginPath(); ctx.arc(x, y, D.r * s * (1 - 0.3 * q), 0, TAU); ctx.fill();
          ctx.globalAlpha = 1;
        }
        ctx.globalCompositeOperation = 'source-over';
      }

      // ── the elephant ──
      var TX = new Float64Array(NT), TY = new Float64Array(NT), TW = new Float64Array(NT), TNX = new Float64Array(NT), TNY = new Float64Array(NT);
      var cHc = 1, cHs = 0;
      function HX(x, y) { var dx = x - HP[0], dy = y - HP[1]; return [HP[0] + dx * cHc - dy * cHs, HP[1] + dx * cHs + dy * cHc]; }
      function buildTrunk(st) {
        var P0 = HX(TB[0], TB[1]), p = st.trunk, i;
        for (i = 0; i < NT; i++) {
          var u = i / (NT - 1);
          TX[i] = cub(P0[0], p[0], p[2], p[4], u); TY[i] = cub(P0[1], p[1], p[3], p[5], u);
          var w = lerp(0.15, 0.084, Math.pow(u, 0.8)) * (1 + 0.16 * smooth((u - 0.88) / 0.12));
          for (var g = 0; g < st.gulps.length; g++) { var d = (u - st.gulps[g]) / 0.09; w *= 1 + 0.32 * Math.exp(-d * d); }
          TW[i] = w;
        }
        for (i = 0; i < NT; i++) {
          var a = Math.max(0, i - 1), b = Math.min(NT - 1, i + 1), tx = TX[b] - TX[a], ty = TY[b] - TY[a], tl = Math.sqrt(tx * tx + ty * ty) || 1;
          TNX[i] = -ty / tl; TNY[i] = tx / tl;
        }
      }
      function trunkPath() {
        var i, area = 0, pts = [];
        for (i = 0; i < NT; i++) pts.push([TX[i] + TNX[i] * TW[i], TY[i] + TNY[i] * TW[i]]);
        var e = NT - 1, ang = Math.atan2(TNY[e], TNX[e]);
        for (i = 1; i < 8; i++) { var a = ang - Math.PI * i / 8; pts.push([TX[e] + Math.cos(a) * TW[e], TY[e] + Math.sin(a) * TW[e]]); }
        for (i = NT - 1; i >= 0; i--) pts.push([TX[i] - TNX[i] * TW[i], TY[i] - TNY[i] * TW[i]]);
        for (i = 0; i < pts.length; i++) { var q = pts[(i + 1) % pts.length]; area += pts[i][0] * q[1] - q[0] * pts[i][1]; }
        if (area < 0) pts.reverse();                       // same winding as arc()/ellipse(), so the union clips cleanly
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.closePath();
      }
      function legPath(x, lift, fwd, top) {
        var y0 = -lift, xx = x + fwd;
        ctx.moveTo(x - 0.098, top);
        ctx.lineTo(x + 0.098, top);
        ctx.lineTo(xx + 0.104, y0 - 0.05);
        ctx.quadraticCurveTo(xx + 0.108, y0, xx + 0.06, y0);
        ctx.lineTo(xx - 0.06, y0);
        ctx.quadraticCurveTo(xx - 0.108, y0, xx - 0.104, y0 - 0.05);
        ctx.closePath();
      }
      function earPath(sq) {
        // big floppy ear hanging behind the eye; sq squashes it toward the hinge (a flap)
        ctx.save(); ctx.translate(0.15, -0.86); ctx.scale(1 - 0.42 * sq, 1 + 0.04 * sq); ctx.rotate(-0.12 * sq); ctx.translate(-0.15, 0.86);
        ctx.beginPath();
        ctx.moveTo(0.17, -1.05);
        ctx.bezierCurveTo(0.03, -1.24, -0.3, -1.2, -0.36, -0.93);
        ctx.bezierCurveTo(-0.41, -0.66, -0.22, -0.44, -0.03, -0.49);
        ctx.bezierCurveTo(0.08, -0.52, 0.13, -0.6, 0.13, -0.69);
        ctx.bezierCurveTo(0.12, -0.82, 0.21, -0.93, 0.17, -1.05);
        ctx.closePath();
      }
      function earInnerPath() {
        ctx.beginPath();
        ctx.moveTo(0.1, -1.0);
        ctx.bezierCurveTo(0.0, -1.13, -0.24, -1.1, -0.28, -0.91);
        ctx.bezierCurveTo(-0.31, -0.7, -0.17, -0.55, -0.04, -0.58);
        ctx.bezierCurveTo(0.04, -0.6, 0.07, -0.66, 0.07, -0.72);
        ctx.bezierCurveTo(0.06, -0.83, 0.13, -0.9, 0.1, -1.0);
        ctx.closePath();
      }
      function eyeDraw(st, C, big) {
        var ex = 0.45, ey = -0.95, rx = 0.08 * big, ry = 0.104 * big, i, lash = C.line;
        ctx.lineCap = 'round';
        if (st.happy) {
          ctx.strokeStyle = lash; ctx.lineWidth = 0.03;
          ctx.beginPath(); ctx.arc(ex, ey + 0.035, 0.064, Math.PI + 0.3, TAU - 0.3); ctx.stroke();
          ctx.lineWidth = 0.018;
          for (i = 0; i < 2; i++) {
            var ha = Math.PI + 0.4 + i * 0.32, hx = ex + Math.cos(ha) * 0.064, hy = ey + 0.035 + Math.sin(ha) * 0.064;
            ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + Math.cos(ha - 0.4) * 0.048, hy + Math.sin(ha - 0.4) * 0.048); ctx.stroke();
          }
          return;
        }
        if (st.squeeze > 0.5) {
          ctx.strokeStyle = lash; ctx.lineWidth = 0.03;
          ctx.beginPath(); ctx.moveTo(ex - 0.05, ey - 0.055); ctx.lineTo(ex + 0.04, ey - 0.005); ctx.lineTo(ex - 0.05, ey + 0.045); ctx.stroke();
          return;
        }
        var o = Math.max(0.06, Math.min(1, st.open));
        if (o < 0.2) {
          ctx.strokeStyle = lash; ctx.lineWidth = 0.028;
          ctx.beginPath(); ctx.arc(ex, ey - 0.02, 0.064, 0.35, Math.PI - 0.35); ctx.stroke();
          return;
        }
        var cy = ey + ry * (1 - o) * 0.55, ryo = ry * o;
        ctx.save();
        ctx.beginPath(); ctx.ellipse(ex, cy, rx, ryo, 0, 0, TAU); ctx.clip();
        var ix = ex + st.lx * 0.014, iy = ey + st.ly * 0.018;
        var ig = ctx.createRadialGradient(ix - 0.02, iy - 0.03, 0.005, ix, iy + 0.01, ry * 1.1);
        ig.addColorStop(0, mixHex(C.iris, '#B79BE0', 0.55)); ig.addColorStop(0.5, C.iris); ig.addColorStop(1, '#120A1C');
        ctx.fillStyle = ig; ctx.fillRect(ex - rx - 0.05, cy - ryo - 0.05, rx * 2 + 0.1, ryo * 2 + 0.1);
        ctx.fillStyle = hexA('#D8C6FF', 0.35); ctx.beginPath(); ctx.ellipse(ix, iy + ry * 0.5, rx * 0.6, ry * 0.32, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.ellipse(ix - rx * 0.28, iy - ry * 0.36, rx * 0.36, ry * 0.3, -0.3, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(ix + rx * 0.35, iy + ry * 0.34, rx * 0.15, 0, TAU); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = lash; ctx.lineWidth = 0.022;
        ctx.beginPath(); ctx.ellipse(ex, cy, rx, ryo, 0, Math.PI * 1.0, Math.PI * 2.0); ctx.stroke();
        // lashes sweep back toward the ear
        ctx.lineWidth = 0.018;
        for (i = 0; i < 3; i++) {
          var la = Math.PI + 0.28 + i * 0.34, lx = ex + Math.cos(la) * rx, ly = cy + Math.sin(la) * ryo;
          var da = la - 0.5, len = (0.07 - i * 0.012) * big;
          ctx.beginPath(); ctx.moveTo(lx, ly);
          ctx.quadraticCurveTo(lx + Math.cos(da) * len * 0.6, ly + Math.sin(da) * len * 0.6, lx + Math.cos(da - 0.4) * len, ly + Math.sin(da - 0.4) * len);
          ctx.stroke();
        }
      }
      // st: trunk[6], head, puff, gulps[], ear, open, squeeze, happy, lx, ly, smile, foot, rock, tail, flower, shadow, mouthO
      function drawEle(ox, oy, sc, dir, st, C) {
        var i;
        cHc = Math.cos(st.head); cHs = Math.sin(st.head);
        buildTrunk(st);
        ctx.save();
        ctx.translate(ox, oy); ctx.scale(dir * sc, sc);
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        if (st.shadow) {
          ctx.fillStyle = 'rgba(0,0,0,.32)';
          ctx.beginPath(); ctx.ellipse(-0.14, 0.01, 0.62, 0.06, 0, 0, TAU); ctx.fill();
        }
        // rock back over the hind feet when a front foot lifts
        ctx.translate(-0.46, 0); ctx.rotate(-st.rock); ctx.translate(0.46, 0);
        // far legs
        ctx.beginPath(); legPath(0.24, 0, 0, -0.42); legPath(-0.3, 0, 0, -0.42);
        ctx.lineWidth = 0.052; ctx.strokeStyle = C.line; ctx.stroke();
        ctx.fillStyle = C.far; ctx.fill();
        ctx.fillStyle = 'rgba(40,30,70,.18)'; ctx.fillRect(-0.45, -0.12, 0.85, 0.12);
        // tail with a little tuft
        var tw = st.tail;
        ctx.strokeStyle = C.line; ctx.lineWidth = 0.06;
        ctx.beginPath(); ctx.moveTo(-0.62, -0.62); ctx.quadraticCurveTo(-0.76 - tw * 0.05, -0.56, -0.74 - tw * 0.1, -0.4); ctx.stroke();
        ctx.strokeStyle = C.skin; ctx.lineWidth = 0.03; ctx.stroke();
        ctx.save(); ctx.translate(-0.74 - tw * 0.1, -0.4); ctx.rotate(0.15 + tw * 0.4);
        ctx.fillStyle = C.tuft; ctx.beginPath(); ctx.moveTo(0, -0.02); ctx.bezierCurveTo(0.05, 0.02, 0.04, 0.08, 0, 0.1); ctx.bezierCurveTo(-0.04, 0.08, -0.05, 0.02, 0, -0.02); ctx.fill();
        ctx.lineWidth = 0.018; ctx.strokeStyle = C.line; ctx.stroke();
        ctx.restore();
        // the one-piece silhouette: outline pass, then fill pass (internal seams vanish)
        var fl = st.foot;
        function pieces(mode) {
          var list = [
            function () { ctx.ellipse(-0.16, -0.56, 0.5, 0.34, 0, 0, TAU); },
            function () { legPath(0.1, fl * 0.17, fl * 0.05, -0.44); },
            function () { legPath(-0.44, 0, 0, -0.44); },
            function () { var c = HX(0.3, -0.89); ctx.moveTo(c[0] + 0.395, c[1]); ctx.arc(c[0], c[1], 0.395, 0, TAU); },
            function () { var c = HX(0.47 + st.puff * 0.02, -0.68 + st.puff * 0.01), r = 0.115 + st.puff * 0.075; ctx.moveTo(c[0] + r, c[1]); ctx.arc(c[0], c[1], r, 0, TAU); },
            function () { trunkPath(); }
          ];
          for (var k = 0; k < list.length; k++) { ctx.beginPath(); list[k](); if (mode) ctx.fill(); else ctx.stroke(); }
        }
        ctx.lineWidth = 0.056; ctx.strokeStyle = C.line; pieces(0);
        var hc = HX(0.24, -1.02);
        var gr = ctx.createRadialGradient(hc[0], hc[1], 0.05, hc[0] - 0.1, hc[1] + 0.3, 1.25);
        gr.addColorStop(0, C.light); gr.addColorStop(0.42, C.skin); gr.addColorStop(1, C.shade);
        ctx.fillStyle = gr; pieces(1);
        // shading inside the silhouette
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(-0.16, -0.56, 0.5, 0.34, 0, 0, TAU);
        legPath(0.1, fl * 0.17, fl * 0.05, -0.44); legPath(-0.44, 0, 0, -0.44);
        ctx.clip();
        ctx.fillStyle = 'rgba(60,45,110,.2)'; ctx.beginPath(); ctx.ellipse(-0.2, -0.24, 0.5, 0.16, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(60,45,110,.16)'; ctx.fillRect(-0.6, -0.1 - fl * 0.17, 0.85, 0.12);
        ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.beginPath(); ctx.ellipse(-0.26, -0.8, 0.22, 0.06, -0.12, 0, TAU); ctx.fill();
        ctx.restore();
        // trunk wrinkles + nostril tip
        ctx.strokeStyle = hexA(C.line, 0.4); ctx.lineWidth = 0.014;
        for (i = 6; i < NT - 3; i += 3) {
          ctx.beginPath();
          ctx.moveTo(TX[i] + TNX[i] * TW[i] * 0.85, TY[i] + TNY[i] * TW[i] * 0.85);
          ctx.quadraticCurveTo(TX[i] + TNX[i] * TW[i] * 0.2 + (TX[i + 1] - TX[i]) * 0.8, TY[i] + TNY[i] * TW[i] * 0.2 + (TY[i + 1] - TY[i]) * 0.8,
                               TX[i] - TNX[i] * TW[i] * 0.1, TY[i] - TNY[i] * TW[i] * 0.1);
          ctx.stroke();
        }
        var e = NT - 1, ta = Math.atan2(TY[e] - TY[e - 2], TX[e] - TX[e - 2]);
        ctx.save(); ctx.translate(TX[e] + Math.cos(ta) * TW[e] * 0.55, TY[e] + Math.sin(ta) * TW[e] * 0.55); ctx.rotate(ta);
        ctx.fillStyle = mixHex(C.shade, C.earIn2, 0.45); ctx.beginPath(); ctx.ellipse(0, 0, TW[e] * 0.3, TW[e] * 0.78, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = hexA(C.line, 0.55); ctx.beginPath(); ctx.ellipse(0.005, -TW[e] * 0.22, 0.012, 0.022, 0, 0, TAU); ctx.ellipse(0.005, TW[e] * 0.22, 0.012, 0.022, 0, 0, TAU); ctx.fill();
        ctx.restore();
        // shine on the trunk's top edge
        ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 0.022; ctx.beginPath();
        for (i = 3; i < NT - 4; i++) { var hx2 = TX[i] - TNX[i] * TW[i] * 0.55, hy2 = TY[i] - TNY[i] * TW[i] * 0.55; if (i === 3) ctx.moveTo(hx2, hy2); else ctx.lineTo(hx2, hy2); }
        ctx.stroke();
        // gulps of water travelling up the trunk glow faintly
        for (i = 0; i < st.gulps.length; i++) {
          var gu = st.gulps[i]; if (gu < 0 || gu > 1) continue;
          var gk = Math.round(gu * (NT - 1));
          ctx.fillStyle = hexA(glow, 0.28); ctx.beginPath(); ctx.arc(TX[gk], TY[gk], TW[gk] * 0.75, 0, TAU); ctx.fill();
        }
        // head details
        ctx.save(); ctx.translate(HP[0], HP[1]); ctx.rotate(st.head); ctx.translate(-HP[0], -HP[1]);
        ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.ellipse(0.25, -1.16, 0.14, 0.05, -0.25, 0, TAU); ctx.fill();
        // cheek blush (bigger when puffed)
        ctx.fillStyle = C.blush; ctx.beginPath(); ctx.ellipse(0.41 + st.puff * 0.03, -0.72, 0.07 + st.puff * 0.025, 0.04 + st.puff * 0.015, 0.1, 0, TAU); ctx.fill();
        if (st.puff > 0.05) { ctx.fillStyle = 'rgba(255,255,255,' + (0.35 * st.puff).toFixed(3) + ')'; ctx.beginPath(); ctx.ellipse(0.5, -0.76, 0.04, 0.022, -0.4, 0, TAU); ctx.fill(); }
        // mouth under the trunk root
        if (st.smile > 0.5) {
          var d = (st.smile - 0.5) / 0.5;
          ctx.beginPath(); ctx.moveTo(0.4, -0.58); ctx.quadraticCurveTo(0.47, -0.47 - 0.04 * d, 0.56, -0.56); ctx.quadraticCurveTo(0.48, -0.55, 0.4, -0.58); ctx.closePath();
          ctx.fillStyle = C.mouth; ctx.fill();
          ctx.save(); ctx.clip(); ctx.fillStyle = C.tongue; ctx.beginPath(); ctx.ellipse(0.47, -0.48 - 0.03 * d, 0.05, 0.035, 0, 0, TAU); ctx.fill(); ctx.restore();
          ctx.strokeStyle = C.line; ctx.lineWidth = 0.02; ctx.stroke();
        } else if (st.mouthO > 0) {
          ctx.fillStyle = C.mouth; ctx.beginPath(); ctx.ellipse(0.47, -0.55, 0.025 + 0.01 * st.mouthO, 0.02 + 0.02 * st.mouthO, 0, 0, TAU); ctx.fill();
        } else {
          ctx.strokeStyle = C.line; ctx.lineWidth = 0.02;
          ctx.beginPath(); ctx.moveTo(0.41, -0.575); ctx.quadraticCurveTo(0.46, -0.535, 0.53, -0.565); ctx.stroke();
        }
        // the floppy ear (flaps by squashing toward its hinge)
        earPath(st.ear);
        ctx.fillStyle = C.line; ctx.lineWidth = 0.05; ctx.strokeStyle = C.line; ctx.stroke();
        var eg = ctx.createLinearGradient(-0.3, -1.1, 0.1, -0.5);
        eg.addColorStop(0, C.light); eg.addColorStop(0.5, C.skin); eg.addColorStop(1, C.shade);
        ctx.fillStyle = eg; ctx.fill();
        ctx.save(); ctx.clip();
        earInnerPath();
        var ei = ctx.createRadialGradient(-0.1, -0.85, 0.03, -0.08, -0.8, 0.3);
        ei.addColorStop(0, C.earIn); ei.addColorStop(1, C.earIn2);
        ctx.fillStyle = ei; ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 0.018; ctx.beginPath(); ctx.moveTo(-0.14, -1.06); ctx.quadraticCurveTo(-0.26, -1.0, -0.27, -0.86); ctx.stroke();
        ctx.restore();
        ctx.restore();          // (earPath's own save) → back in the head frame
        if (st.flower) {
          var fx = 0.18, fy = -1.25;
          for (i = 0; i < 5; i++) {
            var pa = i / 5 * TAU - 0.3;
            ctx.fillStyle = '#FF9CC6'; ctx.strokeStyle = '#C24F86'; ctx.lineWidth = 0.014;
            ctx.beginPath(); ctx.ellipse(fx + Math.cos(pa) * 0.05, fy + Math.sin(pa) * 0.05, 0.045, 0.032, pa, 0, TAU); ctx.fill(); ctx.stroke();
          }
          ctx.fillStyle = '#FFE07A'; ctx.beginPath(); ctx.arc(fx, fy, 0.028, 0, TAU); ctx.fill();
        } else {
          // a little tuft of hair
          var tufts = [[0.24, -1.25, 0.17, -1.39, 0.25, -1.45], [0.3, -1.27, 0.3, -1.43, 0.39, -1.46], [0.36, -1.25, 0.45, -1.37, 0.5, -1.33]];
          for (var pass = 0; pass < 2; pass++) {
            ctx.strokeStyle = pass ? C.tuft : C.line; ctx.lineWidth = pass ? 0.03 : 0.06;
            for (i = 0; i < 3; i++) {
              var q = tufts[i], wv = Math.sin(st.t * 0.006 + i) * 0.01;
              ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.quadraticCurveTo(q[2] + wv, q[3], q[4] + wv, q[5]); ctx.stroke();
            }
          }
        }
        eyeDraw(st, C, st.big || 1);
        ctx.restore();
        // toenails on the near feet
        ctx.fillStyle = C.nail; ctx.strokeStyle = hexA(C.line, 0.6); ctx.lineWidth = 0.012;
        [[0.1 + fl * 0.05, fl * 0.17], [-0.44, 0]].forEach(function (f) {
          for (var k = -1; k <= 1; k++) {
            ctx.beginPath(); ctx.ellipse(f[0] + k * 0.058, -f[1] - 0.012, 0.026, 0.026, 0, Math.PI, TAU); ctx.closePath(); ctx.fill(); ctx.stroke();
          }
        });
        ctx.restore();
      }

      // pose of an elephant at time t on its own timeline P
      function trunkBlend(a, b, k, out) { for (var i = 0; i < 6; i++) out[i] = lerp(a[i], b[i], k); return out; }
      var stB = { trunk: [0, 0, 0, 0, 0, 0], gulps: [], t: 0 }, stM = { trunk: [0, 0, 0, 0, 0, 0], gulps: [], t: 0, flower: true, big: 1.05 };
      function blinkAt(t, list) { for (var i = 0; i < list.length; i++) { var q = (t - ms(list[i])) / 180; if (q > 0 && q < 1) return Math.abs(Math.cos(q * Math.PI)); } return 1; }
      function inRanges(t, list) { for (var i = 0; i < list.length; i++) if (t > ms(list[i][0]) && t < ms(list[i][1])) return true; return false; }
      function poseAt(t, P, st, dipPose, liftPose) {
        var qd = prog(t, P.dip), qs = prog(t, P.suck), ql = prog(t, P.lift), i;
        var tr = st.trunk;
        trunkBlend(TR_REST, TR_REST, 0, tr);
        tr[4] += Math.sin(t * 0.003) * 0.02; tr[5] += Math.sin(t * 0.004) * 0.015;
        if (qd > 0) trunkBlend(tr, dipPose, easeInOut(qd), tr);
        if (qs > 0 && ql <= 0) { tr[5] += 0.015 * Math.sin(t * 0.03); }
        if (ql > 0) trunkBlend(dipPose, liftPose, easeOutBack(ql), tr);
        // while the rainbow pours out the tip stays put (the rainbow is anchored to it); the trunk just sways a little
        var sp0 = t - ms(P.spray[0]);
        if (sp0 > 0) { var sw = Math.sin(sp0 * 0.006) * 0.035 * clamp01(sp0 / 400); tr[0] += sw; tr[2] += sw * 0.8; }
        st.head = 0.12 * easeInOut(qd) * (1 - easeInOut(ql)) - 0.13 * easeInOut(ql) + 0.02 * Math.sin(t * 0.0025) +
                  (sp0 > 0 ? 0.025 * Math.sin(sp0 * 0.006) * clamp01(sp0 / 400) : 0);
        // gulps travel from the tip (u=1) up to the root (u=0)
        st.gulps.length = 0;
        for (i = 0; i < P.gulps.length; i++) { var gq = (t - ms(P.gulps[i])) / 260; if (gq > 0 && gq < 1) st.gulps.push(1 - gq); }
        var gDone = 0; for (i = 0; i < P.gulps.length; i++) gDone += clamp01((t - ms(P.gulps[i]) - 200) / 120);
        var sprayQ = clamp01((t - ms(P.spray[0])) / 260);
        st.puff = clamp01(gDone / P.gulps.length) * (1 - easeOut(sprayQ));
        st.puff += st.puff > 0 ? 0.04 * Math.sin(t * 0.03) : 0;
        st.squeeze = qs > 0.1 && ql < 0.9 ? 1 : 0;
        st.happy = inRanges(t, P.happyEye);
        st.open = blinkAt(t, P.blink);
        st.smile = t > ms(P.spray[0]) + 150 ? 1 : 0.2;
        st.mouthO = 0;
        var es = t - ms(P.ears);
        st.ear = es > 0 ? 0.5 + 0.5 * Math.sin(es * 0.024 - Math.PI / 2) : 0.08 + 0.08 * Math.sin(t * 0.004);
        if (es > 0) st.ear *= 0.6 + 0.4 * Math.exp(-es / 1400);
        st.foot = 0; st.rock = 0;
        if (P.foot) for (i = 0; i < P.foot.length; i++) {
          var fq = prog(t, P.foot[i]);
          if (fq > 0 && fq < 1) { var fk = Math.sin(fq * Math.PI); st.foot = fk * (0.85 + 0.15 * Math.sin(fq * Math.PI * 6)); }
        }
        st.tail = Math.sin(t * 0.006) * (es > 0 ? 1 : 0.4);
        st.t = t;
        // look: down at the water while dipping, up along the spray afterwards
        var look = ql > 0 ? 1 : qd > 0 ? -1 : 0;
        st.lx = look === 1 ? 0.5 : look === -1 ? 0.7 : 0.8; st.ly = look === 1 ? -0.8 : look === -1 ? 0.7 : 0.1;
        st.shadow = true;
        return st;
      }

      // jet head position along an arc (fraction) given the spray range
      function headU(t, P) { return easeOut(prog(t, P.spray)) * 0.5 + prog(t, P.spray) * 0.5; }
      var hU = function (ts) { return headU(ts, T); }, hUm = function (ts) { return headU(ts, T.m); };

      var raf = 0, killed = false, t0 = performance.now();
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280);
        cv.style.opacity = Math.min(clamp01(t / 220), gFade).toFixed(3);
        ctx.clearRect(0, 0, W, H);
        var s = Lx.s, i, k;

        // 1. sky, moon, twinkles, meadow, waterhole
        ctx.drawImage(back, 0, 0, W, H);
        for (i = 0; i < twk.length; i++) {
          var tk = twk[i], kk = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t / 1000 * tk.rate + tk.tw));
          ctx.fillStyle = hexA(tk.col, 0.75 * kk);
          sparkPath(ctx, tk.x * W, tk.y * (Lx.horizon - s * 0.3), tk.size * 2.4 * unit + 0.6); ctx.fill();
        }
        ctx.globalAlpha = 0.94 + 0.06 * Math.sin(t * 0.002);
        ctx.drawImage(moonSpr, Lx.moonX - Lx.moonR * 3, Lx.moonY - Lx.moonR * 3, Lx.moonR * 6, Lx.moonR * 6);
        ctx.globalAlpha = 1;

        // 2. water shimmer + the rainbow's reflection (clipped to the pond)
        var uB = headU(t, T), bornB = t > ms(T.spray[0]);
        var detach = 0;
        var rbPulse = 1 + 0.08 * Math.sin(t * 0.006) * clamp01((t - ms(T.spray[1])) / 300);
        ctx.save(); ctx.beginPath(); ctx.ellipse(Lx.pcx, Lx.pcy, Lx.prx, Lx.pry, 0, 0, TAU); ctx.clip();
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < 26; i++) {
          var gq = i / 25, gy0 = Lx.pcy - Lx.pry * 0.8 + gq * Lx.pry * 1.6;
          var gw = Lx.prx * (0.08 + 0.12 * Math.abs(Math.sin(i * 7.3 + t * 0.002)));
          var gx0 = Lx.pcx + Math.sin(i * 12.9 + t * 0.0009) * Lx.prx * 0.55;
          ctx.fillStyle = hexA('#DCEBFF', 0.05 + 0.18 * Math.pow(Math.abs(Math.sin(t * 0.003 + i * 2.3)), 4));
          ctx.beginPath(); ctx.ellipse(gx0, gy0, gw, Math.max(0.7, 1.1 * unit), 0, 0, TAU); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
        if (bornB) {
          var wl = ARC.y[ARC.n - 1];
          ctx.globalAlpha = 1;
          rainbowUpTo(ARC, detach * 0.14, uB, 0.28 * rbPulse, 0, false, wl, 0.55);
          if (T.outer) rainbowUpTo(ARC, 0.1, prog(t, T.outer), 0.17, OUT_O * Lx.bw, true, wl, 0.55, outerW);
        }
        ctx.restore();

        // 3. reeds behind the elephants (back edge of the pond)
        reeds(t, 0);

        // 4. super: mama elephant on the far bank
        var mama = null;
        if (isSuper) {
          mama = poseAt(t, T.m, stM, TRDm, MLIFT);
          mama.foot = 0; mama.rock = 0;
          drawEle(Lx.mx, Lx.my, Lx.sm, -1, mama, MAMA);
        }

        // 5. rings where trunks touch the water (dip) and where the spray lands
        ripples(t, T, Lx.bx + TRD[4] * s, Lx.gy + TRD[5] * s, ARC);
        if (isSuper) ripples(t, T.m, Lx.mx - TRDm[4] * Lx.sm, Lx.my + TRDm[5] * Lx.sm, MARC);

        // 6. the rainbow (+ the outer arc of the double rainbow) and the jets
        if (bornB) {
          rainbowUpTo(ARC, detach * 0.14, uB, rbPulse, 0, false, 0, 1);
          if (T.outer) rainbowUpTo(ARC, 0.1, prog(t, T.outer), 0.62, OUT_O * Lx.bw, true, 0, 1, outerW);
          var jetA = 1 - clamp01((t - ms(T.jetEnd)) / 300);
          jet(ARC, uB, jetA * (1 - 0.35 * clamp01((t - ms(T.spray[1])) / 300)), 0.62, t);
          dropletsDraw(drops, ARC, t, hU, 1);
        }
        if (isSuper && t > ms(T.m.spray[0])) {
          var uM = headU(t, T.m), jm = 1 - clamp01((t - ms(T.m.jetEnd)) / 300);
          jet(MARC, uM, jm, 1.15, t);
          dropletsDraw(mDrops, MARC, t, hUm, 0);
        }

        // 7. the baby elephant
        var baby = poseAt(t, T, stB, TRD, TR_LIFT);
        drawEle(Lx.bx, Lx.gy, s, 1, baby, BABY);

        // 8. bubbles at the trunk tip while sucking
        sipBubbles(t, T, Lx.bx + TRD[4] * s, Lx.gy + TRD[5] * s, s);
        if (isSuper) sipBubbles(t, T.m, Lx.mx - TRDm[4] * Lx.sm, Lx.my + TRDm[5] * Lx.sm, Lx.sm);

        // 9. sparkles on the rainbow; the completion burst
        if (bornB) {
          ctx.globalCompositeOperation = 'lighter';
          for (i = 0; i < sparks.length; i++) {
            var SP = sparks[i];
            if (SP.u > uB - 0.03 || SP.u < detach * 0.2) continue;
            arcAt(ARC, SP.u, PA);
            var bwu = bandWidthAt(SP.u), so = SP.off * 3.5 * Lx.bw * bwu;
            var tw2 = Math.pow(0.5 + 0.5 * Math.sin(t / 1000 * SP.rate + SP.tw), 3);
            var sx = PA[0] + PA[2] * so, sy = PA[1] + PA[3] * so, sr = s * (SP.big ? 0.075 : 0.045) * (0.4 + 0.8 * tw2);
            glowDot(sprWarm, sx, sy, sr * 2.2, 0.5 * tw2);
            ctx.fillStyle = hexA(i % 3 === 0 ? accent : '#FFFFFF', 0.4 + 0.6 * tw2);
            sparkPath(ctx, sx, sy, sr); ctx.fill();
          }
          // the shining head of the rainbow as it is painted
          if (uB < 1) {
            arcAt(ARC, uB, PA);
            glowDot(sprWarm, PA[0], PA[1], s * 0.3, 0.8);
            ctx.fillStyle = '#FFFFFF'; sparkPath(ctx, PA[0], PA[1], s * 0.11 * (0.85 + 0.15 * Math.sin(t * 0.05))); ctx.fill();
          }
          var cq = (t - ms(T.spray[1])) / 750;
          if (cq > 0 && cq < 1) burst(ARC, cq, 0.5);
          ctx.globalCompositeOperation = 'source-over';
        }
        // 10. super: the two fountains cross — a puff of hearts at the crossing
        if (isSuper) {
          var xq = (t - Lx.crossT) / 1000;
          if (Lx.cross && xq > 0 && xq < 1) {
            var cx0 = Lx.cross[0], cy0 = Lx.cross[1];
            ctx.globalCompositeOperation = 'lighter';
            glowDot(sprPink, cx0, cy0, s * (0.3 + 0.7 * easeOut(xq)), 0.95 * (1 - xq));
            glowDot(sprWarm, cx0, cy0, s * 0.25, 0.9 * (1 - xq) * (1 - xq));
            // a glowing heart outline swells out of the crossing
            var hk = s * (0.08 + 0.3 * easeOut(xq));
            ctx.strokeStyle = hexA(heartHi, 0.9 * (1 - xq)); ctx.lineWidth = Math.max(1.5, 0.035 * s * (1 - xq));
            heartShape(ctx, cx0, cy0 + hk * 0.1, hk); ctx.stroke();
            ctx.globalCompositeOperation = 'source-over';
            for (k = 0; k < 12; k++) {
              var ha2 = k / 12 * TAU - Math.PI / 2, hr = s * (0.1 + 0.62 * easeOut(xq));
              var hx3 = cx0 + Math.cos(ha2) * hr, hy3 = Math.max(Lx.top + 14, cy0 + Math.sin(ha2) * hr * 0.8 + xq * xq * 0.2 * s);
              ctx.globalAlpha = 1 - xq * xq;
              ctx.fillStyle = k % 3 === 0 ? '#FFFFFF' : k % 3 === 1 ? heartCol : '#FF9CC8';
              if (k % 3 === 0) sparkPath(ctx, hx3, hy3, s * 0.055); else heartShape(ctx, hx3, hy3, s * 0.075 * (1 - 0.3 * xq));
              ctx.fill();
            }
            ctx.globalAlpha = 1;
          }
          var oq = (t - ms(T.outer[1])) / 750;
          if (oq > 0 && oq < 1) { ctx.globalCompositeOperation = 'lighter'; burst(ARC, oq, 0.5, OUT_O * Lx.bw); ctx.globalCompositeOperation = 'source-over'; }
          floatsDraw(t);
        }

        // 11. splash where the spray lands
        splash(t, T, ARC, hU);
        if (isSuper) splash(t, T.m, MARC, hUm);

        // 12. foreground grass + front reeds
        ctx.drawImage(front, 0, 0, W, H);
        reeds(t, 1);

        // 13. praise + points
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
      function outerW(u) { return 0.6 + 0.4 * smooth(u / 0.3); }

      function burst(A, q, u, o) {
        var s = Lx.s;
        arcAt(A, u, PA);
        var cx = PA[0] + PA[2] * (o || 0), cy = PA[1] + PA[3] * (o || 0);
        glowDot(sprWarm, cx, cy, s * (0.3 + 0.7 * easeOut(q)), 0.7 * (1 - q) * (1 - q));
        for (var k = 0; k < 14; k++) {
          var uu = clamp01(u + (k / 13 - 0.5) * 0.95 * easeOut(q));
          arcAt(A, uu, PA);
          var off = (o || 0) + (k % 2 ? 1 : -1) * Lx.bw * (2 + 3 * q);
          var x = PA[0] + PA[2] * off, y = PA[1] + PA[3] * off;
          if (y < Lx.top + 8) continue;
          ctx.fillStyle = hexA(k % 3 === 0 ? accent : k % 3 === 1 ? '#FFFFFF' : glow, 1 - q);
          sparkPath(ctx, x, y, s * 0.06 * (1 - 0.5 * q)); ctx.fill();
        }
      }
      function ripples(t, P, x, y, A) {
        var s = Lx.s, r, q;
        ctx.lineWidth = Math.max(1, 1.5 * unit);
        // where the trunk touches the water
        var td = ms(P.dip[0]) + (P.dip[1] - P.dip[0]) * dur * 0.8;
        for (r = 0; r < 3; r++) {
          q = (t - td - r * 260) / 900;
          if (q <= 0 || q >= 1 || t > ms(P.lift[1]) + 400) continue;
          ctx.strokeStyle = hexA('#E6F2FF', 0.6 * (1 - q));
          ctx.beginPath(); ctx.ellipse(x, y, s * (0.06 + 0.32 * easeOut(q)), s * (0.02 + 0.09 * easeOut(q)), 0, 0, TAU); ctx.stroke();
        }
        // sucking: rings drawn inward
        if (t > ms(P.suck[0]) && t < ms(P.suck[1])) {
          for (r = 0; r < 2; r++) {
            q = ((t - ms(P.suck[0])) / 420 + r * 0.5) % 1;
            ctx.strokeStyle = hexA(glow, 0.55 * q);
            ctx.beginPath(); ctx.ellipse(x, y, s * (0.32 - 0.26 * q), s * (0.09 - 0.07 * q), 0, 0, TAU); ctx.stroke();
          }
        }
        // where the spray lands
        var tl = ms(P.spray[1]);
        for (r = 0; r < 4; r++) {
          q = ((t - tl) / 1000 - r * 0.28);
          if (q <= 0) continue;
          var period = q % 1.12; if (t > ms(P.jetEnd) + 1200 && q > 1) continue;
          if (period >= 1) continue;
          var ex = A.x[A.n - 1], ey = A.y[A.n - 1];
          ctx.strokeStyle = hexA(r % 2 ? '#FFFFFF' : glow, 0.55 * (1 - period));
          ctx.beginPath(); ctx.ellipse(ex, ey, s * (0.06 + 0.45 * easeOut(period)), s * (0.02 + 0.12 * easeOut(period)), 0, 0, TAU); ctx.stroke();
        }
      }
      function sipBubbles(t, P, x, y, sc) {
        if (t < ms(P.suck[0]) || t > ms(P.suck[1])) return;
        ctx.strokeStyle = 'rgba(230,245,255,.8)'; ctx.lineWidth = Math.max(1, 1.2 * unit);
        for (var k = 0; k < 5; k++) {
          var q = ((t - ms(P.suck[0])) / 380 + k / 5) % 1;
          var bx = x + Math.sin(k * 2.3 + t * 0.01) * sc * 0.09 * (1 - q), by = y + sc * 0.04 - q * sc * 0.06;
          ctx.globalAlpha = 1 - q;
          ctx.beginPath(); ctx.arc(bx, by, sc * (0.012 + 0.012 * (k % 2)), 0, TAU); ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      function splash(t, P, A, uOf) {
        var tl = ms(P.spray[1]), te = ms(P.jetEnd);
        if (t < tl || t > te + 700) return;
        var s = Lx.s, ex = A.x[A.n - 1], ey = A.y[A.n - 1];
        var on = 1 - clamp01((t - te) / 400);
        ctx.globalCompositeOperation = 'lighter';
        glowDot(sprCool, ex, ey - s * 0.04, s * 0.32, 0.55 * on);
        for (var k = 0; k < 12; k++) {
          var q = ((t - tl) / 520 + k / 12) % 1;
          var a = -Math.PI / 2 + (k / 11 - 0.5) * 2.2, v = s * (0.25 + 0.12 * (k % 3));
          var x = ex + Math.cos(a) * v * q * 0.9, y = ey + Math.sin(a) * v * q * 1.1 + q * q * s * 0.35;
          ctx.fillStyle = hexA('#EAF8FF', (1 - q) * on);
          ctx.beginPath(); ctx.arc(x, y, s * 0.018 * (1 - q * 0.5), 0, TAU); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
      }
      var REEDS = [[-0.5, 0], [-0.3, 0], [-0.05, 0], [0.62, 0], [0.8, 0], [0.97, 0], [-0.9, 1], [-0.78, 1], [0.92, 1]];
      function reeds(t, frontPass) {
        var s = Lx.s;
        for (var i = 0; i < REEDS.length; i++) {
          var R = REEDS[i]; if (R[1] !== frontPass) continue;
          var a = (R[0] < 0 ? Math.PI : 0) + (R[0] < 0 ? 1 : -1) * Math.acos(Math.min(1, Math.abs(R[0])));
          var bx = Lx.pcx + R[0] * Lx.prx, by = Lx.pcy + (frontPass ? 0.55 : -0.6) * Lx.pry * Math.sqrt(1 - Math.min(1, R[0] * R[0])) + (frontPass ? 0.05 * s : -0.02 * s);
          if (isSuper && !frontPass && R[0] > 0.6) continue;               // mama stands there
          if (!frontPass && Math.abs(bx - Lx.bx) < s * 0.7) continue;
          var hgt = s * (frontPass ? 0.62 : 0.5) * (0.8 + 0.25 * ((i * 37) % 5) / 5);
          for (var k = 0; k < 3; k++) {
            var sw = Math.sin(t * 0.0018 + i * 1.7 + k) * 0.05 * hgt, lean = (k - 1) * 0.12 * hgt;
            var tx = bx + lean + sw + k * 0.02 * s, ty = by - hgt * (1 - k * 0.12);
            ctx.strokeStyle = frontPass ? '#1C3A34' : '#234640'; ctx.lineWidth = Math.max(1.2, 0.018 * s);
            ctx.beginPath(); ctx.moveTo(bx + k * 0.03 * s, by); ctx.quadraticCurveTo(bx + lean * 0.4 + k * 0.03 * s, by - hgt * 0.5, tx, ty); ctx.stroke();
            if (k !== 1) {
              // cattail head
              ctx.fillStyle = frontPass ? '#4B2E22' : '#5A3829';
              ctx.beginPath(); ctx.ellipse(tx - (tx - bx) * 0.04, ty + hgt * 0.1, 0.028 * s, 0.085 * s, (tx - bx) / hgt * 0.4, 0, TAU); ctx.fill();
              ctx.fillStyle = 'rgba(255,220,190,.22)'; ctx.beginPath(); ctx.ellipse(tx - (tx - bx) * 0.04 - 0.008 * s, ty + hgt * 0.08, 0.009 * s, 0.05 * s, 0, 0, TAU); ctx.fill();
            } else {
              // a long blade leaf
              ctx.fillStyle = frontPass ? '#1F4A3E' : '#28564A';
              ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + 0.12 * s + sw, by - hgt * 0.6, bx + 0.22 * s + sw * 1.5, by - hgt * 0.95);
              ctx.quadraticCurveTo(bx + 0.06 * s + sw, by - hgt * 0.55, bx + 0.035 * s, by); ctx.fill();
            }
          }
        }
      }
      function floatsDraw(t) {
        var s = Lx.s;
        for (var i = 0; i < floats.length; i++) {
          var F = floats[i], age = t - F.ts;
          if (age < 0 || age > F.life) continue;
          var A = F.arc ? MARC : ARC;
          arcAt(A, F.u, PA);
          var q = age / F.life, gq = easeOutBack(clamp01(age / 280));
          var x = PA[0] + F.dx * s * q + Math.sin(age * 0.004 + F.ph) * 0.05 * s;
          var y = PA[1] + 0.12 * s - F.rise * s * q;
          var a = Math.min(clamp01((y - Lx.top - 10) / 40), 1 - Math.pow(q, 3));
          if (a <= 0) continue;
          var r = F.r * s * gq;
          if (F.heart) {
            ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(age * 0.005 + F.ph) * 0.3);
            ctx.globalAlpha = a;
            ctx.globalCompositeOperation = 'lighter'; glowDot(sprPink, 0, 0, r * 2, 0.45 * a); ctx.globalCompositeOperation = 'source-over';
            ctx.globalAlpha = a;
            ctx.fillStyle = F.col; heartShape(ctx, 0, 0, r * 0.8); ctx.fill();
            ctx.strokeStyle = hexA('#FFFFFF', 0.6); ctx.lineWidth = Math.max(1, r * 0.08); ctx.stroke();
            ctx.fillStyle = 'rgba(255,255,255,.65)'; ctx.beginPath(); ctx.ellipse(-r * 0.32, -r * 0.3, r * 0.17, r * 0.11, -0.6, 0, TAU); ctx.fill();
            ctx.restore();
          } else {
            ctx.globalAlpha = a;
            ctx.drawImage(bubble, x - r, y - r, r * 2, r * 2);
            ctx.globalAlpha = 1;
          }
        }
        ctx.globalAlpha = 1;
      }

      raf = requestAnimationFrame(frame);

      return function cleanup() {
        killed = true;
        cancelAnimationFrame(raf);
        window.removeEventListener('resize', fit);
        if (cv.parentNode) cv.parentNode.removeChild(cv);
        if (txt.parentNode) txt.parentNode.removeChild(txt);
        if (ptsEl && ptsEl.parentNode) ptsEl.parentNode.removeChild(ptsEl);
        back.width = back.height = 0; front.width = front.height = 0; moonSpr.width = moonSpr.height = 0;
        sprCool = sprWarm = sprPink = bubble = null;
      };
    }
  });
})();
