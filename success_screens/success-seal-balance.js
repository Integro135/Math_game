/* success-seal-balance.js — מסך הצלחה: כֶּלֶב יָם מְלֻהָטֶט 🦭
   זירת קרקס קטנה בלילה: שמיים מנוכבים, שני אוהלי קרקס קטנים ורחוקים עם פתח
   מואר, שני עמודים מפוספסים עם כוכב זהוב בראשם ושרשרת דגלונים צבעוניים עם
   נורות קטנות שמנצנצות (נפגשות באמצע ברוזטה), ואלומת זרקור רכה שיורדת מלמעלה
   על במה עגולה מעוטרת כוכבים, בתוך זירה עם שפה מפוספסת ונורות מנצנצות.
   על הבמה יושב כלב ים תינוק (אפור-כחלחל וחלקלק עם ברק רך, עיניים
   גדולות כהות ונוצצות, שפם, סומק, סנפירים) ומאזן כדור חוף מפוספס על האף —
   מתנדנד בצחוק לצדדים (לשון בחוץ מרוב ריכוז, טיפת זיעה), זורק את הכדור גבוה
   (הכדור מסתובב), תופס אותו שוב על האף, מקפיץ אותו עוד פעם — והכדור הופך
   בענן נצנצים לכוכב זהוב זוהר שנוחת על האף. הבזק אור, פרץ נצנצים, וכלב הים
   מוחא כפיים בסנפירים בעיניים צוחקות.
   בסופר: מתוך ענני נצנצים מופיעים גם כוכב ולב, וכלב הים מלהטט בשלושתם במפל
   (כדור, לב וכוכב עפים בלולאות לשני הצדדים) — ומסיים כשכולם נוחתים זה על זה
   למגדל על האף (כדור, עליו לב ובראש כוכב). אז יורד גשם קונפטי של דגיגים
   וכוכבים, אלומת הזרקור סורקת את הזירה, שתי אלומות צבעוניות נדלקות מהכוכבים
   שבראשי העמודים, הנורות רצות בשרשרת וכלב הים מוחא כפיים בעיניים צוחקות.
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
  function easeIn(x) { x = clamp01(x); return x * x; }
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
  function heartPath(ctx, x, y, r) {            // point down, centred on (x,y); tip at y+0.9r, lobes up to ~y-0.8r
    ctx.beginPath();
    ctx.moveTo(x, y + r * 0.9);
    ctx.bezierCurveTo(x - r * 1.25, y + r * 0.05, x - r * 0.75, y - r * 1.05, x, y - r * 0.45);
    ctx.bezierCurveTo(x + r * 0.75, y - r * 1.05, x + r * 1.25, y + r * 0.05, x, y + r * 0.9);
    ctx.closePath();
  }
  function fishPath(ctx, r, wag) {              // little fish facing +x, centred on its body
    ctx.beginPath();
    ctx.moveTo(r, 0);
    ctx.bezierCurveTo(r * 0.75, -r * 0.62, -r * 0.35, -r * 0.66, -r * 0.62, -r * 0.08);
    ctx.lineTo(-r * 1.35, -r * (0.55 + wag)); ctx.quadraticCurveTo(-r * 1.15, 0, -r * 1.35, r * (0.55 - wag));
    ctx.lineTo(-r * 0.62, r * 0.08);
    ctx.bezierCurveTo(-r * 0.35, r * 0.66, r * 0.75, r * 0.62, r, 0);
    ctx.closePath();
  }

  // ─── the seal, in "seal units" (1 = s px), facing +x, origin = middle of its base on the podium, y down ───
  var SEAL = { coat: '#93A8CE', top: '#C3D3EC', shade: '#62769F', belly: '#EAF0FA', line: '#25304F',
               muzzle: '#EEF3FB', muzzleSh: '#BFCCE3', nose: '#232A45', flip: '#8298C2', flipFar: '#6A7EA8',
               blush: 'rgba(255,120,165,.6)', spot: 'rgba(78,98,150,.22)' };
  var HC0 = [0.05, -0.9], HR = 0.265;                    // head centre / radius (body units)
  // chin up, face turned a little to the right: the muzzle sits on top of the head, the nose is its highest point.
  // Face offsets are relative to the head centre and turn with the nod angle (st.phi, 0 = balancing).
  var MUZ = [0.088, -0.19];                              // muzzle centre
  var SNOUT = [0.088, -0.195, 0.15, 0.118, -0.12];       // snout bump of the silhouette (x, y, rx, ry, rot)
  var NOSE = [0.088, -0.25], NOSE_R = 0.034;             // nose centre + half its height (the ball rests on top)
  var EYE_N = [-0.088, 0.025, 0.082, 0.094], EYE_F = [0.122, 0.035, 0.058, 0.086];   // eyes (x, y, rx, ry)
  var NOSE_DX = HC0[0] + NOSE[0];
  var BALL_R = 0.19, HEART_R = 0.15, STAR_R = 0.215, STAR_RS = 0.18;
  var CS = 1.22;                                         // the seal + its props are drawn CS× the scenery unit
  var UP = 2.9, DOWN = 0.88;                            // layout span above / below the podium top (scenery units)

  window.SUCCESS.styles.push({
    name: 'seal-balance',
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
      var heartCol = mixHex('#FF4F8E', primary, 0.22), heartHi = mixHex(heartCol, '#FFFFFF', 0.6);
      var beamCol = mixHex(accent, '#FFFFFF', 0.55);
      var ringRed = mixHex('#E0405E', primary, 0.15), podBlue = mixHex('#3A3494', primary, 0.3);

      // ─── timeline (fractions of dur) ───
      var T = isSuper
        ? { toss: 0.1, jug: 0.2, tau: 0.052, poofH: 0.135, poofS: 0.175, txt: 0.12,
            claps: [0.665, 0.72, 0.775, 0.83], sweep: [0.63, 0.95], confetti: 0.62 }
        : { toss: 0.235, catch1: 0.445, flick: 0.49, poof: 0.55, land: 0.64, txt: 0.42,
            claps: [0.675, 0.735, 0.795] };
      function ms(f) { return f * dur; }
      var tToss = ms(T.toss);
      var tJ = isSuper ? ms(T.jug) : 0, tau = isSuper ? ms(T.tau) : 0, F = 3 * tau;
      var tC = isSuper ? tJ + 8 * tau : ms(T.land);         // the climax: star lands (normal) / tower complete (super)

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
        var s = Math.min(H * 0.25, W * 0.28, (H - 4 - top) / (UP + DOWN));
        var extra = Math.max(0, H - 4 - top - (UP + DOWN) * s);
        var py = top + UP * s + extra * 0.8;
        Lx.s = s; Lx.ss = s * CS; Lx.top = top; Lx.py = py;
        Lx.nx = W * 0.5;                                   // the balancing column (nose, beam, rosette)
        Lx.ox = Lx.nx - NOSE_DX * Lx.ss; Lx.oy = py;       // seal origin
        Lx.pcx = Lx.ox - 0.1 * s; Lx.prx = 0.74 * s; Lx.pry = 0.17 * s; Lx.ph = 0.4 * s;
        Lx.fy = py + Lx.ph;                                // podium base / ring floor
        Lx.rcx = W * 0.5; Lx.rcy = Lx.fy - 0.02 * s;
        Lx.cw = 0.13 * s; Lx.rrx = Math.min(W * 0.495 - Lx.cw, 2.6 * s); Lx.rry = 0.34 * s;
        // the bunting's rosette tops the column (the beam comes from above it)
        Lx.hookY = top + 0.08 * s + extra * 0.12;
        // poles + bunting
        Lx.xL = Math.max(W * 0.05, Lx.rcx - 2.95 * s); Lx.xR = W - Lx.xL;
        Lx.poleTop = Lx.hookY + 0.2 * s; Lx.pw = Math.max(5, 0.075 * s);
        Lx.bunt = [];
        Lx.bulbs = [];
        for (var side = 0; side < 2; side++) {
          var x0 = side ? Lx.xR : Lx.xL, y0 = Lx.poleTop - 0.02 * s, x1 = Lx.nx + (side ? 0.05 : -0.05) * s, y1 = Lx.hookY + 0.05 * s;
          var cxq = (x0 + x1) / 2, cyq = Math.max(y0, y1) + 0.5 * s;
          var len = Math.abs(x1 - x0) * 1.08, n = Math.max(4, Math.round(len / (0.24 * s)));
          var str = { x0: x0, y0: y0, cx: cxq, cy: cyq, x1: x1, y1: y1, n: n };
          Lx.bunt.push(str);
          for (var k = 0; k <= n; k++) {
            var u = (k + 0.5) / (n + 1);
            if (u > 0.93) continue;
            var bp = quadPt(str, u + 0.5 / (n + 1));
            Lx.bulbs.push({ x: bp[0], y: bp[1], ph: rnd(0, TAU), rate: rnd(2.5, 5), i: Lx.bulbs.length });
          }
        }
        // distant ground behind the ring + two little tents on it
        Lx.gy = Lx.rcy - Lx.rry - 0.34 * s;
        Lx.skyBot = Lx.gy;
        Lx.tu = Math.min(0.9 * s, W * 0.2);
        Lx.tx = Math.min(2.0 * s, W * 0.34);
        // twinkle bulbs on the ring curb (not those hidden behind the podium)
        Lx.rbulbs = [];
        var NRB = 28;
        for (var rb = 0; rb < NRB; rb++) {
          var ra = rb / NRB * TAU + 0.06, bx = Lx.rcx + Math.cos(ra) * (Lx.rrx + Lx.cw * 0.5), by = Lx.rcy + Math.sin(ra) * (Lx.rry + Lx.cw * 0.21);
          if (Math.sin(ra) < 0 && Math.abs(bx - Lx.pcx) < Lx.prx + 0.05 * s) continue;
          Lx.rbulbs.push({ x: bx, y: by, ph: rnd(0, TAU), rate: rnd(2, 4.5), i: rb });
        }
      }
      function groundY(x) { return Lx.gy + 0.05 * Lx.s * Math.sin(x / W * 5.5 + 0.8) + 0.025 * Lx.s * Math.sin(x / W * 13 + 2); }
      // a small striped big-top far away (dim), with a lit doorway and a flag
      function drawTent(b, x, by, u, flip) {
        var peakY = by - 1.0 * u, eaveY = by - 0.52 * u, hw = 0.5 * u, ww = 0.43 * u, k;
        var cA = mixHex(ringRed, '#140A20', 0.5), cB = mixHex('#F7E9CF', '#140A20', 0.55);
        b.save();
        b.beginPath(); b.moveTo(x, peakY);
        b.quadraticCurveTo(x + hw * 0.3, eaveY - 0.2 * u, x + hw, eaveY); b.lineTo(x + ww, by); b.lineTo(x - ww, by); b.lineTo(x - hw, eaveY);
        b.quadraticCurveTo(x - hw * 0.3, eaveY - 0.2 * u, x, peakY); b.closePath();
        b.fillStyle = cB; b.fill();
        b.strokeStyle = 'rgba(10,5,18,.8)'; b.lineWidth = Math.max(1, 0.02 * u); b.stroke();
        b.clip();
        b.fillStyle = cA;
        for (k = 0; k < 8; k += 2) {
          b.beginPath(); b.moveTo(x, peakY);
          b.lineTo(x - ww * 1.15 + k * (2.3 * ww / 8), by + 0.02 * u); b.lineTo(x - ww * 1.15 + (k + 1) * (2.3 * ww / 8), by + 0.02 * u); b.closePath(); b.fill();
        }
        var sh = b.createLinearGradient(x - hw, 0, x + hw, 0);
        sh.addColorStop(0, flip ? 'rgba(10,5,20,.5)' : 'rgba(255,220,170,.12)'); sh.addColorStop(1, flip ? 'rgba(255,220,170,.12)' : 'rgba(10,5,20,.5)');
        b.fillStyle = sh; b.fillRect(x - hw, peakY, hw * 2, by - peakY);
        // lit doorway
        var dg = b.createRadialGradient(x, by, 0, x, by - 0.12 * u, 0.3 * u);
        dg.addColorStop(0, hexA(accent, 0.95)); dg.addColorStop(0.5, hexA(accent, 0.35)); dg.addColorStop(1, hexA(accent, 0));
        b.fillStyle = dg; b.fillRect(x - 0.3 * u, by - 0.42 * u, 0.6 * u, 0.42 * u);
        b.fillStyle = mixHex(accent, '#FFF6E0', 0.5);
        b.beginPath(); b.moveTo(x - 0.09 * u, by); b.quadraticCurveTo(x - 0.08 * u, by - 0.2 * u, x, by - 0.24 * u); b.quadraticCurveTo(x + 0.08 * u, by - 0.2 * u, x + 0.09 * u, by); b.closePath(); b.fill();
        b.restore();
        // scalloped valance along the eaves
        b.fillStyle = mixHex(accent, '#140A20', 0.35);
        b.beginPath();
        for (k = 0; k < 7; k++) {
          var vx = x - hw + (k + 0.5) * (2 * hw / 7), vy = eaveY + 0.005 * u;
          b.moveTo(vx - hw / 7, vy); b.quadraticCurveTo(vx, vy + 0.09 * u, vx + hw / 7, vy);
        }
        b.fill();
        // flag
        b.strokeStyle = '#2A1E30'; b.lineWidth = Math.max(1, 0.02 * u);
        b.beginPath(); b.moveTo(x, peakY); b.lineTo(x, peakY - 0.2 * u); b.stroke();
        b.fillStyle = mixHex(primary, '#140A20', 0.25);
        b.beginPath(); b.moveTo(x, peakY - 0.2 * u); b.quadraticCurveTo(x + (flip ? -0.1 : 0.1) * u, peakY - 0.2 * u, x + (flip ? -0.17 : 0.17) * u, peakY - 0.15 * u);
        b.lineTo(x, peakY - 0.1 * u); b.closePath(); b.fill();
      }
      function quadPt(q, u) {
        var m = 1 - u;
        return [m * m * q.x0 + 2 * m * u * q.cx + u * u * q.x1, m * m * q.y0 + 2 * m * u * q.cy + u * u * q.y1];
      }

      function buildLayers() {
        back.width = cv.width; back.height = cv.height;
        var b = back.getContext('2d'), i, k, s = Lx.s;
        b.setTransform(DPR, 0, 0, DPR, 0, 0);
        b.lineCap = 'round'; b.lineJoin = 'round';
        // a soft warm glow over the ring + a hint of the palette
        b.save(); b.translate(Lx.rcx, Lx.rcy - 0.4 * s); b.scale(Math.max(W * 0.6, 3 * s), H * 0.4);
        var hg = b.createRadialGradient(0, 0, 0, 0, 0, 1);
        hg.addColorStop(0, hexA(accent, 0.16)); hg.addColorStop(0.5, hexA(primary, 0.08)); hg.addColorStop(1, hexA(primary, 0));
        b.fillStyle = hg; b.beginPath(); b.arc(0, 0, 1, 0, TAU); b.fill(); b.restore();
        // night-sky dust
        for (i = 0; i < 90; i++) {
          b.fillStyle = 'rgba(255,255,255,' + rnd(0.12, 0.5).toFixed(2) + ')';
          b.beginPath(); b.arc(Math.random() * W, Lx.top * 0.4 + Math.random() * (Lx.skyBot - Lx.top * 0.4), rnd(0.4, 1.2), 0, TAU); b.fill();
        }
        // the ground behind the ring, softly rim-lit
        var x;
        var gg = b.createLinearGradient(0, Lx.gy - 0.1 * s, 0, H);
        gg.addColorStop(0, mixHex('#2A1A3A', primary, 0.1)); gg.addColorStop(0.35, '#170F22'); gg.addColorStop(1, '#0B0611');
        b.fillStyle = gg; b.beginPath(); b.moveTo(-5, H + 5);
        for (x = -5; x <= W + 10; x += 6) b.lineTo(x, groundY(x));
        b.lineTo(W + 10, H + 5); b.closePath(); b.fill();
        b.strokeStyle = hexA(accent, 0.28); b.lineWidth = Math.max(1, 1.4 * unit); b.beginPath();
        for (x = -5; x <= W + 10; x += 6) { if (x === -5) b.moveTo(x, groundY(x)); else b.lineTo(x, groundY(x)); }
        b.stroke();
        drawTent(b, Lx.rcx - Lx.tx, groundY(Lx.rcx - Lx.tx) + 0.06 * s, Lx.tu, false);
        drawTent(b, Lx.rcx + Lx.tx, groundY(Lx.rcx + Lx.tx) + 0.06 * s, Lx.tu * 0.82, true);
        // striped poles with a golden star on top
        [Lx.xL, Lx.xR].forEach(function (px) {
          var pw = Lx.pw, y0 = Lx.poleTop, y1 = Lx.rcy;
          b.save();
          b.beginPath(); b.rect(px - pw / 2, y0, pw, y1 - y0); b.clip();
          b.fillStyle = '#F6E6CC'; b.fillRect(px - pw / 2, y0, pw, y1 - y0);
          b.fillStyle = ringRed;
          for (var yy = y0 - pw * 2; yy < y1; yy += pw * 1.6) {
            b.beginPath(); b.moveTo(px - pw, yy); b.lineTo(px + pw, yy - pw * 0.9); b.lineTo(px + pw, yy - pw * 0.9 + pw * 0.75); b.lineTo(px - pw, yy + pw * 0.75); b.closePath(); b.fill();
          }
          var cg = b.createLinearGradient(px - pw / 2, 0, px + pw / 2, 0);
          cg.addColorStop(0, 'rgba(20,10,40,.55)'); cg.addColorStop(0.35, 'rgba(255,255,255,.18)'); cg.addColorStop(0.6, 'rgba(20,10,40,0)'); cg.addColorStop(1, 'rgba(20,10,40,.6)');
          b.fillStyle = cg; b.fillRect(px - pw / 2, y0, pw, y1 - y0);
          var vg = b.createLinearGradient(0, y0, 0, y1);
          vg.addColorStop(0, 'rgba(10,6,20,0)'); vg.addColorStop(0.55, 'rgba(10,6,20,.15)'); vg.addColorStop(1, 'rgba(10,6,20,.75)');
          b.fillStyle = vg; b.fillRect(px - pw / 2, y0, pw, y1 - y0);
          b.restore();
          b.fillStyle = '#E2AE48'; b.strokeStyle = '#7A4F14'; b.lineWidth = Math.max(1, 0.012 * s);
          b.beginPath(); b.ellipse(px, y0, pw * 0.85, pw * 0.32, 0, 0, TAU); b.fill(); b.stroke();
          var sg = b.createRadialGradient(px - 0.02 * s, y0 - 0.1 * s, 0.005 * s, px, y0 - 0.08 * s, 0.085 * s);
          sg.addColorStop(0, '#FFFBE0'); sg.addColorStop(0.5, '#FFD95A'); sg.addColorStop(1, '#E9A020');
          starPath(b, px, y0 - 0.085 * s, 0.075 * s, 0, 0.5, 0.2); b.fillStyle = sg; b.fill();
          b.strokeStyle = '#B9760F'; b.lineWidth = Math.max(1, 0.01 * s); b.stroke();
        });
        // bunting: string, pennants
        var PCOL = [primary, accent, glow, '#FF7FB0', '#FFF1D6'];
        Lx.bunt.forEach(function (q, side) {
          b.strokeStyle = 'rgba(255,236,205,.55)'; b.lineWidth = Math.max(1, 0.012 * s);
          b.beginPath(); b.moveTo(q.x0, q.y0); b.quadraticCurveTo(q.cx, q.cy, q.x1, q.y1); b.stroke();
          for (k = 0; k <= q.n; k++) {
            var u = (k + 0.5) / (q.n + 1);
            if (u > 0.9) continue;
            var A = quadPt(q, u - 0.035), B = quadPt(q, u + 0.035), M = quadPt(q, u);
            var col = PCOL[(k + side * 2) % PCOL.length];
            var dep = 0.2 * s;
            var tx = M[0] + (B[1] - A[1]) * 0.15, ty = M[1] + dep;
            b.beginPath(); b.moveTo(A[0], A[1]); b.lineTo(B[0], B[1]); b.quadraticCurveTo(lerp(B[0], tx, 0.5) + 0.01 * s, lerp(B[1], ty, 0.5), tx, ty);
            b.quadraticCurveTo(lerp(A[0], tx, 0.5) - 0.01 * s, lerp(A[1], ty, 0.5), A[0], A[1]); b.closePath();
            var pg = b.createLinearGradient(A[0], A[1], tx, ty);
            pg.addColorStop(0, mixHex(col, '#FFFFFF', 0.2)); pg.addColorStop(1, mixHex(col, '#1A1030', 0.35));
            b.fillStyle = pg; b.fill();
            b.strokeStyle = hexA(mixHex(col, '#1A1030', 0.6), 0.7); b.lineWidth = Math.max(0.8, 0.008 * s); b.stroke();
            // a fold shading on one half + a tiny dot
            b.fillStyle = 'rgba(20,10,40,.16)';
            b.beginPath(); b.moveTo(M[0], M[1]); b.lineTo(B[0], B[1]); b.lineTo(tx, ty); b.closePath(); b.fill();
            b.fillStyle = 'rgba(255,255,255,.55)';
            b.beginPath(); b.arc(lerp(M[0], tx, 0.38), lerp(M[1], ty, 0.38), 0.016 * s, 0, TAU); b.fill();
          }
        });
        // bulb sockets
        Lx.bulbs.forEach(function (B) {
          b.fillStyle = '#3B2A22'; b.beginPath(); b.arc(B.x, B.y - 0.012 * s, 0.014 * s + 0.5, 0, TAU); b.fill();
        });
        // the rosette where both strings meet: ribbon tails, scalloped gold ring, palette button
        var rx0 = Lx.nx, ry0 = Lx.hookY + 0.02 * s, rr0 = 0.06 * s;
        [-1, 1].forEach(function (d) {
          b.fillStyle = mixHex(primary, '#FF6FA8', 0.4); b.strokeStyle = hexA(mixHex(primary, '#200A30', 0.6), 0.8); b.lineWidth = Math.max(0.8, 0.008 * s);
          b.beginPath(); b.moveTo(rx0 + d * 0.01 * s, ry0);
          b.lineTo(rx0 + d * 0.055 * s, ry0 + 0.075 * s); b.lineTo(rx0 + d * 0.035 * s, ry0 + 0.062 * s); b.lineTo(rx0 + d * 0.022 * s, ry0 + 0.08 * s);
          b.lineTo(rx0 - d * 0.012 * s, ry0 + 0.01 * s); b.closePath(); b.fill(); b.stroke();
        });
        b.beginPath();
        for (i = 0; i <= 28; i++) { var ra = i / 28 * TAU, rq = rr0 * (i % 2 ? 0.82 : 1); if (i) b.lineTo(rx0 + Math.cos(ra) * rq, ry0 + Math.sin(ra) * rq); else b.moveTo(rx0 + rq, ry0); }
        b.closePath(); b.fillStyle = '#E8B347'; b.fill(); b.strokeStyle = '#7A4F14'; b.lineWidth = Math.max(0.8, 0.01 * s); b.stroke();
        var rg2 = b.createRadialGradient(rx0 - rr0 * 0.2, ry0 - rr0 * 0.25, rr0 * 0.05, rx0, ry0, rr0 * 0.6);
        rg2.addColorStop(0, mixHex(primary, '#FFFFFF', 0.6)); rg2.addColorStop(1, mixHex(primary, '#3A1060', 0.25));
        b.fillStyle = rg2; b.beginPath(); b.arc(rx0, ry0, rr0 * 0.55, 0, TAU); b.fill();
        b.fillStyle = 'rgba(255,255,255,.8)'; b.beginPath(); b.arc(rx0 - rr0 * 0.18, ry0 - rr0 * 0.2, rr0 * 0.14, 0, TAU); b.fill();

        // ring floor
        var fl = b.createRadialGradient(Lx.rcx, Lx.rcy, 0, Lx.rcx, Lx.rcy, Lx.rrx);
        fl.addColorStop(0, mixHex('#4A2E48', primary, 0.12)); fl.addColorStop(0.7, mixHex('#2C1C34', primary, 0.1)); fl.addColorStop(1, '#1A1124');
        b.beginPath(); b.ellipse(Lx.rcx, Lx.rcy, Lx.rrx, Lx.rry, 0, 0, TAU);
        b.save(); b.translate(Lx.rcx, Lx.rcy); b.scale(1, Lx.rry / Lx.rrx); b.translate(-Lx.rcx, -Lx.rcy);
        b.fillStyle = fl; b.fill(); b.restore();
        // sawdust speckles
        for (i = 0; i < 70; i++) {
          var a = Math.random() * TAU, rr = Math.sqrt(Math.random()) * 0.95;
          b.fillStyle = 'rgba(255,214,160,' + rnd(0.05, 0.16).toFixed(2) + ')';
          b.beginPath(); b.arc(Lx.rcx + Math.cos(a) * rr * Lx.rrx, Lx.rcy + Math.sin(a) * rr * Lx.rry, rnd(0.5, 1.4) * Math.max(1, unit), 0, TAU); b.fill();
        }
        // striped ring curb: back half, then front half with its side face
        var NS = 32, cw = Lx.cw, cwy = cw * 0.42, sideH = 0.07 * s;
        function curbSeg(a0, a1, front) {
          var steps = 4, j, x, y;
          for (var pass = 0; pass < (front ? 2 : 1); pass++) {
            b.beginPath();
            for (j = 0; j <= steps; j++) {
              var aa = lerp(a0, a1, j / steps);
              x = Lx.rcx + Math.cos(aa) * (Lx.rrx + cw); y = Lx.rcy + Math.sin(aa) * (Lx.rry + cwy) + (pass ? sideH : 0);
              if (j) b.lineTo(x, y); else b.moveTo(x, y);
            }
            for (j = steps; j >= 0; j--) {
              var ab = lerp(a0, a1, j / steps);
              if (pass) { x = Lx.rcx + Math.cos(ab) * (Lx.rrx + cw); y = Lx.rcy + Math.sin(ab) * (Lx.rry + cwy); }
              else { x = Lx.rcx + Math.cos(ab) * Lx.rrx; y = Lx.rcy + Math.sin(ab) * Lx.rry; }
              b.lineTo(x, y);
            }
            b.closePath(); b.fill();
          }
        }
        for (var pass2 = 0; pass2 < 2; pass2++) {
          for (i = 0; i < NS; i++) {
            var a0 = i / NS * TAU, a1 = (i + 1) / NS * TAU, mid = (a0 + a1) / 2, front = Math.sin(mid) > 0;
            if ((pass2 === 0) === front) continue;
            var base = i % 2 ? '#F7E9CF' : ringRed;
            if (front) {
              b.fillStyle = mixHex(base, '#140A1E', 0.45); curbSeg(a0, a1, true);
              b.fillStyle = mixHex(base, '#FFFFFF', 0.05);
              var j2, xx, yy2; b.beginPath();
              for (j2 = 0; j2 <= 4; j2++) { var ac = lerp(a0, a1, j2 / 4); xx = Lx.rcx + Math.cos(ac) * (Lx.rrx + cw); yy2 = Lx.rcy + Math.sin(ac) * (Lx.rry + cwy); if (j2) b.lineTo(xx, yy2); else b.moveTo(xx, yy2); }
              for (j2 = 4; j2 >= 0; j2--) { var ad = lerp(a0, a1, j2 / 4); b.lineTo(Lx.rcx + Math.cos(ad) * Lx.rrx, Lx.rcy + Math.sin(ad) * Lx.rry); }
              b.closePath(); b.fill();
            } else {
              b.fillStyle = mixHex(base, '#140A1E', 0.3); curbSeg(a0, a1, false);
            }
          }
        }
        b.strokeStyle = 'rgba(255,230,190,.35)'; b.lineWidth = Math.max(1, 0.01 * s);
        b.beginPath(); b.ellipse(Lx.rcx, Lx.rcy, Lx.rrx + cw, Lx.rry + cwy, 0, 0, TAU); b.stroke();
        // podium shadow on the floor
        b.fillStyle = 'rgba(5,2,12,.45)';
        b.beginPath(); b.ellipse(Lx.pcx + 0.06 * s, Lx.fy + 0.02 * s, Lx.prx * 1.15, Lx.pry * 1.15, 0, 0, TAU); b.fill();
        drawPodium(b);
      }

      // round drum podium: star panels, gold trims, lit top
      function drawPodium(b) {
        var s = Lx.s, cx = Lx.pcx, ty = Lx.py, rx = Lx.prx, ry = Lx.pry, h = Lx.ph, N = 10, k;
        function arcPts(y0, a0, a1, rev) {
          var n = 10;
          for (var j = 0; j <= n; j++) {
            var a = lerp(a0, a1, rev ? 1 - j / n : j / n);
            b.lineTo(cx + Math.cos(a) * rx, y0 + Math.sin(a) * ry);
          }
        }
        b.save();
        b.beginPath(); b.moveTo(cx - rx, ty); arcPts(ty + h, Math.PI, 0, false);
        b.lineTo(cx + rx, ty); arcPts(ty, 0, Math.PI, false); b.closePath();
        b.clip();
        for (k = 0; k < N; k++) {
          var a0 = Math.PI - k / N * Math.PI, a1 = Math.PI - (k + 1) / N * Math.PI;
          b.beginPath(); b.moveTo(cx + Math.cos(a0) * rx, ty + Math.sin(a0) * ry - 2);
          arcPts(ty - 2, a0, a1, false); arcPts(ty + h + 2, a1, a0, false); b.closePath();
          b.fillStyle = k % 2 ? podBlue : ringRed; b.fill();
          if (k % 2) {
            var am = (a0 + a1) / 2, sx = cx + Math.cos(am) * rx, sy = ty + h * 0.5 + Math.sin(am) * ry;
            b.save(); b.translate(sx, sy); b.scale(Math.max(0.2, Math.sin(am)), 1);
            starPath(b, 0, 0, 0.085 * s, 0, 0.5, 0.2);
            b.fillStyle = '#FFD45C'; b.fill(); b.strokeStyle = '#B57A16'; b.lineWidth = 0.012 * s; b.stroke();
            b.restore();
          } else {
            var am2 = (a0 + a1) / 2;
            for (var d = 0; d < 2; d++) {
              b.fillStyle = 'rgba(255,240,215,.85)';
              b.beginPath(); b.ellipse(cx + Math.cos(am2) * rx, ty + h * (0.3 + d * 0.4) + Math.sin(am2) * ry, 0.018 * s * Math.max(0.3, Math.sin(am2)), 0.018 * s, 0, 0, TAU); b.fill();
            }
          }
        }
        var cg = b.createLinearGradient(cx - rx, 0, cx + rx, 0);
        cg.addColorStop(0, 'rgba(10,5,25,.7)'); cg.addColorStop(0.3, 'rgba(10,5,25,.12)'); cg.addColorStop(0.45, 'rgba(255,255,255,.1)');
        cg.addColorStop(0.62, 'rgba(10,5,25,.08)'); cg.addColorStop(1, 'rgba(10,5,25,.75)');
        b.fillStyle = cg; b.fillRect(cx - rx, ty - ry, rx * 2, h + ry * 3);
        var vg = b.createLinearGradient(0, ty, 0, ty + h + ry);
        vg.addColorStop(0, 'rgba(255,240,210,.12)'); vg.addColorStop(0.5, 'rgba(10,5,25,0)'); vg.addColorStop(1, 'rgba(10,5,25,.45)');
        b.fillStyle = vg; b.fillRect(cx - rx, ty - ry, rx * 2, h + ry * 3);
        b.restore();
        // gold trims
        b.lineCap = 'butt';
        [[ty + 0.025 * s, 0.05 * s], [ty + h - 0.02 * s, 0.045 * s]].forEach(function (tr) {
          b.beginPath(); b.moveTo(cx - rx, tr[0]); arcPts(tr[0], Math.PI, 0, false);
          b.strokeStyle = '#8A5A12'; b.lineWidth = tr[1] + 0.016 * s; b.stroke();
          b.strokeStyle = '#E9B54A'; b.lineWidth = tr[1]; b.stroke();
          b.strokeStyle = 'rgba(255,245,200,.55)'; b.lineWidth = tr[1] * 0.28;
          b.beginPath(); b.moveTo(cx - rx * 0.7, tr[0] - tr[1] * 0.2); arcPts(tr[0] - tr[1] * 0.2, Math.PI * 0.75, Math.PI * 0.25, false); b.stroke();
        });
        // top
        var tg = b.createRadialGradient(cx - 0.1 * s, ty - 0.03 * s, 0.02 * s, cx, ty, rx);
        tg.addColorStop(0, '#FFF7E6'); tg.addColorStop(0.6, '#F3DDB0'); tg.addColorStop(1, '#C99B5A');
        b.fillStyle = tg; b.beginPath(); b.ellipse(cx, ty, rx, ry, 0, 0, TAU); b.fill();
        b.strokeStyle = '#8A5A12'; b.lineWidth = 0.034 * s; b.stroke();
        b.strokeStyle = '#EDBE55'; b.lineWidth = 0.02 * s; b.stroke();
        b.strokeStyle = 'rgba(190,140,70,.6)'; b.lineWidth = 0.012 * s;
        b.beginPath(); b.ellipse(cx, ty, rx * 0.8, ry * 0.78, 0, 0, TAU); b.stroke();
        b.save(); b.translate(cx, ty); b.scale(1, ry / rx);
        starPath(b, 0, 0, rx * 0.5, 0, 0.5, 0.18); b.fillStyle = 'rgba(230,170,60,.35)'; b.fill();
        b.restore();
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

      // sprites (off-DOM)
      function mkGlow(c0, c1, c2, c3) {
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, c0); gr.addColorStop(0.2, c1); gr.addColorStop(0.5, c2); gr.addColorStop(1, c3);
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
      }
      var spr = mkGlow('rgba(255,255,236,1)', 'rgba(255,234,165,.8)', 'rgba(255,208,115,.24)', 'rgba(255,208,115,0)');
      var sprPink = mkGlow('rgba(255,250,252,1)', hexA(heartHi, 0.8), hexA(heartCol, 0.25), hexA(heartCol, 0));
      var sprSoft = mkGlow(hexA(beamCol, 0.9), hexA(beamCol, 0.6), hexA(beamCol, 0.22), hexA(beamCol, 0));

      // ─── particles ───
      var twk = [];
      for (var ti = 0; ti < 22; ti++)
        twk.push({ x: Math.random(), y: Math.random(), tw: rnd(0, TAU), rate: rnd(2, 5), size: rnd(0.8, 1.8), col: ti % 3 === 0 ? glow : ti % 4 === 0 ? accent : '#FFFFFF' });
      var motes = [];
      for (var mi = 0; mi < 16; mi++) motes.push({ u: Math.random(), v: rnd(-0.75, 0.75), sp: rnd(0.04, 0.09), ph: rnd(0, TAU), r: rnd(0.6, 1.3) });
      var burst = [];
      for (var bi = 0; bi < 16; bi++)
        burst.push({ a: bi / 16 * TAU + rnd(-0.12, 0.12), sp: rnd(0.65, 1.15), col: bi % 3 === 0 ? accent : bi % 3 === 1 ? '#FFFFFF' : glow, star: bi % 2 === 0 });
      var conf = [];
      if (isSuper) {
        var FCOL = ['#FF9F43', '#4FC3F7', '#FF7AB6', primary, glow, '#7CE3B5', '#FFD45C'];
        for (var ci = 0; ci < 62; ci++)
          conf.push({ x: (ci * 0.618034 + 0.03) % 1, near: ci % 2 === 1 && Math.abs((ci * 0.618034 + 0.03) % 1 - 0.5) > 0.13, y0: rnd(0, 0.55), dl: rnd(0, 0.2) * dur + (ci % 3) * 40, v: rnd(0.2, 0.32),
                      sw: rnd(0.015, 0.04), ph: rnd(0, TAU), rot: rnd(-0.6, 0.6), vr: rnd(-3, 3), fish: ci % 5 < 3,
                      size: rnd(0.075, 0.11), col: FCOL[ci % FCOL.length], dir: ci % 2 ? 1 : -1 });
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

      // ─── drawing helpers ───
      function glowDot(img, x, y, r, a) {
        if (a <= 0 || r <= 0) return;
        ctx.globalAlpha = a > 1 ? 1 : a;
        ctx.drawImage(img, x - r, y - r, r * 2, r * 2);
        ctx.globalAlpha = 1;
      }
      function ell(x, y, rx, ry, rot) { ctx.moveTo(x + rx * Math.cos(rot), y + rx * Math.sin(rot)); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); }

      // ── beach ball: real sphere wedges (meridians projected, hidden parts pushed to the limb) ──
      var BALL_COLS = ['#FF5C7A', '#FFC83D', '#3FA9FF'];
      var BP = new Float64Array(2);
      function ballPt(lon, lat, ca, sa, cr, sr) {
        var cl = Math.cos(lat), x = cl * Math.cos(lon), y = -Math.sin(lat), z = cl * Math.sin(lon);
        var y2 = y * ca + z * sa, z2 = -y * sa + z * ca;
        var x3 = x * cr - y2 * sr, y3 = x * sr + y2 * cr;
        if (z2 < 0) { var l = Math.sqrt(x3 * x3 + y3 * y3) || 1; x3 /= l; y3 /= l; }
        BP[0] = x3; BP[1] = y3;
      }
      function drawBall(x, y, r, spin, roll, sx, sy, a) {
        if (a <= 0 || r <= 0) return;
        var tilt = 0.62, ca = Math.cos(tilt), sa = Math.sin(tilt), cr = Math.cos(roll), sr = Math.sin(roll), k, i, NM = 12;
        ctx.save(); ctx.globalAlpha = a;
        ctx.translate(x, y + r); ctx.scale(sx, sy); ctx.translate(0, -r);
        ctx.beginPath(); ctx.arc(0, 0, r * 1.06, 0, TAU); ctx.fillStyle = '#26284A'; ctx.fill();
        ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = '#FFFDF6'; ctx.fill();
        ctx.save(); ctx.clip();
        for (k = 0; k < 6; k += 2) {
          var l0 = spin + k * Math.PI / 3, l1 = l0 + Math.PI / 3;
          ctx.beginPath();
          for (i = 0; i <= NM; i++) { ballPt(l0, Math.PI / 2 - i / NM * Math.PI, ca, sa, cr, sr); if (i) ctx.lineTo(BP[0] * r, BP[1] * r); else ctx.moveTo(BP[0] * r, BP[1] * r); }
          for (i = NM; i >= 0; i--) { ballPt(l1, Math.PI / 2 - i / NM * Math.PI, ca, sa, cr, sr); ctx.lineTo(BP[0] * r, BP[1] * r); }
          ctx.closePath(); ctx.fillStyle = BALL_COLS[k / 2]; ctx.fill();
        }
        // pole cap
        ballPt(0, Math.PI / 2, ca, sa, cr, sr);
        ctx.beginPath(); ctx.ellipse(BP[0] * r, BP[1] * r, r * 0.2, r * 0.2 * sa, roll, 0, TAU);
        ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.strokeStyle = 'rgba(40,40,80,.25)'; ctx.lineWidth = r * 0.03; ctx.stroke();
        // volume + gloss
        var sg = ctx.createRadialGradient(-r * 0.38, -r * 0.42, r * 0.08, -r * 0.1, -r * 0.1, r * 1.12);
        sg.addColorStop(0, 'rgba(255,255,255,.35)'); sg.addColorStop(0.45, 'rgba(255,255,255,0)'); sg.addColorStop(1, 'rgba(25,20,70,.42)');
        ctx.fillStyle = sg; ctx.fillRect(-r, -r, r * 2, r * 2);
        ctx.restore();
        ctx.fillStyle = 'rgba(255,255,255,.85)';
        ctx.beginPath(); ctx.ellipse(-r * 0.4, -r * 0.45, r * 0.22, r * 0.11, -0.7, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(-r * 0.16, -r * 0.66, r * 0.05, 0, TAU); ctx.fill();
        ctx.restore();
      }
      // ── glowing gold star with a sweet sleepy face ──
      function drawStar(x, y, r, rot, sx, sy, a, gA, t, face) {
        if (a <= 0 || r <= 0) return;
        ctx.globalCompositeOperation = 'lighter';
        glowDot(spr, x, y, r * (2.2 + 0.15 * Math.sin(t * 0.005)), Math.min(0.62, 0.45 * a * gA));
        ctx.globalCompositeOperation = 'source-over';
        ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sx, sy);
        var g = ctx.createRadialGradient(-r * 0.25, -r * 0.3, r * 0.05, 0, 0, r * 1.05);
        g.addColorStop(0, '#FFFDEB'); g.addColorStop(0.45, '#FFE36B'); g.addColorStop(1, '#F6A825');
        ctx.lineJoin = 'round';
        starPath(ctx, 0, 0, r, 0, 0.52, 0.22);
        ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = '#D9841A'; ctx.lineWidth = Math.max(1, r * 0.08); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.75)';
        ctx.beginPath(); ctx.ellipse(-r * 0.22, -r * 0.4, r * 0.15, r * 0.07, -0.5, 0, TAU); ctx.fill();
        if (face) {
          ctx.strokeStyle = '#8A4A0E'; ctx.lineWidth = r * 0.075; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.arc(-r * 0.2, r * 0.02, r * 0.09, Math.PI + 0.4, TAU - 0.4); ctx.stroke();
          ctx.beginPath(); ctx.arc(r * 0.2, r * 0.02, r * 0.09, Math.PI + 0.4, TAU - 0.4); ctx.stroke();
          ctx.beginPath(); ctx.arc(0, r * 0.12, r * 0.1, 0.3, Math.PI - 0.3); ctx.stroke();
          ctx.fillStyle = 'rgba(255,120,120,.45)';
          ctx.beginPath(); ctx.ellipse(-r * 0.36, r * 0.2, r * 0.1, r * 0.06, 0, 0, TAU); ctx.fill();
          ctx.beginPath(); ctx.ellipse(r * 0.36, r * 0.2, r * 0.1, r * 0.06, 0, 0, TAU); ctx.fill();
        }
        ctx.restore();
      }
      function drawHeart(x, y, r, rot, sx, sy, a, t) {
        if (a <= 0 || r <= 0) return;
        ctx.globalCompositeOperation = 'lighter';
        glowDot(sprPink, x, y, r * 2.6, 0.5 * a);
        ctx.globalCompositeOperation = 'source-over';
        ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sx, sy);
        var g = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.05, 0, 0, r * 1.1);
        g.addColorStop(0, heartHi); g.addColorStop(0.55, heartCol); g.addColorStop(1, mixHex(heartCol, '#5A0A2A', 0.35));
        heartPath(ctx, 0, 0, r);
        ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = mixHex(heartCol, '#3A0820', 0.55); ctx.lineWidth = Math.max(1, r * 0.08); ctx.lineJoin = 'round'; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.8)';
        ctx.beginPath(); ctx.ellipse(-r * 0.42, -r * 0.38, r * 0.17, r * 0.09, -0.8, 0, TAU); ctx.fill();
        ctx.restore();
      }

      // ── the seal ──
      function flipperPath(len, wid) {      // root at (0,0), pointing +x
        ctx.moveTo(0, -wid * 0.42);
        ctx.bezierCurveTo(len * 0.42, -wid * 0.72, len * 0.92, -wid * 0.62, len, -wid * 0.05);
        ctx.bezierCurveTo(len * 1.03, wid * 0.45, len * 0.55, wid * 0.66, 0, wid * 0.42);
        ctx.closePath();
      }
      function flipper(rx, ry, ang, len, wid, fill) {
        ctx.save(); ctx.translate(rx, ry); ctx.rotate(ang);
        ctx.beginPath(); flipperPath(len, wid);
        ctx.fillStyle = fill; ctx.fill();
        ctx.lineWidth = 0.026; ctx.strokeStyle = SEAL.line; ctx.stroke();
        ctx.strokeStyle = 'rgba(37,48,79,.45)'; ctx.lineWidth = 0.012;
        ctx.beginPath();
        ctx.moveTo(len * 0.62, -wid * 0.28); ctx.quadraticCurveTo(len * 0.8, -wid * 0.25, len * 0.92, -wid * 0.18);
        ctx.moveTo(len * 0.62, wid * 0.1); ctx.quadraticCurveTo(len * 0.8, wid * 0.12, len * 0.95, wid * 0.14);
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.28)';
        ctx.beginPath(); ctx.ellipse(len * 0.38, -wid * 0.3, len * 0.2, wid * 0.1, -0.05, 0, TAU); ctx.fill();
        ctx.restore();
      }
      function bodyPath() {
        ctx.moveTo(0.2, -0.74);
        ctx.bezierCurveTo(0.33, -0.62, 0.41, -0.4, 0.385, -0.2);
        ctx.bezierCurveTo(0.365, -0.05, 0.28, 0.005, 0.12, 0.005);
        ctx.lineTo(-0.28, 0.005);
        ctx.bezierCurveTo(-0.42, 0.005, -0.53, -0.012, -0.6, -0.07);
        ctx.bezierCurveTo(-0.6, -0.13, -0.5, -0.16, -0.4, -0.19);
        ctx.bezierCurveTo(-0.31, -0.28, -0.28, -0.55, -0.17, -0.74);
        ctx.bezierCurveTo(-0.1, -0.86, 0.12, -0.86, 0.2, -0.74);
        ctx.closePath();
      }
      function headShapes(hx, hy, phi, g) {
        ctx.moveTo(hx + HR + g, hy); ctx.arc(hx, hy, HR + g, 0, TAU);
        var c = Math.cos(phi), sn = Math.sin(phi);
        var sx = hx + SNOUT[0] * c - SNOUT[1] * sn, sy = hy + SNOUT[0] * sn + SNOUT[1] * c;
        ell(sx, sy, SNOUT[2] + g, SNOUT[3] + g, SNOUT[4] + phi);
      }
      function sealEye(ex, ey, rx, ry, st, lx, ly, far) {
        var lashC = '#1A2040', i;
        ctx.lineCap = 'round';
        if (st.happy) {
          ctx.strokeStyle = lashC; ctx.lineWidth = 0.028;
          ctx.beginPath(); ctx.arc(ex, ey + ry * 0.45, rx * 0.85, Math.PI + 0.3, TAU - 0.3); ctx.stroke();
          if (!far) {
            ctx.lineWidth = 0.016;
            ctx.beginPath(); ctx.moveTo(ex - rx * 0.78, ey + ry * 0.05); ctx.lineTo(ex - rx * 1.15, ey - ry * 0.12); ctx.stroke();
          }
          return;
        }
        var o = Math.max(0.06, Math.min(1, st.open));
        if (o < 0.2) {
          ctx.strokeStyle = lashC; ctx.lineWidth = 0.026;
          ctx.beginPath(); ctx.arc(ex, ey - ry * 0.25, rx * 0.85, 0.35, Math.PI - 0.35); ctx.stroke();
          return;
        }
        var cy = ey + ry * (1 - o) * 0.5, ryo = ry * o;
        ctx.save();
        ctx.beginPath(); ell(ex, cy, rx, ryo, 0); ctx.clip();
        ctx.fillStyle = '#FFFFFF'; ctx.fillRect(ex - rx, cy - ryo, rx * 2, ryo * 2);
        var ir = rx * 0.9, ix = ex + lx * rx * 0.2, iy = ey + ly * ry * 0.18;
        var ig = ctx.createRadialGradient(ix - ir * 0.2, iy - ir * 0.3, ir * 0.05, ix, iy, ir);
        ig.addColorStop(0, '#4F5F98'); ig.addColorStop(0.55, '#1D2448'); ig.addColorStop(1, '#0C0F22');
        ctx.fillStyle = ig; ctx.beginPath(); ctx.ellipse(ix, iy, ir, ry * 0.95, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = hexA(glow, 0.55);
        ctx.beginPath(); ctx.ellipse(ix + ir * 0.1, iy + ry * 0.62, ir * 0.55, ry * 0.2, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.ellipse(ix - ir * 0.32, iy - ry * 0.36, ir * 0.36, ry * 0.32, -0.3, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(ix + ir * 0.36, iy + ry * 0.3, ir * 0.15, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(ix + ir * 0.05, iy - ry * 0.6, ir * 0.08, 0, TAU); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = lashC; ctx.lineWidth = 0.022;
        ctx.beginPath(); ctx.ellipse(ex, cy, rx, ryo, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
        if (!far) {
          ctx.lineWidth = 0.016;
          for (i = 0; i < 2; i++) {
            var la = Math.PI + 0.35 + i * 0.32, lx0 = ex + Math.cos(la) * rx, ly0 = cy + Math.sin(la) * ryo;
            ctx.beginPath(); ctx.moveTo(lx0, ly0); ctx.lineTo(lx0 + Math.cos(la - 0.5) * 0.05, ly0 + Math.sin(la - 0.5) * 0.05); ctx.stroke();
          }
        }
      }

      // st: lean, sq, hl, phi, fN, fF, tail, open, happy, smile, mouthO, tongue, sweat, lookX/Y (world)
      function drawSeal(st) {
        var s = Lx.ss, i;
        ctx.save();
        ctx.translate(Lx.ox, Lx.oy); ctx.scale(s, s);
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.fillStyle = 'rgba(40,20,10,.32)';
        ctx.beginPath(); ctx.ellipse(-0.08, 0.012, 0.56, 0.075, 0, 0, TAU); ctx.fill();
        ctx.translate(0, -0.04); ctx.rotate(st.lean); ctx.translate(0, 0.04);
        ctx.scale(1 + st.sq * 0.6, 1 - st.sq);
        var hx = HC0[0] + st.hl * 0.25, hy = HC0[1] - st.hl, phi = st.phi, c = Math.cos(phi), sn = Math.sin(phi);

        // far flipper (behind the body)
        flipper(0.29, -0.52, st.fF, 0.27, 0.12, SEAL.flipFar);
        // hind flippers (tail fan)
        ctx.save(); ctx.translate(-0.57, -0.085); ctx.rotate(st.tail);
        ctx.beginPath(); ctx.save(); ctx.rotate(-2.2); flipperPath(0.2, 0.13); ctx.restore();
        ctx.fillStyle = SEAL.flipFar; ctx.fill(); ctx.lineWidth = 0.026; ctx.strokeStyle = SEAL.line; ctx.stroke();
        ctx.beginPath(); ctx.save(); ctx.rotate(-2.95); flipperPath(0.2, 0.13); ctx.restore();
        ctx.fillStyle = SEAL.flip; ctx.fill(); ctx.stroke();
        ctx.restore();

        // one-piece silhouette: outline pass, then fill pass
        ctx.fillStyle = SEAL.line; ctx.strokeStyle = SEAL.line; ctx.lineWidth = 0.056;
        ctx.beginPath(); bodyPath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); headShapes(hx, hy, phi, 0.028); ctx.fill();
        var gr = ctx.createLinearGradient(-0.3, -1.2, 0.35, 0.05);
        gr.addColorStop(0, SEAL.top); gr.addColorStop(0.35, SEAL.coat); gr.addColorStop(1, SEAL.shade);
        ctx.fillStyle = gr;
        ctx.beginPath(); bodyPath(); headShapes(hx, hy, phi, 0); ctx.fill();
        ctx.save(); ctx.clip();
        // belly
        var bg = ctx.createRadialGradient(0.24, -0.3, 0.02, 0.22, -0.3, 0.33);
        bg.addColorStop(0, hexA(SEAL.belly, 0.95)); bg.addColorStop(0.6, hexA(SEAL.belly, 0.6)); bg.addColorStop(1, hexA(SEAL.belly, 0));
        ctx.fillStyle = bg; ctx.beginPath(); ell(0.24, -0.32, 0.2, 0.36, -0.12); ctx.fill();
        // soft dapples
        ctx.fillStyle = SEAL.spot; ctx.beginPath();
        [[-0.17, -0.44, 0.032], [-0.23, -0.3, 0.026], [-0.11, -0.58, 0.025], [-0.33, -0.14, 0.028], [-0.04, -0.2, 0.022],
         [-0.45, -0.1, 0.02], [-0.2, -0.62, 0.018]].forEach(function (p) { ell(p[0], p[1], p[2] * 1.2, p[2], 0.3); });
        ell(hx - 0.13, hy - 0.08, 0.026, 0.021, 0.3); ell(hx - 0.05, hy - 0.2, 0.02, 0.016, 0.2); ell(hx - 0.19, hy + 0.06, 0.018, 0.015, 0);
        ctx.fill();
        // light from the spotlight above, shade below
        var lg2 = ctx.createLinearGradient(0, hy - HR - 0.1, 0, hy + 0.1);
        lg2.addColorStop(0, hexA(beamCol, 0.4)); lg2.addColorStop(1, hexA(beamCol, 0));
        ctx.fillStyle = lg2; ctx.fillRect(-0.7, hy - HR - 0.2, 1.4, 0.6);
        var dg = ctx.createLinearGradient(0, -0.2, 0, 0.01);
        dg.addColorStop(0, 'rgba(30,30,70,0)'); dg.addColorStop(1, 'rgba(30,30,70,.35)');
        ctx.fillStyle = dg; ctx.fillRect(-0.7, -0.2, 1.4, 0.22);
        // sleek sheen along the back + on the head
        ctx.strokeStyle = 'rgba(255,255,255,.42)'; ctx.lineWidth = 0.032;
        ctx.beginPath(); ctx.moveTo(-0.15, -0.66); ctx.quadraticCurveTo(-0.25, -0.45, -0.28, -0.26); ctx.stroke();
        ctx.lineWidth = 0.018; ctx.beginPath(); ctx.moveTo(-0.33, -0.17); ctx.quadraticCurveTo(-0.42, -0.12, -0.5, -0.1); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.5)';
        ctx.beginPath(); ell(hx - 0.13, hy - 0.15, 0.08, 0.032, -0.75); ctx.fill();
        ctx.restore();

        // face (relative to the head centre, turned by the nod)
        ctx.save(); ctx.translate(hx, hy); ctx.rotate(phi);
        var mx = MUZ[0], my = MUZ[1];
        // eyes + blush
        var lx = st.lookX, ly = st.lookY;
        sealEye(EYE_F[0], EYE_F[1], EYE_F[2], EYE_F[3], st, lx, ly, true);
        sealEye(EYE_N[0], EYE_N[1], EYE_N[2], EYE_N[3], st, lx, ly, false);
        ctx.fillStyle = SEAL.blush;
        ctx.beginPath(); ell(-0.16, 0.13, 0.062, 0.034, 0); ctx.fill();
        ctx.beginPath(); ell(0.185, 0.135, 0.042, 0.03, 0); ctx.fill();
        // mouth under the whisker pads
        ctx.strokeStyle = SEAL.line; ctx.lineWidth = 0.02;
        var mY = my + 0.082;
        if (st.mouthO > 0.05) {
          var mo = st.mouthO;
          ctx.beginPath(); ell(mx, mY + 0.012, 0.03 + 0.012 * mo, 0.018 + 0.03 * mo, 0); ctx.fillStyle = '#5A1C2E'; ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#FF8EA6'; ctx.beginPath(); ell(mx, mY + 0.022 + 0.014 * mo, 0.02 + 0.008 * mo, 0.008 + 0.01 * mo, 0); ctx.fill();
        } else if (st.smile > 0.5) {
          ctx.beginPath(); ctx.moveTo(mx - 0.07, mY - 0.008); ctx.quadraticCurveTo(mx, mY + 0.1, mx + 0.07, mY - 0.012); ctx.quadraticCurveTo(mx, mY + 0.012, mx - 0.07, mY - 0.008); ctx.closePath();
          ctx.fillStyle = '#5A1C2E'; ctx.fill(); ctx.stroke();
          ctx.save(); ctx.clip(); ctx.fillStyle = '#FF8EA6'; ctx.beginPath(); ell(mx, mY + 0.07, 0.045, 0.035, 0); ctx.fill(); ctx.restore();
        } else {
          if (st.tongue > 0) {
            ctx.fillStyle = '#FF7F9E'; ctx.beginPath(); ell(mx + 0.018, mY + 0.022 + 0.008 * st.tongue, 0.022, 0.012 + 0.018 * st.tongue, 0.25); ctx.fill();
            ctx.strokeStyle = 'rgba(160,40,70,.7)'; ctx.lineWidth = 0.009; ctx.stroke();
            ctx.strokeStyle = 'rgba(160,40,70,.5)'; ctx.beginPath(); ctx.moveTo(mx + 0.018, mY + 0.012); ctx.lineTo(mx + 0.02, mY + 0.03 * st.tongue + 0.01); ctx.stroke();
            ctx.strokeStyle = SEAL.line; ctx.lineWidth = 0.02;
          }
          ctx.beginPath(); ctx.moveTo(mx - 0.058, mY - 0.006); ctx.quadraticCurveTo(mx - 0.03, mY + 0.03, mx, mY + 0.002);
          ctx.quadraticCurveTo(mx + 0.03, mY + 0.03, mx + 0.058, mY - 0.006); ctx.stroke();
        }
        // whisker pads (soft outline, then fill) + whisker dots
        ctx.strokeStyle = 'rgba(37,48,79,.38)'; ctx.lineWidth = 0.022;
        ctx.beginPath(); ell(mx - 0.056, my + 0.018, 0.068, 0.058, 0); ell(mx + 0.058, my + 0.01, 0.064, 0.055, 0); ctx.stroke();
        var mg = ctx.createRadialGradient(mx - 0.02, my - 0.02, 0.01, mx, my + 0.01, 0.13);
        mg.addColorStop(0, '#FFFFFF'); mg.addColorStop(0.55, SEAL.muzzle); mg.addColorStop(1, SEAL.muzzleSh);
        ctx.fillStyle = mg;
        ctx.beginPath(); ell(mx - 0.056, my + 0.018, 0.068, 0.058, 0); ell(mx + 0.058, my + 0.01, 0.064, 0.055, 0); ctx.fill();
        ctx.fillStyle = 'rgba(60,72,115,.55)';
        [[-0.085, 0.02], [-0.058, 0.04], [-0.035, 0.012], [0.045, 0.03], [0.072, 0.012], [0.085, 0.035]].forEach(function (d) { ctx.beginPath(); ctx.arc(mx + d[0], my + d[1], 0.0085, 0, TAU); ctx.fill(); });
        // whiskers: short fans out of both pads
        ctx.strokeStyle = 'rgba(244,248,255,.8)'; ctx.lineWidth = 0.009;
        for (i = 0; i < 3; i++) {
          var wy = my + 0.0 + i * 0.026;
          ctx.beginPath(); ctx.moveTo(mx + 0.11, wy); ctx.quadraticCurveTo(mx + 0.17, wy - 0.01 + i * 0.006, mx + 0.235, wy - 0.035 + i * 0.03); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(mx - 0.115, wy + 0.008); ctx.quadraticCurveTo(mx - 0.17, wy - 0.004 + i * 0.006, mx - 0.22, wy - 0.03 + i * 0.028); ctx.stroke();
        }
        // the nose: a soft rounded triangle on top of the muzzle
        var nX = NOSE[0], nY = NOSE[1];
        ctx.fillStyle = SEAL.nose;
        ctx.beginPath(); ctx.moveTo(nX - 0.05, nY - 0.012);
        ctx.quadraticCurveTo(nX - 0.052, nY - 0.036, nX - 0.02, nY - 0.036); ctx.lineTo(nX + 0.02, nY - 0.036);
        ctx.quadraticCurveTo(nX + 0.052, nY - 0.036, nX + 0.05, nY - 0.012);
        ctx.quadraticCurveTo(nX + 0.03, nY + 0.03, nX, nY + 0.034); ctx.quadraticCurveTo(nX - 0.03, nY + 0.03, nX - 0.05, nY - 0.012);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ell(nX - 0.018, nY - 0.018, 0.016, 0.008, -0.2); ctx.fill();
        ctx.restore();
        // a little sweat drop while wobbling
        if (st.sweat > 0) {
          ctx.globalAlpha = st.sweat;
          var dx0 = hx - 0.26, dy0 = hy - 0.12 + 0.03 * (1 - st.sweat);
          ctx.beginPath(); ctx.moveTo(dx0, dy0 - 0.06); ctx.quadraticCurveTo(dx0 + 0.035, dy0 - 0.005, dx0, dy0 + 0.02); ctx.quadraticCurveTo(dx0 - 0.035, dy0 - 0.005, dx0, dy0 - 0.06);
          ctx.fillStyle = '#BFE6FF'; ctx.fill(); ctx.strokeStyle = '#3C6EA8'; ctx.lineWidth = 0.012; ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(dx0 - 0.008, dy0 - 0.012, 0.008, 0, TAU); ctx.fill();
          ctx.globalAlpha = 1;
        }
        // near flipper (in front)
        flipper(0.11, -0.47, st.fN, 0.3, 0.135, SEAL.flip);
        ctx.restore();
      }
      // world position of the nose top for a pose
      function noseTop(st, out) {
        var hx = HC0[0] + st.hl * 0.25, hy = HC0[1] - st.hl, c = Math.cos(st.phi), sn = Math.sin(st.phi);
        var x = hx + NOSE[0] * c - NOSE[1] * sn, y = hy + NOSE[0] * sn + NOSE[1] * c;
        x *= 1 + st.sq * 0.6; y *= 1 - st.sq;
        var cl = Math.cos(st.lean), sl = Math.sin(st.lean), dy = y + 0.04;
        var wx = x * cl - dy * sl, wy = x * sl + dy * cl - 0.04;
        out[0] = Lx.ox + wx * Lx.ss; out[1] = Lx.oy + (wy - NOSE_R) * Lx.ss;
      }

      // a soft light cone from a pivot (px,py), aimed down + ang; drawn from y0 (faded in there when fadeTop) to the floor
      function drawBeam(ang, I, px, py, y0, col, w0, w1, alpha, fadeTop) {
        var s = Lx.s, dx = -Math.sin(ang), dy = Math.cos(ang);
        var endY = Lx.fy + 0.05 * s, l0 = (y0 - py) / dy, l1 = (endY - py) / dy;
        var x0 = px + dx * l0, ex = px + dx * l1, ey = endY, ws = w0 + (w1 - w0) * l0 / l1;
        var nx = dy, ny = -dx;
        ctx.globalCompositeOperation = 'lighter';
        for (var pass = 0; pass < 2; pass++) {
          var k = pass ? 1 : 1.55, a = (pass ? 0.16 : 0.06) * I * alpha;
          var g = ctx.createLinearGradient(x0, y0, ex, ey);
          g.addColorStop(0, hexA(col, fadeTop ? 0 : a * 1.4)); g.addColorStop(fadeTop ? 0.3 : 0.1, hexA(col, a * 1.2));
          g.addColorStop(0.6, hexA(col, a * 0.75)); g.addColorStop(1, hexA(col, a * 0.45));
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.moveTo(x0 + nx * ws * k, y0 + ny * ws * k); ctx.lineTo(ex + nx * w1 * k, ey + ny * w1 * k);
          ctx.lineTo(ex - nx * w1 * k, ey - ny * w1 * k); ctx.lineTo(x0 - nx * ws * k, y0 - ny * ws * k); ctx.closePath(); ctx.fill();
        }
        // floor pool
        ctx.globalAlpha = clamp01(0.5 * I * alpha);
        ctx.drawImage(col === beamCol ? sprSoft : (col === primary ? sprPrim : sprGlow), ex - w1 * 1.3, ey - 0.3 * s, w1 * 2.6, 0.5 * s);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        return ex;
      }
      var sprPrim = mkGlow(hexA(primary, 0.9), hexA(primary, 0.55), hexA(primary, 0.2), hexA(primary, 0));
      var sprGlow = mkGlow(hexA(glow, 0.9), hexA(glow, 0.55), hexA(glow, 0.2), hexA(glow, 0));

      function poofAt(x, y, age, size) {      // a puff of sparkle-smoke (age 0..1)
        if (age <= 0 || age >= 1) return;
        var s = Lx.s;
        ctx.globalCompositeOperation = 'lighter';
        glowDot(spr, x, y, size * s * (0.5 + 0.9 * easeOut(age)), 0.9 * (1 - age));
        for (var i = 0; i < 9; i++) {
          var a = i / 9 * TAU + 0.3, r = size * s * (0.25 + 0.75 * easeOut(age)) * (i % 2 ? 0.75 : 1);
          ctx.fillStyle = hexA(i % 3 === 0 ? accent : i % 3 === 1 ? '#FFFFFF' : glow, 1 - age);
          sparkPath(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, s * 0.045 * (1 - age * 0.6)); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = 'rgba(255,255,255,' + (0.35 * (1 - age)).toFixed(3) + ')';
        for (var j = 0; j < 5; j++) {
          var b = j / 5 * TAU + 1.1, rr = size * s * 0.35 * (0.6 + 0.6 * easeOut(age));
          ctx.beginPath(); ctx.arc(x + Math.cos(b) * rr, y + Math.sin(b) * rr * 0.8, size * s * 0.18 * (0.6 + 0.5 * age), 0, TAU); ctx.fill();
        }
      }
      function burstAt(x, y, age, size, maxUp) {   // sparkle + star burst, rays and a ring (age in ms)
        var q = age / 900;
        if (q <= 0 || q >= 1) return;
        var s = Lx.s;
        ctx.globalCompositeOperation = 'lighter';
        var fq = clamp01(age / 400);
        if (fq < 1) glowDot(spr, x, y, Math.min(maxUp, s * size * (0.3 + 0.4 * easeOut(fq))), 0.6 * (1 - fq) * (1 - fq));
        for (var ri = 0; ri < 2; ri++) {
          var rq = (age - ri * 120) / 650;
          if (rq <= 0 || rq >= 1) continue;
          ctx.strokeStyle = hexA(ri ? accent : '#FFF6D2', 0.8 * Math.pow(1 - rq, 1.4));
          ctx.lineWidth = (1 + 3 * (1 - rq)) * unit * 1.4 + 0.5;
          ctx.beginPath(); ctx.arc(x, y, Math.min(maxUp, s * size * (0.25 + 0.7 * easeOut(rq))), 0, TAU); ctx.stroke();
        }
        var yq = clamp01(age / 520);
        if (yq < 1) {
          ctx.fillStyle = 'rgba(255,246,206,' + (0.7 * (1 - yq)).toFixed(3) + ')';
          for (var ry = 0; ry < 12; ry++) {
            var ya = ry / 12 * TAU + 0.12, l0 = s * 0.2;
            if (Math.sin(ya) > 0.3) continue;          // a crown of rays: none down across the face
            var l1 = Math.min(maxUp, s * size * (0.35 + 0.55 * easeOut(yq)) * (ry % 2 ? 0.7 : 1));
            ctx.beginPath(); ctx.moveTo(x + Math.cos(ya - 0.07) * l0, y + Math.sin(ya - 0.07) * l0);
            ctx.lineTo(x + Math.cos(ya) * l1, y + Math.sin(ya) * l1);
            ctx.lineTo(x + Math.cos(ya + 0.07) * l0, y + Math.sin(ya + 0.07) * l0); ctx.closePath(); ctx.fill();
          }
        }
        ctx.globalCompositeOperation = 'source-over';
        for (var i = 0; i < burst.length; i++) {
          var B = burst[i], rr = Math.min(maxUp / Math.max(0.2, -Math.sin(B.a) > 0 ? -Math.sin(B.a) : 1), s * size * B.sp * (0.3 + 0.8 * easeOut(q)));
          var bx = x + Math.cos(B.a) * rr, by = y + Math.sin(B.a) * rr + q * q * 0.25 * s;
          if (B.star) { starPath(ctx, bx, by, s * 0.05 * (1 - q * 0.5), q * 3, 0.5, 0.2); ctx.fillStyle = hexA(B.col === glow ? accent : B.col, 1 - q); ctx.fill(); }
          else { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = hexA(B.col, 1 - q); sparkPath(ctx, bx, by, s * 0.06 * (1 - q * 0.5)); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; }
        }
      }
      function clapMarks(x, y, age) {
        var q = age / 300;
        if (q <= 0 || q >= 1) return;
        var s = Lx.s;
        ctx.strokeStyle = 'rgba(255,248,220,' + (0.9 * (1 - q)).toFixed(3) + ')'; ctx.lineWidth = Math.max(1.2, 0.018 * s); ctx.lineCap = 'round';
        ctx.beginPath();
        for (var i = 0; i < 3; i++) {
          var a = -1.0 + i * 0.5, r0 = 0.08 * s + 0.06 * s * q, r1 = r0 + 0.07 * s;
          ctx.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); ctx.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1);
        }
        ctx.stroke();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = hexA(accent, 1 - q);
        sparkPath(ctx, x + 0.12 * s * (1 + q), y - 0.12 * s * (1 + q), 0.035 * s); ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
      }

      // ─── animation state helpers ───
      function pulse(t, at, len) { var q = (t - at) / len; return q > 0 && q < 1 ? Math.sin(q * Math.PI) : 0; }
      function blinkAt(t, at) { var q = (t - at) / 180; return q > 0 && q < 1 ? Math.abs(Math.cos(q * Math.PI)) : 1; }
      function damp(t, at, f, k) { var q = (t - at) / 1000; return q > 0 ? Math.exp(-k * q) * Math.sin(TAU * f * q) : 0; }
      var NT = [0, 0], st = {};

      // super juggling: item k (0 ball, 1 heart, 2 star) → offset from the nose top (seal units) + spin
      var IR = [BALL_R, HEART_R, STAR_RS];
      var SLOT = [-BALL_R, -2 * BALL_R - 0.9 * HEART_R + 0.012, -2 * BALL_R - 0.9 * HEART_R + 0.012 - 0.8 * HEART_R - 0.62 * STAR_RS];
      var IO = { x: 0, y: 0, rot: 0, sc: 1, a: 1, stacked: false, land: -1 };
      var A_J = 0.58, H_J = 0.42, H_S = 0.3;
      function itemState(k, t) {
        IO.stacked = false; IO.sc = 1; IO.a = 1; IO.rot = 0; IO.land = -1;
        var tArr = tJ + k * tau, rest = -IR[k];
        if (t < tArr) {
          if (k === 0) {
            if (t < tToss) { IO.x = wobX(t); IO.y = rest; IO.rot = 0; return true; }
            var u0 = (t - tToss) / (tJ - tToss);
            IO.x = wobX(tToss) * (1 - u0); IO.y = rest - 0.62 * 4 * u0 * (1 - u0); IO.rot = u0 * TAU * 0.5; return true;
          }
          var tp = ms(k === 1 ? T.poofH : T.poofS);
          if (t < tp) return false;
          var u1 = (t - tp) / (tArr - tp), px = k === 1 ? -0.66 : 0.66, pyy = -0.72;
          IO.sc = easeOutBack(clamp01((t - tp) / 200));
          var uu = easeIn(clamp01((u1 - 0.18) / 0.82));
          IO.x = lerp(px, 0, uu); IO.y = lerp(pyy, rest, uu) - 0.18 * Math.sin(Math.PI * clamp01(u1 * 1.2));
          IO.rot = (1 - uu) * (k === 1 ? -1 : 1) * 0.5 + Math.sin(t * 0.01) * 0.2 * (1 - uu);
          return true;
        }
        var n = Math.floor((t - tArr) / F), j = k + 3 * n, side = j % 2 ? 1 : -1;
        if (n === 0) {
          var u = (t - (tJ + j * tau)) / F;
          IO.x = side * A_J * Math.sin(Math.PI * u * u); IO.y = rest - H_J * 4 * u * (1 - u);
          IO.rot = side * TAU * u * (k === 0 ? 0.5 : 1); return true;
        }
        if (n === 1) {
          var u2 = (t - (tJ + j * tau)) / F;
          IO.x = side * A_J * 0.4 * Math.sin(Math.PI * u2 * u2); IO.y = lerp(rest, SLOT[k], smooth(u2)) - H_S * 4 * u2 * (1 - u2);
          IO.rot = side * TAU * u2 * (k === 0 ? 0.5 : 1); return true;
        }
        IO.x = 0; IO.y = SLOT[k]; IO.stacked = true; IO.land = tJ + (k + 6) * tau; return true;
      }
      function wobX(t) {            // the ball rolling on the nose while the seal wobbles
        var w = smooth(t / 350) * (1 - smooth((t - tToss + 200) / 200));
        return 0.075 * Math.sin(t * 0.0118) * w;
      }

      var raf = 0, killed = false, t0 = performance.now();
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280);
        cv.style.opacity = Math.min(clamp01(t / 220), gFade).toFixed(3);
        ctx.clearRect(0, 0, W, H);
        var s = Lx.s, i, sinceC = t - tC;

        // 1. scenery
        ctx.drawImage(back, 0, 0, W, H);
        for (i = 0; i < twk.length; i++) {
          var tw0 = twk[i], kk = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t / 1000 * tw0.rate + tw0.tw));
          ctx.fillStyle = hexA(tw0.col, 0.7 * kk);
          sparkPath(ctx, tw0.x * W, Lx.top + 8 + tw0.y * (Lx.skyBot - Lx.top - 8), tw0.size * 2.4 * unit + 0.6); ctx.fill();
        }
        // twinkling bulbs (chasing in the super finale)
        var chase = isSuper ? smooth((t - tC) / 300) : 0;
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < Lx.bulbs.length; i++) {
          var B = Lx.bulbs[i];
          var bk = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t / 1000 * B.rate + B.ph));
          if (chase > 0) bk = lerp(bk, Math.pow(0.5 + 0.5 * Math.sin(B.i * 1.3 - t * 0.012), 3), chase);
          if (sinceC > 0 && sinceC < 500) bk = Math.min(1, bk + 0.5 * (1 - sinceC / 500));
          var bc = B.i % 3 === 0 ? spr : B.i % 3 === 1 ? sprPink : spr;
          glowDot(bc, B.x, B.y, 0.07 * s * (0.8 + 0.5 * bk), 0.9 * bk);
          ctx.fillStyle = 'rgba(255,250,225,' + (0.6 + 0.4 * bk).toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(B.x, B.y, 0.016 * s + 0.6, 0, TAU); ctx.fill();
        }
        // ring-curb bulbs
        for (i = 0; i < Lx.rbulbs.length; i++) {
          var R = Lx.rbulbs[i];
          var rk = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t / 1000 * R.rate + R.ph), 2);
          if (chase > 0) rk = lerp(rk, Math.pow(0.5 + 0.5 * Math.sin(R.i * 0.9 + t * 0.011), 4), chase);
          glowDot(R.i % 2 ? spr : sprPink, R.x, R.y, 0.075 * s * (0.7 + 0.5 * rk), 0.85 * rk);
          ctx.fillStyle = 'rgba(255,250,230,' + (0.5 + 0.5 * rk).toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(R.x, R.y, 0.014 * s + 0.6, 0, TAU); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';

        // 2. spotlight (sweeps in the super finale) + colored side beams
        var flashI = sinceC > 0 ? Math.max(0, 1 - sinceC / 700) : 0;
        var bAng = 0.02 * Math.sin(t * 0.0013);
        if (isSuper) {
          var sw = prog(t, T.sweep), env = Math.sin(Math.PI * sw);
          bAng += env * 0.36 * Math.sin(sw * TAU * 1.5);
          var sideA = smooth((t - tC) / 400) * (1 - smooth((t - ms(0.9)) / 300));
          if (sideA > 0) {
            var psy = Lx.poleTop - 0.085 * s;
            drawBeam(-0.55 + 0.25 * Math.sin(t * 0.0022), 1, Lx.xL, psy, psy, primary, 0.03 * s, 0.6 * s, 0.75 * sideA, false);
            drawBeam(0.55 - 0.25 * Math.sin(t * 0.0022 + 1.3), 1, Lx.xR, psy, psy, glow, 0.03 * s, 0.6 * s, 0.75 * sideA, false);
            ctx.globalCompositeOperation = 'lighter';
            glowDot(sprPrim, Lx.xL, psy, 0.17 * s, sideA); glowDot(sprGlow, Lx.xR, psy, 0.17 * s, sideA);
            ctx.globalCompositeOperation = 'source-over';
          }
        }
        var beamI = 0.85 + 0.15 * Math.sin(t * 0.004) + 0.6 * flashI;
        drawBeam(bAng, beamI, Lx.nx, Lx.top - 0.5 * s, Lx.top, beamCol, 0.1 * s, 0.85 * s, 1, true);
        // dust motes drifting up through the light
        ctx.globalCompositeOperation = 'lighter';
        var bdx = -Math.sin(bAng), bdy = Math.cos(bAng), bl0 = 0.5 * s, bl1 = (Lx.fy - Lx.top + 0.5 * s) / bdy;
        for (i = 0; i < motes.length; i++) {
          var M = motes[i], mu = ((M.u - t / 1000 * M.sp) % 1 + 1) % 1, ml = lerp(bl0 + 0.25 * s, bl1 - 0.1 * s, mu);
          var mw = (0.1 * s + (0.85 * s - 0.1 * s) * ml / bl1) * M.v;
          var mxp = Lx.nx + bdx * ml + bdy * mw + Math.sin(t * 0.0015 + M.ph) * 0.03 * s, myp = Lx.top - 0.5 * s + bdy * ml - bdx * mw;
          var ma = (0.3 + 0.7 * Math.pow(0.5 + 0.5 * Math.sin(t * 0.004 + M.ph * 3), 2)) * Math.sin(Math.PI * mu);
          ctx.fillStyle = 'rgba(255,248,225,' + (0.75 * ma).toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(mxp, myp, (1.1 * unit + 0.5) * M.r, 0, TAU); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
        // podium top glow under the light
        ctx.globalCompositeOperation = 'lighter';
        glowDot(sprSoft, Lx.pcx, Lx.py, Lx.prx * 1.05, (0.35 + 0.25 * flashI) * (1 - Math.min(1, Math.abs(bAng) * 2.5)));
        ctx.globalCompositeOperation = 'source-over';

        // 3. pose of the seal
        poseAt(t);
        noseTop(st, NT);

        // 4. seal (half of the confetti falls behind it)
        if (isSuper && t > ms(T.confetti)) drawConfetti(t, false);
        drawSeal(st);

        // 5. what it balances
        drawItems(t);

        // 7. confetti of little fish and stars (super)
        if (isSuper && t > ms(T.confetti)) drawConfetti(t, true);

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
      function prog(t, r) { return clamp01((t - ms(r[0])) / ((r[1] - r[0]) * dur)); }

      // pose of the seal at time t → st
      function poseAt(t) {
        var wob = 0, bx = 0;
        st.lean = 0; st.sq = 0; st.hl = 0; st.phi = 0; st.tail = 0.1 * Math.sin(t * 0.004);
        st.fN = 1.25 + 0.08 * Math.sin(t * 0.003); st.fF = 0.55 + 0.08 * Math.sin(t * 0.003 + 1);
        st.open = 1; st.happy = false; st.smile = 0.3; st.mouthO = 0; st.tongue = 0; st.sweat = 0;
        // wobbling at the start: lean after the rolling ball, flippers out for balance
        if (t < tToss + 200) {
          wob = smooth(t / 350) * (1 - smooth((t - tToss + 120) / 200));
          bx = wobX(t);
          st.lean = -1.6 * 0.075 * Math.sin(t * 0.0118 - 0.9) * wob;
          st.phi = 0.9 * bx * wob;
          st.fN = lerp(st.fN, 2.55 + 0.4 * Math.sin(t * 0.026), wob); st.fF = lerp(st.fF, -0.15 - 0.45 * Math.sin(t * 0.026 + 1.2), wob);
          st.tail = 0.25 * Math.sin(t * 0.02) * wob;
          st.tongue = wob; st.sweat = isSuper ? 0 : smooth((t - 150) / 200) * wob;
        }
        // anticipation dip + the flick that tosses the ball
        var dip = pulse(t, tToss - 150, 170);
        st.phi += 0.1 * dip; st.hl -= 0.04 * dip; st.sq += 0.045 * dip;
        var fl = pulse(t, tToss, 260);
        st.phi -= 0.1 * fl; st.hl += 0.07 * fl;
        if (!isSuper) {
          var tc1 = ms(T.catch1), tfk = ms(T.flick), tl = tC;
          if (t > tToss && t < tc1 + 100) {          // watching the ball fly: "ooh!"
            var wq = smooth((t - tToss - 100) / 150);
            st.mouthO = wq * (1 - smooth((t - tc1 + 60) / 120)); st.fN = lerp(st.fN, 2.2 + 0.25 * Math.sin(t * 0.03), wq); st.fF = lerp(st.fF, -0.5 - 0.2 * Math.sin(t * 0.03 + 1), wq);
          }
          st.sq += 0.07 * damp(t, tc1, 3, 6) + 0.05 * damp(t, tl, 3, 6);
          st.lean += 0.05 * damp(t, tc1, 2, 4);
          st.phi -= 0.08 * pulse(t, tfk, 200);
          st.hl += 0.05 * pulse(t, tfk, 200);
          if (t > tc1 && t < tfk) st.smile = 0.8;
          if (t > tfk && t < tl) { st.mouthO = 0.6 * smooth((t - tfk - 120) / 120); }
          if (t >= tl) { st.happy = t < tl + 0.2 * dur; st.smile = 1; st.mouthO = 0; }
          st.open = Math.min(blinkAt(t, tc1 + 40), blinkAt(t, ms(0.88)));
        } else {
          var tLast = tJ + 8 * tau;
          if (t > tToss && t < tLast) {
            var bop = 0;
            for (var j = 0; j < 9; j++) bop += pulse(t, tJ + j * tau - 40, 150);
            st.phi -= 0.07 * bop; st.hl += 0.04 * bop;
            var jw = smooth((t - tToss) / 200);
            st.fN = lerp(st.fN, 2.3 + 0.35 * Math.sin(t * 0.027), jw); st.fF = lerp(st.fF, -0.35 - 0.35 * Math.sin(t * 0.027 + 1.4), jw);
            st.tail = 0.25 * Math.sin(t * 0.027) * jw;
            st.mouthO = 0.35 + 0.3 * Math.sin(t * 0.01);
            st.lean = 0.04 * Math.sin(t * 0.0135);
          }
          for (var k = 0; k < 3; k++) st.sq += 0.04 * damp(t, tJ + (k + 6) * tau, 3, 7);
          if (t >= tLast) { st.happy = t > tLast + 120; st.smile = 1; st.lean = -0.6 * towerSway(t); }
          st.open = Math.min(blinkAt(t, ms(0.55) - 100), blinkAt(t, ms(0.92)));
        }
        // claps after the climax
        var clapW = 0, clapC = 0;
        for (var c = 0; c < T.claps.length; c++) {
          var tc = ms(T.claps[c]);
          clapC = Math.max(clapC, pulse(t, tc - 110, 220));
        }
        clapW = smooth((t - ms(T.claps[0]) + 260) / 160) * (1 - smooth((t - ms(T.claps[T.claps.length - 1]) - 220) / 200));
        if (clapW > 0) {
          st.fN = lerp(st.fN, lerp(0.3, -0.42, clapC), clapW);
          st.fF = lerp(st.fF, lerp(-1.45, -0.72, clapC), clapW);
        }
        st.clapW = clapW; st.clapC = clapC;
        // eyes follow the action
        st.lookX = 0.25; st.lookY = -1;
        if (isSuper && t > tToss && t < tJ + 8 * tau) st.lookX = 0.45 * Math.sin(t * 0.0134);
        if (st.happy) st.lookY = 0;
      }
      function towerSway(t) {
        if (!isSuper) return 0;
        var tl = tJ + 8 * tau, s1 = 0;
        for (var k = 0; k < 3; k++) s1 += 0.05 * damp(t, tJ + (k + 6) * tau, 1.4, 2.2);
        return s1 + (t > tl ? 0.025 * Math.sin((t - tl) * 0.006) * smooth((t - tl) / 400) : 0);
      }

      function drawItems(t) {
        var s = Lx.ss, nx = NT[0], ny = NT[1], k;
        if (!isSuper) {
          var tc1 = ms(T.catch1), tfk = ms(T.flick), tpf = ms(T.poof), tl = tC;
          var spin = t * 0.0025, by = 0, bxo = 0, bsx = 1, bsy = 1, bA = 1;
          if (t < tToss) { bxo = wobX(t); spin += bxo / BALL_R; }
          else if (t < tc1) {
            var u = (t - tToss) / (tc1 - tToss);
            bxo = wobX(tToss) * (1 - u); by = -0.56 * 4 * u * (1 - u); spin += (t - tToss) * 0.013;
          } else if (t < tfk) {
            spin += (tc1 - tToss) * 0.013 + (t - tc1) * 0.004;
            var cq = (t - tc1) / 1000; bsy = 1 - 0.16 * Math.exp(-9 * cq) * Math.cos(TAU * 3 * cq); bsx = 2 - bsy;
          } else {
            spin += (tc1 - tToss) * 0.013 + (t - tc1) * 0.008;
            var u2 = clamp01((t - tfk) / (tpf - tfk)); by = -0.42 * easeOut(u2);
            bA = 1 - clamp01((t - tpf) / 90); bsx = bsy = 1 + 0.25 * clamp01((t - tpf) / 90);
          }
          if (bA > 0) drawBall(nx + bxo * s, ny + (by - BALL_R) * s, BALL_R * s, spin, -0.35 + bxo * 3, bsx, bsy, bA);
          // the star: appears in the poof, floats down onto the nose, glows
          if (t > tpf) {
            var sq = clamp01((t - tpf) / 230), u3 = clamp01((t - tpf - 60) / (tl - tpf - 60));
            var sy0 = ny + (-0.42 - BALL_R) * s, sy1 = ny - 0.45 * STAR_R * s;
            var syy = lerp(sy0, sy1, easeIn(u3));
            var hop = t > tl ? Math.abs(damp(t, tl, 2.2, 5)) * 0.12 * s : 0;
            var lq = (t - tl) / 1000, ssq = t > tl ? 0.18 * Math.exp(-8 * lq) * Math.cos(TAU * 3 * lq) : 0;
            var rot = (1 - easeOut(u3)) * TAU * 0.6 * -1 + (t > tl ? 0.06 * Math.sin((t - tl) * 0.008) * smooth((t - tl) / 300) : 0);
            var gA = 0.9 + (t > tl ? 0.6 * Math.max(0, 1 - (t - tl) / 700) : 0);
            if (u3 > 0 && u3 < 1) {              // a sparkle trail while it floats down
              ctx.globalCompositeOperation = 'lighter';
              for (var tr = 1; tr <= 4; tr++) {
                var ty = lerp(sy0, sy1, easeIn(Math.max(0, u3 - tr * 0.07)));
                ctx.fillStyle = hexA(tr % 2 ? accent : '#FFFFFF', 0.75 * (1 - tr / 5));
                sparkPath(ctx, nx + Math.sin(tr * 2.1 + t * 0.01) * 0.05 * s, ty - 0.12 * s, 0.05 * s * (1 - tr / 6)); ctx.fill();
              }
              ctx.globalCompositeOperation = 'source-over';
            }
            drawStar(nx, syy - hop, STAR_R * s * easeOutBack(sq), rot, 1 + ssq, 1 - ssq, 1, gA, t, true);
          }
          poofAt(nx, ny + (-0.42 - BALL_R) * s, (t - tpf) / 450, 0.42);
          burstAt(nx, ny - 0.45 * STAR_R * s, t - tl, 1.3, ny - 0.45 * STAR_R * s - Lx.top - 10);
        } else {
          var sway = towerSway(t), csw = Math.cos(sway), ssw = Math.sin(sway);
          var order = [0, 1, 2], spinB = t * 0.003 + (t > tToss ? (Math.min(t, tJ + 6 * tau) - tToss) * 0.006 : 0);
          for (var oi = 0; oi < 3; oi++) {
            k = order[oi];
            if (!itemState(k, t)) continue;
            var ox = IO.x, oy = IO.y, rot = IO.rot, sx = 1, sy = 1;
            if (IO.stacked) {
              var lq2 = (t - IO.land) / 1000, sqv = 0.16 * Math.exp(-9 * lq2) * Math.cos(TAU * 3 * lq2);
              sx = 1 + sqv; sy = 1 - sqv;
              var rx0 = ox * csw - oy * ssw, ry0 = ox * ssw + oy * csw; ox = rx0; oy = ry0; rot = sway;
            }
            var x = nx + ox * s, y = ny + oy * s;
            if (k === 0) drawBall(x, y, BALL_R * s * IO.sc, spinB, -0.35 + rot * 0.5, sx, sy, 1);
            else if (k === 1) drawHeart(x, y, HEART_R * s * IO.sc, rot, sx, sy, 1, t);
            else drawStar(x, y, STAR_RS * s * IO.sc, rot, sx, sy, 1, 1 + (t > tC ? 0.5 * Math.max(0, 1 - (t - tC) / 800) : 0), t, true);
          }
          // poofs where the heart and the star appear
          poofAt(nx - 0.66 * s, ny - 0.72 * s, (t - ms(T.poofH)) / 450, 0.34);
          poofAt(nx + 0.66 * s, ny - 0.72 * s, (t - ms(T.poofS)) / 450, 0.34);
          // little pops as each lands on the tower
          for (k = 0; k < 3; k++) {
            var la = t - (tJ + (k + 6) * tau);
            if (la > 0 && la < 350) {
              var py0 = ny + (SLOT[k] + IR[k]) * s;
              ctx.globalCompositeOperation = 'lighter';
              for (var p = 0; p < 6; p++) {
                var pa = Math.PI + p / 5 * Math.PI, pr = s * (0.12 + 0.25 * easeOut(la / 350));
                ctx.fillStyle = hexA(p % 2 ? '#FFFFFF' : accent, 1 - la / 350);
                sparkPath(ctx, nx + Math.cos(pa) * pr * 1.3, py0 + Math.sin(pa) * pr * 0.5, s * 0.04); ctx.fill();
              }
              ctx.globalCompositeOperation = 'source-over';
            }
          }
          var topY = ny + SLOT[2] * s;
          burstAt(nx + ssw * SLOT[2] * -s, topY, t - tC, 1.5, topY - Lx.top - 10);
        }
        // clap marks at the flipper tips
        if (st.clapW > 0.5) {
          for (var c = 0; c < T.claps.length; c++) {
            var age = t - ms(T.claps[c]);
            if (age > 0 && age < 300) {
              var fx = Lx.ox + 0.44 * s, fy = Lx.oy - 0.64 * s;
              clapMarks(fx, fy, age);
            }
          }
        }
      }

      function drawConfetti(t, near) {
        var s = Lx.s, t0c = ms(T.confetti);
        for (var i = 0; i < conf.length; i++) {
          var C = conf[i], age = (t - t0c - C.dl) / 1000;
          if (C.near !== near) continue;
          if (age <= 0) continue;
          var y = Lx.top + 0.16 * s + C.y0 * (H - Lx.top) * 0.5 + age * C.v * H;
          if (y > H + 20) continue;
          var x = C.x * W + Math.sin(age * 2.6 + C.ph) * C.sw * W;
          var a = clamp01(age * 6) * (near ? 1 : 0.8);
          var r = C.size * s * (near ? 1 : 0.78);
          ctx.save(); ctx.translate(x, y); ctx.globalAlpha = a;
          if (C.fish) {
            ctx.rotate(C.rot + Math.sin(age * 3 + C.ph) * 0.4); ctx.scale(C.dir, 1);
            fishPath(ctx, r, 0.18 * Math.sin(age * 14 + C.ph));
            ctx.fillStyle = C.col; ctx.fill();
            ctx.strokeStyle = 'rgba(30,20,50,.45)'; ctx.lineWidth = Math.max(0.8, r * 0.1); ctx.stroke();
            ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(r * 0.05, -r * 0.25, r * 0.35, r * 0.1, 0, 0, TAU); ctx.fill();
            ctx.fillStyle = '#1C1630'; ctx.beginPath(); ctx.arc(r * 0.5, -r * 0.08, r * 0.11, 0, TAU); ctx.fill();
          } else {
            ctx.rotate(C.rot + C.vr * age); ctx.scale(1, 0.55 + 0.45 * Math.abs(Math.cos(age * 4 + C.ph)));
            starPath(ctx, 0, 0, r * 0.95, 0, 0.5, 0.2);
            ctx.fillStyle = C.col; ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.arc(-r * 0.15, -r * 0.2, r * 0.18, 0, TAU); ctx.fill();
          }
          ctx.restore();
        }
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
        spr = sprPink = sprSoft = sprPrim = sprGlow = null;
      };
    }
  });
})();
