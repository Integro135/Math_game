# `success_screens/` — Celebration Screens

## 1. Overview

This folder holds the **celebration animations** that play after a correct
answer in the Hebrew math game. Each `success-<name>.js` file is a fully
**self-contained** screen: vanilla JS + DOM + Canvas, no libraries, no external
assets, runnable straight from `file://`. A file does only one thing on load —
it **registers itself** into the global registry:

```js
window.SUCCESS = window.SUCCESS || {};
window.SUCCESS.styles = window.SUCCESS.styles || [];
window.SUCCESS.styles.push({ name, supportsSuper, show });
```

The files are **not** referenced by `index.html`. Instead they are listed in the
`SUCCESS_FILES` manifest in `game/js/data.js`, and `game/js/bg-loader.js`
injects each one as a `<script>` tag at boot:

```js
// bg-loader.js
SUCCESS_FILES.forEach(f => _injectScript('success_screens/' + f + '.js'));
```

Once injected, every registered screen joins the host's random rotation
alongside the 5 built-in DOM/canvas styles in `success.js`. A second list,
`SUCCESS_SPECIAL`, injects **reward** screens (currently the gift) that register
into `window.SUCCESS.special` and are played only on a milestone — see §4.

The authoritative author brief is `../success_screens_spec.md`; the host
contract is summarized in §3.3 of `../architecture.md`.

## 2. The success-screen contract

A screen registers an object with exactly three fields:

```js
window.SUCCESS.styles.push({
  name: 'comet-shower',     // unique kebab-case id
  supportsSuper: true,      // may render the bigger every-5th-answer variant
  show(opts) {              // build + animate; returns a cleanup function
    // ...animate inside opts.root...
    return function cleanup() { /* cancel + remove EVERYTHING */ };
  },
});
```

`show(opts)` is called once per celebration and receives:

| Field | Meaning |
|---|---|
| `root` | An empty, **host-owned** overlay `<div>` (`position:fixed; inset:0; pointer-events:none`, high z-index). Build all canvas/DOM **inside** it. The host already placed a skin-tinted dark backdrop as `root`'s first child, so always animate **on top of near-black** — never paint your own opaque full-screen background. |
| `isSuper` | `true` on every 5th correct answer — render a bigger, longer variant. Only screens with `supportsSuper:true` are eligible for the super rotation. |
| `durationMs` | How long the host shows the screen before auto-advancing: `2700` normal, `4500` super (`showFw` in success.js). The animation should feel **complete** by then. |
| `points` | Stars just earned (number). Optional to display (most screens render `+N ⭐`). |
| `palette` | `{ primary, accent, glow, text }` hex strings, read from the active skin's `--skin-*` CSS vars via `_skinPalette()`. Use these so the screen matches the current background. |
| `praise` | A ready Hebrew praise string with niqqud (e.g. `כָּל הַכָּבוֹד!`), chosen by the host. Display it or substitute your own (feminine + niqqud). |

`show()` **must return a cleanup function**. The host may call cleanup at any
moment (the child can skip), so it must synchronously cancel every
`requestAnimationFrame`/timeout, remove every listener, and detach every DOM
node it created. Nothing may remain.

What the **host** owns (not the screen): creating/removing `root`, the
skin-matched dark backdrop and its fade in/out, the Enter / Space / click skip,
the advance timing, the z-index stacking, and calling `nextP()` afterward.

## 3. How the host drives them

The host lives in `game/js/success.js`.

- **Rotation.** `showFw()` increments a counter; every 5th call is a super.
  It builds the pick pool from the 5 built-in styles *plus* the registered
  externals (`window.SUCCESS.styles`). For a normal answer it picks uniformly
  across `5 + externals.length`; for a super it picks across the built-in super
  plus only the externals whose `supportsSuper` is true.
- **Mounting.** When an external screen is chosen, `_showExternal(styleDef,
  isSuper, DUR)` creates `root`, lays the `--skin-ov` dark backdrop as the first
  child (fades in on open, out ~300 ms before advancing), arms the advance timer
  **before** calling `show()`, and invokes `show()` inside a `try/catch`. A
  throwing screen is logged and ignored — it can never soft-lock the game (the
  advance timer still fires). `_skinPalette()` reads the live `--skin-*` vars to
  build `opts.palette`.
- **Intro splash.** The same registered screens power an optional intro splash
  (`showIntroSplash()` / `bootIntroSplash()`): on each refresh a random screen
  plays as a super-sized, pointer-transparent overlay with the game's name in the
  `praise` slot. It waits (polling) for the dynamically-injected screens to load.
- **Special / reward screens.** Screens registered under
  `window.SUCCESS.special.<key>` are **not** in the rotation. The gift reward
  (`showGiftScreen()`) is played by `core.js → endGame` only when the grade
  clears the mode's gift threshold; its backdrop captures clicks and it does
  **not** call `nextP()` (the set is already over).

## 4. Screen inventory

There are **110** rotation screens in `SUCCESS_FILES`; all register
`supportsSuper: true`. The manifest is in order of addition (newest last). In
2026-10 the ten oldest (supernova, comet-shower, constellation-heart,
electric-orb, lightning-storm, blooming-garden, unicorn-rainbow,
black-hole-stars, star-race, aurora-glow) were retired and replaced by ten new ones (whale-spout … sticker-book, spread
across the sections below). In 2026-12 the fifteen oldest (bubble-pop, magic-wand, rocket-launch, princess-crown, butterfly-swarm, snow-sparkle, dolphin-splash, fireworks-show, confetti-cannon, shooting-stars, balloon-float, trophy-shine, paint-splash, music-notes, pinwheel-spin) were retired as thirty new ones came in (the 2026-12-18 batch below); their code is in git history, and the "Cosmic / space" section went with its last screen. The 2026-09 batches (sandcastle … rain-cloud) are
listed in `SUCCESS_FILES` and pinned by `tests/test_new_success_screens.py`.

### Energy / weather
| File | Effect |
|---|---|
| `success-prism-rainbow.js` | A glowing triangular prism splits a thin white beam into a fanning rainbow spectrum (7 beams, red→violet) that sweeps and shimmers toward the lower-right, with sparkles travelling along the beams and a glint along the prism edges. Super widens the fan, adds a second prism that re-splits a beam, and a bright central flash. |

### Nature / sea
| File | Effect |
|---|---|
| `success-enchanted-tree.js` | A magical tree grows from the ground — the trunk rises, branches sprout, then glowing blossoms pop in one by one along them; petals drift down and fireflies float around the canopy over a soft glow. Super grows a fuller tree with more blossoms, a firefly swarm, and a final sparkle ring. |
| `success-whale-spout.js` | A smiling side-view whale (one eye, open mouth, blush) surfaces through soft waves, waves its tail, and blows a tall spout whose top bursts into a fountain of palette hearts and stars that rain back down. Super: a baby whale surfaces alongside, two spout bursts. |
| `success-lighthouse-beam.js` | A smiling striped lighthouse on a rocky islet lights its lamp; a soft translucent beam sweeps the night sky and every star/heart it touches lights up with a flash ring and twinkles; it ends pointing up behind the praise. Super: two sweeps, a bobbing sailboat, a lamp sparkle burst. |
| `success-cherry-blossom.js` | A sakura branch grows in and notched 5-petal blossoms pop open along it; a breeze swirls ~70 petals in looping spirals that gather into a glowing heart, then scatters them. Super: a second branch, ~110 petals, a bigger pulsing heart. |

### Magic / royalty
| File | Effect |
|---|---|
| `success-phoenix-rising.js` | A phoenix made of glowing embers rises from the bottom to mid-screen, flapping its wide wings (2 flap cycles, 3 in super) and shedding floating embers (white→gold→orange). At ~65% it spreads its wings and bursts into a fountain of gold feathers and sparks that curve outward and fall under gravity, with a soft warm flash; super adds a wider radial feather ring. |
| `success-peacock-fan.js` | A peacock tail fans open from a low center point: long pointed feathers spread in an arc (~85°, ~99° in super) with an elastic ease, each a palette gradient tipped with a shimmering "eye" (gold/primary rings, glowing turquoise center). The fan then sways gently as the eyes twinkle and sparks drift off the tips; super widens the fan, runs a shimmer wave across the eyes, and adds a sparkle rain. Elegant — fits the "Queen" 👸 mode. |

### Celebration / fairground
| File | Effect |
|---|---|
| `success-kaleidoscope-bloom.js` | A symmetric kaleidoscope at screen center: N wedge segments (8 normal, 16 super) each draw the same set of colored shards/petals, mirrored and rotated into a mandala. The pattern blooms outward from the center (radius 0→max), rotates slowly, and the colors cycle through the palette; a gentle converging flash near the end (a brighter final pulse in super). |
| `success-birthday-cake.js` | A cute multi-tier cake pops into the center (easeOutBack), candles light one by one with flickering flames, then a fountain of gold/white sparks erupts from the top — flying up, arcing and falling under gravity with flickering tips — while colored confetti spins down from above. Super adds more candles, a higher fountain with a second burst, and denser confetti. |
| `success-carousel-spin.js` | A carousel of fairground horses (🦄/🐴) circles a glowing central pole on a perspective ellipse (front horses larger and drawn on top, rear ones smaller), each bobbing up and down on its pole; a scalloped roof above carries a ring of palette-colored bulbs chasing around. It accelerates up to speed, sheds sparks, and the praise appears above the roof. Super spins faster with 7 horses, brighter light chase, and a finishing sparkle ring. |
| `success-treasure-chest.js` | A wooden treasure chest swings its lid open as golden light rays beam out; a fountain of gold coins and faceted gems bursts up and rains back under gravity, with drifting sparkles and a warm glow. Super adds more coins/gems, a large jewelled crown rising out of the chest, and a final sparkle ring. |
| `success-sky-lanterns.js` | Warm glowing paper lanterns rise from below into a starry night, swaying gently — each with a soft halo, a flickering flame and a faint trail — while background stars twinkle and embers drift. Super adds more lanterns, a large lead lantern, and a shooting star streaking across. |
| `success-gingerbread-house.js` | A gingerbread house builds itself — walls pop up, roof drops, icing drips appear, gumdrops/peppermints/lollipops pop on, windows glow and the chimney puffs heart-shaped smoke — and a gingerbread girl steps out and waves. Super: more candy, sugar-snow sparkles, a lollipop/candy-cane burst. |
| `success-bubble-tea.js` | A kawaii bubble-tea cup pops in, fills with a sloshing palette-tinted wave, pearls drop and bounce, the dome lid snaps on and a striped straw plunges in — then pearls zoom up the straw and burst out as a fountain of pearls, hearts and stars. Super: a smaller matcha cup clinks with it, double fountain. |
| `success-sticker-book.js` | Die-cut stickers (star, heart, rainbow, sun, cat, flower, "100", crown) slap onto the screen around the centred praise with squash, slap lines and peeled corners; a big gold star sticker lands last with a shine sweep. Super: moon, cloud and a holographic heart sticker, second shine. |

### Cute animal friends
| File | Effect |
|---|---|
| `success-hedgehog-roll.js` | A side-view hedgehog curls into a spiny ball, rolls and bounces across a grassy strip leaving sparkles, then unrolls and hops up happy with a strawberry and flowers stuck on its spines as hearts float up. Super: a loop-de-loop and two baby hedgehogs rolling after it. |
| `success-fox-wish.js` | A front-view orange fox on a grassy hill follows shooting stars with her head, then a smiling golden star drifts into her paws; she hugs it and it bursts into a ring of little stars. Super: a meteor shower and a radial heart/star burst with falling glitter. |
| `success-snail-trail.js` | A cute snail glides along a big green leaf leaving a shimmering 6-band rainbow trail; it looks back proudly and flowers and stars pop up along the trail. Super: the trail lifts into a full rainbow arch, a sparkle shower, and a baby snail follows. |
| `success-koala-hug.js` | A eucalyptus branch swings in, a grey koala slides down a vine and hugs it with happy closed eyes while hearts pop out, then lets go with one paw to wave. Super: a baby koala peeks over her shoulder, a bigger heart burst, falling leaves. |

### The 2026-10-25 batch (ten more, added — nothing retired)
| File | Effect |
|---|---|
| `success-squirrel-leaves.js` | A side-view red squirrel picks up a glowing acorn and dives into a pile of autumn leaves that bursts into a swirling column; she pops out hugging the acorn. Super: two squirrels from both sides, the leaves swirl into a glowing heart, acorns rain. |
| `success-bunny-carrot.js` | A front-view bunny tugs carrot leaves three times (squash/stretch, effort face) until a huge glowing gold carrot pops out; it lands in her arms and she hugs it. Super: two bunnies, two carrots, a turning ring of stars. |
| `success-panda-bamboo.js` | A baby panda munches bamboo (puffed cheeks), does a backward roll and claps while leaves, hearts and stars burst. Super: a second panda with a bow tumbles in, a cheek-to-cheek hug, glowing shoots sprout, leaf confetti. |
| `success-magic-storybook.js` | A storybook drops in and opens right-to-left, pages turn by themselves and glowing letters א–י spiral out into an arc; the praise is written in gold. Super: 14 letters, a pop-up rainbow and castle, a big star burst. |
| `success-crayon-drawing.js` | A wax crayon draws a heart outline, four crayons scribble-fill it, it pops with glitter while little crayons doodle a sun, a flower and a smiley. Super: a crayon rainbow arch, a second heart, more doodles, a sparkle ring. |
| `success-flamingo-dance.js` | A side-view flamingo dances on one leg in a moonlit pond — head bob, a wing fan, a twirl — with ripples, droplets and opening lotuses. Super: three flamingos in sync, a ring of droplets, hearts. |
| `success-octopus-juggle.js` | A baby octopus juggles a star, a heart and a bubble in a true cascade, tosses them into a sparkle fountain and waves a tentacle. Super: five items faster, rainbow bubbles, a ring of stars. |
| `success-frog-lilypad.js` | A side-view frog hops pad to pad across a dark pond, boops a firefly with her tongue (it flies off happily) and a pink lotus blooms behind her. Super: two baby frogs, more lotuses, fireflies swirl into a heart. |
| `success-dandelion-wish.js` | A glowing dandelion clock is blown by wind ribbons; its seeds lift off one by one, spiral up and turn into twinkling stars. Super: two dandelions whose seeds trace a big star constellation. |
| `success-music-box.js` | An ornate music box opens (mirror lid, turning key) and a ballerina rises and pirouettes as glowing notes spiral out. Super: a leap and arabesque, an orbiting ring of notes and stars, a petal shower. |

### The 2026-10-28 batch (ten more, added — nothing retired)
| File | Effect |
|---|---|
| `success-unicorn-gallop.js` | A side-view unicorn gallops along a rainbow arc it lays down under its hooves, leaps and lands in a burst of stars. Super: a full double rainbow, two foals trot in beside her, a shower of glittering hearts. |
| `success-mermaid-wave.js` | A little mermaid leaps out of glowing waves, flicks her tail (droplets turn into sparkles), dives and surfaces waving. Super: a second leap, a clam rises and opens on a glowing pearl, a ring of sea sparkles. |
| `success-cupcake-sprinkles.js` | A smiling cupcake drops onto a plate, frosting pipes itself on in a spiral, rainbow sprinkles bounce and stick, a cherry plops on top. Super: three cupcakes, a candle lit on the middle one, confetti everywhere. |
| `success-puppy-fetch.js` | A side-view puppy chases a bouncing ball, catches it mid-leap, then sits wagging with the ball at its paws as hearts float up. Super: it fetches a gold star, a second puppy joins, a trail of glowing paw prints. |
| `success-gumball-machine.js` | The crank of a gumball machine turns, a gumball rolls out of the chute, bounces and bursts into a star spray. Super: the lid pops and ~100 gumballs fountain out and hop into a big pulsing heart. |
| `success-pinata-burst.js` | A star piñata swings on its rope, a magic glint boops it, it giggles and bursts into candies, ribbons and confetti. Super: a side-view rainbow donkey piñata, two boops, wrapped candies and long streamers. |
| `success-fairy-house.js` | A mushroom house sprouts, its door opens and a little fairy loops out on a fairy-dust trail as the windows light up; she waves her wand. Super: six more houses in a ring, her dust gathers into a big glowing star. |
| `success-pumpkin-carriage.js` | Magic sparkles turn a pumpkin into a gold-wheeled carriage that rolls to the centre on a glitter road and stops with a bounce. Super: a shining glass slipper, a starry canopy, a sparkle arc with fireworks. |
| `success-magic-mirror.js` | A golden hand mirror floats in, a shine sweeps the glass and a crowned smiley pops up and winks as sparkles fly out. Super: the mirror spins, its gems light up in rainbow order, rings of stars burst. |
| `success-seahorse-ride.js` | A side-view seahorse rises through bubbles, loops the loop and curls its tail around a glowing star. Super: two baby seahorses, swaying seaweed, every bubble pops into sparkles. |

### The 2026-11-23 batch (ten more, added — nothing retired)
| File | Effect |
|---|---|
| `success-swan-heart.js` | On a moonlit lake two white swans glide in from both sides leaving V-wakes, meet and bow their necks into a glowing, beating heart mirrored in the water, with ripple rings, a big moon and fireflies. Super: a fluffy cygnet paddles in, lotus lanterns bloom, and a light-heart gathers between the necks and bursts into petals. |
| `success-hummingbird-flower.js` | An iridescent emerald hummingbird zips in as a trumpet flower turns to her and blooms petal by petal; she sips (golden nectar sparkles), then draws a figure-8 that stays behind as a rainbow ribbon. Super: a sapphire hummingbird joins, vines grow into a wreath of pastel blossoms, nectar drops rise into star bursts, and both loop the loop. |
| `success-enchanted-rose.js` | A fairy-tale rose under a glass bell on a jewelled gold pedestal blooms from a bud while glitter spirals around the glass; a warm halo pulses and glowing petals drift up. Super: the bell lifts away, golden rays turn behind the rose, a ring of petals orbits it and gold glitter rains. |
| `success-potion-bottle.js` | A glass potion flask (cork, bow, heart label) bounces in, its colour-cycling potion bubbles faster until the cork pops and a rainbow mist traces a big glowing heart ringed by gold stars. Super: heart-, star- and round flasks pop in turn and their mists twist into a rainbow spiral that blooms into a giant heart with glitter rain. |
| `success-ice-skater.js` | A chibi figure skater glides onto a glowing oval rink (snowy rim, string lights, reflection), carves a pink heart with her blades, spins a pirouette in a spray of snow sparkles and ends in a "ta-da" pose. Super: a gold star is carved inside the heart, a twirling jump under a following spotlight, and a snowflake swirl. |
| `success-sparkler-heart.js` | A hand-held sparkler light-paints a big heart as a long-exposure trail (white-hot → gold → palette, soft bloom, crackling branching sparks); the heart flares, beats twice and dissolves into glitter. Super: two sparklers draw a heart inside a golden star at once, then flare into a burst of sparks and glitter rain. |
| `success-bead-bracelet.js` | A silk thread curls into a tilted ring and glossy beads (rainbow spheres, crystals, hearts, a gold star, pearls) streak in and slide onto it with a sparkle tick; the clasp clicks, a gold heart charm swings and a shine sweeps the slowly rocking bracelet. Super: a pearl-and-gold necklace races around it, a rainbow shimmer chases both rings and sparkles burst outward. |
| `success-cotton-candy.js` | A fairground cotton-candy machine (chrome bowl, striped drum, marquee bulbs) spins glowing sugar threads while a striped cone swirls up a fluffy pink-to-lilac cloud, lifts it to the centre with a squash-bounce and puffs out hearts and sugar sparkles. Super: a three-colour rainbow floss grows into a giant heart-shaped cotton candy with sprinkles, gold stars and sugar glitter. |
| `success-space-kitten.js` | An orange-tabby kitten astronaut in a glass bubble helmet tumbles in on jet-pack puffs, swims to a smiling golden star and hugs it; the star bursts into a ring of little stars as she somersaults, waves and winks (ringed planet, crescent moon, shooting star). Super: she rides the star like a comet on an infinity loop with a rainbow tail, little planets orbit the praise, and a star-and-heart burst ends it. |
| `success-giraffe-star.js` | A baby giraffe on a starlit savanna hill beside an acacia stretches her neck comically high and tiptoes to boop a low golden star, which chimes into a burst and a cascade of little stars as her neck springs back with a happy wobble. Super: the fallen stars join into a glowing heart constellation, fireflies light the acacia, and a smaller giraffe peeks over the hill. |

### The 2026-12-18 batch (thirty more, added — the fifteen oldest retired)
| File | Effect |
|---|---|
| `success-dino-hatch.js` | A prehistoric night (a big soft moon, palm-like cycads, swaying corner ferns, fireflies, a distant volcano with a warm crater glow and drifting smoke) with a big palette-speckled egg in a leafy twig nest; it wobbles three times, each harder, as zig-zag cracks spread with warm light leaking through, the top pops off with a sparkle ring and shards and a round mint baby long-neck dinosaur pops up (big shiny eyes, blush, spots, belly scales), the shell top arcs back down onto its head as a wobbly hat and it raises its little arms for a proud "rawr" that puffs stars and hearts, then squints happily and wags its tail. Super: the pink-speckled egg beside it cracks, a pink baby triceratops with a gem-studded frill pops out and the two nuzzle cheek to cheek as shell confetti flies and a ring of stars bursts over them. |
| `success-paper-boat.js` | On a calm river of starlight under a crescent moon (a shimmering moon path, ripples, a far tree line, reeds and cattails, fireflies) a square sheet of squared notebook paper floats down and folds itself in three readable steps into a paper hat (each crease marked by a running sparkle), which twirls in a sparkly "poof" into a paper boat with a kawaii face; it lands with ripples and a mirrored reflection, blinks and sails to the centre leaving a glittering wake as floating lotus lanterns light up one by one, then a tiny mast grows and its pennant turns into a glowing heart. Super: four smaller palette-coloured paper boats with faces sail in and form a V behind it, shooting stars plop into the river and become new lit lanterns, and finally every lantern's light rises into the sky as a glowing heart. |
| `success-fairy-castle.js` | Out of a swirl of sparkles on a soft green hill under a crescent moon, a pastel fairy-tale castle grows tower by tower with a little squash; scalloped palette-coloured conical roofs drop on and their gold finials chime, windows light up one by one (including a pink heart window), pennants unfurl and wave, a chained drawbridge lowers over a moat that mirrors the lit castle, then fireworks burst above the spires. Super: a pastel rainbow draws itself over the castle, many more (heart-shaped) fireworks, a glowing path of stepping stones rolls up the hill to the gate, and stars fall like glitter. |
| `success-pancake-flip.js` | On a gingham table a pastel frying pan flicks golden pancakes into 3D somersaults that land with a soft bounce into a stack of three on a heart-rimmed plate; a kawaii heart-shaped pancake spins down and stands on top, a butter pat melts, a little jug pours glossy maple syrup that runs down the sides, strawberries land and the steam curls into a glowing heart. Super: a stack of five, a whipped-cream swirl pipes itself on with a strawberry, blueberries bounce onto the plate, rainbow sprinkles shower down and a shine sweeps the tower. |
| `success-polar-cub-aurora.js` | A fluffy polar-bear cub sits on a snowy ice floe under an Arctic night sky as teal, pink and palette-coloured aurora curtains ripple over a dark sea that reflects them (icebergs, a snowy ridge); the cub gazes up, belly-slides across the ice leaving a trail of sparkles, sits up, and a glowing snowflake-star drifts down into its paws — it hugs it, beaming, and the aurora flares brighter in a wave. Super: the aurora ribbons swirl together into a big glowing heart, the mother bear walks in and nuzzles her cub, and a soft snow of coloured sparkles falls. |
| `success-chameleon-colors.js` | A cute green chameleon grips a jungle vine (leaves, tendrils, pink flowers, a spiral tip) in a glowing night garden with bokeh and fireflies; her turret eyes swivel comically in different directions, then a rainbow wave ripples through her band by band from tail tip to head (a bright flash at the wave front) while her tail curls into a neat spiral; a golden star appears, both eyes lock on and she shoots out a long pink tongue to catch it — it bursts in a rainbow ring and sparkles and she ends smiling, rainbow-striped, with twinkles on her stripes. Super: a second wave in the palette colours keeps shimmering, buds pop into flowers along the vine, she catches three stars in a row (one eye already peeking at the next) and the sparkles gather into a glowing, beating rainbow heart. |
| `success-cocoon-butterfly.js` | In close-up on a twilight branch a round kawaii green caterpillar munches a leaf (bite marks appear), rears up and spins itself into a pearly chrysalis wrapped in glowing silk threads; the chrysalis pulses with light, cracks open in a flash and a big butterfly climbs out, its crumpled wings unfolding into large symmetric palette-coloured wings with eye-spots and white dots, flaps twice and flies up leaving a glitter trail as the camera pulls back. Super: the glitter trail draws a big glowing heart, a flock of little butterflies joins in and flowers bloom along the branch. |
| `success-jack-in-box.js` | A pastel polka-dot jack-in-the-box sits on a round toy-room rug under a soft spotlight (toy blocks, a striped ball); in close-up the side crank turns and colourful music notes float out, the box trembles harder and harder, the lid rattles — then POP: the lid flies open as the camera pulls back and a cute unicorn head on a coiled spring BOINGs out with squash-and-stretch and speed lines, wobbles and settles smiling as confetti and curly streamers fly. Super: the horn shoots a pastel rainbow across the sky with star bursts popping along it that lands on a smiling little cloud, while the box's trim beads light up like chasing marquee bulbs. |
| `success-elephant-rainbow.js` | At a moonlit waterhole with reeds and water lilies, a baby elephant with big floppy pink-lined ears, shiny lashed eyes and a hair tuft dips her trunk and sucks up water in little gulps (cheeks puffing), then lifts her trunk high and sprays a sparkling fountain that arcs into a bright rainbow mirrored in the pond; she squeezes her eyes happily, flaps her ears and lifts a front foot. Super: her mother on the far bank sprays too, the two fountains cross in a burst of light, a second (outer) rainbow appears and the droplets drift up as soap bubbles and little hearts. |
| `success-snowman-build.js` | On a snowy moonlit night (falling snow, pines, a cottage with a warm window), three snowballs roll in along curving paths, growing and leaving grooves, and stack with a squashy bounce; coal eyes, buttons and a dotted smile pop on, a carrot nose boings in, a pink striped scarf wraps on and flutters, a pink knitted pompom hat drops on, stick arms sprout and the snowman comes alive — blinking, smiling and waving. Super: three smaller balls roll in from the other side and stack into a snow-girl with a pink bow, lashes and rosy cheeks; the two hug and a swirl of snowflakes gathers into a big glowing heart around them while little hearts float up. |
| `success-axolotl-smile.js` | In a softly glowing underwater pond (light rays from a shimmering surface, swaying eelgrass, pink-tipped stems, pebbles, mossy stones, moss balls, rising bubbles) a pink axolotl with frilly wiggling gills swims up into a beam of light, blinks and breaks into a huge open smile with happy eyes and hands up, then shuts her eyes and blows an iridescent heart-shaped bubble that "bloops" off, wobbles upward trailing glints and pops into sparkles, tiny hearts and droplets while she hops with joy. Super: a gold and a lilac axolotl swim in from the sides, the three dance in a circle with depth, each blowing a stream of bubbles that gather into a big bubble heart that glows, beats and bursts into a shower of tiny bubbles and stars as all three cheer. |
| `success-roller-coaster.js` | On a starlit fairground at night a glossy smiling coaster car carrying a bunny, a kitten and a bear cub clicks up a steep lift hill on a lattice of steel supports (tiny sparks, the rail's bulbs lighting one by one behind it), teeters at the top with wide eyes and "oh!" mouths, plunges down with arms raised and ears flapping and races through a full vertical loop upside down leaving a glowing light trail while the loop's ring of bulbs lights up, then brakes in a spray of sparks as the bulbs run a marquee chase and fireworks burst overhead. Super: the loop is heart-shaped and the car goes round it twice — on the second lap the whole heart lights up and beats, bulbs and trail cycle in rainbow colours and a bigger fireworks finale includes a heart-shaped firework. |
| `success-magic-hat.js` | A magic-show stage (velvet curtains on gold tie-backs, a fringed valance, footlights, a spotlight) with a glossy black top hat on a round star-spangled table; a wand flies in and taps the hat three times (sparkle puffs, the hat wobbles), dives in and pulls out a colourful knotted garland that hangs in an arc, then a fluffy white bunny with pink ears and big shiny eyes pops out holding a flower and waves as a ring of stars bursts out. Super: the bunny ducks back in and pops up with a bouquet, two white doves flutter out, loop and hover, a baby bunny peeks from behind the hat and waves, and confetti falls under a sweeping coloured spotlight. |
| `success-sheep-jump.js` | In a moonlit meadow (silver-rimmed hills, round trees, daisies, fireflies, a flowering bush, a little wooden fence) fluffy lambs trot out from behind the bush one by one and hop the fence with a happy bounce, each hop sending a star curving up into the sky; the last lamb does a big leap that scatters a shower of stars, lines of light join them into a crescent-moon constellation that fills with pearly light and a sleepy smile, and the lambs turn to gaze up with laughing eyes. Super: six lambs jump in a playful chain, a drifting cloud grows a face and legs and floats by as a cloud-sheep, a soft rainbow sweeps open over the hills and the stars glide off the crescent into a glowing heart. |
| `success-seal-balance.js` | A night circus ring — starry sky, two distant striped tents with glowing doorways, candy-striped poles with gold-star tops carrying pennant bunting with twinkling bulbs, a soft spotlight cone on a star-panelled drum podium inside a bulb-lit striped ring. A grey-blue baby seal balances a spinning striped beach ball on its nose, wobbles comically, tosses it high and catches it, then flicks it once more and the ball turns into a smiling gold star that settles on its nose with a flash and a ring of rays while it claps. Super: a heart and a star pop out of sparkle puffs, the seal juggles ball, heart and star in looping cascades, stacks them into a wobbling tower on its nose, and fish-and-star confetti rains while the spotlight sweeps and two coloured beams switch on. |
| `success-star-fishing.js` | A round brown bear cub with big shiny eyes and a little knitted scarf sits in a golden crescent-moon boat rocking on a sea of fluffy night clouds; it casts — the float flies on a sparkling arc and lands with a soft puff and ripples — the float bobs, a "!" pops up, the rod bends and the cub tugs with squeezed eyes as gold light glows under the clouds, and a smiling golden star leaps out, flips through the air and lands in its arms in a burst of sparkles while little hearts rise. Super: two little stars jump out too and hang from the moon's tip like glowing lanterns, the cub casts again and reels up a glowing pink heart to hug, and the moon boat sails across the clouds leaving a braided trail of stardust. |
| `success-popcorn-pop.js` | A cute retro popcorn cart at a night fairground (red-and-cream striped cabinet, spoked wheels, gold handle, glass case, striped awning, an arched marquee with chasing bulbs and a gold star; fairy lights and bokeh behind); inside the glass a glowing silver kettle sizzles, kernels jiggle and hop, the lid rattles and the first puffs pop — then a big POP with a flash swings the doors open and a fountain of fluffy butter-shaded popcorn (some puffs little hearts) arcs out into a red-and-white striped bucket that fills to a heaped mound and overflows, a few puffs bouncing on the floor. Super: the kettle shakes and swells, a shockwave sends a giant wave of pink and caramel popcorn showering across the screen, a pink ribbon bow ties itself round the bucket and gold stars burst from the kettle. |
| `success-koi-pond.js` | A moonlit koi pond seen from above (dark water with a soft moon reflection, lily pads, pink lotus flowers); a white-and-red Kohaku and a golden koi with long see-through flowing fins circle each other yin-yang style with shimmering scales, their glowing wake bends from a circle into a heart, and they glide into its centre to meet nose to nose with a kiss flash, a little floating heart and ripple rings spreading across the water while the heart pulses with light. Super: a small third koi swims in to join them, the lotus buds open and release glowing paper lanterns that drift up and the heart blooms into a ring of light petals floating outward. |
| `success-hamster-wheel.js` | In a cosy night corner with a wood-shaving floor a round golden hamster with a pink bow runs her wheel faster and faster (speed lines, cartoon-whirl legs, blurring spokes); the wheel's little dynamo sends a spark along a wire that lights a garland of fairy lights bulb by bulb up to a sleepy star lamp that wakes up smiling in a burst of warm light; she hops off by her seed dish, sits up, pushes a sunflower seed into her cheek — it puffs up with a comic "pomf!" — and beams among sparkles and tiny hearts. Super: the lights chase in rainbow colours, a second (silver) hamster leaps onto the wheel and runs, and sunflower seeds and hearts rain down. |
| `success-magic-carpet.js` | A starry desert night with dunes, a big glowing moon and soft silhouettes of a city of onion domes, slender minarets and palms; a richly patterned flying carpet (palette-coloured bands, gold border with diamonds, gold tassels, a wave rippling along it) swoops in low carrying a little ginger kitten in a scarf holding on wide-eyed, climbs into a full loop-the-loop past the moon leaving a twinkling golden sparkle trail (the kitten squeezes its eyes shut upside down) while the city windows light up in a wave, then settles into a gentle hover as the kitten lets go and waves. Super: the flight path draws a big golden heart in the sky that stays, beating gently, the carpet floats into its middle, paper lanterns rise from the rooftops and a shooting star streaks across. |
| `success-sloth-hang.js` | In a softly glowing jungle night (tall dark trunks, hanging vines, light beams, fireflies, monstera leaves and glowing mushrooms) a cute sloth with long curved claws hangs by both arms from a mossy flower-dotted branch and, in slow-motion comedy, sloooowly opens her big gentle eyes, sloooowly smiles, tilts her head, lets go with one arm for a big lazy wave, a flower pops open on her head with a sparkle and little hearts float up lazily. Super: a baby sloth clings to her belly, mum curls into a ball and does a slow full roll round the branch, and when she is back underneath the whole branch blooms, flowering strands hang down and mum and baby both wave. |
| `success-teapot-party.js` | At a cosy night-time tea table with a pink lace tablecloth under pastel polka-dot bunting with twinkling bulbs, a plush teddy bear with a bow tie and a floppy-eared bunny hold out their cups; a round floral teapot with a sweet face floats in, tilts and pours a glossy arc of tea into each cup, sugar cubes hop from the bowl and plop in with tiny splashes, the steam curls into hearts and the friends lift their cups and clink with a starry flash, rings and little hearts while cheering with their free paws. Super: a three-tier cake stand of pastel macarons and strawberries pops up tier by tier (the friends get star eyes), the teapot does a happy double hop puffing hearts from its spout and petals and hearts swirl round the table. |
| `success-anglerfish-glow.js` | In the near-black deep sea with drifting marine snow, a round purple-blue anglerfish with big shiny eyes and a two-tooth smile swims in, its glowing lure lighting a soft circle of water and seabed and waking friends asleep in the dark one by one — a pink jellyfish, an orange starfish on a rock and a little mint squid — each opening its eyes, glowing and waving; then the lure flares into a burst of rainbow bioluminescent sparkles and everyone smiles. Super: a wave of light spreads from the lure and lights the whole seabed in rainbow bioluminescence (corals, sea fans, anemones, kelp, pulsing glow dots) and bubbles rise from the floor and gather into a sparkling heart above the lure. |
| `success-wishing-well.js` | In a night garden (lawn, bushes, tulips, daisies, glowing bellflowers, a crescent moon, fireflies) stands an old round stone wishing well with moss, a rose-shingled wooden roof with a carved heart, a winch with coiled rope and a little bucket; a gold coin is tossed in from the front of the screen, flips through the air with glints and a glitter trail and drops in with a little "plink" (sound arcs, ripples, droplets), a beat later the well lights up from inside, a soft column of light rises and a smiling glowing star floats up, bobs, scrunches its eyes and bursts into sparkles, little stars and hearts. Super: wishes rise out of the well as glowing bubbles that pop into stars and hearts, a rainbow arcs out of the well to the edge of the garden landing in a puff of sparkles, and pink petals drift down. |
| `success-tiger-cub.js` | In a jungle clearing under a full moon (huge banana and monstera leaves, dark tree crowns, moonbeams, glowing mushrooms, fireflies) a round orange tiger cub with soft black stripes, big shiny eyes and blush watches a glowing butterfly of light, crouches, wiggles its bottom with its tail lashing and pounces in a stretchy leap — misses, lands with a squash and tumbles into a sit; the butterfly floats down onto its nose, it goes cross-eyed, its head tips back ("ah… ah…") and it sneezes the light into a shower of sparkles and little stars, ending proudly with a tiny "roar" puff of stars. Super: a white tiger cub hops in to join the chase, leaves whirl round the pair, the scattered lights swirl into a glowing beating heart above them and both give a happy little roar. |
| `success-parrot-rainbow.js` | A scarlet macaw with a white face patch, big shiny eyes and a curved beak sits on a mossy tropical branch with hibiscus flowers and layered jungle leaves under a soft sunset glow; it bobs its head to a beat with little sparkles, fluffs its feathers, then spreads its blue-and-yellow wings into a full rainbow-gradient fan with a faint rainbow arc behind, a burst of loose colourful feathers and sparkles flies out and it whistles glowing rainbow musical notes, ending with happy closed eyes. Super: the wings fold, two little green lovebirds flap in from both sides and land beside it with tiny hearts, and the loose rainbow feathers swirl up into a glowing feather-wreath heart around the three birds. |
| `success-bubble-bath.js` | A cosy evening bathroom (pastel wall tiles fading into the dark, a fluffy bath mat; on wide screens also a towel on a gold ring and a shelf with flickering candles and a plant) with a pastel clawfoot tub on gold feet, a dripping gold faucet and a mountain of white foam; the foam rumbles and a yellow rubber duck pops out with a splash, bobs and squeaks (body squash, bill open, squeak lines), iridescent soap bubbles with rainbow rims float up and pop into sparkles, then the foam lifts into a glowing pink heart behind the duck as it closes its eyes happily. Super: three fluffy ducklings bob out of the foam one after another in front of mama duck and squeak, a shower of rainbow bubbles fills the screen and the foam swells into an extra-big heart. |
| `success-mouse-moon.js` | A storybook night sky (a milky band, drifting lilac clouds) over a moonlit grassy hill with tiny flowers; a little grey mouse with big pink-lined ears, a pink bow and a long curly tail tips a wooden ladder against a low crescent cheese moon with holes, climbs rung by rung, hops onto the moon's tip, bites off a crumb (leaving a notch) and nibbles it with puffed cheeks, then waves as the stars around her flash and twinkle. Super: the moon rocks gently like a swing while she kicks her legs and laughs, a moonbeam unfurls into a glowing slide and she whooshes down to land cheering on the hill as the nearby stars glide together into a pink heart constellation. |
| `success-kitten-piano.js` | A shiny berry-lacquer grand piano in a soft spotlight between velvet curtains on a glossy stage with footlights (open lid on its prop stick, gold harp and strings, sheet music, turned legs and pedals, a keyboard in perspective); a fluffy white-and-ginger kitten with a pink bow tiptoes across the keys, every key she steps on dips, lights up in a palette colour and releases a coloured music note that floats up, then she crouches, hops and lands on a three-key chord in a burst of glow, rings, notes and sparkles and sits proudly with her eyes closed in a smile. Super: she dashes back and forth in a rainbow run, the chord's notes swirl into a glowing heart above the piano and a grey tabby kitten with a yellow bow hops up beside her for a four-paw duet ending in a shared final chord. |
| `success-deer-meadow.js` | In a moonlit forest clearing (a big moon over misty trees, ivy-wrapped trunks, glowing mushrooms and hanging bell-flowers, drifting fireflies) a spotted fawn steps out on slightly wobbly legs, and wherever her hooves touch down a glowing palette-coloured flower blooms with a little ring of light; she stops, looks up and her ears twitch, a glowing butterfly flutters down from the moon trailing sparkles and lands on her nose — she goes cross-eyed at it, then breaks into a big smile with happy closed eyes while little hearts float up. Super: a ring of light sweeps across the clearing and dozens of flowers burst open as it passes, the butterfly hops onto her head like a hair-clip, the mother deer walks in and they touch noses in front of the moon as a pink heart rises between them and petals drift down. |

### Special / reward (not in the rotation)
| File | Effect |
|---|---|
| `gift/success-gift-surprise.js` | A gift box (🎁) drops, shakes with rising glow, then bursts open spraying toys, candy and stars in a fountain. Registers into `window.SUCCESS.special.gift` (listed in `SUCCESS_SPECIAL`); played only at end-of-set when the gift threshold is cleared. |

## 5. `success_dev.html`

A standalone dev harness for previewing and iterating on screens in **isolation**
(no game needed) — open it directly in a browser. It mirrors the real host:

- Builds a full-viewport `root`, lays the skin-matched `--skin-ov` dark backdrop
  behind the screen (a modal cover over a mock "live game" card), and fades it
  in/out exactly like `success.js`.
- A **skin switcher** (girls / galaxy / reef / dubai / savanna) repaints the mock
  scene and feeds the matching `palette` + `--skin-ov`, so you can verify the
  screen reads over both dark and bright scenery.
- Auto-builds a button pair (**רגיל** / **סופר**) for every registered style, plus
  a separate button for the special **gift** reward.
- Drives `show()` with the right `durationMs`/`palette`/`praise`, runs the
  cleanup, and supports the Enter/Space skip — so you can hammer the skip path
  mid-animation and confirm nothing is left behind.

The harness has its own `<script src>` list of all the screen files; new screens
must be added there to preview them.

## 6. Adding a new success screen

1. **Write `success-<name>.js`** that registers itself into
   `window.SUCCESS.styles` per the §2 contract — one `show(opts)` that animates
   inside `opts.root` and returns a thorough `cleanup`. Create nothing global
   except the registry push; use `opts.palette` for color; honor `durationMs`;
   make cleanup leave zero traces.
2. **Add the name to `SUCCESS_FILES`** in `game/js/data.js` (just the base name,
   no `.js`, no path). `bg-loader.js` injects it at boot — **no `index.html`
   edit needed**.
3. **Iterate with `success_dev.html`** — add a `<script src>` line for the new
   file, then test the normal and super variants across every skin and verify the
   Enter/Space skip leaves nothing behind.
4. **Look at it frame by frame with `_shot.py`** (2026-11-23) —
   `python c:/Code/subtraction_game/success_screens/_shot.py <name> [--phone|--portrait] [--at MS] [--super]`
   renders the screen on a PAUSED fake clock (Playwright `clock`, time moves only
   by `run_for`, so frames are deterministic) over the host's near-black cover and
   writes contact sheets `c:/tmp/ss_<name>_normal.png` (6 frames) / `_super.png`
   (8 frames) — plus the skip/cleanup check and a rough fps. The common defect it
   catches: art (a heart, a burst, a glow ring) climbing into the `+N ⭐` points
   line on the 1024×768 tablet — keep a clear gap below it at every frame.
5. Add the name to `tests/test_new_success_screens.py` (the batch list) and bump
   the expected count.

For a **reward** screen instead, register into `window.SUCCESS.special.<key>`,
place the file in its own subfolder (e.g. `gift/`), and list it in
`SUCCESS_SPECIAL` rather than `SUCCESS_FILES`.
