# Developer pages — `dev/`

Pages and scripts for working on the game. None of them is part of the game
itself, and nothing in the game loads them.

| File | What it is |
|---|---|
| `manual_tester_for_all_ui_dont_delete.html` | the manual tester: loads the game (`../index.html`) into a frame and gives buttons to jump to any game mode, level and exercise type. Open it in a browser |
| `part_whole_dev.html` | the real game page plus a panel for trying the part–whole board. It mirrors the skeleton of `index.html`; `tests/test_part_whole.py` checks that the two stay in step. Its `<base href="../">` makes every file load from the project root |
| `git_push.bat` | an old push script. It **force-pushes** to `main` (`git push --force`), which can overwrite work on the remote; prefer an ordinary push |

Developer pages for one background (its harness, rig parades, bake pages) are
in that background's folder under `backgrounds/`; the success-screen tester is
`success_screens/success_dev.html`.
