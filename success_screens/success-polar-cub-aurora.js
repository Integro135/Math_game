/* success-polar-cub-aurora.js — מסך הצלחה: דֻּבּוֹן קֻטְבִּי וְזֹהַר 🐻‍❄️
   לילה ארקטי. וילונות של זוהר צפוני (קרניים אנכיות זורמות בטורקיז, בוורוד
   ובצבעי הסקין, מתגלים לאט) מתנופפים בשמיים זרועי כוכבים, מעל רכס הרים מושלג,
   קרחונים, גושי קרח צפים וים כהה ושקט שמשקף את האור בגלים רכים.
   דובון קוטבי עגלגל ופלומתי (פרווה לבנה-שמנתית עם הצללה כחלחלה רכה, אף כפתור
   שחור, עיניים גדולות ונוצצות שמשקפות את הזוהר, סומק) יושב על גוש קרח גדול
   ומביט למעלה, ואז קופץ להחלקת בטן שמחה לאורך הקרח (רסס שלג ושובל נצנצים
   נשארים מאחוריו), מתיישב — ופתית-כוכב זוהר מתנתק מהזוהר ומרחף מטה בזיגזג אל
   הכפות שלו. הוא מחבק אותו חזק (עיניים עצומות מאושר, חיוך פתוח), והזוהר מתלקח
   ומאיר יותר בגל אור שמתפשט מהדובון לצדדים.
   בסופר: סרטי הזוהר מסתחררים יחד ללב ענק וזוהר בשמיים (שמשתקף בים ופועם),
   אמא דובה נכנסת בהליכה מימין ומלטפת את הדובון באף (לבבות קטנים עולים), ושלג
   רך של נצנצים ופתיתים יורד.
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
  // n-point star with softly rounded tips (used once, for the snowflake-star sprite)
  function starN(ctx, x, y, r, n, inner, rd, rot) {
    var vx = [], vy = [], i, m = n * 2;
    for (i = 0; i < m; i++) {
      var a = rot - Math.PI / 2 + i * Math.PI / n, rr = i % 2 ? r * inner : r;
      vx.push(x + Math.cos(a) * rr); vy.push(y + Math.sin(a) * rr);
    }
    ctx.beginPath();
    for (i = 0; i < m; i++) {
      var p = (i + m - 1) % m, nx = (i + 1) % m, k = i % 2 ? rd * 0.5 : rd;
      var ax = vx[i] + (vx[p] - vx[i]) * k, ay = vy[i] + (vy[p] - vy[i]) * k;
      if (i) ctx.lineTo(ax, ay); else ctx.moveTo(ax, ay);
      ctx.quadraticCurveTo(vx[i], vy[i], vx[i] + (vx[nx] - vx[i]) * k, vy[i] + (vy[nx] - vy[i]) * k);
    }
    ctx.closePath();
  }
  // deterministic scenery jitter (same shapes after every resize)
  var seed = 7;
  function srnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

  // heart outline, normalised (x ∈ [-1,1], centred), resampled evenly by arc length, starting at the top notch
  var HP = (function () {
    var N = 900, xs = [], ys = [], cl = [0], i, j = 0, out = [];
    for (i = 0; i <= N; i++) {
      var t = i / N * TAU, sn = Math.sin(t);
      xs.push(sn * sn * sn);
      ys.push(-(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16 - 0.16);
      if (i) cl.push(cl[i - 1] + Math.sqrt((xs[i] - xs[i - 1]) * (xs[i] - xs[i - 1]) + (ys[i] - ys[i - 1]) * (ys[i] - ys[i - 1])));
    }
    var M = 240, tot = cl[N];
    for (i = 0; i < M; i++) {
      var want = tot * i / M;
      while (j < N - 1 && cl[j + 1] < want) j++;
      var f = clamp01((want - cl[j]) / ((cl[j + 1] - cl[j]) || 1));
      out.push([lerp(xs[j], xs[j + 1], f), lerp(ys[j], ys[j + 1], f)]);
    }
    return out;
  })();
  function hpAt(f) { f = ((f % 1) + 1) % 1; return HP[Math.min(HP.length - 1, Math.floor(f * HP.length))]; }

  // ─── the cub, in "cub units" (1 = s px), origin on the ice between the hind feet ───
  // parts: [x, y, rx, ry, rot]; a sitting pose and a belly-slide pose (facing +x), blended
  var P_SIT = { body: [0, -0.37, 0.37, 0.355, 0], head: [0, -0.87, 0.345, 0.305, 0],
                fN: [0.205, -0.075, 0.14, 0.085, 0.28], fF: [-0.205, -0.075, 0.14, 0.085, -0.28], tail: [-0.3, -0.13, 0.075, 0.075, 0] };
  var P_SLD = { body: [-0.04, -0.2, 0.5, 0.195, 0.03], head: [0.5, -0.33, 0.33, 0.29, -0.06],
                fN: [-0.57, -0.065, 0.16, 0.075, -0.08], fF: [-0.62, -0.12, 0.15, 0.07, 0.15], tail: [-0.5, -0.34, 0.075, 0.075, 0] };
  var A_REST = { aN: [0.275, -0.36, 0.085, 0.16, -0.42], aF: [-0.275, -0.36, 0.085, 0.16, 0.42] };
  var A_SLD = { aN: [0.83, -0.075, 0.075, 0.17, -1.57], aF: [0.86, -0.13, 0.07, 0.16, -1.5] };
  var A_REACH = { aN: [0.37, -0.56, 0.085, 0.16, 1.12], aF: [-0.37, -0.56, 0.085, 0.16, -1.12] };
  var A_HUG = { aN: [0.19, -0.415, 0.085, 0.16, 0.86], aF: [-0.18, -0.405, 0.085, 0.16, -0.86] };
  var STAR_AT = [0.0, -0.5], STAR_R = 0.185;
  function blend(a, b, t, out) { for (var i = 0; i < a.length; i++) out[i] = a[i] + (b[i] - a[i]) * t; return out; }

  window.SUCCESS.styles.push({
    name: 'polar-cub-aurora',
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
      var teal = mixHex('#46F0C0', glow, 0.2), pink = mixHex('#FF74C0', primary, 0.25);
      var ice = mixHex('#CFEAFF', glow, 0.3), heartCol = mixHex('#FF6FB4', primary, 0.3);

      // ─── timeline (fractions of dur) ───
      var T = isSuper
        ? { look: [0, 0.07], blink: 0.035, slide: [0.07, 0.22], sit: [0.22, 0.27], twinkle: 0.13, fall: [0.17, 0.35], reach: [0.29, 0.35],
            caught: 0.35, txt: 0.3, heart: [0.42, 0.62], walk: [0.4, 0.61], bow: [0.6, 0.66], rub: [0.66, 0.9], turn: [0.55, 0.6],
            snow: 0.48, open: null }
        : { look: [0, 0.12], blink: 0.07, slide: [0.12, 0.38], sit: [0.38, 0.46], twinkle: 0.25, fall: [0.3, 0.58], reach: [0.5, 0.58],
            caught: 0.58, txt: 0.44, heart: null, walk: null, bow: null, rub: null, turn: null, snow: null, open: 0.8 };
      function ms(f) { return f * dur; }
      function prog(t, r) { return r ? clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)) : 0; }

      // ─── canvases: visible, static back/front scenery, half-res aurora layer ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var back = document.createElement('canvas'), front = document.createElement('canvas');
      var aur = document.createElement('canvas'), ag = aur.getContext('2d');
      var AS = 0.5;
      var W = 0, H = 0, DPR = 1, unit = 1, seaGrad = null;
      var Lx = {};

      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        var top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        var avail = H - top;
        // super: cub (+ its belly-slide reach) and mum side by side must fit the width
        var s = Math.min(avail * 0.27, isSuper ? (W - 20) / 4.3 : W * 0.32);
        Lx.top = top; Lx.s = s;
        Lx.gy = H - 0.64 * s;
        Lx.hz = Lx.gy - 0.8 * s;
        Lx.skyTop = top + 4; Lx.skyH = Lx.hz - Lx.skyTop;
        Lx.fBack = Lx.gy - 0.3 * s; Lx.fFront = Lx.gy + 0.26 * s; Lx.fWater = Lx.gy + 0.46 * s;
        if (isSuper) {
          // the nuzzle point sits at the centre when there is room for mum's body on the right
          Lx.cX = Math.max(1.42 * s + 4, Math.min(W / 2, W - 2.86 * s - 10));
          Lx.endX = Lx.cX - 0.38 * s; Lx.dir = -1;
          Lx.startX = Math.min(W - 0.85 * s, Lx.endX + Math.min(0.42 * W, 2.3 * s));
        } else {
          Lx.endX = W / 2; Lx.dir = 1;
          Lx.startX = Math.max(0.85 * s, Lx.endX - Math.min(0.36 * W, 2.3 * s));
        }
        Lx.m = 1.45 * s; Lx.mX = Lx.endX + 1.86 * s; Lx.mStart = W + 1.05 * Lx.m;
        Lx.hugX = Lx.endX + STAR_AT[0] * s * Lx.dir; Lx.hugY = Lx.gy + STAR_AT[1] * s;
        Lx.bornX = Math.min(W - 0.6 * s, Lx.endX + 0.75 * s);
        Lx.bornY = Math.max(Lx.skyTop + 0.62 * s, Lx.skyTop + 0.3 * Lx.skyH);
        // the aurora heart (super): its tip points down at the nuzzle
        var tipY = Lx.gy - 1.22 * s;
        Lx.hR = Math.max(20, Math.min(W * 0.3, (tipY - Lx.skyTop - 10) / 1.82));
        Lx.hcx = Math.max(Lx.hR * 1.06 + 4, Math.min(W - Lx.hR * 1.06 - 4, isSuper ? Lx.cX : W / 2));
        Lx.hcy = tipY - 0.9 * Lx.hR;
        Lx.nRay = Math.round(Math.max(44, Math.min(96, W / 10.5)));
      }

      // ─── aurora ribbons (fractions of the sky band) + their ray sprites ───
      var RIB = [
        { cA: teal, cB: glow, x0: -0.06, x1: 0.7, yb: 0.74, amp: 0.07, len: 0.68, ph: 0.3, sp: 1, al: 0.62, hs: 1.0, hoff: 0.0 },
        { cA: pink, cB: primary, x0: 0.3, x1: 1.06, yb: 0.62, amp: 0.06, len: 0.56, ph: 2.1, sp: -0.8, al: 0.56, hs: 0.86, hoff: 0.31 },
        { cA: mixHex(teal, glow, 0.4), cB: primary, x0: 0.04, x1: 0.98, yb: 0.94, amp: 0.04, len: 0.8, ph: 4.0, sp: 0.6, al: 0.66, hs: 0.72, hoff: 0.64 }
      ];
      function mkRay(cA, cB) {
        var c = document.createElement('canvas'); c.width = 24; c.height = 192;
        // anchor (the curtain's bright lower edge) at 85% down; a soft glow spills below it
        var g = c.getContext('2d'), hi = mixHex(cA, '#FFFFFF', 0.55);
        var gr = g.createLinearGradient(0, 192, 0, 0);
        gr.addColorStop(0, hexA(cA, 0)); gr.addColorStop(0.07, hexA(cA, 0.16)); gr.addColorStop(0.12, hexA(cA, 0.42)); gr.addColorStop(0.148, hexA(hi, 1)); gr.addColorStop(0.23, hexA(cA, 0.92));
        gr.addColorStop(0.5, hexA(mixHex(cA, cB, 0.55), 0.5)); gr.addColorStop(0.8, hexA(cB, 0.16)); gr.addColorStop(1, hexA(cB, 0));
        g.fillStyle = gr; g.fillRect(0, 0, 24, 192);
        g.globalCompositeOperation = 'destination-in';
        var hg = g.createLinearGradient(0, 0, 24, 0);
        hg.addColorStop(0, 'rgba(0,0,0,0)'); hg.addColorStop(0.25, 'rgba(0,0,0,.35)'); hg.addColorStop(0.5, 'rgba(0,0,0,1)'); hg.addColorStop(0.75, 'rgba(0,0,0,.35)'); hg.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = hg; g.fillRect(0, 0, 24, 192);
        return c;
      }
      var raySpr = RIB.map(function (R) { return mkRay(R.cA, R.cB); });

      // ─── static scenery ───
      function smoothThrough(g, pts, closed) {
        var n = pts.length, i;
        if (closed) {
          g.moveTo((pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2);
          for (i = 0; i < n; i++) { var p = pts[i], q = pts[(i + 1) % n]; g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
          g.closePath();
        } else {
          g.moveTo(pts[0][0], pts[0][1]);
          for (i = 1; i < n - 1; i++) g.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
          g.lineTo(pts[n - 1][0], pts[n - 1][1]);
        }
      }
      function buildLayers() {
        back.width = front.width = cv.width; back.height = front.height = cv.height;
        var b = back.getContext('2d'), f = front.getContext('2d'), i, k, x, u;
        b.setTransform(DPR, 0, 0, DPR, 0, 0); f.setTransform(DPR, 0, 0, DPR, 0, 0);
        seed = 7;
        var s = Lx.s, hz = Lx.hz;
        // aurora haze low over the horizon
        b.save(); b.translate(W / 2, hz); b.scale(W * 0.78, Lx.skyH * 0.85);
        var hg = b.createRadialGradient(0, 0, 0, 0, 0, 1);
        hg.addColorStop(0, hexA(teal, 0.15)); hg.addColorStop(0.5, hexA(mixHex(teal, primary, 0.5), 0.06)); hg.addColorStop(1, hexA(primary, 0));
        b.fillStyle = hg; b.beginPath(); b.arc(0, 0, 1, 0, TAU); b.fill(); b.restore();
        // airglow: the sky brightens softly toward the horizon (under the curtains' lower edges)
        var ag2 = b.createLinearGradient(0, hz - Lx.skyH * 0.5, 0, hz);
        ag2.addColorStop(0, hexA(mixHex(teal, glow, 0.5), 0)); ag2.addColorStop(0.6, hexA(mixHex(teal, glow, 0.5), 0.1)); ag2.addColorStop(1, hexA(mixHex(teal, '#FFFFFF', 0.2), 0.2));
        b.fillStyle = ag2; b.fillRect(0, hz - Lx.skyH * 0.5, W, Lx.skyH * 0.5 + 1);
        for (i = 0; i < 160; i++) {
          var sx = srnd() * W, sy = Math.pow(srnd(), 1.15) * hz;
          b.fillStyle = 'rgba(255,255,255,' + (0.12 + srnd() * 0.45).toFixed(2) + ')';
          b.beginPath(); b.arc(sx, sy, (0.4 + srnd() * 0.9) * Math.max(0.8, unit), 0, TAU); b.fill();
        }

        // ── front: distant snowy range on the horizon ──
        var np = Math.max(4, Math.round(W / 170)), ridge = [];
        for (i = -1; i <= np; i++) {
          var px = (i + 0.25 + srnd() * 0.5) / np * W, ph2 = Lx.skyH * (0.045 + srnd() * 0.06);
          ridge.push([px, hz - ph2, 1]);
          ridge.push([px + W / np * (0.4 + srnd() * 0.2), hz - Lx.skyH * (0.012 + srnd() * 0.02), 0]);
        }
        var mg = f.createLinearGradient(0, hz - Lx.skyH * 0.12, 0, hz);
        mg.addColorStop(0, '#2B3D66'); mg.addColorStop(1, '#141E3A');
        f.fillStyle = mg; f.beginPath(); f.moveTo(-5, hz + 1);
        for (i = 0; i < ridge.length; i++) f.lineTo(ridge[i][0], ridge[i][1]);
        f.lineTo(W + 5, hz + 1); f.closePath(); f.fill();
        // snow caps (lit from the aurora side) + a teal rim along the ridge
        for (i = 1; i < ridge.length - 1; i++) {
          if (!ridge[i][2]) continue;
          var P = ridge[i], A = ridge[i - 1], B = ridge[i + 1];
          var ax = lerp(P[0], A[0], 0.42), ay = lerp(P[1], A[1], 0.42), bx = lerp(P[0], B[0], 0.42), by = lerp(P[1], B[1], 0.42);
          var cg = f.createLinearGradient(0, P[1], 0, Math.max(ay, by));
          cg.addColorStop(0, '#F2F7FF'); cg.addColorStop(1, '#9DB3D8');
          f.fillStyle = cg; f.beginPath(); f.moveTo(P[0], P[1]); f.lineTo(ax, ay);
          for (k = 1; k < 4; k++) { var zz = k / 4; f.lineTo(lerp(ax, bx, zz), lerp(ay, by, zz) - (k % 2 ? 1 : -1) * (Math.abs(ay - P[1]) * 0.25)); }
          f.lineTo(bx, by); f.closePath(); f.fill();
          f.fillStyle = hexA(mixHex('#0E1730', glow, 0.2), 0.35);
          f.beginPath(); f.moveTo(P[0], P[1]); f.lineTo(bx, by); f.lineTo(lerp(P[0], bx, 0.5), lerp(P[1], by, 0.75)); f.closePath(); f.fill();
        }
        f.strokeStyle = hexA(teal, 0.35); f.lineWidth = 1.2 * unit + 0.4; f.beginPath();
        for (i = 0; i < ridge.length; i++) { if (i) f.lineTo(ridge[i][0], ridge[i][1]); else f.moveTo(ridge[i][0], ridge[i][1]); }
        f.stroke();

        // ── icebergs + small floes on the sea (with soft reflections) ──
        var seaMid = lerp(hz, Lx.fBack, 0.45);
        function berg(cx, by0, w, h, lean) {
          var pts = [[cx - w * 0.5, by0], [cx - w * 0.42, by0 - h * 0.55], [cx - w * 0.3 + lean, by0 - h * 0.92], [cx - w * 0.05 + lean, by0 - h],
                     [cx + w * 0.18 + lean, by0 - h * 0.86], [cx + w * 0.36, by0 - h * 0.5], [cx + w * 0.5, by0]];
          for (var pass = 0; pass < 2; pass++) {
            f.save();
            if (pass === 0) { f.translate(0, 2 * by0); f.scale(1, -0.55); f.translate(0, by0 * 0.8181818); f.globalAlpha = 0.22; }
            var bgd = f.createLinearGradient(cx - w * 0.5, 0, cx + w * 0.5, 0);
            bgd.addColorStop(0, '#EAF4FF'); bgd.addColorStop(0.45, mixHex('#BFD6F2', teal, 0.12)); bgd.addColorStop(0.55, '#7F9CCB'); bgd.addColorStop(1, '#4F6C9F');
            f.fillStyle = bgd; f.beginPath(); f.moveTo(pts[0][0], pts[0][1]);
            for (var q = 1; q < pts.length; q++) f.lineTo(pts[q][0], pts[q][1]);
            f.closePath(); f.fill();
            if (pass === 1) {
              f.strokeStyle = 'rgba(255,255,255,.7)'; f.lineWidth = 1.2 * unit + 0.4;
              f.beginPath(); f.moveTo(pts[1][0], pts[1][1]); f.lineTo(pts[2][0], pts[2][1]); f.lineTo(pts[3][0], pts[3][1]); f.stroke();
              f.strokeStyle = 'rgba(60,90,150,.35)'; f.lineWidth = 1 * unit + 0.3;
              f.beginPath(); f.moveTo(cx + lean * 0.5, by0 - h * 0.9); f.lineTo(cx + w * 0.06, by0); f.stroke();
            }
            f.restore();
          }
          f.fillStyle = 'rgba(220,236,255,.45)'; f.fillRect(cx - w * 0.5, by0 - 0.5, w, Math.max(1, unit * 1.2));
        }
        berg(W * 0.1, seaMid, s * 0.85, s * 0.5, s * 0.05);
        berg(W * 0.9, lerp(hz, Lx.fBack, 0.3), s * 0.6, s * 0.36, -s * 0.04);
        [[0.33, 0.2, 0.42], [0.62, 0.35, 0.55], [0.78, 0.7, 0.4], [0.22, 0.72, 0.32]].forEach(function (F) {
          var fx0 = W * F[0], fy0 = lerp(hz, Lx.fBack, F[1]), fw = s * F[2] * lerp(0.6, 1, F[1]), fh = s * 0.05 * lerp(0.6, 1, F[1]);
          f.fillStyle = 'rgba(200,220,245,.18)'; f.beginPath(); f.ellipse(fx0, fy0 + fh * 1.6, fw * 0.48, fh * 0.9, 0, 0, TAU); f.fill();
          f.fillStyle = '#5F7FB2'; f.beginPath(); f.ellipse(fx0, fy0 + fh * 0.5, fw * 0.5, fh * 1.05, 0, 0, TAU); f.fill();
          var tg = f.createLinearGradient(0, fy0 - fh, 0, fy0 + fh);
          tg.addColorStop(0, '#F4F9FF'); tg.addColorStop(1, '#C4D6EE');
          f.fillStyle = tg; f.beginPath(); f.ellipse(fx0, fy0, fw * 0.5, fh, 0, 0, TAU); f.fill();
        });

        // ── the big ice floe: front face, top surface, snow lip, reflection ──
        var xL = W * 0.02, xR = W * 0.98, yb = Lx.fBack, yf = Lx.fFront, fh2 = Lx.fWater - Lx.fFront;
        var backE = [], frontE = [], n = 36;
        for (i = 0; i <= n; i++) {
          u = i / n;
          backE.push([lerp(xL + 0.3 * s, xR - 0.3 * s, u), yb + s * (0.022 * Math.sin(u * 17 + 0.5) + 0.016 * Math.sin(u * 41 + 2))]);
          frontE.push([lerp(xR - 0.08 * s, xL + 0.08 * s, u), yf + s * (0.03 * Math.sin(u * 13 + 1.3) + 0.014 * Math.sin(u * 37))]);
        }
        var outline = backE.concat([[xR - 0.05 * s, lerp(yb, yf, 0.3)], [xR, lerp(yb, yf, 0.62)]]).concat(frontE).concat([[xL, lerp(yb, yf, 0.62)], [xL + 0.06 * s, lerp(yb, yf, 0.3)]]);
        // front face (and its reflection)
        var faceTop = frontE.slice().reverse(), face = [];
        for (i = 0; i < faceTop.length; i++) {
          u = i / (faceTop.length - 1);
          var taper = smooth(u / 0.05) * smooth((1 - u) / 0.05);
          face.push([faceTop[i][0], faceTop[i][1] + fh2 * taper * (0.88 + 0.12 * Math.sin(u * 23 + 0.7))]);
        }
        var wl = Lx.fWater;
        for (var pass = 0; pass < 2; pass++) {
          f.save();
          if (!pass) { f.translate(0, 2 * wl); f.scale(1, -0.7); f.translate(0, wl * 0.428571); f.globalAlpha = 0.22; }
          var fg = f.createLinearGradient(0, yf - 0.02 * s, 0, wl);
          fg.addColorStop(0, '#BFDDF7'); fg.addColorStop(0.45, mixHex('#6E98CC', glow, 0.15)); fg.addColorStop(1, '#2F4C82');
          f.fillStyle = fg; f.beginPath(); f.moveTo(faceTop[0][0], faceTop[0][1] - 2);
          for (i = 1; i < faceTop.length; i++) f.lineTo(faceTop[i][0], faceTop[i][1] - 2);
          for (i = face.length - 1; i >= 0; i--) f.lineTo(face[i][0], face[i][1]);
          f.closePath(); f.fill();
          if (pass) {
            f.save(); f.clip();
            for (k = 0; k < 26; k++) {
              var vx2 = lerp(xL + 0.15 * s, xR - 0.15 * s, srnd()), vl = fh2 * (0.3 + srnd() * 0.6);
              f.strokeStyle = k % 3 ? 'rgba(235,246,255,.28)' : 'rgba(40,70,130,.3)'; f.lineWidth = (0.8 + srnd() * 1.6) * unit + 0.3;
              f.beginPath(); f.moveTo(vx2, yf); f.lineTo(vx2 + (srnd() - 0.5) * 0.05 * s, yf + vl); f.stroke();
            }
            f.restore();
          }
          f.restore();
        }
        // water line + foam
        f.strokeStyle = 'rgba(10,25,60,.55)'; f.lineWidth = 2 * unit + 0.6; f.beginPath(); smoothThrough(f, face, false); f.stroke();
        f.strokeStyle = 'rgba(220,240,255,.35)'; f.lineWidth = 1.2 * unit + 0.3;
        f.beginPath(); for (i = 0; i < face.length; i++) { if (i) f.lineTo(face[i][0], face[i][1] + 2 + Math.sin(i * 1.7) * 1.2); else f.moveTo(face[i][0], face[i][1] + 2); } f.stroke();
        // top surface
        var sg = f.createLinearGradient(0, yb, 0, yf);
        sg.addColorStop(0, '#CFDDF2'); sg.addColorStop(0.35, '#E9F1FC'); sg.addColorStop(1, '#FFFFFF');
        f.fillStyle = sg; f.beginPath(); smoothThrough(f, outline, true); f.fill();
        f.save(); f.clip();
        var at = f.createRadialGradient(W / 2, yb, 0, W / 2, yb, W * 0.6);
        at.addColorStop(0, hexA(teal, 0.2)); at.addColorStop(0.5, hexA(mixHex(teal, pink, 0.5), 0.08)); at.addColorStop(1, hexA(pink, 0));
        f.fillStyle = at; f.fillRect(0, yb - s, W, yf - yb + 2 * s);
        // snow drifts
        for (k = 0; k < 9; k++) {
          var dx0 = lerp(xL, xR, (k + 0.2 + srnd() * 0.6) / 9), dy0 = lerp(yb, yf, 0.3 + srnd() * 0.6);
          f.fillStyle = 'rgba(140,165,212,.2)'; f.beginPath(); f.ellipse(dx0, dy0 + 0.02 * s, s * (0.25 + srnd() * 0.3), s * 0.035, 0, 0, TAU); f.fill();
          f.fillStyle = 'rgba(255,255,255,.7)'; f.beginPath(); f.ellipse(dx0 - 0.03 * s, dy0, s * (0.18 + srnd() * 0.2), s * 0.022, 0, 0, TAU); f.fill();
        }
        f.restore();
        f.strokeStyle = 'rgba(120,150,200,.55)'; f.lineWidth = 1.4 * unit + 0.4; f.beginPath(); smoothThrough(f, outline, true); f.stroke();
        f.strokeStyle = 'rgba(255,255,255,.95)'; f.lineWidth = 2.4 * unit + 0.8; f.beginPath(); smoothThrough(f, frontE.slice(2, n - 1), false); f.stroke();
        // frosty glints
        for (k = 0; k < 34; k++) {
          var gx = lerp(xL + 0.2 * s, xR - 0.2 * s, srnd()), gy2 = lerp(yb + 0.04 * s, yf - 0.02 * s, srnd()), gr2 = (0.8 + srnd() * 2.2) * Math.max(0.8, unit);
          f.fillStyle = 'rgba(255,255,255,' + (0.5 + srnd() * 0.5).toFixed(2) + ')'; sparkPath(f, gx, gy2, gr2 * 1.6); f.fill();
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
        aur.width = Math.max(1, Math.ceil(W * AS)); aur.height = Math.max(1, Math.ceil(Lx.hz * AS));
        seaGrad = ctx.createLinearGradient(0, Lx.hz, 0, H);
        seaGrad.addColorStop(0, hexA(mixHex('#0C2146', teal, 0.08), 0.86)); seaGrad.addColorStop(1, 'rgba(5,14,36,.94)');
        buildLayers();
        heartTargets();
      }
      // each ray's place on the aurora heart (super)
      function heartTargets() {
        for (var k = 0; k < RIB.length; k++) {
          RIB[k].ht = [];
          for (var i = 0; i < Lx.nRay; i++) RIB[k].ht.push(hpAt(i / Lx.nRay + RIB[k].hoff));
        }
      }
      fit();
      window.addEventListener('resize', fit);

      // ─── sprites ───
      function mkGlow(c0, c1, c2, c3) {
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, c0); gr.addColorStop(0.2, c1); gr.addColorStop(0.5, c2); gr.addColorStop(1, c3);
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
      }
      var sprIce = mkGlow('rgba(255,255,255,1)', hexA(mixHex(ice, '#FFFFFF', 0.5), 0.8), hexA(ice, 0.25), hexA(ice, 0));
      var sprPink = mkGlow('rgba(255,250,252,1)', hexA(mixHex(heartCol, '#FFFFFF', 0.5), 0.8), hexA(heartCol, 0.25), hexA(heartCol, 0));
      var sprTeal = mkGlow('rgba(240,255,250,1)', hexA(teal, 0.7), hexA(teal, 0.2), hexA(teal, 0));
      // the snowflake-star: a six-point rounded star of ice with a snowflake etched inside
      var FL = 56, flake = document.createElement('canvas');
      flake.width = flake.height = FL * 2 + 16;
      (function () {
        var g = flake.getContext('2d'), c = FL + 8, i, k;
        g.translate(c, c); g.lineJoin = 'round'; g.lineCap = 'round';
        starN(g, 0, 0, FL, 6, 0.56, 0.22, 0);
        var fg = g.createRadialGradient(-FL * 0.25, -FL * 0.3, FL * 0.05, 0, 0, FL);
        fg.addColorStop(0, '#FFFFFF'); fg.addColorStop(0.45, mixHex(ice, '#FFFFFF', 0.6)); fg.addColorStop(1, mixHex(ice, glow, 0.35));
        g.fillStyle = fg; g.fill();
        g.strokeStyle = mixHex(glow, '#3D5FA8', 0.45); g.lineWidth = FL * 0.07; g.stroke();
        g.strokeStyle = hexA(mixHex(glow, '#4C7CC4', 0.55), 0.7); g.lineWidth = FL * 0.065;
        for (k = 0; k < 6; k++) {
          var a = k * TAU / 6 - Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a);
          g.beginPath(); g.moveTo(ca * FL * 0.14, sa * FL * 0.14); g.lineTo(ca * FL * 0.66, sa * FL * 0.66); g.stroke();
          for (i = 0; i < 2; i++) {
            var d = FL * (0.34 + i * 0.17), bl = FL * (0.15 - i * 0.03);
            g.beginPath();
            g.moveTo(ca * d + Math.cos(a + 0.95) * bl, sa * d + Math.sin(a + 0.95) * bl); g.lineTo(ca * d, sa * d);
            g.lineTo(ca * d + Math.cos(a - 0.95) * bl, sa * d + Math.sin(a - 0.95) * bl); g.stroke();
          }
        }
        g.fillStyle = hexA(mixHex(glow, '#4C7CC4', 0.55), 0.75); starN(g, 0, 0, FL * 0.17, 6, 0.6, 0.2, Math.PI / 6); g.fill();
        g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(-FL * 0.3, -FL * 0.42, FL * 0.16, FL * 0.07, -0.6, 0, TAU); g.fill();
      })();

      // ─── particles (fractions + seeds; positions are computed from time) ───
      var stars = [];
      for (var si = 0; si < 30; si++)
        stars.push({ x: Math.random(), y: Math.pow(Math.random(), 1.2) * 0.92, tw: Math.random() * TAU, rate: 1.6 + Math.random() * 4,
                     size: 0.8 + Math.random() * 1.4, col: si % 4 === 0 ? teal : si % 5 === 0 ? accent : '#FFFFFF' });
      var trail = [];
      for (var ti = 0; ti < 24; ti++)
        trail.push({ u: (ti + 0.5) / 24, jx: Math.random() - 0.5, jy: Math.random(), sz: 0.5 + Math.random() * 0.7, tw: Math.random() * TAU,
                     col: [teal, '#FFFFFF', pink, accent, ice][ti % 5] });
      var spray = [];
      for (var pi = 0; pi < 28; pi++)
        spray.push({ q: 0.08 + 0.8 * pi / 28, vx: 0.4 + Math.random() * 0.9, vy: 0.7 + Math.random() * 0.9, sz: 0.4 + Math.random() * 0.8, sp: pi % 3 === 0 });
      var burst = [];
      for (var bi = 0; bi < 14; bi++)
        burst.push({ a: bi / 14 * TAU + Math.random() * 0.2, sp: 0.7 + Math.random() * 0.6, heart: bi % 4 === 1, col: [teal, '#FFFFFF', pink, accent][bi % 4] });
      var snow = [];
      if (isSuper) for (var ni = 0; ni < 70; ni++)
        snow.push({ x: Math.random(), y0: Math.random(), v: 0.05 + Math.random() * 0.09, sw: Math.random() * TAU, swa: 0.2 + Math.random() * 0.5,
                    sz: 0.5 + Math.random() * 0.9, kind: ni % 3, dl: Math.random() * 0.12, col: [ '#FFFFFF', ice, pink, teal, accent ][ni % 5] });
      var loves = [];
      if (isSuper) for (var li = 0; li < 5; li++) loves.push({ at: 0.68 + li * 0.045, dx: (li % 2 ? 1 : -1) * (0.1 + 0.08 * li), sz: 0.9 + 0.25 * (li % 3) });

      // ─── praise + points ───
      var txt = document.createElement('div');
      txt.dir = 'rtl';
      txt.textContent = praise;
      txt.style.cssText =
        'position:absolute;left:50%;top:13%;transform:translate(-50%,-50%) scale(0);opacity:0;' +
        'font-weight:900;white-space:nowrap;text-align:center;will-change:transform,opacity;' +
        'color:' + textCol + ';font-size:' + (isSuper ? 'clamp(34px,8vw,84px)' : 'clamp(28px,5.6vw,58px)') + ';' +
        'text-shadow:0 0 18px ' + hexA(teal, 0.85) + ',0 0 46px ' + hexA(pink, 0.55) + ',0 2px 5px rgba(0,0,0,.45)';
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
      // a fluffy ellipse (scalloped fur edge) added to the current path; cheek > 0 widens the lower half
      function fluffE(cx, cy, rx, ry, rot, n, bump, cheek) {
        var cr = Math.cos(rot), sr = Math.sin(rot), k;
        for (k = 0; k <= n; k++) {
          var a = k / n * TAU + 0.15, w = 1 + cheek * Math.max(0, Math.sin(a)) * Math.abs(Math.cos(a));
          var ex = Math.cos(a) * rx * w, ey = Math.sin(a) * ry;
          var px = cx + ex * cr - ey * sr, py = cy + ex * sr + ey * cr;
          if (!k) ctx.moveTo(px, py);
          else {
            var am = (k - 0.5) / n * TAU + 0.15, wm = 1 + cheek * Math.max(0, Math.sin(am)) * Math.abs(Math.cos(am));
            var mx = Math.cos(am) * (rx * wm + bump), my = Math.sin(am) * (ry + bump);
            ctx.quadraticCurveTo(cx + mx * cr - my * sr, cy + mx * sr + my * cr, px, py);
          }
        }
        ctx.closePath();
      }
      function ellP(P, g) { ctx.moveTo(P[0] + (P[2] + g) * Math.cos(P[4]), P[1] + (P[2] + g) * Math.sin(P[4])); ctx.ellipse(P[0], P[1], P[2] + g, P[3] + g, P[4], 0, TAU); }

      var OUT = '#465479', OUTW = 0.03, EYE = '#1B1F35', NOSE = '#252A3F', EAR_IN = '#F4B6CA', BLUSH = 'rgba(255,128,170,.55)';
      var gFur = ctx.createLinearGradient(0, -1.25, 0, 0.02);
      gFur.addColorStop(0, '#FFFFFF'); gFur.addColorStop(0.45, '#F8FAFF'); gFur.addColorStop(0.8, '#E3EAF6'); gFur.addColorStop(1, '#C6D2E8');
      var gFar = ctx.createLinearGradient(0, -0.4, 0, 0.02);
      gFar.addColorStop(0, '#E0E7F3'); gFar.addColorStop(1, '#B3C2DC');
      var gHi = ctx.createRadialGradient(0, 0, 0, 0, 0, 0.32);
      gHi.addColorStop(0, 'rgba(255,255,255,.85)'); gHi.addColorStop(1, 'rgba(255,255,255,0)');
      var gRimT = ctx.createRadialGradient(-0.85, -1.4, 0.1, -0.85, -1.4, 1.3);
      gRimT.addColorStop(0, hexA(teal, 0.6)); gRimT.addColorStop(0.55, hexA(teal, 0.16)); gRimT.addColorStop(1, hexA(teal, 0));
      var gRimP = ctx.createRadialGradient(0.9, -1.3, 0.1, 0.9, -1.3, 1.2);
      gRimP.addColorStop(0, hexA(pink, 0.5)); gRimP.addColorStop(0.55, hexA(pink, 0.12)); gRimP.addColorStop(1, hexA(pink, 0));
      var gUnder = ctx.createLinearGradient(0, -0.42, 0, 0);
      gUnder.addColorStop(0, 'rgba(90,115,170,0)'); gUnder.addColorStop(1, 'rgba(90,115,170,.3)');
      var gFurM = ctx.createLinearGradient(0, -1.15, 0, 0.02);
      gFurM.addColorStop(0, '#FFFEFA'); gFurM.addColorStop(0.5, '#F7F6F4'); gFurM.addColorStop(0.82, '#E2E5EF'); gFurM.addColorStop(1, '#C2CBDF');

      function eyeOpen(x, y, rx, ry, lx, ly, open, big) {
        var o = Math.max(0.06, Math.min(1, open));
        ctx.save(); ctx.translate(x + lx * 0.012, y + ly * 0.012 + ry * (1 - o) * 0.4); ctx.scale(big, big);
        if (o < 0.2) {
          ctx.strokeStyle = EYE; ctx.lineWidth = 0.022;
          ctx.beginPath(); ctx.arc(0, -ry * 0.4, rx * 1.05, 0.45, Math.PI - 0.45); ctx.stroke();
          ctx.restore(); return;
        }
        ctx.beginPath(); ctx.ellipse(0, 0, rx, ry * o, 0, 0, TAU);
        var eg = ctx.createLinearGradient(0, -ry, 0, ry);
        eg.addColorStop(0, '#2C3354'); eg.addColorStop(1, EYE);
        ctx.fillStyle = eg; ctx.fill();
        ctx.save(); ctx.clip();
        ctx.fillStyle = hexA(teal, 0.55); ctx.beginPath(); ctx.ellipse(0, ry * 0.72, rx * 0.9, ry * 0.42, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = hexA(pink, 0.4); ctx.beginPath(); ctx.ellipse(rx * 0.25, ry * 0.85, rx * 0.5, ry * 0.25, 0, 0, TAU); ctx.fill();
        ctx.restore();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(rx * 0.3, -ry * 0.34 * o, rx * 0.44, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(-rx * 0.34, ry * 0.32 * o, rx * 0.19, 0, TAU); ctx.fill();
        ctx.restore();
      }
      function eyeHappy(x, y, r) {
        ctx.strokeStyle = EYE; ctx.lineWidth = 0.026;
        ctx.beginPath(); ctx.arc(x, y + r * 0.45, r, Math.PI + 0.4, TAU - 0.4); ctx.stroke();
      }
      function noseAt(x, y, w) {
        ctx.beginPath();
        ctx.moveTo(x - w, y - w * 0.45);
        ctx.quadraticCurveTo(x, y - w * 0.8, x + w, y - w * 0.45);
        ctx.quadraticCurveTo(x + w * 0.9, y + w * 0.35, x, y + w * 0.62);
        ctx.quadraticCurveTo(x - w * 0.9, y + w * 0.35, x - w, y - w * 0.45);
        ctx.closePath();
        ctx.fillStyle = NOSE; ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.ellipse(x - w * 0.28, y - w * 0.3, w * 0.32, w * 0.15, -0.2, 0, TAU); ctx.fill();
      }

      // ─── the cub ───
      var stC = { body: [0, 0, 0, 0, 0], head: [0, 0, 0, 0, 0], fN: [0, 0, 0, 0, 0], fF: [0, 0, 0, 0, 0], tail: [0, 0, 0, 0, 0],
                  aN: [0, 0, 0, 0, 0], aF: [0, 0, 0, 0, 0], tmpN: [0, 0, 0, 0, 0], tmpF: [0, 0, 0, 0, 0] };
      function earPos(st, side) {   // head-local ear centre, shifting with the 3/4 turn
        return side > 0 ? [0.235 + st.fx * 0.4, -0.215 + st.fy * 0.2] : [-0.235 + st.fx * 0.8, -0.215 - Math.abs(st.fx) * 0.25 + st.fy * 0.2];
      }
      function cubSil(st, g) {
        var B = st.body, Hd = st.head;
        fluffE(B[0], B[1], B[2] + g, B[3] + g, B[4], 26, 0.01, 0);
        ctx.save(); ctx.translate(Hd[0], Hd[1]); ctx.rotate(Hd[4]);
        fluffE(0, 0, Hd[2] + g, Hd[3] + g, 0, 26, 0.007, 0.1);
        var e1 = earPos(st, 1), e2 = earPos(st, -1);
        ctx.moveTo(e1[0] + 0.09 + g, e1[1]); ctx.arc(e1[0], e1[1], 0.09 + g, 0, TAU);
        ctx.moveTo(e2[0] + 0.088 + g, e2[1]); ctx.arc(e2[0], e2[1], 0.088 + g, 0, TAU);
        ctx.moveTo(0.04 + st.fx + 0.055 + g, -0.285); ctx.arc(0.04 + st.fx, -0.285, 0.055 + g, 0, TAU);   // tuft
        ctx.restore();
      }
      function limb(P, fill, pads) {
        ctx.beginPath(); ellP(P, 0);
        ctx.fillStyle = fill; ctx.fill();
        ctx.lineWidth = 0.026; ctx.strokeStyle = OUT; ctx.stroke();
        if (pads > 0.02) {
          ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(P[4]); ctx.globalAlpha = pads;
          ctx.fillStyle = '#5A5470'; ctx.beginPath(); ctx.ellipse(0, P[3] * 0.18, P[2] * 0.5, P[3] * 0.5, 0, 0, TAU); ctx.fill();
          for (var k = -1; k <= 1; k++) { ctx.beginPath(); ctx.arc(k * P[2] * 0.42, -P[3] * 0.48 + Math.abs(k) * P[3] * 0.12, P[3] * 0.2, 0, TAU); ctx.fill(); }
          ctx.globalAlpha = 1; ctx.restore();
        }
      }
      function heldStar(st) {
        var sx = STAR_AT[0], sy = STAR_AT[1], r = STAR_R * st.starSc;
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = Math.min(1, 0.85 * st.star * st.starGlow);
        ctx.drawImage(sprIce, sx - r * 3.2, sy - r * 3.2, r * 6.4, r * 6.4);
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(st.starRot); ctx.globalAlpha = st.star;
        ctx.drawImage(flake, -r * (FL + 8) / FL, -r * (FL + 8) / FL, r * 2 * (FL + 8) / FL, r * 2 * (FL + 8) / FL);
        ctx.restore();
      }
      function drawCub(x, y, sc, dir, st) {
        var p = st.p, B = st.body, Hd = st.head;
        ctx.save();
        ctx.translate(x, y); ctx.scale(sc * dir, sc);
        ctx.fillStyle = 'rgba(30,50,110,' + (0.26 - 0.6 * st.hop).toFixed(3) + ')';
        ctx.beginPath(); ctx.ellipse(lerp(0, -0.02, p), 0.012, lerp(0.42, 0.8, p) * (1 - st.hop), 0.06, 0, 0, TAU); ctx.fill();
        ctx.translate(0, -st.hop); ctx.rotate(st.rot); ctx.scale(st.sqx, st.sqy);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        var behind = p > 0.5;
        if (!behind) limb(st.tail, gFur, 0);
        if (behind) { limb(st.fF, gFar, 0); limb(st.aF, gFar, 0); }
        ctx.fillStyle = OUT; ctx.beginPath(); cubSil(st, OUTW); ctx.fill();
        ctx.fillStyle = gFur; ctx.beginPath(); cubSil(st, 0);
        ctx.save(); ctx.scale(1, 1 - 0.5 * p); ctx.fill(); ctx.restore();   // lying down: squeeze the fur gradient so the cub stays snowy-white
        ctx.save(); ctx.clip();
        ctx.fillStyle = 'rgba(255,247,232,.6)'; ctx.beginPath(); ctx.ellipse(B[0] + 0.03 * (1 - p), B[1] + 0.06, B[2] * 0.6, B[3] * 0.66, B[4], 0, TAU); ctx.fill();
        ctx.save(); ctx.scale(1, 1 - 0.55 * p); ctx.fillStyle = gUnder; ctx.fillRect(-1, -0.45, 2.2, 0.5); ctx.restore();
        ctx.globalAlpha = Math.min(1, st.rim); ctx.fillStyle = gRimT; ctx.fillRect(-1.2, -1.4, 2.6, 1.5);
        ctx.fillStyle = gRimP; ctx.fillRect(-1.2, -1.4, 2.6, 1.5); ctx.globalAlpha = 1;
        ctx.save(); ctx.translate(Hd[0] - 0.1, Hd[1] - 0.13); ctx.fillStyle = gHi; ctx.fillRect(-0.35, -0.35, 0.7, 0.7); ctx.restore();
        if (st.star > 0) {
          var lg = ctx.createRadialGradient(STAR_AT[0], STAR_AT[1], 0.02, STAR_AT[0], STAR_AT[1], 0.6);
          lg.addColorStop(0, hexA(mixHex(ice, '#FFFFFF', 0.5), 0.75 * st.star * st.starGlow)); lg.addColorStop(1, hexA(ice, 0));
          ctx.fillStyle = lg; ctx.fillRect(-0.7, -1.1, 1.4, 1.1);
        }
        ctx.restore();
        // ears
        ctx.save(); ctx.translate(Hd[0], Hd[1]); ctx.rotate(Hd[4]);
        var e1 = earPos(st, 1), e2 = earPos(st, -1);
        ctx.fillStyle = EAR_IN;
        ctx.beginPath(); ctx.arc(e1[0] - 0.012, e1[1] + 0.012, 0.048, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(e2[0] + 0.012, e2[1] + 0.012, 0.046, 0, TAU); ctx.fill();
        ctx.restore();
        if (behind) limb(st.tail, gFur, 0);
        if (!behind) limb(st.fF, gFur, 1 - p * 2);
        limb(st.fN, gFur, behind ? 0 : 1 - p * 2);
        if (st.star > 0) heldStar(st);
        if (!behind) limb(st.aF, gFur, 0);
        limb(st.aN, gFur, 0);
        // face
        ctx.save(); ctx.translate(Hd[0], Hd[1]); ctx.rotate(Hd[4]);
        var fx = st.fx, fy = st.fy;
        var mx = fx * 1.2, my = 0.09 + fy;
        ctx.fillStyle = '#FFFCF4'; ctx.beginPath(); ctx.ellipse(mx, my, 0.14, 0.1, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(110,130,180,.32)'; ctx.lineWidth = 0.012; ctx.beginPath(); ctx.ellipse(mx, my, 0.14, 0.1, 0, 0.15, Math.PI - 0.15); ctx.stroke();
        var exL = -0.135 + fx * 0.85, exR = 0.135 + fx * 1.1, ey = -0.03 + fy;
        if (st.happy) { eyeHappy(exL, ey, 0.052); eyeHappy(exR, ey, 0.052); }
        else {
          eyeOpen(exL, ey, 0.058 * (1 - Math.max(0, fx) * 1.2), 0.072, st.lx, st.ly, st.open, st.big);
          eyeOpen(exR, ey, 0.058 * (1 + Math.min(0, fx) * 1.2), 0.072, st.lx, st.ly, st.open, st.big);
        }
        ctx.fillStyle = BLUSH;
        ctx.beginPath(); ctx.ellipse(-0.205 + fx * 0.9, 0.075 + fy, 0.056, 0.032, 0, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.ellipse(0.205 + fx * 1.1, 0.075 + fy, 0.056, 0.032, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.7)';
        ctx.beginPath(); ctx.arc(-0.19 + fx * 0.9, 0.066 + fy, 0.01, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(0.22 + fx * 1.1, 0.066 + fy, 0.01, 0, TAU); ctx.fill();
        var nx = fx * 1.28, ny = 0.05 + fy;
        // mouth
        ctx.strokeStyle = EYE; ctx.lineWidth = 0.016;
        var sm = st.smile;
        if (sm < 0.5) {
          ctx.beginPath(); ctx.moveTo(nx, ny + 0.03); ctx.lineTo(nx, ny + 0.052);
          ctx.moveTo(nx - 0.048, ny + 0.05); ctx.quadraticCurveTo(nx - 0.024, ny + 0.078, nx, ny + 0.052);
          ctx.quadraticCurveTo(nx + 0.024, ny + 0.078, nx + 0.048, ny + 0.05); ctx.stroke();
        } else {
          var o = (sm - 0.5) / 0.5;
          ctx.beginPath(); ctx.moveTo(nx - 0.055, ny + 0.048);
          ctx.quadraticCurveTo(nx, ny + 0.065, nx + 0.055, ny + 0.048);
          ctx.quadraticCurveTo(nx + 0.04, ny + 0.1 + 0.04 * o, nx, ny + 0.11 + 0.04 * o);
          ctx.quadraticCurveTo(nx - 0.04, ny + 0.1 + 0.04 * o, nx - 0.055, ny + 0.048);
          ctx.closePath();
          ctx.fillStyle = '#6B2840'; ctx.fill();
          ctx.save(); ctx.clip();
          ctx.fillStyle = '#FF8AA6'; ctx.beginPath(); ctx.ellipse(nx, ny + 0.115 + 0.04 * o, 0.04, 0.03, 0, 0, TAU); ctx.fill();
          ctx.restore();
          ctx.stroke();
        }
        noseAt(nx, ny, 0.05);
        ctx.restore();
        ctx.restore();
      }

      // ─── the mother bear (side view, facing -x; units m, origin on the ice under her middle) ───
      var MLEGS = [[-0.34, 0, 1], [-0.2, Math.PI, 0], [0.38, Math.PI, 1], [0.52, 0, 0]];
      var NECK = [-0.46, -0.74];
      function motherSil(st, g) {
        var by = st.bob;
        fluffE(0.1, -0.53 + by, 0.55 + g, 0.33 + g, -0.03, 30, 0.01, 0);
        fluffE(-0.28, -0.6 + by, 0.3 + g, 0.31 + g, 0, 18, 0.008, 0);
        fluffE(0.45, -0.55 + by, 0.31 + g, 0.31 + g, 0, 18, 0.008, 0);
        ctx.moveTo(0.8 + 0.075 + g, -0.66 + by); ctx.arc(0.8, -0.66 + by, 0.075 + g, 0, TAU);
        ctx.save(); ctx.translate(NECK[0], NECK[1] + by); ctx.rotate(st.head);
        fluffE(-0.2, -0.09, 0.3 + g, 0.275 + g, 0, 24, 0.007, 0.12);
        ctx.moveTo(-0.46 + 0.18 + g, 0.03); ctx.ellipse(-0.46, 0.03, 0.18 + g, 0.125 + g, 0.08, 0, TAU);
        ctx.moveTo(-0.04 + 0.082 + g, -0.31); ctx.arc(-0.04, -0.31, 0.082 + g, 0, TAU);
        ctx.moveTo(-0.27 + 0.074 + g, -0.34); ctx.arc(-0.27, -0.34, 0.074 + g, 0, TAU);
        ctx.restore();
      }
      function mLeg(L, st, fill, g, pass) {
        var a = st.ph + L[1], fx = L[0] + 0.12 * st.amp * Math.sin(a), fy = -0.07 - 0.07 * st.amp * Math.max(0, Math.cos(a));
        ctx.strokeStyle = fill; ctx.lineWidth = 0.22 + 2 * g;
        ctx.beginPath(); ctx.moveTo(L[0], -0.42 + st.bob); ctx.lineTo(fx, fy); ctx.stroke();
        ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(fx - 0.035, fy + 0.012, 0.13 + g, 0.066 + g, 0, 0, TAU); ctx.fill();
        if (pass) {
          ctx.strokeStyle = 'rgba(70,84,121,.55)'; ctx.lineWidth = 0.012;
          ctx.beginPath(); ctx.moveTo(fx - 0.13, fy + 0.03); ctx.lineTo(fx - 0.11, fy - 0.005); ctx.moveTo(fx - 0.075, fy + 0.04); ctx.lineTo(fx - 0.07, fy + 0.005); ctx.stroke();
        }
      }
      function drawMother(x, y, m, st) {
        ctx.save(); ctx.translate(x, y); ctx.scale(m, m);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        ctx.fillStyle = 'rgba(30,50,110,.26)'; ctx.beginPath(); ctx.ellipse(0.08, 0.012, 0.95, 0.07, 0, 0, TAU); ctx.fill();
        var i;
        for (i = 0; i < 4; i++) if (!MLEGS[i][2]) { mLeg(MLEGS[i], st, OUT, OUTW, 0); mLeg(MLEGS[i], st, gFar, 0, 1); }
        ctx.fillStyle = OUT; ctx.beginPath(); motherSil(st, OUTW); ctx.fill();
        for (i = 0; i < 4; i++) if (MLEGS[i][2]) mLeg(MLEGS[i], st, OUT, OUTW, 0);
        ctx.fillStyle = gFurM; ctx.beginPath(); motherSil(st, 0); ctx.fill();
        ctx.save(); ctx.clip();
        ctx.fillStyle = gUnder; ctx.fillRect(-1.2, -0.45, 2.4, 0.5);
        ctx.globalAlpha = Math.min(1, st.rim); ctx.fillStyle = gRimT; ctx.fillRect(-1.3, -1.4, 2.6, 1.5);
        ctx.fillStyle = gRimP; ctx.fillRect(-1.3, -1.4, 2.6, 1.5); ctx.globalAlpha = 1;
        ctx.save(); ctx.translate(-0.05, -0.75); ctx.scale(1.6, 0.8); ctx.fillStyle = gHi; ctx.fillRect(-0.35, -0.35, 0.7, 0.7); ctx.restore();
        ctx.restore();
        for (i = 0; i < 4; i++) if (MLEGS[i][2]) mLeg(MLEGS[i], st, gFurM, 0, 1);
        // head details
        ctx.save(); ctx.translate(NECK[0], NECK[1] + st.bob); ctx.rotate(st.head);
        ctx.fillStyle = EAR_IN; ctx.beginPath(); ctx.arc(-0.055, -0.3, 0.046, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,252,244,.9)'; ctx.beginPath(); ctx.ellipse(-0.47, 0.04, 0.15, 0.095, 0.08, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(110,130,180,.3)'; ctx.lineWidth = 0.012; ctx.beginPath(); ctx.ellipse(-0.46, 0.03, 0.18, 0.125, 0.08, 1.9, 3.7); ctx.stroke();
        if (st.happy) {
          ctx.strokeStyle = EYE; ctx.lineWidth = 0.024;
          ctx.beginPath(); ctx.arc(-0.31, -0.09, 0.048, Math.PI + 0.35, TAU - 0.35); ctx.stroke();
          ctx.lineWidth = 0.014; ctx.beginPath(); ctx.moveTo(-0.266, -0.108); ctx.lineTo(-0.24, -0.128); ctx.moveTo(-0.278, -0.126); ctx.lineTo(-0.26, -0.15); ctx.stroke();
        } else {
          eyeOpen(-0.31, -0.1, 0.047, 0.058, -0.6, 0.4, st.open, 1);
          ctx.strokeStyle = EYE; ctx.lineWidth = 0.014;
          ctx.beginPath(); ctx.moveTo(-0.27, -0.145); ctx.lineTo(-0.244, -0.17); ctx.moveTo(-0.288, -0.155); ctx.lineTo(-0.273, -0.183); ctx.stroke();
        }
        ctx.fillStyle = BLUSH; ctx.beginPath(); ctx.ellipse(-0.27, 0.045, 0.062, 0.033, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = EYE; ctx.lineWidth = 0.016;
        ctx.beginPath(); ctx.moveTo(-0.6, 0.04); ctx.quadraticCurveTo(-0.55, 0.1, -0.48, 0.075); ctx.stroke();
        noseAt(-0.625, -0.005, 0.056);
        ctx.restore();
        ctx.restore();
      }
      function motherNose(x, y, m, st) {
        var c = Math.cos(st.head), sn = Math.sin(st.head), lx = -0.625, ly = -0.005;
        return [x + m * (NECK[0] + lx * c - ly * sn), y + m * (NECK[1] + st.bob + lx * sn + ly * c)];
      }

      // ─── the aurora (drawn on the half-res layer) ───
      function drawAurora(t, bright, he, beat, catchT) {
        ag.setTransform(1, 0, 0, 1, 0, 0);
        ag.clearRect(0, 0, aur.width, aur.height);
        ag.globalCompositeOperation = 'lighter';
        var N = Lx.nRay, i, k, top = Lx.skyTop;
        var wv = catchT > 0 ? catchT / 1000 : -1;
        for (k = 0; k < RIB.length; k++) {
          var R = RIB[k], spr = raySpr[k];
          var e = he > 0 ? easeInOut(clamp01((he - k * 0.12) / 0.76)) : 0, eR = easeOut(clamp01((he - k * 0.12) / 0.6));
          var w = (R.x1 - R.x0) * W / N * 2.2, hr = Lx.hR * R.hs * beat;
          for (i = 0; i < N; i++) {
            var u = i / (N - 1);
            var x = (R.x0 + (R.x1 - R.x0) * u) * W + 0.035 * W * Math.sin(u * 8.5 + t * 0.0009 * R.sp + R.ph);
            var y = top + Lx.skyH * (R.yb + R.amp * Math.sin(u * 5.2 + t * 0.0006 * R.sp + R.ph) + R.amp * 0.45 * Math.sin(u * 14 - t * 0.0014 + R.ph * 2));
            var nz = Math.sin(u * 23 + t * 0.0021 + R.ph * 3);
            var L = Lx.skyH * R.len * (0.74 + 0.26 * nz);
            var en = smooth(Math.min(u, 1 - u) / 0.14);
            var inten = en * (0.28 + 0.72 * Math.pow(0.5 + 0.5 * Math.sin(u * 31 + t * 0.0032 * R.sp + R.ph), 3) + 0.25 * Math.pow(0.5 + 0.5 * Math.sin(u * 67 - t * 0.005 + R.ph), 6)) *
                        (0.72 + 0.28 * Math.sin(u * 9 - t * 0.004 + R.ph));
            if (wv >= 0 && wv < 2) {
              var dd = (Math.abs(x - Lx.hugX) - wv * W * 0.75) / (0.12 * W);
              inten += 1.1 * en * Math.exp(-dd * dd) * Math.exp(-wv * 1.2);
            }
            var ang = 0, ww = w;
            if (e > 0) {
              var hp = R.ht[i], hx = Lx.hcx + hp[0] * hr, hy = Lx.hcy + hp[1] * hr;
              var a0 = Math.atan2(y - Lx.hcy, x - Lx.hcx), r0 = Math.sqrt((x - Lx.hcx) * (x - Lx.hcx) + (y - Lx.hcy) * (y - Lx.hcy));
              var a1 = Math.atan2(hy - Lx.hcy, hx - Lx.hcx), r1 = Math.sqrt((hx - Lx.hcx) * (hx - Lx.hcx) + (hy - Lx.hcy) * (hy - Lx.hcy));
              var da = ((a1 - a0) % TAU + TAU) % TAU;
              var a = a0 + da * e, r = lerp(r0, r1, eR) * (1 - 0.15 * Math.sin(Math.PI * e));
              x = Lx.hcx + Math.cos(a) * r; y = Lx.hcy + Math.sin(a) * r;
              var dx = Lx.hcx - hx, dy = Lx.hcy - hy, dl = Math.sqrt(dx * dx + dy * dy) || 1;
              ang = Math.atan2(dx / dl, -dy / dl) * e;
              L = lerp(L, dl * (0.52 + 0.1 * nz), e);
              ww = lerp(w, hr * 6.6 / N * 2.4, e);
              inten = lerp(inten, 0.62 + 0.2 * nz, e);
            }
            if (y < top + 3) y = top + 3;
            var ca = Math.cos(ang);
            if (ca > 0.05 && y - L * ca < top) L = (y - top) / ca;
            var al = inten * bright * R.al;
            if (al <= 0.01 || L <= 1) continue;
            ag.globalAlpha = al > 1 ? 1 : al;
            var c = ca * AS, sn = Math.sin(ang) * AS;
            ag.setTransform(c, sn, -sn, c, x * AS, y * AS);
            ag.drawImage(spr, -ww / 2, -L, ww, L * 1.176);
          }
        }
        ag.setTransform(1, 0, 0, 1, 0, 0);
        ag.globalAlpha = 1; ag.globalCompositeOperation = 'source-over';
      }
      function heartPath(sc) {
        ctx.beginPath();
        for (var i = 0; i < HP.length; i += 3) {
          var x = Lx.hcx + HP[i][0] * sc, y = Lx.hcy + HP[i][1] * sc;
          if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
        }
        ctx.closePath();
      }

      // cub slide progress → x (inverse used for when trail sparkles are left behind)
      function slidePos(q) { return easeOut((q - 0.06) / 0.94); }
      function slideTimeOf(pos) { return ms(T.slide[0]) + (0.06 + 0.94 * (1 - Math.pow(1 - pos, 1 / 3))) * ms(T.slide[1] - T.slide[0]); }
      function cubXAt(t) {
        var q = prog(t, T.slide);
        return lerp(Lx.startX, Lx.endX, q > 0 ? slidePos(q) : 0);
      }
      // the snowflake-star's path: it drifts down first, then floats in sideways at chest height (never across the face)
      function flX(q) { return lerp(Lx.bornX, Lx.hugX, Math.pow(q, 1.6)) + Math.sin(q * Math.PI * 2) * 0.3 * Lx.s * (1 - q); }
      function flY(q) { return lerp(Lx.bornY, Lx.hugY, 1 - (1 - q) * (1 - q)); }
      function blinkAt(t, at) { var q = (t - ms(at)) / 180; return q > 0 && q < 1 ? Math.abs(Math.cos(q * Math.PI)) : 1; }

      var raf = 0, killed = false, t0 = performance.now();
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280);
        cv.style.opacity = Math.min(clamp01(t / 220), gFade).toFixed(3);
        ctx.clearRect(0, 0, W, H);
        var s = Lx.s, i, k, dir = Lx.dir;
        var tc = ms(T.caught), sinceC = t - tc, sc2 = sinceC / 1000;

        // aurora brightness: wakes up, flares when the star is hugged
        var bright = (0.25 + 0.75 * smooth(t / 700)) * (1 + (sinceC > 0 ? 0.75 * Math.exp(-sc2 * 2.6) + 0.32 * smooth(sc2 * 3) : 0));
        var he = T.heart ? prog(t, T.heart) : 0;
        var hDone = T.heart ? clamp01((t - ms(T.heart[1])) / 350) : 0;
        var hb = T.heart ? (t - ms(T.heart[1])) % 1050 : 0;
        var beat = 1 + (hDone > 0 ? 0.035 * (Math.exp(-hb / 90) + 0.7 * (hb > 230 ? Math.exp(-(hb - 230) / 110) : 0)) : 0);
        if (he > 0) bright *= 1 + 0.25 * he;

        // 1. sky
        ctx.drawImage(back, 0, 0, W, H);
        for (i = 0; i < stars.length; i++) {
          var S = stars[i], kk = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t / 1000 * S.rate + S.tw));
          ctx.fillStyle = hexA(S.col, 0.75 * kk);
          sparkPath(ctx, S.x * W, S.y * Lx.hz, S.size * 2.3 * unit + 0.5); ctx.fill();
        }
        // 2. aurora (+ the heart's glow in super)
        drawAurora(t, bright, he, beat, sinceC);
        ctx.drawImage(aur, 0, 0, aur.width, aur.height, 0, 0, aur.width / AS, aur.height / AS);
        if (he > 0.55) {
          var ha = clamp01((he - 0.55) / 0.45) * (0.85 + 0.15 * (beat - 1) / 0.035);
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          var hgr = ctx.createRadialGradient(Lx.hcx, Lx.hcy - 0.2 * Lx.hR, 0, Lx.hcx, Lx.hcy, Lx.hR * 1.1);
          hgr.addColorStop(0, hexA(mixHex(heartCol, '#FFFFFF', 0.5), 0.55 * ha)); hgr.addColorStop(0.55, hexA(heartCol, 0.26 * ha)); hgr.addColorStop(1, hexA(heartCol, 0.08 * ha));
          heartPath(Lx.hR * beat * 1.02); ctx.fillStyle = hgr; ctx.fill();
          ctx.lineJoin = 'round';
          ctx.strokeStyle = hexA(heartCol, 0.3 * ha); ctx.lineWidth = Lx.hR * 0.09; ctx.stroke();
          ctx.strokeStyle = hexA('#FFFFFF', 0.75 * ha); ctx.lineWidth = Math.max(1.5, 2.2 * unit); ctx.stroke();
          for (k = 0; k < 10; k++) {
            var hpk = hpAt(k / 10 + t * 0.00012), tw2 = 0.5 + 0.5 * Math.sin(t * 0.011 + k * 2.3);
            var hxk = Lx.hcx + hpk[0] * Lx.hR * beat * 1.02, hyk = Lx.hcy + hpk[1] * Lx.hR * beat * 1.02;
            glowDot(sprPink, hxk, hyk, 0.09 * Lx.hR * (0.6 + tw2), 0.7 * ha * tw2);
            ctx.fillStyle = hexA(k % 3 ? '#FFFFFF' : accent, ha * (0.4 + 0.6 * tw2));
            sparkPath(ctx, hxk, hyk, 0.045 * Lx.hR * (0.5 + tw2)); ctx.fill();
          }
          ctx.restore();
        }

        // 3. sea: base, mirrored aurora (wobbling bands), glints
        ctx.fillStyle = seaGrad; ctx.fillRect(0, Lx.hz, W, H - Lx.hz);
        var rh = H - Lx.hz, bh = 3;
        for (var d = 0; d < rh; d += bh) {
          var sy = Lx.hz - 3 - d * 1.35;
          if (sy < Lx.skyTop) break;
          var fall = 1 - d / rh;
          ctx.globalAlpha = 0.55 * fall;
          var wob = Math.sin(d * 0.16 - t * 0.006) * (1.5 + d * 0.05) * unit * 1.6;
          ctx.drawImage(aur, 0, sy * AS, aur.width, bh * 1.35 * AS, wob, Lx.hz + d, W, bh);
        }
        ctx.globalAlpha = 1;
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < 26; i++) {
          var gq = (i + 0.5) / 26, gyy = Lx.hz + 3 + Math.pow((i * 0.618) % 1, 1.3) * (rh - 6);
          var gxx = ((i * 0.381 + 0.13) % 1) * W + Math.sin(t * 0.0011 + i) * 8 * unit;
          var ga = (0.12 + 0.55 * Math.pow(Math.abs(Math.sin(t * 0.0032 + i * 2.1)), 4)) * Math.min(1, bright);
          ctx.fillStyle = hexA(i % 3 === 0 ? pink : i % 3 === 1 ? teal : '#FFFFFF', ga * (0.6 + 0.4 * gq));
          ctx.beginPath(); ctx.ellipse(gxx, gyy, (6 + 10 * ((i * 0.77) % 1)) * unit + 2, Math.max(0.6, 1.1 * unit), 0, 0, TAU); ctx.fill();
        }
        ctx.restore();

        // 4. mountains, icebergs, the big floe
        ctx.drawImage(front, 0, 0, W, H);
        // aurora light pooling on the ice (brighter on the flare, pink under the heart)
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        var lx0 = sinceC > 0 ? Lx.hugX : W / 2;
        var pl = ctx.createRadialGradient(lx0, Lx.gy, 0, lx0, Lx.gy, W * 0.5);
        pl.addColorStop(0, hexA(he > 0 ? mixHex(teal, heartCol, he) : teal, 0.1 * bright)); pl.addColorStop(1, hexA(teal, 0));
        ctx.fillStyle = pl; ctx.fillRect(0, Lx.fBack - s * 0.2, W, Lx.fWater - Lx.fBack + s * 0.2);
        ctx.restore();

        // 5. slide: glossy skid streak, sparkle trail, snow spray
        var qs = prog(t, T.slide), qsit = prog(t, T.sit);
        var cx = cubXAt(t), pos = qs > 0 ? slidePos(qs) : 0;
        if (qs > 0.06) {
          var sa = clamp01(1 - (t - ms(T.slide[1])) / 1200) * 0.9;
          if (sa > 0) {
            var sk = ctx.createLinearGradient(Lx.startX, 0, cx, 0);
            sk.addColorStop(0, 'rgba(255,255,255,0)'); sk.addColorStop(1, 'rgba(255,255,255,' + (0.55 * sa).toFixed(3) + ')');
            ctx.strokeStyle = sk; ctx.lineCap = 'round';
            ctx.lineWidth = s * 0.1; ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.moveTo(Lx.startX, Lx.gy + 0.02 * s); ctx.lineTo(cx - dir * 0.3 * s, Lx.gy + 0.02 * s); ctx.stroke();
            ctx.lineWidth = Math.max(1, s * 0.02); ctx.globalAlpha = 1; ctx.stroke();
          }
        }
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < trail.length; i++) {
          var Tr = trail[i];
          if (Tr.u > pos) continue;
          var age = (t - slideTimeOf(Tr.u)) / 1000;
          if (age < 0) continue;
          var life = 1.3 + Tr.jy * 0.7, ta = clamp01(age * 8) * clamp01((life - age) / 0.5);
          if (ta <= 0) continue;
          var tx = lerp(Lx.startX, Lx.endX, Tr.u) - dir * 0.35 * s + Tr.jx * 0.22 * s, ty = Lx.gy + (Tr.jy * 0.2 - 0.04) * s - age * 0.12 * s;
          var tw = 0.55 + 0.45 * Math.sin(age * 12 + Tr.tw);
          glowDot(sprTeal, tx, ty, 0.12 * s * Tr.sz, 0.45 * ta * tw);
          ctx.fillStyle = hexA(Tr.col, ta * (0.5 + 0.5 * tw));
          sparkPath(ctx, tx, ty, 0.06 * s * Tr.sz * (0.6 + 0.6 * tw)); ctx.fill();
        }
        ctx.restore();
        if (qs > 0 && qsit < 1) {
          for (i = 0; i < spray.length; i++) {
            var Sp = spray[i], tb = ms(T.slide[0]) + Sp.q * ms(T.slide[1] - T.slide[0]), sa2 = (t - tb) / 1000;
            if (sa2 < 0 || sa2 > 0.55) continue;
            var bx = cubXAt(tb) + dir * 0.85 * s, px = bx + dir * Sp.vx * s * sa2, py = Lx.gy - 0.04 * s - Sp.vy * s * sa2 + 2.6 * s * sa2 * sa2;
            var pa = 1 - sa2 / 0.55;
            ctx.fillStyle = 'rgba(255,255,255,' + (0.9 * pa).toFixed(3) + ')';
            if (Sp.sp) { sparkPath(ctx, px, py, 0.05 * s * Sp.sz); ctx.fill(); }
            else { ctx.beginPath(); ctx.arc(px, py, 0.025 * s * Sp.sz + 0.5, 0, TAU); ctx.fill(); }
          }
        }

        // 6. super: mother bear walks in and nuzzles
        var mSt = null, mx = 0;
        if (T.walk && t > ms(T.walk[0])) {
          var qw = prog(t, T.walk), we = 1 - Math.pow(1 - qw, 2);
          mx = lerp(Lx.mStart, Lx.mX, we);
          var dist = (Lx.mStart - mx) / Lx.m;
          var bowQ = easeInOut(prog(t, T.bow)), rq = prog(t, T.rub);
          mSt = { ph: dist * 3.3, amp: clamp01((1 - qw) * 5), bob: -0.018 * Math.abs(Math.sin(dist * 3.3)) * clamp01((1 - qw) * 5),
                  head: -0.24 * bowQ - (rq > 0 && rq < 1 ? 0.07 * Math.sin(rq * TAU * 2.5) * Math.sin(Math.PI * rq) : 0) + 0.03 * Math.sin(t * 0.003) * (1 - bowQ),
                  happy: t > ms(T.bow[0]) + 220, open: blinkAt(t, T.walk[0] + 0.12), rim: 0.17 * Math.min(1.6, bright) };
          drawMother(mx, Lx.gy, Lx.m, mSt);
        }

        // 7. the cub
        var p = 0, hop = 0;
        if (qs > 0 && qsit <= 0) { var qh = clamp01(qs / 0.16); p = easeInOut(qh); hop = Math.sin(Math.PI * qh) * 0.16; }
        else if (qsit > 0) { p = 1 - easeInOut(qsit); hop = Math.sin(Math.PI * qsit) * 0.12; }
        var sq = qsit >= 1 ? Math.exp(-(t - ms(T.sit[1])) / 120) * Math.sin((t - ms(T.sit[1])) * 0.03) * 0.06 : 0;
        blend(P_SIT.body, P_SLD.body, p, stC.body); blend(P_SIT.head, P_SLD.head, p, stC.head);
        blend(P_SIT.fN, P_SLD.fN, p, stC.fN); blend(P_SIT.fF, P_SLD.fF, p, stC.fF); blend(P_SIT.tail, P_SLD.tail, p, stC.tail);
        if (p > 0.5) { var kick = Math.sin(t * 0.035) * 0.25 * p; stC.fN[4] += kick; stC.fF[4] -= kick; }
        var rr = easeInOut(prog(t, T.reach)), hugW = sinceC > 0 ? clamp01(easeOutBack(clamp01(sinceC / 200))) : 0;
        blend(A_REST.aN, A_SLD.aN, p, stC.tmpN); blend(A_REST.aF, A_SLD.aF, p, stC.tmpF);
        blend(stC.tmpN, A_REACH.aN, rr * (1 - hugW), stC.aN); blend(stC.tmpF, A_REACH.aF, rr * (1 - hugW), stC.aF);
        blend(stC.aN, A_HUG.aN, hugW, stC.aN); blend(stC.aF, A_HUG.aF, hugW, stC.aF);
        // falling snowflake-star
        var qf = prog(t, T.fall), fx2 = 0, fy2 = 0, frot = 0;
        if (qf > 0 && qf < 1) {
          fx2 = flX(qf); fy2 = flY(qf);
          frot = 0.45 * Math.sin(qf * Math.PI * 2);
        }
        // where the cub looks (world → local, mirrored by dir)
        var hx0 = cx + stC.head[0] * s * dir, hy0 = Lx.gy + stC.head[1] * s;
        var lkx = 0, lky = -1;
        if (qf > 0 && qf < 1) { var ddx = fx2 - hx0, ddy = fy2 - hy0, dl2 = Math.sqrt(ddx * ddx + ddy * ddy) || 1; lkx = ddx / dl2 * dir; lky = ddy / dl2; }
        var lookUp = easeInOut(prog(t, T.look));
        var fxv = lerp(0.02, 0.085, p), fyv = lerp(-0.045 * lookUp, 0.01, p);
        if (qf > 0 && qf < 1 && p < 0.5) { fxv = 0.04 * lkx; fyv = 0.03 * lky - 0.01; }
        var wr = 0, turn = T.turn ? easeInOut(prog(t, T.turn)) : 0;
        if (sinceC > 0) {
          var hugE = clamp01(sinceC / 250);
          fxv = lerp(fxv, 0, hugE); fyv = lerp(fyv, 0.01, hugE);
          wr = 0.07 * Math.sin(sinceC * 0.0055) * Math.exp(-sinceC / 2600) * (1 - turn);
        }
        if (turn > 0) {
          fxv = lerp(fxv, 0.05 * dir, turn);
          var rq2 = prog(t, T.rub);
          wr = lerp(wr, 0.1 + (rq2 > 0 && rq2 < 1 ? 0.03 * Math.sin(rq2 * TAU * 2.5) : 0), easeInOut(prog(t, T.bow)));
        }
        stC.head[4] += lerp(-0.07 * lookUp, -0.05, p) * (sinceC > 0 ? 0 : 1);
        stC.p = p; stC.hop = hop; stC.rot = wr * dir; stC.sqx = 1 - sq * 0.6; stC.sqy = 1 + sq;
        stC.fx = fxv; stC.fy = fyv; stC.lx = lkx; stC.ly = lky;
        var happyNow = (p > 0.3) || (sinceC > 160 && !(T.open && t > ms(T.open) && t < ms(T.open + 0.15))) ;
        if (T.open && t > ms(T.open + 0.15)) happyNow = true;
        if (T.turn && t > ms(T.turn[0]) && t < ms(T.bow[0]) + 150) happyNow = false;
        stC.happy = happyNow;
        stC.open = blinkAt(t, T.blink) * (T.open ? blinkAt(t, T.open + 0.09) : 1);
        stC.big = sinceC > 0 && sinceC < 160 ? 1.15 : 1;
        stC.smile = p > 0.3 || sinceC > 0 ? 1 : 0.2;
        stC.rim = 0.55 * Math.min(1.8, bright);
        stC.star = sinceC > 0 ? 1 : 0;
        stC.starSc = 1 + (sinceC > 0 ? 0.25 * Math.exp(-sc2 * 6) * Math.sin(sc2 * 30) : 0) + 0.03 * Math.sin(t * 0.006);
        stC.starGlow = 0.85 + 0.15 * Math.sin(t * 0.005) + (sinceC > 0 ? 0.8 * Math.exp(-sc2 * 3) : 0);
        stC.starRot = Math.sin(t * 0.002) * 0.12;
        var stx = cx + (-STAR_AT[1]) * stC.sqy * Math.sin(wr) * s, sty = Lx.gy - (-STAR_AT[1] * stC.sqy * Math.cos(wr) + hop) * s;
        if (sinceC > 0) {   // the hugged star back-lights the cub with a soft halo
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          glowDot(sprIce, stx, sty - 0.1 * s, s * (1.1 + 0.05 * Math.sin(t * 0.005)), 0.46 * clamp01(sinceC / 300) * stC.starGlow);
          ctx.restore();
        }
        drawCub(cx, Lx.gy, s, dir, stC);
        if (sinceC > 0) {   // …and glints orbit it
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          var oa = clamp01(sinceC / 400);
          for (k = 0; k < 4; k++) {
            var ang2 = t * 0.0024 + k * TAU / 4, orx = stx + Math.cos(ang2) * 0.32 * s, ory = sty + Math.sin(ang2) * 0.12 * s - 0.02 * s;
            var front2 = Math.sin(ang2) > -0.2 ? 1 : 0.35, tw3 = 0.6 + 0.4 * Math.sin(t * 0.013 + k * 1.7);
            ctx.fillStyle = hexA(k % 2 ? '#FFFFFF' : (k ? pink : teal), oa * front2 * tw3);
            sparkPath(ctx, orx, ory, s * 0.045 * tw3); ctx.fill();
          }
          ctx.restore();
        }

        // 8. the snowflake-star: twinkles awake in the aurora, then drifts down in a zigzag
        var qtw = clamp01((t - ms(T.twinkle)) / (ms(T.fall[0]) - ms(T.twinkle)));
        if (qtw > 0 && qf <= 0) {
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          glowDot(sprIce, Lx.bornX, Lx.bornY, s * (0.15 + 0.4 * qtw), 0.9 * qtw);
          ctx.fillStyle = 'rgba(255,255,255,' + qtw.toFixed(3) + ')';
          sparkPath(ctx, Lx.bornX, Lx.bornY, s * 0.2 * easeOutBack(qtw)); ctx.fill();
          ctx.restore();
        }
        if (qf > 0 && qf < 1) {
          var fr = STAR_R * s * lerp(0.75, 1, qf);
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          for (k = 1; k <= 5; k++) {
            var qk = Math.max(0, qf - k * 0.025), tkx = flX(qk), tky = flY(qk);
            glowDot(sprIce, tkx, tky, fr * (1.6 - k * 0.18), 0.32 * (1 - k / 6));
          }
          glowDot(sprIce, fx2, fy2, fr * 3.6, 0.85);
          ctx.restore();
          ctx.save(); ctx.translate(fx2, fy2); ctx.rotate(frot);
          ctx.drawImage(flake, -fr * (FL + 8) / FL, -fr * (FL + 8) / FL, fr * 2 * (FL + 8) / FL, fr * 2 * (FL + 8) / FL);
          ctx.restore();
          if (qf < 0.15) {
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            glowDot(sprIce, Lx.bornX, Lx.bornY, s * 0.55, 0.9 * (1 - qf / 0.15));
            ctx.restore();
          }
        }
        // catch: flash, ring, sparkles + tiny hearts
        if (sinceC > 0 && sinceC < 1000) {
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          var cq = clamp01(sinceC / 480);
          if (cq < 1) glowDot(sprIce, Lx.hugX, Lx.hugY, s * (0.3 + 0.6 * easeOut(cq)), 0.9 * (1 - cq));
          for (k = 0; k < 2; k++) {
            var rq3 = (sinceC - k * 120) / 620;
            if (rq3 <= 0 || rq3 >= 1) continue;
            ctx.strokeStyle = hexA(k ? pink : teal, 0.8 * Math.pow(1 - rq3, 1.4));
            ctx.lineWidth = (1 + 3 * (1 - rq3)) * unit * 1.4 + 0.5;
            ctx.beginPath(); ctx.arc(Lx.hugX, Lx.hugY, s * (0.2 + 0.55 * easeOut(rq3)), 0, TAU); ctx.stroke();
          }
          ctx.restore();
          var bq = clamp01(sinceC / 900);
          for (k = 0; k < burst.length; k++) {
            var Bu = burst[k], br = s * (0.22 + 0.5 * Bu.sp * easeOut(bq));
            var bxp = Lx.hugX + Math.cos(Bu.a) * br, byp = Lx.hugY + Math.sin(Bu.a) * br * 0.8 - bq * 0.15 * s;
            ctx.fillStyle = hexA(Bu.col, 1 - bq);
            if (Bu.heart) heartShape(ctx, bxp, byp, s * 0.045 * (1 - bq * 0.4));
            else sparkPath(ctx, bxp, byp, s * 0.05 * (1 - bq * 0.5));
            ctx.fill();
          }
        }

        // 9. super: little hearts rise from the nuzzle
        if (mSt) {
          var nose = motherNose(mx, Lx.gy, Lx.m, mSt);
          for (k = 0; k < loves.length; k++) {
            var Lv = loves[k], lq = (t - ms(Lv.at)) / 1100;
            if (lq <= 0 || lq >= 1) continue;
            var lxp = nose[0] - 0.05 * s + Lv.dx * s * easeOut(lq) + Math.sin(lq * 9 + k) * 0.04 * s, lyp = nose[1] - 0.1 * s - lq * 0.75 * s;
            var la = clamp01(lq * 6) * (1 - lq);
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            glowDot(sprPink, lxp, lyp, 0.16 * s * Lv.sz, 0.6 * la);
            ctx.restore();
            ctx.fillStyle = hexA(k % 2 ? heartCol : mixHex(heartCol, '#FFFFFF', 0.35), la);
            heartShape(ctx, lxp, lyp, 0.06 * s * Lv.sz * easeOutBack(clamp01(lq * 4)));
            ctx.fill();
          }
        }

        // 10. super: a soft snow of sparkles
        if (T.snow && t > ms(T.snow)) {
          var sn0 = (t - ms(T.snow)) / 1000, span = H - Lx.skyTop;
          for (k = 0; k < snow.length; k++) {
            var Sn = snow[k], sAge = sn0 - Sn.dl * 4;
            if (sAge <= 0) continue;
            var syy = Lx.skyTop + ((Sn.y0 * span + sAge * Sn.v * span) % span);
            var sxx = Sn.x * W + Math.sin(sAge * 1.6 + Sn.sw) * Sn.swa * 0.12 * s;
            var sal = clamp01(sAge * 2.5) * clamp01((syy - Lx.skyTop) / 40) * (0.6 + 0.4 * Math.sin(sAge * 5 + Sn.sw));
            var ssz = 0.04 * s * Sn.sz;
            if (Sn.kind === 0) {
              ctx.strokeStyle = hexA(Sn.col, sal); ctx.lineWidth = Math.max(1, ssz * 0.28);
              ctx.beginPath();
              for (var a3 = 0; a3 < 3; a3++) { var aa = a3 * Math.PI / 3 + sAge; ctx.moveTo(sxx - Math.cos(aa) * ssz, syy - Math.sin(aa) * ssz); ctx.lineTo(sxx + Math.cos(aa) * ssz, syy + Math.sin(aa) * ssz); }
              ctx.stroke();
            } else if (Sn.kind === 1) {
              ctx.fillStyle = hexA(Sn.col, sal); sparkPath(ctx, sxx, syy, ssz * 1.3); ctx.fill();
            } else {
              glowDot(sprIce, sxx, syy, ssz * 1.8, 0.5 * sal);
              ctx.fillStyle = hexA('#FFFFFF', sal); ctx.beginPath(); ctx.arc(sxx, syy, ssz * 0.32 + 0.5, 0, TAU); ctx.fill();
            }
          }
        }

        // 11. praise + points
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
        back.width = back.height = 0; front.width = front.height = 0; aur.width = aur.height = 0;
        flake.width = flake.height = 0;
        sprIce = sprPink = sprTeal = null; raySpr = null;
      };
    }
  });
})();
