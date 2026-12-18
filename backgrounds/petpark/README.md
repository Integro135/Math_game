# 🐱 The pet park — `backgrounds/petpark/`

The **petpark** theme of the game (`_BG_THEMES.petpark = 'petpark'` in `game/js/themes.js`). Everything that belongs to this scene only is in this folder.

| What | Where |
|---|---|
| Scene module (the file the game loads) | `petpark.bg.js` |
| Dev harness (open it in a browser) | `petpark.html` |
| Its own rigs | `rigs/` — `parade.html`, `park.js`, `pets.js` |
| Loads from other folders | `../shared/critters.js`, `../shared/kit.js` |
| The game's look over it | `game/skins/petpark.skin.css`, `aids/petpark.aids.js` |
| Tests | `tests/test_petpark.py` |

> Paths in the text below are written from `backgrounds/` (for example `shared/kit.js`), as in all the background docs.
> The text was one long file until the 2026-12 tidy-up: where it says "above", "below" or "this file" about another
> scene, look in that scene's own folder.

---

## petpark.bg.js — cats and dachshunds in a playground for animals (the 🐱 theme, 2026-12, v10.44)

The user: "make a new background — cats and dachshunds in a playground park for animals —
as elaborate and beautiful as possible. An animation for every animal. Put bunnies in it
too, like in the unicorns".

Theme `petpark` → `petpark` (`_BG_THEMES`). One canvas, design space 900 high; baked
layers per look (sky, far hills, ground, front grass, equipment sprites) with the moving
parts drawn live. Rigs: `petpark/rigs/pets.js` (`PetCatRig`, `PetDogRig` on the savanna
kit), `petpark/rigs/park.js` (`PetParkKit`: equipment painters and geometry), and
`BunnyRig` from `shared/critters.js` (read-only — the unicorn valley's bunnies).
`petpark/rigs/parade.html` is a dev page of every coat and pose.

**The park.** A tall cat tree (two shelves, a hide-away, a bed on top, a pompom on a
string), a slide with a ramp, two swings, a seesaw, a rainbow tunnel, a sandbox, a
goldfish spring rider, an agility hoop, a fountain, a bench, a kennel with a bowl, two
lamp posts and bunting between them; behind them a sky with sun, moon, stars, clouds,
birds and a cat-face hot-air balloon, hills, nine trees, a picket fence, bushes, a mown
lawn, a sandy path, swaying front flowers, butterflies and fireflies. Upright tablets drop
the bench and the kennel; phones keep the cat tree, slide, swing, seesaw, sandbox, hoop
and the lamps.

**The cast.** Wide: 5 cats in different coats, 4 dachshunds in different coats, a kitten,
a puppy and 3 bunnies; narrow: 3 cats, 2 dogs, the kitten, the puppy and 2 bunnies. Every
pet is a generator coroutine with its own script — idle: wander, sit, wash, stretch, roll,
loaf, nap, talk (cats stalk butterflies, dogs sniff and dig); a director sends free pets
to the equipment: slide, swing, seesaw in pairs, tunnel (a grown dachshund sticks out of
both ends), a sandbox dig with a find, the cat tree (bat the pompom, perch, or sleep in
the top bed), spring rider, hoop leap, fountain, bench, kennel supper, fetch, chase, a
nose-to-nose hello. Bunnies hop, nibble and stand tall. Equipment claims are released in
`try/finally`.

**Taps.** A pet: a trick (jump, flip, roll, bow, or hearts and a Hebrew "meow/woof"). A
bunny: stands up, then hops off. Equipment: the nearest free pet runs over (a busy one
gets a push). The lawn: a ball is thrown and fetched. A front flower: butterflies. A tree:
petals and birds. The sun or moon: the next hour. The balloon: a burner puff. The sky:
birds and the balloon by day, a shooting star at night.

**Day cycle** 240 s through dawn, morning, noon, golden, sunset, dusk and night; at night
the lamps and string lights come on, the kennel glows and most pets sleep. The scene
publishes `--pp-night` (0..1) on `<html>` so its skin can thicken the panes after dark.

**Fit.** On touch phones and upright tablets the game's number pad sits over the lawn, so
the whole park is lifted and the animals play between the card and the pad (`lift`, keyed
on a coarse pointer). Landscape touch tablets have no room to lift — the pad covers the
middle of the lawn there. All layers are re-baked after `contextlost`/`contextrestored`.

**Hooks** `window._pp` (= `BACKGROUNDS.petpark._test`): clock and look — `ready`, `tod`,
`setTod`, `setSpeed`, `pace`, `phase`, `look`, `time`; state — `taps`, `fxCount`,
`bubbles`, `birds`, `butterflies`, `shooting`, `balloon`, `kicks`, `everyone`, `pets`,
`cats`, `dogs`, `bunnies`, `equipment`, `kinds`, `balls`, `layout` (with `lift`), `perf`
(with `heals`); actions — `auto`, `idle`, `put`, `act(who, trick)`, `use(kind, who?,
goal?)`, `social`, `throwBall`, `fx{birds, balloon, puffBalloon, star, butterflies}`,
`heal`, `lift`; hit-testing — `hitAt`, `equipAt`, `equipXY`, `sunXY`, `moonXY`, `treeXY`,
`flowerXY`, `skyXY`, `lawnXY`. Harness: `petpark.html` (hours, Pause, Fast, ×3, one button
per equipment, Ball, Chase, Hello, Trick, Sky, Lift, Restart; `?bare` hides the bar).
Skin `game/skins/petpark.skin.css` ("Sunny Picnic"); aids `aids/petpark.aids.js` (a
dachshund trots the number line, a treat jar). Tests: `tests/test_petpark.py`.
