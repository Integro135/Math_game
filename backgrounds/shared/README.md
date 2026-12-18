# Shared rig code — `backgrounds/shared/`

Canvas code that more than one scene loads. A scene asks for these relative to
its own folder (`../shared/kit.js`); each is loaded once and reused by every
scene that comes after.

| File | Global | What it is | Loaded by |
|---|---|---|---|
| `kit.js` | `window.SavKit` | the drawing kit every painted rig stands on: palette and tint helpers, gradients, blob / taper / leg shapes, the glossy eye, blush, bowtie, ribbon, heart, sound rings | unicorns4, reef4, dinosaurs4, autumn, petpark, and the rigs of savanna2 |
| `critters.js` | `window.BunnyRig`, `window.SwanRig` | the rabbit (hop, stand, nibble, binky, doze; five coats and a ready-made palette option) and the swan | unicorns4, autumn, petpark |
| `critters.html` | | workshop page for the two rigs | |

`kit.js` began as the savanna's kit (hence `SavKit`) and `critters.js` as part of
the unicorn valley; both moved here when other scenes started to use them.

**A change here reaches every scene in the table.** Keep changes backward
compatible (new options default to the old look) and run the tests of all of
them: `tests/test_unicorns4.py`, `test_reef4.py`, `test_dinosaurs4.py`,
`test_autumn.py`, `test_petpark.py`, `test_savanna2.py`.
