/* success-magic-hat.js — מסך הצלחה: כּוֹבַע קֶסֶם 🎩
   מופע קסמים קטן על במה: וילונות קטיפה כבדים בצדדים (קפלים רכים, חבל זהב עם
   ציצית, וילון עליון מסולסל עם פרנזים) ונורות במה זוהרות בקדמת הבמה. זרקור חם
   מאיר שולחן עגול עם מפה מנוקדת בכוכבי זהב, ועליו כובע צילינדר שחור ומבריק
   (הפוך — הפתח למעלה) עם סרט בצבע הסקין. שרביט קסמים מסתחרר פנימה ומקיש על
   הכובע שלוש פעמים — בכל הקשה פוף של ענני נצנצים — הכובע מתנדנד ומתמלא באור,
   השרביט צולל פנימה ושולף שרשרת צעיפי משי צבעוניים קשורים זה לזה בקשת גדולה,
   ואז... אוזניים מציצות — והופ! ארנבונת לבנה ופלומתית (אוזניים ורודות מבפנים,
   אחת מקופלת, עיניים גדולות ונוצצות, סומק ושיני ארנב) קופצת מהכובע עם פרח ביד
   ומנופפת, וכוכבים עפים סביבה.
   בסופר: הארנבונת צוללת חזרה לכובע ושולפת זר פרחים גדול (מטר עלי כותרת), יונים
   לבנות מתעופפות מהכובע, ארנבון תינוק מציץ לידה ומחזיק בשוליים, ומטר קונפטי
   יורד תחת זרקור צבעוני שסורק את הבמה.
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
  function easeIn(x) { x = clamp01(x); return x * x * x; }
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
  // cubic Bézier sampled densely, walked by arc length
  function mkCurve(p, n) {
    var xs = new Float64Array(n + 1), ys = new Float64Array(n + 1), cl = new Float64Array(n + 1);
    for (var i = 0; i <= n; i++) {
      var u = i / n, m = 1 - u;
      xs[i] = m * m * m * p[0] + 3 * m * m * u * p[2] + 3 * m * u * u * p[4] + u * u * u * p[6];
      ys[i] = m * m * m * p[1] + 3 * m * m * u * p[3] + 3 * m * u * u * p[5] + u * u * u * p[7];
      if (i) cl[i] = cl[i - 1] + Math.sqrt((xs[i] - xs[i - 1]) * (xs[i] - xs[i - 1]) + (ys[i] - ys[i - 1]) * (ys[i] - ys[i - 1]));
    }
    return { xs: xs, ys: ys, cl: cl, n: n, len: cl[n] };
  }
  function curveAt(c, d, out) {      // point + tangent angle at arc length d (clamped to the ends)
    var j, lo = 0, hi = c.n;
    if (d <= 0) j = 0; else if (d >= c.len) j = c.n - 1;
    else { while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (c.cl[mid] < d) lo = mid; else hi = mid; } j = lo; }
    var f = clamp01((d - c.cl[j]) / ((c.cl[j + 1] - c.cl[j]) || 1));
    out[0] = lerp(c.xs[j], c.xs[j + 1], f); out[1] = lerp(c.ys[j], c.ys[j + 1], f);
    out[2] = Math.atan2(c.ys[j + 1] - c.ys[j], c.xs[j + 1] - c.xs[j]);
    return out;
  }

  // ─── the hat, in "hat units" (1 = s px), origin = centre of the crown resting on the table, opening up ───
  var HH = 0.95, HB = 0.44, HT = 0.4, BRX = 0.68, BRY = 0.18, OPX = 0.42, OPY = 0.12;
  var LINK = 0.42;                               // scarf-chain link (hat units)
  var BS = 1.12;                                 // bunny units per hat unit (a big bunny from a small hat)

  window.SUCCESS.styles.push({
    name: 'magic-hat',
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

      var velvet = mixHex('#A8143F', primary, 0.16), velvetDk = mixHex(velvet, '#14020A', 0.62), velvetLt = mixHex(velvet, '#FFA6C0', 0.42);
      var gold = mixHex('#FFC846', accent, 0.3), goldDk = mixHex(gold, '#4A2A06', 0.55), goldLt = mixHex(gold, '#FFFFFF', 0.55);
      var cloth = mixHex('#2E1C70', primary, 0.3), clothDk = mixHex(cloth, '#05020F', 0.55), clothLt = mixHex(cloth, glow, 0.32);
      var bandC = primary, bandDk = mixHex(primary, '#000000', 0.45), bandLt = mixHex(primary, '#FFFFFF', 0.5);
      var flowerC = mixHex('#FF6FA8', primary, 0.25), flowerLt = mixHex(flowerC, '#FFFFFF', 0.55);
      var irisC = mixHex('#4B2C6E', glow, 0.22);
      var SCARF = ['#FF4F86', '#FF9A3C', '#FFD83A', '#5FD36A', glow, '#5C7CFF', primary, '#FF7BD5'];
      var OUTL = '#9C8DC8', FACE = '#2A1838';

      // ─── timeline (fractions of dur) ───
      var T = isSuper
        ? { wIn: [0, 0.075], taps: [0.09, 0.13, 0.17], dive: [0.205, 0.24], pull: [0.24, 0.33], settle: 0.33,
            peek: 0.305, pop: 0.35, txt: 0.3, wave: [0.39, 0.46], blink: [0.44, 0.93], happy: [0.35, 0.42],
            dip: [0.465, 0.5], pop2: 0.505, doves: [0.545, 0.585], baby: [0.6, 0.68], bBlink: 0.82, show: 0.66 }
        : { wIn: [0, 0.12], taps: [0.14, 0.205, 0.27], dive: [0.33, 0.36], pull: [0.36, 0.49], settle: 0.49,
            peek: 0.455, pop: 0.53, txt: 0.42, wave: [0.6, 0.9], blink: [0.81], happy: [0.53, 0.66] };
      function ms(f) { return f * dur; }
      function prog(t, r) { return clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)); }

      // ─── canvas, DPR-aware, re-fitted on resize ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var back = document.createElement('canvas'), front = document.createElement('canvas');
      var cone = document.createElement('canvas'), cone2 = isSuper ? document.createElement('canvas') : null;
      var W = 0, H = 0, DPR = 1, unit = 1, s = 100;
      var L = {}, PULL = null, HANG = null, NK = 12;

      function hangCurve(k) {
        return mkCurve([L.ox, L.oy, L.ox + 0.4 * s, L.oy - 0.45 * s + k * 0.25 * s, L.rx - 0.3 * s, L.ry + k * s, L.rx, L.ry], 60);
      }
      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        var top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        L.top = top;
        L.vh = Math.max(0, Math.min(H * 0.06, H * 0.13 - tf * 0.62 - 10, 50));     // valance stays above the praise
        var ABOVE = 2.3, BELOW = HH + 1.0 + 0.28;
        s = Math.min((H - top) / (ABOVE + BELOW), W * (W > H ? 0.19 : 0.25), H * 0.2);
        var extra = Math.max(0, H - top - (ABOVE + BELOW) * s);
        L.ox = W / 2;
        L.oy = top + ABOVE * s + extra * 0.42;          // centre of the hat's opening
        L.tableY = L.oy + HH * s;
        L.footY = L.tableY + 1.0 * s;
        L.floorY = L.footY - 0.62 * s;
        L.cw = W * (W > H ? 0.125 : 0.115);
        L.tieY = Math.max(top + 0.6 * s, Math.min(L.floorY - 0.5 * s, H * 0.58));
        L.lip = Math.max(10, 0.15 * s);
        L.cx = L.ox + 0.41 * s; L.cy = L.tableY - 0.79 * s;          // the wand taps the band, right side
        L.rx = L.ox + Math.min(1.75 * s, W / 2 - L.cw * 0.45 - 0.72 * s);
        L.ry = L.oy - 0.78 * s;
        L.srcY = top - 0.6 * s;
        PULL = mkCurve([L.ox, L.oy, L.ox - 0.2 * s, L.oy - 1.62 * s, Math.min(L.rx + 0.5 * s, W - 0.75 * s), L.oy - 1.62 * s, L.rx, L.ry], 90);
        // the hanging garland is ~85% as long as the pull trail (so the scarves bunch softly)
        var lo = 0, hi = 2.5, want = PULL.len * 0.85;
        for (var it = 0; it < 18; it++) { var k = (lo + hi) / 2; if (hangCurve(k).len < want) lo = k; else hi = k; }
        HANG = hangCurve((lo + hi) / 2);
        NK = Math.min(38, Math.ceil(PULL.len / (LINK * s)) + 2);
      }

      // ─── static layers ───
      function buildLayers() {
        back.width = front.width = cv.width; back.height = front.height = cv.height;
        var b = back.getContext('2d'), f = front.getContext('2d'), i, j, x, y;
        b.setTransform(DPR, 0, 0, DPR, 0, 0); f.setTransform(DPR, 0, 0, DPR, 0, 0);
        var ox = L.ox;

        // the spotlight cone sprites (warm; super: a coloured one that sweeps)
        function mkCone(c, col, amax, soft) {
          var cwid = 3.9 * s, chg = Math.max(10, L.footY - L.srcY), cmx = cwid / 2;
          c.width = Math.max(1, Math.ceil(cwid * DPR)); c.height = Math.max(1, Math.ceil(chg * DPR));
          var g = c.getContext('2d'); g.setTransform(DPR, 0, 0, DPR, 0, 0);
          g.globalCompositeOperation = 'lighter';
          for (var q = 0; q < 6; q++) {
            var wB = 0.95 * s + q * 0.17 * s, wT = 0.06 * s + q * 0.02 * s, a = amax / 6;
            var gg = g.createLinearGradient(0, 0, 0, chg);
            gg.addColorStop(0, hexA(col, 0)); gg.addColorStop(0.2, hexA(col, 0)); gg.addColorStop(0.6, hexA(col, a * 0.55));
            if (soft) { gg.addColorStop(0.8, hexA(col, a)); gg.addColorStop(1, hexA(col, 0)); } else gg.addColorStop(1, hexA(col, a));
            g.fillStyle = gg;
            g.beginPath(); g.moveTo(cmx - wT, 0); g.lineTo(cmx + wT, 0); g.lineTo(cmx + wB, chg); g.lineTo(cmx - wB, chg); g.closePath(); g.fill();
          }
          if (soft) {        // the pool of light where it lands
            g.save(); g.translate(cmx, chg * 0.93); g.scale(1.25 * s, 0.26 * s);
            var pg = g.createRadialGradient(0, 0, 0, 0, 0, 1);
            pg.addColorStop(0, hexA(col, amax * 0.9)); pg.addColorStop(1, hexA(col, 0));
            g.fillStyle = pg; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore();
          }
        }
        mkCone(cone, '#FFF0CC', 0.3, false);
        if (cone2) mkCone(cone2, mixHex(accent, '#FFFFFF', 0.25), 0.36, true);

        // back wall: a deep star-spangled backdrop that fades out well below the text
        var tmp = document.createElement('canvas'); tmp.width = back.width; tmp.height = back.height;
        var m = tmp.getContext('2d'); m.setTransform(DPR, 0, 0, DPR, 0, 0);
        var wall = mixHex('#1C1248', primary, 0.16);
        m.fillStyle = hexA(wall, 0.85); m.fillRect(0, 0, W, L.floorY + 2);
        var nf = Math.max(8, Math.round(W / (0.5 * s)));
        for (i = 0; i < nf; i++) {
          x = i / nf * W;
          var fg = m.createLinearGradient(x, 0, x + W / nf, 0);
          fg.addColorStop(0, 'rgba(0,0,0,.28)'); fg.addColorStop(0.45, hexA(mixHex(wall, '#FFFFFF', 0.35), 0.13)); fg.addColorStop(1, 'rgba(0,0,0,.28)');
          m.fillStyle = fg; m.fillRect(x, 0, W / nf + 1, L.floorY + 2);
        }
        var gs = 0.62 * s;
        for (y = L.top + 0.25 * s; y < L.floorY - 0.1 * s; y += gs) {
          for (x = ((Math.round(y / gs) % 2) * 0.5 * gs) + 0.2 * gs; x < W; x += gs) {
            var sx = x + rnd(-0.12, 0.12) * gs, sy = y + rnd(-0.12, 0.12) * gs;
            m.fillStyle = hexA(gold, rnd(0.35, 0.6));
            if ((Math.round(x / gs) + Math.round(y / gs)) % 3) { starPath(m, sx, sy, s * rnd(0.035, 0.055), rnd(-0.3, 0.3), 0.48, 0.15); m.fill(); }
            else { sparkPath(m, sx, sy, s * 0.045); m.fill(); }
          }
        }
        m.globalCompositeOperation = 'destination-in';
        var mg = m.createLinearGradient(0, L.top - 0.1 * s, 0, L.floorY);
        mg.addColorStop(0, 'rgba(0,0,0,0)'); mg.addColorStop(0.35, 'rgba(0,0,0,.55)'); mg.addColorStop(1, 'rgba(0,0,0,.9)');
        m.fillStyle = mg; m.fillRect(0, 0, W, H);
        b.drawImage(tmp, 0, 0, W, H);
        tmp.width = tmp.height = 0;

        // warm stage glow behind the table
        b.save(); b.globalCompositeOperation = 'lighter';
        b.translate(ox, L.tableY - 0.3 * s); b.scale(2.6 * s, 1.9 * s);
        var hg = b.createRadialGradient(0, 0, 0, 0, 0, 1);
        hg.addColorStop(0, hexA(accent, 0.16)); hg.addColorStop(0.5, hexA(primary, 0.08)); hg.addColorStop(1, hexA(primary, 0));
        b.fillStyle = hg; b.beginPath(); b.arc(0, 0, 1, 0, TAU); b.fill();
        b.restore();

        // stage floor: warm planks in perspective
        var fy = L.floorY;
        var flg = b.createLinearGradient(0, fy, 0, H);
        flg.addColorStop(0, '#26150C'); flg.addColorStop(0.3, '#43281A'); flg.addColorStop(1, '#2B180D');
        b.fillStyle = flg; b.fillRect(0, fy, W, H - fy);
        var vy = fy - 3.4 * s;
        b.lineWidth = 1.1 * unit + 0.5; b.strokeStyle = 'rgba(0,0,0,.4)';
        for (i = -16; i <= 16; i++) {
          var bx0 = ox + i * 0.36 * s, kk = (H - fy) / (fy - vy);
          b.beginPath(); b.moveTo(bx0, fy); b.lineTo(bx0 + (bx0 - ox) * kk, H); b.stroke();
        }
        b.strokeStyle = 'rgba(255,200,150,.06)';
        for (i = -16; i <= 16; i++) {
          var bx1 = ox + (i + 0.08) * 0.36 * s, k2 = (H - fy) / (fy - vy);
          b.beginPath(); b.moveTo(bx1, fy); b.lineTo(bx1 + (bx1 - ox) * k2, H); b.stroke();
        }
        b.strokeStyle = 'rgba(0,0,0,.28)';
        for (i = 1; i < 6; i++) {
          var jy = fy + (H - fy) * Math.pow(i / 6, 1.6);
          b.beginPath(); b.moveTo(0, jy); b.lineTo(W, jy); b.stroke();
        }
        b.fillStyle = 'rgba(0,0,0,.45)'; b.fillRect(0, fy - 0.035 * s, W, 0.035 * s);
        b.fillStyle = 'rgba(255,214,160,.22)'; b.fillRect(0, fy, W, 1.2 * unit + 0.6);
        // spotlight pool on the floor + the cone
        b.save(); b.globalCompositeOperation = 'lighter';
        b.translate(ox, L.footY - 0.05 * s); b.scale(1.75 * s, 0.36 * s);
        var pg = b.createRadialGradient(0, 0, 0, 0, 0, 1);
        pg.addColorStop(0, 'rgba(255,226,170,.34)'); pg.addColorStop(0.6, 'rgba(255,214,150,.12)'); pg.addColorStop(1, 'rgba(255,214,150,0)');
        b.fillStyle = pg; b.beginPath(); b.arc(0, 0, 1, 0, TAU); b.fill();
        b.restore();
        b.drawImage(cone, ox - 1.95 * s, L.srcY, 3.9 * s, Math.max(10, L.footY - L.srcY));
        drawTable(b);

        // ── front layer: curtains, valance, footlights ──
        drawCurtain(f);
        f.save(); f.translate(W, 0); f.scale(-1, 1); drawCurtain(f); f.restore();
        drawValance(f);
        drawFootlights(f);
      }

      function drawTable(c) {
        var tx = L.ox, ty = L.tableY, rx = 1.0 * s, ry = 0.21 * s, fy = L.footY, hx = 1.1 * s, i;
        var NS = 8, hemY = fy - 0.04 * s, hemRy = 0.1 * s;
        // shadow on the floor
        c.save(); c.translate(tx, fy + 0.02 * s); c.scale(1.4 * s, 0.2 * s);
        var sh = c.createRadialGradient(0, 0, 0, 0, 0, 1);
        sh.addColorStop(0, 'rgba(0,0,0,.6)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = sh; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore();
        function hemPt(k) { var a = Math.PI - k / NS * Math.PI; return [tx + Math.cos(a) * hx, hemY + Math.sin(a) * hemRy]; }
        function skirt() {
          c.beginPath(); c.moveTo(tx - rx, ty);
          c.bezierCurveTo(tx - rx * 1.01, ty + 0.35 * s, tx - hx, hemY - 0.35 * s, tx - hx, hemY);
          for (var k = 0; k < NS; k++) {
            var am = Math.PI - (k + 0.5) / NS * Math.PI, p1 = hemPt(k + 1);
            c.quadraticCurveTo(tx + Math.cos(am) * hx * 1.02, hemY + Math.sin(am) * hemRy + 0.1 * s, p1[0], p1[1]);
          }
          c.bezierCurveTo(tx + hx, hemY - 0.35 * s, tx + rx * 1.01, ty + 0.35 * s, tx + rx, ty);
          c.ellipse(tx, ty, rx, ry, 0, 0, Math.PI, false);
          c.closePath();
        }
        var sg = c.createLinearGradient(tx - hx, 0, tx + hx, 0);
        sg.addColorStop(0, clothDk); sg.addColorStop(0.28, cloth); sg.addColorStop(0.48, clothLt); sg.addColorStop(0.72, cloth); sg.addColorStop(1, clothDk);
        skirt(); c.fillStyle = sg; c.fill();
        c.save(); skirt(); c.clip();
        // folds: creases down to each pinch of the hem, soft light down each swag
        c.lineCap = 'round';
        for (i = 1; i < NS; i++) {
          var a = Math.PI - i / NS * Math.PI, hp = hemPt(i);
          c.strokeStyle = 'rgba(0,0,0,.32)'; c.lineWidth = 0.05 * s;
          c.beginPath(); c.moveTo(tx + Math.cos(a) * rx, ty + Math.sin(a) * ry);
          c.quadraticCurveTo(tx + Math.cos(a) * (rx + hx) / 2, (ty + hemY) / 2 + 0.1 * s, hp[0], hp[1]); c.stroke();
        }
        for (i = 0; i < NS; i++) {
          var am2 = Math.PI - (i + 0.5) / NS * Math.PI;
          c.strokeStyle = hexA(clothLt, 0.35); c.lineWidth = 0.06 * s;
          c.beginPath(); c.moveTo(tx + Math.cos(am2) * rx, ty + Math.sin(am2) * ry + 0.05 * s);
          c.lineTo(tx + Math.cos(am2) * hx * 1.01, hemY + Math.sin(am2) * hemRy + 0.02 * s); c.stroke();
        }
        var vg = c.createLinearGradient(0, ty, 0, fy);
        vg.addColorStop(0, 'rgba(255,230,190,.12)'); vg.addColorStop(0.5, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.35)');
        c.fillStyle = vg; c.fillRect(tx - hx - 2, ty - ry, hx * 2 + 4, fy - ty + ry + 0.2 * s);
        // little gold stars printed on the cloth
        for (i = 0; i < NS; i++) {
          var a3 = Math.PI - (i + 0.5) / NS * Math.PI, sx = tx + Math.cos(a3) * hx * 0.93, sy = ty + 0.42 * s + Math.sin(a3) * 0.1 * s + (i % 2) * 0.2 * s;
          c.fillStyle = hexA(gold, 0.85 - Math.abs(Math.cos(a3)) * 0.3);
          starPath(c, sx, sy, 0.065 * s * (0.6 + 0.4 * Math.sin(a3)), 0.2 * (i % 2 ? 1 : -1), 0.48, 0.18); c.fill();
        }
        c.restore();
        // gold hem trim + tassels at the pinches
        c.lineJoin = 'round';
        c.strokeStyle = goldDk; c.lineWidth = 0.05 * s; c.beginPath();
        var p0 = hemPt(0); c.moveTo(p0[0], p0[1]);
        for (i = 0; i < NS; i++) {
          var am3 = Math.PI - (i + 0.5) / NS * Math.PI, p2 = hemPt(i + 1);
          c.quadraticCurveTo(tx + Math.cos(am3) * hx * 1.02, hemY + Math.sin(am3) * hemRy + 0.1 * s, p2[0], p2[1]);
        }
        c.stroke(); c.strokeStyle = gold; c.lineWidth = 0.025 * s; c.stroke();
        for (i = 1; i < NS; i++) {
          var tp = hemPt(i);
          c.fillStyle = goldDk; c.beginPath(); c.arc(tp[0], tp[1] + 0.02 * s, 0.04 * s, 0, TAU); c.fill();
          c.fillStyle = gold; c.beginPath(); c.moveTo(tp[0] - 0.035 * s, tp[1] + 0.04 * s); c.lineTo(tp[0] + 0.035 * s, tp[1] + 0.04 * s);
          c.lineTo(tp[0] + 0.02 * s, tp[1] + 0.15 * s); c.lineTo(tp[0] - 0.02 * s, tp[1] + 0.15 * s); c.closePath(); c.fill();
          c.fillStyle = goldLt; c.beginPath(); c.arc(tp[0] - 0.012 * s, tp[1] + 0.012 * s, 0.014 * s, 0, TAU); c.fill();
        }
        // table top (lit by the spotlight) with a gold rim
        var tg = c.createRadialGradient(tx - 0.15 * s, ty - 0.04 * s, 0.05 * s, tx, ty, rx);
        tg.addColorStop(0, mixHex(clothLt, '#FFE9C8', 0.35)); tg.addColorStop(0.7, clothLt); tg.addColorStop(1, cloth);
        c.save(); c.translate(tx, ty); c.scale(1, ry / rx);
        c.fillStyle = tg; c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill();
        c.restore();
        c.strokeStyle = goldDk; c.lineWidth = 0.055 * s; c.beginPath(); c.ellipse(tx, ty, rx, ry, 0, 0, TAU); c.stroke();
        c.strokeStyle = gold; c.lineWidth = 0.028 * s; c.stroke();
        c.strokeStyle = hexA(goldLt, 0.8); c.lineWidth = 0.012 * s; c.beginPath(); c.ellipse(tx, ty, rx, ry, 0, Math.PI * 0.55, Math.PI * 0.85); c.stroke();
      }

      function curtainIn(y) {     // inner edge of the left curtain
        var cw = L.cw, ct = cw * 0.42, cb = cw * 0.95, yT = L.tieY;
        if (y <= yT) return ct + (cw - ct) * Math.pow(Math.cos(clamp01(y / yT) * Math.PI / 2), 0.8);
        return ct + (cb - ct) * Math.pow(Math.sin(clamp01((y - yT) / (H - yT)) * Math.PI / 2), 0.75);
      }
      function drawCurtain(c) {
        var NY = 48, i, k, y, x0 = -0.03 * W;
        function shape() {
          c.beginPath(); c.moveTo(x0, -2);
          for (i = 0; i <= NY; i++) { y = i / NY * (H + 4) - 2; c.lineTo(curtainIn(y), y); }
          c.lineTo(x0, H + 2); c.closePath();
        }
        function band(u0, u1, col) {
          c.beginPath();
          for (i = 0; i <= NY; i++) { y = i / NY * (H + 4) - 2; var xi = x0 + (curtainIn(y) - x0) * u0; if (i) c.lineTo(xi, y); else c.moveTo(xi, y); }
          for (i = NY; i >= 0; i--) { y = i / NY * (H + 4) - 2; c.lineTo(x0 + (curtainIn(y) - x0) * u1, y); }
          c.closePath(); c.fillStyle = col; c.fill();
        }
        var cg = c.createLinearGradient(0, 0, 0, H);
        cg.addColorStop(0, velvetDk); cg.addColorStop(0.25, velvet); cg.addColorStop(0.8, velvet); cg.addColorStop(1, velvetDk);
        shape(); c.fillStyle = cg; c.fill();
        c.save(); shape(); c.clip();
        var NF = 5;
        for (k = 0; k < NF; k++) {
          band((k + 0.18) / NF, (k + 0.7) / NF, hexA(velvetLt, 0.15));
          band((k + 0.3) / NF, (k + 0.52) / NF, hexA(velvetLt, 0.2));
          band((k - 0.12) / NF, (k + 0.08) / NF, 'rgba(12,0,6,.34)');
        }
        var og = c.createLinearGradient(x0, 0, L.cw, 0);
        og.addColorStop(0, 'rgba(0,0,0,.5)'); og.addColorStop(0.7, 'rgba(0,0,0,0)');
        c.fillStyle = og; c.fillRect(x0, 0, L.cw - x0, H);
        var vg = c.createLinearGradient(0, 0, 0, H);
        vg.addColorStop(0, 'rgba(0,0,0,.35)'); vg.addColorStop(0.3, 'rgba(0,0,0,0)'); vg.addColorStop(0.85, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.3)');
        c.fillStyle = vg; c.fillRect(x0, 0, L.cw - x0 + 2, H);
        c.restore();
        // rim light on the inner edge (the stage side)
        c.beginPath();
        for (i = 0; i <= NY; i++) { y = i / NY * (H + 4) - 2; if (i) c.lineTo(curtainIn(y) - 1, y); else c.moveTo(curtainIn(y) - 1, y); }
        c.strokeStyle = hexA(velvetLt, 0.6); c.lineWidth = 2.2 * unit + 1; c.lineJoin = 'round'; c.stroke();
        c.strokeStyle = hexA(gold, 0.5); c.lineWidth = 1 * unit + 0.4; c.stroke();
        // gold tie-back rope with a tassel
        var ty = L.tieY, tz = Math.min(W, H) * 0.024, ct = curtainIn(ty), lc = 'round';
        c.lineCap = lc;
        c.strokeStyle = goldDk; c.lineWidth = tz * 1.25;
        c.beginPath(); c.moveTo(x0, ty - tz * 0.3); c.quadraticCurveTo(ct * 0.5, ty + tz * 0.7, ct + tz * 0.35, ty); c.stroke();
        c.strokeStyle = gold; c.lineWidth = tz * 0.9; c.stroke();
        c.strokeStyle = hexA(goldDk, 0.8); c.lineWidth = Math.max(1, tz * 0.16);
        for (i = 0; i < 9; i++) {
          var u = i / 9, rx0 = lerp(x0, ct + tz * 0.35, u), ry0 = ty - tz * 0.3 * (1 - u) + tz * 0.7 * 2 * u * (1 - u) * 1.0;
          c.beginPath(); c.moveTo(rx0 - tz * 0.2, ry0 - tz * 0.38); c.lineTo(rx0 + tz * 0.2, ry0 + tz * 0.38); c.stroke();
        }
        var kx = ct + tz * 0.35, ky = ty + tz * 0.15;
        c.fillStyle = goldDk; c.beginPath(); c.arc(kx, ky, tz * 0.75, 0, TAU); c.fill();
        c.fillStyle = gold; c.beginPath(); c.arc(kx, ky, tz * 0.6, 0, TAU); c.fill();
        c.fillStyle = goldLt; c.beginPath(); c.arc(kx - tz * 0.2, ky - tz * 0.22, tz * 0.2, 0, TAU); c.fill();
        c.fillStyle = gold; c.beginPath(); c.moveTo(kx - tz * 0.35, ky + tz * 0.6); c.lineTo(kx + tz * 0.35, ky + tz * 0.6);
        c.lineTo(kx + tz * 0.75, ky + tz * 3.2); c.quadraticCurveTo(kx, ky + tz * 3.5, kx - tz * 0.75, ky + tz * 3.2); c.closePath(); c.fill();
        c.strokeStyle = goldDk; c.lineWidth = Math.max(1, tz * 0.12);
        for (i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(kx + i * tz * 0.08, ky + tz * 1.0); c.lineTo(kx + i * tz * 0.2, ky + tz * 3.2); c.stroke(); }
        c.fillStyle = goldDk; c.fillRect(kx - tz * 0.45, ky + tz * 0.75, tz * 0.9, tz * 0.3);
      }
      function drawValance(c) {
        var vh = L.vh;
        if (vh < 16) return;
        var n = Math.max(3, Math.round(W / 220)), sw = W / n, i, k;
        var vg = c.createLinearGradient(0, 0, 0, vh);
        vg.addColorStop(0, velvetDk); vg.addColorStop(0.6, velvet); vg.addColorStop(1, mixHex(velvet, velvetLt, 0.3));
        for (i = 0; i < n; i++) {
          var x0 = i * sw, x1 = x0 + sw, xm = x0 + sw / 2;
          c.beginPath(); c.moveTo(x0 - 1, -2); c.lineTo(x1 + 1, -2); c.lineTo(x1 + 1, vh * 0.45);
          c.quadraticCurveTo(xm, vh * 1.13, x0 - 1, vh * 0.45); c.closePath();
          c.fillStyle = vg; c.fill();
          c.save(); c.clip();
          for (k = 0; k < 3; k++) {
            c.strokeStyle = k % 2 ? hexA(velvetLt, 0.28) : 'rgba(10,0,5,.35)'; c.lineWidth = vh * 0.07;
            c.beginPath(); c.moveTo(x0, vh * (0.08 + k * 0.12)); c.quadraticCurveTo(xm, vh * (0.5 + k * 0.17), x1, vh * (0.08 + k * 0.12)); c.stroke();
          }
          c.restore();
          // gold trim + fringe along the scallop
          c.strokeStyle = gold; c.lineWidth = Math.max(1.5, vh * 0.06);
          c.beginPath(); c.moveTo(x1, vh * 0.45); c.quadraticCurveTo(xm, vh * 1.13, x0, vh * 0.45); c.stroke();
          c.strokeStyle = hexA(gold, 0.85); c.lineWidth = Math.max(1, vh * 0.035);
          for (k = 1; k < 14; k++) {
            var u = k / 14, mu = 1 - u, fx = mu * mu * x1 + 2 * mu * u * xm + u * u * x0, fy = mu * mu * vh * 0.45 + 2 * mu * u * vh * 1.13 + u * u * vh * 0.45;
            c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx, fy + vh * 0.14); c.stroke();
          }
          // rosette at the joint
          if (i) {
            c.fillStyle = goldDk; c.beginPath(); c.arc(x0, vh * 0.42, vh * 0.16, 0, TAU); c.fill();
            c.fillStyle = gold; c.beginPath(); c.arc(x0, vh * 0.42, vh * 0.12, 0, TAU); c.fill();
            c.fillStyle = goldLt; c.beginPath(); c.arc(x0 - vh * 0.04, vh * 0.38, vh * 0.04, 0, TAU); c.fill();
          }
        }
      }
      function drawFootlights(c) {
        var lip = L.lip, y0 = H - lip, i;
        var lg = c.createLinearGradient(0, y0, 0, H);
        lg.addColorStop(0, '#3A2214'); lg.addColorStop(1, '#170B05');
        c.fillStyle = lg; c.fillRect(0, y0, W, lip);
        c.fillStyle = hexA(gold, 0.75); c.fillRect(0, y0, W, Math.max(1.5, lip * 0.1));
        var sp = Math.max(0.62 * s, 44), n = Math.ceil(W / sp), off = (W - (n - 1) * sp) / 2;
        for (i = 0; i < n; i++) {
          var x = off + i * sp, r = Math.min(lip * 0.9, 0.11 * s);
          c.save(); c.translate(x, y0 - r * 0.2); c.scale(2.4, 1.6);
          var gg = c.createRadialGradient(0, 0, 0, 0, 0, r * 2.2);
          gg.addColorStop(0, 'rgba(255,236,180,.38)'); gg.addColorStop(1, 'rgba(255,220,150,0)');
          c.fillStyle = gg; c.beginPath(); c.arc(0, 0, r * 2.2, 0, TAU); c.fill();
          c.restore();
          var bg = c.createRadialGradient(x, y0 - r * 0.15, 0, x, y0 - r * 0.15, r * 0.7);
          bg.addColorStop(0, '#FFFDF0'); bg.addColorStop(0.5, '#FFE08A'); bg.addColorStop(1, '#F0A53C');
          c.fillStyle = bg; c.beginPath(); c.arc(x, y0 - r * 0.1, r * 0.62, Math.PI, TAU); c.fill();
          c.fillStyle = '#26232E'; c.beginPath(); c.moveTo(x - r * 1.05, y0 + 1); c.quadraticCurveTo(x - r * 0.95, y0 - r * 0.55, x - r * 0.5, y0 - r * 0.6);
          c.lineTo(x - r * 0.5, y0 - r * 0.1); c.lineTo(x + r * 0.5, y0 - r * 0.1); c.lineTo(x + r * 0.5, y0 - r * 0.6);
          c.quadraticCurveTo(x + r * 0.95, y0 - r * 0.55, x + r * 1.05, y0 + 1); c.closePath(); c.fill();
          c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x - r * 0.85, y0 - r * 0.32, r * 0.18, r * 0.25);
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

      // glow sprites (off-DOM)
      function mkGlow(c0, c1, c2) {
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, c0); gr.addColorStop(0.22, c1); gr.addColorStop(0.55, c2); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
      }
      var sprWarm = mkGlow('rgba(255,255,240,1)', 'rgba(255,236,170,.75)', 'rgba(255,210,120,.2)');
      var sprMagic = mkGlow('rgba(255,255,255,1)', hexA(mixHex(glow, '#FFFFFF', 0.4), 0.75), hexA(glow, 0.22));
      var sprPink = mkGlow('rgba(255,250,252,1)', hexA(mixHex(primary, '#FFFFFF', 0.5), 0.75), hexA(primary, 0.22));

      // ─── particles (fractions / hat units — resize-safe) ───
      var i0, STARC = ['#FFE27A', '#FFFFFF', accent, '#FFD45E', glow];
      var pops = [];
      for (i0 = 0; i0 < 15; i0++) {
        var pa = -Math.PI / 2 + (i0 / 14 - 0.5) * 2.7 + rnd(-0.07, 0.07);
        pops.push({ a: pa, d: 1.15 + 0.55 * Math.abs(Math.sin(pa)) + rnd(-0.12, 0.12), r: rnd(0.065, 0.11), spin: rnd(3, 7) * (i0 % 2 ? 1 : -1),
                    tw: rnd(0, TAU), rate: rnd(3, 6), col: STARC[i0 % 5], dl: rnd(0, 120), dr: rnd(0.02, 0.05) });
      }
      var puffs = [];
      for (i0 = 0; i0 < 3; i0++) {
        var pf2 = { c: [], k: [] };
        for (var j0 = 0; j0 < 6; j0++) pf2.c.push({ a: j0 / 6 * TAU + rnd(-0.3, 0.3), d: rnd(0.16, 0.3), r: rnd(0.06, 0.1) });
        for (j0 = 0; j0 < 8; j0++) pf2.k.push({ a: j0 / 8 * TAU + rnd(-0.2, 0.2), d: rnd(0.28, 0.5), r: rnd(0.04, 0.07), col: STARC[j0 % 5], spin: rnd(-6, 6) });
        puffs.push(pf2);
      }
      var motes = [];
      for (i0 = 0; i0 < 26; i0++) motes.push({ u: rnd(-0.5, 0.5), v: Math.random(), sp: rnd(0.04, 0.1), ph: rnd(0, TAU), r: rnd(0.6, 1.5) });
      var twk = [];
      for (i0 = 0; i0 < 16; i0++) twk.push({ x: rnd(0.15, 0.85), y: Math.random(), ph: rnd(0, TAU), rate: rnd(2, 4.5), r: rnd(0.04, 0.07) });
      var petals = [], doves = [], confetti = [];
      if (isSuper) {
        for (i0 = 0; i0 < 20; i0++)
          petals.push({ a: -Math.PI / 2 + rnd(-1.5, 1.5), sp: rnd(0.7, 1.5), rot: rnd(0, TAU), vr: rnd(-6, 6), ph: rnd(0, TAU), size: rnd(0.05, 0.08),
                        col: [flowerC, '#FFB6D7', '#FFD9EA', '#FFFFFF', '#FF77AE', accent][i0 % 6] });
        [[-1, 1.42, 1.12], [1, 0.98, 1.68]].forEach(function (d, i) { doves.push({ dir: d[0], hx: d[1], hy: d[2], ph: rnd(0, TAU), at: T.doves[i] }); });
        for (i0 = 0; i0 < 80; i0++)
          confetti.push({ x: Math.random(), off: rnd(0, 1.6), v: rnd(0.55, 1.0), sw: rnd(0.02, 0.06), ph: rnd(0, TAU), rot: rnd(0, TAU), vr: rnd(-5, 5),
                          fl: rnd(4, 9), kind: i0 % 4, col: [primary, accent, glow, '#FF5C9A', '#FFE066', '#7BE38A', '#FFFFFF', '#FF9F4A'][i0 % 8] });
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

      // ─── helpers ───
      function glowDot(img, x, y, r, a) {
        if (a <= 0 || r <= 0) return;
        ctx.globalAlpha = a > 1 ? 1 : a;
        ctx.drawImage(img, x - r, y - r, r * 2, r * 2);
        ctx.globalAlpha = 1;
      }
      function circ(x, y, r) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); }
      function ell(x, y, rx, ry, rot) { ctx.moveTo(x + rx * Math.cos(rot), y + rx * Math.sin(rot)); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); }
      function line(x0, y0, x1, y1) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }

      // hat state (pure function of time: wobble angle, squash, magic light)
      var HS = { th: 0, sq: 0, magic: 0 }, HW = { th: 0, sq: 0, magic: 0 };
      function hatState(t, out) {
        var th = 0, sq = 0, mg = 0, i, q;
        for (i = 0; i < 3; i++) {
          q = (t - ms(T.taps[i])) / 1000;
          if (q > 0) { th += 0.04 * Math.exp(-9 * q) * Math.sin(TAU * 4 * q); sq += 0.06 * Math.exp(-10 * q) * Math.sin(TAU * 4 * q); mg += 0.32 * Math.exp(-2.5 * q); }
        }
        q = (t - ms(T.taps[2]) - 60) / 1000;
        if (q > 0) { th += 0.11 * Math.exp(-3.4 * q) * Math.sin(TAU * 3.2 * q); sq += 0.045 * Math.exp(-3.6 * q) * Math.sin(TAU * 6.4 * q); }
        var pops2 = isSuper ? [T.pop, T.pop2] : [T.pop];
        for (i = 0; i < pops2.length; i++) {
          q = (t - ms(pops2[i])) / 1000;
          if (q > 0) { sq += 0.1 * Math.exp(-6 * q) * Math.cos(TAU * 3 * q); th += 0.035 * Math.exp(-5 * q) * Math.sin(TAU * 2.5 * q); mg += 0.9 * Math.exp(-3 * q); }
        }
        if (t > ms(T.taps[2]) && t < ms(T.pop)) mg = Math.max(mg, 0.55 + 0.25 * Math.sin(t * 0.02));
        if (t > ms(T.pop)) mg += 0.22;
        out.th = th; out.sq = sq; out.magic = Math.min(1.2, mg);
        return out;
      }
      var OW = [0, 0];
      function openWorld(st, out) {      // the opening's centre in world px for a hat tilt + squash
        var h = HH * s * (1 - st.sq);
        out[0] = L.ox + Math.sin(st.th) * h; out[1] = L.tableY - Math.cos(st.th) * h;
        return out;
      }

      // ─── the wand (pure function of time) ───
      var WP = { x: 0, y: 0, a: 0, clip: false, mv: 0 }, P2 = [0, 0, 0], P3 = [0, 0, 0];
      function pullD(t) { var p = prog(t, T.pull); return PULL.len * (0.5 - 0.5 * Math.cos(Math.PI * p)); }
      function wandPose(t, o) {
        var tIn = ms(T.wIn[1]), td0 = ms(T.dive[0]), td1 = ms(T.dive[1]), tp0 = ms(T.pull[0]), tp1 = ms(T.pull[1]);
        var liftX = L.cx + 0.22 * s, liftY = L.cy - 0.27 * s, liftA = -0.6;
        o.clip = false;
        if (t < tIn) {
          var q = easeOut(t / tIn), m = 1 - q;
          var p0x = W + 0.9 * s, p0y = L.oy - 1.3 * s, p1x = L.ox - 1.1 * s, p1y = L.oy - 1.75 * s, p2x = L.ox - 0.6 * s, p2y = L.oy + 0.05 * s;
          o.x = m * m * m * p0x + 3 * m * m * q * p1x + 3 * m * q * q * p2x + q * q * q * liftX;
          o.y = m * m * m * p0y + 3 * m * m * q * p1y + 3 * m * q * q * p2y + q * q * q * liftY;
          o.a = liftA - (1 - q) * TAU;
          o.mv = 1;
        } else if (t < td0) {
          var kk = 0;
          for (var i = 0; i < 3; i++) {
            var dt = t - ms(T.taps[i]);
            if (dt > -75 && dt < 120) kk = Math.max(kk, dt < 0 ? 1 + dt / 75 : 1 - dt / 120);
          }
          kk = smooth(kk);
          var bob = Math.sin((t - tIn) * 0.008) * 0.025 * s;
          o.x = lerp(liftX, L.cx, kk); o.y = lerp(liftY + bob, L.cy, kk); o.a = lerp(liftA, -0.85, kk);
          o.mv = 0;
        } else if (t < tp0) {
          var dq = easeInOut((t - td0) / (td1 - td0));
          hatState(t, HW); openWorld(HW, OW);
          o.x = lerp(liftX, OW[0] + 0.02 * s, dq); o.y = lerp(liftY, OW[1] + 0.1 * s, dq) - Math.sin(dq * Math.PI) * 0.35 * s;
          o.a = lerp(liftA, -1.5, dq);
          o.clip = dq > 0.5; o.mv = 0.6;
        } else if (t < tp1) {
          var d = pullD(t), p = prog(t, T.pull);
          curveAt(PULL, d, P2);
          o.x = P2[0]; o.y = P2[1];
          var tg = Math.max(-1.8, Math.min(0.5, P2[2]));
          o.a = lerp(lerp(-1.5, tg, smooth(p * 3)), -0.72, smooth((p - 0.3) / 0.5));
          o.clip = d < 0.5 * s; o.mv = 1;
        } else {
          var tau = (t - tp1) / 1000;
          o.x = L.rx + Math.sin(tau * 2.6) * 0.03 * s;
          o.y = L.ry + Math.sin(tau * 3.4 + 0.5) * 0.04 * s;
          o.a = -0.72 + 0.45 * Math.exp(-4.5 * tau) * Math.sin(TAU * 1.4 * tau);
          o.mv = 0;
        }
        return o;
      }
      function drawWand(x, y, a, t, ga) {
        var len = 0.95 * s, th = Math.max(3, 0.062 * s);
        ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.lineCap = 'round';
        ctx.strokeStyle = hexA(mixHex(glow, '#FFFFFF', 0.4), 0.55); ctx.lineWidth = th + 3.5 * unit + 1.5; line(0, 0, len, 0);
        ctx.strokeStyle = '#000000'; ctx.lineWidth = th + 1.6 * unit + 0.8; line(0, 0, len, 0);
        ctx.strokeStyle = '#1C1826'; ctx.lineWidth = th; line(len * 0.15, 0, len * 0.86, 0);
        ctx.strokeStyle = '#F6F3FC'; line(0, 0, len * 0.15, 0); line(len * 0.86, 0, len, 0);
        ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = th * 0.22; line(len * 0.2, -th * 0.2, len * 0.8, -th * 0.2);
        ctx.restore();
        ctx.globalCompositeOperation = 'lighter';
        glowDot(sprWarm, x, y, (0.3 + 0.05 * Math.sin(t * 0.02)) * s, 0.85 * ga);
        ctx.fillStyle = 'rgba(255,255,235,' + (0.95 * ga).toFixed(3) + ')';
        ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.004);
        sparkPath(ctx, 0, 0, (0.13 + 0.03 * Math.sin(t * 0.017)) * s); ctx.fill();
        ctx.restore();
        ctx.globalCompositeOperation = 'source-over';
      }

      // ─── the hat ───
      function hatBody() {
        ctx.beginPath(); ctx.moveTo(-HT, -HH);
        ctx.bezierCurveTo(-HT - 0.005, -HH * 0.6, -HB + 0.01, -0.25, -HB, 0);
        ctx.ellipse(0, 0, HB, 0.1, 0, Math.PI, 0, true);
        ctx.bezierCurveTo(HB - 0.01, -0.25, HT + 0.005, -HH * 0.6, HT, -HH);
        ctx.closePath();
      }
      function drawHat(st, t) {
        ctx.save();
        ctx.translate(L.ox, L.tableY); ctx.rotate(st.th); ctx.scale(s * (1 + st.sq), s * (1 - st.sq));
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        // body: glossy black with a cool rim light
        var bg = ctx.createLinearGradient(-HB, 0, HB, 0);
        bg.addColorStop(0, '#06050A'); bg.addColorStop(0.15, '#2D2940'); bg.addColorStop(0.26, '#4D4866'); bg.addColorStop(0.36, '#1C1A28');
        bg.addColorStop(0.68, '#0E0D15'); bg.addColorStop(0.9, mixHex('#2A2638', glow, 0.35)); bg.addColorStop(1, '#08070C');
        hatBody(); ctx.fillStyle = bg; ctx.fill();
        ctx.save(); ctx.clip();
        var gl = ctx.createLinearGradient(0, -HH, 0, 0.1);
        gl.addColorStop(0, 'rgba(255,255,255,0)'); gl.addColorStop(0.35, 'rgba(255,255,255,.5)'); gl.addColorStop(0.8, 'rgba(255,255,255,.2)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = gl; ctx.beginPath(); ctx.moveTo(-0.27, -HH); ctx.lineTo(-0.215, -HH); ctx.lineTo(-0.255, 0.12); ctx.lineTo(-0.315, 0.12); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.beginPath(); ctx.moveTo(-0.17, -HH); ctx.lineTo(-0.15, -HH); ctx.lineTo(-0.17, 0.12); ctx.lineTo(-0.19, 0.12); ctx.closePath(); ctx.fill();
        // magic light from inside glints on the rim
        ctx.fillStyle = hexA(glow, 0.18 * st.magic); ctx.fillRect(-HB, -HH, 2 * HB, 0.25);
        ctx.restore();
        hatBody(); ctx.strokeStyle = hexA(mixHex(glow, '#FFFFFF', 0.3), 0.45); ctx.lineWidth = 0.02; ctx.stroke();
        // ribbon band (palette) with a little bow
        var yA = -HH + 0.19, yB = -HH + 0.38, wA = lerp(HT, HB, 0.19 / HH) + 0.004, wB = lerp(HT, HB, 0.38 / HH) + 0.004, bry = 0.085;
        ctx.beginPath(); ctx.moveTo(-wA, yA); ctx.ellipse(0, yA, wA, bry, 0, Math.PI, 0, true);
        ctx.lineTo(wB, yB); ctx.ellipse(0, yB, wB, bry, 0, 0, Math.PI, false); ctx.closePath();
        var bnd = ctx.createLinearGradient(-wB, 0, wB, 0);
        bnd.addColorStop(0, mixHex(bandDk, '#000000', 0.35)); bnd.addColorStop(0.22, bandLt); bnd.addColorStop(0.42, bandC); bnd.addColorStop(0.85, bandDk); bnd.addColorStop(1, mixHex(bandDk, '#000000', 0.45));
        ctx.fillStyle = bnd; ctx.fill();
        ctx.strokeStyle = hexA(bandDk, 0.8); ctx.lineWidth = 0.012; ctx.stroke();
        ctx.strokeStyle = hexA(bandLt, 0.7); ctx.lineWidth = 0.014;
        ctx.beginPath(); ctx.ellipse(0, yA + 0.035, wA, bry, 0, Math.PI * 0.55, Math.PI * 0.9); ctx.stroke();
        var bx = -0.29, by = (yA + yB) / 2 + 0.075;
        ctx.fillStyle = bandC; ctx.strokeStyle = bandDk; ctx.lineWidth = 0.014;
        ctx.beginPath(); ctx.ellipse(bx - 0.08, by - 0.01, 0.085, 0.05, 0.25, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(bx + 0.07, by - 0.02, 0.075, 0.045, -0.3, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = bandLt; ctx.beginPath(); ctx.ellipse(bx - 0.1, by - 0.025, 0.035, 0.015, 0.25, 0, TAU); ctx.fill();
        ctx.fillStyle = bandDk; ctx.beginPath(); ctx.ellipse(bx, by, 0.035, 0.04, 0, 0, TAU); ctx.fill();
        // brim: thickness, top face, gloss, opening
        ctx.fillStyle = '#020104'; ctx.beginPath(); ctx.ellipse(0, -HH + 0.045, BRX, BRY, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = hexA(mixHex(glow, '#FFFFFF', 0.4), 0.35); ctx.lineWidth = 0.016;
        ctx.beginPath(); ctx.ellipse(0, -HH + 0.045, BRX, BRY, 0, 0.1, Math.PI - 0.1); ctx.stroke();
        var brg = ctx.createLinearGradient(0, -HH - BRY, 0, -HH + BRY);
        brg.addColorStop(0, '#0C0B12'); brg.addColorStop(0.55, '#221F2E'); brg.addColorStop(1, '#46405C');
        ctx.fillStyle = brg; ctx.beginPath(); ctx.ellipse(0, -HH, BRX, BRY, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 0.022;
        ctx.beginPath(); ctx.ellipse(0, -HH + 0.004, BRX - 0.035, BRY - 0.03, 0, Math.PI * 0.56, Math.PI * 0.9); ctx.stroke();
        ctx.strokeStyle = hexA(glow, 0.5); ctx.lineWidth = 0.016;
        ctx.beginPath(); ctx.ellipse(0, -HH + 0.004, BRX - 0.035, BRY - 0.03, 0, Math.PI * 0.1, Math.PI * 0.32); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,240,210,.28)'; ctx.lineWidth = 0.014;
        ctx.beginPath(); ctx.ellipse(0, -HH, BRX - 0.01, BRY - 0.008, 0, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
        var og = ctx.createLinearGradient(0, -HH - OPY, 0, -HH + OPY);
        og.addColorStop(0, '#3C3552'); og.addColorStop(0.3, '#15111F'); og.addColorStop(1, '#010002');
        ctx.fillStyle = og; ctx.beginPath(); ctx.ellipse(0, -HH, OPX, OPY, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 0.012;
        ctx.beginPath(); ctx.ellipse(0, -HH, OPX, OPY, 0, Math.PI * 0.08, Math.PI * 0.92); ctx.stroke();
        ctx.restore();
      }
      function hatMagic(st, t) {      // light welling up from the opening (additive)
        if (st.magic <= 0.02) return;
        openWorld(st, OW);
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        ctx.translate(OW[0], OW[1]); ctx.rotate(st.th);
        var mg = Math.min(1, st.magic);
        var cg = ctx.createLinearGradient(0, 0, 0, -1.25 * s);
        cg.addColorStop(0, hexA(mixHex(glow, '#FFFFFF', 0.35), 0.34 * mg)); cg.addColorStop(1, hexA(glow, 0));
        ctx.fillStyle = cg;
        ctx.beginPath(); ctx.moveTo(-OPX * s, 0); ctx.lineTo(OPX * s, 0); ctx.lineTo(0.62 * s, -1.25 * s); ctx.lineTo(-0.62 * s, -1.25 * s); ctx.closePath(); ctx.fill();
        ctx.scale(1, 0.32);
        glowDot(sprMagic, 0, 0, 0.75 * s * (0.8 + 0.2 * Math.sin(t * 0.013)), 0.75 * mg);
        ctx.restore();
      }

      // ─── scarves: knotted silk squares hanging corner to corner ───
      var KX = new Float64Array(40), KY = new Float64Array(40);
      function chain(t, tipX, tipY, open) {
        var tp0 = ms(T.pull[0]), tp1 = ms(T.pull[1]);
        if (t < tp0) return 0;
        var sH = pullD(t), tau = (t - tp1) / 1000, settle = 0;
        if (tau > 0) settle = 1 - Math.exp(-4.2 * tau) * Math.cos(TAU * 1.15 * tau);
        var n = 0, k, ls = LINK * s;
        for (k = 0; k < NK; k++) {
          var sk = sH - k * ls, x, y;
          if (sk <= 0) { x = open[0]; y = open[1] + 0.06 * s; }
          else {
            curveAt(PULL, sk, P2); x = P2[0]; y = P2[1];
            if (settle !== 0) {
              var f = sk / PULL.len;
              curveAt(HANG, f * HANG.len, P3);
              var sway = Math.sin(t * 0.0042 + k * 0.7) * 0.035 * s * Math.sin(Math.PI * f) * clamp01(tau * 2);
              x = lerp(x, P3[0] + (tipX - L.rx) * f, settle); y = lerp(y, P3[1] + sway + (tipY - L.ry) * f, settle);
            }
          }
          if (k === 0) { x = tipX; y = tipY; }
          KX[k] = x; KY[k] = y; n++;
          if (sk <= 0) break;
        }
        return n;
      }
      function drawScarves(n, t) {
        var k;
        for (k = n - 2; k >= 0; k--) {
          var ax = KX[k], ay = KY[k], bx = KX[k + 1], by = KY[k + 1];
          var dx = bx - ax, dy = by - ay, dl = Math.sqrt(dx * dx + dy * dy);
          if (dl < 1) continue;
          var ux = dx / dl, uy = dy / dl, px = -uy, py = ux, mx = (ax + bx) / 2, my = (ay + by) / 2;
          var f1 = Math.sin(t * 0.012 + k * 1.9), f2 = Math.sin(t * 0.0105 + k * 2.7 + 1);
          var sz = Math.min(1, dl / (LINK * s) * 1.2);
          var w1 = 0.23 * s * (1 + 0.15 * f1) * sz, w2 = 0.23 * s * (1 + 0.15 * f2) * sz, droop = 0.08 * s * sz;
          var c1x = mx + px * w1 + ux * 0.06 * s * f2, c1y = my + py * w1 + uy * 0.06 * s * f2 + droop;
          var c2x = mx - px * w2 + ux * 0.06 * s * f1, c2y = my - py * w2 + uy * 0.06 * s * f1 + droop;
          var col = SCARF[k % SCARF.length];
          var g = ctx.createLinearGradient(c1x, c1y, c2x, c2y);
          g.addColorStop(0, mixHex(col, '#FFFFFF', 0.55)); g.addColorStop(0.4, col); g.addColorStop(1, mixHex(col, '#000000', 0.3));
          var bw = 0.035 * s;
          ctx.beginPath(); ctx.moveTo(ax, ay);
          ctx.quadraticCurveTo((ax + c1x) / 2 + px * bw * (1 + f1), (ay + c1y) / 2 + py * bw * (1 + f1), c1x, c1y);
          ctx.quadraticCurveTo((bx + c1x) / 2 + px * bw * (1 - f2), (by + c1y) / 2 + py * bw * (1 - f2), bx, by);
          ctx.quadraticCurveTo((bx + c2x) / 2 - px * bw * (1 + f2), (by + c2y) / 2 - py * bw * (1 + f2), c2x, c2y);
          ctx.quadraticCurveTo((ax + c2x) / 2 - px * bw * (1 - f1), (ay + c2y) / 2 - py * bw * (1 - f1), ax, ay);
          ctx.closePath();
          ctx.fillStyle = g; ctx.fill();
          ctx.strokeStyle = hexA(mixHex(col, '#000000', 0.55), 0.6); ctx.lineWidth = 1 * unit + 0.6; ctx.stroke();
          // silk sheen + a soft fold
          ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 1.4 * unit + 0.6;
          ctx.beginPath(); ctx.moveTo(lerp(ax, c1x, 0.3), lerp(ay, c1y, 0.3)); ctx.quadraticCurveTo(mx + px * w1 * 0.3, my + py * w1 * 0.3, lerp(bx, c1x, 0.35), lerp(by, c1y, 0.35)); ctx.stroke();
          ctx.strokeStyle = hexA(mixHex(col, '#000000', 0.5), 0.35);
          ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx - px * w2 * 0.2, my - py * w2 * 0.2, bx, by); ctx.stroke();
        }
        for (k = 1; k < n; k++) {
          var kc = SCARF[(k - 1) % SCARF.length], kr = 0.045 * s;
          ctx.fillStyle = mixHex(kc, '#000000', 0.25);
          ctx.beginPath(); ctx.arc(KX[k], KY[k], kr, 0, TAU); ctx.fill();
          ctx.fillStyle = mixHex(kc, '#FFFFFF', 0.35);
          ctx.beginPath(); ctx.arc(KX[k] - kr * 0.3, KY[k] - kr * 0.3, kr * 0.4, 0, TAU); ctx.fill();
        }
      }

      // ─── the bunny (bunny units; origin = waist, at the hat opening) ───
      function earShape(bx, by, ang, len, wid, bend, i0, i1, wf) {
        var N = 12, px = bx, py = by, i, X = [px], Y = [py], A = [ang];
        for (i = 1; i <= N; i++) {
          var h = ang + bend * smooth((i / N - 0.35) / 0.65);
          px += Math.sin(h) * len / N; py -= Math.cos(h) * len / N;
          X.push(px); Y.push(py); A.push(h);
        }
        function wAt(i) { return wid * wf * Math.pow(Math.sin(Math.PI * (0.12 + 0.86 * i / N)), 0.6); }
        ctx.beginPath();
        for (i = i0; i <= i1; i++) { var w = wAt(i); if (i === i0) ctx.moveTo(X[i] - Math.cos(A[i]) * w, Y[i] - Math.sin(A[i]) * w); else ctx.lineTo(X[i] - Math.cos(A[i]) * w, Y[i] - Math.sin(A[i]) * w); }
        var wt = Math.max(wAt(i1), wid * wf * 0.35), dx = Math.sin(A[i1]), dy = -Math.cos(A[i1]), nx = Math.cos(A[i1]), ny = Math.sin(A[i1]);
        ctx.bezierCurveTo(X[i1] - nx * wt + dx * wt * 1.4, Y[i1] - ny * wt + dy * wt * 1.4, X[i1] + nx * wt + dx * wt * 1.4, Y[i1] + ny * wt + dy * wt * 1.4, X[i1] + nx * wt, Y[i1] + ny * wt);
        for (i = i1; i >= i0; i--) { var w2 = wAt(i); ctx.lineTo(X[i] + Math.cos(A[i]) * w2, Y[i] + Math.sin(A[i]) * w2); }
        ctx.closePath();
      }
      var bunGrad = null;
      function bunnyFill() {
        if (!bunGrad) {
          bunGrad = ctx.createLinearGradient(0, -1.05, 0, 0.25);
          bunGrad.addColorStop(0, '#FFFFFF'); bunGrad.addColorStop(0.5, '#FCFAFF'); bunGrad.addColorStop(0.82, '#E9E2F7'); bunGrad.addColorStop(1, '#D2C7EC');
        }
        return bunGrad;
      }
      function drawEar(bx, by, ang, bend) {
        earShape(bx, by, ang, 0.64, 0.135, bend, 0, 12, 1);
        ctx.strokeStyle = OUTL; ctx.lineWidth = 0.05; ctx.stroke();
        ctx.fillStyle = bunnyFill(); ctx.fill();
        earShape(bx, by, ang, 0.64, 0.135, bend, 2, 11, 0.5);
        var ig = ctx.createLinearGradient(bx, by, bx + Math.sin(ang) * 0.6, by - 0.6);
        ig.addColorStop(0, '#FFB3CC'); ig.addColorStop(1, '#FF8FB4');
        ctx.fillStyle = ig; ctx.fill();
      }
      function bunnyEye(ex, ey, st, side) {
        ctx.lineCap = 'round';
        if (st.happy) {
          ctx.strokeStyle = FACE; ctx.lineWidth = 0.034;
          ctx.beginPath(); ctx.arc(ex, ey + 0.035, 0.068, Math.PI + 0.5, TAU - 0.5); ctx.stroke();
          return;
        }
        var o = Math.max(0.05, Math.min(1, st.open));
        if (o < 0.2) {
          ctx.strokeStyle = FACE; ctx.lineWidth = 0.03;
          ctx.beginPath(); ctx.arc(ex, ey - 0.02, 0.068, 0.45, Math.PI - 0.45); ctx.stroke();
          return;
        }
        var lx = st.lookX * 0.018, ly = st.lookY * 0.012;
        ctx.save(); ctx.translate(ex, ey + 0.1 * (1 - o)); ctx.scale(1, o);
        var g = ctx.createRadialGradient(lx - 0.01, 0.045, 0.01, lx, 0.01, 0.12);
        g.addColorStop(0, mixHex(irisC, '#FFFFFF', 0.35)); g.addColorStop(0.45, irisC); g.addColorStop(1, '#170A24');
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(lx * 0.4, ly * 0.4, 0.09, 0.108, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = FACE; ctx.lineWidth = 0.018; ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.ellipse(lx - 0.03, ly - 0.036, 0.04, 0.045, -0.35, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(lx + 0.032, ly + 0.045, 0.018, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(lx + 0.045, ly - 0.03, 0.01, 0, TAU); ctx.fill();
        ctx.restore();
        // two lashes flicking out at the outer corner
        ctx.strokeStyle = FACE; ctx.lineWidth = 0.016;
        for (var i = 0; i < 2; i++) {
          var a = -0.55 + i * 0.4, ox = ex + side * Math.cos(a) * 0.088, oy = ey + 0.1 * (1 - o) + Math.sin(a) * 0.105 * o;
          ctx.beginPath(); ctx.moveTo(ox, oy); ctx.quadraticCurveTo(ox + side * 0.03, oy - 0.012, ox + side * 0.05, oy - 0.035 + i * 0.012); ctx.stroke();
        }
      }
      function drawFlower(px, py, ang, sc) {
        var hx = px + Math.cos(ang) * 0.3 * sc, hy = py + Math.sin(ang) * 0.3 * sc;
        ctx.strokeStyle = '#3E9E5A'; ctx.lineWidth = 0.032 * sc; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo((px + hx) / 2 + 0.03 * sc, (py + hy) / 2, hx, hy); ctx.stroke();
        ctx.fillStyle = '#5CC46E'; ctx.beginPath(); ctx.ellipse((px + hx) / 2 + 0.05 * sc, (py + hy) / 2 + 0.02 * sc, 0.06 * sc, 0.026 * sc, ang + 0.9, 0, TAU); ctx.fill();
        for (var i = 0; i < 6; i++) {
          var a = i / 6 * TAU + 0.3;
          ctx.save(); ctx.translate(hx + Math.cos(a) * 0.06 * sc, hy + Math.sin(a) * 0.06 * sc); ctx.rotate(a);
          ctx.fillStyle = flowerC; ctx.beginPath(); ctx.ellipse(0, 0, 0.06 * sc, 0.038 * sc, 0, 0, TAU); ctx.fill();
          ctx.fillStyle = flowerLt; ctx.beginPath(); ctx.ellipse(-0.01 * sc, -0.008 * sc, 0.03 * sc, 0.014 * sc, 0, 0, TAU); ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = '#FFC83D'; ctx.beginPath(); ctx.arc(hx, hy, 0.042 * sc, 0, TAU); ctx.fill();
        ctx.fillStyle = '#FFF2B0'; ctx.beginPath(); ctx.arc(hx - 0.012 * sc, hy - 0.014 * sc, 0.016 * sc, 0, TAU); ctx.fill();
      }
      var BQ = [[0, -0.36, 0.085, 0], [-0.11, -0.3, 0.075, 1], [0.11, -0.3, 0.075, 2], [-0.06, -0.21, 0.07, 3], [0.07, -0.2, 0.07, 4], [0.0, -0.25, 0.06, 5], [-0.16, -0.19, 0.055, 2], [0.16, -0.18, 0.055, 0]];
      function drawBouquet(px, py, sway) {
        ctx.save(); ctx.translate(px, py); ctx.rotate(sway); ctx.scale(1.5, 1.5);
        var BC =[flowerC, '#FFD84A', '#FF8FC0', glow, '#FFFFFF', '#FF9F5A'], i;
        // leaves
        ctx.fillStyle = '#4FB868';
        [[-0.17, -0.12, -0.9], [0.17, -0.12, 0.9], [-0.08, -0.1, -0.4], [0.1, -0.09, 0.5]].forEach(function (l) {
          ctx.beginPath(); ctx.ellipse(l[0], l[1], 0.09, 0.035, l[2], 0, TAU); ctx.fill();
        });
        for (i = 0; i < BQ.length; i++) {
          var q = BQ[i], c = BC[q[3]], r = q[2];
          if (i % 3 === 1) {        // round puffy bloom
            ctx.fillStyle = mixHex(c, '#000000', 0.12); ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, TAU); ctx.fill();
            ctx.strokeStyle = mixHex(c, '#FFFFFF', 0.45); ctx.lineWidth = 0.014;
            ctx.beginPath(); ctx.arc(q[0], q[1], r * 0.55, 0.3, 4.6); ctx.stroke();
            ctx.beginPath(); ctx.arc(q[0], q[1], r * 0.25, 2, 6.5); ctx.stroke();
          } else {
            for (var p = 0; p < 5; p++) {
              var a = p / 5 * TAU + i;
              ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(q[0] + Math.cos(a) * r * 0.55, q[1] + Math.sin(a) * r * 0.55, r * 0.58, r * 0.4, a, 0, TAU); ctx.fill();
            }
            ctx.fillStyle = '#FFC83D'; ctx.beginPath(); ctx.arc(q[0], q[1], r * 0.36, 0, TAU); ctx.fill();
          }
        }
        ctx.fillStyle = '#FFFFFF';
        for (i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(Math.sin(i * 2.3) * 0.2, -0.16 - Math.abs(Math.cos(i * 1.7)) * 0.24, 0.014, 0, TAU); ctx.fill(); }
        // paper cone + ribbon
        var cg = ctx.createLinearGradient(-0.13, 0, 0.13, 0);
        cg.addColorStop(0, mixHex(accent, '#FFFFFF', 0.25)); cg.addColorStop(0.5, '#FFF6EA'); cg.addColorStop(1, mixHex(accent, '#B07020', 0.3));
        ctx.fillStyle = cg; ctx.strokeStyle = mixHex(accent, '#6A3A08', 0.5); ctx.lineWidth = 0.014;
        ctx.beginPath(); ctx.moveTo(-0.17, -0.15); ctx.quadraticCurveTo(0, -0.11, 0.17, -0.15); ctx.lineTo(0.02, 0.12); ctx.lineTo(-0.02, 0.12); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = flowerC; ctx.beginPath(); ctx.ellipse(-0.04, -0.01, 0.05, 0.025, 0.4, 0, TAU); ctx.ellipse(0.04, -0.01, 0.05, 0.025, -0.4, 0, TAU); ctx.fill();
        ctx.fillStyle = mixHex(flowerC, '#000000', 0.2); ctx.beginPath(); ctx.arc(0, -0.01, 0.022, 0, TAU); ctx.fill();
        ctx.restore();
      }
      function drawArm(sx, sy, ang, len, pads) {
        var px = sx + Math.cos(ang) * len, py = sy + Math.sin(ang) * len;
        ctx.lineCap = 'round';
        ctx.strokeStyle = OUTL; ctx.lineWidth = 0.16; line(lerp(sx, px, 0.45), lerp(sy, py, 0.45), px, py);
        ctx.fillStyle = OUTL; ctx.beginPath(); ctx.arc(px, py, 0.1, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#F8F5FF'; ctx.lineWidth = 0.11; line(sx, sy, px, py);
        ctx.fillStyle = '#FCFAFF'; ctx.beginPath(); ctx.arc(px, py, 0.077, 0, TAU); ctx.fill();
        if (pads) {
          ctx.fillStyle = '#FFA3C2';
          ctx.beginPath(); ctx.ellipse(px, py + 0.016, 0.03, 0.024, 0, 0, TAU); ctx.fill();
          for (var i = -1; i <= 1; i++) { ctx.beginPath(); ctx.arc(px + i * 0.03, py - 0.03 + Math.abs(i) * 0.008, 0.013, 0, TAU); ctx.fill(); }
        }
        return [px, py];
      }
      function silhouette() {
        ctx.beginPath();
        ell(0, -0.16, 0.31, 0.34, 0);
        ell(0, -0.66, 0.38, 0.32, 0);
        circ(-0.27, -0.55, 0.13); circ(0.27, -0.55, 0.13);
        circ(-0.05, -0.97, 0.05); circ(0.035, -0.985, 0.045); circ(0.0, -0.95, 0.05);
      }
      // st: spread, bendL, bendR, open, happy, mouth, lookX, lookY, armL, armR, itemL, itemR, padsR, sway, baby
      function drawBunny(st) {
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        drawEar(-0.15, -0.88, -0.22 - st.spread, -0.12 - st.bendL);
        drawEar(0.15, -0.88, 0.22 + st.spread, st.bendR);
        ctx.strokeStyle = OUTL; ctx.lineWidth = 0.05; silhouette(); ctx.stroke();
        ctx.fillStyle = bunnyFill(); silhouette(); ctx.fill();
        // belly, soft shadow under the chin, chest fluff
        ctx.fillStyle = 'rgba(255,240,248,.9)'; ctx.beginPath(); ctx.ellipse(0, -0.1, 0.18, 0.2, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(150,130,200,.16)'; ctx.beginPath(); ctx.ellipse(0, -0.36, 0.24, 0.05, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(156,141,200,.55)'; ctx.lineWidth = 0.018;
        ctx.beginPath(); ctx.moveTo(-0.1, -0.31); ctx.lineTo(-0.06, -0.27); ctx.lineTo(-0.03, -0.31); ctx.lineTo(0, -0.26); ctx.lineTo(0.03, -0.31); ctx.lineTo(0.06, -0.27); ctx.lineTo(0.1, -0.31); ctx.stroke();
        // shine on the head
        ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.ellipse(-0.17, -0.86, 0.08, 0.03, -0.4, 0, TAU); ctx.fill();
        // face
        bunnyEye(-0.155, -0.68, st, -1); bunnyEye(0.155, -0.68, st, 1);
        ctx.fillStyle = 'rgba(255,120,170,.5)';
        ctx.beginPath(); ctx.ellipse(-0.255, -0.555, 0.072, 0.042, 0, 0, TAU); ctx.ellipse(0.255, -0.555, 0.072, 0.042, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 0.01;
        for (var bi = -1; bi <= 1; bi += 2) for (var bj = 0; bj < 3; bj++) line(bi * 0.255 - 0.035 + bj * 0.025, -0.53, bi * 0.255 - 0.02 + bj * 0.025, -0.575);
        ctx.strokeStyle = 'rgba(156,141,200,.5)'; ctx.lineWidth = 0.01;
        line(0.2, -0.575, 0.37, -0.6); line(0.2, -0.545, 0.36, -0.52); line(-0.2, -0.575, -0.37, -0.6); line(-0.2, -0.545, -0.36, -0.52);
        // nose + mouth (ω), buck teeth, open happy mouth
        ctx.fillStyle = '#FF7FA8';
        ctx.beginPath(); ctx.moveTo(-0.036, -0.605); ctx.quadraticCurveTo(0, -0.625, 0.036, -0.605); ctx.quadraticCurveTo(0.012, -0.565, 0, -0.56); ctx.quadraticCurveTo(-0.012, -0.565, -0.036, -0.605); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(-0.01, -0.603, 0.008, 0, TAU); ctx.fill();
        var mo = st.mouth;
        if (mo > 0.05) {
          ctx.fillStyle = '#5B1F45';
          ctx.beginPath(); ctx.moveTo(-0.05, -0.52); ctx.quadraticCurveTo(0, -0.535, 0.05, -0.52); ctx.quadraticCurveTo(0.045, -0.52 + 0.1 * mo, 0, -0.52 + 0.105 * mo); ctx.quadraticCurveTo(-0.045, -0.52 + 0.1 * mo, -0.05, -0.52); ctx.fill();
          ctx.save(); ctx.clip();
          ctx.fillStyle = '#FF8BA6'; ctx.beginPath(); ctx.ellipse(0, -0.52 + 0.1 * mo, 0.04, 0.035, 0, 0, TAU); ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = 'rgba(156,141,200,.8)'; ctx.lineWidth = 0.008;
        ctx.beginPath(); ctx.rect(-0.021, -0.528, 0.02, 0.028); ctx.rect(0.001, -0.528, 0.02, 0.028); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#7A5FA8'; ctx.lineWidth = 0.017;
        ctx.beginPath(); ctx.moveTo(0, -0.56); ctx.lineTo(0, -0.53);
        ctx.moveTo(0, -0.53); ctx.quadraticCurveTo(-0.012, -0.5, -0.036, -0.505); ctx.quadraticCurveTo(-0.056, -0.51, -0.062, -0.53);
        ctx.moveTo(0, -0.53); ctx.quadraticCurveTo(0.012, -0.5, 0.036, -0.505); ctx.quadraticCurveTo(0.056, -0.51, 0.062, -0.53);
        ctx.stroke();
        // arms (+ what they hold)
        if (st.armL !== null) {
          var pl = [-0.23 + Math.cos(st.armL) * 0.27, -0.3 + Math.sin(st.armL) * 0.27];
          if (st.itemL === 'flower') drawFlower(pl[0], pl[1], st.armL - 0.25, 1.3);
          drawArm(-0.23, -0.3, st.armL, 0.27, false);
        }
        if (st.armR !== null) {
          var pr = [0.23 + Math.cos(st.armR) * 0.27, -0.3 + Math.sin(st.armR) * 0.27];
          if (st.itemR === 'bouquet') drawBouquet(pr[0], pr[1] - 0.02, st.sway);
          drawArm(0.23, -0.3, st.armR, 0.27, st.padsR);
        }
      }
      function babyPaw(x, y) {
        ctx.fillStyle = OUTL; ctx.beginPath(); ctx.ellipse(x, y, 0.07, 0.052, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#FCFAFF'; ctx.beginPath(); ctx.ellipse(x, y, 0.052, 0.036, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(156,141,200,.7)'; ctx.lineWidth = 0.01;
        line(x - 0.015, y + 0.01, x - 0.015, y + 0.035); line(x + 0.015, y + 0.01, x + 0.015, y + 0.035);
      }
      // clip to "above the brim line, or inside the opening" in the (tilted) hat frame
      function hatClip() {
        ctx.beginPath(); ctx.rect(-6, -8, 12, 8 - HH); ctx.ellipse(0, -HH, OPX, OPY, 0, 0, TAU); ctx.clip();
      }

      // ─── a white dove (facing +x) ───
      function drawDove(x, y, sz, flap, dir, rot) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(rot * dir); ctx.scale(dir * sz, sz);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        var wa = 1.15 + 1.05 * Math.sin(flap);
        function wing(c0, c1, extra) {
          ctx.save(); ctx.translate(0.02, -0.1); ctx.rotate(-wa + extra);
          ctx.beginPath(); ctx.moveTo(0, 0);
          ctx.bezierCurveTo(0.05, -0.25, -0.05, -0.5, -0.12, -0.62);
          ctx.quadraticCurveTo(-0.2, -0.55, -0.2, -0.45); ctx.quadraticCurveTo(-0.26, -0.38, -0.24, -0.28);
          ctx.quadraticCurveTo(-0.29, -0.2, -0.25, -0.1); ctx.quadraticCurveTo(-0.24, 0.0, -0.14, 0.04); ctx.closePath();
          var g = ctx.createLinearGradient(0, 0, -0.15, -0.6); g.addColorStop(0, c0); g.addColorStop(1, c1);
          ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 0.035; ctx.stroke();
          ctx.strokeStyle = 'rgba(156,141,200,.45)'; ctx.lineWidth = 0.02;
          ctx.beginPath(); ctx.moveTo(-0.05, -0.12); ctx.lineTo(-0.18, -0.2); ctx.moveTo(-0.05, -0.28); ctx.lineTo(-0.18, -0.38); ctx.stroke();
          ctx.restore();
        }
        wing('#E4DDF4', '#CFC6EA', 0.3);
        // tail fan + body + head
        ctx.fillStyle = '#F4F0FC'; ctx.strokeStyle = OUTL; ctx.lineWidth = 0.035;
        ctx.beginPath(); ctx.moveTo(-0.28, -0.02); ctx.lineTo(-0.62, -0.12); ctx.quadraticCurveTo(-0.7, -0.02, -0.64, 0.06); ctx.quadraticCurveTo(-0.68, 0.14, -0.6, 0.18); ctx.lineTo(-0.26, 0.08); ctx.closePath(); ctx.fill(); ctx.stroke();
        var bg = ctx.createLinearGradient(0, -0.3, 0, 0.2); bg.addColorStop(0, '#FFFFFF'); bg.addColorStop(1, '#DDD5F2');
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.ellipse(-0.02, 0.02, 0.36, 0.19, -0.12, 0, TAU); ctx.stroke();
        ctx.beginPath(); ctx.arc(0.32, -0.15, 0.16, 0, TAU); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(-0.02, 0.02, 0.36, 0.19, -0.12, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(0.32, -0.15, 0.16, 0, TAU); ctx.fill();
        ctx.fillStyle = '#FFA35C'; ctx.beginPath(); ctx.moveTo(0.46, -0.19); ctx.quadraticCurveTo(0.58, -0.16, 0.6, -0.13); ctx.lineTo(0.46, -0.11); ctx.closePath(); ctx.fill();
        ctx.fillStyle = FACE; ctx.beginPath(); ctx.arc(0.37, -0.19, 0.04, 0, TAU); ctx.fill();
        ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(0.383, -0.203, 0.015, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,130,175,.55)'; ctx.beginPath(); ctx.ellipse(0.33, -0.09, 0.045, 0.026, 0, 0, TAU); ctx.fill();
        wing('#FFFFFF', '#EAE4F8', 0);
        ctx.restore();
      }

      // ─── main loop ───
      var raf = 0, killed = false, t0 = performance.now();
      var WT = { x: 0, y: 0, a: 0, clip: false, mv: 0 }, OP = [0, 0];
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280), i, k, q;
        cv.style.opacity = Math.min(clamp01(t / 200), gFade).toFixed(3);
        ctx.clearRect(0, 0, W, H);
        var tPop = ms(T.pop), sinceP = t - tPop;

        // 1. stage: back wall, floor, cone, table
        ctx.drawImage(back, 0, 0, W, H);
        // super: a coloured spotlight sweeping across the stage
        var shw = isSuper ? clamp01((t - ms(T.show)) / 400) : 0;
        if (shw > 0) {
          var sa = 0.3 * Math.sin((t - ms(T.show)) * 0.0026);
          ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = shw;
          ctx.translate(L.ox, L.srcY); ctx.rotate(sa);
          ctx.drawImage(cone2, -1.95 * s, 0, 3.9 * s, Math.max(10, L.footY - L.srcY));
          ctx.restore();
        }
        // dust motes drifting in the spotlight + backdrop twinkles
        ctx.globalCompositeOperation = 'lighter';
        var span = L.footY - L.top - 0.3 * s;
        for (i = 0; i < motes.length; i++) {
          var M = motes[i], mv = (M.v - t * 0.00004 * M.sp * 10) % 1; if (mv < 0) mv += 1;
          var my = L.top + 0.3 * s + mv * span, cwAt = lerp(0.15, 1.5, (my - L.srcY) / (L.footY - L.srcY)) * s;
          var mx = L.ox + M.u * cwAt + Math.sin(t * 0.001 + M.ph) * 0.05 * s;
          ctx.fillStyle = 'rgba(255,240,205,' + ((0.25 + 0.3 * Math.sin(t * 0.003 + M.ph * 3)) * clamp01(mv * 5) * clamp01((1 - mv) * 5)).toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(mx, my, M.r * unit + 0.5, 0, TAU); ctx.fill();
        }
        for (i = 0; i < twk.length; i++) {
          var Tw = twk[i], tk = Math.pow(0.5 + 0.5 * Math.sin(t / 1000 * Tw.rate + Tw.ph), 3);
          var twx = L.cw + Tw.x * (W - 2 * L.cw), twy = L.top + 0.3 * s + Tw.y * (L.floorY - L.top - 0.5 * s);
          ctx.fillStyle = hexA(i % 3 ? goldLt : glow, 0.75 * tk);
          sparkPath(ctx, twx, twy, Tw.r * s * (0.5 + 0.5 * tk)); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';

        // 2. the hat
        var hs = hatState(t, HS), th = hs.th;
        openWorld(hs, OP);
        ctx.fillStyle = 'rgba(0,0,0,.45)';
        ctx.beginPath(); ctx.ellipse(L.ox + th * 0.3 * s, L.tableY + 0.03 * s, 0.56 * s * (1 + hs.sq), 0.11 * s, 0, 0, TAU); ctx.fill();
        var babyR = 0, tBaby = isSuper ? ms(T.baby[0]) : 1e9;
        if (isSuper) {
          var bq = prog(t, T.baby);
          if (bq > 0) babyR = bq < 0.45 ? 0.55 * easeOutBack(bq / 0.45) : lerp(0.55, 1, easeOutBack(clamp01((bq - 0.45) / 0.55)));
        }
        if (babyR > 0.01) {
          // super: a baby bunny peeks out from behind the hat, head tilted
          var bS = 0.64 * s, bTau = (t - tBaby) / 1000;
          var bbl = (t - ms(T.bBlink)) / 180, bHap = t > ms(T.bBlink) + 420;
          ctx.save();
          ctx.translate(L.ox - lerp(0.18, 0.66, babyR) * s, L.tableY + 0.05 * s); ctx.rotate(-0.2 * babyR + 0.04 * Math.sin(t * 0.004));
          ctx.scale(bS, bS);
          drawBunny({ spread: 0.1 * Math.sin(bTau * 14) * Math.exp(-2 * bTau), bendL: 0.15 * Math.sin(bTau * 9), bendR: 0.55 + 0.18 * Math.sin(bTau * 7),
                      open: bbl > 0 && bbl < 1 ? Math.abs(Math.cos(bbl * Math.PI)) : 1, happy: bHap,
                      mouth: bHap ? 0.7 : 0, lookX: 0.6, lookY: -0.7, armL: null, armR: null });
          ctx.restore();
        }
        drawHat(hs, t);
        if (babyR > 0.4) {
          ctx.save(); ctx.translate(L.ox, L.tableY); ctx.rotate(th); ctx.scale(s, s);
          ctx.globalAlpha = clamp01((babyR - 0.4) * 4); babyPaw(-0.43, -0.36); ctx.globalAlpha = 1;
          ctx.restore();
        }
        hatMagic(hs, t);

        // 3. wand pose + scarves
        wandPose(t, WT);
        var nk = chain(t, WT.x, WT.y, OP);
        if (nk > 1) drawScarves(nk, t);

        // 4a. the pop flash + a magic ring around the brim (behind the bunny)
        if (sinceP > 0 && sinceP < 520) {
          var fq = sinceP / 520;
          ctx.globalCompositeOperation = 'lighter';
          glowDot(sprMagic, OP[0], OP[1] - 0.45 * s, s * (0.6 + 1.2 * easeOut(fq)), 0.75 * (1 - fq) * (1 - fq));
          ctx.strokeStyle = hexA(mixHex(glow, '#FFFFFF', 0.5), 0.8 * (1 - fq)); ctx.lineWidth = (3 * (1 - fq) + 1) * unit + 0.5;
          ctx.beginPath(); ctx.ellipse(OP[0], OP[1], s * (0.45 + 1.1 * easeOut(fq)), s * (0.14 + 0.34 * easeOut(fq)), th, 0, TAU); ctx.stroke();
          ctx.globalCompositeOperation = 'source-over';
        }

        // 4b. bunnies (clipped to the hat opening)
        var rise = 0;
        var tPeek = ms(T.peek);
        if (t > tPeek) rise = 0.4 * easeOutBack(clamp01((t - tPeek) / 240));
        if (sinceP > 0) rise = lerp(0.4, 1, easeOutBack(clamp01(sinceP / 340)));
        var tP2 = isSuper ? ms(T.pop2) : 1e9;
        if (isSuper && t > ms(T.dip[0])) {
          if (t < tP2) rise = lerp(1, 0.3, easeIn(prog(t, T.dip)));
          else rise = lerp(0.3, 1, easeOutBack(clamp01((t - tP2) / 320)));
        }
        if (rise > 0.01) {
          ctx.save();
          ctx.translate(OP[0], OP[1]); ctx.rotate(th); ctx.scale(s, s); ctx.translate(0, HH);
          ctx.save(); hatClip();
          var shiftX = 0;
          if (rise > 0.01) {
            // ears spring as she pops (one is a floppy lop ear)
            var eTau = Math.max(0, sinceP) / 1000, eTau2 = isSuper ? Math.max(0, t - tP2) / 1000 : 0;
            var spring = sinceP > 0 ? 0.55 * Math.exp(-5 * eTau) * Math.sin(TAU * 2.3 * eTau) : 0;
            if (eTau2 > 0) spring += 0.5 * Math.exp(-5 * eTau2) * Math.sin(TAU * 2.3 * eTau2);
            var peekW = t > tPeek && sinceP < 0 ? 0.12 * Math.sin((t - tPeek) * 0.03) : 0;
            var popSq = sinceP > 0 ? 0.1 * Math.exp(-6 * eTau) * Math.sin(TAU * 2.6 * eTau) : 0;
            if (eTau2 > 0) popSq += 0.1 * Math.exp(-6 * eTau2) * Math.sin(TAU * 2.6 * eTau2);
            // arms: "ta-da!" on the pop (flower held high), then the right paw waves
            var itemL = sinceP > 0 ? 'flower' : null, itemR = null, pads = false;
            var tada = smooth(clamp01(sinceP / 260));
            var armL = lerp(2.1, -2.25, tada), armR = lerp(1.05, -0.9, tada);
            var wq = (t - ms(T.wave[0])) / 1000;
            if (wq > 0 && t < ms(T.wave[1]) + 300) {
              var wIn = smooth(clamp01(wq / 0.2)) * smooth(clamp01((ms(T.wave[1]) + 300 - t) / 300));
              armR = lerp(armR, -1.05 + 0.5 * Math.sin(wq * 15), wIn); pads = wIn > 0.3;
            }
            var sway = 0;
            if (isSuper && t > tP2) {
              // super: the bouquet held high, and a loving pat on the baby's head
              var bqk = clamp01((t - tP2) / 200);
              itemL = null; itemR = 'bouquet';
              armR = lerp(-0.9, -0.72, bqk) + 0.06 * Math.sin((t - tP2) * 0.006); sway = 0.1 * Math.sin((t - tP2) * 0.006) + 0.28;
              var wb = smooth(prog(t, [T.baby[0] + 0.03, T.baby[0] + 0.07]));
              armL = lerp(-2.25, -2.55 + 0.3 * Math.sin((t - tBaby) * 0.014), wb); pads = false;
            } else if (isSuper && t > ms(T.dip[0])) itemL = 'flower';
            var happyNow = t > ms(T.happy[0]) && t < ms(T.happy[1]);
            if (isSuper && t > tP2 && t < tP2 + 450) happyNow = true;
            var blinkO = 1;
            for (k = 0; k < T.blink.length; k++) { var bl = (t - ms(T.blink[k])) / 190; if (bl > 0 && bl < 1) blinkO = Math.abs(Math.cos(bl * Math.PI)); }
            var lookX = 0, lookY = 0;
            if (sinceP < 0) { lookX = 0.8; lookY = -0.8; }
            if (isSuper && t > tBaby + 250) { lookX = -0.9; lookY = 0.8; }
            var mouth = sinceP > 0 ? (happyNow ? 1 : wq > 0 && wq < 1.2 ? 0.6 : 0) : 0;
            if (isSuper && t > tBaby + 250) mouth = 0.55;
            ctx.save();
            ctx.translate(shiftX, -HH + 0.02 + (1 - rise) * 1.62 * BS);
            ctx.scale(BS * (1 - popSq * 0.6), BS * (1 + popSq));
            drawBunny({ spread: peekW + 0.06 * Math.sin(t * 0.004), bendL: spring * 0.6, bendR: 0.75 + spring, open: blinkO, happy: happyNow, mouth: mouth,
                        lookX: lookX, lookY: lookY, armL: armL, armR: armR, itemL: itemL, itemR: itemR, padsR: pads, sway: sway });
            ctx.restore();
          }
          ctx.restore();   // clip
          ctx.restore();
        }

        // 5. the wand (clipped while it dives into the hat), with a sparkle trail when it moves
        if (WT.mv > 0) {
          ctx.globalCompositeOperation = 'lighter';
          for (k = 1; k <= 7; k++) {
            wandPose(t - k * 30, WP);
            ctx.fillStyle = hexA(k % 2 ? goldLt : mixHex(glow, '#FFFFFF', 0.4), 0.7 * (1 - k / 8) * WT.mv);
            sparkPath(ctx, WP.x + Math.sin(k * 2.1 + t * 0.01) * 0.03 * s, WP.y + Math.cos(k * 1.7) * 0.03 * s, 0.06 * s * (1 - k / 9)); ctx.fill();
          }
          ctx.globalCompositeOperation = 'source-over';
        }
        if (WT.clip) {
          ctx.save(); ctx.translate(OP[0], OP[1]); ctx.rotate(th); ctx.scale(s, s); ctx.translate(0, HH); hatClip();
          ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
          drawWand(WT.x, WT.y, WT.a, t, 0.4);
          ctx.restore();
        } else drawWand(WT.x, WT.y, WT.a, t, 1);

        // 6. tap puffs: sparkle clouds where the wand touches the hat
        for (i = 0; i < 3; i++) {
          var pt = (t - ms(T.taps[i])) / 600;
          if (pt <= 0 || pt >= 1) continue;
          var PF = puffs[i], pcx = L.cx, pcy = L.cy, pe = easeOut(pt);
          ctx.globalCompositeOperation = 'lighter';
          glowDot(sprWarm, pcx, pcy, s * (0.2 + 0.35 * pe), 0.9 * (1 - pt));
          ctx.globalCompositeOperation = 'source-over';
          for (k = 0; k < PF.c.length; k++) {
            var C = PF.c[k];
            ctx.fillStyle = 'rgba(255,250,240,' + (0.75 * Math.pow(1 - pt, 1.5)).toFixed(3) + ')';
            ctx.beginPath(); ctx.arc(pcx + Math.cos(C.a) * C.d * s * pe, pcy + Math.sin(C.a) * C.d * s * pe - pt * 0.1 * s, C.r * s * (0.6 + 0.8 * pe), 0, TAU); ctx.fill();
          }
          for (k = 0; k < PF.k.length; k++) {
            var Kk = PF.k[k];
            ctx.fillStyle = hexA(Kk.col, 1 - pt);
            starPath(ctx, pcx + Math.cos(Kk.a) * Kk.d * s * pe, pcy + Math.sin(Kk.a) * Kk.d * s * pe, Kk.r * s * (1 - pt * 0.4), Kk.spin * pt, 0.48, 0.18); ctx.fill();
          }
        }

        // 7. the pop: a flash + stars flying out, then twinkling around her
        if (sinceP > 0) {
          for (i = 0; i < pops.length; i++) {
            var Pp = pops[i], pq = clamp01((sinceP - Pp.dl) / 650);
            if (pq <= 0) continue;
            var pe2 = easeOut(pq), hold = Math.max(0, sinceP - Pp.dl - 650) / 1000;
            var sx2 = OP[0] + Math.cos(Pp.a) * Pp.d * s * pe2 + Math.sin(hold * 1.6 + Pp.tw) * 0.04 * s * clamp01(hold * 2);
            var sy2 = OP[1] - 0.25 * s * pe2 + Math.sin(Pp.a) * Pp.d * s * pe2 + hold * Pp.dr * s * 1.5;
            sy2 = Math.max(sy2, L.top + Pp.r * s * 1.6);
            var twk2 = 0.75 + 0.25 * Math.sin(t / 1000 * Pp.rate + Pp.tw), rr = Pp.r * s * (pq < 1 ? 0.6 + 0.4 * pe2 : twk2);
            ctx.globalCompositeOperation = 'lighter';
            glowDot(sprWarm, sx2, sy2, rr * 3, 0.5 * clamp01(pq * 3));
            ctx.globalCompositeOperation = 'source-over';
            ctx.fillStyle = Pp.col; ctx.globalAlpha = clamp01(pq * 4);
            starPath(ctx, sx2, sy2, rr, Pp.spin * pe2 * 0.6, 0.48, 0.18); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(sx2 - rr * 0.15, sy2 - rr * 0.2, rr * 0.22, 0, TAU); ctx.fill();
            ctx.globalAlpha = 1;
          }
        }

        // 8. super: petals out of the bouquet, doves, confetti
        if (isSuper) {
          var tb2 = t - tP2;
          if (tb2 > 0 && tb2 < 1500) {
            var bxp = OP[0] + (0.15 + 0.23 + Math.cos(-1.25) * 0.27) * s, byp = OP[1] - (0.3 + 0.62) * s;
            var bt = tb2 / 1000;
            ctx.globalCompositeOperation = 'lighter';
            if (bt < 0.5) glowDot(sprPink, bxp, byp, s * (0.4 + 0.9 * easeOut(bt / 0.5)), 0.8 * (1 - bt / 0.5));
            ctx.globalCompositeOperation = 'source-over';
            for (i = 0; i < petals.length; i++) {
              var Pt = petals[i], pd = (1 - Math.exp(-3.2 * bt)) * Pt.sp * 1.2 * s;
              var ppx = bxp + Math.cos(Pt.a) * pd + Math.sin(bt * 3 + Pt.ph) * 0.06 * s;
              var ppy = Math.max(L.top + 0.1 * s, byp + Math.sin(Pt.a) * pd + bt * bt * 0.7 * s);
              var pr = Pt.size * s, fl = Math.cos(bt * 6 + Pt.ph);
              ctx.save(); ctx.translate(ppx, ppy); ctx.rotate(Pt.rot + Pt.vr * bt); ctx.scale(1, 0.35 + 0.65 * Math.abs(fl));
              ctx.globalAlpha = clamp01(bt * 8) * clamp01((1.5 - bt) * 2.5);
              ctx.fillStyle = Pt.col; ctx.beginPath(); ctx.moveTo(0, -pr); ctx.quadraticCurveTo(pr * 0.9, -pr * 0.2, 0, pr); ctx.quadraticCurveTo(-pr * 0.9, -pr * 0.2, 0, -pr); ctx.fill();
              ctx.restore();
            }
            ctx.globalAlpha = 1;
          }
        }

        // 9. curtains, valance, footlights in front
        ctx.drawImage(front, 0, 0, W, H);

        if (isSuper) {
          // doves burst out of the hat, loop up and turn back to flutter beside her
          for (i = 0; i < doves.length; i++) {
            var D = doves[i], dq = (t - ms(D.at)) / 950;
            if (dq <= 0) continue;
            var hvx = L.ox + D.dir * D.hx * s, hvy = L.oy - D.hy * s, dx2, dy2, face, drot = 0;
            var q0x = OP[0], q0y = OP[1] + 0.12 * s, q1x = OP[0] + D.dir * 0.15 * s, q1y = OP[1] - 1.55 * s;
            var q2x = L.ox + D.dir * (D.hx + 0.65) * s, q2y = hvy - 0.4 * s;
            if (dq < 1) {
              var u = 1 - (1 - dq) * (1 - dq), m = 1 - u;
              dx2 = m * m * m * q0x + 3 * m * m * u * q1x + 3 * m * u * u * q2x + u * u * u * hvx;
              dy2 = m * m * m * q0y + 3 * m * m * u * q1y + 3 * m * u * u * q2y + u * u * u * hvy;
              var vx = 3 * m * m * (q1x - q0x) + 6 * m * u * (q2x - q1x) + 3 * u * u * (hvx - q2x);
              face = vx / (Math.abs(vx) + 0.6 * s); drot = -0.5 * (1 - u) * (1 - u);
            } else {
              var ht = (dq - 1) * 0.95;
              dx2 = hvx + Math.sin(ht * 2.2 + D.ph) * 0.04 * s; dy2 = hvy + Math.sin(ht * 3.1 + D.ph) * 0.06 * s;
              face = -D.dir * lerp(0.75, 1, clamp01((dq - 1) * 4));
            }
            dy2 = Math.max(dy2, L.top + 0.4 * s);
            var dsz = s * 0.56 * (0.6 + 0.4 * clamp01(dq * 4)), flap = t * (dq < 1 ? 0.034 : 0.028) + D.ph;
            if (dq < 0.15) {
              ctx.save(); ctx.translate(OP[0], OP[1]); ctx.rotate(th); ctx.scale(s, s); ctx.translate(0, HH); hatClip();
              ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
              drawDove(dx2, dy2, dsz, flap, face, drot);
              ctx.restore();
            } else drawDove(dx2, dy2, dsz, flap, face, drot);
          }
          // confetti rain (born under the text line)
          var cq = (t - ms(T.show)) / 1000;
          if (cq > 0) {
            var fallH = H - L.top;
            for (i = 0; i < confetti.length; i++) {
              var Cf = confetti[i], cy = L.top + (cq * Cf.v - Cf.off * 0.5) * fallH * 0.75;
              if (cy < L.top || cy > H + 10) continue;
              var cx = L.cw * 0.6 + Cf.x * (W - L.cw * 1.2) + Math.sin(cq * 3 + Cf.ph) * Cf.sw * W;
              var ca = clamp01((cy - L.top) / (0.35 * s));
              ctx.save(); ctx.translate(cx, cy); ctx.rotate(Cf.rot + Cf.vr * cq); ctx.scale(1, Math.cos(cq * Cf.fl + Cf.ph));
              ctx.globalAlpha = ca; ctx.fillStyle = Cf.col;
              var cs = 0.07 * s;
              if (Cf.kind === 0) ctx.fillRect(-cs * 0.6, -cs, cs * 1.2, cs * 2);
              else if (Cf.kind === 1) { ctx.beginPath(); ctx.arc(0, 0, cs * 0.75, 0, TAU); ctx.fill(); }
              else if (Cf.kind === 2) { starPath(ctx, 0, 0, cs * 1.1, 0, 0.5, 0.15); ctx.fill(); }
              else ctx.fillRect(-cs * 0.35, -cs * 1.2, cs * 0.7, cs * 2.4);
              ctx.restore();
            }
            ctx.globalAlpha = 1;
          }
        }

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
        back.width = back.height = 0; front.width = front.height = 0; cone.width = cone.height = 0;
        if (cone2) cone2.width = cone2.height = 0;
        sprWarm = sprMagic = sprPink = null;
      };
    }
  });
})();
