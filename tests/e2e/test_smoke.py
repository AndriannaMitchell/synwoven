# Browser smoke tests: core flows, keyboard play, mobile layout, saved progress, offline mode, code runner.
import json

TABS = ["play", "tree", "labs", "journal", "interview", "vocab", "study", "mine"]

def answer_current(pg):
    if pg.locator("#ans [data-i]").count():
        pg.locator("#ans [data-i]").first.click()
    elif pg.locator("#ans [data-add]").count():
        while pg.locator("#ans [data-add]:not([disabled])").count():
            pg.locator("#ans [data-add]:not([disabled])").first.click()
        pg.click("#oCheck")
    elif pg.locator("#ans [data-l]").count():
        for j in range(pg.locator("#ans [data-l]").count()):
            pg.click(f'#ans [data-l="{j}"]'); pg.click(f'#ans [data-r="{j}"]')
    else:
        pg.click("#bvRev"); pg.click("#bvDone")

def test_loads_all_topics_without_errors(page):
    assert page.locator(".cat").count() == 21
    for t in TABS:
        page.click(f"[data-tab={t}]")
    assert page.errors == []

def test_keyboard_play_and_progress_survives_reload(page):
    page.click(".cat[data-k=cpp]")
    page.click('#sTypes [data-v="v"]'); page.click('#sTypes [data-v="b"]')  # C++ has no puzzles, so only concepts remain
    page.click("#bStart")
    page.keyboard.press("1")
    assert page.is_visible("#exp")
    page.keyboard.press("Enter")
    assert page.inner_text("#hProg").startswith("Question 2")
    history = page.evaluate("JSON.parse(localStorage.getItem('bq-h'))")
    assert len(history) == 1
    page.reload(); page.wait_for_selector(".cat")
    assert page.evaluate("Object.keys(JSON.parse(localStorage.getItem('bq-h'))).length") == 1
    assert page.errors == []

def test_full_round_reaches_results(page):
    page.click("#bStart")
    for _ in range(10):
        answer_current(page)
        page.click("#bNext")
    assert page.is_visible("#vEnd")
    assert "of 10" in page.inner_text("#eKv")

def test_mobile_layout_has_no_sideways_scroll(browser, base_url):
    ctx = browser.new_context(viewport={"width": 360, "height": 780})
    pg = ctx.new_page(); pg.route("**/fonts.g*/**", lambda r: r.abort())
    pg.goto(base_url); pg.wait_for_selector(".cat")
    for t in TABS:
        pg.click(f"[data-tab={t}]")
        assert pg.evaluate("document.documentElement.scrollWidth") <= 360, t
    ctx.close()

def test_works_offline_after_first_visit(browser, base_url):
    ctx = browser.new_context()
    pg = ctx.new_page(); pg.route("**/fonts.g*/**", lambda r: r.abort())
    pg.goto(base_url); pg.wait_for_selector(".cat")
    pg.wait_for_function("navigator.serviceWorker.controller !== null || navigator.serviceWorker.ready.then(()=>true)")
    pg.reload(); pg.wait_for_selector(".cat")
    ctx.set_offline(True)
    pg.reload(); pg.wait_for_selector(".cat")
    assert pg.locator(".cat").count() == 21
    ctx.close()

def test_old_saved_progress_is_upgraded(page):
    page.evaluate("localStorage.clear()")
    page.evaluate("localStorage.setItem('bq-m', JSON.stringify({'0': 1, 'b-0': 1}))")
    page.reload(); page.wait_for_selector(".cat")
    m = page.evaluate("JSON.parse(localStorage.getItem('bq-m'))")
    assert set(m) == {"cpp-001", "cpp-bug-01"}
    assert page.evaluate("localStorage.getItem('bq-idv')") == "3"

def test_code_builder_runs_and_stops_infinite_loops(page):
    page.click("[data-tab=labs]"); page.click("[data-lab=code]")
    page.fill("#cbEd", "function sumTo(n){ return n > 0 ? n * (n + 1) / 2 : 0 }")
    page.click("#cbRun"); page.wait_for_selector("#cbRes .right")
    assert "5 of 5 tests passed" in page.inner_text("#cbRes")
    page.fill("#cbEd", "function sumTo(n){ while (true) {} }")
    page.click("#cbRun"); page.wait_for_timeout(3000)
    assert "took too long" in page.inner_text("#cbRes")

def test_code_builder_blocks_network(page):
    page.click("[data-tab=labs]"); page.click("[data-lab=code]")
    page.fill("#cbEd", "function sumTo(n){ fetch('https://example.com'); return 0 }")
    page.click("#cbRun"); page.wait_for_selector("#cbRes .tests")
    assert "fetch is not a function" in page.inner_text("#cbRes")


def test_algorithm_visualizer_steps_and_awards(page):
    page.click("[data-tab=labs]"); page.click("[data-lab=viz]")
    page.click("[data-pa=end]")
    assert "sorted" in page.inner_text("#vzBody .vznote").lower()
    page.click("#sVz [data-v=bst]"); page.click("[data-op=chal]")
    vals = sorted(int(x) for x in page.eval_on_selector_all("#vbBox [data-v]", "els => els.map(e => e.dataset.v)"))
    for v in vals:
        page.locator(f'#vbBox [data-v="{v}"]').click()
    assert "+150 XP" in page.inner_text("#vzBody .vznote")
    page.click("#sVz [data-v=sort]")  # switching views mid-animation must not throw
    page.click("[data-pa=play]"); page.click("#sVz [data-v=list]"); page.wait_for_timeout(1500)
    assert page.errors == []


def test_circuit_lab_checks_truth_table(page):
    page.click("[data-tab=labs]"); page.click("[data-lab=circ]")
    page.select_option("[data-g=g1]", "AND"); page.click("#clCheck")
    assert "do not match" in page.inner_text("#clMsg") or "does not match" in page.inner_text("#clMsg")
    page.select_option("[data-g=g1]", "NAND"); page.click("#clCheck")
    assert "matches the target" in page.inner_text("#clMsg")
    assert page.errors == []


def test_packet_journey_needs_right_answers(page):
    page.click("[data-tab=labs]"); page.click("[data-lab=net]")
    for _ in range(40):
        if page.locator("#njQ").count() and page.locator("#njNext").is_disabled():
            for k in range(4):
                page.locator(f'#njQ [data-k="{k}"]').click()
                if not page.locator("#njNext").is_disabled():
                    break
        if page.locator("#njNext").count() == 0 or page.locator("#njNext").is_disabled():
            break
        page.click("#njNext")
    assert "Journey complete" in page.inner_text("#njDone")
    assert page.errors == []


SOLVE = """right => { const q = G.pool[G.cur];
  if (q.kind === 'mc') { const i = G.order.findIndex(x => x.i === 0); answer(right ? i : (i + 1) % G.order.length); }
  else if (q.kind === 'bug' && right) answer(q.bug[0]);
  else settle(q, right, 'x', () => {}, ''); }"""


def _open_place(page, place):
    if page.locator("#wmPanel").is_visible() and page.viewport_size["width"] > 860:
        page.click("[data-close]")
    page.click(f'[data-w="{place}"]')


def _mission(page, place, mid, right=True):
    page.click("[data-tab=map]"); _open_place(page, place); page.click(f'[data-mission="{mid}"]')
    for _ in range(20):
        if not page.locator("#vGame").is_visible():
            break
        page.evaluate(SOLVE, right); page.click("#bNext")
    return page.inner_text("#eTitle")


def test_world_map_missions_unlock_the_next_region(page):
    page.click("[data-tab=map]")
    _open_place(page, "t:py")
    assert page.locator('[data-mission="py:p"]').is_disabled()
    assert "Not cleared" in _mission(page, "t:py", "py:s", right=False)
    assert "Mission complete" in _mission(page, "t:py", "py:s")
    page.click("#bMap")
    assert not page.locator('[data-mission="py:p"]').is_disabled()
    for t in ["java", "cpp", "oop"]:
        _mission(page, f"t:{t}", f"{t}:s")
    assert "Mission complete" in _mission(page, "g:0", "gate:0")
    assert "Architecture Highlands is now open" in page.inner_text("#eKv")
    page.reload(); page.wait_for_selector(".cat"); page.click("[data-tab=map]")
    _open_place(page, "t:dsa")
    assert not page.locator('[data-mission="dsa:s"]').is_disabled()
    assert "Regions cleared1 of 5" in page.inner_text("#wmSum").replace("\n", "")
    assert page.errors == []


def test_world_map_fits_a_phone(browser, base_url):
    ctx = browser.new_context(viewport={"width": 390, "height": 844}); pg = ctx.new_page()
    pg.route("**/fonts.g*/**", lambda r: r.abort())
    pg.goto(base_url); pg.wait_for_selector(".cat"); pg.click("[data-tab=map]")
    assert pg.evaluate("document.documentElement.scrollWidth") <= 390
    pg.click('[data-w="t:java"]'); pg.click("[data-up]")
    assert pg.evaluate("document.activeElement.dataset.w") == "t:java"
    ctx.close()
