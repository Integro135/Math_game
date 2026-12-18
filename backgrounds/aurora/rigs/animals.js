/* ── aurora/rigs/animals.js — the animals of the Crystal Kingdom (aurora3.bg.js, 2026-12) ──
   Arctic animals only, each a live vector rig in its own unit space (feet or
   belly on y = 0, facing +x; P.dir = −1 mirrors it), each with the poses its
   acts need. Gradients are made once per canvas context and reused.

     bear(g, P)      the polar bear and — P.cub — her cub: P.walk (phase), P.sit,
                     P.stand (up on the hind legs), P.slide (flat on the belly),
                     P.sniff (nose in the air), P.paw (a front paw lifted)
     fox(g, P)       the arctic fox: P.walk, P.sit, P.pitch (nose down for the
                     pounce), P.tuck (legs drawn in), P.tail
     seal(g, P)      P.up (chest raised), P.clap (phase), P.ball (0 … 1: a snowball
                     balanced on the nose, P.ballY its bounce), P.wave
     orca(g, P)      the whole whale, to be turned and clipped by the scene;
                     orcaFin(g, P) just the fin and the back, cruising
     narwhal(g, P)   the head and the tusk
     owl(g, P)       the snowy owl: perched (P.hx the head turned, P.blink) or
                     P.fly with P.flap
     reindeer(g, P)  P.walk, P.head (lowered to graze), P.harness
     hare(g, P)      P.hop (0 … 1 stretched in a leap), P.stand (up on the hind legs)

   Every P also takes x, y, s, dir, t.  window.IceAnimals = { … , PARADE } */
(function(){
  'use strict';
  const PI = Math.PI, TAU = PI * 2;
  const lerp = (a, b, k) => a + (b - a) * k;
  const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const GC = new WeakMap();
  function grads(g){
    let o = GC.get(g); if (o) return o;
    const L = (x0, y0, x1, y1, st) => { const gr = g.createLinearGradient(x0, y0, x1, y1); st.forEach((c, i) => gr.addColorStop(i / (st.length - 1), c)); return gr; };
    o = { bear: L(0, -90, 0, -14, ['#ffffff', '#f4f6fb', '#c9d5ea']), bearHead: L(0, -24, 0, 16, ['#ffffff', '#f4f6fb', '#d6dfee']), fox: L(0, -50, 0, -14, ['#ffffff', '#eef3fb', '#c4d2ea']), foxTail: L(0, -56, 0, -20, ['#ffffff', '#d2dcf0']),
          seal: L(0, -44, 0, 2, ['#eef3fa', '#c3cfe2', '#8f9fbd']), orca: L(0, -34, 0, 18, ['#3a4762', '#141a2a', '#0a0e18']), orcaFin: L(0, -70, 0, -26, ['#2e3a54', '#10151f']), nar: L(0, -30, 0, 14, ['#c9d3e4', '#8fa0bc', '#6a7b99']),
          owl: L(0, -46, 0, 0, ['#ffffff', '#f0f3f9', '#cdd6e8']), deer: L(0, -88, 0, -40, ['#a8866a', '#8a6a52', '#6c5040']), deerNeck: L(0, -100, 0, -50, ['#b79a80', '#f3ece4']), hare: L(0, -34, 0, 0, ['#ffffff', '#eef2f9', '#c8d3e8']),
          ball: L(0, -8, 0, 8, ['#ffffff', '#cddaf0']) };
    GC.set(g, o); return o;
  }
  function ell(g, x, y, rx, ry, col, rot){ g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, TAU); g.fill(); }
  function open(g, P){ g.save(); g.translate(P.x, P.y); const s = P.s || 1; g.scale(s * (P.dir < 0 ? -1 : 1), s); if (P.rot) g.rotate(P.rot); g.lineCap = 'round'; g.lineJoin = 'round'; }
  // a leg: from (x, y) down at an angle, len long, w thick, a paw (or a hoof) at its end
  function leg(g, x, y, len, ang, w, col, pawCol, pawR, hoof){
    const ex = x + Math.sin(ang) * len, ey = y + Math.cos(ang) * len;
    g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke();
    if (hoof){ ell(g, ex + 1, ey + w * 0.1, w * 0.62, w * 0.5, pawCol); }
    else { ell(g, ex + pawR * 0.28, ey + w * 0.06, pawR, pawR * 0.56, pawCol); }
    return [ex, ey];
  }
  function eye(g, x, y, r, blink){ if (blink > 0.6){ g.strokeStyle = '#1a1c26'; g.lineWidth = r * 0.6; g.beginPath(); g.moveTo(x - r, y); g.quadraticCurveTo(x, y + r * 0.8, x + r, y); g.stroke(); return; } ell(g, x, y, r, r * 1.08, '#14161f'); ell(g, x - r * 0.34, y - r * 0.38, r * 0.36, r * 0.36, '#ffffff'); }

  // ══════════════════════════════════════════════════════════════════════════
  // THE POLAR BEAR and her cub
  // ══════════════════════════════════════════════════════════════════════════
  function bear(g, P){
    const G = grads(g), cub = !!P.cub, t = P.t || 0, w = P.walk === undefined ? null : P.walk, sit = (P.sit || 0) > 0.5, stand = (P.stand || 0) > 0.5, slide = (P.slide || 0) > 0.5, sniff = P.sniff || 0;
    const sw = k => w === null ? 0 : 0.36 * Math.sin(w + k), LL = cub ? 26 : 36, col = '#f1f4fa', far = '#cdd7ea', paw = '#ffffff', pawF = '#d9e1ef', pw = P.paw || 0;
    const bob = w === null ? 0 : Math.abs(Math.sin(w)) * 1.6, hs = cub ? 1.24 : 1;
    const head = (x, y, r) => {                                    // nods as she walks, lifts to sniff
      g.save(); g.translate(x, y); g.rotate(r - 0.5 * sniff + (w === null ? Math.sin(t * 0.8) * 0.04 : Math.sin(w * 2) * 0.03) + (P.head || 0)); g.scale(hs, hs);
      ell(g, 3, -20, 6.2, 6.2, '#e3e9f4'); ell(g, 3.6, -19.6, 3.1, 3.3, '#b9c5dc');
      g.beginPath(); g.moveTo(-12, 6); g.bezierCurveTo(-16, -8, -8, -24, 10, -24); g.bezierCurveTo(22, -24, 30, -17, 36, -10); g.bezierCurveTo(44, -9, 52, -6, 53, 0); g.bezierCurveTo(54, 5, 50, 10, 42, 11); g.bezierCurveTo(30, 14, 20, 16, 6, 15); g.bezierCurveTo(-4, 15, -10, 12, -12, 6); g.closePath(); g.fillStyle = G.bearHead; g.fill();
      ell(g, 16, -23, 5.6, 5.4, '#ffffff'); ell(g, 16.4, -22.4, 2.8, 3, '#c2cde2');
      ell(g, 43, 2.4, 10, 7.4, '#ffffff'); ell(g, 51.6, -1.8, 4.4, 3.6, '#1c1e28'); ell(g, 50.6, -3, 1.3, 0.9, 'rgba(255,255,255,0.6)');
      g.strokeStyle = '#2a2c38'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(50, 2.6); g.quadraticCurveTo(47, 8, 39, 7.6); g.stroke();
      eye(g, 29.4, -9, 2.5, P.blink || 0);
      g.restore();
    };
    const tufts = list => { g.strokeStyle = 'rgba(150,170,205,0.5)'; g.lineWidth = 1.2; for (const p of list){ g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[2], p[3]); g.stroke(); } };
    open(g, P);
    if (sit){
      // sitting: the rump on the snow, the back sloping up to the shoulders, the front legs straight
      leg(g, 2, -50, 50, 0.05, 15, far, pawF, 10); ell(g, -56, -10, 6, 5, '#ffffff');
      g.beginPath(); g.moveTo(-44, -2); g.bezierCurveTo(-66, -14, -60, -58, -34, -74); g.bezierCurveTo(-20, -86, 6, -88, 15, -76); g.bezierCurveTo(23, -60, 17, -22, 10, -4); g.bezierCurveTo(0, 2, -30, 2, -44, -2); g.closePath(); g.fillStyle = G.bear; g.fill();
      tufts([[-50, -24, -53, -16], [-40, -60, -45, -54], [12, -40, 16, -34]]);
      ell(g, -25, -16, 24, 17, '#f4f6fb'); g.strokeStyle = 'rgba(150,170,205,0.55)'; g.lineWidth = 1.4; g.beginPath(); g.arc(-25, -16, 23, -2.6, -0.5); g.stroke(); ell(g, -2, -4.6, 13.4, 6, paw);
      leg(g, 11, -52, 52, -0.03 - pw * 1.5, 17, col, paw, 11);
      head(8, -76, 0.02);
    } else if (stand){
      // up on the hind legs, the front paws held out
      ell(g, -12, -3.6, 10, 5, pawF); ell(g, -23, -10, 5, 4.4, '#ffffff');
      leg(g, 8, -58, 24, 1.1 + pw * 1.0 + Math.sin(t * 3) * 0.06, 12, far, pawF, 8);
      g.beginPath(); g.moveTo(-18, -2); g.bezierCurveTo(-31, -26, -27, -64, -10, -78); g.bezierCurveTo(2, -86, 19, -78, 21, -61); g.bezierCurveTo(25, -36, 21, -12, 13, -2); g.closePath(); g.fillStyle = G.bear; g.fill();
      tufts([[-22, -30, -24, -22], [16, -34, 19, -27]]); ell(g, 9, -3.8, 11, 5.4, paw);
      leg(g, 14, -54, 25, 0.85 + pw * 1.5, 13, col, paw, 8.6);
      head(4, -78, -0.06);
    } else {
      const dy = slide ? LL - 5 : 0;
      if (slide){ leg(g, -44, -LL - 4 + dy, LL * 0.9, -1.36, 15, far, pawF, 9); leg(g, 46, -LL - 4 + dy, LL * 0.9, 1.42, 14, far, pawF, 9); }
      else { leg(g, -36, -LL, LL, sw(PI + 0.5), 16, far, pawF, 10); leg(g, 50, -LL, LL, sw(PI), 15, far, pawF, 10); }
      g.save(); g.translate(0, dy - bob + (cub ? 10 : 0));
      g.beginPath(); g.moveTo(-66, -50); g.bezierCurveTo(-71, -80, -30, -90, 0, -85); g.bezierCurveTo(22, -83, 44, -88, 57, -75); g.bezierCurveTo(66, -64, 61, -40, 48, -30); g.bezierCurveTo(30, -19, -30, -17, -50, -23); g.bezierCurveTo(-64, -27, -66, -40, -66, -50); g.closePath(); g.fillStyle = G.bear; g.fill();
      ell(g, -67, -56, 6, 5, '#ffffff');
      tufts([[-52, -30, -44, -27], [-30, -24, -20, -22], [12, -24, 22, -25], [40, -34, 47, -40], [-58, -60, -61, -52]]);
      head(52, -64, slide ? -0.2 : 0);
      g.restore();
      if (slide){ leg(g, -50, -LL + dy, LL * 0.95, -1.3, 18, col, paw, 11); leg(g, 40, -LL + dy, LL * 0.95, 1.36, 17, col, paw, 11); }
      else { leg(g, -50, -LL, LL, sw(0.5), 19, col, paw, 12); leg(g, 40, -LL, LL, sw(0) + pw * 1.2, 18, col, paw, 12); }
    }
    g.restore();
  }

  // ══════════════════════════════════════════════════════════════════════════
  // THE ARCTIC FOX
  // ══════════════════════════════════════════════════════════════════════════
  function fox(g, P){
    const G = grads(g), t = P.t || 0, w = P.walk === undefined ? null : P.walk, sit = (P.sit || 0) > 0.5, tuck = P.tuck || 0, tl = (P.tail || 0) + Math.sin(t * 2.2) * 0.12;
    const sw = k => w === null ? 0 : 0.5 * Math.sin(w + k), LL = 20 * (1 - tuck * 0.5), col = '#f4f7fc', far = '#cbd6ea';
    // the head: a wedge, big ears, a ruff under the cheek
    const head = (x, y, r) => {
      g.save(); g.translate(x, y); g.rotate(r + (P.head || 0) + Math.sin(t * 1.1) * 0.03);
      for (const e of [[1, -12, -2, -27, 8, -14, '#dbe4f2'], [8, -13, 10, -29, 15, -11, '#ffffff']]){ g.beginPath(); g.moveTo(e[0], e[1]); g.lineTo(e[2], e[3]); g.lineTo(e[4], e[5]); g.closePath(); g.fillStyle = e[6]; g.fill(); }
      g.beginPath(); g.moveTo(9.4, -14); g.lineTo(10.4, -24.6); g.lineTo(13.6, -12.6); g.closePath(); g.fillStyle = '#e7b6c2'; g.fill();
      g.beginPath(); g.moveTo(-4, 8); g.bezierCurveTo(-10, -4, -2, -14, 8, -14); g.bezierCurveTo(16, -13, 22, -6, 30, -1); g.bezierCurveTo(31, 2, 28, 4, 24, 4.4); g.bezierCurveTo(16, 8, 8, 12, -4, 8); g.closePath(); g.fillStyle = '#ffffff'; g.fill();
      g.beginPath(); g.moveTo(-2, 6); g.lineTo(-7, 11); g.lineTo(0, 9.4); g.lineTo(-1, 13); g.lineTo(6, 9.6); g.closePath(); g.fillStyle = '#e9eff8'; g.fill();
      ell(g, 29.4, 0.6, 2.2, 1.9, '#1c1e28'); g.strokeStyle = '#2a2c38'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(28.6, 2.4); g.quadraticCurveTo(25, 5, 20, 4); g.stroke();
      if ((P.blink || 0) > 0.6){ g.strokeStyle = '#1a1c26'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(13, -4); g.lineTo(18, -3); g.stroke(); } else { ell(g, 15.4, -4, 2.1, 2.3, '#e9a23a'); ell(g, 15.6, -3.9, 1.1, 1.5, '#14161f'); ell(g, 14.9, -4.8, 0.5, 0.5, '#ffffff'); }
      g.restore();
    };
    const tail = (x, y, r) => { g.save(); g.translate(x, y); g.rotate(r); g.beginPath(); g.moveTo(2, 4); g.bezierCurveTo(-12, 14, -40, 10, -46, -6); g.bezierCurveTo(-38, -20, -14, -16, 0, -6); g.closePath(); g.fillStyle = G.foxTail; g.fill(); g.strokeStyle = 'rgba(150,170,205,0.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-10, 8); g.lineTo(-18, 9); g.moveTo(-24, 9); g.lineTo(-32, 7); g.stroke(); g.restore(); };
    open(g, P); if (P.pitch) g.rotate(P.pitch);
    if (sit){
      // sitting: upright, the brush curled round the feet
      leg(g, 5, -27, 26, 0.03, 5.6, far, '#dbe3f1', 4.2);
      g.beginPath(); g.moveTo(-19, -1); g.bezierCurveTo(-31, -9, -27, -37, -7, -45); g.bezierCurveTo(6, -49, 15, -41, 15, -30); g.bezierCurveTo(15, -18, 11, -6, 9, -1); g.closePath(); g.fillStyle = G.fox; g.fill();
      ell(g, -11, -10, 12.6, 10, '#f6f8fc'); ell(g, -1, -2.6, 7.4, 3, '#ffffff');
      leg(g, 10, -27, 26, -0.03, 6, col, '#ffffff', 4.6);
      g.save(); g.translate(-18, -4); g.scale(-1, 1); g.rotate(0.2 - tl * 0.3); g.translate(-2, -4); g.scale(0.82, 0.7); g.beginPath(); g.moveTo(2, 4); g.bezierCurveTo(-12, 14, -40, 10, -46, -6); g.bezierCurveTo(-38, -20, -14, -16, 0, -6); g.closePath(); g.fillStyle = G.foxTail; g.fill(); g.restore();
      head(8, -44, 0.04);
    } else {
      tail(-27, -33, -0.5 + tl * 0.8);
      leg(g, -17, -22, LL, sw(PI + 0.5) - tuck * 0.9, 5.6, far, '#dbe3f1', 4.4); leg(g, 25, -24, LL, sw(PI) + tuck * 0.9, 5.2, far, '#dbe3f1', 4.2);
      g.beginPath(); g.moveTo(-31, -30); g.bezierCurveTo(-35, -45, -10, -50, 8, -47); g.bezierCurveTo(20, -47, 30, -45, 33, -38); g.bezierCurveTo(35, -30, 27, -21, 18, -19); g.bezierCurveTo(0, -16, -20, -16, -28, -21); g.closePath(); g.fillStyle = G.fox; g.fill();
      g.strokeStyle = 'rgba(150,170,205,0.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(24, -24); g.lineTo(30, -28); g.moveTo(22, -21); g.lineTo(28, -23); g.stroke();
      head(30, -42, 0);
      leg(g, -24, -22, LL, sw(0.5) - tuck * 0.9, 6.4, col, '#ffffff', 4.8); leg(g, 18, -24, LL, sw(0) + tuck * 0.9, 6, col, '#ffffff', 4.6);
    }
    g.restore();
  }

  // ══════════════════════════════════════════════════════════════════════════
  // THE SEAL
  // ══════════════════════════════════════════════════════════════════════════
  function seal(g, P){
    const G = grads(g), t = P.t || 0, up = P.up || 0, clap = P.clap === undefined ? null : P.clap, hx = 38 + 2 * up, hy = -24 - 20 * up;
    open(g, P);
    // the tail flippers, wagging
    g.save(); g.translate(-42, -7); g.rotate(Math.sin(t * 2.4 + (P.wave || 0)) * 0.24 - 0.1); for (const a of [-0.5, 0.36]){ g.save(); g.rotate(a); ell(g, -11, 0, 12, 4.6, '#8494b4'); g.restore(); } g.restore();
    if (clap !== null){ g.save(); g.translate(18 + 3 * up, -15 - 9 * up); g.rotate(-0.9 - 0.5 * Math.sin(clap)); ell(g, 9, 0, 12, 4.6, '#7d8dae'); g.restore(); }
    // the body: a sack lying on the ice, the chest lifted
    g.beginPath(); g.moveTo(-44, -6); g.bezierCurveTo(-32, -24, -6, -28, 12, -25 - 6 * up); g.bezierCurveTo(22, -26 - 10 * up, hx - 12, hy - 2, hx - 8, hy - 6);
    g.bezierCurveTo(hx - 2, hy - 16, hx + 14, hy - 12, hx + 13, hy); g.bezierCurveTo(hx + 12, hy + 10, 34 + up * 2, -4 - up * 6, 26, 0); g.bezierCurveTo(8, 3, -30, 3, -44, -6); g.closePath(); g.fillStyle = G.seal; g.fill();
    g.fillStyle = 'rgba(96,112,146,0.5)'; for (const p of [[-24, -16, 3.2], [-12, -20, 2.4], [-2, -15, 2.8], [8, -19, 2], [-30, -9, 2], [-16, -9, 1.8], [16, -14 - 4 * up, 2.2]]){ g.beginPath(); g.ellipse(p[0], p[1], p[2] * 1.3, p[2], 0.3, 0, TAU); g.fill(); }
    ell(g, 6, -3, 26, 4.4, 'rgba(255,255,255,0.5)');
    // the near flipper: resting, waving or clapping
    g.save(); g.translate(18 + 3 * up, -9 - 9 * up); g.rotate(clap !== null ? -0.9 + 0.5 * Math.sin(clap) : P.wave ? -1.6 + Math.sin(t * 9) * 0.5 : 0.5); ell(g, 10, 0, 13, 5, '#95a5c2'); ell(g, 10, -1, 11, 3.4, '#b3c0d8'); g.restore();
    // the face
    ell(g, hx + 8, hy + 3, 7, 5.4, '#f6f8fc'); ell(g, hx + 13, hy + 0.6, 2.2, 1.7, '#1c1e28');
    eye(g, hx + 4, hy - 4.4, 2.7, P.blink || 0);
    g.strokeStyle = '#3a4358'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(hx + 12.6, hy + 2.6); g.quadraticCurveTo(hx + 10, hy + 6.6, hx + 6, hy + 5.4); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 0.6; for (const a of [-0.3, 0, 0.3]){ g.beginPath(); g.moveTo(hx + 9, hy + 3.4); g.lineTo(hx + 9 + Math.cos(a + 0.2) * 12, hy + 3.4 + Math.sin(a + 0.2) * 12); g.stroke(); }
    if (P.ball){ const by = hy - 16 - (P.ballY || 0); ell(g, hx + 12, by, 7.5, 7.5, '#cfdcf2'); g.fillStyle = G.ball; g.save(); g.translate(hx + 12, by); g.beginPath(); g.arc(-0.6, -0.6, 7, 0, TAU); g.fill(); g.restore(); }
    g.restore();
  }

  // ══════════════════════════════════════════════════════════════════════════
  // THE ORCA, THE NARWHAL
  // ══════════════════════════════════════════════════════════════════════════
  function orca(g, P){
    const G = grads(g), t = P.t || 0, fl = Math.sin(t * 3 + (P.ph || 0)) * 0.2 + (P.fluke || 0);
    open(g, P);
    g.save(); g.translate(-78, 0); g.rotate(fl); g.beginPath(); g.moveTo(4, -5); g.bezierCurveTo(-12, -18, -30, -22, -38, -16); g.bezierCurveTo(-28, -10, -20, -3, -16, 0); g.bezierCurveTo(-20, 3, -28, 10, -38, 16); g.bezierCurveTo(-30, 22, -12, 18, 4, 5); g.closePath(); g.fillStyle = '#10151f'; g.fill(); g.restore();
    g.beginPath(); g.moveTo(44, 8); g.bezierCurveTo(40, 24, 30, 36, 20, 38); g.bezierCurveTo(18, 28, 22, 16, 28, 8); g.closePath(); g.fillStyle = '#0c1018'; g.fill();
    g.beginPath(); g.moveTo(-80, -5); g.bezierCurveTo(-40, -30, 30, -35, 70, -19); g.bezierCurveTo(86, -13, 96, -5, 98, 2); g.bezierCurveTo(92, 10, 70, 16, 40, 16); g.bezierCurveTo(0, 18, -50, 12, -80, 5); g.closePath(); g.fillStyle = G.orca; g.fill();
    g.beginPath(); g.moveTo(97.4, 3); g.bezierCurveTo(84, 5, 62, 5, 46, 8); g.bezierCurveTo(20, 11, -10, 8, -34, 10.6); g.bezierCurveTo(-10, 17.4, 40, 17.6, 70, 14); g.bezierCurveTo(86, 11, 94, 7, 97.4, 3); g.closePath(); g.fillStyle = '#f6f9fd'; g.fill();
    g.beginPath(); g.moveTo(-36, 9); g.bezierCurveTo(-48, 2, -58, 2, -64, 5); g.bezierCurveTo(-52, 9, -44, 11, -36, 9); g.closePath(); g.fill();
    g.save(); g.translate(66, -9.6); g.rotate(-0.18); ell(g, 0, 0, 9.4, 4.4, '#f6f9fd'); g.restore(); ell(g, 78, -6.4, 1.5, 1.5, '#05070c');
    g.save(); g.translate(-22, -23); g.rotate(-0.1); ell(g, 0, 0, 15, 4.6, 'rgba(160,176,205,0.55)'); g.restore();
    g.beginPath(); g.moveTo(-6, -28); g.bezierCurveTo(2, -52, 8, -68, 16, -72); g.bezierCurveTo(18, -58, 22, -42, 32, -28); g.closePath(); g.fillStyle = G.orcaFin; g.fill();
    g.strokeStyle = 'rgba(190,210,245,0.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-50, -19); g.bezierCurveTo(-10, -32, 40, -31, 72, -17); g.stroke();
    if (P.open){ g.strokeStyle = '#05070c'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(96, 3); g.quadraticCurveTo(84, 6, 74, 4); g.stroke(); }
    g.restore();
  }
  // only what shows when she cruises: the tall fin and a little of the back, cut off flat at the water (y = 0)
  function orcaFin(g, P){
    const G = grads(g); open(g, P);
    g.beginPath(); g.moveTo(-44, 0); g.bezierCurveTo(-26, -9, 22, -11, 46, 0); g.closePath(); g.fillStyle = '#141a2a'; g.fill();
    g.beginPath(); g.moveTo(-10, -6); g.bezierCurveTo(-2, -30, 4, -46, 12, -50); g.bezierCurveTo(14, -36, 18, -20, 28, -6); g.closePath(); g.fillStyle = G.orcaFin; g.fill();
    ell(g, -20, -5.6, 9, 2.2, 'rgba(160,176,205,0.5)');
    g.restore();
  }
  function narwhal(g, P){
    const G = grads(g); open(g, P);
    g.beginPath(); g.moveTo(-60, 4); g.bezierCurveTo(-30, -24, 20, -28, 44, -12); g.bezierCurveTo(52, -6, 54, 2, 50, 8); g.bezierCurveTo(30, 16, -30, 16, -60, 4); g.closePath(); g.fillStyle = G.nar; g.fill();
    g.fillStyle = 'rgba(60,72,100,0.4)'; for (const p of [[-30, -8, 3], [-16, -14, 2.4], [-2, -10, 3], [12, -15, 2], [24, -8, 2.6], [-40, -2, 2], [6, -2, 2]]){ g.beginPath(); g.arc(p[0], p[1], p[2], 0, TAU); g.fill(); }
    ell(g, 10, 9, 34, 5, 'rgba(240,245,252,0.8)');
    g.beginPath(); g.moveTo(49, -5); g.lineTo(122, -22); g.lineTo(50, 0.6); g.closePath(); g.fillStyle = '#f4ecd8'; g.fill(); g.strokeStyle = 'rgba(150,130,96,0.7)'; g.lineWidth = 0.7; for (let i = 0; i < 9; i++){ const u = i / 9, x = lerp(52, 116, u); g.beginPath(); g.moveTo(x, lerp(-5.4, -20.6, u)); g.lineTo(x + 3, lerp(0, -19.4, u)); g.stroke(); }
    eye(g, 36, -4, 1.8, 0); g.strokeStyle = '#3a4358'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(49, 3); g.quadraticCurveTo(44, 7, 38, 5); g.stroke();
    g.restore();
  }

  // ══════════════════════════════════════════════════════════════════════════
  // THE SNOWY OWL
  // ══════════════════════════════════════════════════════════════════════════
  function owl(g, P){
    const G = grads(g), t = P.t || 0, fly = P.fly || 0, flap = P.flap || 0, hx = P.hx || 0, puff = 1 + (P.puff || 0) * 0.1;
    open(g, P);
    if (fly > 0.5){
      for (const sd of [-1, 1]){ g.save(); g.scale(sd, 1); g.translate(9, -30); g.rotate(-flap * 0.7);
        g.beginPath(); g.moveTo(0, -4); g.bezierCurveTo(18, -16, 40, -14, 56, -2); g.bezierCurveTo(48, 0, 46, 5, 42, 6); g.bezierCurveTo(38, 4, 34, 10, 30, 10); g.bezierCurveTo(26, 6, 22, 13, 17, 12); g.bezierCurveTo(12, 8, 6, 12, 0, 9); g.closePath(); g.fillStyle = sd < 0 ? '#e3e9f4' : '#ffffff'; g.fill();
        g.fillStyle = 'rgba(70,74,96,0.55)'; for (let i = 0; i < 7; i++){ g.beginPath(); g.ellipse(10 + i * 6, 2 - (i % 2) * 5 - i * 0.2, 2.2, 1, 0.3, 0, TAU); g.fill(); } g.restore(); }
      g.beginPath(); g.moveTo(-7, -12); g.lineTo(0, 2); g.lineTo(7, -12); g.closePath(); g.fillStyle = '#e3e9f4'; g.fill();
    } else { ell(g, -5, 0, 4.4, 2, '#3a3f52'); ell(g, 5, 0, 4.4, 2, '#3a3f52'); }
    g.save(); g.scale(puff, 1);
    g.beginPath(); g.moveTo(0, -46); g.bezierCurveTo(15, -46, 17, -32, 16, -20); g.bezierCurveTo(15, -8, 9, -1, 0, -1); g.bezierCurveTo(-9, -1, -15, -8, -16, -20); g.bezierCurveTo(-17, -32, -15, -46, 0, -46); g.closePath(); g.fillStyle = G.owl; g.fill();
    g.strokeStyle = 'rgba(70,74,96,0.6)'; g.lineWidth = 1.1; for (let r = 0; r < 4; r++) for (let i = -2; i <= 2; i++){ const x = i * 5 + (r % 2) * 2.5, y = -22 + r * 5; if (Math.abs(x) > 12 - r) continue; g.beginPath(); g.moveTo(x - 1.6, y - 1); g.lineTo(x, y + 0.6); g.lineTo(x + 1.6, y - 1); g.stroke(); }
    if (fly <= 0.5) for (const sd of [-1, 1]){ g.beginPath(); g.moveTo(sd * 13, -32); g.bezierCurveTo(sd * 20, -24, sd * 18, -10, sd * 10, -4); g.bezierCurveTo(sd * 13, -14, sd * 12, -24, sd * 13, -32); g.closePath(); g.fillStyle = '#dfe6f2'; g.fill(); }
    g.restore();
    // the face: two yellow eyes in a pale disc, a small dark beak
    ell(g, hx * 3, -35, 12.4, 9.4, '#ffffff');
    for (const sd of [-1, 1]){ const ex = sd * 5.4 + hx * 4.4; if ((P.blink || 0) > 0.6){ g.strokeStyle = '#3a3f52'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(ex - 3, -36); g.quadraticCurveTo(ex, -34, ex + 3, -36); g.stroke(); } else { ell(g, ex, -36, 3.7, 3.7, '#f6c63a'); ell(g, ex + hx * 0.8, -36, 1.9, 1.9, '#14161f'); ell(g, ex - 0.9 + hx * 0.8, -37, 0.6, 0.6, '#ffffff'); } }
    g.beginPath(); g.moveTo(hx * 5 - 1.8, -33); g.lineTo(hx * 5 + 1.8, -33); g.lineTo(hx * 5.4, -29); g.closePath(); g.fillStyle = '#3a3f52'; g.fill();
    g.restore();
  }

  // ══════════════════════════════════════════════════════════════════════════
  // THE REINDEER
  // ══════════════════════════════════════════════════════════════════════════
  function reindeer(g, P){
    const G = grads(g), t = P.t || 0, w = P.walk === undefined ? null : P.walk, sw = k => w === null ? 0 : 0.42 * Math.sin(w + k), bob = w === null ? 0 : Math.abs(Math.sin(w)) * 1.8, hd = P.head || 0;
    open(g, P);
    leg(g, -24, -48, 46, sw(PI + 0.5), 5.4, '#5a4234', '#2a2020', 0, true); leg(g, 32, -48, 46, sw(PI), 5, '#5a4234', '#2a2020', 0, true);
    g.save(); g.translate(0, -bob);
    ell(g, -42, -70, 5.4, 6.4, '#f3ece4');
    g.beginPath(); g.moveTo(-40, -62); g.bezierCurveTo(-45, -85, -10, -88, 14, -83); g.bezierCurveTo(30, -83, 40, -77, 42, -66); g.bezierCurveTo(44, -54, 34, -46, 20, -44); g.bezierCurveTo(0, -40, -26, -41, -36, -48); g.closePath(); g.fillStyle = G.deer; g.fill();
    ell(g, -2, -47, 26, 5, 'rgba(232,220,206,0.8)');
    // neck and head (they dip to graze)
    g.save(); g.translate(32, -72); g.rotate(hd * 1.5);
    g.beginPath(); g.moveTo(-10, 6); g.bezierCurveTo(-4, -8, 6, -22, 14, -30); g.lineTo(27, -22); g.bezierCurveTo(22, -8, 18, 8, 10, 22); g.closePath(); g.fillStyle = G.deer; g.fill();
    g.beginPath(); g.moveTo(22, -16); g.bezierCurveTo(22, -4, 18, 10, 10, 22); g.bezierCurveTo(4, 14, 10, -2, 16, -12); g.closePath(); g.fillStyle = '#f3ece4'; g.fill();
    if (P.harness){ g.strokeStyle = '#d8344a'; g.lineWidth = 4.4; g.beginPath(); g.moveTo(-3, -4); g.lineTo(21, -6); g.stroke(); for (const u of [0.2, 0.5, 0.8]) ell(g, lerp(-3, 21, u), lerp(-4, -6, u) + 3.4, 1.9, 1.9, '#f2cf6a'); }
    g.save(); g.translate(20, -28); g.rotate(-hd * 0.6 + Math.sin(t * 1.3) * 0.03);
    g.strokeStyle = '#d6c0a0'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-3, -6); g.bezierCurveTo(-12, -22, -10, -36, 0, -44); g.moveTo(-9, -24); g.lineTo(-18, -30); g.moveTo(-8, -33); g.lineTo(-16, -41); g.moveTo(-3, -40); g.lineTo(-6, -50); g.stroke();
    g.strokeStyle = '#eadbc2'; g.beginPath(); g.moveTo(3, -6); g.bezierCurveTo(0, -22, 6, -34, 16, -40); g.moveTo(1, -24); g.lineTo(-5, -32); g.moveTo(5, -32); g.lineTo(3, -42); g.moveTo(12, -38); g.lineTo(13, -48); g.moveTo(4, -12); g.lineTo(14, -16); g.stroke();
    ell(g, -8, -3, 6.4, 2.8, '#8a6a52', -0.5); ell(g, -8, -3, 4.4, 1.6, '#d9b9a6', -0.5);
    g.beginPath(); g.moveTo(-8, -6); g.bezierCurveTo(0, -12, 14, -8, 24, 0); g.bezierCurveTo(27, 4, 24, 9, 18, 9); g.bezierCurveTo(8, 10, -6, 8, -9, 2); g.closePath(); g.fillStyle = '#9a7a60'; g.fill();
    ell(g, 19.6, 4, 6, 4.6, '#e9dccb'); ell(g, 24, 1.6, 2.6, 2.1, '#2a2020'); eye(g, 6, -2.4, 2.1, P.blink || 0);
    g.restore(); g.restore(); g.restore();
    leg(g, -32, -48, 46, sw(0.5), 6.2, '#7a5c48', '#2a2020', 0, true); leg(g, 26, -48, 46, sw(0), 5.8, '#7a5c48', '#2a2020', 0, true);
    if (P.harness){ g.strokeStyle = '#d8344a'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(8, -83 - bob); g.quadraticCurveTo(4, -62 - bob, 12, -44 - bob); g.stroke(); }
    g.restore();
  }

  // ══════════════════════════════════════════════════════════════════════════
  // THE ARCTIC HARE
  // ══════════════════════════════════════════════════════════════════════════
  function hare(g, P){
    const G = grads(g), t = P.t || 0, hop = P.hop || 0, stand = P.stand || 0, ear = (P.ear === undefined ? 0 : P.ear) + Math.sin(t * 1.7) * 0.05;
    open(g, P);
    g.save(); g.rotate(-stand * 1.0 - hop * 0.25);
    if (hop > 0.2){ leg(g, -12, -10, 16, 1.15 * hop, 5, '#e3e9f4', '#ffffff', 4); leg(g, 12, -12, 13, -1.0 * hop, 4, '#e3e9f4', '#ffffff', 3.2); }
    ell(g, -17 - hop * 4, -13, 5, 5, '#ffffff');
    g.fillStyle = G.hare; g.beginPath(); g.ellipse(0, -14, 17 + hop * 6, 12.6 - hop * 2.4, 0, 0, TAU); g.fill();
    if (hop <= 0.2){ ell(g, -7, -9, 11, 9.6, '#f4f7fc'); ell(g, -1 + stand * -4, -1.6, 8, 2.8, '#ffffff'); ell(g, 12, -3 - stand * 8, 4, 2.6, '#ffffff', stand * 0.9); }
    g.save(); g.translate(13 + hop * 5, -23); g.rotate(stand * 0.7);
    for (const e of [[-0.5, '#dfe6f2'], [-0.16, '#ffffff']]){ g.save(); g.translate(-2, -5); g.rotate(e[0] - ear + hop * -0.9); g.fillStyle = e[1]; g.beginPath(); g.ellipse(0, -13, 3.4, 13, 0, 0, TAU); g.fill(); ell(g, 0, -23.4, 2.4, 3, '#2a2c38'); ell(g, 0, -12, 1.5, 8, 'rgba(240,180,196,0.7)'); g.restore(); }
    ell(g, 0, 0, 9, 8, '#ffffff'); ell(g, 5.4, 2.4, 4.6, 3.6, '#f6f8fc'); ell(g, 9.2, 1.4, 1.3, 1.1, '#e58aa0');
    eye(g, 3, -1.8, 1.9, P.blink || 0);
    g.strokeStyle = 'rgba(120,132,160,0.7)'; g.lineWidth = 0.5; for (const a of [-0.2, 0.2]){ g.beginPath(); g.moveTo(7.4, 2.6); g.lineTo(7.4 + Math.cos(a) * 9, 2.6 + Math.sin(a) * 9 + 1); g.stroke(); }
    g.restore(); g.restore();
    g.restore();
  }

  const P0 = (x, y, s, t, o) => Object.assign({ x, y, s, t, dir: 1 }, o || {});
  const PARADE = [
    ['bear · walk', (g, x, y, s, t) => bear(g, P0(x - 10 * s, y, s * 0.85, t, { walk: t * 4 })), 200, 130], ['bear · sit', (g, x, y, s, t) => bear(g, P0(x, y, s * 0.85, t, { sit: 1, blink: t % 3 < 0.2 ? 1 : 0 })), 200, 150], ['bear · sniff', (g, x, y, s, t) => bear(g, P0(x - 10 * s, y, s * 0.85, t, { sniff: 0.5 + 0.5 * Math.sin(t * 2) })), 200, 130],
    ['cub · walk', (g, x, y, s, t) => bear(g, P0(x, y, s * 0.6, t, { cub: true, walk: t * 6 })), 150, 110], ['cub · stand', (g, x, y, s, t) => bear(g, P0(x, y, s * 0.6, t, { cub: true, stand: 1, paw: 0.5 + 0.5 * Math.sin(t * 5) })), 150, 130], ['cub · slide', (g, x, y, s, t) => bear(g, P0(x, y, s * 0.6, t, { cub: true, slide: 1 })), 150, 100], ['cub · sit', (g, x, y, s, t) => bear(g, P0(x, y, s * 0.6, t, { cub: true, sit: 1 })), 150, 110],
    ['fox · trot', (g, x, y, s, t) => fox(g, P0(x, y, s * 1.3, t, { walk: t * 9 })), 170, 110], ['fox · sit', (g, x, y, s, t) => fox(g, P0(x, y, s * 1.3, t, { sit: 1, tail: 0.3 })), 170, 110], ['fox · pounce', (g, x, y, s, t) => fox(g, P0(x, y - 30 * s, s * 1.3, t, { pitch: 0.9, tuck: 1, tail: -0.5 })), 170, 130],
    ['seal · rest', (g, x, y, s, t) => seal(g, P0(x, y, s * 1.3, t, { blink: t % 2.5 < 0.2 ? 1 : 0 })), 170, 100], ['seal · clap', (g, x, y, s, t) => seal(g, P0(x, y, s * 1.3, t, { up: 1, clap: t * 14 })), 170, 110], ['seal · ball', (g, x, y, s, t) => seal(g, P0(x, y, s * 1.3, t, { up: 1, ball: 1, ballY: Math.abs(Math.sin(t * 5)) * 14 })), 170, 130], ['seal · wave', (g, x, y, s, t) => seal(g, P0(x, y, s * 1.3, t, { up: 0.5, wave: 1 })), 170, 100],
    ['orca', (g, x, y, s, t) => orca(g, P0(x, y - 30 * s, s * 0.8, t)), 220, 110], ['orca · breach', (g, x, y, s, t) => orca(g, P0(x, y - 50 * s, s * 0.8, t, { rot: -0.9 })), 200, 190], ['orca · fin', (g, x, y, s, t) => orcaFin(g, P0(x, y, s, t)), 130, 90], ['narwhal', (g, x, y, s, t) => narwhal(g, P0(x - 20 * s, y - 16 * s, s * 0.9, t, { rot: -0.3 })), 200, 110],
    ['owl', (g, x, y, s, t) => owl(g, P0(x, y, s * 1.6, t, { hx: Math.sin(t), blink: t % 3 < 0.2 ? 1 : 0 })), 110, 110], ['owl · fly', (g, x, y, s, t) => owl(g, P0(x, y - 20 * s, s * 1.4, t, { fly: 1, flap: Math.sin(t * 7) })), 190, 120],
    ['reindeer · trot', (g, x, y, s, t) => reindeer(g, P0(x - 10 * s, y, s, t, { walk: t * 7, harness: true })), 170, 160], ['reindeer · graze', (g, x, y, s, t) => reindeer(g, P0(x - 10 * s, y, s, t, { head: 0.6 })), 170, 160],
    ['hare', (g, x, y, s, t) => hare(g, P0(x, y, s * 1.7, t, { blink: t % 3 < 0.2 ? 1 : 0 })), 110, 100], ['hare · hop', (g, x, y, s, t) => hare(g, P0(x, y - 14 * s, s * 1.7, t, { hop: 1 })), 130, 100], ['hare · stand', (g, x, y, s, t) => hare(g, P0(x, y, s * 1.7, t, { stand: 1, ear: 0.3 })), 110, 110],
  ];

  window.IceAnimals = { bear, fox, seal, orca, orcaFin, narwhal, owl, reindeer, hare, PARADE };
})();
