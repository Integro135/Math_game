# The K-pop trio: rumi, zoey, mira — `backgrounds/characters/kpop/`

Three chibi characters that walk (or swim) across a scene. They are DOM + SVG,
not canvas: a scene gives them a layer and they do the rest. One engine,
`chibi-walker.js` (global `ChibiWalker`), carries every behaviour; each
character is only her art and a few numbers.

| File | What it is |
|---|---|
| `chibi-walker.js` | the engine (walk, patrol, fly mode, hearts, zap, jump, fly-out, click handling) **and rumi's art** (she is built in) |
| `zoey.chibi.js`, `mira.chibi.js` | one band mate each: her SVG, her own CSS (pivots, swings, the parts only she moves), where her hearts rise from, the colours of her lightning |
| `rumi.html` | rumi's design page (the same figure as in the engine, documented). After an art edit in one, mirror it into the other |
| `zoey.html`, `mira.html` | preview + sandbox pages. They LOAD the `.chibi.js` (the art lives once), beside the reference picture, with a button for every action |
| `trio.html` | the three side by side, standing and walking, with a button for every action (the page `tests/test_chibi.py` drives) |
| `rumi-test.html`, `reef-test.html`, `walker-demo.html` | sandboxes of the engine: every action, the reef's fly mode, a plain walking demo |
| `reference/` | the pictures the three were drawn after: `example.JPG` (rumi), `zoey.jpg`, `mira.jpg` |

## Putting one in a scene

```js
// load the engine once (relative to the scene's own folder), then:
ChibiWalker.patrol(layer, {
  character: ['rumi', 'zoey', 'mira'],   // one name, or a list
  together: true,                         // all of them every crossing, in a line (without it: one of them, at random)
  height: '40%', bottom: '6%', duration: 10000,
  gapMin: 120000, gapMax: 240000, startDelay: 60000,
});                                       // -> { stop() }: call it in the scene's cleanup()
```

**Where they are now.** Every scene that had rumi sends the three of them
together, and the autumn grove has them too:

| Scene | How they come | Force a crossing (tests, harness) |
|---|---|---|
| unicorns4 🦄, savanna2 🦁, autumn 🍂 | stroll across the grass together every 2–4 min (first after 1–3) | `_uni4.trio()`, `_sav2.trio()`, `_aut.trio()` |
| dinosaurs4 🦕 | stroll the valley together every 2–4 min (first after ~45 s – 2¼ min) | `_dino4.trio()` (= `rumi()`) |
| reef4 🐠 | swim past together in a loose V every 2–4 min; a sea-star tap summons them | `_reef4.trio()` (= `rumi()`) |

In each scene the options sit in one constant (`TRIO`, `RUMI_OPT`, `RUMI_FLY`)
with `character: ['rumi', 'zoey', 'mira'], together: true`; a test fails if a
scene that loads the walker leaves it out.

- `character` defaults to `'rumi'`, so every scene written before zoey and mira existed behaves as it did.
- The engine fetches `<name>.chibi.js` from this folder by itself the first time a character is asked for. Until it lands, another of the asked-for cast (or rumi) walks instead. `ChibiWalker.load('mira', cb)` has her ready up front.
- `ChibiWalker.stand(layer, {character, height, flip})` puts one in place, not walking: she blinks, sends up hearts and takes the same clicks and actions.
- `ChibiWalker.walk(layer, {...})` is one crossing; `mode: 'fly'` turns her 90° with an arm raised (the reef's swim-by).
- `ChibiWalker.group(layer, {...})` is one crossing of the whole band (what `together` does each time): a line in a new order every time, a little apart (`spacing`, in figure widths), one shared path and speed so the gaps hold; flying, a loose V. The two behind wait out of sight on the same animation clock, so a busy page cannot bunch them up. A tap sends only the one tapped off.
- `ChibiWalker.trigger('zap' | 'jump' | 'flyout' | 'hearts' | 'random', who?)` fires an action on the live ones (tests, harness buttons); `ChibiWalker.characters()` lists who is ready.
- A click on a walker pops hearts and one random action, and does not reach the scene behind her.

The full API, every option and the contract of a character file are in the
header of `chibi-walker.js`. The engine's tests: `tests/test_chibi.py`.

## The three

- **rumi**: two stacked purple buns, a front quiff and a lobed ponytail, yellow bomber over a crop tee, purple joggers, chunky sneakers. Blue-white lightning, red hearts.
- **zoey**: dark indigo bob with a side bun and a pink tie, teal crop top, yellow choker and cuffs, baggy black-and-yellow trousers, a fist raised and a fan of pale-blue blades in the other hand. Her own colours for lightning and hearts.
- **mira**: very long hot-pink hair in two high tails, black tee with lettering, yellow mini skirt with a bead chain and a charm, fingerless gloves, a hand on her hip, over-the-knee boots with red knee pads. Her own colours for lightning and hearts.

All three share one canvas (body centre x = 300, soles y ≈ 1054, viewBox y
140..1070), so `height` and `bottom` mean the same for each of them. Their
heads are the same size too: zoey and mira are resized inside their files to
rumi's proportions (scale-only groups, no path redrawn; PROPORTIONS in each
file), so all three have the chin at y ≈ 556, and the tops of zoey's and
mira's hair sit lower than rumi's buns (y ≈ 246 and ≈ 205; rumi's 146).

## Adding a fourth

Write `<name>.chibi.js` to the contract in the engine's header (copy
`zoey.chibi.js`), add a preview page, put the reference picture in `reference/`.
Nothing in the engine changes: `character: '<name>'` finds the file.

---

## rumi, as first documented

**rumi/ — the roaming chibi character "rumi".** One module, `characters/kpop/chibi-walker.js`
(global `ChibiWalker`), holds the SVG art AND the behaviour: the December-2026
chibi design traced from `rumi2.jpg` (two stacked purple buns + front quiff + a
lobed ponytail, wide face with ears and a hoop earring, half-lidded purple eyes
with a winged lash, yellow bomber with ribbed trim and patches over a crop tee +
pendant, purple joggers, chunky sneakers; viewBox `60 140 480 930`, same
vertical span as before), a CSS walk (arm swing + leg step, bob, ground
shadow), blink, floating hearts, click → zap / jump / fly-out, and the reef's FLY
("swim") mode (rotated 90°, arm raised, ripples). API: `ChibiWalker.walk /
patrol / trigger`. Design source + preview: `characters/kpop/rumi.html` (the same figure,
documented; mirror art edits into the module); sandboxes `rumi-test.html`,
`reef-test.html`, `walker-demo.html`. Used by savanna2.bg.js (strolls the plain
every 2–4 min, first after 1–3 min), dinosaurs4.bg.js (strolls the valley every
2–4 min, first after ~45 s–2¼ min; `_dino4.rumi()` forces one) and reef.bg.js
(fly mode).
