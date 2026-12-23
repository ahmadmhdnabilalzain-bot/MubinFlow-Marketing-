// A field repair of approved website words (LEDGER 4xx): only the faulty
// passage goes back to the copywriter seat, never the whole step. The
// new passage is checked, read by the Arabic editor's gate and filed on
// the order as `wording`, so the approved design stands.
//   node --import tsx tools/site-field-repair.mjs <order.json> <ask.json>
// ask.json: { "name", "why", "from": {"en","ar"}, "keep": false,
//   "facts": {}, "words": [min, max], "must": {"en":[],"ar":[]},
//   "never": [], "brand", "by", "said" }.
// `keep`: the new passage follows `from`.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { fileWording } from './client-wording.mjs';
import { liveGate } from './lib/arabic-headlines.mjs';
import { seatRepaired } from './lib/site-seat.mjs';
import { jobNumberOf } from './lib/website-order-port.mjs';

const RULES = 'You repair one passage of an approved UAE business '
  + 'website, in its calm plain voice. Use only the facts given: invent '
  + 'nothing. British English; Modern Standard Arabic addressed to the '
  + 'plural, meaning for meaning, names kept in Latin letters unless '
  + 'their Arabic spelling is given. No price, no compliance or '
  + 'certification claim, never CRM or ERP. A passage is one "## " '
  + 'heading line, an empty line and one paragraph. Answer one JSON '
  + 'object {"en","ar"}, nothing else.';

const SHAPE = /^## [^\n]+\n\n[^\n#]+$/;
const count = (t) => t.split('\n\n').slice(1).join(' ').split(/\s+/)
  .filter(Boolean).length;

/** [{ field, fault }] of an answer to `ask`. */
export function repairFaults(ask, a) {
  const [min, max] = ask.words ?? [20, 80];
  return ['en', 'ar'].flatMap((field) => {
    const t = String(a[field] ?? '').trim();
    const no = (fault) => [{ field, fault }];
    if (!SHAPE.test(t)) return no('give a "## " heading, an empty line '
      + 'and one paragraph');
    if (field === 'en' && (count(t) < min || count(t) > max)) {
      return no(`the paragraph has ${count(t)} words: ${min} to ${max}`);
    }
    if (field === 'ar' && !/[\u0600-\u06ff]/.test(t)) return no('not Arabic');
    const bad = (ask.never ?? []).filter((w) => new RegExp(
      `(?<![\\p{L}])${w}`, 'iu').test(t));
    const lost = (ask.must?.[field] ?? []).filter((w) => !t.includes(w));
    // the build's own rule: the brand stands only in a full product name
    const bare = ask.brand
      && new RegExp(`${ask.brand}(?! - )`).test(t);
    return [...(bare ? no(`write "${ask.brand} - <Product>" in full, or `
      + '"our products"') : []),
    ...bad.flatMap((w) => no(`must not say "${w}"`)),
      ...lost.flatMap((w) => no(`must say "${w}"`))];
  });
}

const taskOf = (ask) => `Passage "${ask.name}". ${ask.why}\n\n${ask.keep
  ? 'Write a new passage that follows this one' : 'Replace this passage'
}:\n${ask.from.en}\n\n${ask.from.ar}\n\nParagraph: ${
  (ask.words ?? [20, 80]).join(' to ')} words.`;

/** { ok, faults, to }: asks the seat, then files through the gate. */
export async function repairField(file, ask, { ctx, gate }) {
  const a = await seatRepaired(ctx, { role: 'copywriter',
    step: `field-${ask.name}`, system: RULES, facts: ask.facts ?? {},
    task: taskOf(ask) }, (x) => repairFaults(ask, x));
  const to = Object.fromEntries(['en', 'ar'].map((l) => [l, ask.keep
    ? `${ask.from[l]}\n\n${a[l].trim()}` : a[l].trim()]));
  const filed = await fileWording(file, { from: ask.from, to,
    by: ask.by, said: ask.said }, gate);
  return { ...filed, to };
}

async function main([orderFile, askFile]) {
  if (!askFile) throw new Error('usage: site-field-repair.mjs '
    + '<order.json> <ask.json>');
  const file = path.resolve(orderFile);
  const dir = path.dirname(file);
  const jobNumber = jobNumberOf(file, path.basename(dir));
  const jobsRoot = path.resolve(dir, '..');
  const ctx = { order: JSON.parse(fs.readFileSync(file, 'utf8')),
    jobNumber, jobsRoot, cacheDir: path.join(dir, 'docs', 'site-cache') };
  const gate = liveGate({ root: path.resolve(import.meta.dirname, '..'),
    jobNumber, jobsRoot });
  const r = await repairField(file, JSON.parse(
    fs.readFileSync(askFile, 'utf8')), { ctx, gate });
  for (const f of r.faults) console.log(`REFUSED ${f}`);
  console.log(r.ok ? `FILED\n${r.to.en}\n\n${r.to.ar}` : JSON.stringify(r.to));
  if (!r.ok) process.exitCode = 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  await main(process.argv.slice(2));
}
