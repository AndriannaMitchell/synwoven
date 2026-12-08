# Synwoven

**What was once learned is now understood.**

> Knowledge was never meant to exist in fragments. Every concept, every pattern and every discovery is a thread. When woven together, what we once memorized becomes something we truly understand.

Synwoven is a computer science learning world, from programming fundamentals to engineering practice. Subjects are destinations on a map, questions are played on the road between them, and labs let you see algorithms, circuits and networks work. It runs entirely in the browser: no account, no server and no install required.

Synwoven was previously called Byte Quest. Saved progress carries over automatically (storage keys still use the `bq-` prefix so nothing is lost).

Created by Andrianna Mitchell. © 2026 Andrianna Mitchell. All rights reserved. See [License](#license).

## What's inside

**21 topic worlds:** C++, Java, Python, OOP modeling and design, data structures and algorithms, discrete math, operating platforms, client/server and databases, SQL, graphics and OpenGL, networking, secure coding, testing and QA, software engineering, systems analysis and design, project scheduling, linear algebra, calculus, statistics, full-stack development, and ethics in computing.

**Content:** 418 questions, 564 vocabulary terms, 40 spot-the-bug items, 24 puzzles, 36 interview prompts and 18 coding challenges (17 also in Python).

**Modes**
- Practice, exam mode, timer, daily challenge and smart review (spaced repetition at 1, 3, 7, 14, 30 and 60 days)
- Six-step mastery for every item, a skill tree with five stages and five levels per world, and XP that rewards retention
- World map: an illustrated game map with forests, roads, villages, mountains and coastlines, where locked regions are covered in fog. Five regions and 21 destinations, each marked with a banner flag. Each subject has Scout, Training and a named subject boss; each region ends with a gate guardian whose fight mixes all of its subjects, and clearing it unlocks the next region. Free practice and labs are never locked
- Final boss: a ten-step "build a complete system" challenge at the end of the map
- Mistake journal that records every miss and tracks fixes
- Interview prep with key points and model answers
- Vocabulary glossary, flashcards and a timed matching game
- Labs: Code Builder (JavaScript and Python, run against tests), Memory Manager, Logic Dungeon, Transformation Lab and Sprint planner
- Algorithm Visualizer: step through five sorts side by side, linked lists, stacks and queues (with a circular buffer and a bracket checker), hash tables with chaining or probing, and binary search trees, with time and space complexity at every step
- Circuit Lab: build NOT from NAND, XOR, a half adder, a majority vote and a multiplexer, check them against a truth table, and explore a full adder
- Packet Journey: follow a web request through DNS, NAT, the TCP handshake, TTL and packet loss, with the contents of each layer at every hop
- My questions: add your own questions and terms

**Works on phones**, installs to the home screen and works offline after the first visit (Python needs a connection the first time).

## How mastery and XP work

Every question, term and puzzle tracks its own answer history and climbs a mastery ladder:

| Status | Requirement |
| --- | --- |
| Undiscovered | Never attempted |
| Discovered | Attempted, not yet answered correctly |
| Learning | Answered correctly |
| Practiced | Correct on two or more attempts |
| Proficient | Correct on two or more different days |
| Mastered | Still correct a week or more after an earlier correct answer |

A new miss drops an item back to Learning until it is proven again. A world's level comes from the mastery of everything in it, so cramming one afternoon cannot max out a topic.

XP rewards learning, not repetition: 100 for the first correct answer to an item, 60 for a correct review that was due, 30 for another correct answer on a later day, and nothing for repeating an item on the same day. Reaching Practiced, Proficient or Mastered for the first time adds 25, 50 or 100 (once per item). Lab challenges pay once, and the final boss pays 500 XP once per day.

## Privacy

- **Progress stays in the player's browser** (localStorage): scores, XP, review schedule, code, added questions and the mistake journal. Nothing is sent to a server. There are no accounts, ads, cookies or analytics.
- **Moving progress between devices** uses a progress code (My questions → Move your progress). The code contains the player's saved progress, so it should be treated like a personal file.
- **Outside requests:**
  - Fonts load from Google Fonts (`fonts.googleapis.com`, `fonts.gstatic.com`), which means Google receives the visitor's IP address. To avoid this, download the fonts and serve them from the repository.
  - The Python runtime (Pyodide 0.27.7, about 10 MB) loads from jsDelivr (`cdn.jsdelivr.net`) only when a player first chooses Python in Code Builder.
- **Claude-hosted copy only:** when the game runs inside Claude, progress can also sync to the player's own Claude account. That code path does nothing anywhere else.

## Security

Synwoven is built on the assumption that every input can be manipulated, every client-side value can be changed, and every trust boundary needs to be verified. The full threat model, checklist status and reporting policy are in [SECURITY.md](SECURITY.md).

- **Code Builder isolation:** player code runs in workers started inside `runner.html`, a sandboxed frame with an opaque (`null`) origin. It cannot read the app's storage, cookies or page, and its own Content Security Policy blocks every network request except the pinned Python runtime on jsDelivr. Inside, the workers are also locked down (no `fetch`, `XMLHttpRequest`, `WebSocket`, `importScripts`, storage or nested workers) and the reporting channel is hidden from player code. If a host blocks the frame, the locked-down workers run in the page instead.
- **Grading outside the sandbox:** the sandbox receives only the test inputs, never the expected answers, and returns only what the function produced. Pass or fail is decided by `engine/grader.js` in the app, so code cannot mark its own tests as passed.
- **Time limits and cleanup:** JavaScript runs stop after 2.5 seconds and Python after 5 seconds. Leaving Code Builder, switching challenge or resetting stops a running program, including Python.
- **Untrusted data:** progress codes, synced data, the added-questions backup and local storage are all validated by strict schemas in `engine/progress.js`: only known keys, plain values of the right type, clamped numbers, length-limited text, a 3 MB size limit, and no prototype-pollution keys. Tampered or corrupted saves are repaired on load.
- **XSS protection:** everything a player types or imports is escaped before it reaches the page, and an automated test injects markup into every field and checks that none of it runs.
- **Content Security Policy:** the published `index.html` only allows scripts from this site and jsDelivr, styles and fonts from Google Fonts, and connections to this site and jsDelivr; `object-src`, `base-uri` and form submissions are locked down. `wasm-unsafe-eval` is enabled because Python runs as WebAssembly. A `no-referrer` policy keeps page addresses out of requests to outside services.
- **Offline cache:** the service worker caches only successful same-origin responses, versions its cache and deletes old versions on update. "Reset the offline copy" in the About panel clears every cache without touching progress.
- **Scores are for learning:** XP, mastery and answers live in the browser and can be edited by the player. They are not proof of a score. Anything graded for credit would need a server.

## Known limitations

- Code Builder runs JavaScript and Python only. C++ and Java appear in questions, bug hunts and translation challenges, but cannot be executed.
- Progress does not sync automatically between devices on the hosted site; use the progress code.
- Clearing browser data deletes local progress.
- Questions were reviewed for accuracy, but mistakes are possible. Please open an issue if you find one.

## Run it on your computer

Open `index.html` in a browser. Everything except offline mode and Python works this way. For those, run a local server from this folder:

```
python -m http.server 8000
```

Then visit http://localhost:8000

## Publish it with GitHub Pages (free)

1. Sign in to GitHub and create a new **public** repository, for example `synwoven`.
2. Click **Add file → Upload files**, drag in everything from this folder, including the folders (`engine`, `data`, `services`, `ui`, `games`, `icons`, `tests`, `.github`) and the `.nojekyll` file, then click **Commit changes**. Files starting with a dot are hidden by default: on a Mac press Cmd+Shift+. in Finder to show them; on Windows turn on **View → Hidden items**.
3. Go to **Settings → Pages**. Under **Build and deployment**, set **Source** to **Deploy from a branch**, choose the `main` branch and the `/ (root)` folder, and click **Save**.
4. After a minute or two, the game is live at `https://YOUR-USERNAME.github.io/synwoven/`.

**Updating later:** upload the changed files, then open `sw.js` and change `VERSION` (for example to `bq-v5`) so returning players get the new version.

## Architecture

The game is plain HTML, CSS and JavaScript with no build step, so `index.html` opens directly from disk. Scripts load in order (see the bottom of `index.html`) and share a small set of globals.

| Folder | What it holds |
| --- | --- |
| `engine/` | Pure logic with no page access, shared by the browser and the tests: `grader.js` (Code Builder pass or fail, decided outside the sandbox), `util.js`, `srs.js` (review scheduling), `mastery.js` (mastery ladder and XP), `puzzles.js` (answer checking), `progress.js` (saved-data upgrades, strict schemas for untrusted data, and merging two devices), `algorithms.js` (sorts, hash tables, BSTs and bracket checking as step-by-step frames), `circuits.js` (logic gate evaluation and truth tables), `world.js` (map unlocks, mission building and pass rules) |
| `data/` | Content: `questions.js`, `vocabulary.js`, `practice.js` (bug hunts and puzzles), `interview.js`, `labs.js` (challenges, levels, rooms, scenarios), `legacy-ids.js` (frozen version 1 ID map), `sims.js` (circuits and network scenarios), `world.js` (regions, subject bosses, gate guardians and related labs) |
| `services/` | `storage.js` (local save and load, automatic upgrades), `sync.js` (Claude-hosted sync and progress codes) |
| `ui/` | `core.js`, `content.js`, `play.js` (game loop), `study.js`, `skillTree.js`, `worldMap.js`, `roadScene.js` (the road the questions are played on), `journal.js` |
| `games/` | `codeBuilder.js`, `memoryManager.js`, `logicDungeon.js`, `transformationLab.js`, `sprintPlanner.js`, `labsHub.js`, `algoViz.js`, `circuitLab.js`, `packetJourney.js`, `boss.js` |
| `runner.html`, `runner.js` | The isolated, sandboxed code runner for Code Builder |
| `app.js` | Entry point: offline support, offline-copy reset and first render |
| `theme.css` | Holographic visual theme |
| `sw.js`, `manifest.webmanifest`, `icons/` | Offline caching and home-screen install |
| `tests/` | Unit, content, security, Python and browser tests |
| `SECURITY.md` | Threat model, hardening checklist and how to report a vulnerability |

Saved progress has a version number (`bq-idv`, currently 3). Version 2 introduced permanent IDs and version 3 added per-item answer history. Older saves, synced data and imported progress codes are upgraded automatically by `engine/progress.js`.

## Testing

```
npm install            # installs Pyodide for the Python check
npm test               # unit and content tests (Node 22+)
npm run test:python    # runs every Python challenge against a known-good solution
pip install -r tests/e2e/requirements.txt
python -m playwright install chromium
npm run test:e2e       # browser and security tests
```

- **Unit tests** check that every sort really sorts, hash tables and BSTs store and find every key, logic gates follow their truth tables, map regions and missions unlock in order and pay XP once, and cover review scheduling, the mastery ladder, XP anti-farming rules, puzzle checking, saved-progress upgrades and merging two devices.
- **Content tests** check that every ID is unique and permanent, every version 1 ID still exists, questions have four distinct options, bug hunts point at real lines, puzzles are solvable as written, every coding challenge passes its own tests with a known-good solution, every circuit challenge can be solved, network scenarios only use real nodes, and every subject can build full missions from its own content.
- **Security tests** fuzz every saved key with garbage and hostile input, check prototype-pollution keys are dropped, refuse malformed and oversized progress codes, repair tampered storage, inject markup into every field and confirm none of it runs, confirm code runs in an isolated `null` origin, cannot mark its own tests as passed and never sees the expected answers, stop running programs when you leave, run Python isolated without network access, and reset the offline copy without losing progress.
- **Browser tests** load every tab without errors, play with the keyboard, finish a full round, check the phone layout for sideways scrolling, confirm progress survives a reload, run offline, upgrade old saved progress, confirm Code Builder stops infinite loops and blocks network access, play through the Algorithm Visualizer, Circuit Lab and Packet Journey, and clear the first map region to unlock the second.

The GitHub workflow in `.github/workflows/tests.yml` runs all of these on every push.

## Adding content

Every question, term, puzzle and challenge has a **permanent ID** (for example `cpp-041`, `dsa-bug-03`, `cpp-term-raii`, `code-sumTo`). Progress is stored by ID, so:

- Add new items with the next unused number for their topic.
- Never change or reuse an existing ID. Fixing an item's wording is fine.
- In multiple-choice questions, the first option in `o` is always the correct answer; options are shuffled in play.
- Run `npm test` afterward. The content tests catch duplicate IDs, malformed items and broken challenge tests.
- When you add a script file, also add it to the `FILES` list in `sw.js` so it works offline.

## Changelog

**3.0: Synwoven**
- New name, brand philosophy and woven-thread icon (previously Byte Quest; progress carries over)
- Code Builder runs in an isolated, sandboxed frame with its own blank origin; grading moved outside the sandbox, which no longer receives expected answers; leaving Code Builder stops running programs, including Python
- Strict schemas for progress codes, synced data, backups and local storage, with size limits and protection against prototype pollution
- Service worker caches only safe responses; new "reset the offline copy" recovery
- No-referrer policy; least-privilege GitHub Actions; Dependabot; SECURITY.md with threat model and reporting policy
- Tests: 56 unit, content and security tests, a Python challenge check, and 22 browser and security tests

**2.3**
- Questions are played on the road: a landscape in the current region's style, a flag per question, a traveler who walks to the next flag after each answer, and the round's destination (a camp, training dummy, boss cave, gate tower or the Legacy System's castle). Questions appear on a wooden signboard beside the road
- Illustrated world map drawn entirely in SVG (no image files), with banner flags, gate towers, the Legacy System's citadel, fog over locked regions and a quest scroll for each place
- World map with five regions, 21 subject destinations, 63 missions, 21 subject bosses and 5 gate guardians leading to the final boss
- Mission XP is paid once per mission; map progress syncs between devices with the rest of your progress
- Tests: 49 unit and content tests, a Python challenge check and 13 browser tests

**2.2**
- Algorithm Visualizer, Circuit Lab and Packet Journey, with predict-first challenges that count toward the skill tree
- 34 new questions for data structures and algorithms, Java and operating platforms, plus new vocabulary, a bug hunt and a page-fault puzzle
- Tests: 41 unit and content tests, a Python challenge check and 11 browser tests

**2.1**
- Six-step mastery ladder per item and world levels based on retention, with an automatic upgrade of saved progress
- XP rules that stop farming: no XP for repeating an item the same day, one-time status bonuses, boss XP once per day
- XP and status shown after every answer, and status chips in the study deck and review lists
- Code split into `engine/`, `services/`, `ui/` and `games/` modules
- Automated tests: 29 unit and content tests, a Python challenge check and 8 browser tests, run by GitHub Actions

**2.0**
- Permanent IDs for all content, with an automatic one-time upgrade of saved progress (including synced and imported progress)
- Python in Code Builder, using Pyodide in a locked-down worker
- Hardened code runner: network and storage blocked, results validated, abandoned runs ignored, output capped
- Content Security Policy for the hosted site
- Accuracy fixes (C++ struct vs class, Python `self`, React effects in Strict Mode) and clearer names for vocabulary terms that appear in more than one topic
- In-app privacy and limitations panel; this documentation

**1.x**
- Holographic theme, mistake journal, cross-device progress codes, labs, skill tree, boss battle, 21 topics

## License

© 2026 Andrianna Mitchell. All rights reserved.

Synwoven is **not** open source. You are welcome to use the app to learn and to read the code for your own personal study. Copying, republishing, hosting, modifying, building on it, commercial use, using the name or logo, and using it to train AI models all require written permission. The full terms are in [LICENSE](LICENSE).

Pyodide (Mozilla Public License 2.0) and Google Fonts (SIL Open Font License) are loaded from their own services and keep their own licenses.

