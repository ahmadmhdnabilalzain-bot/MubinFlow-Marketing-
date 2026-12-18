// A live run of the gates on today's tree (LEDGER 4op): the real
// reference list, a real picture, the real gate functions and the real
// owner-show tool. A pass dated before the cut, an undated pass and a
// pass made today go through each gate. Run from the tree root:
//   node --import tsx lab/w-void-verdicts/gate-run.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { register } from 'tsx/esm/api';

register();
const root = process.cwd();
const use = (f) => import(path.join(root, f));
const { evidenceFile, passVisualRow, passRow, visualVerdictFile } =
  await use('tools/lib/floor-testkit.mjs');
const { visualShownProblems, evidenceOf, pictureVersion } = await use(
  'tools/lib/visual-floor.mjs');
const { floorShownProblems } = await use('tools/lib/floor-gate.mjs');
const { ownerShowProblems } = await use('tools/owner-show.mjs');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-run-'));
const KIND = 'concept';
evidenceFile(dir, [KIND]);
const ev = evidenceOf(JSON.parse(fs.readFileSync(
  process.env.MF_VISUAL_EVIDENCE, 'utf8')));
const PIC = path.join(root, 'docs/references/owner-heroes/owner-r1.jpg');
const now = new Date().toISOString();
const cases = [['pass made 2026-12-17', '2026-12-17T09:00:00.000Z'],
  ['pass made 02:59 on 18 Dec', '2026-12-18T02:59:59.000Z'],
  ['pass with no date', undefined], ['pass made now', now]];
const dated = (row, at) => {
  const r = { ...row };
  if (at === undefined) delete r.at; else r.at = at;
  return r;
};
const verdict = (at) => {
  const v = JSON.parse(fs.readFileSync(visualVerdictFile(dir, 'v.json', {
    kind: KIND, subject: 's1', version: pictureVersion(PIC), ours: 9,
    at }), 'utf8'));
  if (at === undefined) delete v.at;
  const f = path.join(dir, `v-${String(at).slice(0, 13)}.json`);
  fs.writeFileSync(f, JSON.stringify(v));
  return f;
};
const word = (bad) => (bad.length === 0 ? 'ACCEPTED' : `REFUSED (${bad[0]
  .replace(/^floor of the whole list: /, '').slice(0, 70)})`);
console.log(`today ${now}; kind ${KIND}; ${Object.keys(ev).length} `
  + 'references with pictures');
for (const [label, at] of cases) {
  const v = dated(passVisualRow(KIND, 's1', 'v1'), at);
  const own = visualShownProblems([v], { kind: KIND, subject: 's1',
    version: 'v1' }, ev, 'shown');
  const fl = floorShownProblems({ floor: [dated(passRow('pictures',
    'c0'), at)] }, 'pictures', ['c0'], 'shown');
  const show = await ownerShowProblems(PIC, verdict(at), ev);
  console.log(`${label}: visual gate ${word(own)}; floor gate ${word(fl)}; `
    + `owner-show ${word(show)}`);
}
fs.rmSync(dir, { recursive: true, force: true });
