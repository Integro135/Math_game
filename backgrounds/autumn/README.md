# 🍂 The golden grove — `backgrounds/autumn/`

The **autumn** theme of the game (`_BG_THEMES.autumn = 'autumn'` in `game/js/themes.js`). Everything that belongs to this scene only is in this folder.

| What | Where |
|---|---|
| Scene module (the file the game loads) | `autumn.bg.js` |
| Dev harness (open it in a browser) | `autumn.html` |
| Loads from other folders | `../characters/kpop/chibi-walker.js` (+ `zoey.chibi.js`, `mira.chibi.js`), `../shared/critters.js`, `../shared/kit.js` |
| The game's look over it | `game/skins/autumn.skin.css`, `aids/autumn.aids.js` |
| Tests | `tests/test_autumn.py` |
| Dev scripts | `tools/` — `_verify_autumn.py` |

**The K-pop trio (v10.50).** Rumi, Zoey and Mira (`characters/kpop/`) stroll through the clearing
together every 2–4 minutes, the first time after 1–3: DOM walkers in an overlay above the canvas
(`trioLayer`, z 7), `ChibiWalker.patrol(trioLayer, TRIO)` with `together: true`, 19vh tall, the
feet 4.5vh above the bottom, 16 s a crossing. A tap on one pops her hearts and a zap, a jump or a
fly-off (and does not reach the grove). Hooks: `_aut.trio()` sends them across now, `_aut.trioLayer()`.

> Paths in the text below are written from `backgrounds/` (for example `shared/kit.js`), as in all the background docs.
> The text was one long file until the 2026-12 tidy-up: where it says "above", "below" or "this file" about another
> scene, look in that scene's own folder.

---

## autumn.bg.js — the golden grove (the 🍂 theme, 2026-10)

**Repainted (v10.44, 2026-12-18).** The user: "make the autumn background again — upgrade
every element to be more beautiful". Every element was redrawn: a five-stop sky with
tiered cumulus, cirrus, a Milky Way and shooting stars; four hill ranges with soft relief,
wood lines, fields and valley mist; trees with bark, moss and leaf-clump crowns lit from
the side of the sun or moon, one bare tree per side, and an owl in the big left trunk
(asleep by day — a tap makes it peek; wide-eyed and hooting after dusk); six kinds of
falling leaves that pile up where they land; a meadow with a path, a split-rail fence,
pumpkins, a fallen log, crocuses, mushrooms and puddles; sea squills with bees; snails, a
hedgehog carrying cargo, stork skeins, a shower and a double rainbow, fireflies at night.
Still elements are painted once in neutral light and re-lit per hour by `hourBlend`
(rose/mauve dark tones while the light is warm, moon blue at night). Each tree is one
atlas painted for its light side and cross-faded when the side flips; both sides are
cached unless the atlas exceeds `ATLAS_KEEP`. Re-lighting runs one tree per frame, or all
at once on an hour jump. Storks come from a pose atlas. Per-frame cost matches the
previous version; start-up is about 1.3–2× slower because of the tree bakes (desktop
51–66 ms against 25–41 ms). New `_aut` hooks: `wetAt`, `hogSniff`, `owl`, `owlXY`,
`owlTap`, `shoot`, `shooting`, `pending`; harness buttons `#rainbow`, `#owl`, `#star`.
The paragraphs below describe the 2026-10 scene; where they differ, this one wins.

**The snails and the rabbits, redone (v10.46, 2026-12-18).** The user: "improve the
snails and the rabbits in the autumn background". The snails were repainted (a true
spiral shell in six colourways, a body that glides in a wave, eye stalks that go in one
after the other and peek out one at a time, a little one behind its mother, a ladybird
on a shell) and the flat pastel CSS rabbits (`legacy/unicorns/items/bunny.item.js`, a DOM layer over
the canvas) were replaced by a doe, her two kits and a loner drawn IN the canvas with
the unicorn valley's `BunnyRig`, in the grove's own coats and light. See **The snails**
and **The rabbits** below. Cost: the `life` section went from ~0.3 to ~0.9 ms a frame at
1280×800 (the four vector rabbits are most of it); the whole frame is ~1.3–1.8 ms.

Theme `autumn` → `autumn` (`_BG_THEMES`). Harness `autumn.html` (Dawn …
Night, Pause, Fast ×20, Rain, Gust, Storks, Hedgehog, Restart); stills with
`_verify_autumn.py` (nine looks at desktop + the first two at phone / portrait
tablet / landscape tablet, crops of a tree, a squill, the hedgehog, the storks).
Skin `game/skins/autumn.skin.css` ("Golden Grove" — warm-brown near-transparent
panels, amber accents, no blur except the equation island, a solid amber
play-again button); aids `aids/autumn.aids.js` (a hedgehog rides the number
line with a 🍂 trail, the jar is a wicker basket of acorns, the chain garden
grows autumn saplings). Built from zero, nothing shared with the other scenes.
Tests: `tests/test_autumn.py` (the harness + one in-game class).

**Stage.** Design height 900, horizon `HZ = 560`; the design WIDTH follows the
window's aspect (the responsive recipe above) with `AX()` anchoring: trees keep
their 1600-space x and hold to their edge. Below DW 1000 `layoutGrove()`
re-plants a NARROW grove (one big tree each side at 10 % / 90 %, two smaller
behind at 30 % / 70 %, everything scaled by `DW/1000`), with 3 squills, 2 ground
snails + 1 climber. The game card sits top-centre, so the middle of the picture
is the low clearing and the path; the heroes stand at the sides.

**The hour** (`KEYS`, `lookAt`, `DAY_SEC 300`): dawn (violet-peach, mist lying
in the clearing — `drawMist`), morning, noon, GOLDEN HOUR (the boot look: long
warm light, the crowns lit from behind, `paintFrontL` bakes six additive sun
shafts), sunset, dusk, night (moon, 150 twinkling stars, fireflies). A shorter
sun arc (`arcPos`: ±0.4·DW) keeps the golden-hour sun in the gap between the
groves instead of behind the right trees. `rainify(L, k)` cools the WHOLE look
during a shower (never per layer). Still layers — `skyL`, `farL` (three rolling
ranges, `hillY` with a FIXED 190-px wavelength so a phone shows one gentle rise
rather than peaks, plus a hazed fringe of far crowns), `groundL`, `groveL`
(trunks + boughs), `frontL` (rays + vignette) — repaint per look step (24 per
transition); everything baked once is re-TINTED per look instead
(`tintSprite`: `source-atop` washes — warm at the golden hour, grey in rain,
blue at night — over the crown lobes, the squill spikes, the clouds, the leaf
sheet and the carpet).

**The trees** (`TREES_WIDE`, `buildTree`, `bakeLobe`, `paintTrunk`,
`drawCrowns`). Each tree is a seeded skeleton: a tapered trunk with a root
flare, lit on the sun side, bark grooves, 3–4 boughs forking into 2–3 limbs,
and a LOBE (a leaf mass) at every limb end + one over the trunk top. Each lobe
is baked ONCE into a sprite: a dark heart, then `R²·0.075` small pointed-oval
leaves placed by √-radius, coloured from the tree's run of `LEAF_COLS`
(`PALS`: gold / amber / flame / ruby / mixed) and shaded by height (lit tops,
dark undersides), sorted so the lit ones land on top, batched into one fill per
colour key. Per frame each lobe sprite is drawn TRANSLATED (never sheared) by
the wind — higher lobes swing more, a tapped tree's gust (`gustAt`, decaying
`exp(−0.6 t)`, localised by distance) swings its crown hardest. The six crowns
cost ~0.45 ms a frame.

**Leaves** (`LEAVES`, `bakeLeafSheet`, `updateLeaves`, `stampLeaf`). A sprite
sheet of 4 shapes (maple, oak, ovate, round) × 12 colours, with midrib, veins
and stem. A steady trickle lets go from random crowns (`0.35 + 1.6·wind` per
second); a tap on a tree bursts 22 loose with an upward kick. Each leaf tumbles
on its own flutter phase (horizontal rocking, slower fall on the up-flutter,
spin), rides the wind + gust, and lands at a `landY` near its tree's foot where
it is STAMPED flattened into `carpetL` (design-space, neutral colours) — so the
carpet thickens over the session; `carpetT` is the per-look tint of it, redone
when leaves land. Cap 120 (70 on touch). Also on the ground: a pre-scattered
carpet, acorns and pine cones, MUSHROOMS under the trees — fly agarics (a
domed red cap with a sheen, soft white warts, a gill band, a skirted stem),
boletes (chestnut cap over ochre pores) and 'fairy' clusters of three tiny
honey-coloured cones; `drawMushroom` works in a unit space where a cap is ~28 px
wide at s = 1 and the scatter uses s 0.6–1.05, i.e. about HALF a snail — the
first cut was twice that and Eran called them out of proportion (a tap on the
open ground pops a new one, which grows then settles into the baked layer),
puddles that only show once it has rained (`wet`), the fence on the right with a
dew-strung web in its corner (brightest in the morning), golden dust in the low
sun, seed fluff on the wind.

**The sea squills** (`SQUILLS`, `bakeSpike`, `squillPose`) — חצב, the flower
of the Israeli autumn: a tall bare stalk (no leaves — just last year's dry
ones at the foot) carrying a SPIKE of small white six-point stars on short
pedicels, open at the foot and still buds at the tip, a yellow dot in each. The
spike is baked per plant and drawn ROTATED at the tip of a live quadratic
stalk that bends with the wind (and the gust), so the whole thing sways from
the root. Bees (`BEES`) hop flower to flower by day and leave at night / in
rain; a tap sends them up with a puff of petals and a gust.

**The snails** (`SNAILS`, `drawSnail`; v10.46). THE SHELL is a logarithmic spiral
(`shellPt(th, f)`: radius `SH_R · SH_K^(th/2π + f)`, each whorl 0.6 of the one outside
it, coming over the top and down the front to the mouth — a dextral snail seen from its
right side) painted once per colourway into its own atlas (`bakeShells` → `shellCv`,
re-lit with the props into `shellT`, baked at 1.7× the prop scale because a big snail
draws it larger than life): the body colour deepening to the apex, every whorl a rolled
tube (twelve ribbons across it, a lit crest falling off into the sutures), pigment bands
running WITH the whorl (`shellRibbon`), growth lines across, crisp sutures that thin
toward the apex, a bloom and a shade, a pale lip, a rim of light and a curved gloss
streak. Six colourways (`SHELLS`): amber, chestnut red, a lemon grove snail with three
dark bands, rose, cream with caramel bands, crocus mauve. THE BODY is live vectors in
the hour's colours (`snailCols`): a frilled skirt rippling back along the ground, a
tapering tail, the neck rising to a round head (one soft edge so it reads on the leaf
carpet), freckles, the mantle's collar at the mouth of the shell, two eye stalks with
big glossy eyes (iris, pupil, two glints) that sway on their own rhythms and blink, two
short feelers, a smile and a blush. It glides in a wave — the head reaches (`hA`), the
tail follows (`tA`), the shell rocks — eased by `mv` (how much it is really moving).
Four crawl the ground (turning at the edges AND at a trunk / the log / a pumpkin —
`blocked(x, y)`; a little smaller up the meadow, bigger by the path's near end, always
smaller than a rabbit), **a little one** keeps 33 units behind the second (`mum`, half
her size, her colours), **a ladybird** walks the top of the first one's shell (`bug`),
and two climb the tallest trunks (`snailPos` runs them along the trunk's own lean, k
0..1 from foot to top, rotated 90°). A fading silver slime trail with sparkles follows
each. A TAP (`snailTap`): the eyes go in first, in a blink, one after the other (`e1`,
`e2`), the whole front folds into the mouth of the shell (`fx`/`fy` collapse it to one
point), the shell drops and trembles; after 1.5 s ONE eye peeks out of the shell and
looks about; at 2.6 s the head follows, with a heart and a wide open smile (`joy`). The
little one follows its mother in 0.3 s later; the ladybird flies off and comes back in
~7 s. In the rain they are quicker, never pause, and smile. A rabbit landing right
beside one sends it in (`scareSnails`). `_aut.snails()` (kind, baby, s, shell, hide,
eyes, bug…), `snailXY(i)` (the middle of the shell), `snailTap(i)`, `shells()`.

**The hedgehog** (`HOG`): every 60–130 s one trundles across the FOREGROUND
band (y 866–888, in front of every root flare — the first cut walked at
800–860 and crossed the trunk feet, which read as "walking on the trees")
with a leaf on its back — a dome of three staggered rows of short spines over
a dark coat, a pale pointed snout, black nose, big eye, round ear, four
stepping legs. A tap CURLS it into a ball (the spine fan closes over, the
face fades) that rolls on a little, then it unrolls. It hurries in the rain.

**The rabbits** (`BUNNIES`; v10.46). The rig is the unicorn valley's canvas `BunnyRig`
(`shared/critters.js` on `shared/kit.js`, loaded by `needRigs` — also in
`preload` — under the script attributes the other worlds look for, so nothing loads
twice; the scene starts without them and `layoutBunnies` runs when they land). The
coats are the grove's own (`B_COATS`: hazel, russet, fawn, cocoa, ash; the flower they
nibble is an autumn crocus) and so is the light: `bunnyPal(coat)` builds a ready-made
palette through `hourCol` once per light change and hands it to the rig as `L.pal`
(added to the rig for this — it bypasses the rig's own multiply-by-`lit`), with a rim
that is sun-warm by day and moon-blue after dark. The cast: a DOE (hazel, s 1.36), her
two KITS (russet and fawn; one on a narrow layout) and a LONER (cocoa or ash; wide
only), on the band `B_BAND` (y 862–888: in front of every trunk, the log and the
pumpkins), y-sorted with the ground snails and the hedgehog (`drawActors`). The doe and
the loner wander in runs of 1–4 hops (the rig's planted-feet hop; `hopX` moves the
anchor); a kit's place is a slot behind its mother (`slot`), and it scurries there in
quick hops whenever she moves on or turns round. Now and then one nibbles, or does the
signature — up on its hind legs for a look about, then a binky with a heart. AFTER DARK
(`daylight < 0.3`, no rain) they sleep where they are, the kits in a huddle beside the
doe (`L.doze`, also added to the rig: it settles, the ears lie back, the eyes close —
and two z's drift up); in the morning they wake with the signature. A TAP
(`bunnyTap`): a startled leap (`'binky'`: up in a blink, then the jump) in a puff of
leaves kicked off the carpet (`kickLeaves` — real leaves, they fall and land), then
three quick hops away; the others within reach wake and stand up to look. In the rain
they scurry. `_aut.bunnies()` (role, coat, x/y on screen, dx/dy in design px, s, hop,
pose, nibble, doze, act, fur), `bunnyXY(i)`, `bunnyAct(i?, 'pose' | 'binky')`,
`bunnyHop(i, n, dir)`. (`legacy/unicorns/items/bunny.item.js` is no longer loaded by anything.)

**The storks** (`SKEINS`, `drawStork`): every 55–105 s by day a skein of 7–13
crosses high up in a wavering V — seen from BELOW (body along the flight
line, two wings spread sideways that fold on the beat, black primaries, a red
bill ahead and red legs trailing), each bird on its own flap phase. A tap on
the open sky calls one.

**The rain** (`RAIN`, יורה): every 2.5–4 min by day (or a tap on a cloud) a
shower comes — the look greys over 5 s, 170 slanted streaks fall (90 on
touch) ringing the ground and puddles, the puddles fill, the leaves and crowns
go grey — then it fades and a RAINBOW stands over the hills opposite the sun
for ~10 s. `_aut.rain(len)`, `rainAt(k, phase)`, `rainbow(k)` for the stills.

**Bare trees** (`BARE`, `buildTwigs`, `drawBare`): every time the scene
starts, one tree each side has already let go of its leaves — picked from
where a bare tree reads (the big edge tree or the small one beside the
clearing: seeds 11/37 left, 41/67 right; the narrow grove maps 37→23,
41→53). Its lobes are not baked (they stay as the tap/leaf-release area);
instead two levels of twigs fan out of every bough and limb, drawn LIVE as
two batched strokes so they sway with the wind and the tree's own tap, with
a few last leaves (`T.cling`) dangling at the tips. Those are all it still
drops, now and then in the trickle, and the ground under it has a thicker
carpet and only a faint shadow. **A tap LEAFS IT UP** (`leafUp`): the lobes
are baked then and swell in one after another over `GROW_SEC` (1.8 s) while
the twigs fade; from then on it is a leafy tree (a later tap gusts it), and
it stays leafy through a narrow ↔ wide re-layout (its seed and its narrow
twin leave `BARE`). `_aut.trees()` reports
`bare / twigs / cling`.

**Taps shake one thing only**: a tapped tree or squill gets its own
`kickT` and shakes on `kickOf(o, t)` (a decaying swing, ~3 s). The global
`wind()` is the weather alone; `gustAt` only nudges the leaves already
falling within ~110 px of the tap. (The first cut raised the global wind on
a tap, which made every tree and squill in the grove jump. The kick term is
guarded with `kick ? … : 0` — an untapped tree has no `kickT`, and 0 × NaN
made every untapped crown silently vanish; `_aut.crownsDrawn()` guards it.) `_aut.kicks()`.

**Clicks** (`onClick`, UI filter `UI_SEL`): sun / moon → tween to the next
key; a rabbit → a startled leap in a puff of leaves; a snail → tuck in; the hedgehog → curl (where two of them overlap, whoever stands nearest the viewer takes the tap); a squill → petals + bees; a tree
(crown or trunk) → gust; a cloud → rain; the upper sky → storks; the ground →
a mushroom. Counted in `_aut.taps()`.

**Performance** (house rules): backing store `pickDPR` (1.5× / 2.4 MP); five
still layers + carpet; the loop paces itself (every 2nd display frame while
frames run long, back after 6 calm seconds, the first 1.2 s excluded). Measured
on the harness: ~1.5 ms of draw per frame at 1280×800 (`life` 0.7, `grove`
0.45, `sky` 0.2), ~0.8 ms on a phone. `_aut.perf()`, `prof()`, `pmax()`.

**Test hooks** `window._aut = BACKGROUNDS.autumn._test = { tod, setTod,
setSpeed, phase, look, seek, rain, rainAt, rainbow, rainState, wind, gust(i),
sun, moon, trees, leaves, snails, snailXY(i), snailTap(i), shells, bunnies, bunnyXY(i),
bunnyAct(i?, type?), bunnyHop(i, n, dir), squills, squillXY(i), bees, hog,
hogStart(xFrac?), hogXY, storks, skein(xFrac?), shrooms, pop(x, y), treeXY(i),
groundXY, skyXY, taps, layout, perf, pmax, trio, trioLayer, prof, profReset }`.
