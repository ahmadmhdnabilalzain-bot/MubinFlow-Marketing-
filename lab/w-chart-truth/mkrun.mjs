// Writes run.md from docs/flow-map/flow.json (node lab/w-chart-truth/
// mkrun.mjs): per step the file, export and test of each built
// requirement, and what is drawn red.
import fs from 'node:fs';

const m = JSON.parse(fs.readFileSync('docs/flow-map/flow.json', 'utf8'));
const j = (v) => [].concat(v).reduce((a, l) => (a === ''
  || a.endsWith('/') ? a + l : `${a} ${l}`), '');
const probe = (p) => `  - ${j(p.label).replace(/ (\S+)$/, ':$1')}:${j(p.test)}`;
let o = `# Live run: chart from probes and the flowchart (4ln, 4lv, 4lx)

Run 2026-12-16, branch claude/w-chart-truth (keen-hawking merged), cost 0
USD. Commands: node tools/flow-map.mjs, node tools/flow-map-html.mjs,
npm run gen:check. Pictures: chart.png (the flowchart), desktop.png,
phone.png (Playwright on the file; tools/capture.mjs refuses file:// and
local addresses). Faults: faults.sh, faults.txt.

A requirement is BUILT only when its probe finds the export, a test that
imports and calls it (itself or through one kit file), and non-test code
that uses it. Exported and tested but called by nothing is MISSING.
Models come from org/runtime.json. I read each BUILT probe by hand.

`;
for (const s of m.steps) {
  o += `## ${s.order} ${s.id} (${s.status})\n\n`;
  for (const r of s.requirements) {
    o += `- ${r.proven ? 'BUILT' : 'MISSING'} [${j(r.ledger)}] ${j(r.text)}\n`;
    o += r.proven ? r.probes.map(probe).join('\n') + '\n'
      : `  - why: ${j(r.gap)}\n`;
  }
  o += '\n';
}
o += '## Flowchart elements drawn red\n\n';
const els = [...m.graph.nodes, ...m.graph.edges.map((e) => ({ ...e,
  id: `${e.from} to ${e.to}` }))].filter((x) => x.state !== 'proven');
for (const n of els) {
  o += `- ${n.kind} ${n.id}: ${n.proof.filter((p) => !p.proven)
    .map((p) => p.id).join(', ')}\n`;
}
o += `
## Caveats

- the 300 s council limit checks a time the caller records; no timer runs.
- pictures-prompts proves the plan checker, not that agents write plans.
- row probes are proved by tools/flow-rows.test.mjs, which asserts each row.
- agents of client-only nodes (pay, hosting) are not read from code: red.
- 4lp and the council: built, called by tools/lib/visual-flow-council.mjs;
  the seats are read by running marketingCouncilMembers (lib/flow-seats.mjs).
- 4mb: the guide, its choice by name servers and the plain problems are
  called by the web job page (marketingConnectNext, marketingPlainProblems).
  The one-link grant, DNS-through-grant and revoke are built and tested but
  no flow code calls them; guide-build and the client steps have no code.
- 4lp and the council: built, called by tools/lib/visual-flow-council.mjs;
  the seats are read by running marketingCouncilMembers (lib/flow-seats.mjs).
- 4mb: domain-connect is built and tested, but only its own command line
  calls it; no flow code does, so it is red. Guides, client steps: no code.
`;
fs.writeFileSync('lab/w-chart-truth/run.md', o);
