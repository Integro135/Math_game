"""The project's folder layout (the 2026-12 tidy-up): every file in its folder,
every folder documented. No browser: these read the tree and are quick.

    backgrounds/<theme>/<pack>.bg.js     one folder per theme, named like the pack
                                         without its version digit (space4 -> space/)
    backgrounds/shared/                  code several scenes load
    backgrounds/characters/              guest characters
    backgrounds/legacy/                  retired scenes
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BG = ROOT / "backgrounds"
ROOT_FILES = {"index.html", "README.md", "CLAUDE.md", "LICENSE", "favicon.ico", "CNAME"}
EXTRA = {"space": {"blackhole.html"}}                      # a study kept beside the scene it led to
HOUSE = {"shared", "characters", "legacy", "tools"}        # the folders of backgrounds/ that are not a theme


def _themes():
    js = (ROOT / "game/js/themes.js").read_text(encoding="utf-8")
    m = re.search(r"_BG_THEMES\s*=\s*\{([^}]*)\}", js)
    assert m, "_BG_THEMES not found in themes.js"
    return dict(re.findall(r"(\w+)\s*:\s*'(\w+)'", m.group(1)))


def _folder(pack):
    return re.sub(r"\d+$", "", pack)                       # the rule of _bgFile() in bg-loader.js


class TestLayout:
    def test_every_theme_has_its_pack_where_the_loader_looks(self):
        loader = (ROOT / "game/js/bg-loader.js").read_text(encoding="utf-8")
        assert "function _bgFile(name)" in loader and r"name.replace(/\d+$/, '')" in loader, "the loader's folder rule changed: update _folder() here"
        themes = _themes()
        assert len(themes) >= 10
        for key, pack in themes.items():
            d = BG / _folder(pack)
            assert (d / f"{pack}.bg.js").is_file(), f"theme {key}: {pack}.bg.js is not in backgrounds/{d.name}/"
            assert (d / f"{pack}.html").is_file(), f"theme {key}: no harness {pack}.html beside the module"
            assert (d / "README.md").is_file(), f"theme {key}: backgrounds/{d.name}/ has no README.md"

    def test_nothing_lies_loose_in_backgrounds(self):
        loose = sorted(p.name for p in BG.iterdir() if p.is_file())
        assert loose == ["NEW_BACKGROUND_GUIDE.md", "README.md"], f"loose files in backgrounds/: {loose}"

    def test_backgrounds_holds_only_theme_folders_and_the_four_house_folders(self):
        themes = {_folder(p) for p in _themes().values()}
        dirs = {p.name for p in BG.iterdir() if p.is_dir() and not p.name.startswith(("_", "."))}
        assert dirs == themes | HOUSE, f"unexpected: {sorted(dirs - themes - HOUSE)}, missing: {sorted((themes | HOUSE) - dirs)}"

    def test_a_theme_folder_holds_only_its_own_scene(self):
        for pack in _themes().values():
            d = BG / _folder(pack)
            for p in d.iterdir():
                if p.name.startswith(("__", ".")):
                    continue
                if p.is_dir():
                    assert p.name in ("rigs", "tools"), f"{d.name}/{p.name}/: a theme folder has only rigs/ and tools/"
                else:
                    ok = p.name == "README.md" or p.name.startswith(pack + ".") or p.name in EXTRA.get(d.name, ())
                    assert ok, f"{d.name}/{p.name} does not belong to {pack}: older versions go to backgrounds/legacy/{d.name}/"

    def test_a_scene_loads_its_files_from_real_places(self):
        for pack in _themes().values():
            d = BG / _folder(pack)
            js = (d / f"{pack}.bg.js").read_text(encoding="utf-8")
            assert "'backgrounds/'" not in js, f"{pack}: still falls back to the old flat backgrounds/ folder"
            for lit in set(re.findall(r"'((?:\.\./(?:shared|characters)|rigs)/[A-Za-z0-9_./\-]*)'", js)):
                assert (d / lit).exists(), f"{pack}: {lit!r} does not exist (from backgrounds/{d.name}/)"

    def test_every_folder_has_a_readme(self):
        folders = [ROOT, ROOT / "game/js", ROOT / "game/css", ROOT / "game/skins", ROOT / "aids", ROOT / "exercises",
                   ROOT / "success_screens", ROOT / "tests", ROOT / "docs", ROOT / "dev",
                   BG, BG / "shared", BG / "characters", BG / "characters/kpop", BG / "legacy", BG / "tools"]
        folders += [p for p in (BG / "legacy").iterdir() if p.is_dir()]
        missing = [str(f.relative_to(ROOT)) or "." for f in folders if not (f / "README.md").is_file()]
        assert not missing, f"no README.md in: {missing}"

    def test_the_project_root_holds_only_the_entry_point(self):
        loose = sorted(p.name for p in ROOT.iterdir() if p.is_file() and not p.name.startswith("."))
        extra = [f for f in loose if f not in ROOT_FILES]
        assert not extra, f"loose files in the project root: {extra} (docs go to docs/, dev pages to dev/)"
        assert (ROOT / "index.html").is_file()

    def test_the_docs_name_no_folder_of_the_old_layout(self):
        old = re.compile(r"(?<![\w/])(?:savanna_rigs|unicorn_rigs|reef_rigs|dinosaur_rigs|dino_rigs|ice_rigs|petpark_rigs|savanna_animals|kpop_zoey_mira)/")
        hits = []
        for p in list(ROOT.rglob("*.md")) + list(ROOT.rglob("*.js")) + list(ROOT.rglob("*.py")) + list(ROOT.rglob("*.html")):
            rel = p.relative_to(ROOT).as_posix()
            if rel.startswith((".git/", ".pytest_cache/")) or "__pycache__" in rel or rel == "tests/test_layout.py":
                continue
            try:
                t = p.read_text(encoding="utf-8")
            except UnicodeDecodeError:
                continue
            n = len(old.findall(t))
            if n:
                hits.append(f"{rel} ({n})")
        assert not hits, f"old folder names still written in: {hits}"
