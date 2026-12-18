# Cross-scene dev tools — `backgrounds/tools/`

| File | What it does |
|---|---|
| `_verify.py` | opens the real game (`index.html`) in headless Chrome, switches to a theme, optionally runs a JS snippet, and saves a still. For a quick look at any scene inside the game |

Scripts that belong to one scene are in that scene's `tools/` folder
(`backgrounds/<theme>/tools/`). They are developer aids, not part of the test
suite: the tests are in `tests/`.
