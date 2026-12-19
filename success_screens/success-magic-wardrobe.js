/* success-magic-wardrobe.js — מסך הצלחה: אֲרוֹן הַקְּסָמִים 👗
   חדר הלבשה חלומי בלילה: טפט פסים רך עם לוחות עץ, שרשרת נורות קטנות מנצנצות, אלומת
   זרקור רכה שנופלת על שטיח עגול ופרוותי, שולחן איפור עם חצאית מסולסלת ומראה מוקפת
   נורות זוהרות (בקבוקי בושם, קופסת תכשיטים), פוף קטן ומתלה כובעים עם כובע קש, צעיף
   ותיק. ארון פסטל מקושט (כתר מסולסל, מדליון לב מזהב, רגליים מעוקלות) פותח את דלתותיו
   בקרני אור; שמלה על קולב מרחפת החוצה בנדנוד, נוחתת על בובת התופרת ומסתובבת —
   החצאית מתנפנפת ונפתחת, ובהחלקות נוצצות של אור הצבעים והדוגמה מתחלפים: פסים ←
   נקודות ← כוכבים (בצבעי הסקין). זוג נעליים נוצצות מקפץ החוצה מהמדף ונוחת מתחתיה,
   ונזר זהב נופל מלמעלה אל ראש הבובה בהבזק אור. חתלתולה לבנה עם פפיון יושבת על הפוף,
   עוקבת בעיניים נוצצות אחרי הסיבובים ומחייכת ^^ כשהנזר נוחת.
   בסופר: חצאית טוטו מסתחררת החוצה ומרחפת לצד השמלה, המראה זורקת זרקור שסורק את
   החדר ונעצר עליהן, סרטים ועלי ורדים מסתחררים סביב שתיהן — והכל נגמר בלב גדול של
   נצנצים.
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
  function heartPath(c, x, y, r) {            // small heart, point down, centred on (x,y)
    c.beginPath();
    c.moveTo(x, y + r * 0.9);
    c.bezierCurveTo(x - r * 1.25, y + r * 0.05, x - r * 0.75, y - r * 1.05, x, y - r * 0.45);
    c.bezierCurveTo(x + r * 0.75, y - r * 1.05, x + r * 1.25, y + r * 0.05, x, y + r * 0.9);
    c.closePath();
  }
  function rrect(c, x, y, w, h, r) {
    c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  var seed = 1;
  function srnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function sr(a, b) { return a + srnd() * (b - a); }

  // ─── the stage, in stage units (1 = s px), origin on the floor line, y down ───
  var SPAN_UP = 3.22, SPAN_DN = 0.42;
  var WDW = 0.68, WTOP = -2.45, WIN0 = -2.35, WIN1 = -0.38, DOORW = 0.6;   // wardrobe half-width, body top, opening
  var DWAIST = -1.6, SW = 0.15, SKH = 1.0, SKR = 0.58, SKRY = 0.09;          // the dress on the form
  var CAPY = -2.17, CAPR = 0.07;                                             // the form's neck cap (the tiara sits on it)
  // the outfit looks: stripes → polka dots → stars
  var NSTRIPE = 14, DOTROWS = [0.14, 0.33, 0.52, 0.71, 0.9];

  // sparkle heart outline (super): 28 points evenly spaced by arc length from the top notch
  var HEART = (function () {
    var N = 720, xs = [], ys = [], cl = [0], i, j = 0, k;
    for (i = 0; i <= N; i++) {
      var t = i / N * TAU, sn = Math.sin(t);
      xs.push(16 * sn * sn * sn);
      ys.push(-(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)));
      if (i) cl.push(cl[i - 1] + Math.sqrt((xs[i] - xs[i - 1]) * (xs[i] - xs[i - 1]) + (ys[i] - ys[i - 1]) * (ys[i] - ys[i - 1])));
    }
    var tot = cl[N], pts = [], out = [], top = 1e9, bot = -1e9;
    for (k = 0; k < 28; k++) {
      var want = tot * k / 28;
      while (cl[j + 1] < want) j++;
      var f = (want - cl[j]) / ((cl[j + 1] - cl[j]) || 1);
      pts.push([lerp(xs[j], xs[j + 1], f), lerp(ys[j], ys[j + 1], f)]);
    }
    for (k = 0; k < N; k += 12) out.push([xs[k], ys[k]]);
    for (k = 0; k <= N; k++) { top = Math.min(top, ys[k]); bot = Math.max(bot, ys[k]); }
    return { pts: pts, out: out, top: top, bot: bot };
  })();

  window.SUCCESS.styles.push({
    name: 'magic-wardrobe',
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
      var lineDk = mixHex(primary, '#140826', 0.72);

      var LOOKS = [
        { base: primary, pat: 0, c1: mixHex(primary, '#FFFFFF', 0.82), c2: mixHex(primary, '#FFFFFF', 0.55) },
        { base: mixHex(accent, pink, 0.45), pat: 1, c1: '#FFFFFF', c2: mixHex(primary, '#FFFFFF', 0.3) },
        { base: mixHex(glow, primary, 0.35), pat: 2, c1: '#FFE36B', c2: '#FFFFFF' }
      ];
      LOOKS.forEach(function (L) {
        L.lt = mixHex(L.base, '#FFFFFF', 0.45); L.dk = mixHex(L.base, '#1A0A30', 0.32); L.line = mixHex(L.base, '#1A0A30', 0.66);
      });

      // ─── timeline (fractions of dur) ───
      var T = isSuper
        ? { doors: [0.02, 0.085], dress: [0.06, 0.2], twirl: [0.19, 0.43], sw1: [0.235, 0.285], sw2: [0.3, 0.35],
            shoeA: [0.28, 0.385], shoeB: [0.31, 0.415], tiara: [0.385, 0.44], txt: 0.24,
            tutu: [0.44, 0.58], beam: [0.5, 0.7], swirl: [0.58, 0.99], heart: [0.72, 0.84] }
        : { doors: [0.03, 0.14], dress: [0.11, 0.35], twirl: [0.33, 0.68], sw1: [0.4, 0.475], sw2: [0.5, 0.575],
            shoeA: [0.44, 0.6], shoeB: [0.49, 0.645], tiara: [0.6, 0.675], txt: 0.38 };
      function ms(f) { return f * dur; }
      function prog(t, r) { return r ? clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)) : 0; }
      function win(t, r) { var q = prog(t, r); return q <= 0 || q >= 1 ? 0 : Math.sin(q * Math.PI); }

      // ─── canvas, DPR-aware, re-fitted on resize; static room in off-DOM layers ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var back = document.createElement('canvas'), room = document.createElement('canvas');
      var W = 0, H = 0, DPR = 1, s = 100;
      var Lx = {};

      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        var top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        s = Math.min((H * 0.985 - top) / (SPAN_UP + SPAN_DN), W / 4.3);
        var extra = Math.max(0, H * 0.985 - top - (SPAN_UP + SPAN_DN) * s);
        Lx.top = top; Lx.cx = W / 2;
        Lx.fy = top + SPAN_UP * s + extra * 0.55;
        Lx.uL = -Lx.cx / s; Lx.uR = (W - Lx.cx) / s;
        Lx.vT = (top - Lx.fy) / s; Lx.vB = (H - Lx.fy) / s;
        Lx.wx = Math.max(-1.82, Lx.uL + 0.88);                 // wardrobe
        Lx.vx = Math.min(2.06, Lx.uR - 0.5);                  // vanity
        var g0 = Lx.wx + WDW + 0.02, g1 = Lx.vx - 0.6;
        Lx.dx = isSuper ? lerp(g0, g1, 0.34) : (g0 + g1) / 2;   // dress form
        Lx.tx = lerp(g0, g1, 0.8);                              // super: the tutu's spot
        Lx.ty = -1.5;
        Lx.px = isSuper ? (Lx.dx + Lx.tx) / 2 : Lx.dx;          // the spotlight / the pair's centre
        Lx.hx = Lx.vx + 1.0 < Lx.uR - 0.3 ? Lx.vx + 1.0 : null; // hat stand where it fits
        // the heart (super): around both outfits, below the clear line
        var hTop = Math.max(Lx.vT + 0.12, -3.0), hBot = -0.22, hk = (hBot - hTop) / (HEART.bot - HEART.top);
        hk = Math.min(hk, (Lx.uR - Lx.uL - 0.3) / 32);
        Lx.hk = hk; Lx.hcx = Lx.px; Lx.hcy = hTop - HEART.top * hk;
        Lx.hp = HEART.pts.map(function (p) { return [Lx.hcx + p[0] * hk, Lx.hcy + p[1] * hk]; });
      }

      function stageCtx(c) { c.setTransform(DPR * s, 0, 0, DPR * s, DPR * Lx.cx, DPR * Lx.fy); c.lineJoin = 'round'; c.lineCap = 'round'; }

      function buildLayers() {
        back.width = room.width = cv.width; back.height = room.height = cv.height;
        var b = back.getContext('2d'), f = room.getContext('2d'), i, j, x, y, g;
        stageCtx(b); stageCtx(f);
        seed = 777;
        var uL = Lx.uL - 0.1, uR = Lx.uR + 0.1, vT = Lx.vT, vB = Math.max(0.3, Lx.vB + 0.1);

        // ── back: the wall: soft stripes, wainscot panels, the garland string ──
        g = b.createLinearGradient(0, vT, 0, 0);
        g.addColorStop(0, mixHex('#24183F', primary, 0.14)); g.addColorStop(1, mixHex('#3A2754', primary, 0.2));
        b.fillStyle = g; b.fillRect(uL, vT, uR - uL, -vT);
        for (x = Math.floor(uL / 0.3) * 0.3, j = 0; x < uR; x += 0.3, j++) {
          b.fillStyle = 'rgba(255,255,255,.03)'; b.fillRect(x, vT, 0.15, -0.95 - vT);
          b.fillStyle = hexA(mixHex(pink, '#FFFFFF', 0.4), 0.1);
          for (y = vT + 0.2 + (j % 2) * 0.2; y < -1.05; y += 0.4) { heartPath(b, x + 0.225, y, 0.028); b.fill(); }
        }
        // wainscot: chair rail + panels
        b.fillStyle = mixHex('#4A3468', primary, 0.18); b.fillRect(uL, -0.95, uR - uL, 0.95);
        b.fillStyle = mixHex('#6A5090', primary, 0.2); b.fillRect(uL, -0.99, uR - uL, 0.06);
        b.fillStyle = 'rgba(255,255,255,.18)'; b.fillRect(uL, -0.99, uR - uL, 0.012);
        b.strokeStyle = 'rgba(255,255,255,.1)'; b.lineWidth = 0.014;
        for (x = Math.floor(uL / 0.7) * 0.7; x < uR; x += 0.7) { b.beginPath(); rrect(b, x + 0.08, -0.84, 0.54, 0.66, 0.04); b.stroke(); }
        b.fillStyle = mixHex('#5A4280', primary, 0.15); b.fillRect(uL, -0.09, uR - uL, 0.09);
        // floor (parquet) and the soft pool of the spotlight
        g = b.createLinearGradient(0, 0, 0, vB);
        g.addColorStop(0, '#4A3150'); g.addColorStop(1, '#1E1226');
        b.fillStyle = g; b.fillRect(uL, 0, uR - uL, vB);
        b.strokeStyle = 'rgba(15,5,25,.35)'; b.lineWidth = 0.012;
        var py = [0, 0.1, 0.22, 0.37, 0.56, 0.8];
        for (i = 1; i < py.length; i++) {
          b.beginPath(); b.moveTo(uL, py[i]); b.lineTo(uR, py[i]); b.stroke();
          for (x = uL + (i * 0.41) % 0.8; x < uR; x += 0.8 + i * 0.06) { b.beginPath(); b.moveTo(x, py[i - 1]); b.lineTo(x, py[i]); b.stroke(); }
        }
        // the round fluffy rug
        b.save(); b.translate(Lx.px, 0.2); b.scale(1, 0.15);
        var rugR = isSuper ? 1.75 : 1.4;
        b.fillStyle = mixHex(pink, '#FFFFFF', 0.12);
        b.beginPath();
        for (i = 0; i <= 48; i++) { var ra = i / 48 * TAU, rr2 = rugR * (1 + 0.025 * Math.sin(ra * 24)); if (i) b.lineTo(Math.cos(ra) * rr2, Math.sin(ra) * rr2); else b.moveTo(Math.cos(ra) * rr2, Math.sin(ra) * rr2); }
        b.closePath(); b.fill();
        [[0.86, mixHex(primary, '#FFFFFF', 0.3)], [0.62, mixHex(pink, '#FFFFFF', 0.4)], [0.36, mixHex(accent, '#FFFFFF', 0.3)]].forEach(function (q) {
          b.fillStyle = q[1]; b.beginPath(); b.arc(0, 0, rugR * q[0], 0, TAU); b.fill();
        });
        b.restore();
        g = b.createLinearGradient(0, 0.05, 0, 0.45);
        g.addColorStop(0, 'rgba(30,10,50,.25)'); g.addColorStop(1, 'rgba(30,10,50,0)');
        b.fillStyle = g; b.fillRect(Lx.px - 2, 0.05, 4, 0.4);
        // the garland string (bulbs glow per frame)
        Lx.bulbs = [];
        var gy0 = Math.max(vT + 0.22, -3.02), gsp = 0.62;
        b.strokeStyle = 'rgba(230,210,255,.45)'; b.lineWidth = 0.012; b.beginPath();
        for (x = Math.floor(uL / gsp) * gsp; x < uR; x += gsp) {
          b.moveTo(x, gy0); b.quadraticCurveTo(x + gsp / 2, gy0 + 0.24, x + gsp, gy0);
          for (j = 1; j < 3; j++) {
            var bu = j / 3, bx = x + gsp * bu, byy = gy0 + 2 * bu * (1 - bu) * 0.24;
            Lx.bulbs.push([bx, byy + 0.03, (Lx.bulbs.length) % 4]);
          }
        }
        b.stroke();
        var BC = [mixHex(pink, '#FFFFFF', 0.3), mixHex(accent, '#FFFFFF', 0.3), mixHex(glow, '#FFFFFF', 0.35), mixHex(primary, '#FFFFFF', 0.4)];
        Lx.bulbs.forEach(function (q) {
          b.fillStyle = BC[q[2]]; b.beginPath(); b.ellipse(q[0], q[1], 0.026, 0.034, 0, 0, TAU); b.fill();
          b.fillStyle = 'rgba(255,255,255,.7)'; b.beginPath(); b.arc(q[0] - 0.008, q[1] - 0.01, 0.009, 0, TAU); b.fill();
        });
        // fade the room's edges into the host's backdrop
        b.save(); b.globalCompositeOperation = 'destination-in';
        g = b.createLinearGradient(-4.3, 0, 4.3, 0);
        g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.12, 'rgba(0,0,0,1)'); g.addColorStop(0.88, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        b.fillStyle = g; b.fillRect(uL - 1, vT - 1, uR - uL + 2, vB - vT + 2);
        g = b.createLinearGradient(0, vT, 0, vB);
        g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.55 / (vB - vT), 'rgba(0,0,0,1)');
        g.addColorStop(clamp01((0.3 - vT) / (vB - vT)), 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0.15)');
        b.fillStyle = g; b.fillRect(uL - 1, vT - 1, uR - uL + 2, vB - vT + 2);
        b.restore();
        // the soft overhead spotlight (fades out well under the clear line)
        b.save(); b.globalCompositeOperation = 'lighter';
        var sw0 = 0.35, sw1 = isSuper ? 1.95 : 1.45;
        g = b.createLinearGradient(0, vT, 0, 0.3);
        g.addColorStop(0, 'rgba(255,240,220,0)'); g.addColorStop(0.35, 'rgba(255,240,220,.04)'); g.addColorStop(1, 'rgba(255,236,215,.13)');
        b.fillStyle = g; b.beginPath(); b.moveTo(Lx.px - sw0, vT); b.lineTo(Lx.px + sw0, vT); b.lineTo(Lx.px + sw1, 0.25); b.lineTo(Lx.px - sw1, 0.25); b.closePath(); b.fill();
        b.translate(Lx.px, 0.18); b.scale(1, 0.16);
        g = b.createRadialGradient(0, 0, 0, 0, 0, sw1 * 1.1);
        g.addColorStop(0, 'rgba(255,240,225,.16)'); g.addColorStop(1, 'rgba(255,240,225,0)');
        b.fillStyle = g; b.beginPath(); b.arc(0, 0, sw1 * 1.1, 0, TAU); b.fill();
        b.restore();

        // ── room layer: wardrobe body + interior, dress form, vanity, stool, hat stand ──
        drawWardrobe(f, Lx.wx);
        drawForm(f, Lx.dx);
        drawVanity(f, Lx.vx);
        if (Lx.hx !== null) drawHatStand(f, Lx.hx);
      }

      // ─── static pieces ───
      var wC, wSh, wLt, gold, goldDk;
      function setColors() {
        wC = mixHex(primary, '#FFFFFF', 0.62); wSh = mixHex(primary, '#4A2A6A', 0.3); wLt = mixHex(primary, '#FFFFFF', 0.82);
        gold = '#F3C452'; goldDk = '#9A6512';
      }
      setColors();
      function drawWardrobe(f, wx) {
        var x;
        var g, i;
        f.strokeStyle = lineDk; f.lineWidth = 0.02;
        // cabriole legs
        [-1, 1].forEach(function (sd) {
          var lx = wx + sd * (WDW - 0.12);
          f.fillStyle = wSh; f.beginPath(); f.moveTo(lx - 0.07, -0.3);
          f.bezierCurveTo(lx - 0.02 * sd - 0.06, -0.18, lx + sd * 0.07, -0.12, lx + sd * 0.05, 0);
          f.lineTo(lx + sd * 0.11, 0); f.bezierCurveTo(lx + sd * 0.12, -0.12, lx + 0.05, -0.2, lx + 0.07, -0.3); f.closePath(); f.fill(); f.stroke();
          f.fillStyle = gold; f.beginPath(); f.ellipse(lx + sd * 0.08, -0.01, 0.045, 0.02, 0, 0, TAU); f.fill(); f.stroke();
        });
        // plinth + body
        g = f.createLinearGradient(wx - WDW, 0, wx + WDW, 0);
        g.addColorStop(0, wSh); g.addColorStop(0.12, wC); g.addColorStop(0.5, wLt); g.addColorStop(0.88, wC); g.addColorStop(1, wSh);
        f.fillStyle = g; f.beginPath(); rrect(f, wx - WDW - 0.04, -0.34, 2 * WDW + 0.08, 0.1, 0.03); f.fill(); f.stroke();
        f.beginPath(); f.moveTo(wx - WDW, -0.3); f.lineTo(wx - WDW, WTOP + 0.06); f.quadraticCurveTo(wx - WDW, WTOP, wx - WDW + 0.06, WTOP);
        f.lineTo(wx + WDW - 0.06, WTOP); f.quadraticCurveTo(wx + WDW, WTOP, wx + WDW, WTOP + 0.06); f.lineTo(wx + WDW, -0.3); f.closePath(); f.fill(); f.stroke();
        // crown: scrolled arch with a golden heart medallion and finials
        f.beginPath(); f.moveTo(wx - WDW - 0.04, WTOP + 0.02);
        f.bezierCurveTo(wx - WDW + 0.1, WTOP - 0.05, wx - 0.45, WTOP - 0.05, wx - 0.38, WTOP - 0.14);
        f.bezierCurveTo(wx - 0.3, WTOP - 0.3, wx - 0.12, WTOP - 0.36, wx, WTOP - 0.36);
        f.bezierCurveTo(wx + 0.12, WTOP - 0.36, wx + 0.3, WTOP - 0.3, wx + 0.38, WTOP - 0.14);
        f.bezierCurveTo(wx + 0.45, WTOP - 0.05, wx + WDW - 0.1, WTOP - 0.05, wx + WDW + 0.04, WTOP + 0.02);
        f.closePath(); f.fillStyle = g; f.fill(); f.stroke();
        f.strokeStyle = gold; f.lineWidth = 0.022;
        f.beginPath(); f.moveTo(wx - 0.5, WTOP - 0.05); f.bezierCurveTo(wx - 0.32, WTOP - 0.12, wx - 0.3, WTOP - 0.26, wx - 0.16, WTOP - 0.28); f.stroke();
        f.beginPath(); f.moveTo(wx + 0.5, WTOP - 0.05); f.bezierCurveTo(wx + 0.32, WTOP - 0.12, wx + 0.3, WTOP - 0.26, wx + 0.16, WTOP - 0.28); f.stroke();
        f.beginPath(); f.arc(wx - 0.5, WTOP - 0.09, 0.04, 0, TAU * 0.8); f.stroke();
        f.beginPath(); f.arc(wx + 0.5, WTOP - 0.09, 0.04, Math.PI * 0.2, Math.PI * 1.0 + 0.6); f.stroke();
        g = f.createRadialGradient(wx - 0.04, WTOP - 0.42, 0.01, wx, WTOP - 0.38, 0.16);
        g.addColorStop(0, '#FFF6CC'); g.addColorStop(0.6, gold); g.addColorStop(1, '#C98A1C');
        f.fillStyle = g; heartPath(f, wx, WTOP - 0.36, 0.14); f.fill(); f.strokeStyle = goldDk; f.lineWidth = 0.016; f.stroke();
        f.fillStyle = pink; heartPath(f, wx, WTOP - 0.355, 0.075); f.fill();
        f.fillStyle = 'rgba(255,255,255,.75)'; f.beginPath(); f.arc(wx - 0.035, WTOP - 0.39, 0.018, 0, TAU); f.fill();
        [-1, 1].forEach(function (sd) {
          f.fillStyle = gold; f.beginPath(); f.arc(wx + sd * (WDW + 0.0), WTOP - 0.04, 0.045, 0, TAU); f.fill(); f.strokeStyle = goldDk; f.lineWidth = 0.012; f.stroke();
        });
        // gold trim around the body
        f.strokeStyle = hexA(gold, 0.85); f.lineWidth = 0.014;
        f.beginPath(); rrect(f, wx - WDW + 0.035, WTOP + 0.04, 2 * WDW - 0.07, -0.3 - WTOP - 0.07, 0.04); f.stroke();
        // interior: glowing back panel, a rail with garments, a shelf with shoe boxes
        var ix0 = wx - DOORW, ix1 = wx + DOORW;
        f.save(); f.beginPath(); rrect(f, ix0, WIN0, ix1 - ix0, WIN1 - WIN0, 0.05); f.clip();
        g = f.createRadialGradient(wx, -1.5, 0.05, wx, -1.4, 1.2);
        g.addColorStop(0, '#FFF2DA'); g.addColorStop(0.45, mixHex('#F6C6E2', primary, 0.25)); g.addColorStop(1, mixHex('#8A5AA8', primary, 0.3));
        f.fillStyle = g; f.fillRect(ix0, WIN0, ix1 - ix0, WIN1 - WIN0);
        f.strokeStyle = 'rgba(255,255,255,.25)'; f.lineWidth = 0.01;
        for (x = ix0 + 0.1; x < ix1; x += 0.2) { f.beginPath(); f.moveTo(x, WIN0); f.lineTo(x, WIN1); f.stroke(); }
        // garments hanging on the left and right of the rail (the magic dress hangs in the middle)
        [[ix0 + 0.12, mixHex(glow, '#FFFFFF', 0.4), 0], [ix0 + 0.24, mixHex(accent, '#FFFFFF', 0.35), 1], [ix1 - 0.12, mixHex(pink, '#FFFFFF', 0.3), 1]].forEach(function (q) {
          var hx = q[0], hy = -2.12;
          f.strokeStyle = '#B89A6A'; f.lineWidth = 0.012; f.beginPath(); f.moveTo(hx, -2.2); f.quadraticCurveTo(hx + 0.03, -2.16, hx, -2.12); f.stroke();
          f.beginPath(); f.moveTo(hx - 0.1, hy + 0.05); f.lineTo(hx, hy); f.lineTo(hx + 0.1, hy + 0.05); f.stroke();
          f.fillStyle = q[1]; f.strokeStyle = hexA(lineDk, 0.5); f.lineWidth = 0.012;
          f.beginPath();
          if (q[2]) { f.moveTo(hx - 0.08, hy + 0.04); f.lineTo(hx + 0.08, hy + 0.04); f.lineTo(hx + 0.07, hy + 0.3); f.lineTo(hx + 0.14, hy + 0.74); f.quadraticCurveTo(hx, hy + 0.8, hx - 0.14, hy + 0.74); f.lineTo(hx - 0.07, hy + 0.3); }
          else { f.moveTo(hx - 0.1, hy + 0.04); f.lineTo(hx + 0.1, hy + 0.04); f.lineTo(hx + 0.11, hy + 0.6); f.lineTo(hx - 0.11, hy + 0.6); }
          f.closePath(); f.fill(); f.stroke();
        });
        f.fillStyle = 'rgba(80,40,90,.18)'; f.fillRect(ix0, WIN0, ix1 - ix0, 0.1);
        // rail
        f.strokeStyle = '#C8902A'; f.lineWidth = 0.03; f.beginPath(); f.moveTo(ix0, -2.2); f.lineTo(ix1, -2.2); f.stroke();
        f.strokeStyle = '#FFE39A'; f.lineWidth = 0.01; f.beginPath(); f.moveTo(ix0, -2.207); f.lineTo(ix1, -2.207); f.stroke();
        // shelf + boxes
        f.fillStyle = wC; f.strokeStyle = lineDk; f.lineWidth = 0.014; f.beginPath(); rrect(f, ix0, -0.62, ix1 - ix0, 0.05, 0.015); f.fill(); f.stroke();
        [[ix0 + 0.02, 0.22, 0.16, mixHex(glow, '#FFFFFF', 0.3)], [ix1 - 0.26, 0.24, 0.2, mixHex(pink, '#FFFFFF', 0.3)]].forEach(function (q) {
          f.fillStyle = q[3]; f.beginPath(); rrect(f, q[0], WIN1 - q[2], q[1], q[2], 0.02); f.fill(); f.stroke();
          f.fillStyle = 'rgba(255,255,255,.6)'; f.fillRect(q[0], WIN1 - q[2], q[1], 0.03);
          f.fillStyle = hexA(lineDk, 0.4); heartPath(f, q[0] + q[1] / 2, WIN1 - q[2] / 2 + 0.01, 0.03); f.fill();
        });
        f.restore();
        f.strokeStyle = lineDk; f.lineWidth = 0.018; f.beginPath(); rrect(f, ix0, WIN0, ix1 - ix0, WIN1 - WIN0, 0.05); f.stroke();
      }
      function drawForm(f, dx) {
        var g;
        f.strokeStyle = lineDk; f.lineWidth = 0.018;
        // tripod legs + pole
        [[-1, 0.3], [1, 0.3], [0, 0.0]].forEach(function (q) {
          f.strokeStyle = '#9A6A22'; f.lineWidth = 0.05; f.beginPath(); f.moveTo(dx, -0.42);
          f.quadraticCurveTo(dx + q[0] * 0.1, -0.12, dx + q[0] * q[1], q[0] ? -0.02 : 0.03); f.stroke();
          f.strokeStyle = '#F2C866'; f.lineWidth = 0.022; f.stroke();
          f.fillStyle = gold; f.beginPath(); f.arc(dx + q[0] * q[1], q[0] ? -0.01 : 0.04, 0.035, 0, TAU); f.fill(); f.strokeStyle = goldDk; f.lineWidth = 0.01; f.stroke();
        });
        f.strokeStyle = '#9A6A22'; f.lineWidth = 0.055; f.beginPath(); f.moveTo(dx, -0.4); f.lineTo(dx, DWAIST + 0.2); f.stroke();
        f.strokeStyle = '#F2C866'; f.lineWidth = 0.024; f.stroke();
        // the torso (linen) with a seam and a little heart pincushion
        var y0 = DWAIST;
        f.beginPath();
        f.moveTo(dx - 0.055, y0 - 0.52);
        f.quadraticCurveTo(dx - 0.2, y0 - 0.5, dx - 0.22, y0 - 0.42);
        f.bezierCurveTo(dx - 0.24, y0 - 0.3, dx - 0.13, y0 - 0.16, dx - 0.14, y0);
        f.bezierCurveTo(dx - 0.15, y0 + 0.08, dx - 0.2, y0 + 0.12, dx - 0.19, y0 + 0.2);
        f.lineTo(dx + 0.19, y0 + 0.2);
        f.bezierCurveTo(dx + 0.2, y0 + 0.12, dx + 0.15, y0 + 0.08, dx + 0.14, y0);
        f.bezierCurveTo(dx + 0.13, y0 - 0.16, dx + 0.24, y0 - 0.3, dx + 0.22, y0 - 0.42);
        f.quadraticCurveTo(dx + 0.2, y0 - 0.5, dx + 0.055, y0 - 0.52);
        f.closePath();
        g = f.createLinearGradient(dx - 0.22, 0, dx + 0.22, 0);
        g.addColorStop(0, '#CDB6A8'); g.addColorStop(0.35, '#FFF4EA'); g.addColorStop(1, '#D9C2B2');
        f.fillStyle = g; f.fill(); f.strokeStyle = '#6A4A3A'; f.lineWidth = 0.018; f.stroke();
        f.strokeStyle = 'rgba(120,90,70,.45)'; f.lineWidth = 0.01; f.setLineDash([0.025, 0.02]);
        f.beginPath(); f.moveTo(dx, y0 - 0.5); f.quadraticCurveTo(dx - 0.02, y0 - 0.2, dx, y0 + 0.19); f.stroke(); f.setLineDash([]);
        f.fillStyle = '#9A6A3A'; f.beginPath(); rrect(f, dx - 0.2, y0 + 0.18, 0.4, 0.05, 0.02); f.fill(); f.stroke();
        // neck + cap knob
        f.fillStyle = '#E9D6C6'; f.strokeStyle = '#6A4A3A'; f.lineWidth = 0.016;
        f.beginPath(); rrect(f, dx - 0.05, y0 - 0.58, 0.1, 0.08, 0.02); f.fill(); f.stroke();
        g = f.createRadialGradient(dx - 0.025, CAPY - 0.03, 0.005, dx, CAPY, CAPR);
        g.addColorStop(0, '#E8B47A'); g.addColorStop(1, '#8A5424');
        f.fillStyle = g; f.beginPath(); f.arc(dx, CAPY, CAPR, 0, TAU); f.fill(); f.stroke();
        f.fillStyle = 'rgba(255,255,255,.5)'; f.beginPath(); f.arc(dx - 0.022, CAPY - 0.025, 0.015, 0, TAU); f.fill();
        f.fillStyle = '#FF7A9E'; heartPath(f, dx + 0.15, y0 - 0.44, 0.055); f.fill(); f.strokeStyle = '#8A2A40'; f.lineWidth = 0.01; f.stroke();
        f.strokeStyle = '#B0B8C8'; f.lineWidth = 0.008;
        [[0.13, -0.47, -0.6], [0.17, -0.46, 0.4], [0.15, -0.43, -0.1]].forEach(function (q) {
          f.beginPath(); f.moveTo(dx + q[0], y0 + q[1]); f.lineTo(dx + q[0] + Math.sin(q[2]) * 0.06, y0 + q[1] - Math.cos(q[2]) * 0.06); f.stroke();
          f.fillStyle = ['#FFD24A', '#7AC8FF', '#FFFFFF'][Math.abs(Math.round(q[2] * 10)) % 3]; f.beginPath(); f.arc(dx + q[0] + Math.sin(q[2]) * 0.065, y0 + q[1] - Math.cos(q[2]) * 0.065, 0.012, 0, TAU); f.fill();
        });
      }
      function drawVanity(f, vx) {
        var x;
        var g, i;
        f.strokeStyle = lineDk; f.lineWidth = 0.018;
        // the mirror on its stand
        var mx0 = vx - 0.4, mx1 = vx + 0.4, mTop = -2.48, mBot = -0.95, mr = 0.4;
        var frameP = function (gg) {
          f.beginPath(); f.moveTo(mx0 - gg, mBot); f.lineTo(mx0 - gg, mTop + mr); f.arc(vx, mTop + mr, mr + gg, Math.PI, TAU); f.lineTo(mx1 + gg, mBot); f.closePath();
        };
        g = f.createLinearGradient(mx0, 0, mx1, 0);
        g.addColorStop(0, '#E9B54A'); g.addColorStop(0.5, '#FFE8A6'); g.addColorStop(1, '#C98E24');
        frameP(0.09); f.fillStyle = g; f.fill(); f.stroke();
        frameP(0); g = f.createLinearGradient(vx - 0.3, mTop, vx + 0.3, mBot);
        g.addColorStop(0, '#F3EEFF'); g.addColorStop(0.4, mixHex('#B9B2E0', glow, 0.25)); g.addColorStop(1, mixHex('#7C6AA8', primary, 0.25));
        f.fillStyle = g; f.fill(); f.strokeStyle = goldDk; f.lineWidth = 0.014; f.stroke();
        f.save(); frameP(0); f.clip();
        f.fillStyle = 'rgba(255,255,255,.35)';
        f.beginPath(); f.moveTo(mx0 + 0.1, mBot); f.lineTo(mx0 + 0.32, mTop); f.lineTo(mx0 + 0.44, mTop); f.lineTo(mx0 + 0.22, mBot); f.closePath(); f.fill();
        f.beginPath(); f.moveTo(mx0 + 0.36, mBot); f.lineTo(mx0 + 0.58, mTop); f.lineTo(mx0 + 0.62, mTop); f.lineTo(mx0 + 0.4, mBot); f.closePath(); f.fill();
        f.fillStyle = hexA(pink, 0.18); f.beginPath(); f.ellipse(vx + 0.05, -1.45, 0.22, 0.38, 0, 0, TAU); f.fill();
        f.restore();
        // bulbs around the frame (they glow per frame)
        Lx.mb = [];
        var nb = 13;
        for (i = 0; i < nb; i++) {
          var u = i / (nb - 1), bx, byy;
          var L1 = mBot - (mTop + mr), L2 = Math.PI * (mr + 0.045), Ltot = 2 * L1 + L2, d = u * Ltot;
          if (d < L1) { bx = mx0 - 0.045; byy = mBot - 0.06 - d * 0.92; }
          else if (d < L1 + L2) { var a = Math.PI + (d - L1) / L2 * Math.PI; bx = vx + Math.cos(a) * (mr + 0.045); byy = mTop + mr + Math.sin(a) * (mr + 0.045); }
          else { bx = mx1 + 0.045; byy = mTop + mr + (d - L1 - L2) * 0.92; }
          Lx.mb.push([bx, byy]);
          f.fillStyle = '#FFF8E6'; f.beginPath(); f.arc(bx, byy, 0.036, 0, TAU); f.fill(); f.strokeStyle = goldDk; f.lineWidth = 0.01; f.stroke();
        }
        Lx.mc = [vx, -1.75];
        // tabletop + ruffled skirt
        var tx0 = vx - 0.6, tx1 = vx + 0.6;
        g = f.createLinearGradient(0, -0.86, 0, 0);
        g.addColorStop(0, mixHex(pink, '#FFFFFF', 0.4)); g.addColorStop(1, mixHex(pink, '#5A2A5A', 0.3));
        f.fillStyle = g; f.beginPath(); f.moveTo(tx0 + 0.02, -0.86);
        f.lineTo(tx1 - 0.02, -0.86); f.bezierCurveTo(tx1 + 0.04, -0.5, tx1 + 0.06, -0.2, tx1 + 0.06, -0.02);
        for (i = 0; i < 8; i++) { x = tx1 + 0.06 - i * (tx1 - tx0 + 0.12) / 8; f.quadraticCurveTo(x - (tx1 - tx0 + 0.12) / 16, 0.05, x - (tx1 - tx0 + 0.12) / 8, -0.02); }
        f.bezierCurveTo(tx0 - 0.06, -0.2, tx0 - 0.04, -0.5, tx0 + 0.02, -0.86); f.closePath(); f.fill(); f.stroke();
        f.strokeStyle = hexA(mixHex(pink, '#5A2A5A', 0.4), 0.6); f.lineWidth = 0.012;
        for (i = 1; i < 8; i++) { x = tx0 - 0.06 + i * (tx1 - tx0 + 0.12) / 8; f.beginPath(); f.moveTo(lerp(x, vx, 0.08), -0.82); f.quadraticCurveTo(x, -0.4, x, -0.04); f.stroke(); }
        // swag garland with bows across the skirt top
        f.strokeStyle = mixHex(accent, '#FFFFFF', 0.2); f.lineWidth = 0.035; f.beginPath();
        for (i = 0; i < 3; i++) { var sx0 = tx0 + i * (tx1 - tx0) / 3; f.moveTo(sx0, -0.8); f.quadraticCurveTo(sx0 + (tx1 - tx0) / 6, -0.62, sx0 + (tx1 - tx0) / 3, -0.8); }
        f.stroke();
        for (i = 0; i <= 3; i++) {
          var bxx = tx0 + i * (tx1 - tx0) / 3;
          f.fillStyle = mixHex(accent, '#FFFFFF', 0.1); f.strokeStyle = mixHex(accent, '#5A3010', 0.6); f.lineWidth = 0.01;
          f.beginPath(); f.ellipse(bxx - 0.04, -0.81, 0.04, 0.025, 0.4, 0, TAU); f.ellipse(bxx + 0.04, -0.81, 0.04, 0.025, -0.4, 0, TAU); f.fill(); f.stroke();
          f.beginPath(); f.arc(bxx, -0.81, 0.018, 0, TAU); f.fill(); f.stroke();
        }
        f.fillStyle = mixHex('#FFF2DA', primary, 0.1); f.strokeStyle = lineDk; f.lineWidth = 0.016;
        f.beginPath(); rrect(f, tx0 - 0.04, -0.92, tx1 - tx0 + 0.08, 0.07, 0.03); f.fill(); f.stroke();
        // things on the table: a round perfume with a bulb, a tall faceted bottle, a heart box with pearls, a lipstick
        var by = -0.92;
        f.fillStyle = hexA(mixHex(pink, '#FFFFFF', 0.3), 0.92); f.beginPath(); f.arc(vx - 0.38, by - 0.1, 0.1, 0, TAU); f.fill(); f.stroke();
        f.fillStyle = 'rgba(255,255,255,.65)'; f.beginPath(); f.ellipse(vx - 0.41, by - 0.14, 0.03, 0.045, -0.5, 0, TAU); f.fill();
        f.fillStyle = gold; f.beginPath(); rrect(f, vx - 0.41, by - 0.25, 0.06, 0.06, 0.01); f.fill(); f.stroke();
        f.strokeStyle = '#B88A4A'; f.lineWidth = 0.01; f.beginPath(); f.moveTo(vx - 0.35, by - 0.23); f.quadraticCurveTo(vx - 0.27, by - 0.26, vx - 0.25, by - 0.18); f.stroke();
        f.fillStyle = pink; f.strokeStyle = lineDk; f.lineWidth = 0.012; f.beginPath(); f.ellipse(vx - 0.25, by - 0.15, 0.035, 0.045, 0, 0, TAU); f.fill(); f.stroke();
        g = f.createLinearGradient(vx + 0.28, 0, vx + 0.44, 0);
        g.addColorStop(0, hexA(mixHex(glow, '#FFFFFF', 0.2), 0.95)); g.addColorStop(0.5, hexA(mixHex(glow, '#FFFFFF', 0.65), 0.95)); g.addColorStop(1, hexA(mixHex(glow, '#3A3A8A', 0.3), 0.95));
        f.fillStyle = g; f.strokeStyle = lineDk; f.lineWidth = 0.014;
        f.beginPath(); f.moveTo(vx + 0.3, by); f.lineTo(vx + 0.28, by - 0.2); f.lineTo(vx + 0.33, by - 0.26); f.lineTo(vx + 0.41, by - 0.26); f.lineTo(vx + 0.46, by - 0.2); f.lineTo(vx + 0.44, by); f.closePath(); f.fill(); f.stroke();
        f.strokeStyle = 'rgba(255,255,255,.6)'; f.lineWidth = 0.008; f.beginPath(); f.moveTo(vx + 0.33, by - 0.02); f.lineTo(vx + 0.32, by - 0.22); f.stroke();
        f.fillStyle = gold; f.strokeStyle = lineDk; f.lineWidth = 0.012; f.beginPath(); rrect(f, vx + 0.34, by - 0.33, 0.06, 0.07, 0.015); f.fill(); f.stroke();
        f.beginPath(); f.arc(vx + 0.37, by - 0.35, 0.025, 0, TAU); f.fill(); f.stroke();
        f.fillStyle = mixHex(primary, '#FFFFFF', 0.4); heartPath(f, vx - 0.05, by - 0.09, 0.1); f.fill(); f.stroke();
        f.fillStyle = 'rgba(255,255,255,.5)'; f.beginPath(); f.ellipse(vx - 0.08, by - 0.13, 0.02, 0.012, -0.5, 0, TAU); f.fill();
        f.fillStyle = '#FFFFFF';
        for (i = 0; i < 7; i++) { f.beginPath(); f.arc(vx + 0.02 + i * 0.025, by - 0.03 + Math.sin(i / 6 * Math.PI) * 0.035, 0.012, 0, TAU); f.fill(); }
        f.fillStyle = gold; f.beginPath(); rrect(f, vx + 0.15, by - 0.07, 0.05, 0.07, 0.01); f.fill(); f.stroke();
        f.fillStyle = '#E8457A'; f.beginPath(); f.moveTo(vx + 0.155, by - 0.07); f.lineTo(vx + 0.155, by - 0.12); f.lineTo(vx + 0.195, by - 0.14); f.lineTo(vx + 0.195, by - 0.07); f.closePath(); f.fill(); f.stroke();
        // the tufted pouf in front
        var px = vx - 0.05, pyb = 0.12;
        f.strokeStyle = '#9A6A22'; f.lineWidth = 0.03;
        [-0.2, 0.2].forEach(function (o) { f.beginPath(); f.moveTo(px + o * 0.9, pyb - 0.1); f.quadraticCurveTo(px + o * 1.15, pyb - 0.04, px + o * 1.05, pyb); f.stroke(); });
        g = f.createLinearGradient(0, pyb - 0.34, 0, pyb - 0.08);
        g.addColorStop(0, mixHex(primary, '#FFFFFF', 0.55)); g.addColorStop(1, mixHex(primary, '#3A1A50', 0.15));
        f.fillStyle = g; f.strokeStyle = lineDk; f.lineWidth = 0.016;
        f.beginPath(); f.moveTo(px - 0.3, pyb - 0.24); f.lineTo(px - 0.29, pyb - 0.12); f.quadraticCurveTo(px, pyb - 0.04, px + 0.29, pyb - 0.12); f.lineTo(px + 0.3, pyb - 0.24); f.closePath(); f.fill(); f.stroke();
        f.fillStyle = mixHex(primary, '#FFFFFF', 0.7); f.beginPath(); f.ellipse(px, pyb - 0.25, 0.3, 0.1, 0, 0, TAU); f.fill(); f.stroke();
        f.fillStyle = hexA(lineDk, 0.4);
        [[-0.14, -0.26], [0, -0.29], [0.14, -0.26], [-0.07, -0.22], [0.07, -0.22]].forEach(function (q) { f.beginPath(); f.arc(px + q[0], pyb + q[1], 0.012, 0, TAU); f.fill(); });
        f.strokeStyle = 'rgba(255,255,255,.7)'; f.lineWidth = 0.01; f.setLineDash([0.02, 0.018]);
        f.beginPath(); f.moveTo(px - 0.29, pyb - 0.13); f.quadraticCurveTo(px, pyb - 0.05, px + 0.29, pyb - 0.13); f.stroke(); f.setLineDash([]);
      }
      function drawHatStand(f, hx) {
        f.strokeStyle = '#9A6A22'; f.lineWidth = 0.045;
        [-1, 1, 0].forEach(function (sd) { f.beginPath(); f.moveTo(hx, -0.35); f.quadraticCurveTo(hx + sd * 0.12, -0.1, hx + sd * 0.26, sd ? -0.02 : 0.03); f.stroke(); });
        f.beginPath(); f.moveTo(hx, -0.3); f.lineTo(hx, -2.42); f.stroke();
        f.strokeStyle = '#F2C866'; f.lineWidth = 0.018; f.beginPath(); f.moveTo(hx - 0.005, -0.3); f.lineTo(hx - 0.005, -2.42); f.stroke();
        f.strokeStyle = '#9A6A22'; f.lineWidth = 0.03;
        [-1, 1].forEach(function (sd) { f.beginPath(); f.moveTo(hx, -2.2); f.bezierCurveTo(hx + sd * 0.12, -2.24, hx + sd * 0.2, -2.12, hx + sd * 0.14, -2.06); f.stroke(); });
        f.fillStyle = gold; f.beginPath(); f.arc(hx, -2.46, 0.045, 0, TAU); f.fill(); f.strokeStyle = goldDk; f.lineWidth = 0.01; f.stroke();
        // a fluffy boa over the left hook
        f.fillStyle = mixHex(pink, '#FFFFFF', 0.35);
        for (var i = 0; i < 16; i++) { var u = i / 15, bx = hx - 0.14 - Math.sin(u * 2.4) * 0.12 + u * 0.05, by = -2.06 + u * 0.9; f.beginPath(); f.arc(bx, by, 0.05 + 0.012 * Math.sin(i * 1.7), 0, TAU); f.fill(); }
        f.fillStyle = 'rgba(255,255,255,.35)';
        for (i = 0; i < 16; i += 2) { var u2 = i / 15; f.beginPath(); f.arc(hx - 0.15 - Math.sin(u2 * 2.4) * 0.12 + u2 * 0.05, -2.08 + u2 * 0.9, 0.02, 0, TAU); f.fill(); }
        // a little round bag on the right hook
        f.strokeStyle = gold; f.lineWidth = 0.012; f.beginPath(); f.moveTo(hx + 0.14, -2.06); f.lineTo(hx + 0.08, -1.84); f.moveTo(hx + 0.14, -2.06); f.lineTo(hx + 0.22, -1.84); f.stroke();
        f.fillStyle = mixHex(glow, '#FFFFFF', 0.3); f.strokeStyle = lineDk; f.lineWidth = 0.014; f.beginPath(); f.arc(hx + 0.15, -1.76, 0.1, 0, TAU); f.fill(); f.stroke();
        f.fillStyle = '#FFFFFF'; heartPath(f, hx + 0.15, -1.76, 0.035); f.fill();
        // the straw hat on top
        f.fillStyle = '#F3D795'; f.strokeStyle = '#8A6A2A'; f.lineWidth = 0.014;
        f.beginPath(); f.ellipse(hx, -2.42, 0.34, 0.075, -0.06, 0, TAU); f.fill(); f.stroke();
        f.beginPath(); f.moveTo(hx - 0.17, -2.43); f.bezierCurveTo(hx - 0.17, -2.7, hx + 0.17, -2.7, hx + 0.17, -2.45); f.closePath(); f.fill(); f.stroke();
        f.fillStyle = primary; f.beginPath(); f.moveTo(hx - 0.17, -2.45); f.quadraticCurveTo(hx, -2.5, hx + 0.17, -2.47); f.lineTo(hx + 0.168, -2.52); f.quadraticCurveTo(hx, -2.56, hx - 0.168, -2.51); f.closePath(); f.fill();
        for (i = 0; i < 5; i++) { f.fillStyle = mixHex(pink, '#FFFFFF', 0.3); f.beginPath(); f.arc(hx + 0.12 + Math.cos(i * TAU / 5) * 0.032, -2.5 + Math.sin(i * TAU / 5) * 0.032, 0.026, 0, TAU); f.fill(); }
        f.fillStyle = '#FFE07A'; f.beginPath(); f.arc(hx + 0.12, -2.5, 0.02, 0, TAU); f.fill();
      }

      function fit() {
        W = root.clientWidth || window.innerWidth || 342;
        H = root.clientHeight || window.innerHeight || 455;
        DPR = Math.min(window.devicePixelRatio || 1, 2);
        cv.width = Math.max(1, Math.round(W * DPR));
        cv.height = Math.max(1, Math.round(H * DPR));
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
      var spr = mkGlow('rgba(255,255,236,1)', 'rgba(255,234,165,.8)', 'rgba(255,208,115,.24)', 'rgba(255,208,115,0)');
      var warm = mkGlow('rgba(255,246,220,.95)', 'rgba(255,226,170,.6)', 'rgba(255,200,140,.18)', 'rgba(255,200,140,0)');
      var BCOL = [mixHex(pink, '#FFFFFF', 0.3), mixHex(accent, '#FFFFFF', 0.3), mixHex(glow, '#FFFFFF', 0.35), mixHex(primary, '#FFFFFF', 0.4)];
      var bulbGlow = BCOL.map(function (c) { return mkGlow('rgba(255,255,255,1)', hexA(c, 0.75), hexA(c, 0.22), hexA(c, 0)); });
      var pinkGlow = mkGlow('rgba(255,250,252,1)', hexA(mixHex(pink, '#FFFFFF', 0.5), 0.8), hexA(pink, 0.26), hexA(pink, 0));
      var SCOL = ['#FFFFFF', '#FFE27A', mixHex(glow, '#FFFFFF', 0.4), mixHex(primary, '#FFFFFF', 0.4), mixHex(pink, '#FFFFFF', 0.3), accent];

      // ─── particles ───
      var motes = [];
      for (var m0 = 0; m0 < 18; m0++) motes.push({ a: rnd(-1.2, 1.2), sp: rnd(0.4, 1.1), dl: rnd(0, 1), r: rnd(0.015, 0.03), c: SCOL[m0 % SCOL.length], ph: rnd(0, TAU) });
      var petals = [], ribbons = [];
      if (isSuper) {
        for (var p0 = 0; p0 < 40; p0++)
          petals.push({ a0: rnd(0, TAU), r0: rnd(1.2, 2.3), r1: rnd(0.55, 1.15), y0: rnd(-2.6, -0.5), dy: rnd(-0.25, 0.3), w: rnd(1.4, 2.4) * (p0 % 5 ? 1 : -1),
                        rot: rnd(0, TAU), vr: rnd(-4, 4), sz: rnd(0.045, 0.075), fl: rnd(3, 7), dl: rnd(0, 0.18),
                        col: ['#FF8FB8', '#FFC2D8', '#FF6F9A', '#FFFFFF', mixHex(primary, '#FFFFFF', 0.45), '#FFB0C8'][p0 % 6] });
        ribbons = [{ who: 0, R: 0.72, y0: -2.35, y1: -0.45, turns: 2.1, ph: 0, w: 0.055, col: mixHex(accent, '#FFFFFF', 0.15), sp: 2.2 },
                   { who: 0, R: 0.82, y0: -2.15, y1: -0.6, turns: 1.8, ph: Math.PI, w: 0.05, col: mixHex(pink, '#FFFFFF', 0.25), sp: -1.8 },
                   { who: 1, R: 0.55, y0: -2.05, y1: -0.85, turns: 1.6, ph: 1.2, w: 0.045, col: mixHex(glow, '#FFFFFF', 0.3), sp: 2.6 }];
      }

      // ─── praise + points ───
      var txt = document.createElement('div');
      txt.dir = 'rtl';
      txt.textContent = praise;
      txt.style.cssText =
        'position:absolute;left:50%;top:13%;transform:translate(-50%,-50%) scale(0);opacity:0;' +
        'font-weight:900;white-space:nowrap;text-align:center;will-change:transform,opacity;' +
        'color:' + textCol + ';font-size:' + (isSuper ? 'clamp(34px,8vw,84px)' : 'clamp(28px,5.6vw,58px)') + ';' +
        'text-shadow:0 0 18px ' + hexA(primary, 0.95) + ',0 0 46px ' + hexA(pink, 0.55) + ',0 2px 5px rgba(0,0,0,.45)';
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

      // ─── drawing helpers (stage units) ───
      function stageXf() { ctx.setTransform(DPR * s, 0, 0, DPR * s, DPR * Lx.cx, DPR * Lx.fy); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; }
      function pxXf() { ctx.setTransform(DPR, 0, 0, DPR, 0, 0); }
      function glowDot(img, x, y, r, a) {
        if (a <= 0 || r <= 0) return;
        var ga = ctx.globalAlpha;
        ctx.globalAlpha = ga * (a > 1 ? 1 : a);
        ctx.drawImage(img, x - r, y - r, r * 2, r * 2);
        ctx.globalAlpha = ga;
      }
      function burst(x, y, since, r0, col) {
        if (since <= 0 || since > 1100) return;
        ctx.globalCompositeOperation = 'lighter';
        var fq = clamp01(since / 520);
        if (fq < 1) glowDot(spr, x, y, r0 * (2.4 + 3 * easeOut(fq)), 0.95 * (1 - fq));
        for (var ri = 0; ri < 3; ri++) {
          var rq = (since - ri * 110) / 640;
          if (rq <= 0 || rq >= 1) continue;
          ctx.strokeStyle = hexA(ri === 1 ? col : '#FFF6D2', 0.85 * Math.pow(1 - rq, 1.4));
          ctx.lineWidth = 0.012 + 0.03 * (1 - rq);
          ctx.beginPath(); ctx.arc(x, y, r0 * (1.2 + 3.2 * easeOut(rq)), 0, TAU); ctx.stroke();
        }
        var yq = clamp01(since / 560);
        if (yq < 1) {
          ctx.fillStyle = 'rgba(255,246,206,' + (0.8 * (1 - yq)).toFixed(3) + ')';
          for (var ry = 0; ry < 12; ry++) {
            var ya = ry / 12 * TAU + 0.12, l0 = r0 * 1.1, l1 = r0 * (1.6 + 3.2 * easeOut(yq)) * (ry % 2 ? 0.65 : 1);
            ctx.beginPath(); ctx.moveTo(x + Math.cos(ya - 0.07) * l0, y + Math.sin(ya - 0.07) * l0);
            ctx.lineTo(x + Math.cos(ya) * l1, y + Math.sin(ya) * l1);
            ctx.lineTo(x + Math.cos(ya + 0.07) * l0, y + Math.sin(ya + 0.07) * l0); ctx.closePath(); ctx.fill();
          }
        }
        var kq = clamp01(since / 760);
        if (kq < 1) {
          for (var sk = 0; sk < 10; sk++) {
            var ka = sk / 10 * TAU + 0.4, kr = r0 * (1.4 + 3.4 * easeOut(kq));
            ctx.fillStyle = hexA(sk % 3 === 0 ? accent : sk % 3 === 1 ? '#FFFFFF' : glow, 1 - kq);
            sparkPath(ctx, x + Math.cos(ka) * kr, y + Math.sin(ka) * kr, r0 * 0.55 * (1 - kq * 0.5)); ctx.fill();
          }
        }
        ctx.globalCompositeOperation = 'source-over';
      }

      // ─── the wardrobe doors (perspective swing) and the light pouring out ───
      var QA = [0, 0], QB = [0, 0], QC = [0, 0], QD = [0, 0];
      function door(wx, side, a, t) {
        var hx = wx + side * DOORW, w = DOORW, ca = Math.cos(a), sa = Math.sin(a), fx = hx - side * w * ca, kk = 0.12 * sa;
        var q = function (u, v, o) { o[0] = lerp(hx, fx, u); o[1] = lerp(lerp(WIN0, WIN0 - kk, u), lerp(WIN1, WIN1 + kk, u), v); return o; };
        var quad = function (u0, v0, u1, v1) {
          q(u0, v0, QA); q(u1, v0, QB); q(u1, v1, QC); q(u0, v1, QD);
          ctx.moveTo(QA[0], QA[1]); ctx.lineTo(QB[0], QB[1]); ctx.lineTo(QC[0], QC[1]); ctx.lineTo(QD[0], QD[1]); ctx.closePath();
        };
        var backSide = ca < 0, shade = backSide ? 0.25 : clamp01(sa * 0.35);
        ctx.beginPath(); quad(0, 0, 1, 1);
        ctx.fillStyle = backSide ? mixHex(wC, '#FFFFFF', 0.25) : mixHex(wC, wSh, shade); ctx.fill();
        ctx.strokeStyle = lineDk; ctx.lineWidth = 0.018; ctx.stroke();
        var ux = Math.min(0.3, 0.07 / Math.max(0.05, Math.abs(ca) * w));
        ctx.beginPath(); quad(ux, 0.05, 1 - ux, 0.95);
        ctx.strokeStyle = hexA(gold, 0.9); ctx.lineWidth = 0.014; ctx.stroke();
        if (!backSide && ca > 0.15) {
          // painted heart with little flowers, squashed by the swing
          q(0.5, 0.42, QA);
          ctx.save(); ctx.translate(QA[0], QA[1]); ctx.scale(ca, 1);
          ctx.fillStyle = mixHex(pink, '#FFFFFF', 0.15); heartPath(ctx, 0, 0, 0.16); ctx.fill();
          ctx.strokeStyle = hexA(gold, 0.95); ctx.lineWidth = 0.014; ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(-0.06, -0.05, 0.03, 0.018, -0.5, 0, TAU); ctx.fill();
          for (var i = 0; i < 3; i++) {
            var fx2 = (i - 1) * 0.13, fy2 = 0.36 + Math.abs(i - 1) * -0.04;
            ctx.fillStyle = i === 1 ? mixHex(glow, '#FFFFFF', 0.3) : mixHex(accent, '#FFFFFF', 0.3);
            for (var k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(fx2 + Math.cos(k * TAU / 5) * 0.028, fy2 + Math.sin(k * TAU / 5) * 0.028, 0.022, 0, TAU); ctx.fill(); }
            ctx.fillStyle = '#FFF2B0'; ctx.beginPath(); ctx.arc(fx2, fy2, 0.016, 0, TAU); ctx.fill();
          }
          ctx.restore();
        }
        if (backSide) {
          // the inside of the door: a little oval mirror
          q(0.5, 0.35, QA);
          ctx.save(); ctx.translate(QA[0], QA[1]); ctx.scale(-ca, 1);
          ctx.fillStyle = mixHex('#E7E2FA', glow, 0.2); ctx.beginPath(); ctx.ellipse(0, 0, 0.16, 0.26, 0, 0, TAU); ctx.fill();
          ctx.strokeStyle = gold; ctx.lineWidth = 0.02; ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(-0.05, -0.08, 0.025, 0.09, 0.3, 0, TAU); ctx.fill();
          ctx.restore();
        }
        // knob near the free edge
        q(0.88, 0.52, QA);
        ctx.fillStyle = gold; ctx.beginPath(); ctx.arc(QA[0], QA[1], 0.03, 0, TAU); ctx.fill(); ctx.strokeStyle = goldDk; ctx.lineWidth = 0.01; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(QA[0] - 0.01, QA[1] - 0.01, 0.01, 0, TAU); ctx.fill();
      }
      function rays(wx, k, t) {
        if (k <= 0) return;
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        var cx = wx, cy = -1.45;
        glowDot(warm, cx, cy, 0.95, 0.22 * k);
        // the rays only pour OUT of the opening, so the clothes inside stay readable
        ctx.beginPath(); ctx.rect(wx - 6, -8, 12, 10); rrect(ctx, wx - DOORW, WIN0, 2 * DOORW, WIN1 - WIN0, 0.05); ctx.clip('evenodd');
        for (var i = 0; i < 11; i++) {
          var a = -Math.PI / 2 + (i - 5) * 0.27 + Math.sin(t * 0.0012 + i) * 0.05, len = 1.6 + 0.5 * Math.sin(i * 2.3 + t * 0.002), wd = 0.06 + 0.03 * (i % 3);
          var ex = cx + Math.cos(a) * len, ey = cy + Math.sin(a) * len * 0.9;
          var g = ctx.createLinearGradient(cx, cy, ex, ey);
          g.addColorStop(0, 'rgba(255,244,214,0)'); g.addColorStop(0.3, 'rgba(255,244,214,' + (0.3 * k).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,244,214,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a + Math.PI / 2) * 0.05, cy + Math.sin(a + Math.PI / 2) * 0.05);
          ctx.lineTo(ex + Math.cos(a + Math.PI / 2) * wd * len, ey + Math.sin(a + Math.PI / 2) * wd * len);
          ctx.lineTo(ex - Math.cos(a + Math.PI / 2) * wd * len, ey - Math.sin(a + Math.PI / 2) * wd * len);
          ctx.lineTo(cx - Math.cos(a + Math.PI / 2) * 0.05, cy - Math.sin(a + Math.PI / 2) * 0.05); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      }

      // ─── the dress (dress units = stage units × k, origin at the waist) ───
      var G = { rh: SKR, h: SKH, ry: SKRY, wa: 0.02, spin: 0 }, PT = [0, 0];
      function sR(v) { return SW + (G.rh - SW) * Math.pow(v, 0.75); }
      function skPt(v, th, o) {
        var wv = G.wa * Math.sin(9 * (th + G.spin)) * Math.pow(v, 6);
        o[0] = Math.sin(th) * (sR(v) + wv * 0.7);
        o[1] = v * G.h + G.ry * Math.cos(th) * v * v + wv * Math.max(0, Math.cos(th));
        return o;
      }
      function skirtPath() {
        var i, n = 10;
        ctx.beginPath();
        for (i = 0; i <= n; i++) { skPt(i / n, -Math.PI / 2, PT); if (i) ctx.lineTo(PT[0], PT[1]); else ctx.moveTo(PT[0], PT[1]); }
        for (i = 1; i <= 36; i++) { skPt(1, -Math.PI / 2 + i / 36 * Math.PI, PT); ctx.lineTo(PT[0], PT[1]); }
        for (i = n - 1; i >= 0; i--) { skPt(i / n, Math.PI / 2, PT); ctx.lineTo(PT[0], PT[1]); }
        ctx.closePath();
      }
      function bodicePath() {
        ctx.beginPath(); ctx.moveTo(-0.155, 0.03); ctx.lineTo(-0.2, -0.26);
        ctx.quadraticCurveTo(-0.12, -0.4, 0, -0.31); ctx.quadraticCurveTo(0.12, -0.4, 0.2, -0.26);
        ctx.lineTo(0.155, 0.03); ctx.closePath();
      }
      function patternLook(L, t) {
        var i, j, v, th;
        ctx.fillStyle = L.base; ctx.fillRect(-1.5, -0.1, 3, 1.6);
        if (L.pat === 0) {
          ctx.fillStyle = L.c1;
          for (i = 0; i < NSTRIPE; i += 2) {
            var a0 = i / NSTRIPE * TAU - G.spin, a1 = (i + 1) / NSTRIPE * TAU - G.spin;
            a0 = ((a0 % TAU) + TAU + Math.PI) % TAU - Math.PI; a1 = a0 + TAU / NSTRIPE;
            if (a1 < -Math.PI / 2 || a0 > Math.PI / 2) continue;
            a0 = Math.max(a0, -Math.PI / 2); a1 = Math.min(a1, Math.PI / 2);
            ctx.beginPath();
            for (j = 0; j <= 10; j++) { skPt(j / 10 * 1.15, a0, PT); if (j) ctx.lineTo(PT[0], PT[1]); else ctx.moveTo(PT[0], PT[1]); }
            for (j = 10; j >= 0; j--) { skPt(j / 10 * 1.15, a1, PT); ctx.lineTo(PT[0], PT[1]); }
            ctx.closePath(); ctx.fill();
          }
          ctx.fillStyle = L.c2;
          for (i = 0; i < 9; i++) { skPt(1, -Math.PI / 2 + (i + 0.5) / 9 * Math.PI, PT); ctx.beginPath(); ctx.arc(PT[0], PT[1] - 0.04, 0.012, 0, TAU); ctx.fill(); }
        } else {
          for (j = 0; j < DOTROWS.length; j++) {
            v = DOTROWS[j];
            var n = 9 + j * 3;
            for (i = 0; i < n; i++) {
              th = i / n * TAU + j * 0.37 - G.spin;
              th = ((th % TAU) + TAU + Math.PI) % TAU - Math.PI;
              var c = Math.cos(th);
              if (c < 0.08) continue;
              skPt(v, th, PT);
              var d = (L.pat === 1 ? 0.034 : 0.05) + 0.022 * v;
              ctx.save(); ctx.translate(PT[0], PT[1]); ctx.scale(c, 1);
              if (L.pat === 1) { ctx.fillStyle = (i + j) % 3 ? L.c1 : L.c2; ctx.beginPath(); ctx.arc(0, 0, d, 0, TAU); ctx.fill(); }
              else {
                starPath(ctx, 0, 0, d, 0.2 * Math.sin(i + j), 0.48, 0.18);
                ctx.fillStyle = (i + j) % 3 ? L.c1 : L.c2; ctx.fill();
                ctx.strokeStyle = hexA(L.line, 0.5); ctx.lineWidth = 0.008; ctx.stroke();
              }
              ctx.restore();
            }
          }
        }
      }
      function bodiceLook(L) {
        bodicePath();
        var g = ctx.createLinearGradient(-0.2, 0, 0.2, 0);
        g.addColorStop(0, L.dk); g.addColorStop(0.4, L.lt); g.addColorStop(1, L.dk);
        ctx.fillStyle = g; ctx.fill();
        ctx.save(); bodicePath(); ctx.clip();
        if (L.pat === 0) { ctx.fillStyle = hexA(L.c1, 0.9); for (var i = -3; i <= 3; i += 2) ctx.fillRect(i * 0.045 - 0.0225, -0.45, 0.045, 0.6); }
        else if (L.pat === 1) { ctx.fillStyle = L.c1; [[-0.1, -0.18], [0.0, -0.08], [0.1, -0.2], [-0.07, -0.02], [0.09, -0.04]].forEach(function (q) { ctx.beginPath(); ctx.arc(q[0], q[1], 0.026, 0, TAU); ctx.fill(); }); }
        else { [[-0.1, -0.17], [0.03, -0.07], [0.11, -0.19]].forEach(function (q, k) { starPath(ctx, q[0], q[1], 0.04, 0.2, 0.48, 0.18); ctx.fillStyle = k % 2 ? L.c2 : L.c1; ctx.fill(); }); }
        ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.ellipse(-0.08, -0.18, 0.03, 0.08, 0.25, 0, TAU); ctx.fill();
        ctx.restore();
      }
      // D: spin, flare, la, lb (looks), sw (swipe 0..1 or -1), hang (hanger alpha), rot, t
      function drawDress(x, y, k, D) {
        var t = D.t, L = LOOKS[D.la], i;
        G.spin = D.spin; G.rh = SKR * (1 + 0.34 * D.flare); G.h = SKH * (1 - 0.1 * D.flare); G.ry = SKRY + 0.07 * D.flare; G.wa = 0.018 + 0.04 * D.flare;
        ctx.save(); ctx.translate(x, y); ctx.rotate(D.rot || 0); ctx.scale(k, k);
        var ga = ctx.globalAlpha; ctx.globalAlpha = ga * (D.alpha === undefined ? 1 : D.alpha);
        // hanger
        if (D.hang > 0) {
          ctx.globalAlpha = ga * D.hang;
          ctx.strokeStyle = '#B88A3A'; ctx.lineWidth = 0.022;
          ctx.beginPath(); ctx.moveTo(0, -0.48); ctx.lineTo(0, -0.56); ctx.bezierCurveTo(0, -0.66, 0.1, -0.66, 0.09, -0.58); ctx.stroke();
          ctx.lineWidth = 0.03; ctx.beginPath(); ctx.moveTo(-0.24, -0.4); ctx.quadraticCurveTo(-0.1, -0.47, 0, -0.49); ctx.quadraticCurveTo(0.1, -0.47, 0.24, -0.4); ctx.stroke();
          ctx.strokeStyle = '#F4D68A'; ctx.lineWidth = 0.012; ctx.stroke();
          ctx.globalAlpha = ga * (D.alpha === undefined ? 1 : D.alpha);
        }
        // petticoat peeking below the hem (shows more as the skirt flares)
        ctx.fillStyle = 'rgba(255,255,255,' + (0.75 + 0.2 * D.flare).toFixed(3) + ')';
        ctx.beginPath();
        for (i = 0; i <= 30; i++) {
          var th0 = -Math.PI / 2 + i / 30 * Math.PI;
          skPt(1, th0, PT);
          var px = PT[0] * 0.97, py2 = PT[1] + 0.035 + 0.02 * D.flare + 0.014 * Math.sin(i * 1.9 + D.spin * 3);
          if (i) ctx.lineTo(px, py2); else ctx.moveTo(px, py2);
        }
        ctx.lineTo(0, G.h * 0.6); ctx.closePath(); ctx.fill();
        // straps
        ctx.strokeStyle = L.dk; ctx.lineWidth = 0.03;
        ctx.beginPath(); ctx.moveTo(-0.15, -0.31); ctx.lineTo(-0.16, -0.45); ctx.moveTo(0.15, -0.31); ctx.lineTo(0.16, -0.45); ctx.stroke();
        // skirt: base + pattern, then the swipe reveals the next look
        ctx.save(); skirtPath(); ctx.clip();
        patternLook(L, t);
        if (D.sw > 0) {
          ctx.save();
          var xs = lerp(-1.0, 1.15, D.sw);
          ctx.beginPath(); ctx.moveTo(-2, -0.6); ctx.lineTo(xs + 0.35, -0.6); ctx.lineTo(xs - 0.35, 1.4); ctx.lineTo(-2, 1.4); ctx.closePath(); ctx.clip();
          patternLook(LOOKS[D.lb], t);
          ctx.restore();
        }
        // cylinder shading + a soft highlight band
        var g = ctx.createLinearGradient(-G.rh, 0, G.rh, 0);
        g.addColorStop(0, 'rgba(30,10,50,.42)'); g.addColorStop(0.22, 'rgba(30,10,50,.08)'); g.addColorStop(0.38, 'rgba(255,255,255,.16)');
        g.addColorStop(0.55, 'rgba(255,255,255,0)'); g.addColorStop(0.8, 'rgba(30,10,50,.12)'); g.addColorStop(1, 'rgba(30,10,50,.45)');
        ctx.fillStyle = g; ctx.fillRect(-G.rh - 0.1, -0.1, 2 * G.rh + 0.2, G.h + 0.3);
        g = ctx.createLinearGradient(0, 0, 0, G.h);
        g.addColorStop(0, 'rgba(30,10,50,.25)'); g.addColorStop(0.25, 'rgba(30,10,50,0)');
        ctx.fillStyle = g; ctx.fillRect(-G.rh - 0.1, -0.1, 2 * G.rh + 0.2, G.h * 0.4);
        // soft fold lines
        ctx.strokeStyle = 'rgba(30,10,50,.14)'; ctx.lineWidth = 0.012;
        for (i = 0; i < 6; i++) {
          var fth = ((i / 6 * TAU - G.spin * 1.0) % TAU + TAU + Math.PI) % TAU - Math.PI;
          if (Math.abs(fth) > 1.35) continue;
          ctx.beginPath(); skPt(0.15, fth, PT); ctx.moveTo(PT[0], PT[1]); skPt(1.05, fth, PT); ctx.lineTo(PT[0], PT[1]); ctx.stroke();
        }
        ctx.restore();
        var lineC = D.sw > 0.5 ? LOOKS[D.lb].line : L.line;
        skirtPath(); ctx.strokeStyle = lineC; ctx.lineWidth = 0.02; ctx.stroke();
        // lace along the hem
        ctx.fillStyle = 'rgba(255,255,255,.92)';
        for (i = 0; i < 14; i++) {
          var lth = -Math.PI / 2 + (i + 0.5) / 14 * Math.PI;
          skPt(1, lth, PT);
          ctx.beginPath(); ctx.ellipse(PT[0], PT[1] + 0.004, 0.026 * Math.max(0.35, Math.cos(lth)), 0.02, 0, 0, TAU); ctx.fill();
        }
        // bodice (follows the swipe too)
        bodiceLook(L);
        if (D.sw > 0) {
          ctx.save(); var xs2 = lerp(-1.0, 1.15, D.sw);
          ctx.beginPath(); ctx.moveTo(-2, -0.6); ctx.lineTo(xs2 + 0.35, -0.6); ctx.lineTo(xs2 - 0.35, 1.4); ctx.lineTo(-2, 1.4); ctx.closePath(); ctx.clip();
          bodiceLook(LOOKS[D.lb]); ctx.restore();
        }
        bodicePath(); ctx.strokeStyle = lineC; ctx.lineWidth = 0.018; ctx.stroke();
        // neckline trim + satin sash with a bow
        ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 0.016;
        ctx.beginPath(); ctx.moveTo(-0.19, -0.26); ctx.quadraticCurveTo(-0.12, -0.37, 0, -0.29); ctx.quadraticCurveTo(0.12, -0.37, 0.19, -0.26); ctx.stroke();
        ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = hexA(lineC, 0.7); ctx.lineWidth = 0.012;
        ctx.beginPath(); rrect(ctx, -0.16, -0.025, 0.32, 0.055, 0.02); ctx.fill(); ctx.stroke();
        ctx.fillStyle = mixHex(accent, '#FFFFFF', 0.15);
        ctx.beginPath(); ctx.moveTo(-0.1, 0.0); ctx.bezierCurveTo(-0.2, -0.08, -0.24, 0.06, -0.12, 0.04); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-0.1, 0.0); ctx.bezierCurveTo(0.0, -0.08, 0.04, 0.06, -0.08, 0.04); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-0.11, 0.02); ctx.lineTo(-0.15, 0.16); ctx.lineTo(-0.12, 0.15); ctx.lineTo(-0.1, 0.02); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-0.09, 0.02); ctx.lineTo(-0.05, 0.15); ctx.lineTo(-0.08, 0.15); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(-0.1, 0.008, 0.022, 0, TAU); ctx.fill(); ctx.stroke();
        // the swipe's sparkle streak
        if (D.sw > 0 && D.sw < 1) {
          var xs3 = lerp(-1.0, 1.15, D.sw);
          ctx.globalCompositeOperation = 'lighter';
          var gg = ctx.createLinearGradient(xs3 - 0.12, 0, xs3 + 0.12, 0);
          gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(0.5, 'rgba(255,250,230,.75)'); gg.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.save(); skirtPath(); ctx.rect(-0.22, -0.42, 0.44, 0.46); ctx.clip();
          ctx.fillStyle = gg; ctx.beginPath(); ctx.moveTo(xs3 + 0.35 - 0.1, -0.6); ctx.lineTo(xs3 + 0.35 + 0.1, -0.6); ctx.lineTo(xs3 - 0.35 + 0.1, 1.4); ctx.lineTo(xs3 - 0.35 - 0.1, 1.4); ctx.closePath(); ctx.fill();
          ctx.restore();
          for (i = 0; i < 12; i++) {
            var fy3 = -0.4 + i / 11 * (G.h + 0.5), fx3 = xs3 + 0.35 - (fy3 + 0.6) / 2.0 * 0.7 + Math.sin(i * 2.7 + t * 0.02) * 0.06;
            if (Math.abs(fx3) > G.rh + 0.15) continue;
            ctx.fillStyle = hexA(SCOL[i % SCOL.length], 0.95);
            sparkPath(ctx, fx3, fy3, 0.025 + 0.025 * ((i * 7) % 3) / 2); ctx.fill();
          }
          ctx.globalCompositeOperation = 'source-over';
        }
        ctx.globalAlpha = ga;
        ctx.restore();
      }

      // ─── the glittery shoes (side view, toe to the right, origin under the sole) ───
      var shoeC = mixHex('#FF6FAE', primary, 0.35), shoeDk = mixHex(shoeC, '#3A0A2A', 0.5), shoeLt = mixHex(shoeC, '#FFFFFF', 0.5);
      function drawShoe(x, y, k, sq, rot, t, seedN) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k * (1 + 0.18 * sq), k * (1 - 0.22 * sq));
        ctx.fillStyle = 'rgba(30,10,50,.3)'; ctx.beginPath(); ctx.ellipse(0, 0.005, 0.13, 0.018, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = shoeDk; ctx.beginPath(); rrect(ctx, -0.11, -0.03, 0.045, 0.03, 0.008); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-0.12, -0.025);
        ctx.bezierCurveTo(-0.135, -0.1, -0.075, -0.11, -0.04, -0.08);
        ctx.quadraticCurveTo(0.02, -0.06, 0.07, -0.075);
        ctx.bezierCurveTo(0.14, -0.08, 0.15, -0.02, 0.125, -0.012);
        ctx.lineTo(-0.11, -0.012); ctx.closePath();
        var g = ctx.createLinearGradient(0, -0.11, 0, -0.01);
        g.addColorStop(0, shoeLt); g.addColorStop(1, shoeC);
        ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = shoeDk; ctx.lineWidth = 0.012; ctx.stroke();
        ctx.fillStyle = shoeDk; ctx.beginPath(); ctx.ellipse(0.0, -0.073, 0.045, 0.012, -0.05, 0, TAU); ctx.fill();
        ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); rrect(ctx, -0.125, -0.022, 0.255, 0.014, 0.006); ctx.fill();
        ctx.strokeStyle = shoeC; ctx.lineWidth = 0.016; ctx.beginPath(); ctx.moveTo(-0.035, -0.08); ctx.quadraticCurveTo(0.0, -0.115, 0.035, -0.075); ctx.stroke();
        ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(0.036, -0.078, 0.01, 0, TAU); ctx.fill();
        // bow on the toe
        ctx.fillStyle = mixHex(accent, '#FFFFFF', 0.2); ctx.strokeStyle = shoeDk; ctx.lineWidth = 0.008;
        ctx.beginPath(); ctx.ellipse(0.075, -0.083, 0.022, 0.014, 0.5, 0, TAU); ctx.ellipse(0.105, -0.078, 0.022, 0.014, -0.5, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(0.09, -0.08, 0.01, 0, TAU); ctx.fill();
        // glitter
        ctx.fillStyle = '#FFFFFF';
        for (var i = 0; i < 6; i++) {
          var tw = 0.5 + 0.5 * Math.sin(t * 0.012 + i * 1.9 + seedN);
          ctx.globalAlpha = tw;
          sparkPath(ctx, -0.09 + i * 0.036, -0.03 - ((i * 37) % 5) * 0.009, 0.008 + 0.01 * tw); ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.restore();
      }
      function shoeState(t, r, from, to, o) {   // three hops from the wardrobe shelf to the rug
        var q = prog(t, r);
        if (q <= 0) { o[0] = from[0]; o[1] = from[1]; o[2] = 0; o[3] = 0; o[4] = 0; return o; }
        var hops = [0.36, 0.33, 0.31], H = [0.32, 0.26, 0.16], acc = 0, i;
        for (i = 0; i < 3; i++) {
          if (q <= acc + hops[i] || i === 2) {
            var hq = clamp01((q - acc) / hops[i]);
            var x0 = lerp(from[0], to[0], i / 3), x1 = lerp(from[0], to[0], (i + 1) / 3);
            var y0 = i === 0 ? from[1] : to[1], y1 = to[1];
            var air = hq < 0.82 ? hq / 0.82 : 1, land = hq < 0.82 ? 0 : (hq - 0.82) / 0.18;
            o[0] = lerp(x0, x1, air); o[1] = lerp(y0, y1, air) - H[i] * 4 * air * (1 - air);
            o[2] = land > 0 ? Math.sin(land * Math.PI) : (air < 0.12 ? Math.sin(air / 0.12 * Math.PI) * 0.6 : 0);
            o[3] = (air - 0.5) * 0.5 * (land > 0 ? 0 : 1);
            o[4] = i;
            return o;
          }
          acc += hops[i];
        }
        return o;
      }

      // ─── the tiara (origin at the band's bottom centre) ───
      function drawTiara(x, y, k, rot) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
        ctx.beginPath(); ctx.moveTo(-0.17, 0.0);
        ctx.quadraticCurveTo(-0.19, -0.06, -0.16, -0.1); ctx.lineTo(-0.1, -0.06);
        ctx.lineTo(-0.075, -0.15); ctx.lineTo(-0.035, -0.08);
        ctx.lineTo(0, -0.2); ctx.lineTo(0.035, -0.08);
        ctx.lineTo(0.075, -0.15); ctx.lineTo(0.1, -0.06);
        ctx.lineTo(0.16, -0.1); ctx.quadraticCurveTo(0.19, -0.06, 0.17, 0.0);
        ctx.quadraticCurveTo(0, -0.04, -0.17, 0.0); ctx.closePath();
        var g = ctx.createLinearGradient(0, -0.2, 0, 0);
        g.addColorStop(0, '#FFF6CC'); g.addColorStop(0.5, '#FFD54A'); g.addColorStop(1, '#D9961C');
        ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#8A5A0A'; ctx.lineWidth = 0.014; ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        [[-0.16, -0.11], [-0.075, -0.16], [0.075, -0.16], [0.16, -0.11], [0, -0.215]].forEach(function (q) { ctx.beginPath(); ctx.arc(q[0], q[1], 0.02, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(150,120,90,.6)'; ctx.lineWidth = 0.006; ctx.stroke(); });
        ctx.fillStyle = pink; heartPath(ctx, 0, -0.07, 0.045); ctx.fill(); ctx.strokeStyle = '#8A2A50'; ctx.lineWidth = 0.008; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(-0.012, -0.085, 0.01, 0, TAU); ctx.fill();
        ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(-0.1, -0.035, 0.016, 0, TAU); ctx.arc(0.1, -0.035, 0.016, 0, TAU); ctx.fill();
        ctx.restore();
      }

      // ─── the tutu (super) — a satin bodice over a layered pancake tutu, spinning ───
      function tutuRim(rx, ry, yy, spin, n, jag) {
        ctx.beginPath();
        for (var i = 0; i <= n * 2; i++) {
          var a = i / (n * 2) * TAU, r = i % 2 ? 1 - jag : 1;
          var aa = a + spin;
          var px = Math.cos(aa) * rx * r, py = yy + Math.sin(aa) * ry * r;
          if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
        }
        ctx.closePath();
      }
      function drawTutu(x, y, k, spin, tilt, t, a) {
        if (a <= 0) return;
        ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(k, k);
        var ga = ctx.globalAlpha; ctx.globalAlpha = ga * a;
        // its little satin hanger
        ctx.strokeStyle = '#B88A3A'; ctx.lineWidth = 0.022;
        ctx.beginPath(); ctx.moveTo(0, -0.38); ctx.lineTo(0, -0.45); ctx.bezierCurveTo(0, -0.55, 0.09, -0.55, 0.08, -0.48); ctx.stroke();
        ctx.lineWidth = 0.028; ctx.beginPath(); ctx.moveTo(-0.21, -0.3); ctx.quadraticCurveTo(-0.08, -0.37, 0, -0.39); ctx.quadraticCurveTo(0.08, -0.37, 0.21, -0.3); ctx.stroke();
        ctx.strokeStyle = '#F4D68A'; ctx.lineWidth = 0.011; ctx.stroke();
        var lay = [[0.46, 0.12, 0.07, mixHex(primary, '#FFFFFF', 0.55)], [0.41, 0.105, 0.045, '#FFFFFF'], [0.35, 0.09, 0.02, mixHex(pink, '#FFFFFF', 0.45)]];
        // back halves of the tulle
        ctx.save(); ctx.beginPath(); ctx.rect(-1, -1, 2, 1.0 + 0.04); ctx.clip();
        lay.forEach(function (L, i) { tutuRim(L[0], L[1], L[2], spin * (i % 2 ? -1 : 1), 16, 0.12); ctx.fillStyle = hexA(L[3], 0.85); ctx.fill(); ctx.strokeStyle = 'rgba(120,80,150,.35)'; ctx.lineWidth = 0.01; ctx.stroke(); });
        ctx.restore();
        // bodice
        var bL = { dk: mixHex(glow, '#2A1A5A', 0.3), lt: mixHex(glow, '#FFFFFF', 0.55) };
        ctx.save(); ctx.scale(0.8, 0.8);
        ctx.strokeStyle = bL.dk; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.moveTo(-0.15, -0.31); ctx.lineTo(-0.16, -0.45); ctx.moveTo(0.15, -0.31); ctx.lineTo(0.16, -0.45); ctx.stroke();
        bodicePath(); var g = ctx.createLinearGradient(-0.2, 0, 0.2, 0);
        g.addColorStop(0, bL.dk); g.addColorStop(0.4, bL.lt); g.addColorStop(1, bL.dk);
        ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = mixHex(glow, '#140826', 0.65); ctx.lineWidth = 0.018; ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        for (var i = 0; i < 7; i++) { ctx.globalAlpha = ga * a * (0.5 + 0.5 * Math.sin(t * 0.01 + i * 1.3)); sparkPath(ctx, -0.12 + i * 0.04, -0.2 + ((i * 3) % 4) * 0.045, 0.018); ctx.fill(); }
        ctx.globalAlpha = ga * a;
        ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 0.016;
        ctx.beginPath(); ctx.moveTo(-0.19, -0.26); ctx.quadraticCurveTo(-0.12, -0.37, 0, -0.29); ctx.quadraticCurveTo(0.12, -0.37, 0.19, -0.26); ctx.stroke();
        ctx.restore();
        // front halves of the tulle + a rose at the waist
        ctx.save(); ctx.beginPath(); ctx.rect(-1, 0.0, 2, 1); ctx.clip();
        lay.forEach(function (L, i) { tutuRim(L[0], L[1], L[2], spin * (i % 2 ? -1 : 1), 16, 0.12); ctx.fillStyle = hexA(L[3], 0.9); ctx.fill(); ctx.strokeStyle = 'rgba(120,80,150,.4)'; ctx.lineWidth = 0.01; ctx.stroke(); });
        ctx.restore();
        ctx.fillStyle = 'rgba(255,255,255,.8)';
        for (i = 0; i < 8; i++) { var sa = i / 8 * TAU + spin; if (Math.sin(sa) < 0.1) continue; sparkPath(ctx, Math.cos(sa) * 0.36, 0.06 + Math.sin(sa) * 0.09, 0.02); ctx.fill(); }
        ctx.fillStyle = '#FF7FA8'; ctx.strokeStyle = '#8A2A50'; ctx.lineWidth = 0.01;
        ctx.beginPath(); ctx.arc(-0.08, 0.0, 0.045, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(140,30,70,.7)'; ctx.beginPath(); ctx.arc(-0.08, 0.0, 0.022, 0.5, 5.2); ctx.stroke();
        ctx.fillStyle = '#6CC995'; ctx.beginPath(); ctx.ellipse(-0.02, 0.02, 0.03, 0.014, 0.4, 0, TAU); ctx.fill();
        ctx.globalAlpha = ga;
        ctx.restore();
      }

      // ─── the kitten on the pouf: watches the show (origin between her paws, on the cushion) ───
      var furG = null, irisG = null;
      function drawKitten(x, y, K) {
        ctx.save(); ctx.translate(x, y + K.hop); ctx.scale(1.45, 1.45);
        if (!furG) {
          furG = ctx.createRadialGradient(-0.05, -0.2, 0.02, 0, -0.12, 0.3);
          furG.addColorStop(0, '#FFFFFF'); furG.addColorStop(0.6, '#F7F1FA'); furG.addColorStop(1, '#D9CCE6');
          irisG = ctx.createLinearGradient(0, -0.045, 0, 0.045);
          irisG.addColorStop(0, '#2A1A4A'); irisG.addColorStop(1, mixHex(glow, '#3A2A7A', 0.35));
        }
        var ol = '#6A5888';
        ctx.lineWidth = 0.016; ctx.strokeStyle = ol;
        // tail (swishing), behind the body
        var tw = K.tail;
        ctx.beginPath(); ctx.moveTo(0.1, -0.03);
        ctx.bezierCurveTo(0.26, -0.02, 0.27 + 0.03 * tw, -0.16, 0.2 + 0.07 * tw, -0.27);
        ctx.strokeStyle = ol; ctx.lineWidth = 0.075; ctx.stroke();
        ctx.strokeStyle = '#F7F1FA'; ctx.lineWidth = 0.046; ctx.stroke();
        ctx.fillStyle = '#C9B4E4'; ctx.beginPath(); ctx.arc(0.2 + 0.07 * tw, -0.27, 0.024, 0, TAU); ctx.fill();
        // body
        ctx.fillStyle = furG; ctx.strokeStyle = ol; ctx.lineWidth = 0.016;
        ctx.beginPath(); ctx.moveTo(-0.13, 0.0);
        ctx.bezierCurveTo(-0.17, -0.1, -0.12, -0.24, 0, -0.24);
        ctx.bezierCurveTo(0.12, -0.24, 0.17, -0.1, 0.13, 0.0);
        ctx.quadraticCurveTo(0, 0.02, -0.13, 0.0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.ellipse(0, -0.1, 0.06, 0.08, 0, 0, TAU); ctx.fill();
        // front paws
        ctx.fillStyle = '#FFFFFF';
        [-0.045, 0.045].forEach(function (px) { ctx.beginPath(); ctx.ellipse(px, -0.01, 0.038, 0.026, 0, 0, TAU); ctx.fill(); ctx.stroke(); });
        ctx.strokeStyle = hexA(ol, 0.6); ctx.lineWidth = 0.008;
        [-0.045, 0.045].forEach(function (px) { ctx.beginPath(); ctx.moveTo(px - 0.01, -0.02); ctx.lineTo(px - 0.01, -0.002); ctx.moveTo(px + 0.01, -0.02); ctx.lineTo(px + 0.01, -0.002); ctx.stroke(); });
        // head
        ctx.save(); ctx.translate(0, -0.3); ctx.rotate(K.tilt);
        ctx.strokeStyle = ol; ctx.lineWidth = 0.016;
        [-1, 1].forEach(function (sd) {
          var tq = sd === 1 ? K.ear : 0;
          ctx.fillStyle = '#F7F1FA';
          ctx.beginPath(); ctx.moveTo(sd * 0.05, -0.11); ctx.quadraticCurveTo(sd * (0.12 + 0.01 * tq), -0.2 - 0.02 * tq, sd * (0.135 + 0.02 * tq), -0.17 - 0.03 * tq); ctx.quadraticCurveTo(sd * 0.15, -0.09, sd * 0.13, -0.05); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#FFB8D2'; ctx.beginPath(); ctx.moveTo(sd * 0.07, -0.1); ctx.quadraticCurveTo(sd * 0.115, -0.17, sd * (0.125 + 0.015 * tq), -0.15 - 0.02 * tq); ctx.quadraticCurveTo(sd * 0.13, -0.1, sd * 0.115, -0.07); ctx.closePath(); ctx.fill();
        });
        ctx.fillStyle = furG; ctx.beginPath(); ctx.ellipse(0, 0, 0.165, 0.13, 0, 0, TAU); ctx.fill(); ctx.stroke();
        // a tuft and a big bow
        ctx.strokeStyle = ol; ctx.lineWidth = 0.012; ctx.beginPath(); ctx.moveTo(-0.02, -0.125); ctx.quadraticCurveTo(0.0, -0.16, 0.02, -0.13); ctx.stroke();
        ctx.fillStyle = primary; ctx.strokeStyle = mixHex(primary, '#140826', 0.6); ctx.lineWidth = 0.01;
        ctx.beginPath(); ctx.moveTo(-0.08, -0.105); ctx.lineTo(-0.15, -0.15); ctx.quadraticCurveTo(-0.16, -0.09, -0.13, -0.06); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-0.08, -0.105); ctx.lineTo(-0.03, -0.17); ctx.quadraticCurveTo(0.0, -0.11, -0.04, -0.08); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = mixHex(primary, '#FFFFFF', 0.4); ctx.beginPath(); ctx.arc(-0.08, -0.105, 0.02, 0, TAU); ctx.fill(); ctx.stroke();
        // eyes
        var lx = K.look * 0.014;
        [-0.062, 0.062].forEach(function (ex) {
          if (K.happy > 0.5) {
            ctx.strokeStyle = '#2A1A4A'; ctx.lineWidth = 0.016;
            ctx.beginPath(); ctx.moveTo(ex - 0.03, 0.01); ctx.quadraticCurveTo(ex, -0.035, ex + 0.03, 0.01); ctx.stroke();
          } else if (K.blink > 0.5) {
            ctx.strokeStyle = '#2A1A4A'; ctx.lineWidth = 0.014;
            ctx.beginPath(); ctx.moveTo(ex - 0.03, 0.0); ctx.quadraticCurveTo(ex, 0.018, ex + 0.03, 0.0); ctx.stroke();
          } else {
            ctx.save(); ctx.translate(ex + lx, 0.0); ctx.scale(1, 1 + 0.12 * K.wow);
            ctx.fillStyle = irisG; ctx.beginPath(); ctx.ellipse(0, 0, 0.036, 0.044, 0, 0, TAU); ctx.fill();
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath(); ctx.arc(-0.012, -0.016, 0.014, 0, TAU); ctx.fill();
            ctx.beginPath(); ctx.arc(0.013, 0.015, 0.007, 0, TAU); ctx.fill();
            if (K.wow > 0) { ctx.globalAlpha = K.wow; sparkPath(ctx, 0.016, -0.02, 0.016); ctx.fill(); ctx.globalAlpha = 1; }
            ctx.restore();
          }
        });
        // blush, nose, mouth, whiskers
        ctx.fillStyle = 'rgba(255,130,170,.45)';
        ctx.beginPath(); ctx.ellipse(-0.105, 0.045, 0.03, 0.016, 0, 0, TAU); ctx.ellipse(0.105, 0.045, 0.03, 0.016, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#FF8FB0'; ctx.beginPath(); ctx.moveTo(-0.012, 0.03); ctx.lineTo(0.012, 0.03); ctx.lineTo(0, 0.042); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#6A4A6A'; ctx.lineWidth = 0.01;
        if (K.happy > 0.5) {
          ctx.fillStyle = '#E8607E'; ctx.beginPath(); ctx.moveTo(-0.025, 0.05); ctx.quadraticCurveTo(0, 0.095, 0.025, 0.05); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else {
          ctx.beginPath(); ctx.moveTo(-0.024, 0.05); ctx.quadraticCurveTo(-0.012, 0.062, 0, 0.045); ctx.quadraticCurveTo(0.012, 0.062, 0.024, 0.05); ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(106,88,136,.6)'; ctx.lineWidth = 0.007;
        [-1, 1].forEach(function (sd) {
          ctx.beginPath(); ctx.moveTo(sd * 0.12, 0.025); ctx.lineTo(sd * 0.2, 0.01); ctx.moveTo(sd * 0.12, 0.04); ctx.lineTo(sd * 0.2, 0.045); ctx.stroke();
        });
        ctx.restore();
        ctx.restore();
      }

      var SH0 = [0, 0, 0, 0, 0], SH1 = [0, 0, 0, 0, 0];
      var raf = 0, killed = false, t0 = performance.now();
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280), i;
        cv.style.opacity = Math.min(clamp01(t / 220), gFade).toFixed(3);
        pxXf(); ctx.clearRect(0, 0, W, H);
        ctx.drawImage(back, 0, 0, W, H);
        stageXf();
        var wx = Lx.wx, dx = Lx.dx;

        // 1. garland bulbs twinkle
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < Lx.bulbs.length; i++) {
          var B = Lx.bulbs[i], tw = 0.55 + 0.45 * Math.sin(t * 0.004 + i * 1.3);
          glowDot(bulbGlow[B[2]], B[0], B[1], 0.11 + 0.03 * tw, 0.75 * tw);
        }
        ctx.globalCompositeOperation = 'source-over';

        // 2. the room (wardrobe body + interior, dress form, vanity, hat stand)
        pxXf(); ctx.drawImage(room, 0, 0, W, H); stageXf();
        // vanity bulbs (a chasing twinkle)
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < Lx.mb.length; i++) {
          var mb = Lx.mb[i], ch = 0.6 + 0.4 * Math.sin(t * 0.006 - i * 0.7);
          glowDot(warm, mb[0], mb[1], 0.12 + 0.03 * ch, 0.8 * ch);
        }
        ctx.globalCompositeOperation = 'source-over';

        // ── timings ──
        var dq = prog(t, T.doors), da = 2.0 * easeOutBack(dq);
        var dressQ = prog(t, T.dress), twQ = prog(t, T.twirl);
        var turns = isSuper ? 3 : 2.5;
        var spin = turns * TAU * (twQ - Math.sin(TAU * twQ) / TAU) + (t > ms(T.twirl[1]) ? (t - ms(T.twirl[1])) * 0.0007 : 0);
        var flare = 0.5 - 0.5 * Math.cos(TAU * twQ);
        var la = 0, lb = 0, swp = 0;
        var s1 = prog(t, T.sw1), s2 = prog(t, T.sw2);
        if (s2 >= 1) la = 2; else if (s2 > 0) { la = 1; lb = 2; swp = easeInOut(s2); } else if (s1 >= 1) la = 1; else if (s1 > 0) { la = 0; lb = 1; swp = easeInOut(s1); }
        // where the dress is
        var DX0 = wx, DY0 = -1.76, DK0 = 0.6;
        var ddx, ddy, dk, drot = 0, hang = 1;
        if (dressQ <= 0) { ddx = DX0; ddy = DY0; dk = DK0; drot = 0; }
        else {
          var e = easeInOut(dressQ), m1 = 1 - e, ccx = lerp(DX0, dx, 0.55), ccy = -2.75;
          ddx = m1 * m1 * DX0 + 2 * m1 * e * ccx + e * e * dx;
          ddy = m1 * m1 * DY0 + 2 * m1 * e * ccy + e * e * DWAIST;
          dk = lerp(DK0, 1, smooth(dressQ * 1.4));
          drot = Math.sin(dressQ * Math.PI * 2.5) * 0.16 * (1 - dressQ);
          hang = 1 - smooth((dressQ - 0.88) / 0.12);
        }
        var dressInside = dressQ <= 0;
        // the shoes
        var shFrom0 = [wx - 0.2, -0.62], shFrom1 = [wx + 0.17, -0.62];
        shFrom0[1] = -0.62; shFrom1[1] = -0.62;
        var shTo0 = [dx + 0.24, 0.14], shTo1 = [dx - 0.2, 0.21];
        shoeState(t, T.shoeA, shFrom0, shTo0, SH0);
        shoeState(t, T.shoeB, shFrom1, shTo1, SH1);
        // super: the tutu
        var tuQ = T.tutu ? prog(t, T.tutu) : 0, tuX = wx + 0.28, tuY = -1.85, tuK = 0.6, tuSpin = t * 0.004, tuTilt = 0;
        if (T.tutu) {
          if (tuQ > 0) {
            var te = easeInOut(tuQ), tm = 1 - te, tcx = lerp(wx, Lx.tx, 0.5), tcy = -2.85;
            tuX = tm * tm * (wx + 0.28) + 2 * tm * te * tcx + te * te * Lx.tx;
            tuY = tm * tm * -1.85 + 2 * tm * te * tcy + te * te * Lx.ty;
            tuK = lerp(0.6, 1.4, smooth(tuQ * 1.3));
            tuSpin = t * 0.004 + 9 * (tuQ - Math.sin(TAU * tuQ) / TAU) * TAU / 3;
            tuTilt = Math.sin(tuQ * Math.PI * 3) * 0.25 * (1 - tuQ);
          }
          if (tuQ >= 1) { tuY += Math.sin((t - ms(T.tutu[1])) * 0.003) * 0.04; tuSpin = t * 0.004 + 3 * TAU + (t - ms(T.tutu[1])) * 0.0035; }
        }

        // 3. things still inside the wardrobe (behind the doors)
        ctx.save(); ctx.beginPath(); rrect(ctx, wx - DOORW, WIN0, 2 * DOORW, WIN1 - WIN0, 0.05); ctx.clip();
        if (dressInside) drawDress(ddx, ddy, dk, { spin: 0, flare: 0, la: 0, lb: 0, sw: 0, hang: 1, rot: 0, t: t });
        if (T.tutu && tuQ <= 0) drawTutu(tuX, tuY, tuK, 0, 0, t, 1);
        if (prog(t, T.shoeA) <= 0) drawShoe(SH0[0], SH0[1], 1.3, 0, 0, t, 0);
        if (prog(t, T.shoeB) <= 0) drawShoe(SH1[0], SH1[1], 1.3, 0, 0, t, 2);
        ctx.restore();

        // 4. doors + light rays
        door(wx, -1, da, t); door(wx, 1, da, t);
        var rk = dq > 0 ? (dq < 1 ? easeOut(dq) * 1.0 : 0.4 + 0.6 * Math.exp(-(t - ms(T.doors[1])) / 500)) : 0;
        rays(wx, rk * (0.85 + 0.15 * Math.sin(t * 0.005)), t);
        // motes drifting out of the wardrobe
        if (dq > 0) {
          ctx.globalCompositeOperation = 'lighter';
          for (i = 0; i < motes.length; i++) {
            var M = motes[i], mq = ((t - ms(T.doors[0])) / 1000 * M.sp * 0.6 + M.dl) % 1;
            var mx = wx + Math.sin(M.a) * mq * 1.3 + Math.sin(t * 0.002 + M.ph) * 0.05, my = -1.45 - Math.cos(M.a) * mq * 0.6 - mq * 0.5;
            ctx.fillStyle = hexA(M.c, Math.sin(mq * Math.PI) * 0.9 * Math.min(1, rk * 1.5));
            sparkPath(ctx, mx, my, M.r * 1.6); ctx.fill();
          }
          ctx.globalCompositeOperation = 'source-over';
        }

        // the kitten on the pouf watches: head sways with the twirl, wide sparkly eyes at the swipes, ^^ when the tiara lands
        var kLand = t - ms(T.tiara[1]), kHappy = kLand > 0 && kLand < (isSuper ? 900 : 5000);
        if (T.heart && t > ms(T.heart[1])) kHappy = true;
        var kWow = Math.max(win(t, T.sw1), win(t, T.sw2), T.beam ? win(t, T.beam) : 0, clamp01(1 - Math.abs(t - ms(T.doors[1]) - 250) / 450));
        drawKitten(Lx.vx - 0.04, -0.15, {
          look: -1, tilt: -0.06 + 0.13 * Math.sin(spin * 0.5) * flare + (kHappy ? 0.08 * Math.sin(t * 0.012) : 0),
          blink: (t % 2300) < 120 ? 1 : 0, happy: kHappy ? 1 : 0, wow: kWow,
          hop: kLand > 0 ? -Math.abs(Math.sin(kLand * 0.011)) * 0.07 * Math.exp(-kLand / 450) : 0,
          ear: (t % 1700) < 260 ? Math.sin((t % 1700) / 260 * Math.PI) : 0, tail: Math.sin(t * 0.004)
        });

        // 5. super: the mirror throws a sweeping spotlight onto the outfits
        if (T.beam) {
          var bq = prog(t, T.beam);
          if (bq > 0) {
            var mcx = Lx.mc[0], mcy = Lx.mc[1];
            var aT = Math.atan2(-1.3 - mcy, Lx.px - mcx), aS = aT - 1.25;
            var ang = lerp(aS, aT, easeInOut(Math.min(1, bq * 1.25))) + (bq > 0.8 ? 0.04 * Math.sin((bq - 0.8) * 30) * (1 - bq) : 0);
            var bk = smooth(bq * 5) * gFade, len = Math.sqrt((Lx.px - mcx) * (Lx.px - mcx) + (-1.3 - mcy) * (-1.3 - mcy)) + 0.9, half = 0.26;
            ctx.globalCompositeOperation = 'lighter';
            var bg = ctx.createLinearGradient(mcx, mcy, mcx + Math.cos(ang) * len, mcy + Math.sin(ang) * len);
            bg.addColorStop(0, 'rgba(255,255,245,' + (0.32 * bk).toFixed(3) + ')'); bg.addColorStop(0.7, 'rgba(255,245,230,' + (0.16 * bk).toFixed(3) + ')'); bg.addColorStop(1, 'rgba(255,245,230,0)');
            ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(mcx + Math.cos(ang + Math.PI / 2) * 0.12, mcy + Math.sin(ang + Math.PI / 2) * 0.12);
            ctx.lineTo(mcx + Math.cos(ang + half) * len, mcy + Math.sin(ang + half) * len);
            ctx.lineTo(mcx + Math.cos(ang - half) * len, mcy + Math.sin(ang - half) * len);
            ctx.lineTo(mcx + Math.cos(ang - Math.PI / 2) * 0.12, mcy + Math.sin(ang - Math.PI / 2) * 0.12); ctx.closePath(); ctx.fill();
            glowDot(warm, mcx, mcy, 0.45 + 0.15 * Math.sin(t * 0.01), 0.6 * bk);
            var lx2 = mcx + Math.cos(ang) * (len - 0.9), ly2 = mcy + Math.sin(ang) * (len - 0.9);
            glowDot(warm, lx2, ly2, 0.9, 0.3 * bk);
            ctx.globalCompositeOperation = 'source-over';
          }
        }

        // 6. super: ribbons behind the outfits (their back halves)
        var swq = T.swirl ? prog(t, T.swirl) : 0;
        if (swq > 0) drawRibbons(t, swq, false);

        // 7. the dress (flying or on the form), the tutu, the shoes
        if (!dressInside) {
          var twirlSway = twQ >= 1 ? Math.sin((t - ms(T.twirl[1])) * 0.004) * 0.015 : 0;
          drawDress(ddx, ddy, dk, { spin: spin, flare: flare, la: la, lb: lb, sw: swp, hang: hang, rot: drot + twirlSway, t: t });
          // sparkles flung off the hem while twirling
          if (flare > 0.15) {
            ctx.globalCompositeOperation = 'lighter';
            for (i = 0; i < 10; i++) {
              var fq = ((t * 0.0018 + i / 10) % 1), side = i % 2 ? 1 : -1;
              var fx = dx + side * (G.rh + fq * 0.6), fy = DWAIST + G.h - 0.05 - fq * 0.35 + fq * fq * 0.5;
              ctx.fillStyle = hexA(SCOL[i % SCOL.length], (1 - fq) * flare);
              sparkPath(ctx, fx, fy, 0.03 * (1 - fq * 0.5)); ctx.fill();
            }
            ctx.globalCompositeOperation = 'source-over';
          }
        }
        // hanger poof as the dress lands
        var landT = t - ms(T.dress[1]);
        if (landT > -80 && landT < 500) {
          ctx.globalCompositeOperation = 'lighter';
          var pq = clamp01((landT + 80) / 580);
          for (i = 0; i < 9; i++) {
            var pa = -Math.PI / 2 + (i - 4) * 0.32, pr = 0.1 + 0.35 * easeOut(pq);
            ctx.fillStyle = hexA(SCOL[i % SCOL.length], 1 - pq);
            sparkPath(ctx, dx + Math.cos(pa) * pr, DWAIST - 0.55 + Math.sin(pa) * pr * 0.6, 0.035 * (1 - pq * 0.5)); ctx.fill();
          }
          ctx.globalCompositeOperation = 'source-over';
        }
        if (T.tutu && tuQ > 0) {
          ctx.globalCompositeOperation = 'lighter'; glowDot(pinkGlow, tuX, tuY + 0.05, 0.6 * tuK, 0.45); ctx.globalCompositeOperation = 'source-over';
          drawTutu(tuX, tuY, tuK, tuSpin, tuTilt, t, 1);
          if (tuQ < 1) {
            ctx.globalCompositeOperation = 'lighter';
            for (i = 0; i < 8; i++) {
              var tq2 = clamp01(tuQ - i * 0.025), te2 = easeInOut(tq2), tm2 = 1 - te2, tcx2 = lerp(wx, Lx.tx, 0.5);
              var trx = tm2 * tm2 * (wx + 0.28) + 2 * tm2 * te2 * tcx2 + te2 * te2 * Lx.tx, trY = tm2 * tm2 * -1.85 + 2 * tm2 * te2 * -2.85 + te2 * te2 * Lx.ty;
              glowDot(spr, trx, trY, 0.12 * (1 - i / 9), 0.6);
            }
            ctx.globalCompositeOperation = 'source-over';
          }
        }
        // shoes (the back one first)
        var shoeDraw = function (S0, r, sd) {
          if (prog(t, r) <= 0) return;
          drawShoe(S0[0], S0[1], 1.3 + 0.4 * smooth(prog(t, r)), S0[2], S0[3], t, sd);
          // glitter puff on each landing
          var lq = prog(t, r);
          [0.36 * 0.82, 0.36 + 0.33 * 0.82, 0.69 + 0.31 * 0.82].forEach(function (lt) {
            var since = (lq - lt) * (r[1] - r[0]) * dur;
            if (since > 0 && since < 450) {
              ctx.globalCompositeOperation = 'lighter';
              var gq = since / 450;
              for (var k = 0; k < 6; k++) {
                var ga2 = Math.PI + k / 5 * Math.PI, gr = 0.05 + 0.18 * easeOut(gq);
                ctx.fillStyle = hexA(SCOL[(k + sd) % SCOL.length], 1 - gq);
                sparkPath(ctx, S0[0] + Math.cos(ga2) * gr, S0[1] - 0.03 + Math.sin(ga2) * gr * 0.5, 0.025 * (1 - gq * 0.5)); ctx.fill();
              }
              ctx.globalCompositeOperation = 'source-over';
            }
          });
        };
        shoeDraw(SH1, T.shoeB, 2);
        shoeDraw(SH0, T.shoeA, 0);

        // 8. the tiara drops onto the form with a flash
        var tiQ = prog(t, T.tiara), tLand = ms(T.tiara[1]), sinceT = t - tLand;
        if (tiQ > 0) {
          var tyTop = Math.max(Lx.vT + 0.25, -3.0), restY = CAPY - CAPR + 0.012, ty, trot = 0, tk = 1.3;
          if (tiQ < 1) { var fq2 = easeIn(tiQ); ty = lerp(tyTop, restY, fq2); trot = Math.sin(tiQ * 9) * 0.25 * (1 - tiQ); }
          else { var bt = sinceT / 1000; ty = restY - Math.abs(Math.sin(bt * 12)) * 0.06 * Math.exp(-bt * 7); trot = Math.sin(bt * 14) * 0.06 * Math.exp(-bt * 6); }
          var ta = smooth(tiQ * 4);
          ctx.globalCompositeOperation = 'lighter'; glowDot(spr, dx, ty - 0.08, 0.4, 0.5 * ta); ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = ta; drawTiara(dx, ty, tk, trot); ctx.globalAlpha = 1;
          if (tiQ < 1) {
            ctx.globalCompositeOperation = 'lighter';
            for (i = 1; i <= 5; i++) { var tyi = lerp(tyTop, restY, easeIn(Math.max(0, tiQ - i * 0.05))); glowDot(spr, dx, tyi - 0.08, 0.1, 0.5 * (1 - i / 6) * ta); }
            ctx.globalCompositeOperation = 'source-over';
          }
        }
        burst(dx, CAPY - 0.1, sinceT, 0.09, pink);
        // a gentle glint on the finished outfit
        if (sinceT > 400) {
          ctx.globalCompositeOperation = 'lighter';
          for (i = 0; i < 6; i++) {
            var gp = ((sinceT - 400) * 0.0011 + i / 6) % 1, gx = dx + Math.sin(i * 2.4) * 0.45 * (0.5 + 0.5 * ((i * 3) % 4) / 3), gy = DWAIST + 0.15 + ((i * 5) % 6) / 6 * 0.8;
            ctx.fillStyle = 'rgba(255,255,240,' + (Math.sin(gp * Math.PI) * 0.9).toFixed(3) + ')';
            sparkPath(ctx, gx, gy, 0.02 + 0.03 * Math.sin(gp * Math.PI)); ctx.fill();
          }
          ctx.fillStyle = 'rgba(255,255,240,' + (0.8 * Math.max(0, Math.sin(sinceT * 0.004))).toFixed(3) + ')';
          sparkPath(ctx, dx + 0.07, CAPY - 0.27, 0.06 * Math.max(0, Math.sin(sinceT * 0.004))); ctx.fill();
          ctx.globalCompositeOperation = 'source-over';
        }

        // 9. super: ribbons (front halves), rose petals, and the sparkle heart
        if (swq > 0) { drawRibbons(t, swq, true); drawPetals(t, swq); }
        if (T.heart) drawHeart(t);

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
        else { pxXf(); ctx.clearRect(0, 0, W, H); }
      }

      // ribbons spiral around the outfits (back halves before them, front halves after)
      function drawRibbons(t, q, front) {
        var grow = easeOut(q * 2.2), fade = 1 - smooth((q - 0.85) / 0.15);
        for (var r = 0; r < ribbons.length; r++) {
          var R = ribbons[r], cx = R.who ? Lx.tx : Lx.dx, N = 46, n = Math.max(2, Math.floor(N * grow));
          var px = 0, py = 0, pz = 0;
          for (var i = 0; i <= n; i++) {
            var u = i / N, ph = R.ph + u * R.turns * TAU + t * 0.001 * R.sp;
            var x = cx + Math.cos(ph) * R.R * (0.75 + 0.25 * Math.sin(u * Math.PI)), y = lerp(R.y0, R.y1, u) + Math.sin(ph) * R.R * 0.18, z = Math.sin(ph);
            if (i && ((z + pz) / 2 > 0) === front) {
              var wdt = R.w * (0.45 + 0.55 * Math.abs(Math.cos(ph)));
              ctx.strokeStyle = hexA(front ? R.col : mixHex(R.col, '#3A1A5A', 0.35), (front ? 0.95 : 0.75) * fade * Math.min(1, (n - i + 1) / 3 + 0.4));
              ctx.lineWidth = wdt; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke();
              if (front && i % 3 === 0) { ctx.strokeStyle = hexA('#FFFFFF', 0.45 * fade); ctx.lineWidth = wdt * 0.25; ctx.beginPath(); ctx.moveTo(px, py - wdt * 0.2); ctx.lineTo(x, y - wdt * 0.2); ctx.stroke(); }
            }
            px = x; py = y; pz = z;
          }
          if (front && grow < 1) { ctx.globalCompositeOperation = 'lighter'; glowDot(spr, px, py, 0.12, 0.8 * fade); ctx.globalCompositeOperation = 'source-over'; }
        }
      }
      function drawPetals(t, q) {
        var cx = Lx.px, cy = -1.35, el = (t - ms(T.swirl[0])) / 1000;
        for (var i = 0; i < petals.length; i++) {
          var P = petals[i], pq = clamp01((q - P.dl) / 0.25);
          if (pq <= 0) continue;
          var rr = lerp(P.r0, P.r1, smooth(q)), a = P.a0 + el * P.w;
          var x = cx + Math.cos(a) * rr * 1.15, y = P.y0 + P.dy * q + Math.sin(a) * rr * 0.22 + Math.sin(el * 2 + i) * 0.05;
          var al = smooth(pq) * (1 - smooth((q - 0.86) / 0.14));
          if (al <= 0) continue;
          ctx.save(); ctx.translate(x, y); ctx.rotate(P.rot + el * P.vr); ctx.scale(1, Math.abs(Math.sin(el * P.fl + i)) * 0.7 + 0.3);
          ctx.globalAlpha = al;
          ctx.beginPath(); ctx.moveTo(0, -P.sz); ctx.bezierCurveTo(P.sz * 0.9, -P.sz * 0.6, P.sz * 0.7, P.sz * 0.7, 0, P.sz);
          ctx.bezierCurveTo(-P.sz * 0.7, P.sz * 0.7, -P.sz * 0.9, -P.sz * 0.6, 0, -P.sz); ctx.closePath();
          ctx.fillStyle = P.col; ctx.fill();
          ctx.strokeStyle = 'rgba(160,40,90,.35)'; ctx.lineWidth = 0.006; ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.ellipse(-P.sz * 0.2, -P.sz * 0.25, P.sz * 0.18, P.sz * 0.35, 0.3, 0, TAU); ctx.fill();
          ctx.restore();
        }
        ctx.globalAlpha = 1;
      }
      function drawHeart(t) {
        var hq = prog(t, T.heart), done = clamp01((t - ms(T.heart[1])) / 400), i;
        if (hq <= 0) return;
        var lp = hq * 14;
        ctx.globalCompositeOperation = 'lighter';
        if (done > 0) {
          var beat = 0.5 + 0.5 * Math.sin((t - ms(T.heart[1])) * 0.009);
          ctx.fillStyle = hexA(pink, (0.07 + 0.05 * beat) * done);
          ctx.beginPath();
          for (i = 0; i < HEART.out.length; i++) { var ho = HEART.out[i], hx = Lx.hcx + ho[0] * Lx.hk, hy = Lx.hcy + ho[1] * Lx.hk; if (i) ctx.lineTo(hx, hy); else ctx.moveTo(hx, hy); }
          ctx.closePath(); ctx.fill();
        }
        for (var pass = 0; pass < 2; pass++) {
          ctx.strokeStyle = pass ? 'rgba(255,240,220,.9)' : hexA(pink, 0.4);
          ctx.lineWidth = pass ? 0.016 : 0.06;
          ctx.beginPath();
          for (var sd = 0; sd < 2; sd++) {
            for (var j = 0; j < 14; j++) {
              var f = clamp01(lp - j);
              if (f <= 0) break;
              var a0 = Lx.hp[sd ? (28 - j) % 28 : j], a1 = Lx.hp[sd ? 27 - j : j + 1];
              ctx.moveTo(a0[0], a0[1]); ctx.lineTo(lerp(a0[0], a1[0], f), lerp(a0[1], a1[1], f));
            }
          }
          ctx.stroke();
        }
        for (i = 0; i < 28; i++) {
          var k = i <= 14 ? i : 28 - i, on = clamp01(lp - k + 1);
          if (on <= 0) continue;
          var p = Lx.hp[i], tw = 0.7 + 0.3 * Math.sin(t * 0.008 + i * 1.7) + 0.2 * done * Math.sin((t - ms(T.heart[1])) * 0.009);
          glowDot(i % 2 ? pinkGlow : spr, p[0], p[1], 0.14 * tw, 0.8 * on);
          ctx.fillStyle = hexA(SCOL[i % SCOL.length], on);
          sparkPath(ctx, p[0], p[1], 0.045 * tw * (0.6 + 0.4 * easeOutBack(on))); ctx.fill();
        }
        if (done > 0 && done < 1) glowDot(pinkGlow, Lx.hcx, Lx.hcy + 4 * Lx.hk, 1.6 * Lx.hk * 10 * easeOut(done), 0.5 * (1 - done));
        ctx.globalCompositeOperation = 'source-over';
      }

      raf = requestAnimationFrame(frame);

      return function cleanup() {
        killed = true;
        cancelAnimationFrame(raf);
        window.removeEventListener('resize', fit);
        if (cv.parentNode) cv.parentNode.removeChild(cv);
        if (txt.parentNode) txt.parentNode.removeChild(txt);
        if (ptsEl && ptsEl.parentNode) ptsEl.parentNode.removeChild(ptsEl);
        back.width = back.height = 0; room.width = room.height = 0;
        spr = warm = pinkGlow = null; bulbGlow = null;
      };
    }
  });
})();
