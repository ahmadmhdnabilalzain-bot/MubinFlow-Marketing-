// Files a client's change to words already approved, after the Arabic
// editor's gate has read the new Arabic (Claude only):
//   node --import tsx tools/client-wording.mjs <order.json> <change.json>
// change.json: { "from": {"en","ar"}, "to": {"en","ar"}, "by", "said" }
import 'tsx';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { liveGate, rewritten } from './lib/arabic-headlines.mjs';
import { writerGate } from './lib/arabic-talk.mjs';
import { writeAtomic } from './lib/atomic-write.mjs';
import { placeGone } from './lib/held-file.mjs';
import { sentencesWith, withWording, wordingFaults }
  from './lib/client-wording.mjs';
import { docOf } from './lib/site-build/inputs.mjs';
import { uaeToday } from './lib/uae-today.mjs';
import { jobNumberOf } from './lib/website-order-port.mjs';

const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

/** { ok, faults }: the change filed on the order, or why it is not. */
export async function fileWording(file, change, gate) {
  const order = read(file);
  const copy = withWording(docOf(order, 'website-copy'), order);
  const faults = wordingFaults(change, copy);
  if (faults.length) return { ok: false, faults };
  const next = withWording(copy, { wording: [change] });
  // Arabic that stays as it was has been approved already
  const kept = change.from.ar === change.to.ar;
  const lines = sentencesWith(next, change.to.ar).map((ar, i) => ({
    id: `client-wording-${i + 1}`, ar, en: change.to.en }));
  if (!kept && !lines.length) return { ok: false, faults: ['ar: the new '
    + 'line is nowhere to be read, so nobody can approve it'] };
  // the copywriter, who owns the words, confirms what the gate did to them
  const talks = path.join(path.dirname(file), 'docs', 'arabic-talk');
  const said = kept ? { approved: true, models: [] } : await writerGate(gate,
    () => ({ dir: talks, piece: 'client-wording',
      places: [change.from.en],
      job: jobNumberOf(file, path.basename(path.dirname(file))) }))(lines);
  if (!said.approved) return { ok: false, faults: ['the Arabic editor did '
    + `not approve the new line: ${said.heldBecause ?? 'no reason given'}`] };
  const other = kept ? undefined : rewritten(lines, said.lines);
  if (other) return { ok: false, faults: [other] };
  const { from, to, by, said: words } = change;
  const now = read(file);
  now.wording = [...(now.wording ?? []), { from, to, by, said: words,
    on: uaeToday(Date.now()), models: said.models }];
  writeAtomic(file, `${JSON.stringify(now, null, 2)}\n`);
  // a passage the document no longer holds cannot hold the order either
  const text = JSON.stringify(withWording(docOf(now, 'website-copy'), now));
  placeGone(talks, 'client-wording',
    (at) => !text.includes(JSON.stringify(at).slice(1, -1)));
  return { ok: true, faults: [] };
}

async function main([orderFile, changeFile]) {
  if (!changeFile) throw new Error('usage: client-wording.mjs '
    + '<order.json> <change.json>');
  const file = path.resolve(orderFile);
  const gate = liveGate({ root: path.resolve(import.meta.dirname, '..'),
    jobNumber: jobNumberOf(file, path.basename(path.dirname(file))),
    jobsRoot: path.resolve(path.dirname(file), '..') });
  const r = await fileWording(file, read(changeFile), gate);
  for (const f of r.faults) console.log(`REFUSED ${f}`);
  if (r.ok) console.log('FILED: the next build reads the new words');
  else process.exitCode = 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  await main(process.argv.slice(2));
}
