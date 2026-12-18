/* success-kitten-piano.js — מסך הצלחה: חֲתַלְתּוּלָה בַּפְּסַנְתֵּר 🎹
   במה רכה מוארת בזרקור, וילונות קטיפה בצדדים ורצפת עץ מבריקה. במרכז — פסנתר כנף
   קטן ומבריק (לכה בצבע פטל, מכסה פתוח כמו מפרש עם מקל תמיכה, נבל זהב ומיתרים,
   כן תווים עם דף תווים, פסים מוזהבים, רגליים מסובבות ודוושות) והמקלדת נראית
   בפרספקטיבה מלמעלה. חתלתולה פרוותית (לבנה עם כתמים ג'ינג'יים, עיניים גדולות
   ונוצצות, אף ורוד, שפם ופפיון) צועדת על קצות האצבעות לאורך הקלידים משמאל לימין —
   כל קליד שהיא דורכת עליו נלחץ, נדלק בצבע מהפלטה ותו צבעוני מרחף ממנו למעלה; בסוף
   היא מתכופפת, קופצת ונוחתת על אקורד — שלושה קלידים נדלקים יחד בפרץ גדול של תווים
   וניצוצות — ומתיישבת גאה, עיניים סגורות בחיוך וחזה נפוח.
   בסופר: היא מסתובבת ורצה הלוך ושוב בריצת קשת (הקלידים נדלקים בכל צבעי הקשת),
   התווים מסתחררים ומתאספים ללב זוהר מעל הפסנתר, וחתלתולה שנייה (אפורה-כחלחלה
   עם פפיון צהוב) קופצת אליה לסיום בארבע כפות — הן מתופפות לסירוגין על הקלידים
   ומסיימות באקורד גדול משותף.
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
  function rnd(a, b) { return a + Math.random() * (b - a); }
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

  // ─── geometry in "kitten units" (≈ her height), origin = centre of the keyboard's front edge, y down ───
  var KW = 0.3, KD = 0.4, KT = 0.075, PB = 0.93, CB = 0.2, FLOOR = 1.08;
  var GY = -0.13, SY = -0.15;                     // where walking paws / a sitting kitten rest on the keys

  // heart: 16 points evenly spaced by arc length, starting at the top notch
  var HEART = (function () {
    var N = 720, xs = [], ys = [], cl = [0], i, j = 0, k;
    for (i = 0; i <= N; i++) {
      var t = i / N * TAU, sn = Math.sin(t);
      xs.push(16 * sn * sn * sn);
      ys.push(-(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)));
      if (i) cl.push(cl[i - 1] + Math.sqrt((xs[i] - xs[i - 1]) * (xs[i] - xs[i - 1]) + (ys[i] - ys[i - 1]) * (ys[i] - ys[i - 1])));
    }
    var tot = cl[N], pts = [], out = [];
    for (k = 0; k < 16; k++) {
      var want = tot * k / 16;
      while (cl[j + 1] < want) j++;
      var f = (want - cl[j]) / ((cl[j + 1] - cl[j]) || 1);
      pts.push([lerp(xs[j], xs[j + 1], f), lerp(ys[j], ys[j + 1], f)]);
    }
    for (k = 0; k < N; k += 12) out.push([xs[k], ys[k]]);
    return { pts: pts, out: out };
  })();

  // the two kittens
  var CHEEK = [[0.28, -0.02], [0.375, 0.05], [0.3, 0.075], [0.35, 0.135], [0.24, 0.165], [0.2, 0.1]];
  var KIT_A = { fur: '#FFFFFF', furSh: '#E6DEEF', furDk: '#CDC1DC', patch: '#F7A04B', patchDk: '#D9792B', line: '#58384C',
                earIn: '#FFB2C7', nose: '#FF86A6', iris0: '#22336E', iris1: '#62C6FF', muzzle: '#FFFFFF', earPatch: 1, tabby: 0 };
  var KIT_B = { fur: '#B9C2DC', furSh: '#97A1C1', furDk: '#7D87A8', patch: '#7F89AB', patchDk: '#667092', line: '#3C4262',
                earIn: '#FFB6C6', nose: '#FF8EAB', iris0: '#6E3F0C', iris1: '#FFCB52', muzzle: '#F3F5FB', earPatch: 0, tabby: 1 };

  window.SUCCESS.styles.push({
    name: 'kitten-piano',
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
      var bodyMid = mixHex('#B83F7E', primary, 0.3), bodyDk = mixHex(bodyMid, '#16040F', 0.62), bodyLt = mixHex(bodyMid, '#FFFFFF', 0.42);
      var bodyLine = mixHex(bodyMid, '#12030C', 0.78);
      var GOLD = '#FFD36B', GOLD_DK = '#B47C26', GOLD_LT = '#FFF2BE';
      var bowA = mixHex('#FF5C9E', primary, 0.3), bowB = mixHex('#FFCF4A', accent, 0.3);
      var heartCol = mixHex('#FF78B4', primary, 0.35), heartHi = mixHex(heartCol, '#FFFFFF', 0.55);
      var KC = [primary, accent, glow, '#FF7FB6', '#7FE3B0', '#FFE27A'];
      var RB = ['#FF6B9A', '#FF9F5A', '#FFD45E', '#7EE08A', '#5EC8FF', '#8F86FF', '#D58BFF'];
      var curtain = mixHex('#7A1E48', primary, 0.25);

      // ─── how many keys: wider screens get a longer keyboard (fixed for the run) ───
      var W0 = root.clientWidth || window.innerWidth || 342, H0 = root.clientHeight || window.innerHeight || 455;
      var ar = W0 / H0, nW = ar >= 1.15 ? 14 : ar >= 0.7 ? 11 : 9;
      var KS = ar >= 1.15 ? 1.05 : ar >= 0.7 ? 1.12 : 1.2;        // kitten size (bigger on narrow screens)
      var FP = 0.22 * KS + KW / 2;                                // body centre → landing front paw
      var CBX = nW * KW / 2, PX = CBX + CB, nS = nW - 4;
      function keyC(i) { return -CBX + (i + 0.5) * KW; }
      function keyL(i) { return -CBX + i * KW; }
      function bodyX(c, dir) { return keyC(c) - dir * FP; }
      var cK = isSuper ? Math.round(nW * 0.6) : nW - 3, fK = cK - 4;
      var seatA = keyL(cK + 1), seatB = keyL(fK + 1);
      var HKs = 0.042, HCX = (seatA + seatB) / 2, HCY = -0.15 - 0.83 * KS - 17 * HKs;

      // ─── timeline (ms of the 2700 / 4500 run, scaled to dur) ───
      var K = dur / (isSuper ? 4500 : 2700);
      var T = isSuper
        ? { walk: [230, 1200], turn1: [1200, 1290], dash1: [1290, 1650], turn2: [1650, 1740], dash2: [1740, 2080],
            crouch: [2080, 2150], hop: [2150, 2330], swirl: [2620, 3220], friend: [2720, 3130], duet: [3260, 3780], fin: 3800, txt: 1200 }
        : { walk: [230, 1420], crouch: [1420, 1500], hop: [1500, 1700], txt: 1050 };
      function ms(v) { return v * K; }
      function seg(t, r) { return clamp01((t - ms(r[0])) / (ms(r[1]) - ms(r[0]))); }
      var tLand = ms(T.hop[1]);

      // ─── canvas, DPR-aware, re-fitted on resize ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var back = document.createElement('canvas'), pianoL = document.createElement('canvas');
      var W = 0, H = 0, DPR = 1, unit = 1, k = 100, ox = 0, oy = 0, top = 0;
      var UP = 2.72, DOWN = 1.3, XL = Math.min(-PX - 0.3, -CBX + 0.25 - 0.8 * KS), XR = PX + 0.42;
      function X(x) { return ox + x * k; }
      function Y(y) { return oy + y * k; }

      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        k = Math.min((H * 0.985 - top) / (UP + DOWN), W * 0.96 / (XR - XL), H * 0.24);
        oy = top + UP * k + Math.max(0, H * 0.985 - top - (UP + DOWN) * k) * 0.45;
        ox = W * 0.5 - (XL + XR) / 2 * k;
      }

      // lid (sail) outline in piano units
      function lidPath(g, P) {
        g.beginPath();
        g.moveTo(P(-PX - 0.02, 'x'), P(-KD - 0.24, 'y'));
        g.lineTo(P(-PX + 0.16, 'x'), P(-1.97, 'y'));
        g.bezierCurveTo(P(-PX + 0.85, 'x'), P(-2.1, 'y'), P(PX * 0.5, 'x'), P(-1.62, 'y'), P(PX + 0.36, 'x'), P(-KD - 0.62, 'y'));
        g.lineTo(P(PX + 0.06, 'x'), P(-KD - 0.24, 'y'));
        g.closePath();
      }
      function buildLayers() {
        back.width = pianoL.width = cv.width; back.height = pianoL.height = cv.height;
        var b = back.getContext('2d'), g = pianoL.getContext('2d'), i, x;
        b.setTransform(DPR, 0, 0, DPR, 0, 0); g.setTransform(DPR, 0, 0, DPR, 0, 0);
        var fy = Y(FLOOR), cx = X(0);
        // soft glow behind the stage
        b.save(); b.translate(cx, Y(-0.9)); b.scale(Math.max(W * 0.5, PX * k * 1.6), k * 2.2);
        var gg = b.createRadialGradient(0, 0, 0, 0, 0, 1);
        gg.addColorStop(0, hexA(primary, 0.2)); gg.addColorStop(0.5, hexA(glow, 0.07)); gg.addColorStop(1, hexA(glow, 0));
        b.fillStyle = gg; b.beginPath(); b.arc(0, 0, 1, 0, TAU); b.fill(); b.restore();
        // the spotlight cone
        b.save(); b.globalCompositeOperation = 'lighter';
        var cg = b.createLinearGradient(0, 0, 0, fy);
        cg.addColorStop(0, 'rgba(255,244,215,0)'); cg.addColorStop(0.35, 'rgba(255,244,215,.05)'); cg.addColorStop(1, 'rgba(255,240,205,.11)');
        b.fillStyle = cg; b.beginPath();
        b.moveTo(cx - 0.35 * k, -10); b.lineTo(cx + 0.35 * k, -10); b.lineTo(cx + (PX + 0.7) * k, fy); b.lineTo(cx - (PX + 0.7) * k, fy); b.closePath(); b.fill();
        b.restore();
        // stage floor: glossy boards in perspective
        var fg = b.createLinearGradient(0, fy, 0, H);
        fg.addColorStop(0, '#4A2638'); fg.addColorStop(0.4, '#2E1625'); fg.addColorStop(1, '#170A12');
        b.fillStyle = fg; b.fillRect(0, fy, W, H - fy + 2);
        b.strokeStyle = 'rgba(0,0,0,.35)'; b.lineWidth = Math.max(1, unit * 1.2);
        var vy = fy - 3.5 * k;
        b.beginPath();
        for (i = -14; i <= 14; i++) { var bx0 = cx + i * 0.42 * k; b.moveTo(cx + (bx0 - cx) * 0.0 + (bx0 - cx) * (fy - vy) / (H - vy), fy); b.lineTo(bx0, H); }
        b.stroke();
        b.strokeStyle = 'rgba(255,200,220,.06)'; b.beginPath();
        for (i = 1; i < 5; i++) { var ly = fy + (H - fy) * Math.pow(i / 5, 1.6); b.moveTo(0, ly); b.lineTo(W, ly); }
        b.stroke();
        b.fillStyle = 'rgba(255,220,235,.22)'; b.fillRect(0, fy, W, Math.max(1, 1.5 * unit));
        // pool of light on the floor + the piano's soft shadow
        b.save(); b.globalCompositeOperation = 'lighter';
        b.translate(cx, fy + 0.12 * k); b.scale((PX + 0.9) * k, 0.42 * k);
        var pg = b.createRadialGradient(0, 0, 0, 0, 0, 1);
        pg.addColorStop(0, 'rgba(255,236,205,.3)'); pg.addColorStop(0.6, hexA(primary, 0.08)); pg.addColorStop(1, 'rgba(255,236,205,0)');
        b.fillStyle = pg; b.beginPath(); b.arc(0, 0, 1, 0, TAU); b.fill(); b.restore();
        b.fillStyle = 'rgba(10,0,8,.45)'; b.beginPath(); b.ellipse(cx + 0.05 * k, fy + 0.03 * k, (PX + 0.15) * k, 0.09 * k, 0, 0, TAU); b.fill();
        // velvet curtains at the sides
        var cw = Math.min(W * 0.13, Math.max(W * 0.07, 0.75 * k));
        for (var sd = 0; sd < 2; sd++) {
          b.save();
          if (sd) { b.translate(W, 0); b.scale(-1, 1); }
          var tie = H * 0.6;
          b.beginPath(); b.moveTo(-2, -2); b.lineTo(cw, -2);
          b.bezierCurveTo(cw * 0.95, tie * 0.55, cw * 0.4, tie * 0.85, cw * 0.32, tie);
          b.bezierCurveTo(cw * 0.5, tie + (H - tie) * 0.35, cw * 1.05, H - 30, cw * 1.12, H + 2);
          b.lineTo(-2, H + 2); b.closePath();
          var crg = b.createLinearGradient(0, 0, cw * 1.1, 0);
          for (i = 0; i <= 6; i++) crg.addColorStop(i / 6, i % 2 ? mixHex(curtain, '#000000', 0.45) : mixHex(curtain, '#FFFFFF', 0.08));
          b.fillStyle = crg; b.fill();
          var shg = b.createLinearGradient(0, 0, 0, H);
          shg.addColorStop(0, 'rgba(0,0,0,.45)'); shg.addColorStop(0.5, 'rgba(0,0,0,.1)'); shg.addColorStop(1, 'rgba(0,0,0,.4)');
          b.fillStyle = shg; b.fill();
          b.strokeStyle = hexA(mixHex(curtain, '#FFFFFF', 0.4), 0.5); b.lineWidth = 1.2; b.stroke();
          // gold tie-back + tassel
          b.strokeStyle = GOLD; b.lineWidth = Math.max(2, 0.05 * k);
          b.beginPath(); b.moveTo(-2, tie - 0.06 * k); b.quadraticCurveTo(cw * 0.2, tie + 0.06 * k, cw * 0.36, tie); b.stroke();
          b.fillStyle = GOLD; b.beginPath(); b.arc(cw * 0.36, tie, 0.045 * k, 0, TAU); b.fill();
          b.fillStyle = GOLD_DK; b.beginPath(); b.moveTo(cw * 0.33, tie + 0.03 * k); b.lineTo(cw * 0.39, tie + 0.03 * k);
          b.lineTo(cw * 0.43, tie + 0.2 * k); b.lineTo(cw * 0.29, tie + 0.2 * k); b.closePath(); b.fill();
          b.restore();
        }
        // footlights
        var nf = Math.max(5, Math.round(W / (0.9 * k)));
        b.save(); b.globalCompositeOperation = 'lighter';
        for (i = 0; i < nf; i++) {
          x = (i + 0.5) / nf * W;
          var fl = b.createRadialGradient(x, H + 2, 0, x, H + 2, 0.35 * k);
          fl.addColorStop(0, 'rgba(255,230,170,.55)'); fl.addColorStop(0.3, 'rgba(255,200,140,.18)'); fl.addColorStop(1, 'rgba(255,200,140,0)');
          b.fillStyle = fl; b.fillRect(x - 0.35 * k, H - 0.35 * k, 0.7 * k, 0.4 * k);
        }
        b.restore();

        drawPiano(g);
      }

      // the grand piano's static parts (everything but the keys)
      function drawPiano(g) {
        function PX_(x) { return X(x); } function PY_(y) { return Y(y); }
        function P(v, a) { return a === 'x' ? X(v) : Y(v); }
        var lw = Math.max(1, 0.014 * k), i;
        g.lineJoin = 'round'; g.lineCap = 'round';
        // lid: glossy underside, edge band, highlights
        lidPath(g, P);
        var lg = g.createLinearGradient(X(-PX), Y(-1.9), X(PX), Y(-0.6));
        lg.addColorStop(0, bodyDk); lg.addColorStop(0.45, bodyMid); lg.addColorStop(0.75, mixHex(bodyMid, bodyLt, 0.4)); lg.addColorStop(1, bodyMid);
        g.fillStyle = lg; g.fill();
        g.strokeStyle = bodyLine; g.lineWidth = lw * 1.4; g.stroke();
        g.save(); lidPath(g, P); g.clip();
        g.globalCompositeOperation = 'lighter';
        for (i = 0; i < 3; i++) {
          var sx = -PX + 0.7 + i * 0.55;
          g.fillStyle = 'rgba(255,220,240,' + (0.16 - i * 0.04) + ')';
          g.beginPath(); g.moveTo(X(sx), Y(-2.2)); g.lineTo(X(sx + 0.18 + i * 0.05), Y(-2.2)); g.lineTo(X(sx + 0.9), Y(-0.4)); g.lineTo(X(sx + 0.72 - i * 0.05), Y(-0.4)); g.closePath(); g.fill();
        }
        // a warm reflection of the gold harp in the lacquer
        var rg = g.createLinearGradient(0, Y(-KD - 0.3), 0, Y(-KD - 0.9));
        rg.addColorStop(0, 'rgba(255,200,120,.22)'); rg.addColorStop(1, 'rgba(255,200,120,0)');
        g.fillStyle = rg; g.fillRect(X(-PX), Y(-KD - 0.9), (2 * PX + 0.5) * k, 0.65 * k);
        g.globalCompositeOperation = 'source-over';
        g.restore();
        // curved edge rim light
        g.strokeStyle = hexA(bodyLt, 0.7); g.lineWidth = Math.max(1.5, 0.025 * k);
        g.beginPath(); g.moveTo(X(-PX + 0.18), Y(-1.95));
        g.bezierCurveTo(X(-PX + 0.85), Y(-2.07), X(PX * 0.5), Y(-1.6), X(PX + 0.33), Y(-KD - 0.62)); g.stroke();
        // prop stick
        g.strokeStyle = bodyLine; g.lineWidth = Math.max(2, 0.05 * k);
        g.beginPath(); g.moveTo(X(PX * 0.62), Y(-KD - 0.24)); g.lineTo(X(PX * 0.7), Y(-1.28)); g.stroke();
        g.strokeStyle = GOLD; g.lineWidth = Math.max(1, 0.028 * k); g.stroke();
        // the golden harp + strings inside the case
        g.beginPath(); g.moveTo(X(-PX + 0.06), Y(-KD - 0.22));
        g.lineTo(X(-PX + 0.12), Y(-KD - 0.5));
        g.bezierCurveTo(X(-PX * 0.3), Y(-KD - 0.56), X(PX * 0.4), Y(-KD - 0.42), X(PX + 0.0), Y(-KD - 0.32));
        g.lineTo(X(PX + 0.0), Y(-KD - 0.22)); g.closePath();
        var hg = g.createLinearGradient(0, Y(-KD - 0.56), 0, Y(-KD - 0.22));
        hg.addColorStop(0, GOLD_LT); hg.addColorStop(0.5, GOLD); hg.addColorStop(1, GOLD_DK);
        g.fillStyle = hg; g.fill(); g.strokeStyle = bodyLine; g.lineWidth = lw; g.stroke();
        g.save(); g.clip();
        g.strokeStyle = 'rgba(255,250,225,.75)'; g.lineWidth = Math.max(0.6, 0.006 * k); g.beginPath();
        for (i = 0; i < 46; i++) { var sxx = -PX + 0.12 + i * (2 * PX) / 46; g.moveTo(X(sxx), Y(-KD - 0.22)); g.lineTo(X(sxx + 0.1), Y(-KD - 0.62)); }
        g.stroke();
        g.fillStyle = 'rgba(120,70,10,.6)';
        for (i = 0; i < 22; i++) { g.beginPath(); g.arc(X(-PX + 0.2 + i * (2 * PX - 0.4) / 21), Y(-KD - 0.27), Math.max(0.8, 0.012 * k), 0, TAU); g.fill(); }
        g.restore();
        // case rim behind the fallboard
        g.fillStyle = bodyMid; g.fillRect(X(-PX), Y(-KD - 0.25), 2 * PX * k, 0.1 * k);
        g.fillStyle = hexA(bodyLt, 0.6); g.fillRect(X(-PX), Y(-KD - 0.25), 2 * PX * k, Math.max(1, 0.015 * k));
        // music desk with a sheet of music
        var dw = Math.min(0.95, CBX * 0.55), dt = dw * 0.93;
        g.beginPath(); g.moveTo(X(-dw), Y(-KD - 0.13)); g.lineTo(X(dw), Y(-KD - 0.13)); g.lineTo(X(dt), Y(-KD - 0.66)); g.lineTo(X(-dt), Y(-KD - 0.66)); g.closePath();
        var dg = g.createLinearGradient(0, Y(-KD - 0.66), 0, Y(-KD - 0.13));
        dg.addColorStop(0, bodyLt); dg.addColorStop(0.35, bodyMid); dg.addColorStop(1, bodyDk);
        g.fillStyle = dg; g.fill(); g.strokeStyle = bodyLine; g.lineWidth = lw; g.stroke();
        g.strokeStyle = GOLD; g.lineWidth = Math.max(1, 0.018 * k);
        g.beginPath(); g.moveTo(X(-dt + 0.04), Y(-KD - 0.62)); g.lineTo(X(dt - 0.04), Y(-KD - 0.62)); g.stroke();
        // sheet
        var shw = dw * 0.62;
        g.save(); g.translate(X(0), Y(-KD - 0.4)); g.rotate(-0.03);
        g.fillStyle = '#FFF9EE'; g.strokeStyle = 'rgba(120,80,90,.6)'; g.lineWidth = lw * 0.8;
        g.beginPath(); g.rect(-shw * k, -0.22 * k, shw * 2 * k, 0.4 * k); g.fill(); g.stroke();
        g.fillStyle = 'rgba(255,230,200,.6)'; g.fillRect(-shw * k, -0.22 * k, shw * 0.2 * k, 0.4 * k);
        g.strokeStyle = 'rgba(80,60,90,.55)'; g.lineWidth = Math.max(0.5, 0.005 * k);
        for (var st = 0; st < 2; st++) {
          g.beginPath();
          for (i = 0; i < 5; i++) { var yy = (-0.17 + st * 0.18 + i * 0.022) * k; g.moveTo(-shw * 0.88 * k, yy); g.lineTo(shw * 0.88 * k, yy); }
          g.stroke();
          g.fillStyle = 'rgba(60,40,80,.8)';
          for (i = 0; i < 6; i++) {
            var nx = (-shw * 0.75 + i * shw * 0.3) * k, ny = (-0.17 + st * 0.18 + ((i * 3 + st) % 5) * 0.011 + 0.01) * k;
            g.beginPath(); g.ellipse(nx, ny, 0.017 * k, 0.012 * k, -0.4, 0, TAU); g.fill();
            g.fillRect(nx + 0.013 * k, ny - 0.07 * k, Math.max(0.6, 0.005 * k), 0.07 * k);
          }
        }
        g.fillStyle = hexA(heartCol, 0.9);
        g.beginPath(); var hx = shw * 0.72 * k, hy = 0.14 * k, hr = 0.03 * k;
        g.moveTo(hx, hy + hr); g.bezierCurveTo(hx - hr * 1.3, hy, hx - hr * 0.7, hy - hr * 1.1, hx, hy - hr * 0.4);
        g.bezierCurveTo(hx + hr * 0.7, hy - hr * 1.1, hx + hr * 1.3, hy, hx, hy + hr); g.fill();
        g.restore();
        // fallboard behind the keys
        g.beginPath(); g.rect(X(-CBX), Y(-KD - 0.15), 2 * CBX * k, 0.15 * k);
        var fbg = g.createLinearGradient(0, Y(-KD - 0.15), 0, Y(-KD));
        fbg.addColorStop(0, bodyLt); fbg.addColorStop(0.4, bodyMid); fbg.addColorStop(1, bodyDk);
        g.fillStyle = fbg; g.fill(); g.strokeStyle = bodyLine; g.lineWidth = lw; g.stroke();
        g.strokeStyle = GOLD; g.lineWidth = Math.max(1, 0.012 * k);
        g.beginPath(); g.moveTo(X(-CBX + 0.05), Y(-KD - 0.045)); g.lineTo(X(CBX - 0.05), Y(-KD - 0.045)); g.stroke();
        g.fillStyle = GOLD; sparkPath(g, X(0), Y(-KD - 0.09), 0.04 * k); g.fill();
        // cheek blocks
        for (var s = -1; s <= 1; s += 2) {
          var x0 = s < 0 ? -PX : CBX, x1 = s < 0 ? -CBX : PX;
          g.beginPath(); g.moveTo(X(x0 * PB), Y(-KD - 0.05)); g.lineTo(X(x1 * PB), Y(-KD - 0.05)); g.lineTo(X(x1), Y(-0.04)); g.lineTo(X(x0), Y(-0.04)); g.closePath();
          var cg2 = g.createLinearGradient(0, Y(-KD), 0, Y(0));
          cg2.addColorStop(0, bodyMid); cg2.addColorStop(1, bodyLt);
          g.fillStyle = cg2; g.fill(); g.strokeStyle = bodyLine; g.lineWidth = lw; g.stroke();
          g.beginPath(); g.rect(X(x0), Y(-0.04), (x1 - x0) * k, (KT + 0.04) * k);
          g.fillStyle = bodyMid; g.fill(); g.stroke();
          g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(X(x0 + 0.03), Y(-0.03), (x1 - x0 - 0.06) * k, Math.max(1, 0.015 * k));
        }
        // key slip with gold edge, then the apron
        g.beginPath(); g.rect(X(-PX), Y(KT), 2 * PX * k, 0.07 * k);
        g.fillStyle = bodyMid; g.fill(); g.strokeStyle = bodyLine; g.lineWidth = lw; g.stroke();
        g.fillStyle = GOLD; g.fillRect(X(-PX), Y(KT), 2 * PX * k, Math.max(1, 0.018 * k));
        g.beginPath(); g.moveTo(X(-PX), Y(KT + 0.07)); g.lineTo(X(PX), Y(KT + 0.07)); g.lineTo(X(PX - 0.04), Y(0.36));
        g.quadraticCurveTo(X(0), Y(0.42), X(-PX + 0.04), Y(0.36)); g.closePath();
        var ag = g.createLinearGradient(0, Y(KT + 0.07), 0, Y(0.42));
        ag.addColorStop(0, bodyMid); ag.addColorStop(1, bodyDk);
        g.fillStyle = ag; g.fill(); g.strokeStyle = bodyLine; g.stroke();
        g.strokeStyle = hexA(bodyLt, 0.5); g.lineWidth = Math.max(1, 0.012 * k);
        g.beginPath(); g.moveTo(X(-PX + 0.1), Y(KT + 0.12)); g.lineTo(X(PX - 0.1), Y(KT + 0.12)); g.stroke();
        // lyre + pedals
        g.lineWidth = Math.max(2, 0.04 * k); g.strokeStyle = bodyLine;
        for (s = -1; s <= 1; s += 2) {
          g.beginPath(); g.moveTo(X(s * 0.08), Y(0.39)); g.bezierCurveTo(X(s * 0.2), Y(0.55), X(s * 0.06), Y(0.75), X(s * 0.14), Y(0.92)); g.stroke();
        }
        g.strokeStyle = GOLD; g.lineWidth = Math.max(1, 0.02 * k);
        for (s = -1; s <= 1; s += 2) {
          g.beginPath(); g.moveTo(X(s * 0.08), Y(0.39)); g.bezierCurveTo(X(s * 0.2), Y(0.55), X(s * 0.06), Y(0.75), X(s * 0.14), Y(0.92)); g.stroke();
        }
        g.beginPath(); g.rect(X(-0.24), Y(0.9), 0.48 * k, 0.1 * k); g.fillStyle = bodyMid; g.fill(); g.strokeStyle = bodyLine; g.lineWidth = lw; g.stroke();
        g.fillStyle = GOLD;
        for (i = -1; i <= 1; i++) { g.beginPath(); g.ellipse(X(i * 0.12), Y(1.01), 0.04 * k, 0.018 * k, 0, 0, TAU); g.fill(); }
        // turned legs
        for (s = -1; s <= 1; s += 2) {
          var lx = s * (PX - 0.16);
          g.fillStyle = bodyLine;
          g.beginPath(); g.moveTo(X(lx - 0.11), Y(0.34)); g.lineTo(X(lx + 0.11), Y(0.34)); g.lineTo(X(lx + 0.09), Y(0.46));
          g.quadraticCurveTo(X(lx + 0.15), Y(0.56), X(lx + 0.06), Y(0.66)); g.lineTo(X(lx + 0.045), Y(0.95)); g.lineTo(X(lx - 0.045), Y(0.95));
          g.lineTo(X(lx - 0.06), Y(0.66)); g.quadraticCurveTo(X(lx - 0.15), Y(0.56), X(lx - 0.09), Y(0.46)); g.closePath();
          var lgr = g.createLinearGradient(X(lx - 0.12), 0, X(lx + 0.12), 0);
          lgr.addColorStop(0, bodyDk); lgr.addColorStop(0.4, bodyLt); lgr.addColorStop(1, bodyDk);
          g.fillStyle = lgr; g.fill(); g.strokeStyle = bodyLine; g.lineWidth = lw; g.stroke();
          g.fillStyle = GOLD; g.fillRect(X(lx - 0.05), Y(0.95), 0.1 * k, 0.06 * k);
          g.fillStyle = GOLD_DK; g.beginPath(); g.arc(X(lx), Y(1.04), 0.035 * k, 0, TAU); g.fill();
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

      // glow sprites (off-DOM), one per colour in use
      var glows = {};
      function glowOf(col) {
        if (glows[col]) return glows[col];
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.18, hexA(col, 0.85)); gr.addColorStop(0.5, hexA(col, 0.22)); gr.addColorStop(1, hexA(col, 0));
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
        glows[col] = c; return c;
      }
      var spr = glowOf('#FFE6A8');
      function glowDot(img, x, y, r, a) {
        if (a <= 0 || r <= 0) return;
        ctx.globalAlpha = a > 1 ? 1 : a;
        ctx.drawImage(img, x - r, y - r, r * 2, r * 2);
        ctx.globalAlpha = 1;
      }

      // ─── what happens on the keys: light events + notes (deterministic) ───
      var evs = [], notes = [], bnotes = [], sparks = [];
      function light(key, t, col, life, note, sc, dir) {
        if (key < 0 || key >= nW) return;
        evs.push({ key: key, t: t, col: col, life: life || 700 });
        if (note) notes.push({ t0: t, x: keyC(key) + rnd(-0.04, 0.04), y: -0.55, col: col, type: notes.length % 3, ph: rnd(0, TAU),
                               life: rnd(1200, 1600), rise: rnd(1.0, 1.35), sc: sc || 1, rot: rnd(-0.25, 0.25), dir: dir || 0 });
      }
      var i0, stepT = (ms(T.walk[1]) - ms(T.walk[0])) / (nS - 1);
      for (i0 = 1; i0 <= nS; i0++) light(i0, ms(T.walk[0]) + Math.max(0, i0 - 1.2) * stepT, KC[i0 % KC.length], 750, true, 1, 1);
      var chord = isSuper ? [cK, cK + 1, cK + 2] : [nW - 3, nW - 2, nW - 1];
      if (isSuper) {
        var n1 = nS - 1, d1 = ms(T.dash1[1]) - ms(T.dash1[0]);
        for (i0 = 0; i0 < n1; i0++) light(nS - 1 - i0, ms(T.dash1[0]) + (i0 + 1) / n1 * d1, RB[i0 % RB.length], 650, i0 % 2 === 0, 0.75, -1);
        var n2 = cK - 3, d2 = ms(T.dash2[1]) - ms(T.dash2[0]);
        for (i0 = 0; i0 < n2; i0++) light(2 + i0, ms(T.dash2[0]) + (i0 + 1) / Math.max(1, n2) * d2, RB[(RB.length - 1 - i0 % RB.length)], 650, i0 % 2 === 0, 0.75, 1);
      }
      for (i0 = 0; i0 < 3; i0++) light(chord[i0], tLand, [primary, accent, glow][i0], isSuper ? 900 : 1200, false);
      // the chord's burst of notes (super: they will swirl into the heart)
      var NBN = isSuper ? 16 : 12, bcx = isSuper ? seatA : keyL(nW - 2);
      var roomR = Math.min(1, (XR - 0.3 - bcx) / 1.45), roomL = Math.min(1, (bcx - XL - 0.3) / 1.45);   // keep the burst on screen
      for (i0 = 0; i0 < NBN; i0++) {
        var ba = -Math.PI + 0.3 + (i0 + rnd(-0.3, 0.3)) / (NBN - 1) * (Math.PI - 0.6);
        bnotes.push({ t0: tLand + i0 * 8, x: bcx, y: -0.75, a: ba, sp: rnd(0.65, 1.15), col: KC[i0 % KC.length], type: i0 % 3, ph: rnd(0, TAU),
                      rot: rnd(-0.3, 0.3), hp: isSuper ? -1 : -1, ang: 0 });
      }
      if (isSuper) {      // match burst notes ↔ heart points by angle (no crossings)
        var hpA = HEART.pts.map(function (p, i) { return { i: i, a: Math.atan2(p[1], p[0]) }; }).sort(function (a, b) { return a.a - b.a; });
        var bs = bnotes.slice().sort(function (a, b) { return a.a - b.a; });
        // burst angles span only the upper half — spread them over the heart in order
        for (i0 = 0; i0 < bs.length; i0++) bs[i0].hp = hpA[(i0 + 12) % 16].i;
      }
      for (i0 = 0; i0 < 14; i0++) sparks.push({ t0: tLand, x: bcx, y: -0.4, a: -Math.PI / 2 + (i0 - 6.5) * 0.24, sp: rnd(0.6, 1.2), col: i0 % 3 ? '#FFFFFF' : accent, r: rnd(0.035, 0.06) });
      var taps = [];
      if (isSuper) {
        light(fK, ms(T.friend[1]), '#FFFFFF', 500, false); light(fK + 1, ms(T.friend[1]), '#FFFFFF', 500, false);
        var seq = [[0, 0], [1, 1], [0, 1], [1, 0], [0, 0], [1, 1], [0, 1], [1, 0]], dt = (ms(T.duet[1]) - ms(T.duet[0])) / seq.length;
        for (i0 = 0; i0 < seq.length; i0++) {
          var tt = ms(T.duet[0]) + (i0 + 0.5) * dt, key = (seq[i0][0] ? fK : cK) + seq[i0][1];
          taps.push({ t: tt, who: seq[i0][0], paw: seq[i0][1] });
          light(key, tt, RB[(i0 * 2) % RB.length], 520, true, 0.8);
        }
        var tf = ms(T.fin);
        [cK, cK + 1, fK, fK + 1].forEach(function (kk, j) { light(kk, tf, [primary, accent, glow, '#FF7FB6'][j], 1100, false); });
        for (i0 = 0; i0 < 10; i0++) notes.push({ t0: tf + i0 * 10, x: lerp(seatB, seatA, i0 / 9) + rnd(-0.1, 0.1), y: -0.7, col: KC[i0 % KC.length], type: i0 % 3,
                                                 ph: rnd(0, TAU), life: rnd(900, 1200), rise: rnd(0.5, 0.75), sc: 1.05, rot: rnd(-0.3, 0.3), dir: 0 });
        for (i0 = 0; i0 < 16; i0++) sparks.push({ t0: tf, x: HCX, y: -0.6, a: -Math.PI / 2 + (i0 - 7.5) * 0.2, sp: rnd(0.8, 1.5), col: i0 % 3 ? '#FFFFFF' : accent, r: rnd(0.035, 0.065) });
      }
      // dust motes in the spotlight
      var motes = [];
      for (i0 = 0; i0 < 18; i0++) motes.push({ x: rnd(-1, 1), y: rnd(0, 1), sp: rnd(0.3, 0.8), ph: rnd(0, TAU), r: rnd(0.6, 1.6) });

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

      // ─── drawing: keys ───
      var kL = new Float64Array(nW), kP = new Float64Array(nW), kCol = [];
      function drawKeys(t) {
        var i, j;
        for (i = 0; i < nW; i++) { kL[i] = 0; kP[i] = 0; kCol[i] = '#FFFFFF'; }
        for (j = 0; j < evs.length; j++) {
          var E = evs[j], e = t - E.t;
          if (e < 0 || e > E.life) continue;
          var L = e < 50 ? e / 50 : 1 - smooth((e - 50) / (E.life - 50));
          if (L > kL[E.key]) { kL[E.key] = L; kCol[E.key] = E.col; }
          var p = e < 70 ? e / 70 : Math.max(0, 1 - (e - 70) / 140);
          if (p > kP[E.key]) kP[E.key] = p;
        }
        var tg = ctx.createLinearGradient(0, Y(-KD), 0, Y(0));
        tg.addColorStop(0, '#E2D8EA'); tg.addColorStop(0.6, '#FBF8FF'); tg.addColorStop(1, '#FFFFFF');
        var gap = 0.008;
        for (i = 0; i < nW; i++) {
          var xl = keyL(i) + gap, xr = keyL(i + 1) - gap, d = kP[i] * 0.022;
          // front face
          ctx.beginPath(); ctx.rect(X(xl), Y(d), (xr - xl) * k, (KT - d) * k);
          ctx.fillStyle = kL[i] > 0.05 ? mixHex('#DCD2E2', kCol[i], 0.45 * kL[i]) : '#DCD2E2'; ctx.fill();
          // top
          ctx.beginPath(); ctx.moveTo(X(xl), Y(d)); ctx.lineTo(X(xr), Y(d)); ctx.lineTo(X(xr * PB), Y(-KD + d)); ctx.lineTo(X(xl * PB), Y(-KD + d)); ctx.closePath();
          ctx.fillStyle = tg; ctx.fill();
          if (kL[i] > 0.01) { ctx.fillStyle = hexA(kCol[i], 0.82 * kL[i]); ctx.fill(); }
          ctx.strokeStyle = 'rgba(70,40,80,.55)'; ctx.lineWidth = Math.max(0.8, 0.008 * k); ctx.stroke();
        }
        // black keys
        for (i = 0; i < nW - 1; i++) {
          var m7 = i % 7;
          if (m7 === 2 || m7 === 6) continue;
          var bx = keyL(i + 1), bw = KW * 0.3, fy0 = -KD * 0.38, sc0 = PB, sc1 = lerp(PB, 1, 0.62);
          ctx.beginPath(); ctx.moveTo(X((bx - bw) * sc1), Y(fy0 - 0.045)); ctx.lineTo(X((bx + bw) * sc1), Y(fy0 - 0.045));
          ctx.lineTo(X((bx + bw) * sc0), Y(-KD - 0.045)); ctx.lineTo(X((bx - bw) * sc0), Y(-KD - 0.045)); ctx.closePath();
          ctx.fillStyle = '#2C2236'; ctx.fill();
          ctx.beginPath(); ctx.rect(X((bx - bw) * sc1), Y(fy0 - 0.045), 2 * bw * sc1 * k, 0.05 * k);
          ctx.fillStyle = '#100B16'; ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.22)';
          ctx.fillRect(X((bx - bw * 0.6) * sc1), Y(fy0 - 0.1), Math.max(1, 0.025 * k), 0.05 * k);
        }
        // glows over lit keys
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < nW; i++) if (kL[i] > 0.02) glowDot(glowOf(kCol[i]), X(keyC(i)), Y(-KD * 0.5), KW * k * 1.5, 0.7 * kL[i]);
        ctx.globalCompositeOperation = 'source-over';
      }

      // ─── drawing: notes ───
      function notePath(type) {
        ctx.beginPath();
        if (type === 1) {        // beamed pair
          ctx.ellipse(-0.09, 0.02, 0.072, 0.052, -0.35, 0, TAU);
          ctx.moveTo(0.18, -0.02); ctx.ellipse(0.11, -0.02, 0.072, 0.052, -0.35, 0, TAU);
          ctx.rect(-0.03, -0.3, 0.032, 0.32); ctx.rect(0.168, -0.34, 0.032, 0.32);
          ctx.moveTo(-0.03, -0.3); ctx.lineTo(0.2, -0.345); ctx.lineTo(0.2, -0.28); ctx.lineTo(-0.03, -0.235); ctx.closePath();
        } else {
          ctx.ellipse(0, 0, 0.078, 0.056, -0.35, 0, TAU);
          ctx.rect(0.042, -0.32, 0.032, 0.32);
          if (type === 0) {      // eighth: a flag
            ctx.moveTo(0.074, -0.32); ctx.bezierCurveTo(0.1, -0.24, 0.19, -0.22, 0.15, -0.1);
            ctx.bezierCurveTo(0.16, -0.17, 0.11, -0.2, 0.074, -0.22); ctx.closePath();
          }
        }
      }
      function drawNote(x, y, sc, type, col, rot, a) {
        if (a <= 0.01) return;
        var px = X(x), py = Y(y);
        ctx.globalCompositeOperation = 'lighter';
        glowDot(glowOf(col), px, py - 0.1 * k * sc, 0.32 * k * sc, 0.55 * a);
        ctx.globalCompositeOperation = 'source-over';
        ctx.save(); ctx.translate(px, py); ctx.rotate(rot); ctx.scale(k * sc, k * sc);
        ctx.globalAlpha = a > 1 ? 1 : a;
        notePath(type);
        ctx.lineWidth = 0.03; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineJoin = 'round'; ctx.stroke();
        ctx.fillStyle = col; ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.75)';
        ctx.beginPath(); ctx.ellipse(type === 1 ? -0.11 : -0.022, type === 1 ? 0.0 : -0.018, 0.026, 0.014, -0.35, 0, TAU); ctx.fill();
        ctx.globalAlpha = 1;
        ctx.restore();
      }
      function topFade(py) { return clamp01((py - top) / 24); }

      // ─── drawing: the kittens ───
      var LWK = 0.024;
      function newK() {
        return { mode: 0, x: 0, y: GY, dir: 1, sx: 1, sy: 1, ph: 0, lift: 1, ear: 0, eye: 0, open: 1, mouth: 0, yaw: 0.35, ht: 0, hy: 0,
                 lx: 0, ly: 0, pawL: 0, pawR: 0, tail: 0, chest: 1, show: 1, spin: 1 };
      }
      function bow(col, x, y, ang, sc) {
        var dk = mixHex(col, '#3E0B26', 0.5), lt = mixHex(col, '#FFFFFF', 0.5);
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(sc, sc);
        var g = ctx.createLinearGradient(0, -0.08, 0, 0.08);
        g.addColorStop(0, lt); g.addColorStop(0.5, col); g.addColorStop(1, dk);
        ctx.lineWidth = LWK * 0.85; ctx.strokeStyle = '#4A2440';
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.moveTo(-0.01, 0.01); ctx.lineTo(-0.06, 0.1); ctx.lineTo(-0.03, 0.095); ctx.lineTo(-0.02, 0.11); ctx.lineTo(0.012, 0.015); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0.01, 0.01); ctx.lineTo(0.065, 0.095); ctx.lineTo(0.035, 0.093); ctx.lineTo(0.03, 0.11); ctx.lineTo(-0.008, 0.015); ctx.closePath(); ctx.fill(); ctx.stroke();
        for (var s = -1; s <= 1; s += 2) {
          ctx.beginPath(); ctx.moveTo(0, 0);
          ctx.bezierCurveTo(s * 0.05, -0.085, s * 0.135, -0.07, s * 0.125, 0.0);
          ctx.bezierCurveTo(s * 0.12, 0.065, s * 0.045, 0.05, 0, 0);
          ctx.fillStyle = g; ctx.fill(); ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.ellipse(s * 0.075, -0.035, 0.022, 0.011, s * 0.3, 0, TAU); ctx.fill();
        }
        ctx.beginPath(); ctx.ellipse(0, 0, 0.033, 0.03, 0, 0, TAU); ctx.fillStyle = col; ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      function kEye(ex, ey, rx, ry, st, C, side) {
        ctx.lineCap = 'round';
        if (st.eye === 1) {
          ctx.strokeStyle = C.line; ctx.lineWidth = 0.026;
          ctx.beginPath(); ctx.arc(ex, ey + 0.035, 0.058, Math.PI + 0.42, TAU - 0.42); ctx.stroke();
          ctx.lineWidth = 0.014;
          ctx.beginPath(); ctx.moveTo(ex + side * 0.052, ey + 0.012); ctx.lineTo(ex + side * 0.08, ey - 0.005); ctx.stroke();
          return;
        }
        var o = st.open;
        if (o < 0.2) {
          ctx.strokeStyle = C.line; ctx.lineWidth = 0.024;
          ctx.beginPath(); ctx.arc(ex, ey - 0.02, 0.055, 0.42, Math.PI - 0.42); ctx.stroke();
          return;
        }
        var cy = ey + ry * (1 - o) * 0.5, ryo = ry * o;
        ctx.save();
        ctx.beginPath(); ctx.ellipse(ex, cy, rx, ryo, 0, 0, TAU); ctx.clip();
        var g = ctx.createLinearGradient(0, ey - ry, 0, ey + ry);
        g.addColorStop(0, C.iris0); g.addColorStop(0.75, C.iris1); g.addColorStop(1, mixHex(C.iris1, '#FFFFFF', 0.4));
        ctx.fillStyle = g; ctx.fillRect(ex - rx, cy - ryo, rx * 2, ryo * 2);
        var lx = st.lx * 0.014, ly = st.ly * 0.012;
        ctx.fillStyle = '#140C1E'; ctx.beginPath(); ctx.ellipse(ex + lx, ey + ly + 0.004, rx * 0.5, ry * 0.68, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(ex + rx * 0.3 + lx, ey - ry * 0.34 + ly, rx * 0.4, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(ex - rx * 0.35 + lx, ey + ry * 0.32 + ly, rx * 0.17, 0, TAU); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = C.line; ctx.lineWidth = 0.016;
        ctx.beginPath(); ctx.ellipse(ex, cy, rx, ryo, 0, 0, TAU); ctx.stroke();
        ctx.lineWidth = 0.014;
        var ox0 = ex + side * rx * 0.8, oy0 = cy - ryo * 0.55;
        ctx.beginPath(); ctx.moveTo(ox0, oy0); ctx.lineTo(ox0 + side * 0.036, oy0 - 0.03);
        ctx.moveTo(ex + side * rx * 0.97, cy - ryo * 0.18); ctx.lineTo(ex + side * rx * 0.97 + side * 0.04, cy - ryo * 0.18 - 0.012);
        ctx.stroke();
      }
      function kHead(st, C, bowCol) {
        var yaw = st.yaw, s, i;
        // ears
        for (s = -1; s <= 1; s += 2) {
          var far = (s < 0 && yaw > 0.15) || (s > 0 && yaw < -0.15), w = far ? 0.112 : 0.128;
          ctx.save(); ctx.translate(s * 0.19 + yaw * 0.05, -0.14); ctx.rotate(s * (0.3 + st.ear));
          ctx.beginPath(); ctx.moveTo(-w, 0.06); ctx.quadraticCurveTo(-w * 0.55, -0.16, -0.01, -0.27);
          ctx.quadraticCurveTo(0.01, -0.285, 0.025, -0.265); ctx.quadraticCurveTo(w * 0.6, -0.15, w, 0.06); ctx.closePath();
          ctx.fillStyle = C.earPatch === s ? C.patch : C.fur; ctx.fill(); ctx.lineWidth = LWK; ctx.strokeStyle = C.line; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-w * 0.55, 0.03); ctx.quadraticCurveTo(-w * 0.3, -0.11, 0.004, -0.19); ctx.quadraticCurveTo(w * 0.32, -0.1, w * 0.55, 0.03); ctx.closePath();
          var eg = ctx.createLinearGradient(0, -0.19, 0, 0.03);
          eg.addColorStop(0, mixHex(C.earIn, '#FFFFFF', 0.4)); eg.addColorStop(1, C.earIn);
          ctx.fillStyle = eg; ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 0.012;
          ctx.beginPath(); ctx.moveTo(-0.02, 0.02); ctx.lineTo(-0.035, -0.06); ctx.moveTo(0.015, 0.02); ctx.lineTo(0.02, -0.07); ctx.stroke();
          ctx.restore();
        }
        // head with cheek fluff: outline then fill
        function hp() {
          ctx.beginPath(); ctx.ellipse(0, 0, 0.315, 0.262, 0, 0, TAU);
          for (var q = -1; q <= 1; q += 2) {      // cheek fluff, same winding on both sides
            for (var m = 0; m < 6; m++) { var f = CHEEK[q > 0 ? m : 5 - m]; if (m) ctx.lineTo(q * f[0], f[1]); else ctx.moveTo(q * f[0], f[1]); }
            ctx.closePath();
          }
        }
        hp(); ctx.lineWidth = LWK * 2; ctx.strokeStyle = C.line; ctx.stroke();
        var hg = ctx.createRadialGradient(-0.08, -0.1, 0.02, 0, 0.02, 0.36);
        hg.addColorStop(0, mixHex(C.fur, '#FFFFFF', 0.5)); hg.addColorStop(0.6, C.fur); hg.addColorStop(1, C.furSh);
        hp(); ctx.fillStyle = hg; ctx.fill();
        ctx.save(); hp(); ctx.clip();
        if (C.tabby) {
          ctx.strokeStyle = C.patchDk; ctx.lineWidth = 0.03;
          ctx.beginPath();
          ctx.moveTo(yaw * 0.05, -0.25); ctx.lineTo(yaw * 0.05, -0.15);
          ctx.moveTo(-0.07 + yaw * 0.05, -0.24); ctx.lineTo(-0.05 + yaw * 0.05, -0.16);
          ctx.moveTo(0.07 + yaw * 0.05, -0.24); ctx.lineTo(0.05 + yaw * 0.05, -0.16);
          ctx.moveTo(-0.32, 0.0); ctx.lineTo(-0.24, 0.02); ctx.moveTo(0.32, 0.0); ctx.lineTo(0.24, 0.02);
          ctx.stroke();
        } else {
          ctx.fillStyle = C.patch; ctx.beginPath(); ctx.ellipse(0.2 + yaw * 0.04, -0.17, 0.19, 0.14, 0.45, 0, TAU); ctx.fill();
          ctx.fillStyle = hexA(C.patchDk, 0.35); ctx.beginPath(); ctx.ellipse(0.25 + yaw * 0.04, -0.13, 0.11, 0.06, 0.45, 0, TAU); ctx.fill();
        }
        ctx.fillStyle = C.muzzle; ctx.globalAlpha = 0.9;
        ctx.beginPath(); ctx.ellipse(yaw * 0.08 - 0.055, 0.115, 0.08, 0.065, 0, 0, TAU); ctx.ellipse(yaw * 0.08 + 0.055, 0.115, 0.08, 0.065, 0, 0, TAU); ctx.fill();
        ctx.globalAlpha = 1;
        ctx.restore();
        ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.ellipse(-0.1 + yaw * 0.03, -0.15, 0.07, 0.03, -0.3, 0, TAU); ctx.fill();
        // blush
        ctx.fillStyle = 'rgba(255,120,165,.5)';
        ctx.beginPath(); ctx.ellipse(-0.2 + yaw * 0.04, 0.085, 0.052, 0.028, 0, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.ellipse(0.2 + yaw * 0.04, 0.085, 0.052, 0.028, 0, 0, TAU); ctx.fill();
        // eyes
        var fr = Math.abs(yaw) * 0.25;
        kEye(-0.125 + yaw * 0.07, -0.005, 0.072 * (1 - (yaw > 0 ? fr : 0)), 0.088, st, C, -1);
        kEye(0.125 + yaw * 0.07, -0.005, 0.072 * (1 - (yaw < 0 ? fr : 0)), 0.088, st, C, 1);
        // nose + mouth
        var nx = yaw * 0.09;
        ctx.beginPath(); ctx.moveTo(nx - 0.032, 0.068); ctx.lineTo(nx + 0.032, 0.068); ctx.quadraticCurveTo(nx + 0.03, 0.082, nx, 0.098); ctx.quadraticCurveTo(nx - 0.03, 0.082, nx - 0.032, 0.068); ctx.closePath();
        ctx.fillStyle = C.nose; ctx.fill(); ctx.lineWidth = 0.012; ctx.strokeStyle = C.line; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(nx - 0.01, 0.074, 0.01, 0.005, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = C.line; ctx.lineWidth = 0.015; ctx.lineCap = 'round';
        if (st.mouth === 1) {
          ctx.beginPath(); ctx.moveTo(nx - 0.06, 0.118);
          ctx.quadraticCurveTo(nx, 0.25, nx + 0.06, 0.118); ctx.quadraticCurveTo(nx, 0.135, nx - 0.06, 0.118); ctx.closePath();
          ctx.fillStyle = '#7A2446'; ctx.fill();
          ctx.save(); ctx.clip(); ctx.fillStyle = '#FF8DAE'; ctx.beginPath(); ctx.ellipse(nx, 0.21, 0.042, 0.034, 0, 0, TAU); ctx.fill(); ctx.restore();
          ctx.stroke();
          ctx.beginPath(); ctx.moveTo(nx, 0.098); ctx.lineTo(nx, 0.12); ctx.stroke();
        } else if (st.mouth === 2) {      // proud little smile
          ctx.beginPath(); ctx.moveTo(nx, 0.098); ctx.lineTo(nx, 0.115);
          ctx.moveTo(nx - 0.07, 0.1); ctx.quadraticCurveTo(nx - 0.035, 0.15, nx, 0.115); ctx.quadraticCurveTo(nx + 0.035, 0.15, nx + 0.07, 0.1); ctx.stroke();
        } else {
          ctx.beginPath(); ctx.moveTo(nx, 0.098); ctx.lineTo(nx, 0.115);
          ctx.moveTo(nx - 0.05, 0.11); ctx.quadraticCurveTo(nx - 0.025, 0.14, nx, 0.115); ctx.quadraticCurveTo(nx + 0.025, 0.14, nx + 0.05, 0.11); ctx.stroke();
        }
        // whiskers
        ctx.strokeStyle = hexA(C.line, 0.5); ctx.lineWidth = 0.009;
        ctx.beginPath();
        for (s = -1; s <= 1; s += 2) for (i = 0; i < 3; i++) {
          var wx = nx + s * 0.11, wy = 0.09 + i * 0.02;
          ctx.moveTo(wx, wy); ctx.quadraticCurveTo(wx + s * 0.16, wy - 0.03 + i * 0.015, wx + s * 0.3, wy - 0.05 + i * 0.045);
        }
        ctx.stroke();
        bow(bowCol, -0.19 + yaw * 0.03, -0.25, -0.5, 1.22);
      }
      function limb(x0, y0, x1, y1, w, col, C) {
        ctx.lineWidth = w + LWK * 2; ctx.strokeStyle = C.line;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        ctx.lineWidth = w; ctx.strokeStyle = col; ctx.stroke();
      }
      function pawShape(x, y, rx, ry, col, C) {
        ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
        ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = LWK * 0.85; ctx.strokeStyle = C.line; ctx.stroke();
        ctx.strokeStyle = hexA(C.line, 0.45); ctx.lineWidth = 0.008;
        ctx.beginPath(); ctx.moveTo(x - rx * 0.3, y + ry * 0.1); ctx.lineTo(x - rx * 0.3, y + ry * 0.8); ctx.moveTo(x + rx * 0.3, y + ry * 0.1); ctx.lineTo(x + rx * 0.3, y + ry * 0.8); ctx.stroke();
      }
      var TPX = new Float64Array(22), TPY = new Float64Array(22);
      function tailPoly(x0, y0, c1x, c1y, c2x, c2y, x3, y3) {
        for (var i = 0; i <= 21; i++) {
          var u = i / 21, v = 1 - u;
          TPX[i] = v * v * v * x0 + 3 * v * v * u * c1x + 3 * v * u * u * c2x + u * u * u * x3;
          TPY[i] = v * v * v * y0 + 3 * v * v * u * c1y + 3 * v * u * u * c2y + u * u * u * y3;
        }
      }
      function tailDraw(C, w) {
        var i;
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); for (i = 0; i <= 21; i++) { if (i) ctx.lineTo(TPX[i], TPY[i]); else ctx.moveTo(TPX[i], TPY[i]); }
        ctx.lineWidth = w + LWK * 2; ctx.strokeStyle = C.line; ctx.stroke();
        ctx.lineWidth = w; ctx.strokeStyle = C.fur; ctx.stroke();
        ctx.beginPath(); for (i = 14; i <= 21; i++) { if (i > 14) ctx.lineTo(TPX[i], TPY[i]); else ctx.moveTo(TPX[i], TPY[i]); }
        ctx.lineWidth = w * 0.98; ctx.strokeStyle = C.tabby ? C.patchDk : C.patch; ctx.stroke();
        if (C.tabby) {
          ctx.strokeStyle = C.patchDk; ctx.lineWidth = w * 1.0; ctx.lineCap = 'butt';
          for (i = 4; i < 14; i += 4) { ctx.beginPath(); ctx.moveTo(TPX[i], TPY[i]); ctx.lineTo(TPX[i + 1], TPY[i + 1]); ctx.stroke(); }
          ctx.lineCap = 'round';
        }
      }
      // walking: profile body facing +x (dir mirrors), head turned toward us
      function kWalk(st, C, bowCol) {
        var s = KS * k;
        ctx.save(); ctx.translate(X(st.x), Y(st.y)); ctx.scale(s * st.dir * st.sx, s * st.sy);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        var ph = st.ph, bob = 0.05 - Math.abs(Math.sin(ph)) * 0.035 * st.lift;
        ctx.fillStyle = 'rgba(40,10,40,.22)'; ctx.beginPath(); ctx.ellipse(0.0, 0.01, 0.42, 0.055, 0, 0, TAU); ctx.fill();
        var LEGS = [[0.27, 1, Math.PI], [-0.14, 1, 0], [0.21, 0, 0], [-0.2, 0, Math.PI]];
        var stride = KW / KS, j;
        function legAt(L) {
          var p = ph + L[2], px = L[0] - stride * 0.5 * Math.cos(p), lift = Math.max(0, Math.sin(p)) * 0.12 * st.lift;
          var gy = L[1] ? -0.065 : 0;
          limb(L[0] * 0.85, -0.3 + bob, px, gy - lift - 0.035, 0.115, L[1] ? C.furSh : C.fur, C);
          pawShape(px + 0.012, gy - lift - 0.014, 0.07, 0.045, L[1] ? C.furSh : C.fur, C);
        }
        for (j = 0; j < 2; j++) legAt(LEGS[j]);
        var sw = Math.sin(st.tail) * 0.08;
        tailPoly(-0.33, -0.42 + bob, -0.56, -0.5, -0.56 + sw, -0.95, -0.36 + sw * 1.5, -1.04);
        tailDraw(C, 0.1);
        function bp() {
          ctx.beginPath(); ctx.ellipse(-0.02, -0.38 + bob, 0.33, 0.2, 0, 0, TAU);
          ctx.moveTo(0.37, -0.36 + bob); ctx.arc(0.22, -0.36 + bob, 0.15, 0, TAU);
          ctx.moveTo(-0.08, -0.37 + bob); ctx.arc(-0.24, -0.37 + bob, 0.16, 0, TAU);
        }
        bp(); ctx.lineWidth = LWK * 2; ctx.strokeStyle = C.line; ctx.stroke();
        var bg = ctx.createLinearGradient(0, -0.58 + bob, 0, -0.18 + bob);
        bg.addColorStop(0, mixHex(C.fur, '#FFFFFF', 0.4)); bg.addColorStop(0.6, C.fur); bg.addColorStop(1, C.furSh);
        bp(); ctx.fillStyle = bg; ctx.fill();
        ctx.save(); bp(); ctx.clip();
        if (C.tabby) {
          ctx.strokeStyle = C.patchDk; ctx.lineWidth = 0.035;
          ctx.beginPath();
          for (j = 0; j < 4; j++) { var sxx = -0.3 + j * 0.15; ctx.moveTo(sxx, -0.58 + bob); ctx.quadraticCurveTo(sxx + 0.04, -0.48 + bob, sxx + 0.01, -0.42 + bob); }
          ctx.stroke();
          ctx.fillStyle = C.muzzle; ctx.beginPath(); ctx.ellipse(0.24, -0.3 + bob, 0.12, 0.1, 0, 0, TAU); ctx.fill();
        } else {
          ctx.fillStyle = C.patch; ctx.beginPath(); ctx.ellipse(-0.1, -0.56 + bob, 0.22, 0.12, -0.1, 0, TAU); ctx.fill();
          ctx.fillStyle = hexA(C.patchDk, 0.4); ctx.beginPath(); ctx.ellipse(-0.14, -0.6 + bob, 0.12, 0.05, -0.1, 0, TAU); ctx.fill();
        }
        ctx.restore();
        // fluffy chest tufts
        ctx.strokeStyle = hexA(C.line, 0.35); ctx.lineWidth = 0.012;
        ctx.beginPath(); ctx.moveTo(0.3, -0.3 + bob); ctx.lineTo(0.34, -0.26 + bob); ctx.moveTo(0.26, -0.26 + bob); ctx.lineTo(0.29, -0.22 + bob); ctx.stroke();
        for (j = 2; j < 4; j++) legAt(LEGS[j]);
        ctx.save(); ctx.translate(0.3, -0.7 + bob * 1.2 + st.hy); ctx.rotate(st.ht);
        kHead(st, C, bowCol);
        ctx.restore();
        ctx.restore();
      }
      // sitting: front view
      function kSit(st, C, bowCol) {
        var s = KS * k;
        ctx.save(); ctx.translate(X(st.x), Y(st.y)); ctx.scale(s * st.sx, s * st.sy);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        ctx.fillStyle = 'rgba(40,10,40,.22)'; ctx.beginPath(); ctx.ellipse(0, 0.0, 0.34, 0.05, 0, 0, TAU); ctx.fill();
        var sw = Math.sin(st.tail) * 0.07;
        tailPoly(0.16, -0.08, 0.42, -0.06, 0.48 + sw, -0.36, 0.36 + sw * 1.6, -0.56);
        tailDraw(C, 0.095);
        var ch = st.chest;
        function bp() {
          ctx.beginPath();
          ctx.ellipse(-0.17, -0.12, 0.15, 0.125, 0, 0, TAU);
          ctx.moveTo(0.32, -0.12); ctx.ellipse(0.17, -0.12, 0.15, 0.125, 0, 0, TAU);
          ctx.moveTo(0.22 * ch, -0.3); ctx.ellipse(0, -0.3, 0.22 * ch, 0.27, 0, 0, TAU);
        }
        bp(); ctx.lineWidth = LWK * 2; ctx.strokeStyle = C.line; ctx.stroke();
        var bg = ctx.createRadialGradient(-0.06, -0.38, 0.03, 0, -0.22, 0.4);
        bg.addColorStop(0, mixHex(C.fur, '#FFFFFF', 0.5)); bg.addColorStop(0.6, C.fur); bg.addColorStop(1, C.furSh);
        bp(); ctx.fillStyle = bg; ctx.fill();
        ctx.save(); bp(); ctx.clip();
        if (C.tabby) {
          ctx.strokeStyle = C.patchDk; ctx.lineWidth = 0.032; ctx.beginPath();
          for (var j = -1; j <= 1; j += 2) { ctx.moveTo(j * 0.3, -0.2); ctx.quadraticCurveTo(j * 0.22, -0.16, j * 0.2, -0.08); ctx.moveTo(j * 0.32, -0.12); ctx.quadraticCurveTo(j * 0.25, -0.08, j * 0.24, -0.02); }
          ctx.stroke();
        } else {
          ctx.fillStyle = C.patch; ctx.beginPath(); ctx.ellipse(-0.22, -0.13, 0.12, 0.1, 0.3, 0, TAU); ctx.fill();
        }
        // white bib
        ctx.fillStyle = C.muzzle; ctx.beginPath(); ctx.ellipse(0, -0.33, 0.13 * ch, 0.17, 0, 0, TAU); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = hexA(C.line, 0.3); ctx.lineWidth = 0.012;
        ctx.beginPath(); ctx.moveTo(-0.05, -0.42); ctx.lineTo(-0.02, -0.38); ctx.lineTo(0.01, -0.42); ctx.lineTo(0.04, -0.38); ctx.stroke();
        // front legs + paws (lifted when tapping)
        var pl = st.pawL * 0.16, pr = st.pawR * 0.16;
        limb(-0.085, -0.33, -0.1, -0.05 - pl, 0.105, C.fur, C);
        limb(0.085, -0.33, 0.1, -0.05 - pr, 0.105, C.fur, C);
        pawShape(-0.105, -0.028 - pl, 0.072, 0.047, C.fur, C);
        pawShape(0.105, -0.028 - pr, 0.072, 0.047, C.fur, C);
        ctx.save(); ctx.translate(0, -0.76 + st.hy); ctx.rotate(st.ht);
        kHead(st, C, bowCol);
        ctx.restore();
        ctx.restore();
      }
      function drawKitten(st, C, bowCol) { if (st.show) { if (st.mode) kSit(st, C, bowCol); else kWalk(st, C, bowCol); } }

      // ─── poses ───
      var A = newK(), B = newK();
      function blinkAt(t, at) { var q = (t - ms(at)) / 170; return q > 0 && q < 1 ? Math.abs(Math.cos(q * Math.PI)) : 1; }
      function walkSet(st, c, dir, d, t) {
        st.mode = 0; st.x = bodyX(c, dir); st.y = GY; st.dir = dir; st.sx = 1; st.sy = 1; st.ph = Math.PI * d;
        st.lift = 1; st.ear = 0.05 * Math.sin(t * 0.01); st.eye = 0; st.open = 1; st.mouth = 0; st.yaw = 0.35; st.ht = 0.04 * Math.sin(Math.PI * d);
        st.hy = 0; st.lx = 0.2; st.ly = 0.2; st.tail = t * 0.006; st.show = 1;
      }
      function sitSet(st, x, t) {
        st.mode = 1; st.x = x; st.y = SY; st.dir = 1; st.sx = 1; st.sy = 1; st.yaw = 0; st.ht = 0; st.hy = 0; st.ear = 0;
        st.eye = 0; st.open = 1; st.mouth = 0; st.pawL = 0; st.pawR = 0; st.tail = t * 0.004; st.chest = 1; st.lx = 0; st.ly = 0; st.show = 1;
      }
      function stepC(q, n) {             // tiptoe steps: quick moves with tiny pauses
        var f = q * n, i = Math.floor(f);
        if (i >= n) return n;
        return i + easeInOut(Math.min(1, (f - i) * 1.25));
      }
      function hopTo(st, t, r, x0, y0, x1, peak) {
        var q = seg(t, r), e = easeInOut(q);
        st.x = lerp(x0, x1, e); st.y = lerp(y0, SY, e) - Math.sin(q * Math.PI) * peak;
        st.sx = 0.3 + 0.7 * Math.abs(Math.cos(q * Math.PI)); st.mouth = 1; st.eye = 1;
        st.mode = q < 0.5 ? 0 : 1; st.yaw = st.mode ? 0 : 0.35;
        if (!st.mode) { st.ph = Math.PI * 0.5; st.lift = 0.4; }
        return q;
      }
      function proud(st, t, tl) {
        var a = t - tl;
        st.sy = 1 - 0.14 * Math.exp(-a / 90) * Math.cos(a * 0.03); st.sx = 2 - st.sy;
        st.eye = a > 140 ? 1 : 0; st.mouth = a > 140 ? 2 : 1; st.chest = 1 + 0.06 * smooth(a / 300);
        st.ht = -0.09 * smooth(a / 300) + 0.025 * Math.sin(a * 0.006); st.hy = -0.02 * smooth(a / 300);
      }
      function poseA(t) {
        var st = A, q, c;
        if (t < ms(T.walk[1])) {
          q = seg(t, T.walk); c = 1 + stepC(q, nS - 1);
          walkSet(st, c, 1, c, t);
          st.open = blinkAt(t, 120); st.lx = 0.5;
          if (q <= 0) st.lift = 0.3;
          return st;
        }
        if (!isSuper) {
          if (t < ms(T.crouch[1])) {
            walkSet(st, nS, 1, nS, t); q = seg(t, T.crouch);
            st.sy = 1 - 0.12 * easeOut(q); st.sx = 1 + 0.06 * easeOut(q); st.lift = 0; st.ly = -0.6; st.lx = 0.6; return st;
          }
          if (t < tLand) { walkSet(st, nS, 1, nS, t); hopTo(st, t, T.hop, bodyX(nS, 1), GY, keyL(nW - 2), 0.5); return st; }
          sitSet(st, keyL(nW - 2), t); proud(st, t, tLand);
          return st;
        }
        // super: turn, rainbow dash back, turn, dash forward, hop onto the chord
        if (t < ms(T.turn1[1])) {
          q = seg(t, T.turn1); walkSet(st, nS, q < 0.5 ? 1 : -1, nS, t);
          st.sx = 0.25 + 0.75 * Math.abs(Math.cos(q * Math.PI)); st.ear = -0.15; st.mouth = 1; return st;
        }
        if (t < ms(T.dash1[1])) {
          q = seg(t, T.dash1); c = lerp(nS, 1, q);
          walkSet(st, c, -1, nS + (nS - c), t); st.lift = 1.3; st.sx = 1.07; st.sy = 0.96; st.mouth = 1; st.eye = 1; st.ear = -0.2; return st;
        }
        if (t < ms(T.turn2[1])) {
          q = seg(t, T.turn2); walkSet(st, 1, q < 0.5 ? -1 : 1, 2 * nS - 1, t);
          st.sx = 0.25 + 0.75 * Math.abs(Math.cos(q * Math.PI)); st.mouth = 1; st.eye = 1; return st;
        }
        if (t < ms(T.dash2[1])) {
          q = seg(t, T.dash2); c = lerp(1, cK - 2, q);
          walkSet(st, c, 1, 2 * nS - 1 + (c - 1), t); st.lift = 1.3; st.sx = 1.07; st.sy = 0.96; st.mouth = 1; st.eye = 1; st.ear = -0.2; return st;
        }
        if (t < ms(T.crouch[1])) {
          walkSet(st, cK - 2, 1, 2 * nS - 1 + cK - 3, t); q = seg(t, T.crouch);
          st.sy = 1 - 0.12 * easeOut(q); st.sx = 1 + 0.06 * easeOut(q); st.lift = 0; st.ly = -0.6; return st;
        }
        if (t < tLand) { walkSet(st, cK - 2, 1, 0, t); hopTo(st, t, T.hop, bodyX(cK - 2, 1), GY, seatA, 0.55); return st; }
        sitSet(st, seatA, t); proud(st, t, tLand);
        var fr = t - ms(T.friend[1]);
        if (fr > -250 && t < ms(T.duet[0])) { st.eye = 0; st.mouth = 1; st.yaw = -0.3 * smooth((fr + 250) / 250); st.lx = -0.8; st.ht = 0.06; }
        duetPose(st, t, 0, seatA);
        return st;
      }
      function duetPose(st, t, who, sx) {
        if (!isSuper || t < ms(T.duet[0])) return;
        var j, tf = ms(T.fin);
        st.pawL = 0; st.pawR = 0;
        if (t < tf) {
          for (j = 0; j < taps.length; j++) {
            if (taps[j].who !== who) continue;
            var e = t - taps[j].t;
            if (e > -110 && e < 60) { var lf = e < 0 ? Math.sin((e + 110) / 110 * Math.PI * 0.5) : 1 - e / 60; if (taps[j].paw) st.pawR = Math.max(st.pawR, lf); else st.pawL = Math.max(st.pawL, lf); }
          }
          st.eye = (Math.floor(t / 180) + who) % 3 === 0 ? 1 : 0; st.mouth = 1; st.yaw = (who ? 0.25 : -0.25) + 0.1 * Math.sin(t * 0.012);
          st.ht = 0.1 * Math.sin(t * 0.014 + who * 1.5); st.chest = 1; st.hy = 0;
          var pre = clamp01((t - (tf - 160)) / 120);
          if (pre > 0) { st.pawL = Math.max(st.pawL, Math.sin(pre * Math.PI * 0.5)); st.pawR = st.pawL; st.sy = 1 + 0.05 * pre; st.sx = 1; }
        } else {
          proud(st, t, tf); st.yaw = who ? 0.15 : -0.15;
        }
      }
      function poseB(t) {
        var st = B;
        if (!isSuper || t < ms(T.friend[0])) { st.show = 0; return st; }
        if (t < ms(T.friend[1])) {
          walkSet(st, 0, 1, 0, t);
          var q = hopTo(st, t, T.friend, -PX - 0.75, FLOOR, seatB, 1.25);
          st.y = lerp(FLOOR, SY, easeOut(q)) - Math.sin(q * Math.PI) * 0.9;
          return st;
        }
        sitSet(st, seatB, t);
        var a = t - ms(T.friend[1]);
        st.sy = 1 - 0.14 * Math.exp(-a / 90) * Math.cos(a * 0.03); st.sx = 2 - st.sy;
        st.yaw = 0.3; st.lx = 0.8; st.mouth = 1; st.eye = a > 200 && a < 420 ? 1 : 0;
        duetPose(st, t, 1, seatB);
        return st;
      }

      var raf = 0, killed = false, t0 = performance.now();
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280);
        cv.style.opacity = Math.min(clamp01(t / 200), gFade).toFixed(3);
        ctx.clearRect(0, 0, W, H);
        var i, j, q, e;

        // 1. stage + piano
        ctx.drawImage(back, 0, 0, W, H);
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < motes.length; i++) {
          var Mo = motes[i], my = ((Mo.y - t * 0.00004 * Mo.sp) % 1 + 1) % 1, mx = Mo.x * (0.3 + 0.7 * my) * (PX + 0.6) + Math.sin(t * 0.001 * Mo.sp + Mo.ph) * 0.08;
          ctx.fillStyle = 'rgba(255,240,210,' + (0.35 * (0.5 + 0.5 * Math.sin(t * 0.003 + Mo.ph))).toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(X(mx), lerp(0, Y(FLOOR), my), Mo.r * Math.max(0.8, unit), 0, TAU); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
        ctx.drawImage(pianoL, 0, 0, W, H);

        // 2. super: the heart of notes (behind the kittens' heads, in front of the lid)
        var swQ = isSuper ? seg(t, T.swirl) : 0, heartDone = isSuper ? clamp01((t - ms(T.swirl[1])) / 300) : 0;
        var finFlash = isSuper ? Math.max(0, 1 - Math.abs(t - ms(T.fin) - 80) / 260) : 0;
        if (heartDone > 0) {
          var beat = 0.5 + 0.5 * Math.sin((t - ms(T.swirl[1])) * 0.011);
          ctx.globalCompositeOperation = 'lighter';
          glowDot(glowOf(heartCol), X(HCX), Y(HCY + 2.5 * HKs), k * (1.0 + 0.08 * beat + 0.3 * finFlash), (0.4 + 0.12 * beat + 0.4 * finFlash) * heartDone);
          ctx.beginPath();
          for (i = 0; i < HEART.out.length; i++) {
            var ho = HEART.out[i], hx0 = X(HCX + ho[0] * HKs), hy0 = Y(HCY + ho[1] * HKs);
            if (i) ctx.lineTo(hx0, hy0); else ctx.moveTo(hx0, hy0);
          }
          ctx.closePath();
          ctx.fillStyle = hexA(heartCol, (0.22 + 0.1 * beat + 0.25 * finFlash) * heartDone); ctx.fill();
          ctx.lineJoin = 'round';
          ctx.strokeStyle = hexA(heartCol, 0.55 * heartDone); ctx.lineWidth = Math.max(4, 0.08 * k); ctx.stroke();
          ctx.strokeStyle = hexA('#FFF0F7', 0.9 * heartDone); ctx.lineWidth = Math.max(1.5, 0.02 * k); ctx.stroke();
          ctx.globalCompositeOperation = 'source-over';
        }

        // 3. keys
        drawKeys(t);

        // 4. chord burst glow + rings (behind the kittens)
        var bt = t - tLand;
        if (bt > 0 && bt < 900) {
          var bq = bt / 900, bxp = X(bcx), byp = Y(-0.45);
          ctx.globalCompositeOperation = 'lighter';
          glowDot(spr, bxp, byp, k * (0.3 + 1.0 * easeOut(bq * 1.6)), 0.6 * Math.pow(1 - bq, 2));
          for (j = 0; j < 2; j++) {
            var rq = clamp01(bq * 1.5 - j * 0.15);
            if (rq <= 0 || rq >= 1) continue;
            ctx.strokeStyle = hexA(j ? accent : '#FFF6E0', 0.8 * Math.pow(1 - rq, 1.3)); ctx.lineWidth = Math.max(1.5, 0.03 * k * (1 - rq));
            ctx.beginPath(); ctx.ellipse(bxp, byp, k * (0.3 + 1.2 * easeOut(rq)), k * (0.12 + 0.45 * easeOut(rq)), 0, 0, TAU); ctx.stroke();
          }
          ctx.globalCompositeOperation = 'source-over';
        }

        // 5. notes floating up from the keys (behind the kittens, trailing behind her)
        for (i = 0; i < notes.length; i++) {
          var N = notes[i], u = (t - N.t0) / N.life;
          if (u <= 0 || u >= 1) continue;
          var nxp = N.x + Math.sin(u * 5 + N.ph) * 0.1 * u - N.dir * 0.3 * easeOut(u), nyp = N.y - N.rise * easeOut(u);
          var na = Math.min(1, u * 9) * (1 - smooth((u - 0.55) / 0.45)) * topFade(Y(nyp - 0.35 * N.sc));
          drawNote(nxp, nyp, N.sc * (0.55 + 0.45 * easeOutBack(Math.min(1, u * 4))), N.type, N.col, N.rot + Math.sin(u * 6 + N.ph) * 0.15, na);
        }
        // the chord's notes (super: they swirl into the heart)
        for (i = 0; i < bnotes.length; i++) {
          var Bn = bnotes[i], be = (t - Bn.t0) / 1000;
          if (be <= 0) continue;
          var dd = 0.3 + Bn.sp * (1 - Math.exp(-3.5 * be)) / 3.5 * 3.4;
          var fx = Bn.x + Math.cos(Bn.a) * dd * (Math.cos(Bn.a) > 0 ? roomR : roomL) + Math.sin(be * 3 + Bn.ph) * 0.06, fy = Bn.y + Math.sin(Bn.a) * dd * 0.85 - be * 0.12;
          var ba2, bsc = 0.9 * (0.5 + 0.5 * easeOutBack(Math.min(1, be * 4))), brot = Bn.rot + Math.sin(be * 4 + Bn.ph) * 0.2;
          if (isSuper && Bn.hp >= 0) {
            var w = easeInOut(clamp01((t - ms(T.swirl[0]) - (Bn.hp % 8) * 25) / (ms(T.swirl[1]) - ms(T.swirl[0]) - 200)));
            var hp = HEART.pts[Bn.hp], tx = HCX + hp[0] * HKs, ty = HCY + hp[1] * HKs;
            var lx0 = lerp(fx, tx, w), ly0 = lerp(fy, ty, w), ang = 2.6 * w * (1 - w), cx0 = HCX, cy0 = HCY + 2.5 * HKs;
            var ddx = lx0 - cx0, ddy = ly0 - cy0;
            fx = cx0 + ddx * Math.cos(ang) - ddy * Math.sin(ang); fy = cy0 + ddx * Math.sin(ang) + ddy * Math.cos(ang);
            brot = lerp(brot, 0, w); bsc *= 1 - 0.12 * w;
            if (heartDone > 0) bsc *= 1 + 0.1 * Math.sin((t - ms(T.swirl[1])) * 0.011) + 0.2 * finFlash;
            ba2 = Math.min(1, be * 8) * gFade;
          } else {
            ba2 = Math.min(1, be * 8) * (1 - smooth((be - 0.7) / 0.6));
          }
          drawNote(fx, fy, bsc, Bn.type, Bn.col, brot, ba2 * topFade(Y(fy - 0.33 * bsc)));
        }

        // 6. kittens
        var sa = poseA(t), sb = poseB(t);
        drawKitten(sb, KIT_B, bowB);
        drawKitten(sa, KIT_A, bowA);
        // a proud sparkle by her face
        var pa = t - tLand - 380;
        if (pa > 0 && pa < 520) {
          ctx.globalCompositeOperation = 'lighter';
          var ps = Math.sin(pa / 520 * Math.PI), sx0 = X(sa.x + 0.36 * KS), sy0 = Y(SY - 1.02 * KS);
          glowDot(spr, sx0, sy0, 0.16 * k * ps, 0.8 * ps);
          ctx.fillStyle = hexA('#FFFFFF', ps); sparkPath(ctx, sx0, sy0, 0.08 * k * ps); ctx.fill();
          ctx.globalCompositeOperation = 'source-over';
        }
        // burst sparks
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < sparks.length; i++) {
          var S = sparks[i], se = (t - S.t0) / 1000;
          if (se <= 0 || se > 0.9) continue;
          var sd = 0.25 + S.sp * (1 - Math.exp(-4 * se)) / 4 * 3.2;
          var spx = X(S.x + Math.cos(S.a) * sd * (Math.cos(S.a) > 0 ? roomR : roomL)), spy = Y(S.y + Math.sin(S.a) * sd + se * se * 0.5);
          var sal = (1 - se / 0.9) * topFade(spy);
          ctx.fillStyle = hexA(S.col, sal); sparkPath(ctx, spx, spy, S.r * k * (1 - se * 0.5)); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';

        // 7. praise + points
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
        back.width = back.height = 0; pianoL.width = pianoL.height = 0;
        glows = {}; spr = null;
      };
    }
  });
})();
