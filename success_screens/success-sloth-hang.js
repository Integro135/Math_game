/* success-sloth-hang.js — מסך הצלחה: עַצְלָנִית חֲמוּדָה 🦥
   ג'ונגל לילי זוהר ורך: עלים גדולים ומונסטרות בפינות, ליאנות משתלשלות מהצדדים,
   פטריות זוהרות, גחליליות וקרני אור רכות. על ענף מכוסה טחב עם פרחים קטנים
   תלויה עצלנית חמודה (פרווה חומה-בז' פלומתית, מסכת פנים בצבע שמנת עם כתמי
   עיניים כהים, עיניים גדולות ועדינות, אף קטן וטפרים ארוכים ומעוקלים שאוחזים
   בענף). הקומדיה היא בהילוך איטי: היא פוקחת עיניים לאאאט (נעצרת באמצע,
   מנומנמת), מחייכת לאאאט, ואז משחררת יד אחת — הגוף מתנדנד קצת לצד — ומנופפת
   לשלום בנפנוף גדול ואיטי, בזמן שפרח קופץ ונפתח לה על הראש ולבבות קטנים
   מרחפים למעלה בעצלתיים.
   בסופר: עצלנית תינוקת נצמדת לבטן שלה (ישנה בהתחלה); אמא מבצעת סיבוב מלא ואיטי
   סביב הענף (הרגליים נגררות אחריה), הליאנות לאורך כל הענף פורחות בגל של פרחים
   מהמרכז החוצה, ואז שתיהן מנופפות — גם התינוקת מרימה כפה קטנה.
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
  function sparkPath(ctx, x, y, r) {
    ctx.beginPath(); ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r);
    ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.closePath();
  }
  function heartShape(ctx, x, y, r) {          // small heart, point down, centred on (x, y)
    ctx.beginPath();
    ctx.moveTo(x, y + r * 0.9);
    ctx.bezierCurveTo(x - r * 1.25, y + r * 0.05, x - r * 0.75, y - r * 1.05, x, y - r * 0.45);
    ctx.bezierCurveTo(x + r * 0.75, y - r * 1.05, x + r * 1.25, y + r * 0.05, x, y + r * 0.9);
    ctx.closePath();
  }
  // a furry ellipse: soft scallops all round
  function fluff(c, x0, y0, rx, ry, n, bump, ph) {
    c.moveTo(x0 + Math.cos(ph) * rx, y0 + Math.sin(ph) * ry);
    for (var k = 1; k <= n; k++) {
      var a = ph + k / n * TAU, am = ph + (k - 0.5) / n * TAU;
      c.quadraticCurveTo(x0 + Math.cos(am) * (rx + bump), y0 + Math.sin(am) * (ry + bump), x0 + Math.cos(a) * rx, y0 + Math.sin(a) * ry);
    }
    c.closePath();
  }
  // a tapered limb with round ends (grown by g for the outline pass)
  function limb(c, x0, y0, w0, x1, y1, w1, g) {
    var dx = x1 - x0, dy = y1 - y0, l = Math.sqrt(dx * dx + dy * dy) || 1e-6, nx = -dy / l, ny = dx / l, ang = Math.atan2(dy, dx);
    var a = w0 / 2 + g, b = w1 / 2 + g;
    c.moveTo(x0 + nx * a, y0 + ny * a);
    c.lineTo(x1 + nx * b, y1 + ny * b);
    c.arc(x1, y1, b, ang + Math.PI / 2, ang - Math.PI / 2, true);
    c.lineTo(x0 - nx * a, y0 - ny * a);
    c.arc(x0, y0, a, ang - Math.PI / 2, ang + Math.PI / 2, true);
    c.closePath();
  }
  var seed = 1;
  function srnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function sr(a, b) { return a + srnd() * (b - a); }

  // ─── sloth palettes: mum + baby ───
  var MUM = { fur: '#B58D63', furLt: '#DDC29C', furDk: '#86623F', belly: '#D9BF99', mask: '#F5E7CB', maskSh: '#E2CBA3',
              patch: '#583925', lid: '#86603F', line: '#432917', eye: '#1A0F09', rim: '#94704F', nose: '#38210F',
              claw: '#F2EADA', clawDk: '#A8957A', mouth: '#6E2430', tongue: '#FF8FA6' };
  var BABY = { fur: '#CDAA80', furLt: '#EBD6B4', furDk: '#A07C55', belly: '#E6D0AE', mask: '#FBF0DE', maskSh: '#EBD8B8',
               patch: '#6A4830', lid: '#94704F', line: '#4F331F', eye: '#1A0F09', rim: '#A07D5C', nose: '#40260F',
               claw: '#F6EFE2', clawDk: '#B3A288', mouth: '#6E2430', tongue: '#FF8FA6' };

  window.SUCCESS.styles.push({
    name: 'sloth-hang',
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

      var jungleGlow = mixHex('#38D6AE', glow, 0.35);
      var heartCol = mixHex('#FF6FA8', primary, 0.3), heartHi = mixHex(heartCol, '#FFFFFF', 0.55);
      var FLC = [mixHex('#FF77B4', primary, 0.35), '#FFF4FA', mixHex('#FFC84D', accent, 0.45), mixHex('#B98CFF', primary, 0.5)];
      var LEAF = '#2E7D4F', LEAF_DK = '#18492F', LEAF_LT = '#6CCB7E';

      // ─── timeline (fractions of dur) ───
      var T = isSuper
        ? { open: [0.04, 0.11, 0.15, 0.21], smile: [0.15, 0.26], tilt: [0.04, 0.2], swing: [0.28, 0.57], happy: [0.3, 0.55],
            bloom: [0.36, 0.3], rel: [0.58, 0.68], flower: 0.62, hearts: 0.63, txt: 0.3, blink: 0.9,
            babyOpen: [0.48, 0.56], babyWave: 0.64 }
        : { open: [0.07, 0.17, 0.25, 0.35], smile: [0.3, 0.46], tilt: [0.07, 0.34], swing: null, happy: null,
            bloom: null, rel: [0.42, 0.6], flower: 0.56, hearts: 0.57, txt: 0.42, blink: 0.86,
            babyOpen: null, babyWave: null };
      function ms(f) { return f * dur; }
      function prog(t, r) { return r ? clamp01((t - r[0] * dur) / ((r[1] - r[0]) * dur)) : 0; }

      // ─── canvas ───
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0';
      root.appendChild(cv);
      var ctx = cv.getContext('2d');
      var back = document.createElement('canvas'), branch = document.createElement('canvas'), front = document.createElement('canvas');
      var W = 0, H = 0, DPR = 1, unit = 1, cx = 0;
      var Lx = {};
      var BUDS = [], FLIES = [], SHROOM = [];

      function branchY(x) { var d = (x - cx) / (0.5 * W); return Lx.by + Lx.u * (0.06 * d * d - 0.05 * d); }
      function branchT(x) { return Lx.u * (0.135 - 0.035 * clamp01(x / W)); }

      function layout() {
        cx = W / 2;
        var pf = Math.max(20, Math.min(34, W * 0.035));
        var tf = isSuper ? Math.max(34, Math.min(84, W * 0.08)) : Math.max(28, Math.min(58, W * 0.056));
        // clear line: 30px under the bottom of the points line (or the praise when there are no points)
        var top = hasPts ? H * (isSuper ? 0.225 : 0.21) + pf * 0.55 + 30 : H * 0.13 + tf * 0.55 + 30;
        Lx.top = top;
        var u;
        if (!isSuper) {
          // branch (+ claws, hearts' room) above, the dangling sloth (feet ≈ 1.36 u) below
          u = Math.min((H * 0.955 - top) / 1.72, W * 0.6, H * 0.36);
          Lx.by = top + 0.34 * u + Math.max(0, H * 0.955 - top - 1.72 * u) * 0.35;
        } else {
          // room for the tucked roll round the branch: ~0.97 u above it, the dangling sloth (≈ 1.36 u) below
          u = Math.min((H * 0.965 - top) / 2.36, W * 0.5 / 0.98, H * 0.32);
          Lx.by = top + 0.97 * u + Math.max(0, H * 0.965 - top - 2.36 * u) * 0.45;
        }
        Lx.u = u;
      }

      // ─── scenery pieces ───
      function leafShape(c, x, y, len, wid, ang, col, rim, vein) {
        c.save(); c.translate(x, y); c.rotate(ang);
        c.beginPath(); c.moveTo(0, 0);
        c.quadraticCurveTo(len * 0.45, -wid, len, 0); c.quadraticCurveTo(len * 0.45, wid, 0, 0); c.closePath();
        c.fillStyle = col; c.fill();
        if (rim) { c.strokeStyle = rim; c.lineWidth = Math.max(1, len * 0.03); c.stroke(); }
        if (vein) { c.strokeStyle = vein; c.lineWidth = Math.max(0.8, len * 0.025); c.beginPath(); c.moveTo(len * 0.05, 0); c.lineTo(len * 0.9, 0); c.stroke(); }
        c.restore();
      }
      // monstera leaf, drawn on its own scratch canvas so the splits cut only the leaf
      function monstera(c, x, y, s, ang, col, rim) {
        var n = Math.max(8, Math.ceil(s * 2.6 * DPR)), m = document.createElement('canvas'); m.width = m.height = n;
        var g = m.getContext('2d');
        g.setTransform(n / 2.6, 0, 0, n / 2.6, n / 2, n * 0.92);
        function outline() {
          g.beginPath(); g.moveTo(0, 0.06);
          g.bezierCurveTo(-0.7, -0.02, -0.78, -0.86, -0.12, -1.04);
          g.quadraticCurveTo(0, -1.0, 0.06, -1.08);
          g.bezierCurveTo(0.74, -0.96, 0.78, -0.12, 0, 0.06); g.closePath();
        }
        var lg = g.createLinearGradient(0, 0, 0, -1.05);
        lg.addColorStop(0, mixHex(col, '#000000', 0.25)); lg.addColorStop(1, mixHex(col, '#4FB07A', 0.35));
        outline(); g.fillStyle = lg; g.fill();
        g.lineWidth = 0.028; g.strokeStyle = rim; g.stroke();
        // deep splits from the rim toward the midrib, plus a few windows
        g.globalCompositeOperation = 'destination-out';
        [-1, 1].forEach(function (sd) {
          [[-0.18, 0.62], [-0.42, 0.7], [-0.66, 0.66], [-0.86, 0.5]].forEach(function (q) {
            var yy = q[0], xx = sd * q[1];
            g.beginPath(); g.moveTo(xx * 1.2, yy - 0.05); g.lineTo(xx * 0.38, yy - 0.12); g.lineTo(xx * 0.42, yy - 0.06); g.lineTo(xx * 1.2, yy + 0.05); g.closePath(); g.fill();
          });
          g.beginPath(); g.ellipse(sd * 0.22, -0.55, 0.045, 0.025, sd * 0.5, 0, TAU); g.fill();
          g.beginPath(); g.ellipse(sd * 0.2, -0.3, 0.04, 0.022, sd * 0.4, 0, TAU); g.fill();
        });
        g.globalCompositeOperation = 'source-over';
        g.strokeStyle = hexA(LEAF_LT, 0.45); g.lineWidth = 0.022; g.lineCap = 'round';
        g.beginPath(); g.moveTo(0, 0.04); g.quadraticCurveTo(0.03, -0.5, 0.02, -0.98); g.stroke();
        g.strokeStyle = hexA(LEAF_LT, 0.2); g.lineWidth = 0.012; g.beginPath();
        [-1, 1].forEach(function (sd) { [-0.3, -0.55, -0.78].forEach(function (yy) { g.moveTo(0.02, yy); g.quadraticCurveTo(sd * 0.2, yy - 0.06, sd * 0.36, yy + 0.02); }); });
        g.stroke();
        c.save(); c.translate(x, y); c.rotate(ang);
        c.drawImage(m, -s * 1.3, -s * 2.6 * 0.92, s * 2.6, s * 2.6);
        c.restore();
        m.width = m.height = 0;
      }
      function hangingVine(c, x, y0, len, sway, leafCol, rim, ls) {
        c.strokeStyle = LEAF_DK; c.lineWidth = Math.max(1.2, ls * 0.06); c.lineCap = 'round';
        c.beginPath(); c.moveTo(x, y0);
        c.bezierCurveTo(x + sway, y0 + len * 0.35, x - sway, y0 + len * 0.7, x + sway * 0.4, y0 + len); c.stroke();
        for (var i = 1; i < 9; i++) {
          var q = i / 9, u = 1 - q;
          var px = u * u * u * x + 3 * u * u * q * (x + sway) + 3 * u * q * q * (x - sway) + q * q * q * (x + sway * 0.4);
          var py = u * u * u * y0 + 3 * u * u * q * (y0 + len * 0.35) + 3 * u * q * q * (y0 + len * 0.7) + q * q * q * (y0 + len);
          leafShape(c, px, py, ls * (0.8 + 0.3 * srnd()), ls * 0.32, (i % 2 ? 0.5 : Math.PI - 0.5) + sr(-0.3, 0.3), leafCol, rim, null);
        }
      }

      function buildLayers() {
        back.width = branch.width = front.width = cv.width; back.height = branch.height = front.height = cv.height;
        var b = back.getContext('2d'), r = branch.getContext('2d'), f = front.getContext('2d'), i, x;
        b.setTransform(DPR, 0, 0, DPR, 0, 0); r.setTransform(DPR, 0, 0, DPR, 0, 0); f.setTransform(DPR, 0, 0, DPR, 0, 0);
        var u = Lx.u, by = Lx.by;
        seed = 77;
        // soft jungle glow behind the sloth
        var gy = isSuper ? by : by + 0.7 * u;
        var gg = b.createRadialGradient(cx, gy, 0.1 * u, cx, gy, Math.max(W, H) * 0.65);
        gg.addColorStop(0, hexA(jungleGlow, 0.2)); gg.addColorStop(0.4, hexA(jungleGlow, 0.07)); gg.addColorStop(1, hexA(jungleGlow, 0));
        b.fillStyle = gg; b.fillRect(0, 0, W, H);
        // a few stars peeking through the canopy
        for (i = 0; i < 50; i++) {
          b.fillStyle = 'rgba(255,255,255,' + sr(0.15, 0.55).toFixed(2) + ')';
          b.beginPath(); b.arc(sr(0.1, 0.9) * W, sr(0, 0.45) * H, sr(0.4, 1.2), 0, TAU); b.fill();
        }
        // moonbeams slanting in from the upper right
        b.save(); b.globalCompositeOperation = 'lighter';
        [[0.78, 0.09, 0.05], [0.9, 0.06, 0.04], [0.64, 0.05, 0.03]].forEach(function (q) {
          var x0 = q[0] * W, w0 = q[1] * W;
          var lg = b.createLinearGradient(x0, 0, x0 - 0.35 * H, H);
          lg.addColorStop(0, 'rgba(220,255,240,' + q[2] + ')'); lg.addColorStop(1, 'rgba(220,255,240,0)');
          b.fillStyle = lg; b.beginPath(); b.moveTo(x0, -5); b.lineTo(x0 + w0, -5); b.lineTo(x0 + w0 - 0.45 * H, H); b.lineTo(x0 - 0.45 * H - w0 * 0.6, H); b.closePath(); b.fill();
        });
        b.restore();
        // far tree trunks at the sides + distant bushes along the bottom
        b.fillStyle = 'rgba(10,32,32,.75)';
        [[0.05, 0.05], [0.17, 0.03], [0.86, 0.045], [0.96, 0.035]].forEach(function (q) {
          var tx = q[0] * W, tw = Math.max(10, q[1] * W);
          b.beginPath(); b.moveTo(tx - tw / 2, -5); b.quadraticCurveTo(tx - tw * 0.4, H * 0.5, tx - tw * 0.7, H + 5); b.lineTo(tx + tw * 0.7, H + 5); b.quadraticCurveTo(tx + tw * 0.4, H * 0.5, tx + tw / 2, -5); b.closePath(); b.fill();
        });
        var bushU = Math.max(W, H) * 0.06;
        [[H * 0.82, '#0F2B2B', 0.85], [H * 0.9, '#0B2222', 0.95]].forEach(function (q, li) {
          b.fillStyle = q[1]; b.globalAlpha = q[2]; b.beginPath(); b.moveTo(-10, H + 10);
          for (x = -bushU; x < W + bushU * 2; x += bushU * sr(0.7, 1.2)) {
            var bh = q[0] - sr(0, 0.06) * H;
            b.lineTo(x, bh + 0.04 * H); b.arc(x + bushU * 0.6, bh + 0.04 * H, bushU * 0.6, Math.PI, TAU);
          }
          b.lineTo(W + 10, H + 10); b.closePath(); b.fill(); b.globalAlpha = 1;
        });
        // vines hanging from the canopy at the far sides
        var vl = Math.max(14, u * 0.11);
        hangingVine(b, W * 0.035, -5, H * 0.55, W * 0.02, '#1E5A3C', hexA(jungleGlow, 0.25), vl);
        hangingVine(b, W * 0.11, -5, H * 0.38, -W * 0.015, '#1A4F36', hexA(jungleGlow, 0.2), vl * 0.85);
        hangingVine(b, W * 0.965, -5, H * 0.6, -W * 0.02, '#1E5A3C', hexA(jungleGlow, 0.25), vl);
        hangingVine(b, W * 0.89, -5, H * 0.34, W * 0.015, '#1A4F36', hexA(jungleGlow, 0.2), vl * 0.85);

        // ── the mossy branch ──
        var x0 = -10, x1 = W + 10, step = 6;
        var bg = r.createLinearGradient(0, by - 0.1 * u, 0, by + 0.1 * u);
        bg.addColorStop(0, '#8A6646'); bg.addColorStop(0.45, '#6A4A31'); bg.addColorStop(1, '#3D2819');
        r.fillStyle = bg; r.beginPath();
        for (x = x0; x <= x1; x += step) r.lineTo(x, branchY(x) - branchT(x) / 2);
        for (x = x1; x >= x0; x -= step) r.lineTo(x, branchY(x) + branchT(x) / 2);
        r.closePath(); r.fill();
        r.strokeStyle = '#2C1A0E'; r.lineWidth = Math.max(1.5, u * 0.012); r.stroke();
        // bark grain + knots
        r.strokeStyle = 'rgba(40,22,10,.45)'; r.lineWidth = Math.max(1, u * 0.008); r.lineCap = 'round';
        for (i = 0; i < 4; i++) {
          r.beginPath();
          var off = (i - 1.5) / 4;
          for (x = x0; x <= x1; x += step * 2) {
            var yy = branchY(x) + off * branchT(x) * 0.8 + Math.sin(x * 0.03 + i * 2) * u * 0.006;
            if (x === x0) r.moveTo(x, yy); else r.lineTo(x, yy);
          }
          r.stroke();
        }
        for (i = 0; i < 6; i++) {
          var kx = sr(0.05, 0.95) * W;
          if (Math.abs(kx - cx) < 0.2 * u) continue;
          r.fillStyle = 'rgba(35,18,8,.55)'; r.beginPath(); r.ellipse(kx, branchY(kx) + branchT(kx) * 0.1, u * 0.03, u * 0.018, 0, 0, TAU); r.fill();
          r.strokeStyle = 'rgba(160,120,80,.35)'; r.lineWidth = 1; r.beginPath(); r.ellipse(kx, branchY(kx) + branchT(kx) * 0.1, u * 0.042, u * 0.026, 0, 0, TAU); r.stroke();
        }
        // moss: soft clumps along the top, wisps hanging below
        for (x = x0; x <= x1; x += u * sr(0.03, 0.05)) {
          var my = branchY(x) - branchT(x) * 0.42, mr = u * sr(0.022, 0.042);
          if (Math.abs(x - cx) < 0.13 * u) mr *= 0.6;
          r.fillStyle = '#2C6A3A'; r.beginPath(); r.arc(x, my, mr * 1.1, 0, TAU); r.fill();
        }
        for (x = x0; x <= x1; x += u * sr(0.025, 0.045)) {
          var my2 = branchY(x) - branchT(x) * 0.46, mr2 = u * sr(0.016, 0.03);
          if (Math.abs(x - cx) < 0.13 * u) mr2 *= 0.6;
          var mg = r.createRadialGradient(x - mr2 * 0.3, my2 - mr2 * 0.4, 0, x, my2, mr2);
          mg.addColorStop(0, '#9BDB74'); mg.addColorStop(0.6, '#4E9C49'); mg.addColorStop(1, '#2F6E3B');
          r.fillStyle = mg; r.beginPath(); r.arc(x, my2, mr2, 0, TAU); r.fill();
        }
        r.strokeStyle = 'rgba(120,190,110,.55)'; r.lineWidth = Math.max(1, u * 0.007);
        for (i = 0; i < 26; i++) {
          var wx = sr(0, 1) * W, wy = branchY(wx) + branchT(wx) * 0.45, wl = u * sr(0.04, 0.13);
          if (Math.abs(wx - cx) < 0.15 * u) continue;
          r.beginPath(); r.moveTo(wx, wy); r.quadraticCurveTo(wx + wl * 0.2, wy + wl * 0.5, wx - wl * 0.1, wy + wl); r.stroke();
        }
        // a few glowing specks in the moss
        for (i = 0; i < 18; i++) {
          var gx2 = sr(0, 1) * W, gy2 = branchY(gx2) - branchT(gx2) * sr(0.3, 0.6);
          var sg = r.createRadialGradient(gx2, gy2, 0, gx2, gy2, u * 0.03);
          sg.addColorStop(0, hexA('#DFFFF4', 0.9)); sg.addColorStop(0.3, hexA(jungleGlow, 0.5)); sg.addColorStop(1, hexA(jungleGlow, 0));
          r.fillStyle = sg; r.fillRect(gx2 - u * 0.03, gy2 - u * 0.03, u * 0.06, u * 0.06);
        }
        // little leaves sprouting from the top of the branch
        for (i = 0; i < 16; i++) {
          var lx = (i + sr(0.1, 0.9)) / 16 * W;
          if (Math.abs(lx - cx) < 0.22 * u) continue;
          var ly = branchY(lx) - branchT(lx) * 0.45;
          leafShape(r, lx, ly, u * sr(0.08, 0.13), u * 0.035, -Math.PI / 2 - sr(0.3, 0.9), LEAF, hexA(LEAF_LT, 0.5), hexA(LEAF_DK, 0.7));
          leafShape(r, lx, ly, u * sr(0.07, 0.11), u * 0.03, -Math.PI / 2 + sr(0.3, 0.9), '#3A9159', hexA(LEAF_LT, 0.5), hexA(LEAF_DK, 0.7));
        }

        // ── foreground: monstera leaves + glowing mushrooms in the bottom corners ──
        var ms0 = Math.min(W, H) * 0.26;
        leafShape(f, -0.02 * W, H * 0.88, ms0 * 1.15, ms0 * 0.18, -0.42, '#1B4D33', hexA(jungleGlow, 0.3), hexA('#0A2416', 0.8));
        leafShape(f, W * 1.02, H * 0.86, ms0 * 1.1, ms0 * 0.17, Math.PI + 0.45, '#1B4D33', hexA(jungleGlow, 0.3), hexA('#0A2416', 0.8));
        monstera(f, 0.02 * W, H * 1.03, ms0, 0.5, '#1A5236', hexA(jungleGlow, 0.45));
        monstera(f, W * 0.985, H * 1.03, ms0 * 0.92, -0.55, '#174A31', hexA(jungleGlow, 0.45));
        SHROOM = [];
        [[0.12, 1, 0.95], [0.17, 0.7, 0.97], [0.085, 0.55, 0.985], [0.88, 0.9, 0.96], [0.83, 0.62, 0.98]].forEach(function (q) {
          var sx = q[0] * W, sy = q[2] * H, ss = Math.min(W, H) * 0.05 * q[1];
          f.fillStyle = '#E8F6EE'; f.beginPath(); f.moveTo(sx - ss * 0.12, sy + 5); f.quadraticCurveTo(sx - ss * 0.1, sy - ss * 0.5, sx - ss * 0.08, sy - ss * 0.8);
          f.lineTo(sx + ss * 0.08, sy - ss * 0.8); f.quadraticCurveTo(sx + ss * 0.1, sy - ss * 0.5, sx + ss * 0.12, sy + 5); f.closePath(); f.fill();
          var cg = f.createRadialGradient(sx - ss * 0.15, sy - ss * 0.95, ss * 0.05, sx, sy - ss * 0.8, ss * 0.6);
          cg.addColorStop(0, '#F4FFFB'); cg.addColorStop(0.45, mixHex(jungleGlow, '#FFFFFF', 0.3)); cg.addColorStop(1, mixHex(jungleGlow, '#0A3A3A', 0.35));
          f.fillStyle = cg; f.beginPath(); f.moveTo(sx - ss * 0.55, sy - ss * 0.72);
          f.bezierCurveTo(sx - ss * 0.5, sy - ss * 1.2, sx + ss * 0.5, sy - ss * 1.2, sx + ss * 0.55, sy - ss * 0.72);
          f.quadraticCurveTo(sx, sy - ss * 0.62, sx - ss * 0.55, sy - ss * 0.72); f.closePath(); f.fill();
          f.fillStyle = 'rgba(255,255,255,.75)';
          f.beginPath(); f.arc(sx - ss * 0.2, sy - ss * 0.95, ss * 0.06, 0, TAU); f.arc(sx + ss * 0.15, sy - ss * 0.88, ss * 0.045, 0, TAU); f.fill();
          SHROOM.push({ x: sx, y: sy - ss * 0.85, r: ss, ph: sr(0, TAU) });
        });

        // ── flowers on the branch (normal: a few already open) / vine buds that bloom (super) ──
        BUDS = [];
        var span = W * 0.5 + 0.1 * u;
        if (isSuper) {
          // the vine itself, winding along the front of the branch
          r.strokeStyle = '#2E8A4A'; r.lineWidth = Math.max(1.4, u * 0.016); r.beginPath();
          for (x = x0; x <= x1; x += 4) {
            var vy = branchY(x) + branchT(x) * 0.28 * Math.sin(x / (0.18 * u));
            if (x === x0) r.moveTo(x, vy); else r.lineTo(x, vy);
          }
          r.stroke();
          for (x = x0 + 0.1 * u; x <= x1; x += 0.13 * u) leafShape(r, x, branchY(x) + branchT(x) * 0.28 * Math.sin(x / (0.18 * u)), u * 0.06, u * 0.022, (srnd() < 0.5 ? -0.9 : 0.9) + sr(-0.3, 0.3), '#3FA35E', null, null);
          for (x = sr(0.02, 0.06) * W; x < W; x += u * sr(0.16, 0.22)) {
            if (Math.abs(x - cx) < 0.18 * u) continue;
            var onTop = srnd() < 0.55;
            BUDS.push({ x: x, y: onTop ? branchY(x) - branchT(x) * 0.5 : branchY(x) + branchT(x) * 0.28 * Math.sin(x / (0.18 * u)),
                        s: u * sr(0.055, 0.075), c: BUDS.length % FLC.length, rot: sr(0, TAU), at: 0, hang: false });
          }
          // hanging vine strands that also bloom
          [[-1.1, 0.55], [-0.62, 0.38], [0.66, 0.45], [1.18, 0.6], [-1.7, 0.42], [1.75, 0.4]].forEach(function (q) {
            var hx = cx + q[0] * u;
            if (hx < 0.02 * W || hx > 0.98 * W) return;
            var hy = branchY(hx) + branchT(hx) * 0.4, hl = q[1] * u;
            r.strokeStyle = '#2E7D45'; r.lineWidth = Math.max(1.2, u * 0.012); r.beginPath(); r.moveTo(hx, hy); r.quadraticCurveTo(hx + 0.05 * u, hy + hl * 0.5, hx, hy + hl); r.stroke();
            for (var k = 1; k <= 3; k++) {
              var fy = hy + hl * k / 3, fx = hx + Math.sin(k * 1.3) * 0.02 * u;
              leafShape(r, fx, fy - hl * 0.12, u * 0.05, u * 0.018, k % 2 ? 0.6 : Math.PI - 0.6, '#3A9A58', null, null);
              BUDS.push({ x: fx, y: fy, s: u * sr(0.045, 0.06), c: (BUDS.length + k) % FLC.length, rot: sr(0, TAU), at: 0, hang: true });
            }
          });
          for (i = 0; i < BUDS.length; i++) BUDS[i].at = ms(T.bloom[0]) + Math.abs(BUDS[i].x - cx) / span * ms(T.bloom[1]) * 0.85 + (BUDS[i].hang ? ms(0.04) : 0) + sr(0, 80);
        } else {
          [[-1.3, 0], [-0.75, 1], [-0.42, 2], [0.5, 0], [0.9, 3], [1.45, 2], [-1.85, 1], [1.95, 0]].forEach(function (q) {
            var fx = cx + q[0] * u;
            if (fx < 0.03 * W || fx > 0.97 * W) return;
            BUDS.push({ x: fx, y: branchY(fx) - branchT(fx) * 0.5, s: u * 0.06, c: q[1], rot: sr(0, TAU), at: -1, hang: false });
          });
          [[-0.95, 0.4], [0.72, 0.32]].forEach(function (q) {
            var hx = cx + q[0] * u, hy = branchY(hx) + branchT(hx) * 0.4, hl = q[1] * u;
            r.strokeStyle = '#2E7D45'; r.lineWidth = Math.max(1.2, u * 0.012); r.beginPath(); r.moveTo(hx, hy); r.quadraticCurveTo(hx + 0.05 * u, hy + hl * 0.5, hx, hy + hl); r.stroke();
            for (var k = 1; k <= 3; k++) leafShape(r, hx + Math.sin(k) * 0.015 * u, hy + hl * k / 3.2, u * 0.05, u * 0.018, k % 2 ? 0.6 : Math.PI - 0.6, '#3A9A58', null, null);
            BUDS.push({ x: hx, y: hy + hl, s: u * 0.05, c: 0, rot: sr(0, TAU), at: -1, hang: true });
          });
        }
        // fireflies
        FLIES = [];
        var NF = isSuper ? 22 : 15;
        for (i = 0; i < NF; i++)
          FLIES.push({ x: (i + sr(0.1, 0.9)) / NF, y: sr(0, 1), ph: sr(0, TAU), sp: sr(0.6, 1.4), r: sr(0.7, 1.3) });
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

      // ─── sprites ───
      function mkGlow(c0, c1, c2, c3) {
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, c0); gr.addColorStop(0.2, c1); gr.addColorStop(0.5, c2); gr.addColorStop(1, c3);
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
      }
      var sprFly = mkGlow('rgba(250,255,225,1)', 'rgba(220,255,140,.75)', 'rgba(170,240,90,.2)', 'rgba(170,240,90,0)');
      var sprJ = mkGlow('rgba(240,255,250,1)', hexA(jungleGlow, 0.7), hexA(jungleGlow, 0.18), hexA(jungleGlow, 0));
      var sprPink = mkGlow('rgba(255,250,252,1)', hexA(heartHi, 0.8), hexA(heartCol, 0.22), hexA(heartCol, 0));
      // flower sprites: five round petals, golden heart
      var flSpr = FLC.map(function (col) {
        var c = document.createElement('canvas'); c.width = c.height = 96;
        var g = c.getContext('2d'); g.translate(48, 48);
        var dk = mixHex(col, '#5A1030', 0.35);
        for (var k = 0; k < 5; k++) {
          g.save(); g.rotate(k / 5 * TAU);
          var pg = g.createLinearGradient(0, -6, 0, -44);
          pg.addColorStop(0, mixHex(col, '#FFFFFF', 0.5)); pg.addColorStop(1, col);
          g.fillStyle = pg; g.beginPath(); g.moveTo(0, -4);
          g.bezierCurveTo(-22, -16, -20, -44, 0, -42); g.bezierCurveTo(20, -44, 22, -16, 0, -4); g.closePath(); g.fill();
          g.strokeStyle = hexA(dk, 0.7); g.lineWidth = 2.2; g.stroke();
          g.strokeStyle = hexA(dk, 0.3); g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, -10); g.lineTo(0, -30); g.stroke();
          g.restore();
        }
        var cg = g.createRadialGradient(-3, -3, 1, 0, 0, 12);
        cg.addColorStop(0, '#FFF8C8'); cg.addColorStop(0.6, '#FFC93C'); cg.addColorStop(1, '#E08A1A');
        g.fillStyle = cg; g.beginPath(); g.arc(0, 0, 11, 0, TAU); g.fill();
        g.fillStyle = 'rgba(150,80,10,.6)';
        for (k = 0; k < 6; k++) { g.beginPath(); g.arc(Math.cos(k * 1.05) * 6, Math.sin(k * 1.05) * 6, 1.4, 0, TAU); g.fill(); }
        return c;
      });

      fit();
      window.addEventListener('resize', fit);

      // hearts drifting up lazily (spawned once, timed)
      var HEARTS = [];
      for (var hi = 0; hi < (isSuper ? 12 : 9); hi++)
        HEARTS.push({ at: ms(T.hearts) + hi * (isSuper ? 140 : 110), side: hi % 2 ? 1 : -1, dx: rnd(0.08, 0.42), sp: rnd(0.3, 0.45), ph: rnd(0, TAU),
                      sz: rnd(0.055, 0.085), c: hi % 3 === 2 ? FLC[2] : hi % 3 === 1 ? heartHi : heartCol });

      // ─── praise + points ───
      var txt = document.createElement('div');
      txt.dir = 'rtl';
      txt.textContent = praise;
      txt.style.cssText =
        'position:absolute;left:50%;top:13%;transform:translate(-50%,-50%) scale(0);opacity:0;' +
        'font-weight:900;white-space:nowrap;text-align:center;will-change:transform,opacity;' +
        'color:' + textCol + ';font-size:' + (isSuper ? 'clamp(34px,8vw,84px)' : 'clamp(28px,5.6vw,58px)') + ';' +
        'text-shadow:0 0 18px ' + hexA(primary, 0.95) + ',0 0 46px ' + hexA(jungleGlow, 0.5) + ',0 2px 5px rgba(0,0,0,.45)';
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
      function drawFlower(x, y, s, rot, ci, open) {
        if (open <= 0.01) return;
        ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(open, open);
        ctx.drawImage(flSpr[ci], -s, -s, s * 2, s * 2);
        ctx.restore();
      }
      function drawBud(x, y, s, rot, ci, a) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(rot * 0.2 - 0.3); ctx.globalAlpha = a;
        ctx.fillStyle = '#3E9E58'; ctx.beginPath(); ctx.ellipse(0, 0, s * 0.28, s * 0.4, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = FLC[ci]; ctx.beginPath(); ctx.ellipse(0, -s * 0.18, s * 0.2, s * 0.26, 0, 0, TAU); ctx.fill();
        ctx.restore(); ctx.globalAlpha = 1;
      }

      // ─── the sloth (units of Lx.u; origin = between the hands on the branch; hanging toward +y) ───
      var SHX = 0.075, SHY = 0.02;                     // hands
      var SSX = 0.215, SSY = 0.6;                       // shoulders
      function eye(ex, ey, r, open, happy, side, C) {
        ctx.lineCap = 'round';
        if (happy) {
          ctx.strokeStyle = C.lid; ctx.lineWidth = r * 0.9;
          ctx.beginPath(); ctx.arc(ex, ey + r * 0.45, r * 0.75, Math.PI + 0.45, TAU - 0.45); ctx.stroke();
          ctx.strokeStyle = C.eye; ctx.lineWidth = r * 0.42;
          ctx.beginPath(); ctx.arc(ex, ey + r * 0.45, r * 0.75, Math.PI + 0.45, TAU - 0.45); ctx.stroke();
          return;
        }
        var o = clamp01(open);
        ctx.fillStyle = C.rim; ctx.beginPath(); ctx.arc(ex, ey, r * 1.14, 0, TAU); ctx.fill();
        ctx.save(); ctx.beginPath(); ctx.arc(ex, ey, r, 0, TAU); ctx.clip();
        ctx.fillStyle = C.eye; ctx.fillRect(ex - r, ey - r, r * 2, r * 2);
        var eg = ctx.createRadialGradient(ex, ey + r * 0.55, 0, ex, ey + r * 0.4, r * 0.9);
        eg.addColorStop(0, 'rgba(150,95,60,.85)'); eg.addColorStop(1, 'rgba(150,95,60,0)');
        ctx.fillStyle = eg; ctx.fillRect(ex - r, ey - r, r * 2, r * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(ex - side * r * 0.05 - r * 0.32, ey - r * 0.36, r * 0.36, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(ex + r * 0.38, ey + r * 0.38, r * 0.16, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(ex + r * 0.42, ey - r * 0.3, r * 0.09, 0, TAU); ctx.fill();
        // the lid comes down from the top (sleepy)
        var ly = ey - r + 2 * r * (1 - o);
        if (o < 0.995) {
          ctx.fillStyle = C.lid; ctx.beginPath();
          ctx.moveTo(ex - r * 1.2, ey - r * 1.2); ctx.lineTo(ex + r * 1.2, ey - r * 1.2); ctx.lineTo(ex + r * 1.2, ly);
          ctx.quadraticCurveTo(ex, ly + r * 0.35, ex - r * 1.2, ly); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
        // lid line + lashes
        ctx.strokeStyle = C.eye; ctx.lineWidth = r * 0.24;
        var la = o < 0.995 ? ly : ey - r;
        if (o < 0.995) {
          var hw = Math.sqrt(Math.max(0, r * r - (ly - ey) * (ly - ey))) || r * 0.2;
          if (o < 0.08) hw = r * 0.95;
          ctx.beginPath(); ctx.moveTo(ex - hw, ly); ctx.quadraticCurveTo(ex, ly + r * 0.35, ex + hw, ly); ctx.stroke();
          ctx.lineWidth = r * 0.17;
          ctx.beginPath(); ctx.moveTo(ex + side * hw * 0.85, ly + r * 0.05); ctx.lineTo(ex + side * (hw + r * 0.3), ly + r * 0.25);
          ctx.moveTo(ex + side * hw * 0.45, ly + r * 0.22); ctx.lineTo(ex + side * (hw * 0.55 + r * 0.25), ly + r * 0.55); ctx.stroke();
        } else {
          ctx.beginPath(); ctx.arc(ex, ey, r * 1.02, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
          ctx.lineWidth = r * 0.17; ctx.beginPath();
          ctx.moveTo(ex + side * r * 0.9, la + r * 0.55); ctx.lineTo(ex + side * r * 1.3, la + r * 0.3); ctx.stroke();
        }
      }
      function face(C, st, sc) {          // head-local, head centre at the origin, size factor sc
        var s;
        // cream mask
        ctx.fillStyle = C.mask; ctx.beginPath(); fluff(ctx, 0, 0.03 * sc, 0.188 * sc, 0.152 * sc, 14, 0.008 * sc, 0.2); ctx.fill();
        var mgr = ctx.createRadialGradient(0, -0.02 * sc, 0.02 * sc, 0, 0.04 * sc, 0.2 * sc);
        mgr.addColorStop(0, 'rgba(255,255,255,.35)'); mgr.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = mgr; ctx.beginPath(); ctx.ellipse(0, 0.03 * sc, 0.188 * sc, 0.152 * sc, 0, 0, TAU); ctx.fill();
        // dark eye patches, slanting down and out
        ctx.fillStyle = C.patch;
        for (s = -1; s <= 1; s += 2) {
          ctx.beginPath();
          ctx.moveTo(s * 0.028 * sc, -0.02 * sc);
          ctx.bezierCurveTo(s * 0.05 * sc, -0.075 * sc, s * 0.15 * sc, -0.06 * sc, s * 0.188 * sc, 0.055 * sc);
          ctx.bezierCurveTo(s * 0.17 * sc, 0.085 * sc, s * 0.1 * sc, 0.06 * sc, s * 0.05 * sc, 0.035 * sc);
          ctx.quadraticCurveTo(s * 0.02 * sc, 0.02 * sc, s * 0.028 * sc, -0.02 * sc);
          ctx.closePath(); ctx.fill();
        }
        eye(-0.093 * sc, -0.005 * sc, 0.043 * sc, st.open, st.happy, -1, C);
        eye(0.093 * sc, -0.005 * sc, 0.043 * sc, st.open, st.happy, 1, C);
        // blush
        ctx.fillStyle = 'rgba(255,120,150,' + (0.3 + 0.3 * st.smile).toFixed(3) + ')';
        ctx.beginPath(); ctx.ellipse(-0.13 * sc, 0.1 * sc, 0.042 * sc, 0.024 * sc, 0, 0, TAU); ctx.ellipse(0.13 * sc, 0.1 * sc, 0.042 * sc, 0.024 * sc, 0, 0, TAU); ctx.fill();
        // nose
        var ng = ctx.createRadialGradient(-0.012 * sc, 0.05 * sc, 0.003 * sc, 0, 0.058 * sc, 0.045 * sc);
        ng.addColorStop(0, '#6A4530'); ng.addColorStop(1, C.nose);
        ctx.fillStyle = ng; ctx.beginPath(); ctx.ellipse(0, 0.058 * sc, 0.044 * sc, 0.03 * sc, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.ellipse(-0.014 * sc, 0.048 * sc, 0.012 * sc, 0.006 * sc, -0.2, 0, TAU); ctx.fill();
        // mouth: the sleepy smile grows
        var sm = st.smile, my = 0.108 * sc;
        ctx.strokeStyle = C.line; ctx.lineWidth = 0.013 * sc;
        ctx.beginPath(); ctx.moveTo(0, 0.085 * sc); ctx.lineTo(0, my); ctx.stroke();
        if (sm < 0.62) {
          var w0 = (0.032 + 0.03 * sm) * sc;
          ctx.beginPath(); ctx.moveTo(-w0, my - 0.012 * sm * sc); ctx.quadraticCurveTo(-w0 * 0.5, my + (0.012 + 0.022 * sm) * sc, 0, my);
          ctx.quadraticCurveTo(w0 * 0.5, my + (0.012 + 0.022 * sm) * sc, w0, my - 0.012 * sm * sc); ctx.stroke();
        } else {
          var d = (sm - 0.62) / 0.38, w1 = (0.05 + 0.018 * d) * sc, dp = (0.045 + 0.03 * d) * sc;
          ctx.beginPath(); ctx.moveTo(-w1, my - 0.014 * sc); ctx.quadraticCurveTo(0, my + 0.006 * sc, w1, my - 0.014 * sc);
          ctx.bezierCurveTo(w1 * 0.8, my + dp, -w1 * 0.8, my + dp, -w1, my - 0.014 * sc); ctx.closePath();
          ctx.fillStyle = C.mouth; ctx.fill();
          ctx.save(); ctx.clip(); ctx.fillStyle = C.tongue; ctx.beginPath(); ctx.ellipse(0, my + dp * 0.85, w1 * 0.55, dp * 0.45, 0, 0, TAU); ctx.fill(); ctx.restore();
          ctx.stroke();
        }
      }
      function claw(x, y, ang, len, wid, C) {      // a long curved claw, base at (x, y), pointing along ang, curling clockwise
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
        ctx.beginPath(); ctx.moveTo(0, -wid);
        ctx.quadraticCurveTo(len * 0.7, -wid * 1.2, len, wid * 1.6);
        ctx.quadraticCurveTo(len * 0.62, wid * 0.4, 0, wid); ctx.closePath();
        ctx.fillStyle = C.claw; ctx.fill(); ctx.strokeStyle = C.clawDk; ctx.lineWidth = wid * 0.45; ctx.stroke();
        ctx.restore();
      }
      function gripHand(hx, hy, side, open, C) {   // mitt over the branch, claws hooked over its top
        ctx.beginPath(); ctx.arc(hx, hy, 0.062, 0, TAU);
        ctx.fillStyle = C.line; ctx.fill();
        ctx.beginPath(); ctx.arc(hx, hy, 0.05, 0, TAU);
        var hg = ctx.createRadialGradient(hx - 0.015, hy - 0.02, 0.005, hx, hy, 0.06);
        hg.addColorStop(0, C.furLt); hg.addColorStop(1, C.fur);
        ctx.fillStyle = hg; ctx.fill();
        for (var k = -1; k <= 1; k++) {
          var base = -Math.PI / 2 + k * 0.42 - side * 0.1;
          var bx = hx + Math.cos(base) * 0.042, by = hy + Math.sin(base) * 0.042;
          claw(bx, by, base + 0.15 * side * (1 - open) - open * 0.6 * side, 0.1 - Math.abs(k) * 0.015, 0.011, C);
        }
      }
      function waveHand(hx, hy, ang, C) {
        ctx.beginPath(); ctx.arc(hx, hy, 0.064, 0, TAU); ctx.fillStyle = C.line; ctx.fill();
        ctx.beginPath(); ctx.arc(hx, hy, 0.052, 0, TAU);
        var hg = ctx.createRadialGradient(hx - 0.015, hy - 0.02, 0.005, hx, hy, 0.06);
        hg.addColorStop(0, C.furLt); hg.addColorStop(1, C.fur);
        ctx.fillStyle = hg; ctx.fill();
        for (var k = -1; k <= 1; k++) {
          var a = ang + k * 0.42, bx = hx + Math.cos(a) * 0.044, by = hy + Math.sin(a) * 0.044;
          claw(bx, by, a - 0.2, 0.11 - Math.abs(k) * 0.015, 0.012, C);
        }
      }
      function drawSloth(st, C, t) {
        var s, i, dy = -0.3 * st.tuck, ll = 0.24 * (1 - 0.5 * st.tuck);
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.save(); ctx.translate(0, dy);
        // legs (behind the body), swinging from the hips
        for (s = -1; s <= 1; s += 2) {
          var hx = s * 0.13, hy = 1.0 - 0.06 * st.tuck, la = st.leg + s * (0.12 + 0.55 * st.tuck);
          var fx = hx + Math.sin(la) * ll + s * 0.03, fy = hy + Math.cos(la) * ll;
          ctx.fillStyle = C.line; ctx.beginPath(); limb(ctx, hx, hy, 0.15, fx, fy, 0.12, 0.022); ctx.fill();
          ctx.fillStyle = C.furDk; ctx.beginPath(); limb(ctx, hx, hy, 0.15, fx, fy, 0.12, 0); ctx.fill();
          var fa = Math.PI / 2 + la * 0.6;
          for (i = -1; i <= 1; i++) claw(fx + Math.cos(fa + i * 0.5) * 0.045, fy + Math.sin(fa + i * 0.5) * 0.045, fa + i * 0.4 - s * 0.25, 0.075, 0.01, C);
        }
        // body: outline, fur, belly, fur texture
        ctx.fillStyle = C.line; ctx.beginPath(); fluff(ctx, 0, 0.86, 0.272, 0.318, 18, 0.02, 0.1); ctx.fill();
        var bgr = ctx.createRadialGradient(-0.06, 0.74, 0.03, 0, 0.86, 0.34);
        bgr.addColorStop(0, C.furLt); bgr.addColorStop(0.55, C.fur); bgr.addColorStop(1, C.furDk);
        ctx.fillStyle = bgr; ctx.beginPath(); fluff(ctx, 0, 0.86, 0.252, 0.298, 18, 0.02, 0.1); ctx.fill();
        ctx.fillStyle = C.belly; ctx.beginPath(); fluff(ctx, 0, 0.93, 0.15, 0.19, 12, 0.012, 0.3); ctx.fill();
        ctx.strokeStyle = hexA(C.furDk, 0.6); ctx.lineWidth = 0.012; ctx.beginPath();
        for (i = 0; i < 10; i++) {
          var fa2 = i / 10 * TAU + 0.3, rr = 0.2;
          var px = Math.cos(fa2) * rr, py = 0.86 + Math.sin(fa2) * rr * 1.15;
          ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(fa2 + 0.4) * 0.035, py + Math.sin(fa2 + 0.4) * 0.035);
        }
        ctx.stroke();
        // baby clinging to the belly (super)
        if (st.baby) drawBaby(st.baby, t);
        ctx.restore();
        // arms: the holding ones go behind the head
        var armBehind = st.armA < -1.15;
        holdArm(-1, C, dy);
        if (!st.release) holdArm(1, C, dy);
        else if (armBehind) freeArm(st, C);
        // head (tilting sleepily on the neck)
        ctx.save(); ctx.translate(0, 0.62 + dy); ctx.rotate(st.tilt); ctx.translate(0, -0.17);
        ctx.fillStyle = C.line; ctx.beginPath(); fluff(ctx, 0, 0, 0.285, 0.248, 17, 0.019, 0.25); ctx.fill();
        var hgr = ctx.createRadialGradient(-0.08, -0.11, 0.02, 0, 0, 0.3);
        hgr.addColorStop(0, C.furLt); hgr.addColorStop(0.55, C.fur); hgr.addColorStop(1, C.furDk);
        ctx.fillStyle = hgr; ctx.beginPath(); fluff(ctx, 0, 0, 0.265, 0.228, 17, 0.019, 0.25); ctx.fill();
        face(C, st, 1.12);
        // a flower pops open on her head
        if (st.flower > 0) {
          var fs = st.flower;
          ctx.save(); ctx.translate(0.14, -0.2); ctx.rotate(0.4);
          ctx.scale(fs, fs);
          ctx.fillStyle = '#3FA35E'; ctx.beginPath(); ctx.moveTo(-0.01, 0.01); ctx.quadraticCurveTo(-0.08, -0.02, -0.11, 0.04); ctx.quadraticCurveTo(-0.05, 0.06, -0.01, 0.01); ctx.fill();
          ctx.drawImage(flSpr[0], -0.085, -0.085, 0.17, 0.17);
          ctx.restore();
        }
        ctx.restore();
        // the gripping hands over the branch
        gripHand(-SHX, SHY, -1, 0, C);
        if (!st.release) gripHand(SHX, SHY, 1, 0, C);
        else if (!armBehind) freeArm(st, C);
      }
      function holdArm(s, C, dy) {
        var sy = SSY + dy, sx = s * (SSX + 0.04 * dy);
        ctx.fillStyle = C.line; ctx.beginPath(); limb(ctx, sx, sy, 0.135, s * SHX, SHY, 0.1, 0.022); ctx.fill();
        var ag = ctx.createLinearGradient(sx, sy, s * SHX, SHY);
        ag.addColorStop(0, C.fur); ag.addColorStop(1, C.furLt);
        ctx.fillStyle = ag; ctx.beginPath(); limb(ctx, sx, sy, 0.135, s * SHX, SHY, 0.1, 0); ctx.fill();
        ctx.strokeStyle = hexA(C.furDk, 0.55); ctx.lineWidth = 0.011; ctx.beginPath();
        for (var i = 1; i < 4; i++) { var q = i / 4, x = lerp(sx, s * SHX, q), y = lerp(sy, SHY, q); ctx.moveTo(x - s * 0.04, y); ctx.lineTo(x - s * 0.065, y + 0.025); }
        ctx.stroke();
      }
      function freeArm(st, C) {
        var a = st.armA, len = st.armL, hx = SSX + Math.cos(a) * len, hy = SSY + Math.sin(a) * len;
        ctx.fillStyle = C.line; ctx.beginPath(); limb(ctx, SSX, SSY, 0.135, hx, hy, 0.1, 0.022); ctx.fill();
        var ag = ctx.createLinearGradient(SSX, SSY, hx, hy);
        ag.addColorStop(0, C.fur); ag.addColorStop(1, C.furLt);
        ctx.fillStyle = ag; ctx.beginPath(); limb(ctx, SSX, SSY, 0.135, hx, hy, 0.1, 0); ctx.fill();
        if (st.release < 0.35) gripHand(hx, hy, 1, st.release / 0.35, C);
        else waveHand(hx, hy, a + st.handA, C);
      }
      // baby sloth: hugging mum's tummy, looks at us, may wave
      var BST = { open: 0, happy: false, smile: 0.4, wave: 0 };
      function drawBaby(b, t) {
        var C = BABY;
        ctx.save(); ctx.translate(0, 0.8);
        // little arms round mum's sides
        for (var s = -1; s <= 1; s += 2) {
          if (s === 1 && b.wave > 0.02) continue;
          ctx.fillStyle = C.line; ctx.beginPath(); limb(ctx, s * 0.06, 0.12, 0.075, s * 0.2, 0.06, 0.06, 0.014); ctx.fill();
          ctx.fillStyle = C.fur; ctx.beginPath(); limb(ctx, s * 0.06, 0.12, 0.075, s * 0.2, 0.06, 0.06, 0); ctx.fill();
          for (var k = -1; k <= 1; k++) claw(s * 0.22, 0.06 + k * 0.016, (s > 0 ? 0 : Math.PI) + k * 0.3, 0.04, 0.006, C);
        }
        // body + head
        ctx.fillStyle = C.line; ctx.beginPath(); fluff(ctx, 0, 0.17, 0.115, 0.11, 12, 0.012, 0.2); ctx.fill();
        ctx.fillStyle = C.fur; ctx.beginPath(); fluff(ctx, 0, 0.17, 0.1, 0.095, 12, 0.012, 0.2); ctx.fill();
        ctx.fillStyle = C.line; ctx.beginPath(); fluff(ctx, 0, 0, 0.128, 0.114, 13, 0.012, 0.3); ctx.fill();
        var hg = ctx.createRadialGradient(-0.04, -0.05, 0.01, 0, 0, 0.14);
        hg.addColorStop(0, C.furLt); hg.addColorStop(0.6, C.fur); hg.addColorStop(1, C.furDk);
        ctx.fillStyle = hg; ctx.beginPath(); fluff(ctx, 0, 0, 0.115, 0.101, 13, 0.012, 0.3); ctx.fill();
        BST.open = b.open; BST.happy = b.happy; BST.smile = b.smile;
        face(C, BST, 0.5);
        if (b.wave > 0.02) {
          var a = lerp(-0.4, -1.15, b.wave) + 0.35 * Math.sin(t * 0.009) * clamp01(b.wave * 1.5 - 0.5);
          var hx = 0.09 + Math.cos(a) * 0.15, hy = 0.12 + Math.sin(a) * 0.15;
          ctx.fillStyle = C.line; ctx.beginPath(); limb(ctx, 0.09, 0.12, 0.075, hx, hy, 0.06, 0.014); ctx.fill();
          ctx.fillStyle = C.fur; ctx.beginPath(); limb(ctx, 0.09, 0.12, 0.075, hx, hy, 0.06, 0); ctx.fill();
          for (var j = -1; j <= 1; j++) claw(hx + Math.cos(a + j * 0.45) * 0.025, hy + Math.sin(a + j * 0.45) * 0.025, a + j * 0.45 - 0.2, 0.05, 0.007, C);
        }
        ctx.restore();
      }

      var SST = { open: 0, happy: false, smile: 0, tilt: 0, release: 0, armA: -1.6, armL: 0.58, handA: 0, flower: 0, leg: 0, tuck: 0, baby: null };
      var BABYS = { open: 0, happy: false, smile: 0.3, wave: 0 };
      function blinkAt(t, at) { var q = (t - ms(at)) / 340; return q > 0 && q < 1 ? Math.abs(Math.cos(q * Math.PI)) : 1; }

      var raf = 0, killed = false, t0 = performance.now();
      function frame(now) {
        if (killed) return;
        var t = now - t0, gFade = clamp01((dur - t) / 280);
        cv.style.opacity = Math.min(clamp01(t / 220), gFade).toFixed(3);
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        ctx.clearRect(0, 0, W, H);
        var u = Lx.u, top = Lx.top, i;

        // 1. jungle backdrop + fireflies (behind the sloth)
        ctx.drawImage(back, 0, 0, W, H);
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < FLIES.length; i++) {
          var F = FLIES[i];
          var fx = F.x * W + Math.sin(t * 0.0006 * F.sp + F.ph) * 0.04 * W;
          var fy = top + 0.06 * H + F.y * (H - top - 0.06 * H) + Math.sin(t * 0.0011 * F.sp + F.ph * 1.7) * 0.03 * H;
          var fb = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * 0.0035 * F.sp + F.ph * 3), 2);
          glowDot(sprFly, fx, fy, (12 * F.r) * unit + 4, 0.8 * fb);
          ctx.fillStyle = 'rgba(250,255,215,' + fb.toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(fx, fy, 1.6 * unit + 0.6, 0, TAU); ctx.fill();
        }
        ctx.restore();

        // 2. sloth state
        var st = SST;
        var o1 = smooth(prog(t, [T.open[0], T.open[1]])), o2 = smooth(prog(t, [T.open[2], T.open[3]]));
        st.open = (0.5 * o1 + 0.5 * o2) * blinkAt(t, T.blink);
        st.smile = smooth(prog(t, T.smile));
        st.tilt = 0.16 * (1 - smooth(prog(t, T.tilt))) + 0.03 * Math.sin(t * 0.0013);
        st.happy = !!(T.happy && t > ms(T.happy[0]) && t < ms(T.happy[1]));
        if (st.happy) st.smile = 1;
        var rq = prog(t, T.rel);
        st.release = rq;
        // the free arm: unhook (slowly), swing out, then a big slow wave
        var tw0 = ms(T.rel[0]) + 0.55 * ms(T.rel[1] - T.rel[0]);
        var waveOsc = t > tw0 ? 0.32 * Math.sin((t - tw0) * 0.0062) * clamp01((t - tw0) / 300) : 0;
        st.armA = lerp(Math.atan2(SHY - SSY, SHX - SSX), -0.82, easeInOut(clamp01((rq - 0.15) / 0.85))) + waveOsc;
        st.armL = lerp(0.58, 0.5, easeInOut(rq));
        st.handA = -0.15 + 0.35 * waveOsc;
        var fq = clamp01((t - ms(T.flower)) / 300);
        st.flower = fq > 0 ? easeOutBack(fq) : 0;
        // whole-body motion: sleepy sway, one-arm hang tilt, super's full swing
        var sway = 0.035 * Math.sin(t * 0.0017) * (1 - 0.6 * rq);
        var psi = 0.2 * easeInOut(clamp01((rq - 0.1) / 0.9)) + 0.03 * Math.sin((t - ms(T.rel[0])) * 0.004) * rq;
        var swing = 0, omega = 0;
        if (T.swing) {
          var sq = prog(t, T.swing);
          swing = easeInOut(sq) * TAU;
          var sq2 = prog(t + 30, T.swing);
          omega = (easeInOut(sq2) - easeInOut(sq)) * TAU / 30 * 1000;    // rad / s
        }
        st.leg = 0.08 * Math.sin(t * 0.0021 + 0.8) - 0.1 * omega - 0.25 * psi;
        st.tuck = T.swing ? smooth(prog(t, [T.swing[0] - 0.02, T.swing[0] + 0.06])) * (1 - smooth(prog(t, [T.swing[1] - 0.07, T.swing[1] + 0.01]))) : 0;
        if (isSuper) {
          var b = BABYS;
          b.open = smooth(prog(t, T.babyOpen)) * blinkAt(t, T.blink + 0.04);
          b.happy = t > ms(T.swing[0]) && t < ms(T.swing[1]) && b.open > 0.5;
          b.smile = 0.3 + 0.7 * smooth(prog(t, [T.babyOpen[0], T.babyOpen[1] + 0.06]));
          var bw = clamp01((t - ms(T.babyWave)) / 450);
          b.wave = bw > 0 ? easeOutBack(bw) : 0;
          st.baby = b;
        }

        // 3. the branch, then the sloth hanging from it (gripping in front)
        ctx.drawImage(branch, 0, 0, W, H);
        // flowers along the branch (super: they bloom in a wave from the middle)
        for (i = 0; i < BUDS.length; i++) {
          var B = BUDS[i];
          if (B.at < 0) { drawFlower(B.x, B.y, B.s, B.rot + 0.1 * Math.sin(t * 0.002 + i), B.c, 1); continue; }
          var bq = clamp01((t - B.at) / 380);
          if (bq < 1) drawBud(B.x, B.y, B.s, B.rot, B.c, 1 - bq * 0.7);
          if (bq > 0) {
            drawFlower(B.x, B.y, B.s, B.rot + (1 - bq) * 1.2, B.c, easeOutBack(bq));
            if (bq < 1) {
              ctx.save(); ctx.globalCompositeOperation = 'lighter';
              glowDot(sprPink, B.x, B.y, B.s * (1 + 2 * bq), 0.6 * (1 - bq));
              ctx.restore();
            }
          }
        }
        ctx.save();
        ctx.translate(cx, Lx.by); ctx.scale(u, u);
        ctx.rotate(swing + sway);
        ctx.translate(-SHX, SHY); ctx.rotate(psi); ctx.translate(SHX, -SHY);
        drawSloth(st, MUM, t);
        ctx.restore();

        // 4. hearts drifting up lazily, sparkles round the new flower
        var headX, headY;
        (function () {   // where the head flower is now (world), for the hearts + pop sparkle
          var c0 = Math.cos(swing + sway), s0 = Math.sin(swing + sway);
          var lx = 0.14, ly = 0.45 - 0.2;
          var rx = lx + SHX, ry = ly - SHY, cp = Math.cos(psi), sp = Math.sin(psi);
          var px = rx * cp - ry * sp - SHX, py = rx * sp + ry * cp + SHY;
          headX = cx + (px * c0 - py * s0) * u; headY = Lx.by + (px * s0 + py * c0) * u;
        })();
        if (fq > 0 && fq < 1) {
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          glowDot(sprPink, headX, headY, u * (0.08 + 0.25 * fq), 0.8 * (1 - fq));
          for (i = 0; i < 7; i++) {
            var sa = i / 7 * TAU, sr2 = u * (0.06 + 0.16 * easeOut(fq));
            ctx.fillStyle = hexA(i % 2 ? accent : '#FFFFFF', 1 - fq); sparkPath(ctx, headX + Math.cos(sa) * sr2, headY + Math.sin(sa) * sr2, u * 0.025 * (1 - fq * 0.5)); ctx.fill();
          }
          ctx.restore();
        }
        for (i = 0; i < HEARTS.length; i++) {
          var Hh = HEARTS[i], ha = (t - Hh.at) / 1000;
          if (ha <= 0) continue;
          var hy = headY + 0.08 * u - ha * Hh.sp * u * (1 + 0.15 * ha);
          var hx = headX - 0.12 * u + Hh.side * (0.18 * u + Hh.dx * u * easeOut(ha / 0.9)) + Math.sin(ha * 2.4 + Hh.ph) * 0.05 * u;
          var hs = Hh.sz * u * easeOutBack(clamp01(ha / 0.35));
          var hA = clamp01(ha / 0.2) * clamp01((hy - top - hs) / (0.12 * u)) * gFade;
          if (hA <= 0) continue;
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          glowDot(sprPink, hx, hy, hs * 2.6, 0.45 * hA);
          ctx.restore();
          ctx.save(); ctx.translate(hx, hy); ctx.rotate(0.25 * Math.sin(ha * 2 + Hh.ph)); ctx.globalAlpha = hA;
          heartShape(ctx, 0, 0, hs); ctx.fillStyle = Hh.c; ctx.fill();
          ctx.strokeStyle = hexA(mixHex(Hh.c, '#6A1030', 0.5), 0.6); ctx.lineWidth = Math.max(1, hs * 0.1); ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(-hs * 0.38, -hs * 0.3, hs * 0.2, hs * 0.12, -0.6, 0, TAU); ctx.fill();
          ctx.restore();
        }

        // 5. foreground leaves + glowing mushrooms
        ctx.drawImage(front, 0, 0, W, H);
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < SHROOM.length; i++) {
          var S = SHROOM[i], pulse = 0.55 + 0.45 * Math.sin(t * 0.003 + S.ph);
          glowDot(sprJ, S.x, S.y, S.r * 1.6, 0.5 * pulse);
        }
        ctx.restore();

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
        back.width = back.height = 0; branch.width = branch.height = 0; front.width = front.height = 0;
        sprFly = sprJ = sprPink = null; flSpr = []; BUDS = []; FLIES = []; SHROOM = []; HEARTS = [];
      };
    }
  });
})();
