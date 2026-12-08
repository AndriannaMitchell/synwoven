// © 2026 Andrianna Mitchell. All rights reserved. Part of Synwoven; see LICENSE.
// World map content: regions (the same groups as the skill tree stages), subject bosses, gate guardians and related labs.
const REGIONS = [
  { id: 'foundation', name: 'Foundation Isles', topics: ['py', 'java', 'cpp', 'oop'],
    blurb: 'Where every programmer starts: syntax, types, memory and objects.',
    gate: { name: 'The Compiler Gate', taunt: 'Nothing passes me until it compiles.' } },
  { id: 'architecture', name: 'Architecture Highlands', topics: ['dsa', 'sql', 'os', 'net'],
    blurb: 'Data structures, databases, operating systems and networks: how systems hold and move data.',
    gate: { name: 'The System Warden', taunt: 'Your design must survive real load.' } },
  { id: 'mathematics', name: 'Mathematics Peaks', topics: ['math', 'la', 'calc', 'stats'],
    blurb: 'Logic, vectors, rates of change and uncertainty: the math under graphics, AI and analysis.',
    gate: { name: 'The Proof Keeper', taunt: 'Show your reasoning, not just your answer.' } },
  { id: 'creation', name: 'Creation Coast', topics: ['gfx', 'web', 'fs'],
    blurb: 'Build things people can see and use: 3D scenes, web pages and full-stack apps.',
    gate: { name: 'The Render Titan', taunt: 'Every pixel and every request must be right.' } },
  { id: 'engineer', name: "Engineer's Citadel", topics: ['sec', 'swe', 'test', 'sad', 'pm', 'eth'],
    blurb: 'Security, process, testing, design, planning and ethics: what turns code into dependable software.',
    gate: { name: 'The Production Outage', taunt: 'It is 2 a.m. and everything is down.' } }
];

// One original boss per subject, named after a classic problem in that subject.
const SUBJECT_BOSSES = {
  py: 'The Indentation Hydra', java: 'The NullPointer Wraith', cpp: 'The Dangling Pointer', oop: 'The Spaghetti Golem',
  dsa: 'The Quadratic Ogre', sql: 'The Injection Serpent', os: 'The Deadlock Twins', net: 'The Packet Phantom',
  math: 'The Paradox Sphinx', la: 'The Singular Matrix', calc: 'The Diverging Limit', stats: 'The Biased Sampler',
  gfx: 'The Z-Fighting Specter', web: 'The Callback Kraken', fs: 'The Full-Stack Chimera',
  sec: 'The Zero-Day Shade', swe: 'The Scope Creep', test: 'The Flaky Test Gremlin', sad: 'The Requirements Fog',
  pm: 'The Deadline Dragon', eth: 'The Dark Pattern'
};

// Hands-on labs that practice each subject (keys from the Labs tab).
const WORLD_LABS = {
  py: ['code'], java: ['code'], cpp: ['mem', 'code'], dsa: ['viz', 'code'], os: ['mem'], net: ['net'],
  math: ['circ', 'logic'], la: ['lab'], gfx: ['lab'], pm: ['sprint']
};
