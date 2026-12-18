/* ── aurora/rigs/people.js — the two SISTERS of the Crystal Kingdom: ANNA and ELZA (aurora3.bg.js, 2026-12) ──
   The stars of the ice world are the two hand-built vector characters of
   backgrounds/characters/anna/anna.html and backgrounds/characters/elza/elza.html (the scene's first
   two princesses, drawn in code here, were retired on 2026-12-18):

     'elder'    ELZA — cream-blonde swept hair and a plait, feathered pink wings,
                a purple cape, an ice-blue frost dress. She does not skate: she
                HOVERS a hand's breadth over the ice, wings beating, cape waving.
                Seen three-quarters, facing the way she goes. The ice magic is hers.
     'younger'  ANNA — copper crown braid and a side fringe, mint blouse, an
                embroidered bodice, a pleated blue skirt with a striped hem, boots.
                Seen from the front; she steps and skates over the ice.

   HOW THEY GET ONTO A CANVAS. Their art is SVG, and a canvas cannot pose SVG, so
   each figure comes cut into its rig layers (characters/anna/anna.art.js, characters/elza/elza.art.js —
   generated from the .html design sources by backgrounds/characters/_mk_sister_art.py). Here
   every layer becomes one small SVG document, is loaded as an image and painted
   ONCE into a sprite, at the size it is wanted on screen (asked again, in the
   background, when the window grows); the head is made twice (eyes open, eyes
   shut) and Elza's cape 32 times (the in-betweens of its cloth wave). A frame is
   then a dozen drawImage calls a sister, each under its own turn about a pivot:
   arms, legs, skirt, head, wings, plait, cape — so they wave, curtsy, cast, cheer,
   spin and lean as the director asks, lit and depth-sorted with the rest of the cast.
   Until the sprites are there nothing is drawn (alpha(who) says how far they have faded in).

   The interface is the one the cast was written for. Unit space: feet at (0, 0),
   y up is negative, about 205 high. draw(g, who, P):
     P.x, P.y, P.s, P.dir (±1: which way she faces; the picture is mirrored for −1)
     P.t      seconds, for her breathing, the wings, the cape
     P.aL, P.aR  [shoulder, elbow] of the arm BEHIND her / the arm on the side she
              FACES: 0 = hanging, + = lifted out to its own side (PI = straight up).
              The arms here are one piece: the elbow adds a third of itself to the
              shoulder, and the whole range is fitted to the reach of the drawn arm.
              Elza's facing arm is the far, small one of her three-quarter view, so her
              near arm follows it up (a wave and a spell are made with both hands)
     P.lean   the whole figure tips (rad, + = the way she faces) · P.bend the waist bows
     P.crouch 0 … 1 a curtsy (Elza comes down to the ice) · P.bob lifts the body
     P.step   −1 … 1 the stride · P.lift 0 … 1 the free leg held out behind
     P.turn   0 … 1 turns of a pirouette (a paper turn: the picture narrows and flips)
     P.sk, P.hr, P.ck  −1 … 1 how far skirt, plait and cape trail (+ = the way she faces)
     P.flare  0 … 1 the skirt flying out · P.hx, P.ht  the head turned and tilted
     P.blink  0 … 1 (the shut-eyes head)
     P.gx, P.gy, P.joy, P.smile, P.open, P.brow are accepted and not shown: the faces are painted.
   It writes back P.out = { handL, handR, head, top, mouth } in the caller's space.

   window.IcePeople = { draw, H, POSE, WHO, ready(who), alpha(who), heal(), free() } */
(function(){
  'use strict';
  const PI = Math.PI, TAU = PI * 2, DEG = PI / 180;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const now = () => (window.performance && performance.now ? performance.now() : Date.now());
  const WHO = { elder: 'elza', younger: 'anna' }, ART = { elza: 'ElzaArt', anna: 'AnnaArt' };

  // ── 2-D affine maps [a, b, c, d, e, f]:  x' = a·x + c·y + e,  y' = b·x + d·y + f ──
  const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
  const mv = (x, y) => [1, 0, 0, 1, x, y];
  const rot = a => { const c = Math.cos(a), s = Math.sin(a); return [c, s, -s, c, 0, 0]; };
  const scl = (x, y) => [x, 0, 0, y, 0, 0];
  const skw = k => [1, 0, Math.tan(k), 1, 0, 0];
  const at = (m, p) => mul(mul(mv(p[0], p[1]), m), mv(-p[0], -p[1]));          // m, about the point p
  const map = (m, p) => [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]];

  // ══════════════════════════════════════════════════════════════════════
  // SPRITES — every rig layer, painted once at the size it is wanted
  // ══════════════════════════════════════════════════════════════════════
  const NUM = /-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g, CAPE_N = 32, QMAX = 2.4;
  // the cloth wave: CAPE_N shapes between the key shapes of each of the cape's paths
  function capeShapes(cape){
    const nk = cape.keys[0].length, segs = cape.loop ? nk - 1 : nk, P = cape.keys.map(ks => ({ lit: ks[0].split(NUM), n: ks.map(k => k.match(NUM).map(Number)) })), out = [];
    for (let f = 0; f < CAPE_N; f++){
      const pos = f / CAPE_N * segs, i = Math.floor(pos), k = pos - i, j = (i + 1) % nk;
      out.push(P.map(p => { const a = p.n[i], b = p.n[j]; let s = p.lit[0]; for (let q = 0; q < a.length; q++) s += (+(a[q] + (b[q] - a[q]) * k).toFixed(2)) + p.lit[q + 1]; return s; }));
    }
    return out;
  }
  function raster(art, L, markup, defs, q){
    const b = L.b, pw = Math.max(2, Math.ceil(b[2] * q)), ph = Math.max(2, Math.ceil(b[3] * q)), w = pw / q, h = ph / q;
    const doc = '<svg xmlns="http://www.w3.org/2000/svg" width="' + pw + '" height="' + ph + '" viewBox="' + b[0] + ' ' + b[1] + ' ' + w + ' ' + h + '">' + defs + '<g' + (art.attrs ? ' ' + art.attrs : '') + '>' + markup + '</g></svg>';
    return new Promise(done => {
      const img = new Image(); let url = '', blob = false;
      try { url = URL.createObjectURL(new Blob([doc], { type: 'image/svg+xml' })); blob = true; } catch (e){ url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(doc); }
      const end = ok => { if (blob) try { URL.revokeObjectURL(url); } catch (e){} done(ok); };
      img.onload = () => { const c = document.createElement('canvas'); c.width = pw; c.height = ph; let ok = true; try { c.getContext('2d').drawImage(img, 0, 0, pw, ph); } catch (e){ ok = false; } end(ok ? { c, x: b[0], y: b[1], w, h } : null); };
      img.onerror = () => end(null);
      img.src = url;
    });
  }
  function Rig(who, art, fn){ this.who = who; this.art = art; this.fn = fn; this.q = 0; this.spr = null; this.busy = false; this.dead = false; this.born = 0; this.hi = 0; this.winAt = 0; this.builtAt = 0; this.cape = null; this.fails = 0; this.redo = false; }
  Rig.prototype.build = function(q){
    const me = this, art = this.art, jobs = [];
    q = clamp(q, 0.12, QMAX); this.busy = true;
    for (const L of art.layers){
      if (L.n === 'head'){ jobs.push(['head', L, L.s.replace('@@EYES@@', art.eyes).replace('@@LIDS@@', ''), L.d]); jobs.push(['headC', L, L.s.replace('@@EYES@@', '').replace('@@LIDS@@', art.lids), L.d]); }
      else if (art.cape && L.n === art.cape.layer){ if (!me.cape) me.cape = capeShapes(art.cape); me.cape.forEach((ds, i) => jobs.push(['cape' + i, L, L.s, L.d.replace(/@@C(\d+)@@/g, (m, k) => ds[+k])])); }
      else jobs.push([L.n, L, L.s, L.d]);
    }
    Promise.all(jobs.map(j => raster(art, j[1], j[2], j[3], q))).then(list => {
      me.busy = false; me.builtAt = now();
      if (list.some(s => !s)){ if (++me.fails > 2) me.dead = true; return; }          // an image would not load: keep what we have
      const spr = {}; jobs.forEach((j, i) => { spr[j[0]] = list[i]; });
      me.spr = spr; me.q = me.redo ? 0 : q; me.redo = false; me.fails = 0; if (!me.born) me.born = now();
    });
  };
  // how many screen pixels one picture pixel takes right now → make, or make again, the sprites
  Rig.prototype.ask = function(need){
    if (this.busy || this.dead) return;
    const t = now(); if (need > this.hi) this.hi = need;
    if (!this.q){ this.build(need * 1.04); this.hi = 0; this.winAt = t; return; }
    if (need > this.q * 1.12 && t - this.builtAt > 1200){ this.build(this.hi * 1.04); this.hi = 0; this.winAt = t; return; }
    if (t - this.winAt > 30000){ if (this.hi && this.hi < this.q * 0.5) this.build(this.hi * 1.04); this.hi = 0; this.winAt = t; }   // the window shrank for good
  };
  const RIGS = {};
  function rigOf(who){
    const name = WHO[who] || WHO.elder; let R = RIGS[name];
    if (!R){ const art = window[ART[name]]; if (!art) return null; R = RIGS[name] = new Rig(name, art, name === 'anna' ? drawAnna : drawElza); }
    return R;
  }
  const alphaOf = R => R && R.spr ? clamp01((now() - R.born) / 450) : 0;
  // heal: the browser dropped the canvases' pixels, paint every sprite again · free: the scene is leaving, let the sprites go
  function heal(){ for (const k in RIGS){ const R = RIGS[k]; R.redo = R.busy; R.q = 0; R.dead = false; R.fails = 0; } }
  function free(){ for (const k in RIGS) delete RIGS[k]; }
  function put(g, s, m){ if (!s) return; g.save(); g.transform(m[0], m[1], m[2], m[3], m[4], m[5]); g.drawImage(s.c, s.x, s.y, s.w, s.h); g.restore(); }
  // the director's arm (0 = hanging … 2.7 = up) fitted to a one-piece arm that is drawn already lifted to a0
  const reach = a => a ? a[0] + 0.35 * (a[1] || 0) : 0.16;
  const armOf = (e, a0, hi) => { const lo = a0 - 0.14; return clamp(lo + (e - 0.16) * (hi - lo) / 2.54, -0.05, hi + 0.2); };
  // the turn of a pirouette: the picture narrows (never to a sliver) and comes back mirrored
  const turnOf = P => { const tw = P.turn ? Math.cos(P.turn * TAU) : 1; return (tw < 0 ? -1 : 1) * (0.3 + 0.7 * Math.abs(tw)); };

  // ══════════════════════════════════════════════════════════════════════
  // ANNA — from the front, on her boots
  // ══════════════════════════════════════════════════════════════════════
  function drawAnna(g, R, P){
    const A = R.art, U = A.unit, pv = A.pivots, an = A.anchors, s = P.s || 1, dir = P.dir < 0 ? -1 : 1, t = P.t || 0;
    const crouch = P.crouch || 0, lean = P.lean || 0, au = lean * 0.6 + (P.bend || 0), step = P.step || 0, lift = P.lift || 0, flare = P.flare || 0;
    const ROOT = mul(mul(mul(mv(P.x, P.y), rot(lean * 0.4 * dir)), scl(s * dir * turnOf(P) * U.u, s * U.u)), mv(-U.ox, -U.oy));
    const BODY = mul(ROOT, mv(0, crouch * 44 - (P.bob || 0) / U.u + Math.sin(t * 1.7) * 0.7));     // the skirt comes down over her boots in a curtsy
    const UP = mul(BODY, at(rot(au), pv.waist));
    const mArmL = mul(UP, at(rot(armOf(reach(P.aL), A.arms.armL.a0, 2.55) - A.arms.armL.a0), pv.armL)), mArmR = mul(UP, at(rot(A.arms.armR.a0 - armOf(reach(P.aR), A.arms.armR.a0, 2.55)), pv.armR));
    const mHead = mul(UP, mul(at(rot((P.ht || 0) * 0.9 + Math.sin(t * 2.1) * 0.012), pv.neck), mv((P.hx || 0) * 3, 0)));
    const mSkirt = mul(BODY, at(mul(skw((P.sk || 0) * 0.11), scl(1 + 0.15 * flare + 0.1 * crouch, 1 - 0.03 * flare)), pv.waist));
    const mLegL = mul(ROOT, mul(mv(-lift * 6, -Math.max(0, step) * 9 - lift * 10), at(rot(0.04 * step + 0.62 * lift), pv.legL)));
    const mLegR = mul(ROOT, mul(mv(0, -Math.max(0, -step) * 9), at(rot(0.04 * step), pv.legR)));
    const sp = R.spr;
    if (sp){ put(g, sp.legL, mLegL); put(g, sp.legR, mLegR); put(g, sp.skirt, mSkirt); put(g, sp.chest, UP); put(g, sp.armL, mArmL); put(g, sp.armR, mArmR); put(g, sp.bodice, UP); put(g, P.blink > 0.5 ? sp.headC : sp.head, mHead); }
    const out = P.out || (P.out = {});
    out.handL = map(mArmL, an.handL); out.handR = map(mArmR, an.handR); out.head = map(mHead, an.head); out.top = map(mHead, an.top); out.mouth = map(mHead, an.mouth);
    return out;
  }

  // ══════════════════════════════════════════════════════════════════════
  // ELZA — three-quarters, on the wing
  // ══════════════════════════════════════════════════════════════════════
  function drawElza(g, R, P){
    const A = R.art, U = A.unit, pv = A.pivots, an = A.anchors, s = P.s || 1, dir = P.dir < 0 ? -1 : 1, t = P.t || 0;
    const crouch = P.crouch || 0, lean = P.lean || 0, au = lean * 0.6 + (P.bend || 0), step = P.step || 0, lift = P.lift || 0, flare = P.flare || 0;
    const hov = ((9 + 3 * Math.sin(t * 1.96)) * (1 - crouch) + (P.bob || 0)) / U.u;               // how high she hovers, picture px
    const ROOT = mul(mul(mul(mv(P.x, P.y), rot(lean * 0.4 * dir)), scl(s * dir * turnOf(P) * U.u, s * U.u)), mv(-U.ox, -U.oy));
    const AIR = mul(ROOT, mul(mv(0, -hov), at(rot(Math.sin(t * 1.96 + 1) * 0.011), pv.body)));
    const BODY = mul(AIR, mv(0, crouch * 24)), UP = mul(BODY, at(rot(au * 0.8), pv.waist));
    const mWingL = mul(UP, at(rot((1.5 + 10.5 * Math.sin(t * 10.5)) * DEG), pv.wingL)), mWingR = mul(UP, at(rot(-(1.5 + 10.5 * Math.sin(t * 10.5 - 1.47)) * DEG), pv.wingR));
    const mCape = mul(UP, at(rot(clamp(-(P.ck || 0) * 0.22, -0.3, 0.3)), pv.cape));
    const mLegL = mul(AIR, at(rot((1 + 6 * Math.sin(t * 3.9)) * DEG + step * 0.12 + lift * 0.45), pv.legL)), mLegR = mul(AIR, at(rot(Math.sin(t * 1.96) * 0.014 - step * 0.06), pv.legR));
    // the arm she reaches out with is the far, small one: the near arm goes with it, so that a wave or a spell is seen
    const eR = reach(P.aR), eL = Math.max(reach(P.aL), 0.78 * eR);
    const mArmL = mul(UP, at(rot(armOf(eL, A.arms.armL.a0, 2.0) - A.arms.armL.a0), pv.armL)), mArmR = mul(UP, at(rot(A.arms.armR.a0 - armOf(eR, A.arms.armR.a0, 2.45)), pv.armR));
    const mSkirt = mul(BODY, at(mul(skw((P.sk || 0) * 0.1 + Math.sin(t * 2.4) * 0.012), scl(1 + 0.12 * flare, 1)), pv.waist));
    const mBraid = mul(UP, at(rot(-clamp(P.hr || 0, -1, 1) * 0.22 + Math.sin(t * 2.86) * 0.04), pv.braid));
    const mHead = mul(UP, at(rot((P.ht || 0) * 0.9), pv.neck));
    const sp = R.spr;
    if (sp){
      const f = Math.floor(((t / A.cape.dur) % 1 + 1) % 1 * CAPE_N) % CAPE_N;
      put(g, sp.wingR, mWingR); put(g, sp.wingL, mWingL); put(g, sp['cape' + f], mCape); put(g, sp.legL, mLegL); put(g, sp.legR, mLegR); put(g, sp.armR, mArmR); put(g, sp.capeStrip, UP);
      put(g, sp.skirt, mSkirt); put(g, sp.bodice, UP); put(g, sp.armL, mArmL); put(g, sp.collar, UP); put(g, sp.braid, mBraid); put(g, P.blink > 0.5 ? sp.headC : sp.head, mHead);
    }
    const out = P.out || (P.out = {});
    out.handL = map(mArmL, an.handL); out.handR = map(mArmR, an.handR); out.head = map(mHead, an.head); out.top = map(mHead, an.top); out.mouth = map(mHead, an.mouth);
    return out;
  }

  function draw(g, who, P){
    const R = rigOf(who); if (!R) return P.out || (P.out = {});
    let dev = 1; if (g.getTransform){ const m = g.getTransform(); dev = Math.hypot(m.a, m.b) || 1; }
    R.ask(dev * (P.s || 1) * R.art.unit.u);
    const a = alphaOf(R);
    if (a < 1){ g.save(); g.globalAlpha *= a; const o = R.fn(g, R, P); g.restore(); return o; }
    return R.fn(g, R, P);
  }

  // ── the stock of poses (functions of time t in seconds, or of progress u = 0 … 1) ──
  const POSE = {
    idle: t => ({ aL: [0.16 + 0.03 * Math.sin(t * 1.3), 0.14], aR: [0.16 + 0.03 * Math.sin(t * 1.3 + 1), 0.14], sk: 0.08 * Math.sin(t * 0.8), hr: 0.12 * Math.sin(t * 0.7 + 1), ck: 0.06 * Math.sin(t * 0.6) }),
    wave: t => ({ aL: [0.2, 0.2], aR: [2.25 + 0.2 * Math.sin(t * 9), 0.45 + 0.4 * Math.sin(t * 9)], smile: 1, ht: 0.06 * Math.sin(t * 4.5), brow: 0.6 }),
    glide: t => ({ step: Math.sin(t * 3.1), aL: [0.95 + 0.3 * Math.sin(t * 3.1), 0.28], aR: [0.95 - 0.3 * Math.sin(t * 3.1), 0.28], lean: 0.1 + 0.03 * Math.sin(t * 3.1), bob: 1.5 * Math.abs(Math.sin(t * 3.1)), smile: 0.8 }),
    spiral: u => ({ lift: Math.sin(clamp01(u) * PI) > 0.3 ? 1 : Math.sin(clamp01(u) * PI) / 0.3, lean: 0.34, aL: [1.45, 0.05], aR: [1.45, 0.05], smile: 1, ht: -0.12 }),
    spin: t => ({ turn: t * 1.5, aL: [2.7, 0.35], aR: [2.7, 0.35], flare: 0.9, smile: 1, joy: 1 }),
    curtsy: u => { const k = Math.sin(clamp01(u) * PI); return { crouch: k, aL: [0.62 * k + 0.16, -0.2 * k + 0.1], aR: [0.62 * k + 0.16, -0.2 * k + 0.1], ht: 0.16 * k, flare: 0.3 * k, blink: k > 0.7 ? 1 : 0, smile: 1 }; },
    cast: u => { const k = Math.sin(clamp01(u) * PI); return { aR: [0.3 + 2.1 * Math.min(1, k * 1.6), 0.3 - 0.2 * k], aL: [0.3 + 0.8 * k, 0.5 * k], ht: -0.1 * k, gy: -0.6 * k, open: 0.35 * k, brow: 0.8 * k, smile: 0.9, bob: 2 * k }; },
    windup: u => ({ aR: [2.9 - 1.9 * clamp01((u - 0.55) / 0.2), -0.5 + 0.9 * clamp01((u - 0.55) / 0.2)], aL: [0.8, 0.4], lean: -0.12 + 0.3 * clamp01((u - 0.5) / 0.25), smile: 1, open: 0.4 }),
    scoop: u => { const k = Math.sin(clamp01(u) * PI); return { crouch: 0.75 * k, bend: 0.3 * k, aL: [0.5, 0.2 + 0.3 * k], aR: [0.5, 0.2 + 0.3 * k], gy: 0.6 * k, smile: 0.8 }; },
    pet: u => { const k = Math.sin(clamp01(u) * PI); return { crouch: 0.7 * k, bend: 0.22 * k, aR: [0.75 + 0.2 * Math.sin(u * 40) * k, 0.1], aL: [0.3, 0.3], gy: 0.7 * k, smile: 1, joy: k > 0.6 ? 1 : 0 }; },
    hold: t => ({ aR: [1.2, -0.15], aL: [0.75 + 0.2 * Math.sin(t * 3.1), 0.3], step: Math.sin(t * 3.1), lean: 0.06, smile: 1 }),
    waltz: t => ({ aR: [1.5, -0.1], aL: [1.15, 1.0], lean: 0.05 * Math.sin(t * 2.1), bob: 2 * Math.abs(Math.sin(t * 2.1)), flare: 0.5, smile: 1, ht: 0.08 * Math.sin(t * 2.1) }),
    cheer: t => ({ aL: [2.6 + 0.15 * Math.sin(t * 10), 0.3], aR: [2.6 - 0.15 * Math.sin(t * 10), 0.3], bob: 5 * Math.abs(Math.sin(t * 6)), smile: 1, open: 0.6, joy: 1 }),
    cold: t => ({ aL: [0.45, -2.2], aR: [0.45, -2.2], bob: Math.sin(t * 30) * 0.5, smile: 0.3, brow: -0.4 }),
  };

  window.IcePeople = { draw, H: 208, POSE, WHO, ready: who => { const R = rigOf(who); return !!(R && R.spr); }, alpha: who => alphaOf(rigOf(who)), heal, free, _rigs: RIGS };
})();
