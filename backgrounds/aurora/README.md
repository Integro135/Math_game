# ❄️ The crystal kingdom (the ice world) — `backgrounds/aurora/`

The **frozen** theme of the game (`_BG_THEMES.frozen = 'aurora3'` in `game/js/themes.js`). Everything that belongs to this scene only is in this folder.

| What | Where |
|---|---|
| Scene module (the file the game loads) | `aurora3.bg.js` |
| Dev harness (open it in a browser) | `aurora3.html` |
| Its own rigs | `rigs/` — `animals.js`, `cast.js`, `land.js`, `parade.html`, `people.js`, `sky.js`, `world.js` |
| Loads from other folders | `../characters/anna/anna.art.js`, `../characters/elza/elza.art.js`, `../characters/olaf/olaf.js` |
| The game's look over it | `game/skins/frozen.skin.css`, `aids/frozen.aids.js` |
| Tests | `tests/test_aurora3.py` |
| Earlier versions | `../legacy/aurora/` |

> Paths in the text below are written from `backgrounds/` (for example `shared/kit.js`), as in all the background docs.
> The text was one long file until the 2026-12 tidy-up: where it says "above", "below" or "this file" about another
> scene, look in that scene's own folder.

---

## aurora3.bg.js — the crystal kingdom: the ice world made anew (the ❄️ theme, 2026-12)

The user: "remake the ice world with the princesses completely. As beautiful as you can.
It needs to improve significantly" — and, about the snowman: "keep Disney's olaf".

Theme `frozen` → `aurora3` (`_BG_THEMES`); skin and aids are still the ❄️ theme's
(`frozen`, both untouched). Written from nothing: no line of `aurora2.bg.js` or
`characters/princess/princess.js` is used. Harness `aurora3.html` (`?bare` hides the bar; buttons for
the hour, the day's pace, every act, every animal trick and the palace's shows); rigs in
`aurora/rigs/` with a dev page `aurora/rigs/parade.html`; tests `tests/test_aurora3.py`.
Hook `window._aurora3` (= `BACKGROUNDS.aurora3._test`).

**Stage.** Four children, in this order: canvas A (sky, aurora, the lit land and lake,
marks on the ice), canvas M (the cast — a band of the window from design y 380 down),
a DOM `div` with the snowman, canvas B (snow bank, crystal tree, glitter, near snow,
ribbons, speech bubbles). Design space 900 high and 400–2400 wide (`DW`); `FORM` is
`wide` (DW ≥ 1000), `tall` or `phone` (DW < 560). The scene empties its stage on init
and its cleanup removes the canvases, the snowman's layer and style (`#ice-olaf-css`),
the listeners, the hook and `--ice-day`.

**Light.** `aurora/rigs/world.js` and `land.js` paint every still thing three times — `base`
(neutral light), `mask` (where the key light falls) and `glow` (what shines by itself).
`relight()` multiplies the hour's ambient over the base and adds the tinted mask; two lit
layers (the look we leave, the look we come to) are cross-faded, so the whole land costs
two blits a frame and the next look is prepared a slice a frame ahead of time. The day is
240 s (`IceSky.KEYS`): `dusk` → `night` (Milky Way, moon) → `aurora` (the aurora's
height) → `alpenglow` → `morning` (pale polar day, low sun with a halo and sundogs) →
`sunset` → night again; more than half of it is night under the aurora. The cast gets
the same hour by one `source-atop` veil over canvas M. `--ice-day` (0 night … 1 day) is
published on `<html>`; the frozen skin does not use it (its card is dark glass and reads
at every hour).

**The picture.** Sky: gradient, stars and Milky Way, moon / sun, shooting stars, and the
aurora of `aurora/rigs/sky.js` — one-pixel rays in a narrow strip stretched into silk, with
a corona and its reflection in the lake. Land: three mountain ranges with a lit and a
shaded face on every peak, a glacier, a frozen waterfall, the far shore with a log lodge
(lit windows, chimney smoke, a fire) and firs with lights, and the ICE PALACE on its crag
— a stair, spires that glow from inside, windows, lanterns, a beacon on the tallest
spire. The lake is a mirror (the land is reflected under the ice, with cracks and skate
marks), with an open channel of dark water and icebergs along the far side. In front: a
snow bank with glitter and footprints, firs, and a crystal tree. Air: three layers of
snowfall, gusts, diamond dust, breath mist, sparkles.

**The two sisters are ANNA and ELZA** (since 2026-12-18; the user: "put her and Anna into
the new ice background, delete the princesses that are there now"). The scene's first
pair — two princesses drawn in code in `aurora/rigs/people.js` — is gone; the file and its
interface stayed (`IcePeople.draw(g, who, P)`, `POSE`, about 205 units tall, `P.out` with
hands / head / top / mouth), so the director and every act are unchanged. `'elder'` is
ELZA (`elza/`: wings, purple cape, ice-blue dress, the ice magic), `'younger'` is ANNA
(`anna/`: copper braid, bodice, blue skirt, boots) — `IcePeople.WHO`.
How SVG characters get onto a canvas: each art module (`characters/anna/anna.art.js`,
`characters/elza/elza.art.js`, loaded through `RIG_FILES`) holds the figure cut into rig layers;
`people.js` wraps every layer in a small SVG document, loads it as an image (Blob URL)
and paints it ONCE into a sprite at the size it has on screen — asked through
`g.getTransform()`, made again in the background when the window grows by more than 12 %.
The head is made twice (open eyes / shut eyes), Elza's cape 32 times (the in-betweens of
the 9 key shapes of its SMIL wave). A frame is then 8 (Anna) or 13 (Elza) `drawImage`
calls under their own affine maps: arms about the shoulders, legs, skirt (skew + flare),
head, wings (a 10.5 rad/s flap), plait, cape. Nothing is drawn until the sprites exist;
they then fade in over 450 ms (`IcePeople.ready(who)`, `IcePeople.alpha(who)` — the
cast's ground shadow follows the same alpha).
What the picture can and cannot do: the arms are one piece each (the elbow of a pose adds
a third of itself to the shoulder; the range is fitted to the reach of the drawn arm);
Elza's facing arm is the small far one of her three-quarter view, so her near arm follows
it up — she waves and casts with both hands; a pirouette is a paper turn (the picture
narrows to 30 % and comes back mirrored); facing left is the mirror picture; the faces
are painted, so only the blink changes (gaze, smile, brow of a pose are accepted and not
shown). ELZA HOVERS: 9–12 units over the ice with a slow bob, she comes down for a curtsy
or to scoop snow, and where Anna's skates leave lines on the ice Elza leaves a wake of
sparkles (`stepPrincess` in cast.js). Being canvas sprites (not DOM like the snowman)
they are depth-sorted with the animals, the sleigh and the sculpture, and take the hour's
light from the same veil. Dev page: `aurora/rigs/parade.html?show=elder|younger&s=3&t=2.4`
shows every pose.
**Their own light at night** (the user: "Anna and Elza lack brightness — in colour they
are darker than Olaf; can they be more radiant?"). The night's veil dims everything on
canvas M to about half (`tint` alpha 0.46), and the snowman, being DOM, gets none of it,
so beside him the sisters looked dull for the larger part of the day. `relight()` in
cast.js (first thing in `glow()`, right after the scene has laid the veil) takes most of
it off them again: each sister is painted once more on a scratch canvas in device pixels,
everything that stands IN FRONT of her in the depth order is cut out of that picture
(`destination-out`, after a rough box test `rectOf`), and it is laid back over the veiled
one at `LIFT = 0.82` — what is left of the veil (about 8 % at night) still ties them to
the hour. A plain second draw at that alpha would not do: the hidden parts of overlapping
layers would show through. The two riders of the sleigh are lifted the same way, minus
the sleigh's side. Then a soft light of her own goes BEHIND each sister
(`destination-over`: cyan for Elza, gold for Anna, `AURA = 0.3` × how dark the hour is).
By day there is no veil and none of this runs (`_aurora3.state().lifted` = how many
pictures were lifted in the last frame, `lift` = LIFT). The animals, the sleigh and the
sculpture stay in the hour's light. Cost: about +0.3 ms a frame at night.

**Christmas (since 2026-12-18; the user: "add Christmas decorations on the trees and the
houses of the new ice background").** The kingdom is dressed for December, all of it baked
with the land (so it takes the hour's light and is mirrored in the lake) plus one string of
twinkling lamps. The kit is `IceWorld.xmas` in `aurora/rigs/world.js` — `star`, `ball`, `bow`,
`wreath`, `swag`, `beads`, `cane`, `gift`, `gifts`, each called with the painters' `role`:
in `base` it draws in its own colours, in `mask` and `glow` it only cuts a hole in what is
behind, so nothing of the kit shines by itself. Where it hangs: the FAR FIRS (`IceLand.fir`
with `o.deco = 1`: a gold star and one coloured bulb on each light spot; `o.few` for the
small ones), the FOREGROUND FIRS (`o.deco = 2`: gold bead strings, glass balls, candy
canes, a bigger star) with a heap of presents on the right of the snow bank, the CRYSTAL
TREE (`crystalTree(…, { deco: 1 })`: every fourth string ends in a glass ball, a red bow
on the trunk, presents at its foot when the tree is 150 or taller), the LODGE (a wreath on
the door, a garland with bows under the eaves, bulbs along both gable sides, a star on the
peak, presents by the door) and the PALACE (a wreath over the gate and one on each gate
pillar, garlands with bows under four tower collars, along the terrace and down the near
stair rail, a gold star behind the beacon crystal). LAMPS: `lodge()` and `palace()` return
`meta.xmas` (14 and 16 lamps `{x, y, c, r}` in their own units; `c`: 0 gold, 1 red, 2 blue,
3 pink, 4 green, 5 white) and a dressed `fir()` returns a colour with every light spot;
the scene puts them all into the lists the fairy lights already had (`FAIRY` on canvas A,
`FAIRYFG` on canvas B) and draws each as one additive sprite, twinkling in a wave, bright
at night and faint by day. A tap on the palace, the lodge or a foreground fir turns every
lamp up for 2.5 s at any hour (`lampsUp`). Hook: `_aurora3.lamps()` → `{ far, near, up }`.
Not done: lamps are not mirrored in the lake; no garland on the far stair rail. To take
the dress off after the season: drop the `deco` options in `firs()` / the two
`crystalTree` calls, the `gifts` lines and the two `lampsOf` calls in `aurora3.bg.js`, and
make `lodge()` / `palace()` skip their December block.

**Acts** (`aurora/rigs/cast.js` — generator coroutines run by a director with a shuffled
bag, 1.4–3.2 s of rest between acts; the first act is always `wave`):
`wave` (both come to the front and greet), `skate` (one skates a long figure with a
spin or a jump, leaving marks), `duet` (hand in hand, a twirl under the arm, a curtsy),
`magic` (the elder raises an ice sculpture — swan, heart, star or deer — out of the lake;
it melts after 30 s, or sooner after a tap), `ribbon` (she throws a ribbon of aurora
light across the sky, with frost ferns on the ice), `snowball` (a snowball fight, a hit
and a laugh), `snowman` (the snowman flops into a heap of snow and the sisters build him
again), `waltz`, `pet` (the cub or the fox comes to be stroked), `sleigh` (both ride the
reindeer sleigh across the lake and come back), `come` (a tap on bare ice: the nearer
sister skates there) and `react` (a tap on a sister: a curtsy or a twirl with sparkles
and a short Hebrew bubble — "שלום!", "איזה יופי!", "קסם של קרח!" … — while the other
one cheers).

**Animals** (`aurora/rigs/animals.js`; every one has its own life and a tap trick): a polar
bear (stands up) and her cub (slides on its belly, rolls, stands), an arctic fox
(pounces into the snow), two harbour seals on the ice edge (clap, balance a snowball,
dive), two orcas in the channel (breach, spy-hop, tail slap — a tap on open water calls
the nearest one), a narwhal (rises with its tusk), a snowy owl (flies between the lodge's
ridge and an ice perch, "הוּ־הוּ!"), two snow hares, and the reindeer team of the sleigh
(a tap on the parked sleigh starts the ride). Narrow windows drop the second seal, the
second orca and the second hare.

**The snowman** is `characters/olaf/olaf.js`, used exactly as it is (the file is not changed). The
engine mounts it as `.fz-olaf > .fzo-a > .fzo-sc` on its own layer between canvas M and
canvas B and moves it only from outside: wrapper transforms through WAAPI and the rig's
own walk class (`olafApi`: `set`, `hop`, `sway`, `hide`, `pop`, `flop`). He ambles beside
the younger sister, keeps clear of the elder, the sculpture and the petting spot, sways
now and then, and hops when tapped.

**Other taps** (through the game's UI filter): the crystal tree chimes and showers
sparkles; the palace fires its beacon beam with an aurora surge and two or three ice
fireworks; the lodge puffs smoke and sparks; a front fir sheds its snow; the sky gives a
shooting star and an aurora surge at night, a gust of snow by day.

**Fit with the game** (`layout()`): the card covers the middle of the window, so the
sisters' lane is the FRONT of the lake. `wide`: the snow bank is pushed down to a thin
lip (`BDY`) and the sisters (`PS` up to 1.24) stand below the card; with the number pad
docked in the middle (a touch tablet) the lane splits into two zones left and right of
the pad. `tall` and `phone`: smaller sisters on a higher lane; on a touch phone the whole
world is lifted (`LIFT`) and the lane ends just above the pad (the pad is the bottom 176
css px), so that they stand between the card and the pad. A very tall card (long word
problems) can still cover their heads for a while, and on a short phone (667 px high)
the card reaches the pad, so they are seen only through the card's glass.

**Hooks** `_aurora3`: `ready`, `tod`, `phase`, `look` (`name, day, aur, stars, glow, u,
lit`), `setTod`, `setSpeed`, `pace`, `auto`, `idle`, `intensity`, `snow`, `wind`, `surge`,
`beam`, `shoot`, `chime`, `firework`, `fern`, `tap` (design units), `tapCss`, `act(name,
arg)` (every act above, `stop`, and the animals: `bear, cub, fox, owl, narwhal, seal,
seal2, orca, orca2, hare, hare2`), `state` (the act, the sisters, the sculpture, the
heap, riders), `cast` (every actor with its place in css pixels), `olaf`, `hop`,
`lamps` (the Christmas lamps), `layout`, `busy`, `perf`, `mem`, `heal`, `env`.

**Cost** (headless Chrome, in the game, mode "up to 20"; on the machine it was measured on
the numbers move by about ±0.3 ms between runs): 1.2–1.3 ms of script a frame at 1280×800
by day or under a faint aurora, about 1.7 ms at the aurora's height; 1.4–2.1 ms at 390×844
touch (aurora2 in the same runs: 1.4–1.9 and 1.5–2.2 ms); the harness alone 0.9–1.1 ms. Most
of it is the aurora (800 one-pixel rays a step, stepped about 20 times a second) and some
200 small sprites (snow, lights, glitter). Everything still is baked (59 canvases: 38 MB
at 1280×800, 29 MB at 1024×768, 13 MB at 390×844 at pixel ratio 1; the ratio is capped
at 1.5 and by a 2.4 Mpx budget — 82 MB at 1280×800 on a dense screen, 26 MB on a dense
phone). Start-up: bake 65–185 ms, ready about 170–200 ms after init. Touch devices draw
every other frame; a slow desktop drops to that by itself (`perf().halfRate`). A lost
canvas context re-bakes every layer (`heal`).
