/* success-trampoline-bunny.js — מסך הצלחה: אַרְנֶבֶת עַל טְרַמְפּוֹלִינָה 🐰
   חצר אחורית בלילה: ירח גדול ורך עם מכתשים, גגות ועצים רחוקים בצללית, גדר
   כלונסאות בגוון לילך לאור הירח עם שיחים פורחים וצבעונים, דשא עם גחליליות,
   ושרשראות של נורות צבעוניות מנצנצות (אחת גבוהה בין שני עמודים ואחת על הגדר).
   ארנבת עגולה ולבנה כמו מוצ'י עם סרט ורוד באוזן (אוזן אחת עומדת ואחת מתקפלת,
   עיניים גדולות ונוצצות, סומק, אף ורוד) קופצת על טרמפולינה קטנה — קפיצים
   מסביב ורשת שנמתחת ושוקעת בכל נחיתה. כל קפיצה גבוהה יותר, עם מעיכה ומתיחה
   והאוזניים מתנופפות; בשיא הקפיצה השלישית היא עושה סלטה באוויר, מושיטה כפה
   וקוטפת כוכב זהוב מהשמיים (הבזק וניצוצות) — ונוחתת ב"בּוֹיְנְג" גדול, מחבקת
   אותו בעיניים צוחקות וקופצת עוד קפיצה שמחה קטנה; לבבות קטנים עולים ממנה.
   בסופר: שני חברים קופצים מהדשא אל הטרמפולינה — חתלתול אפור-מפוספס וקיפוד
   קטן — והשלושה קופצים בגל, אחד אחרי השני, פעמיים; ואז כולם מזנקים יחד:
   החברים עולים אל צדי לב גדול ו"רוכבים" עליו מעל שתי האונות תוך כדי סלטה,
   משאירים שובל נוצץ, ונפגשים ב"כיף!" בגומה שבראש הלב, בזמן שהארנבת עושה
   סלטה עם הכוכב באמצע; שובלים נוספים יורדים אל חוד הלב, שמקיף אותה ופועם
   באור ורוד בזמן שכולם נוחתים יחד.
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
  function heartPath(c, x, y, r) {
    c.beginPath();
    c.moveTo(x, y + r * 0.9);
    c.bezierCurveTo(x - r * 1.25, y + r * 0.05, x - r * 0.75, y - r * 1.05, x, y - r * 0.45);
    c.bezierCurveTo(x + r * 0.75, y - r * 1.05, x + r * 1.25, y + r * 0.05, x, y + r * 0.9);
    c.closePath();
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
  var seed = 3;
  function srnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function sr(a, b) { return a + srnd() * (b - a); }

  // ─── characters, in "bunny units" (1 = b px), origin = between the feet, front view ───
  var BC = { fur: '#FFFFFF', sh: '#E4DDF2', sh2: '#CFC5E6', line: '#4B2C4E', earIn: '#FFB3CD', earInLt: '#FFE1EC', nose: '#FF86AE',
             bow: '#FF6FAA', bowLt: '#FFB0D0', bowDk: '#D8417F', pad: '#FFA9C6', iris0: '#2B1736', iris1: '#6B3C7E', iris2: '#C79BE0' };
  var KC = { fur: '#B9C3D9', lt: '#E9EEF7', stripe: '#7D88A7', line: '#3C3552', earIn: '#FFB6CB', iris0: '#4A3008', iris1: '#C98A1A', iris2: '#FFE07A', nose: '#FF8AAA' };
  var HC = { sp: '#8E6142', spDk: '#5A3A24', spLt: '#C08A5E', face: '#F6DFC2', faceSh: '#E2C29C', line: '#4A2E1E', earIn: '#F7A8B4' };
  var LW = 0.022;
  // the heart traced in the super (unit heart: x = 16 sin³t, y = −(13cos t − 5cos2t − 2cos3t − cos4t))
  function heartXY(t) {
    var s = Math.sin(t);
    return [16 * s * s * s, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))];
  }
  var T_K = 2.0;    // where the friends join the heart's sides

  window.SUCCESS.styles.push({
    name: 'trampoline-bunny',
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

      var PAD = mixHex(glow, '#5FA0FF', 0.35), PAD2 = mixHex(PAD, '#FFFFFF', 0.35);
      var BULBS = [accent, '#FF8FC0', glow, '#9BF0B4', mixHex(primary, '#FFFFFF', 0.25), '#FFB36B'];

      // ─── timeline: absolute ms designed for 2700 / 4500, scaled to dur ───
      var F = dur / (isSuper ? 4500 : 2700);
      function ms(v) { return v * F; }
      // hops: [t0, airtime, apex h, flatness p, x0, x1, y0, y1]  (x, y in bunny units; y 0 = the mat, GR = the lawn)
      var GR = 0.5;
      var bunHops = [[170, 340, 0.42, 2, 0, 0, 0, 0], [600, 450, 0.92, 2, 0, 0, 0, 0], [1150, 700, 1.62, 2.7, 0, 0, 0, 0], [1960, 300, 0.32, 2, 0, 0, 0, 0]];
      var kitHops = [], hogHops = [];
      var T = { flip: [1235, 1545], grab: 1580, hug: [1600, 1780], txt: 1450, land: 1850, happy: 1850 };
      var FX = 0.8;      // the friends' spots on the mat (bunny units from the centre)
      if (isSuper) {
        // the friends hop in from the lawn, then a wave: kitten → bunny → hedgehog, twice
        kitHops = [[1760, 280, 0.35, 2, -2.7, -1.85, GR, GR], [2060, 340, 0.75, 2, -1.85, -FX, GR, 0],
                   [2520, 240, 0.45, 2, -FX, -FX, 0, 0], [2800, 240, 0.45, 2, -FX, -FX, 0, 0], [3260, 800, 1.2, 2, -FX, -FX, 0, 0]];
        hogHops = [[1860, 280, 0.32, 2, 2.7, 1.85, GR, GR], [2160, 340, 0.7, 2, 1.85, FX, GR, 0],
                   [2680, 240, 0.45, 2, FX, FX, 0, 0], [2960, 240, 0.45, 2, FX, FX, 0, 0], [3260, 800, 1.2, 2, FX, FX, 0, 0]];
        bunHops = bunHops.concat([[2600, 240, 0.5, 2, 0, 0, 0, 0], [2880, 240, 0.5, 2, 0, 0, 0, 0], [3380, 520, 0.72, 2.4, 0, 0, 0, 0]]);
        // finale: launch, rise to the heart, ride the heart over its lobes, high-five at the notch, drop home
        T.fin = [3260, 3400, 3740, 3840, 4080]; T.bflip = [3440, 3840];
      }
      [bunHops, kitHops, hogHops].forEach(function (L) { L.forEach(function (h) { h[0] = ms(h[0]); h[1] = ms(h[1]); }); });
      for (var tk in T) { if (T[tk] && T[tk].length) { T[tk] = T[tk].map(ms); } else T[tk] = ms(T[tk]); }
      function seg(t, r) { return clamp01((t - r[0]) / (r[1] - r[0])); }

      // ─── canvas, DPR-aware, re-fitted on resize ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var back = document.createElement('canvas');
      var W = 0, H = 0, unit = 1, DPR = 1;
      var Lx = {};

      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        var top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        var UP = isSuper ? 3.4 : 3.2, DN = 0.6, avail = H * 0.975 - top;
        var b = Math.min(avail / (UP + DN), W / (isSuper ? 3.0 : 2.75), H * 0.2);
        var extra = Math.max(0, avail - (UP + DN) * b);
        Lx.top = top; Lx.b = b;
        Lx.cx = W * 0.5; Lx.mat = top + UP * b + extra * 0.6;
        Lx.gy = Lx.mat + GR * b;                           // lawn level (trampoline feet)
        Lx.fb = Lx.mat - 0.1 * b; Lx.ft = Lx.mat - 0.92 * b;   // fence base / top
        Lx.mr = 0.6 * b; Lx.mx = Math.max(Lx.mr + 0.15 * b, Lx.cx - 2.05 * b); Lx.my = Math.max(top + Lx.mr + 0.12 * b, Lx.mat - 2.55 * b);
        Lx.sx = Lx.cx + 0.68 * b; Lx.sy = Lx.mat - 2.62 * b; Lx.sr = 0.19 * b;    // the golden star
        Lx.hs = 0.078 * b; Lx.hsx = 0.072 * b; Lx.hx = Lx.cx; Lx.hy = Lx.mat - 1.98 * b;   // heart (super)
        // the trail paths: [friend side, from t, to t]
        Lx.paths = [];
        [[-1, -T_K, 0], [-1, -T_K, -Math.PI], [1, T_K, 0], [1, T_K, Math.PI]].forEach(function (P) {
          var pts = [], n = 60;
          for (var i = 0; i <= n; i++) { var q = heartXY(lerp(P[1], P[2], i / n)); pts.push([Lx.hx + q[0] * Lx.hsx, Lx.hy + q[1] * Lx.hs]); }
          Lx.paths.push(pts);
        });
        Lx.hout = [];
        for (var j = 0; j <= 90; j++) { var q2 = heartXY(j / 90 * TAU - Math.PI); Lx.hout.push([Lx.hx + q2[0] * Lx.hsx, Lx.hy + q2[1] * Lx.hs]); }
      }

      function buildLayers() {
        back.width = cv.width; back.height = cv.height;
        var c = back.getContext('2d'), b = Lx.b, cx = Lx.cx, i, x, y;
        c.setTransform(DPR, 0, 0, DPR, 0, 0);
        c.lineCap = 'round'; c.lineJoin = 'round';
        seed = 3;
        var OL = '#24183A', lw = Math.max(1, 0.014 * b);
        // 1. sky: a soft glow, faint stars
        var sg = c.createRadialGradient(cx, Lx.ft, 0, cx, Lx.ft, Math.max(W, H) * 0.9);
        sg.addColorStop(0, hexA(mixHex(primary, '#3A3270', 0.6), 0.5)); sg.addColorStop(0.5, hexA(mixHex(primary, '#26204F', 0.7), 0.25)); sg.addColorStop(1, 'rgba(20,16,50,0)');
        c.fillStyle = sg; c.fillRect(0, 0, W, Lx.fb + 2);
        for (i = 0; i < 90; i++) {
          c.fillStyle = 'rgba(255,255,255,' + sr(0.15, 0.6).toFixed(2) + ')';
          c.beginPath(); c.arc(srnd() * W, srnd() * (Lx.ft - 0.5 * b), sr(0.4, 1.2), 0, TAU); c.fill();
        }
        // 2. the big moon
        var mx = Lx.mx, my = Lx.my, mr = Lx.mr;
        var mg = c.createRadialGradient(mx, my, mr * 0.8, mx, my, mr * 3.2);
        mg.addColorStop(0, 'rgba(255,244,205,.32)'); mg.addColorStop(0.4, 'rgba(255,236,190,.1)'); mg.addColorStop(1, 'rgba(255,236,190,0)');
        c.fillStyle = mg; c.fillRect(mx - mr * 3.2, my - mr * 3.2, mr * 6.4, mr * 6.4);
        var mf = c.createRadialGradient(mx - mr * 0.35, my - mr * 0.35, mr * 0.1, mx, my, mr);
        mf.addColorStop(0, '#FFFCEB'); mf.addColorStop(0.7, '#FFF0C2'); mf.addColorStop(1, '#F3D99A');
        c.fillStyle = mf; c.beginPath(); c.arc(mx, my, mr, 0, TAU); c.fill();
        c.fillStyle = 'rgba(214,180,120,.32)';
        [[0.3, -0.25, 0.2], [-0.3, 0.2, 0.16], [0.15, 0.4, 0.11], [-0.42, -0.25, 0.09], [0.45, 0.2, 0.08], [-0.05, -0.5, 0.07]].forEach(function (q) {
          c.beginPath(); c.arc(mx + q[0] * mr, my + q[1] * mr, q[2] * mr, 0, TAU); c.fill();
        });
        c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = mr * 0.04;
        c.beginPath(); c.arc(mx, my, mr * 0.9, Math.PI * 1.05, Math.PI * 1.45); c.stroke();
        // wispy clouds by the moon
        c.fillStyle = 'rgba(190,180,240,.16)';
        c.beginPath(); c.ellipse(mx + mr * 0.7, my + mr * 0.55, mr * 0.9, mr * 0.13, 0, 0, TAU); c.ellipse(mx + mr * 0.4, my + mr * 0.42, mr * 0.4, mr * 0.14, 0, 0, TAU); c.fill();
        // 3. far silhouettes: rooftops + round trees behind the fence
        c.fillStyle = '#1B1840';
        var hz = Lx.ft + 0.05 * b;
        c.beginPath(); c.moveTo(-5, Lx.fb);
        for (x = -5; x <= W + 10; x += 6) c.lineTo(x, hz - 0.25 * b - 0.12 * b * Math.sin(x / b * 1.3 + 0.5) - 0.06 * b * Math.sin(x / b * 3.1));
        c.lineTo(W + 10, Lx.fb); c.closePath(); c.fill();
        var roofs = [[-2.7, 0.7, 0.55], [-1.6, 0.55, 0.75], [1.5, 0.6, 0.6], [2.6, 0.75, 0.8], [3.6, 0.55, 0.6], [-3.6, 0.6, 0.7]];
        for (i = 0; i < roofs.length; i++) {
          var rx = cx + roofs[i][0] * b, rw = roofs[i][1] * b, rh = roofs[i][2] * b;
          if (rx + rw < 0 || rx - rw > W) continue;
          c.fillStyle = '#17143A';
          c.beginPath(); c.moveTo(rx - rw, hz); c.lineTo(rx - rw, hz - rh); c.lineTo(rx, hz - rh - rw * 0.6); c.lineTo(rx + rw, hz - rh); c.lineTo(rx + rw, hz); c.closePath(); c.fill();
          c.fillStyle = 'rgba(255,205,120,.85)';
          c.fillRect(rx - rw * 0.45, hz - rh * 0.75, 0.09 * b, 0.11 * b);
          if (i % 2) c.fillRect(rx + rw * 0.2, hz - rh * 0.5, 0.09 * b, 0.11 * b);
        }
        c.fillStyle = '#1F1C48';
        [[-1.0, 0.45], [0.6, 0.38], [2.0, 0.5], [-2.2, 0.4]].forEach(function (q) {
          var tx = cx + q[0] * b, tr = q[1] * b;
          c.beginPath(); c.arc(tx, hz - tr * 0.9, tr, 0, TAU); c.arc(tx - tr * 0.6, hz - tr * 0.5, tr * 0.7, 0, TAU); c.arc(tx + tr * 0.65, hz - tr * 0.45, tr * 0.7, 0, TAU); c.fill();
        });
        // 4. lawn
        var lg = c.createLinearGradient(0, Lx.fb, 0, H);
        lg.addColorStop(0, '#24464A'); lg.addColorStop(0.3, '#1B3639'); lg.addColorStop(1, '#0E1C20');
        c.fillStyle = lg; c.fillRect(0, Lx.fb, W, H - Lx.fb);
        c.fillStyle = 'rgba(150,200,255,.05)';
        for (i = 0; i < 4; i++) { c.beginPath(); c.ellipse(cx + (i - 1.5) * 1.6 * b, Lx.gy + 0.3 * b, 0.7 * b, 0.08 * b, 0, 0, TAU); c.fill(); }
        // moonlight pool on the lawn
        var mp = c.createRadialGradient(cx, Lx.gy, 0, cx, Lx.gy, 2.2 * b);
        mp.addColorStop(0, 'rgba(180,210,255,.12)'); mp.addColorStop(1, 'rgba(180,210,255,0)');
        c.save(); c.translate(0, Lx.gy); c.scale(1, 0.28); c.translate(0, -Lx.gy);
        c.fillStyle = mp; c.fillRect(cx - 2.2 * b, Lx.gy - 2.2 * b, 4.4 * b, 4.4 * b); c.restore();
        // 5. picket fence (moonlit)
        var pw = 0.17 * b, gap = 0.07 * b, n0 = Math.floor(-cx / (pw + gap)) - 1, n1 = Math.ceil((W - cx) / (pw + gap)) + 1;
        var fg = c.createLinearGradient(0, Lx.ft, 0, Lx.fb);
        fg.addColorStop(0, '#A49CCB'); fg.addColorStop(0.5, '#7A71A6'); fg.addColorStop(1, '#4E4679');
        c.fillStyle = '#4A4274'; c.strokeStyle = OL; c.lineWidth = lw;
        [Lx.ft + 0.22 * b, Lx.fb - 0.2 * b].forEach(function (ry) {
          c.fillRect(-5, ry - 0.045 * b, W + 10, 0.09 * b); c.strokeRect(-5, ry - 0.045 * b, W + 10, 0.09 * b);
        });
        for (i = n0; i <= n1; i++) {
          var px = cx + i * (pw + gap) - pw / 2, pt = Lx.ft + (i % 2 ? 0.03 * b : 0);
          c.beginPath(); c.moveTo(px, Lx.fb); c.lineTo(px, pt + 0.09 * b); c.lineTo(px + pw / 2, pt); c.lineTo(px + pw, pt + 0.09 * b); c.lineTo(px + pw, Lx.fb); c.closePath();
          c.fillStyle = fg; c.fill(); c.stroke();
          c.fillStyle = 'rgba(225,220,255,.22)'; c.fillRect(px + pw * 0.15, pt + 0.12 * b, pw * 0.14, Lx.fb - pt - 0.18 * b);
        }
        // 6. bushes + flowers along the fence
        function bush(bx, by, s) {
          var blobs = [[-0.5, -0.25, 0.35], [-0.1, -0.42, 0.42], [0.35, -0.3, 0.36], [0.05, -0.12, 0.4], [-0.45, -0.05, 0.28], [0.5, -0.05, 0.28]];
          c.fillStyle = OL; c.beginPath();
          blobs.forEach(function (q) { c.moveTo(bx + q[0] * s + q[2] * s + lw, by + q[1] * s); c.arc(bx + q[0] * s, by + q[1] * s, q[2] * s + lw, 0, TAU); }); c.fill();
          var bg = c.createLinearGradient(0, by - 0.85 * s, 0, by);
          bg.addColorStop(0, '#3E7A64'); bg.addColorStop(1, '#1D4438');
          c.fillStyle = bg; c.beginPath();
          blobs.forEach(function (q) { c.moveTo(bx + q[0] * s + q[2] * s, by + q[1] * s); c.arc(bx + q[0] * s, by + q[1] * s, q[2] * s, 0, TAU); }); c.fill();
          c.fillStyle = 'rgba(180,230,210,.25)';
          blobs.forEach(function (q) { c.beginPath(); c.arc(bx + q[0] * s - q[2] * s * 0.3, by + q[1] * s - q[2] * s * 0.35, q[2] * s * 0.35, 0, TAU); c.fill(); });
          for (var f = 0; f < 5; f++) {
            var fx = bx + sr(-0.6, 0.6) * s, fy = by + sr(-0.6, -0.1) * s, fc = f % 2 ? '#FFB3D1' : '#FFFFFF';
            c.fillStyle = fc;
            for (var pp = 0; pp < 5; pp++) { var pa = pp / 5 * TAU; c.beginPath(); c.arc(fx + Math.cos(pa) * s * 0.05, fy + Math.sin(pa) * s * 0.05, s * 0.04, 0, TAU); c.fill(); }
            c.fillStyle = '#FFE27A'; c.beginPath(); c.arc(fx, fy, s * 0.03, 0, TAU); c.fill();
          }
        }
        bush(cx - 1.75 * b, Lx.fb + 0.05 * b, 0.62 * b);
        bush(cx + 1.85 * b, Lx.fb + 0.05 * b, 0.55 * b);
        if (cx - 3.3 * b > -0.3 * b) bush(cx - 3.3 * b, Lx.fb + 0.05 * b, 0.5 * b);
        if (cx + 3.3 * b < W + 0.3 * b) bush(cx + 3.3 * b, Lx.fb + 0.05 * b, 0.58 * b);
        // tulips along the fence base
        for (i = 0; i < 14; i++) {
          var tx2 = cx + (i - 6.5) * 0.48 * b + sr(-0.1, 0.1) * b;
          if (Math.abs(tx2 - cx) < 1.25 * b) continue;
          var ty2 = Lx.fb + 0.06 * b, th = sr(0.16, 0.26) * b, tc = [ '#FF8FC0', accent, '#FFFFFF', mixHex(primary, '#FFFFFF', 0.3)][i % 4];
          c.strokeStyle = '#3F7A57'; c.lineWidth = 0.02 * b; c.beginPath(); c.moveTo(tx2, ty2); c.lineTo(tx2, ty2 - th); c.stroke();
          c.fillStyle = '#4F9A6B'; c.beginPath(); c.ellipse(tx2 + 0.04 * b, ty2 - th * 0.4, 0.05 * b, 0.018 * b, -0.6, 0, TAU); c.fill();
          c.fillStyle = tc; c.beginPath(); c.moveTo(tx2 - 0.045 * b, ty2 - th); c.quadraticCurveTo(tx2 - 0.05 * b, ty2 - th - 0.09 * b, tx2 - 0.025 * b, ty2 - th - 0.085 * b);
          c.lineTo(tx2, ty2 - th - 0.05 * b); c.lineTo(tx2 + 0.025 * b, ty2 - th - 0.085 * b); c.quadraticCurveTo(tx2 + 0.05 * b, ty2 - th - 0.09 * b, tx2 + 0.045 * b, ty2 - th);
          c.quadraticCurveTo(tx2, ty2 - th + 0.03 * b, tx2 - 0.045 * b, ty2 - th); c.fill();
        }
        // grass tufts
        for (i = 0; i < 40; i++) {
          var gx = srnd() * W, gy = lerp(Lx.fb + 0.1 * b, H, Math.pow(srnd(), 0.8)), gh = sr(0.05, 0.1) * b * (0.7 + (gy - Lx.fb) / (H - Lx.fb));
          c.strokeStyle = 'rgba(70,130,110,.55)'; c.lineWidth = Math.max(1, 0.012 * b);
          for (var gb = -1; gb <= 1; gb++) { c.beginPath(); c.moveTo(gx + gb * gh * 0.2, gy); c.quadraticCurveTo(gx + gb * gh * 0.3, gy - gh * 0.6, gx + gb * gh * 0.6, gy - gh); c.stroke(); }
        }
        // 7. string lights: a high festoon between two poles, and one along the fence
        Lx.bulbs = [];
        function festoon(x0, y0, x1, y1, sag, nb, off, sz) {
          var qx = (x0 + x1) / 2, qy = (y0 + y1) / 2 + sag * 2;
          c.strokeStyle = 'rgba(20,14,30,.9)'; c.lineWidth = Math.max(1, 0.012 * b);
          c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(qx, qy, x1, y1); c.stroke();
          for (var f2 = 0; f2 < nb; f2++) {
            var u = (f2 + 0.5) / nb, v = 1 - u;
            var bx = v * v * x0 + 2 * v * u * qx + u * u * x1, by = v * v * y0 + 2 * v * u * qy + u * u * y1;
            c.fillStyle = '#2A2238'; c.fillRect(bx - sz * 0.35, by, sz * 0.7, sz * 0.5);
            Lx.bulbs.push([bx, by + sz * 1.15, sz, BULBS[(f2 + off) % BULBS.length], sr(0, TAU), sr(1.5, 3.5)]);
          }
        }
        var p0 = Math.max(0.12 * b, cx - 2.55 * b), p1 = Math.min(W - 0.12 * b, cx + 2.55 * b), ph = Lx.mat - 2.25 * b;
        [p0, p1].forEach(function (px2) {
          var pg = c.createLinearGradient(px2 - 0.04 * b, 0, px2 + 0.04 * b, 0);
          pg.addColorStop(0, '#6A4A3A'); pg.addColorStop(1, '#3E2A22');
          c.fillStyle = pg; c.fillRect(px2 - 0.04 * b, ph, 0.08 * b, Lx.fb - ph + 0.1 * b);
          c.strokeStyle = OL; c.lineWidth = lw; c.strokeRect(px2 - 0.04 * b, ph, 0.08 * b, Lx.fb - ph + 0.1 * b);
        });
        festoon(p0, ph + 0.04 * b, p1, ph + 0.04 * b, 0.42 * b, Math.max(7, Math.round((p1 - p0) / (0.38 * b))), 0, 0.075 * b);
        if (p0 > 0.6 * b) festoon(-0.1 * b, ph - 0.25 * b, p0, ph + 0.04 * b, 0.2 * b, Math.max(2, Math.round(p0 / (0.4 * b))), 2, 0.07 * b);
        if (W - p1 > 0.6 * b) festoon(p1, ph + 0.04 * b, W + 0.1 * b, ph - 0.25 * b, 0.2 * b, Math.max(2, Math.round((W - p1) / (0.4 * b))), 4, 0.07 * b);
        var fstep = 1.05 * b;
        for (x = cx - Math.ceil(cx / fstep + 1) * fstep; x < W + fstep; x += fstep) festoon(x, Lx.ft + 0.05 * b, x + fstep, Lx.ft + 0.05 * b, 0.07 * b, 4, Math.round(x / fstep) + 6, 0.05 * b);
        // pre-draw the bulb glass (glow is added per frame)
        for (i = 0; i < Lx.bulbs.length; i++) {
          var B = Lx.bulbs[i], bs = B[2];
          var bgr = c.createRadialGradient(B[0] - bs * 0.2, B[1] - bs * 0.25, 0, B[0], B[1], bs * 0.75);
          bgr.addColorStop(0, '#FFFFFF'); bgr.addColorStop(0.45, mixHex(B[3], '#FFFFFF', 0.35)); bgr.addColorStop(1, B[3]);
          c.fillStyle = bgr; c.beginPath(); c.ellipse(B[0], B[1], bs * 0.5, bs * 0.7, 0, 0, TAU); c.fill();
        }
        // side vignette so the yard melts into the dark cover
        // (side gradient masked by a vertical one, so it fades in softly below the sky)
        var vc = document.createElement('canvas'); vc.width = back.width; vc.height = back.height;
        var v = vc.getContext('2d'); v.setTransform(DPR, 0, 0, DPR, 0, 0);
        var vg = v.createLinearGradient(0, 0, W, 0);
        vg.addColorStop(0, 'rgba(6,4,14,.62)'); vg.addColorStop(0.2, 'rgba(6,4,14,0)'); vg.addColorStop(0.8, 'rgba(6,4,14,0)'); vg.addColorStop(1, 'rgba(6,4,14,.62)');
        v.fillStyle = vg; v.fillRect(0, 0, W, H);
        v.globalCompositeOperation = 'destination-in';
        var vm = v.createLinearGradient(0, Lx.ft - 1.4 * b, 0, Lx.fb + 0.2 * b);
        vm.addColorStop(0, 'rgba(0,0,0,0)'); vm.addColorStop(1, 'rgba(0,0,0,1)');
        v.fillStyle = vm; v.fillRect(0, 0, W, H);
        c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(vc, 0, 0); c.setTransform(DPR, 0, 0, DPR, 0, 0);
        vc.width = vc.height = 0;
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

      function mkGlow(c0, c1, c2, c3) {
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, c0); gr.addColorStop(0.2, c1); gr.addColorStop(0.5, c2); gr.addColorStop(1, c3);
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
      }
      var spr = mkGlow('rgba(255,255,236,1)', 'rgba(255,234,165,.8)', 'rgba(255,208,115,.24)', 'rgba(255,208,115,0)');
      var wht = mkGlow('rgba(255,255,255,1)', 'rgba(255,255,255,.55)', 'rgba(255,255,255,.14)', 'rgba(255,255,255,0)');
      var fly = mkGlow('rgba(250,255,220,1)', 'rgba(220,255,130,.75)', 'rgba(170,240,90,.2)', 'rgba(170,240,90,0)');

      // ─── particles ───
      var skyTw = [];
      for (var si = 0; si < 26; si++) skyTw.push({ x: Math.random(), y: Math.random(), tw: rnd(0, TAU), rate: rnd(2, 5), s: rnd(0.8, 1.8), col: si % 3 === 0 ? glow : si % 4 === 0 ? accent : '#FFFFFF' });
      var flies = [];
      for (var fi = 0; fi < 9; fi++) flies.push({ x: rnd(-1.6, 1.6), y: rnd(0.05, 0.9), ph: rnd(0, TAU), sp: rnd(0.6, 1.3), bl: rnd(2, 4) });
      var grabSp = [];
      for (var gi = 0; gi < 14; gi++) grabSp.push({ a: gi / 14 * TAU + rnd(-0.15, 0.15), v: rnd(0.8, 1.3), s: rnd(0.04, 0.07), c: gi % 3 === 0 ? accent : gi % 3 === 1 ? '#FFFFFF' : glow });
      var hugH = [];
      for (var hi = 0; hi < 5; hi++) hugH.push({ dl: hi * 110, sd: hi % 2 ? 1 : -1, ph: rnd(0, TAU), x: rnd(0.25, 0.55) });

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
      function ell(x, y, rx, ry) { ctx.moveTo(x + rx, y); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); }
      function limb(x0, y0, x1, y1, w, col, line) {
        ctx.lineCap = 'round';
        ctx.lineWidth = w + LW * 2; ctx.strokeStyle = line;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        ctx.lineWidth = w; ctx.strokeStyle = col; ctx.stroke();
      }
      function topFade(y) { return clamp01((y - Lx.top - 4) / 26); }
      function goldStar(x, y, r, rot, sx, sy, face) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sx, sy);
        var g = ctx.createRadialGradient(-r * 0.25, -r * 0.3, r * 0.05, 0, 0, r * 1.05);
        g.addColorStop(0, '#FFFDEB'); g.addColorStop(0.45, '#FFE36B'); g.addColorStop(1, '#F6A825');
        ctx.lineJoin = 'round';
        starPath(ctx, 0, 0, r, 0, 0.5, 0.2);
        ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = '#D9831A'; ctx.lineWidth = r * 0.08; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.75)';
        ctx.beginPath(); ctx.ellipse(-r * 0.2, -r * 0.33, r * 0.17, r * 0.08, -0.5, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#8A4A10'; ctx.lineWidth = r * 0.07; ctx.lineCap = 'round';
        ctx.beginPath();
        if (face) { ctx.arc(-r * 0.2, r * 0.04, r * 0.09, Math.PI + 0.3, TAU - 0.3); ctx.moveTo(r * 0.29, r * 0.04); ctx.arc(r * 0.2, r * 0.04, r * 0.09, Math.PI + 0.3, TAU - 0.3); }
        else { ctx.moveTo(-r * 0.2, -r * 0.02); ctx.lineTo(-r * 0.2, r * 0.08); ctx.moveTo(r * 0.2, -r * 0.02); ctx.lineTo(r * 0.2, r * 0.08); }
        ctx.moveTo(-r * 0.09, r * 0.2); ctx.quadraticCurveTo(0, r * 0.3, r * 0.09, r * 0.2); ctx.stroke();
        ctx.fillStyle = 'rgba(255,140,120,.45)'; ctx.beginPath(); ell(-r * 0.32, r * 0.16, r * 0.08, r * 0.045); ell(r * 0.32, r * 0.16, r * 0.08, r * 0.045); ctx.fill();
        ctx.restore();
      }

      // ─── the trampoline (dips: [{x px, d px}]) ───
      var DIPN = 25, dipY = new Float64Array(DIPN + 1);
      function dipAt(x, dips) {
        var s = 0, b = Lx.b;
        for (var i = 0; i < dips.length; i++) { var q = (x - dips[i].x) / (0.55 * b); s += dips[i].d * Math.exp(-q * q); }
        return s;
      }
      function drawTrampolineBack(dips) {
        var b = Lx.b, x0 = Lx.cx, y0 = Lx.mat, FR = 1.2 * b, Fr = 0.26 * b, MR = 0.98 * b, Mr = 0.2 * b, i, a;
        // shadow on the lawn
        ctx.fillStyle = 'rgba(5,10,12,.45)'; ctx.beginPath(); ctx.ellipse(x0, Lx.gy + 0.02 * b, FR * 1.08, 0.13 * b, 0, 0, TAU); ctx.fill();
        // legs (U-shaped), back ones darker
        ctx.lineCap = 'round';
        [[-0.55, 0], [0.55, 0], [-0.88, 1], [0.88, 1]].forEach(function (L) {
          var lx = x0 + L[0] * FR, ly = y0 + Fr * Math.sqrt(Math.max(0, 1 - L[0] * L[0])) * (L[1] ? 1 : -1) * (L[1] ? 0.7 : 0.6);
          var gy = Lx.gy - (L[1] ? 0 : 0.06 * b), w = 0.13 * b;
          ctx.strokeStyle = '#1A1428'; ctx.lineWidth = 0.055 * b;
          ctx.beginPath(); ctx.moveTo(lx - w, ly); ctx.lineTo(lx - w * 0.8, gy); ctx.lineTo(lx + w * 0.8, gy); ctx.lineTo(lx + w, ly); ctx.stroke();
          ctx.strokeStyle = L[1] ? '#9AA3BD' : '#6C7390'; ctx.lineWidth = 0.032 * b; ctx.stroke();
        });
        // back half of the frame tube
        ctx.lineWidth = 0.075 * b; ctx.strokeStyle = '#1A1428';
        ctx.beginPath(); ctx.ellipse(x0, y0, FR, Fr, 0, Math.PI, TAU); ctx.stroke();
        ctx.lineWidth = 0.05 * b; ctx.strokeStyle = '#A9B1CC'; ctx.stroke();
        // the mat (a stretchy net) — the front edge sags under every landing
        for (i = 0; i <= DIPN; i++) { var xx = x0 - MR + 2 * MR * i / DIPN; dipY[i] = dipAt(xx, dips); }
        ctx.beginPath(); ctx.ellipse(x0, y0, MR, Mr, 0, Math.PI, TAU);
        for (i = DIPN; i >= 0; i--) {
          var u = -1 + 2 * i / DIPN, xx2 = x0 + u * MR;
          ctx.lineTo(xx2, y0 + Mr * Math.sqrt(Math.max(0, 1 - u * u)) + dipY[i] * 0.95);
        }
        ctx.closePath();
        var mg = ctx.createLinearGradient(0, y0 - Mr, 0, y0 + Mr + 0.25 * b);
        mg.addColorStop(0, '#2A2547'); mg.addColorStop(0.6, '#17142C'); mg.addColorStop(1, '#0C0A1A');
        ctx.fillStyle = mg; ctx.fill();
        ctx.save(); ctx.clip();
        ctx.strokeStyle = 'rgba(160,170,230,.13)'; ctx.lineWidth = Math.max(1, 0.008 * b);
        ctx.beginPath();
        for (i = -12; i <= 12; i++) {
          var xm = x0 + i * 0.09 * b, dm = dipAt(xm, dips);
          ctx.moveTo(xm, y0 - Mr); ctx.quadraticCurveTo(xm, y0 + dm * 0.6, xm, y0 + Mr + dm);
        }
        for (i = -3; i <= 4; i++) {
          var yy = y0 + i * 0.05 * b;
          ctx.moveTo(x0 - MR, yy);
          for (var j = 0; j <= 10; j++) { var xj = x0 - MR + 2 * MR * j / 10; ctx.lineTo(xj, yy + dipAt(xj, dips) * (0.5 + 0.12 * i)); }
        }
        ctx.stroke();
        // a moonlit sheen + the dents' shading
        ctx.fillStyle = 'rgba(190,200,255,.07)'; ctx.beginPath(); ctx.ellipse(x0 - MR * 0.3, y0 - Mr * 0.4, MR * 0.45, Mr * 0.3, 0, 0, TAU); ctx.fill();
        for (i = 0; i < dips.length; i++) {
          if (dips[i].d < 0.5) continue;
          var dg = ctx.createRadialGradient(dips[i].x, y0 + dips[i].d * 0.6, 0, dips[i].x, y0 + dips[i].d * 0.6, 0.5 * b);
          dg.addColorStop(0, 'rgba(0,0,0,' + Math.min(0.4, dips[i].d / b * 1.6).toFixed(3) + ')'); dg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = dg; ctx.fillRect(dips[i].x - 0.5 * b, y0 - Mr, b, Mr * 2 + 0.3 * b);
        }
        ctx.restore();
        ctx.strokeStyle = PAD; ctx.lineWidth = Math.max(1, 0.016 * b);
        ctx.beginPath(); ctx.ellipse(x0, y0, MR, Mr, 0, Math.PI, TAU); ctx.stroke();
        // springs all around (they stretch with the mat's front edge)
        var NS = 26;
        for (i = 0; i < NS; i++) {
          a = (i + 0.5) / NS * TAU;
          var ca = Math.cos(a), sa = Math.sin(a);
          var ix = x0 + ca * MR, iy = y0 + sa * Mr, ox = x0 + ca * (FR - 0.03 * b), oy = y0 + sa * (Fr - 0.008 * b);
          if (sa > 0) iy += dipAt(ix, dips) * 0.95;
          var dx = ox - ix, dy = oy - iy, n = 5;
          ctx.strokeStyle = sa > 0 ? '#D8DCEC' : '#8C93AE'; ctx.lineWidth = Math.max(1, 0.012 * b);
          ctx.beginPath(); ctx.moveTo(ix, iy);
          var len = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / len, ny = dx / len, amp = 0.018 * b;
          for (var z = 1; z < n * 2; z++) { var f = z / (n * 2); ctx.lineTo(ix + dx * f + nx * amp * (z % 2 ? 1 : -1), iy + dy * f + ny * amp * (z % 2 ? 1 : -1)); }
          ctx.lineTo(ox, oy); ctx.stroke();
        }
      }
      function drawTrampolineFront() {
        var b = Lx.b, x0 = Lx.cx, y0 = Lx.mat, FR = 1.2 * b, Fr = 0.26 * b;
        // front frame tube + soft safety pad (alternating segments)
        ctx.lineCap = 'butt';
        ctx.lineWidth = 0.13 * b; ctx.strokeStyle = '#1A1428';
        ctx.beginPath(); ctx.ellipse(x0, y0, FR, Fr, 0, 0, Math.PI); ctx.stroke();
        var NP = 10;
        for (var i = 0; i < NP; i++) {
          ctx.strokeStyle = i % 2 ? PAD : PAD2; ctx.lineWidth = 0.1 * b;
          ctx.beginPath(); ctx.ellipse(x0, y0, FR, Fr, 0, i / NP * Math.PI, (i + 1) / NP * Math.PI + 0.004); ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = Math.max(1, 0.016 * b);
        ctx.beginPath(); ctx.ellipse(x0, y0 - 0.03 * b, FR, Fr, 0, 0.15, Math.PI - 0.15); ctx.stroke();
        ctx.lineCap = 'round';
      }

      // ─── the bunny ───
      var EP = [];
      for (var ei = 0; ei <= 14; ei++) EP.push([0, 0, 0, 0]);
      function earRibbon(bx, by, ang, len, wid, bend, fill, inner) {
        var dx = Math.sin(ang), dy = -Math.cos(ang);
        var p1x = bx + dx * len * 0.55, p1y = by + dy * len * 0.55, a2 = ang + bend;
        var p2x = p1x + Math.sin(a2) * len * 0.48, p2y = p1y - Math.cos(a2) * len * 0.48;
        var i, N = 14;
        function build(w0, u0, u1) {
          for (i = 0; i <= N; i++) {
            var u = lerp(u0, u1, i / N), v = 1 - u;
            var px = v * v * bx + 2 * v * u * p1x + u * u * p2x, py = v * v * by + 2 * v * u * p1y + u * u * p2y;
            var tx = 2 * v * (p1x - bx) + 2 * u * (p2x - p1x), ty = 2 * v * (p1y - by) + 2 * u * (p2y - p1y), tl = Math.sqrt(tx * tx + ty * ty) || 1;
            var w = w0 * (0.66 + 0.48 * Math.sin(Math.PI * Math.min(1, u * 1.05)));
            if (u > 0.82) w *= Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.82) / 0.18, 2)));
            EP[i][0] = px - ty / tl * w; EP[i][1] = py + tx / tl * w; EP[i][2] = px + ty / tl * w; EP[i][3] = py - tx / tl * w;
          }
          ctx.beginPath(); ctx.moveTo(EP[0][0], EP[0][1]);
          for (i = 1; i <= N; i++) ctx.lineTo(EP[i][0], EP[i][1]);
          for (i = N; i >= 0; i--) ctx.lineTo(EP[i][2], EP[i][3]);
          ctx.closePath();
        }
        build(wid, 0, 1);
        ctx.lineWidth = LW * 2; ctx.strokeStyle = BC.line; ctx.stroke();
        var g = ctx.createLinearGradient(bx - wid, 0, bx + wid, 0);
        g.addColorStop(0, fill); g.addColorStop(1, BC.sh);
        ctx.fillStyle = g; ctx.fill();
        build(wid * 0.5, 0.12, 0.9);
        var ig = ctx.createLinearGradient(p2x, p2y, bx, by);
        ig.addColorStop(0, BC.earInLt); ig.addColorStop(1, inner);
        ctx.fillStyle = ig; ctx.fill();
      }
      function bow(x, y, ang, sc) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(sc, sc);
        var g = ctx.createLinearGradient(0, -0.08, 0, 0.08);
        g.addColorStop(0, BC.bowLt); g.addColorStop(0.5, BC.bow); g.addColorStop(1, BC.bowDk);
        ctx.lineWidth = 0.02; ctx.strokeStyle = BC.line; ctx.fillStyle = BC.bow;
        ctx.beginPath(); ctx.moveTo(-0.01, 0.01); ctx.lineTo(-0.06, 0.11); ctx.lineTo(-0.03, 0.1); ctx.lineTo(-0.018, 0.12); ctx.lineTo(0.012, 0.015); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0.01, 0.01); ctx.lineTo(0.068, 0.1); ctx.lineTo(0.038, 0.1); ctx.lineTo(0.032, 0.12); ctx.lineTo(-0.008, 0.015); ctx.closePath(); ctx.fill(); ctx.stroke();
        for (var s = -1; s <= 1; s += 2) {
          ctx.beginPath(); ctx.moveTo(0, 0);
          ctx.bezierCurveTo(s * 0.05, -0.095, s * 0.145, -0.08, s * 0.135, 0.0);
          ctx.bezierCurveTo(s * 0.13, 0.07, s * 0.05, 0.055, 0, 0);
          ctx.fillStyle = g; ctx.fill(); ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,.65)'; ctx.beginPath(); ctx.ellipse(s * 0.08, -0.04, 0.025, 0.012, s * 0.3, 0, TAU); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(s * 0.1, 0.02, 0.008, 0, TAU); ctx.arc(s * 0.06, 0.03, 0.006, 0, TAU); ctx.fill();
        }
        ctx.beginPath(); ctx.ellipse(0, 0, 0.036, 0.033, 0, 0, TAU); ctx.fillStyle = BC.bow; ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      // eye: mode 0 open (look lx/ly), 1 happy ^^, 2 squeezed > <, 3 wide sparkly
      function bEye(ex, ey, side, E, rx, ry, C, sc) {
        var i;
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        if (E.eye === 1) {
          ctx.strokeStyle = C.line; ctx.lineWidth = 0.03 * sc;
          ctx.beginPath(); ctx.arc(ex, ey + ry * 0.45, rx * 0.85, Math.PI + 0.45, TAU - 0.45); ctx.stroke();
          return;
        }
        if (E.eye === 2) {
          ctx.strokeStyle = C.line; ctx.lineWidth = 0.028 * sc;
          ctx.beginPath(); ctx.moveTo(ex - side * rx * 0.75, ey - ry * 0.55); ctx.lineTo(ex + side * rx * 0.55, ey); ctx.lineTo(ex - side * rx * 0.75, ey + ry * 0.5); ctx.stroke();
          return;
        }
        var o = E.open === undefined ? 1 : E.open;
        if (o < 0.15) { ctx.strokeStyle = C.line; ctx.lineWidth = 0.026 * sc; ctx.beginPath(); ctx.arc(ex, ey - ry * 0.3, rx * 0.85, 0.45, Math.PI - 0.45); ctx.stroke(); return; }
        var wide = E.eye === 3 ? 1.1 : 1;
        rx *= wide; ry *= wide;
        var ryo = ry * o, cy = ey + ry * (1 - o) * 0.5;
        ctx.save();
        ctx.beginPath(); ctx.ellipse(ex, cy, rx, ryo, 0, 0, TAU); ctx.clip();
        var ix = ex + (E.lx || 0) * rx * 0.2, iy = ey + (E.ly || 0) * ry * 0.18;
        var ig = ctx.createLinearGradient(0, iy - ry, 0, iy + ry);
        ig.addColorStop(0, C.iris0); ig.addColorStop(0.55, C.iris1); ig.addColorStop(1, C.iris2);
        ctx.fillStyle = ig; ctx.fillRect(ex - rx, cy - ryo, rx * 2, ryo * 2);
        ctx.fillStyle = '#120818'; ctx.beginPath(); ctx.ellipse(ix, iy + ry * 0.05, rx * 0.56, ry * 0.64, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(ex, cy - ryo, rx * 1.2, ryo * 0.45, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(ix + rx * 0.28, iy - ry * 0.34, rx * 0.4, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(ix - rx * 0.36, iy + ry * 0.36, rx * 0.17, 0, TAU); ctx.fill();
        if (E.eye === 3) { sparkPath(ctx, ix - rx * 0.3, iy - ry * 0.42, rx * 0.26); ctx.fill(); sparkPath(ctx, ix + rx * 0.4, iy + ry * 0.3, rx * 0.18); ctx.fill(); }
        ctx.restore();
        ctx.strokeStyle = C.line; ctx.lineWidth = 0.014 * sc;
        ctx.beginPath(); ctx.ellipse(ex, cy, rx, ryo, 0, 0, TAU); ctx.stroke();
        ctx.lineWidth = 0.028 * sc;
        ctx.beginPath(); ctx.ellipse(ex, cy, rx, ryo, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
        ctx.lineWidth = 0.016 * sc;
        for (i = 0; i < 2; i++) {
          var la = side > 0 ? TAU - 0.3 - i * 0.42 : Math.PI + 0.3 + i * 0.42;
          var lx0 = ex + Math.cos(la) * rx, ly0 = cy + Math.sin(la) * ryo;
          ctx.beginPath(); ctx.moveTo(lx0, ly0); ctx.lineTo(lx0 + side * 0.03 * sc, ly0 - 0.024 * sc + i * 0.008 * sc); ctx.stroke();
        }
      }
      function mouthDraw(x, y, m, sc, C) {
        ctx.strokeStyle = C.line; ctx.lineWidth = 0.015 * sc; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        if (m === 1) {          // open smile
          ctx.beginPath(); ctx.moveTo(x - 0.06 * sc, y); ctx.quadraticCurveTo(x, y + 0.13 * sc, x + 0.06 * sc, y); ctx.quadraticCurveTo(x, y + 0.02 * sc, x - 0.06 * sc, y); ctx.closePath();
          ctx.fillStyle = '#7E2748'; ctx.fill();
          ctx.save(); ctx.clip(); ctx.fillStyle = '#FF8FAE'; ctx.beginPath(); ctx.ellipse(x, y + 0.1 * sc, 0.04 * sc, 0.035 * sc, 0, 0, TAU); ctx.fill(); ctx.restore();
          ctx.stroke();
        } else if (m === 2) {   // "o!"
          ctx.beginPath(); ctx.ellipse(x, y + 0.025 * sc, 0.028 * sc, 0.032 * sc, 0, 0, TAU); ctx.fillStyle = '#7E2748'; ctx.fill(); ctx.stroke();
        } else {
          ctx.beginPath(); ctx.moveTo(x - 0.05 * sc, y - 0.005 * sc); ctx.quadraticCurveTo(x - 0.025 * sc, y + 0.035 * sc, x, y); ctx.quadraticCurveTo(x + 0.025 * sc, y + 0.035 * sc, x + 0.05 * sc, y - 0.005 * sc); ctx.stroke();
        }
      }
      // B: x,y (px, feet), sx,sy, rot, tuck, earA (spread), earB (bend), arms: aL/aR [x,y] paw targets, eye, mouth, lx, ly, blush, hold (star in arms)
      function drawBunny(B, t) {
        var b = Lx.b, i, s;
        ctx.save();
        ctx.translate(B.x, B.y); ctx.scale(b, b);
        if (B.rot) { ctx.translate(0, -0.55); ctx.rotate(B.rot); ctx.translate(0, 0.55); }
        ctx.scale(B.sx, B.sy);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        var tk = B.tuck || 0, hy = -0.8 + 0.12 * tk;
        // ears (left upright, right with a floppy tip)
        var eL = 1 - 0.35 * tk;
        earRibbon(-0.14, hy - 0.24, -0.2 - B.earA, 0.6 * eL, 0.085, -0.1 + B.earB * 0.6, BC.fur, BC.earIn);
        earRibbon(0.15, hy - 0.24, 0.24 + B.earA, 0.58 * eL, 0.085, 0.75 + B.earB, BC.fur, BC.earIn);
        // tail puff
        ctx.beginPath(); circ(0.31, -0.14, 0.095); ctx.lineWidth = LW * 2; ctx.strokeStyle = BC.line; ctx.stroke(); ctx.fillStyle = BC.fur; ctx.fill();
        // feet
        for (s = -1; s <= 1; s += 2) {
          var fx = s * (0.17 - 0.05 * tk), fy = -0.035 - 0.12 * tk;
          ctx.beginPath(); ctx.ellipse(fx, fy, 0.13, 0.072, 0, 0, TAU);
          ctx.fillStyle = BC.fur; ctx.fill(); ctx.lineWidth = LW; ctx.strokeStyle = BC.line; ctx.stroke();
          ctx.strokeStyle = hexA(BC.line, 0.45); ctx.lineWidth = 0.009;
          ctx.beginPath(); ctx.moveTo(fx - 0.035, fy - 0.01); ctx.lineTo(fx - 0.035, fy - 0.06); ctx.moveTo(fx + 0.035, fy - 0.01); ctx.lineTo(fx + 0.035, fy - 0.06); ctx.stroke();
        }
        // body + head silhouette
        function sil() {
          ctx.beginPath();
          ctx.ellipse(0, -0.33 + 0.06 * tk, 0.345, 0.315 - 0.04 * tk, 0, 0, TAU);
          ell(0, hy, 0.41, 0.33); ell(0, hy + 0.09, 0.44, 0.235);
        }
        sil(); ctx.lineWidth = LW * 2; ctx.strokeStyle = BC.line; ctx.stroke();
        var g = ctx.createRadialGradient(-0.12, hy - 0.12, 0.03, 0, -0.45, 0.75);
        g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.55, BC.fur); g.addColorStop(0.85, BC.sh); g.addColorStop(1, BC.sh2);
        sil(); ctx.fillStyle = g; ctx.fill();
        ctx.save(); sil(); ctx.clip();
        ctx.fillStyle = 'rgba(200,190,230,.35)'; ctx.beginPath(); ctx.ellipse(0, hy + 0.36, 0.36, 0.08, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,240,248,.9)'; ctx.beginPath(); ctx.ellipse(0, -0.27 + 0.05 * tk, 0.2, 0.17, 0, 0, TAU); ctx.fill();
        ctx.restore();
        ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.ellipse(-0.17, hy - 0.2, 0.09, 0.035, -0.45, 0, TAU); ctx.fill();
        // cheeks / blush
        ctx.fillStyle = 'rgba(255,128,170,' + (0.42 + 0.3 * (B.blush || 0)).toFixed(3) + ')';
        ctx.beginPath(); ell(-0.27, hy + 0.11, 0.07, 0.038); ell(0.27, hy + 0.11, 0.07, 0.038); ctx.fill();
        // eyes, nose, mouth, whiskers
        bEye(-0.155, hy + 0.01, -1, B, 0.088, 0.105, BC, 1);
        bEye(0.155, hy + 0.01, 1, B, 0.088, 0.105, BC, 1);
        ctx.beginPath(); ctx.moveTo(-0.03, hy + 0.085); ctx.quadraticCurveTo(0, hy + 0.075, 0.03, hy + 0.085); ctx.quadraticCurveTo(0.025, hy + 0.105, 0, hy + 0.118); ctx.quadraticCurveTo(-0.025, hy + 0.105, -0.03, hy + 0.085); ctx.closePath();
        ctx.fillStyle = BC.nose; ctx.fill(); ctx.lineWidth = 0.01; ctx.strokeStyle = BC.line; ctx.stroke();
        mouthDraw(0, hy + 0.135, B.mouth, 1, BC);
        ctx.strokeStyle = 'rgba(160,140,190,.55)'; ctx.lineWidth = 0.008; ctx.beginPath();
        for (s = -1; s <= 1; s += 2) for (i = 0; i < 2; i++) { ctx.moveTo(s * 0.2, hy + 0.1 + i * 0.03); ctx.lineTo(s * 0.33, hy + 0.08 + i * 0.05); }
        ctx.stroke();
        // bow on the left ear
        bow(-0.2, hy - 0.24, -0.35 - B.earA * 0.5, 1.25);
        // the star in her arms (super: hugged all along)
        if (B.hold > 0) {
          var hs = 0.25 * B.hold;
          glowDot(spr, 0, -0.38, hs * 2.6, 0.5 * B.hold);
          goldStar(0, -0.38, hs, 0.12 * Math.sin(t * 0.004), 1, 1, true);
        }
        // arms (little paws)
        for (s = -1; s <= 1; s += 2) {
          var A = s < 0 ? B.aL : B.aR, sx0 = s * 0.27, sy0 = -0.47 + 0.05 * tk;
          limb(sx0, sy0, A[0], A[1], 0.1, BC.fur, BC.line);
          ctx.beginPath(); ctx.arc(A[0], A[1], 0.065, 0, TAU); ctx.fillStyle = BC.fur; ctx.fill(); ctx.lineWidth = LW; ctx.strokeStyle = BC.line; ctx.stroke();
          ctx.fillStyle = BC.pad; ctx.beginPath(); ctx.arc(A[0], A[1] + 0.012, 0.022, 0, TAU); ctx.fill();
        }
        ctx.restore();
      }

      // ─── the friends (super) ───
      function drawKitten(F, t) {
        var b = Lx.b * 0.78, i, s;
        ctx.save(); ctx.translate(F.x, F.y); ctx.scale(b, b);
        if (F.rot) { ctx.translate(0, -0.5); ctx.rotate(F.rot); ctx.translate(0, 0.5); }
        ctx.scale(F.sx, F.sy);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        var C = KC, sw = Math.sin(t * 0.008) * 0.06;
        // tail
        ctx.beginPath(); ctx.moveTo(0.2, -0.12); ctx.bezierCurveTo(0.45, -0.15, 0.5 + sw, -0.45, 0.38 + sw, -0.62);
        ctx.lineWidth = 0.1 + LW * 2; ctx.strokeStyle = C.line; ctx.stroke(); ctx.lineWidth = 0.1; ctx.strokeStyle = C.fur; ctx.stroke();
        ctx.strokeStyle = C.stripe; ctx.lineWidth = 0.102; ctx.lineCap = 'butt';
        ctx.beginPath(); ctx.moveTo(0.43, -0.25); ctx.lineTo(0.45, -0.3); ctx.moveTo(0.47 + sw * 0.6, -0.4); ctx.lineTo(0.47 + sw * 0.7, -0.45); ctx.stroke(); ctx.lineCap = 'round';
        // feet
        for (s = -1; s <= 1; s += 2) { ctx.beginPath(); ctx.ellipse(s * 0.13, -0.03, 0.09, 0.055, 0, 0, TAU); ctx.fillStyle = C.lt; ctx.fill(); ctx.lineWidth = LW; ctx.strokeStyle = C.line; ctx.stroke(); }
        // body
        ctx.beginPath(); ctx.ellipse(0, -0.3, 0.26, 0.28, 0, 0, TAU); ctx.lineWidth = LW * 2; ctx.strokeStyle = C.line; ctx.stroke();
        var g = ctx.createRadialGradient(-0.06, -0.4, 0.02, 0, -0.3, 0.32); g.addColorStop(0, C.lt); g.addColorStop(0.5, C.fur); g.addColorStop(1, mixHex(C.fur, C.stripe, 0.5));
        ctx.fillStyle = g; ctx.fill();
        ctx.save(); ctx.clip();
        ctx.fillStyle = C.lt; ctx.beginPath(); ctx.ellipse(0, -0.26, 0.13, 0.16, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = C.stripe; ctx.lineWidth = 0.035;
        ctx.beginPath(); for (s = -1; s <= 1; s += 2) { ctx.moveTo(s * 0.27, -0.4); ctx.quadraticCurveTo(s * 0.19, -0.36, s * 0.18, -0.28); ctx.moveTo(s * 0.28, -0.28); ctx.quadraticCurveTo(s * 0.2, -0.24, s * 0.2, -0.16); } ctx.stroke();
        ctx.restore();
        // arms
        for (s = -1; s <= 1; s += 2) {
          var A = s < 0 ? F.aL : F.aR;
          limb(s * 0.17, -0.42, A[0], A[1], 0.085, C.fur, C.line);
          ctx.beginPath(); ctx.arc(A[0], A[1], 0.055, 0, TAU); ctx.fillStyle = C.lt; ctx.fill(); ctx.lineWidth = LW; ctx.strokeStyle = C.line; ctx.stroke();
        }
        // head
        var hy = -0.75;
        for (s = -1; s <= 1; s += 2) {
          ctx.save(); ctx.translate(s * 0.2, hy - 0.16); ctx.rotate(s * (0.32 + F.earA));
          ctx.beginPath(); ctx.moveTo(-0.11, 0.06); ctx.quadraticCurveTo(-0.08, -0.1, 0.0, -0.22); ctx.quadraticCurveTo(0.08, -0.1, 0.11, 0.06); ctx.closePath();
          ctx.fillStyle = C.fur; ctx.fill(); ctx.lineWidth = LW * 1.1; ctx.strokeStyle = C.line; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-0.06, 0.03); ctx.quadraticCurveTo(-0.04, -0.07, 0, -0.14); ctx.quadraticCurveTo(0.04, -0.07, 0.06, 0.03); ctx.closePath();
          ctx.fillStyle = C.earIn; ctx.fill();
          ctx.restore();
        }
        ctx.beginPath(); ctx.ellipse(0, hy, 0.36, 0.29, 0, 0, TAU); ell(-0.24, hy + 0.1, 0.13, 0.1); ell(0.24, hy + 0.1, 0.13, 0.1);
        ctx.lineWidth = LW * 2; ctx.strokeStyle = C.line; ctx.stroke();
        var hg = ctx.createRadialGradient(-0.08, hy - 0.1, 0.02, 0, hy, 0.4); hg.addColorStop(0, C.lt); hg.addColorStop(0.6, C.fur); hg.addColorStop(1, mixHex(C.fur, C.stripe, 0.4));
        ctx.fillStyle = hg; ctx.fill();
        ctx.save(); ctx.clip();
        ctx.strokeStyle = C.stripe; ctx.lineWidth = 0.028;
        ctx.beginPath(); ctx.moveTo(0, hy - 0.28); ctx.lineTo(0, hy - 0.18); ctx.moveTo(-0.07, hy - 0.27); ctx.lineTo(-0.05, hy - 0.18); ctx.moveTo(0.07, hy - 0.27); ctx.lineTo(0.05, hy - 0.18);
        ctx.moveTo(-0.36, hy + 0.0); ctx.lineTo(-0.27, hy + 0.02); ctx.moveTo(0.36, hy + 0.0); ctx.lineTo(0.27, hy + 0.02); ctx.stroke();
        ctx.fillStyle = C.lt; ctx.beginPath(); ell(-0.05, hy + 0.13, 0.075, 0.055); ell(0.05, hy + 0.13, 0.075, 0.055); ctx.fill();
        ctx.restore();
        ctx.fillStyle = 'rgba(255,128,170,.5)'; ctx.beginPath(); ell(-0.22, hy + 0.1, 0.055, 0.03); ell(0.22, hy + 0.1, 0.055, 0.03); ctx.fill();
        bEye(-0.125, hy + 0.0, -1, F, 0.075, 0.09, C, 1);
        bEye(0.125, hy + 0.0, 1, F, 0.075, 0.09, C, 1);
        ctx.beginPath(); ctx.moveTo(-0.028, hy + 0.075); ctx.lineTo(0.028, hy + 0.075); ctx.quadraticCurveTo(0.025, hy + 0.09, 0, hy + 0.1); ctx.quadraticCurveTo(-0.025, hy + 0.09, -0.028, hy + 0.075); ctx.closePath();
        ctx.fillStyle = C.nose; ctx.fill(); ctx.lineWidth = 0.01; ctx.strokeStyle = C.line; ctx.stroke();
        mouthDraw(0, hy + 0.115, F.mouth, 0.9, C);
        ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 0.008; ctx.beginPath();
        for (s = -1; s <= 1; s += 2) for (i = 0; i < 2; i++) { ctx.moveTo(s * 0.2, hy + 0.09 + i * 0.03); ctx.lineTo(s * 0.42, hy + 0.06 + i * 0.06); }
        ctx.stroke();
        ctx.restore();
      }
      var SPK = [];
      for (var sp = 0; sp <= 18; sp++) SPK.push(-Math.PI * 1.12 + sp / 18 * Math.PI * 1.24);
      function drawHog(F, t) {
        var b = Lx.b * 0.7, i, s;
        ctx.save(); ctx.translate(F.x, F.y); ctx.scale(b, b);
        if (F.rot) { ctx.translate(0, -0.45); ctx.rotate(F.rot); ctx.translate(0, 0.45); }
        ctx.scale(F.sx, F.sy);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        var C = HC, cy = -0.46;
        // spiky mantle (a halo of quills around the top and sides)
        function quills(g, sc) {
          ctx.beginPath();
          for (i = 0; i < SPK.length; i++) {
            var a = SPK[i], a2 = a + (SPK[1] - SPK[0]) * 0.5, r0 = 0.4 * sc, r1 = (0.6 + (i % 2 ? 0.03 : 0)) * sc;
            var px = Math.cos(a) * r0, py = cy + Math.sin(a) * r0 * 1.02;
            if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
            if (i < SPK.length - 1) ctx.lineTo(Math.cos(a2) * r1 + g, cy + Math.sin(a2) * r1);
          }
          ctx.lineTo(0.36 * sc, cy + 0.36 * sc); ctx.lineTo(-0.36 * sc, cy + 0.36 * sc); ctx.closePath();
        }
        quills(0, 1); ctx.lineWidth = LW * 2; ctx.strokeStyle = C.line; ctx.stroke();
        var qg = ctx.createRadialGradient(0, cy, 0.2, 0, cy, 0.62); qg.addColorStop(0, C.spLt); qg.addColorStop(0.65, C.sp); qg.addColorStop(1, C.spDk);
        ctx.fillStyle = qg; ctx.fill();
        ctx.strokeStyle = 'rgba(255,220,180,.35)'; ctx.lineWidth = 0.014;
        ctx.beginPath(); for (i = 1; i < SPK.length - 1; i += 2) { var a3 = SPK[i] + 0.08; ctx.moveTo(Math.cos(a3) * 0.36, cy + Math.sin(a3) * 0.36); ctx.lineTo(Math.cos(a3) * 0.5, cy + Math.sin(a3) * 0.5); } ctx.stroke();
        // ears
        for (s = -1; s <= 1; s += 2) {
          ctx.beginPath(); ctx.ellipse(s * 0.3, cy - 0.12, 0.075, 0.07, 0, 0, TAU); ctx.fillStyle = C.face; ctx.fill(); ctx.lineWidth = LW; ctx.strokeStyle = C.line; ctx.stroke();
          ctx.beginPath(); ctx.ellipse(s * 0.3, cy - 0.12, 0.04, 0.035, 0, 0, TAU); ctx.fillStyle = C.earIn; ctx.fill();
        }
        // feet
        for (s = -1; s <= 1; s += 2) { ctx.beginPath(); ctx.ellipse(s * 0.13, -0.03, 0.085, 0.05, 0, 0, TAU); ctx.fillStyle = C.faceSh; ctx.fill(); ctx.lineWidth = LW; ctx.strokeStyle = C.line; ctx.stroke(); }
        // face + belly
        ctx.beginPath(); ctx.ellipse(0, cy + 0.06, 0.3, 0.4, 0, 0, TAU); ctx.lineWidth = LW * 2; ctx.strokeStyle = C.line; ctx.stroke();
        var fg = ctx.createRadialGradient(-0.06, cy - 0.05, 0.02, 0, cy + 0.05, 0.42); fg.addColorStop(0, '#FFF4E4'); fg.addColorStop(0.6, C.face); fg.addColorStop(1, C.faceSh);
        ctx.fillStyle = fg; ctx.fill();
        // arms
        for (s = -1; s <= 1; s += 2) {
          var A = s < 0 ? F.aL : F.aR;
          limb(s * 0.22, cy + 0.2, A[0], A[1], 0.075, C.faceSh, C.line);
        }
        // face
        ctx.fillStyle = 'rgba(255,128,150,.5)'; ctx.beginPath(); ell(-0.18, cy + 0.07, 0.055, 0.03); ell(0.18, cy + 0.07, 0.055, 0.03); ctx.fill();
        bEye(-0.1, cy - 0.03, -1, F, 0.06, 0.075, { line: C.line, iris0: '#1A0E08', iris1: '#3A2214', iris2: '#7A4E30' }, 0.9);
        bEye(0.1, cy - 0.03, 1, F, 0.06, 0.075, { line: C.line, iris0: '#1A0E08', iris1: '#3A2214', iris2: '#7A4E30' }, 0.9);
        ctx.fillStyle = '#FFF4E6'; ctx.beginPath(); ctx.ellipse(0, cy + 0.08, 0.08, 0.06, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#2A1810'; ctx.beginPath(); ctx.ellipse(0, cy + 0.055, 0.042, 0.034, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(-0.012, cy + 0.045, 0.011, 0, TAU); ctx.fill();
        mouthDraw(0, cy + 0.12, F.mouth, 0.75, C);
        ctx.restore();
      }

      // ─── motion: hops → position, squash, mat dip ───
      function hopState(hops, t, o, homeX, homeY) {
        var b = Lx.b, prev = null, next = null, i;
        for (i = 0; i < hops.length; i++) { if (t < hops[i][0]) { next = hops[i]; break; } prev = hops[i]; }
        o.air = 0; o.u = 0; o.vy = 0; o.depth = 0; o.hop = null; o.tl = 1e9; o.lastH = 0;
        if (prev && t < prev[0] + prev[1]) {
          var u = (t - prev[0]) / prev[1], p = prev[3], d = Math.abs(2 * u - 1);
          var hh = prev[2] * (1 - Math.pow(d, p));
          o.air = 1; o.u = u; o.hop = prev;
          o.bx = lerp(prev[4], prev[5], u); o.by = lerp(prev[6], prev[7], u) - hh;
          o.vy = (u < 0.5 ? 1 : -1) * Math.pow(d, p - 1);        // + rising, − falling
          var st = u < 0.22 ? 1 - u / 0.22 : u > 0.85 ? (u - 0.85) / 0.15 * 0.5 : 0;
          o.sy = 1 + 0.16 * st; o.sx = 1 - 0.1 * st;
          return o;
        }
        var X = prev ? prev[5] : homeX, Y = prev ? prev[7] : homeY;
        o.bx = X; o.by = Y;
        var dpt = 0;
        if (prev) {
          var tl = t - prev[0] - prev[1], imp = 0.35 + 0.5 * Math.min(1, prev[2]);
          o.tl = tl; o.lastH = prev[7] === 0 ? prev[2] : 0;
          dpt += imp * Math.exp(-tl / 105) * Math.cos(tl * 0.021);
        }
        if (next) {
          var q = (next[0] - t) / ms(110);
          if (q < 1) dpt += (0.22 + 0.35 * Math.min(1, next[2])) * Math.sin(Math.PI / 2 * (1 - q));
        }
        o.depth = dpt;
        o.sy = 1 - 0.28 * dpt; o.sx = 1 + 0.2 * dpt;
        return o;
      }

      var BN = { x: 0, y: 0, sx: 1, sy: 1, rot: 0, tuck: 0, earA: 0, earB: 0, aL: [-0.33, -0.3], aR: [0.33, -0.3], eye: 0, mouth: 0, lx: 0, ly: 0, blush: 0, hold: 0, open: 1 };
      var KT = { x: 0, y: 0, sx: 1, sy: 1, rot: 0, earA: 0, aL: [-0.24, -0.22], aR: [0.24, -0.22], eye: 0, mouth: 0, lx: 0, ly: 0 };
      var HG = { x: 0, y: 0, sx: 1, sy: 1, rot: 0, earA: 0, aL: [-0.26, -0.2], aR: [0.26, -0.2], eye: 0, mouth: 0, lx: 0, ly: 0 };
      var hsB = {}, hsK = {}, hsH = {};
      var dips = [];
      var starHeld = 0, starX = 0, starY = 0;

      function poseAll(t) {
        var b = Lx.b, cx = Lx.cx, mat = Lx.mat;
        dips.length = 0;
        // bunny
        hopState(bunHops, t, hsB, 0, 0);
        var B = BN;
        B.sx = hsB.sx; B.sy = hsB.sy; B.rot = 0; B.tuck = 0; B.blush = 0; B.open = 1;
        B.x = cx + hsB.bx * b;
        if (!hsB.air && hsB.by === 0) { var dB = Math.max(0, hsB.depth) * 0.24 * b; dips.push({ x: B.x, d: dB }); }
        // ears: trail behind the motion (droop going up, stream up falling), flop on impact
        B.earA = hsB.air ? 0.25 * Math.max(0, hsB.vy) - 0.05 * Math.max(0, -hsB.vy) : 0.25 * Math.max(0, hsB.depth) + 0.04 * Math.sin(t * 0.006);
        B.earB = hsB.air ? 0.6 * Math.max(0, hsB.vy) - 0.4 * Math.max(0, -hsB.vy) : 0.3 * Math.max(0, hsB.depth);
        // arms: down at rest, up when rising
        var up = hsB.air ? Math.max(0, hsB.vy) : 0;
        B.aL = [lerp(-0.34, -0.42, up), lerp(-0.3, -0.62, up)]; B.aR = [lerp(0.34, 0.42, up), lerp(-0.3, -0.62, up)];
        B.eye = 0; B.mouth = hsB.air ? 1 : 0; B.lx = 0.55; B.ly = -0.75;
        var tg = T.grab, tf0 = T.flip[0], tf1 = T.flip[1];
        if (t < tg) { B.lx = (Lx.sx - B.x) / b * 0.5; B.ly = -0.8; }
        // the somersault at the top of the third bounce
        if (t >= tf0 && t < tf1) {
          var qf = (t - tf0) / (tf1 - tf0);
          B.rot = -TAU * easeInOut(qf); B.tuck = Math.sin(Math.PI * qf); B.eye = 2; B.mouth = 2;
          B.aL = [lerp(B.aL[0], -0.2, B.tuck), lerp(B.aL[1], -0.42, B.tuck)]; B.aR = [lerp(B.aR[0], 0.2, B.tuck), lerp(B.aR[1], -0.42, B.tuck)];
          B.earA = 0.1 + 0.3 * B.tuck; B.earB = 0.3;
        }
        // reach + grab + hug
        if (t >= tf1 && t < T.hug[1]) {
          var qr = clamp01((t - tf1) / (tg - tf1));
          B.eye = 3; B.mouth = 1; B.lx = 0.6; B.ly = -0.6;
          B.aR = [lerp(B.aR[0], 0.62, easeOut(qr)), lerp(B.aR[1], -0.95, easeOut(qr))];
          B.aL = [-0.44, -0.66];
          if (t >= T.hug[0]) {
            var qh = easeInOut(seg(t, T.hug));
            B.aR = [lerp(0.62, 0.17, qh), lerp(-0.95, -0.36, qh)]; B.aL = [lerp(-0.44, -0.17, qh), lerp(-0.66, -0.36, qh)];
          }
        }
        if (t >= T.hug[1]) {
          B.aR = [0.17, -0.36]; B.aL = [-0.17, -0.36]; B.eye = 1; B.mouth = 1; B.blush = 1;
          B.hold = 1;
        } else B.hold = 0;
        // where the star is
        if (t < tg) { starHeld = 0; }
        else {
          starHeld = 1;
          var hq = t >= T.hug[0] ? easeInOut(seg(t, T.hug)) : 0;
          var pxL = lerp(0.62 + 0.06, 0, hq), pyL = lerp(-0.95 - 0.04, -0.38, hq);
          starX = B.x + pxL * b * B.sx; starY = mat + hsB.by * b + pyL * b * B.sy;
        }
        B.y = mat + hsB.by * b + (dips.length && !hsB.air ? dips[0].d : 0);
        if (hsB.air && hsB.by > 0.01) B.y = mat + hsB.by * b;
        // blink in the calm moments
        var bq = (t - ms(60)) / ms(170);
        if (bq > 0 && bq < 1 && B.eye === 0) B.open = Math.abs(Math.cos(bq * Math.PI));
        // super: friends + the big joint flip
        if (isSuper) {
          var FN = T.fin;
          hopState(kitHops, t, hsK, -2.7, GR); hopState(hogHops, t, hsH, 2.7, GR);
          [[KT, hsK, -1, 0.39], [HG, hsH, 1, 0.315]].forEach(function (P) {
            var Fr = P[0], hs = P[1], sd = P[2], piv = P[3] * b;
            Fr.sx = hs.sx; Fr.sy = hs.sy; Fr.rot = 0; Fr.x = cx + hs.bx * b;
            var onMat = !hs.air && hs.by === 0;
            if (onMat) { var dd = Math.max(0, hs.depth) * 0.2 * b; dips.push({ x: Fr.x, d: dd }); }
            Fr.y = mat + hs.by * b;
            var upF = hs.air ? Math.max(0, hs.vy) : 0;
            var ax = sd < 0 ? 0.24 : 0.26;
            Fr.aL = [lerp(-ax, -0.33, upF), lerp(-0.22, -0.55, upF)]; Fr.aR = [lerp(ax, 0.33, upF), lerp(-0.22, -0.55, upF)];
            Fr.eye = hs.air ? 1 : 0; Fr.mouth = hs.air ? 1 : 0; Fr.lx = -sd * 0.6; Fr.ly = 0;
            Fr.earA = hs.air ? 0.15 * hs.vy : 0.1 * Math.max(0, hs.depth);
            if (t >= FN[4]) { Fr.eye = 1; Fr.mouth = 1; }
            if (t < FN[0] || t >= FN[4]) return;
            // the finale: ride the heart
            var path = Lx.paths[sd < 0 ? 0 : 2], last = path.length - 1, homeX = cx + sd * FX * b, px, py, side;
            Fr.sx = 1; Fr.sy = 1; Fr.mouth = 1;
            if (t < FN[1]) {                               // launch → onto the heart
              var qa = easeOut(seg(t, [FN[0], FN[1]]));
              px = lerp(homeX, path[0][0], qa); py = lerp(mat - piv, path[0][1], qa);
              Fr.sy = 1 + 0.12 * (1 - qa); Fr.sx = 1 - 0.08 * (1 - qa); Fr.eye = 3; Fr.lx = 0; Fr.ly = -0.8;
              Fr.aL = [-0.3, -0.6]; Fr.aR = [0.3, -0.6];
            } else if (t < FN[2]) {                        // over the lobe, flipping all the way
              var qb = easeInOut(seg(t, [FN[1], FN[2]])), n = last * qb, m = Math.min(last - 1, Math.floor(n));
              side = smooth((qb - 0.55) / 0.4);
              px = lerp(path[m][0], path[m + 1][0], n - m) + sd * 0.36 * b * side; py = lerp(path[m][1], path[m + 1][1], n - m);
              Fr.rot = -sd * TAU * qb; Fr.eye = 2;
              Fr.aL = [-0.3, -0.5]; Fr.aR = [0.3, -0.5];
            } else if (t < FN[3]) {                        // high-five at the notch
              px = path[last][0] + sd * 0.36 * b; py = path[last][1];
              Fr.eye = 1;
              if (sd < 0) { Fr.aR = [0.36, -0.62]; Fr.aL = [-0.3, -0.5]; } else { Fr.aL = [-0.38, -0.62]; Fr.aR = [0.3, -0.5]; }
            } else {                                        // drop home
              var qd = seg(t, [FN[3], FN[4]]);
              px = lerp(path[last][0] + sd * 0.36 * b, homeX, easeOut(qd));
              py = lerp(path[last][1], mat - piv, qd * qd) - 0.25 * b * Math.sin(Math.PI * qd) * (1 - qd);
              Fr.eye = 1; Fr.aL = [-0.34, -0.58]; Fr.aR = [0.34, -0.58];
              Fr.sy = 1 + 0.12 * qd * qd; Fr.sx = 1 - 0.08 * qd * qd;
            }
            Fr.x = px; Fr.y = py + piv;
          });
          var fl = T.bflip;
          if (t >= fl[0] && t < fl[1]) { var qb2 = seg(t, fl); B.rot = -TAU * easeInOut(qb2); B.eye = 2; B.tuck = 0.45 * Math.sin(Math.PI * qb2); }
          if (t >= fl[1]) { B.eye = 1; B.mouth = 1; B.blush = 1; }
        }
        // final dip positions (feet sit in the dents)
        if (!hsB.air && hsB.by === 0) B.y = mat + dipAt(B.x, dips);
        if (isSuper) {
          if (!hsK.air && hsK.by === 0) KT.y = mat + dipAt(KT.x, dips) * 0.95;
          if (!hsH.air && hsH.by === 0) HG.y = mat + dipAt(HG.x, dips) * 0.95;
        }
      }

      // ─── per-frame effects ───
      function drawSkyStar(t) {
        if (starHeld) return;
        var r = Lx.sr, tw = 0.88 + 0.12 * Math.sin(t * 0.006);
        ctx.globalCompositeOperation = 'lighter';
        glowDot(spr, Lx.sx, Lx.sy, r * 2.9 * tw, 0.8);
        ctx.fillStyle = 'rgba(255,236,170,.13)';
        for (var i = 0; i < 8; i++) {
          var a = t * 0.0004 + i * TAU / 8, l = r * (i % 2 ? 1.7 : 2.4);
          ctx.beginPath(); ctx.moveTo(Lx.sx + Math.cos(a - 0.1) * r * 0.6, Lx.sy + Math.sin(a - 0.1) * r * 0.6);
          ctx.lineTo(Lx.sx + Math.cos(a) * l, Lx.sy + Math.sin(a) * l);
          ctx.lineTo(Lx.sx + Math.cos(a + 0.1) * r * 0.6, Lx.sy + Math.sin(a + 0.1) * r * 0.6); ctx.closePath(); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
        goldStar(Lx.sx, Lx.sy + Math.sin(t * 0.003) * 0.03 * Lx.b, r, Math.sin(t * 0.002) * 0.12, 1, 1, false);
      }
      function drawGrabFx(t) {
        var since = t - T.grab;
        if (since < 0 || since > 900) return;
        var b = Lx.b, x = Lx.sx, y = Lx.sy, i;
        ctx.globalCompositeOperation = 'lighter';
        var fq = clamp01(since / 450);
        if (fq < 1) glowDot(spr, x, y, b * (0.35 + 0.45 * easeOut(fq)), 0.95 * (1 - fq));
        for (i = 0; i < 2; i++) {
          var rq = (since - i * 120) / 560;
          if (rq <= 0 || rq >= 1) continue;
          ctx.strokeStyle = hexA(i ? accent : '#FFF6D2', 0.85 * Math.pow(1 - rq, 1.3));
          ctx.lineWidth = (1 + 3 * (1 - rq)) * unit * 1.4 + 0.5;
          ctx.beginPath(); ctx.arc(x, y, Lx.sr * (1.1 + 2.0 * easeOut(rq)), 0, TAU); ctx.stroke();
        }
        var kq = clamp01(since / 800);
        for (i = 0; i < grabSp.length; i++) {
          var G = grabSp[i], rr = b * (0.2 + 0.55 * G.v * easeOut(kq)), px = x + Math.cos(G.a) * rr, py = y + Math.sin(G.a) * rr + 0.25 * b * kq * kq;
          ctx.fillStyle = hexA(G.c, (1 - kq) * topFade(py));
          sparkPath(ctx, px, py, G.s * b * (1 - kq * 0.4)); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
      }
      // "boing!" lines springing off the frame after a big landing
      function drawBoing(tl, h) {
        if (h < 0.75 || tl > ms(380)) return;
        var b = Lx.b, q = tl / ms(380), a = (1 - q) * (1 - q), s, k;
        ctx.strokeStyle = 'rgba(255,255,255,' + (0.8 * a).toFixed(3) + ')'; ctx.lineWidth = Math.max(1.5, 0.03 * b); ctx.lineCap = 'round';
        ctx.beginPath();
        for (s = -1; s <= 1; s += 2) for (k = -1; k <= 1; k++) {
          var ang = k * 0.5, r0 = 0.1 * b + 0.25 * b * easeOut(q), L = 0.16 * b * (1 - 0.4 * q);
          var ox = Lx.cx + s * 1.3 * b, oy = Lx.mat - 0.05 * b;
          var x0 = ox + s * Math.cos(ang) * r0, y0 = oy + Math.sin(ang) * r0 - 0.1 * b;
          ctx.moveTo(x0, y0); ctx.lineTo(x0 + s * Math.cos(ang) * L, y0 + Math.sin(ang) * L);
        }
        ctx.stroke();
      }
      function drawHeldStar(t) {
        if (!starHeld || BN.hold) return;
        glowDot(spr, starX, starY, Lx.sr * 2.4, 0.6);
        goldStar(starX, starY, Lx.sr * 0.95, 0.2 * Math.sin(t * 0.01), 1, 1, true);
      }
      function drawHugFx(t) {
        var since = t - T.hug[1];
        if (since < 0) return;
        var b = Lx.b;
        for (var i = 0; i < hugH.length; i++) {
          var Hh = hugH[i], q = (since - Hh.dl) / 1000;
          if (q <= 0 || q >= 1) continue;
          var hx = BN.x + Hh.sd * Hh.x * b + Math.sin(q * 6 + Hh.ph) * 0.05 * b, hy = BN.y - 1.1 * b - q * 0.6 * b;
          ctx.globalAlpha = Math.min(1, q * 5) * (1 - q) * topFade(hy);
          heartPath(ctx, hx, hy, (0.05 + 0.025 * Math.sin(q * Math.PI)) * b); ctx.fillStyle = i % 2 ? '#FF8FC0' : mixHex(primary, '#FFFFFF', 0.3); ctx.fill();
          ctx.globalAlpha = 1;
        }
      }
      // super: sparkle trails from the friends' flips draw a heart
      var fiveSp = [];
      for (var fs = 0; fs < 16; fs++) fiveSp.push({ a: fs / 16 * TAU + rnd(-0.12, 0.12), v: rnd(0.7, 1.25), s: rnd(0.035, 0.06), h: fs % 4 === 0, c: fs % 3 === 0 ? accent : fs % 3 === 1 ? '#FFFFFF' : '#FF9CC8' });
      function trace(P, n) {
        var m = Math.min(P.length - 2, Math.floor(n)), i;
        ctx.moveTo(P[0][0], P[0][1]);
        for (i = 1; i <= m; i++) ctx.lineTo(P[i][0], P[i][1]);
        ctx.lineTo(lerp(P[m][0], P[m + 1][0], n - m), lerp(P[m][1], P[m + 1][1], n - m));
      }
      function drawHeartTrails(t) {
        if (!isSuper || t < T.fin[1]) return;
        var FN = T.fin, b = Lx.b, q = easeInOut(seg(t, [FN[1], FN[2]])), done = clamp01((t - FN[2]) / 260), i, j, P;
        var beat = done > 0 ? Math.pow(0.5 + 0.5 * Math.sin((t - FN[2]) * 0.011 - 1.2), 2) : 0;
        ctx.globalCompositeOperation = 'lighter';
        if (done > 0) {
          var hg = ctx.createRadialGradient(Lx.hx, Lx.hy, 0, Lx.hx, Lx.hy, 17 * Lx.hs);
          hg.addColorStop(0, hexA(mixHex(primary, '#FF8FC0', 0.5), (0.2 + 0.1 * beat) * done)); hg.addColorStop(1, hexA(primary, 0.04 * done));
          ctx.fillStyle = hg;
          ctx.beginPath(); for (i = 0; i < Lx.hout.length; i++) { if (i) ctx.lineTo(Lx.hout[i][0], Lx.hout[i][1]); else ctx.moveTo(Lx.hout[i][0], Lx.hout[i][1]); } ctx.closePath(); ctx.fill();
        }
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        for (var pass = 0; pass < 3; pass++) {
          ctx.strokeStyle = pass === 2 ? 'rgba(255,250,230,' + (0.85 + 0.15 * beat).toFixed(3) + ')' : pass === 1 ? hexA('#FF8FC0', 0.55 + 0.2 * beat) : hexA(primary, 0.28 + 0.14 * beat);
          ctx.lineWidth = [14, 6, 2.4][pass] * unit + [3, 1.5, 0.8][pass] + (pass === 0 ? 6 * unit * beat : 0);
          ctx.beginPath();
          for (j = 0; j < Lx.paths.length; j++) trace(Lx.paths[j], (Lx.paths[j].length - 1) * q);
          ctx.stroke();
        }
        // comet heads (behind the friends on the upper paths) + twinkles sprinkled along the trail
        for (j = 0; j < Lx.paths.length; j++) {
          P = Lx.paths[j]; var nn = (P.length - 1) * q, mm = Math.min(P.length - 2, Math.floor(nn));
          var hx = lerp(P[mm][0], P[mm + 1][0], nn - mm), hy = lerp(P[mm][1], P[mm + 1][1], nn - mm);
          if (q < 1) { glowDot(spr, hx, hy, 0.34 * b, 0.95); glowDot(wht, hx, hy, 0.12 * b, 1); }
          for (i = 3; i < nn; i += 6) {
            var tw = 0.5 + 0.5 * Math.sin(t * 0.013 + i * 1.3 + j * 3);
            ctx.fillStyle = hexA(i % 12 < 6 ? '#FFFFFF' : accent, (0.45 + 0.55 * tw) * topFade(P[i][1]));
            sparkPath(ctx, P[i][0] + Math.sin(i * 1.7 + j) * 0.07 * b, P[i][1] + Math.cos(i * 2.3 + j) * 0.07 * b, (0.03 + 0.035 * tw) * b); ctx.fill();
          }
        }
        ctx.globalCompositeOperation = 'source-over';
      }
      // the launch streaks (rise onto the heart) and the high-five burst at the notch
      function drawFinaleFx(t) {
        if (!isSuper || t < T.fin[0]) return;
        var FN = T.fin, b = Lx.b, i;
        ctx.globalCompositeOperation = 'lighter';
        if (t < FN[1] + 120) {
          var ql = clamp01((t - FN[0]) / (FN[1] - FN[0])), fa = 1 - clamp01((t - FN[1]) / 120);
          [[KT, 0.39], [HG, 0.315]].forEach(function (P) {
            var fx = P[0].x, fy = P[0].y - P[1] * b;
            var gx = fx, gy = Lx.mat - 0.2 * b;
            var lg = ctx.createLinearGradient(gx, gy, fx, fy);
            lg.addColorStop(0, hexA(accent, 0)); lg.addColorStop(1, hexA('#FFF4D0', 0.7 * fa));
            ctx.strokeStyle = lg; ctx.lineWidth = 0.08 * b * (0.4 + 0.6 * ql); ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(fx, fy); ctx.stroke();
          });
        }
        var since = t - FN[2];
        if (since > 0 && since < 900) {
          var x = Lx.hx, y = Lx.paths[0][Lx.paths[0].length - 1][1] - 0.18 * b, kq = clamp01(since / 850);
          glowDot(spr, x, y, b * (0.3 + 0.5 * easeOut(kq)), 0.9 * (1 - kq));
          var rq = clamp01(since / 500);
          if (rq < 1) {
            ctx.strokeStyle = hexA('#FFF6D2', 0.8 * (1 - rq)); ctx.lineWidth = (1 + 3 * (1 - rq)) * unit * 1.4 + 0.5;
            ctx.beginPath(); ctx.arc(x, y, b * (0.1 + 0.45 * easeOut(rq)), 0, TAU); ctx.stroke();
          }
          for (i = 0; i < fiveSp.length; i++) {
            var G = fiveSp[i], rr = b * (0.12 + 0.6 * G.v * easeOut(kq)), px = x + Math.cos(G.a) * rr, py = y + Math.sin(G.a) * rr * 0.85 + 0.3 * b * kq * kq;
            var al = (1 - kq) * topFade(py);
            if (G.h) { ctx.globalAlpha = al; heartPath(ctx, px, py, G.s * 1.3 * b); ctx.fillStyle = '#FF8FC0'; ctx.fill(); ctx.globalAlpha = 1; }
            else { ctx.fillStyle = hexA(G.c, al); sparkPath(ctx, px, py, G.s * b * (1 - kq * 0.4)); ctx.fill(); }
          }
        }
        ctx.globalCompositeOperation = 'source-over';
      }

      var raf = 0, killed = false, t0 = performance.now();
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280);
        cv.style.opacity = Math.min(clamp01(t / 200), gFade).toFixed(3);
        ctx.clearRect(0, 0, W, H);
        var b = Lx.b, i;
        poseAll(t);

        // 1. the yard
        ctx.drawImage(back, 0, 0, W, H);
        for (i = 0; i < skyTw.length; i++) {
          var s0 = skyTw[i], k0 = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t / 1000 * s0.rate + s0.tw));
          ctx.fillStyle = hexA(s0.col, 0.7 * k0);
          sparkPath(ctx, s0.x * W, Lx.top * 0.6 + s0.y * (Lx.ft - 0.6 * b - Lx.top * 0.6), s0.s * 2.2 * unit + 0.5); ctx.fill();
        }
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < Lx.bulbs.length; i++) {
          var Bb = Lx.bulbs[i], kk = 0.7 + 0.3 * Math.sin(t / 1000 * Bb[5] + Bb[4]);
          glowDot(wht, Bb[0], Bb[1], Bb[2] * 2.6, 0.32 * kk);
          ctx.fillStyle = hexA(Bb[3], 0.35 * kk); ctx.beginPath(); ctx.arc(Bb[0], Bb[1], Bb[2] * 1.05, 0, TAU); ctx.fill();
        }
        for (i = 0; i < flies.length; i++) {
          var Fl = flies[i], fx = Lx.cx + Fl.x * 1.7 * b + Math.sin(t * 0.0011 * Fl.sp + Fl.ph) * 0.2 * b, fy = Lx.fb + Fl.y * (H - Lx.fb) * 0.8 + Math.cos(t * 0.0014 * Fl.sp + Fl.ph) * 0.08 * b;
          var fb = 0.4 + 0.6 * Math.pow(0.5 + 0.5 * Math.sin(t * 0.001 * Fl.bl + Fl.ph), 2);
          glowDot(fly, fx, fy, 0.09 * b, fb);
        }
        ctx.globalCompositeOperation = 'source-over';
        // 2. the star in the sky (until grabbed), super heart trails behind everyone
        drawSkyStar(t);
        drawHeartTrails(t);
        // 3. trampoline + characters (shadows on the mat)
        drawTrampolineBack(dips);
        var chars = isSuper ? [[KT, hsK], [HG, hsH], [BN, hsB]] : [[BN, hsB]];
        for (i = 0; i < chars.length; i++) {
          var Cc = chars[i][0], hs = chars[i][1];
          var hgt = Math.max(0, -hs.by), sa = 0.35 * clamp01(1 - hgt / 2.2);
          if (Math.abs(Cc.x - Lx.cx) < 1.05 * b && sa > 0.01) {
            ctx.fillStyle = 'rgba(0,0,0,' + sa.toFixed(3) + ')';
            ctx.beginPath(); ctx.ellipse(Cc.x, Lx.mat + dipAt(Cc.x, dips) * 0.9 + 0.01 * b, 0.3 * b * (1 - 0.3 * clamp01(hgt / 2)) * (Cc === BN ? 1 : 0.7), 0.06 * b, 0, 0, TAU); ctx.fill();
          }
        }
        drawFinaleFx(t);
        if (isSuper) { if (t >= kitHops[0][0]) drawKitten(KT, t); if (t >= hogHops[0][0]) drawHog(HG, t); }
        drawBunny(BN, t);
        drawTrampolineFront();
        drawBoing(hsB.tl, hsB.lastH);
        // 4. the star in her paw, grab flash, happy hearts
        drawHeldStar(t);
        drawGrabFx(t);
        drawHugFx(t);

        // 5. praise + points
        var tp = clamp01((t - T.txt) / 320);
        txt.style.transform = 'translate(-50%,-50%) scale(' + (tp > 0 ? easeOutBack(tp) * (1 + 0.03 * Math.sin(t * 0.004)) : 0) + ')';
        txt.style.opacity = String(Math.min(tp * 2, 1) * gFade);
        if (ptsEl) {
          var pq2 = clamp01((t - T.txt - 280) / 300);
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
        back.width = back.height = 0;
        spr = null; wht = null; fly = null;
      };
    }
  });
})();
