/* ── reef/rigs/painted2.js — the creatures of the reef's SECOND world (2026-12) ──
   Lionfish · Moray eel · Garden eels · Blue-spotted ray · Manta ray · Cuttlefish
   · Reef squid · Nudibranch · Hermit crab — painted the way painted.js paints
   the first world's: real proportions, colour from back to belly, light from
   above, a glossy eye. They live in reef4.bg.js's world 'b' (the canyon you reach
   by tapping the far reef) and nowhere else.

   API (the same contract as painted.js) — window.<Name>Rig = { draw(ctx, L, t),
   BOX, LEN, FRAMES, ACT_SECONDS, COATS, mouth(L) [, STRIDE] }
     L = { x, y, s, dir, wt, pose, coat }
       wt    the cruise phase in radians. The cruise look is a PURE FUNCTION of
             wt (2π-periodic): the scene bakes FRAMES cells of BOX and blits them
       pose  0..1 — the creature's trick, drawn live (0 and 1 = the cruise look)
   UNIT SPACE: facing +x, y down. Swimmers (lionfish, manta, cuttlefish, squid,
   ray): (0, 0) = mid-body. The moray: (0, 0) = the mouth of its hole, out of
   which it reaches toward +x. The garden eels, the nudibranch and the hermit
   crab: (0, 0) = the ground under them.
   Dev page: reef/rigs/painted2_dev.html (every creature, large, in motion).     */
(function(){
  'use strict';
  const TAU = Math.PI * 2, clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v, lerp = (a, b, k) => a + (b - a) * k;
  const smooth = k => { k = clamp01(k); return k * k * (3 - 2 * k); };
  const lg = (g, x0, y0, x1, y1, st) => { const q = g.createLinearGradient(x0, y0, x1, y1); for (const s of st) q.addColorStop(s[0], s[1]); return q; };
  const rg = (g, x, y, r0, r1, st) => { const q = g.createRadialGradient(x, y, r0, x, y, r1); for (const s of st) q.addColorStop(s[0], s[1]); return q; };
  const open = (g, L) => { g.save(); g.translate(L.x || 0, L.y || 0); g.scale((L.s || 1) * (L.dir || 1), L.s || 1); };
  const env = q => Math.sin(Math.PI * clamp01(q));                 // a trick's 0 → 1 → 0 envelope
  const at = (L, x, y) => ({ x: (L.x || 0) + x * (L.s || 1) * (L.dir || 1), y: (L.y || 0) + y * (L.s || 1) });
  const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  // a glossy eye: a dark ring, an iris, the pupil, two lights
  function eye(g, x, y, r, iris){
    g.fillStyle = 'rgba(12,10,26,.7)'; g.beginPath(); g.arc(x, y, r + 0.9, 0, TAU); g.fill();
    g.fillStyle = rg(g, x - r * 0.2, y - r * 0.3, r * 0.2, r, [[0, '#ffffff'], [0.35, iris], [1, '#1a1426']]); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    g.fillStyle = '#0a0816'; g.beginPath(); g.arc(x + r * 0.08, y, r * 0.56, 0, TAU); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x + r * 0.34, y - r * 0.34, r * 0.26, 0, TAU); g.fill();
    g.globalAlpha = 0.6; g.beginPath(); g.arc(x - r * 0.24, y + r * 0.34, r * 0.13, 0, TAU); g.fill(); g.globalAlpha = 1;
  }
  // a tapering limb through points (round joints): w0 wide at the start, w1 at the end
  function taper(g, P, w0, w1, col){
    g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round';
    for (let i = 0; i < P.length - 1; i++){ g.lineWidth = lerp(w0, w1, i / (P.length - 1)); g.beginPath(); g.moveTo(P[i][0], P[i][1]); g.lineTo(P[i + 1][0], P[i + 1][1]); g.stroke(); }
  }
  // the outline of a body that follows a spine: wf(u) = its half width at u along it (belly side first, back along the back)
  function tube(g, P, wf){
    const n = P.length, A = [], B = [];
    for (let i = 0; i < n; i++){
      const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, w = wf(i / (n - 1));
      A.push([P[i][0] - dy / d * w, P[i][1] + dx / d * w]); B.push([P[i][0] + dy / d * w, P[i][1] - dx / d * w]);
    }
    g.beginPath(); g.moveTo(A[0][0], A[0][1]);
    for (let i = 1; i < n; i++) g.lineTo(A[i][0], A[i][1]);
    for (let i = n - 1; i >= 0; i--) g.lineTo(B[i][0], B[i][1]);
    g.closePath();
  }
  // a fin ray, or a spine, banded pale and dark along its length
  function banded(g, x0, y0, x1, y1, w, pale, dark, d){
    g.lineCap = 'round'; g.lineWidth = w; g.strokeStyle = pale; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    g.lineCap = 'butt'; g.strokeStyle = dark; g.setLineDash([d, d]); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.setLineDash([]);
  }
  const ell = (g, x, y, rx, ry, rot) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, TAU); };

  // ══ THE LIONFISH: a deep striped body under a crown of long banded spines, the
  //    pectoral fins two great feathered fans; it hangs in the water, hardly moving.
  //    Trick: it spreads every fin as wide as it will go, and shivers.
  const LION_COATS = { red: ['#8a2a20', '#cc5a3c', '#f7e8cf', '#e78e62'], dusk: ['#43223a', '#8a4664', '#f3e4dc', '#bd6f8c'], gold: ['#8a551a', '#d09a44', '#fcf1d2', '#ecbb66'] };   // stripe · its paler edge · cream · fin membrane
  const L_BANDS = (() => { const o = []; let x = -48, i = 0; while (x < 52){ const w = i % 2 ? 1.7 : 4.6 + (i % 3) * 1.1; o.push([x + w / 2, w]); x += w + (i % 2 ? 2.4 : 2.2); i++; } return o; })();
  function lionfish(g, L, t){
    const C = LION_COATS[L.coat] || LION_COATS.red, wt = L.wt || 0, q = L.pose || 0, e = env(q), st = Math.sin(wt), flare = 1 + 0.26 * e;
    open(g, L); g.rotate(Math.sin(q * TAU * 5) * 0.035 * e); g.translate(0, st * 1.6);
    const fan = (ox, oy, mid, half, n, len, far) => {            // a pectoral fin: long rays, a spotted membrane between them, each ray running on as a free filament
      const T = [];
      for (let i = 0; i < n; i++){ const u = i / (n - 1), a = mid + (u * 2 - 1) * half * flare + Math.sin(wt - i * 0.5) * 0.05, l = len * (0.74 + 0.26 * Math.sin(Math.PI * (0.12 + 0.8 * u))) * (1 + 0.08 * e); T.push([Math.cos(a) * l, Math.sin(a) * l]); }
      g.globalAlpha = far ? 0.6 : 0.86; g.fillStyle = rg(g, ox, oy, 4, len * 0.78, [[0, C[3]], [0.6, C[1]], [1, C[0]]]);
      g.beginPath(); g.moveTo(ox, oy);
      for (let i = 0; i < n; i++){ const x = ox + T[i][0] * 0.76, y = oy + T[i][1] * 0.76;
        if (!i) g.lineTo(x, y); else g.quadraticCurveTo(ox + (T[i - 1][0] + T[i][0]) * 0.31, oy + (T[i - 1][1] + T[i][1]) * 0.31, x, y); }
      g.closePath(); g.fill(); g.globalAlpha = 1;
      g.fillStyle = far ? 'rgba(40,14,24,.4)' : 'rgba(40,14,24,.62)'; g.beginPath();
      for (let i = 0; i < n - 1; i++) for (const m of [0.16, 0.24, 0.31]){ const x = ox + (T[i][0] + T[i + 1][0]) * m, y = oy + (T[i][1] + T[i + 1][1]) * m; g.moveTo(x + 1.5, y); g.arc(x, y, 1.5, 0, TAU); }
      g.fill();
      for (const p of T) banded(g, ox, oy, ox + p[0], oy + p[1], far ? 1.1 : 1.5, C[2], C[0], 4.4);
    };
    const lobe = (path, dots) => {                                // a soft fin: clear, with rows of dark dots
      g.fillStyle = 'rgba(255,236,212,.8)'; path(); g.fill(); g.globalAlpha = 0.34; g.fillStyle = C[3]; g.fill(); g.globalAlpha = 1; g.strokeStyle = 'rgba(120,50,40,.5)'; g.lineWidth = 0.8; path(); g.stroke();
      g.fillStyle = 'rgba(60,20,24,.7)'; g.beginPath(); for (const d of dots){ g.moveTo(d[0] + 1.2, d[1]); g.arc(d[0], d[1], 1.2, 0, TAU); } g.fill();
    };
    fan(19, 3, 2.3, 0.86, 9, 58, true);                           // the far pectoral fan
    g.save(); g.translate(-46, 0.5); g.rotate(Math.sin(wt - 1) * 0.2);                                                              // the tail fin
    lobe(() => { g.beginPath(); g.moveTo(1, -4.5); g.bezierCurveTo(-14, -16, -30, -15, -33, 0); g.bezierCurveTo(-30, 15, -14, 16, 1, 5.5); g.closePath(); },
         [[-9, -5], [-9, 0.5], [-9, 6], [-16, -8], [-16, -2.6], [-16, 3], [-16, 8.6], [-23, -8], [-23, -2.6], [-23, 3], [-23, 8.4], [-29, -3], [-29, 3]]);
    g.restore();
    g.save(); g.translate(-20, -16); g.rotate(Math.sin(wt - 0.5) * 0.1 - 0.1 * e);                                                  // the soft dorsal fin
    lobe(() => { g.beginPath(); g.moveTo(2, 0); g.bezierCurveTo(0, -21, -19, -23, -25, 9); g.closePath(); }, [[-5, -7], [-10, -11], [-15, -9], [-9, -3], [-15, -2], [-19, 1]]);
    g.restore();
    g.save(); g.translate(-14, 16.5); g.rotate(-Math.sin(wt - 0.5) * 0.1 + 0.1 * e);                                                // the anal fin
    lobe(() => { g.beginPath(); g.moveTo(2, 0); g.bezierCurveTo(-2, 19, -22, 18, -30, -10); g.closePath(); }, [[-6, 6], [-12, 9], [-18, 7], [-11, 2], [-19, 0]]);
    g.restore();
    for (let i = 0; i < 12; i++){                                 // the dorsal spines: banded needles, each with its little flag of skin
      const u = i / 11, bx = lerp(30, -19, u), by = -20.2 + 0.0042 * (bx - 8) * (bx - 8), a = -1.6 + (0.38 - 0.86 * u) * flare + Math.sin(wt + i * 0.5) * 0.04, l = (29 + 17 * Math.sin(Math.PI * (0.14 + 0.72 * u))) * (1 + 0.1 * e);
      const tx = bx + Math.cos(a) * l, ty = by + Math.sin(a) * l;
      g.fillStyle = C[3]; g.globalAlpha = 0.62; g.beginPath(); g.moveTo(bx + 1, by + 2); g.lineTo(bx + Math.cos(a) * l * 0.66, by + Math.sin(a) * l * 0.66); g.quadraticCurveTo(bx - 4, by - l * 0.26, bx - 4.6, by + 2); g.closePath(); g.fill(); g.globalAlpha = 1;
      banded(g, bx, by + 1, tx, ty, 1.7, C[2], C[0], 4);
    }
    g.fillStyle = C[0]; g.beginPath(); g.moveTo(12, 16); g.bezierCurveTo(8, 30, -4, 40, -14, 42); g.bezierCurveTo(-8, 32, -4, 24, 0, 17); g.closePath(); g.fill();          // the pelvic fin
    g.fillStyle = C[2]; g.beginPath(); for (const d of [[4, 24], [0, 30], [-5, 35], [-3, 27], [-9, 39]]){ g.moveTo(d[0] + 1.1, d[1]); g.arc(d[0], d[1], 1.1, 0, TAU); } g.fill();
    const body = () => { g.beginPath(); g.moveTo(53, 2); g.bezierCurveTo(47, -10, 35, -18.5, 18, -20.5); g.bezierCurveTo(-4, -22.5, -30, -14, -46, -5); g.lineTo(-50, -4.2); g.lineTo(-50, 5.2);
      g.bezierCurveTo(-30, 12, -8, 20.5, 14, 19.5); g.bezierCurveTo(33, 18.5, 47, 12, 53, 2); g.closePath(); };
    g.fillStyle = lg(g, 0, -21, 0, 20, [[0, '#e9d2b0'], [0.5, C[2]], [1, '#fffaf0']]); body(); g.fill();
    g.save(); body(); g.clip();
    g.lineCap = 'butt';
    for (const [x, w] of L_BANDS){ const k = clamp01((x - 14) / 34);                                                                // the stripes: upright along the body, leaning forward across the head
      g.strokeStyle = w > 2 ? lg(g, x - w / 2, 0, x + w / 2, 0, [[0, C[1]], [0.3, C[0]], [0.7, C[0]], [1, C[1]]]) : C[0]; g.lineWidth = w;
      g.beginPath(); g.moveTo(x + k * 9, -24); g.quadraticCurveTo(x - 2.6 + k * 2, 0, x - k * 11, 24); g.stroke(); }
    g.fillStyle = lg(g, 0, -21, 0, -6, [[0, 'rgba(255,246,226,.5)'], [1, 'rgba(255,246,226,0)']]); g.fillRect(-52, -22, 108, 16);     // the light on its back
    g.fillStyle = lg(g, 0, 6, 0, 21, [[0, 'rgba(60,20,40,0)'], [1, 'rgba(60,20,40,.3)']]); g.fillRect(-52, 6, 108, 16);
    g.restore();
    g.strokeStyle = 'rgba(70,20,24,.55)'; g.lineWidth = 0.9; body(); g.stroke();
    for (const [x, y, dx, dy] of [[31, -17, -4, -14], [37, -14.5, 3, -12]]){                                                         // the two leafy horns over its eyes
      g.fillStyle = C[0]; g.beginPath(); g.moveTo(x - 2.2, y); g.quadraticCurveTo(x + dx - 3, y + dy * 0.6, x + dx, y + dy); g.quadraticCurveTo(x + dx + 3.4, y + dy * 0.5, x + 2.2, y + 1); g.closePath(); g.fill();
      g.strokeStyle = C[2]; g.lineWidth = 1; g.beginPath(); g.moveTo(x + dx * 0.3 - 1.8, y + dy * 0.4); g.lineTo(x + dx * 0.3 + 2, y + dy * 0.36); g.moveTo(x + dx * 0.66 - 1.4, y + dy * 0.72); g.lineTo(x + dx * 0.66 + 1.6, y + dy * 0.68); g.stroke(); }
    g.strokeStyle = C[0]; g.lineWidth = 1.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(45, 11.5); g.lineTo(46, 17); g.moveTo(41, 13.5); g.lineTo(41, 19.5); g.moveTo(37, 15); g.lineTo(36, 20); g.stroke();     // the little beard under its chin
    g.strokeStyle = 'rgba(70,20,24,.8)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(52.6, 3); g.quadraticCurveTo(47, 6.6, 41, 9.4); g.stroke();                                                                  // the mouth
    eye(g, 35, -5.6, 5, '#c0702c');
    fan(15, 5, 2.42, 0.92, 11, 64, false);                        // the near pectoral fan
    g.restore();
  }
  window.LionfishRig = { draw: lionfish, mouth: L => at(L, 52, 4), BOX: [-90, -76, 76, 78], LEN: 142, FRAMES: 16, ACT_SECONDS: 2.6, COATS: Object.keys(LION_COATS) };

  // ══ THE MORAY EEL: it lives in a hole in the rock and looks out of it — a thick
  //    neck, a long head, its mouth opening and closing as it breathes.
  //    Trick: it shoots out, jaws wide, and draws back.
  const MORAY_COATS = { leopard: ['#e6d08c', '#fbf3cf', '#5a3620', '#b8944a'], green: ['#74932e', '#c3d466', '#34481a', '#56701f'], ember: ['#c0703c', '#f2c08a', '#5e2a18', '#8e4c26'] };   // body · its light · spots · fin
  const M_SPOTS = (() => { const r = seeded(11), o = []; for (let i = 0; i < 46; i++) o.push([0.04 + r() * 0.96, (r() * 2 - 1) * 0.86, 1.3 + r() * 2.7]); return o; })();
  function moray(g, L, t){
    const C = MORAY_COATS[L.coat] || MORAY_COATS.leopard, wt = L.wt || 0, q = L.pose || 0, e = env(q), st = Math.sin(wt), s2 = Math.sin(wt * 2);
    open(g, L);
    const reach = 62 + 5 * st + 46 * e, n = 12, P = [];
    for (let i = 0; i <= n; i++){ const u = i / n; P.push([-12 + u * (reach + 12), 3 - 15 * u * u + Math.sin(wt - u * 2.4) * 4.6 * u + Math.sin(q * TAU * 3) * 5 * e * u]); }
    const wf = u => 11.4 + 2.2 * Math.sin(Math.PI * Math.min(1, u * 1.15)) - 2.6 * u * u;
    const hx = P[n][0], hy = P[n][1], ha = Math.atan2(P[n][1] - P[n - 1][1], P[n][0] - P[n - 1][0]);
    g.fillStyle = C[3]; tube(g, P.map(p => [p[0], p[1] - 3.6]), u => wf(u) + 1.4 * Math.sin(Math.PI * clamp01(u * 1.3))); g.fill();     // the long fin down its back
    g.fillStyle = lg(g, 0, -24, 0, 16, [[0, C[1]], [0.4, C[0]], [1, C[3]]]); tube(g, P, wf); g.fill();
    g.save(); tube(g, P, wf); g.clip();
    g.fillStyle = C[2]; g.globalAlpha = 0.86; g.beginPath();
    for (const [u, v, r] of M_SPOTS){ const f = u * n, i = Math.min(n - 1, Math.floor(f)), k = f - i, x = lerp(P[i][0], P[i + 1][0], k), y = lerp(P[i][1], P[i + 1][1], k) + v * wf(u); g.moveTo(x + r, y); g.ellipse(x, y, r * 1.2, r, 0, 0, TAU); }
    g.fill(); g.globalAlpha = 1;
    g.fillStyle = lg(g, 0, -26, 0, -8, [[0, 'rgba(255,252,230,.4)'], [1, 'rgba(255,252,230,0)']]); g.fillRect(-14, -30, reach + 40, 24);
    g.fillStyle = lg(g, -13, 0, 10, 0, [[0, 'rgba(8,8,30,.95)'], [0.45, 'rgba(8,8,30,.6)'], [1, 'rgba(8,8,30,0)']]); g.fillRect(-14, -30, 26, 60);      // it comes out of the dark
    g.restore();
    g.translate(hx, hy); g.rotate(ha);
    const gape = 0.12 + 0.1 * (0.5 + 0.5 * s2) + 0.62 * e;
    g.fillStyle = '#7c2238'; g.beginPath(); g.moveTo(2, 1); g.lineTo(31, -2); g.lineTo(2 + Math.cos(gape) * 28, 3 + Math.sin(gape) * 28); g.closePath(); g.fill();          // inside its mouth
    g.save(); g.translate(3, 2.6); g.rotate(gape);                                                                                 // the lower jaw
    g.fillStyle = lg(g, 0, 0, 0, 10, [[0, C[0]], [1, C[1]]]); g.beginPath(); g.moveTo(-9, -1); g.lineTo(27, -1.2); g.quadraticCurveTo(30, 0.6, 26, 3); g.bezierCurveTo(16, 8.6, 2, 9.6, -9, 8.6); g.closePath(); g.fill();
    g.fillStyle = '#fffdf4'; g.beginPath(); for (const x of [10, 15, 20, 24.6]){ g.moveTo(x - 1.1, -1); g.lineTo(x, -3.6); g.lineTo(x + 1.1, -1); } g.fill();
    g.restore();
    const skull = () => { g.beginPath(); g.moveTo(-6, -wf(1) + 0.6); g.bezierCurveTo(6, -13.6, 19, -11.6, 28, -7); g.quadraticCurveTo(34.6, -4, 32, -0.6); g.lineTo(2, 1.6); g.lineTo(-6, 9); g.closePath(); };
    g.fillStyle = lg(g, 0, -13, 0, 4, [[0, C[1]], [0.5, C[0]], [1, C[0]]]); skull(); g.fill();
    g.save(); skull(); g.clip(); g.fillStyle = C[2]; g.globalAlpha = 0.86; g.beginPath(); for (const [x, y, r] of [[3, -6, 2.2], [9, -9.6, 1.6], [12, -4, 1.8], [18, -8.4, 1.3], [24, -4.6, 1.1], [1, 0, 1.6], [7, -1, 1.2]]){ g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } g.fill(); g.restore(); g.globalAlpha = 1;
    g.fillStyle = '#fffdf4'; g.beginPath(); for (const x of [13, 18, 23, 27.4]){ g.moveTo(x - 1.1, 0.9 - x * 0.07); g.lineTo(x, 3.6 - x * 0.07); g.lineTo(x + 1.1, 0.8 - x * 0.07); } g.fill();
    g.strokeStyle = C[3]; g.lineWidth = 1.7; g.lineCap = 'round'; g.beginPath(); g.moveTo(30.6, -5); g.lineTo(34.4, -8.4); g.stroke();                                           // the little tube of its nostril
    eye(g, 19.6, -5.6, 3, '#f1e2a4');
    g.restore();
  }
  window.MorayRig = { draw: moray, mouth: L => at(L, 96, -12), BOX: [-16, -46, 116, 26], LEN: 160, FRAMES: 16, ACT_SECONDS: 1.9, COATS: Object.keys(MORAY_COATS) };

  // ══ THE GARDEN EELS: a little meadow of them, each standing out of its own
  //    burrow in the sand and leaning into the current like a question mark.
  //    Trick: every one of them is gone in a blink — then they come up again, one by one.
  const EEL_SET = [[-43, -4, 96, 1.7, 1], [10, -3, 88, 4.4, 1], [66, -3, 72, 2.6, 0], [-70, 3, 76, 0, 0], [-17, 4, 62, 3.1, 0], [38, 3, 106, 0.9, 1]];   // x, y, height, phase, kind (0 spotted · 1 banded) — the far ones first
  function eels(g, L, t){
    const wt = L.wt || 0, q = L.pose || 0;
    open(g, L);
    EEL_SET.forEach(([x0, y0, h0, ph, kind], i) => {
      g.fillStyle = 'rgba(70,56,96,.22)'; ell(g, x0 + 2, y0 + 1.6, 13, 4); g.fill();                                                  // its burrow: a ring of sand thrown up round a dark mouth
      g.fillStyle = 'rgba(255,250,236,.85)'; ell(g, x0, y0, 9.6, 3.2); g.fill();
      g.fillStyle = 'rgba(58,44,84,.75)'; ell(g, x0, y0 - 0.3, 4.6, 1.7); g.fill();
      const back = 0.42 + 0.075 * ((i * 4) % 6), down = q > 0 ? smooth(q / 0.08) * (1 - smooth((q - back) / 0.16)) : 0;
      const h = h0 * (0.86 + 0.14 * Math.sin(wt + ph)) * (1 - 0.95 * down);
      if (h < 4) return;
      const n = 13, P = [[x0, y0]], seg = h / n; let x = x0, y = y0, a = 0;
      for (let k = 1; k <= n; k++){ const v = k / n; a = -Math.PI / 2 + (1.05 + 0.22 * Math.sin(wt + ph + 1)) * Math.pow(v, 1.8) * 1.2 + Math.sin(wt + ph + v * 3) * 0.1 * v; x += Math.cos(a) * seg; y += Math.sin(a) * seg; P.push([x, y]); }
      taper(g, P, 6.2, 5.2, 'rgba(44,30,66,.5)');
      if (kind){ g.lineCap = 'round'; for (let k = 0; k < n; k++){ g.strokeStyle = k % 2 ? '#fffaf0' : '#f08a2c'; g.lineWidth = lerp(4.8, 3.8, k / n); g.beginPath(); g.moveTo(P[k][0], P[k][1]); g.lineTo(P[k + 1][0], P[k + 1][1]); g.stroke(); } }
      else {
        taper(g, P, 4.8, 3.8, '#f6f0e2');
        g.fillStyle = '#2c2440'; g.beginPath(); for (let k = 1; k < n; k++){ const p = P[k], r = k === 4 || k === 8 ? 1.9 : 0.8; g.moveTo(p[0] + r, p[1]); g.arc(p[0] + (k % 2 ? 0.9 : -0.9), p[1], r, 0, TAU); } g.fill();
      }
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(P[1][0] - 1.3, P[1][1]); for (let k = 2; k < n; k++) g.lineTo(P[k][0] - 1.3 * Math.sin(-a * 0 + 1.57), P[k][1] - 0.4); g.stroke();
      g.save(); g.translate(x, y); g.rotate(a);                                                                                       // the head: a big round eye, a small turned-up mouth
      g.fillStyle = 'rgba(44,30,66,.5)'; ell(g, 2.4, 0, 5.6, 3.9); g.fill();
      g.fillStyle = kind ? '#f6a24a' : '#f6f0e2'; ell(g, 2.4, 0, 4.9, 3.2); g.fill();
      g.fillStyle = '#ffffff'; ell(g, 3.2, -0.5, 1.9, 1.9); g.fill(); g.fillStyle = '#14101e'; ell(g, 3.6, -0.5, 1.15, 1.15); g.fill();
      g.strokeStyle = 'rgba(44,30,66,.7)'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(7, 0.6); g.quadraticCurveTo(5.6, 1.9, 4.2, 1.6); g.stroke();
      g.restore();
    });
    g.restore();
  }
  window.EelsRig = { draw: eels, mouth: L => at(L, 60, -90), BOX: [-90, -116, 104, 10], LEN: 150, FRAMES: 16, ACT_SECONDS: 3.4, COATS: ['meadow'] };

  // ══ THE BLUE-SPOTTED RAY: a low oval of sand-gold freckled with electric blue,
  //    two eyes standing up on top, a tail with a blue stripe down each side. The
  //    rim of its disc ripples as it glides over the bottom.
  //    Trick: it shakes itself out of the sand.
  const RAY_COATS = { gold: ['#caa24c', '#ecd690', '#8a6626', '#2a78f2', '#a8d8ff'], olive: ['#9a9a50', '#d4d68e', '#5c6026', '#2f86f0', '#b4e0ff'], rose: ['#cf9070', '#f2cbb0', '#8a5038', '#3a6cf0', '#b8d0ff'] };   // disc · its light · its rim · the spots · their light
  const R_SPOTS = (() => { const r = seeded(5), o = []; let guard = 0; while (o.length < 24 && guard++ < 400){ const x = r() * 2 - 1, y = r() * 2 - 1, s = 0.07 + r() * 0.08; if (x * x + y * y > 0.74) continue; if (o.some(p => Math.hypot(p[0] - x, (p[1] - y) * 0.6) < 0.2)) continue; o.push([x, y, s]); } return o; })();
  function ray(g, L, t){
    const C = RAY_COATS[L.coat] || RAY_COATS.gold, wt = L.wt || 0, q = L.pose || 0, e = env(q), amp = 2.7 + 4.4 * e, wig = q * TAU * 6;
    open(g, L);
    g.fillStyle = 'rgba(40,30,80,.2)'; ell(g, 2, 12, 50, 5.4); g.fill();                                                               // its shadow on the sand
    const T = []; for (let i = 0; i <= 12; i++){ const u = i / 12; T.push([-30 - 80 * u, -3 + 6 * u + Math.sin(wt - u * 3.2) * 4.4 * u - 12 * e * u * u]); }
    g.fillStyle = lg(g, 0, -8, 0, 8, [[0, C[1]], [1, C[2]]]); tube(g, T, u => 4.6 * (1 - u) + 0.5); g.fill();                             // the tail, a blue stripe down each side
    g.strokeStyle = C[3]; g.lineWidth = 1.3; g.lineCap = 'round';
    for (const s of [-1, 1]){ g.beginPath(); for (let i = 0; i <= 10; i++){ const u = i / 12, p = T[i], y = p[1] + s * (4.6 * (1 - u)) * 0.5; if (i) g.lineTo(p[0], y); else g.moveTo(p[0], y); } g.stroke(); }
    g.fillStyle = C[4]; g.globalAlpha = 0.8; g.beginPath(); g.moveTo(T[8][0], T[8][1]); g.quadraticCurveTo(T[10][0], T[10][1] + 6.5, T[12][0], T[12][1]); g.quadraticCurveTo(T[10][0], T[10][1] + 1, T[8][0], T[8][1]); g.fill(); g.globalAlpha = 1;
    const N = 32, D = [];
    for (let i = 0; i < N; i++){ const a = i / N * TAU, ca = Math.cos(a), sa = Math.sin(a), edge = Math.pow(Math.abs(sa), 0.8);
      D.push([8 + ca * 46 * (ca > 0 ? 1 + 0.12 * ca * ca * ca : 1), -4 + sa * (sa > 0 ? 13.5 : 11) + (Math.sin(wt - ca * 2.6 + (sa > 0 ? 0 : 1.3)) * amp + Math.sin(wig + ca * 3) * 3.4 * e) * edge * (sa > 0 ? 1 : 0.55)]); }
    const disc = () => { g.beginPath(); g.moveTo((D[N - 1][0] + D[0][0]) / 2, (D[N - 1][1] + D[0][1]) / 2); for (let i = 0; i < N; i++){ const p = D[i], p1 = D[(i + 1) % N]; g.quadraticCurveTo(p[0], p[1], (p[0] + p1[0]) / 2, (p[1] + p1[1]) / 2); } g.closePath(); };
    g.fillStyle = lg(g, 0, -17, 0, 11, [[0, C[1]], [0.45, C[0]], [1, C[2]]]); disc(); g.fill();
    g.save(); disc(); g.clip();
    g.fillStyle = 'rgba(255,250,224,.3)'; ell(g, 2, -8, 34, 5); g.fill();                                                               // the light along its back
    for (const [x, y, s] of R_SPOTS){ const px = 8 + x * 42, py = -4.4 + y * 11.4;                                                     // the spots: blue, a paler heart, lying flat on the disc
      g.fillStyle = C[3]; ell(g, px, py, s * 36, s * 13); g.fill(); g.fillStyle = C[4]; ell(g, px - s * 6, py - s * 3, s * 15, s * 5); g.fill(); }
    g.restore();
    g.strokeStyle = C[2]; g.globalAlpha = 0.7; g.lineWidth = 1.2; disc(); g.stroke(); g.globalAlpha = 1;
    g.strokeStyle = 'rgba(255,250,230,.55)'; g.lineWidth = 1.1; g.beginPath(); for (let i = 2; i <= 14; i++){ const p = D[i]; if (i === 2) g.moveTo(p[0], p[1] - 1.4); else g.lineTo(p[0], p[1] - 1.4); } g.stroke();      // the near rim catches the light
    for (const [x, y, k] of [[25, -13.4, 0.86], [33, -10.6, 1]]){                                                                      // the eyes, each on its own little hill; the breathing hole behind it
      g.fillStyle = lg(g, 0, y - 5, 0, y + 4, [[0, C[1]], [1, C[0]]]); ell(g, x, y, 6 * k, 4.6 * k); g.fill();
      g.fillStyle = 'rgba(40,30,20,.55)'; ell(g, x - 6.4 * k, y + 1.6, 2 * k, 1.2 * k); g.fill();
      eye(g, x + 1.4 * k, y - 0.8 * k, 2.7 * k, '#f0c63a');
    }
    g.restore();
  }
  window.RayRig = { draw: ray, mouth: L => at(L, 54, 0), BOX: [-116, -30, 64, 22], LEN: 158, FRAMES: 16, ACT_SECONDS: 1.8, COATS: Object.keys(RAY_COATS) };

  // ══ THE MANTA RAY: it flies. A dark back and a white belly, two great wings
  //    that beat slowly, their tips trailing the stroke; two rolled fins held out
  //    in front of its wide mouth, a whip of a tail.
  //    Trick: it unrolls the fins at its mouth and waves a wing (the scene may loop it over).
  const MANTA_COATS = { reef: ['#2a3246', '#55627c', '#f5f8fb', '#a9b6c8'], night: ['#1b1d2a', '#3c4156', '#e8ecf2', '#8791a6'] };   // back · its light · belly · belly's shade
  function manta(g, L, t){
    const C = MANTA_COATS[L.coat] || MANTA_COATS.reef, wt = L.wt || 0, q = L.pose || 0, e = env(q), wave = Math.sin(q * TAU * 3) * e;
    open(g, L); g.rotate(-Math.cos(wt) * 0.035); g.translate(0, -Math.cos(wt) * 6);
    const wing = far => {
      const k = far ? 0.84 : 1, ph = far ? 0.4 : 0, a = Math.sin(wt - ph), b = Math.sin(wt - ph - 0.75) + (far ? 0 : wave * 0.5), ox = far ? 14 : 0;
      const tx = ox - 16 - 12 * Math.abs(b), ty = -b * 84 * k + 4, my = -a * 44 * k;
      g.beginPath(); g.moveTo(ox + 60, 2); g.bezierCurveTo(ox + 44, my * 0.5 - 4, ox + 18, my - 4 + ty * 0.2, tx, ty);
      g.bezierCurveTo(ox - 14, my * 0.8 + ty * 0.2 + 8, ox - 44, my * 0.3 + 8, ox - 58, 3); g.closePath();
      return [tx, ty, my];
    };
    let w = wing(true);                                           // the far wing: we see its pale underside
    g.fillStyle = lg(g, 0, Math.min(0, w[1]), 0, Math.max(0, w[1]), w[1] < 0 ? [[0, C[3]], [0.3, C[2]], [1, C[2]]] : [[0, C[3]], [1, C[0]]]); g.fill();
    g.strokeStyle = C[0]; g.globalAlpha = 0.5; g.lineWidth = 2; g.stroke(); g.globalAlpha = 1;
    g.fillStyle = C[0]; g.beginPath(); g.moveTo(70, 0); g.bezierCurveTo(80, -3, 92, 0 + 6 * e, 96, 9 + 6 * e); g.bezierCurveTo(88, 8, 80, 8, 70, 9); g.closePath(); g.fill();          // the far fin at its mouth
    const T = []; for (let i = 0; i <= 10; i++){ const u = i / 10; T.push([-66 - 100 * u, 0 + 4 * u + Math.sin(wt - 1.4 - u * 2) * 9 * u]); }
    taper(g, T, 4, 0.8, C[0]);                                    // the tail
    g.fillStyle = C[0]; g.beginPath(); g.moveTo(-46, -9); g.lineTo(-62, -17); g.lineTo(-64, -5); g.closePath(); g.fill();                    // the small fin over its root
    const body = () => { g.beginPath(); g.moveTo(76, 5); g.bezierCurveTo(64, -13, 22, -20, -22, -14); g.bezierCurveTo(-44, -11, -60, -6, -70, -2.6); g.lineTo(-70, 2.6);
      g.bezierCurveTo(-36, 13, 28, 19, 60, 15); g.bezierCurveTo(68, 13.6, 74, 10, 76, 5); g.closePath(); };
    g.fillStyle = lg(g, 0, -19, 0, 18, [[0, C[1]], [0.3, C[0]], [0.6, C[0]], [0.68, C[2]], [1, C[3]]]); body(); g.fill();
    g.save(); body(); g.clip();
    g.fillStyle = 'rgba(244,248,252,.5)'; ell(g, 34, -13, 17, 4.4, -0.12); g.fill(); ell(g, 6, -16, 10, 2.6, -0.04); g.fill();                  // the pale blazes on its shoulders
    g.strokeStyle = 'rgba(50,60,80,.5)'; g.lineWidth = 1.2; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 5; i++){ g.moveTo(42 - i * 7, 9.6); g.lineTo(39 - i * 7, 15); } g.stroke();          // the gill slits
    g.restore();
    g.fillStyle = '#141624'; ell(g, 75, 7.4, 3.4, 5, 0.2); g.fill();                                                                           // the wide mouth
    g.save(); g.translate(68, 9); g.rotate(0.1 + 0.5 * e + wave * 0.3);                                                                       // the near fin at its mouth: a rolled paddle
    g.fillStyle = lg(g, 0, -4, 0, 9, [[0, C[0]], [0.55, C[1]], [1, C[2]]]); g.beginPath(); g.moveTo(-2, -5); g.bezierCurveTo(10, -6, 22, -2, 27, 8); g.bezierCurveTo(28, 12, 24, 13, 20, 11); g.bezierCurveTo(13, 8, 6, 7, -3, 6); g.closePath(); g.fill();
    g.restore();
    eye(g, 61.6, 1.4, 3, '#cfd6e2');
    w = wing(false);                                              // the near wing: its dark back, a sheen along the leading edge
    g.fillStyle = lg(g, 0, Math.min(-8, w[1]), 0, Math.max(8, w[1]), w[1] < 0 ? [[0, C[0]], [0.55, C[1]], [1, C[0]]] : [[0, C[0]], [0.5, C[1]], [1, C[0]]]); g.fill();
    g.strokeStyle = 'rgba(210,224,244,.42)'; g.lineWidth = 1.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(58, 1); g.bezierCurveTo(44, w[2] * 0.5 - 4, 18, w[2] - 4 + w[1] * 0.2, w[0] + 2, w[1]); g.stroke();
    g.fillStyle = 'rgba(244,248,252,.34)'; g.beginPath(); g.moveTo(30, 0); g.quadraticCurveTo(22, w[2] * 0.3, 8 + (w[0] - 8) * 0.24, w[1] * 0.26); g.quadraticCurveTo(14, w[2] * 0.2 + 3, 12, 3); g.closePath(); g.fill();
    g.restore();
  }
  window.MantaRig = { draw: manta, mouth: L => at(L, 78, 8), BOX: [-172, -104, 102, 106], LEN: 250, FRAMES: 16, ACT_SECONDS: 2.8, COATS: Object.keys(MANTA_COATS) };

  // ══ THE CUTTLEFISH: an oval mantle skirted all round by one rippling fin, a head
  //    with a W for a pupil, eight arms held together in a point. Its skin is a
  //    screen. Trick: colours run down its body in waves, two arms go up — and
  //    when it is over it is a different colour.
  const CUTTLE_COATS = { sand: ['#b98c5c', '#efd6a6', '#6e4a2c', '#fff4d6'], zebra: ['#82604e', '#f3e6cc', '#3a2620', '#ffffff'], rose: ['#c4627e', '#f8c4cc', '#7c2e4a', '#ffe8ec'], teal: ['#3f9198', '#b8eade', '#1f5762', '#eafffb'] };   // mantle · its light · its dark · the markings
  const FLASH = ['#ff5a7c', '#ffd84a', '#4ae2d2', '#8a78ff', '#ff9a3a'];
  const edgeY = x => 17.4 * Math.sqrt(Math.max(0, 1 - Math.pow((x + 16) / 31.5, 2)));                // the mantle's outline over x
  function cuttle(g, L, t){
    const C = CUTTLE_COATS[L.coat] || CUTTLE_COATS.sand, wt = L.wt || 0, q = L.pose || 0, e = env(q), st = Math.sin(wt);
    open(g, L); g.translate(0, st * 1.5); g.rotate(-0.04 + 0.03 * st);
    for (const s of [-1, 1]){                                     // the skirt: one fin all round the mantle, a wave running down it
      g.fillStyle = 'rgba(255,244,222,.62)'; g.beginPath();
      for (let i = 0; i <= 26; i++){ const u = i / 26, x = -47 + u * 61, y = s * (edgeY(x) + 1.5 + 4.6 * Math.sin(Math.PI * u) * (0.62 + 0.38 * Math.sin(wt - u * 9.4 + (s > 0 ? 1.6 : 0)))); if (i) g.lineTo(x, y); else g.moveTo(x, y); }
      for (let i = 26; i >= 0; i--){ const x = -47 + i / 26 * 61; g.lineTo(x, s * Math.max(0, edgeY(x) - 2)); }
      g.closePath(); g.fill();
    }
    const arms = (far) => {                                       // the arms: a bunch held out in front (in its trick two go up)
      for (let i = far ? 0 : 3; i < (far ? 3 : 7); i++){ const by = -6 + i * 2, up = (i === 3 || i === 4) ? e : 0, tx = 62 + (i % 3) * 3 - 16 * up, ty = by * 1.5 + 7 + Math.sin(wt + i * 0.9) * 2 - 30 * up;
        taper(g, [[33, by], [44, by * 1.2 + 2 - 6 * up], [54 - 6 * up, (by * 1.4 + 5 + ty) / 2 - 8 * up], [tx, ty]], 5.2, 1.3, far ? C[2] : i % 2 ? C[0] : C[1]); }
    };
    arms(true);
    const mantle = () => { g.beginPath(); g.moveTo(15.4, -10.6); g.bezierCurveTo(4, -19.6, -30, -20.6, -46, -4.6); g.quadraticCurveTo(-49, 0, -46, 4.6); g.bezierCurveTo(-30, 20.6, 4, 19.6, 15.4, 10.6); g.closePath(); };
    const head = () => { g.beginPath(); g.moveTo(11, -11.6); g.bezierCurveTo(22, -14, 33, -10.6, 36.6, -4); g.lineTo(36.6, 5); g.bezierCurveTo(31, 10.6, 21, 12.6, 11, 11.6); g.closePath(); };
    const skin = lg(g, 0, -20, 0, 20, [[0, C[1]], [0.42, C[0]], [1, C[2]]]);
    g.fillStyle = skin; head(); g.fill(); mantle(); g.fill();
    g.save(); g.beginPath(); g.rect(-52, -24, 92, 48); mantle(); g.clip();
    g.strokeStyle = C[3]; g.lineWidth = 1.7; g.lineCap = 'round'; g.globalAlpha = L.coat === 'zebra' ? 0.85 : 0.42;                           // the wavy bars across its back
    g.beginPath(); for (let x = -42; x <= 12; x += 5.4){ g.moveTo(x, -21); g.bezierCurveTo(x + 3.4, -8, x - 3.4, 7, x + 0.6, 21); } g.stroke(); g.globalAlpha = 1;
    g.fillStyle = C[2]; g.globalAlpha = 0.28; for (const [x, y, r] of [[-30, -6, 5], [-12, 5, 6], [2, -8, 4.4], [-20, 10, 3.6], [-38, 4, 3]]){ ell(g, x, y, r * 1.3, r); g.fill(); } g.globalAlpha = 1;
    if (e > 0.02){                                                // the show: bands of colour running from head to tail
      g.globalAlpha = 0.6 * e;
      for (let k = 0; k < 6; k++){ const u = ((k / 6 - q * 2.6) % 1 + 1) % 1; g.fillStyle = FLASH[k % FLASH.length]; g.fillRect(-50 + u * 90, -24, 8, 48); }
      g.globalAlpha = 1;
    }
    g.fillStyle = lg(g, 0, -20, 0, -8, [[0, 'rgba(255,255,255,.45)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(-52, -22, 92, 16);
    g.fillStyle = lg(g, 0, 8, 0, 21, [[0, 'rgba(40,20,50,0)'], [1, 'rgba(40,20,50,.32)']]); g.fillRect(-52, 8, 92, 14);
    g.restore();
    g.strokeStyle = 'rgba(50,30,40,.4)'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(13, -11); g.quadraticCurveTo(9.6, 0, 13, 11); g.stroke();         // where the head goes into the mantle
    arms(false);
    g.fillStyle = 'rgba(30,20,30,.5)'; ell(g, 24, -2.6, 6.2, 5.6); g.fill();                                                                // the eye: pale gold, its pupil a W
    g.fillStyle = rg(g, 23, -4, 0.5, 5.4, [[0, '#fff6c8'], [0.6, '#e8c860'], [1, '#8a6a2a']]); ell(g, 24, -2.6, 5.2, 4.6); g.fill();
    g.strokeStyle = '#161018'; g.lineWidth = 1.7; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(20.6, -3.4); g.quadraticCurveTo(21.6, -0.4, 22.8, -2.4); g.quadraticCurveTo(24, -0.2, 25.2, -2.4); g.quadraticCurveTo(26.4, -0.4, 27.4, -3.4); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.9)'; ell(g, 25.6, -5, 1, 1); g.fill();
    g.restore();
  }
  window.CuttleRig = { draw: cuttle, mouth: L => at(L, 60, 6), BOX: [-58, -34, 74, 34], LEN: 118, FRAMES: 16, ACT_SECONDS: 2.8, COATS: Object.keys(CUTTLE_COATS) };

  // ══ THE REEF SQUID: a clear torpedo of a body with a fin rippling down each
  //    side, a great silver eye, its arms held in a point ahead of it; a line of
  //    green fire along its back. They come by in a squad.
  //    Trick: it flushes dark and throws its arms out in a star.
  const SQUID_COATS = { pearl: ['#e6bcae', '#fff6f0', '#a8706e', '#74e6d8'], amber: ['#dca672', '#fff2dc', '#a2643c', '#fff08a'], aqua: ['#a6cee2', '#f6fcff', '#5e90b2', '#a4ffe8'] };   // mantle · its light · its dots · the shimmer
  const S_DOTS = (() => { const r = seeded(23), o = []; for (let i = 0; i < 40; i++) o.push([-48 + r() * 56, (r() * 2 - 1) * 8, 0.5 + r() * 0.8]); return o; })();
  function squid(g, L, t){
    const C = SQUID_COATS[L.coat] || SQUID_COATS.pearl, wt = L.wt || 0, q = L.pose || 0, e = env(q), st = Math.sin(wt);
    open(g, L); g.translate(0, st * 1.2); g.rotate(0.05 * st);
    const eY = x => 11.4 * Math.pow(Math.max(0, 1 - Math.pow((x + 20) / 31, 2)), 0.62);
    for (const s of [-1, 1]){                                     // the fins: one long oval down each side
      g.fillStyle = 'rgba(255,246,236,.5)'; g.beginPath();
      for (let i = 0; i <= 22; i++){ const u = i / 22, x = -50 + u * 54, y = s * (eY(x) + 8 * Math.pow(Math.sin(Math.PI * u), 0.8) * (0.7 + 0.3 * Math.sin(wt - u * 8 + (s > 0 ? 1.5 : 0)))); if (i) g.lineTo(x, y); else g.moveTo(x, y); }
      for (let i = 22; i >= 0; i--){ const x = -50 + i / 22 * 54; g.lineTo(x, s * Math.max(0, eY(x) - 2)); }
      g.closePath(); g.fill();
    }
    const spread = 0.5 + 2.5 * e;
    for (let i = 0; i < 8; i++){ const k = (i - 3.5) / 3.5, by = k * 5, far = i % 2 === 0;                                                      // the arms (two of them longer: the tentacles)
      const len = (i === 3 || i === 4) ? 40 - 8 * e : 27, tx = 27 + len * Math.cos(k * 0.34 * spread), ty = by + len * Math.sin(k * 0.34 * spread) + Math.sin(wt + i) * 1.4;
      taper(g, [[26, by], [26 + len * 0.5, (by + ty) / 2 + k * 1.5 * spread], [tx, ty]], 4.2, 1, far ? C[2] : C[0]);
      if (i === 3 || i === 4){ g.fillStyle = C[0]; ell(g, tx, ty, 3.4, 1.6, k * 0.3 * spread); g.fill(); } }
    const mantle = () => { g.beginPath(); g.moveTo(10, -10); g.bezierCurveTo(-6, -13, -34, -9, -52, 0); g.bezierCurveTo(-34, 9, -6, 13, 10, 10); g.closePath(); };
    const head = () => { g.beginPath(); g.moveTo(8, -8.6); g.bezierCurveTo(16, -10.6, 25, -8.6, 28, -4.6); g.lineTo(28, 4.6); g.bezierCurveTo(25, 8.6, 16, 10.6, 8, 8.6); g.closePath(); };
    const skin = lg(g, 0, -13, 0, 13, [[0, C[0]], [0.5, C[1]], [1, '#ffffff']]);
    g.fillStyle = skin; head(); g.fill(); mantle(); g.fill();
    g.save(); mantle(); g.clip();
    g.fillStyle = C[2]; g.globalAlpha = 0.6; g.beginPath(); for (const [x, y, r] of S_DOTS){ g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } g.fill(); g.globalAlpha = 1;
    if (e > 0.02){ g.fillStyle = '#7c2436'; g.globalAlpha = 0.6 * e; g.fillRect(-54, -14, 68, 28); g.globalAlpha = 1; }
    g.fillStyle = lg(g, 0, -13, 0, -5, [[0, 'rgba(255,255,255,.6)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(-54, -14, 68, 10);
    g.restore();
    g.strokeStyle = C[3]; g.lineWidth = 1.6; g.lineCap = 'round'; g.globalAlpha = 0.7 + 0.3 * st; g.beginPath(); g.moveTo(6, -6.4); g.quadraticCurveTo(-20, -9.4, -46, -1.6); g.stroke(); g.globalAlpha = 1;      // the green fire along its back
    g.strokeStyle = 'rgba(120,80,90,.4)'; g.lineWidth = 0.8; mantle(); g.stroke();
    eye(g, 18.6, 0.6, 5.2, '#9fe0d6');
    g.restore();
  }
  window.SquidRig = { draw: squid, mouth: L => at(L, 54, 0), BOX: [-58, -26, 74, 26], LEN: 112, FRAMES: 12, ACT_SECONDS: 1.8, COATS: Object.keys(SQUID_COATS) };

  // ══ THE NUDIBRANCH: a sea slug in carnival colours — a frilled skirt, a stripe
  //    down its back, two little horns to smell with, a flower of gills behind.
  //    It creeps. Trick: it rears up and looks about.
  const NUDI_COATS = { chromo: ['#2c6ee6', '#9cc8ff', '#0e1630', '#ffae1e', '#ffffff'], dancer: ['#e4422c', '#ffa070', '#8c1422', '#fff3e2', '#ffd4c4'], lemon: ['#f4d22c', '#fff4a6', '#2c2412', '#ffffff', '#f48ab6'], violet: ['#9c5ce4', '#dec4ff', '#3a1c72', '#ffd84a', '#ffffff'] };   // body · its light · its line · horns, gills and skirt · the skirt's edge
  function nudi(g, L, t){
    const C = NUDI_COATS[L.coat] || NUDI_COATS.chromo, wt = L.wt || 0, q = L.pose || 0, e = env(q);
    open(g, L);
    g.fillStyle = 'rgba(40,30,80,.22)'; ell(g, 0, 1.4, 31, 3.6); g.fill();
    const n = 16, P = [], wf = u => 6.2 * Math.pow(Math.sin(Math.PI * (0.06 + 0.88 * u)), 0.55);
    for (let i = 0; i <= n; i++){ const u = i / n, lift = u > 0.5 ? (u - 0.5) * (u - 0.5) * 4 : 0; P.push([-28 + 56 * u - lift * 9 * e, -6 - 1.6 * Math.sin(Math.PI * u) + Math.sin(wt - u * 7) * 0.7 - lift * (22 + Math.sin(q * TAU * 3) * 4) * e]); }
    const Y = (i, k) => P[i][1] + wf(i / n) * k;
    g.strokeStyle = C[3]; g.lineWidth = 3.6; g.lineCap = 'round'; g.lineJoin = 'round';                                                       // the skirt: a frill along its foot
    g.beginPath(); for (let i = 0; i <= n; i++){ const y = Y(i, 0.86) + Math.sin(wt - i * 1.5) * 1.2; if (i) g.lineTo(P[i][0], y); else g.moveTo(P[i][0], y); } g.stroke();
    g.strokeStyle = C[4]; g.lineWidth = 1.3; g.beginPath(); for (let i = 0; i <= n; i++){ const y = Y(i, 0.86) + Math.sin(wt - i * 1.5) * 1.2 + 1.2; if (i) g.lineTo(P[i][0], y); else g.moveTo(P[i][0], y); } g.stroke();
    const plume = (bx, by, a, len) => {                           // a gill: a little feather
      const tx = bx + Math.cos(a) * len, ty = by + Math.sin(a) * len;
      taper(g, [[bx, by], [(bx + tx) / 2 - Math.sin(a) * 1.2, (by + ty) / 2 + Math.cos(a) * 1.2], [tx, ty]], 2.2, 0.9, C[3]);
      g.strokeStyle = C[4]; g.lineWidth = 0.8; g.beginPath(); for (const k of [0.4, 0.62, 0.84]){ const x = lerp(bx, tx, k), y = lerp(by, ty, k); g.moveTo(x - Math.sin(a) * 2.2, y + Math.cos(a) * 2.2); g.lineTo(x + Math.sin(a) * 2.2, y - Math.cos(a) * 2.2); } g.stroke();
    };
    const gx = P[4][0], gy = Y(4, -0.8);
    for (const k of [-1, 1]) plume(gx + k * 2, gy, -Math.PI / 2 - 0.5 + k * 0.75 + Math.sin(wt + k) * 0.1, 9);                                 // the back gills
    g.fillStyle = lg(g, 0, -13, 0, 0, [[0, C[1]], [0.45, C[0]], [1, C[0]]]); tube(g, P, wf); g.fill();
    g.save(); tube(g, P, wf); g.clip();
    if (L.coat === 'lemon'){ g.fillStyle = C[2]; g.beginPath(); for (let i = 1; i < n; i += 2){ const r = 1.3; g.moveTo(P[i][0] + r, Y(i, -0.3)); g.arc(P[i][0], Y(i, -0.3 + (i % 4 ? 0.3 : -0.2)), r, 0, TAU); } g.fill(); }
    else { g.strokeStyle = C[2]; g.lineWidth = 2; g.beginPath(); for (let i = 1; i < n; i++){ if (i > 1) g.lineTo(P[i][0], Y(i, -0.16)); else g.moveTo(P[i][0], Y(i, -0.16)); } g.stroke();
      g.strokeStyle = C[4]; g.lineWidth = 1; g.globalAlpha = 0.9; g.beginPath(); for (let i = 1; i < n; i++){ if (i > 1) g.lineTo(P[i][0], Y(i, -0.56)); else g.moveTo(P[i][0], Y(i, -0.56)); } g.stroke(); g.globalAlpha = 1; }
    g.fillStyle = 'rgba(20,10,50,.22)'; g.beginPath(); for (let i = 0; i <= n; i++) g.lineTo(P[i][0], Y(i, 0.3)); for (let i = n; i >= 0; i--) g.lineTo(P[i][0], Y(i, 1.2)); g.closePath(); g.fill();
    g.restore();
    for (const k of [-0.5, 0, 0.5]) plume(gx, gy + 0.6, -Math.PI / 2 - 0.5 + k * 1.2 + Math.sin(wt + k * 3) * 0.12, 10.6);                     // the front gills
    for (const [i, lean] of [[14, 0.5], [13, 0.2]]){                                                                                        // the two horns
      const bx = P[i][0], by = Y(i, -0.8), a = -Math.PI / 2 + lean + Math.sin(wt + i) * 0.16, tx = bx + Math.cos(a) * 9.4, ty = by + Math.sin(a) * 9.4;
      taper(g, [[bx, by], [(bx + tx) / 2, (by + ty) / 2], [tx, ty]], 2.6, 2.2, C[3]);
      g.fillStyle = C[3]; ell(g, tx, ty, 1.9, 1.9); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; ell(g, tx - 0.5, ty - 0.6, 0.6, 0.6); g.fill();
    }
    g.restore();
  }
  window.NudiRig = { draw: nudi, mouth: L => at(L, 28, -6), BOX: [-36, -30, 36, 6], LEN: 60, FRAMES: 16, ACT_SECONDS: 2.6, COATS: Object.keys(NUDI_COATS) };

  // ══ THE HERMIT CRAB: a striped spiral shell on four busy legs, two eyes on
  //    stalks looking out from under it, one claw bigger than the other.
  //    Trick: it is gone into its shell — which rocks, and after a while looks out.
  const HERMIT_COATS = { tiger: ['#f3e2bc', '#cc7c3c', '#8a4a22', '#e8563c', '#ffb48c'], rose: ['#f8dae0', '#dc7490', '#8a3452', '#f08c3c', '#ffd2a4'], mint: ['#e2f4e8', '#5fb59c', '#2f7062', '#e4573c', '#ffb69c'] };   // shell · its bands · its dark · the crab · its light
  const H_STRIDE = 13;
  function hermit(g, L, t){
    const C = HERMIT_COATS[L.coat] || HERMIT_COATS.tiger, wt = L.wt || 0, q = L.pose || 0;
    const hide = q > 0 ? smooth(q / 0.12) * (1 - smooth((q - 0.6) / 0.26)) : 0, out = 1 - hide, bob = Math.abs(Math.sin(wt)) * 1.5 * out;
    open(g, L);
    g.fillStyle = 'rgba(40,30,80,.24)'; ell(g, -4, 1.4, 34, 4.4); g.fill();
    const O = [9, -10 - bob + 5 * hide];                                                                  // the shell's mouth: the crab's middle
    const leg = (hx, ph, far) => {                                // a walking leg: hip, knee, a pointed foot that steps
      const sw = Math.sin(wt + ph), fx = hx + 12 + sw * 4.6, fy = -Math.max(0, Math.cos(wt + ph)) * 3.4, kx = hx + 7 + sw * 2, ky = O[1] + 1.5;
      const col = far ? C[2] : C[3];
      taper(g, [[O[0] + hx * 0.3, O[1] + 4], [kx, ky], [fx, fy - 1]], 4.4, 2.2, col);
      if (!far){ g.strokeStyle = C[4]; g.lineWidth = 1.2; g.beginPath(); g.moveTo(kx - 2, ky - 1.6); g.lineTo(kx + 2, ky - 0.6); g.stroke(); }
      g.fillStyle = '#3a1c1c'; g.beginPath(); g.moveTo(fx - 1.2, fy - 2.4); g.lineTo(fx + 1.4, fy); g.lineTo(fx - 1.6, fy - 0.2); g.closePath(); g.fill();
    };
    const crab = far => {
      g.save(); g.translate(O[0], O[1]); g.scale(1 - 0.86 * hide, 1 - 0.86 * hide); g.translate(-O[0], -O[1]);
      if (far){ leg(1, Math.PI * 0.5, true); leg(9, Math.PI * 1.5, true);
        taper(g, [[O[0] + 3, O[1] + 1], [O[0] + 13, O[1] + 3 + Math.sin(wt) * 1.2], [O[0] + 21, O[1] + 6]], 4, 3.2, C[2]);                // the far, smaller claw
      } else {
        leg(-2, 0, false); leg(6, Math.PI, false);
        g.fillStyle = lg(g, 0, O[1] - 6, 0, O[1] + 5, [[0, C[4]], [1, C[3]]]); ell(g, O[0] + 4, O[1], 7, 5.4); g.fill();                    // its face
        for (const [dx, dy, ph] of [[9, -13, 0], [13.6, -11, 1.4]]){                                                                    // the eyes on their stalks
          const ex = O[0] + dx + Math.sin(wt + ph) * 0.9, ey = O[1] + dy;
          g.strokeStyle = C[4]; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(O[0] + 5 + dx * 0.2, O[1] - 3); g.lineTo(ex, ey + 1.4); g.stroke();
          g.fillStyle = '#16101c'; ell(g, ex, ey, 2.5, 2.5); g.fill(); g.fillStyle = '#ffffff'; ell(g, ex + 0.8, ey - 0.8, 0.85, 0.85); g.fill(); }
        g.strokeStyle = C[3]; g.lineWidth = 0.9; g.beginPath();                                                                          // the feelers
        g.moveTo(O[0] + 9, O[1] - 2); g.quadraticCurveTo(O[0] + 20, O[1] - 8, O[0] + 30, O[1] - 14 + Math.sin(wt) * 2); g.moveTo(O[0] + 9, O[1] - 1); g.quadraticCurveTo(O[0] + 22, O[1] - 3, O[0] + 33, O[1] - 5 + Math.cos(wt) * 2); g.stroke();
        const snap = 0.16 + 0.1 * Math.sin(wt) + 0.3 * hide;                                                                            // the big claw: an arm, a fat hand, two fingers
        taper(g, [[O[0] + 4, O[1] + 3], [O[0] + 13, O[1] + 5.6]], 5, 4.4, C[3]);
        g.save(); g.translate(O[0] + 15, O[1] + 5.4); g.rotate(0.12 + Math.sin(wt) * 0.06);
        g.fillStyle = lg(g, 0, -6, 0, 6, [[0, C[4]], [0.5, C[3]], [1, C[2]]]); ell(g, 6, 0, 8.4, 5.6); g.fill();
        g.beginPath(); g.moveTo(10, -4.4); g.quadraticCurveTo(18, -5.4, 22, -1); g.lineTo(11, 0.4); g.closePath(); g.fill();
        g.save(); g.translate(10, 1.2); g.rotate(snap); g.beginPath(); g.moveTo(0, -0.8); g.lineTo(11.4, 0.6); g.quadraticCurveTo(7, 4.6, -1, 3.6); g.closePath(); g.fill(); g.restore();
        g.fillStyle = 'rgba(255,255,255,.4)'; ell(g, 4, -2.4, 4.4, 1.5, -0.1); g.fill();
        g.restore();
      }
      g.restore();
    };
    crab(true);
    g.save(); g.translate(-6, -1); g.rotate(-0.06 + Math.sin(q * TAU * 3.5) * 0.07 * hide + Math.sin(wt) * 0.02 * out); g.translate(6, 1 - bob + 2.4 * hide);       // the shell
    const whorl = (x, y, rx, ry, k) => {
      g.fillStyle = rg(g, x - rx * 0.4, y - ry * 0.5, 1, rx * 1.3, [[0, '#ffffff'], [0.25, C[0]], [1, C[1]]]); ell(g, x, y, rx, ry, -0.5); g.fill();
      g.save(); ell(g, x, y, rx, ry, -0.5); g.clip();
      g.strokeStyle = C[1]; g.lineWidth = 2.6 * k; g.beginPath(); for (let i = -2; i <= 2; i++){ g.moveTo(x + i * rx * 0.42 - ry * 0.7, y + ry * 1.1); g.quadraticCurveTo(x + i * rx * 0.42 + rx * 0.2, y, x + i * rx * 0.42 + ry * 0.5, y - ry * 1.1); } g.stroke();
      g.strokeStyle = C[2]; g.lineWidth = 0.9 * k; g.beginPath(); for (let i = -2; i <= 2; i++){ g.moveTo(x + i * rx * 0.42 - ry * 0.7 + 2.2 * k, y + ry * 1.1); g.quadraticCurveTo(x + i * rx * 0.42 + rx * 0.2 + 2.2 * k, y, x + i * rx * 0.42 + ry * 0.5 + 2.2 * k, y - ry * 1.1); } g.stroke();
      g.fillStyle = lg(g, 0, y, 0, y + ry, [[0, 'rgba(60,30,60,0)'], [1, 'rgba(60,30,60,.36)']]); g.fillRect(x - rx - 2, y, rx * 2 + 4, ry + 2);
      g.restore();
      g.strokeStyle = C[2]; g.globalAlpha = 0.55; g.lineWidth = 1; ell(g, x, y, rx, ry, -0.5); g.stroke(); g.globalAlpha = 1;
    };
    g.fillStyle = C[2]; ell(g, -33, -47, 2.6, 2.6); g.fill();
    whorl(-29, -41, 6.4, 5.2, 0.5); whorl(-22, -32, 11.4, 9, 0.7); whorl(-9, -18, 21, 17, 1);
    g.fillStyle = 'rgba(255,255,255,.55)'; ell(g, -17, -27, 7, 3, -0.6); g.fill();
    g.fillStyle = '#2a1422'; ell(g, 8, -11, 6.4, 9.4, 0.3); g.fill();                                                                     // the shell's mouth, its pale lip
    g.strokeStyle = C[0]; g.lineWidth = 2.2; g.beginPath(); g.ellipse(8, -11, 6.4, 9.4, 0.3, -2.2, 1.2); g.stroke();
    g.restore();
    crab(false);
    g.restore();
  }
  window.HermitRig = { draw: hermit, mouth: L => at(L, 16, -10), BOX: [-42, -58, 50, 6], LEN: 66, FRAMES: 12, ACT_SECONDS: 3.0, COATS: Object.keys(HERMIT_COATS), STRIDE: H_STRIDE };
})();
