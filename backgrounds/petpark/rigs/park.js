/* ── park.js — the PLAYGROUND of the PET PARK (2026-12) ─────────────────────
   Painters for everything the cats and the dachshunds play on, plus the trees,
   the fence and the little kennel. Pure drawing: every painter works in its
   own LOCAL space — origin at the middle of its foot on the ground, y up is
   negative, one unit ≈ one design pixel at scale 1 — and takes the hour's
   light from P.T(colour) (the scene's tint). The scene bakes the still parts
   into sprites and calls the live ones (water, swings, the seesaw plank) every
   frame. Depends only on ../savanna_rigs/kit.js (window.SavKit).

     window.PetParkKit = { GEO, paint: { catTree, catToy, slideBack, slideLip,
       swingBack, swingFront, swingSeat, seesaw, sandBack, sandFront, tunnel,
       springer, hoopBack, hoopFront, fountain, fountainWater, lamp, bench,
       kennel, tree, bush, fence, flower, bunting }, slidePt, rampPt, seatPos }

   GEO holds the numbers the scene's behaviours need: where a cat lands on each
   platform, the curve of the chute, the swing's rope length … */
(function(){
  const { TAU, psr, clamp01, lerp, lg, rg, shade, alpha, bez, bezT, scallop } = window.SavKit;
  const PI = Math.PI;
  const RED = '#F25C54', ORANGE = '#FF9F45', YELLOW = '#FFD23F', GREEN = '#5CC96B', TEAL = '#35BDB2', BLUE = '#4FA8E8',
        PURPLE = '#9B7BE8', PINK = '#FF8FBE', WOOD = '#DDAA6C', WOODD = '#B47E44', WHITE = '#FFFDF8', STONE = '#E9E3DA';
  const RAINBOW = [RED, ORANGE, YELLOW, GREEN, BLUE, PURPLE, PINK];

  function rr(g, x, y, w, h, r){
    r = Math.min(r, w / 2, h / 2);
    g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r); g.lineTo(x + w, y + h - r);
    g.quadraticCurveTo(x + w, y + h, x + w - r, y + h); g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r);
    g.quadraticCurveTo(x, y, x + r, y); g.closePath();
  }
  // a vertical bar with a soft left-to-right roundness
  function bar(g, P, x, y0, y1, w, col){
    g.fillStyle = lg(g, x - w / 2, 0, x + w / 2, 0, [[0, P.T(shade(col, 1.12))], [0.45, P.T(col)], [1, P.T(shade(col, 0.74))]]);
    rr(g, x - w / 2, y1, w, y0 - y1, w * 0.4); g.fill();
  }
  // a horizontal board lit from above
  function board(g, P, x, y, w, h, col, r){
    g.fillStyle = lg(g, 0, y, 0, y + h, [[0, P.T(shade(col, 1.14))], [0.5, P.T(col)], [1, P.T(shade(col, 0.72))]]);
    rr(g, x, y, w, h, r == null ? h * 0.45 : r); g.fill();
  }
  function line(g, x0, y0, x1, y1, w, col){ g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
  function paw(g, x, y, r, col){
    g.fillStyle = col;
    g.beginPath(); g.ellipse(x, y + r * 0.25, r * 0.62, r * 0.5, 0, 0, TAU); g.fill();
    for (let i = 0; i < 4; i++){ const a = -PI * 0.86 + i * PI * 0.24; g.beginPath(); g.ellipse(x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82 + r * 0.2, r * 0.25, r * 0.3, a + PI / 2, 0, TAU); g.fill(); }
  }
  function bone(g, x, y, w, col){
    const h = w * 0.2, r = w * 0.17;
    g.fillStyle = col; g.beginPath(); g.rect(x - w / 2 + r * 0.6, y - h / 2, w - r * 1.2, h);
    for (const sx of [-1, 1]) for (const sy of [-1, 1]){ g.moveTo(x + sx * (w / 2 - r * 0.7) + r, y + sy * r * 0.75); g.arc(x + sx * (w / 2 - r * 0.7), y + sy * r * 0.75, r, 0, TAU); }
    g.fill();
  }

  /* ═══════════════════════════ GEOMETRY ════════════════════════════════════ */
  const GEO = {
    catTree: { box: [-124, -442, 128, 6], ground: [122, 0], A: [62, -129], B: [-62, -243], C: [0, -384], toy: [110, -233], toyLen: 62 },
    slide:   { box: [-306, -340, 250, 8], deck: [0, -178], top: [-40, -178],
               chute: [[-44, -174], [-128, -172], [-150, -32], [-296, -18]], ramp: [[238, 0], [46, -178]], end: [-296, -18] },
    swing:   { box: [-118, -292, 146, 8], pivots: [[22, -272], [2, -262]], rope: 190, seatW: 46 },
    seesaw:  { box: [-170, -92, 170, 6], pivot: [0, -36], arm: 150, seat: 122, max: 0.2 },
    sandbox: { box: [-156, -116, 156, 8], back: -58, spot: [-22, -14], w: 140 },
    tunnel:  { box: [-116, -80, 116, 6], half: 96, r: 33 },
    springer:{ box: [-82, -122, 86, 6], seat: [-10, -95], pivot: [0, -6] },
    hoop:    { box: [-34, -146, 34, 6], c: [0, -88], rx: 17, ry: 50 },
    fountain:{ box: [-112, -150, 112, 22], rx: 100, ry: 24, top: -106 },
    lamp:    { box: [-30, -216, 30, 4], light: [0, -182] },
    bench:   { box: [-76, -80, 76, 4], seat: [0, -36] },
    kennel:  { box: [-92, -138, 112, 6] },
  };
  const slidePt = u => { const p = bez(GEO.slide.chute, u), d = bezT(GEO.slide.chute, u); return [p[0], p[1], d[0], d[1]]; };
  const rampPt = u => { const R = GEO.slide.ramp; return [lerp(R[0][0], R[1][0], u), lerp(R[0][1], R[1][1], u), R[1][0] - R[0][0], R[1][1] - R[0][1]]; };
  // a swing seat's place for rope angle th (+ = toward +x), from pivot i
  const seatPos = (i, th) => { const p = GEO.swing.pivots[i], R = GEO.swing.rope; return [p[0] + Math.sin(th) * R, p[1] + Math.cos(th) * R]; };

  const paint = {};

  /* ── THE CAT TREE: a sisal tower with three carpet shelves and a bed on top ── */
  function sisal(g, P, x, y0, y1, w){
    bar(g, P, x, y0, y1, w, '#E6CC9E');
    g.strokeStyle = P.T('#C7A671'); g.lineWidth = 1.4; g.lineCap = 'butt';
    g.beginPath();
    for (let y = y0 - 5; y > y1 + 3; y -= 7){ g.moveTo(x - w / 2 + 1, y); g.quadraticCurveTo(x, y + 3.2, x + w / 2 - 1, y); }
    g.stroke();
  }
  function shelf(g, P, x, y, w, col){
    g.fillStyle = P.T(shade(col, 0.66)); rr(g, x + 3, y + 7, w - 6, 9, 4); g.fill();               // the underside
    board(g, P, x, y, w, 13, col, 6.5);
    g.fillStyle = P.T(shade(col, 1.25)); g.globalAlpha = 0.6;                                      // a fluffy edge
    for (let i = 0; i < w / 9; i++){ g.beginPath(); g.arc(x + 5 + i * 9, y + 2.4, 3.6, PI, 0); g.fill(); }
    g.globalAlpha = 1;
  }
  paint.catTree = function(g, P){
    board(g, P, -84, -13, 168, 15, PURPLE, 7);                                                     // the carpet foot
    paw(g, -52, -6.5, 5, P.T(shade(PURPLE, 1.3))); paw(g, 44, -6.5, 5, P.T(shade(PURPLE, 1.3)));
    sisal(g, P, 68, -12, -122, 20);                                                                // the short post under shelf A
    sisal(g, P, 0, -12, -374, 26);                                                                 // the mast
    // a little hide-away hanging under shelf B, with a round door
    g.fillStyle = lg(g, 0, -230, 0, -168, [[0, P.T(shade(BLUE, 1.0))], [1, P.T(shade(BLUE, 0.74))]]);
    rr(g, -104, -232, 78, 66, 16); g.fill();
    g.fillStyle = P.T('#2E3A66'); g.beginPath(); g.ellipse(-65, -196, 19, 21, 0, 0, TAU); g.fill();
    g.fillStyle = P.T(shade(BLUE, 1.3)); g.globalAlpha = 0.6; g.beginPath(); g.ellipse(-65, -196, 22.5, 24.5, 0, 0, TAU); g.ellipse(-65, -196, 19, 21, 0, 0, TAU); g.fill('evenodd'); g.globalAlpha = 1;
    shelf(g, P, 6, -129, 112, TEAL);                                                               // shelf A, low on the right
    shelf(g, P, -118, -243, 116, PINK);                                                            // shelf B, half-way up on the left
    line(g, 12, -243, 108, -239, 4, P.T(WOODD));                                                   // the arm the toy hangs from
    g.fillStyle = P.T(WOODD); g.beginPath(); g.arc(110, -239, 4, 0, TAU); g.fill();
    // the bed on top: a bowl with a soft rim
    g.fillStyle = lg(g, 0, -410, 0, -372, [[0, P.T(shade(YELLOW, 1.1))], [1, P.T(shade(ORANGE, 0.86))]]);
    g.beginPath(); g.moveTo(-64, -402); g.quadraticCurveTo(-66, -372, -40, -372); g.lineTo(40, -372); g.quadraticCurveTo(66, -372, 64, -402);
    g.quadraticCurveTo(62, -410, 54, -402); g.quadraticCurveTo(50, -386, 36, -385); g.lineTo(-36, -385); g.quadraticCurveTo(-50, -386, -54, -402); g.quadraticCurveTo(-62, -410, -64, -402); g.fill();
    g.fillStyle = P.T('#FFF3D6'); rr(g, -40, -389, 80, 8, 4); g.fill();                             // the cushion
    paint.catBed(g, P);
    // a pennant
    line(g, 58, -402, 58, -436, 2.2, P.T(WOODD));
    g.fillStyle = P.T(RED); g.beginPath(); g.moveTo(58, -436); g.lineTo(84, -428); g.lineTo(58, -420); g.fill();
  };
  // the bed's front wall — drawn again over the cat that lies in it
  paint.catBed = function(g, P){
    g.fillStyle = lg(g, 0, -400, 0, -372, [[0, P.T(shade(YELLOW, 1.06))], [1, P.T(shade(ORANGE, 0.9))]]);
    g.beginPath(); g.moveTo(-64, -402); g.quadraticCurveTo(-66, -372, -40, -372); g.lineTo(40, -372); g.quadraticCurveTo(66, -372, 64, -402);
    g.quadraticCurveTo(62, -410, 55, -402); g.quadraticCurveTo(30, -388, 0, -388); g.quadraticCurveTo(-30, -388, -55, -402); g.quadraticCurveTo(-62, -410, -64, -402); g.fill();
    g.strokeStyle = P.TA('#FFFFFF', 0.45); g.lineWidth = 1.6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-52, -398); g.quadraticCurveTo(-28, -385, 0, -385); g.quadraticCurveTo(28, -385, 52, -398); g.stroke();
    paw(g, 0, -379, 3.6, P.TA('#FFFFFF', 0.7));
  };
  // the pompom that dangles from the arm: ang = its swing
  paint.catToy = function(g, P, ang){
    const T = GEO.catTree.toy, L = GEO.catTree.toyLen, x = T[0] + Math.sin(ang) * L, y = T[1] + Math.cos(ang) * L;
    line(g, T[0], T[1], x, y, 1.4, P.T('#8C6A4A'));
    g.fillStyle = P.T(shade(RED, 0.8)); scallop(g, x, y + 1, 9.6, 9.6, 9, 0.3, ang * 2, 0); g.fill();
    g.fillStyle = P.T(RED); scallop(g, x - 0.6, y, 8.6, 8.6, 9, 0.3, ang * 2 + 0.3, 0); g.fill();
    g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.arc(x - 3, y - 3, 2.6, 0, TAU); g.fill();
    // a feather
    g.fillStyle = P.T(YELLOW); g.beginPath(); g.ellipse(x + Math.sin(ang) * 14 + 2, y + 13, 3.2, 8, ang * 1.5 + 0.2, 0, TAU); g.fill();
  };

  /* ── THE SLIDE: a little tower with a roof, a cleated ramp, a wavy chute ── */
  function chutePts(n){ const out = []; for (let i = 0; i <= n; i++){ const p = bez(GEO.slide.chute, i / n); out.push(p); } return out; }
  paint.slideBack = function(g, P){
    const R = GEO.slide.ramp;
    // the ramp: a plank with cleats, and a rope rail
    const ax = R[0][0], ay = R[0][1], bx = R[1][0], by = R[1][1], dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
    g.fillStyle = P.T(shade(WOOD, 0.7));
    g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.lineTo(bx + nx * 9, by + ny * 9 + 2); g.lineTo(ax + nx * 9 + 6, ay + 2); g.fill();
    line(g, ax, ay - 2, bx, by - 2, 7, P.T(WOOD));
    g.strokeStyle = P.T(WOODD); g.lineWidth = 3.4; g.lineCap = 'round';
    g.beginPath(); for (let i = 1; i < 9; i++){ const u = i / 9, x = ax + dx * u, y = ay + dy * u - 5; g.moveTo(x - 4, y - 3); g.lineTo(x + 4, y + 3); } g.stroke();
    line(g, ax - 6, ay - 4, ax - 6, ay - 44, 4, P.T(BLUE));
    g.strokeStyle = P.T('#F3E3B8'); g.lineWidth = 2.2; g.beginPath(); g.moveTo(ax - 6, ay - 42); g.quadraticCurveTo((ax + bx) / 2 + 8, (ay + by) / 2 - 22, bx - 8, by - 42); g.stroke();
    // the chute's supports and its far wall
    const pts = chutePts(26);
    for (const u of [0.46, 0.76]){ const p = bez(GEO.slide.chute, u); bar(g, P, p[0], 0, p[1] + 4, 7, BLUE); }
    g.fillStyle = lg(g, 0, -190, 0, 0, [[0, P.T(shade(ORANGE, 1.05))], [1, P.T(shade(ORANGE, 0.8))]]);
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1] - 19);
    for (const p of pts) g.lineTo(p[0], p[1] - 19);
    for (let i = pts.length - 1; i >= 0; i--) g.lineTo(pts[i][0], pts[i][1] + 5);
    g.closePath(); g.fill();
    // the bed of the chute
    g.strokeStyle = lg(g, -296, 0, -44, 0, [[0, P.T(shade(YELLOW, 1.08))], [1, P.T(YELLOW)]]); g.lineWidth = 12; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1] + 2) : g.moveTo(p[0], p[1] + 2)); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 2.4;
    g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1] - 1.5) : g.moveTo(p[0], p[1] - 1.5)); g.stroke();
    // the tower: two posts, the deck, a rail, the roof
    bar(g, P, 38, 0, -256, 11, BLUE); bar(g, P, -38, 0, -256, 11, BLUE);
    g.strokeStyle = P.T(shade(BLUE, 0.8)); g.lineWidth = 5; g.beginPath(); g.moveTo(-36, -8); g.lineTo(36, -150); g.moveTo(36, -8); g.lineTo(-36, -150); g.stroke();   // the cross braces
    board(g, P, -50, -178, 100, 11, RED, 4);
    for (let i = -1; i <= 1; i++) line(g, i * 19, -180, i * 19, -214, 3.4, P.T(WHITE));
    board(g, P, -44, -220, 88, 7, YELLOW, 3.5);
    g.fillStyle = lg(g, 0, -312, 0, -252, [[0, P.T(shade(RED, 1.12))], [1, P.T(shade(RED, 0.84))]]);
    g.beginPath(); g.moveTo(-60, -252); g.quadraticCurveTo(-30, -272, 0, -312); g.quadraticCurveTo(30, -272, 60, -252); g.closePath(); g.fill();
    g.fillStyle = P.T(WHITE);
    for (let i = 0; i < 8; i++){ g.beginPath(); g.arc(-52.5 + i * 15, -252, 7.5, 0, PI); g.fill(); }
    line(g, 0, -312, 0, -334, 2.4, P.T(WOODD));
    g.fillStyle = P.T(YELLOW); g.beginPath(); g.moveTo(0, -334); g.lineTo(24, -327); g.lineTo(0, -320); g.fill();
    paw(g, 0, -272, 7, P.T(WHITE));
  };
  // the near wall of the chute — drawn over whoever is sliding
  paint.slideLip = function(g, P){
    const pts = chutePts(26);
    g.fillStyle = lg(g, 0, -190, 0, 0, [[0, P.T(shade(ORANGE, 1.16))], [1, P.T(ORANGE)]]);
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1] - 5);
    for (const p of pts) g.lineTo(p[0], p[1] - 5);
    for (let i = pts.length - 1; i >= 0; i--) g.lineTo(pts[i][0], pts[i][1] + 9);
    g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2; g.lineCap = 'round';
    g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1] - 4) : g.moveTo(p[0], p[1] - 4)); g.stroke();
  };

  /* ── THE SWINGS: an A-frame seen from the side, two seats one behind the other ── */
  function aFrame(g, P, ox, oy, col){
    g.strokeStyle = lg(g, -100, 0, 100, 0, [[0, P.T(shade(col, 1.1))], [1, P.T(shade(col, 0.8))]]); g.lineWidth = 11; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(ox - 100, -4); g.lineTo(ox, oy); g.lineTo(ox + 100, -4); g.stroke();
    g.lineWidth = 7; g.beginPath(); g.moveTo(ox - 62, oy * 0.38); g.lineTo(ox + 62, oy * 0.38); g.stroke();
  }
  paint.swingBack = function(g, P){
    aFrame(g, P, 24, -274, shade(TEAL, 0.8));
    line(g, 0, -264, 24, -274, 13, P.T(shade(TEAL, 0.95)));                                        // the top beam, end-on
  };
  paint.swingFront = function(g, P){
    aFrame(g, P, 0, -264, TEAL);
    g.fillStyle = P.T(YELLOW); g.beginPath(); g.arc(0, -264, 7.5, 0, TAU); g.fill();
    paw(g, 0, -100, 6, P.T(WHITE));
  };
  // one seat on its ropes; kind 0 = a board, 1 = a little basket
  paint.swingSeat = function(g, P, i, th, kind){
    const pv = GEO.swing.pivots[i], s = seatPos(i, th), w = GEO.swing.seatW / 2, c = Math.cos(-th), sn = Math.sin(-th);
    const ex = c * w, ey = sn * w;
    g.strokeStyle = P.T(i ? '#F3E6C4' : '#CDBF9E'); g.lineWidth = 2; g.lineCap = 'round';
    g.beginPath(); g.moveTo(pv[0] - 2, pv[1]); g.lineTo(s[0] - ex * 0.8, s[1] - ey * 0.8); g.moveTo(pv[0] + 2, pv[1]); g.lineTo(s[0] + ex * 0.8, s[1] + ey * 0.8); g.stroke();
    g.save(); g.translate(s[0], s[1]); g.rotate(-th);
    if (kind){
      g.fillStyle = lg(g, 0, -4, 0, 18, [[0, P.T(shade(PINK, i ? 1.05 : 0.85))], [1, P.T(shade(PINK, i ? 0.8 : 0.66))]]);
      g.beginPath(); g.moveTo(-w - 2, -4); g.quadraticCurveTo(-w, 18, 0, 18); g.quadraticCurveTo(w, 18, w + 2, -4); g.closePath(); g.fill();
      g.fillStyle = P.T(WHITE); rr(g, -w - 4, -7, w * 2 + 8, 6, 3); g.fill();
    } else board(g, P, -w, 0, w * 2, 7, i ? RED : shade(RED, 0.82), 3.5);
    g.restore();
  };

  /* ── THE SEESAW: phi = the plank's tilt (+ = the +x end is down) ── */
  paint.seesaw = function(g, P, phi){
    const pv = GEO.seesaw.pivot, A = GEO.seesaw.arm;
    g.fillStyle = lg(g, -30, 0, 30, 0, [[0, P.T(shade(BLUE, 1.12))], [1, P.T(shade(BLUE, 0.76))]]);
    g.beginPath(); g.moveTo(-32, 0); g.quadraticCurveTo(-10, -8, -5, pv[1] - 2); g.lineTo(5, pv[1] - 2); g.quadraticCurveTo(10, -8, 32, 0); g.closePath(); g.fill();
    g.save(); g.translate(pv[0], pv[1]); g.rotate(phi);
    board(g, P, -A, -6, A * 2, 10, YELLOW, 5);
    for (const sx of [-1, 1]){
      g.fillStyle = P.T(RED); rr(g, sx > 0 ? A - 46 : -A, -8, 46, 5, 2.5); g.fill();              // the seat pad
      g.strokeStyle = P.T(shade(BLUE, 0.9)); g.lineWidth = 4; g.lineCap = 'round';                // the handle
      g.beginPath(); g.moveTo(sx * (A - 62), -6); g.lineTo(sx * (A - 62), -24); g.lineTo(sx * (A - 74), -24); g.stroke();
    }
    g.restore();
    g.fillStyle = P.T(RED); g.beginPath(); g.arc(pv[0], pv[1] - 1, 7.5, 0, TAU); g.fill();
    g.fillStyle = P.T(WHITE); g.beginPath(); g.arc(pv[0], pv[1] - 1, 2.8, 0, TAU); g.fill();
  };

  /* ── THE SANDBOX: the far boards and the sand; then the near board ── */
  paint.sandBack = function(g, P){
    const W = GEO.sandbox.w, B = GEO.sandbox.back;
    g.fillStyle = P.T(shade(WOOD, 0.8)); g.beginPath(); g.moveTo(-W, -16); g.lineTo(-W + 22, B - 14); g.lineTo(W - 22, B - 14); g.lineTo(W, -16); g.closePath(); g.fill();
    board(g, P, -W + 20, B - 16, W * 2 - 40, 14, WOOD, 4);                                         // the far board
    g.fillStyle = lg(g, 0, B, 0, -4, [[0, P.T('#F3D790')], [1, P.T('#FBE8B4')]]);                  // the sand
    g.beginPath(); g.moveTo(-W + 12, -6); g.lineTo(-W + 28, B - 3); g.lineTo(W - 28, B - 3); g.lineTo(W - 12, -6); g.closePath(); g.fill();
    g.fillStyle = P.T('#EBCB80');
    for (let i = 0; i < 26; i++){ g.beginPath(); g.ellipse(-W + 30 + psr(i) * (W * 2 - 60), B + 6 + psr(i + 40) * (-B - 16), 2 + psr(i + 9) * 4, 1 + psr(i + 5) * 1.4, 0, 0, TAU); g.fill(); }
    // a castle with a flag, a heap, a bucket and a spade
    const cx = 74, cy = B + 8;
    g.fillStyle = lg(g, cx - 26, 0, cx + 26, 0, [[0, P.T('#FBE3A6')], [1, P.T('#DDB869')]]);
    g.beginPath(); g.moveTo(cx - 30, cy + 14); g.lineTo(cx - 24, cy - 14); g.lineTo(cx - 24, cy - 20); g.lineTo(cx - 17, cy - 20); g.lineTo(cx - 17, cy - 15); g.lineTo(cx - 9, cy - 15); g.lineTo(cx - 9, cy - 34);
    g.lineTo(cx - 9, cy - 40); g.lineTo(cx - 3, cy - 40); g.lineTo(cx - 3, cy - 36); g.lineTo(cx + 3, cy - 36); g.lineTo(cx + 3, cy - 40); g.lineTo(cx + 9, cy - 40); g.lineTo(cx + 9, cy - 15); g.lineTo(cx + 17, cy - 15);
    g.lineTo(cx + 17, cy - 20); g.lineTo(cx + 24, cy - 20); g.lineTo(cx + 24, cy - 14); g.lineTo(cx + 30, cy + 14); g.closePath(); g.fill();
    g.fillStyle = P.T('#A9843F'); g.beginPath(); g.arc(cx, cy + 14, 6, PI, 0); g.fill();
    line(g, cx, cy - 40, cx, cy - 58, 1.6, P.T(WOODD));
    g.fillStyle = P.T(PINK); g.beginPath(); g.moveTo(cx, cy - 58); g.lineTo(cx + 14, cy - 54); g.lineTo(cx, cy - 50); g.fill();
    g.fillStyle = P.T('#F0D48C'); g.beginPath(); g.ellipse(-86, B + 20, 30, 13, 0, PI, 0); g.fill();
  };
  paint.sandFront = function(g, P){
    const W = GEO.sandbox.w;
    board(g, P, -W - 2, -18, W * 2 + 4, 18, WOOD, 5);
    g.strokeStyle = P.T(WOODD); g.lineWidth = 1.2; g.globalAlpha = 0.5;
    g.beginPath(); g.moveTo(-W + 10, -9); g.lineTo(W - 10, -9); g.stroke(); g.globalAlpha = 1;
    for (const [x, c] of [[-W, RED], [W - 26, BLUE]]){ g.fillStyle = P.T(c); rr(g, x - 2, -22, 30, 9, 4); g.fill(); }     // the corner seats
    paw(g, 0, -9, 5, P.T(shade(WOOD, 1.22)));
    // the bucket and the spade, leaning on the board
    g.fillStyle = lg(g, -112, 0, -84, 0, [[0, P.T(shade(RED, 1.1))], [1, P.T(shade(RED, 0.78))]]);
    g.beginPath(); g.moveTo(-114, -42); g.lineTo(-84, -42); g.lineTo(-88, -18); g.lineTo(-110, -18); g.closePath(); g.fill();
    g.fillStyle = P.T(shade(RED, 1.25)); rr(g, -116, -45, 34, 5, 2.5); g.fill();
    g.strokeStyle = P.T(WHITE); g.lineWidth = 2; g.beginPath(); g.arc(-99, -44, 15, PI * 1.08, PI * 1.92); g.stroke();
    line(g, -66, -20, -54, -54, 3.2, P.T(WOODD));
    g.fillStyle = P.T(BLUE); g.beginPath(); g.ellipse(-68, -15, 7, 9.5, 0.34, 0, TAU); g.fill();
  };

  /* ── THE TUNNEL: a caterpillar of bright rings. bulges = [x …] of whoever
        is crawling through (each ring swells as she passes) ── */
  paint.tunnel = function(g, P, bulges, wob){
    const H = GEO.tunnel.half, R = GEO.tunnel.r, n = 5, w = H * 2 / n;
    for (const sx of [1, -1]){                                                                    // the far rims of both mouths
      g.fillStyle = P.T('#3B2A4E'); g.beginPath(); g.ellipse(sx * H, -R, 14, R, 0, 0, TAU); g.fill();
    }
    for (let i = 0; i < n; i++){
      const x = -H + (i + 0.5) * w; let k = 1;
      if (bulges) for (const b of bulges) k += 0.2 * Math.max(0, 1 - Math.abs(b - x) / (w * 1.2));
      const col = RAINBOW[i % RAINBOW.length], r = R * k, wy = (wob || 0) * Math.sin(i * 1.7);
      g.fillStyle = lg(g, 0, -R - r + wy, 0, -R + r + wy, [[0, P.T(shade(col, 1.2))], [0.4, P.T(col)], [1, P.T(shade(col, 0.6))]]);
      g.beginPath(); g.ellipse(x, -R + wy, w * 0.6, r, 0, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.ellipse(x - 2, -R - r * 0.62 + wy, w * 0.32, r * 0.14, 0, 0, TAU); g.fill();
    }
    for (const sx of [1, -1]){                                                                    // the near rims: a white hoop round each mouth
      g.strokeStyle = P.T(WHITE); g.lineWidth = 5;
      g.beginPath(); g.ellipse(sx * H, -R, 13, R - 1, 0, sx > 0 ? -PI / 2 : PI / 2, sx > 0 ? PI / 2 : PI * 1.5); g.stroke();
    }
  };
  // the mouths of the tunnel: dark inside (drawn before whoever goes in)
  paint.tunnelMouths = function(g, P){
    const H = GEO.tunnel.half, R = GEO.tunnel.r;
    for (const sx of [1, -1]){
      g.fillStyle = P.T('#3B2A4E'); g.beginPath(); g.ellipse(sx * H, -R, 14, R, 0, 0, TAU); g.fill();
      g.strokeStyle = P.T(shade(WHITE, 0.8)); g.lineWidth = 5;
      g.beginPath(); g.ellipse(sx * H, -R, 13, R - 1, 0, sx > 0 ? PI / 2 : -PI / 2, sx > 0 ? PI * 1.5 : PI / 2); g.stroke();
    }
  };

  /* ── THE SPRING RIDER: a goldfish on a coil. rock = its lean ── */
  paint.springer = function(g, P, rock){
    g.fillStyle = P.T('#8B93A6'); g.beginPath(); g.ellipse(0, -3, 26, 6, 0, 0, TAU); g.fill();
    // the coil bends with the lean
    g.strokeStyle = P.T('#C9D0DE'); g.lineWidth = 4; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath();
    for (let i = 0; i <= 20; i++){ const u = i / 20, y = -5 - u * 34, x = Math.sin(u * PI * 9) * 9 + Math.sin(rock) * 34 * u * u; i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke();
    g.save(); g.translate(0, -6); g.rotate(rock); g.translate(0, 6);
    // the tail fin, the body, the stripes, the fins, the eye
    g.fillStyle = P.T(shade(ORANGE, 0.86));
    g.beginPath(); g.moveTo(-46, -64); g.quadraticCurveTo(-70, -96, -78, -84); g.quadraticCurveTo(-66, -64, -78, -42); g.quadraticCurveTo(-68, -34, -46, -60); g.fill();
    g.fillStyle = lg(g, 0, -92, 0, -38, [[0, P.T(shade(ORANGE, 1.16))], [0.5, P.T(ORANGE)], [1, P.T(shade(ORANGE, 0.78))]]);
    g.beginPath(); g.moveTo(-52, -62); g.quadraticCurveTo(-30, -96, 20, -92); g.quadraticCurveTo(62, -86, 70, -62); g.quadraticCurveTo(60, -38, 14, -38); g.quadraticCurveTo(-30, -38, -52, -62); g.fill();
    g.save(); g.clip();
    g.fillStyle = P.T(WHITE);
    g.beginPath(); g.ellipse(-22, -64, 7, 34, 0.12, 0, TAU); g.ellipse(26, -64, 7, 34, -0.1, 0, TAU); g.fill();
    g.fillStyle = P.T('#FFE9C8'); g.beginPath(); g.ellipse(10, -36, 50, 12, 0, 0, TAU); g.fill();
    g.restore();
    g.fillStyle = P.T(shade(ORANGE, 0.84)); g.beginPath(); g.moveTo(-4, -50); g.quadraticCurveTo(-16, -30, -2, -30); g.quadraticCurveTo(8, -36, -4, -50); g.fill();
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(52, -70, 7.5, 0, TAU); g.fill();
    g.fillStyle = '#241A1A'; g.beginPath(); g.arc(53.5, -69.5, 4.2, 0, TAU); g.fill();
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(52, -71.5, 1.6, 0, TAU); g.fill();
    g.strokeStyle = P.T(shade(ORANGE, 0.6)); g.lineWidth = 2; g.beginPath(); g.arc(60, -60, 6, 0.3, 1.9); g.stroke();
    // the saddle and the handle
    g.fillStyle = P.T(RED); rr(g, -34, -96, 44, 9, 4.5); g.fill();
    g.strokeStyle = P.T(BLUE); g.lineWidth = 4.5; g.beginPath(); g.moveTo(24, -90); g.lineTo(24, -112); g.moveTo(15, -112); g.lineTo(33, -112); g.stroke();
    g.restore();
  };

  /* ── THE HOOP: a striped ring on a stand; the far half, then the near half ── */
  function hoopArc(g, P, near){
    const H = GEO.hoop, a0 = near ? PI / 2 : -PI / 2, a1 = near ? PI * 1.5 : PI / 2;
    g.lineCap = 'butt';
    g.strokeStyle = P.T(near ? WHITE : shade(WHITE, 0.82)); g.lineWidth = 8.5; g.beginPath(); g.ellipse(H.c[0], H.c[1], H.rx, H.ry, 0, a0, a1); g.stroke();
    g.strokeStyle = P.T(near ? RED : shade(RED, 0.82)); g.setLineDash([13, 13]);
    g.beginPath(); g.ellipse(H.c[0], H.c[1], H.rx, H.ry, 0, a0, a1); g.stroke(); g.setLineDash([]);
  }
  paint.hoopBack = function(g, P){
    g.fillStyle = P.T(shade(BLUE, 0.8)); rr(g, -26, -7, 52, 8, 4); g.fill();
    bar(g, P, 0, -4, -40, 8, BLUE);
    hoopArc(g, P, false);
  };
  paint.hoopFront = function(g, P){ hoopArc(g, P, true); };

  /* ── THE FOUNTAIN: a stone basin, a bowl on a stem, a little fish on top ── */
  paint.fountain = function(g, P){
    const F = GEO.fountain;
    g.fillStyle = lg(g, -F.rx, 0, F.rx, 0, [[0, P.T(shade(STONE, 1.06))], [0.5, P.T(STONE)], [1, P.T(shade(STONE, 0.74))]]);
    g.beginPath(); g.ellipse(0, -8, F.rx, F.ry, 0, 0, PI); g.lineTo(-F.rx, -32); g.ellipse(0, -32, F.rx, F.ry, 0, PI, 0, true); g.closePath(); g.fill();
    g.fillStyle = P.T(shade(STONE, 1.1)); g.beginPath(); g.ellipse(0, -32, F.rx, F.ry, 0, 0, TAU); g.fill();
    g.fillStyle = lg(g, 0, -50, 0, -14, [[0, P.T('#8FDDF2')], [1, P.T('#4DB4DE')]]);
    g.beginPath(); g.ellipse(0, -31, F.rx - 10, F.ry - 5, 0, 0, TAU); g.fill();
    bar(g, P, 0, -30, -78, 16, STONE);
    g.fillStyle = lg(g, -44, 0, 44, 0, [[0, P.T(shade(STONE, 1.08))], [1, P.T(shade(STONE, 0.76))]]);
    g.beginPath(); g.moveTo(-46, -86); g.quadraticCurveTo(-30, -66, 0, -66); g.quadraticCurveTo(30, -66, 46, -86); g.closePath(); g.fill();
    g.fillStyle = P.T(shade(STONE, 1.12)); g.beginPath(); g.ellipse(0, -86, 46, 9, 0, 0, TAU); g.fill();
    g.fillStyle = P.T('#7FD4EE'); g.beginPath(); g.ellipse(0, -86, 39, 6, 0, 0, TAU); g.fill();
    bar(g, P, 0, -84, -100, 8, STONE);
    g.fillStyle = P.T(shade(STONE, 0.96));                                                         // the stone fish
    g.beginPath(); g.ellipse(0, -106, 12, 7.5, -0.5, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(-8, -100); g.lineTo(-18, -94); g.lineTo(-14, -104); g.fill();
  };
  // the live water: a jet, the curtain off the bowl, rings on the pool. boost 0..1 = a tap
  paint.fountainWater = function(g, P, t, boost){
    const F = GEO.fountain, h = 30 + 46 * boost + Math.sin(t * 3.1) * 3;
    g.lineCap = 'round';
    for (let i = 0; i < 5; i++){                                                                   // the jet fans out and falls into the bowl
      const a = (i - 2) / 2, x1 = a * (18 + 12 * boost), top = F.top - 6 - h * (1 - Math.abs(a) * 0.35);
      g.strokeStyle = P.TA('#DFF7FF', 0.8 - Math.abs(a) * 0.2); g.lineWidth = 2.6 - Math.abs(a) * 0.6;
      g.beginPath(); g.moveTo(3, F.top - 6); g.quadraticCurveTo(3 + x1 * 0.5, top, 3 + x1 * 1.9, -88); g.stroke();
    }
    for (let i = 0; i < 9; i++){                                                                   // droplets riding the jet
      const k = ((t * (0.9 + psr(i) * 0.5) + psr(i + 3)) % 1), a = (psr(i + 7) - 0.5) * 2, x = 3 + a * (18 + 12 * boost) * 1.9 * k, y = F.top - 6 - h * 1.6 * k * (1 - k) * (1 - Math.abs(a) * 0.3) + 18 * k * k;
      g.fillStyle = P.TA('#FFFFFF', 0.9 * (1 - k)); g.beginPath(); g.arc(x, y, 1.6, 0, TAU); g.fill();
    }
    for (const sx of [-1, -0.45, 0.45, 1]){                                                        // water spilling over the lip of the bowl
      const x = sx * 40, wv = Math.sin(t * 5 + sx * 3) * 1.2;
      g.strokeStyle = P.TA('#D2F2FF', 0.6); g.lineWidth = 3.2;
      g.beginPath(); g.moveTo(x, -84); g.quadraticCurveTo(x + sx * 6 + wv, -58, x + sx * 9, -34); g.stroke();
      const rk = (t * 0.8 + Math.abs(sx)) % 1;
      g.strokeStyle = P.TA('#FFFFFF', 0.55 * (1 - rk)); g.lineWidth = 1.4;
      g.beginPath(); g.ellipse(x + sx * 9, -31, 4 + rk * 14, 1.5 + rk * 4, 0, 0, TAU); g.stroke();
    }
    g.fillStyle = P.TA('#FFFFFF', 0.5);
    for (let i = 0; i < 4; i++){ const k = (t * 0.5 + i * 0.27) % 1; g.beginPath(); g.ellipse(Math.sin(i * 2.4 + t * 0.3) * 60, -29 + Math.cos(i * 1.9) * 9, 7 * (1 - k) + 2, 1.2, 0, 0, TAU); g.fill(); }
  };

  /* ── A LAMP POST. on 0..1 = lit ── */
  paint.lamp = function(g, P, on){
    bar(g, P, 0, 0, -160, 6.5, '#2F6E58');
    g.fillStyle = P.T('#255846'); g.beginPath(); g.moveTo(-11, 0); g.quadraticCurveTo(-4, -8, -4, -20); g.lineTo(4, -20); g.quadraticCurveTo(4, -8, 11, 0); g.closePath(); g.fill();
    rr(g, -7, -164, 14, 6, 3); g.fill();
    const glass = on > 0.05 ? 'rgb(255,' + Math.round(232 + 14 * on) + ',' + Math.round(170 + 30 * on) + ')' : P.T('#FFF6D8');
    g.fillStyle = glass; g.beginPath(); g.moveTo(-9, -164); g.lineTo(-12, -192); g.lineTo(12, -192); g.lineTo(9, -164); g.closePath(); g.fill();
    g.fillStyle = P.T('#255846'); g.beginPath(); g.moveTo(-15, -192); g.quadraticCurveTo(0, -210, 15, -192); g.closePath(); g.fill();
    g.beginPath(); g.arc(0, -204, 3, 0, TAU); g.fill();
    g.strokeStyle = P.T('#255846'); g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, -164); g.lineTo(0, -192); g.stroke();
  };

  /* ── A BENCH ── */
  paint.bench = function(g, P){
    for (const sx of [-1, 1]){
      g.strokeStyle = P.T('#3B4A5E'); g.lineWidth = 5; g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(sx * 60, -2); g.lineTo(sx * 54, -36); g.lineTo(sx * 58, -74); g.moveTo(sx * 44, -2); g.lineTo(sx * 50, -34); g.stroke();
    }
    for (let i = 0; i < 3; i++) board(g, P, -66, -76 + i * 12, 132, 8, WOOD, 3);
    board(g, P, -70, -40, 140, 9, shade(WOOD, 1.06), 4);
  };

  /* ── THE KENNEL: a red cottage with a round door, a bowl and a bone ── */
  paint.kennel = function(g, P, glow){
    g.fillStyle = lg(g, -60, 0, 60, 0, [[0, P.T(shade(RED, 1.08))], [1, P.T(shade(RED, 0.8))]]);
    g.beginPath(); g.moveTo(-58, 0); g.lineTo(-58, -72); g.lineTo(0, -118); g.lineTo(58, -72); g.lineTo(58, 0); g.closePath(); g.fill();
    g.strokeStyle = P.TA(shade(RED, 0.6), 0.45); g.lineWidth = 1.2;
    g.beginPath(); for (let y = -14; y > -100; y -= 15){ g.moveTo(-58, y); g.lineTo(58, y); } g.stroke();
    // the door: dark by day, a warm light at night
    const door = glow > 0.05 ? 'rgb(' + Math.round(60 + 195 * glow) + ',' + Math.round(40 + 170 * glow) + ',' + Math.round(50 + 80 * glow) + ')' : P.T('#4A2C3A');
    g.fillStyle = door; g.beginPath(); g.moveTo(-24, 0); g.lineTo(-24, -34); g.arc(0, -34, 24, PI, 0); g.lineTo(24, 0); g.closePath(); g.fill();
    g.strokeStyle = P.T(WHITE); g.lineWidth = 4; g.beginPath(); g.moveTo(-24, 0); g.lineTo(-24, -34); g.arc(0, -34, 24, PI, 0); g.lineTo(24, 0); g.stroke();
    bone(g, 0, -78, 30, P.T(WHITE));
    // the roof: two slopes of blue shingles
    g.fillStyle = lg(g, 0, -138, 0, -64, [[0, P.T(shade(BLUE, 1.12))], [1, P.T(shade(BLUE, 0.8))]]);
    g.beginPath(); g.moveTo(-76, -64); g.lineTo(0, -134); g.lineTo(76, -64); g.lineTo(64, -56); g.lineTo(0, -114); g.lineTo(-64, -56); g.closePath(); g.fill();
    g.fillStyle = P.T(YELLOW); g.beginPath(); g.arc(0, -130, 5, 0, TAU); g.fill();
    // the bowl
    g.fillStyle = lg(g, 74, 0, 108, 0, [[0, P.T(shade(TEAL, 1.1))], [1, P.T(shade(TEAL, 0.76))]]);
    g.beginPath(); g.moveTo(72, -14); g.lineTo(110, -14); g.lineTo(104, 0); g.lineTo(78, 0); g.closePath(); g.fill();
    g.fillStyle = P.T('#B98556'); g.beginPath(); g.ellipse(91, -14, 16, 4, 0, PI, 0); g.fill();
    bone(g, 91, -7, 14, P.T(WHITE));
  };

  /* ── TREES, BUSHES, THE FENCE ── */
  // v: 0 = a round green crown, 1 = cherry blossom, 2 = an apple tree, 3 = a tall poplar
  paint.tree = function(g, P, v, seed){
    const r = i => psr(seed * 3.7 + i * 1.31);
    g.fillStyle = lg(g, -11, 0, 11, 0, [[0, P.T('#A87A52')], [0.5, P.T('#8E623E')], [1, P.T('#6E482C')]]);
    g.beginPath(); g.moveTo(-14, 0); g.quadraticCurveTo(-7, -30, -8, -96); g.lineTo(8, -96); g.quadraticCurveTo(7, -30, 15, 0); g.closePath(); g.fill();
    if (v === 3){
      g.fillStyle = lg(g, 0, -330, 0, -70, [[0, P.T('#8ED86A')], [0.55, P.T('#5FBE5A')], [1, P.T('#3F9A52')]]);
      scallop(g, 0, -200, 52, 132, 13, 0.1, seed, 0); g.fill();
      g.fillStyle = P.TA('#C8F29A', 0.5); scallop(g, -12, -236, 22, 70, 8, 0.14, seed + 1, 0); g.fill();
      return;
    }
    const base = v === 1 ? ['#FFC9E0', '#FF9FC6', '#F07FAE'] : ['#9CE072', '#6CCB62', '#45A658'];
    const blobs = [[0, -168, 82], [-58, -138, 54], [58, -136, 56], [-30, -206, 52], [34, -210, 54], [0, -124, 60]];
    g.fillStyle = P.T(base[2]);
    for (const b of blobs){ scallop(g, b[0], b[1] + 10, b[2], b[2] * 0.88, 9, 0.12, seed + b[0], 0); g.fill(); }
    g.fillStyle = lg(g, 0, -270, 0, -80, [[0, P.T(base[0])], [0.6, P.T(base[1])], [1, P.T(base[2])]]);
    for (const b of blobs){ scallop(g, b[0], b[1], b[2] * 0.94, b[2] * 0.84, 9, 0.12, seed + b[0] * 0.7, 0); g.fill(); }
    g.fillStyle = P.TA('#FFFFFF', v === 1 ? 0.42 : 0.2);
    for (let i = 0; i < 5; i++){ scallop(g, -50 + r(i) * 100, -236 + r(i + 9) * 70, 15 + r(i + 4) * 12, 10 + r(i + 2) * 8, 6, 0.2, i, 0); g.fill(); }
    if (v === 1){ g.fillStyle = P.T('#FFF0F6'); for (let i = 0; i < 26; i++){ g.beginPath(); g.arc(-82 + r(i + 20) * 164, -246 + r(i + 50) * 150, 2.4 + r(i + 70) * 2, 0, TAU); g.fill(); } }
    if (v === 2){
      for (let i = 0; i < 11; i++){
        const x = -76 + r(i + 20) * 152, y = -226 + r(i + 50) * 128;
        g.fillStyle = P.T('#E8443C'); g.beginPath(); g.arc(x, y, 6.2, 0, TAU); g.fill();
        g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(x - 2, y - 2, 1.9, 0, TAU); g.fill();
      }
    }
  };
  paint.bush = function(g, P, seed, bloom){
    g.fillStyle = P.T('#3F9F58'); scallop(g, 0, -20, 46, 26, 9, 0.16, seed, 0); g.fill();
    g.fillStyle = lg(g, 0, -52, 0, 0, [[0, P.T('#92DC70')], [1, P.T('#4DB060')]]); scallop(g, -2, -24, 42, 24, 9, 0.16, seed + 1, 0); g.fill();
    if (bloom) for (let i = 0; i < 7; i++){
      const x = -32 + psr(seed + i) * 64, y = -40 + psr(seed + i * 3 + 1) * 26;
      g.fillStyle = P.T(bloom); for (let k = 0; k < 5; k++){ g.beginPath(); g.arc(x + Math.cos(k * 1.257) * 3.2, y + Math.sin(k * 1.257) * 3.2, 2.6, 0, TAU); g.fill(); }
      g.fillStyle = P.T('#FFE27A'); g.beginPath(); g.arc(x, y, 1.9, 0, TAU); g.fill();
    }
  };
  // a white picket fence from x0 to x1 along y (the tops undulate a little)
  paint.fence = function(g, P, x0, x1, y, h){
    g.fillStyle = P.T('#E4DCEC');
    g.fillRect(x0, y - h * 0.72, x1 - x0, 4.4); g.fillRect(x0, y - h * 0.3, x1 - x0, 4.4);
    const lit = P.T('#FFFFFF'), shd = P.T('#E6E0F0');
    for (let x = x0; x < x1; x += 13){
      g.fillStyle = lit; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h + 6); g.lineTo(x + 4.5, y - h); g.lineTo(x + 9, y - h + 6); g.lineTo(x + 9, y); g.closePath(); g.fill();
      g.fillStyle = shd; g.fillRect(x + 6.4, y - h + 6, 2.6, h - 6);
    }
  };
  // one garden flower on its stem, at its root. v 0..5: tulip, daisy, poppy, bluebell, sunflower, rose-pink daisy
  paint.flower = function(g, P, v){
    g.strokeStyle = P.T('#4FA64E'); g.lineWidth = 3; g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(3, -24, 0, -50); g.stroke();
    g.fillStyle = P.T('#5CBB57');
    g.beginPath(); g.moveTo(0, -12); g.quadraticCurveTo(-20, -24, -18, -38); g.quadraticCurveTo(-6, -28, 0, -12); g.fill();
    g.beginPath(); g.moveTo(1, -8); g.quadraticCurveTo(18, -16, 20, -30); g.quadraticCurveTo(7, -24, 1, -8); g.fill();
    const y = -52;
    if (v === 0){                                                                                 // a tulip
      const c = '#FF6F7D';
      g.fillStyle = P.T(shade(c, 0.84)); g.beginPath(); g.ellipse(0, y - 4, 11, 14, 0, 0, TAU); g.fill();
      g.fillStyle = P.T(c);
      g.beginPath(); g.moveTo(-11, y - 2); g.quadraticCurveTo(-13, y - 20, -7, y - 22); g.quadraticCurveTo(-1, y - 12, 0, y + 9); g.quadraticCurveTo(-10, y + 8, -11, y - 2); g.fill();
      g.beginPath(); g.moveTo(11, y - 2); g.quadraticCurveTo(13, y - 20, 7, y - 22); g.quadraticCurveTo(1, y - 12, 0, y + 9); g.quadraticCurveTo(10, y + 8, 11, y - 2); g.fill();
    } else if (v === 3){                                                                          // bluebells
      g.fillStyle = P.T('#7A9BFF');
      for (const [bx, byy] of [[-7, 4], [6, -4], [-3, -14]]){ g.beginPath(); g.moveTo(bx - 5, y + byy + 6); g.quadraticCurveTo(bx - 6, y + byy - 6, bx, y + byy - 7); g.quadraticCurveTo(bx + 6, y + byy - 6, bx + 5, y + byy + 6); g.closePath(); g.fill(); }
    } else {
      const petals = v === 4 ? 12 : v === 2 ? 5 : 9, col = ['', '#FFFFFF', '#FF5A4E', '', '#FFC928', '#FF9AC6'][v], core = v === 4 ? '#8A5A2A' : v === 2 ? '#3A2A2A' : '#FFD23F';
      const pr = v === 2 ? 9 : v === 4 ? 7 : 6.4, d = v === 2 ? 7 : v === 4 ? 12 : 9;
      g.fillStyle = P.T(col);
      for (let i = 0; i < petals; i++){ const a = i / petals * TAU; g.beginPath(); g.ellipse(Math.cos(a) * d, y - 4 + Math.sin(a) * d, pr, pr * (v === 2 ? 0.9 : 0.5), a, 0, TAU); g.fill(); }
      g.fillStyle = P.T(core); g.beginPath(); g.arc(0, y - 4, v === 4 ? 8 : 5, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(-1.6, y - 5.6, 1.8, 0, TAU); g.fill();
    }
  };
  // a string of little flags from (x0, y0) to (x1, y1), sagging; sway = the wind
  paint.bunting = function(g, P, x0, y0, x1, y1, sag, t, seed, lights){
    const n = Math.max(4, Math.round(Math.hypot(x1 - x0, y1 - y0) / 30));
    const pt = u => [lerp(x0, x1, u), lerp(y0, y1, u) + sag * 4 * u * (1 - u)];
    g.strokeStyle = P.T('#F6EBD0'); g.lineWidth = 1.6;
    g.beginPath(); for (let i = 0; i <= 14; i++){ const p = pt(i / 14); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke();
    for (let i = 0; i < n; i++){
      const u = (i + 0.5) / n, p = pt(u), sw = Math.sin(t * 2.2 + i * 0.9 + seed) * 2.6;
      g.fillStyle = P.T(RAINBOW[(i + seed) % RAINBOW.length]);
      g.beginPath(); g.moveTo(p[0] - 8.5, p[1]); g.lineTo(p[0] + 8.5, p[1]); g.lineTo(p[0] + sw, p[1] + 19); g.closePath(); g.fill();
      if (lights > 0.05){
        const q = pt((i + 1) / n), tw = 0.6 + 0.4 * Math.sin(t * 3 + i * 2.1 + seed);
        g.fillStyle = 'rgba(255,236,170,' + (lights * tw).toFixed(3) + ')'; g.beginPath(); g.arc(q[0], q[1] + 2.5, 3.2, 0, TAU); g.fill();
        g.fillStyle = 'rgba(255,214,120,' + (lights * tw * 0.28).toFixed(3) + ')'; g.beginPath(); g.arc(q[0], q[1] + 2.5, 9, 0, TAU); g.fill();
      }
    }
  };

  window.PetParkKit = { GEO, paint, slidePt, rampPt, seatPos, RAINBOW, rr, paw, bone };
})();
