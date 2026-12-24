"""🗂️ The SORTING TABLE (exercises/sort_table.ex.js, ptype TST) — "גִּרְרִי אֶת
הַמִּסְפָּרִים לַמְּקוֹמוֹת הַמַּתְאִימִים בַּטַּבְלָה": two rules across the top (סִפְרַת
הָעֲשָׂרוֹת הִיא 6 / סִפְרַת הַיְחִידוֹת הִיא 6), two down the right side (מִסְפָּרִים
קְטַנִּים מִ-65 / גְּדוֹלִים מִ-65), eight numbers, two per place. Added 2026-12-23
(the user's workbook page) to אַלּוּפָה 2, then to אַלּוּפָה as well — one card in
every game, inside the 15.

A place takes a number that obeys BOTH its column rule AND its row rule, and
reading that crossing is the hard part — so the help is built around it:
  • always: pointing at a place (tap / hover / a number dragged over it) lights
    its column rule and its row rule and the place where they meet; 💡 walks
    the four places, and plays by itself the first time the card is ever seen;
  • after the 1st mistake: the numbers in a wrong place stay red and a tap
    explains which of the two rules broke (✓ / ✗ on each + the reason);
  • after the 2nd mistake: picking a number lights ITS column and ITS row.
She places everything, then ✓. A wrong ✓ is ONE mistake; ✓ with a number still
in the tray, or with a red number not moved, only nudges.
"""
import pytest

from helpers import TIMEOUT, enter_mode

# the user's own page: places (row by row) 0 = tens 6 & < 65, 1 = units 6 & < 65,
#                                           2 = tens 6 & > 65, 3 = units 6 & > 65
USER_CARD = ("{t:TST,cols:[{k:'tens',n:6},{k:'units',n:6}],rows:[{k:'lt',n:65},{k:'gt',n:65}],"
             "nums:[96,64,56,63,26,67,69,76],a:8}")
RIGHT = {64: 0, 63: 0, 56: 1, 26: 1, 67: 2, 69: 2, 76: 3, 96: 3}


def _force(page, card=USER_CARD, seen=True):
    """Mount ONE table card in אַלּוּפָה 2. `seen` marks the 💡 walk as already
    seen, so it does not start by itself in the middle of a test."""
    enter_mode(page, 'mulc2')
    page.wait_for_function(
        "typeof EXERCISES.types.sort_table==='object' && typeof problems!=='undefined' && problems.length>0",
        timeout=TIMEOUT)
    page.evaluate("localStorage.removeItem('stDemoSeen')" if not seen else "localStorage.setItem('stDemoSeen','1')")
    page.evaluate(f"mode='mulc2';score=0;problems=[{card}];idx=0;report=[];done=false;tryFirst=0;loadProblem();")
    page.wait_for_selector(".st-tile", timeout=TIMEOUT)
    page.wait_for_timeout(150)


def _tile(page, v):
    return page.locator(f".st-tile[data-v='{v}']")


def _cell(page, c):
    return page.locator(f".st-cell[data-cell='{c}']")


def _tap_cell(page, c):
    _cell(page, c).click(position={"x": 12, "y": 6})        # the place itself, beside its slots


def _to(page, v, c):
    """Tap the number, then tap the place."""
    _tile(page, v).click()
    _tap_cell(page, c)


def _home(page, v):
    """Tap a placed number, then tap the tray."""
    _tile(page, v).click()
    page.locator(".st-tray").click(position={"x": 14, "y": 5})


def _place_all(page, where):
    for v, c in where.items():
        _to(page, v, c)


def _where(page):
    """Every number → its place (−1 = the tray)."""
    return {int(k): v for k, v in page.evaluate(
        """() => { const o={}; document.querySelectorAll('.st-tile').forEach(t=>{
               const c=t.closest('.st-cell'); o[t.dataset.v]=c?+c.dataset.cell:-1; }); return o; }""").items()}


def _table(page):
    """What the table is showing: which rules are lit / marked, which places are tinted."""
    return page.evaluate(
        """() => { const has=(sel,cls)=>[...document.querySelectorAll(sel)].map(e=>e.classList.contains(cls));
            return { cols:has('.st-ch','st-lit'), rows:has('.st-rh','st-lit'),
                     cross:has('.st-cell','st-cross'), colband:has('.st-cell','st-colband'), rowband:has('.st-cell','st-rowband'),
                     colYes:has('.st-ch','st-yes'), colNo:has('.st-ch','st-no'),
                     rowYes:has('.st-rh','st-yes'), rowNo:has('.st-rh','st-no'),
                     cap:document.querySelector('.st-cap').innerText }; }""")


def _cls(page, cls):
    return page.evaluate(
        f"[...document.querySelectorAll('.st-tile.{cls}')].map(t=>+t.dataset.v).sort((a,b)=>a-b)")


def _check(page):
    page.click(".st-btn")


NOTHING = [False, False, False, False]
SWAPPED = {**RIGHT, 56: 0, 63: 1}                 # 56 and 63 in each other's place
SWAPPED4 = {**SWAPPED, 67: 3, 76: 2}              # …and 67 and 76 too


class TestTheCard:
    def test_the_workbook_page_mounts_as_a_table_of_two_rules_each_way(self, page):
        _force(page)
        assert page.evaluate("ptype === TST")
        cols = page.evaluate("[...document.querySelectorAll('.st-ch')].map(e=>e.innerText.replace(/\\s+/g,' ').trim())")
        rows = page.evaluate("[...document.querySelectorAll('.st-rh')].map(e=>e.innerText.replace(/\\s+/g,' ').trim())")
        assert cols == ["סִפְרַת הָעֲשָׂרוֹת הִיא 6", "סִפְרַת הַיְחִידוֹת הִיא 6"], cols
        assert rows == ["מִסְפָּרִים קְטַנִּים מִ-65", "מִסְפָּרִים גְּדוֹלִים מִ-65"], rows
        assert page.evaluate("[...document.querySelectorAll('.st-cell')].map(c=>c.querySelectorAll('.st-slot').length)") == [2, 2, 2, 2]
        assert page.evaluate("[...document.querySelectorAll('.st-tray .st-tile')].map(t=>+t.dataset.v)") == \
            [96, 64, 56, 63, 26, 67, 69, 76], "the numbers wait in the tray, in the card's (shuffled) order"
        assert "בַּטַּבְלָה" in page.inner_text(".st-q") and "בַּטַּבְלָה" in page.inner_text("#hint")
        assert page.evaluate("getComputedStyle(document.getElementById('chk-btn')).display") == "none", \
            "the card checks itself — no host check button"
        t = _table(page)
        assert t["cols"] == [False, False] and t["rows"] == [False, False] and t["cross"] == NOTHING, \
            "nothing is lit before she touches the table"

    def test_the_row_rules_sit_on_the_right_and_the_first_column_beside_them(self, page):
        """Hebrew table: the row rules down the RIGHT side, the first column next to them."""
        _force(page)
        x = page.evaluate(
            """() => { const X=s=>document.querySelector(s).getBoundingClientRect().left;
                return { rh:X('.st-rh'), c0:X('.st-ch[data-c="0"]'), c1:X('.st-ch[data-c="1"]'),
                         cell0:X('.st-cell[data-cell="0"]'), cell1:X('.st-cell[data-cell="1"]') }; }""")
        assert x["rh"] > x["c0"] > x["c1"]
        assert abs(x["cell0"] - x["c0"]) < 2 and abs(x["cell1"] - x["c1"]) < 2, "a place sits under its column rule"

    def test_tap_a_number_then_a_place_moves_it_and_the_tray_takes_it_back(self, page):
        _force(page)
        _tile(page, 64).click()
        assert _cls(page, "st-sel") == [64]
        _tap_cell(page, 0)
        assert _where(page)[64] == 0 and _cls(page, "st-sel") == []
        _to(page, 64, 3)                                     # a placed number moves on to another place
        assert _where(page)[64] == 3
        _home(page, 64)
        assert _where(page)[64] == -1
        assert page.evaluate("tryFirst") == 0, "moving numbers about is never a mistake"

    def test_a_real_mouse_drag_drops_a_number_and_lights_the_crossing_on_the_way(self, page):
        _force(page)
        a, b = _tile(page, 76).bounding_box(), _cell(page, 3).bounding_box()
        page.mouse.move(a["x"] + a["width"] / 2, a["y"] + a["height"] / 2)
        page.mouse.down()
        page.mouse.move(b["x"] + 14, b["y"] + 10, steps=8)
        assert page.locator(".st-ghost").count() == 1, "the number follows the pointer as a ghost"
        t = _table(page)
        assert t["cols"] == [False, True] and t["rows"] == [False, True] and t["cross"] == [False, False, False, True], \
            f"held over a place, that place's two rules light up: {t}"
        assert t["colYes"] + t["colNo"] + t["rowYes"] + t["rowNo"] == [False] * 8, "…with no verdict on the number"
        page.mouse.up()
        assert _where(page)[76] == 3 and page.locator(".st-ghost").count() == 0
        assert _cls(page, "st-sel") == [], "ending a drag must not leave the number picked up"
        # …and back to the tray
        a, tray = _tile(page, 76).bounding_box(), page.locator(".st-tray").bounding_box()
        page.mouse.move(a["x"] + a["width"] / 2, a["y"] + a["height"] / 2)
        page.mouse.down()
        page.mouse.move(tray["x"] + tray["width"] / 2, tray["y"] + tray["height"] / 2, steps=8)
        page.mouse.up()
        assert _where(page)[76] == -1 and page.locator(".st-ghost").count() == 0

    def test_a_touch_drag_with_real_pointer_events_does_the_same(self, page):
        """The game is played on a tablet: no hover there, so the crossing must
        come from the drag itself (real PointerEvents, pointerType touch)."""
        _force(page)
        ev = """([type, v, cell, dx]) => {
            const t=document.querySelector('.st-tile[data-v="'+v+'"]'), c=document.querySelector('.st-cell[data-cell="'+cell+'"]');
            const a=t.getBoundingClientRect(), b=c.getBoundingClientRect();
            const at = type==='pointerdown' ? [a.left+a.width/2, a.top+a.height/2] : [b.left+14+dx, b.top+10];
            (type==='pointerdown'?t:window).dispatchEvent(new PointerEvent(type,{pointerId:7,pointerType:'touch',isPrimary:true,
                bubbles:true,cancelable:true,clientX:at[0],clientY:at[1]}));
        }"""
        page.evaluate(ev, ["pointerdown", 26, 1, 0])
        page.evaluate(ev, ["pointermove", 26, 1, 3])
        page.evaluate(ev, ["pointermove", 26, 1, 0])
        t = _table(page)
        assert t["cols"] == [False, True] and t["rows"] == [True, False] and t["cross"] == [False, True, False, False], t
        assert "גַּם" in t["cap"] and "וְגַם" in t["cap"], t["cap"]
        page.evaluate(ev, ["pointerup", 26, 1, 0])
        assert _where(page)[26] == 1 and page.locator(".st-ghost").count() == 0
        assert _table(page)["cross"] == NOTHING, "the crossing goes out once the number has landed"

    def test_a_drop_outside_the_table_leaves_the_number_where_it_was(self, page):
        _force(page)
        _to(page, 69, 2)
        a, q = _tile(page, 69).bounding_box(), page.locator(".st-q").bounding_box()
        page.mouse.move(a["x"] + a["width"] / 2, a["y"] + a["height"] / 2)
        page.mouse.down()
        page.mouse.move(q["x"] + 20, q["y"] + 8, steps=6)
        page.mouse.up()
        assert _where(page)[69] == 2 and page.locator(".st-ghost").count() == 0

    def test_a_full_place_refuses_a_third_number(self, page):
        _force(page)
        _to(page, 64, 0)
        _to(page, 63, 0)
        _to(page, 56, 0)
        w = _where(page)
        assert w[64] == 0 and w[63] == 0 and w[56] == -1, "two slots — the third number stays in the tray"
        assert "אֵין כָּאן מָקוֹם" in page.inner_text("#hint")
        assert page.evaluate("tryFirst") == 0 and page.evaluate("report[0].wrongs.length") == 0

    def test_check_with_numbers_still_in_the_tray_only_nudges(self, page):
        _force(page)
        _check(page)
        assert "נִשְׁאֲרוּ עוֹד 8" in page.inner_text("#hint")
        _place_all(page, {v: c for v, c in RIGHT.items() if v != 96})
        _check(page)
        page.wait_for_timeout(200)
        assert "נִשְׁאַר עוֹד מִסְפָּר אֶחָד" in page.inner_text("#hint")
        assert page.evaluate("tryFirst") == 0 and page.evaluate("done") is False
        assert page.evaluate("report[0].wrongs.length") == 0
        assert _cls(page, "st-ok") == [], "nothing is judged until every number is in the table"

    def test_everything_right_first_try_scores_full(self, page):
        _force(page)
        _place_all(page, RIGHT)
        assert "✓" in page.inner_text("#hint"), "with the tray empty the hint sends her to ✓"
        _check(page)
        page.wait_for_function("done === true", timeout=TIMEOUT)
        assert page.evaluate("score") == 25, "first-try correct = the full אלופה 2 points"
        assert page.evaluate("report[0].gotCorrect") is True and page.evaluate("report[0].wrongs.length") == 0
        assert _cls(page, "st-ok") == sorted(RIGHT)

    def test_either_slot_order_inside_a_place_is_right(self, page):
        _force(page)
        _place_all(page, dict(reversed(list(RIGHT.items()))))
        _check(page)
        page.wait_for_function("done === true", timeout=TIMEOUT)
        assert page.evaluate("score") == 25


class TestTheCrossing:
    """The help that is ALWAYS there: what a place asks for."""

    def test_tapping_a_place_lights_its_column_rule_and_its_row_rule(self, page):
        _force(page)
        _tap_cell(page, 2)                                   # tens digit 6  ×  bigger than 65
        t = _table(page)
        assert t["cols"] == [True, False] and t["rows"] == [False, True]
        assert t["cross"] == [False, False, True, False], "the place where the two rules meet"
        assert t["colband"] == [True, False, True, False], "the blue band runs down the whole column"
        assert t["rowband"] == [False, False, True, True], "the orange band runs along the whole row"
        cap = t["cap"]
        assert "גַּם" in cap and "וְגַם" in cap and "סִפְרַת הָעֲשָׂרוֹת הִיא 6" in cap and "גָּדוֹל מִ-65" in cap, cap
        assert t["colYes"] + t["colNo"] + t["rowYes"] + t["rowNo"] == [False] * 8, "it explains the place — it judges nothing"
        _tap_cell(page, 2)                                   # a second tap puts it out
        t = _table(page)
        assert t["cross"] == NOTHING and t["cols"] == [False, False] and t["rows"] == [False, False]

    def test_the_meeting_place_is_painted_in_both_colours(self, page):
        _force(page)
        _tap_cell(page, 1)
        bg = page.evaluate("getComputedStyle(document.querySelector('.st-cell.st-cross')).backgroundImage")
        assert "110, 198, 255" in bg and "255, 179, 92" in bg, f"half the column's blue, half the row's orange: {bg}"
        chips = page.evaluate("[...document.querySelectorAll('.st-cap .st-chip')].map(c=>c.className)")
        assert any("st-cc" in c for c in chips) and any("st-rc" in c for c in chips), \
            "the caption repeats the two rules in the same two colours"

    def test_tapping_a_rule_lights_its_whole_column_or_row(self, page):
        _force(page)
        page.locator(".st-ch[data-c='1']").click()
        t = _table(page)
        assert t["cols"] == [False, True] and t["rows"] == [False, False]
        assert t["colband"] == [False, True, False, True] and t["cross"] == NOTHING
        assert "הַטּוּר" in t["cap"] and "סִפְרַת הַיְחִידוֹת הִיא 6" in t["cap"]
        page.locator(".st-rh[data-r='0']").click()
        t = _table(page)
        assert t["rows"] == [True, False] and t["cols"] == [False, False]
        assert t["rowband"] == [True, True, False, False]
        assert "הַשּׁוּרָה" in t["cap"] and "קָטָן מִ-65" in t["cap"]

    def test_before_a_mistake_picking_a_number_gives_nothing_away(self, page):
        _force(page)
        _tile(page, 56).click()
        t = _table(page)
        assert t["cols"] == [False, False] and t["rows"] == [False, False] and t["cross"] == NOTHING
        assert "56" not in t["cap"]

    def test_the_bulb_walks_the_places_and_plays_by_itself_only_the_first_time(self, page):
        _force(page, seen=False)
        page.wait_for_function("document.querySelector('.st-cell[data-cell=\"0\"]').classList.contains('st-cross')",
                               timeout=TIMEOUT)
        assert page.evaluate("localStorage.getItem('stDemoSeen')") == "1"
        page.wait_for_function("document.querySelector('.st-cell[data-cell=\"1\"]').classList.contains('st-cross')",
                               timeout=TIMEOUT)
        _tile(page, 64).click()                              # any touch of the card stops the walk
        page.wait_for_timeout(1800)
        assert _table(page)["cross"] == NOTHING, "the walk must stop — and stay stopped — once she starts playing"
        # a second card: no walk by itself any more…
        page.evaluate(f"problems=[{USER_CARD}];idx=0;report=[];done=false;tryFirst=0;loadProblem();")
        page.wait_for_selector(".st-tile", timeout=TIMEOUT)
        page.wait_for_timeout(1300)
        assert _table(page)["cross"] == NOTHING
        # …but 💡 plays it whenever she asks
        page.click(".st-corner")
        page.wait_for_timeout(150)
        assert _table(page)["cross"] == [True, False, False, False]


class TestMistakes:
    def test_a_wrong_check_is_one_mistake_and_the_first_red_number_is_explained(self, page):
        """56 and 63 sit in each other's place. ONE mistake for the two of them;
        the six right ones lock green, the two wrong ones stay red in place, and
        56 is explained at once: it IS smaller than 65 (✓ on the row rule) but
        its tens digit is 5 (✗ on the column rule)."""
        _force(page)
        _place_all(page, SWAPPED)
        _check(page)
        page.wait_for_function("tryFirst === 1", timeout=TIMEOUT)
        assert page.evaluate("done") is False
        assert page.evaluate("report[0].wrongs") == ["56, 63"]
        assert _cls(page, "st-bad") == [56, 63] and _cls(page, "st-ok") == [26, 64, 67, 69, 76, 96]
        w = _where(page)
        assert w[56] == 0 and w[63] == 1, "the red numbers stay where she put them"
        t = _table(page)
        assert t["cross"] == [True, False, False, False]
        assert t["colNo"] == [True, False] and t["rowYes"] == [True, False], t
        assert t["colYes"] == [False, False] and t["rowNo"] == [False, False]
        assert "בְּ-56 סִפְרַת הָעֲשָׂרוֹת הִיא 5" in t["cap"], t["cap"]
        marks = page.evaluate("[...document.querySelectorAll('.st-cap .st-chip')].map(c=>[c.classList.contains('st-cc'),c.classList.contains('st-y'),c.classList.contains('st-x')])")
        assert marks == [[True, False, True], [False, True, False]], "✗ on the blue rule, ✓ on the orange one"
        assert "אָדֹם" in page.inner_text("#hint")

    def test_tapping_another_red_number_explains_that_one(self, page):
        _force(page)
        _place_all(page, SWAPPED)
        _check(page)
        page.wait_for_function("tryFirst === 1", timeout=TIMEOUT)
        page.wait_for_selector("#sad-ov", state="hidden", timeout=TIMEOUT)
        _tile(page, 63).click()
        t = _table(page)
        assert t["cross"] == [False, True, False, False]
        assert t["colNo"] == [False, True] and t["rowYes"] == [True, False]
        assert "בְּ-63 סִפְרַת הַיְחִידוֹת הִיא 3" in t["cap"], t["cap"]

    def test_a_size_rule_that_breaks_gets_its_own_reason(self, page):
        _force(page)
        _place_all(page, {**RIGHT, 76: 1, 26: 3})            # 76 among the small ones, 26 among the big ones
        _check(page)
        page.wait_for_function("tryFirst === 1", timeout=TIMEOUT)
        t = _table(page)                                      # 76 in place 1: units 6 ✓, smaller than 65 ✗
        assert t["colYes"] == [False, True] and t["rowNo"] == [True, False], t
        assert "76 גָּדוֹל מִ-65" in t["cap"], t["cap"]

    def test_check_while_a_red_number_has_not_moved_only_nudges(self, page):
        _force(page)
        _place_all(page, SWAPPED)
        _check(page)
        page.wait_for_function("tryFirst === 1", timeout=TIMEOUT)
        page.wait_for_selector("#sad-ov", state="hidden", timeout=TIMEOUT)
        _check(page)
        page.wait_for_timeout(250)
        assert page.evaluate("tryFirst") == 1 and page.evaluate("report[0].wrongs.length") == 1, \
            "✓ on the same wrong table must not cost a second mistake"
        assert "הָאֲדֻמִּים" in page.inner_text("#hint")

    def test_a_locked_number_cannot_be_moved(self, page):
        _force(page)
        _place_all(page, SWAPPED)
        _check(page)
        page.wait_for_function("tryFirst === 1", timeout=TIMEOUT)
        page.wait_for_selector("#sad-ov", state="hidden", timeout=TIMEOUT)
        _tile(page, 64).click()                               # green — a tap does not pick it up
        assert _cls(page, "st-sel") == []
        a, tray = _tile(page, 64).bounding_box(), page.locator(".st-tray").bounding_box()
        page.mouse.move(a["x"] + a["width"] / 2, a["y"] + a["height"] / 2)
        page.mouse.down()
        page.mouse.move(tray["x"] + tray["width"] / 2, tray["y"] + tray["height"] / 2, steps=6)
        page.mouse.up()
        assert _where(page)[64] == 0 and page.locator(".st-ghost").count() == 0

    def test_fixing_the_red_numbers_solves_at_two_thirds(self, page):
        _force(page)
        _place_all(page, SWAPPED)
        _check(page)
        page.wait_for_function("tryFirst === 1", timeout=TIMEOUT)
        page.wait_for_selector("#sad-ov", state="hidden", timeout=TIMEOUT)
        _home(page, 63)
        assert _cls(page, "st-bad") == [56], "a number that leaves its wrong place is no longer red"
        _to(page, 56, 1)
        _to(page, 63, 0)
        _check(page)
        page.wait_for_function("done === true", timeout=TIMEOUT)
        assert page.evaluate("score") == 17, "the second try is worth 67% of 25"
        assert page.evaluate("report[0].gotCorrect") is True

    def test_after_one_mistake_a_number_from_the_tray_shows_its_two_digits(self, page):
        _force(page)
        _place_all(page, SWAPPED)
        _check(page)
        page.wait_for_function("tryFirst === 1", timeout=TIMEOUT)
        page.wait_for_selector("#sad-ov", state="hidden", timeout=TIMEOUT)
        _home(page, 56)
        _tile(page, 56).click()
        t = _table(page)
        assert "סִפְרַת הָעֲשָׂרוֹת הִיא 5" in t["cap"] and "סִפְרַת הַיְחִידוֹת הִיא 6" in t["cap"], t["cap"]
        assert t["cross"] == NOTHING and t["cols"] == [False, False], "the digits by name — not the place yet"

    def test_after_two_mistakes_a_number_lights_its_own_column_and_row(self, page):
        """The last step of the help: picking a number lights ITS column rule and
        ITS row rule, and the place where they meet glows; held over a place it
        gets ✓ / ✗ on both rules. By then the card is worth 0."""
        _force(page)
        _place_all(page, SWAPPED4)
        _check(page)
        page.wait_for_function("tryFirst === 1", timeout=TIMEOUT)
        page.wait_for_selector("#sad-ov", state="hidden", timeout=TIMEOUT)
        assert page.evaluate("report[0].wrongs") == ["56, 63, 67, 76"]
        _home(page, 56); _home(page, 63); _home(page, 67); _home(page, 76)
        _place_all(page, {63: 0, 56: 1, 67: 3, 76: 2})       # one pair fixed, the other wrong again
        _check(page)
        page.wait_for_function("tryFirst === 2", timeout=TIMEOUT)
        page.wait_for_selector("#sad-ov", state="hidden", timeout=TIMEOUT)
        assert page.evaluate("report[0].wrongs") == ["56, 63, 67, 76", "67, 76"]
        assert "נִפְגָּשִׁים" in page.inner_text("#hint")
        _home(page, 67); _home(page, 76)                      # both leave: their places have a free slot again
        _tile(page, 67).click()
        t = _table(page)
        assert t["cols"] == [True, False] and t["rows"] == [False, True], t
        assert t["cross"] == [False, False, True, False], "67: tens digit 6 × bigger than 65"
        assert "נִפְגָּשִׁים" in t["cap"]
        _tile(page, 67).click()                               # put it down again
        # held over the WRONG place: ✗ on the column rule, ✓ on the row rule
        a, b = _tile(page, 67).bounding_box(), _cell(page, 3).bounding_box()
        page.mouse.move(a["x"] + a["width"] / 2, a["y"] + a["height"] / 2)
        page.mouse.down()
        page.mouse.move(b["x"] + 14, b["y"] + 10, steps=8)
        t = _table(page)
        assert t["colNo"] == [False, True] and t["rowYes"] == [False, True], t
        c = _cell(page, 2).bounding_box()
        page.mouse.move(c["x"] + 14, c["y"] + 10, steps=6)
        t = _table(page)
        assert t["colYes"] == [True, False] and t["rowYes"] == [False, True], "…and over the right one: ✓ ✓"
        page.mouse.up()
        assert _where(page)[67] == 2
        _to(page, 76, 3)
        _check(page)
        page.wait_for_function("done === true", timeout=TIMEOUT)
        assert page.evaluate("score") == 0, "solved after two mistakes scores nothing"


class TestGenerator:
    def test_every_generated_card_is_sound(self, page):
        """300 cards: 8 different two-digit numbers, two per place, each obeying
        exactly ONE column rule and ONE row rule; the digit D is 3..7, a number
        with both digits D and the bound itself are never offered; the two digit
        rules sit together on one side and the two size rules on the other —
        either way round; nearly every card has a reversed pair (67 / 76)."""
        enter_mode(page, 'mulc2')
        page.wait_for_function("typeof EXERCISES.types.sort_table==='object'", timeout=TIMEOUT)
        r = page.evaluate(
            """() => { const T=EXERCISES.types.sort_table, bad=[], digits=new Set(), flips=new Set(), orders=new Set();
                let rev=0;
                for(let i=0;i<300;i++){
                    const c=T.make('mulc2')[0], all=c.cols.concat(c.rows);
                    const dig=all.filter(x=>x.k==='tens'||x.k==='units'), siz=all.filter(x=>x.k==='lt'||x.k==='gt');
                    const D=dig[0].n, N=siz[0].n, ks=a=>a.map(x=>x.k).sort().join();
                    const fail=m=>bad.push(m+' '+JSON.stringify(c));
                    if(c.t!==TST||c.a!==8||c.nums.length!==8||new Set(c.nums).size!==8) fail('shape');
                    if(dig.length!==2||siz.length!==2||dig[1].n!==D||siz[1].n!==N) fail('rules');
                    if(ks(dig)!=='tens,units'||ks(siz)!=='gt,lt') fail('pair');
                    if(!(ks(c.cols)==='tens,units'&&ks(c.rows)==='gt,lt')&&!(ks(c.cols)==='gt,lt'&&ks(c.rows)==='tens,units')) fail('sides');
                    if(D<3||D>7||Math.floor(N/10)!==D||N%10<2||N%10>7||N===D*11) fail('range');
                    const per=[0,0,0,0];
                    c.nums.forEach(v=>{
                        if(v<10||v>99||v===N||v===D*11) fail('number '+v);
                        if(c.cols.filter(x=>T._obeys(x,v)).length!==1||c.rows.filter(x=>T._obeys(x,v)).length!==1) fail('ambiguous '+v);
                        per[T._cellOf(c,v)]++;
                    });
                    if(per.join()!=='2,2,2,2') fail('per place '+per);
                    const R=v=>(v%10)*10+Math.floor(v/10);
                    if(c.nums.some(v=>v!==R(v)&&c.nums.includes(R(v)))) rev++;
                    digits.add(D); flips.add(ks(c.cols)); orders.add(c.cols[0].k+'/'+c.rows[0].k);
                }
                return { bad:bad.slice(0,3), digits:[...digits].sort(), flips:flips.size, orders:orders.size, rev }; }""")
        assert r["bad"] == [], r["bad"]
        assert r["digits"] == [3, 4, 5, 6, 7]
        assert r["flips"] == 2, "the digit rules are sometimes on top and sometimes at the side"
        assert r["orders"] == 8, "and each pair of rules comes in either order"
        assert r["rev"] >= 255, f"nearly every card holds a reversed pair, got {r['rev']}/300"

    def test_the_digit_changes_from_card_to_card(self, page):
        enter_mode(page, 'mulc2')
        page.wait_for_function("typeof EXERCISES.types.sort_table==='object'", timeout=TIMEOUT)
        ds = page.evaluate(
            """() => { const T=EXERCISES.types.sort_table, o=[];
                T._resetRotation();                       // the deck that was just built took a card too
                for(let i=0;i<20;i++){const c=T.make('mulc2')[0];o.push(c.cols.concat(c.rows).find(x=>x.k==='tens').n);}
                return o; }""")
        for i in range(0, 20, 5):
            assert sorted(ds[i:i + 5]) == [3, 4, 5, 6, 7], f"five cards in a row use five different digits: {ds}"

    def test_a_generated_card_mounts_and_solves(self, page):
        enter_mode(page, 'mulc2')
        page.wait_for_function("typeof EXERCISES.types.sort_table==='object'", timeout=TIMEOUT)
        page.evaluate("localStorage.setItem('stDemoSeen','1')")
        page.evaluate("mode='mulc2';score=0;problems=[EXERCISES.types.sort_table.make('mulc2')[0]];idx=0;report=[];done=false;tryFirst=0;loadProblem();")
        page.wait_for_selector(".st-tile", timeout=TIMEOUT)
        where = page.evaluate("Object.fromEntries(problems[0].nums.map(v=>[v,EXERCISES.types.sort_table._cellOf(problems[0],v)]))")
        _place_all(page, {int(v): c for v, c in where.items()})
        _check(page)
        page.wait_for_function("done === true", timeout=TIMEOUT)
        assert page.evaluate("score") == 25


class TestWhereItAppears:
    @pytest.mark.parametrize("mode", ["mulc", "mulc2"])
    def test_every_champion_game_has_one_table_card(self, page, mode):
        enter_mode(page, mode)
        page.wait_for_function("typeof EXERCISES.types.sort_table==='object' && problems.length>0", timeout=TIMEOUT)
        decks = page.evaluate("[1,2,3,4,5,6].map(()=>{const d=makePool(mode);return [d.length,d.filter(p=>p.t===TST).length,d[0].t===TMK];})")
        assert decks == [[15, 1, True]] * 6, f"15 cards, ONE table card, the × card first: {decks}"

    @pytest.mark.parametrize("mode", ["mulc", "mulc2"])
    def test_the_other_champion_types_still_come_round_within_four_games(self, page, mode):
        """Five of the 10 maths slots are taken in every game (×, __+__+__, range,
        table, one times-table card), so the 18 rotating types share 5 — each
        must still appear within four games."""
        enter_mode(page, mode)
        page.wait_for_function("typeof EXERCISES.types.sort_table==='object' && problems.length>0", timeout=TIMEOUT)
        r = page.evaluate(
            """() => { const R=READING_KINDS.map(k=>EXERCISES.types[k].t).concat([EXERCISES.types.logic.t]);
                const games=[]; for(let i=0;i<9;i++) games.push([...new Set(makePool(mode).map(p=>p.t).filter(t=>!R.includes(t)))]);
                const all=new Set(games.flat()), miss=[];
                for(let i=0;i+4<=9;i++){ const s=new Set(games.slice(i,i+4).flat()); [...all].forEach(t=>{if(!s.has(t))miss.push(i+':'+t);}); }
                return { n:all.size, miss, table:all.has(TST) }; }""")
        assert r["table"] and r["n"] == 24, f"21 אלופה types + the sorting table + the two times-table cards, got {r['n']}"
        assert r["miss"] == [], f"types missing from a window of four games: {r['miss']}"

    def test_the_report_row_lists_the_numbers_and_the_four_places(self, page):
        _force(page)
        _place_all(page, RIGHT)
        _check(page)
        page.wait_for_function("done === true", timeout=TIMEOUT)
        row = page.evaluate("_reportRows()[0]")
        assert row["eq"] == "🗂️ טַבְלָה: 26 56 63 64 67 69 76 96", row
        assert row["correct"] == "63 64 · 26 56 · 67 69 · 76 96", row
        assert row["ok"] is True

    def test_the_tester_handle_deals_table_cards_only(self, page):
        enter_mode(page, 'tbl')
        page.wait_for_function("typeof problems!=='undefined' && problems.length===5 && problems.every(p=>p.t===TST)",
                               timeout=TIMEOUT)
        assert page.evaluate("modePts()") == 15
