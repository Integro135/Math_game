# Legacy: reef — `backgrounds/legacy/reef/`

**Nothing in this folder is loaded by the game.** It holds the first two reefs (reef, reef2), kept for reference and for parts worth reusing.
The live scene is in `backgrounds/reef/`.

Files:
- `reef.bg.js`, `reef2.bg.js`, `reef2.html`, `underwater_happy_reef.html`
- `tools/` — `_perf_reef2.py`, `_verify_reef2.py`

> Paths in the text below are written from `backgrounds/` (for example `shared/kit.js`), as in all the background docs.
> The text was one long file until the 2026-12 tidy-up: where it says "above", "below" or "this file" about another
> scene, look in that scene's own folder.

---

## underwater_happy_reef.html — coral reef

Static prerender (`staticLayer`: water gradient, sun bloom, sand, coral garden
via the `paint*` family) + `vigLayer` vignette; everything alive is drawn per
frame between them. The coral garden is built from **rock bases** (`rockBase` —
lumpy boulders, varied colour/shape/height) topped with corals assembled from
**many polyps** (`polyp` corallites): `coralBoulder` (a dome packed with
hundreds of polyps), `coralFingers` (knobbly branching fingers, pale tips) and
`coralPolyPlate` (a disc of concentric polyp rings) — prototyped first in
`reef_coral_lab.html`. The good hand-drawn elements are kept: `paintStaghorn`
(white-tipped branches), `paintSeaFan`, `paintSponges`, kelp, sea stars and the
anemones. All garden corals are **clickable to release eggs** (their x's are in
`SPAWN.points`).

**Unified sea current** (`curX(t)`): one slowly-wandering horizontal value in
~[-1,1] (sign = direction, magnitude = strength, from three slow sines). Every
swaying thing — sediment `MOTES` (drift with it), `KELP`, `GRASS` and the
`ANEMONES` tentacle crowns — leans to this one current (current dominates, a
small per-element ripple on top), so the whole reef breathes with the same
water instead of jittering independently.

**Passing cloud shadow** (`CLOUDSHADE`, `updateCloudShade`/`drawCloudShade`):
every ~40–110 s a soft dark radial blob drifts across (entering off one side,
crossing in ~16–28 s), drawn just before the vignette so it dims **everything**
beneath the surface — the scene gently darkens and brightens as a cloud crosses
the sun overhead. Centred in the upper water column, fading outward and toward
the sand.

**On-screen fish are kept sparse** (~10 free-swimmers + jellies at a time): the
fusilier `SCHOOL` is a single tight shoal (leader + 8 followers), `SHOALS` spawns
2 small groups and `JELLIES` 2–3 bells.

**Fish cruise faster, at varied speeds:** each free-swimmer carries a random
**1.5×–3× speed multiplier** (`sp = 1.5 + Math.random()*1.5`) on its per-frame
travel — the shoals, fusilier school, puffer and butterflyfish pair. The `sp` is
**fixed for the whole pass across the screen** and only re-rolled when the fish
re-enters, so a fish keeps one steady speed entry-to-exit; the giant-flee burst
multiplies on top (the only time it speeds up mid-pass).

**Creatures & systems:** sun `RAYS`, sediment `MOTES`, seep `BUBBLES`, fusilier
`SCHOOL` (leader + 8 followers), `KELP`, `GRASS`, **two seahorses** (`SEAHORSE`
gold + `SEAHORSE2` pink) that **slowly roam the WHOLE screen, not just the
bottom** — each drifts horizontally and wanders up/down across the full height,
bouncing off the edges (`mkSeahorse` factory, `updateSeahorse`); horse-like head
with muzzle/brow/coronet, spiny back bumps, curled prehensile tail, body swaying
with `curX`; same rig drawn via `drawSeahorse(sh,t)`; **tap one for a startled
hop + turn** (`reactT0`),
two `ANEMONES` hosting six clownfish (`NEMOS`),
2 blacktip
`SHARKS`, fish **shoals** (`SHOALS`/`spawnShoal`: small same-species groups of
3–4 — clownfish OR tangs — plus the occasional mixed Nemo+Dory pair; tangs drawn
via the pure `drawTangBody`, clownfish via `drawClown`; Nemo and Dory no longer
travel paired), a bottlenose dolphin **pod** (`DOLPHS` + `POD`,
`spawnPod`/`updatePod`: 1–3 adults in an echelon plus a **baby dolphin** tucked
beside the lead, all travelling together and re-spawning when they cross off
screen), a drifting group of 2–3 pulsing `JELLIES` (translucent domed bells with
scalloped rims + trailing tentacles/oral arms, sharing one drift direction;
they **travel across and exit the screen, re-entering from the far side at a
fresh depth** like the other swimmers),
**5 `CRABS`** scuttling on the sand — **each a distinct species colour**
(red-brown, orange, purple, teal, sandy-yellow via per-crab `pal`; each on its
own patrol range, startle-scuttle on tap), a `PUFFER` that balloons every
~2 min, the butterflyfish couple `BUTTERS` (with heart), a treasure `CHEST`
that opens every ~2.5 min.

**Fish flee from passing giants** (`giantNear()` → `WHALE.active || ORCA.active`):
when a whale or killer whale crosses, the small swimmers (shoals, jellies,
fusilier school, puffer, butterflies) **dash for the edges and stay off-screen
until it leaves**, then return. The **bottom dwellers carry on as usual** (crabs,
sea stars, anemones, flatfish, seahorses).

**Coral spawning** (`SPAWN`, `updateCoralSpawn`/`drawCoralSpawn`): a rare
spectacle (every ~2.5–5 min) where the coral heads release clouds of tiny pale
egg bundles that drift up like reverse snow (wobbling with `curX`, fading as
they near the surface; particle count capped for performance). **Tapping a
coral head** releases a burst of that coral's eggs on demand (`spawnCoralBurst`).
`SPAWN.points` is now a list of `{x, y}` anchored to each coral's actual mount
point — including the **corals raised high on the bommies** (staghorn, sea fans,
tube sponges), so the click-band reaches up from the mount (`pt.y − H*0.16`) and
those raised corals are tappable too, not just the garden corals on the sand.

**Rain** (`RAIN`, `updateRain`/`drawRain`): an occasional shower (every
~1.5–3.5 min, lasting ~12–22 s) seen from below — expanding ring-ripple dimples
pock the surface line while a soft overcast tint dims the whole scene (intensity
ramps in/out).

**Cleaning station** (`CLEANSTATION`, `updateCleanStation`/`drawCleanStation`):
a tiny blue cleaner wrasse (`drawCleanerFish`, with a small eye) hovers over a coral head; **about once every 5 minutes**
(~285–315 s, both first and subsequent visits) a bigger "client" fish (`drawClient`, an **emperor angelfish** — קיסרון הדור —
a dirty fish) swims in and hovers while the cleaner fusses around its
head/flank; its **parasite spots are picked off one by one** (`cleanFrac`,
drawn in the fish's own body frame by `bodySpots`), and once spotless it gives
off a few **twinkle sparkles** (`FXSPARK`/`spawnSparkles`/`drawSparkleShape` —
a reusable 4-point glint), then it swims on. The client is randomly a **tang,
a dolphin, or a shark** (`cl.kind`) — each **reuses the real
`drawDory`/`drawDolphin`/`drawShark` art** (the same rigs as the free-swimming
reef creatures), drawn stationary at the station. The tang is built from the
Dory rig but **recoloured purple/orange** via `d.pal` (so it isn't mistaken for
a real blue Dory; `drawDory` defaults to the classic blue/yellow when no `pal`). A visit can also be **summoned by tapping the cleaner wrasse**
(`spawnCleanClient`). While a client is present a
little **signboard on a post reading "תַּחֲנַת נִיקּוּי"** (with nikud) fades in
beside the station (`cs.signF`, `drawCleanSign`), ringed with **chasing
carnival-marquee bulbs**.

**Poop system** (`updatePoop`): every fish goes once per ~3 min (staggered
starts); the strand trails from the vent, detaches, sinks and fades. State lives
on each fish object (`poopAt`, `poop`).

**Action system** (clicks + random schedule share one path):
- `fishTargets(t)` — every clickable fish with its *live* position and padded
  hit ellipse (`kind`: `shark/dory/buddy/dolphin/puffer/bfly/nemo/school`).
- `doFishAct(h,t)` — per-kind reaction, always with a bubble puff (`FXBUB`):
  sharks **dash** (`dashT`, ×4 speed envelope), tangs & dolphins **dash or
  barrel-roll** (`rollT`, one eased 360°) **or blow a bubble ring** (`FXRINGS`)
  that a curious little fish (`drawMiniFish`) swims right through, puffer
  **inflates on demand** (reuses `puffStart`), butterflies **emit hearts**
  (`FXHEARTS`), anemone clownfish **hide in the tentacles** (`hideT`), the
  school **scatters and regroups** (`scatterT` + per-member `kix/kiy`).
- **School boids parting** (`SCHOOL.avoid`): as the cursor passes near the
  school (`reefMove`, soft & brief) or it's tapped (`doFishAct` `'school'` case,
  firmer & longer), members near that point flow radially around it — the swarm
  opens a hole and **re-merges** as the push decays. (The shark-charge startle
  still uses the full `scatterSchool` burst.)
- **Bait ball** (`SCHOOL.ballF`): a *cruising* shark within ~0.55·min(W,H)
  makes the school tighten into a rotating defensive ball (each member orbits
  the centre, eased form/disperse); it loosens back into formation once the
  shark moves off. A *charging* shark instead trips the panic `scatterSchool`.
- Scheduler: every 4–12 s (`nextFishActAt`) a random fish acts on its own,
  and ~25% of the time it also poops.
- Click = nearest hit fish → its action only. **Pooping is never click-driven**
  — it happens only on the `updatePoop` timer and the random scheduler.
- **Click the crab** → a startled sideways scuttle (`CRAB.actT`): it hops, legs
  scrabble fast and claws raise, fleeing away from the tap.
- **Click a sea star** → an arm wiggle (`STARS`, `drawStars`, `st.actT`):
  travelling-wave arm flex + slight spin + scale pulse. (The two stars are now
  drawn dynamically instead of painted into the static layer.)
- **Click on the open sand** (no fish/chest/crab/star hit, below the sandline) →
  a camouflaged `FLATFISH` (sole) bolts out in a puff of disturbed sand (`FXSAND`,
  `spawnSandPuff`), hops a short distance and **re-buries somewhere else**
  (`startFlatfishDart`/`updateFlatfish`); it sits invisible-ish (alpha 0.5,
  sandy) at rest and turns brighter while darting so the motion reads. It also
  **relocates on its own every ~2–4 min** (`nextAuto`), not only on a click.
- **Tap a jellyfish** → it **flashes/blinks** white (`j.flashT`, a few quick
  blinks fading over ~0.8 s, brightening the bell + glow).
- Extra life: dolphins also **blow bubble rings** (`FXRINGS`) and **surface for
  a breath** every ~minute (arc to the top + white blow mist, `FXPUFF`); a
  *clicked* anemone clownfish **darts out of the anemone for a loop** (`outT`,
  the scheduler keeps the shy hide); a charging shark near the school
  **startles it into scattering**; the **treasure chest opens on click** too
  (`openChest`, shared with its schedule).
- Passing giants (`updateGiant` + `WHALE`/`ORCA`): a **blue whale ~20× the
  dolphin** glides past the surface **rarely, every ~3.7–5.7 min** — mottled back, a **soft
  gradient ventral belly** (feathered, no hard edge — no gray patch) with grooves
  clipped to the body (nothing pokes into the water), and a smooth **pointed
  tail-stock peduncle** + tucked dorsal-fin base so tail + fin read as connected. An **orca ~5×**
  cruises through every ~1.5–2.5 min — bright-white **wavy** belly, a lowered
  reverse-tilt **white eye patch** with a glossy detailed **real eye below it**
  (iris ring + catch-light), gray saddle, towering dorsal. Both drawn behind the
  reef life.
- Passing **boat** (`BOAT`, `updateBoat`/`drawBoat`): a brown **wooden hull**
  glides across the surface every ~70–160 s, seen from below — **solid
  alternating plank bands** (no see-through gaps), waterline glint, a soft shadow,
  a red-&-white **life ring** on the hull, an **anchor** dangling off the bow, and
  a **spinning propeller** at the stern (three blades rotating about a foreshortened
  axis + a blur disc, fed by a shaft, with bubbly prop-wash streaming aft); drawn
  behind the fish. The **whale and boat are mutually exclusive
  and on deliberately far-apart cadences** so they never share the surface: the
  boat won't start while the whale is up, and the whale's scheduler is gated on
  `BOAT.active` too (`updateGiant`'s `blockedBy`); whichever is blocked reschedules
  25–50 s out.

**Game integration notes:** fish cross the whole frame; the calmest region is
the open water **top-center** — good spot for the game column. Sand + corals
occupy the bottom ~15%. Skin direction: aqua glass, sandy-gold accents. The
`#toggle` pause button is harness-only (checklist §5). **Aids variant ready:**
`aids/reef.aids.js` (dolphin number line + pearl treasure chest + coral
garden) — set `aids:'reef'` in the module.

---

## reef2.bg.js — the coral reef, rebuilt from zero (2026-09) — LEGACY, unloaded since v10.27

`window.BACKGROUNDS.reef2 = { skin:'reef', aids:'reef', init({stage}) → cleanup }`.
**This is the 🐠 theme's scene** — `_BG_THEMES` maps `reef:'reef2'` (2026-09-14);
the old `reef.bg.js` is kept in the folder but nothing loads it, and nothing is
shared between them. The reef skin and aids carry over unchanged. Dev harness
`reef2.html`;
verify via `_verify_reef2.py` (stills + fish close-up crops to `c:/tmp/reef2`,
restart leak check, per-section ms via `_reef2.prof()`).

**Design space 1600×900, sand line ~790**, cover-fitted and bottom-anchored
like dubai3 (`S`, `OX`, `OY` map design → screen). The game card sits centre,
so both reef HEROES stand on the sides and the centre is a low sand channel.

**Layers.** `backL` (full-res, painted once per resize): the water gradient +
sun bloom + surface shimmer, the far reef (two hazy planes), the sand with
ripples, then every static element sorted by base-y — rocks, brain / boulder /
staghorn / table / lettuce / mushroom / finger corals, tube & barrel sponges,
giant clams, sea stars, urchins, shells. `foreL` (the bottom band only,
blitted from design y 560 down) holds the elements flagged `fore`. Live, per
frame between them: god-rays (6 soft nested wedges, additive), caustics (a
seamless baked tile scrolled as a pattern, clipped to the sand polygon plus a
faint band above it), the giants, the far fish, the swaying things (sea fans,
soft corals, sea whips, seagrass, the ANEMONES with their clownfish), the
near fish; then the fore band, fore swayers, motes, bubbles, hearts, a ¼-res
vignette. Everything sways to ONE current `cur(t)`.

**Rocks** (`paintRock`): a main blob + 2–4 lumps (`rockBlobs`, nonzero fill),
lit upper-left, grain, pits, turf-algae and coralline crusts, crevices, a dark
underside, and a rim light made per blob as the even-odd sliver between the
blob and a copy shifted down-right (a stroke of the compound path leaked loops
inside). `onRock(R,u)` gives a point on a rock's top for placing corals.

**Anemones** (`buildAnemone`/`drawAnemone`): 90–140 tentacles growing from
random spots on the oral disc, splaying outward, front ones draping over the
column; per-tentacle wobble + the current; colour strings pre-computed once
(`A.pre`). `A.midDraw` is called between the back and front halves so hiding
clownfish are drawn INSIDE the crown.

**Fish** — one renderer `drawFish`, species as data in `SPECIES` (body spline
anchors, tail kind, fin polygons, pectoral root, eye, palette, `pattern(g,P)`).
Local coords: length 1, nose +0.5; `mkWarp(bend)` flexes the rear of the body
with the tail beat; `face` runs −1..1 so turns thin the fish through zero;
pitch follows the heading; pectoral flap; an occasional gulp (`mouth`).
Cast: clownfish (2 per big anemone, 1 in the small: hover, hide in the
tentacles, dart out when the anemone is tapped), Dory (regal tang, palette
marking + yellow tail; tap → dash / barrel roll), the threadfin butterflyfish
pair (the second follows; tap → hearts), two yellow tangs (home boxes kept
ABOVE the anemone crowns), two royal grammas by the rocks, a school of 14
chromis (leader wanders, members hold slots; tap → scatter). Two bottlenose
DOLPHINS (`drawDolphin`) cruise the open water fast and rise to the surface
for a breath every 35–75 s (a burst of bubbles at the top edge; tap → dash /
roll). Two BLACKTIP REEF SHARKS (`drawShark`, home y 250–560) patrol slowly
with a sinuous beat; small fish flee within 150 px (260 while a shark
charges), the school scatters within 220; tap → a charge. A PUFFER
(`drawPuffer`, `F.puff` 0..1) potters by the rocks and balloons — spines out,
slower — every 1½–2½ min and on tap (`inflate`). Three CRABS (`CRABS`,
`drawCrab`/`updateCrab`) scuttle sideways along the centre sand with stepping
legs and raised claws; tap → a startled hop and a fast scuttle. Six SEA STARS
(`STARS`) sit on the sand; tapping one summons RUMI.

**The cleaning station (2026-10).** A bluestreak CLEANER WRASSE (`SPECIES.cleaner`,
`updateCleaner`, z 0.03 so it draws over its client) keeps `STATION` — set by the
layout over the left shelf (`onRock(L1, 0.42)` wide, `onRock(A, 0.3)` narrow),
`side:1` so clients pose toward the open water, clear of the game card. It bobs
its advertising dance (a pitch oscillation layered on after `integrate`, via
`F.basePitch`), harder while a client approaches. `stationTick` turns one fish
SPOTTY every 16–34 s (never more than two at once; `CLIENT_KINDS` = dory, the
butterflyfish leader, the tangs, the grammas, the sharks, with 2–6 spots by kind).
`makeSpots` places them in local fish coords, sized in DESIGN px (a gramma's spots
are as visible as a shark's), inside the body outline (`insidePoly` on the species
body / `SHARK_BODY`), clear of each other; `drawSpots` runs after any drawer in
`drawFishFull`, following the tail flex. A spotty fish roams 6–12 s, then — when
the station is free — goes (`cs:'going'`, `updateClient`, no fleeing), hangs at
`posePoint` head-up, mouth open, facing the wrasse (`cs:'posing'`, it and the
wrasse never startle the polyps or clams), while the wrasse puts its mouth on the
nearest spot (`spotXY`), nibbles ~1 s (the spot shrinks as it fades, `CRUMBS`
sink away) and moves on. Clean → two hearts, it swims off, the wrasse dances.
Tap a spotty fish → it goes next. Tap the STATION (its coral head, the wrasse or the
sign; `stationAt`/`stationTap`) → bubbles, the wrasse dances, the sign flickers, and a
fish turns spotty on the spot and HURRIES over at 2× speed (a spotty fish already
waiting goes first; at most three spotty at once). Hooks:
`_reef2.station()` (incl. `sign:{x,y,w,h,lit}`, `taps`), `_reef2.soil(kind)`, `_reef2.stationXY()` (screen px, for a real tap).

**The neon sign** (`SIGN`, `signBox`/`bakeSign`/`drawSign`): a dark panel on a post
that stands on the station's rock, LEFT of the station (the client poses on the
right), clamped on screen; scaled down on narrow layouts. "תַּחֲנַת נִקּוּי" in
solid neon letters (filled glyphs, not outlines — stroked Hebrew read hollow), a
pink border tube and three bubbles. Dark (unlit glass) between visits; when a
client starts POSING it flickers on (`flick`, ~0.75 s), then blinks while the
wrasse works — the lettering winks off ~0.2 s every 1.2 s, the border pulses, the
bubbles chase — and flickers off when the client leaves. The glow is baked once
per resize with `shadowBlur` into small sprites (base + text + border + 3
bubbles) and re-baked when `document.fonts` settles; a frame is one base blit plus
up to five small additive ones, drawn behind the near fish.

Giants: the blue whale
(2050 long, riding just under the surface at y 232–262; first 60–110 s, then
every 220–340 s) and the orca (950 long; 18–45 s, then 90–160 s), never both,
drawn BEHIND the reef band; fish flee when one passes close. RUMI
(`characters/kpop/chibi-walker.js`, loaded via `BASE` from the module's own directory so
it works from the game and the harness) glides across in FLY mode every 2–4
min, first after 1–3 min (`rumiLayer`, a DOM layer over the canvas;
`rumiPatrol.stop()` in cleanup). Scheduler: a random
fish acts every 4–12 s and ~25% of the time also poops. **Poop gag**: every
fish once per ~3 min (staggered), a short wavy strand trails from the vent,
lets go, sinks and fades — never click-driven. Every action blows a bubble
puff (`puff`).

**Coral life (2026-09-15).** The hard corals stay baked, but every painter
REGISTERS its living parts while it paints (`coralReg`, `polyp`, and the
`WORMS` / `VENTS` / `FRINGES` lists; the registry is cleared and rebuilt with
the still layers on every resize, `PAINT_FORE` tags what belongs to the fore
band). `drawCoralLife` then animates them per frame in a handful of batched
paths (~0.3 ms): **polyps** (brain grooves, boulder domes, table plates,
lettuce leaf-edges, finger caps, staghorn tips) pulse in a slow wave that
travels across the reef — a soft halo under a bright core, four colour
buckets × two passes — and PULL IN (`CORALS[].ret`) when a fish brushes past
(checked every 3rd frame against the fish list) or the coral is tapped, then
creep back out over a few seconds; **christmas-tree worms** are drawn live
(scaled in y by `ext`) and dart into their tubes when their coral is startled;
**sponge openings** breathe (a pulsing `glow` sprite) and let out specks
(`SPECKS`); **mushroom corals** wave a fringe of short tentacles round the
rim; the two **giant clams** are LIVE elements (`CLAMS`, `paintClam(g, K,
open, t)`) — they gape slowly, their mantle spots shimmer blue↔green, and they
SNAP SHUT (`snapClam`) when a fish comes close or on tap, reopening after
~3 s. **Tap any coral → coral spawning**: `spawnCoral` releases a cloud of 40
pink/orange eggs (`EGGS`) that drift up with the current for 7 s. Hooks:
`corals()` (counts), `startle()`, `spawn(i)`, `clam()`, `quality(q)` (`perf().q` reports the live tier).

**Rendering cost.** Measured in the real game with `_perf_reef2.py` (main-thread
work via CDP `Performance.getMetrics`, since headless frame gaps here are
noise): ~8.5% main-thread busy and **~1.8 ms of draw per frame**, against
dubai3 at ~8.5% / 0.9 ms and aurora at ~14% / 1.6 ms (with the coral life of
2026-09-15 on and every hook firing: ~10% / 3.0 ms). Getting there took five
things, each of which matters if the scene is edited further:
1. **The crowns are baked.** Repainting 400+ anemone tentacles every frame was
   a third of the budget. Each crown is now painted ONCE into three layers
   (`col` = column + disc + shadow, `back`, `front`) and the sway is a
   horizontal TRANSLATION of the two tentacle layers while the column stays
   planted (`anemLean`). A *shear* was tried first and was much worse — a
   non-axis-aligned `drawImage` takes the slow rasteriser path.
2. **Blits are snapped to whole device pixels** (`anemLayers`' `snap`, and the
   sway offset). A destination rectangle that lands between pixels is resampled
   instead of copied; that alone was several ms a frame across 12 blits.
3. **No per-vertex garbage.** `smoothPath` used to `.map()` a fresh array of
   `[x,y]` pairs for every outline, twice per animal per frame; it now fills two
   reused number arrays, and `mkWarp` returns ONE reused pair (so a call site
   that needs two warped points at once must take them as scalars via `warpY` —
   see the shark's fin tips and the whale/orca/dolphin dorsals). Mote buckets
   and the live-bubble list are reused too. Heap growth over 18 s: 0 MB.
4. **Loops are batched into single paths**: the whale's 260 mottling ellipses,
   the bubbles (outline / fill / highlight), soft-coral polyps, puffer spots and
   spines, shark gills, seagrass blades.
5. **Tiny fish skip the fine detail** (`tiny` in `drawFish`: under ~26 screen px
   the fin rays, gill arc, pectoral and mouth are dropped) — that is the whole
   14-strong chromis school.

**Fill rate (2026-09-15).** Eran reported the reef "too heavy to render" on
his machine even though the main-thread numbers above matched dubai3 — the
cost was GPU FILL: this scene painted ~9 screens of pixels a frame (18 long
additive ray wedges, three caustic passes, a full-screen vignette blend, water
+ reef as separate full-screen blits) where dubai3 paints ~2–3. Now: the rays
are painted into a HALF-res layer every 4th frame and blitted once (`raysL`,
`drawRays`/`paintRays`); caustics are one pass on the sand plus one faint band
(a second sand pass only ever added shimmer); the vignette is FOLDED into the
three still layers at bake time (`foldVignette`, `source-atop` on the
transparent ones) instead of a per-frame blend; water and reef are
PRE-COMPOSITED into `bgL` and the frame blits that one layer unless a giant is
actually passing between them (`giantOn`); the backing store cap dropped to
1.25× / 2.0 MP. ≈ 4 screens a frame. On top of that a **quality tier** `Q`
(2 full · 1 reduced · 0 minimal) steps DOWN before the loop halves its frame
rate: Q1 refreshes the ray layer every 8th frame, drops the second caustic
pass, the polyp halos, the vent glows and half the motes; Q0 drops rays,
caustics and the coral life entirely. It steps down after 3 s of long frames
(gap > 19.5 ms or cost > 5 ms), climbs back after 12 s of calm at most twice,
and is pinned by `_reef2.quality(q)` (`quality(null)` releases) — the harness
and the perf probe pin Q2 because headless frame gaps would otherwise step it
down on their own. Touch devices start at Q1.

The loop paces itself like the other scenes (renders every 2nd display frame
while frames run long, back to full rate after 6 calm seconds), and the first
1.2 s after init or a resize is EXCLUDED from that decision (`warming`) — the
theme switch paints every still layer at once and that one-off spike used to
latch the scene at half rate for good.

**Steering (fixed 2026-09-17).** A wanderer's goal used to be a fixed 30 px
circle round its target; velocity turns toward the target at rate `turn`, so a
fish whose turning radius (speed/turn — 65 px for a dolphin, 44 for a shark)
is wider than the goal could ORBIT the target forever — Eran watched a dolphin
loop for hundreds of turns. `reached()` now retires a target when the fish is
within a turning-radius-aware goal (`max(30, 1.6·speed/turn)`), or once the
closest approach is behind it (distance growing again inside 200 px), or after
a give-up time scaled to the swim (`tMax` in `newTarget`); the dolphin's
breath run gives up after 8 s, the clownfish hover/dart goals scale the same
way. `_reef2.orbit()` counts how targets were retired (`arrived / passed /
stale`) — after two minutes of swimming `stale` should stay at 0.

Test hooks `window._reef2`: `seek(s)`, `current()`, `counts()`, `fish()`,
`whale(x)`, `orca(x)`, `act(kind)`, `dart()`, `hide()`, `poop()`, `perf()`,
`breath()`, `shark()`, `puffer()`, `crab()`, `crabs()`, `rumi()`, `prof()`,
`pmax()` (worst-case ms per section — what to watch when hunting a stutter),
`profReset()`.
