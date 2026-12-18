// A live run of the social floor, the families on offer and the effects
// wins on today's tree (LEDGER 4op). Run from the tree root:
//   node --import tsx lab/w-void-verdicts/other-run.mjs
import fs from 'node:fs';
import path from 'node:path';
import { register } from 'tsx/esm/api';

register();
const root = process.cwd();
const CUT = Date.parse('2026-12-18T03:00:00Z');
const counts = (v) => Date.parse(v.at) >= CUT;
const dir = path.join(root, 'lab/claude-w-social-templates/floor-social');
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json'));
const vs = files.map((f) => JSON.parse(fs.readFileSync(path.join(dir, f),
  'utf8')));
const fam = await import(path.join(root,
  'packages/social-templates/src/families/index.ts'));
const held = (await import(path.join(root,
  'packages/social-templates/src/families/held.ts'))).HELD;
const on = fam.FAMILIES.filter((f) => !held[f.id]).map((f) => f.id);
console.log(`social floor verdict files: ${vs.length}; outcome pass: `
  + `${vs.filter((v) => v.outcome === 'pass').length}; pass that counts: `
  + `${vs.filter((v) => v.outcome === 'pass' && counts(v)).length}`);
console.log(`families: ${fam.FAMILIES.length}; on offer to clients: `
  + `${on.length} (${on.join(', ') || 'none'}); held: `
  + `${Object.keys(held).length}`);
const ef = JSON.parse(fs.readFileSync(path.join(root,
  'org/effects-verdicts.json'), 'utf8')).verdicts;
const latest = (list) => {
  const m = new Map();
  for (const v of [...list].sort((a, b) => a.round - b.round)) {
    m.set(`${v.effect}|${v.rival.id}|${v.rival.piece}`, v);
  }
  return [...m.values()].filter((v) => v.outcome === 'win').length;
};
console.log(`effects pairs judged: ${new Set(ef.map((v) => `${v.effect}|`
  + `${v.rival.id}|${v.rival.piece}`)).size}; pairs whose latest verdict `
  + `is a win: ${latest(ef)}; that count: ${latest(ef.filter(counts))}`);
