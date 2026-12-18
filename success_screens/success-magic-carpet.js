/* success-magic-carpet.js — מסך הצלחה: שָׁטִיחַ מְעוֹפֵף ✨
   לילה זרוע כוכבים מעל עיר מדבר: צלליות רכות של כיפות ומגדלים דקים ודקלים,
   ירח ענק ועגול עולה מאחורי הכיפות, ודיונות חול מוארות בירח. שטיח מעופף
   מעוטר להפליא (צבעי הערכה, שוליים מוזהבים, מדליון במרכז, ציציות זהב, וגל
   שרץ לאורכו) נכנס בגלישה מהצד, ועליו חתלתולה ג'ינג'ית חמודה עם צעיף מתנופף
   שמחזיקה חזק. השטיח עושה לולאה שלמה באוויר (החתלתולה עוצמת עיניים כשהיא
   הפוכה) ומשאיר שובל ניצוצות זהוב, חלונות העיר נדלקים אחד-אחד בגל של אור,
   והשטיח בולם ומרחף — החתלתולה משחררת כפה ומנופפת לשלום בחיוך גדול.
   בסופר: השטיח מצייר בשובל שלו לב ענק בשמיים (שתי לולאות הפוכות — אחת לכל
   אונה), הלב נשאר זוהר ופועם, השטיח מתקרב אל המצלמה ומרחף בתוך הלב, פנסי
   נייר צבעוניים מתרוממים לאט מגגות העיר, וכוכב נופל חוצה את השמיים מאחורי
   השטיח.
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
  function wrapA(a) { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; }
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
  // deterministic random for the city (same skyline after every resize)
  var seed = 1;
  function srnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function sr(a, b) { return a + srnd() * (b - a); }

  function bezTo(out, x0, y0, x1, y1, x2, y2, x3, y3, n) {
    for (var i = 1; i <= n; i++) {
      var u = i / n, v = 1 - u;
      out.push([v * v * v * x0 + 3 * v * v * u * x1 + 3 * v * u * u * x2 + u * u * u * x3,
                v * v * v * y0 + 3 * v * v * u * y1 + 3 * v * u * u * y2 + u * u * u * y3]);
    }
  }
  function lineTo(out, x, y, n) {
    var p = out[out.length - 1];
    for (var i = 1; i <= n; i++) out.push([lerp(p[0], x, i / n), lerp(p[1], y, i / n)]);
  }

  // ─── kitten palette (ginger tabby with white socks) ───
  var KC = { coat: '#FFB45C', light: '#FFE0AA', shade: '#E8862F', stripe: '#D86C22', white: '#FFF9F1', whiteSh: '#EFD7BF',
             line: '#57290E', earIn: '#FFB0BF', nose: '#FF7C96', blush: 'rgba(255,105,140,.5)',
             irisLt: '#9CF5DA', iris: '#2FB898', irisDk: '#124F44', pad: '#FF98B0', mouth: '#7A1F33', tongue: '#FF8FA6' };

  window.SUCCESS.styles.push({
    name: 'magic-carpet',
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
      var praise = opts.praise || 'כָּל הַכָּבוֹד!';
      var hasPts = typeof opts.points === 'number';

      // carpet + scene colours (palette-tinted)
      var fieldCol = mixHex('#B3184F', primary, 0.36), fieldDk = mixHex(fieldCol, '#1C0618', 0.45), fieldLt = mixHex(fieldCol, '#FFD6E4', 0.35);
      var bandCol = mixHex('#2448B4', glow, 0.4), bandDk = mixHex(bandCol, '#081032', 0.45);
      var GOLD = '#F7C653', GOLD_DK = '#B4741B', GOLD_LT = '#FFF1BF', OUTL = '#4A1B1E';
      var trailCol = mixHex('#FFC444', accent, 0.35);
      var scarfCol = mixHex('#3EC6F2', glow, 0.45), scarfDk = mixHex(scarfCol, '#0B2A4A', 0.4);
      var NEAR = '#1A1230', FAR = mixHex('#262049', glow, 0.1), WIN_DK = '#0F0A1F';
      var rimCol = hexA(mixHex('#FFE3B0', glow, 0.25), 0.5);

      // ─── timeline (fractions of dur) ───
      var T = isSuper
        ? { knots: [0, 0.12, -1, 0.48, 0.565], settle: [0.5, 0.645], txt: 0.3, win: [0.2, 0.24], letGo: 0.64, happy: [0.68, 0.8],
            blink: 0.9, lant: [0.34, 0.03], shoot: [0.66, 0.79] }
        : { knots: [0, 0.15, 0.45, 0.6], settle: [0.5, 0.66], txt: 0.45, win: [0.28, 0.22], letGo: 0.6, happy: [0.64, 0.76],
            blink: 0.87, lant: null, shoot: null };
      function ms(f) { return f * dur; }
      function prog(t, r) { return r ? clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)) : 0; }

      // ─── canvas, DPR-aware, re-fitted on resize ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var back = document.createElement('canvas'), city = document.createElement('canvas'), dune = document.createElement('canvas');
      var W = 0, H = 0, DPR = 1, unit = 1, cx = 0;
      var Lx = {};
      var PX = null, PY = null, NP = 0, DS = 2, TP = null;       // flight path (uniform arc spacing) + time the carpet passes each point
      var KT = [], KS = [], KV = [];                              // speed profile knots (time → arc length)
      var WIN = [], SPK = [], TRS = [], TWK = [], LAN = [];

      // ─── flight path ───
      var pa = { x: 0, y: 0 };
      function pathAt(s) {
        var u = s / DS, dx, dy;
        if (u <= 0) { dx = PX[1] - PX[0]; dy = PY[1] - PY[0]; pa.x = PX[0] + dx * u; pa.y = PY[0] + dy * u; return pa; }
        if (u >= NP - 1) { dx = PX[NP - 1] - PX[NP - 2]; dy = PY[NP - 1] - PY[NP - 2]; u -= NP - 1; pa.x = PX[NP - 1] + dx * u; pa.y = PY[NP - 1] + dy * u; return pa; }
        var i = Math.floor(u), f = u - i;
        pa.x = PX[i] + (PX[i + 1] - PX[i]) * f; pa.y = PY[i] + (PY[i + 1] - PY[i]) * f;
        return pa;
      }
      function chordA(s, h) {
        var p = pathAt(s + h), x1 = p.x, y1 = p.y;
        p = pathAt(s - h);
        return Math.atan2(y1 - p.y, x1 - p.x);
      }
      // raw polyline → uniform arc spacing → gentle smoothing → uniform again; returns marks as arc lengths
      function buildPath(raw, marks) {
        var cum = [0], i, j, k;
        for (i = 1; i < raw.length; i++) cum.push(cum[i - 1] + Math.sqrt(Math.pow(raw[i][0] - raw[i - 1][0], 2) + Math.pow(raw[i][1] - raw[i - 1][1], 2)));
        var tot = cum[cum.length - 1], n = Math.max(3, Math.ceil(tot / DS) + 1);
        var ux = new Float64Array(n), uy = new Float64Array(n);
        j = 0;
        for (i = 0; i < n; i++) {
          var want = Math.min(tot, i * DS);
          while (j < raw.length - 2 && cum[j + 1] < want) j++;
          var f = clamp01((want - cum[j]) / ((cum[j + 1] - cum[j]) || 1));
          ux[i] = lerp(raw[j][0], raw[j + 1][0], f); uy[i] = lerp(raw[j][1], raw[j + 1][1], f);
        }
        var mk = {};
        for (k in marks) mk[k] = cum[marks[k]] / DS;
        var tx = new Float64Array(n), ty = new Float64Array(n);
        for (var it = 0; it < 24; it++) {
          for (i = 1; i < n - 1; i++) { tx[i] = (ux[i - 1] + 2 * ux[i] + ux[i + 1]) * 0.25; ty[i] = (uy[i - 1] + 2 * uy[i] + uy[i + 1]) * 0.25; }
          for (i = 1; i < n - 1; i++) { ux[i] = tx[i]; uy[i] = ty[i]; }
        }
        var c2 = new Float64Array(n);
        for (i = 1; i < n; i++) c2[i] = c2[i - 1] + Math.sqrt(Math.pow(ux[i] - ux[i - 1], 2) + Math.pow(uy[i] - uy[i - 1], 2));
        for (k in mk) { var mi = Math.min(n - 1, mk[k]), m0 = Math.min(n - 2, Math.floor(mi)); mk[k] = lerp(c2[m0], c2[m0 + 1], mi - m0); }
        var tot2 = c2[n - 1], n2 = Math.max(3, Math.ceil(tot2 / DS) + 1);
        PX = new Float64Array(n2); PY = new Float64Array(n2); j = 0;
        for (i = 0; i < n2; i++) {
          var w2 = Math.min(tot2, i * DS);
          while (j < n - 2 && c2[j + 1] < w2) j++;
          var f2 = clamp01((w2 - c2[j]) / ((c2[j + 1] - c2[j]) || 1));
          PX[i] = lerp(ux[j], ux[j + 1], f2); PY[i] = lerp(uy[j], uy[j + 1], f2);
        }
        NP = n2;
        return mk;
      }
      // monotone cubic speed profile: arc length of the carpet's centre at time t
      function sAt(t) {
        var n = KT.length;
        if (t <= KT[0]) return KS[0] + KV[0] * (t - KT[0]);
        if (t >= KT[n - 1]) return KS[n - 1];
        var i = 0;
        while (i < n - 2 && t > KT[i + 1]) i++;
        var h = KT[i + 1] - KT[i], u = (t - KT[i]) / h, u2 = u * u, u3 = u2 * u;
        return (2 * u3 - 3 * u2 + 1) * KS[i] + (u3 - 2 * u2 + u) * h * KV[i] + (-2 * u3 + 3 * u2) * KS[i + 1] + (u3 - u2) * h * KV[i + 1];
      }
      function setKnots(times, arcs) {
        KT = times; KS = arcs; KV = [];
        var n = times.length, d = [], i;
        for (i = 0; i < n - 1; i++) d.push((arcs[i + 1] - arcs[i]) / (times[i + 1] - times[i]));
        KV.push(d[0]);
        for (i = 1; i < n - 1; i++) KV.push(Math.min((d[i - 1] + d[i]) / 2, 2.6 * Math.min(d[i - 1], d[i])));
        KV.push(0);
      }
      function idxOf(s) { return Math.max(0, Math.min(NP - 1, Math.round(s / DS))); }

      // ─── layout ───
      function layout() {
        cx = W / 2;
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        var top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        Lx.top = top;
        Lx.groundY = H * 0.935;
        if (W > H) { Lx.cuX = Math.min(W / 11, H / 6.5); Lx.cuY = Math.min(H / 7.2, Lx.cuX * 1.6); }
        else { Lx.cuX = Math.min(W / 8, H / 6.5); Lx.cuY = Math.min(H / 8.5, Lx.cuX * 1.6); }
        Lx.mr = Math.min(H * 0.12, Lx.cuX * 1.05);
        Lx.mx = W > H ? W * 0.8 : W * 0.78;
        Lx.my = Lx.groundY - 2.25 * Lx.cuY - 0.15 * Lx.mr;
        var raw = [], mk = {}, i, L;
        if (!isSuper) {
          L = Math.min((H * 0.8 - top) / 1.7, W / 2.2, H * 0.34);
          var R = 0.72 * L, adv = 0.5 * L;
          var slack = Math.max(0, H * 0.8 - top - 1.7 * L);
          var loopBot = top + 0.22 * L + 2 * R + slack * 0.45;
          var lcx = Math.max(cx - 0.82 * L, R - 0.25 * adv + 0.14 * L);
          var Fx = Math.max(cx, lcx + adv / 2 + 0.3 * L);
          DS = Math.max(1.5, L / 100);
          var S0x = -1.7 * L, S0y = loopBot - 0.72 * L, LSx = lcx - adv / 2;
          raw.push([S0x, S0y]);
          bezTo(raw, S0x, S0y, S0x + 1.0 * L, S0y + 0.08 * L, LSx - 0.75 * L, loopBot, LSx, loopBot, 60);
          mk.A = raw.length - 1;
          for (i = 1; i <= 180; i++) {
            var ph = i / 180 * TAU;
            raw.push([lcx + R * Math.sin(ph) + adv * (ph / TAU - 0.5), loopBot - R + R * Math.cos(ph)]);
          }
          mk.B = raw.length - 1;
          lineTo(raw, Fx, loopBot, 16); mk.F = raw.length - 1;
          lineTo(raw, Fx + 3 * L, loopBot, 16);
          Lx.L = L; Lx.Lf = Math.min(1.12 * L, W * 0.62); Lx.hovX = cx; Lx.hovY = loopBot - 0.22 * L; Lx.winX = lcx;
        } else {
          var hk = Math.min((H * 0.84 - top) / 35.5, W * 0.88 / 32);
          L = Math.min(11 * hk, W * 0.32);
          var slack2 = Math.max(0, H * 0.84 - top - 35.5 * hk);
          var hy0 = top + 0.3 * L + 11.95 * hk + slack2 * 0.4, tipY = hy0 + 17 * hk;
          var Lf = Math.min(1.45 * L, W * 0.46, H * 0.3);
          DS = Math.max(1.5, L / 100);
          var hp = function (tt) {
            var sn = Math.sin(tt);
            return [cx + 16 * sn * sn * sn * hk, hy0 - (13 * Math.cos(tt) - 5 * Math.cos(2 * tt) - 2 * Math.cos(3 * tt) - Math.cos(4 * tt)) * hk];
          };
          var Q0x = -1.6 * L, Q0y = tipY - 0.1 * L;
          raw.push([Q0x, Q0y]);
          bezTo(raw, Q0x, Q0y, cx - 1.2 * L, tipY + 0.75 * L, cx - 0.2 * L, tipY + 0.6 * L, cx, tipY, 60);
          mk.A = raw.length - 1;
          for (i = 1; i <= 260; i++) raw.push(hp(Math.PI - i / 260 * Math.PI));     // tip → right lobe → dip
          mk.D = raw.length - 1;
          for (i = 1; i <= 260; i++) raw.push(hp(TAU - i / 260 * Math.PI));        // dip → left lobe → tip
          mk.B = raw.length - 1;
          var Gx = cx + 0.6 * L, Gy = tipY + 0.55 * L;
          bezTo(raw, cx, tipY, cx + 0.15 * L, tipY + 0.45 * L, Gx - 0.4 * L, Gy, Gx, Gy, 36);
          mk.F = raw.length - 1;
          lineTo(raw, Gx + 3 * L, Gy, 16);
          Lx.L = L; Lx.Lf = Lf; Lx.hk = hk; Lx.hy0 = hy0; Lx.tipY = tipY;
          Lx.hovX = cx; Lx.hovY = hy0 + 2.5 * hk + 0.44 * Lf; Lx.winX = cx;
          // shooting star line: passes just behind the hovering kitten's head, gently sloping down to the left
          var sy = Lx.hovY - 0.62 * Lf, sl = 0.2;
          Lx.ssx0 = W + 0.1 * W; Lx.ssy0 = sy - sl * (Lx.ssx0 - cx);
          Lx.ssx1 = -0.15 * W; Lx.ssy1 = sy + sl * (cx - Lx.ssx1);
        }
        var m = buildPath(raw, mk);
        // where the centre starts: just off-screen left
        var s0 = 0;
        for (i = 0; i < NP; i++) if (PX[i] >= -0.62 * L) { s0 = i * DS; break; }
        if (!isSuper) setKnots([0, ms(T.knots[1]), ms(T.knots[2]), ms(T.knots[3])], [s0, m.A, m.B, m.F]);
        else {
          var tD = T.knots[1] + (m.D - m.A) / (m.B - m.A) * (T.knots[3] - T.knots[1]);
          setKnots([0, ms(T.knots[1]), ms(tD), ms(T.knots[3]), ms(T.knots[4])], [s0, m.A, m.D, m.B, m.F]);
        }
        Lx.mA = m.A; Lx.mB = m.B; Lx.mF = m.F; Lx.s0 = s0;
        // time the carpet's centre passes each path point
        TP = new Float64Array(NP);
        for (i = 0; i < NP; i++) TP[i] = Infinity;
        var prevI = -1;
        for (var tt = 0; tt <= dur; tt += 4) {
          var ii = Math.min(NP - 1, Math.floor(sAt(tt) / DS));
          for (var q = prevI + 1; q <= ii; q++) TP[q] = tt;
          if (ii > prevI) prevI = ii;
        }
        // trail stretches: [i0, i1, keep forever?, fade ms]
        TRS = [[idxOf(s0 + 0.35 * L), idxOf(m.A), false, 520], [idxOf(m.A), idxOf(isSuper ? m.B : m.B + 0.2 * L), isSuper, 1050]];
        // sparkles shed along the trail
        SPK = [];
        var SCOL = ['#FFFFFF', GOLD_LT, trailCol, accent, '#FFE27A', glow];
        for (var r = 0; r < TRS.length; r++) {
          for (var ss = TRS[r][0] * DS; ss < TRS[r][1] * DS; ss += 0.03 * L * (r ? 1 : 1.6)) {
            SPK.push({ i: idxOf(ss + rnd(-0.01, 0.01) * L), ox: rnd(-1, 1) * 0.08, oy: rnd(-1, 1) * 0.08, vx: rnd(-0.06, 0.06), vy: rnd(0.04, 0.2),
                       life: rnd(650, 1400) * (r ? 1 : 0.6), r: rnd(0.012, 0.028), col: SCOL[SPK.length % SCOL.length], tw: rnd(0, TAU), star: Math.random() < 0.35 });
          }
        }
        // super: twinkles riding the finished heart
        TWK = [];
        if (isSuper) for (i = 0; i < 20; i++) TWK.push({ i: idxOf(lerp(m.A, m.B, (i + 0.5) / 20)), ph: rnd(0, TAU), sp: rnd(0.006, 0.011), col: i % 3 === 0 ? accent : '#FFFFFF' });
      }

      // ─── city pieces ───
      function arch(c, x, y, w, h) {   // arched window, (x, y) = top-centre of the arch
        c.moveTo(x - w / 2, y + h); c.lineTo(x - w / 2, y + w / 2); c.arc(x, y + w / 2, w / 2, Math.PI, TAU); c.lineTo(x + w / 2, y + h); c.closePath();
      }
      function onion(c, x, y, r, h) {  // onion dome on base (x, y), half-width r, height h
        c.moveTo(x - r, y);
        c.bezierCurveTo(x - r * 1.5, y - h * 0.42, x - r * 0.45, y - h * 0.68, x, y - h);
        c.bezierCurveTo(x + r * 0.45, y - h * 0.68, x + r * 1.5, y - h * 0.42, x + r, y);
        c.closePath();
      }
      function finial(c, x, y, h) {
        c.moveTo(x - h * 0.05, y); c.lineTo(x - h * 0.03, y - h); c.lineTo(x + h * 0.03, y - h); c.lineTo(x + h * 0.05, y); c.closePath();
        c.moveTo(x + h * 0.14, y - h * 0.55); c.arc(x, y - h * 0.55, h * 0.14, 0, TAU);
      }
      function win(rec, x, y, w, h, far) { if (rec) WIN.push({ x: x, y: y, w: w, h: h, far: far, d: 0, ph: rnd(0, TAU) }); }
      function tower(c, x, gY, h, tw, rec) {
        c.beginPath();
        c.moveTo(x - tw * 0.55, gY + 5); c.lineTo(x - tw * 0.45, gY - h * 0.76); c.lineTo(x + tw * 0.45, gY - h * 0.76); c.lineTo(x + tw * 0.55, gY + 5); c.closePath();
        c.rect(x - tw * 0.85, gY - h * 0.8, tw * 1.7, h * 0.05);                         // balcony
        c.moveTo(x - tw * 0.85, gY - h * 0.75); c.lineTo(x, gY - h * 0.7); c.lineTo(x + tw * 0.85, gY - h * 0.75); c.closePath();
        c.rect(x - tw * 0.34, gY - h * 0.93, tw * 0.68, h * 0.14);                         // upper shaft
        c.rect(x - tw * 0.5, gY - h * 0.94, tw, h * 0.02);
        onion(c, x, gY - h * 0.935, tw * 0.42, h * 0.085);
        finial(c, x, gY - h * 1.015, h * 0.06);
        c.fill();
        win(rec, x, gY - h * 0.6, tw * 0.3, tw * 0.55, false);
        win(rec, x, gY - h * 0.9, tw * 0.26, tw * 0.4, false);
      }
      function palace(c, x, gY, rec) {
        var ux = Lx.cuX, uy = Lx.cuY, hw = 1.15 * ux, hh = 0.95 * uy, i;
        c.beginPath();
        c.rect(x - hw, gY - hh, hw * 2, hh + 5);
        for (i = -3; i <= 3; i++) { c.moveTo(x + i * hw / 3.5 + ux * 0.07, gY - hh); c.arc(x + i * hw / 3.5, gY - hh, ux * 0.07, 0, Math.PI, true); }
        c.rect(x - 0.5 * ux, gY - hh - 0.22 * uy, ux, 0.23 * uy);                         // drum
        onion(c, x, gY - hh - 0.21 * uy, 0.52 * ux, 0.95 * uy);                         // the big dome
        finial(c, x, gY - hh - 1.15 * uy, 0.28 * uy);
        onion(c, x - hw + 0.24 * ux, gY - hh + 1, 0.22 * ux, 0.42 * uy);
        onion(c, x + hw - 0.24 * ux, gY - hh + 1, 0.22 * ux, 0.42 * uy);
        finial(c, x - hw + 0.24 * ux, gY - hh - 0.4 * uy, 0.12 * uy);
        finial(c, x + hw - 0.24 * ux, gY - hh - 0.4 * uy, 0.12 * uy);
        c.fill();
        tower(c, x - hw - 0.12 * ux, gY, 2.55 * uy, 0.17 * ux, rec);
        tower(c, x + hw + 0.12 * ux, gY, 2.55 * uy, 0.17 * ux, rec);
        for (i = -1; i <= 1; i++) win(rec, x + i * 0.55 * ux, gY - hh * 0.72, 0.2 * ux, 0.38 * uy, false);
        win(rec, x - 0.62 * ux, gY - hh * 0.3, 0.13 * ux, 0.2 * uy, false);
        win(rec, x + 0.62 * ux, gY - hh * 0.3, 0.13 * ux, 0.2 * uy, false);
        win(rec, x - 0.22 * ux, gY - hh - 0.17 * uy, 0.1 * ux, 0.13 * uy, false);
        win(rec, x + 0.22 * ux, gY - hh - 0.17 * uy, 0.1 * ux, 0.13 * uy, false);
      }
      function palm(c, x, gY, h, lean) {
        var ux = Lx.cuX, tx = x + lean * h, ty = gY - h, i;
        c.beginPath();
        c.moveTo(x - 0.05 * ux, gY + 5);
        c.quadraticCurveTo(x + lean * h * 0.15 - 0.04 * ux, gY - h * 0.55, tx - 0.025 * ux, ty);
        c.lineTo(tx + 0.025 * ux, ty);
        c.quadraticCurveTo(x + lean * h * 0.15 + 0.04 * ux, gY - h * 0.55, x + 0.05 * ux, gY + 5);
        c.closePath();
        for (i = 0; i < 7; i++) {
          var a = -Math.PI / 2 + (i - 3) * 0.48 + lean, len = h * (0.42 + 0.06 * (i % 2)), dn = 0.35 + Math.abs(i - 3) * 0.12;
          var ex = tx + Math.cos(a) * len, ey = ty + Math.sin(a) * len * 0.55 + len * dn;
          var mx = tx + Math.cos(a) * len * 0.55, my = ty + Math.sin(a) * len * 0.55 - len * 0.12;
          var nx = -Math.sin(a) * 0.06 * h, ny = Math.cos(a) * 0.06 * h;
          c.moveTo(tx, ty); c.quadraticCurveTo(mx + nx, my + ny, ex, ey); c.quadraticCurveTo(mx - nx * 0.3, my - ny * 0.3, tx, ty);
        }
        c.fill();
      }
      function nearCity(c, ox, oy, col, rec) {
        seed = 321;
        var gY = Lx.groundY + oy, ux = Lx.cuX, uy = Lx.cuY, x, i;
        c.save(); c.translate(ox, 0); c.fillStyle = col;
        var palX = (W > H ? 0.76 : 0.7) * W;
        var spans = [[palX - 1.6 * ux, palX + 1.6 * ux], [0.1 * W - 0.4 * ux, 0.1 * W + 0.4 * ux]];
        x = -0.4 * ux;
        while (x < W + 0.4 * ux) {
          var w = sr(0.55, 1.05) * ux, h = sr(0.42, 1.0) * uy, mid = x + w / 2, dome = srnd() < 0.32, nw = srnd() < 0.5 ? 1 : 2;
          c.beginPath(); c.rect(x, gY - h, w, h + 6);
          c.rect(x - 0.03 * ux, gY - h - 0.04 * uy, w + 0.06 * ux, 0.05 * uy);
          if (dome) { c.moveTo(mid + w * 0.3, gY - h); c.arc(mid, gY - h, w * 0.3, 0, Math.PI, true); }
          c.fill();
          if (dome) { c.beginPath(); finial(c, mid, gY - h - w * 0.28, 0.12 * uy); c.fill(); }
          var hidden = false;
          for (i = 0; i < spans.length; i++) if (mid > spans[i][0] && mid < spans[i][1]) hidden = true;
          if (!hidden) for (i = 0; i < nw; i++) win(rec, x + w * (nw === 1 ? 0.5 : 0.3 + 0.4 * i), gY - h * sr(0.55, 0.75), 0.13 * ux, 0.2 * uy, false);
          x += w * sr(0.9, 1.02);
        }
        tower(c, 0.1 * W, gY, 3.0 * uy, 0.18 * ux, rec);
        c.beginPath(); c.rect(0.4 * W - 0.5 * ux, gY - 0.75 * uy, ux, 0.75 * uy + 6); onion(c, 0.4 * W, gY - 0.74 * uy, 0.36 * ux, 0.7 * uy); c.fill();
        c.beginPath(); finial(c, 0.4 * W, gY - 1.43 * uy, 0.18 * uy); c.fill();
        win(rec, 0.4 * W - 0.22 * ux, gY - 0.55 * uy, 0.14 * ux, 0.22 * uy, false);
        win(rec, 0.4 * W + 0.22 * ux, gY - 0.55 * uy, 0.14 * ux, 0.22 * uy, false);
        tower(c, 0.57 * W, gY, 2.2 * uy, 0.15 * ux, rec);
        palace(c, palX, gY, rec);
        palm(c, 0.03 * W, gY, 1.35 * uy, 0.12);
        palm(c, 0.27 * W, gY, 1.05 * uy, -0.1);
        palm(c, 0.94 * W, gY, 1.25 * uy, -0.14);
        c.restore();
      }

      function buildLayers() {
        back.width = city.width = dune.width = cv.width; back.height = city.height = dune.height = cv.height;
        var b = back.getContext('2d'), c = city.getContext('2d'), d = dune.getContext('2d'), i, x;
        b.setTransform(DPR, 0, 0, DPR, 0, 0); c.setTransform(DPR, 0, 0, DPR, 0, 0); d.setTransform(DPR, 0, 0, DPR, 0, 0);
        var gY = Lx.groundY, ux = Lx.cuX, uy = Lx.cuY;
        // warm desert afterglow above the rooftops
        var hz = b.createLinearGradient(0, gY - 4.5 * uy, 0, gY);
        hz.addColorStop(0, hexA(primary, 0)); hz.addColorStop(0.55, hexA(primary, 0.08)); hz.addColorStop(1, hexA(accent, 0.2));
        b.fillStyle = hz; b.fillRect(0, gY - 4.5 * uy, W, 4.5 * uy);
        // a faint milky way
        b.save(); b.translate(W * 0.5, H * 0.42); b.rotate(-0.32);
        var mw = b.createLinearGradient(0, -H * 0.12, 0, H * 0.12);
        mw.addColorStop(0, hexA(glow, 0)); mw.addColorStop(0.5, hexA(glow, 0.055)); mw.addColorStop(1, hexA(glow, 0));
        b.fillStyle = mw; b.fillRect(-W, -H * 0.12, W * 2, H * 0.24);
        for (i = 0; i < 130; i++) {
          b.fillStyle = 'rgba(255,255,255,' + rnd(0.1, 0.45).toFixed(2) + ')';
          b.beginPath(); b.arc(rnd(-0.75, 0.75) * Math.max(W, H), (Math.random() + Math.random() + Math.random() - 1.5) * H * 0.06, rnd(0.4, 1.1) * Math.max(0.8, unit), 0, TAU); b.fill();
        }
        b.restore();
        for (i = 0; i < 90; i++) {
          b.fillStyle = 'rgba(255,255,255,' + rnd(0.15, 0.6).toFixed(2) + ')';
          b.beginPath(); b.arc(Math.random() * W, Math.random() * (gY - 1.5 * uy), rnd(0.4, 1.25), 0, TAU); b.fill();
        }
        // the big moon rising behind the domes
        var mx = Lx.mx, my = Lx.my, mr = Lx.mr;
        var mh = b.createRadialGradient(mx, my, mr * 0.9, mx, my, mr * 3.2);
        mh.addColorStop(0, 'rgba(255,240,205,.3)'); mh.addColorStop(0.3, 'rgba(255,226,180,.1)'); mh.addColorStop(1, 'rgba(255,226,180,0)');
        b.fillStyle = mh; b.fillRect(mx - mr * 3.2, my - mr * 3.2, mr * 6.4, mr * 6.4);
        var md = b.createRadialGradient(mx - mr * 0.3, my - mr * 0.35, mr * 0.1, mx, my, mr);
        md.addColorStop(0, '#FFFDF0'); md.addColorStop(0.6, '#FCEFCB'); md.addColorStop(1, '#EED7A0');
        b.fillStyle = md; b.beginPath(); b.arc(mx, my, mr, 0, TAU); b.fill();
        b.fillStyle = 'rgba(205,180,130,.22)';
        [[-0.3, -0.2, 0.25, 0.19], [0.24, 0.08, 0.3, 0.22], [-0.06, 0.45, 0.15, 0.1], [0.4, -0.38, 0.12, 0.1], [-0.45, 0.22, 0.1, 0.08]].forEach(function (q) {
          b.beginPath(); b.ellipse(mx + q[0] * mr, my + q[1] * mr, q[2] * mr, q[3] * mr, 0.3, 0, TAU); b.fill();
        });
        b.strokeStyle = 'rgba(255,255,240,.6)'; b.lineWidth = Math.max(1, mr * 0.025);
        b.beginPath(); b.arc(mx, my, mr * 0.985, 0, TAU); b.stroke();
        // far city: a soft blue-violet skyline
        WIN.length = 0;
        seed = 97;
        var fb = gY - 0.3 * uy;
        b.fillStyle = FAR;
        x = -0.3 * ux;
        while (x < W + ux) {
          var w = sr(0.4, 0.85) * ux, h = sr(0.45, 1.25) * uy, k = srnd();
          b.beginPath(); b.rect(x, fb - h, w, h + uy);
          if (k < 0.34) onion(b, x + w / 2, fb - h + 1, w * 0.33, w * 0.85);
          else if (k < 0.52) { b.rect(x + w * 0.42, fb - h - 0.9 * uy, w * 0.16, 0.9 * uy + 2); onion(b, x + w / 2, fb - h - 0.9 * uy + 1, w * 0.12, w * 0.36); }
          b.fill();
          if (srnd() < 0.7) win(true, x + w * sr(0.3, 0.7), fb - h * sr(0.35, 0.7), Math.max(2, 0.07 * ux), Math.max(3, 0.1 * uy), true);
          x += w * sr(0.85, 1.1);
        }
        // near city: moonlit rim, then the silhouettes, then the dark (unlit) windows
        nearCity(c, Math.max(1.5, 2.2 * unit), -Math.max(1, 1.4 * unit), rimCol, false);
        nearCity(c, 0, 0, NEAR, true);
        c.fillStyle = WIN_DK; c.beginPath();
        for (i = 0; i < WIN.length; i++) if (!WIN[i].far) arch(c, WIN[i].x, WIN[i].y, WIN[i].w, WIN[i].h);
        c.fill();
        // dunes (front)
        function dy1(xx) { return gY - 0.06 * uy + 0.16 * uy * Math.sin(xx / W * 3.2 + 0.4) + 0.05 * uy * Math.sin(xx / W * 9 + 1.3); }
        function dy2(xx) { return gY + 0.3 * uy + 0.2 * uy * Math.sin(xx / W * 2.4 + 2.2) + 0.05 * uy * Math.sin(xx / W * 7.5); }
        [[dy1, '#2C1D40', '#140C22', 0.3], [dy2, '#221632', '#0C0716', 0.22]].forEach(function (D) {
          var g = d.createLinearGradient(0, gY - 0.3 * uy, 0, H);
          g.addColorStop(0, D[1]); g.addColorStop(1, D[2]);
          d.fillStyle = g; d.beginPath(); d.moveTo(-5, H + 5);
          for (var xx = -5; xx <= W + 10; xx += 6) d.lineTo(xx, D[0](xx));
          d.lineTo(W + 10, H + 5); d.closePath(); d.fill();
          d.strokeStyle = 'rgba(255,214,165,' + D[3] + ')'; d.lineWidth = Math.max(1, 1.6 * unit); d.beginPath();
          for (xx = -5; xx <= W + 10; xx += 6) { if (xx === -5) d.moveTo(xx, D[0](xx)); else d.lineTo(xx, D[0](xx)); }
          d.stroke();
        });
        // light-up order: a wave spreading out from under the carpet
        var wx = Lx.winX;
        for (i = 0; i < WIN.length; i++) WIN[i].d = ms(T.win[0]) + Math.abs(WIN[i].x - wx) / W * ms(T.win[1]) + rnd(0, 110);
        // super: paper lanterns released from the rooftops
        LAN = [];
        if (T.lant) {
          var LX = [0.07, 0.19, 0.31, 0.62, 0.84, 0.93, 0.25, 0.71, 0.13, 0.38, 0.55, 0.78, 0.47, 0.97];
          for (i = 0; i < LX.length; i++)
            LAN.push({ x: LX[i] * W, y: gY - sr(0.55, 1.25) * uy, at: ms(T.lant[0]) + i * ms(T.lant[1]) * (i % 2 ? 1.15 : 0.85),
                       sp: sr(0.075, 0.11) * H, ph: sr(0, TAU), sz: sr(0.75, 1.15), v: i % 3 });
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

      // ─── sprites (off-DOM) ───
      function mkGlow(c0, c1, c2, c3) {
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, c0); gr.addColorStop(0.2, c1); gr.addColorStop(0.5, c2); gr.addColorStop(1, c3);
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
      }
      var sprGold = mkGlow('rgba(255,255,236,1)', 'rgba(255,230,150,.8)', hexA(trailCol, 0.25), hexA(trailCol, 0));
      var sprWarm = mkGlow('rgba(255,248,215,1)', 'rgba(255,214,130,.7)', 'rgba(255,170,80,.18)', 'rgba(255,170,80,0)');
      var sprCool = mkGlow('rgba(255,255,255,1)', 'rgba(230,240,255,.7)', hexA(glow, 0.2), hexA(glow, 0));

      // the carpet's woven top (flat texture, mapped onto the rippling carpet slice by slice)
      var TW = 512, TH = 200;
      var tex = document.createElement('canvas'); tex.width = TW; tex.height = TH;
      (function paintTex() {
        var g = tex.getContext('2d'), i, x, y;
        g.lineJoin = 'round'; g.lineCap = 'round';
        // outer gold band
        g.fillStyle = GOLD; g.fillRect(0, 0, TW, TH);
        g.strokeStyle = GOLD_DK; g.lineWidth = 2.5; g.strokeRect(3, 3, TW - 6, TH - 6); g.strokeRect(17, 17, TW - 34, TH - 34);
        g.fillStyle = fieldCol;
        for (x = 24; x < TW - 12; x += 24) { diamond(g, x, 10, 5, 5); diamond(g, x, TH - 10, 5, 5); }
        for (y = 30; y < TH - 20; y += 24) { diamond(g, 10, y, 5, 5); diamond(g, TW - 10, y, 5, 5); }
        // blue band with a gold zigzag
        g.fillStyle = bandCol; g.fillRect(19, 19, TW - 38, TH - 38);
        g.strokeStyle = GOLD; g.lineWidth = 3; g.beginPath();
        for (x = 22, i = 0; x <= TW - 22; x += 10, i++) { g.lineTo(x, i % 2 ? 25 : 35); }
        g.stroke(); g.beginPath();
        for (x = 22, i = 0; x <= TW - 22; x += 10, i++) { g.lineTo(x, TH - (i % 2 ? 25 : 35)); }
        g.stroke(); g.beginPath();
        for (y = 22, i = 0; y <= TH - 22; y += 10, i++) { g.lineTo(i % 2 ? 25 : 35, y); }
        g.stroke(); g.beginPath();
        for (y = 22, i = 0; y <= TH - 22; y += 10, i++) { g.lineTo(TW - (i % 2 ? 25 : 35), y); }
        g.stroke();
        g.fillStyle = GOLD_LT; g.fillRect(40, 40, TW - 80, TH - 80);
        // field with a soft lozenge lattice
        g.fillStyle = fieldCol; g.fillRect(44, 44, TW - 88, TH - 88);
        g.save(); g.beginPath(); g.rect(44, 44, TW - 88, TH - 88); g.clip();
        g.strokeStyle = hexA(fieldDk, 0.8); g.lineWidth = 2;
        g.beginPath();
        for (x = -TH; x < TW + TH; x += 30) { g.moveTo(x, 44); g.lineTo(x + TH, 44 + TH); g.moveTo(x, 44 + TH); g.lineTo(x + TH, 44); }
        g.stroke();
        g.fillStyle = hexA(fieldLt, 0.85);
        for (x = 44; x < TW - 40; x += 30) for (y = 44; y < TH - 40; y += 30) { g.beginPath(); g.arc(x + 15, y + 15, 2.4, 0, TAU); g.fill(); }
        g.restore();
        // corner fans
        [[44, 44, 0], [TW - 44, 44, Math.PI / 2], [TW - 44, TH - 44, Math.PI], [44, TH - 44, -Math.PI / 2]].forEach(function (q) {
          g.save(); g.translate(q[0], q[1]); g.rotate(q[2]);
          g.fillStyle = GOLD; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 30, 0, Math.PI / 2); g.closePath(); g.fill();
          g.fillStyle = bandCol; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 21, 0, Math.PI / 2); g.closePath(); g.fill();
          g.fillStyle = accent; g.beginPath(); g.arc(8, 8, 5, 0, TAU); g.fill();
          g.restore();
        });
        // central medallion: an elongated hexagon with an eight-point star
        var mx = TW / 2, my = TH / 2;
        function hexa(hw, hh, nk) { g.beginPath(); g.moveTo(mx - hw, my); g.lineTo(mx - hw + nk, my - hh); g.lineTo(mx + hw - nk, my - hh); g.lineTo(mx + hw, my); g.lineTo(mx + hw - nk, my + hh); g.lineTo(mx - hw + nk, my + hh); g.closePath(); }
        hexa(150, 52, 62); g.fillStyle = GOLD; g.fill();
        hexa(142, 46, 58); g.fillStyle = bandCol; g.fill();
        hexa(112, 34, 46); g.fillStyle = fieldDk; g.fill(); g.strokeStyle = GOLD; g.lineWidth = 3.5; g.stroke();
        // gold teardrops at the medallion's tips
        [-1, 1].forEach(function (sd) {
          g.save(); g.translate(mx + sd * 150, my); g.scale(sd, 1);
          g.fillStyle = GOLD; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(14, -14, 26, 0); g.quadraticCurveTo(14, 14, 0, 0); g.fill();
          g.fillStyle = accent; g.beginPath(); g.arc(14, 0, 3.5, 0, TAU); g.fill();
          g.restore();
          g.fillStyle = GOLD_LT; g.beginPath(); g.arc(mx + sd * 78, my, 6, 0, TAU); g.fill();
          g.fillStyle = glow; g.beginPath(); g.arc(mx + sd * 78, my, 3, 0, TAU); g.fill();
        });
        var sg = g.createRadialGradient(mx - 8, my - 10, 2, mx, my, 40);
        sg.addColorStop(0, '#FFFBE6'); sg.addColorStop(0.5, mixHex(GOLD, accent, 0.4)); sg.addColorStop(1, GOLD_DK);
        g.fillStyle = sg; g.beginPath();
        for (i = 0; i < 16; i++) { var a = i / 16 * TAU, rr = i % 2 ? 20 : 38; if (i) g.lineTo(mx + Math.cos(a) * rr, my + Math.sin(a) * rr); else g.moveTo(mx + rr, my); }
        g.closePath(); g.fill(); g.strokeStyle = GOLD_DK; g.lineWidth = 2; g.stroke();
        g.fillStyle = mixHex(glow, '#FFFFFF', 0.2); g.beginPath(); g.arc(mx, my, 10, 0, TAU); g.fill();
        g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(mx - 3, my - 4, 3.5, 0, TAU); g.fill();
        // soft sheen toward the back edge
        var sh = g.createLinearGradient(0, 0, 0, TH);
        sh.addColorStop(0, 'rgba(255,245,225,.16)'); sh.addColorStop(0.5, 'rgba(255,245,225,0)'); sh.addColorStop(1, 'rgba(40,0,30,.14)');
        g.fillStyle = sh; g.fillRect(0, 0, TW, TH);
        function diamond(c, x0, y0, rx, ry) { c.beginPath(); c.moveTo(x0 - rx, y0); c.lineTo(x0, y0 - ry); c.lineTo(x0 + rx, y0); c.lineTo(x0, y0 + ry); c.closePath(); c.fill(); }
      })();

      // paper lantern sprites (super)
      var lanSpr = [];
      if (isSuper) {
        [mixHex('#FF6E4A', primary, 0.25), mixHex('#FFB43E', accent, 0.4), mixHex('#FF5FA5', primary, 0.35)].forEach(function (col) {
          var c = document.createElement('canvas'); c.width = 64; c.height = 88;
          var g = c.getContext('2d');
          g.translate(32, 44);
          var bg = g.createRadialGradient(0, 6, 2, 0, 0, 30);
          bg.addColorStop(0, '#FFF8D8'); bg.addColorStop(0.45, mixHex(col, '#FFE9A8', 0.45)); bg.addColorStop(1, col);
          g.fillStyle = bg; g.beginPath(); g.ellipse(0, 0, 24, 29, 0, 0, TAU); g.fill();
          g.strokeStyle = hexA(mixHex(col, '#5A1010', 0.5), 0.55); g.lineWidth = 1.6;
          [-14, -5, 5, 14].forEach(function (xx) { g.beginPath(); g.moveTo(xx * 0.55, -28); g.quadraticCurveTo(xx * 1.55, 0, xx * 0.55, 28); g.stroke(); });
          g.fillStyle = '#5A2414'; g.fillRect(-11, -33, 22, 6); g.fillRect(-11, 27, 22, 6);
          g.fillStyle = GOLD; g.fillRect(-11, -29, 22, 2); g.fillRect(-11, 29, 22, 2);
          g.strokeStyle = GOLD; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 33); g.lineTo(0, 40); g.stroke();
          g.fillStyle = col; g.beginPath(); g.ellipse(0, 42, 3, 4, 0, 0, TAU); g.fill();
          g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(-9, -10, 4, 9, 0.2, 0, TAU); g.fill();
          lanSpr.push(c);
        });
      }

      fit();
      window.addEventListener('resize', fit);

      // twinkling sky stars
      var bgStars = [];
      for (var bs = 0; bs < 28; bs++)
        bgStars.push({ x: Math.random(), y: Math.random(), tw: rnd(0, TAU), rate: rnd(2, 5), size: rnd(0.8, 2.2), col: bs % 3 === 0 ? glow : bs % 4 === 0 ? accent : '#FFFFFF' });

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

      function glowDot(img, x, y, r, a) {
        if (a <= 0 || r <= 0) return;
        ctx.globalAlpha = a > 1 ? 1 : a;
        ctx.drawImage(img, x - r, y - r, r * 2, r * 2);
        ctx.globalAlpha = 1;
      }

      // ─── the carpet: NS slices along a bent, rippling strip; front edge F, back edge B ───
      var NS = 26;
      var SFx = new Float64Array(NS + 1), SFy = new Float64Array(NS + 1), SBx = new Float64Array(NS + 1), SBy = new Float64Array(NS + 1);
      var SA = new Float64Array(NS + 1), SSh = new Float64Array(NS + 1);
      var cDep = 0, cSkew = 0;
      function shapeCarpet(Cx, Cy, th0, kap, Lc, t, waveA) {
        var j;
        cDep = 0.27 * Lc; cSkew = 0.09 * Lc;
        for (j = 0; j <= NS; j++) {
          var u = j / NS, sg = (u - 0.5) * Lc, a = th0 + kap * sg, x, y;
          if (Math.abs(kap) < 1e-6) { x = Cx + sg * Math.cos(th0); y = Cy + sg * Math.sin(th0); }
          else { x = Cx + (Math.sin(a) - Math.sin(th0)) / kap; y = Cy + (Math.cos(th0) - Math.cos(a)) / kap; }
          var ph = 2.4 * Math.PI * u + t * 0.0095, env = 0.45 + 0.9 * (1 - u), w = waveA * Lc * env * Math.sin(ph);
          SFx[j] = x + Math.sin(a) * w; SFy[j] = y - Math.cos(a) * w; SSh[j] = Math.cos(ph) * env * clamp01(waveA / 0.02);
        }
        for (j = 0; j <= NS; j++) {
          var p = j > 0 ? j - 1 : 0, n = j < NS ? j + 1 : NS;
          var a2 = Math.atan2(SFy[n] - SFy[p], SFx[n] - SFx[p]), c = Math.cos(a2), s = Math.sin(a2);
          SA[j] = a2;
          SBx[j] = SFx[j] + s * cDep + c * cSkew; SBy[j] = SFy[j] - c * cDep + s * cSkew;
        }
      }
      function drawCarpet(Lc, t) {
        var j, th = 0.03 * Lc;
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        // magic glow under the carpet
        ctx.globalCompositeOperation = 'lighter';
        var mj = NS >> 1;
        glowDot(sprGold, (SFx[mj] + SBx[mj]) / 2, (SFy[mj] + SBy[mj]) / 2 + 0.06 * Lc, 0.75 * Lc, 0.32);
        ctx.globalCompositeOperation = 'source-over';
        // woven thickness along the front edge
        ctx.beginPath();
        for (j = 0; j <= NS; j++) ctx.lineTo(SFx[j], SFy[j]);
        for (j = NS; j >= 0; j--) ctx.lineTo(SFx[j] - Math.sin(SA[j]) * th, SFy[j] + Math.cos(SA[j]) * th);
        ctx.closePath();
        ctx.fillStyle = GOLD_DK; ctx.fill();
        ctx.strokeStyle = OUTL; ctx.lineWidth = Math.max(1.2, 0.012 * Lc); ctx.stroke();
        // top surface, texture mapped slice by slice
        var du0 = TW / NS;
        for (j = 0; j < NS; j++) {
          var u0 = j * du0, du = du0 + (j < NS - 1 ? 1.5 : 0);
          var ax = (SBx[j + 1] - SBx[j]) / du0, ay = (SBy[j + 1] - SBy[j]) / du0;
          var bx = (SFx[j] - SBx[j]) / TH, by = (SFy[j] - SBy[j]) / TH;
          ctx.setTransform(DPR * ax, DPR * ay, DPR * bx, DPR * by, DPR * (SBx[j] - u0 * ax), DPR * (SBy[j] - u0 * ay));
          ctx.drawImage(tex, u0, 0, du, TH, u0, 0, du, TH);
        }
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        // the ripple catches the moonlight
        for (j = 0; j < NS; j++) {
          var sh = (SSh[j] + SSh[j + 1]) * 0.5;
          if (Math.abs(sh) < 0.05) continue;
          ctx.fillStyle = sh > 0 ? 'rgba(255,240,215,' + (0.17 * sh).toFixed(3) + ')' : 'rgba(35,0,30,' + (-0.3 * sh).toFixed(3) + ')';
          ctx.beginPath(); ctx.moveTo(SBx[j], SBy[j]); ctx.lineTo(SBx[j + 1], SBy[j + 1]); ctx.lineTo(SFx[j + 1], SFy[j + 1]); ctx.lineTo(SFx[j], SFy[j]); ctx.closePath(); ctx.fill();
        }
        ctx.beginPath();
        for (j = 0; j <= NS; j++) ctx.lineTo(SBx[j], SBy[j]);
        for (j = NS; j >= 0; j--) ctx.lineTo(SFx[j], SFy[j]);
        ctx.closePath();
        ctx.strokeStyle = OUTL; ctx.lineWidth = Math.max(1.2, 0.012 * Lc); ctx.stroke();
        tassels(NS, 1, Lc, t); tassels(0, -1, Lc, t);
      }
      function tassels(j, dir, Lc, t) {
        var a = SA[j], dx = Math.cos(a) * dir, dy = Math.sin(a) * dir + 0.45, dl = Math.sqrt(dx * dx + dy * dy);
        dx /= dl; dy /= dl;
        for (var m = 0; m < 5; m++) {
          var f = (m + 0.5) / 5, x0 = lerp(SBx[j], SFx[j], f), y0 = lerp(SBy[j], SFy[j], f);
          var sw = 0.35 * Math.sin(t * 0.011 + m * 1.3 + (dir > 0 ? 0 : 2.1));
          var c = Math.cos(sw), s = Math.sin(sw), ex = dx * c - dy * s, ey = dx * s + dy * c;
          var l1 = 0.035 * Lc, l2 = 0.06 * Lc, wd = 0.022 * Lc;
          var x1 = x0 + ex * l1, y1 = y0 + ey * l1, x2 = x1 + ex * l2, y2 = y1 + ey * l2;
          ctx.strokeStyle = GOLD_DK; ctx.lineWidth = Math.max(1, 0.01 * Lc);
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(x1, y1);
          ctx.quadraticCurveTo(x1 + ex * l2 * 0.5 - ey * wd, y1 + ey * l2 * 0.5 + ex * wd, x2, y2);
          ctx.quadraticCurveTo(x1 + ex * l2 * 0.5 + ey * wd, y1 + ey * l2 * 0.5 - ex * wd, x1, y1);
          ctx.fillStyle = GOLD; ctx.fill(); ctx.strokeStyle = GOLD_DK; ctx.lineWidth = Math.max(0.8, 0.006 * Lc); ctx.stroke();
          ctx.fillStyle = m % 2 ? accent : fieldCol; ctx.beginPath(); ctx.arc(x1, y1, Math.max(1.2, 0.012 * Lc), 0, TAU); ctx.fill();
        }
      }

      // ─── the kitten (kitten units: seat at the origin, up = −y, height ≈ 1) ───
      var KS_ = { mode: 'open', open: 1, mouth: 0, ears: 0, wave: 0, waveA: 0, tail: 0, scarf: 0, flutter: 0, lx: 0, ly: 0 };
      function kEarPath(side, back, inset) {
        ctx.save(); ctx.translate(side * 0.2, -0.78); ctx.rotate(side * (0.3 + 0.55 * back)); ctx.scale(side, 1);
        var k = 1 - inset;
        ctx.moveTo(-0.12 * k, 0.05);
        ctx.quadraticCurveTo(-0.08 * k, -0.12 * k, -0.015, -0.215 * k);
        ctx.quadraticCurveTo(0.012, -0.24 * k, 0.036 * k, -0.205 * k);
        ctx.quadraticCurveTo(0.095 * k, -0.1 * k, 0.13 * k, 0.05);
        ctx.closePath();
        ctx.restore();
      }
      function kHead() { ctx.moveTo(0.345, -0.6); ctx.ellipse(0, -0.6, 0.345, 0.28, 0, 0, TAU); }
      function kCheeks() {
        for (var sd = -1; sd <= 1; sd += 2) {
          ctx.moveTo(sd * 0.29, -0.67); ctx.lineTo(sd * 0.43, -0.55); ctx.lineTo(sd * 0.33, -0.52); ctx.lineTo(sd * 0.41, -0.45); ctx.lineTo(sd * 0.26, -0.42); ctx.closePath();
        }
      }
      function kBody() {
        ctx.moveTo(0.27, -0.2); ctx.ellipse(0, -0.2, 0.27, 0.21, 0, 0, TAU);
        ctx.moveTo(-0.1, -0.045); ctx.ellipse(-0.2, -0.045, 0.1, 0.055, 0, 0, TAU);
        ctx.moveTo(0.3, -0.045); ctx.ellipse(0.2, -0.045, 0.1, 0.055, 0, 0, TAU);
      }
      function drawKitten(x, y, ang, ks, st, t) {
        var i, sd;
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(ks, ks);
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        // scarf tails streaming back (behind)
        var kx = -0.19, ky = -0.35;
        for (var rb = 0; rb < 2; rb++) {
          var len = (0.34 - rb * 0.08) * (0.75 + 0.25 * st.flutter), amp = 0.03 + 0.04 * st.flutter, droop = 0.05 + 0.12 * (1 - st.flutter);
          ctx.beginPath();
          var pts = [];
          for (i = 0; i <= 8; i++) {
            var u = i / 8;
            pts.push([kx - u * len, ky + u * u * droop + rb * 0.06 * u + Math.sin(t * 0.016 - u * 4.5 + rb * 1.7) * amp * u]);
          }
          for (i = 0; i <= 8; i++) ctx.lineTo(pts[i][0], pts[i][1] - (0.034 - 0.012 * i / 8));
          for (i = 8; i >= 0; i--) ctx.lineTo(pts[i][0], pts[i][1] + (0.034 - 0.012 * i / 8));
          ctx.closePath();
          ctx.fillStyle = rb ? scarfDk : scarfCol; ctx.fill();
          ctx.strokeStyle = KC.line; ctx.lineWidth = 0.018; ctx.stroke();
        }
        // tail curling up on the left
        ctx.save(); ctx.translate(-0.17, -0.08); ctx.rotate(st.tail);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-0.24, 0.02, -0.36, -0.2, -0.28, -0.38); ctx.quadraticCurveTo(-0.24, -0.47, -0.15, -0.44);
        ctx.strokeStyle = KC.line; ctx.lineWidth = 0.13; ctx.stroke();
        ctx.strokeStyle = KC.coat; ctx.lineWidth = 0.08; ctx.stroke();
        ctx.setLineDash([0.03, 0.06]); ctx.strokeStyle = KC.stripe; ctx.lineWidth = 0.08; ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = KC.white; ctx.beginPath(); ctx.arc(-0.15, -0.44, 0.04, 0, TAU); ctx.fill();
        ctx.restore();
        // silhouette: outline pass, then fills
        ctx.beginPath(); kBody(); kHead(); kCheeks(); kEarPath(-1, st.ears, 0); kEarPath(1, st.ears, 0);
        ctx.strokeStyle = KC.line; ctx.lineWidth = 0.05; ctx.stroke();
        var bg = ctx.createRadialGradient(-0.08, -0.3, 0.02, 0, -0.18, 0.3);
        bg.addColorStop(0, KC.light); bg.addColorStop(0.55, KC.coat); bg.addColorStop(1, KC.shade);
        ctx.fillStyle = bg; ctx.beginPath(); kBody(); ctx.fill();
        var hg = ctx.createRadialGradient(-0.1, -0.74, 0.02, 0, -0.6, 0.4);
        hg.addColorStop(0, KC.light); hg.addColorStop(0.5, KC.coat); hg.addColorStop(1, KC.shade);
        ctx.fillStyle = hg;
        ctx.beginPath(); kEarPath(-1, st.ears, 0); ctx.fill();
        ctx.beginPath(); kEarPath(1, st.ears, 0); ctx.fill();
        ctx.beginPath(); kCheeks(); ctx.fill();
        ctx.beginPath(); kHead(); ctx.fill();
        // inner ears
        ctx.fillStyle = KC.earIn; ctx.beginPath(); kEarPath(-1, st.ears, 0.42); kEarPath(1, st.ears, 0.42); ctx.fill();
        // chest bib + white socks
        ctx.save(); ctx.beginPath(); ctx.ellipse(0, -0.2, 0.27, 0.21, 0, 0, TAU); ctx.clip();
        ctx.fillStyle = KC.white; ctx.beginPath(); ctx.moveTo(-0.15, -0.42);
        ctx.quadraticCurveTo(-0.17, -0.18, -0.06, -0.06); ctx.lineTo(0.06, -0.06); ctx.quadraticCurveTo(0.17, -0.18, 0.15, -0.42); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = KC.stripe; ctx.lineWidth = 0.035;
        for (sd = -1; sd <= 1; sd += 2) {
          ctx.beginPath(); ctx.moveTo(sd * 0.27, -0.27); ctx.quadraticCurveTo(sd * 0.21, -0.25, sd * 0.19, -0.2); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(sd * 0.27, -0.17); ctx.quadraticCurveTo(sd * 0.22, -0.15, sd * 0.2, -0.1); ctx.stroke();
        }
        ctx.restore();
        ctx.fillStyle = KC.white;
        for (sd = -1; sd <= 1; sd += 2) { ctx.beginPath(); ctx.ellipse(sd * 0.2, -0.045, 0.098, 0.053, 0, 0, TAU); ctx.fill(); }
        // scarf band + knot
        ctx.beginPath(); ctx.moveTo(-0.25, -0.405); ctx.quadraticCurveTo(0, -0.33, 0.25, -0.405); ctx.lineTo(0.235, -0.335); ctx.quadraticCurveTo(0, -0.26, -0.235, -0.335); ctx.closePath();
        ctx.fillStyle = scarfCol; ctx.fill(); ctx.strokeStyle = KC.line; ctx.lineWidth = 0.018; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.75)';
        for (i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(i * 0.09, -0.33 - Math.abs(i) * 0.012 * (i * i), 0.014, 0, TAU); ctx.fill(); }
        ctx.fillStyle = scarfDk; ctx.beginPath(); ctx.arc(kx, ky, 0.045, 0, TAU); ctx.fill(); ctx.stroke();
        // head markings
        ctx.strokeStyle = KC.stripe; ctx.lineWidth = 0.034;
        ctx.beginPath(); ctx.moveTo(0, -0.87); ctx.lineTo(0, -0.79);
        ctx.moveTo(-0.075, -0.85); ctx.lineTo(-0.058, -0.782); ctx.moveTo(0.075, -0.85); ctx.lineTo(0.058, -0.782);
        for (sd = -1; sd <= 1; sd += 2) { ctx.moveTo(sd * 0.335, -0.63); ctx.lineTo(sd * 0.27, -0.61); ctx.moveTo(sd * 0.34, -0.57); ctx.lineTo(sd * 0.28, -0.565); }
        ctx.stroke();
        ctx.fillStyle = KC.white;
        ctx.beginPath(); ctx.ellipse(-0.068, -0.5, 0.098, 0.072, 0, 0, TAU); ctx.ellipse(0.068, -0.5, 0.098, 0.072, 0, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.ellipse(0, -0.455, 0.075, 0.045, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.ellipse(-0.15, -0.78, 0.07, 0.03, -0.4, 0, TAU); ctx.fill();
        // blush
        ctx.fillStyle = KC.blush;
        ctx.beginPath(); ctx.ellipse(-0.225, -0.5, 0.062, 0.034, 0, 0, TAU); ctx.ellipse(0.225, -0.5, 0.062, 0.034, 0, 0, TAU); ctx.fill();
        // eyes
        kEye(-0.14, -0.615, -1, st); kEye(0.14, -0.615, 1, st);
        // nose + mouth
        ctx.fillStyle = KC.nose; ctx.beginPath();
        ctx.moveTo(-0.034, -0.552); ctx.quadraticCurveTo(0, -0.566, 0.034, -0.552); ctx.quadraticCurveTo(0.022, -0.526, 0, -0.52); ctx.quadraticCurveTo(-0.022, -0.526, -0.034, -0.552); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(-0.01, -0.551, 0.011, 0.006, 0, 0, TAU); ctx.fill();
        var mo = st.mouth;
        if (mo > 0.05) {
          ctx.beginPath(); ctx.moveTo(-0.06, -0.497); ctx.quadraticCurveTo(0, -0.48, 0.06, -0.497);
          ctx.quadraticCurveTo(0.03, -0.49 + 0.13 * mo, 0, -0.49 + 0.13 * mo); ctx.quadraticCurveTo(-0.03, -0.49 + 0.13 * mo, -0.06, -0.497); ctx.closePath();
          ctx.fillStyle = KC.mouth; ctx.fill();
          ctx.save(); ctx.clip(); ctx.fillStyle = KC.tongue; ctx.beginPath(); ctx.ellipse(0, -0.49 + 0.13 * mo, 0.045, 0.045 * mo + 0.01, 0, 0, TAU); ctx.fill(); ctx.restore();
          ctx.strokeStyle = KC.line; ctx.lineWidth = 0.016; ctx.stroke();
        }
        ctx.strokeStyle = KC.line; ctx.lineWidth = 0.018;
        ctx.beginPath(); ctx.moveTo(0, -0.52); ctx.lineTo(0, -0.5);
        ctx.moveTo(0, -0.5); ctx.quadraticCurveTo(-0.03, -0.468, -0.062, -0.497);
        ctx.moveTo(0, -0.5); ctx.quadraticCurveTo(0.03, -0.468, 0.062, -0.497); ctx.stroke();
        // whiskers
        ctx.strokeStyle = 'rgba(255,250,235,.8)'; ctx.lineWidth = 0.011;
        ctx.beginPath();
        for (sd = -1; sd <= 1; sd += 2) for (i = 0; i < 3; i++) { ctx.moveTo(sd * 0.2, -0.52 + i * 0.022); ctx.lineTo(sd * 0.42, -0.555 + i * 0.045); }
        ctx.stroke();
        // front paws (the right one may be up, waving)
        var wv = st.wave;
        for (sd = -1; sd <= 1; sd += 2) {
          if (sd === 1 && wv > 0.02) continue;
          ctx.beginPath(); ctx.ellipse(sd * 0.1, -0.03, 0.075, 0.058, 0, 0, TAU);
          ctx.fillStyle = KC.white; ctx.fill(); ctx.strokeStyle = KC.line; ctx.lineWidth = 0.02; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(sd * 0.1 - 0.022, -0.02); ctx.lineTo(sd * 0.1 - 0.022, 0.0); ctx.moveTo(sd * 0.1 + 0.022, -0.02); ctx.lineTo(sd * 0.1 + 0.022, 0.0);
          ctx.lineWidth = 0.013; ctx.stroke();
        }
        if (wv > 0.02) {
          var shx = 0.15, shy = -0.3;
          var a0 = Math.atan2(0.27, -0.05), a1 = Math.atan2(-0.33, 0.31) + st.waveA;
          var aa = lerp(a0, a1, wv), ll = lerp(0.275, 0.45, Math.min(1, wv));
          var px = shx + Math.cos(aa) * ll, py = shy + Math.sin(aa) * ll;
          ctx.beginPath(); ctx.moveTo(shx, shy); ctx.lineTo(px, py);
          ctx.strokeStyle = KC.line; ctx.lineWidth = 0.15; ctx.stroke();
          ctx.strokeStyle = KC.coat; ctx.lineWidth = 0.1; ctx.stroke();
          ctx.strokeStyle = KC.stripe; ctx.lineWidth = 0.03;
          ctx.beginPath();
          for (i = 1; i <= 2; i++) {
            var qx = lerp(shx, px, 0.3 + i * 0.18), qy = lerp(shy, py, 0.3 + i * 0.18), nx = -Math.sin(aa) * 0.045, ny = Math.cos(aa) * 0.045;
            ctx.moveTo(qx - nx, qy - ny); ctx.lineTo(qx + nx, qy + ny);
          }
          ctx.stroke();
          ctx.beginPath(); ctx.arc(px, py, 0.085, 0, TAU);
          ctx.fillStyle = KC.white; ctx.fill(); ctx.strokeStyle = KC.line; ctx.lineWidth = 0.02; ctx.stroke();
          ctx.fillStyle = KC.pad;
          ctx.beginPath(); ctx.ellipse(px, py + 0.022, 0.038, 0.03, 0, 0, TAU); ctx.fill();
          for (i = -1; i <= 1; i++) { ctx.beginPath(); ctx.arc(px + i * 0.034, py - 0.03 - (i === 0 ? 0.012 : 0), 0.016, 0, TAU); ctx.fill(); }
        }
        ctx.restore();
      }
      function kEye(ex, ey, side, st) {
        ctx.strokeStyle = KC.line; ctx.lineCap = 'round';
        if (st.mode === 'happy') {
          ctx.lineWidth = 0.028;
          ctx.beginPath(); ctx.arc(ex, ey + 0.035, 0.062, Math.PI + 0.4, TAU - 0.4); ctx.stroke();
          return;
        }
        if (st.mode === 'squeeze') {
          ctx.lineWidth = 0.028;
          ctx.beginPath(); ctx.moveTo(ex - side * 0.055, ey - 0.05); ctx.lineTo(ex + side * 0.045, ey); ctx.lineTo(ex - side * 0.055, ey + 0.045); ctx.stroke();
          return;
        }
        var o = Math.max(0.05, Math.min(1, st.open));
        if (o < 0.2) {
          ctx.lineWidth = 0.026;
          ctx.beginPath(); ctx.arc(ex, ey - 0.02, 0.06, 0.4, Math.PI - 0.4); ctx.stroke();
          return;
        }
        var rx = 0.088, ry = 0.104 * o;
        ctx.save();
        ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0, 0, TAU); ctx.clip();
        var ig = ctx.createRadialGradient(ex, ey + 0.06, 0.01, ex, ey + 0.02, 0.12);
        ig.addColorStop(0, KC.irisLt); ig.addColorStop(0.45, KC.iris); ig.addColorStop(1, KC.irisDk);
        ctx.fillStyle = ig; ctx.fillRect(ex - rx, ey - ry, rx * 2, ry * 2);
        var px = ex + st.lx * 0.02, py = ey + st.ly * 0.02 - 0.008;
        ctx.fillStyle = '#100A0A'; ctx.beginPath(); ctx.ellipse(px, py, 0.052, 0.066, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(px - 0.028, py - 0.036, 0.032, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(px + 0.03, py + 0.034, 0.014, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(px + 0.034, py - 0.03, 0.008, 0, TAU); ctx.fill();
        ctx.restore();
        ctx.lineWidth = 0.02; ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0, 0, TAU); ctx.stroke();
        ctx.lineWidth = 0.032; ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
        ctx.lineWidth = 0.02; ctx.beginPath();
        var lx0 = ex + side * rx * 0.92, ly0 = ey - ry * 0.35;
        ctx.moveTo(lx0, ly0); ctx.quadraticCurveTo(lx0 + side * 0.03, ly0 - 0.015, lx0 + side * 0.045, ly0 - 0.045); ctx.stroke();
      }
      function blinkAt(t, at) { var q = (t - ms(at)) / 190; return q > 0 && q < 1 ? Math.abs(Math.cos(q * Math.PI)) : 1; }

      var raf = 0, killed = false, t0 = performance.now();
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280);
        cv.style.opacity = Math.min(clamp01(t / 220), gFade).toFixed(3);
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        ctx.clearRect(0, 0, W, H);
        var L = Lx.L, top = Lx.top, i, j;
        var sNow = sAt(t), iNow = Math.min(NP - 1, Math.floor(sNow / DS));

        // 1. sky, moon, far city
        ctx.drawImage(back, 0, 0, W, H);
        var skyBot = Lx.groundY - 2 * Lx.cuY;
        for (i = 0; i < bgStars.length; i++) {
          var b0 = bgStars[i], k0 = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t / 1000 * b0.rate + b0.tw));
          ctx.fillStyle = hexA(b0.col, 0.75 * k0);
          sparkPath(ctx, b0.x * W, b0.y * skyBot, b0.size * 2.2 * unit + 0.6); ctx.fill();
        }

        // 2. super: a shooting star crossing behind everything
        if (T.shoot) {
          var sq = prog(t, T.shoot);
          if (sq > 0 && sq < 1) {
            var hx = lerp(Lx.ssx0, Lx.ssx1, sq), hy = lerp(Lx.ssy0, Lx.ssy1, sq);
            var dxs = Lx.ssx1 - Lx.ssx0, dys = Lx.ssy1 - Lx.ssy0, dl = Math.sqrt(dxs * dxs + dys * dys);
            var tl = 0.32 * W * Math.sin(Math.PI * Math.min(1, sq * 1.4)), tx = hx - dxs / dl * tl, ty = hy - dys / dl * tl;
            var sa = Math.sin(Math.PI * sq);
            ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
            var sgr = ctx.createLinearGradient(hx, hy, tx, ty);
            sgr.addColorStop(0, 'rgba(255,255,245,' + (0.95 * sa).toFixed(3) + ')'); sgr.addColorStop(0.35, hexA(accent, 0.45 * sa)); sgr.addColorStop(1, hexA(glow, 0));
            ctx.strokeStyle = sgr; ctx.lineWidth = 10 * unit + 4; ctx.globalAlpha = 0.4;
            ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(tx, ty); ctx.stroke();
            ctx.globalAlpha = 1; ctx.lineWidth = 3.2 * unit + 1.5; ctx.stroke();
            glowDot(sprCool, hx, hy, 30 * unit + 10, sa);
            ctx.fillStyle = 'rgba(255,255,255,' + sa.toFixed(3) + ')'; sparkPath(ctx, hx, hy, 13 * unit + 5); ctx.fill();
            for (i = 0; i < 5; i++) {
              var fq = i / 5, gx = lerp(hx, tx, fq * 0.8) + Math.sin(t * 0.03 + i * 2) * 3, gy = lerp(hy, ty, fq * 0.8) + Math.cos(t * 0.027 + i) * 3;
              ctx.fillStyle = hexA(i % 2 ? accent : '#FFFFFF', sa * (1 - fq)); sparkPath(ctx, gx, gy, (3.5 - fq * 2) * unit + 1.5); ctx.fill();
            }
            ctx.restore();
          }
        }

        // 3. far windows, lanterns (rise from behind the roofs), near city, near windows, dunes
        var litN = 0;
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < WIN.length; i++) {
          var Wn = WIN[i];
          if (!Wn.far) continue;
          var wq = clamp01((t - Wn.d) / 200);
          if (wq <= 0) continue;
          glowDot(sprWarm, Wn.x, Wn.y + Wn.h * 0.5, Wn.w * 4, 0.5 * wq);
          ctx.fillStyle = hexA('#FFE3A0', 0.9 * wq); ctx.fillRect(Wn.x - Wn.w / 2, Wn.y, Wn.w, Wn.h);
        }
        ctx.restore();
        if (LAN.length) {
          for (i = 0; i < LAN.length; i++) {
            var Ln = LAN[i], la = t - Ln.at;
            if (la <= 0) continue;
            var ly = Ln.y - easeOut(Math.min(1, la / 900)) * 0.05 * H - Math.max(0, la - 300) / 1000 * Ln.sp;
            var lx = Ln.x + Math.sin(t * 0.0016 + Ln.ph) * 0.012 * W + Math.sin(la * 0.0007) * 0.02 * W * (i % 2 ? 1 : -1);
            var lsz = Math.max(20, Lx.cuX * 0.36) * Ln.sz * (0.7 + 0.3 * clamp01((Ln.y - ly) / (0.3 * H)));
            var lA = clamp01(la / 250) * clamp01((ly - top - 0.6 * lsz) / (0.07 * H)) * gFade;
            if (lA <= 0) continue;
            var fl = 0.85 + 0.15 * Math.sin(t * 0.02 + Ln.ph * 3);
            ctx.globalCompositeOperation = 'lighter';
            glowDot(sprWarm, lx, ly, lsz * 1.7, 0.55 * lA * fl);
            ctx.globalCompositeOperation = 'source-over';
            ctx.globalAlpha = lA;
            ctx.drawImage(lanSpr[Ln.v], lx - lsz * 0.5, ly - lsz * 0.69, lsz, lsz * 1.375);
            ctx.globalAlpha = 1;
          }
        }
        ctx.drawImage(city, 0, 0, W, H);
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < WIN.length; i++) {
          var Wm = WIN[i];
          if (Wm.far) continue;
          var wq2 = clamp01((t - Wm.d) / 220);
          if (wq2 <= 0) continue;
          litN++;
          var wa = Math.min(1.15, easeOutBack(wq2)) * (0.88 + 0.12 * Math.sin(t * 0.007 + Wm.ph));
          glowDot(sprWarm, Wm.x, Wm.y + Wm.h * 0.55, Wm.w * 3.4, 0.55 * wa);
          ctx.fillStyle = hexA('#FFD88A', 0.95 * wa); ctx.beginPath(); arch(ctx, Wm.x, Wm.y, Wm.w, Wm.h); ctx.fill();
          ctx.fillStyle = hexA('#FFFBE6', 0.6 * wa); ctx.beginPath(); arch(ctx, Wm.x, Wm.y + Wm.h * 0.25, Wm.w * 0.45, Wm.h * 0.6); ctx.fill();
        }
        if (litN > 0) {
          ctx.globalAlpha = 0.28 * Math.min(1, litN / 12);
          ctx.drawImage(sprWarm, -0.1 * W, Lx.groundY - 2.4 * Lx.cuY, 1.2 * W, 3.6 * Lx.cuY);
          ctx.globalAlpha = 1;
        }
        ctx.restore();
        ctx.drawImage(dune, 0, 0, W, H);

        // 4. the golden trail (loop / heart) and its sparkles
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        var heartDone = isSuper ? clamp01((t - TP[TRS[1][1]]) / 400) : 0;
        var hbT = isSuper ? (t - TP[TRS[1][1]]) % 1150 : 0;
        var beat = heartDone > 0 ? Math.exp(-hbT / 110) * 0.5 + (hbT > 230 ? Math.exp(-(hbT - 230) / 130) * 0.3 : 0) : 0;
        if (heartDone > 0) {
          // soft glow inside the finished heart
          var hfg = ctx.createRadialGradient(cx, Lx.hy0 + 1.5 * Lx.hk, Lx.hk, cx, Lx.hy0 + 2 * Lx.hk, 17 * Lx.hk);
          hfg.addColorStop(0, hexA(mixHex(trailCol, '#FF9CC4', 0.55), (0.16 + 0.12 * beat) * heartDone));
          hfg.addColorStop(0.7, hexA(mixHex(trailCol, '#FF9CC4', 0.3), (0.06 + 0.05 * beat) * heartDone));
          hfg.addColorStop(1, hexA(trailCol, 0.1 * heartDone));
          ctx.fillStyle = hfg;
          ctx.beginPath();
          for (i = TRS[1][0]; i <= TRS[1][1]; i += 4) ctx.lineTo(PX[i], PY[i]);
          ctx.closePath(); ctx.fill();
        }
        for (var r = 0; r < TRS.length; r++) {
          var R0 = TRS[r], CH = 8;
          for (i = R0[0]; i < R0[1]; i += CH) {
            if (!(t > TP[i])) break;
            var je = Math.min(R0[1], i + CH, iNow);
            if (je <= i) break;
            var age = t - TP[Math.min(NP - 1, (i + je) >> 1)];
            var aT = R0[2] ? 1 + beat * 0.6 : Math.pow(clamp01(1 - age / R0[3]), 1.4);
            if (aT <= 0.01) continue;
            var fresh = Math.exp(-Math.max(0, age) / 260), thin = R0[2] ? 1 : 0.5 + 0.5 * aT;
            ctx.beginPath(); ctx.moveTo(PX[i], PY[i]);
            for (j = i + 1; j <= je; j++) ctx.lineTo(PX[j], PY[j]);
            ctx.strokeStyle = hexA(trailCol, 0.16 * aT); ctx.lineWidth = (0.1 + 0.1 * fresh) * L * thin; ctx.stroke();
            ctx.strokeStyle = hexA(GOLD, 0.42 * aT); ctx.lineWidth = (0.035 + 0.02 * fresh) * L * thin; ctx.stroke();
            ctx.strokeStyle = hexA('#FFF7DA', 0.9 * Math.min(1, aT)); ctx.lineWidth = Math.max(1.2, 0.011 * L) * (1 + fresh); ctx.stroke();
          }
        }
        for (i = 0; i < SPK.length; i++) {
          var P = SPK[i], pAge = t - TP[P.i];
          if (!(pAge > 0) || pAge > P.life) continue;
          var pq = pAge / P.life, pa2 = Math.sin(Math.PI * Math.min(1, pq * 1.6 + 0.1)) * (0.65 + 0.35 * Math.sin(t * 0.018 + P.tw));
          var sx2 = PX[P.i] + (P.ox + P.vx * pAge / 1000) * L, sy2 = PY[P.i] + (P.oy + P.vy * pAge / 1000) * L;
          var pr = P.r * L * (1 - 0.4 * pq);
          glowDot(sprGold, sx2, sy2, pr * 3.2, 0.6 * pa2);
          if (P.star) { ctx.fillStyle = hexA(P.col, pa2); sparkPath(ctx, sx2, sy2, pr * 1.6); ctx.fill(); }
        }
        if (heartDone > 0) {
          for (i = 0; i < TWK.length; i++) {
            var Tw = TWK[i], twa = (0.5 + 0.5 * Math.sin(t * Tw.sp + Tw.ph)) * heartDone;
            glowDot(sprGold, PX[Tw.i], PY[Tw.i], 0.07 * L * (0.7 + twa), 0.7 * twa);
            ctx.fillStyle = hexA(Tw.col, twa); sparkPath(ctx, PX[Tw.i], PY[Tw.i], 0.035 * L * (0.5 + twa)); ctx.fill();
          }
          // completion flash running round the heart
          var cf = clamp01((t - TP[TRS[1][1]]) / 700);
          if (cf < 1) glowDot(sprGold, cx, Lx.hy0 + 2 * Lx.hk, 22 * Lx.hk * easeOut(cf), 0.5 * (1 - cf));
        }
        ctx.restore();

        // 5. the carpet + kitten: follow the path, then settle into a flat hover (super: zooming closer)
        var k = easeInOut(prog(t, T.settle));
        var pc = pathAt(sNow), pcx = pc.x, pcy = pc.y;
        var thP = chordA(sNow, 0.3 * L);
        var kap = wrapA(chordA(sNow + 0.12 * L, 0.3 * L) - chordA(sNow - 0.12 * L, 0.3 * L)) / (0.24 * L);
        kap = Math.max(-1.7 / L, Math.min(1.7 / L, kap));
        var bob = Math.sin(t * 0.0035) * 0.025 * Lx.Lf;
        var Lc = lerp(L, Lx.Lf, k);
        var Ccx = lerp(pcx, Lx.hovX, k), Ccy = lerp(pcy, Lx.hovY + bob, k);
        var th0 = thP + wrapA(-thP) * k, kp = kap * (1 - k) * L / Lc;
        var vel = (sNow - sAt(t - 40)) / 40 * 1000 / L;                 // carpet lengths / second
        var waveA = 0.02 + 0.008 * Math.min(1, vel / 3);
        shapeCarpet(Ccx, Ccy, th0, kp, Lc, t, waveA);
        drawCarpet(Lc, t);
        // hover dust falling from the edges
        if (k > 0.3) {
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          for (i = 0; i < 9; i++) {
            var dq = (t / 1300 + i / 9) % 1, dj = Math.round((i * 0.37 % 1) * NS);
            var dx2 = SFx[dj] + Math.sin(t * 0.004 + i) * 0.03 * Lc, dy2 = SFy[dj] + 0.04 * Lc + dq * 0.45 * Lc;
            var da = Math.sin(Math.PI * dq) * (k - 0.3) / 0.7;
            glowDot(sprGold, dx2, dy2, 0.04 * Lc, 0.6 * da);
            ctx.fillStyle = hexA(i % 3 ? GOLD_LT : accent, da); sparkPath(ctx, dx2, dy2, 0.018 * Lc); ctx.fill();
          }
          ctx.restore();
        }
        // kitten state
        var kj = Math.round(NS * 0.54), ka = SA[kj];
        var seatX = lerp(SFx[kj], SBx[kj], 0.42), seatY = lerp(SFy[kj], SBy[kj], 0.42);
        var st = KS_;
        var tFly0 = ms(T.knots[1]), tFly1 = ms(isSuper ? T.knots[3] : T.knots[2]), tLet = ms(T.letGo);
        var upside = Math.cos(ka) < -0.15;
        st.lx = 0; st.ly = 0.15; st.open = blinkAt(t, T.blink); st.mode = 'open';
        st.ears = clamp01((vel - 0.6) / 3) * (1 - k);
        st.flutter = clamp01(vel / 3);
        st.tail = 0.12 * Math.sin(t * 0.0042) - 0.25 * st.flutter;
        if (t < tFly0) { st.mouth = 0.55; st.lx = 0.6; st.ly = 0; }
        else if (t < tFly1 + 120) { st.mouth = 1; st.mode = upside ? 'squeeze' : 'open'; st.lx = 0.5; st.ly = -0.2; }
        else st.mouth = 0.15 + 0.35 * clamp01((t - tLet) / 250);
        var wr = clamp01((t - tLet) / 420);
        st.wave = wr > 0 ? Math.min(1.05, easeOutBack(wr)) : 0;
        st.waveA = wr > 0 ? 0.38 * Math.sin((t - tLet) * 0.0125) * clamp01((t - tLet - 200) / 250) : 0;
        if (t > ms(T.happy[0]) && t < ms(T.happy[1])) st.mode = 'happy';
        drawKitten(seatX, seatY, ka, 0.6 * Lc, st, t);

        // 6. praise + points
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
        back.width = back.height = 0; city.width = city.height = 0; dune.width = dune.height = 0; tex.width = tex.height = 0;
        sprGold = sprWarm = sprCool = null; lanSpr = []; WIN = []; SPK = []; LAN = [];
      };
    }
  });
})();
