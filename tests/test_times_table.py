"""The two TIMES-TABLE cards of אַלּוּפָה / אַלּוּפָה 2 (user request, 2026-12-24):

  🔲 times_table.ex.js (TTB) — a 3×4 piece of the multiplication table with four
     holes, six numbers in the tray, ✓ submits. Help: the crossing → (1st
     mistake) the neighbour + one jump → (2nd) the skip count of the row.
  🪜 near_fact.ex.js (TNF) — 5×6=30, so 6×6=? Help: the rows of dots → the step
     as a plain exercise.

One of the two is in every game, in turns.
"""
import pytest

from helpers import TIMEOUT, enter_mode

TABLE = "{t:TTB,rows:[6,7,8],cols:[5,6,7,8],holes:[2,5,7,11],nums:[42,42,56,64,49,48],a:4}"
RIGHT = [(0, 2), (1, 5), (2, 7), (3, 11)]          # (index of the number, its hole)
UP = "{t:TNF,k:'up',from:5,to:6,by:6,a:36}"
DOWN = "{t:TNF,k:'down',from:10,to:9,by:7,a:63}"
DOUBLE = "{t:TNF,k:'dbl',from:2,to:4,by:6,a:24}"


def _force(page, card, ready):
    enter_mode(page, "mulc2")
    page.evaluate(f"mode='mulc2';score=0;problems=[{card}];idx=0;report=[];done=false;tryFirst=0;loadProblem();")
    page.wait_for_selector(ready, timeout=TIMEOUT)
    page.wait_for_timeout(150)


def _tile(page, i):
    return page.locator(f".mt-tile[data-i='{i}']")


def _cell(page, c):
    return page.locator(f".mt-cell[data-cell='{c}']")


def _put(page, i, c):
    _tile(page, i).click()
    _cell(page, c).click(position={"x": 4, "y": 4})


def _check(page):
    page.locator(".mt-btn").click()


def _sad_over(page):
    page.wait_for_function("(()=>{const e=document.getElementById('sad-ov');return !e||!e.style.display||e.style.display==='none';})()",
                           timeout=TIMEOUT)


def _in(page, c):
    return page.evaluate(f"(()=>{{const t=document.querySelector(\".mt-cell[data-cell='{c}'] .mt-tile\");return t?+t.dataset.i:null;}})()")


def _mid(loc):
    b = loc.bounding_box()
    return b["x"] + b["width"] / 2, b["y"] + b["height"] / 2


class TestTable:
    def test_all_right_scores_in_full_and_equal_products_are_interchangeable(self, page):
        _force(page, TABLE, ".mt-tile")
        for i, c in [(1, 2), (0, 5), (2, 7), (3, 11)]:       # the two 42s swapped — both fine
            _put(page, i, c)
        _check(page)
        page.wait_for_function("done===true", timeout=TIMEOUT)
        assert page.evaluate("score") == 25
        row = page.evaluate("_reportRows()[0]")
        assert row["eq"] == "🔲 6×7 · 7×6 · 7×8 · 8×8" and row["correct"] == "42 · 42 · 56 · 64" and row["ok"], row

    def test_hole_first_then_number(self, page):
        _force(page, TABLE, ".mt-tile")
        _cell(page, 5).click()
        _tile(page, 0).click()
        assert _in(page, 5) == 0

    def test_mouse_drag_swap_and_back_to_the_tray(self, page):
        _force(page, TABLE, ".mt-tile")

        def drag(src, dst):
            page.mouse.move(*_mid(src))
            page.mouse.down()
            page.mouse.move(*_mid(dst), steps=6)
            page.mouse.up()
            page.wait_for_timeout(30)

        drag(_tile(page, 4), _cell(page, 5))
        assert _in(page, 5) == 4
        drag(_tile(page, 1), _cell(page, 5))                 # a full hole swaps
        assert _in(page, 5) == 1
        assert page.evaluate("!!document.querySelector(\".mt-home .mt-tile[data-i='4']\")")
        drag(_tile(page, 1), page.locator(".mt-tray"))
        assert _in(page, 5) is None
        assert page.locator(".mt-ghost").count() == 0
        drag(_tile(page, 0), _cell(page, 0))                 # a printed square takes nothing
        assert _in(page, 0) is None and page.evaluate("tryFirst") == 0

    def test_touch_drag(self, page):
        _force(page, TABLE, ".mt-tile")
        x0, y0 = _mid(_tile(page, 0))
        x1, y1 = _mid(_cell(page, 2))
        page.evaluate("""([x0,y0,x1,y1])=>{
            const o=(x,y)=>({pointerId:7,pointerType:'touch',isPrimary:true,bubbles:true,cancelable:true,clientX:x,clientY:y});
            const el=document.querySelector(".mt-tile[data-i='0']");
            el.dispatchEvent(new PointerEvent('pointerdown',o(x0,y0)));
            window.dispatchEvent(new PointerEvent('pointermove',o((x0+x1)/2,(y0+y1)/2)));
            window.dispatchEvent(new PointerEvent('pointermove',o(x1,y1)));
            window.dispatchEvent(new PointerEvent('pointerup',o(x1,y1)));}""", [x0, y0, x1, y1])
        assert _in(page, 2) == 0

    def test_an_empty_hole_or_an_unmoved_red_number_only_nudges(self, page):
        _force(page, TABLE, ".mt-tile")
        _put(page, 0, 2)
        _check(page)
        assert page.evaluate("tryFirst") == 0 and "3" in page.inner_text("#hint")
        for i, c in [(4, 5), (2, 7), (3, 11)]:
            _put(page, i, c)
        _check(page)
        assert page.evaluate("tryFirst") == 1
        _sad_over(page)
        _check(page)                                         # nothing moved
        assert page.evaluate("tryFirst") == 1

    def test_the_help_grows_and_never_writes_the_product(self, page):
        _force(page, TABLE, ".mt-tile")
        _cell(page, 5).click()
        cap = page.inner_text(".mt-cap")
        assert "7" in cap and "6" in cap and "?" in cap and "42" not in cap, cap
        assert page.locator(".mt-lit").count() == 2 and page.locator(".mt-near").count() == 0
        _cell(page, 0).click()
        assert "30" in page.inner_text(".mt-cap"), "a printed square shows its whole fact"
        _cell(page, 0).click()

        for i, c in [(0, 2), (4, 5), (2, 7), (3, 11)]:
            _put(page, i, c)
        _check(page)
        _sad_over(page)
        page.mouse.move(2, 2)
        cap = page.inner_text(".mt-cap")
        assert "7 × 5 = 35" in cap and "42" not in cap, cap
        assert page.evaluate("document.querySelector('.mt-near').dataset.cell") == "4"
        assert page.locator(".mt-skip").count() == 0
        assert page.locator(".mt-ok").count() == 3 and page.locator(".mt-bad").count() == 1

        _put(page, 5, 5)
        _check(page)
        _sad_over(page)
        page.mouse.move(2, 2)
        assert page.locator(".mt-skip .mt-num").all_inner_texts() == ["7", "14", "21", "28", "35", "?"]
        _put(page, 1, 5)
        _check(page)
        page.wait_for_function("done===true", timeout=TIMEOUT)
        assert page.evaluate("[score,report[0].wrongs]") == [0, ["7×6=49", "7×6=48"]]

    @pytest.mark.parametrize("mode,top", [("mulc", 60), ("mulc2", 81)])
    def test_generator(self, page, mode, top):
        enter_mode(page, mode)
        r = page.evaluate("""m=>{const T=EXERCISES.types.times_table,bad=[],rows=new Set();let max=0;
            for(let i=0;i<300;i++){const p=T.make(m)[0],v=p.holes.map(c=>T._prod(p,c));rows.add(p.rows.join());max=Math.max(max,...v);
              const left=p.nums.slice();v.forEach(x=>{const j=left.indexOf(x);if(j<0)bad.push(['missing',p]);else left.splice(j,1);});
              if(p.nums.length!==6||left.length!==2||left.some(x=>v.includes(x)||x<2))bad.push(['extra',p]);
              if(new Set(p.holes).size!==4)bad.push(['holes',p]);
              if(!p.holes.every(c=>T._nearOf(p,c,x=>!p.holes.includes(x))))bad.push(['no neighbour',p]);
              p.holes.forEach(c=>{const n=T._nearOf(p,c,x=>!p.holes.includes(x));if(n&&T._prod(p,n.cell)+n.step!==T._prod(p,c))bad.push(['jump',p]);});}
            return{bad:bad.slice(0,3),max,rows:rows.size};}""", mode)
        assert r["bad"] == [] and r["max"] <= top, r
        assert r["rows"] == (3 if mode == "mulc" else 4), r


class TestNearFact:
    def _answer(self, page, v):
        page.fill("#nf-ans", str(v))
        page.press("#nf-ans", "Enter")

    def test_first_try_scores_in_full_with_no_help_before(self, page):
        _force(page, UP, "#nf-ans")
        assert page.locator(".nf-help").is_hidden()
        page.press("#nf-ans", "Enter")
        assert page.evaluate("tryFirst") == 0, "an empty box only nudges"
        self._answer(page, 36)
        page.wait_for_function("done===true", timeout=TIMEOUT)
        assert page.evaluate("score") == 25
        assert page.evaluate("_reportRows()[0].eq") == "🪜 6 × 6 = 36"

    @pytest.mark.parametrize("card,rows,marked,cls,step", [
        (UP, 6, 1, "nf-add", "30 + 6 = ?"),
        (DOWN, 10, 1, "nf-cut", "70 − 7 = ?"),
        (DOUBLE, 4, 2, "nf-add", "12 + 12 = ?"),
    ])
    def test_the_picture_then_the_small_exercise(self, page, card, rows, marked, cls, step):
        _force(page, card, "#nf-ans")
        self._answer(page, 11)
        assert page.locator(".nf-help").is_visible() and page.locator(".nf-step").is_hidden()
        assert page.locator(".nf-row").count() == rows and page.locator(f".nf-row.{cls}").count() == marked
        _sad_over(page)
        page.wait_for_function("document.getElementById('nf-ans').value===''", timeout=TIMEOUT)
        self._answer(page, 12)
        assert page.inner_text(".nf-step") == step
        _sad_over(page)
        page.wait_for_function("document.getElementById('nf-ans').value===''", timeout=TIMEOUT)
        self._answer(page, page.evaluate("problems[0].a"))
        page.wait_for_function("done===true", timeout=TIMEOUT)
        assert page.evaluate("[score,tryFirst]") == [0, 2]

    @pytest.mark.parametrize("mode", ["mulc", "mulc2"])
    def test_generator(self, page, mode):
        enter_mode(page, mode)
        bad = page.evaluate("""m=>{const out=[];for(let i=0;i<200;i++){const p=EXERCISES.types.near_fact.make(m)[0];
            const d=p.to-p.from;if(p.a!==p.to*p.by||p.a>90||!(p.k==='up'?d===1:p.k==='down'?d===-1:p.to===2*p.from))out.push(p);}return out;}""", mode)
        assert bad == []


class TestWhereTheyAppear:
    @pytest.mark.parametrize("mode", ["mulc", "mulc2"])
    def test_one_of_the_two_in_every_game_in_turns(self, page, mode):
        enter_mode(page, mode)
        decks = page.evaluate("[1,2,3,4,5,6].map(()=>{const d=makePool(mode);return[d.length,d.filter(p=>p.t===TTB||p.t===TNF).map(p=>p.t).join()];})")
        assert all(n == 15 for n, _ in decks), decks
        kinds = [k for _, k in decks]
        assert set(kinds) == {"times_table", "near_fact"} and all(a != b for a, b in zip(kinds, kinds[1:])), kinds

    @pytest.mark.parametrize("mode", ["mulc", "mulc2"])
    def test_real_new_games_alternate(self, page, mode):
        """Through restart(), as she plays: the pool must be built once per game,
        or the turn would jump twice and show the same card every time."""
        enter_mode(page, mode)
        kinds = []
        for _ in range(4):
            page.evaluate("restart()")
            page.wait_for_function("window.POOL_PENDING!==true", timeout=TIMEOUT)
            kinds.append(page.evaluate("problems.find(p=>p.t===TTB||p.t===TNF).t"))
        assert kinds[0] != kinds[1] and kinds[:2] == kinds[2:], kinds

    @pytest.mark.parametrize("handle,n,typ", [("mtab", 7, "times_table"), ("nfct", 14, "near_fact")])
    def test_tester_handles(self, page, handle, n, typ):
        enter_mode(page, handle)
        assert page.evaluate("[problems.length,[...new Set(problems.map(p=>p.t))].join(),modePts()]") == [n, typ, 15]
