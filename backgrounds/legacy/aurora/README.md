# Legacy: aurora — `backgrounds/legacy/aurora/`

**Nothing in this folder is loaded by the game.** It holds the two earlier ice worlds (aurora, aurora2) and the polar-bear workshop, kept for reference and for parts worth reusing.
The live scene is in `backgrounds/aurora/`.

Files:
- `aurora.bg.js`, `aurora.html`, `aurora2.bg.js`, `aurora2.html`, `polar_bear.html`
- `tools/` — `_perf_aurora.py`, `_perf_aurora2.py`, `_verify_aurora.py`, `_verify_aurora2.py`

> Paths in the text below are written from `backgrounds/` (for example `shared/kit.js`), as in all the background docs.
> The text was one long file until the 2026-12 tidy-up: where it says "above", "below" or "this file" about another
> scene, look in that scene's own folder.

---

## aurora2.bg.js — the ice world of 2026-11 (LEGACY, unloaded since aurora3 took the ❄️ theme in 2026-12; v10.30)

**LEGACY.** Nothing loads this file any more: `_BG_THEMES.frozen` is `aurora3` (the section
above), which shares no code with it; `tests/test_aurora2.py` was deleted with the switch. What
follows describes the file as it stands on disk (harness `aurora2.html` still runs it).

Theme `frozen` → `aurora2` (`_BG_THEMES`); skin and aids are still the ❄️
theme's (`frozen`). Harness `aurora2.html` (the same buttons as aurora.html);
stills `_verify_aurora2.py`; cost `_perf_aurora2.py`; tests
`tests/test_aurora2.py` (11 — the scene had none before). Asked for with
"Recreate ice world from scratch. Make it as beautiful as possible."

**What is carried over, untouched.** The CAST and the engine are
`aurora.bg.js`'s, copied VERBATIM by line range (`c:\tmp\ice\build.py` checks
each range against the text it must start with): the harbour seals and their
acts, the orcas in the channel, the two princess sisters (`characters/princess/princess.js`),
the snowman (`characters/olaf/olaf.js`, a DOM rig on its own layer), the polar bear and
her cub, the igloo's fire and its arctic fox, the palace's live lights and its
lightning storm, shooting stars, snowfall, mist, the layer scheme
(`skyL · auroraL → auroraLo → reflL · midL · foreL`), the pacing loop, the
taps and every hook. All of that is documented in the `aurora.bg.js` section
below and still holds. The hook is now `window._aurora2`.

**What is new — everything that is painted** (parts `c:\tmp\ice\parts\a*.js`):
- **The sky** (`paintSky`): a deep gradient that pales to teal at the horizon;
  the Milky Way as gas — flat colour laid as a soft ellipse, then CUT by a
  tiling fbm noise tile (`noiseTiles()`: `soft`, `wisp`, `lane`, `grain`) with
  `destination-in`, a dust lane carved with `destination-out`; veils of violet
  and teal; ~3,000 dust stars in five tints, half of them along the Milky Way.
  Seeded (`mulberry`), so a resize repaints the same sky.
- **The aurora** (`drawAurora`): the same three curtains and the same noise,
  but each ray is drawn ONE PIXEL wide into a narrow strip (`AUR_N` = 168
  columns) and the strip is stretched across the sky with smoothing — a curtain
  is silk, not a picket fence. ~500 one-pixel blits every other frame (the old
  one: 360 wide hard-edged columns). New colours: a crimson crown on the main
  curtain, a rose-violet high veil.
- **The ranges** (`range`): summits and saddles joined by a jagged skyline; the
  whole massif is laid in shade, then every peak gets its MOONLIT FLANK (from
  the summit down the right-hand skyline to the saddle and back up a zigzag
  ridge), spurs on both flanks, a noise texture and haze toward the foot
  (`source-atop`, so only what is painted takes them), a lit crest. Three
  ranges (far, near, snowy foothills), then the aurora's green on the high
  snow and a line of small firs along the far shore (`fir`).
- **The ice palace** (`paintCastle`): the same silhouettes (the live effects and
  the lightning read `CASTLE.spires / tips / lights / door / box`), repainted
  as crystal prisms of three faces with snow on their ledges, warm lancet
  windows, an arcade in the wall, two flying bridges, two outer turrets, a
  great gate drawn over the central spire.
- **The lake** (`paintLake`, the old painter with a new ground): cloudy ice —
  three noise tiles laid in `soft-light` / `overlay`; the ranges and the palace
  mirror in it more strongly (0.36).
- **Icebergs** (`iceberg`, same outlines so the seals' ledges fit): blue
  glacier ice, facets as gradients lit toward the moon, melt grooves, a light
  inside, a noise texture, snow lying on every ledge.
- **The near shore** (`paintFore`): the same bank profile (the walkers stand on
  it), a far drift in shade, hollows and crests, the snow's grain, and firs
  under snow at both ends of the shore.

**The animals, repainted (v10.31).** v10.30 carried the animals' drawing over
unchanged and Eran's verdict was "All the animals looks the same … Make them
look best". Their poses, acts and schedules are still the old code's, but every
draw function is new (parts `a60`–`a64`), each built on cached gradients
(`lgc`) so a frame creates none:
- **Seals** (`drawSeal`): a plump body, silver above and cream below, mottled
  with spots and pale rings; paddle flippers with their digits; a round head
  that grows out of the neck, a pale whisker pad, long whiskers, a big wet eye.
- **Orcas** (`drawOrcaBody`): glossy black catching the moon and the aurora;
  the white chin, belly and the flank patch sweeping up toward the tail; the
  eye patch; the grey saddle; a tall fin with a lit leading edge; a broad
  paddle of a flipper; notched flukes.
- **Polar bears** (`bearLeg`, `drawBear`): ivory fur shaded blue beneath; a
  high rump and a long neck that melts into the shoulders (its fill fades out
  toward the body, so there is no seam); a small head with a long arched
  muzzle; legs with a broad thigh narrowing to the knee and wide furry paws
  with dark claws.
- **The arctic fox** (`drawFox`): a thick white coat, a soft brush with a pale
  tip, slender legs with dark feet, a pointed muzzle, ears lined with grey, an
  amber eye — and a real SITTING pose (haunches, upright body, the brush lying
  along the ice) instead of the trotting body tilted.
A dev hook `_aurora2.sheet(true)` paints every animal large over the scene
(`drawSheet`): judge the art there, not at 40 px in the scene.

**Why the first two mountain painters were dropped** (worth knowing before
trying again): painting a range per pixel from ridged noise lit by its slope
gave crumpled foil at high frequency and draped curtains when the noise was
drawn out downhill — it never read as a mountain. A mountain reads from its
two-tone structure (a bright flank and a shaded one meeting at a ridge), which
is drawn directly here; noise is only the texture on top.

Cost: unchanged in kind — the static layers are painted once per resize, a
frame is the same list of blits as before (in the game: ~1.3–1.6 ms of script
a frame in headless Chrome).

---

## aurora.bg.js — AURORA & ICE (LEGACY art, unloaded since v10.30 — its cast and engine live on in aurora2)

A polar night over a frozen lake. **It replaced `frozen.bg.js`** as the ❄️
theme's scene and REUSES that theme's skin and aids, so the wiring was a
one-word change: `_BG_THEMES.frozen → 'aurora'` (themes.js). Registers
`window.BACKGROUNDS.aurora = { skin: 'frozen', aids: 'frozen', init({stage}) →
cleanup }`; `THEMES.frozen`, `body.theme-frozen`, the ❄️ menu button and the
toggle-cycle entry are unchanged, and `game/css/themes.css` carries the
`body.theme-frozen #bg` load-flash gradient (now the aurora night sky).
Mostly canvas, plus ONE DOM layer for Olaf (see below).

**The picture:** a deep indigo sky with a faint Milky Way and ~320 stars (the
bright ones twinkle, the brightest with a cross flare), a full moon with an
ICE HALO (22° ring, faintly rainbow-edged) top right. THE AURORA: three
curtains — a bright green main arc with a sharp lower edge fading to teal and
violet, a cooler cyan arc, a faint pink/violet veil above — drawn as ~450
vertical rays per frame whose brightness, height and position follow layered
value noise (`fbm`): folds, drifting rays of uneven width (domain-warped), a
slow pulse. Rays are drawn at half resolution with additive compositing; a
1/8-res copy upscaled on top is the bloom. Below: two snow-capped ranges
painted as shaded HEIGHTFIELDS (4-octave rocky skyline, lighting from the
2-octave massif shape so flanks shade in wide moonlit sweeps, a snow line
that whitens with altitude; every 1-px column an opaque pre-mixed gradient —
no seams), distance haze on the far range; a wide FROZEN LAKE (pale far shore
→ deep ice, sheen bands, frost speckle, long translucent cracks with shadow
twins, drifted snow patches) carrying a dim compressed mirror of the ranges
and a smeared additive mirror of the aurora; faceted ICEBERGS (two apexes of
facets, fracture lines, a cyan translucent core, aurora light through the
base, moonlit rims, a moon shadow on the ice, frost at the foot, a faint
mirror) plus shards along the far shore; wind-sculpted snow banks in the
foreground; low mist drifting over the far shore; gentle snowfall with a
gust; ice sparkles; the odd shooting star; a cold vignette.

**The figures:** an ICE CASTLE on the far shore (five crystal spires with
tiered collars, glowing windows, a shadowed left face and moonlit right edge,
walls with a crenellated crystal top, a grand stair and a glowing great door;
painted into the mountain layer so it MIRRORS in the ice). An OPEN CHANNEL of
dark water cut through the ice (jagged bright rims, a depth shadow under the
far edge, ripples, a brighter aurora mirror than the ice) where two ORCAS
cruise and porpoise: the dorsal fin cuts the surface, the back rolls up with
a spout, a faint body shows through the water below the surface line, and
every ~25 s one BREACHES with a splash and a ring (`breach()`); they turn at
the screen edges and pick a new lane. Three harbour SEALS lounge on flat
ledges of the icebergs (raised heads that look about, blink, bark, a flipper
flap, a slow breath, a shadow on the ice). THE PRINCESS is the low-poly
paper-art princess from `characters/princess/princess.html` (Flat Kingdom style; pen by
acupajoe.io), packaged as **`characters/princess/princess.js`** (`window.PrincessArt =
{ svg, viewBox, bbox, feetY, centerX }`) and injected on demand with a script
tag. Pose FRAMES are built by injecting `transform="rotate(…)"` into her
`Left_Arm` group — three arm swings for the walk, one raised arm for the cast —
and rasterized through `<img>` data URLs, then drawn on the canvas like
everything else: she walks the snow bank with a bob, a lean, an arm swing and
a breath, flips at the edges, and every 11–19 s stops, raises her arm (a cold
glow in the hand) and conjures a swirl of snowflakes (`cast()`). To restyle
her, edit the SVG in `characters/princess/princess.html` and re-run the packaging step
(the svg string in princess.js is the html's `<svg>…</svg>`, minified) — the
packaging step is **`characters/princess/_pack_princess.py`**, which also moves the left
hand's polygons into the `Left_Arm` group so the palm travels with the raised
arm. There are TWO SISTERS: the original brunette and a younger BLONDE sister,
the same SVG recoloured at frame-build time (hair, a rose gown with icy trims,
pink tiara gems, blue eyes); they turn at the edges and when they meet.

**OLAF** strolls the foreground snow bank — the pure-CSS rig from
**`characters/olaf/olaf.js`**, lifted VERBATIM out of the old `frozen.bg.js` (its design
source is still `backgrounds/characters/olaf/olaf.html`; the SCSS was hand-compiled and scoped
under `.fzo`/`.fz-olaf`). He is the one figure that is not canvas: he mounts as
a DOM layer over the scene canvas, so the stage holds three layers — **scene
canvas · Olaf (DOM) · fx canvas** — and the snowfall + conjured snowflakes draw
on that top canvas so snow falls in FRONT of him as it does the others. His
walk cycle (stepping feet, swinging twig arms, rocking head) is the rig's own
CSS, switched by the `fzo-walk` class; the crossing is a transform this scene
drives, and he pauses every 13–24 s. Click him → a happy HOP (animated on the
inner `.fzo-a`, so the walk keeps playing underneath) + a burst of snowflakes
(`hop()`). NOTE: the game page is RTL, where an absolutely positioned box with
auto offsets takes its static position at the RIGHT edge — the Olaf layer sets
`direction:ltr` and the wrapper an explicit `left:0;top:0`.

**More life:** a POLAR BEAR mother and her cub amble across the ice (heavy
four-legged gait, swaying head, a stop to sniff the ice; the cub trots to
keep up, `sniff()`); an IGLOO of snow blocks sits on the far ice with a warm
light in its tunnel (static, in the lake layer); the MOON is big and detailed
(maria, craters with lit rims, limb darkening, a soft glow — no halo ring;
painted once into a small canvas); the seals ROCK on the ice, wiggle their
tails and WAVE a flipper on a slow rhythm or when clicked (`wave()`). CLICKS
(document listener, UI filter): the AURORA BAND — the top ~36% of the sky —
→ a SURGE, brighter and faster curtains for ~5 s (`surge()`); the ICE CASTLE →
a **LIGHTNING STORM** (see below), which does NOT surge the aurora, the two
being deliberately separate; a princess → she casts; a seal → it waves (and may
start an act); a bear → the mother sits / the cub stands. Clicks are tested in
that order and each one returns, so a hit never falls through to the sky.

**Everything acts:** the SEALS run a little state machine (an act every 7–15 s,
also on click): a belly-up ROLL with wiggling flippers, a GALUMPH hop along the
ledge, a CLAP + bark, and a DIVE — a slide down the iceberg into the channel
with a splash, a swim out and back with the head bobbing above the water line
(clipped, with a wake; drawn behind the icebergs), and a hop back onto the
ledge with drips (`dive()`, `roll()`). The BEARS act too: the mother SITS up on
her haunches to watch the sky, SHAKES snow off (fur flecks fly) and SNIFFS the
ice; the cub belly-SLIDES across the ice with a spray, STANDS up on its hind
legs, shakes and sniffs (`sit()`, `slide()`, `sniff()`). The IGLOO's doorway
firelight flickers and spills on the snow, smoke curls from its chimney hole,
and an ARCTIC FOX trots out every ~20–35 s, sits to look about (head turning,
tail wagging), and trots back in (`fox()`). The CASTLE's windows flicker each on
their own rhythm with the odd blink, the great door breathes light, the spire
tips twinkle, a sheen of light sweeps across the crystal, and a pennant waves
from the tallest spire (its lights/tips/spires are recorded while painting).
**Click the castle → a LIGHTNING STORM**, ported from
`success_screens/success-lightning-storm.js`: five strikes over ~1.3 s, each
bolt built by MIDPOINT DISPLACEMENT (`genBolt`) and drawn as a wide soft halo
plus a bright core (`drawSegs`), with a secondary branch, a soft radial flash
at the impact point, a spray of sparks and a brief white screen flash. Here the
bolts are aimed at the castle's own SPIRE TIPS and its windows blaze with each
hit (`castleBlaze`). Drawn on the fx canvas, above everything (`lightning()`).

**Shooting stars** are frequent: one every 1.8–5 s, and about a third of the
time they arrive as a staggered burst of two or three.

Layers: skyL · auroraL (½-res, redrawn every OTHER frame) → auroraLo (⅛-res
bloom) → reflL (⅛-res, the lake's mirror of the aurora, rebuilt with it) ·
midL (static: ranges + castle + ice + channel + igloo + the ranges' dim mirror)
· foreL (static: icebergs, shore, drifts); per frame: orcas (clipped above /
faint below the water line), seals, bears, the princesses + Olaf, snow.

**Performance** (`_perf_aurora.py` — CDP main-thread metrics + the scene's own
`_aurora.prof()` per-section timers; headless frame gaps are meaningless here):
the first cut cost 16% main-thread busy / 4.1 ms of script per frame and
composited ~14 full-screen blits at DPR 2. Now: 9.4% / 1.8 ms and ~6 blits at
DPR 1.5. What changed — the aurora curtains re-render every other frame (120
columns, a 4096-entry hash table instead of `sin()` in the noise); the two
static mid layers and the ranges' flipped mirror became ONE prebaked layer;
the aurora's seven flipped full-screen mirror blits became one ⅛-res layer
rebuilt with the aurora and blitted once; the figures' gradients are memoised
(`lgc`/`rgc`, cleared on resize); castle window/tip glows and the mist are
sprites; the moon glow is baked; the igloo firelight flickers via
`globalAlpha` on cached gradients; the princess SVG frames are rasterised once
per size into bitmaps (drawing an SVG `<img>` to canvas re-rasterises every
frame); fewer stars twinkle. Gotcha from the DPR cap: the mountains' 1-px
columns must be ONE DEVICE PIXEL wide and snapped to the device grid — at a
fractional DPR a CSS-pixel column straddles device pixels and its
anti-aliased edges read as vertical hatching.

A second pass went after the GPU side, which those main-thread numbers do not
show at all (six full-screen blits at DPR 1.5 on a 1920×1200 window is ~31 MP
of fill per frame). (1) The backing store is now capped at ~2.4 MP as well as
1.5× (`pickDPR`, unicorns3's) — a 1920×1200 window lands on ~1.0×, which alone
cuts every fill by 2.2×. (2) `layerBounds` measures, once per resize from a
48×192 thumbnail of each static layer, the rows it actually paints AND the row
from which it is opaque to the bottom; `band()` then blits each layer over
just that stripe — the sky stops where the mountains become opaque (413 of 800
px), the mid layer starts at its highest ridge (200), the lake mirror is drawn
only in the lake. The foreground is the exception: its vignette covers the
whole screen, so it still costs one. (3) The curtains live in a layer only as
tall as they hang (0.46 H, a WINDOW on a full-height coordinate space via
`hDraw`), and the bloom is folded into that layer, so the sky takes ONE partial
additive blit where it took two full-screen ones. Total per-frame fill: ~6
screens → ~2.1. (4) The rAF loop paces itself like unicorns3 — while frames run
long (gap > 21 ms or cost > 7 ms) the canvas renders every 2nd display frame
and returns to full rate after 6 quiet seconds; touch devices start there.
`_aurora.perf()` → `{dpr, fdpr, halfRate, gapEma, costEma, frames, drawn,
bands}`; `_aurora.prof()` / `profReset()` remain for the next pass.

The other half of that pass was NOT in the canvas: `frozen.skin.css` still had
`backdrop-filter:blur(5px)` on `.glass` and `.card`. A backdrop blur over a
scene that repaints every frame makes the compositor re-blur the panel every
frame — it is the most expensive thing you can put over an animating canvas,
and the space / unicorns / reef / dubai / maldives skins had already all set
`backdrop-filter:none` for exactly this reason. Frozen now does too, with a
deeper fill (`.card` .72→.55) so the equation stays crisp. Headless Chrome
cannot measure this (its compositor is not the user's GPU); the trace shows
23% more `Commit` time with the blur on. Test hooks: `window._aurora =
BACKGROUNDS.aurora._test = { intensity(v), snow(on), wind(v), shoot(),
cast(), breach(), surge(), wave(), sniff(), dive(), roll(), sit(), slide(),
fox(), hop(), lightning(), busy(), princess(), orcas(), bears(), olaf() }`
(`busy()` reports `{strikes, surge, castleBox}` — handy for checking that a
click routed where it should). Dev harness: `aurora.html` (Aurora bright /
calm, Snow, Wind, Shooting star, Cast, Breach, Surge, Wave, Dive, Bears, Fox,
Lightning, Restart). Verify via
`_verify_aurora.py` (default / cast+breach / bright stills to
c:/tmp/dino_rigs + a double-restart leak check).
