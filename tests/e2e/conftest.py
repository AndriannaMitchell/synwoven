# Shared fixtures: serves the game over HTTP (needed for offline mode) and opens a fresh browser page.
import functools, http.server, pathlib, socketserver, threading
import pytest
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]

@pytest.fixture(scope="session")
def base_url():
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
    handler.log_message = lambda *a: None
    with socketserver.ThreadingTCPServer(("127.0.0.1", 0), handler) as srv:
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        yield f"http://localhost:{srv.server_address[1]}/"
        srv.shutdown()

@pytest.fixture(scope="session")
def browser():
    with sync_playwright() as p:
        b = p.chromium.launch()
        yield b
        b.close()

@pytest.fixture
def page(browser, base_url):
    ctx = browser.new_context(viewport={"width": 1100, "height": 900})
    pg = ctx.new_page()
    pg.errors = []
    pg.on("pageerror", lambda e: pg.errors.append(str(e)))
    # Fonts are optional; block them so tests do not depend on the network.
    pg.route("**/fonts.g*/**", lambda r: r.abort())
    pg.goto(base_url)
    pg.wait_for_selector(".cat")
    yield pg
    ctx.close()
