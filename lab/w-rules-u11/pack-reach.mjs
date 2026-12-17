// LEDGER 4ln live run: each agent on the chart path searches its own
// packs, with the real knowledge index the runner gives it, for its
// own work; the files found are recorded. No model is called.
// node --import tsx lab/w-rules-u11/pack-reach.mjs
import { buildFlowMap } from '../../tools/flow-map.mjs';
import { Knowledge } from '../../packages/runner/src/knowledge.ts';
import { readAgentFile } from '../../packages/runner/src/definition.ts';

const map = buildFlowMap();
let bad = 0;
for (const [role, r] of Object.entries(map.roles)) {
  const a = readAgentFile('.', role);
  const k = new Knowledge('.', a.packs, a.body);
  const own = new Set(a.packs.map((p) => p.id));
  const steps = map.steps.filter((s) => s.roles?.includes(role))
    .map((s) => s.title);
  const query = `${role.replace(/-/g, ' ')} ${steps.join(' ')} rules`;
  const out = k.search(query);
  const files = k.filesHit();
  const ok = files.length > 0 && files.every((f) =>
    f.startsWith('my-role/') || own.has(f.split('/')[0]));
  if (!ok) bad += 1;
  console.log(`${ok ? 'OK ' : 'BAD'} ${role} (${r.model}) packs ` +
    `${a.packs.length}; read ${files.length}: ${files.slice(0, 3)
      .join(', ')}`);
  void out;
}
console.log(`roles: ${Object.keys(map.roles).length}, bad: ${bad}`);
process.exitCode = bad ? 1 : 0;
