# Browser security tests: injected markup never runs, bad imports are refused, tampered storage is repaired,
# and Code Builder runs player code in an isolated sandbox that cannot grade itself.
import json

PAYLOAD = '"><img src=x onerror="window.__xss=1"><svg onload="window.__xss=1"></textarea><script>window.__xss=1</script>'
TABS = ["play", "map", "tree", "labs", "journal", "interview", "vocab", "study", "mine"]


def _no_injection(page):
    assert page.evaluate("window.__xss") is None
    assert page.evaluate("document.querySelectorAll('[onerror],[onload]').length") == 0
    assert page.evaluate("[...document.scripts].filter(s => !s.src).length") == 0


def _import(page, state):
    page.click("[data-tab=mine]")
    page.fill("#xf", json.dumps({"bq": 1, "state": state}))
    page.click("#xfImp")
    return page.inner_text("#xfMsg")


def test_injected_markup_never_runs_anywhere(page):
    hostile = {
        "bq-idv": 3,
        "bq-c": {"q": [{"id": "x1", "c": "cpp", "d": 1, "q": PAYLOAD, "code": PAYLOAD, "o": [PAYLOAD, "b" + PAYLOAD, "c", "d"], "e": PAYLOAD}],
                 "v": [{"id": 7, "c": "cpp", "t": PAYLOAD, "d": PAYLOAD}, {"id": 8, "c": "cpp", "t": "t2", "d": "d2"},
                       {"id": 9, "c": "cpp", "t": "t3", "d": "d3"}, {"id": 10, "c": "cpp", "t": "t4", "d": "d4"}]},
        "bq-sp": [{"s": PAYLOAD, "acc": PAYLOAD, "f": 1, "d": "2026-12-07"}],
        "bq-code": {"sumTo": {"c": PAYLOAD, "u": 1}},
        "bq-j": {"x1": {"n": 2, "last": 1, "fixed": False, "u": 1}},
        "bq-wm": {"py:s": PAYLOAD},
    }
    assert "merged" in _import(page, hostile)
    # The backup import for added questions takes the same path.
    page.fill("#bk", json.dumps({"q": [{"id": "x2", "c": "java", "q": PAYLOAD, "o": [PAYLOAD, "2"], "e": PAYLOAD}], "v": []}))
    page.click("#bkImp")
    for t in TABS:
        page.click(f"[data-tab={t}]"); page.wait_for_timeout(80)
    page.click("[data-tab=play]")
    page.evaluate("cfg.sel = new Set(['cpp']); begin(customQ().concat(vocabQs().filter(q => q.c === 'cpp')).slice(0, 6))")
    page.evaluate("answer(0)"); page.click("#bNext"); page.evaluate("answer(1)")
    page.click("[data-tab=labs]"); page.click("[data-lab=code]"); page.click("[data-tab=labs]"); page.click("[data-lab=sprint]")
    page.click("[data-tab=vocab]")
    _no_injection(page)
    assert page.errors == []


def test_bad_imports_are_refused_and_change_nothing(page):
    before = page.evaluate("JSON.stringify(Object.entries(localStorage).sort())")
    assert "not a valid" in _import_raw(page, "not json at all")
    assert "not a valid" in _import_raw(page, json.dumps({"state": []}))
    assert "too large" in _import_raw(page, "x" * 3_000_001)
    assert page.evaluate("JSON.stringify(Object.entries(localStorage).sort())") == before
    assert page.errors == []


def _import_raw(page, text):
    page.click("[data-tab=mine]")
    page.evaluate("t => { document.getElementById('xf').value = t }", text)
    page.click("#xfImp")
    return page.inner_text("#xfMsg")


def test_tampered_storage_is_repaired_on_load(page):
    page.evaluate("""() => {
      localStorage.setItem('bq-xp', JSON.stringify('lots'));
      localStorage.setItem('bq-c', JSON.stringify({ q: [{ id: 'z', c: 'constructor', q: 'x', o: ['a', 'b'] }], v: 'nope' }));
      localStorage.setItem('bq-sp', JSON.stringify({ not: 'an array' }));
      localStorage.setItem('bq-m', '{"__proto__": {"polluted": 1}, "cpp-001": 1}');
      localStorage.setItem('bq-h', 'not json');
    }""")
    page.reload(); page.wait_for_selector(".cat")
    for t in TABS:
        page.click(f"[data-tab={t}]")
    assert page.evaluate("JSON.parse(localStorage.getItem('bq-xp'))") == 0
    assert page.evaluate("JSON.parse(localStorage.getItem('bq-c'))") == {"q": [], "v": []}
    assert page.evaluate("JSON.parse(localStorage.getItem('bq-sp'))") == []
    assert page.evaluate("({}).polluted") is None
    assert page.errors == []


def _run_code(page, code):
    page.click("[data-tab=labs]"); page.click("[data-lab=code]")
    page.fill("#cbEd", code); page.click("#cbRun")
    page.wait_for_function("() => /passed|Error|too long|unexpected/.test(document.getElementById('cbRes').innerText)")
    return page.inner_text("#cbRes")


def test_code_runs_in_an_isolated_origin(page):
    out = _run_code(page, "function sumTo(n){ return String(self.origin) }")
    assert page.evaluate("CBR.ok") is True
    assert '"null"' in out  # the sandbox has an opaque origin, not the app's
    out = _run_code(page, "function sumTo(n){ try { return typeof indexedDB === 'undefined' ? 'none' : String(indexedDB.open('x')) } catch (e) { return e.name } }")
    assert "SecurityError" in out or '"none"' in out or "undefined" in out


def test_sandbox_cannot_mark_its_own_tests_as_passed(page):
    out = _run_code(page, "function sumTo(n){ return -1 }\n"
                    "try { __bq.post({ res: [0,1,2,3,4].map(() => ({ g: '0', ok: true })), logs: [] }) } catch (e) {}\n"
                    "try { postMessage({ res: [0,1,2,3,4].map(() => ({ g: '0', ok: true })), logs: [] }) } catch (e) {}")
    # A forged message is graded on its values like any other result: claiming ok:true counts for nothing,
    # so only the two tests whose correct answer really is 0 pass.
    assert "5 of 5" not in out and "2 of 5 tests passed" in out and "Expected 15, got 0" in out


def test_sandbox_never_receives_the_expected_answers(page):
    out = _run_code(page, "function sumTo(n){ return 0 }\naddEventListener('message', e => __bq.post({ err: JSON.stringify(e.data), logs: [] }))")
    args = page.evaluate("JSON.stringify(CODE.find(c => c.fn === 'sumTo').tests.map(t => t[0]))")
    assert args in out.replace(" ", "")


def test_leaving_code_builder_stops_a_running_program(page):
    page.click("[data-tab=labs]"); page.click("[data-lab=code]")
    page.fill("#cbEd", "function sumTo(n){ while (true) {} }"); page.click("#cbRun")
    page.wait_for_function("() => CBR.map.size === 1")
    page.click("[data-tab=map]")
    assert page.evaluate("CBR.map.size") == 0


def test_offline_copy_can_be_reset_without_losing_progress(browser, base_url):
    ctx = browser.new_context(); pg = ctx.new_page()
    pg.route("**/fonts.g*/**", lambda r: r.abort())
    pg.goto(base_url); pg.wait_for_selector(".cat")
    pg.evaluate("navigator.serviceWorker.ready")
    pg.wait_for_function("async () => (await caches.keys()).length > 0")
    pg.evaluate("localStorage.setItem('bq-xp', '1234')")
    pg.click("#aboutBox summary")
    with pg.expect_navigation():
        pg.click("#bResetCache")
    pg.wait_for_selector(".cat")
    assert pg.evaluate("localStorage.getItem('bq-xp')") == "1234"
    ctx.close()


def test_python_runs_isolated_without_network_or_reporting_channel(browser, base_url):
    # Serves the pinned Pyodide from the local npm package (npm install) instead of jsDelivr, so this runs offline.
    import os, mimetypes, pathlib, pytest
    root = pathlib.Path(__file__).resolve().parents[2] / "node_modules" / "pyodide"
    if not (root / "pyodide.js").exists():
        pytest.skip("run npm install to test Python in the browser")
    def serve(route):
        name = route.request.url.split("/full/")[-1].split("?")[0]
        f = root / name
        if not f.exists():
            return route.fulfill(status=404, body="missing", headers={"access-control-allow-origin": "*"})
        ct = "application/wasm" if name.endswith(".wasm") else (mimetypes.guess_type(name)[0] or "application/octet-stream")
        route.fulfill(status=200, body=f.read_bytes(), headers={"content-type": ct, "access-control-allow-origin": "*"})
    ctx = browser.new_context(); ctx.route("https://cdn.jsdelivr.net/pyodide/v0.27.7/full/**", serve)
    pg = ctx.new_page(); pg.route("**/fonts.g*/**", lambda r: r.abort())
    pg.goto(base_url); pg.wait_for_selector(".cat")
    pg.click("[data-tab=labs]"); pg.click("[data-lab=code]"); pg.locator("#sCbL button").nth(1).click()
    def run(code, wait=120000):
        pg.fill("#cbEd", code); pg.evaluate("document.getElementById('cbRes').innerHTML = ''"); pg.click("#cbRun")
        pg.wait_for_function("() => /passed|Error|could not|too long/.test(document.getElementById('cbRes').innerText)", timeout=wait)
        return pg.inner_text("#cbRes")
    assert "5 of 5 tests passed" in run("def sum_to(n):\n    return n*(n+1)//2 if n>0 else 0\n")
    assert pg.evaluate("CBR.ok") is True
    out = run('import js\ndef sum_to(n):\n    return str(js.self.postMessage)\n', 20000)
    assert '"None"' in out  # the reporting channel is hidden from player code
    out = run('import js\ndef sum_to(n):\n    try:\n        js.fetch("https://example.com")\n        return "fetched"\n    except Exception as e:\n        return type(e).__name__\n', 20000)
    assert "fetched" not in out
    assert "took too long" in run("def sum_to(n):\n    while True:\n        pass\n", 20000)
    ctx.close()
