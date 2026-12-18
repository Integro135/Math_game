# 🐠 The coral reef — `backgrounds/reef/`

The **reef** theme of the game (`_BG_THEMES.reef = 'reef4'` in `game/js/themes.js`). Everything that belongs to this scene only is in this folder.

| What | Where |
|---|---|
| Scene module (the file the game loads) | `reef4.bg.js` |
| Dev harness (open it in a browser) | `reef4.html` |
| Its own rigs | `rigs/` — `jelly.js`, `painted.js`, `painted2.js`, `painted2_dev.html`, `painted_dev.html` |
| Loads from other folders | `../characters/kpop/chibi-walker.js`, `../shared/kit.js` |
| The game's look over it | `game/skins/reef.skin.css`, `aids/reef.aids.js` |
| Tests | `tests/test_reef4.py`, `tests/test_reef_station.py` |
| Dev scripts | `tools/` — `_perf_reef4.py`, `_verify_reef4.py` |
| Earlier versions | `../legacy/reef/` |

> Paths in the text below are written from `backgrounds/` (for example `shared/kit.js`), as in all the background docs.
> The text was one long file until the 2026-12 tidy-up: where it says "above", "below" or "this file" about another
> scene, look in that scene's own folder.

---

## reef4.bg.js — the reef, painted again from scratch to be beautiful (the 🐠 theme, 2026-11, v10.28)

**Two worlds (v10.44, 2026-12-18).** The user: "when the far shadowed corals in the
background are tapped, it moves to the coral world that showed in the background, and the
current world becomes the shadow in the background — with new kinds of fish". The reef is
two places built by `makeWorld('a'|'b')`: world A (the coral garden, cleaning station,
clownfish, turtle/dolphins/shark, whale/orca — unchanged) and world B (the canyon:
pillar/elkhorn/rose/finger/vase/sun corals, wire corals, sea pens, an arch, a moray's den,
a sunken jar; a cast of its own — clown trigger, foxface, powder-blue tang, flame angel,
boxfish, mandarinfish, coral grouper, copperband, firefish, jacks, damsels, Banggai
cardinals, and the rigs in `reef/rigs/painted2.js`: lionfish, moray, garden eels,
blue-spotted ray, cuttlefish, hermit crab, nudibranchs, manta, reef squid; giants: whale
shark, manta flight). Each world stands as the other's far reef: its real reef layer and
plants at rest, one tone, scaled about a far point (`FAR`: in the central channel on wide
screens, in the channel slit on narrow ones). A tap on the visible far reef — after the UI
filter and after everything of the current world that answers taps — starts a 2.3 s
journey composed live from the baked layers (the old world shrinks into its silhouette,
the far one grows into colour, haze and bubbles over the middle); taps are ignored on the
way. The world left behind is parked (clock, cast, flipbooks) and resumes on return. Only
the current world is baked at init; the other's layers, silhouette, cast and books are
made in 5 ms idle slices (`idleWork`), and the far reef fades in when ready. Flipbooks for
both worlds are capped (`BOOK_CAP_MP`); past the cap the parked world's are dropped. Hooks:
`world()`, `travel({instant})`, `travelling()`, `trip()`, `trips()`, `tripHold(p)`,
`far()`, `farXY()`, `hitFar()`, `whatAt()`, `crest(id)`, `farCrest()`, `taps().far`,
`perf().tripMs/idleMax/parkedBooks`; per-world hooks answer for the current world.
Harness: Travel button, world-B visitor buttons, `_reefStop()`/`_reefStart()`. Tests:
`tests/test_reef4.py` (`TestTwoWorlds` and the two-world cases in the other classes).
Known limits: on a narrow screen the far reef is a small dark mass in the channel slit — a
tall game card can cover it (a reload always starts in world A); the sea-fan sprite box
was widened (300→372) for world B, so world A's fans are slightly fuller at the sides.

Theme `reef` → `reef4` (`_BG_THEMES`). Harness: `reef4.html` (seven hour keys,
Pause, Fast ×20, Q2 / Q1 / Q0, Turtle, Dolphins, Shark, Whale, Orca, Clean,
Trick, Poop, Restart — it pins quality 2); stills: `_verify_reef4.py`; cost:
`_perf_reef4.py`; tests: `tests/test_reef4.py`, `tests/test_reef_station.py`.
Asked for with "the new one is much less beautiful than what it was before.
make it from scratch … as beautiful as possible" — reef3 (v10.27) was cheap to
draw but flat: lilac rocks, a few candy corals, big cartoon fish. reef4 keeps
reef3's ENGINE (one baked picture, flipbooks, bent-frame sway books, the hour
as a gradient) and replaces ALL of the art; reef3's files were removed (it was
never committed). The hero rigs in `reef/rigs/` are the same ones.

**The picture** (all of it baked, so its richness costs nothing per frame):
- *Water*: a deep blue gradient broken by soft noise clouds, a sun bloom, long
  soft rays laid in `screen`, a skin of wavelets, darker far corners.
- *Two far planes* of reef silhouettes in the water's own colour, softened.
- *Sand*: ONE sheet (`bakeSand`) — dunes with a lit back and a shaded lee, short
  broken ripple marks that get finer with distance, rubble and shells. The
  picture takes the sheet twice (behind the reef, then its front strip over the
  reef's feet), so there is no join; the reef's contact shadow goes on last.
- *Two reef masses* frame a channel of sand under the game card (`LEFT`,
  `RIGHT`, each a height profile): piles of lumpy limestone boulders
  (`boulder`: warm lit cap → deep blue underside, noise + grain textures, pits,
  cracks, ragged crusts of colour), and on them ~170 painted colonies —
  `cBrain`, `cTable`, `cStag`, `cPlate`, `cTube`, `cBarrel`, `cBubble`, `cMush`
  — placed as HEROES (`HERO_L` / `HERO_R`: kind, u across the mass, v down its
  face, size, colour) plus small fillers on the remaining boulders. Everything
  is y-sorted, then the whole reef layer is lit at once (`lightReef`: depth
  shade, sun side, a still net of caustics, a wash of the water's colour).
- *On the floor* (`paintFloor`): two anemones, two giant clams, the chest, sea
  stars, urchins, coral heads on their own lumps of rock, tufts of seagrass.
- Every painter takes a bundle `B = { g, e, m }`: the picture, the night's own
  light (emissive, half size) and the mask of where moving light may fall
  (quarter size) — one pass paints all three.

**What moves, and what it costs**
- *Swaying things* (`PLANTS`, `ANEMS`): lace sea fans, soft-coral trees, sea
  whips, plumes, grass, anemones (a back and a front sprite — a hiding
  clownfish is drawn between them). Each is painted once and bent into 15
  frames (`swayBook`); on screen it is one blit.
- *Moving caustics* (`drawLit`): the caustic tile scrolled twice into a
  half-size layer and cut by the mask (`destination-in`), refreshed every 2nd
  frame (4th at Q1), laid over reef and sand in `lighter`.
- *Rays* (`drawRays`): two baked fans cross-fading (one at Q1, none at Q0).
- *The hour*: one gradient strip over the frame (`gradeL`, `L.ovA`); at night
  the emissive layer is added in `lighter` (points of light on the polyps), the
  jellyfish, the sign and the plankton are drawn after it.
- *Two blurred foreground corners* (dark coral close to the eye).

**The fish** (`paintFish`, species as data in `FISH`): painted the way the reef
is — a body profile per species, back → flank → belly colours, the markings
clipped to the body (`PAT`), a faint net of scales, a shaded belly and a sheen
along the back, fins as membranes with rays and coloured rims, an eye with an
iris. Species: clownfish, regal tang (`dory`), yellow tang, emperor angelfish,
threadfin butterflyfish, moorish idol, parrotfish, royal gramma, anthias,
chromis, fusilier, cleaner wrasse. A fish's loop is baked as a flipbook; the
body's S-bend is put in afterwards strip by strip (`warp` in `bakeOne`).
`fishBook(kind, haze)` also bakes a hazed copy for the FAR school (fusiliers,
layer −1, drawn before the rays). Layers: −1 far school · 0 the chromis behind
the fans · 1 bottom dwellers · 2 fish and visitors · 3 what glows.

**The larger creatures, repainted (v10.32)** — `reef/rigs/painted.js` (one file,
seven creatures; dev sheet `reef/rigs/painted_dev.html`: every creature large
and in motion, click = every trick, `#still` freezes the swim). The cartoon
rigs it replaces (`turtle / dolphin / shark / octopus / seahorse / crab /
puffer.js` and their dev pages) were removed; `jelly.js` stays. Same contract
(`window.<Name>Rig = { draw(ctx, L, t), BOX, LEN, FRAMES, ACT_SECONDS, COATS,
mouth(L) [, STRIDE, CPS, BOX_PUFF, siphon(L)] }`, the cruise look a pure
function of `L.wt`), so the flipbooks, tricks and visitors needed no change.
Painted like the fish: real proportions, colour from back to belly, light from
above, a glossy `eye()`. Turtle (scutes with pale hearts and seams, wing-like
flippers that row; trick: it waves), dolphin (tail stock and flukes beat up and
down; it chatters), blacktip shark (black tip on every fin, a clean white belly
line, gill slits; a grin), octopus (origin = the rock under it; eight arms
built by `arm()` — out from under the head, along the rock, the tip coiled —
suckers beneath, eyes with a level pupil; it flings its arms wide), seahorse (a
chain of beads with armour rings, crown, fluttering fin, coiled tail; it bows),
crab (front view, eight stepping legs, claws that snap), pufferfish (`L.puff`
blows the boxy fish into a ball of spines). In reef4: `RIG_FILES` loads
`painted.js` under the name `TurtleRig`; the octopus stands at `OCTO.y + 5·s`
and its hit box is centred `0.4·len` above the rock.

**The cast** (wide: ~47; phone: ~27): clownfish at their anemones, the regal
tang, a butterflyfish pair, yellow tangs over the crests, the emperor angelfish,
a moorish idol pair, the parrotfish, grammas along the reef's faces, a cloud of
anthias over the right-hand crest, the chromis school, the far fusiliers, the
cleaner wrasse; rigs: octopus (on a ledge reserved for it: the `'octo'` hero
slot), seahorse, pufferfish, crabs, jellyfish; visitors (turtle, dolphins,
shark) and giants (whale, orca). Steering, target retirement, the cleaning
station (anchored on the table coral tagged `'station'`; the neon sign
"תחנת ניקוי" on a short post beside it), tricks, the poop gag, taps, the
governor and the quality tiers are reef3's, unchanged in behaviour. New: bubble
vents (the chest, a barrel sponge, tube sponges) let a thread of bubbles go.

**Measured** with `_perf_reef4.py` (headless Chrome, 1280×800 at DPR 2,
everything busy, 52 creatures; main-thread work via CDP since headless frame
gaps are noise): reef4 5.4 % busy, ~1.1 ms of script per frame, 84 blits, 4.9
screens of pixels (Q1: 4.0, Q0: 2.6); reef2, the old reef: 10.7 % busy, 2.6 ms.
In the game: 5.2 % busy, 0.9 ms per frame — the same as the other scenes.

**Traps**
- Anything standing still next to a tap target steals its taps: a rig's hit
  box is wide (`hitActor`). The seahorse has its own blade of grass, clear of
  the anemones, clams and chest — keep it that way (the tap tests wait for a
  target to be free, with a margin, and time out if it never is).
- `ANEMS` is rebuilt on every bake: actors keep `anemI` and are re-bound after
  a same-width resize.
- The emissive layer wants POINTS (`emitDots`), not outlines: ring strokes at
  full strength read as neon signs.
- Debug sheets by URL hash on the harness: `#corals`, `#sway`, `#fish`.
- Sources are kept as parts (`c:\tmp\reef4\parts\q*.js`, joined by `build.py`);
  the module in the repo is the single source of truth.

Hooks `window._reef4`: the same set as reef3 had — ready / baked / tod / setTod
/ setSpeed / phase / look / time / quality / auto / taps / actors / fish /
counts / act / visit / giant / giantNow / station / soil / orbit / poop / poops
/ clams / chest / bubbles / particles / stationXY / signXY / anemXY / clamXY /
chestXY / starXY / coralXY / sunXY / waterXY / hitAt / layout (now `left`,
`right`, `sun`) / perf / rumi / trio / rumiLayer. The K-pop trio (rumi, zoey and mira)
swims past together in a loose V every 2–4 min; a sea-star tap summons them (`trio()` = `rumi()`).
