/* success-bubble-bath.js — מסך הצלחה: בַּרְוָזוֹן בָּאַמְבַּטְיָה 🛁
   חדר אמבטיה חמים בערב: קיר אריחים פסטליים שנעלם לחושך, אור רך ונעים, שטיחון
   פרוותי על הרצפה (ובמסך רחב גם מגבת על טבעת זהב ומדף עם נרות מהבהבים ועציץ).
   באמצע אמבטיה עתיקה וחמודה על רגלי זהב (צבע פסטל לפי ערכת הצבעים, שפה לבנה
   מעוגלת, פס זהב, ברז זהב מעוקל שמטפטף) מלאה עד למעלה בקצף לבן ותפוח.
   הקצף רועד — ובַּרְוָז גומי צהוב קופץ החוצה בהתזת קצף (עין גדולה ונוצצת, לחי
   ורודה, מקור כתום), מתנדנד על הקצף ומצפצף ("צִיף!" — הגוף נמעך, המקור נפתח
   וקווי צפצוף קטנים), בועות סבון שקופות עם שוליים בצבעי הקשת וברק לבן צפות
   למעלה ומתפוצצות לנצנצים — ואז הקצף שמעל האמבטיה מתרומם ומסתדר ללב ורוד וזוהר
   מאחורי הברווז, שעוצם עיניים בשמחה.
   בסופר: שלושה ברווזונים פלומתיים קופצים מהקצף אחד אחרי השני בשורה מול אמא
   ברווזה ומצפצפים, מטר של בועות קשת ממלא את המסך, והקצף מתנפח ללב גדול במיוחד
   וכל המשפחה מצפצפת יחד.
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

  // ─── heart outline (param units: x ±16, y −11.95 … 17), point-in-heart + distance to the outline ───
  var HOUT = (function () {
    var out = [], N = 240, top = 1e9, bot = -1e9, len = 0;
    for (var i = 0; i < N; i++) {
      var t = i / N * TAU, sn = Math.sin(t);
      var x = 16 * sn * sn * sn, y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      out.push([x, y]); top = Math.min(top, y); bot = Math.max(bot, y);
      if (i) len += Math.sqrt(Math.pow(x - out[i - 1][0], 2) + Math.pow(y - out[i - 1][1], 2));
    }
    return { pts: out, top: top, bot: bot, len: len };
  })();
  function inHeart(x, y) {
    var P = HOUT.pts, inside = false;
    for (var i = 0, j = P.length - 1; i < P.length; j = i++)
      if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) inside = !inside;
    return inside;
  }
  function distOut(x, y) {
    var P = HOUT.pts, d = 1e9;
    for (var i = 0; i < P.length; i++) d = Math.min(d, (P[i][0] - x) * (P[i][0] - x) + (P[i][1] - y) * (P[i][1] - y));
    return Math.sqrt(d);
  }

  window.SUCCESS.styles.push({
    name: 'bubble-bath',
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
      var tubCol = mixHex(mixHex(primary, '#FF9CC8', 0.35), '#FFFFFF', 0.45);
      var tubLight = mixHex(tubCol, '#FFFFFF', 0.55), tubDark = mixHex(tubCol, '#3A1E58', 0.38);
      var heartCol = mixHex('#FF7EB6', primary, 0.25), heartHi = mixHex(heartCol, '#FFFFFF', 0.6);
      var tileCol = mixHex(mixHex(glow, '#8FF0D8', 0.45), '#FFFFFF', 0.3);

      // ─── timeline (fractions of dur) ───
      var T = isSuper
        ? { rumble: [0.02, 0.08], pop: [0.08, 0.15], squeak: [0.18, 0.8], txt: 0.2, kids: [0.27, 0.34, 0.41], kidLen: 0.07,
            shower: [0.47, 0.72], heart: [0.55, 0.75], happy: 0.84, bubbles: [0.03, 0.9] }
        : { rumble: [0.06, 0.2], pop: [0.2, 0.31], squeak: [0.35, 0.47, 0.74], txt: 0.36, kids: [], kidLen: 0,
            shower: null, heart: [0.5, 0.68], happy: 0.79, bubbles: [0.05, 0.86] };
      function ms(f) { return f * dur; }
      function prog(t, r) { return r ? clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)) : 0; }

      // ─── foam heart, in tub units (1 = half the tub's width; origin = centre of the rim, y down) ───
      var HB = -0.06, HTOP = isSuper ? -1.78 : -1.32;           // heart bottom tip (in the foam) / top lobes
      var HK = (HB - HTOP) / (HOUT.bot - HOUT.top), HCY = HTOP - HOUT.top * HK;
      var BR = isSuper ? 0.135 : 0.112;                            // foam-ball radius in the heart
      var hBalls = [];
      (function () {
        var per = HOUT.len * HK, K = Math.round(per / (BR * 1.38)), i, acc = 0, P = HOUT.pts, seg = [0];
        for (i = 1; i <= P.length; i++) { var a = P[i - 1], b = P[i % P.length]; acc += Math.sqrt(Math.pow(b[0] - a[0], 2) + Math.pow(b[1] - a[1], 2)); seg.push(acc); }
        var j = 0;
        for (i = 0; i < K; i++) {                  // rim balls, inset so the bumpy edge follows the heart
          var want = acc * i / K;
          while (seg[j + 1] < want) j++;
          var f = (want - seg[j]) / ((seg[j + 1] - seg[j]) || 1), A = P[j], B = P[(j + 1) % P.length];
          var x = lerp(A[0], B[0], f), y = lerp(A[1], B[1], f), tx = B[0] - A[0], ty = B[1] - A[1], tl = Math.sqrt(tx * tx + ty * ty) || 1;
          var nx = -ty / tl, ny = tx / tl;          // inward normal for a clockwise outline
          var r = BR * rnd(0.92, 1.08), ins = r * 0.72 / HK;
          hBalls.push({ tx: (x + nx * ins) * HK, ty: HCY + (y + ny * ins) * HK, r: r, rim: true });
        }
        var sp = BR * 1.55 / HK;                    // interior, on a hex grid
        for (var gy = HOUT.top, row = 0; gy < HOUT.bot; gy += sp * 0.87, row++)
          for (var gx = -16 + (row % 2) * sp * 0.5; gx <= 16; gx += sp)
            if (inHeart(gx, gy) && distOut(gx, gy) > BR * 1.25 / HK)
              hBalls.push({ tx: (gx + rnd(-0.15, 0.15) * sp) * HK, ty: HCY + (gy + rnd(-0.15, 0.15) * sp) * HK, r: BR * rnd(1.1, 1.3), rim: false });
        var ht = HTOP, hh = HB - HTOP;
        hBalls.forEach(function (b) {
          var hx = rnd(-0.78, 0.78);
          b.hx = hx; b.hy = -0.1 - rnd(0.05, 0.32) * Math.sqrt(Math.max(0, 1 - (hx / 0.9) * (hx / 0.9)));
          b.hr = rnd(0.11, 0.16);
          b.dl = clamp01(0.42 * (1 - (b.ty - ht) / hh) + rnd(-0.03, 0.03));   // the heart builds from its tip upward
          b.ph = rnd(0, TAU); b.rate = rnd(0.0015, 0.003); b.lift = rnd(0.15, 0.35);
        });
        hBalls.sort(function (a, b) { return a.ty - b.ty; });
      })();
      // the foam that stays in the tub: back rows (behind the duck) and the front row (over the rim)
      var fBack = [], fFront = [];
      (function () {
        var x;
        for (x = -0.93; x <= 0.94; x += 0.135) fBack.push({ x: x + rnd(-0.02, 0.02), y: -0.035 - 0.085 * Math.sqrt(Math.max(0, 1 - x * x)) + rnd(-0.02, 0.02), r: rnd(0.12, 0.17) });
        for (x = -0.66; x <= 0.67; x += 0.16) fBack.push({ x: x + rnd(-0.02, 0.02), y: -0.17 - 0.09 * (1 - x * x) + rnd(-0.02, 0.02), r: rnd(0.11, 0.15) });
        for (x = -0.97; x <= 0.98; x += 0.12) fFront.push({ x: x, y: 0.095 * Math.sqrt(Math.max(0, 1 - x * x)) - 0.03 + rnd(-0.012, 0.012), r: rnd(0.085, 0.12) });
        [[-0.52, 3], [0.18, 2], [0.7, 3]].forEach(function (d) {            // drips running down the side
          for (var k = 1; k <= d[1]; k++) fFront.push({ x: d[0] + rnd(-0.01, 0.01), y: 0.1 + k * 0.07, r: 0.075 - k * 0.012 });
        });
        fBack.concat(fFront).forEach(function (b) { b.ph = rnd(0, TAU); b.rate = rnd(0.0015, 0.0032); });
      })();

      // ─── canvas, DPR-aware, re-fitted on resize ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var back = document.createElement('canvas');
      var W = 0, H = 0, unit = 1, DPR = 1;
      var Lx = {};
      var SPR = {};

      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        var top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        var upU = -HTOP + BR + 0.12, downU = 1.12;
        var s = Math.min((H * 0.965 - top) / (upU + downU), W * 0.46 / 1.12, H * 0.3);
        var ry = top + upU * s + Math.max(0, H * 0.965 - top - (upU + downU) * s) * 0.5;
        Lx.s = s; Lx.cx = W * 0.5; Lx.ry = ry; Lx.top = top; Lx.halfU = W * 0.5 / s;
        Lx.topU = (top - ry) / s;                 // the clear line in tub units (negative)
        Lx.wide = Lx.halfU > 1.85;
      }

      // ─── sprites ───
      function mkCanvas(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
      function mkGlow(c0, c1, c2) {
        var c = mkCanvas(64, 64), g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, c0); gr.addColorStop(0.22, c1); gr.addColorStop(0.55, c2); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
      }
      function mkBall(c0, c1, c2, rim, hiA) {     // one foam bubble: shaded sphere with a soft rim and a highlight
        var S = Math.max(24, Math.ceil(0.36 * Lx.s * DPR)), c = mkCanvas(S, S), g = c.getContext('2d'), R = S / 2 - 1;
        var gr = g.createRadialGradient(S * 0.38, S * 0.36, R * 0.05, S / 2, S / 2, R);
        gr.addColorStop(0, c0); gr.addColorStop(0.62, c1); gr.addColorStop(1, c2);
        g.fillStyle = gr; g.beginPath(); g.arc(S / 2, S / 2, R, 0, TAU); g.fill();
        g.strokeStyle = rim; g.lineWidth = Math.max(1, R * 0.06); g.beginPath(); g.arc(S / 2, S / 2, R * 0.96, 0, TAU); g.stroke();
        g.fillStyle = 'rgba(255,255,255,' + hiA + ')'; g.beginPath(); g.ellipse(S * 0.36, S * 0.3, R * 0.26, R * 0.15, -0.6, 0, TAU); g.fill();
        g.fillStyle = 'rgba(255,255,255,' + (hiA * 0.7).toFixed(2) + ')'; g.beginPath(); g.arc(S * 0.62, S * 0.66, R * 0.07, 0, TAU); g.fill();
        return c;
      }
      function mkDisc(col) {
        var S = Math.max(24, Math.ceil(0.36 * Lx.s * DPR)), c = mkCanvas(S, S), g = c.getContext('2d');
        g.fillStyle = col; g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 1, 0, TAU); g.fill(); return c;
      }
      function mkBubble(hue0, rich) {             // iridescent soap bubble: clear body, rainbow rim, white glints
        var S = Math.max(32, Math.ceil(0.44 * Lx.s * DPR)), c = mkCanvas(S, S), g = c.getContext('2d'), m = S / 2, R = m - 1.5, i, a0, hue;
        var fg = g.createRadialGradient(m - R * 0.25, m - R * 0.3, R * 0.05, m, m, R);
        fg.addColorStop(0, 'rgba(255,255,255,.05)'); fg.addColorStop(0.72, 'rgba(255,255,255,.05)');
        fg.addColorStop(0.92, hexA(mixHex(glow, '#FFFFFF', 0.5), 0.16)); fg.addColorStop(1, 'rgba(255,255,255,.3)');
        g.fillStyle = fg; g.beginPath(); g.arc(m, m, R, 0, TAU); g.fill();
        if (rich) {                               // the shower's bubbles carry a faint rainbow sheen across the body
          for (i = 0; i < 6; i++) {
            g.fillStyle = 'hsla(' + Math.round((hue0 + i * 60) % 360) + ',95%,70%,.09)';
            g.beginPath(); g.arc(m, m, R * 0.9, i / 6 * TAU, (i + 1) / 6 * TAU); g.lineTo(m, m); g.closePath(); g.fill();
          }
        }
        g.lineWidth = Math.max(1.5, R * (rich ? 0.16 : 0.1));
        for (i = 0; i < 48; i++) {
          a0 = i / 48 * TAU; hue = Math.round((hue0 + i / 48 * (rich ? 360 : 540)) % 360);
          g.strokeStyle = 'hsla(' + hue + ',95%,' + (rich ? 64 : 68) + '%,' + ((rich ? 0.62 : 0.42) + 0.2 * Math.sin(a0 * 2 + hue0)).toFixed(2) + ')';
          g.beginPath(); g.arc(m, m, R * (rich ? 0.9 : 0.93), a0, a0 + TAU / 48 + 0.03); g.stroke();
        }
        g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = Math.max(1, R * 0.03);
        g.beginPath(); g.arc(m, m, R * 0.995, 0, TAU); g.stroke();
        g.lineCap = 'round';
        g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = Math.max(1.5, R * 0.12);
        g.beginPath(); g.arc(m, m, R * 0.72, Math.PI * 1.08, Math.PI * 1.38); g.stroke();
        g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(m - R * 0.18, m - R * 0.6, R * 0.07, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = Math.max(1, R * 0.06);
        g.beginPath(); g.arc(m, m, R * 0.78, Math.PI * 0.15, Math.PI * 0.4); g.stroke();
        return c;
      }
      function buildSprites() {
        SPR.ball = mkBall('#FFFFFF', '#FBF8FF', mixHex('#D9CCF2', primary, 0.15), 'rgba(170,150,215,.55)', 0.95);
        SPR.pink = mkBall('#FFF6FA', mixHex('#FFDDEC', heartCol, 0.15), mixHex('#F4A6CB', heartCol, 0.4), hexA(mixHex(heartCol, '#7A2A5A', 0.3), 0.35), 0.6);
        SPR.disc = mkDisc(mixHex('#9E8CC8', primary, 0.2));
        SPR.discP = mkDisc(mixHex(heartCol, '#7A2A5A', 0.35));
        SPR.bub = [mkBubble(190, 0), mkBubble(300, 0), mkBubble(40, 0), mkBubble(0, 1), mkBubble(120, 1), mkBubble(240, 1)];
      }
      var sprWarm = mkGlow('rgba(255,255,236,1)', 'rgba(255,234,165,.8)', 'rgba(255,208,115,.22)');
      var sprPink = mkGlow('rgba(255,250,252,1)', hexA(heartHi, 0.8), hexA(heartCol, 0.25));
      var sprCandle = mkGlow('rgba(255,250,220,1)', 'rgba(255,200,110,.7)', 'rgba(255,150,60,.18)');

      // ─── static scenery: wall tiles, floor, mat, props, the tub with its feet and faucet ───
      function buildLayers() {
        back.width = cv.width; back.height = cv.height;
        var b = back.getContext('2d'), s = Lx.s, cx = Lx.cx, ry = Lx.ry, i, j;
        b.setTransform(DPR, 0, 0, DPR, 0, 0);
        var floorY = ry + 0.9 * s;
        // tiled wall, fading out into the dark
        var tl = mkCanvas(W * DPR, H * DPR), tg = tl.getContext('2d');
        tg.setTransform(DPR, 0, 0, DPR, 0, 0);
        var ts = 0.3 * s, gw = Math.max(1, 0.012 * s), bandY = ry - 0.66 * s;
        var wg = tg.createLinearGradient(0, Lx.top, 0, floorY);
        wg.addColorStop(0, hexA(tileCol, 0.3)); wg.addColorStop(1, hexA(mixHex(tileCol, accent, 0.25), 0.5));
        tg.fillStyle = wg; tg.fillRect(0, Lx.top, W, floorY - Lx.top);
        for (j = 0; floorY - j * ts > Lx.top - ts; j++) {                    // square tiles: soft gloss + grout
          var yy = floorY - (j + 1) * ts;
          for (var xx = cx - Math.ceil(W / 2 / ts) * ts - ts * 0.5; xx < W; xx += ts) {
            var lum = 0.5 + 0.5 * Math.sin(xx * 0.37 + j * 1.7) * Math.sin(xx * 0.11 + j);
            tg.fillStyle = 'rgba(255,255,255,' + (0.03 + 0.05 * lum).toFixed(3) + ')';
            tg.beginPath(); roundRect(tg, xx + gw, yy + gw, ts - 2 * gw, ts - 2 * gw, ts * 0.12); tg.fill();
            tg.fillStyle = 'rgba(255,255,255,.12)';
            tg.beginPath(); tg.ellipse(xx + ts * 0.3, yy + ts * 0.24, ts * 0.16, ts * 0.06, -0.5, 0, TAU); tg.fill();
          }
        }
        tg.strokeStyle = 'rgba(18,8,32,.5)'; tg.lineWidth = gw;
        tg.beginPath();
        for (xx = cx - Math.ceil(W / 2 / ts) * ts - ts * 0.5; xx < W; xx += ts) { tg.moveTo(xx, Lx.top - ts); tg.lineTo(xx, floorY); }
        for (j = 0; floorY - j * ts > Lx.top - ts; j++) { tg.moveTo(0, floorY - j * ts); tg.lineTo(W, floorY - j * ts); }
        tg.stroke();
        // decorative border: a band of little diamonds at dado height
        var bc = mixHex(mixHex(accent, heartCol, 0.4), '#FFFFFF', 0.25);
        tg.fillStyle = hexA(mixHex(bc, '#2A1030', 0.45), 0.7); tg.fillRect(0, bandY - 0.055 * s, W, 0.11 * s);
        tg.fillStyle = hexA(bc, 0.75);
        for (xx = cx - Math.ceil(W / 2 / ts) * ts; xx < W + ts; xx += ts * 0.5) {
          tg.beginPath(); tg.moveTo(xx, bandY - 0.04 * s); tg.lineTo(xx + 0.04 * s, bandY); tg.lineTo(xx, bandY + 0.04 * s); tg.lineTo(xx - 0.04 * s, bandY); tg.closePath(); tg.fill();
        }
        tg.fillStyle = 'rgba(255,255,255,.3)'; tg.fillRect(0, bandY - 0.055 * s, W, Math.max(1, 0.01 * s));
        tg.globalCompositeOperation = 'destination-in';
        tg.save(); tg.translate(cx, ry - 0.15 * s); tg.scale(Math.min(W * 0.62, 2.7 * s), 1.75 * s);
        var fm = tg.createRadialGradient(0, 0, 0, 0, 0, 1);
        fm.addColorStop(0, 'rgba(0,0,0,1)'); fm.addColorStop(0.55, 'rgba(0,0,0,.75)'); fm.addColorStop(1, 'rgba(0,0,0,0)');
        tg.fillStyle = fm; tg.fillRect(-1, -1, 2, 2); tg.restore();
        tg.globalCompositeOperation = 'source-over';
        b.drawImage(tl, 0, 0, W, H);
        tl.width = tl.height = 0;
        // warm cosy light behind the tub
        b.save(); b.translate(cx, ry - 0.3 * s); b.scale(2.2 * s, 1.55 * s);
        var gg = b.createRadialGradient(0, 0, 0, 0, 0, 1);
        gg.addColorStop(0, hexA(accent, 0.26)); gg.addColorStop(0.45, hexA(mixHex(accent, primary, 0.5), 0.12)); gg.addColorStop(1, hexA(primary, 0));
        b.fillStyle = gg; b.beginPath(); b.arc(0, 0, 1, 0, TAU); b.fill(); b.restore();
        // floor: soft tiles fading out
        var fg = b.createLinearGradient(0, floorY, 0, H);
        fg.addColorStop(0, hexA(mixHex(tileCol, '#2A1838', 0.7), 0.85)); fg.addColorStop(1, 'rgba(10,6,16,0)');
        b.fillStyle = fg; b.fillRect(0, floorY, W, H - floorY);
        b.strokeStyle = hexA(tileCol, 0.12); b.lineWidth = 1;
        for (i = -12; i <= 12; i++) {
          b.beginPath(); b.moveTo(cx + i * 0.32 * s, floorY); b.lineTo(cx + i * 0.55 * s, H); b.stroke();
        }
        for (i = 1; i < 6; i++) { var fy2 = floorY + Math.pow(i / 6, 1.5) * (H - floorY); b.beginPath(); b.moveTo(0, fy2); b.lineTo(W, fy2); b.stroke(); }
        b.fillStyle = hexA(mixHex(tileCol, accent, 0.5), 0.35); b.fillRect(0, floorY - 1, W, Math.max(1.5, 0.012 * s));
        // fluffy bath mat with the tub's shadow
        var matC = mixHex(mixHex(accent, primary, 0.35), '#FFFFFF', 0.25);
        b.save(); b.translate(cx, floorY + 0.06 * s);
        var matR = Math.min(1.25 * s, W / 2 - 0.05 * s - 4);                  // keep the whole mat on screen
        b.fillStyle = hexA(mixHex(matC, '#2A1030', 0.55), 0.9); fluff(b, 0, 0.012 * s, matR + 0.02 * s, 0.135 * s, 28, 0.03 * s); b.fill();
        var mg = b.createLinearGradient(0, -0.12 * s, 0, 0.12 * s);
        mg.addColorStop(0, mixHex(matC, '#FFFFFF', 0.3)); mg.addColorStop(1, mixHex(matC, '#5A2A60', 0.25));
        b.fillStyle = mg; fluff(b, 0, 0, matR, 0.12 * s, 28, 0.03 * s); b.fill();
        b.strokeStyle = 'rgba(255,255,255,.45)'; b.lineWidth = Math.max(1, 0.012 * s); b.setLineDash([0.04 * s, 0.035 * s]);
        b.beginPath(); b.ellipse(0, 0, matR - 0.2 * s, 0.075 * s, 0, 0, TAU); b.stroke(); b.setLineDash([]);
        b.fillStyle = 'rgba(30,10,40,.35)'; b.beginPath(); b.ellipse(0, -0.02 * s, 0.95 * s, 0.06 * s, 0, 0, TAU); b.fill();
        b.restore();
        if (Lx.wide) { drawTowel(b, cx - 1.62 * s, ry - 1.02 * s, s); drawShelf(b, cx + 1.62 * s, ry - 0.78 * s, s); }
        // ── the tub ──
        b.save(); b.translate(cx, ry); b.scale(s, s);
        b.lineJoin = 'round'; b.lineCap = 'round';
        drawFaucet(b);
        clawFoot(b, -1); clawFoot(b, 1);
        // body
        tubPath(b);
        b.lineWidth = 0.045; b.strokeStyle = mixHex(tubDark, '#1A0A28', 0.5); b.stroke();
        var bg = b.createLinearGradient(0, 0, 0, 0.7);
        bg.addColorStop(0, tubLight); bg.addColorStop(0.3, tubCol); bg.addColorStop(1, tubDark);
        b.fillStyle = bg; b.fill();
        b.save(); b.clip();
        var hg = b.createLinearGradient(-1, 0, 1, 0);
        hg.addColorStop(0, 'rgba(40,10,60,.28)'); hg.addColorStop(0.22, 'rgba(40,10,60,0)'); hg.addColorStop(0.78, 'rgba(40,10,60,0)'); hg.addColorStop(1, 'rgba(40,10,60,.3)');
        b.fillStyle = hg; b.fillRect(-1.1, -0.2, 2.2, 1);
        b.strokeStyle = 'rgba(255,255,255,.5)'; b.lineWidth = 0.05;                 // glossy streak
        b.beginPath(); b.moveTo(-0.78, 0.16); b.quadraticCurveTo(-0.74, 0.42, -0.52, 0.53); b.stroke();
        b.strokeStyle = 'rgba(255,255,255,.3)'; b.lineWidth = 0.022;
        b.beginPath(); b.moveTo(-0.62, 0.15); b.quadraticCurveTo(-0.6, 0.3, -0.5, 0.38); b.stroke();
        // gold pinstripe + a row of little painted hearts
        b.strokeStyle = '#E8B64A'; b.lineWidth = 0.018;
        b.beginPath(); b.ellipse(0, 0.075, 0.97, 0.12, 0, 0.12, Math.PI - 0.12); b.stroke();
        b.strokeStyle = 'rgba(255,240,190,.6)'; b.lineWidth = 0.007;
        b.beginPath(); b.ellipse(0, 0.07, 0.97, 0.12, 0, 0.2, Math.PI - 0.2); b.stroke();
        for (i = -3; i <= 3; i++) {
          b.fillStyle = i % 2 ? hexA(tubLight, 0.8) : hexA(mixHex(heartCol, '#FFFFFF', 0.4), 0.8);
          heartShape(b, i * 0.2, 0.36 + 0.02 * Math.abs(i) * Math.abs(i) * 0.25, 0.035 + (i === 0 ? 0.015 : 0)); b.fill();
        }
        b.restore();
        // the tub's inside + back rim (the foam covers most of it)
        b.fillStyle = mixHex(tubLight, '#FFFFFF', 0.4);
        b.beginPath(); b.ellipse(0, 0, 1.0, 0.1, 0, 0, TAU); b.fill();
        b.strokeStyle = '#F6EEF8'; b.lineWidth = 0.07;
        b.beginPath(); b.ellipse(0, 0, 1.0, 0.1, 0, Math.PI, TAU); b.stroke();
        b.restore();
      }
      function roundRect(c, x, y, w, h, r) {
        c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
        c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
        c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
      }
      function fluff(c, x0, y0, rx, ry, n, bump) {
        c.beginPath();
        for (var k = 0; k <= n; k++) {
          var a = k / n * TAU, x = x0 + Math.cos(a) * rx, y = y0 + Math.sin(a) * ry;
          if (!k) c.moveTo(x, y);
          else { var am = (k - 0.5) / n * TAU; c.quadraticCurveTo(x0 + Math.cos(am) * (rx + bump), y0 + Math.sin(am) * (ry + bump * ry / rx * 2), x, y); }
        }
        c.closePath();
      }
      function tubPath(c) {
        c.beginPath();
        c.moveTo(-1.0, 0);
        c.bezierCurveTo(-1.04, 0.3, -0.92, 0.62, -0.62, 0.67);
        c.quadraticCurveTo(0, 0.72, 0.62, 0.67);
        c.bezierCurveTo(0.92, 0.62, 1.04, 0.3, 1.0, 0);
        c.ellipse(0, 0, 1.0, 0.1, 0, 0, Math.PI);
        c.closePath();
      }
      function goldGrad(c, y0, y1) {
        var g = c.createLinearGradient(0, y0, 0, y1);
        g.addColorStop(0, '#FFF0B8'); g.addColorStop(0.45, '#F2C452'); g.addColorStop(1, '#A8701C'); return g;
      }
      function clawFoot(c, sd) {
        c.save(); c.scale(sd, 1);
        c.beginPath();
        c.moveTo(0.48, 0.62);
        c.bezierCurveTo(0.56, 0.74, 0.72, 0.7, 0.75, 0.8);
        c.quadraticCurveTo(0.8, 0.88, 0.74, 0.93);
        c.lineTo(0.56, 0.93);
        c.quadraticCurveTo(0.54, 0.86, 0.6, 0.82);
        c.quadraticCurveTo(0.52, 0.76, 0.42, 0.66);
        c.closePath();
        c.fillStyle = goldGrad(c, 0.6, 0.94); c.fill();
        c.lineWidth = 0.02; c.strokeStyle = '#6B4410'; c.stroke();
        c.strokeStyle = 'rgba(255,250,220,.75)'; c.lineWidth = 0.014;
        c.beginPath(); c.moveTo(0.52, 0.66); c.quadraticCurveTo(0.6, 0.73, 0.7, 0.74); c.stroke();
        // ball and toes
        c.fillStyle = goldGrad(c, 0.84, 0.95);
        for (var k = 0; k < 3; k++) { c.beginPath(); c.arc(0.6 + k * 0.065, 0.915, 0.034, 0, TAU); c.fill(); c.stroke(); }
        c.restore();
      }
      function drawFaucet(c) {
        var G = goldGrad(c, -0.6, 0.1);
        c.lineCap = 'round';
        c.strokeStyle = '#6B4410'; c.lineWidth = 0.085;
        c.beginPath(); c.moveTo(-0.95, 0.0); c.lineTo(-0.95, -0.44); c.quadraticCurveTo(-0.95, -0.6, -0.85, -0.6); c.quadraticCurveTo(-0.76, -0.6, -0.76, -0.49); c.stroke();
        c.strokeStyle = G; c.lineWidth = 0.055; c.stroke();
        c.strokeStyle = 'rgba(255,250,220,.8)'; c.lineWidth = 0.016;
        c.beginPath(); c.moveTo(-0.965, -0.05); c.lineTo(-0.965, -0.44); c.quadraticCurveTo(-0.965, -0.585, -0.86, -0.585); c.stroke();
        // spout mouth
        c.fillStyle = '#7A5014'; c.beginPath(); c.ellipse(-0.76, -0.46, 0.04, 0.018, 0, 0, TAU); c.fill();
        // two little taps (hot / cold)
        for (var k = 0; k < 2; k++) {
          var tx = -0.95 + (k ? 0.1 : -0.1), ty = -0.22;
          c.strokeStyle = '#6B4410'; c.lineWidth = 0.05; c.beginPath(); c.moveTo(-0.95, ty); c.lineTo(tx, ty); c.stroke();
          c.strokeStyle = G; c.lineWidth = 0.028; c.stroke();
          c.fillStyle = G; c.beginPath(); c.arc(tx, ty - 0.02, 0.038, 0, TAU); c.fill(); c.lineWidth = 0.014; c.strokeStyle = '#6B4410'; c.stroke();
          c.fillStyle = k ? '#5AA9FF' : '#FF6B7A'; c.beginPath(); c.arc(tx, ty - 0.02, 0.016, 0, TAU); c.fill();
        }
      }
      function drawTowel(c, x, y, s) {
        c.save(); c.translate(x, y);
        var tc = mixHex(mixHex(primary, '#FF9CC8', 0.5), '#FFFFFF', 0.3);
        c.strokeStyle = '#E8B64A'; c.lineWidth = 0.025 * s;
        c.beginPath(); c.arc(0, -0.06 * s, 0.11 * s, 0, TAU); c.stroke();
        c.fillStyle = '#C9902E'; c.beginPath(); c.arc(0, -0.18 * s, 0.035 * s, 0, TAU); c.fill();
        var tg = c.createLinearGradient(-0.2 * s, 0, 0.2 * s, 0);
        tg.addColorStop(0, mixHex(tc, '#4A2050', 0.35)); tg.addColorStop(0.45, tc); tg.addColorStop(1, mixHex(tc, '#4A2050', 0.25));
        c.fillStyle = tg;
        // towel body with a soft wavy hem
        c.beginPath(); c.moveTo(-0.13 * s, 0.03 * s); c.quadraticCurveTo(0, -0.03 * s, 0.13 * s, 0.03 * s);
        c.quadraticCurveTo(0.19 * s, 0.3 * s, 0.17 * s, 0.62 * s);
        c.quadraticCurveTo(0.09 * s, 0.67 * s, 0.0, 0.63 * s); c.quadraticCurveTo(-0.09 * s, 0.67 * s, -0.17 * s, 0.62 * s);
        c.quadraticCurveTo(-0.19 * s, 0.3 * s, -0.13 * s, 0.03 * s); c.closePath(); c.fill();
        c.save(); c.clip();
        c.strokeStyle = hexA(mixHex(tc, '#4A2050', 0.5), 0.35); c.lineWidth = 0.02 * s;    // soft folds
        c.beginPath(); c.moveTo(-0.06 * s, 0.05 * s); c.quadraticCurveTo(-0.08 * s, 0.35 * s, -0.07 * s, 0.64 * s);
        c.moveTo(0.075 * s, 0.05 * s); c.quadraticCurveTo(0.09 * s, 0.35 * s, 0.085 * s, 0.64 * s); c.stroke();
        c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(-0.03 * s, 0, 0.05 * s, 0.7 * s);
        c.fillStyle = hexA(mixHex(tc, '#4A2050', 0.3), 0.6); c.fillRect(-0.2 * s, 0, 0.4 * s, 0.1 * s);   // fold-over at the ring
        c.fillStyle = hexA('#FFFFFF', 0.6);
        c.fillRect(-0.2 * s, 0.47 * s, 0.4 * s, 0.03 * s); c.fillRect(-0.2 * s, 0.525 * s, 0.4 * s, 0.014 * s);
        c.restore();
        c.fillStyle = hexA(mixHex(heartCol, '#FFFFFF', 0.3), 0.9); heartShape(c, 0, 0.3 * s, 0.055 * s); c.fill();
        c.restore();
      }
      function drawShelf(c, x, y, s) {
        c.save(); c.translate(x, y);
        c.fillStyle = '#6E4526'; c.fillRect(-0.36 * s, 0, 0.72 * s, 0.05 * s);
        c.fillStyle = '#8E5E36'; c.fillRect(-0.36 * s, 0, 0.72 * s, 0.015 * s);
        c.fillStyle = '#4E2F18'; c.fillRect(-0.26 * s, 0.05 * s, 0.03 * s, 0.09 * s); c.fillRect(0.23 * s, 0.05 * s, 0.03 * s, 0.09 * s);
        // candles
        [[-0.2, 0.2], [-0.07, 0.13]].forEach(function (cd) {
          var cg = c.createLinearGradient(cd[0] * s - 0.05 * s, 0, cd[0] * s + 0.05 * s, 0);
          cg.addColorStop(0, '#E9D9C4'); cg.addColorStop(0.4, '#FFF8EC'); cg.addColorStop(1, '#D6C2A8');
          c.fillStyle = cg; c.fillRect(cd[0] * s - 0.045 * s, -cd[1] * s, 0.09 * s, cd[1] * s);
          c.fillStyle = '#FFFDF6'; c.beginPath(); c.ellipse(cd[0] * s, -cd[1] * s, 0.045 * s, 0.012 * s, 0, 0, TAU); c.fill();
          c.strokeStyle = '#3A2A20'; c.lineWidth = Math.max(1, 0.008 * s); c.beginPath(); c.moveTo(cd[0] * s, -cd[1] * s); c.lineTo(cd[0] * s, -cd[1] * s - 0.03 * s); c.stroke();
        });
        // little potted plant
        c.fillStyle = mixHex(accent, '#C0603A', 0.5);
        c.beginPath(); c.moveTo(0.12 * s, -0.12 * s); c.lineTo(0.3 * s, -0.12 * s); c.lineTo(0.27 * s, 0); c.lineTo(0.15 * s, 0); c.closePath(); c.fill();
        for (var k = 0; k < 6; k++) {
          var la = -Math.PI / 2 + (k - 2.5) * 0.42;
          c.fillStyle = k % 2 ? '#4FB36E' : '#3E9A5C';
          c.beginPath(); c.ellipse(0.21 * s + Math.cos(la) * 0.08 * s, -0.14 * s + Math.sin(la) * 0.09 * s, 0.055 * s, 0.03 * s, la, 0, TAU); c.fill();
        }
        c.restore();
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
        buildSprites();
        buildLayers();
      }
      fit();
      window.addEventListener('resize', fit);

      // ─── gradients in duck space (made once) ───
      var DUCK_G = (function () { var g = ctx.createLinearGradient(0, -0.8, 0, 0.12); g.addColorStop(0, '#FFF6A8'); g.addColorStop(0.35, '#FFE04A'); g.addColorStop(0.8, '#FFC92A'); g.addColorStop(1, '#F2A51E'); return g; })();
      var KID_G = (function () { var g = ctx.createLinearGradient(0, -0.75, 0, 0.1); g.addColorStop(0, '#FFFBD0'); g.addColorStop(0.45, '#FFEB7A'); g.addColorStop(1, '#F7C640'); return g; })();
      var BILL_G = (function () { var g = ctx.createLinearGradient(0, -0.64, 0, -0.42); g.addColorStop(0, '#FFB24D'); g.addColorStop(0.6, '#FF8A1F'); g.addColorStop(1, '#E9650E'); return g; })();
      var DLINE = '#8A4A0C';
      var HEART_G = (function () { var g = ctx.createLinearGradient(0, -12, 0, 17); g.addColorStop(0, mixHex('#FFE3F0', heartCol, 0.2)); g.addColorStop(1, mixHex('#F59CC6', heartCol, 0.45)); return g; })();

      // ─── particles ───
      var bubbles = [];
      function addBubble(at, x, y0, sp, r, popU, kind) {
        bubbles.push({ at: at, x: x, y0: y0, sp: sp, r: r, popU: popU, ph: rnd(0, TAU), wob: rnd(0.03, 0.07), k: kind, spin: rnd(-1, 1) });
      }
      var NBB = isSuper ? 18 : 26, bi;
      for (bi = 0; bi < NBB; bi++) {
        var bAt = lerp(T.bubbles[0], T.bubbles[1], bi / NBB) + rnd(-0.01, 0.01), r0 = rnd(0.06, 0.15);
        addBubble(bAt, rnd(-0.85, 0.85), -0.18, rnd(0.45, 0.7), r0, rnd(0, 1), bi % 3);
      }
      if (isSuper) for (bi = 0; bi < 60; bi++) {           // the rainbow shower: from the floor and the tub, across the whole room
        var sAt = lerp(T.shower[0], T.shower[1], bi / 60) + rnd(-0.01, 0.01);
        addBubble(sAt, (bi % 2 ? 1 : -1) * rnd(0.05, 1), bi % 3 ? 1.0 : -0.15, rnd(0.85, 1.3), rnd(0.07, 0.19), rnd(0, 1), 3 + bi % 3);
      }
      var splash = [];
      for (var sp0 = 0; sp0 < 11; sp0++) splash.push({ vx: rnd(-0.6, 0.6), vy: rnd(-1.5, -0.8), r: rnd(0.04, 0.08), ph: rnd(0, TAU) });
      var kids = [];
      for (var kd = 0; kd < T.kids.length; kd++) kids.push({ x: [-0.05, -0.34, -0.63][kd], at: T.kids[kd], ph: rnd(0, TAU) });
      var duckX = isSuper ? 0.62 : -0.02, duckDir = isSuper ? -1 : 1, DS = isSuper ? 0.68 : 0.8, KS = 0.42;

      // ─── praise + points ───
      var txt = document.createElement('div');
      txt.dir = 'rtl';
      txt.textContent = praise;
      txt.style.cssText =
        'position:absolute;left:50%;top:13%;transform:translate(-50%,-50%) scale(0);opacity:0;' +
        'font-weight:900;white-space:nowrap;text-align:center;will-change:transform,opacity;' +
        'color:' + textCol + ';font-size:' + (isSuper ? 'clamp(34px,8vw,84px)' : 'clamp(28px,5.6vw,58px)') + ';' +
        'text-shadow:0 0 18px ' + hexA(heartCol, 0.95) + ',0 0 46px ' + hexA(glow, 0.55) + ',0 2px 5px rgba(0,0,0,.45)';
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

      // ─── drawing helpers (tub units) ───
      function glowDot(img, x, y, r, a) {
        if (a <= 0 || r <= 0) return;
        ctx.globalAlpha = a > 1 ? 1 : a;
        ctx.drawImage(img, x - r, y - r, r * 2, r * 2);
        ctx.globalAlpha = 1;
      }
      function ball(img, x, y, r) { ctx.drawImage(img, x - r, y - r, r * 2, r * 2); }

      // the rubber duck, facing +x, waterline y = 0. st: sq (squeak squash), open, happy, blink
      function duckBody(c) {
        c.beginPath();
        c.moveTo(-0.5, -0.42);
        c.quadraticCurveTo(-0.58, -0.1, -0.36, 0.03);
        c.bezierCurveTo(-0.14, 0.13, 0.3, 0.13, 0.45, -0.04);
        c.bezierCurveTo(0.53, -0.15, 0.45, -0.3, 0.3, -0.33);
        c.bezierCurveTo(0.1, -0.31, -0.18, -0.24, -0.32, -0.27);
        c.quadraticCurveTo(-0.42, -0.3, -0.5, -0.42);
        c.closePath();
        c.moveTo(0.46, -0.57); c.arc(0.21, -0.57, 0.25, 0, TAU);
      }
      function squeakLines(x, y, q, sc, dir) {
        if (q <= 0 || q >= 1) return;
        ctx.lineCap = 'round';
        var f = sc / 0.6;
        for (var k = -1; k <= 1; k++) {
          var a = k * 0.6 - 0.2, r0 = 0.08 + 0.12 * easeOut(q), r1 = r0 + 0.13 * (1 - q * 0.5);
          ctx.strokeStyle = hexA(k ? '#FFFFFF' : accent, 1 - q);
          ctx.lineWidth = 0.035 * f;
          ctx.beginPath(); ctx.moveTo(x + dir * Math.cos(a) * r0 * f, y + Math.sin(a) * r0 * f);
          ctx.lineTo(x + dir * Math.cos(a) * r1 * f, y + Math.sin(a) * r1 * f); ctx.stroke();
        }
      }
      function drawDuck(x, y, sc, dir, rot, st) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc * dir, sc);
        ctx.translate(0, 0.05); ctx.scale(1 + 0.1 * st.sq, 1 - 0.1 * st.sq); ctx.translate(0, -0.05);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        duckBody(ctx);
        ctx.lineWidth = 0.05; ctx.strokeStyle = DLINE; ctx.stroke();
        ctx.fillStyle = DUCK_G; ctx.fill();
        ctx.save(); duckBody(ctx); ctx.clip();
        ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(0.12, -0.73, 0.09, 0.04, -0.35, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(0.28, -0.15, 0.05, 0.1, -0.5, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(230,140,20,.22)'; ctx.beginPath(); ctx.ellipse(-0.1, 0.05, 0.45, 0.08, 0, 0, TAU); ctx.fill();
        ctx.restore();
        // wing
        ctx.beginPath(); ctx.moveTo(0.02, -0.2);
        ctx.bezierCurveTo(-0.02, -0.33, -0.28, -0.34, -0.36, -0.2);
        ctx.quadraticCurveTo(-0.22, -0.05, 0.02, -0.2); ctx.closePath();
        ctx.fillStyle = '#FFE873'; ctx.fill(); ctx.lineWidth = 0.025; ctx.strokeStyle = hexA(DLINE, 0.7); ctx.stroke();
        ctx.strokeStyle = 'rgba(200,120,10,.45)'; ctx.lineWidth = 0.016;
        ctx.beginPath(); ctx.moveTo(-0.08, -0.2); ctx.quadraticCurveTo(-0.18, -0.17, -0.26, -0.2); ctx.stroke();
        // bill (opens on a squeak)
        var o = st.open;
        ctx.fillStyle = '#C24A10';
        if (o > 0.03) { ctx.beginPath(); ctx.ellipse(0.5, -0.5 + o * 0.03, 0.09, 0.025 + o * 0.04, 0.1, 0, TAU); ctx.fill(); }
        ctx.fillStyle = BILL_G; ctx.strokeStyle = DLINE; ctx.lineWidth = 0.022;
        ctx.beginPath(); ctx.moveTo(0.39, -0.5);
        ctx.quadraticCurveTo(0.58, -0.49 + o * 0.08, 0.66, -0.46 + o * 0.11);
        ctx.quadraticCurveTo(0.54, -0.41 + o * 0.08, 0.38, -0.45);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0.38, -0.61);
        ctx.bezierCurveTo(0.5, -0.65, 0.68, -0.6, 0.7, -0.52);
        ctx.quadraticCurveTo(0.6, -0.48 - o * 0.02, 0.39, -0.5);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,240,200,.75)'; ctx.beginPath(); ctx.ellipse(0.52, -0.6, 0.06, 0.014, -0.15, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(140,60,10,.7)'; ctx.beginPath(); ctx.ellipse(0.47, -0.585, 0.012, 0.007, -0.2, 0, TAU); ctx.fill();
        // blush
        ctx.fillStyle = 'rgba(255,120,140,.55)'; ctx.beginPath(); ctx.ellipse(0.2, -0.46, 0.065, 0.036, 0, 0, TAU); ctx.fill();
        // eye
        var ex = 0.24, ey = -0.62;
        ctx.lineCap = 'round';
        if (st.happy) {
          ctx.strokeStyle = '#2A1408'; ctx.lineWidth = 0.032;
          ctx.beginPath(); ctx.arc(ex, ey + 0.03, 0.06, Math.PI + 0.4, TAU - 0.4); ctx.stroke();
        } else {
          var bl = Math.max(0.1, st.blink);
          ctx.save(); ctx.beginPath(); ctx.ellipse(ex, ey, 0.068, 0.082 * bl, 0, 0, TAU); ctx.clip();
          var eg = ctx.createRadialGradient(ex - 0.015, ey - 0.02, 0.005, ex, ey, 0.085);
          eg.addColorStop(0, '#5A3A2A'); eg.addColorStop(0.55, '#21120C'); eg.addColorStop(1, '#0E0704');
          ctx.fillStyle = eg; ctx.fillRect(ex - 0.08, ey - 0.09, 0.16, 0.18);
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath(); ctx.arc(ex + 0.018, ey - 0.03, 0.026, 0, TAU); ctx.fill();
          ctx.beginPath(); ctx.arc(ex - 0.022, ey + 0.028, 0.012, 0, TAU); ctx.fill();
          ctx.restore();
          ctx.strokeStyle = '#2A1408'; ctx.lineWidth = 0.018;
          ctx.beginPath(); ctx.moveTo(ex + 0.05, ey - 0.06); ctx.lineTo(ex + 0.085, ey - 0.085); ctx.moveTo(ex + 0.064, ey - 0.042); ctx.lineTo(ex + 0.1, ey - 0.058); ctx.stroke();
        }
        ctx.restore();
      }
      // fluffy duckling: round fuzzy body + big head with a curl of down, facing +x
      function kidPath(c) {
        var k, n = 16;
        c.beginPath();
        for (k = 0; k <= n; k++) {
          var a = k / n * TAU, x = -0.05 + Math.cos(a) * 0.4, y = -0.16 + Math.sin(a) * 0.27;
          if (!k) c.moveTo(x, y); else { var am = (k - 0.5) / n * TAU; c.quadraticCurveTo(-0.05 + Math.cos(am) * 0.44, -0.16 + Math.sin(am) * 0.31, x, y); }
        }
        c.closePath();
        for (k = 0; k <= n; k++) {
          var b = k / n * TAU, hx = 0.16 + Math.cos(b) * 0.29, hy = -0.6 + Math.sin(b) * 0.28;
          if (!k) c.moveTo(hx, hy); else { var bm = (k - 0.5) / n * TAU; c.quadraticCurveTo(0.16 + Math.cos(bm) * 0.32, -0.6 + Math.sin(bm) * 0.31, hx, hy); }
        }
        c.closePath();
      }
      function drawKid(x, y, sc, rot, st) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
        ctx.translate(0, 0.05); ctx.scale(1 + 0.12 * st.sq, 1 - 0.12 * st.sq); ctx.translate(0, -0.05);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        // tuft of down on the head
        ctx.strokeStyle = DLINE; ctx.lineWidth = 0.075;
        ctx.beginPath(); ctx.moveTo(0.12, -0.86); ctx.quadraticCurveTo(0.08, -1.0, 0.2, -0.99); ctx.moveTo(0.2, -0.87); ctx.quadraticCurveTo(0.26, -0.98, 0.33, -0.92); ctx.stroke();
        ctx.strokeStyle = '#FFE873'; ctx.lineWidth = 0.035; ctx.stroke();
        kidPath(ctx);
        ctx.lineWidth = 0.06; ctx.strokeStyle = DLINE; ctx.stroke();
        ctx.fillStyle = KID_G; ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(0.06, -0.78, 0.1, 0.045, -0.4, 0, TAU); ctx.fill();
        // stubby wing
        ctx.fillStyle = '#FFE36A'; ctx.beginPath(); ctx.ellipse(-0.12, -0.18, 0.16, 0.1, -0.35, 0, TAU); ctx.fill();
        ctx.strokeStyle = hexA(DLINE, 0.55); ctx.lineWidth = 0.025; ctx.stroke();
        // little bill
        var o = st.open;
        ctx.fillStyle = BILL_G; ctx.strokeStyle = DLINE; ctx.lineWidth = 0.03;
        ctx.beginPath(); ctx.moveTo(0.4, -0.6); ctx.quadraticCurveTo(0.58, -0.6, 0.6, -0.53); ctx.quadraticCurveTo(0.52, -0.5, 0.4, -0.52); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0.4, -0.52); ctx.quadraticCurveTo(0.52, -0.5 + o * 0.08, 0.56, -0.48 + o * 0.1); ctx.quadraticCurveTo(0.48, -0.44 + o * 0.06, 0.4, -0.48); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,120,140,.6)'; ctx.beginPath(); ctx.ellipse(0.2, -0.45, 0.07, 0.04, 0, 0, TAU); ctx.fill();
        if (st.happy) {
          ctx.strokeStyle = '#2A1408'; ctx.lineWidth = 0.045;
          ctx.beginPath(); ctx.arc(0.25, -0.6, 0.065, Math.PI + 0.4, TAU - 0.4); ctx.stroke();
        } else {
          ctx.fillStyle = '#1C0F08'; ctx.beginPath(); ctx.ellipse(0.25, -0.62, 0.075, 0.088, 0, 0, TAU); ctx.fill();
          ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(0.27, -0.655, 0.03, 0, TAU); ctx.fill();
          ctx.beginPath(); ctx.arc(0.225, -0.59, 0.013, 0, TAU); ctx.fill();
        }
        ctx.restore();
      }
      function squeakAmt(t, list, len) {        // 0 … 1 … 0 around each squeak
        var v = 0;
        for (var i = 0; i < list.length; i++) { var q = (t - ms(list[i])) / len; if (q > 0 && q < 1) v = Math.max(v, Math.sin(q * Math.PI)); }
        return v;
      }
      function squeakPhase(t, list, len) {
        for (var i = 0; i < list.length; i++) { var q = (t - ms(list[i])) / len; if (q > 0 && q < 1) return q; }
        return -1;
      }

      var raf = 0, killed = false, t0 = performance.now();
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280);
        cv.style.opacity = Math.min(clamp01(t / 220), gFade).toFixed(3);
        ctx.clearRect(0, 0, W, H);
        var s = Lx.s, i, k, q, b;

        ctx.drawImage(back, 0, 0, W, H);
        ctx.save(); ctx.translate(Lx.cx, Lx.ry); ctx.scale(s, s);

        // candle flames (wide screens)
        if (Lx.wide) {
          var fx0 = 1.62;
          [[-0.2, 0.2], [-0.07, 0.13]].forEach(function (cd, ci) {
            var fx = fx0 + cd[0], fy = -0.78 - cd[1] - 0.06, fl = 1 + 0.12 * Math.sin(t * 0.023 + ci * 2) + 0.06 * Math.sin(t * 0.051 + ci);
            ctx.globalCompositeOperation = 'lighter';
            glowDot(sprCandle, fx, fy, 0.3 * fl, 0.55);
            ctx.globalCompositeOperation = 'source-over';
            ctx.fillStyle = '#FFD25A';
            ctx.beginPath(); ctx.moveTo(fx, fy - 0.07 * fl); ctx.quadraticCurveTo(fx + 0.032, fy, fx, fy + 0.025); ctx.quadraticCurveTo(fx - 0.032, fy, fx, fy - 0.07 * fl); ctx.fill();
            ctx.fillStyle = '#FFFBE6'; ctx.beginPath(); ctx.ellipse(fx, fy + 0.005, 0.012, 0.022, 0, 0, TAU); ctx.fill();
          });
        }

        // faucet drip
        var dq = ((t + 300) % 1100) / 1100;
        if (dq < 0.55 && (!isSuper || t < ms(T.kids[2]) - 300)) {
          var dy = -0.44 + 0.3 * Math.pow(dq / 0.55, 2), da = dq < 0.08 ? dq / 0.08 : 1;
          ctx.fillStyle = hexA('#DDF2FF', 0.85 * da);
          ctx.beginPath(); ctx.moveTo(-0.76, dy - 0.04); ctx.quadraticCurveTo(-0.735, dy, -0.76, dy + 0.018); ctx.quadraticCurveTo(-0.785, dy, -0.76, dy - 0.04); ctx.fill();
        }

        // ── foam: back rows ──
        var rumble = prog(t, T.rumble), rumbleA = rumble > 0 && rumble < 1 ? Math.sin(rumble * Math.PI) : 0;
        var popQ = prog(t, T.pop);
        function wob(bb, amp) {
          var jig = rumbleA * Math.max(0, 1 - Math.abs(bb.x - duckX) / 0.45);
          return { x: bb.x + 0.008 * Math.sin(t * bb.rate + bb.ph),
                   y: bb.y + 0.006 * Math.sin(t * bb.rate * 1.3 + bb.ph) - jig * 0.05 * Math.abs(Math.sin(t * 0.03 + bb.ph)),
                   r: bb.r * (1 + amp * Math.sin(t * bb.rate * 1.7 + bb.ph)) };
        }
        var Pb = fBack.map(function (bb) { return wob(bb, 0.035); });
        for (i = 0; i < Pb.length; i++) ball(SPR.disc, Pb[i].x, Pb[i].y, Pb[i].r * 1.09);

        // ── foam heart: balls lift out of the heap and settle into a heart ──
        var hp = prog(t, T.heart), hDone = clamp01((t - ms(T.heart[1])) / 300);
        var beat = hDone > 0 ? 1 + 0.03 * Math.pow(Math.max(0, Math.sin((t - ms(T.heart[1])) * 0.0105)), 4) : 1;
        var HP = [];
        for (i = 0; i < hBalls.length; i++) {
          b = hBalls[i];
          var e = clamp01((hp - b.dl) / 0.55), ee = easeInOut(e);
          var bx = lerp(b.hx, b.tx * beat, ee), by = lerp(b.hy, HCY + (b.ty - HCY) * beat, ee) - Math.sin(Math.PI * ee) * b.lift;
          var jig2 = rumbleA * Math.max(0, 1 - Math.abs(b.hx - duckX) / 0.45) * (1 - ee);
          bx += 0.008 * Math.sin(t * b.rate + b.ph);
          by += 0.006 * Math.sin(t * b.rate * 1.3 + b.ph) - jig2 * 0.06 * Math.abs(Math.sin(t * 0.03 + b.ph));
          HP.push({ x: bx, y: by, r: lerp(b.hr, b.r, ee) * (1 + 0.03 * Math.sin(t * b.rate * 1.7 + b.ph)), e: ee });
        }
        if (hDone > 0 || hp > 0.6) {               // a soft pink glow behind the finished heart
          var gA = Math.max(hDone, clamp01((hp - 0.6) / 0.4));
          var hR = Math.min((HB - HTOP) * 0.72, HCY + 0.1 - Lx.topU);
          ctx.globalCompositeOperation = 'lighter';
          glowDot(sprPink, 0, HCY + 0.1, hR * beat, 0.5 * gA);
          ctx.globalCompositeOperation = 'source-over';
        }
        for (i = 0; i < HP.length; i++) ball(HP[i].e > 0.5 ? SPR.discP : SPR.disc, HP[i].x, HP[i].y, HP[i].r * 1.09);
        var fillA = clamp01((hp - 0.82) / 0.18);
        if (fillA > 0) {                          // a smooth pink body so no gaps show between the heart's foam balls
          ctx.save(); ctx.translate(0, HCY); ctx.scale(HK * beat * 0.93, HK * beat * 0.93);
          ctx.beginPath();
          for (i = 0; i < HOUT.pts.length; i += 4) { var hq = HOUT.pts[i]; if (i) ctx.lineTo(hq[0], hq[1]); else ctx.moveTo(hq[0], hq[1]); }
          ctx.closePath();
          ctx.globalAlpha = fillA; ctx.fillStyle = HEART_G; ctx.fill(); ctx.globalAlpha = 1;
          ctx.restore();
        }
        for (i = 0; i < Pb.length; i++) ball(SPR.ball, Pb[i].x, Pb[i].y, Pb[i].r);
        for (i = 0; i < HP.length; i++) {
          var hb = HP[i];
          if (hb.e < 1) ball(SPR.ball, hb.x, hb.y, hb.r);
          if (hb.e > 0) { ctx.globalAlpha = hb.e; ball(SPR.pink, hb.x, hb.y, hb.r); ctx.globalAlpha = 1; }
        }

        // ── the ducks (clipped at the rim so they rise out of the foam) ──
        ctx.save();
        ctx.beginPath(); ctx.rect(-3, -4, 6, 4.06); ctx.clip();
        var happy = t > ms(T.happy);
        var sq = squeakAmt(t, T.squeak, 260), sPh = squeakPhase(t, T.squeak, 420);
        if (popQ > 0) {
          var rise = popQ < 1 ? easeOutBack(popQ) : 1;
          var bob = 0.02 * Math.sin(t * 0.004) * clamp01((t - ms(T.pop[1])) / 300);
          var dyD = lerp(0.62, -0.03, rise) + bob;
          var rotD = (popQ < 1 ? 0.25 * Math.sin(popQ * TAU * 1.5) * (1 - popQ) : 0) + 0.06 * Math.sin(t * 0.0035);
          var bl = (function () { var qq = (t - ms(T.happy) + 520) / 170; return qq > 0 && qq < 1 ? Math.abs(Math.cos(qq * Math.PI)) : 1; })();
          drawDuck(duckX, dyD, DS, duckDir, rotD * duckDir, { sq: sq, open: sq, happy: happy, blink: bl });
          if (sPh > 0) squeakLines(duckX + duckDir * 0.72 * DS, dyD - 0.53 * DS, sPh, DS, duckDir);
        }
        for (k = 0; k < kids.length; k++) {
          var K = kids[k], kq = (t - ms(K.at)) / ms(T.kidLen);
          if (kq <= 0) continue;
          var kr = kq < 1 ? easeOutBack(kq) : 1;
          var kbob = 0.018 * Math.sin(t * 0.005 + K.ph) * clamp01((kq - 1) * 2);
          var ky = lerp(0.42, -0.015, kr) + kbob;
          var kSq = Math.max(squeakAmt(t, [K.at + T.kidLen * 1.2], 220), squeakAmt(t, [0.8 + k * 0.025], 240));
          var kPh = Math.max(squeakPhase(t, [K.at + T.kidLen * 1.2], 380), squeakPhase(t, [0.8 + k * 0.025], 380));
          drawKid(K.x, ky, KS, (kq < 1 ? 0.3 * Math.sin(kq * TAU) * (1 - kq) : 0) + 0.07 * Math.sin(t * 0.005 + K.ph), { sq: kSq, open: kSq, happy: happy });
          if (kPh > 0) squeakLines(K.x + 0.62 * KS, ky - 0.54 * KS, kPh, KS * 0.8, 1);
        }
        ctx.restore();

        // ── front rim + the front row of foam spilling over it ──
        ctx.lineCap = 'round';
        ctx.strokeStyle = mixHex(tubDark, '#1A0A28', 0.45); ctx.lineWidth = 0.1;
        ctx.beginPath(); ctx.ellipse(0, 0, 1.0, 0.1, 0, 0, Math.PI); ctx.stroke();
        ctx.strokeStyle = '#FBF5FC'; ctx.lineWidth = 0.075; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 0.02;
        ctx.beginPath(); ctx.ellipse(0, -0.018, 1.0, 0.1, 0, 0.25, Math.PI - 0.25); ctx.stroke();
        var Pf = fFront.map(function (bb) { return wob(bb, 0.03); });
        for (i = 0; i < Pf.length; i++) ball(SPR.disc, Pf[i].x, Pf[i].y, Pf[i].r * 1.1);
        for (i = 0; i < Pf.length; i++) ball(SPR.ball, Pf[i].x, Pf[i].y, Pf[i].r);

        // ── splash when the duck pops out ──
        var spT = (t - ms(T.pop[0]) - 60) / 1000;
        if (spT > 0 && spT < 0.9) {
          for (k = 0; k < splash.length; k++) {
            var Sp = splash[k];
            var sx = duckX + Sp.vx * spT * 0.9, sy = -0.12 + Sp.vy * spT + 2.6 * spT * spT;
            var sa = clamp01((0.9 - spT) / 0.3) * clamp01(sy < -0.05 ? 1 : 1 - (sy + 0.05) / 0.1);
            if (sa <= 0) continue;
            ctx.globalAlpha = sa; ball(SPR.ball, sx, sy, Sp.r * (1 - spT * 0.4)); ctx.globalAlpha = 1;
          }
        }

        // ── soap bubbles: rise, wobble, pop into sparkles (always under the clear line) ──
        var minY = Lx.topU;
        for (k = 0; k < bubbles.length; k++) {
          var Bb = bubbles[k], age = (t - ms(Bb.at)) / 1000;
          if (age <= 0) continue;
          var hiY = minY + Bb.r * 1.7 + 0.03, loY = Math.min(-0.45, Bb.y0 - 0.3);
          var popY = lerp(hiY, loY, Bb.popU * 0.75), life = (Bb.y0 - popY) / Bb.sp;
          var bxk = Bb.x * (Bb.y0 > 0.5 ? Math.max(1.05, Lx.halfU - 0.1) : 1);
          if (age < life) {
            var byk = Bb.y0 - Bb.sp * age;
            bxk += Math.sin(age * 3.2 + Bb.ph) * Bb.wob;
            var grow = easeOutBack(clamp01(age / 0.25)), rr = Bb.r * grow;
            var squish = 1 + 0.06 * Math.sin(age * 9 + Bb.ph);
            ctx.save(); ctx.translate(bxk, byk); ctx.rotate(Bb.spin * age);
            ctx.drawImage(SPR.bub[Bb.k], -rr * squish, -rr / squish, rr * 2 * squish, rr * 2 / squish);
            ctx.restore();
          } else {
            var pq = (age - life) / 0.32;
            if (pq >= 1) continue;
            var px0 = bxk + Math.sin(life * 3.2 + Bb.ph) * Bb.wob;
            ctx.globalCompositeOperation = 'lighter';
            if (pq < 0.45) {                     // a quick flash and a star where it popped
              var fA = 1 - pq / 0.45;
              glowDot(sprWarm, px0, popY, Bb.r * 1.6, 0.55 * fA);
              ctx.fillStyle = hexA('#FFFFFF', fA);
              sparkPath(ctx, px0, popY, Bb.r * (0.6 + 0.6 * pq)); ctx.fill();
            }
            for (var dd = 0; dd < 7; dd++) {      // droplet sparkles flying out
              var dA = dd / 7 * TAU + Bb.ph, dR = Bb.r * (0.5 + 1.1 * easeOut(pq));
              ctx.fillStyle = hexA(dd % 3 === 0 ? accent : dd % 3 === 1 ? '#FFFFFF' : glow, 1 - pq);
              ctx.beginPath(); ctx.arc(px0 + Math.cos(dA) * dR, popY + Math.sin(dA) * dR + pq * pq * 0.05, 0.016 * (1 - pq * 0.6), 0, TAU); ctx.fill();
            }
            ctx.globalCompositeOperation = 'source-over';
          }
        }

        // ── sparkles riding the finished heart ──
        if (hDone > 0) {
          ctx.globalCompositeOperation = 'lighter';
          for (k = 0; k < 10; k++) {
            var su = (k / 10 + t * 0.00015) % 1, hpnt = HOUT.pts[Math.floor(su * HOUT.pts.length)];
            var tw2 = 0.5 + 0.5 * Math.sin(t * 0.012 + k * 2.1);
            var sxh = hpnt[0] * HK * beat * 1.04, syh = HCY + hpnt[1] * HK * beat * 1.04;
            if (syh - 0.06 < minY) continue;
            ctx.fillStyle = hexA(k % 3 === 0 ? accent : '#FFFFFF', hDone * (0.4 + 0.6 * tw2));
            sparkPath(ctx, sxh, syh, 0.05 * (0.5 + tw2)); ctx.fill();
          }
          ctx.globalCompositeOperation = 'source-over';
        }
        ctx.restore();

        // praise + points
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
        back.width = back.height = 0;
        SPR = {}; sprWarm = sprPink = sprCandle = null;
      };
    }
  });
})();
