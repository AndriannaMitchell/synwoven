// © 2026 Andrianna Mitchell. All rights reserved. Part of Synwoven; see LICENSE.
// Logic circuit evaluation for the Circuit Lab. Pure functions: no page access.
(function (root) {
  const GATES = {
    AND: (a, b) => a && b, OR: (a, b) => a || b, NOT: a => !a,
    NAND: (a, b) => !(a && b), NOR: (a, b) => !(a || b), XOR: (a, b) => a !== b, XNOR: (a, b) => a === b
  };
  // circuit: { inputs: ['A','B'], gates: [{ id, type, in: [sourceIds] }], outputs: [{ id, src }] }
  // types: chosen gate types for slot gates, by gate id. Gates must be listed so sources come first.
  function evaluate(circuit, inputVals, types = {}) {
    const v = { ...inputVals };
    for (const g of circuit.gates) {
      const t = types[g.id] || g.type;
      const f = t && GATES[t];
      v[g.id] = f ? !!f(...g.in.map(s => !!v[s])) : null;
    }
    for (const o of circuit.outputs) v[o.id] = v[o.src];
    return v;
  }
  const rows = n => Array.from({ length: 1 << n }, (_, m) => Array.from({ length: n }, (_, j) => !!(m >> (n - 1 - j) & 1)));
  // Compares the circuit with its target functions on every input combination.
  function check(circuit, types) {
    const result = rows(circuit.inputs.length).map(vals => {
      const inp = Object.fromEntries(circuit.inputs.map((k, i) => [k, vals[i]]));
      const got = evaluate(circuit, inp, types);
      const outs = circuit.outputs.map(o => ({ id: o.id, got: got[o.id], want: circuit.target ? !!circuit.target[o.id](...vals) : null }));
      return { vals, outs, ok: outs.every(o => o.want === null || o.got === o.want) };
    });
    const complete = circuit.gates.every(g => !g.slot || types[g.id]);
    return { rows: result, complete, ok: complete && result.every(r => r.ok) };
  }
  const api = { GATES, evaluate, check, rows };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.BQ_CIRCUITS = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
