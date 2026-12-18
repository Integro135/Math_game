# Legacy: space — `backgrounds/legacy/space/`

**Nothing in this folder is loaded by the game.** It holds space2, the 2-D world round the black hole, kept for reference and for parts worth reusing.
The live scene is in `backgrounds/space/`.

Files:
- `space2.bg.js`, `space2.html`

> Paths in the text below are written from `backgrounds/` (for example `shared/kit.js`), as in all the background docs.
> The text was one long file until the 2026-12 tidy-up: where it says "above", "below" or "this file" about another
> scene, look in that scene's own folder.

---

## space2.bg.js — deep space around a ray-traced black hole (LEGACY 2-D world, unloaded since v10.26 — its black hole lives on in space4)

Theme `galaxy` → `space2` (`_BG_THEMES`). Harness `space2.html`; skin
`game/skins/space.skin.css`; aids `space` (rocket + stars). The legacy 2-D
`space.bg.js`/`space.html` were **removed in 2026-09** — this module is
self-contained and paints its own sky when WebGL2 is missing. Its file header
is the short version of everything below; the click reactions have their own
section right after this one.

**Two stacked canvases inside the stage.** BOTTOM (`glcv`) = WebGL2, rendered
at a *fraction* of the CSS resolution and upscaled by the browser: the sky and
the black hole. TOP (`cv`) = a transparent 2-D canvas at up to `DPR2`: the Sun,
Earth, Saturn, the passing worlds, stars, galaxies, comets, the infalling dust,
the discovery bubble and every click effect. All gameplay geometry lives in the
2-D layer's pixels, and the GL hole is *placed to match the old 2-D one
exactly* — centre `x = 0.90 W, y = 0.36 H`, shadow radius `0.075·min(W,H)`
(`BH`) — so the click targets, `bhPull` and `lensImage` survived the rewrite
untouched.

**The GR sky pass (`SCENE_FS`).** Every pixel fires a ray *backwards* through
Schwarzschild spacetime, integrated in the Binet form of the null geodesic
(`d²x/dλ² = −1.5·h²·x/r⁵`, `r_s = 1`) with an adaptive step
(`clamp(r·0.07, 0.025, 0.4)/|v|`) inside a marching sphere `R_BOUND = 15`; rays
that miss it get the analytic weak-field deflection *plus* its second-order term
(`1/b + 15π/32b²` — the first-order-only version left a visible seam ring at the
boundary). The shadow (`b = 3√3/2 r_s`), the photon ring, the Einstein ring and
the disk's arch over and under the hole all fall out of that integration.
On top of it:

- **Thin accretion disk**, `DISK_IN = 3` (the ISCO) to `DISK_OUT = 12`:
  Novikov–Thorne temperature profile → black-body colour (`T_PEAK = 9800`),
  relativistic Doppler beaming `D = 1/(γ(1−β cosθ))` and gravitational redshift
  `√(1−1/r)`, two glowing trailing spiral arms riding Keplerian-sheared
  turbulent filaments (periodic value noise, period 16, two-phase bounded-shear
  advection so it never smears into moiré). Semi-transparent, so the far side's
  lensed image stacks through the near side.
- **Twin relativistic jets** along the spin axis (`JET_GAIN = 0.5`): a hot spine
  in a wider sheath with a helical twist and outward-streaming knots,
  bulk-Doppler boosted (`β_j = 0.62`) so the near jet outshines the counter-jet.
  Integrated volumetrically along the *same* geodesics inside the sphere and
  along the straight ray outside it (`jetStraight`).
- **The halo** (`haloEmission`, `HALO_GAIN = 0.11`): a hot plasma shell just
  outside the shadow (r ≈ 2.95, σ ≈ 0.55) whose light piles up along the
  geodesics into an uneven photon ring. This is what softens the shadow's
  boundary so the inner circle no longer reads as a hard-edged disc — the
  effect asked for in place of the old scene's flat glow ring.
- **A radial pre-filter at the critical curve** (`traceUV` + the `b > 2.42 && b < 3.5`
  branch in `main`). Near the critical curve `b = 3√3/2 r_s` the lensing
  magnification *diverges*: the photon ring is a band far narrower than a pixel
  carrying enormous brightness, so one sample per pixel renders it as a **dotted
  chain of beads** — only the pixels whose centre happens to land on the band
  light up. That is the "pixelated at some angles" artefact: which stretch of the
  ring is bright moves as the hole precesses, so the beading comes and goes with
  the orientation, and **no amount of resolution fixes it** (it is an infinitely
  thin feature). Pre-filtering does: pixels whose *own* impact parameter is near
  critical are box-filtered **radially** — the direction the ring's brightness
  varies fastest — with 3 marches (2 on `lite` tiers). The gate is computed from
  the pixel's ray, so it holds at any zoom, and the box filter preserves the
  ring's total energy (measured: beading down 45 %, ring peak brightness
  unchanged) for ~2 % of the frame's pixels — +14 % frame time measured on the
  software renderer at the lowest tier, less on a real GPU.
- **Off-axis camera**: `uv = (frag − uHolePx)/RH·2`,
  `camD = 2.598·H/(2·TAN_HALF·BH.r)` with `TAN_HALF = 0.25`, i.e. the camera
  distance is *solved* from where the 2-D scene wants the shadow.

**The hole precesses; the camera and the sky do not.** Orientation is a 3×3
column-major matrix (`M3.ident/mul/transpose/apply/axis`) built each frame as
`Rh2w = Ry(φ)·Ruser·Ry(−φ)` with `φ += SPIN_RATE·dt` (`SPIN_RATE = 0.16` rad/s)
and `HOLE_TILT = 0.25` — the axis leans toward the camera and walks round a
cone, like a spinning top. The shader gets both directions (`uHoleRot` =
world→hole, `uHoleRotT` = hole→world); the camera stays at a fixed elevation
`CAM_EL = 0.28`. Because *only* the matrix changes, the star field and the Milky
Way stay nailed in place while disk, jets and dust swing around.

**Cost control** — this scene used to be the heaviest thing in the folder, and
on slow devices it simply did not keep up. What it does now:

| tier | GL scale | steps | `lite` | 2-D DPR cap |
|---|---|---|---|---|
| `potato` | 0.28× | 90 | on | 1.0 |
| `low` | 0.48× | 130 | on | 1.25 |
| `medium` | 0.72× | 220 | off | 1.5 |
| `high` | 1.0× | 300 | off | 2.0 |

`scale` **is** how pixelated the hole looks — the GL canvas is CSS-upscaled — so
`potato` is the last-resort floor and everything above it sits a notch higher
than it first did (0.42× read as blocky). `AUTO_QUALITY` (on) starts at the
highest tier that fits the pixel budget (`startTier()`, `medium` at most — see
the bullets below) and adapts on an EMA of the frame time (`emaMs`): above 27 ms → down a
tier; below **19 ms** → up, but only ≥45 s after the last downshift and ≥6 s
after any change, and never back into a tier that has already stalled twice
(`qFails`/`qCeil`). Every change rebuilds the targets, re-caps the 2-D canvas
(`apply2DScale`) and re-bakes the sky.

> **Why 19 ms and not 11.** `requestAnimationFrame` is vsync-locked: a frame
> with plenty of GPU headroom still measures ~16.7 ms on a 60 Hz screen, so the
> original "climb below 11 ms" gate was **unreachable there** and the scene sat
> at its starting tier forever, however fast the GPU was — which is exactly what
> made the hole look permanently low-res. Holding the refresh interval is the
> climb signal; a GPU that *can't* hold 60 Hz quantises to ~33 ms, well past the
> 27 ms downshift, so the two rules don't overlap.

Where the cost went:

- **The sky is baked.** The procedural sky (~60 hashes + three black-body curves
  per pixel) was the single biggest cost, and neither the camera nor the sky
  ever moves — so `bakeSky`/`SKYBAKE_FS` render it **once per layout/tier** into
  `T.sky`, covering the frustum plus a margin (`M = 0.7` in tan-plane units) for
  rays bent in from outside the frame, and `skyLookup` just samples it. No bake
  yet → each lookup falls back to the procedural path, so a frame is never wrong,
  only slower. That margin makes the baked area ~2.4× the frame, which makes this
  one pass the heaviest thing at **load** (and on every tier change), so its
  density is `SKY_DENS = 0.85` texels per internal pixel — below 1:1 on purpose,
  since the result is upscaled anyway. `uPixAng` (the star-AA footprint) must
  track `SKY_DENS`.
- **`lite` tiers** cut `fbmDisk` to three octaves and halve the jet samples.
  They deliberately do **not** change *content* — see the star-field note below.
- **The GL layer ignores `devicePixelRatio` on purpose**: a retina screen must
  not quadruple the ray-marching work. Only the 2-D layer scales with the DPR,
  and the tier caps that too.
- **The 2-D layer does no full-screen blits at all**: the vignette moved into the
  GL composite, the constellations are drawn straight onto the canvas, and the
  Sun's granulation tile is filled only inside the Sun's cap.
- **The starting tier comes from a pixel budget, not from the tier list.** The
  work scales with the *window's* pixel count, so a fixed starting tier means a
  1080p or 4K window opens far heavier than a 720p one: `startTier()` walks down
  from `medium` until `W·H·scale² ≤ PX_START` (650 k marched pixels), and
  `buildTargets` additionally clamps any tier to `PX_MAX` (1.6 M) so even a
  climbed-to `high` on a huge window can't ask for absurd work. Opening at a tier
  the device can actually hold is what stops the first seconds being slow.
- **A quality change must never change *content*.** The GL sky's star layers used
  to be skipped on `lite` tiers. On load that read as a bug: the scene opened at
  a tier the device couldn't hold, showed a swarm of blurry upscaled star dots
  for several seconds, then **popped them all away** when it downshifted. The
  star field is now tier-independent and sparser (two layers instead of three —
  the dense `N = 190` speckle layer is gone; it was mush at any scale below 1×),
  so a tier change alters sharpness only. Measured across a medium → potato
  change with the 2-D layer hidden: GL-sky mean luminance 35.96 → 36.04 and
  stddev 20.36 → 20.40, i.e. the same sky, only softer. The bright stars were
  always the 2-D layer's job; these exist so the field streaks around the hole.

**HDR path.** RGBA16F targets when `EXT_color_buffer_float` allows, else 8-bit
with a sqrt encode/decode (`ENC = 0.125`) so the bloom doesn't band. Then a
three-level bloom, ACES tonemap (exposure 1.2, bloom 0.55) and the old scene's
dark gradient + four nebulae as a screen-space backdrop.

**The infalling dust — simulated in 3-D, drawn in 2-D.** `NP = 260` grains live
in the *hole's* frame under a Paczyński–Wiita pseudo-potential
(`a = −0.5/(r−1)²/r`, `TS = 5`, `DRAG = 0.028`), so anything wandering inside
~3 r_s plunges; they are spawned all over the frame (`spawnGrain`, re-spawned at
the edges when they cross the horizon or drift out) and sub-stepped 6×/3× when
close in. `lensProjectJS` — a JS port of the old vertex shader — maps a grain
through the point-mass lens: behind the hole its image is pushed out to the
Einstein radius and hidden inside the shadow, in front it is seen against it.
`drawDust2D` then paints them on the **full-resolution 2-D canvas**: a hard
pixel (a small disc when big), a short motion streak behind the head — long
enough on the far, slow grains to read as motion rather than a star — and a
tight glow on the hottest embers, coloured cool blue-white → ember → white-hot.
They used to be instanced GL quads in the low-res layer, where the upscale
turned every grain into an unfocused blob; there were 600 of them then.
Clicking the hole runs `dustSurge` (every grain yanked inward, drag ×10).

**The 2-D world.** Rebuilt bodies:

- **Earth** (`drawEarth`) — an orthographic globe: `globeProject`/`globePath`
  map the `CONTINENTS` lon/lat outlines onto the sphere (back-side vertices
  pinned to the limb), plus deserts and ice, streaky clouds, a Rayleigh rim, the
  terminator with city lights and an aurora. Orbiters: the Moon and two
  mini-satellites (`drawEarthOrbiters`, drawn behind and in front).
- **Saturn** (`drawPlanet`) — an oblate banded gas giant with a structured ring
  system (`ringProfile`: C · B · Cassini · A · F, `RING_IN = 1.24`,
  `RING_OUT = 2.32`), the planet's shadow on the rings and the rings' shadow on
  the planet (a clipped far half-annulus + a soft ellipse — the earlier
  `source-atop` version left a translucent black square travelling with the
  planet), orbiting gravel and two drifting storm ovals.
- **The Sun** (`drawSun`) — an enormous disc parked below the frame, only its
  limb showing: limb darkening, a boiling granulation tile (`makeGranulation`,
  multiplied inside the cap only), sunspots, a red chromosphere, spicules,
  prominence loops, corona streamers and scheduled limb flares.
- **Passing worlds** (`spawnPasser`/`updatePassers`/`drawPasser`) — Mercury,
  Venus, Mars, Jupiter + its four moons, Uranus with rings, Neptune, Pluto and
  an asteroid, drifting across in a shuffled cycle. Each is a procedurally
  painted 256×128 surface map (`makeWorldTexture`) wrapped onto an orthographic
  sphere by 36 longitude strips (`drawTexturedSphere`), rotating and Sun-lit with
  limb darkening. They **enter from the left** on lanes clear of the hole, whose
  gravity visibly bends their path (a visual bump, not a real kick) without ever
  capturing them, and they carry Hebrew facts.
- **Wanderers** (`planPath`/`updateMover`) — Saturn and Earth do not sit still:
  each drifts along a slow curved path, leaves by the left/top/bottom edge,
  waits, and comes back in from another edge, never near the hole. Only the Sun
  and the hole are fixed.
- Plus the sparse twinkling stars (pulled and lensed by `bhPull`/`lensImage`),
  spiral galaxies, comets, travellers, constellations, tidal streaks, the
  scheduled supernova (`buildNova`/`drawNova`) and the doomed astronaut.

**No WebGL2** → `paintStillSky()` paints one still sky per layout onto the same
bottom canvas (the composite shader's gradient and its four nebulae in 2-D, a
soft Milky Way band on the shader's −0.5 rad diagonal, and a plain hole: shadow,
photon ring, tilted disk glow) while the whole 2-D world above keeps running.
The theme never goes dark, and no second module is needed. Since the dust is
pure 2-D now, the fallback gets the swirling grains for free (the frame keeps
turning the hole's frame so they still precess). Watch the paint ORDER there:
a canvas radial gradient starting at `r0 = R` also fills its whole *interior*
with the inner stop, so the halo must be painted **before** the black shadow
disc — painted after, it washed the shadow khaki.

**Test hooks** — `window._space2`: `bh`, `gl` (`hdr`, `lost`, `nogl`, `rw/rh`,
`camD`, `quality`, `emaMs`, `phi`), `dust` (the raw `PS` array), `passers`,
`passStats`, `movers`, `simulateMovers(sec)` (fast-forwards the wanderers and
reports how close they came to the hole — it must stay 0 swallowed),
`spawnAll()`, `simulate(sec)`.

---

## The deep-space click reactions (now owned by `space2.bg.js`)

> The original 2-D `space.bg.js` + `space.html` were **removed in 2026-09** —
> `space2.bg.js` (the section above) is the only space module
> and it inherited the 2-D world, the discovery bubble and every click
> reaction below, so this section still applies to the live scene. Scene
> inventory and the bubble are documented in `space2.bg.js`'s file header.

**Click reactions** (added on top of the fact bubble — both happen together):
- **Black hole** → 3.5 s feeding frenzy (`bhFrenzyT`): disk ×3 spin, photon
  ring + glow flare, infall dives, jets thicken.
- **Galaxy** → 3 s spin-up + brighter core (`g.boostT`; extra angle accumulates
  in `g.x2`, so rotation never jumps).
- **Moon / satellite** → one quick extra orbit lap (`o.lapT0`, 2.2 s); the lap
  is exactly `TAU`, so the orbit schedule stays continuous.
- **Earth / aurora** → 3 s spin-up (extra longitude accumulates in `EARTH.x2`),
  aurora surge, city lights flare and grow, and **all three orbiters** do a lap.
- **Saturn** → ring-gravel rush + brighter rings, ring-tilt wobble, a golden
  excitement glow, and a visible spin-up: two storm ovals ride the cloud bands
  (slow drift always, racing during the boost via `PLANET.x2`).
- **A bright star** (no fact target hit) → a **full supernova**, ported from
  `success_screens/success-supernova.js`: collapse phase (infall streaks, the
  core charges and swells), then the blast — soft flash, two chasing
  shockwaves, expanding nebula blobs, ejecta dots + energy streaks, stardust
  igniting as the shock passes, and a twinkling pulsar remnant (5 s total,
  built per-event by `buildNova`; the scheduled nova uses the same effect).
- **Bare sky** → 6-meteor burst radiating from the click (repurposes
  `TRAVELERS`).

The fact bubble auto-places itself *outside* the clicked object's animation
radius (orbiters clear the whole orbit) so it never covers the show.

Envelope helpers shared by these: `clickEnv(t0,t,dur)` (fast attack, slow
release) and `lapExtra(o,t)`.
