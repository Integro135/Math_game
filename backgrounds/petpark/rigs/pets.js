/* ── pets.js — the CATS and the DACHSHUNDS of the PET PARK (2026-12) ─────────
   Two rigs in the savanna rigs' house style (soft rounded shapes, NO outlines,
   gentle top-to-bottom gradients, a light belly, a warm rim light on the top
   edge, TRUE PROFILE with exactly ONE big glossy eye, a soft blush). Depends
   only on ../savanna_rigs/kit.js (window.SavKit), which must be loaded first.

   Unit space: feet on y = 0, facing +x. The caller anchors with L.x / L.y,
   scales with L.s, mirrors with L.dir; L.lit = [r, g, b] is the hour's light;
   L.ph a per-individual phase; t = seconds.

     window.PetCatRig / window.PetDogRig =
       { draw(ctx, L, t), HEIGHT, WIDTH (half-width), STRIDE, RUN_STRIDE, COATS,
         KID (the scale of a kitten / puppy), mouth(L) → [x, y] in unit space }

   L — everything is optional but x, y, s:
     coat    one of COATS   cats: tabby ginger tuxedo white calico grey siamese
                            dogs: red blacktan cream dapple choco
     kid     true = a kitten / a puppy (smaller, a bigger head)
     collar  a colour — a collar with a little gold tag
     wt      walk phase in radians (advance it with the distance covered:
             wt += TAU * dx / (Rig.STRIDE * L.s); RUN_STRIDE when L.run)
     go      0..1 how much it is walking          run   true = the gallop
     sit     0..1 sits down                       lie   0..1 lies down (a loaf)
     bow     0..1 the play-bow / the long stretch dig   0..1 digging, paws flying
     air     0..1 legs stretched fore and aft (a leap)
     groom   0..1 (cats) licks a raised paw       bat   0..1 one swipe of a paw
     sleep   0..1 eyes shut                       happy 0..1 eyes smiling (^)
     talk    0..1 mouth open (a meow, a woof)     pant  0..1 (dogs) tongue out
     wag     0..1 the tail wags / the cat's tail tip twitches
     wind    0..1 ears and tail streaming back (a slide, a swing)
     look    −1..1 the head tips down / up        tailUp 0..1 how high the tail is carried
     carry   'ball' | 'bone' | 'stick' — something in the mouth (carryCol = its colour)
     rot     the whole figure turned about its feet (radians, in its own frame)
     spin    the whole figure turned about its middle (a roll, a flip)

   THE BODY is placed by two heights — the hips' and the shoulders' — and the
   torso pitches to join them: sitting lowers the hips, the bow lowers the
   chest, lying lowers both. The legs are three bones placed by IK (kit.leg)
   on feet that stay planted. */
(function(){
  const { TAU, psr, clamp01, lerp, smooth, lg, rg, alpha, palette, blob, bez, bezT, taper, step, leg,
          eye, blink, rim, scallop } = window.SavKit;
  const PI = Math.PI;
  const sm = v => v ? smooth(clamp01(v)) : 0;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  // a leaf-shaped blade along a cubic Bezier (the dachshund's ear)
  function leaf(g, P, w0, wm, fill){
    const n = 12;
    g.beginPath();
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i <= n; i++){
      const u = Math.sin((pass ? 1 - i / n : i / n) * PI / 2), p = bez(P, u), d = bezT(P, u), l = Math.hypot(d[0], d[1]) || 1;
      const w = (w0 * (1 - u) * (1 - u) + wm * Math.pow(Math.sin(PI * Math.pow(u, 0.8)), 0.6)) / 2 * (pass ? -1 : 1);
      const x = p[0] + d[1] / l * w, y = p[1] - d[0] / l * w;
      if (!pass && !i) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.closePath(); g.fillStyle = fill; g.fill();
  }

  /* ═══════════════════════════ COATS ═══════════════════════════════════════ */
  const FACE = { eyeW: '#FFFDF6', pupil: '#1A1210', line: '#3A2A2E', mouth: '#7A2E3A', tongue: '#F58A9C', tag: '#FFD257', tagD: '#E0A52E' };
  const mk = o => Object.assign({}, FACE, o);
  const CATS = {
    tabby:   mk({ coatL: '#CDBB9C', coat: '#AC977A', coatD: '#877358', belly: '#F4EAD6', far: '#7C6A52', muzzle: '#FBF4E6', earIn: '#F2B0A8',
                  nose: '#E8848C', iris: '#7CC45E', stripe: '#5C4A38', sock: '#F7EFDF', tip: '#5C4A38', whisk: '#FFFFFF', ear: '#AC977A', marks: 'stripes' }),
    ginger:  mk({ coatL: '#FFC680', coat: '#F6A44E', coatD: '#DA8230', belly: '#FFF1DC', far: '#C8762A', muzzle: '#FFF6E8', earIn: '#FFB5A8',
                  nose: '#F08A8A', iris: '#9CC23E', stripe: '#D2782A', sock: '#FFF6E8', tip: '#FFF6E8', whisk: '#FFFFFF', ear: '#F6A44E', marks: 'stripes' }),
    tuxedo:  mk({ coatL: '#5E5A6E', coat: '#403C50', coatD: '#2A2638', belly: '#FFFFFF', far: '#262234', muzzle: '#FFFFFF', earIn: '#D9909C',
                  nose: '#F29AA6', iris: '#F2C230', stripe: '#2A2638', sock: '#FFFFFF', tip: '#FFFFFF', whisk: '#FFFFFF', ear: '#403C50', marks: 'bib' }),
    white:   mk({ coatL: '#FFFFFF', coat: '#FAF7F2', coatD: '#DCD5E4', belly: '#FFFFFF', far: '#CDC6DA', muzzle: '#FFFFFF', earIn: '#FFB8C8',
                  nose: '#F58FA6', iris: '#5FB4F0', stripe: '#DCD5E4', sock: '#FFFFFF', tip: '#FFFFFF', whisk: '#BDB4C8', ear: '#FAF7F2', marks: '' }),
    calico:  mk({ coatL: '#FFFFFF', coat: '#FBF6EE', coatD: '#E2D8CE', belly: '#FFFFFF', far: '#D2C6BC', muzzle: '#FFFFFF', earIn: '#FFB8C0',
                  nose: '#F08A9A', iris: '#7CC45E', stripe: '#4A3F42', sock: '#FFFFFF', tip: '#4A3F42', whisk: '#C8BEC4', ear: '#F09A3E', earFar: '#4A3F42',
                  p1: '#F29C40', p2: '#4A3F42', marks: 'patches' }),
    grey:    mk({ coatL: '#BCC3D6', coat: '#9AA2B8', coatD: '#7A829C', belly: '#D8DCE8', far: '#6E7692', muzzle: '#E0E3EC', earIn: '#E8A8B4',
                  nose: '#8E7E96', iris: '#58CC8A', stripe: '#7A829C', sock: '#9AA2B8', tip: '#9AA2B8', whisk: '#FFFFFF', ear: '#9AA2B8', marks: '' }),
    siamese: mk({ coatL: '#FFF7E8', coat: '#F7E8CE', coatD: '#DEC8A6', belly: '#FFFBF2', far: '#5E4438', muzzle: '#8A6654', earIn: '#B88474',
                  nose: '#4E3830', iris: '#4FA8F0', stripe: '#6B4C3E', sock: '#5C4236', tip: '#5C4236', whisk: '#FFFFFF', ear: '#6B4C3E', earFar: '#5A3E32',
                  mask: '#6B4C3E', marks: 'points' }),
  };
  const DOGS = {
    red:      mk({ coatL: '#DC8E52', coat: '#BC6830', coatD: '#964A1E', belly: '#E4A468', far: '#86421C', ear: '#A05224', earD: '#7C3C16',
                   muzzle: '#CC7E44', nose: '#2A1C18', iris: '#4A2A16', sock: '#BC6830', marks: '' }),
    blacktan: mk({ coatL: '#534B58', coat: '#37333E', coatD: '#24202A', belly: '#CC8E4E', far: '#1E1A24', ear: '#2C2832', earD: '#1A1620',
                   muzzle: '#D29252', tan: '#D29252', nose: '#15101A', iris: '#3A2414', sock: '#CC8E4E', marks: 'tan' }),
    cream:    mk({ coatL: '#FCEAC6', coat: '#F1D6A0', coatD: '#DAB678', belly: '#FFF5DE', far: '#CAA66A', ear: '#E2BE84', earD: '#C8A266',
                   muzzle: '#F7E2B4', nose: '#5A3A2E', iris: '#5A3820', sock: '#F7E2B4', marks: '' }),
    dapple:   mk({ coatL: '#C4C6D2', coat: '#9EA0B0', coatD: '#7C7E90', belly: '#DAAA72', far: '#6C6E80', ear: '#5C5A68', earD: '#464450',
                   muzzle: '#DAAA72', tan: '#DAAA72', nose: '#1E1A22', iris: '#4A78AE', sock: '#DAAA72', patch: '#4C4A56', marks: 'dapple' }),
    choco:    mk({ coatL: '#9E6E52', coat: '#7C5038', coatD: '#5E3A28', belly: '#CA9C6C', far: '#543424', ear: '#623E2A', earD: '#4C2E1E',
                   muzzle: '#CA9C6C', tan: '#CA9C6C', nose: '#3A2418', iris: '#7A5A22', sock: '#CA9C6C', marks: 'tan' }),
  };
  const COATKEYS = ['coatL', 'coat', 'coatD', 'far'];
  // the pattern tag is not a colour — keep it out of the palettes (kit.palette tints every key)
  const MARKS = {};
  for (const set of [CATS, DOGS]) for (const k in set){ MARKS[k] = set[k].marks || ''; delete set[k].marks; }

  /* ═══════════════════════════ THE TWO BODIES ═════════════════════════════ */
  const CAT = {
    dog: false, coats: CATS, first: 'tabby', k: 1, kidK: 0.64, kidHead: 1.24,
    body: [[27, -41], [25, -53], [11, -57], [-8, -55], [-24, -54], [-34, -46], [-34, -34], [-26, -27], [-6, -25], [12, -26], [24, -31]],
    top: -57, cy: -41, sh: [16, -35], hp: [-22, -37], frest: 18, hrest: -27, farDx: 5,
    fl: [10, 13, 11], hl: [13.5, 13.5, 12], fw: [13, 8.6, 6.4, 6.6], hw: [17, 9.6, 6.6, 6.6],
    ffold: 0.05, hfold: -0.28, paw: 0.82,
    head: [34, -59], tail: [-32, -47],
    sitDrop: 25, lieH: 24.5, lieS: 22.5, bowDrop: 19, bowRise: 3, sitHx: 17, sitFx: 12, lieHx: 16, lieFx: 15, bowFx: 13,
    sitHead: [9, 5], airF: [22, 15], airH: [-25, 15], haunch: [14.5, 11.5],
    walk: { stride: 44, duty: 0.64, lift: 6.5, off: [0, 0.25, 0.5, 0.75], bob: 1.2, over: 0, fsw: 0.95, hsw: 0.75 },
    run:  { stride: 96, duty: 0.34, lift: 11, off: [0, 0.5, 0.1, 0.42], bob: 0, over: 8, fsw: 1.3, hsw: 1.0, gallop: true },
  };
  const DOG = {
    dog: true, coats: DOGS, first: 'red', k: 1, kidK: 0.66, kidHead: 1.2,
    body: [[42, -33], [39, -45], [20, -49], [-12, -47], [-40, -46], [-53, -40], [-55, -30], [-47, -22], [-22, -18.5], [6, -17], [28, -17], [40, -23]],
    top: -49, cy: -33, sh: [29, -27], hp: [-42, -29], frest: 30, hrest: -46, farDx: 5,
    fl: [8.5, 9.5, 8], hl: [10.5, 9.5, 9], fw: [12.5, 8.6, 6.6, 7], hw: [15, 9, 6.6, 6.8],
    ffold: 0.04, hfold: -0.25, paw: 0.86,
    head: [54, -58], tail: [-53, -40], neck: [[30, -38], [39, -45]], nw: [23, 16],
    sitDrop: 15, lieH: 15, lieS: 13, bowDrop: 13, bowRise: 2, sitHx: 15, sitFx: 3, lieHx: 13, lieFx: 13, bowFx: 11,
    sitHead: [0, 0], airF: [17, 11], airH: [-19, 11], haunch: [12.5, 9.5],
    walk: { stride: 34, duty: 0.62, lift: 5, off: [0, 0.25, 0.5, 0.75], bob: 0.9, over: 0, fsw: 0.9, hsw: 0.7 },
    run:  { stride: 74, duty: 0.36, lift: 8, off: [0, 0.5, 0.12, 0.4], bob: 0, over: 6, fsw: 1.2, hsw: 1.0, gallop: true },
  };

  // closed eyes: a smile (^) or a sleeping lid (‿)
  function shutEye(g, x, y, r, smile, col, w){
    g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath();
    if (smile) g.arc(x, y + r * 0.55, r, PI * 1.17, PI * 1.83); else g.arc(x, y - r * 0.55, r, PI * 0.17, PI * 0.83);
    g.stroke();
  }
  // something carried in the mouth, in head space
  function carried(g, kind, col, x, y){
    if (kind === 'ball'){
      g.fillStyle = rg(g, x - 1.6, y - 1.8, 0.5, 6.4, [[0, '#FFFFFF'], [0.25, col || '#FF6B6B'], [1, col || '#E04848']]);
      g.beginPath(); g.arc(x, y, 5.6, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1; g.beginPath(); g.arc(x - 4.5, y, 5.6, -0.7, 0.7); g.stroke();
    } else if (kind === 'bone'){
      g.save(); g.translate(x, y); g.rotate(-0.12); g.fillStyle = '#FFF8EA';
      g.beginPath(); g.rect(-9, -2, 18, 4);
      for (const sx of [-1, 1]) for (const sy of [-1, 1]){ g.moveTo(sx * 9 + 3, sy * 2.4); g.arc(sx * 9, sy * 2.4, 3, 0, TAU); }
      g.fill(); g.restore();
    } else if (kind === 'stick'){
      g.strokeStyle = '#8A5A34'; g.lineWidth = 3.2; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x - 13, y + 1); g.lineTo(x + 12, y - 1.5); g.stroke();
      g.lineWidth = 2; g.beginPath(); g.moveTo(x + 5, y - 1); g.lineTo(x + 9, y - 5); g.stroke();
    }
  }

  /* ═══════════════════════════ THE CAT'S HEAD ═════════════════════════════
     head space: skull centre (0, 0), the nose toward +x */
  const CSKULL = [[-16.5, 1], [-15.5, -8.5], [-8, -15.5], [2.5, -16.5], [11, -13], [16.5, -6.5], [19, 0.5], [17, 7], [10.5, 11.5], [0, 12.8], [-10, 10.8], [-16.5, 7]];
  function catEar(g, x, y, a, col, inner, k){
    g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k);
    g.fillStyle = col;
    g.beginPath(); g.moveTo(-8, 3); g.quadraticCurveTo(-7.4, -9, -1.6, -18); g.quadraticCurveTo(-0.2, -19.4, 1, -17.8); g.quadraticCurveTo(6.4, -8, 8, 3); g.closePath(); g.fill();
    if (inner){
      g.fillStyle = inner;
      g.beginPath(); g.moveTo(-3.8, 1.5); g.quadraticCurveTo(-3.8, -7, -0.6, -13.4); g.quadraticCurveTo(3.6, -6, 4.8, 1.5); g.closePath(); g.fill();
    }
    g.restore();
  }
  function catHead(g, C, L, t, o){
    const ph = L.ph || 0;
    const flick = Math.pow(Math.max(0, Math.sin(t * 0.83 + ph * 3.1)), 40);
    const eb = o.earBack;
    if (L.collar){                                          // the collar hugs the back of the jaw
      g.strokeStyle = L.collar; g.lineWidth = 4.2; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-11.5, 9.5); g.quadraticCurveTo(-3, 15.5, 6, 13.2); g.stroke();
      g.fillStyle = C.tagD; g.beginPath(); g.arc(-0.8, 16.6, 3.1, 0, TAU); g.fill();
      g.fillStyle = C.tag;  g.beginPath(); g.arc(-1.2, 16.2, 2.4, 0, TAU); g.fill();
    }
    catEar(g, 4.5, -12.5, 0.24 - eb * 0.7 + flick * 0.1, C.earFar || C.far, null, 0.92);                // the far ear, peeking behind
    const skull = () => blob(g, CSKULL, 5.5);
    g.fillStyle = lg(g, 0, -17, 0, 13, [[0, C.coatL], [0.55, C.coat], [1, C.coatD]]);
    skull(); g.fill();
    g.save(); skull(); g.clip();
    if (C.marks === 'patches'){
      g.fillStyle = C.p1; g.beginPath(); g.ellipse(-9, -11, 11, 9, 0.3, 0, TAU); g.fill();
      g.fillStyle = C.p2; g.beginPath(); g.ellipse(8, -15, 8, 5.5, 0.2, 0, TAU); g.fill();
    } else if (C.marks === 'points'){
      g.fillStyle = rg(g, 12, 3, 2, 17, [[0, C.mask], [0.55, alpha(C.mask, 0.85)], [1, alpha(C.mask, 0)]]);
      g.fillRect(-8, -16, 30, 32);
    } else if (C.marks === 'stripes'){
      g.strokeStyle = alpha(C.stripe, 0.8); g.lineWidth = 1.7; g.lineCap = 'round';
      g.beginPath();
      g.moveTo(-2, -16.5); g.lineTo(-0.5, -10.5); g.moveTo(2.6, -16.5); g.lineTo(3.2, -11); g.moveTo(7, -15.5); g.lineTo(6.4, -10.6);
      g.moveTo(-16, -3); g.quadraticCurveTo(-11, -2.2, -6.5, -3.4); g.moveTo(-16.5, 2.6); g.quadraticCurveTo(-11, 3.2, -6.5, 1.4);
      g.stroke();
    }
    g.fillStyle = C.muzzle;                                 // the soft muzzle and chin
    g.beginPath(); g.ellipse(13.5, 6, 8, 6.4, -0.1, 0, TAU); g.fill();
    if (C.marks === 'bib'){ g.beginPath(); g.moveTo(9.5, 2); g.quadraticCurveTo(12, -8, 12.5, -17); g.lineTo(16, -17); g.quadraticCurveTo(17, -6, 18.5, 2); g.closePath(); g.fill(); }
    g.fillStyle = C.blush;
    g.beginPath(); g.ellipse(2.6, 6.6, 4.2, 2.7, 0, 0, TAU); g.fill();
    g.restore();
    rim(g, skull, -7, C.rim, 1.3);
    // the mouth: a little smile, or open for a meow (a real gap, pink inside)
    const tk = o.talk;
    if (tk > 0.05){
      g.fillStyle = C.mouth; g.beginPath(); g.ellipse(14.6, 7.6 + tk * 1.2, 2.6 + tk * 1.2, 1.2 + tk * 3, -0.2, 0, TAU); g.fill();
      g.fillStyle = C.tongue; g.beginPath(); g.ellipse(14.4, 8.8 + tk * 2.2, 1.9 + tk * 0.6, 0.8 + tk * 1.2, -0.2, 0, TAU); g.fill();
    }
    g.strokeStyle = alpha(C.line, 0.62); g.lineWidth = 0.95; g.lineCap = 'round';
    g.beginPath(); g.moveTo(18.6, 3); g.quadraticCurveTo(18.4, 5.2, 16.6, 6.2);
    if (tk < 0.3) g.quadraticCurveTo(13.5, 8.6, 10.6, 6.4);
    g.stroke();
    if (o.lick > 0.05){                                     // the tongue, out for a wash
      g.fillStyle = C.tongue; g.beginPath(); g.ellipse(17.4 + o.lick, 7.6 + o.lick * 1.6, 1.9, 2.6 + o.lick, -0.5, 0, TAU); g.fill();
    }
    g.fillStyle = C.nose;                                   // the little triangle of a nose
    g.beginPath(); g.moveTo(16.8, -0.6); g.quadraticCurveTo(19, -1.5, 20.6, -0.1); g.quadraticCurveTo(20.2, 2.8, 18.6, 3.1); g.quadraticCurveTo(17, 2.4, 16.8, -0.6); g.fill();
    // whiskers: three fanning forward past the nose, two swept back over the cheek
    const wv = Math.sin(t * 7 + ph * 3) * 0.5 * (0.4 + 0.6 * Math.sin(t * 0.7 + ph));
    g.strokeStyle = alpha(C.whisk, 0.9); g.lineWidth = 0.6;
    g.beginPath();
    g.moveTo(14.5, 4.8); g.quadraticCurveTo(21, 2.6, 28.5, 1.6 + wv);
    g.moveTo(14.5, 6.2); g.quadraticCurveTo(21.5, 6.4, 29, 7.2 + wv);
    g.moveTo(14, 7.6);   g.quadraticCurveTo(20.5, 9.8, 26.5, 12.4 + wv);
    g.moveTo(12, 5.4);   g.quadraticCurveTo(5, 7.4, -1.5, 11.6 - wv);
    g.moveTo(11.6, 7);   g.quadraticCurveTo(6, 10.4, 1.5, 15 - wv);
    g.stroke();
    // ONE eye — wide and glossy; a smile when she is happy; a lid when she sleeps
    if (o.sleep > 0.5) shutEye(g, 7, -2.2, 4.6, false, C.line, 1.5);
    else if (o.happy > 0.5) shutEye(g, 7, -2.6, 4.6, true, C.line, 1.6);
    else {
      const eyeH = Math.max(0.08, 1 - blink(t, ph)) * (1 - 0.5 * o.sleep) * (1 + 0.08 * o.wide);
      eye(g, 7, -2.6, 5, 5.8, eyeH, Math.sin(t * 0.33 + ph) * 0.4 + 0.3, C, { iris: 0.88, lid: 1.15 });
    }
    catEar(g, -6.5, -11, -0.36 - eb - flick * 0.3, C.ear || C.coat, C.earIn, 1);                          // the near ear
    if (L.carry) carried(g, L.carry, L.carryCol, 19.5, 8);
  }

  /* ═══════════════════════════ THE DACHSHUND'S HEAD ═══════════════════════ */
  const DSKULL = [[-13, 2], [-12.5, -7], [-6, -13], [4, -13.5], [11.5, -9.5], [19, -5.6], [28, -4.3], [33.5, -2.4], [35, 1.8], [32.5, 5.8], [24, 7.6], [12, 8.2], [1, 9.6], [-8, 8.5]];
  const DJAW = [[1, 6.4], [12, 7.2], [23, 6.6], [29.5, 7.2], [30.5, 9.4], [25, 11.2], [12, 12], [2, 11]];
  const DEAR = [[0, 0], [-7, 3], [-8, 16], [-3, 27]];
  function dogHead(g, C, L, t, o){
    const ph = L.ph || 0, HX = 2, HY = 7;
    const jaw = 0.46 * Math.max(o.talk, o.pant * (0.62 + 0.14 * Math.sin(t * 9 + ph)));
    if (L.collar){
      g.strokeStyle = L.collar; g.lineWidth = 4.6; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-13.5, 5); g.quadraticCurveTo(-8, 12, -1.5, 14.5); g.stroke();
      g.fillStyle = C.tagD; g.beginPath(); g.arc(-5.6, 16.4, 3.1, 0, TAU); g.fill();
      g.fillStyle = C.tag;  g.beginPath(); g.arc(-6, 16, 2.4, 0, TAU); g.fill();
    }
    g.save(); g.translate(1, -9); g.rotate(o.ear * 0.8 - 0.25);                                          // the far ear, a sliver behind
    leaf(g, DEAR, 7, 12, C.earD); g.restore();
    if (jaw > 0.03){                                        // the throat: the only dark part of an open mouth
      g.fillStyle = C.mouth;
      g.beginPath(); g.moveTo(HX - 1, HY - 1); g.lineTo(13, 7.2); g.lineTo(HX + 11 * Math.cos(jaw), HY + 1.5 + 11 * Math.sin(jaw)); g.closePath(); g.fill();
    }
    g.save(); g.translate(HX, HY); g.rotate(jaw); g.translate(-HX, -HY);                                // the lower jaw on its hinge
    g.fillStyle = lg(g, 0, 6, 0, 12.4, [[0, C.tan || C.coatL], [1, C.tan || C.coat]]);
    blob(g, DJAW, 5); g.fill();
    if (o.pant > 0.08 || o.talk > 0.25){                    // the tongue lolls out over it
      const tl = 5 + 6 * o.pant + Math.sin(t * 9 + ph) * 1.2 * o.pant;
      g.fillStyle = C.tongue;
      g.beginPath(); g.moveTo(17, 6.6); g.lineTo(26, 6.4); g.quadraticCurveTo(27.5, 7 + tl, 23, 7.4 + tl); g.quadraticCurveTo(18.4, 7 + tl, 17, 6.6); g.fill();
      g.strokeStyle = 'rgba(190,70,90,.5)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(22, 7.4); g.lineTo(22.6, 6.4 + tl * 0.8); g.stroke();
    }
    g.restore();
    const skull = () => blob(g, DSKULL, 5.5);
    g.fillStyle = lg(g, 0, -13.5, 0, 9.6, [[0, C.coatL], [0.55, C.coat], [1, C.coatD]]);
    skull(); g.fill();
    g.save(); skull(); g.clip();
    if (C.tan){                                             // tan along the lip and under the eye
      g.fillStyle = C.tan;
      g.beginPath(); g.ellipse(24, 6.8, 15, 5.4, -0.04, 0, TAU); g.fill();
      g.beginPath(); g.ellipse(7, 8.6, 8, 4.4, 0.2, 0, TAU); g.fill();
    } else {
      g.fillStyle = alpha(C.muzzle, 0.75);
      g.beginPath(); g.ellipse(25, 5.6, 13, 5, -0.04, 0, TAU); g.fill();
    }
    if (C.marks === 'dapple'){
      g.fillStyle = C.patch;
      g.beginPath(); g.ellipse(-4, -9, 6, 4.4, 0.4, 0, TAU); g.fill();
      g.beginPath(); g.ellipse(15, -6.4, 3.6, 2, 0.2, 0, TAU); g.fill();
    }
    g.fillStyle = C.blush;
    g.beginPath(); g.ellipse(4, 4.4, 4, 2.5, 0, 0, TAU); g.fill();
    g.restore();
    rim(g, skull, -6, C.rim, 1.3);
    g.fillStyle = C.nose;                                   // the big wet nose
    g.beginPath(); g.ellipse(34.2, 0.2, 3.5, 3.1, 0.25, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(33.4, -1.1, 1.3, 0.8, -0.3, 0, TAU); g.fill();
    g.strokeStyle = alpha(C.line, 0.55); g.lineWidth = 0.95; g.lineCap = 'round';                       // the lip: a smile
    g.beginPath(); g.moveTo(33.4, 3.6); g.quadraticCurveTo(28.6, 7.6, 19, 7.2);
    if (jaw < 0.12) g.quadraticCurveTo(12, 7.4, 8.4, 4.8);
    g.stroke();
    if (C.tan){ g.fillStyle = C.tan; g.beginPath(); g.ellipse(10.6, -9.8, 2.1, 1.7, 0.3, 0, TAU); g.fill(); }     // the eyebrow dot
    if (o.sleep > 0.5) shutEye(g, 9.5, -4, 3.6, false, C.line, 1.4);
    else if (o.happy > 0.5) shutEye(g, 9.5, -4.4, 3.6, true, C.line, 1.5);
    else {
      const eyeH = Math.max(0.08, 1 - blink(t, ph)) * (1 - 0.5 * o.sleep) * (1 + 0.08 * o.wide);
      eye(g, 9.5, -4.4, 3.9, 4.5, eyeH, Math.sin(t * 0.3 + ph) * 0.4 + 0.3, C, { iris: 0.9, lid: 1.05 });
    }
    // the long velvet ear, hanging by the cheek: it swings with every step and flies on the slide
    g.save(); g.translate(-5, -8.5); g.rotate(o.ear);
    leaf(g, DEAR, 8.5, 16.5, lg(g, 0, 0, 0, 27, [[0, C.ear], [1, C.earD]]));
    g.restore();
    if (L.carry) carried(g, L.carry, L.carryCol, 31, 7.2);
  }

  /* ═══════════════════════════ THE WHOLE ANIMAL ═══════════════════════════ */
  const TP = [[0, 0], [0, 0], [0, 0], [0, 0]], NP = [[0, 0], [0, 0], [0, 0], [0, 0]];
  function drawPet(ctx, L, t, SP){
    const C = palette(SP.coats[L.coat] || SP.coats[SP.first], COATKEYS, L.tint, L.lit);
    C.marks = MARKS[SP.coats[L.coat] ? L.coat : SP.first];
    const ph = L.ph || 0, go = L.go != null ? L.go : (L.moving ? 1 : 0);
    const G = L.run ? SP.run : SP.walk, cyc = (L.wt || 0) / TAU;
    const S = sm(L.sit), Ly = sm(L.lie), B = sm(L.bow), A = sm(L.air), Dg = sm(L.dig), Gr = SP.dog ? 0 : sm(L.groom);
    const sleep = clamp01(L.sleep || 0), talk = clamp01(L.talk || 0), pant = clamp01(L.pant || 0), wag = clamp01(L.wag || 0);
    const wind = clamp01(L.wind || 0), happy = clamp01(L.happy || 0), look = L.look || 0;
    const bat = L.bat ? Math.sin(clamp01(L.bat) * PI) : 0;
    const kid = !!L.kid, K = SP.k * (kid ? SP.kidK : 1);

    // ── the two heights, and the pitch that joins them
    let bobH = 0, bobS = 0, rock = 0;
    if (G.gallop){ const b = go * -3.4 * Math.cos(2 * TAU * (cyc - 0.36)); bobH = bobS = b; rock = go * 0.085 * Math.sin(TAU * (cyc - 0.45)); }
    else { bobH = go * G.bob * Math.sin(2 * TAU * cyc + 0.6); bobS = go * G.bob * Math.sin(2 * TAU * cyc + 2.2); }
    const breathe = Math.sin(t * (sleep > 0.5 ? 1.1 : 1.7) + ph);
    const dH = S * SP.sitDrop + Ly * SP.lieH - B * SP.bowRise - Dg * SP.bowRise * 0.5 + bobH;
    const dS = Ly * SP.lieS + B * SP.bowDrop + Dg * SP.bowDrop * 0.62 + bobS;
    const len = SP.sh[0] - SP.hp[0], hy = SP.hp[1] + dH;
    const pitch = Math.asin(clamp((dS - dH) / len, -0.92, 0.92)) + rock;
    const cp = Math.cos(pitch), sp = Math.sin(pitch), HX0 = SP.hp[0], HY0 = SP.hp[1];
    const bx = (px, py) => HX0 + (px - HX0) * cp - (py - HY0) * sp;
    const by = (px, py) => hy + (px - HX0) * sp + (py - HY0) * cp;

    ctx.save();
    ctx.translate(L.x, L.y);
    ctx.scale(L.s * (L.dir || 1) * K, L.s * K);
    if (L.rot) ctx.rotate(L.rot);
    if (L.spin){ ctx.translate(0, SP.cy); ctx.rotate(L.spin); ctx.translate(0, -SP.cy); }
    ctx.lineCap = 'round';
    const coatG = lg(ctx, 0, SP.top, 0, 0, [[0, C.coatL], [0.42, C.coat], [1, C.coatD]]);
    const legG = C.marks === 'points' ? lg(ctx, 0, SP.top, 0, 0, [[0, C.coat], [0.5, C.coat], [0.74, C.sock], [1, C.sock]]) : coatG;
    const squat = Math.max(S, Ly);

    let hipKnee = null;                                      // the near hind leg's thigh, for the round haunch
    function oneLeg(i){
      const hind = !(i & 1), far = i > 1;
      const st = step(cyc + G.off[i], G.duty);
      const reach = (st.x * G.stride + (st.sw ? -G.over * Math.sin(TAU * st.sw) : 0)) * go;
      let lift = st.lift * G.lift * go * (hind ? 0.85 : 1);
      const swing = st.sw ? Math.sin(PI * st.sw) * go : 0;
      const root = hind ? SP.hp : SP.sh, ln = hind ? SP.hl : SP.fl, ws = hind ? SP.hw : SP.fw;
      const rx0 = root[0] + (far ? SP.farDx : 0);
      let rx = bx(rx0, root[1]) + (hind ? reach * 0.15 : reach * 0.3), ry = by(rx0, root[1]);
      let fx = (hind ? SP.hrest : SP.frest) + (far ? SP.farDx : 0) + reach;
      let fold = (hind ? SP.hfold : SP.ffold) - reach / 62 + swing * (hind ? G.hsw : G.fsw);
      let l1 = ln[0], l2 = ln[1];
      if (hind){
        fx += S * SP.sitHx + Ly * SP.lieHx;
        fold = lerp(fold, -PI / 2, squat);                   // the hock down, the long foot flat on the ground
      } else {
        fx += -S * SP.sitFx + Ly * SP.lieFx + B * SP.bowFx;
        fold = lerp(fold, -PI / 2, Math.max(Ly, B * 0.9));   // paws stretched out in front
        if (Dg){ const a = t * 17 + (far ? PI : 0); fx += Dg * (SP.bowFx * 0.5 + 7 * Math.sin(a)); lift += Dg * Math.max(0, Math.cos(a)) * 6; fold -= Dg * 0.5; }
      }
      let fy = -lift - ws[3] / 2;
      if (!hind && !far && (Gr || bat)){                     // one paw raised: to the mouth for a wash, or a swipe at a toy
        const hx = headX + 10 * hs, hyy = headY + 13 * hs;
        if (Gr){ fx = lerp(fx, hx, Gr); fy = lerp(fy, hyy + Math.sin(t * 7 + ph) * 1.5, Gr); fold = lerp(fold, -0.9, Gr); }
        if (bat){ fx = lerp(fx, rx + 21, bat); fy = lerp(fy, ry - 4 - 9 * Math.sin(clamp01(L.bat) * TAU), bat); fold = lerp(fold, -1.1, bat); }
        const d = Math.hypot(fx - rx, fy - ry); if (d > l1 + l2 + ln[2] - 2){ const k = (d - ln[2] + 1) / (l1 + l2); l1 *= k; l2 *= k; }
      }
      if (A){                                                // in the air: reach out fore and aft, toes pointed
        const T = hind ? SP.airH : SP.airF;
        fx = lerp(fx, rx + T[0], A); fy = lerp(fy, ry + T[1], A); fold = lerp(fold, hind ? 1.0 : -0.85, A);
      }
      const ch = leg(ctx, rx, ry, fx, fy, l1, l2, ln[2], ws, hind ? 1 : -1, fold, far ? C.far : legG);
      const k = SP.paw, px = ch[3][0], py = ch[3][1] + ws[3] / 2 - 3.5 * k, flat = fold < -1 ? 1 : 0;
      ctx.save(); ctx.translate(px, py); ctx.rotate(lift > 0.5 || A ? fold * 0.7 : 0);
      ctx.fillStyle = far ? C.far : (C.sock || C.coat);
      ctx.beginPath(); ctx.ellipse(2.4 * k - flat * 3, -0.4 * k, 6.6 * k, 4 * k, 0, 0, TAU); ctx.fill();
      if (!far){
        ctx.strokeStyle = alpha(C.line, 0.26); ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.moveTo(5 * k - flat * 3, 0.5 * k); ctx.lineTo(5.4 * k - flat * 3, 2.8 * k); ctx.moveTo(7.2 * k - flat * 3, 0.1 * k); ctx.lineTo(7.8 * k - flat * 3, 2.2 * k); ctx.stroke();
      }
      ctx.restore();
      if (hind && !far) hipKnee = [rx, ry, ch[1][0], ch[1][1]];
    }

    // ── where the head is (the legs need it for the wash)
    const hs = kid ? SP.kidHead : 1;
    let headX = bx(SP.head[0], SP.head[1]) + S * SP.sitHead[0] + sleep * Ly * 3 + Dg * 3;
    let headY = by(SP.head[0], SP.head[1]) + S * SP.sitHead[1] + sleep * Ly * (SP.dog ? 9 : 8) + Dg * 6 + Gr * 3 + breathe * 0.4;
    let headRot = pitch * 0.28 - look * 0.4 + Math.sin(t * 0.6 + ph) * 0.03 + sleep * Ly * 0.22 + Dg * 0.5 + Gr * (0.42 + Math.sin(t * 7 + ph) * 0.07)
                  - B * 0.22 - talk * 0.12 - A * 0.1 - bat * 0.12;

    // ── the tail
    function drawTail(){
      const tx = bx(SP.tail[0], SP.tail[1]), ty = by(SP.tail[0], SP.tail[1]);
      if (SP.dog){
        const u = clamp01((L.tailUp == null ? 0.55 : L.tailUp) + wag * 0.3 + B * 0.4) * (1 - squat * 0.85);
        const a = Math.sin(t * 26 + ph) * 0.62 * wag + Math.sin(t * 1.9 + ph) * 0.07 - wind * 0.2 + pitch * 0.5;
        const ca = Math.cos(a), sa = Math.sin(a);
        const P = (dx, dy) => [tx + dx * ca - dy * sa, Math.min(-2.4, ty + dx * sa + dy * ca)];
        const p1 = P(-9, -3 - 4 * u + squat * 5), p2 = P(-18, -8 - 11 * u + squat * 11), p3 = P(-25, -11 - 20 * u + squat * 16);
        TP[0][0] = tx + 3; TP[0][1] = ty + 1; TP[1][0] = p1[0]; TP[1][1] = p1[1]; TP[2][0] = p2[0]; TP[2][1] = p2[1]; TP[3][0] = p3[0]; TP[3][1] = p3[1];
        taper(ctx, TP, 5.6, 2.4, C.coat, { steps: 10 });
        return;
      }
      const up0 = L.tailUp == null ? 0.75 : L.tailUp;
      const wLow = clamp01(Math.max(wind, A, (L.run ? go : 0)));
      const wWrap = squat * (1 - wLow), wUp = (1 - wWrap) * (1 - wLow) * clamp01(up0 + B * 0.5), wMid = Math.max(0, 1 - wWrap - wLow - wUp);
      const s1 = Math.sin(t * 1.7 + ph) * 2.6, s2 = Math.sin(t * 1.7 + ph - 0.9) * 5 + wag * Math.sin(t * 9 + ph) * 5;
      const gy = -3.4;
      TP[0][0] = tx + 3; TP[0][1] = ty + 2;
      TP[1][0] = tx + wUp * -13 + wMid * -15 + wLow * -16 + wWrap * -13;
      TP[1][1] = ty + wUp * -3 + wMid * 3 + wLow * -3 + wWrap * (gy - ty) * 0.75 + s1 * 0.3;
      TP[2][0] = tx + wUp * (-18 + s1) + wMid * (-30 + s1 * 0.4) + wLow * -32 + wWrap * -10;
      TP[2][1] = ty + wUp * -30 + wMid * (12 + s1) + wLow * (-7 + s1) + wWrap * (gy - ty);
      TP[3][0] = tx + wUp * (-8 + s2) + wMid * (-43 + s2 * 0.3) + wLow * -47 + wWrap * (19 + s2 * 0.5);
      TP[3][1] = ty + wUp * (-43 - Math.abs(s2) * 0.2) + wMid * (4 - s2) + wLow * (-11 + s2 * 0.8) + wWrap * (gy - ty - 1.5 - Math.abs(s2) * 0.25);
      for (let i = 1; i < 4; i++) if (TP[i][1] > gy) TP[i][1] = gy;
      const tcol = C.marks === 'points' ? C.sock : C.coat;
      taper(ctx, TP, 7, 5, tcol, { steps: 14 });
      if (C.marks === 'stripes'){
        ctx.strokeStyle = alpha(C.stripe, 0.8); ctx.lineCap = 'butt';
        for (const u of [0.42, 0.58, 0.74]){
          const p = bez(TP, u), d = bezT(TP, u), l = Math.hypot(d[0], d[1]) || 1, w = (7 - 2 * u) / 2;
          ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(p[0] + d[1] / l * w, p[1] - d[0] / l * w); ctx.lineTo(p[0] - d[1] / l * w, p[1] + d[0] / l * w); ctx.stroke();
        }
        ctx.lineCap = 'round';
      }
      if (C.tip && C.tip !== tcol){ const p = bez(TP, 1), q = bez(TP, 0.86); ctx.strokeStyle = C.tip; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); }
    }

    oneLeg(2); oneLeg(3);                                    // far legs, behind
    const tailFront = !SP.dog && squat > 0.5 && wind < 0.5 && !A;
    if (!tailFront) drawTail();

    // ── the torso, in its own tilted frame (the light belly turns to the front when it sits up)
    ctx.save();
    ctx.translate(HX0, hy); ctx.rotate(pitch); ctx.translate(-HX0, -HY0);
    ctx.translate(0, SP.cy); ctx.scale(1, 1 + breathe * 0.014); ctx.translate(0, -SP.cy);
    const body = () => blob(ctx, SP.body, 5.5);
    ctx.fillStyle = coatG; body(); ctx.fill();
    ctx.save(); body(); ctx.clip();
    const bl = SP.dog ? -17 : -25;
    ctx.fillStyle = lg(ctx, 0, bl - 14, 0, bl + 3, [[0, alpha(C.belly, 0)], [0.55, alpha(C.belly, 0.8)], [1, C.belly]]);
    ctx.fillRect(-60, bl - 14, 120, 30);
    if (C.marks === 'stripes'){
      ctx.strokeStyle = alpha(C.stripe, 0.72); ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i < 7; i++){ const x = -29 + i * 8.6; ctx.moveTo(x, SP.top - 2); ctx.quadraticCurveTo(x + 4, SP.top + 9, x + 1, SP.top + 17 + (i & 1) * 4); }
      ctx.stroke();
    } else if (C.marks === 'patches'){
      ctx.fillStyle = C.p1; ctx.beginPath(); ctx.ellipse(-20, -50, 13, 10, 0.2, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(18, -34, 7, 8, 0.3, 0, TAU); ctx.fill();
      ctx.fillStyle = C.p2; ctx.beginPath(); ctx.ellipse(4, -54, 12, 7.5, -0.1, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-31, -38, 6, 7, 0.2, 0, TAU); ctx.fill();
    } else if (C.marks === 'bib'){
      ctx.fillStyle = C.belly; ctx.beginPath(); ctx.ellipse(25, -35, 8, 13, 0.15, 0, TAU); ctx.fill();
    } else if (C.marks === 'points'){
      ctx.fillStyle = alpha(C.mask, 0.28); ctx.beginPath(); ctx.ellipse(-30, -44, 12, 14, 0, 0, TAU); ctx.fill();
    } else if (C.marks === 'dapple'){
      ctx.fillStyle = C.patch;
      for (let i = 0; i < 9; i++){ ctx.beginPath(); ctx.ellipse(-46 + i * 10.4 + psr(i + 3) * 5, -43 + psr(i * 7 + 1) * 15, 3.4 + psr(i + 11) * 4, 2.6 + psr(i + 5) * 3, psr(i) * 3, 0, TAU); ctx.fill(); }
      ctx.fillStyle = C.belly; ctx.beginPath(); ctx.ellipse(41, -25, 8, 10, 0.2, 0, TAU); ctx.fill();
    } else if (C.marks === 'tan'){
      ctx.fillStyle = C.belly; ctx.beginPath(); ctx.ellipse(41, -25, 8, 10, 0.2, 0, TAU); ctx.fill();
    }
    ctx.restore();
    rim(ctx, body, SP.top + 13, C.rim, 1.7);
    ctx.restore();

    oneLeg(0); oneLeg(1);                                    // near legs, in front
    if (squat > 0.02 && hipKnee){                            // sitting or lying: a round haunch over the folded leg
      const mx = (hipKnee[0] + hipKnee[2]) / 2, my = (hipKnee[1] + hipKnee[3]) / 2, ha = Math.atan2(hipKnee[3] - hipKnee[1], hipKnee[2] - hipKnee[0]);
      ctx.globalAlpha = clamp01(squat * 1.6);
      ctx.fillStyle = lg(ctx, 0, my - SP.haunch[1], 0, my + SP.haunch[1], [[0, C.coatL], [0.5, C.coat], [1, C.coatD]]);
      ctx.beginPath(); ctx.ellipse(mx - 2, Math.min(my, -SP.haunch[1] * 0.92), SP.haunch[0], SP.haunch[1], ha * 0.4, 0, TAU); ctx.fill();
      ctx.globalAlpha = 1;
    }
    if (tailFront) drawTail();

    // ── neck (the dachshund's), then the head
    if (SP.neck){
      NP[0][0] = bx(SP.neck[0][0], SP.neck[0][1]); NP[0][1] = by(SP.neck[0][0], SP.neck[0][1]);
      NP[1][0] = bx(SP.neck[1][0], SP.neck[1][1]); NP[1][1] = by(SP.neck[1][0], SP.neck[1][1]);
      NP[3][0] = headX - 7 * hs; NP[3][1] = headY + 5 * hs;
      NP[2][0] = lerp(NP[1][0], NP[3][0], 0.6); NP[2][1] = lerp(NP[1][1], NP[3][1], 0.55);
      taper(ctx, NP, SP.nw[0], SP.nw[1], coatG, { steps: 10 });
    }
    ctx.save();
    ctx.translate(headX, headY); ctx.rotate(headRot); ctx.scale(hs, hs);
    const gallopEar = L.run ? go * (0.5 + 0.2 * Math.sin(2 * TAU * cyc)) : go * 0.1 * Math.sin(2 * TAU * cyc + 1);
    if (SP.dog) dogHead(ctx, C, L, t, { talk, pant, sleep, happy, wide: A, ear: clamp(wind * 1.0 + gallopEar + A * 0.6 - headRot * 0.6 + Math.sin(t * 1.3 + ph) * 0.03, -0.3, 1.3) });
    else catHead(ctx, C, L, t, { talk, sleep, happy, wide: Math.max(A, bat), earBack: clamp01(wind * 0.6 + A * 0.45 + (L.run ? go * 0.3 : 0)), lick: Gr * Math.max(0, Math.sin(t * 7 + ph)) });
    ctx.restore();
    ctx.restore();
  }

  // where the mouth is, in unit space (for a bubble, a ball to catch) — standing
  const mouthOf = SP => L => { const k = SP.k * (L && L.kid ? SP.kidK : 1); return [(SP.head[0] + (SP.dog ? 30 : 17)) * k, (SP.head[1] + 6) * k]; };
  const mkRig = (SP, H, W) => ({
    draw: (ctx, L, t) => drawPet(ctx, L, t, SP), HEIGHT: H, WIDTH: W, STRIDE: SP.walk.stride, RUN_STRIDE: SP.run.stride,
    COATS: Object.keys(SP.coats), KID: SP.kidK, mouth: mouthOf(SP),
  });
  window.PetCatRig = mkRig(CAT, 80, 40);
  window.PetDogRig = mkRig(DOG, 72, 64);
})();
