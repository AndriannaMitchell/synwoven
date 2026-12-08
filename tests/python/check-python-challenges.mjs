// Runs every Python Code Builder challenge against a known-good solution using the same harness and grader as the game.
// Usage: npm install, then npm run test:python
import { loadPyodide } from 'pyodide';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..', '..');
const labs = fs.readFileSync(path.join(root, 'data', 'labs.js'), 'utf8');
const { CODE, CODE_PY } = new Function(labs + ';return {CODE, CODE_PY};')();
const builder = fs.readFileSync(path.join(root, 'games', 'codeBuilder.js'), 'utf8');
const harness = builder.match(/const PY_HARNESS=`([\s\S]*?)`;/)[1];
const grader = (await import(path.join(root, 'engine', 'grader.js'))).default;
const refs = JSON.parse(fs.readFileSync(path.join(here, 'reference_solutions.json'), 'utf8'));
const py = await loadPyodide();
let failed = 0, checked = 0;
for (const c of CODE) {
  const p = CODE_PY[c.fn];
  if (!p) continue;
  checked++;
  py.globals.set('USER_CODE', refs[c.fn]); py.globals.set('FN_NAME', p.fn); py.globals.set('TESTS_JSON', JSON.stringify(c.tests.map(t => t[0])));
  const r = JSON.parse(py.runPython(harness));
  if (r.err || r.res.some((x, i) => !grader.matches(x.g, c.tests[i][1]))) { failed++; console.error('FAIL', c.fn, JSON.stringify(r)); }
}
console.log(`${checked} Python challenges checked, ${failed} failed`);
process.exit(failed ? 1 : 0);
