/* success-otter-hands.js — מסך הצלחה: לוּטְרוֹת יָד בְּיָד 🦦
   ים לילי מואר בירח: גלים רכים מתגלגלים, יער אצות קֶלְפּ מתנועע מתחת לפני המים,
   שביל ירח נוצץ על המים וירח גדול ורך על קו האופק. שתי לוטרות ים פרוותיות וחמודות
   (פנים בהירות, עיניים שחורות ונוצצות, אף קטן, כריות שפם, סומק ורגלי שחייה קטנות)
   צפות על הגב ומחזיקות ידיים כדי לא להיסחף זו מזו. על הבטן של אחת מונחת צדפה, והיא
   מקישה עליה באבן — טַק, טַק, טַק עם ניצוצות — עד שהצדפה נפתחת וחושפת פנינה זוהרת.
   הפנינה מרחפת אל החברה, שתיהן נדלקות משמחה, ויד ביד הן מסתובבות לאט זו סביב זו
   סביב הפנינה, בעוד טבעות אור מתפשטות על פני המים.
   בסופר: גור לוטרה פרוותי ישן על הבטן של אמא, סרט של אצה זהובה עוטף את כל המשפחה
   כמו שמיכה, בועות זוהרות עולות מהים ומתקבצות ללב מעליהן, וכוכב נופל חוצה את השמיים.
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
  var seed = 1;
  function srnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function sr(a, b) { return a + srnd() * (b - a); }

  // ─── colours: the clam-cracker (left), her friend / the mum (right), the pup ───
  var OA = { fur: '#7E5034', furLt: '#AD7C58', furDk: '#4E2F1C', head: '#D8BC9A', face: '#F7EAD6', faceSh: '#E0C7A6', line: '#26150A',
             paw: '#3E2617', nose: '#24140C', blush: 'rgba(255,118,140,', earIn: '#5A3826' };
  var OB = { fur: '#956142', furLt: '#C49470', furDk: '#5F3D26', head: '#E3CAAB', face: '#FBF0E0', faceSh: '#E6D0B2', line: '#2C1A0D',
             paw: '#4A2E1C', nose: '#28170D', blush: 'rgba(255,118,150,', earIn: '#664330' };
  var OP = { fur: '#C9A27E', furLt: '#EDD5B8', furDk: '#987052', head: '#F1E1CB', face: '#FFF7EA', faceSh: '#EBD9BF', line: '#3A2414',
             paw: '#6A4630', nose: '#33200F', blush: 'rgba(255,120,150,', earIn: '#8A6248' };

  // the bubble heart (super): 24 points spaced evenly along the classic heart curve
  var HEART = (function () {
    var N = 720, xs = [], ys = [], cl = [0], i, j = 0, k;
    for (i = 0; i <= N; i++) {
      var t = i / N * TAU, sn = Math.sin(t);
      xs.push(16 * sn * sn * sn);
      ys.push(-(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)));
      if (i) cl.push(cl[i - 1] + Math.sqrt((xs[i] - xs[i - 1]) * (xs[i] - xs[i - 1]) + (ys[i] - ys[i - 1]) * (ys[i] - ys[i - 1])));
    }
    var tot = cl[N], pts = [], out = [], top = 1e9, bot = -1e9;
    for (k = 0; k < 24; k++) {
      var want = tot * k / 24;
      while (cl[j + 1] < want) j++;
      var f = (want - cl[j]) / ((cl[j + 1] - cl[j]) || 1);
      pts.push([lerp(xs[j], xs[j + 1], f), lerp(ys[j], ys[j + 1], f)]);
    }
    for (k = 0; k < N; k += 10) out.push([xs[k], ys[k]]);
    for (k = 0; k <= N; k++) { top = Math.min(top, ys[k]); bot = Math.max(bot, ys[k]); }
    return { pts: pts, out: out, top: top, bot: bot };
  })();

  window.SUCCESS.styles.push({
    name: 'otter-hands',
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
      var seaHi = mixHex('#9FD8FF', glow, 0.35), seaMid = mixHex('#1E3F72', glow, 0.18), seaDk = mixHex('#071630', primary, 0.08);
      var pearlC = mixHex('#FFF1F7', primary, 0.08);

      // ─── timeline (fractions of dur) ───
      var T = isSuper
        ? { taps: [0.08, 0.13, 0.18], open: [0.225, 0.26], show: [0.255, 0.31], joy: 0.3, spin: [0.31, 0.5], txt: 0.25,
            wrap: [0.5, 0.62], rise: [0.56, 0.7], gather: [0.66, 0.79], heart: 0.79, star: [0.6, 0.72], pupSmile: 0.82 }
        : { taps: [0.13, 0.23, 0.33], open: [0.39, 0.44], show: [0.43, 0.51], joy: 0.5, spin: [0.5, 0.78], txt: 0.36 };
      var TAPD = 0.045 * 2700;    // one tap (ms): quick strike + lift
      function ms(f) { return f * dur; }
      function prog(t, r) { return r ? clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)) : 0; }

      // ─── canvas, DPR-aware, re-fitted on resize; static scenery pre-rendered off-DOM ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var back = document.createElement('canvas'), kelpF = document.createElement('canvas'), kelpN = document.createElement('canvas');
      var over = document.createElement('canvas'), canopy = document.createElement('canvas');
      var W = 0, H = 0, unit = 1, DPR = 1, s = 100;
      var Lx = {};
      var UP = isSuper ? 1.5 : 1.26, DOWN = 0.95;

      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        var top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        s = Math.min((H * 0.985 - top) / (UP + DOWN), W / 2.4, H * 0.3);
        var extra = Math.max(0, H * 0.985 - top - (UP + DOWN) * s);
        Lx.top = top; Lx.cx = W / 2;
        Lx.cy = top + UP * s + extra * 0.5;              // the pair's centre (they spin around it)
        Lx.hor = Lx.cy - 0.86 * s - extra * 0.15;        // sea horizon, just above their heads
        // super: the bubble heart over them
        Lx.hk = 0.8 * s / 32;
        Lx.hcx = Lx.cx; Lx.hcy = Lx.cy - 0.64 * s - HEART.bot * Lx.hk;
        // the moon rests on the horizon, to the right (in super it keeps clear of the heart)
        var mrMax = Math.min(0.44 * s, (Lx.hor - top - 4) / 1.75);
        if (isSuper) mrMax = Math.min(mrMax, Math.max(0.16 * s, (W - Lx.cx - 0.47 * s) / 2.3));
        Lx.mr = Math.max(8, mrMax);
        Lx.mx = Math.min(W - Lx.mr * 1.25, Lx.cx + 1.05 * s);
        Lx.my = Lx.hor - Lx.mr * 0.72;
        Lx.hp = HEART.pts.map(function (p) { return [Lx.hcx + p[0] * Lx.hk, Lx.hcy + p[1] * Lx.hk]; });
      }

      // ─── static scenery ───
      function kelpStrand(c, x0, yb, yt, w, col, rim, sd) {
        seed = sd;
        var n = 22, i, pts = [], ph = sr(0, TAU), amp = w * sr(1.2, 2.2);
        for (i = 0; i <= n; i++) {
          var u = i / n, y = lerp(yb, yt, u);
          pts.push([x0 + Math.sin(u * 5 + ph) * amp * (0.3 + u), y]);
        }
        c.lineCap = 'round'; c.lineJoin = 'round';
        // long ruffled blades floating upward (behind the stipe), alternating sides, each on a little gas bulb
        for (i = 2; i < n; i += 2) {
          var p = pts[i], u2 = i / n, side = (i / 2) % 2 ? 1 : -1, L = w * sr(6.5, 9.5) * (1.15 - u2 * 0.45), a = -Math.PI / 2 + side * sr(0.3, 0.6);
          var ca = Math.cos(a), sa = Math.sin(a), nx = -sa, ny = ca, k, bx0 = p[0] + ca * w * 1.2, by0 = p[1] + sa * w * 1.2;
          c.beginPath(); c.moveTo(bx0, by0);
          for (k = 1; k <= 12; k++) {
            var uk = k / 12, hw = L * 0.16 * Math.sin(Math.PI * Math.pow(uk, 0.7)) * (1 + 0.18 * Math.sin(uk * 26)), cv2 = side * L * 0.12 * uk * uk;
            c.lineTo(bx0 + ca * L * uk + nx * (hw + cv2), by0 + sa * L * uk + ny * (hw + cv2));
          }
          for (k = 11; k >= 1; k--) {
            var uj = k / 12, hw2 = L * 0.16 * Math.sin(Math.PI * Math.pow(uj, 0.7)) * (1 + 0.18 * Math.sin(uj * 23 + 1)), cv3 = side * L * 0.12 * uj * uj;
            c.lineTo(bx0 + ca * L * uj - nx * (hw2 - cv3), by0 + sa * L * uj - ny * (hw2 - cv3));
          }
          c.closePath();
          c.fillStyle = col; c.fill();
          c.strokeStyle = rim; c.lineWidth = Math.max(0.7, w * 0.14); c.stroke();
          c.fillStyle = rim; c.beginPath(); c.arc(bx0, by0, w * 0.6, 0, TAU); c.fill();
        }
        c.strokeStyle = col; c.lineWidth = w;
        c.beginPath(); for (i = 0; i <= n; i++) { if (i) c.lineTo(pts[i][0], pts[i][1]); else c.moveTo(pts[i][0], pts[i][1]); } c.stroke();
        c.strokeStyle = rim; c.lineWidth = Math.max(0.6, w * 0.25); c.stroke();
      }
      function floatingKelp(c, x, y, L, ang, sd) {   // a golden blade lying on the surface, with bulbs
        seed = sd;
        c.save(); c.translate(x, y); c.scale(1, 0.5);       // lying flat on the water (perspective squash)
        c.lineJoin = 'round';
        for (var b = 0; b < 3; b++) {                        // three ruffled blades fanning from one bulb
          var a = ang + (b - 1) * 0.5 + sr(-0.12, 0.12), Lb = L * sr(0.72, 1), ca = Math.cos(a), sa = Math.sin(a), nx = -sa, ny = ca, k;
          c.beginPath(); c.moveTo(ca * L * 0.05, sa * L * 0.05);
          for (k = 1; k <= 14; k++) {
            var u = k / 14, hw = Lb * 0.13 * Math.sin(Math.PI * Math.pow(u, 0.65)) + Math.sin(u * 30) * Lb * 0.014;
            c.lineTo(ca * Lb * u + nx * hw, sa * Lb * u + ny * hw);
          }
          for (k = 13; k >= 1; k--) {
            var u2 = k / 14, hw2 = Lb * 0.13 * Math.sin(Math.PI * Math.pow(u2, 0.65)) + Math.sin(u2 * 27 + 1) * Lb * 0.014;
            c.lineTo(ca * Lb * u2 - nx * hw2, sa * Lb * u2 - ny * hw2);
          }
          c.closePath();
          var g = c.createLinearGradient(0, 0, ca * Lb, sa * Lb);
          g.addColorStop(0, 'rgba(150,128,44,.95)'); g.addColorStop(0.5, 'rgba(196,170,72,.9)'); g.addColorStop(1, 'rgba(160,140,58,.75)');
          c.fillStyle = g; c.fill();
          c.lineWidth = Math.max(1, L * 0.016); c.strokeStyle = 'rgba(46,40,10,.55)'; c.stroke();
          c.strokeStyle = 'rgba(255,240,170,.4)'; c.lineWidth = Math.max(1, L * 0.014);
          c.beginPath(); c.moveTo(ca * L * 0.08, sa * L * 0.08); c.lineTo(ca * Lb * 0.9, sa * Lb * 0.9); c.stroke();
        }
        c.restore();
        c.fillStyle = '#B9A044'; c.strokeStyle = 'rgba(46,40,10,.65)'; c.lineWidth = Math.max(1, L * 0.014);
        c.beginPath(); c.arc(x, y, L * 0.065, 0, TAU); c.fill(); c.stroke();
        c.fillStyle = 'rgba(255,250,205,.7)'; c.beginPath(); c.arc(x - L * 0.022, y - L * 0.022, L * 0.022, 0, TAU); c.fill();
      }

      function buildLayers() {
        var lay = [back, kelpF, kelpN, over, canopy], i, x, y;
        for (i = 0; i < lay.length; i++) { lay[i].width = cv.width; lay[i].height = cv.height; }
        var b = back.getContext('2d'), kf = kelpF.getContext('2d'), kn = kelpN.getContext('2d'), o = over.getContext('2d'), cp = canopy.getContext('2d');
        [b, kf, kn, o, cp].forEach(function (c) { c.setTransform(DPR, 0, 0, DPR, 0, 0); });
        seed = 2024;
        var top = Lx.top, hor = Lx.hor, mx = Lx.mx, my = Lx.my, mr = Lx.mr;
        // sky band: a soft glow rising to the horizon, stars
        var sk = b.createLinearGradient(0, top, 0, hor);
        sk.addColorStop(0, hexA(glow, 0)); sk.addColorStop(0.55, hexA(mixHex(glow, primary, 0.4), 0.07)); sk.addColorStop(1, hexA(mixHex(glow, '#FFFFFF', 0.25), 0.24));
        b.fillStyle = sk; b.fillRect(0, top, W, hor - top + 1);
        for (i = 0; i < 70; i++) {
          x = srnd() * W; y = top + srnd() * (hor - top);
          b.fillStyle = 'rgba(255,255,255,' + sr(0.15, 0.55).toFixed(2) + ')';
          b.beginPath(); b.arc(x, y, sr(0.4, 1.1) * Math.max(0.8, unit), 0, TAU); b.fill();
        }
        // the moon, resting on the horizon
        var hg = b.createRadialGradient(mx, my, mr * 0.9, mx, my, mr * 2.1);
        hg.addColorStop(0, 'rgba(255,246,222,.3)'); hg.addColorStop(0.3, 'rgba(255,240,214,.1)'); hg.addColorStop(1, 'rgba(255,240,214,0)');
        b.fillStyle = hg; b.fillRect(mx - mr * 2.2, my - mr * 2.2, mr * 4.4, mr * 2.2 + (hor - my));
        // (the halo fades out before the clear line, so nothing glows behind the praise)
        var er = b.createLinearGradient(0, top - 20, 0, top + 14);
        er.addColorStop(0, 'rgba(0,0,0,1)'); er.addColorStop(1, 'rgba(0,0,0,0)');
        b.globalCompositeOperation = 'destination-out'; b.fillStyle = er; b.fillRect(0, 0, W, top + 14);
        b.globalCompositeOperation = 'source-over';
        b.save(); b.beginPath(); b.rect(0, 0, W, hor); b.clip();
        var dg = b.createRadialGradient(mx - mr * 0.3, my - mr * 0.35, mr * 0.1, mx, my, mr);
        dg.addColorStop(0, '#FFFFF6'); dg.addColorStop(0.6, mixHex('#FBF1DA', accent, 0.1)); dg.addColorStop(1, mixHex('#E9D9B4', accent, 0.18));
        b.fillStyle = dg; b.beginPath(); b.arc(mx, my, mr, 0, TAU); b.fill();
        b.fillStyle = 'rgba(200,184,150,.2)';
        [[-0.32, -0.2, 0.26, 0.2], [0.22, 0.12, 0.3, 0.22], [0.4, -0.38, 0.12, 0.1], [-0.45, 0.25, 0.1, 0.08], [0.05, -0.55, 0.09, 0.07]].forEach(function (q) {
          b.beginPath(); b.ellipse(mx + q[0] * mr, my + q[1] * mr, q[2] * mr, q[3] * mr, 0.3, 0, TAU); b.fill();
        });
        b.strokeStyle = 'rgba(255,255,240,.55)'; b.lineWidth = Math.max(1, mr * 0.025);
        b.beginPath(); b.arc(mx, my, mr * 0.985, 0, TAU); b.stroke();
        b.restore();
        // the deep sea (kelp is drawn over it, then a translucent surface over the kelp)
        var sg = b.createLinearGradient(0, hor, 0, H);
        sg.addColorStop(0, mixHex(seaMid, seaHi, 0.25)); sg.addColorStop(0.3, seaMid); sg.addColorStop(1, seaDk);
        b.fillStyle = sg; b.fillRect(0, hor, W, H - hor + 2);

        // ── kelp forest under the surface: a far layer and a near layer (each sways as one) ──
        var colF = mixHex('#1C4A48', glow, 0.12), rimF = hexA(mixHex('#5FB79A', glow, 0.3), 0.45);
        for (i = 0; i < 9; i++) {
          x = (i + 0.5) / 9 * W + sr(-0.2, 0.2) * s;
          kelpStrand(kf, x, H + 0.1 * s, hor + (0.1 + 0.25 * srnd()) * s, Math.max(2, 0.035 * s), colF, rimF, 100 + i * 17);
        }
        var colN = mixHex('#1F5B45', glow, 0.08), rimN = hexA(mixHex('#7ED6A0', glow, 0.25), 0.5);
        [[0.06, 0.45], [0.27, 0.9], [0.73, 0.85], [0.94, 0.5], [0.5, 1.2]].forEach(function (q, j) {
          kelpStrand(kn, W * q[0], H + 0.2 * s, Lx.cy - q[1] * s * 0.5, Math.max(3, 0.055 * s), colN, rimN, 500 + j * 31);
        });
        // ── translucent sea surface: the kelp sinks under it; a moon-path glow; horizon shine ──
        var og = o.createLinearGradient(0, hor, 0, H);
        og.addColorStop(0, hexA(mixHex(seaMid, seaHi, 0.35), 0.92)); og.addColorStop(0.25, hexA(seaMid, 0.62)); og.addColorStop(1, hexA(seaDk, 0.42));
        o.fillStyle = og; o.fillRect(0, hor, W, H - hor + 2);
        o.save(); o.translate(mx, hor); o.scale(Math.max(0.45 * s, mr * 1.4), H - hor);
        var mp = o.createRadialGradient(0, 0, 0, 0, 0, 1);
        mp.addColorStop(0, 'rgba(255,246,215,.32)'); mp.addColorStop(0.5, 'rgba(255,240,205,.1)'); mp.addColorStop(1, 'rgba(255,240,205,0)');
        o.fillStyle = mp; o.beginPath(); o.arc(0, 0, 1, 0, Math.PI); o.fill(); o.restore();
        o.strokeStyle = hexA(mixHex(seaHi, '#FFFFFF', 0.5), 0.55); o.lineWidth = Math.max(1, 1.4 * unit);
        o.beginPath(); o.moveTo(0, hor + 0.5); o.lineTo(W, hor + 0.5); o.stroke();
        var hz = o.createLinearGradient(0, hor - 0.1 * s, 0, hor + 0.25 * s);
        hz.addColorStop(0, hexA(seaHi, 0)); hz.addColorStop(0.4, hexA(seaHi, 0.16)); hz.addColorStop(1, hexA(seaHi, 0));
        o.fillStyle = hz; o.fillRect(0, hor - 0.1 * s, W, 0.35 * s);
        // ── floating kelp around them (the otters' bed) ──
        var cx = Lx.cx, cy = Lx.cy;
        cp.globalAlpha = 0.75;
        floatingKelp(cp, Math.max(cx - 1.2 * s, W * 0.1), cy + 0.45 * s, 0.5 * s, Math.PI + 0.15, 7);
        floatingKelp(cp, Math.min(cx + 1.15 * s, W * 0.9), cy + 0.7 * s, 0.48 * s, -0.1, 8);
        cp.globalAlpha = 1;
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
      var spark = mkGlow('rgba(255,255,255,1)', 'rgba(255,250,220,.8)', 'rgba(255,236,170,.22)', 'rgba(255,236,170,0)');
      var pearlGlow = mkGlow('rgba(255,255,255,1)', hexA(mixHex(pearlC, pink, 0.25), 0.85), hexA(mixHex(pink, glow, 0.4), 0.25), hexA(glow, 0));
      var ringGlow = mkGlow(hexA(mixHex(glow, '#FFFFFF', 0.6), 1), hexA(glow, 0.6), hexA(glow, 0.18), hexA(glow, 0));
      var pinkGlow = mkGlow('rgba(255,250,252,1)', hexA(mixHex(pink, '#FFFFFF', 0.5), 0.8), hexA(pink, 0.26), hexA(pink, 0));
      var bubbleSpr = (function () {
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d');
        var gr = g.createRadialGradient(32, 32, 6, 32, 32, 32);
        gr.addColorStop(0, hexA(mixHex(glow, '#FFFFFF', 0.4), 0.0)); gr.addColorStop(0.45, hexA(mixHex(glow, '#FFFFFF', 0.4), 0.18));
        gr.addColorStop(0.6, hexA(mixHex(glow, '#FFFFFF', 0.6), 0.75)); gr.addColorStop(0.7, hexA(glow, 0.25)); gr.addColorStop(1, hexA(glow, 0));
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
        g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(24, 22, 5, 3, -0.6, 0, TAU); g.fill();
        g.beginPath(); g.arc(38, 40, 1.6, 0, TAU); g.fill();
        return c;
      })();
      var heartSpr = (function () {
        var c = document.createElement('canvas'); c.width = c.height = 96;
        var g = c.getContext('2d');
        var gr = g.createRadialGradient(48, 50, 0, 48, 50, 48);
        gr.addColorStop(0, hexA(pink, 0.5)); gr.addColorStop(0.45, hexA(pink, 0.16)); gr.addColorStop(1, hexA(pink, 0));
        g.fillStyle = gr; g.fillRect(0, 0, 96, 96);
        var hg2 = g.createLinearGradient(30, 28, 62, 72);
        hg2.addColorStop(0, '#FFFFFF'); hg2.addColorStop(0.35, mixHex(pink, '#FFFFFF', 0.45)); hg2.addColorStop(1, mixHex(pink, '#D0306E', 0.25));
        heartShape(g, 48, 50, 24); g.fillStyle = hg2; g.fill();
        g.lineWidth = 2.2; g.strokeStyle = 'rgba(255,255,255,.85)'; g.stroke();
        g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(38, 40, 5.5, 3.4, -0.6, 0, TAU); g.fill();
        return c;
      })();

      // ─── particles ───
      var twk = [];
      for (var si = 0; si < 22; si++)
        twk.push({ x: Math.random(), y: Math.random(), tw: rnd(0, TAU), rate: rnd(2, 4.5), size: rnd(0.8, 1.5), col: si % 3 === 0 ? glow : si % 4 === 0 ? accent : '#FFFFFF' });
      var glints = [];
      for (var gi = 0; gi < 46; gi++) glints.push({ v: Math.pow(Math.random(), 1.4), j: rnd(-1, 1), ph: rnd(0, TAU), rate: rnd(3, 7), w: rnd(0.6, 1.4) });
      var bubs = [];
      if (isSuper) for (var bi = 0; bi < HEART.pts.length; bi++) {
        var ba = bi / HEART.pts.length * TAU + rnd(-0.15, 0.15), br = rnd(0.75, 1.25);
        bubs.push({ u: Math.cos(ba) * br, v: Math.sin(ba) * br * 0.55, dl: rnd(0, 0.4), sz: rnd(0.032, 0.05), ph: rnd(0, TAU), wob: rnd(0.04, 0.08) });
      }
      var extraB = [];
      if (isSuper) for (var ei = 0; ei < 14; ei++) extraB.push({ u: rnd(-1.6, 1.6), v: rnd(-0.2, 0.9), t0: rnd(0, 1), sp: rnd(0.25, 0.45), sz: rnd(0.02, 0.04), ph: rnd(0, TAU) });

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
      // a fluffy ellipse: n soft bumps around it (clockwise, like ellipse())
      function fluff(cx, cy, rx, ry, n, amp, a0) {
        for (var i = 0; i <= n; i++) {
          var a = a0 + i / n * TAU, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
          if (!i) ctx.moveTo(x, y);
          else { var am = a - Math.PI / n; ctx.quadraticCurveTo(cx + Math.cos(am) * rx * (1 + amp), cy + Math.sin(am) * ry * (1 + amp), x, y); }
        }
        ctx.closePath();
      }
      function capsule(ax, ay, ar, bx, by, br) {
        var dx = bx - ax, dy = by - ay, d = Math.sqrt(dx * dx + dy * dy) || 1e-6, nx = -dy / d, ny = dx / d;
        ctx.moveTo(ax - nx * ar, ay - ny * ar); ctx.lineTo(bx - nx * br, by - ny * br);
        ctx.lineTo(bx + nx * br, by + ny * br); ctx.lineTo(ax + nx * ar, ay + ny * ar); ctx.closePath();
        circ(ax, ay, ar); circ(bx, by, br);
      }

      // eyes: E { mode 0 open / 1 closed ‿ / 2 happy ^, big, lx, ly }
      function otterEye(ex, ey, rx, ry, side, E, C) {
        ctx.lineCap = 'round';
        if (E.mode === 1 || E.mode === 2) {
          var cy0 = E.mode === 1 ? ey - ry * 0.3 : ey + ry * 0.45;
          ctx.strokeStyle = C.line; ctx.lineWidth = 0.022;
          ctx.beginPath();
          if (E.mode === 1) ctx.arc(ex, cy0, rx * 1.15, 0.35, Math.PI - 0.35); else ctx.arc(ex, cy0, rx * 1.15, Math.PI + 0.4, TAU - 0.4);
          ctx.stroke();
          return;
        }
        var bg = E.big || 1; rx *= bg; ry *= bg;
        ctx.save();
        ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0, 0, TAU);
        var g = ctx.createRadialGradient(ex - rx * 0.2, ey - ry * 0.3, rx * 0.1, ex, ey, ry * 1.05);
        g.addColorStop(0, '#3A2A2E'); g.addColorStop(0.6, '#120A0C'); g.addColorStop(1, '#050203');
        ctx.fillStyle = g; ctx.fill();
        ctx.clip();
        ctx.fillStyle = hexA(mixHex('#8A6AA0', glow, 0.4), 0.55); ctx.beginPath(); ctx.ellipse(ex + E.lx * rx * 0.2, ey + ry * 0.66, rx * 0.72, ry * 0.32, 0, 0, TAU); ctx.fill();
        var hx = ex + E.lx * rx * 0.25, hy = ey + E.ly * ry * 0.22;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.ellipse(hx - rx * 0.26, hy - ry * 0.3, rx * 0.42, ry * 0.36, -0.35, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(hx + rx * 0.36, hy + ry * 0.32, rx * 0.17, 0, TAU); ctx.fill();
        if (E.sp) { sparkPath(ctx, hx + rx * 0.3, hy - ry * 0.5, rx * 0.28 * E.sp); ctx.fill(); }
        ctx.restore();
        ctx.strokeStyle = C.line; ctx.lineWidth = 0.016;
        ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
        ctx.lineWidth = 0.013;
        var lx0 = ex + side * rx * 0.95, ly0 = ey - ry * 0.35;
        ctx.beginPath(); ctx.moveTo(lx0, ly0); ctx.lineTo(lx0 + side * 0.028, ly0 - 0.018); ctx.stroke();
      }

      // ─── one sea otter floating on her back, seen from above; units 1 = s, head toward −y ───
      // O: x, y, rot, k, C, E, look, smile (0..1), open (happy open mouth 0..1), blush, outer [x,y] paw, inner [x,y] paw,
      //    side (+1: friend is to her right), pup, clam, pebble
      function otterSil(O) {
        ctx.beginPath();
        fluff(0, 0.04, 0.3, 0.36, 18, 0.06, 0.1);        // broad fluffy chest + tummy
        fluff(0, 0.36, 0.215, 0.22, 12, 0.07, 0.3);      // hips, tapering to the tail
        fluff(0, -0.42, 0.25, 0.215, 16, 0.065, 0.2);    // big round head
        circ(-0.228, -0.47, 0.042); circ(0.228, -0.47, 0.042);   // little ears, low on the sides
      }
      function foot(x, y, ang, C) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
        ctx.beginPath(); ctx.moveTo(0, -0.03);
        ctx.quadraticCurveTo(0.06, -0.06, 0.12, -0.05); ctx.quadraticCurveTo(0.15, 0, 0.12, 0.05);
        ctx.quadraticCurveTo(0.06, 0.06, 0, 0.03); ctx.closePath();
        ctx.fillStyle = C.paw; ctx.fill(); ctx.lineWidth = 0.018; ctx.strokeStyle = C.line; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,230,210,.3)'; ctx.lineWidth = 0.01;
        ctx.beginPath(); ctx.moveTo(0.03, -0.01); ctx.lineTo(0.11, -0.03); ctx.moveTo(0.03, 0.01); ctx.lineTo(0.115, 0.02); ctx.stroke();
        ctx.restore();
      }
      function armPaw(sx, sy, px, py, C, hold) {
        ctx.beginPath(); capsule(sx, sy, 0.062, px, py, 0.05);
        ctx.fillStyle = C.line; ctx.fill(); ctx.lineWidth = 0.036; ctx.strokeStyle = C.line; ctx.stroke();
        var ag = ctx.createLinearGradient(sx, sy, px, py);
        ag.addColorStop(0, C.fur); ag.addColorStop(1, C.furDk);
        ctx.fillStyle = ag; ctx.fill();
        ctx.beginPath(); ctx.ellipse(px, py, 0.058, 0.05, Math.atan2(py - sy, px - sx), 0, TAU);
        ctx.fillStyle = C.paw; ctx.fill(); ctx.lineWidth = 0.016; ctx.strokeStyle = C.line; ctx.stroke();
        ctx.fillStyle = 'rgba(255,230,210,.28)'; ctx.beginPath(); ctx.ellipse(px - 0.015, py - 0.018, 0.022, 0.012, -0.5, 0, TAU); ctx.fill();
      }
      function shellPath(open) {      // a scallop, hinge at (0, 0.5), fan rim over the top (unit size)
        ctx.beginPath();
        ctx.moveTo(-0.3, 0.5);
        ctx.lineTo(-0.5, 0.42); ctx.lineTo(-0.48, 0.3);
        var n = 7, a0 = Math.PI + 0.62, a1 = TAU - 0.62, i;
        ctx.lineTo(Math.cos(a0) * 0.95, Math.sin(a0) * 0.9 + 0.08);
        for (i = 0; i < n; i++) {
          var aa = lerp(a0, a1, i / n), ab = lerp(a0, a1, (i + 1) / n), am = (aa + ab) / 2;
          ctx.quadraticCurveTo(Math.cos(am) * 1.12, Math.sin(am) * 1.06 + 0.08, Math.cos(ab) * 0.95, Math.sin(ab) * 0.9 + 0.08);
        }
        ctx.lineTo(0.48, 0.3); ctx.lineTo(0.5, 0.42); ctx.lineTo(0.3, 0.5);
        ctx.closePath();
      }
      function drawShell(sc, flip, inner) {    // flip: 1 closed lid … −0.65 flipped open (rotated about the hinge)
        ctx.save(); ctx.translate(0, 0.5 * sc); ctx.scale(sc, sc * flip); ctx.translate(0, -0.5);
        shellPath();
        var g = ctx.createLinearGradient(0, -0.9, 0, 0.5);
        if (inner) { g.addColorStop(0, '#FFF5FA'); g.addColorStop(0.6, mixHex('#FFD6E6', pink, 0.25)); g.addColorStop(1, mixHex('#E8A6C8', primary, 0.2)); }
        else { g.addColorStop(0, mixHex('#FFC9DD', pink, 0.3)); g.addColorStop(0.55, mixHex('#E98FB4', pink, 0.3)); g.addColorStop(1, mixHex('#B3608C', primary, 0.2)); }
        ctx.fillStyle = g; ctx.fill();
        ctx.lineWidth = 0.07 / Math.max(0.3, Math.abs(flip)); ctx.strokeStyle = '#5C2240';
        ctx.lineJoin = 'round'; ctx.stroke();
        // ribs fanning from the hinge
        ctx.strokeStyle = inner ? 'rgba(220,150,190,.45)' : 'rgba(120,40,80,.45)'; ctx.lineWidth = 0.045;
        for (var i = 1; i < 7; i++) {
          var a = lerp(Math.PI + 0.62, TAU - 0.62, i / 7);
          ctx.beginPath(); ctx.moveTo(0, 0.42); ctx.lineTo(Math.cos(a) * 0.9, Math.sin(a) * 0.85 + 0.08); ctx.stroke();
        }
        if (!inner) { ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(-0.3, -0.45, 0.22, 0.09, -0.5, 0, TAU); ctx.fill(); }
        ctx.restore();
      }

      function drawOtter(O) {
        var C = O.C, i;
        ctx.save();
        ctx.translate(O.x, O.y); ctx.rotate(O.rot); ctx.scale(O.k, O.k);
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        // water: a soft shadow, ripples spreading from her sides, the flat tail trailing just under the surface
        ctx.fillStyle = 'rgba(2,10,26,.3)'; ctx.beginPath(); ell(0.03, 0.1, 0.37, 0.58, 0); ctx.fill();
        ctx.lineWidth = 0.016;
        for (i = 0; i < 3; i++) {
          var rf = (O.wv * 0.12 + i / 3) % 1, ro = 0.03 + 0.13 * rf;
          ctx.strokeStyle = hexA(mixHex(seaHi, '#FFFFFF', 0.3), 0.42 * (1 - rf) * Math.min(1, rf * 5));
          ctx.beginPath();
          ctx.ellipse(0, 0.1, 0.31 + ro, 0.5 + ro, 0, -0.75, 0.75);
          ctx.moveTo((0.31 + ro) * Math.cos(Math.PI - 0.75), 0.1 + (0.5 + ro) * Math.sin(Math.PI - 0.75));
          ctx.ellipse(0, 0.1, 0.31 + ro, 0.5 + ro, 0, Math.PI - 0.75, Math.PI + 0.75);
          ctx.stroke();
        }
        ctx.save(); ctx.translate(0, 0.52); ctx.rotate(0.06 * Math.sin(O.wv * 0.7));
        ctx.beginPath(); ctx.moveTo(-0.07, 0); ctx.quadraticCurveTo(-0.1, 0.22, 0, 0.36); ctx.quadraticCurveTo(0.1, 0.22, 0.07, 0); ctx.closePath();
        ctx.fillStyle = hexA(mixHex(C.furDk, seaMid, 0.35), 0.85); ctx.fill();
        ctx.lineWidth = 0.02; ctx.strokeStyle = hexA(C.line, 0.6); ctx.stroke();
        ctx.restore();
        // silhouette (outline pass) + fur
        otterSil(O); ctx.fillStyle = C.line; ctx.fill(); ctx.lineWidth = 0.05; ctx.strokeStyle = C.line; ctx.stroke();
        var fg = ctx.createLinearGradient(-0.3, 0, 0.3, 0);
        fg.addColorStop(0, C.furDk); fg.addColorStop(0.3, C.fur); fg.addColorStop(0.7, C.fur); fg.addColorStop(1, C.furDk);
        ctx.fillStyle = fg; ctx.fill();
        ctx.save(); ctx.clip();
        // tummy + chest: lighter, fluffy
        var tg = ctx.createRadialGradient(0, 0.0, 0.02, 0, 0.08, 0.32);
        tg.addColorStop(0, C.furLt); tg.addColorStop(0.7, hexA(C.furLt, 0.55)); tg.addColorStop(1, hexA(C.furLt, 0));
        ctx.fillStyle = tg; ctx.beginPath(); fluff(0, 0.06, 0.21, 0.3, 14, 0.06, 0); ctx.fill();
        // the pale, grizzled head of a sea otter, melting into the brown neck
        var hg = ctx.createRadialGradient(0, -0.43, 0.04, 0, -0.4, 0.34);
        hg.addColorStop(0, C.head); hg.addColorStop(0.6, C.head); hg.addColorStop(0.82, hexA(C.head, 0.45)); hg.addColorStop(1, hexA(C.head, 0));
        ctx.fillStyle = hg; ctx.fillRect(-0.4, -0.8, 0.8, 0.7);
        // moonlight from the top-right
        var mg = ctx.createRadialGradient(0.3, -0.5, 0.05, 0.2, -0.3, 0.8);
        mg.addColorStop(0, 'rgba(235,240,255,.2)'); mg.addColorStop(1, 'rgba(235,240,255,0)');
        ctx.fillStyle = mg; ctx.fillRect(-0.5, -0.8, 1, 1.4);
        // fur tufts along the sides
        ctx.strokeStyle = hexA(C.furDk, 0.6); ctx.lineWidth = 0.014;
        for (i = 0; i < 6; i++) {
          var fy = -0.12 + i * 0.09, fx = (i % 2 ? 0.215 : -0.225) * (i > 3 ? 0.85 : 1);
          ctx.beginPath(); ctx.moveTo(fx, fy); ctx.quadraticCurveTo(fx + (fx > 0 ? 0.03 : -0.03), fy + 0.03, fx, fy + 0.06); ctx.stroke();
        }
        // her hips sit lower in the water: a little deeper, cooler shade toward the tail
        var wg = ctx.createLinearGradient(0, 0.3, 0, 0.6);
        wg.addColorStop(0, hexA(C.furDk, 0)); wg.addColorStop(1, hexA(mixHex(C.furDk, seaMid, 0.3), 0.75));
        ctx.fillStyle = wg; ctx.fillRect(-0.4, 0.3, 0.8, 0.4);
        ctx.restore();
        // ears: small and dark
        ctx.fillStyle = C.earIn; ctx.beginPath(); circ(-0.226, -0.47, 0.02); circ(0.226, -0.47, 0.02); ctx.fill();
        // hind feet poking up out of the water
        foot(-0.11, 0.47, 2.0, C); foot(0.11, 0.47, 1.14, C);
        // what lies on her tummy (the clam / the sleeping pup)
        if (O.clam) drawClam(O.clam);
        if (O.pup) drawPup(O.pup);
        // arms: the inner one holds her friend's paw, the outer one taps / cuddles
        var sd = O.side;
        if (O.pebble) {
          var pb = O.pebble;
          ctx.fillStyle = '#8E95A8'; ctx.beginPath(); ctx.ellipse(O.outer[0] + pb[0], O.outer[1] + pb[1], 0.05, 0.04, 0.4, 0, TAU); ctx.fill();
          ctx.lineWidth = 0.014; ctx.strokeStyle = '#2B2F3C'; ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(O.outer[0] + pb[0] - 0.015, O.outer[1] + pb[1] - 0.015, 0.016, 0.009, 0.4, 0, TAU); ctx.fill();
        }
        armPaw(-0.17 * sd, -0.17, O.outer[0], O.outer[1], C);
        if (O.inner) armPaw(0.17 * sd, -0.17, O.inner[0], O.inner[1], C);
        // head + face
        drawFace(O, C);
        ctx.restore();
      }
      function drawFace(O, C) {
        var lk = O.look * 0.035, i;
        // pale face mask
        var fg = ctx.createRadialGradient(lk, -0.42, 0.02, lk, -0.36, 0.22);
        fg.addColorStop(0, mixHex(C.face, '#FFFFFF', 0.3)); fg.addColorStop(0.7, C.face); fg.addColorStop(1, hexA(C.face, 0.2));
        ctx.fillStyle = fg; ctx.beginPath(); fluff(lk * 0.6, -0.365, 0.19, 0.16, 14, 0.06, 0); ctx.fill();
        // blush
        var bl = O.blush;
        ctx.fillStyle = C.blush + (0.35 + 0.45 * bl).toFixed(3) + ')';
        ctx.beginPath(); ell(lk - 0.155, -0.36, 0.05, 0.03, 0); ell(lk + 0.155, -0.36, 0.05, 0.03, 0); ctx.fill();
        // eyes
        otterEye(lk - 0.1, -0.435, 0.05, 0.062, -1, O.E, C);
        otterEye(lk + 0.1, -0.435, 0.05, 0.062, 1, O.E, C);
        // whisker pads, whiskers
        ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ell(lk - 0.042, -0.322, 0.05, 0.034, 0); ell(lk + 0.042, -0.322, 0.05, 0.034, 0); ctx.fill();
        ctx.fillStyle = hexA(C.line, 0.4);
        ctx.beginPath(); for (i = -1; i <= 1; i += 2) { circ(lk + i * 0.035, -0.33, 0.006); circ(lk + i * 0.055, -0.322, 0.006); circ(lk + i * 0.04, -0.312, 0.006); } ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 0.008;
        ctx.beginPath();
        for (i = -1; i <= 1; i += 2) {
          ctx.moveTo(lk + i * 0.08, -0.33); ctx.quadraticCurveTo(lk + i * 0.13, -0.345, lk + i * 0.18, -0.335);
          ctx.moveTo(lk + i * 0.08, -0.318); ctx.quadraticCurveTo(lk + i * 0.13, -0.318, lk + i * 0.175, -0.305);
        }
        ctx.stroke();
        // nose
        ctx.beginPath(); ctx.moveTo(lk - 0.038, -0.372); ctx.quadraticCurveTo(lk, -0.39, lk + 0.038, -0.372);
        ctx.quadraticCurveTo(lk + 0.035, -0.35, lk, -0.342); ctx.quadraticCurveTo(lk - 0.035, -0.35, lk - 0.038, -0.372); ctx.closePath();
        ctx.fillStyle = C.nose; ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ell(lk - 0.012, -0.374, 0.014, 0.006, 0); ctx.fill();
        // mouth: ω, or a happy open smile
        ctx.strokeStyle = C.line; ctx.lineWidth = 0.013;
        if (O.open > 0.05) {
          var oh = 0.035 * O.open;
          ctx.beginPath(); ctx.moveTo(lk - 0.035, -0.318); ctx.quadraticCurveTo(lk, -0.316 + oh * 2.2, lk + 0.035, -0.318); ctx.closePath();
          ctx.fillStyle = '#5A1E22'; ctx.fill();
          ctx.save(); ctx.clip(); ctx.fillStyle = '#FF8E9A'; ctx.beginPath(); ctx.ellipse(lk, -0.318 + oh * 1.6, 0.025, oh * 0.8, 0, 0, TAU); ctx.fill(); ctx.restore();
          ctx.stroke();
        } else {
          var sm = O.smile;
          ctx.beginPath(); ctx.moveTo(lk, -0.342); ctx.lineTo(lk, -0.326);
          ctx.moveTo(lk - 0.04, -0.33 - 0.008 * sm); ctx.quadraticCurveTo(lk - 0.02, -0.31 + 0.006 * sm, lk, -0.326);
          ctx.quadraticCurveTo(lk + 0.02, -0.31 + 0.006 * sm, lk + 0.04, -0.33 - 0.008 * sm); ctx.stroke();
        }
        // head shine
        ctx.fillStyle = 'rgba(255,245,230,.3)'; ctx.beginPath(); ell(lk * 0.4 - 0.07, -0.56, 0.08, 0.03, -0.3); ctx.fill();
      }

      // the clam on her tummy: Q { x, y, sc, jig, flip (1 closed → −0.65 open), glow }
      function drawClam(Q) {
        ctx.save(); ctx.translate(Q.x, Q.y); ctx.rotate(Q.rot || 0); ctx.scale(1 + Q.jig, 1 - Q.jig * 0.6);
        ctx.fillStyle = 'rgba(40,10,30,.3)'; ctx.beginPath(); ell(0.01, 0.03, Q.sc * 1.05, Q.sc * 0.85, 0); ctx.fill();
        drawShell(Q.sc, 1, Q.flip < 0.98);              // bottom valve (inside shows once it opens)
        if (Q.flip < 0.98 && Q.pearl) {
          ctx.fillStyle = 'rgba(160,60,110,.25)'; ctx.beginPath(); ell(0, -0.02 * Q.sc, Q.sc * 0.42, Q.sc * 0.3, 0); ctx.fill();
        }
        drawShell(Q.sc, Q.flip, Q.flip < 0);            // lid
        ctx.restore();
      }
      function drawPearl(x, y, r, gA, t) {
        ctx.globalCompositeOperation = 'lighter';
        glowDot(pearlGlow, x, y, r * (4.2 + 0.4 * Math.sin(t * 0.006)) * gA, 0.85 * Math.min(1, gA));
        ctx.globalCompositeOperation = 'source-over';
        var g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
        g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.5, pearlC); g.addColorStop(0.85, mixHex('#F2D4EA', glow, 0.25)); g.addColorStop(1, mixHex('#C9A8D8', glow, 0.3));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
        ctx.lineWidth = Math.max(0.8, r * 0.08); ctx.strokeStyle = 'rgba(120,80,140,.5)'; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.beginPath(); ctx.ellipse(x - r * 0.35, y - r * 0.38, r * 0.28, r * 0.17, -0.6, 0, TAU); ctx.fill();
        ctx.fillStyle = hexA(mixHex(glow, pink, 0.5), 0.35); ctx.beginPath(); ctx.ellipse(x + r * 0.2, y + r * 0.45, r * 0.5, r * 0.22, 0.2, 0, TAU); ctx.fill();
      }
      // the pup asleep on mum's tummy: P { x, y, br (breathing), smile }
      function drawPup(P) {
        var C = OP;
        var pk = 1.32 * (1 + 0.03 * P.br);
        ctx.save(); ctx.translate(P.x, P.y); ctx.scale(pk, pk);
        ctx.beginPath(); fluff(0, 0.06, 0.15, 0.17, 14, 0.12, 0); fluff(0, -0.1, 0.13, 0.115, 12, 0.13, 0.2);
        circ(-0.122, -0.13, 0.026); circ(0.122, -0.13, 0.026);
        ctx.fillStyle = C.line; ctx.fill(); ctx.lineWidth = 0.03; ctx.strokeStyle = C.line; ctx.stroke();
        var g = ctx.createRadialGradient(0, -0.02, 0.02, 0, 0.04, 0.24);
        g.addColorStop(0, C.furLt); g.addColorStop(1, C.fur);
        ctx.fillStyle = g; ctx.fill();
        ctx.save(); ctx.clip();
        var hg = ctx.createRadialGradient(0, -0.1, 0.02, 0, -0.09, 0.17);
        hg.addColorStop(0, C.head); hg.addColorStop(0.65, C.head); hg.addColorStop(1, hexA(C.head, 0));
        ctx.fillStyle = hg; ctx.fillRect(-0.2, -0.3, 0.4, 0.3);
        ctx.restore();
        ctx.fillStyle = C.earIn; ctx.beginPath(); circ(-0.122, -0.13, 0.012); circ(0.122, -0.13, 0.012); ctx.fill();
        ctx.fillStyle = C.face; ctx.beginPath(); fluff(0, -0.08, 0.105, 0.085, 12, 0.1, 0); ctx.fill();
        var E1 = { mode: 1 };
        otterEye(-0.05, -0.105, 0.025, 0.03, -1, E1, C); otterEye(0.05, -0.105, 0.025, 0.03, 1, E1, C);
        ctx.fillStyle = C.blush + (0.55 + 0.25 * P.smile).toFixed(3) + ')';
        ctx.beginPath(); ell(-0.075, -0.07, 0.028, 0.016, 0); ell(0.075, -0.07, 0.028, 0.016, 0); ctx.fill();
        ctx.fillStyle = C.nose; ctx.beginPath(); ell(0, -0.08, 0.017, 0.011, 0); ctx.fill();
        ctx.strokeStyle = C.line; ctx.lineWidth = 0.009;
        ctx.beginPath(); ctx.moveTo(-0.018, -0.062 - 0.004 * P.smile); ctx.quadraticCurveTo(-0.009, -0.052, 0, -0.064);
        ctx.quadraticCurveTo(0.009, -0.052, 0.018, -0.062 - 0.004 * P.smile); ctx.stroke();
        // tiny paws tucked under the chin
        ctx.fillStyle = C.paw; ctx.beginPath(); ell(-0.045, -0.015, 0.03, 0.022, 0.3); ell(0.045, -0.015, 0.03, 0.022, -0.3); ctx.fill();
        ctx.restore();
      }

      // the kelp blanket (super): a ruffled golden ribbon drawn along a path in group units, revealed to fraction q
      var RIB = [[-0.78, 0.66], [-0.6, 0.44], [-0.34, 0.33], [0, 0.4], [0.34, 0.32], [0.6, 0.42], [0.76, 0.64]];
      function ribbonPt(u, out) {
        var f = clamp01(u) * (RIB.length - 1), i = Math.min(RIB.length - 2, Math.floor(f)), k = f - i;
        var p0 = RIB[Math.max(0, i - 1)], p1 = RIB[i], p2 = RIB[i + 1], p3 = RIB[Math.min(RIB.length - 1, i + 2)];
        var k2 = k * k, k3 = k2 * k;
        out[0] = 0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * k + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * k2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * k3);
        out[1] = 0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * k + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * k2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * k3);
        return out;
      }
      var RA = [0, 0], RB = [0, 0];
      function drawRibbon(q, t) {
        if (q <= 0) return;
        var N = 40, n = Math.max(2, Math.round(N * q)), i, top = [], bot = [];
        for (i = 0; i <= n; i++) {
          var u = i / N;
          ribbonPt(u, RA); ribbonPt(u + 0.01, RB);
          var dx = RB[0] - RA[0], dy = RB[1] - RA[1], dl = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / dl, ny = dx / dl;
          var tap = Math.min(1, u * 5, (1 - u) * 5), grow = Math.min(1, (q - u) * 10 + 0.3);
          var w = 0.068 * (0.3 + 0.7 * tap) * grow, ruf = 0.016 * Math.sin(u * 64 + t * 0.003) * (0.4 + 0.6 * tap), ruf2 = 0.016 * Math.sin(u * 57 + 1.3 - t * 0.003) * (0.4 + 0.6 * tap);
          top.push([RA[0] + nx * (w + ruf), RA[1] + ny * (w + ruf)]); bot.push([RA[0] - nx * (w + ruf2), RA[1] - ny * (w + ruf2)]);
        }
        ctx.beginPath(); ctx.moveTo(top[0][0], top[0][1]);
        for (i = 1; i < top.length; i++) ctx.lineTo(top[i][0], top[i][1]);
        for (i = bot.length - 1; i >= 0; i--) ctx.lineTo(bot[i][0], bot[i][1]);
        ctx.closePath();
        var g = ctx.createLinearGradient(-0.8, 0, 0.8, 0);
        g.addColorStop(0, 'rgba(150,130,46,.9)'); g.addColorStop(0.3, 'rgba(214,190,88,.94)'); g.addColorStop(0.5, 'rgba(226,204,104,.95)');
        g.addColorStop(0.7, 'rgba(206,182,80,.94)'); g.addColorStop(1, 'rgba(150,130,46,.9)');
        ctx.fillStyle = 'rgba(0,8,20,.28)'; ctx.save(); ctx.translate(0.012, 0.03); ctx.fill(); ctx.restore();
        ctx.fillStyle = g; ctx.fill();
        ctx.lineWidth = 0.013; ctx.strokeStyle = 'rgba(64,54,14,.85)'; ctx.stroke();
        // midrib
        ctx.strokeStyle = 'rgba(255,246,190,.65)'; ctx.lineWidth = 0.01;
        ctx.beginPath(); for (i = 0; i <= n; i++) { ribbonPt(i / N, RA); if (i) ctx.lineTo(RA[0], RA[1]); else ctx.moveTo(RA[0], RA[1]); } ctx.stroke();
        // gas bulbs where the blade meets the stipe
        for (i = 1; i < 3; i++) {
          var ub = i / 3;
          if (ub > q) break;
          ribbonPt(ub, RA);
          ctx.fillStyle = '#C8AE48'; ctx.beginPath(); ctx.arc(RA[0], RA[1], 0.03, 0, TAU); ctx.fill();
          ctx.lineWidth = 0.011; ctx.strokeStyle = 'rgba(64,54,14,.9)'; ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,225,.8)'; ctx.beginPath(); ctx.arc(RA[0] - 0.01, RA[1] - 0.01, 0.01, 0, TAU); ctx.fill();
        }
      }

      // ─── per-frame state ───
      var A = { x: -0.36, y: 0.02, rot: 0.1, k: 1, C: OA, E: { mode: 0, big: 1, lx: 0, ly: 0, sp: 1 }, look: 0, smile: 0.5, open: 0, blush: 0.4,
                outer: [0, 0], inner: [0, 0], side: 1, pup: null, clam: null, pebble: null, wv: 0 };
      var B = { x: 0.36, y: 0, rot: -0.1, k: 0.97, C: OB, E: { mode: 0, big: 1, lx: 0, ly: 0, sp: 1 }, look: 0, smile: 0.5, open: 0, blush: 0.4,
                outer: [0, 0], inner: [0, 0], side: -1, pup: null, clam: null, pebble: null, wv: 0 };
      var CLAM = { x: 0.0, y: 0.1, sc: 0.15, jig: 0, flip: 1, pearl: true, rot: -0.1 };
      var PUP = { x: 0.0, y: 0.03, br: 0, smile: 0 };
      var J = [0, -0.15];      // where their paws meet (group units)
      function toLocal(O, gx, gy, out) {
        var dx = (gx - O.x) / O.k, dy = (gy - O.y) / O.k, c = Math.cos(-O.rot), sn = Math.sin(-O.rot);
        out[0] = dx * c - dy * sn; out[1] = dx * sn + dy * c; return out;
      }
      function toWorld(O, lx, ly, out) {    // otter-local → group units
        var c = Math.cos(O.rot), sn = Math.sin(O.rot);
        out[0] = O.x + O.k * (lx * c - ly * sn); out[1] = O.y + O.k * (lx * sn + ly * c); return out;
      }
      var GA = [0, 0], GB = [0, 0];
      var gRot = 0, gBob = 0;
      function gToScreen(gx, gy, out) {
        var c = Math.cos(gRot), sn = Math.sin(gRot);
        out[0] = Lx.cx + s * (gx * c - gy * sn); out[1] = Lx.cy + gBob + s * (gx * sn + gy * c); return out;
      }
      function tapState(t) {     // 0 = paw up … 1 = strike; and the time since the last strike
        var best = 1e9, v = 0;
        for (var i = 0; i < T.taps.length; i++) {
          var d = t - ms(T.taps[i]);
          if (d >= -TAPD * 0.45 && d < TAPD) v = Math.max(v, d < 0 ? 1 + d / (TAPD * 0.45) : 1 - d / TAPD);
          if (d >= 0 && d < best) best = d;
        }
        return [smooth(v), best];
      }

      var raf = 0, killed = false, t0 = performance.now();
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280);
        cv.style.opacity = Math.min(clamp01(t / 220), gFade).toFixed(3);
        ctx.clearRect(0, 0, W, H);
        var i, cx = Lx.cx, cy = Lx.cy, hor = Lx.hor;

        // 1. sky + moon + deep sea
        ctx.drawImage(back, 0, 0, W, H);
        for (i = 0; i < twk.length; i++) {
          var s0 = twk[i], kk = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t / 1000 * s0.rate + s0.tw));
          ctx.fillStyle = hexA(s0.col, 0.65 * kk);
          sparkPath(ctx, s0.x * W, Lx.top + s0.y * (hor - Lx.top - 6), s0.size * 2.2 * unit + 0.5); ctx.fill();
        }
        // super: a shooting star across the sky band
        if (isSuper) {
          var sq = prog(t, T.star);
          if (sq > 0 && sq < 1) {
            var y0s = Lx.top + (hor - Lx.top) * 0.22, y1s = Lx.top + (hor - Lx.top) * 0.62;
            var hx = lerp(W * 0.12, W * 0.78, easeOut(sq)), hy = lerp(y0s, y1s, easeOut(sq));
            var tl = Math.min(0.28, sq) * W * 0.9, ang = Math.atan2(y1s - y0s, W * 0.66), sa = Math.sin(Math.PI * sq);
            var lg = ctx.createLinearGradient(hx, hy, hx - Math.cos(ang) * tl, hy - Math.sin(ang) * tl);
            lg.addColorStop(0, 'rgba(255,255,240,' + (0.95 * sa).toFixed(3) + ')'); lg.addColorStop(1, hexA(glow, 0));
            ctx.strokeStyle = lg; ctx.lineWidth = Math.max(1.5, 3 * unit); ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx - Math.cos(ang) * tl, hy - Math.sin(ang) * tl); ctx.stroke();
            ctx.globalCompositeOperation = 'lighter';
            glowDot(spark, hx, hy, 0.12 * s, sa);
            ctx.fillStyle = 'rgba(255,255,255,' + sa.toFixed(3) + ')'; sparkPath(ctx, hx, hy, 0.06 * s); ctx.fill();
            ctx.globalCompositeOperation = 'source-over';
          }
        }
        // 2. kelp forest swaying under the surface, then the translucent surface over it
        var sw1 = 0.04 * Math.sin(t * 0.0011), sw2 = 0.06 * Math.sin(t * 0.0014 + 1.3);
        ctx.setTransform(DPR, 0, DPR * sw1, DPR, -DPR * sw1 * H, 0); ctx.drawImage(kelpF, 0, 0, W, H);
        ctx.setTransform(DPR, 0, DPR * sw2, DPR, -DPR * sw2 * H, 0); ctx.drawImage(kelpN, 0, 0, W, H);
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        ctx.drawImage(over, 0, 0, W, H);
        // 3. gentle rolling waves (perspective: closer together toward the horizon) + moon-path glints
        ctx.lineCap = 'round';
        var NWv = 13, roll = (t * 0.00009) % 1;
        for (i = 0; i < NWv; i++) {
          var f = (i + roll) / NWv, yy = hor + (H - hor) * Math.pow(f, 1.7) + 2, amp = (1 + 9 * f) * unit + 0.5, wl = (0.35 + 1.4 * f) * s;
          ctx.strokeStyle = hexA(mixHex(seaHi, '#FFFFFF', 0.3), (0.05 + 0.14 * f) * Math.sin(Math.PI * clamp01(f * 1.15)));
          ctx.lineWidth = Math.max(1, (0.6 + 2.2 * f) * unit);
          ctx.beginPath();
          for (var xx = -10; xx <= W + 20; xx += 16) {
            var wyv = yy + Math.sin(xx / wl * TAU + t * 0.0012 + i * 1.7) * amp;
            if (xx === -10) ctx.moveTo(xx, wyv); else ctx.lineTo(xx, wyv);
          }
          ctx.stroke();
        }
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < glints.length; i++) {
          var G = glints[i], gy = hor + 3 + (H - hor) * G.v, spread = (0.08 + 0.55 * G.v) * s + Lx.mr * 0.5;
          var ga = Math.max(0, Math.sin(t / 1000 * G.rate + G.ph)) * (0.85 - 0.4 * G.v);
          if (ga <= 0.02) continue;
          ctx.fillStyle = 'rgba(255,246,215,' + ga.toFixed(3) + ')';
          ctx.beginPath(); ctx.ellipse(Lx.mx + G.j * spread, gy, (0.03 + 0.1 * G.v) * s * G.w, (0.5 + 2 * G.v) * unit + 0.4, 0, 0, TAU); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
        // 4. floating kelp bed (bobs a little)
        var kb = Math.sin(t * 0.0018) * 0.012 * s;
        ctx.drawImage(canopy, 0, kb, W, H);

        // ─── the pair ───
        var spinQ = prog(t, T.spin);
        gRot = TAU * easeInOut(spinQ);
        gBob = Math.sin(t * 0.0022) * 0.02 * s;
        var tp = tapState(t), openQ = prog(t, T.open), showQ = prog(t, T.show), joyT = ms(T.joy), sinceJoy = t - joyT;
        // rings of light rippling outward as they spin
        if (spinQ > 0) {
          ctx.save();
          ctx.beginPath(); ctx.rect(0, hor + 2, W, H - hor); ctx.clip();
          ctx.globalCompositeOperation = 'lighter';
          for (var rg = 0; rg < 3; rg++) {
            var rq = (t - ms(T.spin[0]) - rg * 0.07 * dur) / (0.5 * dur);
            if (rq <= 0 || rq >= 1) continue;
            var rr = (0.75 + 3.2 * easeOut(rq)) * s, ra = 0.8 * Math.pow(1 - rq, 1.3);
            ctx.strokeStyle = hexA(rg === 1 ? accent : mixHex(glow, '#FFFFFF', 0.4), ra); ctx.lineWidth = (rg === 1 ? 2 : 3.5) * unit + 0.8;
            ctx.beginPath(); ctx.ellipse(cx, cy + 0.1 * s, rr, rr * 0.42, 0, 0, TAU); ctx.stroke();
            ctx.strokeStyle = hexA(glow, ra * 0.35); ctx.lineWidth = (9 * unit + 2) * (1 - rq); ctx.stroke();
            if (rg === 0) for (var sp = 0; sp < 18; sp++) {
              var sa2 = sp / 18 * TAU + 0.15;
              ctx.fillStyle = hexA(sp % 3 === 0 ? accent : sp % 3 === 1 ? '#FFFFFF' : glow, ra);
              sparkPath(ctx, cx + Math.cos(sa2) * rr, cy + 0.1 * s + Math.sin(sa2) * rr * 0.42, (0.03 + 0.025 * Math.sin(t * 0.02 + sp)) * s); ctx.fill();
            }
          }
          ctx.globalCompositeOperation = 'source-over';
          ctx.restore();
        }

        // otter states
        var wobA = Math.sin(t * 0.0021) * 0.03, wobB = Math.sin(t * 0.0019 + 1) * 0.03;
        A.rot = 0.1 + wobA; B.rot = -0.1 + wobB; A.wv = t * 0.004; B.wv = t * 0.004 + 1.5;
        // tapping: the outer paw raises the pebble and strikes the clam
        var clamG = [0, 0];
        CLAM.jig = 0;
        for (i = 0; i < T.taps.length; i++) {
          var dT = (t - ms(T.taps[i])) / 1000;
          if (dT > 0 && dT < 0.4) CLAM.jig += 0.12 * Math.exp(-10 * dT) * Math.cos(TAU * 5 * dT);
        }
        var opened = openQ > 0, tapping = t < ms(T.open[0]) + 120;
        CLAM.flip = opened ? lerp(1, -0.6, easeOutBack(openQ)) : 1;
        if (tapping) {
          A.outer[0] = lerp(-0.2, -0.05, tp[0]); A.outer[1] = lerp(-0.12, 0.03, tp[0]);
          if (t < ms(T.taps[0]) - 300) { A.outer[0] = -0.2; A.outer[1] = -0.06; }
          A.pebble = [-0.01, -0.03];
        } else {
          var rel = clamp01((t - ms(T.open[0]) - 120) / 300);
          A.outer[0] = lerp(-0.05, -0.16, rel); A.outer[1] = lerp(0.03, 0.02, rel);
          A.pebble = rel < 0.5 ? [-0.01, -0.03] : null;
        }
        A.clam = CLAM; A.pebble = A.pebble;
        toLocal(A, J[0] - 0.015, J[1], GA); A.inner[0] = GA[0]; A.inner[1] = GA[1];
        toLocal(B, J[0] + 0.02, J[1] + 0.012, GB); B.inner[0] = GB[0]; B.inner[1] = GB[1];
        // the friend's outer paw rests on her tummy (super: on the sleeping pup)
        B.outer[0] = isSuper ? 0.14 : 0.1; B.outer[1] = isSuper ? 0.1 : 0.02;
        if (sinceJoy > 0 && sinceJoy < 700 && !isSuper) { var wq = sinceJoy / 700; B.outer[0] = 0.2 + 0.03 * Math.sin(wq * 25); B.outer[1] = -0.12 - 0.06 * Math.sin(Math.PI * wq); }
        if (isSuper) { PUP.br = Math.sin(t * 0.004); PUP.smile = clamp01((t - ms(T.pupSmile)) / 400); B.pup = PUP; }
        // faces
        var joy = sinceJoy > 0;
        if (joy) {
          A.E.mode = 2; B.E.mode = 2;
          var jq = clamp01(sinceJoy / 250);
          A.open = B.open = sinceJoy < 1100 ? Math.sin(Math.PI * clamp01(sinceJoy / 1100)) : 0;
          A.smile = B.smile = 1; A.blush = B.blush = 0.5 + 0.5 * jq;
          A.look = lerp(0.8, 0.3, clamp01(sinceJoy / 900)); B.look = lerp(-0.8, -0.3, clamp01(sinceJoy / 900));
        } else {
          A.E.mode = 0; B.E.mode = 0; A.open = B.open = 0;
          A.E.big = 1; A.E.sp = 1; B.E.big = 1; B.E.sp = 1;
          A.smile = 0.5; B.smile = 0.6; A.blush = 0.4; B.blush = 0.4;
          if (!opened) {                          // she watches her clam; her friend watches too
            A.look = -0.25; A.E.lx = -0.2; A.E.ly = 0.9; B.look = -0.5; B.E.lx = -0.8; B.E.ly = 0.6;
          } else {                                // the pearl! she turns to show her friend; the friend's eyes go wide
            var sh = easeInOut(showQ);
            A.look = lerp(-0.25, 0.8, sh); A.E.lx = lerp(-0.2, 1, sh); A.E.ly = lerp(0.9, 0.1, sh);
            B.look = lerp(-0.5, -0.8, sh); B.E.lx = -0.9; B.E.ly = 0.2; B.E.big = 1 + 0.22 * easeOutBack(clamp01(openQ * 1.5)); B.E.sp = 1.6;
            A.E.big = 1 + 0.1 * sh; A.E.sp = 1.4;
          }
          var bk = (t - ms(isSuper ? 0.05 : 0.07)) / 200;
          if (bk > 0 && bk < 1 && Math.abs(Math.cos(bk * Math.PI)) < 0.25) { A.E.mode = 1; }
        }

        // draw the pair in the spinning group frame
        ctx.save();
        ctx.translate(cx, cy + gBob); ctx.rotate(gRot); ctx.scale(s, s);
        drawOtter(A); drawOtter(B);
        if (isSuper) drawRibbon(easeInOut(prog(t, T.wrap)), t);
        ctx.restore();

        // the pearl: rises from the clam, floats between them, glows (they spin around it)
        if (opened && CLAM.pearl) {
          toWorld(A, CLAM.x, CLAM.y, GA);
          var sq2 = easeInOut(showQ), lift2 = Math.sin(Math.PI * sq2) * 0.16;
          var pgx = lerp(GA[0], 0, sq2), pgy = lerp(GA[1] - 0.02, 0.06, sq2) - lift2;
          var P = gToScreen(pgx, pgy, GB);
          if (spinQ > 0 || showQ >= 1) { P[0] = cx; P[1] = cy + gBob + 0.06 * s; }
          var pg = clamp01(openQ * 2) * (1 + 0.15 * Math.sin(t * 0.008)) + (spinQ > 0 && spinQ < 1 ? 0.3 * Math.sin(Math.PI * spinQ) : 0);
          var prr = 0.045 * s * (1 + 0.2 * sq2);
          // rays
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = hexA(mixHex(pearlC, glow, 0.3), 0.16 * Math.min(1, pg));
          for (i = 0; i < 10; i++) {
            var ra2 = t * 0.0006 + i * TAU / 10, L2 = prr * (i % 2 ? 4.5 : 6.5) * Math.min(1.2, pg);
            ctx.beginPath(); ctx.moveTo(P[0] + Math.cos(ra2 - 0.12) * prr, P[1] + Math.sin(ra2 - 0.12) * prr);
            ctx.lineTo(P[0] + Math.cos(ra2) * L2, P[1] + Math.sin(ra2) * L2);
            ctx.lineTo(P[0] + Math.cos(ra2 + 0.12) * prr, P[1] + Math.sin(ra2 + 0.12) * prr); ctx.closePath(); ctx.fill();
          }
          var ob = (t - ms(T.open[0]) - 60) / 600;
          if (ob > 0 && ob < 1) {
            glowDot(spark, P[0], P[1], prr * (3 + 8 * easeOut(ob)), 0.9 * (1 - ob));
            ctx.strokeStyle = hexA('#FFFFFF', 0.8 * (1 - ob)); ctx.lineWidth = Math.max(1, 3 * unit * (1 - ob));
            ctx.beginPath(); ctx.arc(P[0], P[1], prr * (1.5 + 7 * easeOut(ob)), 0, TAU); ctx.stroke();
          }
          ctx.globalCompositeOperation = 'source-over';
          drawPearl(P[0], P[1], prr, Math.min(1.3, pg), t);
          // sparkles orbiting it
          ctx.globalCompositeOperation = 'lighter';
          for (i = 0; i < 5; i++) {
            var oa = t * 0.003 + i * TAU / 5, orr = prr * (2.6 + 0.5 * Math.sin(t * 0.004 + i));
            var tw = 0.5 + 0.5 * Math.sin(t * 0.012 + i * 2);
            ctx.fillStyle = hexA(i % 2 ? '#FFFFFF' : accent, 0.85 * tw * Math.min(1, pg));
            sparkPath(ctx, P[0] + Math.cos(oa) * orr, P[1] + Math.sin(oa) * orr * 0.8, prr * 0.45 * (0.6 + 0.5 * tw)); ctx.fill();
          }
          ctx.globalCompositeOperation = 'source-over';
        }
        // tap! sparks at the clam
        if (tp[1] < 380) {
          toWorld(A, CLAM.x - 0.06, CLAM.y - 0.07, GA); gToScreen(GA[0], GA[1], GB);
          var kq = tp[1] / 380;
          ctx.globalCompositeOperation = 'lighter';
          glowDot(spark, GB[0], GB[1], 0.12 * s * (0.6 + kq), 0.7 * (1 - kq));
          for (i = 0; i < 6; i++) {
            var ka = -Math.PI * 0.9 + i / 5 * Math.PI * 0.8 - gRot, kr = (0.05 + 0.12 * easeOut(kq)) * s;
            ctx.fillStyle = hexA(i % 2 ? '#FFFFFF' : accent, 1 - kq);
            sparkPath(ctx, GB[0] + Math.cos(ka) * kr, GB[1] + Math.sin(ka) * kr, 0.03 * s * (1 - kq * 0.5)); ctx.fill();
          }
          ctx.strokeStyle = 'rgba(255,255,255,' + (0.85 * (1 - kq)).toFixed(3) + ')'; ctx.lineWidth = Math.max(1.2, 0.012 * s);
          for (i = 0; i < 3; i++) {
            var la = -Math.PI * 0.75 + i * 0.45, l0 = 0.04 * s + kq * 0.03 * s, l1 = 0.09 * s + kq * 0.05 * s;
            ctx.beginPath(); ctx.moveTo(GB[0] + Math.cos(la) * l0, GB[1] + Math.sin(la) * l0); ctx.lineTo(GB[0] + Math.cos(la) * l1, GB[1] + Math.sin(la) * l1); ctx.stroke();
          }
          ctx.globalCompositeOperation = 'source-over';
        }
        // joy: little hearts pop up over their heads
        if (sinceJoy > 0 && sinceJoy < 1500) {
          for (i = 0; i < 4; i++) {
            var hq = (sinceJoy - i * 140) / 1100;
            if (hq <= 0 || hq >= 1) continue;
            var hxg = [-0.42, -0.2, 0.2, 0.42][i], hyg = -0.72;
            GA[0] = cx + hxg * s; GA[1] = cy + gBob + hyg * s;     // (they don't whirl with the pair)
            var hr = 0.075 * s * easeOutBack(clamp01(hq * 3)), hya = GA[1] - hq * 0.25 * s;
            ctx.globalAlpha = 1 - clamp01((hq - 0.6) / 0.4);
            ctx.drawImage(heartSpr, GA[0] - hr * 2, hya - hr * 2, hr * 4, hr * 4);
            ctx.globalAlpha = 1;
          }
        }

        // 5. super: glowing bubbles rise from the sea and gather into a heart over the family
        if (isSuper) {
          var rq2 = prog(t, T.rise), gq = prog(t, T.gather), hd = clamp01((t - ms(T.heart)) / 450);
          var beat = 1 + 0.035 * Math.sin((t - ms(T.heart)) * 0.009) * hd;
          if (rq2 > 0) {
            for (i = 0; i < extraB.length; i++) {     // a few loose bubbles drifting up all over
              var X = extraB[i], xq = ((t - ms(T.rise[0])) / 1000 * X.sp + X.t0) % 1;
              var bx = cx + X.u * s + Math.sin(xq * 7 + X.ph) * 0.05 * s, by = cy + X.v * s - xq * 1.1 * s;
              if (by < Lx.top + 0.05 * s) continue;
              glowDot(bubbleSpr, bx, by, X.sz * s * 1.6, Math.sin(Math.PI * xq) * clamp01(rq2 * 3) * (1 - hd * 0.5));
            }
          }
          if (hd > 0) {
            ctx.globalCompositeOperation = 'lighter';
            ctx.save(); ctx.translate(Lx.hcx, Lx.hcy); ctx.scale(beat, beat); ctx.translate(-Lx.hcx, -Lx.hcy);
            ctx.beginPath();
            for (i = 0; i < HEART.out.length; i++) {
              var ho = HEART.out[i], hx3 = Lx.hcx + ho[0] * Lx.hk, hy3 = Lx.hcy + ho[1] * Lx.hk;
              if (i) ctx.lineTo(hx3, hy3); else ctx.moveTo(hx3, hy3);
            }
            ctx.closePath();
            var hfg = ctx.createRadialGradient(Lx.hcx, Lx.hcy, 0.05 * s, Lx.hcx, Lx.hcy, 0.6 * s);
            hfg.addColorStop(0, hexA(mixHex(pink, '#FFFFFF', 0.5), 0.3 * hd)); hfg.addColorStop(1, hexA(mixHex(pink, glow, 0.3), 0.1 * hd));
            ctx.fillStyle = hfg; ctx.fill();
            ctx.lineJoin = 'round';
            ctx.strokeStyle = hexA(mixHex(pink, glow, 0.35), 0.3 * hd); ctx.lineWidth = 0.1 * s; ctx.stroke();
            ctx.strokeStyle = hexA(mixHex(pink, '#FFFFFF', 0.4), 0.6 * hd); ctx.lineWidth = 0.035 * s; ctx.stroke();
            ctx.strokeStyle = 'rgba(255,255,255,' + (0.9 * hd).toFixed(3) + ')'; ctx.lineWidth = Math.max(1.3, 0.012 * s); ctx.stroke();
            ctx.restore();
            glowDot(pinkGlow, Lx.hcx, Lx.hcy + 0.12 * s, 0.46 * s * beat, 0.4 * hd);
            ctx.globalCompositeOperation = 'source-over';
          }
          for (i = 0; i < bubs.length; i++) {
            var Bb = bubs[i];
            var up = clamp01((rq2 - Bb.dl * 0.6) / 0.6);
            if (up <= 0) continue;
            var sx0 = cx + Bb.u * s, sy0 = cy + 0.15 * s + Bb.v * s;
            var mxp = sx0 + Math.sin(up * 6 + Bb.ph) * Bb.wob * s, myp = sy0 - easeOut(up) * 0.55 * s;
            var gq2 = clamp01((gq - Bb.dl * 0.5) / 0.7), e2 = easeInOut(gq2), tgt = Lx.hp[i];
            var bx2 = lerp(mxp, Lx.hcx + (tgt[0] - Lx.hcx) * beat, e2), by2 = lerp(myp, Lx.hcy + (tgt[1] - Lx.hcy) * beat, e2);
            var bsz = Bb.sz * s * (1 + 0.25 * e2) * (1 + 0.08 * Math.sin(t * 0.01 + i));
            glowDot(bubbleSpr, bx2, by2, bsz * 1.6, clamp01(up * 4));
            if (hd > 0) {
              ctx.globalCompositeOperation = 'lighter';
              glowDot(spark, bx2, by2, bsz * 1.2, 0.5 * hd * (0.6 + 0.4 * Math.sin(t * 0.012 + i)));
              ctx.globalCompositeOperation = 'source-over';
            }
          }
        }

        // 6. praise + points
        var tq = clamp01((t - txtAt) / 320);
        txt.style.transform = 'translate(-50%,-50%) scale(' + (tq > 0 ? easeOutBack(tq) * (1 + 0.03 * Math.sin(t * 0.004)) : 0) + ')';
        txt.style.opacity = String(Math.min(tq * 2, 1) * gFade);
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
        back.width = back.height = 0; kelpF.width = kelpF.height = 0; kelpN.width = kelpN.height = 0;
        over.width = over.height = 0; canopy.width = canopy.height = 0;
        spark = pearlGlow = ringGlow = pinkGlow = bubbleSpr = heartSpr = null;
      };
    }
  });
})();
