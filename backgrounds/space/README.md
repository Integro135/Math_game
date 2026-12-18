# 🌌 Deep space — `backgrounds/space/`

The **galaxy** theme of the game (`_BG_THEMES.galaxy = 'space4'` in `game/js/themes.js`). Everything that belongs to this scene only is in this folder.

| What | Where |
|---|---|
| Scene module (the file the game loads) | `space4.bg.js` |
| Dev harness (open it in a browser) | `space4.html` |
| Also here | `blackhole.html`, `space4.ship.js` |
| The game's look over it | `game/skins/space.skin.css`, `aids/space.aids.js` |
| Tests | `tests/test_space4.py` |
| Dev scripts | `tools/` — `_bake_space4_ship.py`, `_perf_space4.py`, `_verify_space4.py`, `space4_ship_bake.html` |
| Earlier versions | `../legacy/space/` |

> Paths in the text below are written from `backgrounds/` (for example `shared/kit.js`), as in all the background docs.
> The text was one long file until the 2026-12 tidy-up: where it says "above", "below" or "this file" about another
> scene, look in that scene's own folder.

---

## space4.bg.js — deep space, repainted to be beautiful round the SAME black hole (the 🌌 galaxy theme, 2026-11, v10.29; engine from v10.26)

**v4 (v10.29, 2026-11-12) — the same engine, repainted to be beautiful.** Asked
for with "Recreate space background. Make it as beautiful as possible. No need
to change black hole". space3 (v10.26) had made the scene cheap (everything a
baked sprite) but its sky was nearly empty and its worlds flat; space4 keeps
that engine and every behaviour, hook and tap, and replaces the art. space3's
files were removed (never committed); everything below that describes the engine
is unchanged. What is new:

- **THE DEEP SKY — a third canvas** (`skyArt`, between the WebGL sky and the
  moving layer; `bakeDeepSky`, part `w03b`). A still painting, painted once per
  layout and composited by the browser — it adds NOTHING to a frame. The Milky
  Way (a river of star clouds with dust lanes down its middle), an emission
  nebula (hydrogen in rose and red, oxygen in teal at its heart, blue and violet
  veils, dark pillars, the young stars that light it), a blue reflection nebula
  round a young cluster, a green-gold shell, far galaxies (edge-on spindle,
  ellipticals, a face-on spiral), a globular cluster, ~4,000 dust stars thicker
  along the Milky Way, glow stars, spiked stars, the Sun's light spilling up
  from below. GAS is flat colour laid as a soft ellipse and then CUT by a tiling
  fbm noise tile (`noiseTiles()`: `soft` clouds, `wisp` filaments, `lane` thin
  dark lanes, `grain`) with `destination-in`; lanes are carved with
  `destination-out`. The sky is seeded (`mulberry(20261112)`), so a resize
  repaints the SAME sky. It melts away round the hole (gas clear inside 4.2 r,
  everything clear inside 3.3 r), so the hole's own lensed sky is untouched.
- **Worlds painted per pixel from noise** (`makeFbm`, `pixMap`): `gasMap`
  (colour by latitude from a ramp, band edges that wander, cloud tops drawn out
  into long streaks, storm ovals with a pale collar — Saturn, Jupiter, Neptune,
  Uranus, Venus), `rockMap` (relief-driven tone ramp, dark provinces, polar
  caps, craters — Mars, Mercury, the Moon), `paintEarthMaps` (ocean basins per
  pixel; the land on a sheet of its own so climate-by-latitude and relief colour
  the land alone; weather as noise cut into cloud systems). `richTex(id)` gives
  the passing worlds their repainted maps (the old vector maps are the fallback).
- **A real night side.** `bakeShade`: the dark is a wide circle centred well
  toward the Sun (`r·1.2` out, clear to `r·1.25`, dark by `r·1.8`), which gives
  a curved, soft terminator about a third of the way across the disc; an
  atmosphere glows along the limb inside the disc; the Earth's city lights show
  only where the night mask lets them.
- **Saturn's rings**: 135 ringlets a half instead of 49, their brightness
  modulated ringlet by ringlet.
- **Galaxies** (`bakeGalaxy`): arms of star clouds, dust lanes on the inner edge
  of each arm (`destination-out`), pink star nurseries, a bright bar and core.
- **The hole visibly pulls and swallows particles (v10.33).** Asked for in
  Hebrew: it must be CLEAR that the hole swallows the particles flying across
  the screen, and particles a tap creates must be drawn to it. The old
  travellers felt the hole only inside 7 r, weakly (`bhPull(s, .5)`), so few
  ever fell in. Now (`fall`, `drawTravelers`, `tapBurst`, part `w04`): every
  particle feels the hole from ANYWHERE on screen — `1500·(M/800)·(r/d)²` px/s²
  toward it plus a sideways swirl (0.55 of that inside 9 r), so the fall is a
  spiral; inside 3.4 r its speed is damped so nothing slings back out; at
  1.12 r it is swallowed (`gulp`: a glow flash, `EATEN` counts it). Each keeps
  its last six positions (sampled every 50 ms) and its TRAIL is drawn through
  them — the bend of the path is what makes the pull readable; trails are
  three batched paths (far · hot, gold inside 4.5 r · tapped, cyan), each
  stroked twice (a wide soft glow under a bright core) without rebuilding the
  path. 18 ambient particles (10 on the last-resort tier) cross from the edges
  at 30–110 px/s; about one a second is swallowed and replaced. **They FALL IN
  (v10.42)** — a particle used to vanish at the rim (1.12 r) in a flash of light,
  which read as an explosion ON the hole (the user: "that is not how particles
  falling into a black hole behave — they should fall inside"). Now, inside 1.5 r
  it is CAUGHT (`fall()`: `s.cw` = which way round and how fast, kept from its own
  motion): it winds DOWN INTO the dark disc — faster round, slower inward —
  through three steps of fading (`FALLC`: gold → orange → a deep red ember, each
  thinner and fainter, the way light from near the horizon is stretched red and
  dims), and is gone without a flash at 0.5 r. `GULPS` and its glow are deleted.
  A caught trail is sampled every frame so the curl is smooth. A tap on empty
  sky throws 12 bright particles from the spot (`tapBurst`), and `burst()` (a
  tap on the starship, the astronaut, a galaxy) throws some too; a tapped
  particle's pull grows with its age (`2.4·(1 + age)²` after 1.2 s), so every
  one is taken within a few seconds. The hole's own code (shaders, dust,
  `bhPull`) is untouched. Hooks: `eaten()` → `{ n, tap }`, `particles()` →
  `{ flying, tapped, list }`. Trap met: `buildDetail` also runs when the
  quality governor changes tier — resetting the tapped particles there made
  them vanish two seconds after a tap in headless Chrome; they are reset in
  `buildScene` only.
- **The crew, repainted (v10.32)**: `buildCrew` bakes the astronaut with new
  art (the patrolling rocket of that time was replaced by the starship in
  v10.41, below) — the astronaut: a shaded suit with
  joint rings, gloves, boots with soles, a life-support pack and hose, a
  helmet whose gold visor holds the Earth and a few stars.
- **The Sun**: a wide corona (its sprite reaches `0.36·M` above the limb) with
  broad faint streamers; granulation as noise tiles laid in `soft-light` /
  `overlay` / `multiply` (bright cells, a net of darker lanes); prominences as
  seven nested strands, deep red outside and white-hot at the core.

Cost (`_perf_space4.py`): 635 canvas calls and 1.1 ms of script a frame (space2:
3,286 calls, 2.95 ms). The deep sky bakes in ~5–50 ms at layout (the noise tiles,
~40 ms, are made once per page). Tests: `tests/test_space4.py` (18 — the 16 of
space3 plus `TestDeepSky`: the painting keeps clear of the hole and is never
touched after layout; every world has a night side away from the Sun).

Traps met in v4: a night-side gradient centred INSIDE the disc only darkens a
thin rim — the centre must sit beyond the limb toward the Sun for a terminator
to cross the disc; a pattern fill follows the context transform, so a noise tile
is scaled by transforming before `fillRect`; the first `bakeSun` pays for the
noise tiles, not `bakeDeepSky`.


Theme `galaxy` → `space4` (`_BG_THEMES`). Harness `space4.html`; stills
`_verify_space4.py`; cost probe `_perf_space4.py`; tests `tests/test_space4.py`.
Skin `space`, aids `space`. The user's brief: "keep the blackhole as it is
since it is perfect, improve all else, be aware of rendering slowness cost
because of too many objects".

**The black hole is space2's, unchanged.** The WebGL2 layer (shaders, the
off-axis camera, the baked sky, the precessing hole with its disk, jets, photon
ring and lensed Milky Way, the bloom chain), the adaptive quality governor, the
3-D dust simulation, the still-painted sky without WebGL2 and the 2-D lens
helpers (`bhPull`, `lensImage`) were copied verbatim; the hole sits at
x = 0.90 W, y = 0.36 H with a shadow radius of 0.075·min(W,H) as before.
Everything about how it works is in the space2 section below — it still
applies. (`c:/tmp/space/build.py` shows which line ranges were carried over.)

**Everything else is new, built on one rule — PAINT ONCE, BLIT MANY.** The old
2-D layer re-stroked every star, ring, crater and granule as vectors each
frame: ~3,270 canvas calls (970 fills, 350 strokes, 21 gradients built). The
new one bakes every object into a sprite when the scene is laid out; a frame at
full detail is ~650 calls, of which ~450 are `rect` / `lineTo` segments inside
~25 batched fills and strokes, plus ~60 `drawImage` and no gradients. Script
time per frame fell from 2.9–4.4 ms to 0.7 ms (`_perf_space4.py`).

- **Stars** — faint ones: six twinkle groups, one path each; bright ones: six
  baked star sprites. Stars near the hole are lensed once at layout (neither
  moves). **Constellations** and their lit twins, the **nebula** (baked at half
  resolution) and the three **galaxies** are sprites; a galaxy's tilted, slowly
  turning image is re-rendered into its own small canvas twice a second.
- **Worlds** (`makeBody` / `refreshBody` / `drawBody`) — a painted surface map
  (x = longitude, y linear in sin latitude) wrapped on a sphere as a row of
  longitude strips into a small canvas of its own only `BODY_HZ` = 12 times a
  second, masked to the disc and shaded by ONE baked overlay (limb darkening,
  the night side away from the Sun, a sheen, a lit rim; re-baked when the Sun's
  direction moves 0.1 rad). The frame blits that canvas. A leaning body
  (Saturn) lays its strips flat first and turns the result once — rotated
  strips leave hairline seams. The Earth adds a faster cloud map and a
  city-lights map cut by a night mask; Saturn's rings are two baked halves
  (the far one carries the body's shadow) and the rings' shadow on the body is
  part of its overlay; the passing worlds reuse space2's surface maps.
- **The Sun** — the corona, the limb-darkened granulated disc with sunspots and
  the chromosphere are baked at half resolution; live are a breathing second
  blit of the corona, three prominence arches (baked, stretched) and a flare.
- **Small things** — comets (a rotated tail sprite, always away from the Sun),
  the supernova (a baked ring + one path of debris), shooting stars, tidal
  streaks, travellers and sparks: a sprite or one batched path each.
- **The dust** keeps its simulation and its look but is drawn in buckets
  (heat colour × brightness × size): ~40 paths instead of a fillStyle string, a
  fill and a stroke per grain.
- Detail follows the governor only at its last-resort tier (`lite()` =
  potato): fewer stars and travellers, no nebula or ring gravel, half the
  grains drawn (`buildDetail`, without disturbing the worlds).

**The cast.** Saturn and the Earth (with the Moon and two satellites) roam on
slow curved paths that keep clear of the hole; Mercury, Venus, Mars, Jupiter
(with its four moons), Uranus (with its rings), Neptune, Pluto and an asteroid
drift past one or two at a time and can be swallowed (→ a tidal streak); a
STARSHIP visits now and then (v10.41, it replaced the little patrolling rocket),
and an ASTRONAUT floats beside the Earth — now and then (v10.43); an ASTRONAUT CAT
drops by too (v10.44).

**The astronaut cat (v10.44, 2026-12-18).** The user: "in the space background add an
astronaut cat that comes by now and then". A third visitor beside the starship and the
astronaut: a ginger tabby in a glass bubble helmet, a white suit with coral boots, cream
mittens with toe beans, its tail in a ringed sleeve and a jet pack (`bakeCat`: a dozen
parts baked once — leg, arm, two tail bones, body, the head with four faces open · blink ·
happy · wide, the toys, a heart — posed each frame by a small rig in `drawCat`; no gradient
or clip per frame, nothing at all while it is away). States `away` → `in` → `act` → `out`
→ `away`: the first visit 20–32 s after the first frame, then 50–85 s after it left; it
and the starship wait for each other (the cat 40 s at most). It jets in from the nearest
edge (never up past the hole) to a patch of bare sky beside the game's 700 px column
(`catZones`; under the game on a narrow screen), always more than 3.8 hole radii from the
hole, and does one of four acts out of a shuffled bag (`CAT_DO`): **wave** (a wave, a
somersault, a wave) · **yarn** (chases a ball of wool, bats it, hugs it and carries it
off) · **fish** (pockets three fish snacks) · **laser** (stalks and pounces on a red dot
until it goes out, then shrugs). A tap stops it where it is (its own clock stands still),
it spins with a happy face, hearts fly, a "מְיָאוּ!" bubble opens over its helmet and the
fact bubble (Félicette, the first cat in space, 1963) above that; then it plays on. Hooks:
`cat()` (state, act, x, y, eyes, toy, zone, hole, nextIn, visits, taps, spinning, meow…),
`catVisit(act?)`, `catLeave()`, `catSoon(sec)`; the harness has a Cat button. Tests:
`TestAstronautCat`, `test_the_cats_visit_stays_cheap` and an in-game test in
`tests/test_space4.py`.

**They come and go (v10.43).** The user: "make the starship and the astronaut arrive
and leave — they needn't be on the screen all the time". Most of the time neither
is there:
- **The starship** — a visit is SHORT: one to three worlds (25 % one, ~56 % two,
  ~19 % three), not every world on screen. It picks the worlds it has not landed
  on for longest (`S.lastOn[name]` = the time of its last landing there, set in
  `touchDown`; never = first), then flies them nearest first — so over a few
  visits it still lands on every world. Away 35–60 s after it warps out (40–65 s
  after a dive); the first visit comes 8–13 s after the scene opens. A visit is
  ~9 s a world, so the ship is on screen roughly a quarter of the time.
- **The astronaut** — states `here` (beside the Earth, as before) → `out` → `away`
  → `in` → `here` (`drawAstro` / `astroGo`). The scene opens with her `here`;
  after 22–36 s she floats OFF the screen to the nearer of the left edge and the
  top (never up past the hole), speeding up, tumbling, puffs from her jet pack
  left behind her; 30–55 s later she floats back IN from off one of those edges
  to her place by the Earth, slowing to a stop as her tumble settles. She comes
  only while the Earth is well inside the frame and early in its trip
  (`earthHome`), and leaves early when it starts to go. The path bows in toward
  the middle of the screen. Her orbit round the Earth is FOLDED BACK at the
  frame's edges (`astroOrbit`), so she is never parked off the screen (before
  v10.43 she sat half off the left edge whenever the Earth drifted there — on a
  phone, often). No tap reaches her while she is away.

**The starship (v10.41).** Away between visits (v10.43: the first comes 8–13 s after the
scene opens, then 35–60 s after it leaves). A visit (`startVisit`): it
warps in at the left edge or the top (a streak + a flash, the ship popping out
of it), takes the worlds on screen whose top is a fair landing spot
(`worldsNow` / `spotOk`: inside the frame, room above for the ship, ≥ 3.6 r from
the hole) — Saturn (its tilted pole), the Earth, the passing worlds — one to
three of them (v10.43; it was every one, up to four), nearest first, and flies to each on a cubic leg whose END FOLLOWS the
drifting world (`legTo`: the start and its control point are fixed, the end and
the control point above it are re-read every frame, so it comes DOWN onto the
world; a leg through the hole's neighbourhood is bent away). Over the world it
hovers (`hovFor`: less when the world is near the top), lowers its legs and
sets down under a landing beam with two down-jets (`descend` 1.4 s), rides the
world while it rests (`landed` 2.3 s: puffs of dust, a gold ring round the
world, a flag planted beside it — they ride their worlds and fade 3.5 s after
it leaves), then lifts off (`liftoff` 1.05 s). It scales to the world
(`landK`: 1.5 × the world's radius, between 0.075 and 0.13 M long; cruising
0.16 M), faces the way it flies (mirrored, with a short turn), and pitches to
its heading, levelling to the surface as it arrives. After the last world it
warps out at an edge — or (38 % of visits) the hole catches it: it flies to a
spiral (`spiralPos`, squeezed on the hole's right so it stays on screen) and
falls in over 2.7 s, stretched longer and thinner, fading; then a tidal streak
and the disk flares (`bhFrenzyT`). A world that leaves the frame mid-tour is
skipped.

**The starship's art (v10.42): a 3-D model, baked.** The user: "it must look much
better". The hand-drawn hull sprite is gone; the ship is now a SIGNED-DISTANCE
MODEL — a wide pearl lifting body drawn out into a slim nose, a glass bubble
cockpit with a little pilot (a white helmet with a dark visor) and a lit dash
inside, delta wings that run rose → violet to the engine pods at their tips, a
fin on each pod, three warm portholes, gold pin lines, cyan light strips, three
landing legs with gold pads — RAY-MARCHED OFFLINE with real light (a key light,
a cool sky above and the Sun's warm glow below, soft shadows, ambient occlusion,
a reflected nebula, fresnel glass you can see the cabin through) and saved as a
small sprite sheet:
- `space4_ship_bake.html` — the studio (a WebGL2 fragment shader; a dev tool, the
  game never loads it). `window.bakeShip({ppu, ss, yaws, q})` / `previewShip(…)`.
- `_bake_space4_ship.py` — runs it in headless Chrome: no argument → previews in
  `c:/tmp/space4/ship_*.png` (edit `PREVIEWS`); `bake` → writes the sheet.
- `space4.ship.js` — GENERATED, ~47 KB: `window.SPACE4_SHIP = {cw, ch, ppu, yaws:
  [15, 40, 65, 90], legs: 4, el: 22, cellW, cellH, src}` — a webp data URL (so the
  canvas is never tainted on file://) holding the ship at four yaws (15° = the
  cruising three-quarter view … 90° = nose-on) and its landing legs alone (the
  ship held out of that frame, so the legs can grow from under it). **Loaded by
  space4.bg.js from beside its own file** (`SHIP_BASE` = `document.currentScript`
  at load; `loadShipSheet`) — it is NOT an orphan. The ship never comes before
  the sheet is in (`ship().ready`).
In the game (`drawShip`): the frame nearest `S.yaw` is drawn, mirrored past 90°,
so a change of direction is a real TURN (the yaw runs 15° ↔ 165° at 340°/s, the
nose swinging toward the viewer); three mip levels of the sheet keep a small
ship from shimmering. Everything live is placed by projecting the model's own
points the way the bake's camera does (`prj(x, y, z, yaw)`, orthographic, 22°
above): three ion flames behind the stern and the pods along the projected
exhaust direction (they shorten as it turns), engine glows, the fin tips
blinking in turn (rose · cyan), the nose lamp, the belly lamp and the landing
beam, the cabin glow while it rests, the legs' frame grown from the belly under
the hull. A tap in flight is now a loop the loop. The ion trail is a thin bright
streak over a soft glow, four stretches by age (cyan → violet → rose). Sizes:
cruising 0.2 M long, landed 1.7 × the world's radius (0.09–0.15 M). No gradient
is built per frame and the sheet's pixels are never read
(`test_the_starships_visit_stays_cheap`, `test_the_starship_is_a_baked_sheet_of_a_3d_model`).
To change the ship: edit the model in `space4_ship_bake.html`, look at previews,
then `bake`; if a part moves, move its point in `drawShip` too.

**Taps** (on the bare sky) show the object's Hebrew fact in the `#gxy-fact`
bubble — the old scene's texts, plus two new ones for the starship (real
spacecraft have landed on the Moon, Mars and even a comet) and the astronaut — and: the black hole → the feeding frenzy (the disk and jets flare,
every grain is yanked in, a space rock spirals in and is drawn into a streak);
Saturn / Earth / a passing world → it spins up; the Moon or a satellite → an
extra lap; a galaxy → it whirls; a constellation → it lights up; a bright star
→ a supernova; the starship → a loop the loop (a hop when it is landed); the astronaut → a somersault; the Sun → a
flare; empty sky → a burst of travellers. The Moon and the satellites have wide
tap circles (easy to catch on the open sky), but one on the far side of its lap
can't be tapped through the globe that covers it: there a tap reaches the Earth
(`reaches()`, v10.36 — before, about one tap in five on the globe's middle named
a satellite nobody could see).

**Hooks** — `window._space4`: `bh`, `gl`, `dust`, `surge`, `taps`, `fact`,
`perf()` (2-D ms per frame, tier, counts), `targets()` (an orbiter carries
`behind`), `hitAt(x, y)`,
`bodies()`, `orbiters()`, `galaxies()`, `constellations()`, `stars()`,
`ship()` (state, landings, landedOn, dives, minHole, rolling, hopping, flags, nextIn), `shipVisit(dive)`,
`astronaut()` (state here · out · away · in, on, visits, nextIn, puffs), `astroLeave()`, `astroCome()`, `comets()`, `nova()`, `rock()`, `tidal()`,
`startNova()`, `startComet(x, y)`, `flare()`, and space2's `passers`,
`passStats`, `movers`, `simulateMovers(sec)`, `spawnAll()`, `simulate(sec)`.

**The loader knows it by name.** A slow scene keeps the loading screen up until
its first frame calls `BG_LOADING.done()` — but `game/js/bg-loader.js` decides
that a scene is slow BEFORE its module exists, from the name tables `SLOW_BGS`,
`LOAD_LABELS` and `LOAD_STEPS`. `space4` is registered in all three; without
that the first switch to the theme left the screen up for its 40 s safety
timeout (a test checks the tables). Any future rename must update them.

The previous scene (`space2.bg.js`, `space2.html`) is LEGACY, unloaded; its
section follows and remains the reference for the black hole.

---

## blackhole.html — the GR black-hole study (standalone, not in the game)

One self-contained WebGL2 file: the physics the space scene's hole came from.
Nothing loads it — open it directly. `space2.bg.js` shares its shader library
(adapted for an off-axis camera, the hole's rotation, a placed Milky Way core
and the old scene's backdrop), so **fix the physics here and port it over**, or
change both.

What it adds over the in-game version:

- **A free camera.** DRAG spins the *hole* itself, trackball-style — disk, jets
  and dust tilt with it while the camera and the stars stay put (that was the
  point: the background must not move). Wheel/pinch zooms (`DEF.dist = 19` r_s,
  eased), SPACE toggles the auto-precession (`SPIN_RATE = 0.11` rad/s → one
  wobble in ~57 s), R resets. `DEF.tilt = 0.2` leans the axis toward the camera
  so the precession sweeps a cone; `CAM_EL = 0.28` is the camera's elevation
  above the hole's rest plane.
- **Higher quality tiers.** `QUALITY` = `low` (0.42×, 130 steps, lite) ·
  `medium` (0.62×, 200) · `high` (0.82×, 280) · `ultra` (1.0×, 400 steps).
  **Default is `high`** (`?q=` overrides). `?q=auto` adapts on the frame-time
  EMA the same way space2 does — down above 27 ms, up below 19 ms after a quiet
  45 s (see the vsync note in the space2 section) — but it never climbs past
  `high`; `ultra` is a deliberate choice.
- **More dust.** `NP = 1000` grains (vs 260), and here they *are* drawn in GL:
  velocity-stretched instanced streaks through the point-mass lens, inside the
  same HDR target, so they bloom. The full-resolution pass makes that look
  right; the in-game low-res pass did not, which is why space2 draws its grains
  on the 2-D layer instead.
- **The same everything else**: Binet-form geodesics, the analytic weak-field
  bend for rays that miss the marching sphere, the Novikov–Thorne disk with
  Doppler beaming + gravitational redshift and two trailing spiral arms,
  volumetric jets, the plasma halo (`HALO_GAIN = 0.11`), the baked procedural
  sky (`bakeSky`, once per resolution change), the radial pre-filter at the
  critical curve (same `traceUV`/`b`-gate code as space2 — keep the two in
  step), HDR → 3-level bloom → ACES, and the 8-bit sqrt-encoded fallback.
- **On-screen stats** (fps · internal resolution · steps · tier · HDR/8-bit) and
  toggles for quality, bloom, spin, dust and jets. The fps figure uses the
  *unclamped* delta, so it reports the truth on a slow machine.

URL params: `?q=auto|low|medium|high|ultra` · `?spin=0` · `?bloom=0` ·
`?dust=0` · `?jets=0` · `?dist=` (r_s) · `?tilt=` (rad) · `?ldr=1` (force the
8-bit path). Test hook: `window.BLACKHOLE` → `view` (`dist`, `phi`, `R`),
`quality`, `hdr`, `fps`, `dust`, `options`.

> Headless verification note: Playwright has no bundled browser on this machine
> — drive system Chrome with `--use-gl=angle --use-angle=swiftshader
> --enable-unsafe-swiftshader`. Software rendering runs at ~1 fps, so the frame
> times and the auto tier (it bottoms out at `potato`/`low`) mean nothing there;
> only the pixels do.
