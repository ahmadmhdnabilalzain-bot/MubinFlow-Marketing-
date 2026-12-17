// The judge's input for ours and the appui references, built as the
// floor judge builds it, with no model call (paid spend: none). Prints
// each candidate's files in the order the judge is given them, and
// refuses an unfair mix as the judge does.
//   node --import tsx lab/w-judge-scroll/dry-run.mjs <ours-capture-dir>
import fs from 'node:fs';
import path from 'node:path';
import { entriesNow, heldFile } from '../../tools/lib/live-evidence.mjs';
import { oursPhoneSet, refPhoneSet } from '../../tools/lib/phone-set.mjs';
import { refsDir } from '../../tools/lib/references.mjs';
import * as m from '../../packages/marketing/src/marketing/index.ts';

const root = path.resolve('.');
const dir = process.argv[2];
const all = entriesNow(process.env, root);
const ids = [...all.keys()].filter((id) => id.startsWith('appui-')
  && !all.get(id).notSeen);
const ours = oursPhoneSet(dir);
const sets = Object.fromEntries(ids.map((id) => [id, refPhoneSet(
  all.get(id), (p) => heldFile(p, root, refsDir()), id)]));
const fair = m.marketingPhoneSetFair(ours, sets, ids);
const out = [`judge input for ${dir}: set mode ${fair}`];
const show = (who, letter, s) => out.push(`${who} (${letter}): ${
  m.marketingPhoneSetFiles(letter, s).map((f) => f.name).join(' ')}`);
show('ours', 'A', ours);
ids.forEach((id, k) => show(id, 'BCDEFG'[k], sets[id]));
out.push('', m.MARKETING_PHONE_SET_NOTE);
for (const [k, s] of [['ours', ours], ...Object.entries(sets)]) {
  out.push('', `${k}: ${m.marketingPhoneSetLine('X', s)}`);
}
fs.writeFileSync(`lab/w-judge-scroll/judge-input-${path.basename(dir)}.txt`,
  out.join('\n') + '\n');
console.log(out.slice(0, 1 + 1 + ids.length).join('\n'));
