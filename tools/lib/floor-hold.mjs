// A floor piece the manager ruled against. The ruling goes to its maker,
// whose new piece the next judgement reads: the judge's yes ends it. A
// maker that will not take it, or a new piece still refused, holds the
// talk: that is filed, once, as the job's held row for the account manager
// (people/held.json). Only a person's words release it, by
// `talk-reopen.mjs`, which puts the ruling to the maker once more.
import fs from 'node:fs';
import path from 'node:path';
import { heldRow } from './held-row.mjs';
import { withOrderFile } from './sector-bar-door.mjs';
import { judgeSeats, talkShelf } from './talk-shelf.mjs';
import { held, reopen } from './talk-ruling.mjs';

const shelfOf = (out) => talkShelf(path.dirname(path.resolve(out)));

/** The held row of the job, filed once a talk. */
function tell(a, t) {
  const root = process.env.MF_JOBS_ROOT;
  if (!root || !a.job) {
    console.log('  no jobs folder: the held row is not filed');
    return;
  }
  const file = path.join(root, a.job, 'people', 'held.json');
  const rows = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
  if (rows.some((r) => r.matter === t.id)) return;
  const ruling = t.turns.findLast((x) => x.kind === 'ruling')?.text;
  const why = ruling ? `${t.ruler} ruled against it: ${ruling}`
    : t.turns.at(-1).text;
  const row = heldRow({ order: a.job, matter: t.id, seat: t.ruler ?? t.to,
    why: `${a.kind} ${a.subject} is held: ${why}`,
    at: new Date().toISOString() });
  fs.mkdirSync(path.dirname(file), { recursive: true });
  // the release opens the talk by the verdict file (talk-release.mjs)
  fs.writeFileSync(file, `${JSON.stringify([...rows,
    { ...row, verdict: path.resolve(a.out) }], null, 1)}\n`);
  console.log(`  ${row.why}`);
}

/** The ruled talk `talk` of the verdict `a`: the row where it is held,
 * else the ruling for the maker of the next piece. */
export function holdRuled(a, talk) {
  const t = shelfOf(a.out).get(talk.id) ?? talk;
  if (held(t)) return tell(a, t);
  console.log(`  ruled against: ${t.answer}\n  hand the piece the maker `
    + 'works again to the next judgement');
}

/** The release of a held floor piece, from its verdict file: the words
 * are filed and the ruling is put to the maker once more. */
export async function reopenFloor(out, words, seats) {
  const v = JSON.parse(fs.readFileSync(out, 'utf8'));
  const t = v.talk?.id && shelfOf(out).get(v.talk.id);
  if (!t) throw new Error(`${out}: its verdict has no kept talk`);
  const freed = reopen(t, words);
  shelfOf(out).put(freed);
  const { marketingTalkTake } = await import(
    '../../packages/engine/src/marketing/index.ts');
  const ask = () => marketingTalkTake(freed,
    seats ?? judgeSeats({ job: v.jobNumber }), new Date().toISOString(),
    shelfOf(out).put);
  // a website call carries its order: the job's own, unless one is named
  const order = path.join(process.env.MF_JOBS_ROOT ?? '', v.jobNumber,
    'order.json');
  shelfOf(out).put(await (!process.env.MF_ORDER_FILE && fs.existsSync(order)
    ? withOrderFile(order, ask) : ask()));
  return t.id;
}
