/* success-piggy-bank.js — מסך הצלחה: קֻפַּת הַחִסָּכוֹן 🐷
   חדר קטן וחמים בלילה: חלון מקושת עם ירח, כוכבים וגגות של עיירה ישנה, וילונות
   ורודים קשורים בחבל זהב, שרשרת נורות צבעוניות שמנצנצות על המוט ואור רך של מנורת
   שולחן. על שולחן עץ עגול עם מפית תחרה עומדת קופת חיסכון חזירונית מקרמיקה ורודה
   ומבריקה (עיניים גדולות ונוצצות עם ריסים, אף עגול עם נחיריים, סומק, אוזניים
   משולשות, זנב מסולסל, פרחים מצוירים על הצד וחריץ עם מסגרת זהב על הגב).
   מטבעות זהב עם כוכב מוטבע עפים פנימה אחד-אחד בקשתות, מתהפכים באוויר בנצנוצים
   ונופלים לתוך החריץ ב"קְלִינְק" של ניצוצות; העיניים שלה עוקבות אחרי כל מטבע, ועם
   כל מטבע היא מתנדנדת ונעשית קצת יותר ורודה ושמחה. האחרון הוא מטבע-כוכב גדול וזוהר
   — היא צווחת משמחה (עיניים צוחקות, פה פתוח, לבבות), קופצת קפיצה שמחה, ופרץ של
   מטבעות וכוכבים ניתז מעל הגב.
   בסופר: צומחות לה כנפיים לבנות קטנות, היא ממריאה ועושה לולאה שלמה באוויר
   (מתהפכת!) ומפזרת מטבעות ולבבות; המטבעות נוחתים על השולחן בערימות מסודרות שהולכות
   וגדלות, והיא נוחתת בחזרה ביניהן, מאושרת.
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
  // (tiny shapes are skipped: near-degenerate paths have crashed Chrome's GPU process)
  function sparkPath(c, x, y, r) {
    c.beginPath(); if (!(r > 0.3)) return;
    c.moveTo(x, y - r);
    c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r);
    c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.closePath();
  }
  function heartPath(c, x, y, r) {            // small heart, point down, centred on (x,y)
    c.beginPath(); if (!(r > 0.3)) return;
    c.moveTo(x, y + r * 0.9);
    c.bezierCurveTo(x - r * 1.25, y + r * 0.05, x - r * 0.75, y - r * 1.05, x, y - r * 0.45);
    c.bezierCurveTo(x + r * 0.75, y - r * 1.05, x + r * 1.25, y + r * 0.05, x, y + r * 0.9);
    c.closePath();
  }
  // five-point star with softly rounded tips
  var SVX = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], SVY = SVX.slice();
  function starPath(c, x, y, r, rot, inner, rd) {
    var i;
    if (!(r > 0.3)) { c.beginPath(); return; }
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
  // deterministic randomness so the room keeps its shape between resizes
  var seed = 1;
  function srnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function sr(a, b) { return a + srnd() * (b - a); }

  // ─── the piggy, in "piggy units" (1 = s px), origin = body centre, the face on the +x side ───
  var FOOT = 0.98;                                   // body centre → the table top
  var SLOT = [-0.3, -0.75], SLOT_A = -0.23, SLOT_RX = 0.315;
  var COIN_R = 0.2, BIG_R = 0.29;
  var EYE_N = [0.3, -0.31, 0.128, 0.155], EYE_F = [0.852, -0.33, 0.097, 0.143];
  var SNOUT = [0.68, 0.075];
  var WING_N = [-0.1, -0.6], WING_F = [0.14, -0.7];
  //           x,     foot y, width, far?
  var LEGS = [[-0.73, 0.9, 0.23, 1], [0.7, 0.9, 0.22, 1], [-0.42, 0.98, 0.27, 0], [0.43, 0.98, 0.27, 0]];
  //              x,     y,     r,    colour (0 white/accent, 1 primary, 2 glow, 3 white/primary)
  var FLOWERS = [[-0.5, -0.05, 0.2, 0], [-0.12, 0.36, 0.135, 1], [-0.8, 0.3, 0.115, 2], [0.02, -0.42, 0.095, 3]];
  var LEAVES = [[-0.74, -0.16, 0.12, -2.4], [-0.3, -0.24, 0.11, -0.7], [-0.36, 0.16, 0.1, 0.9], [-0.62, 0.2, 0.09, 2.6],
                [0.06, 0.3, 0.09, -0.4], [-0.98 + 0.12, 0.42, 0.08, 2.9]];
  var LINE = '#8E2F5E', LW = 0.03;

  window.SUCCESS.styles.push({
    name: 'piggy-bank',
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
      var pinkP = mixHex('#FF8DC0', primary, 0.3);                       // palette-tinted pink (curtains, hearts)
      var BCOL = [accent, '#FFFFFF', primary, glow, '#FFE27A'];          // burst stars, fairy lights

      // ─── timeline (fractions of dur) ───
      var T = isSuper
        ? { coins: [0.12, 0.17, 0.22, 0.27], big: 0.335, fl: 0.105, bigFl: 0.135, txt: 0.315, hop: [0.35, 0.445],
            blink: [0.07, 0.235, 0.93], wings: [0.455, 0.51], fly: [0.52, 0.82], scatter: [0.56, 0.77] }
        : { coins: [0.19, 0.27, 0.35, 0.43], big: 0.535, fl: 0.17, bigFl: 0.21, txt: 0.515, hop: [0.57, 0.735],
            blink: [0.1, 0.33], wings: null, fly: null, scatter: null };
      function ms(f) { return f * dur; }
      function prog(t, r) { return r ? clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)) : 0; }

      // ─── canvas, DPR-aware, re-fitted on resize ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var back = document.createElement('canvas');
      var W = 0, H = 0, unit = 1, DPR = 1, s = 100;
      var Lx = {};
      var coinSpr = null, bigSpr = null, stackSpr = null;

      // ─── the coins: four little ones, then the big star-coin ───
      var coins = [], k;
      for (k = 0; k < 4; k++)
        coins.push({ land: ms(T.coins[k]), fd: ms(T.fl), side: k % 2 ? 1 : -1, h0: [0.55, 0.2, 0.8, 0.4][k],
                     spins: [2, 2.5, 2, 2.5][k], r: COIN_R, big: false, amp: 1 });
      coins.push({ land: ms(T.big), fd: ms(T.bigFl), side: -1, h0: 0.35, spins: 2, r: BIG_R, big: true, amp: 1.5 });
      // the burst over her back when the big coin drops in
      var burst = [];
      for (k = 0; k < (isSuper ? 16 : 14); k++)
        burst.push({ coin: k % 5 < 3, vx: (k % 2 ? 1 : -1) * (0.5 + 2.4 * ((k * 0.618) % 1)), h: rnd(0.6, 1), spin: rnd(7, 13) * (k % 2 ? 1 : -1),
                     col: BCOL[k % BCOL.length], r: rnd(0.1, 0.14), dl: k * 10, rot: rnd(0, TAU) });
      // super: coins tossed out during the loop → three neat stacks on the table; a trail of hearts
      var scat = [], trail = [];
      if (isSuper) {
        for (k = 0; k < 15; k++)
          scat.push({ t0: ms(lerp(T.scatter[0], T.scatter[1], k / 14)), fd: 560, st: [0, 2, 1][k % 3], lvl: Math.floor(k / 3),
                      spins: 2 + (k % 2) * 0.5, x0: 0, y0: 0, ok: false });
        for (k = 0; k < 16; k++)
          trail.push({ t0: lerp(ms(T.fly[0]) + 80, ms(T.fly[1]) - 120, k / 15), dx: rnd(-0.35, 0.35), dy: rnd(-0.25, 0.25),
                       col: k % 3, r: rnd(0.11, 0.17), sp: rnd(-1.2, 1.2), x: 0, y: 0, ok: false });
      }
      // ambient dust motes drifting in the lamp light
      var motes = [];
      for (k = 0; k < 14; k++) motes.push({ fx: rnd(-1, 1), fy: rnd(0, 1), ph: rnd(0, TAU), sp: rnd(0.5, 1.2), r: rnd(0.6, 1.2) });

      function layout() {
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        var top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        var land = W > H;
        var SPAN = isSuper ? 3.85 : 3.35, BELOW = 0.72;
        var half = isSuper ? (land ? 2.6 : 2.38) : (land ? 2.35 : 1.75);       // table half-width (units)
        s = Math.min(H * 0.17, (H * 0.975 - top) / (SPAN + BELOW), W / (2 * half + 0.35));
        var extra = Math.max(0, H * 0.975 - top - (SPAN + BELOW) * s);
        Lx.top = top; Lx.land = land; Lx.half = half; Lx.cx = W / 2; Lx.bOk = false;
        Lx.ty = top + SPAN * s + extra * 0.5;                  // the table top, where the hooves stand
        Lx.px = W / 2 - 0.08 * s; Lx.py = Lx.ty - FOOT * s;    // body centre at rest
        var room = (Lx.py - top) / s;                          // body centre → clear line (units)
        Lx.hop = Math.max(0.25, Math.min(0.5, room - 1.25 - 0.12));
        Lx.R = Math.max(0.4, Math.min(0.72, (room - 0.95 - 0.12 - 0.45) / 2));
        Lx.H0 = Math.max(0.2, Math.min(0.5, room - 0.95 - 0.12 - 2 * Lx.R));
        Lx.sx0 = Lx.px + SLOT[0] * s; Lx.sy0 = Lx.py + SLOT[1] * s;
        Lx.apex = Math.max(top + BIG_R * s + 10, Lx.sy0 - 1.35 * s);
        Lx.burstH = Math.max(0.3, (Lx.sy0 - top) / s - Lx.hop - 0.35);
        // the arched window behind her
        var ww = Math.min(2.9 * s, W * 0.6);
        Lx.ww = ww; Lx.wx = Lx.cx - ww / 2;
        Lx.wyB = Lx.ty - 0.92 * s;
        Lx.wyT = Math.max(top + 0.36 * s, Lx.ty - 3.45 * s);
        Lx.arch = Math.min(ww * 0.24, (Lx.wyB - Lx.wyT) * 0.32);
        Lx.rodY = Lx.wyT - 0.13 * s;
        Lx.mr = Math.min(0.2 * s, ww * 0.08);
        Lx.mx = Lx.wx + ww * 0.76; Lx.my = Lx.wyT + Lx.arch * 0.55 + Lx.mr * 1.25;
        Lx.lampX = land ? Lx.cx + (half - 0.45) * s : -1;
        Lx.stk = [[-2.12, -0.05], [-1.6, 0.09], [1.66, 0.06]].map(function (p) { return { x: Lx.px + p[0] * s, y: Lx.ty + p[1] * s }; });
        Lx.srx = 0.24 * s; Lx.sry = 0.088 * s; Lx.sth = 0.085 * s;
        // fairy lights: three swags along the curtain rod
        Lx.bulbs = []; Lx.swags = [];
        var x0 = Lx.wx - 0.42 * s, x1 = Lx.wx + ww + 0.42 * s, nS = 3, sag = 0.17 * s;
        for (var i = 0; i < nS; i++) {
          var a = lerp(x0, x1, i / nS), b2 = lerp(x0, x1, (i + 1) / nS);
          Lx.swags.push([a, b2]);
          for (var j = 1; j <= 5; j++) {
            var u = j / 6;
            Lx.bulbs.push({ x: lerp(a, b2, u), y: Lx.rodY + 0.04 * s + sag * 4 * u * (1 - u), col: BCOL[(i * 5 + j) % BCOL.length],
                            ph: (i * 5 + j) * 1.7, rate: 0.8 + ((i * 5 + j) % 3) * 0.35 });
          }
        }
        Lx.sag = sag;
        // twinkling stars in the window
        Lx.tw = [];
        for (i = 0; i < 5; i++)
          Lx.tw.push({ x: Lx.wx + ww * [0.16, 0.34, 0.56, 0.24, 0.9][i], y: Lx.wyT + (Lx.wyB - Lx.wyT) * [0.32, 0.18, 0.3, 0.5, 0.52][i], ph: i * 1.9 });
      }

      function buildLayers() {
        back.width = cv.width; back.height = cv.height;
        var b = back.getContext('2d'), i, j, x, y;
        b.setTransform(DPR, 0, 0, DPR, 0, 0);
        b.lineJoin = 'round'; b.lineCap = 'round';
        seed = 5;
        var cx = Lx.cx, ty = Lx.ty, top = Lx.top;

        // 1. warm room glow + faint striped wallpaper, fading out well below the text
        var wall = document.createElement('canvas'); wall.width = back.width; wall.height = back.height;
        var w = wall.getContext('2d'); w.setTransform(DPR, 0, 0, DPR, 0, 0);
        w.save(); w.translate(cx, ty - 1.3 * s); w.scale(Math.max(W * 0.62, 3.8 * s), 2.8 * s);
        var rg = w.createRadialGradient(0, 0, 0, 0, 0, 1);
        rg.addColorStop(0, 'rgba(255,186,150,.26)'); rg.addColorStop(0.45, hexA(mixHex('#FF9CC8', primary, 0.35), 0.13)); rg.addColorStop(1, hexA(primary, 0));
        w.fillStyle = rg; w.fillRect(-2, -2, 4, 4); w.restore();
        var sw = 0.44 * s, col = 0;
        for (x = cx - Math.ceil(W / sw) * sw; x < W + sw; x += sw, col++) {
          w.fillStyle = 'rgba(255,222,236,.06)'; w.fillRect(x - sw * 0.12, top, sw * 0.24, ty - top);
          w.fillStyle = 'rgba(255,210,230,.09)';
          for (y = top + sw * (col % 2 ? 0.55 : 0); y < ty; y += sw * 1.1) { heartPath(w, x + sw / 2, y, 0.045 * s); w.fill(); }
        }
        w.globalCompositeOperation = 'destination-in';
        w.save(); w.translate(cx, ty - 1.25 * s); w.scale(Math.max(W * 0.55, 3.4 * s), 2.5 * s);
        var mk = w.createRadialGradient(0, 0, 0, 0, 0, 1);
        mk.addColorStop(0, 'rgba(0,0,0,1)'); mk.addColorStop(0.6, 'rgba(0,0,0,.75)'); mk.addColorStop(1, 'rgba(0,0,0,0)');
        w.fillStyle = mk; w.fillRect(-10, -10, 20, 20); w.restore();
        w.globalCompositeOperation = 'destination-out';
        var fg = w.createLinearGradient(0, top - 0.1 * s, 0, top + 0.5 * s);
        fg.addColorStop(0, 'rgba(0,0,0,1)'); fg.addColorStop(1, 'rgba(0,0,0,0)');
        w.fillStyle = fg; w.fillRect(0, 0, W, top + 0.5 * s);
        w.globalCompositeOperation = 'source-over';
        b.drawImage(wall, 0, 0, W, H);
        wall.width = wall.height = 0;

        // 2. the arched window: night sky, moon, a sleepy town, frame, sill
        var wx = Lx.wx, ww = Lx.ww, wyT = Lx.wyT, wyB = Lx.wyB, ar = Lx.arch, fw = Math.max(4, 0.085 * s);
        function winPath(c, ins) {
          var x0 = wx + ins, x1 = wx + ww - ins, yA = wyT + ar;
          c.moveTo(x0, wyB - ins * 0.4);
          c.ellipse((x0 + x1) / 2, yA, (x1 - x0) / 2, Math.max(1, ar - ins), 0, Math.PI, TAU);
          c.lineTo(x1, wyB - ins * 0.4); c.closePath();
        }
        b.save(); b.beginPath(); winPath(b, fw); b.clip();
        var sk = b.createLinearGradient(0, wyT, 0, wyB);
        sk.addColorStop(0, mixHex('#0D0B2C', primary, 0.14)); sk.addColorStop(0.6, mixHex('#212863', glow, 0.14)); sk.addColorStop(1, mixHex('#3E3E80', primary, 0.22));
        b.fillStyle = sk; b.fillRect(wx, wyT, ww, wyB - wyT);
        for (i = 0; i < 50; i++) {
          b.fillStyle = 'rgba(255,255,255,' + sr(0.25, 0.85).toFixed(2) + ')';
          b.beginPath(); b.arc(wx + sr(0, ww), wyT + sr(0, (wyB - wyT) * 0.72), sr(0.5, 1.3) * Math.max(0.8, unit * 1.3), 0, TAU); b.fill();
        }
        var mx = Lx.mx, my = Lx.my, mr = Lx.mr;
        var mh = b.createRadialGradient(mx, my, mr * 0.8, mx, my, mr * 3.4);
        mh.addColorStop(0, 'rgba(255,244,214,.35)'); mh.addColorStop(1, 'rgba(255,244,214,0)');
        b.fillStyle = mh; b.fillRect(mx - mr * 3.4, my - mr * 3.4, mr * 6.8, mr * 6.8);
        var md = b.createRadialGradient(mx - mr * 0.3, my - mr * 0.3, mr * 0.1, mx, my, mr);
        md.addColorStop(0, '#FFFCEC'); md.addColorStop(0.7, '#FFF0C6'); md.addColorStop(1, '#F1D394');
        b.fillStyle = md; b.beginPath(); b.arc(mx, my, mr, 0, TAU); b.fill();
        b.fillStyle = 'rgba(222,186,128,.38)';
        [[0.32, -0.18, 0.22], [-0.25, 0.3, 0.16], [-0.36, -0.3, 0.11], [0.26, 0.4, 0.09]].forEach(function (q) {
          b.beginPath(); b.arc(mx + q[0] * mr, my + q[1] * mr, q[2] * mr, 0, TAU); b.fill();
        });
        // distant hill + rooftops with warm little windows
        var hz = wyB - (wyB - wyT) * 0.2;
        b.fillStyle = mixHex('#1D1A4A', primary, 0.12);
        b.beginPath(); b.moveTo(wx, wyB); b.lineTo(wx, hz);
        b.quadraticCurveTo(wx + ww * 0.3, hz - 0.22 * s, wx + ww * 0.6, hz - 0.05 * s);
        b.quadraticCurveTo(wx + ww * 0.85, hz + 0.06 * s, wx + ww, hz - 0.1 * s); b.lineTo(wx + ww, wyB); b.closePath(); b.fill();
        var houseCol = mixHex('#130F34', primary, 0.08);
        x = wx - 0.05 * s;
        while (x < wx + ww) {
          var hw = sr(0.22, 0.38) * s, hh = sr(0.16, 0.36) * s, base = wyB + 2, rf = hw * sr(0.38, 0.55);
          b.fillStyle = houseCol;
          b.beginPath(); b.moveTo(x, base); b.lineTo(x, base - hh); b.lineTo(x + hw / 2, base - hh - rf); b.lineTo(x + hw, base - hh); b.lineTo(x + hw, base); b.closePath(); b.fill();
          if (srnd() > 0.35) {   // chimney
            b.fillRect(x + hw * 0.68, base - hh - rf * 0.75, hw * 0.12, rf * 0.6);
          }
          for (j = 0; j < 2; j++) {
            if (srnd() < 0.55) {
              var wxx = x + hw * (0.22 + j * 0.38), wyy = base - hh * sr(0.45, 0.75), ws = 0.055 * s;
              b.fillStyle = 'rgba(255,214,140,.85)'; b.fillRect(wxx, wyy, ws, ws * 1.2);
              b.fillStyle = 'rgba(255,200,120,.18)'; b.beginPath(); b.arc(wxx + ws / 2, wyy + ws * 0.6, ws * 1.6, 0, TAU); b.fill();
            }
          }
          x += hw + sr(0.0, 0.06) * s;
        }
        // glass reflections
        b.fillStyle = 'rgba(255,255,255,.05)';
        b.beginPath(); b.moveTo(wx + ww * 0.1, wyB); b.lineTo(wx + ww * 0.32, wyB); b.lineTo(wx + ww * 0.72, wyT); b.lineTo(wx + ww * 0.5, wyT); b.closePath(); b.fill();
        b.beginPath(); b.moveTo(wx + ww * 0.42, wyB); b.lineTo(wx + ww * 0.48, wyB); b.lineTo(wx + ww * 0.88, wyT); b.lineTo(wx + ww * 0.82, wyT); b.closePath(); b.fill();
        b.restore();
        // mullions (inside the frame)
        var frameCol = b.createLinearGradient(0, wyT, 0, wyB);
        frameCol.addColorStop(0, '#FBEFE3'); frameCol.addColorStop(1, '#E3C6B1');
        b.save(); b.beginPath(); winPath(b, fw * 0.5); b.clip();
        var mw = fw * 0.62, hbY = wyT + ar + (wyB - wyT - ar) * 0.36;
        b.fillStyle = 'rgba(30,10,30,.35)'; b.fillRect(cx - mw / 2 + 2, wyT, mw, wyB - wyT); b.fillRect(wx, hbY - mw / 2 + 2, ww, mw);
        b.fillStyle = frameCol; b.fillRect(cx - mw / 2, wyT, mw, wyB - wyT); b.fillRect(wx, hbY - mw / 2, ww, mw);
        b.restore();
        // frame ring
        b.beginPath(); winPath(b, 0); winPath(b, fw);
        b.fillStyle = frameCol; b.fill('evenodd');
        b.strokeStyle = 'rgba(96,52,62,.75)'; b.lineWidth = 1.1 * unit + 0.5; b.stroke();
        b.strokeStyle = 'rgba(255,255,255,.5)'; b.lineWidth = 1;
        b.beginPath(); b.moveTo(wx + fw * 0.35, wyB - fw); b.lineTo(wx + fw * 0.35, wyT + ar); b.stroke();
        // sill
        var slx = wx - 0.17 * s, slw = ww + 0.34 * s, sly = wyB - 0.03 * s, slh = 0.13 * s;
        b.fillStyle = 'rgba(20,5,20,.3)'; b.fillRect(slx + 4, sly + slh, slw - 8, 0.08 * s);
        var sg = b.createLinearGradient(0, sly, 0, sly + slh);
        sg.addColorStop(0, '#FFF6EC'); sg.addColorStop(0.35, '#F1DCCB'); sg.addColorStop(1, '#C9A690');
        b.fillStyle = sg; b.beginPath();
        b.moveTo(slx + 4, sly); b.lineTo(slx + slw - 4, sly); b.quadraticCurveTo(slx + slw, sly, slx + slw, sly + 4);
        b.lineTo(slx + slw, sly + slh - 3); b.quadraticCurveTo(slx + slw, sly + slh, slx + slw - 3, sly + slh);
        b.lineTo(slx + 3, sly + slh); b.quadraticCurveTo(slx, sly + slh, slx, sly + slh - 3); b.lineTo(slx, sly + 4); b.quadraticCurveTo(slx, sly, slx + 4, sly);
        b.closePath(); b.fill(); b.strokeStyle = 'rgba(96,52,62,.7)'; b.lineWidth = 1.1 * unit + 0.5; b.stroke();

        // 3. curtains on a brass rod, tied back with gold cords
        var rodY = Lx.rodY, cBase = mixHex('#FF9CC9', primary, 0.4);
        var cLt = mixHex(cBase, '#FFFFFF', 0.42), cMd = cBase, cDk = mixHex(cBase, '#2A0A22', 0.42);
        var tieY = wyT + (wyB - wyT) * 0.56, botY = ty + 0.2 * s;
        [-1, 1].forEach(function (sd) {
          var e = sd < 0 ? wx : wx + ww;
          var out = e + sd * 0.5 * s, inn = e - sd * 0.34 * s;
          var tOut = e + sd * 0.33 * s, tIn = e - sd * 0.03 * s, bOut = e + sd * 0.64 * s, bIn = e - sd * 0.15 * s;
          b.beginPath(); b.moveTo(out, rodY); b.lineTo(inn, rodY);
          b.bezierCurveTo(inn, rodY + (tieY - rodY) * 0.5, tIn - sd * 0.03 * s, tieY - (tieY - rodY) * 0.22, tIn, tieY);
          b.quadraticCurveTo(tIn - sd * 0.03 * s, tieY + (botY - tieY) * 0.5, bIn, botY);
          b.lineTo(bOut, botY);
          b.quadraticCurveTo(tOut + sd * 0.05 * s, tieY + (botY - tieY) * 0.35, tOut, tieY);
          b.quadraticCurveTo(out + sd * 0.03 * s, (rodY + tieY) / 2, out, rodY);
          b.closePath();
          var g = b.createLinearGradient(out, 0, inn, 0);
          g.addColorStop(0, cDk); g.addColorStop(0.14, cMd); g.addColorStop(0.26, cDk); g.addColorStop(0.42, cLt);
          g.addColorStop(0.56, cMd); g.addColorStop(0.68, cDk); g.addColorStop(0.84, cLt); g.addColorStop(1, cMd);
          b.fillStyle = g; b.fill();
          b.save(); b.clip();
          var vg = b.createLinearGradient(0, rodY, 0, botY);
          vg.addColorStop(0, 'rgba(40,0,30,.25)'); vg.addColorStop(0.12, 'rgba(40,0,30,0)'); vg.addColorStop(0.6, 'rgba(40,0,30,0)'); vg.addColorStop(1, 'rgba(25,0,20,.55)');
          b.fillStyle = vg; b.fillRect(Math.min(out, bOut) - 5, rodY, Math.abs(bOut - inn) + 0.4 * s, botY - rodY);
          // a soft glow on the folds facing the lamp/moon
          b.fillStyle = 'rgba(255,230,240,.08)'; b.fillRect(Math.min(tIn, inn) - 0.05 * s, rodY, 0.12 * s, botY - rodY);
          b.restore();
          b.strokeStyle = hexA(cDk, 0.9); b.lineWidth = 1.2 * unit + 0.5; b.stroke();
          // ruffled lace along the inner edge, above the tie
          b.fillStyle = 'rgba(255,246,250,.85)';
          for (j = 0; j < 7; j++) {
            var lu = (j + 0.5) / 7, lxx = lerp(inn, tIn, Math.pow(lu, 1.6)), lyy = lerp(rodY + 0.04 * s, tieY - 0.08 * s, lu);
            b.beginPath(); b.arc(lxx - sd * 0.01 * s, lyy, 0.035 * s, 0, TAU); b.fill();
          }
          // gold tie-back cord with a tassel
          var tx0 = Math.min(tOut, tIn) - 0.03 * s, tx1 = Math.max(tOut, tIn) + 0.03 * s;
          b.strokeStyle = '#B0731E'; b.lineWidth = 0.065 * s;
          b.beginPath(); b.moveTo(tx0, tieY - 0.01 * s); b.quadraticCurveTo((tx0 + tx1) / 2, tieY + 0.07 * s, tx1, tieY - 0.01 * s); b.stroke();
          b.strokeStyle = '#F6C766'; b.lineWidth = 0.035 * s; b.stroke();
          var tsx = (tOut + tIn) / 2 + sd * 0.12 * s, tsy = tieY + 0.04 * s;
          b.fillStyle = '#E7A93A'; b.beginPath(); b.arc(tsx, tsy, 0.045 * s, 0, TAU); b.fill();
          b.beginPath(); b.moveTo(tsx - 0.035 * s, tsy + 0.03 * s); b.lineTo(tsx + 0.035 * s, tsy + 0.03 * s); b.lineTo(tsx + 0.05 * s, tsy + 0.2 * s); b.lineTo(tsx - 0.05 * s, tsy + 0.2 * s); b.closePath(); b.fill();
          b.strokeStyle = 'rgba(120,70,10,.6)'; b.lineWidth = 1;
          for (j = -2; j <= 2; j++) { b.beginPath(); b.moveTo(tsx + j * 0.012 * s, tsy + 0.06 * s); b.lineTo(tsx + j * 0.018 * s, tsy + 0.19 * s); b.stroke(); }
        });
        // brass rod, rings and finials
        var r0 = wx - 0.62 * s, r1 = wx + ww + 0.62 * s, rw = Math.max(3, 0.05 * s);
        var rgd = b.createLinearGradient(0, rodY - rw, 0, rodY + rw);
        rgd.addColorStop(0, '#FFE6A0'); rgd.addColorStop(0.5, '#D89B35'); rgd.addColorStop(1, '#8E5A14');
        b.fillStyle = rgd; b.fillRect(r0, rodY - rw / 2, r1 - r0, rw);
        [r0, r1].forEach(function (fx) {
          var fb = b.createRadialGradient(fx - rw * 0.4, rodY - rw * 0.4, 1, fx, rodY, rw * 1.4);
          fb.addColorStop(0, '#FFF1C4'); fb.addColorStop(0.5, '#E3A541'); fb.addColorStop(1, '#94600F');
          b.fillStyle = fb; b.beginPath(); b.arc(fx, rodY, rw * 1.35, 0, TAU); b.fill();
        });
        b.strokeStyle = '#C28A2C'; b.lineWidth = Math.max(1.2, 0.018 * s);
        [-1, 1].forEach(function (sd) {
          var e = sd < 0 ? wx : wx + ww;
          for (j = 0; j < 5; j++) { var rx = lerp(e + sd * 0.46 * s, e - sd * 0.3 * s, j / 4); b.beginPath(); b.arc(rx, rodY, rw * 0.9, 0, TAU); b.stroke(); }
        });
        // fairy-light wire
        b.strokeStyle = 'rgba(70,90,60,.85)'; b.lineWidth = Math.max(1, 1.2 * unit);
        Lx.swags.forEach(function (sv) {
          b.beginPath(); b.moveTo(sv[0], rodY + 0.02 * s);
          b.quadraticCurveTo((sv[0] + sv[1]) / 2, rodY + 0.04 * s + Lx.sag * 2, sv[1], rodY + 0.02 * s); b.stroke();
        });

        // 4. the round wooden table (legs, rim, top), lamp light pool, lace doily, the lamp
        var half = Lx.half * s, tcy = ty + 0.1 * s, tr = 0.34 * s, thk = 0.13 * s;
        [-1, 1].forEach(function (sd) {
          var lx0 = cx + sd * half * 0.6, lw0 = 0.17 * s;
          var lg = b.createLinearGradient(lx0 - lw0, 0, lx0 + lw0, 0);
          lg.addColorStop(0, '#5B2E16'); lg.addColorStop(0.45, '#A0603A'); lg.addColorStop(1, '#4C2410');
          b.fillStyle = lg; b.beginPath();
          b.moveTo(lx0 - lw0 / 2, tcy + 0.2 * s);
          b.bezierCurveTo(lx0 - lw0 * 0.5 + sd * 0.1 * s, tcy + 0.6 * s, lx0 - lw0 * 0.3 + sd * 0.16 * s, tcy + 1.0 * s, lx0 - lw0 * 0.25 + sd * 0.12 * s, H + 10);
          b.lineTo(lx0 + lw0 * 0.25 + sd * 0.12 * s, H + 10);
          b.bezierCurveTo(lx0 + lw0 * 0.3 + sd * 0.16 * s, tcy + 1.0 * s, lx0 + lw0 * 0.5 + sd * 0.1 * s, tcy + 0.6 * s, lx0 + lw0 / 2, tcy + 0.2 * s);
          b.closePath(); b.fill();
        });
        var eg = b.createLinearGradient(cx - half, 0, cx + half, 0);
        eg.addColorStop(0, '#5E2F15'); eg.addColorStop(0.35, '#9A5A31'); eg.addColorStop(0.55, '#A9683C'); eg.addColorStop(1, '#5A2C13');
        b.fillStyle = eg; b.beginPath();
        b.moveTo(cx - half, tcy); b.ellipse(cx, tcy + thk, half, tr, 0, Math.PI, 0, true); b.lineTo(cx + half, tcy); b.closePath();
        b.fill(); b.strokeStyle = '#3E1D0B'; b.lineWidth = 1.2 * unit + 0.6; b.stroke();
        b.strokeStyle = 'rgba(255,210,160,.18)'; b.lineWidth = 1;
        b.beginPath(); b.ellipse(cx, tcy + thk * 0.55, half * 0.995, tr, 0, Math.PI * 0.08, Math.PI * 0.92); b.stroke();
        var tg = b.createRadialGradient(cx - half * 0.25, tcy - tr * 0.5, 2, cx, tcy, half * 1.05);
        tg.addColorStop(0, '#E7AC78'); tg.addColorStop(0.55, '#C3814C'); tg.addColorStop(1, '#93552C');
        b.fillStyle = tg; b.beginPath(); b.ellipse(cx, tcy, half, tr, 0, 0, TAU); b.fill();
        b.save(); b.clip();
        b.strokeStyle = 'rgba(110,55,22,.16)'; b.lineWidth = 1;
        for (i = 1; i < 7; i++) { b.beginPath(); b.ellipse(cx + sr(-0.1, 0.1) * s, tcy + sr(-0.02, 0.02) * s, half * i / 7, tr * i / 7, 0, 0, TAU); b.stroke(); }
        if (Lx.lampX > 0) {     // warm pool of lamp light on the table top
          b.save(); b.translate(Lx.lampX, ty); b.scale(1.4 * s, 0.45 * s);
          var lp = b.createRadialGradient(0, 0, 0, 0, 0, 1);
          lp.addColorStop(0, 'rgba(255,226,160,.5)'); lp.addColorStop(1, 'rgba(255,226,160,0)');
          b.fillStyle = lp; b.fillRect(-1, -1, 2, 2); b.restore();
        }
        b.restore();
        b.strokeStyle = 'rgba(255,225,185,.55)'; b.lineWidth = 1.4 * unit + 0.4;
        b.beginPath(); b.ellipse(cx, tcy, half - 1, tr - 1, 0, Math.PI * 1.05, Math.PI * 1.95); b.stroke();
        b.strokeStyle = '#3E1D0B'; b.lineWidth = 1.1 * unit + 0.5; b.beginPath(); b.ellipse(cx, tcy, half, tr, 0, 0, TAU); b.stroke();
        // lace doily under the piggy
        var dx = Lx.px + 0.04 * s, dy = ty + 0.07 * s, drx = 1.32 * s, dry = 0.29 * s;
        b.save(); b.translate(dx, dy); b.scale(1, dry / drx);
        b.fillStyle = 'rgba(40,10,20,.18)'; b.beginPath(); b.arc(0, drx * 0.08, drx * 1.02, 0, TAU); b.fill();
        b.beginPath(); b.arc(0, 0, drx * 0.9, 0, TAU);
        for (i = 0; i < 30; i++) { var da = i / 30 * TAU; b.moveTo(Math.cos(da) * drx * 0.9 + drx * 0.085, Math.sin(da) * drx * 0.9); b.arc(Math.cos(da) * drx * 0.9, Math.sin(da) * drx * 0.9, drx * 0.085, 0, TAU); }
        b.fillStyle = '#FFF7FA'; b.fill();
        b.fillStyle = 'rgba(176,112,90,.55)';
        for (i = 0; i < 30; i++) { var hA = (i + 0.5) / 30 * TAU; b.beginPath(); b.arc(Math.cos(hA) * drx * 0.86, Math.sin(hA) * drx * 0.86, drx * 0.026, 0, TAU); b.fill(); }
        for (i = 0; i < 20; i++) { var hB = i / 20 * TAU; b.beginPath(); b.ellipse(Math.cos(hB) * drx * 0.66, Math.sin(hB) * drx * 0.66, drx * 0.05, drx * 0.018, hB, 0, TAU); b.fill(); }
        b.strokeStyle = 'rgba(176,112,90,.4)'; b.lineWidth = 1.2;
        b.beginPath(); b.arc(0, 0, drx * 0.76, 0, TAU); b.stroke(); b.beginPath(); b.arc(0, 0, drx * 0.55, 0, TAU); b.stroke();
        b.restore();
        if (Lx.lampX > 0) drawLamp(b, Lx.lampX, ty - 0.03 * s, s);

        // 5. the table legs sink softly into the dark
        var bf = b.createLinearGradient(0, ty + 0.4 * s, 0, H);
        bf.addColorStop(0, 'rgba(8,3,12,0)'); bf.addColorStop(1, 'rgba(8,3,12,.8)');
        b.fillStyle = bf; b.fillRect(0, ty + 0.4 * s, W, H - ty);
      }
      // a little table lamp: ceramic base, brass stem, pleated shade with a scalloped fringe
      function drawLamp(b, x, y, u) {
        b.save();
        b.fillStyle = 'rgba(40,10,20,.3)'; b.beginPath(); b.ellipse(x, y + 0.02 * u, 0.24 * u, 0.06 * u, 0, 0, TAU); b.fill();
        var vb = b.createRadialGradient(x - 0.08 * u, y - 0.26 * u, 0.02 * u, x, y - 0.18 * u, 0.24 * u);
        vb.addColorStop(0, '#FFF6F2'); vb.addColorStop(0.6, mixHex('#FFD6E6', primary, 0.18)); vb.addColorStop(1, mixHex('#E79DBE', primary, 0.25));
        b.fillStyle = vb; b.beginPath();
        b.moveTo(x - 0.1 * u, y); b.bezierCurveTo(x - 0.3 * u, y - 0.04 * u, x - 0.26 * u, y - 0.32 * u, x - 0.05 * u, y - 0.36 * u);
        b.lineTo(x + 0.05 * u, y - 0.36 * u); b.bezierCurveTo(x + 0.26 * u, y - 0.32 * u, x + 0.3 * u, y - 0.04 * u, x + 0.1 * u, y); b.closePath();
        b.fill(); b.strokeStyle = '#7A3A50'; b.lineWidth = 0.022 * u; b.stroke();
        b.fillStyle = 'rgba(255,255,255,.6)'; b.beginPath(); b.ellipse(x - 0.11 * u, y - 0.22 * u, 0.035 * u, 0.07 * u, 0.3, 0, TAU); b.fill();
        b.fillStyle = mixHex(accent, '#FFFFFF', 0.3);
        heartPath(b, x + 0.04 * u, y - 0.17 * u, 0.06 * u); b.fill();
        var st2 = b.createLinearGradient(x - 0.03 * u, 0, x + 0.03 * u, 0);
        st2.addColorStop(0, '#9A6418'); st2.addColorStop(0.5, '#FFE19A'); st2.addColorStop(1, '#9A6418');
        b.fillStyle = st2; b.fillRect(x - 0.022 * u, y - 0.72 * u, 0.044 * u, 0.37 * u);
        // the shade, lit from inside
        var sT = y - 1.14 * u, sB = y - 0.68 * u, wT = 0.2 * u, wB = 0.37 * u;
        var sh = b.createLinearGradient(x - wB, 0, x + wB, 0);
        sh.addColorStop(0, '#F3B77C'); sh.addColorStop(0.35, '#FFF1C8'); sh.addColorStop(0.6, '#FFE7B0'); sh.addColorStop(1, '#E9A465');
        b.fillStyle = sh; b.beginPath();
        b.moveTo(x - wT, sT); b.lineTo(x + wT, sT); b.lineTo(x + wB, sB); b.quadraticCurveTo(x, sB + 0.07 * u, x - wB, sB); b.closePath();
        b.fill();
        b.save(); b.clip();
        b.strokeStyle = 'rgba(170,100,40,.22)'; b.lineWidth = 0.012 * u;
        for (var i = -5; i <= 5; i++) { b.beginPath(); b.moveTo(x + i / 5.5 * wT, sT); b.lineTo(x + i / 5.5 * wB, sB + 0.05 * u); b.stroke(); }
        b.restore();
        b.strokeStyle = '#8A5230'; b.lineWidth = 0.022 * u; b.stroke();
        // scalloped fringe + top trim in the palette colour
        b.fillStyle = mixHex('#FF9CC9', primary, 0.45);
        for (i = 0; i < 9; i++) {
          var fu = (i + 0.5) / 9, fx = x - wB + fu * 2 * wB, fy = sB + 0.07 * u * 4 * fu * (1 - fu) * 0.5 + 0.005 * u;
          b.beginPath(); b.arc(fx, fy, wB / 9, 0, Math.PI); b.fill();
        }
        b.fillRect(x - wT, sT - 0.025 * u, wT * 2, 0.04 * u);
        b.restore();
        Lx.lampGX = x; Lx.lampGY = (sT + sB) / 2 + 0.05 * u;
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
        coinSpr = mkCoin(COIN_R * s, false); bigSpr = mkCoin(BIG_R * s, true);
        stackSpr = mkStack(Lx.srx, Lx.sry, Lx.sth);
        for (var i = 0; i < scat.length; i++) scat[i].ok = false;
        for (i = 0; i < trail.length; i++) trail[i].ok = false;
      }

      // ─── sprites (off-DOM) ───
      function mkGlow(c0, c1, c2, c3) {
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, c0); gr.addColorStop(0.2, c1); gr.addColorStop(0.5, c2); gr.addColorStop(1, c3);
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
      }
      var gold = mkGlow('rgba(255,255,230,1)', 'rgba(255,226,140,.8)', 'rgba(255,196,90,.22)', 'rgba(255,196,90,0)');
      var warm = mkGlow('rgba(255,244,210,.9)', 'rgba(255,214,150,.5)', 'rgba(255,180,120,.14)', 'rgba(255,180,120,0)');
      var soft = mkGlow('rgba(255,255,255,1)', 'rgba(255,255,255,.5)', 'rgba(255,255,255,.12)', 'rgba(255,255,255,0)');
      var aura = mkGlow('rgba(255,170,215,.9)', 'rgba(255,150,205,.55)', 'rgba(255,120,190,.16)', 'rgba(255,120,190,0)');
      // a gold coin face with an embossed star (big: a dotted ring and a larger star)
      function mkCoin(rpx, big) {
        var kk = 1.08, half = Math.max(8, Math.ceil(rpx * kk * DPR)), c = document.createElement('canvas');
        c.width = c.height = half * 2;
        var g = c.getContext('2d'), r = half / kk, i;
        g.translate(half, half);
        var gr = g.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.05, 0, 0, r);
        gr.addColorStop(0, '#FFF8D2'); gr.addColorStop(0.4, '#FFD84F'); gr.addColorStop(0.82, '#F3AA22'); gr.addColorStop(1, '#D08414');
        g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r * 0.97, 0, TAU); g.fill();
        g.lineWidth = r * 0.07; g.strokeStyle = '#9C5906'; g.stroke();
        g.beginPath(); g.arc(0, 0, r * 0.79, 0, TAU); g.lineWidth = r * 0.055; g.strokeStyle = 'rgba(170,98,10,.55)'; g.stroke();
        g.beginPath(); g.arc(0, 0, r * 0.86, Math.PI * 0.95, Math.PI * 1.6); g.lineWidth = r * 0.05; g.strokeStyle = 'rgba(255,250,215,.8)'; g.stroke();
        if (big) {
          g.fillStyle = 'rgba(255,248,205,.95)';
          for (i = 0; i < 20; i++) { var a = i / 20 * TAU; g.beginPath(); g.arc(Math.cos(a) * r * 0.885, Math.sin(a) * r * 0.885, r * 0.028, 0, TAU); g.fill(); }
        }
        var sr0 = r * (big ? 0.62 : 0.52);
        starPath(g, r * 0.035, r * 0.05, sr0, 0, 0.48, 0.2); g.fillStyle = 'rgba(150,80,5,.45)'; g.fill();
        starPath(g, 0, 0, sr0, 0, 0.48, 0.2);
        var sg = g.createLinearGradient(-sr0, -sr0, sr0, sr0);
        sg.addColorStop(0, '#FFF7C0'); sg.addColorStop(0.55, '#FFD23C'); sg.addColorStop(1, '#E39013');
        g.fillStyle = sg; g.fill(); g.lineWidth = r * 0.045; g.strokeStyle = '#B06A0A'; g.stroke();
        g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(-sr0 * 0.18, -sr0 * 0.35, sr0 * 0.16, sr0 * 0.08, -0.5, 0, TAU); g.fill();
        g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(-r * 0.5, -r * 0.5, r * 0.19, r * 0.08, -0.78, 0, TAU); g.fill();
        return { cv: c, k: kk };
      }
      // a coin lying flat (for the stacks): top ellipse with the star + reeded edge
      function mkStack(rx, ry, th) {
        var c = document.createElement('canvas'), m = 3;
        c.width = Math.ceil((rx * 2 + m * 2) * DPR); c.height = Math.ceil((ry * 2 + th + m * 2) * DPR);
        var g = c.getContext('2d'), i;
        g.scale(DPR, DPR); g.translate(rx + m, ry + m);
        var sg = g.createLinearGradient(-rx, 0, rx, 0);
        sg.addColorStop(0, '#A9640C'); sg.addColorStop(0.35, '#F4BE44'); sg.addColorStop(0.5, '#FFE08A'); sg.addColorStop(0.75, '#E3A02A'); sg.addColorStop(1, '#9C5A08');
        g.fillStyle = sg; g.beginPath();
        g.moveTo(-rx, 0); g.ellipse(0, th, rx, ry, 0, Math.PI, 0, true); g.lineTo(rx, 0); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(120,60,5,.4)'; g.lineWidth = 0.8;
        for (i = 1; i < 16; i++) { var a = Math.PI * i / 16, ex = -Math.cos(a) * rx, ey = Math.sin(a) * ry; g.beginPath(); g.moveTo(ex, ey + 1); g.lineTo(ex, ey + th - 0.5); g.stroke(); }
        g.strokeStyle = '#8E5006'; g.lineWidth = 1; g.beginPath();
        g.moveTo(-rx, 0); g.ellipse(0, th, rx, ry, 0, Math.PI, 0, true); g.lineTo(rx, 0); g.stroke();
        var tg = g.createRadialGradient(-rx * 0.3, -ry * 0.4, 1, 0, 0, rx);
        tg.addColorStop(0, '#FFF6C8'); tg.addColorStop(0.55, '#FFD54C'); tg.addColorStop(1, '#E59A1E');
        g.fillStyle = tg; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, TAU); g.fill();
        g.strokeStyle = '#9C5906'; g.lineWidth = 1; g.stroke();
        g.strokeStyle = 'rgba(170,98,10,.5)'; g.beginPath(); g.ellipse(0, 0, rx * 0.8, ry * 0.8, 0, 0, TAU); g.stroke();
        g.save(); g.scale(1, ry / rx);
        starPath(g, 0, 0, rx * 0.5, 0, 0.48, 0.2); g.fillStyle = '#FFD84A'; g.fill(); g.strokeStyle = '#B06A0A'; g.lineWidth = 1.2; g.stroke();
        g.restore();
        return { cv: c, ox: rx + m, oy: ry + m, w: rx * 2 + m * 2, h: ry * 2 + th + m * 2 };
      }
      fit();
      window.addEventListener('resize', fit);

      // ─── praise + points ───
      var txt = document.createElement('div');
      txt.dir = 'rtl';
      txt.textContent = praise;
      txt.style.cssText =
        'position:absolute;left:50%;top:13%;transform:translate(-50%,-50%) scale(0);opacity:0;' +
        'font-weight:900;white-space:nowrap;text-align:center;will-change:transform,opacity;' +
        'color:' + textCol + ';font-size:' + (isSuper ? 'clamp(34px,8vw,84px)' : 'clamp(28px,5.6vw,58px)') + ';' +
        'text-shadow:0 0 18px ' + hexA(pinkP, 0.95) + ',0 0 46px ' + hexA(accent, 0.55) + ',0 2px 5px rgba(0,0,0,.45)';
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
      function ell(x, y, rx, ry, rot) { ctx.moveTo(x + rx * Math.cos(rot || 0), y + rx * Math.sin(rot || 0)); ctx.ellipse(x, y, rx, ry, rot || 0, 0, TAU); }

      // piggy pose → canvas transform / world points
      function pigXf(o) {
        ctx.translate(o.x, o.y); ctx.rotate(o.rot);
        if (o.ground) { ctx.translate(0, FOOT * o.sc); ctx.scale(o.sx, o.sy); ctx.translate(0, -FOOT * o.sc); }
        else ctx.scale(o.sx, o.sy);
        ctx.scale(o.sc, o.sc);
      }
      var SWP = { x: 0, y: 0 };
      function toWorld(o, lx, ly, out) {
        var x = lx * o.sc * o.sx, y = ly * o.sc;
        if (o.ground) y = FOOT * o.sc + (y - FOOT * o.sc) * o.sy; else y *= o.sy;
        var c = Math.cos(o.rot), sn = Math.sin(o.rot);
        out.x = o.x + x * c - y * sn; out.y = o.y + x * sn + y * c;
        return out;
      }

      // where a flying coin is at time t (cubic arc from off-screen, ending in a vertical drop into the slot)
      var CP = { x: 0, y: 0, q: 0 };
      function coinAt(c, t) {
        var q = (t - (c.land - c.fd)) / c.fd;
        if (q < 0 || q > 1) return false;
        var u = q * (0.6 + 0.4 * q), m = 1 - u;
        var rr = c.r * s;
        var x0 = c.side < 0 ? -rr * 1.5 : W + rr * 1.5, y0 = lerp(Lx.apex + 0.3 * s, Lx.py - 0.9 * s, c.h0);
        var x3 = Lx.sx0, y3 = Lx.sy0 + rr * 2.3;
        var x1 = lerp(x0, x3, 0.45), y1 = Lx.apex, x2 = x3, y2 = Lx.apex;
        CP.x = m * m * m * x0 + 3 * m * m * u * x1 + 3 * m * u * u * x2 + u * u * u * x3;
        CP.y = m * m * m * y0 + 3 * m * m * u * y1 + 3 * m * u * u * y2 + u * u * u * y3;
        CP.q = q;
        return true;
      }
      // a flipping coin (flip about its vertical axis; flat < 1 squashes it toward lying down)
      function drawCoin(spr, x, y, r, flip, tilt, a, flat) {
        var c = Math.cos(flip), sx = Math.abs(c), th = r * 0.17 * Math.sin(flip);
        ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(tilt);
        if (flat < 1) ctx.scale(1, flat);
        if (Math.abs(th) > 0.4) {
          ctx.fillStyle = '#A9650C';
          ctx.beginPath(); ctx.ellipse(th, 0, Math.max(0.5, sx * r), r, 0, 0, TAU); ctx.fill();
          ctx.fillStyle = '#D9961F'; ctx.fillRect(Math.min(0, th), -r, Math.abs(th), 2 * r);
        }
        ctx.scale(Math.max(0.03, sx), 1);
        var R = r * spr.k;
        ctx.drawImage(spr.cv, -R, -R, 2 * R, 2 * R);
        ctx.restore();
        var gl = Math.pow(sx, 40);
        if (gl > 0.05 && a > 0.3) {
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = 'rgba(255,255,245,' + (0.9 * gl * a).toFixed(3) + ')';
          sparkPath(ctx, x - r * 0.42, y - r * 0.48, r * 0.75 * gl); ctx.fill();
          ctx.globalCompositeOperation = 'source-over';
        }
      }
      function drawStackCoin(x, yTop, a) {
        ctx.globalAlpha = a;
        ctx.drawImage(stackSpr.cv, x - stackSpr.ox, yTop - stackSpr.oy, stackSpr.w, stackSpr.h);
        ctx.globalAlpha = 1;
      }

      // ─── the piggy ───
      var C = { light: '', mid: '', deep: '', hoof: '', earIn: '', blush: '' };
      function legShape(L, kick) {
        var x = L[0], fy = L[1], w = L[2], y0 = 0.32, hw = w / 2, hb = w * 0.45;
        ctx.save(); ctx.translate(x, y0); ctx.rotate(kick); ctx.translate(-x, -y0);
        ctx.beginPath();
        ctx.moveTo(x - hw, y0); ctx.lineTo(x - hb, fy - 0.09);
        ctx.quadraticCurveTo(x - hb, fy, x - hb * 0.4, fy); ctx.lineTo(x + hb * 0.4, fy);
        ctx.quadraticCurveTo(x + hb, fy, x + hb, fy - 0.09); ctx.lineTo(x + hw, y0); ctx.closePath();
        ctx.restore();
      }
      function leg(L, kick) {
        var x = L[0], fy = L[1], w = L[2], far = L[3];
        legShape(L, kick);
        var g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
        g.addColorStop(0, far ? C.deep : C.mid); g.addColorStop(0.4, far ? C.mid : C.light); g.addColorStop(1, C.deep);
        ctx.fillStyle = g; ctx.fill();
        ctx.save(); ctx.clip();
        ctx.translate(x, 0.32); ctx.rotate(kick); ctx.translate(-x, -0.32);
        ctx.fillStyle = C.hoof; ctx.fillRect(x - w, fy - 0.1, w * 2, 0.2);
        ctx.strokeStyle = LINE; ctx.lineWidth = 0.02;
        ctx.beginPath(); ctx.moveTo(x - w, fy - 0.1); ctx.lineTo(x + w, fy - 0.1); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + 0.01, fy - 0.075); ctx.lineTo(x + 0.01, fy); ctx.stroke();
        if (far) { ctx.fillStyle = 'rgba(120,20,70,.16)'; ctx.fillRect(x - w, 0, w * 2, 1.2); }
        ctx.restore();
        legShape(L, kick); ctx.strokeStyle = LINE; ctx.lineWidth = LW; ctx.stroke();
      }
      function earShape(len, wid, flop) {
        ctx.beginPath();
        ctx.moveTo(-wid / 2, 0.06);
        ctx.quadraticCurveTo(-wid * 0.52, -len * 0.62, flop * len * 0.32, -len);
        ctx.quadraticCurveTo(wid * 0.62, -len * 0.5, wid / 2, 0.06);
        ctx.closePath();
      }
      function ear(x, y, ang, len, wid, flop, far) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
        earShape(len, wid, flop);
        var g = ctx.createLinearGradient(0, -len, 0, 0);
        g.addColorStop(0, far ? C.mid : C.light); g.addColorStop(1, C.deep);
        ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = LINE; ctx.lineWidth = LW; ctx.stroke();
        ctx.save(); ctx.translate(0.01, 0.0); ctx.scale(0.6, 0.72); earShape(len, wid, flop * 1.15);
        ctx.fillStyle = far ? hexA(C.earIn, 0.75) : C.earIn; ctx.fill(); ctx.restore();
        ctx.restore();
      }
      function tail(wg) {
        ctx.save(); ctx.translate(-1.0, -0.1); ctx.rotate(wg);
        ctx.beginPath(); ctx.moveTo(0.08, 0.0);
        ctx.bezierCurveTo(-0.1, -0.02, -0.22, -0.14, -0.15, -0.24);
        ctx.bezierCurveTo(-0.08, -0.32, 0.03, -0.22, -0.05, -0.15);
        ctx.bezierCurveTo(-0.12, -0.09, -0.24, -0.1, -0.3, -0.2);
        ctx.strokeStyle = LINE; ctx.lineWidth = 0.1; ctx.stroke();
        ctx.strokeStyle = C.mid; ctx.lineWidth = 0.05; ctx.stroke();
        ctx.restore();
      }
      // little angel wing: a rounded covert + four fanned primary feathers (wing-local, root at 0,0, pointing up-back)
      var FEA = [[-1.98, 0.8, 0.135], [-2.32, 0.84, 0.135], [-2.66, 0.74, 0.125], [-2.98, 0.58, 0.115]];
      function wingShape(g) {
        ctx.beginPath();
        // (each feather's root sits a different small step out from the joint, so no two ellipses meet in one exact point)
        for (var i = 0; i < FEA.length; i++) {
          var a = FEA[i][0], L = FEA[i][1], w = FEA[i][2], d = L * 0.5 + 0.035 + 0.017 * i, cx = Math.cos(a) * d, cy = Math.sin(a) * d;
          ell(cx, cy, L * 0.5 + g, w + g, a);
        }
        ell(Math.cos(-2.15) * 0.22, Math.sin(-2.15) * 0.22, 0.3 + g, 0.21 + g, -2.15);
      }
      function wing(Pt, o, far) {
        var sc = o.wing * (far ? 0.82 : 1) * 1.02;
        if (sc <= 0.01) return;
        ctx.save(); ctx.translate(Pt[0], Pt[1]);
        ctx.rotate((far ? 0.3 : 0.08) + o.flap * (far ? 0.85 : 1)); ctx.scale(sc, sc);
        var lw = 0.034 / Math.max(0.35, sc);
        wingShape(lw); ctx.fillStyle = far ? '#7E6298' : '#8E6FA8'; ctx.fill();
        wingShape(0);
        var g = ctx.createRadialGradient(-0.1, -0.15, 0.05, -0.2, -0.3, 0.85);
        g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.55, far ? mixHex('#ECE8FB', glow, 0.25) : '#FDFBFF'); g.addColorStop(1, mixHex('#D9D3F5', glow, 0.3));
        ctx.fillStyle = g; ctx.fill();
        // feather lines + the covert's scalloped edge
        ctx.strokeStyle = 'rgba(142,111,168,.5)'; ctx.lineWidth = 0.022 / Math.max(0.35, sc);
        for (var i = 0; i < FEA.length; i++) {
          var a = FEA[i][0], L = FEA[i][1];
          ctx.beginPath(); ctx.moveTo(Math.cos(a) * 0.34, Math.sin(a) * 0.34); ctx.lineTo(Math.cos(a) * L * 0.9, Math.sin(a) * L * 0.9); ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(142,111,168,.55)';
        ctx.beginPath(); ctx.arc(0, 0, 0.42, -2.95, -1.75); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.9)';
        ctx.beginPath(); ctx.ellipse(Math.cos(-2.1) * 0.2, Math.sin(-2.1) * 0.2, 0.12, 0.05, -2.1, 0, TAU); ctx.fill();
        ctx.restore();
      }
      function flower(x, y, r, kind, rot) {
        var pc = kind === 1 ? primary : kind === 2 ? glow : '#FFFFFF';
        var cc = kind === 0 ? accent : kind === 3 ? primary : '#FFFFFF';
        ctx.fillStyle = pc; ctx.strokeStyle = 'rgba(140,40,90,.35)'; ctx.lineWidth = 0.012;
        ctx.beginPath();
        for (var i = 0; i < 5; i++) { var a = rot + i * TAU / 5; ell(x + Math.cos(a) * r * 0.58, y + Math.sin(a) * r * 0.58, r * 0.5, r * 0.36, a); }
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = cc; ctx.beginPath(); ctx.arc(x, y, r * 0.3, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.arc(x - r * 0.1, y - r * 0.1, r * 0.1, 0, TAU); ctx.fill();
      }
      function slot(lipOnly) {
        ctx.save(); ctx.translate(SLOT[0], SLOT[1]); ctx.rotate(SLOT_A);
        if (!lipOnly) {
          var g = ctx.createLinearGradient(0, -0.09, 0, 0.09);
          g.addColorStop(0, '#FFE69A'); g.addColorStop(0.5, '#E8A93A'); g.addColorStop(1, '#A86A12');
          ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, SLOT_RX + 0.055, 0.09, 0, 0, TAU); ctx.fill();
          ctx.strokeStyle = '#7A4A0C'; ctx.lineWidth = 0.022; ctx.stroke();
          ctx.fillStyle = '#3A0A24'; ctx.beginPath(); ctx.ellipse(0, 0.004, SLOT_RX, 0.042, 0, 0, TAU); ctx.fill();
        }
        ctx.strokeStyle = '#FFE8A8'; ctx.lineWidth = 0.026;
        ctx.beginPath(); ctx.ellipse(0, 0.006, SLOT_RX + 0.012, 0.055, 0, Math.PI * 0.12, Math.PI * 0.88); ctx.stroke();
        ctx.restore();
      }
      function eye(E, o, near) {
        var ex = E[0], ey = E[1], rx = E[2], ry = E[3], i;
        var lash = '#3D0F28', out = near ? -1 : 1;
        if (o.wow) { rx *= 1.08; ry *= 1.1; }
        ctx.lineCap = 'round';
        if (o.happy) {
          ctx.strokeStyle = lash; ctx.lineWidth = 0.036;
          ctx.beginPath(); ctx.arc(ex, ey + ry * 0.45, rx * 0.92, Math.PI + 0.3, TAU - 0.3); ctx.stroke();
          ctx.lineWidth = 0.02;
          ctx.beginPath(); ctx.moveTo(ex + out * rx * 0.85, ey + ry * 0.05); ctx.lineTo(ex + out * rx * 1.2, ey - ry * 0.15); ctx.stroke();
          return;
        }
        var op = Math.max(0.06, Math.min(1, o.open));
        if (op < 0.2) {
          ctx.strokeStyle = lash; ctx.lineWidth = 0.032;
          ctx.beginPath(); ctx.arc(ex, ey - ry * 0.1, rx * 0.9, 0.35, Math.PI - 0.35); ctx.stroke();
          return;
        }
        var cy = ey + ry * (1 - op) * 0.5, ryo = ry * op;
        ctx.save();
        ctx.beginPath(); ctx.ellipse(ex, cy, rx, ryo, 0, 0, TAU); ctx.clip();
        ctx.fillStyle = '#FFF9FC'; ctx.fillRect(ex - rx, cy - ryo, rx * 2, ryo * 2);
        var ix = ex + o.lx * rx * 0.22, iy = ey + 0.012 + o.ly * ry * 0.2;
        var irx = rx * 0.84, iry = ry * 0.86;
        var ig = ctx.createRadialGradient(ix - irx * 0.2, iy - iry * 0.3, irx * 0.1, ix, iy, iry);
        ig.addColorStop(0, '#8A4470'); ig.addColorStop(0.55, '#4A1236'); ig.addColorStop(1, '#22061A');
        ctx.fillStyle = ig; ctx.beginPath(); ctx.ellipse(ix, iy, irx, iry, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,140,200,.35)'; ctx.beginPath(); ctx.ellipse(ix, iy + iry * 0.55, irx * 0.6, iry * 0.28, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.ellipse(ix - irx * 0.3, iy - iry * 0.36, irx * 0.36, iry * 0.3, -0.3, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(ix + irx * 0.34, iy + iry * 0.32, irx * 0.15, 0, TAU); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = lash; ctx.lineWidth = 0.03;
        ctx.beginPath(); ctx.ellipse(ex, cy, rx, ryo, 0, Math.PI * 1.04, Math.PI * 1.96); ctx.stroke();
        ctx.strokeStyle = hexA(LINE, 0.5); ctx.lineWidth = 0.016;
        ctx.beginPath(); ctx.ellipse(ex, cy, rx, ryo, 0, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
        // two lashes flicking outward
        ctx.strokeStyle = lash; ctx.lineWidth = 0.022;
        for (i = 0; i < 2; i++) {
          var la = out < 0 ? Math.PI + 0.25 + i * 0.32 : TAU - 0.25 - i * 0.32;
          var lx = ex + Math.cos(la) * rx, ly = cy + Math.sin(la) * ryo, len = 0.075 - i * 0.015;
          var da = out < 0 ? la - 0.5 : la + 0.5;
          ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + Math.cos(da) * len, ly + Math.sin(da) * len); ctx.stroke();
        }
      }
      function face(o) {
        var sx0 = SNOUT[0], sy0 = SNOUT[1];
        // blush (rosier with every coin)
        var ba = 0.3 + 0.5 * o.rosy;
        [[0.17, 0.07, 0.14, 0.08], [0.94, 0.05, 0.07, 0.07]].forEach(function (q) {
          var bg = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], q[2]);
          bg.addColorStop(0, hexA('#FF4F8E', ba)); bg.addColorStop(1, hexA('#FF4F8E', 0));
          ctx.fillStyle = bg; ctx.save(); ctx.translate(q[0], q[1]); ctx.scale(1, q[3] / q[2]); ctx.translate(-q[0], -q[1]);
          ctx.beginPath(); ctx.arc(q[0], q[1], q[2], 0, TAU); ctx.fill(); ctx.restore();
        });
        ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 0.014;
        for (var i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(0.1 + i * 0.045, 0.09); ctx.lineTo(0.125 + i * 0.045, 0.04); ctx.stroke(); }
        // snout: a short cylinder poking toward us
        ctx.fillStyle = C.deep; ctx.beginPath(); ctx.ellipse(sx0 - 0.075, sy0 + 0.02, 0.25, 0.215, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = LINE; ctx.lineWidth = LW; ctx.stroke();
        var sg = ctx.createRadialGradient(sx0 - 0.07, sy0 - 0.08, 0.02, sx0, sy0, 0.25);
        sg.addColorStop(0, C.light); sg.addColorStop(0.7, C.mid); sg.addColorStop(1, mixHex(C.mid, C.deep, 0.5));
        ctx.fillStyle = sg; ctx.beginPath(); ctx.ellipse(sx0, sy0, 0.235, 0.198, -0.05, 0, TAU); ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#8E2655';
        ctx.beginPath(); ell(sx0 - 0.085, sy0 + 0.005, 0.042, 0.07, 0.12); ell(sx0 + 0.085, sy0 - 0.005, 0.042, 0.07, -0.12); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.75)';
        ctx.beginPath(); ctx.ellipse(sx0 - 0.08, sy0 - 0.12, 0.08, 0.03, -0.15, 0, TAU); ctx.fill();
        // eyes
        eye(EYE_F, o, false); eye(EYE_N, o, true);
        // mouth
        var my = 0.355, mx0 = sx0 - 0.11, mx1 = sx0 + 0.11;
        ctx.strokeStyle = LINE; ctx.lineWidth = 0.028; ctx.lineCap = 'round';
        if (o.mouth > 0.02) {
          var m = o.mouth;
          ctx.beginPath(); ctx.moveTo(mx0 - 0.02, my - 0.01);
          ctx.quadraticCurveTo(sx0, my + 0.005, mx1 + 0.02, my - 0.015);
          ctx.quadraticCurveTo(sx0 + 0.01, my + 0.2 * m, mx0 - 0.02, my - 0.01); ctx.closePath();
          ctx.fillStyle = '#6E1838'; ctx.fill();
          ctx.save(); ctx.clip();
          ctx.fillStyle = '#FF7FA6'; ctx.beginPath(); ctx.ellipse(sx0 + 0.01, my + 0.17 * m, 0.08, 0.06, 0, 0, TAU); ctx.fill();
          ctx.restore();
          ctx.stroke();
        } else {
          var d = 0.03 + 0.06 * o.smile;
          ctx.beginPath(); ctx.moveTo(mx0, my - 0.01); ctx.quadraticCurveTo(sx0, my + d, mx1, my - 0.015); ctx.stroke();
          ctx.lineWidth = 0.018;
          ctx.beginPath(); ctx.moveTo(mx0 - 0.02, my - 0.03); ctx.quadraticCurveTo(mx0 - 0.005, my - 0.005, mx0 + 0.005, my - 0.005); ctx.stroke();
        }
      }
      function drawPiggy(o) {
        var r = o.rosy;
        C.light = mixHex('#FFEAF3', '#FFDDEB', r); C.mid = mixHex('#FFBCD7', '#FF93C1', r); C.deep = mixHex('#EE95BB', '#DF5E9A', r);
        C.hoof = mixHex('#E68BB0', '#CF548C', r); C.earIn = mixHex('#FFA3C6', '#FF6EA8', r);
        // eye direction (piggy-local)
        var dx = o.lookX - o.x, dy = o.lookY - o.y, cr = Math.cos(-o.rot), srr = Math.sin(-o.rot);
        var lx = (dx * cr - dy * srr) / o.sc - 0.55, ly = (dx * srr + dy * cr) / o.sc + 0.34, ll = Math.sqrt(lx * lx + ly * ly) || 1;
        o.lx = o.look * lx / ll; o.ly = o.look * ly / ll;
        ctx.save();
        pigXf(o);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        wing(WING_F, o, true);
        tail(o.tail);
        leg(LEGS[0], o.kick * 0.8); leg(LEGS[1], -o.kick * 0.8);
        leg(LEGS[2], o.kick); leg(LEGS[3], -o.kick);
        ear(0.7, -0.62, 0.45, 0.36, 0.3, 0.55 + o.ear, true);
        ear(0.15, -0.7, -0.25, 0.43, 0.35, 0.5 + o.ear, false);
        // the glossy body
        ctx.beginPath(); ctx.ellipse(0, 0, 1.05, 0.82, -0.03, 0, TAU);
        var bg = ctx.createRadialGradient(-0.4, -0.42, 0.05, -0.05, 0, 1.22);
        bg.addColorStop(0, C.light); bg.addColorStop(0.5, C.mid); bg.addColorStop(1, C.deep);
        ctx.fillStyle = bg; ctx.fill();
        ctx.save(); ctx.clip();
        var ug = ctx.createLinearGradient(0, 0.2, 0, 0.85);
        ug.addColorStop(0, 'rgba(160,30,90,0)'); ug.addColorStop(1, 'rgba(160,30,90,.25)');
        ctx.fillStyle = ug; ctx.fillRect(-1.1, 0.2, 2.2, 0.7);
        var rl = ctx.createRadialGradient(1.35, -0.1, 0.1, 1.35, -0.1, 0.9);
        rl.addColorStop(0, 'rgba(255,236,200,.4)'); rl.addColorStop(1, 'rgba(255,236,200,0)');
        ctx.fillStyle = rl; ctx.fillRect(0.4, -0.9, 0.8, 1.8);
        // painted flowers + leaves on her flank
        ctx.strokeStyle = 'rgba(60,140,90,.55)'; ctx.lineWidth = 0.022;
        ctx.beginPath(); ctx.moveTo(-1.0, 0.1); ctx.bezierCurveTo(-0.8, -0.02, -0.66, 0.0, -0.5, -0.05);
        ctx.bezierCurveTo(-0.3, 0.05, -0.25, 0.3, -0.12, 0.36); ctx.stroke();
        for (var i = 0; i < LEAVES.length; i++) {
          var L = LEAVES[i];
          ctx.save(); ctx.translate(L[0], L[1]); ctx.rotate(L[3]);
          ctx.fillStyle = '#7ED29A'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(L[2] * 0.5, -L[2] * 0.45, L[2], 0); ctx.quadraticCurveTo(L[2] * 0.5, L[2] * 0.45, 0, 0); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = 'rgba(40,110,70,.5)'; ctx.lineWidth = 0.012; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(L[2] * 0.08, 0); ctx.lineTo(L[2] * 0.8, 0); ctx.stroke();
          ctx.restore();
        }
        for (i = 0; i < FLOWERS.length; i++) { var F = FLOWERS[i]; flower(F[0], F[1], F[2], F[3], i * 0.6); }
        ctx.fillStyle = 'rgba(255,255,255,.8)';
        [[-0.3, 0.12], [-0.27, 0.17], [-0.33, 0.18], [-0.86, 0.02], [-0.83, 0.07], [0.1, 0.5], [0.15, 0.53], [-0.55, 0.52]].forEach(function (q) {
          ctx.beginPath(); ctx.arc(q[0], q[1], 0.018, 0, TAU); ctx.fill();
        });
        // glaze highlights
        ctx.save(); ctx.translate(-0.47, -0.48); ctx.rotate(-0.5); ctx.scale(1, 0.36);
        var hg = ctx.createRadialGradient(0, 0, 0, 0, 0, 0.42);
        hg.addColorStop(0, 'rgba(255,255,255,.8)'); hg.addColorStop(0.6, 'rgba(255,255,255,.35)'); hg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(0, 0, 0.42, 0, TAU); ctx.fill(); ctx.restore();
        ctx.fillStyle = 'rgba(255,255,255,.92)';
        ctx.beginPath(); ctx.ellipse(-0.64, -0.36, 0.09, 0.035, -0.75, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(-0.05, -0.7, 0.03, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(255,235,245,.45)'; ctx.lineWidth = 0.045;
        ctx.beginPath(); ctx.ellipse(0, 0, 0.96, 0.73, -0.03, Math.PI * 0.18, Math.PI * 0.5); ctx.stroke();
        ctx.restore();
        ctx.strokeStyle = LINE; ctx.lineWidth = LW;
        ctx.beginPath(); ctx.ellipse(0, 0, 1.05, 0.82, -0.03, 0, TAU); ctx.stroke();
        slot(false);
        face(o);
        wing(WING_N, o, false);
        ctx.restore();
      }

      // ─── the pose at time t (pure: also used to find where tossed coins / hearts start) ───
      var st = {}, tmp = {};
      function blinkAt(t) {
        var v = 1;
        for (var i = 0; i < T.blink.length; i++) { var q = (t - ms(T.blink[i])) / 180; if (q > 0 && q < 1) v = Math.min(v, Math.abs(Math.cos(q * Math.PI))); }
        return v;
      }
      function pose(t, o) {
        o.x = Lx.px; o.y = Lx.py; o.rot = 0; o.sc = s; o.sx = 1; o.sy = 1; o.ground = true;
        o.ear = 0; o.kick = 0; o.wing = 0; o.flap = 0; o.wow = 0; o.lift = 0;
        var br = Math.sin(t * 0.0045) * 0.012; o.sy += br; o.sx -= br * 0.6;
        var j = 0, i, dt;
        for (i = 0; i < coins.length; i++) {
          dt = (t - coins[i].land) / 1000;
          if (dt > 0 && dt < 1.3) j += coins[i].amp * Math.exp(-6 * dt) * Math.sin(dt * 30);
        }
        if (T.fly) { dt = (t - ms(T.fly[1])) / 1000; if (dt > 0 && dt < 1.3) j += 1.4 * Math.exp(-6 * dt) * Math.sin(dt * 28); }
        o.sy -= 0.075 * j; o.sx += 0.055 * j; o.rot += 0.03 * j; o.ear += 0.6 * j;
        // the happy hop
        var q = prog(t, T.hop);
        if (q > 0 && q < 1) {
          if (q < 0.2) { var c0 = Math.sin(q / 0.2 * Math.PI * 0.5); o.sy *= 1 - 0.12 * c0; o.sx *= 1 + 0.08 * c0; }
          else if (q < 0.82) {
            var a = (q - 0.2) / 0.62;
            o.lift = Lx.hop * s * Math.sin(Math.PI * a);
            o.sy *= 1 + 0.07 * Math.cos(Math.PI * a); o.sx *= 1 - 0.045 * Math.cos(Math.PI * a);
            o.ear -= 0.7 * Math.cos(Math.PI * a); o.kick = 0.28 * Math.sin(Math.PI * a); o.rot -= 0.14 * Math.sin(Math.PI * a);
          } else { var b2 = (q - 0.82) / 0.18; o.sy *= 1 - 0.12 * Math.sin(Math.PI * b2); o.sx *= 1 + 0.08 * Math.sin(Math.PI * b2); }
        }
        o.y -= o.lift;
        // super: wings, take-off, a full loop-the-loop, landing
        if (T.fly) {
          o.wing = easeOutBack(prog(t, T.wings));
          var f0 = ms(T.fly[0]), f1 = ms(T.fly[1]), fq = prog(t, T.fly);
          o.flap = t > f0 && t < f1 ? 0.55 * Math.sin(t * 0.04) : 0.3 * Math.sin(t * 0.016);
          var cr = clamp01((t - f0 + 170) / 170);
          if (fq <= 0 && cr > 0) { o.sy *= 1 - 0.1 * Math.sin(cr * Math.PI * 0.5); o.sx *= 1 + 0.06 * Math.sin(cr * Math.PI * 0.5); }
          if (fq > 0 && fq < 1) {
            var p = fq - Math.sin(TAU * fq) / TAU * 0.8;
            o.ground = false;
            o.x = Lx.px + Lx.R * s * Math.sin(TAU * p);
            o.y = Lx.py - Lx.H0 * s * Math.sin(Math.PI * p) - Lx.R * s * (1 - Math.cos(TAU * p));
            o.rot = -TAU * p;
            o.sc = s * (1 - 0.14 * Math.sin(Math.PI * p));
            o.kick = 0.3 * Math.sin(t * 0.022); o.ear = -0.4 + 0.25 * Math.sin(t * 0.03);
            o.wow = 1;
          }
        }
        return o;
      }
      function expression(t, o) {
        var i, tb = ms(T.big);
        o.rosy = 0;
        for (i = 0; i < coins.length; i++) o.rosy += clamp01((t - coins[i].land) / 260) / coins.length;
        o.happy = t > tb + 40;
        o.mouth = t > tb ? clamp01(easeOutBack(clamp01((t - tb) / 220))) : 0;
        o.smile = 0.2 + 0.8 * o.rosy;
        o.open = blinkAt(t);
        if (T.fly && t > ms(T.fly[0]) - 140 && t < ms(T.fly[1]) + 60) { o.happy = false; o.mouth = 0.75; }
        o.tail = 0.16 * Math.sin(t * 0.008) + (o.happy ? 0.22 * Math.sin(t * 0.03) : 0);
        // eyes follow the next coin on its way in
        o.look = 0; o.lookX = o.x; o.lookY = o.y;
        for (i = 0; i < coins.length; i++) {
          if (coinAt(coins[i], t)) { o.look = 1; o.lookX = CP.x; o.lookY = CP.y; break; }
        }
      }

      var raf = 0, killed = false, t0 = performance.now();
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280);
        cv.style.opacity = Math.min(clamp01(t / 220), gFade).toFixed(3);
        ctx.clearRect(0, 0, W, H);
        var i, k2, q, a, x, y;
        ctx.drawImage(back, 0, 0, W, H);

        // 1. room life: window twinkles, fairy lights, lamp halo, motes
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < Lx.tw.length; i++) {
          var tw = Lx.tw[i], tk = 0.5 + 0.5 * Math.sin(t * 0.004 + tw.ph);
          ctx.fillStyle = 'rgba(255,255,240,' + (0.25 + 0.6 * tk).toFixed(3) + ')';
          sparkPath(ctx, tw.x, tw.y, (2 + 3 * tk) * Math.max(0.8, unit * 1.2)); ctx.fill();
        }
        for (i = 0; i < Lx.bulbs.length; i++) {
          var B = Lx.bulbs[i], bt = 0.55 + 0.45 * Math.sin(t * 0.004 * B.rate + B.ph);
          glowDot(soft, B.x, B.y + 0.05 * s, 0.2 * s, 0.42 * bt);
        }
        if (Lx.lampX > 0) glowDot(warm, Lx.lampGX, Lx.lampGY, 1.05 * s, 0.62 + 0.04 * Math.sin(t * 0.005));
        for (i = 0; i < motes.length; i++) {
          var Mo = motes[i];
          x = Lx.cx + Mo.fx * Math.min(W * 0.45, 2.6 * s) + Math.sin(t * 0.0006 * Mo.sp + Mo.ph) * 0.2 * s;
          y = Math.max(Lx.top + 0.3 * s, Lx.ty - (0.4 + Mo.fy * 2.2) * s + Math.cos(t * 0.0005 * Mo.sp + Mo.ph) * 0.15 * s);
          glowDot(warm, x, y, (4 + 3 * Mo.r) * Math.max(0.8, unit * 1.3), 0.32 * (0.5 + 0.5 * Math.sin(t * 0.002 * Mo.sp + Mo.ph)));
        }
        ctx.globalCompositeOperation = 'source-over';
        for (i = 0; i < Lx.bulbs.length; i++) {
          var B2 = Lx.bulbs[i], br = 0.65 + 0.35 * Math.sin(t * 0.004 * B2.rate + B2.ph), bs = 0.05 * s;
          ctx.fillStyle = '#3E5236'; ctx.fillRect(B2.x - bs * 0.35, B2.y - bs * 0.2, bs * 0.7, bs * 0.5);
          ctx.fillStyle = hexA(mixHex(B2.col, '#FFFFFF', 0.25 * br), 0.6 + 0.4 * br);
          ctx.beginPath(); ctx.ellipse(B2.x, B2.y + bs * 0.75, bs * 0.55, bs * 0.85, 0, 0, TAU); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(B2.x - bs * 0.15, B2.y + bs * 0.55, bs * 0.18, 0, TAU); ctx.fill();
        }

        // 2. super: the coin stacks on the table (back to front)
        if (isSuper) {
          var order = [0, 2, 1];
          for (var oi = 0; oi < 3; oi++) {
            var si = order[oi], S = Lx.stk[si], n = 0, newest = -1;
            for (k2 = 0; k2 < scat.length; k2++) if (scat[k2].st === si && t >= scat[k2].t0 + scat[k2].fd) { n++; newest = Math.max(newest, scat[k2].t0 + scat[k2].fd); }
            if (!n) continue;
            ctx.fillStyle = 'rgba(40,10,10,.3)'; ctx.beginPath(); ctx.ellipse(S.x + 2, S.y + 2, Lx.srx * 1.1, Lx.sry * 1.1, 0, 0, TAU); ctx.fill();
            for (var lv = 0; lv < n; lv++) {
              var bump = lv === n - 1 ? -Math.sin(Math.PI * clamp01((t - newest) / 170)) * 0.06 * s * (t - newest < 170 ? 1 : 0) : 0;
              drawStackCoin(S.x + (lv % 2 ? 0.6 : -0.4) * unit, S.y - (lv + 1) * Lx.sth + bump, 1);
            }
            if (n === 5) {    // a full stack twinkles
              var tq = (t - newest) / 600;
              if (tq > 0 && tq < 1) {
                ctx.globalCompositeOperation = 'lighter';
                ctx.fillStyle = 'rgba(255,250,220,' + (0.9 * Math.sin(Math.PI * tq)).toFixed(3) + ')';
                sparkPath(ctx, S.x + Lx.srx * 0.4, S.y - 5 * Lx.sth - Lx.sry, 0.12 * s * Math.sin(Math.PI * tq)); ctx.fill();
                ctx.globalCompositeOperation = 'source-over';
              }
            }
          }
        }

        // 3. the piggy (with her shadow)
        pose(t, st); expression(t, st);
        var air = st.ground ? st.lift / s : Math.max(0, (Lx.py - st.y) / s);
        var shA = 0.5 / (1 + air * 1.6), shR = (1.12 - Math.min(0.5, air * 0.25)) * s;
        ctx.save(); ctx.translate(Lx.px + 0.02 * s, Lx.ty + 0.02 * s); ctx.scale(shR, 0.15 * s);
        var shg = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
        shg.addColorStop(0, 'rgba(90,25,55,' + shA.toFixed(3) + ')'); shg.addColorStop(0.6, 'rgba(90,25,55,' + (shA * 0.6).toFixed(3) + ')'); shg.addColorStop(1, 'rgba(90,25,55,0)');
        ctx.fillStyle = shg; ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill(); ctx.restore();
        // super: a glowing ribbon traces the loop-the-loop behind her
        if (T.fly && t > ms(T.fly[0]) && t < ms(T.fly[1]) + 400) {
          ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
          // (segments shorter than ~0.5px are skipped, the older end is kept: zero-length round-cap strokes are a GPU-crash risk)
          var hasP = false, px0 = 0, py0 = 0, NT = 26;
          for (k2 = 0; k2 <= NT; k2++) {
            var tt = t - k2 * 24;
            if (tt < ms(T.fly[0]) || tt > ms(T.fly[1])) { hasP = false; continue; }
            pose(tt, tmp);
            var tx2 = tmp.x - Math.cos(tmp.rot) * 0.55 * tmp.sc, ty2 = tmp.y - Math.sin(tmp.rot) * 0.55 * tmp.sc;
            if (!hasP) { hasP = true; px0 = tx2; py0 = ty2; continue; }
            var sdx = tx2 - px0, sdy = ty2 - py0;
            if (sdx * sdx + sdy * sdy < 0.25) continue;
            var fk = 1 - k2 / NT;
            ctx.strokeStyle = hexA(mixHex(pinkP, '#FFFFFF', 0.3), 0.45 * fk); ctx.lineWidth = 0.22 * s * fk + 1;
            ctx.beginPath(); ctx.moveTo(px0, py0); ctx.lineTo(tx2, ty2); ctx.stroke();
            ctx.strokeStyle = 'rgba(255,255,255,' + (0.6 * fk).toFixed(3) + ')'; ctx.lineWidth = 0.06 * s * fk + 0.8; ctx.stroke();
            px0 = tx2; py0 = ty2;
          }
          ctx.globalCompositeOperation = 'source-over';
        }
        // a rosy aura that grows with every coin (and pulses on the big one)
        var pulse = Math.max(0, 1 - Math.abs(t - ms(T.big) - 120) / 500);
        ctx.globalCompositeOperation = 'lighter';
        glowDot(aura, st.x + 0.1 * s, st.y, (1.75 + 0.35 * pulse) * st.sc, 0.12 + 0.2 * st.rosy + 0.3 * pulse);
        ctx.globalCompositeOperation = 'source-over';
        drawPiggy(st);

        // 4. coins on their way in (clipped at the slot line), then the slot's front lip over them
        var sw = toWorld(st, SLOT[0], SLOT[1], SWP);
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, sw.y); ctx.clip();
        for (i = 0; i < coins.length; i++) {
          var c = coins[i];
          if (!coinAt(c, t)) continue;
          var cq = CP.q, cx0 = CP.x, cy0 = CP.y, rr = c.r * s;
          ctx.globalCompositeOperation = 'lighter';
          if (c.big) {
            glowDot(gold, cx0, cy0, rr * (3.2 + 0.2 * Math.sin(t * 0.01)), 0.75);
            ctx.fillStyle = 'rgba(255,236,170,.16)';
            for (k2 = 0; k2 < 8; k2++) {
              var ra = t * 0.002 + k2 * TAU / 8, rl2 = rr * (k2 % 2 ? 2.2 : 3.1);
              ctx.beginPath(); ctx.moveTo(cx0 + Math.cos(ra - 0.1) * rr * 0.8, cy0 + Math.sin(ra - 0.1) * rr * 0.8);
              ctx.lineTo(cx0 + Math.cos(ra) * rl2, cy0 + Math.sin(ra) * rl2);
              ctx.lineTo(cx0 + Math.cos(ra + 0.1) * rr * 0.8, cy0 + Math.sin(ra + 0.1) * rr * 0.8); ctx.closePath(); ctx.fill();
            }
          } else glowDot(gold, cx0, cy0, rr * 2.1, 0.35);
          for (k2 = 1; k2 <= 5; k2++) {
            if (!coinAt(c, t - k2 * 24)) break;
            glowDot(gold, CP.x, CP.y, rr * (1.1 - k2 * 0.13), 0.38 * (1 - k2 / 6));
          }
          ctx.globalCompositeOperation = 'source-over';
          var flip = c.spins * TAU * (1 - easeOut(cq)), tilt = c.side * 0.5 * (1 - cq) * Math.sin(cq * 7);
          drawCoin(c.big ? bigSpr : coinSpr, cx0, cy0, rr, flip, tilt, clamp01(cq * 6), 1);
        }
        ctx.restore();
        ctx.save(); pigXf(st); slot(true); ctx.restore();

        // 5. clinks: a ring + sparks at the slot as each coin drops in
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < coins.length; i++) {
          var cl = coins[i], cdt = t - cl.land, big = cl.big ? 1.6 : 1;
          if (cdt < 0 || cdt > 520) continue;
          q = cdt / 520;
          glowDot(gold, sw.x, sw.y, s * 0.55 * big * (0.6 + 0.4 * q), 0.9 * (1 - q) * (1 - q));
          ctx.strokeStyle = hexA(cl.big ? '#FFF3C4' : '#FFE9A8', 0.85 * (1 - q));
          ctx.lineWidth = (1 + 2.5 * (1 - q)) * Math.max(1, unit * 1.4);
          ctx.beginPath(); ctx.ellipse(sw.x, sw.y, SLOT_RX * s * (1 + 1.6 * easeOut(q)) * big, SLOT_RX * s * 0.38 * (1 + 1.6 * easeOut(q)) * big, SLOT_A + st.rot, 0, TAU); ctx.stroke();
          for (k2 = 0; k2 < 7; k2++) {
            a = -Math.PI * (0.08 + 0.84 * k2 / 6) + st.rot;
            var dd = (0.22 + 0.55 * easeOut(q)) * s * big;
            ctx.fillStyle = hexA(k2 % 2 ? '#FFFFFF' : accent, 1 - q);
            sparkPath(ctx, sw.x + Math.cos(a) * dd, Math.max(Lx.top + 0.12 * s, sw.y + Math.sin(a) * dd * 0.75), 0.075 * s * big * (1 - 0.6 * q)); ctx.fill();
          }
        }
        ctx.globalCompositeOperation = 'source-over';

        // 6. the burst over her back (big coin)
        // (it pops at the top of her happy jump, from wherever the slot is then)
        var tb = ms(T.big), tBu = ms(T.hop[0]) + 0.51 * (ms(T.hop[1]) - ms(T.hop[0])), bt0 = t - tBu;
        if (bt0 > 0 && bt0 < 1500) {
          if (!Lx.bOk) { pose(tBu, tmp); toWorld(tmp, SLOT[0], SLOT[1], tmp); Lx.bx = tmp.x; Lx.by = tmp.y; Lx.bOk = true; }
          var g = 10, bLife = isSuper ? 0.85 : 1.0;
          ctx.globalCompositeOperation = 'lighter';
          var fl0 = clamp01(bt0 / 380);
          if (fl0 < 1) glowDot(gold, Lx.bx, Lx.by - 0.15 * s, s * (0.6 + 0.6 * easeOut(fl0)), 0.85 * (1 - fl0));
          ctx.globalCompositeOperation = 'source-over';
          for (i = 0; i < burst.length; i++) {
            var P = burst[i], te = (bt0 - P.dl) / 1000;
            if (te <= 0 || te > bLife) continue;
            var hh = P.h * Lx.burstH * (isSuper ? 0.8 : 1), vy = Math.sqrt(2 * g * hh);
            x = Lx.bx + P.vx * te * s; y = Lx.by - (vy * te - 0.5 * g * te * te) * s;
            var fa = clamp01((bLife - te) / 0.35) * clamp01(te * 14);
            if (P.coin) drawCoin(coinSpr, x, y, COIN_R * s * 0.85, P.rot + P.spin * te, 0.2 * Math.sin(te * 5), fa, 1);
            else {
              ctx.globalCompositeOperation = 'lighter'; glowDot(gold, x, y, P.r * s * 2.6, 0.55 * fa); ctx.globalCompositeOperation = 'source-over';
              ctx.globalAlpha = fa;
              starPath(ctx, x, y, P.r * s, P.rot + P.spin * te * 0.4, 0.48, 0.2); ctx.fillStyle = P.col; ctx.fill();
              ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.arc(x - P.r * s * 0.15, y - P.r * s * 0.2, P.r * s * 0.22, 0, TAU); ctx.fill();
              ctx.globalAlpha = 1;
            }
          }
        }
        // squeal! little lines + rising hearts
        var sq = (t - tb) / 700;
        if (sq > 0 && sq < 1) {
          var hx = toWorld(st, 1.0, -0.62, { x: 0, y: 0 });
          ctx.strokeStyle = hexA('#FFFFFF', 0.95 * Math.sin(Math.PI * sq)); ctx.lineWidth = Math.max(2, 0.035 * s); ctx.lineCap = 'round';
          for (k2 = 0; k2 < 3; k2++) {
            a = -1.25 + k2 * 0.45; var d0 = 0.16 * s + 0.12 * s * easeOut(sq), d1 = d0 + 0.14 * s * Math.sin(Math.PI * sq);
            ctx.beginPath(); ctx.moveTo(hx.x + Math.cos(a) * d0, hx.y + Math.sin(a) * d0); ctx.lineTo(hx.x + Math.cos(a) * d1, hx.y + Math.sin(a) * d1); ctx.stroke();
          }
        }
        for (k2 = 0; k2 < 3; k2++) {
          var hq = (t - tb - 120 - k2 * 170) / 1000;
          if (hq <= 0 || hq >= 1) continue;
          x = Lx.px + (0.45 + k2 * 0.28) * s + Math.sin(hq * 7 + k2) * 0.06 * s;
          y = Lx.py - (1.05 + 0.7 * easeOut(hq)) * s;
          var hs = (0.09 + 0.03 * k2) * s * easeOutBack(clamp01(hq * 4));
          if (hs < 1) continue;
          ctx.globalAlpha = Math.min(1, hq * 6) * (1 - hq);
          heartPath(ctx, x, y, hs); ctx.fillStyle = k2 === 1 ? primary : pinkP; ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(x - hs * 0.4, y - hs * 0.25, hs * 0.2, 0, TAU); ctx.fill();
          ctx.globalAlpha = 1;
        }

        // 7. super: wing sprouting poof, hearts trailing the loop, coins tossed out onto the stacks
        if (isSuper) {
          var wq = (t - ms(T.wings[0])) / 600;
          if (wq > 0 && wq < 1) {
            ctx.globalCompositeOperation = 'lighter';
            var wp = toWorld(st, -0.05, -0.75, { x: 0, y: 0 });
            for (k2 = 0; k2 < 9; k2++) {
              a = k2 / 9 * TAU + 0.3; var wd = (0.3 + 0.7 * easeOut(wq)) * s;
              ctx.fillStyle = hexA(k2 % 3 ? '#FFFFFF' : glow, 1 - wq);
              sparkPath(ctx, wp.x + Math.cos(a) * wd, wp.y + Math.sin(a) * wd * 0.8, 0.07 * s * (1 - wq * 0.6)); ctx.fill();
            }
            glowDot(soft, wp.x, wp.y, 0.9 * s, 0.5 * (1 - wq));
            ctx.globalCompositeOperation = 'source-over';
          }
          for (i = 0; i < trail.length; i++) {
            var Hh = trail[i], ht = (t - Hh.t0) / 1000;
            if (ht <= 0 || ht > 0.95) continue;
            if (!Hh.ok) { pose(Hh.t0, tmp); Hh.x = tmp.x + Hh.dx * s; Hh.y = tmp.y + Hh.dy * s; Hh.ok = true; }
            var hr = Hh.r * s * easeOutBack(clamp01(ht * 5)), hx2 = Hh.x + Math.sin(ht * 5 + i) * 0.06 * s, hy2 = Hh.y - ht * 0.3 * s;
            if (hr < 1) continue;
            ctx.globalAlpha = clamp01((0.95 - ht) / 0.35);
            ctx.save(); ctx.translate(hx2, hy2); ctx.rotate(Hh.sp * ht);
            heartPath(ctx, 0, 0, hr); ctx.fillStyle = Hh.col === 0 ? pinkP : Hh.col === 1 ? primary : '#FFFFFF'; ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,.65)'; ctx.beginPath(); ctx.arc(-hr * 0.4, -hr * 0.25, hr * 0.2, 0, TAU); ctx.fill();
            ctx.restore();
            ctx.globalAlpha = 1;
          }
          for (i = 0; i < scat.length; i++) {
            var Sc = scat[i], sq2 = (t - Sc.t0) / Sc.fd;
            if (sq2 <= 0 || sq2 >= 1) continue;
            if (!Sc.ok) { pose(Sc.t0, tmp); toWorld(tmp, SLOT[0], SLOT[1], tmp); Sc.x0 = tmp.x; Sc.y0 = tmp.y; Sc.ok = true; }
            var S2 = Lx.stk[Sc.st], x1 = S2.x, y1 = S2.y - (Sc.lvl + 1) * Lx.sth;
            var arc = Math.max(0, Math.min(0.6 * s, Math.min(Sc.y0, y1) - Lx.top - 0.3 * s));
            x = lerp(Sc.x0, x1, sq2); y = lerp(Sc.y0, y1, sq2) - arc * 4 * sq2 * (1 - sq2);
            var flat = sq2 < 0.72 ? 1 : lerp(1, Lx.sry / Lx.srx, (sq2 - 0.72) / 0.28);
            ctx.globalCompositeOperation = 'lighter'; glowDot(gold, x, y, COIN_R * s * 1.8, 0.3); ctx.globalCompositeOperation = 'source-over';
            drawCoin(coinSpr, x, y, lerp(COIN_R * s, Lx.srx, sq2), Sc.spins * TAU * (1 - easeOut(Math.min(1, sq2 / 0.72))), 0, clamp01(sq2 * 8), flat);
          }
          // tiny clinks as coins land on the stacks
          ctx.globalCompositeOperation = 'lighter';
          for (i = 0; i < scat.length; i++) {
            var Sl = scat[i], lq = (t - Sl.t0 - Sl.fd) / 300;
            if (lq <= 0 || lq >= 1) continue;
            var S3 = Lx.stk[Sl.st], ly0 = S3.y - (Sl.lvl + 1) * Lx.sth;
            for (k2 = 0; k2 < 4; k2++) {
              a = -Math.PI * (0.15 + 0.7 * k2 / 3); var ld = (0.12 + 0.25 * easeOut(lq)) * s;
              ctx.fillStyle = hexA(k2 % 2 ? '#FFFFFF' : accent, 1 - lq);
              sparkPath(ctx, S3.x + Math.cos(a) * ld, ly0 + Math.sin(a) * ld * 0.7, 0.05 * s * (1 - lq * 0.5)); ctx.fill();
            }
          }
          ctx.globalCompositeOperation = 'source-over';
        }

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
      raf = requestAnimationFrame(frame);

      return function cleanup() {
        killed = true;
        cancelAnimationFrame(raf);
        window.removeEventListener('resize', fit);
        if (cv.parentNode) cv.parentNode.removeChild(cv);
        if (txt.parentNode) txt.parentNode.removeChild(txt);
        if (ptsEl && ptsEl.parentNode) ptsEl.parentNode.removeChild(ptsEl);
        back.width = back.height = 0;
        if (coinSpr) coinSpr.cv.width = 0; if (bigSpr) bigSpr.cv.width = 0; if (stackSpr) stackSpr.cv.width = 0;
        gold = warm = soft = aura = null;
      };
    }
  });
})();
