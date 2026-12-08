// Loads the browser data files into Node so tests can inspect them.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.join(__dirname, '..', '..');
function loadData() {
  const files = ['questions', 'vocabulary', 'practice', 'interview', 'labs', 'legacy-ids', 'sims', 'world'].map(f => path.join(ROOT, 'data', f + '.js'));
  const src = files.map(f => fs.readFileSync(f, 'utf8')).join('\n') +
    '\n;({QUESTIONS, VOCAB, BUGS, PUZZLES, INTERVIEW, CODE, CODE_PY, MEMLV, ROOMS, SPRINTS, LEGACY_IDS, CIRCUITS, NET_NODES, NET_SCENARIOS, SIM_CREDITS, REGIONS, SUBJECT_BOSSES, WORLD_LABS})';
  return vm.runInNewContext(src, {});
}
module.exports = { ROOT, loadData };
