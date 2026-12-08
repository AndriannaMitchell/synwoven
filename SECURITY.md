# Security policy

Synwoven is built on one principle: **every input can be manipulated, every client-side value can be changed, and every trust boundary needs to be verified.**

This document records the threat model from the *Synwoven Security Roadmap*, what has been done about each risk, and how to report a vulnerability.

## Reporting a vulnerability

Please report security issues privately, not in public issues.

1. Open this repository on GitHub, go to the **Security** tab and choose **Report a vulnerability**. (The repository owner turns this on under Settings → Code security → Private vulnerability reporting.)
2. Include what you found, the steps to reproduce it, and the browser you used.

What to expect:

- The project aims to acknowledge reports within 7 days and to share a plan for confirmed issues within 30 days.
- Fixes ship as a new version; the service worker cache version is changed with every release so players receive the fix.
- Good-faith research within this scope will not be treated as abuse. Please do not access other people's data, run denial-of-service tests against the hosting, or use social engineering.

**In scope:** this repository's code and the published site. **Out of scope:** GitHub, jsDelivr, Google Fonts and Claude themselves (report those to their owners), and cheating at your own progress (see "Accepted risks").

Only the latest published version is supported.

## Threat model and status

| Target | Risk | Priority | Status |
| --- | --- | --- | --- |
| Code Builder | Untrusted code execution | Critical | **Mitigated.** Runs in workers inside `runner.html`, a sandboxed frame with an opaque `null` origin and its own policy that blocks all network access except the pinned Python runtime. Workers are also locked down. Time limits of 2.5 s (JavaScript) and 5 s (Python). Programs stop when you leave. |
| Code Builder | Manipulated test results | Medium | **Mitigated.** The sandbox gets only test inputs, never expected answers, and returns only produced values. Pass or fail is decided outside the sandbox (`engine/grader.js`). The reporting channel is hidden from player code. |
| Account synchronization | Unauthorized access to user data | High | **Delegated and validated.** Sync exists only in the Claude-hosted copy, where each player's data is stored under their own signed-in user ID by the host. Incoming synced data is size-limited and schema-validated before use. |
| User input fields | Cross-site scripting | High | **Mitigated.** All player text and imported content is escaped. An automated test injects markup into every field and confirms none of it runs. |
| External dependencies | Supply chain | High | **Reduced.** See "Dependencies". |
| Service worker | Persistent malicious content | High | **Reduced.** Caches only successful, same-origin, non-redirected responses; versioned cache with old versions deleted on update; a "reset the offline copy" control clears every cache. |
| Browser storage | Progress and data manipulation | Medium | **Validated, accepted.** Strict schemas repair tampered or corrupted saves on load. Local values remain player-controlled by design. |
| XP and mastery | Cheating | Medium | **Accepted.** Only affects the player's own learning. |
| Question database | Answer exposure | Medium | **Accepted.** Study material is meant to be readable. |
| Application hosting | Unauthorized modifications | High | **Owner actions.** See "Hosting checklist". |

### Untrusted data rules

Progress codes, synced data, the added-questions backup and local storage are all treated as untrusted (`engine/progress.js`):

- only the known storage keys are accepted; everything else is dropped
- every value is rebuilt with the expected type: numbers are clamped to ranges, text is length-limited, dates must be `YYYY-MM-DD`
- object keys must match a strict ID pattern; `__proto__`, `constructor` and `prototype` are always dropped
- added questions must use a real topic and have text and at least two options
- progress codes over 3 MB are refused before parsing
- a failed import changes nothing

## Hardening checklist

### Phase 1: Before public release

- [x] Isolate Code Builder execution (sandboxed frame, opaque origin)
- [x] Restrict code-runner network access (runner policy and worker lock-down)
- [x] Audit all `innerHTML` usage (one unescaped numeric field fixed; automated injection test)
- [x] Implement a Content Security Policy (in the published `index.html`, and a stricter one in `runner.html`)
- [x] Validate imported JSON data
- [x] Validate Web Worker responses (shape, size, and grading outside the sandbox)
- [x] Assign permanent question IDs
- [ ] Enable HTTPS: on GitHub Pages, tick **Enforce HTTPS** under Settings → Pages
- [ ] Protect repository and deployment accounts with MFA: turn on two-factor authentication for the GitHub account

### Phase 2: Application hardening

- [x] Create automated security tests (`tests/unit/security.test.js`, `tests/e2e/test_security.py`)
- [x] Implement strict storage schemas
- [x] Test malformed and oversized inputs
- [x] Test service worker cache recovery
- [x] Add security-related error handling (imports fail closed, runner errors are contained, damaged saves are repaired)
- [x] Create a vulnerability reporting policy (this file)
- [x] Review external dependencies (below; Dependabot enabled)

### Phase 3: Before accounts or paid features

Synwoven has no server, accounts or payments, so these apply only if that changes:

- [ ] Secure authentication and authorization
- [ ] Server-side verification of progress where it matters (certificates, leaderboards)
- [ ] API rate limiting
- [ ] Secure session management
- [ ] Backup and recovery procedures
- [ ] Authorized penetration testing
- [ ] Incident response plan

## Dependencies

| Dependency | Used for | Controls |
| --- | --- | --- |
| Pyodide 0.27.7 from jsDelivr | Running Python in Code Builder | Version pinned in the URL; loaded only inside the isolated runner; only loaded when a player chooses Python. Subresource Integrity cannot cover Pyodide's internal downloads, so the isolation is the main control. |
| Google Fonts | Fonts | Stylesheet and fonts only; the app works without them; no-referrer policy. |
| `pyodide`, Playwright, pytest | Tests only, never shipped | Dependabot checks weekly. |

The app itself has no runtime npm dependencies and no build step.

## Hosting checklist

- [ ] Two-factor authentication on the GitHub account
- [ ] **Enforce HTTPS** in Settings → Pages
- [ ] Branch protection on the main branch: require pull requests and passing tests
- [ ] Private vulnerability reporting turned on (Settings → Code security)
- [ ] Dependabot alerts turned on

## Accepted risks

- **Your progress is yours to edit.** XP, mastery and answers live in the browser. A player can change their own numbers, and that only affects their own learning. Nothing in Synwoven is a credential.
- **Answers are visible to anyone who reads the code.** That is acceptable for study material. Graded exams would need server-side questions and grading.
- **No browser sandbox is perfect.** Code Builder isolation relies on the browser's sandboxed frames and workers. Only run code you wrote or trust.
- **Fallback runner.** If a host blocks the sandboxed frame, Code Builder falls back to locked-down workers in the page, which share the app's origin but still have no network, storage or page access.

Based on the *Synwoven Security Roadmap*. This is a defensive review of the source, not a penetration test.
