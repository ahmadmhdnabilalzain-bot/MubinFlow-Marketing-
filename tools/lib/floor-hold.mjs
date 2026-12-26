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
import { barFor } from './sector-bar.mjs';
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
  fs.writeFileSync(file, `${JSON.stringify([...rows, row], null, 1)}\n`);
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

/** The order a judging is for: the one named, else the job's own. */
export function orderFileOf(a) {
  const root = process.env.MF_JOBS_ROOT;
  const job = root && a.job ? path.join(root, a.job, 'order.json') : '';
  const file = a.order ?? (job && fs.existsSync(job) ? job
    : process.env.MF_ORDER_FILE);
  return file ? path.resolve(file) : undefined;
}

/** `run` under that order, so that its website calls carry it. */
export const underOrder = (file, run) => (file
  ? withOrderFile(file, run) : run());

/** Why the maker could not be asked from this verdict, or null. */
function unfit(v) {
  if (!v.jobNumber) return 'the verdict names no job';
  if (!v.orderFile || !fs.existsSync(v.orderFile)) {
    return 'the verdict names no order file that can be read '
      + `(${v.orderFile ?? 'none'}); give --order <order.json>`;
  }
  let order;
  try {
    order = JSON.parse(fs.readFileSync(v.orderFile, 'utf8'));
  } catch {
    return `the order file ${v.orderFile} is not JSON`;
  }
  const bar = barFor(order);
  return bar.ok ? null : bar.why;
}

/** The release of a held floor piece, from its verdict file: the words
 * are filed and the ruling is put to the maker once more. */
export async function reopenFloor(out, words, seats) {
  const v = JSON.parse(fs.readFileSync(out, 'utf8'));
  const t = v.talk?.id && shelfOf(out).get(v.talk.id);
  if (!t) throw new Error(`${out}: its verdict has no kept talk`);
  // every check comes before anything is filed
  const bad = unfit(v);
  if (bad) throw new Error(`${out}: ${bad}: judge the piece again`);
  const freed = reopen(t, words);
  const { marketingTalkTake } = await import(
    '../../packages/engine/src/marketing/index.ts');
  shelfOf(out).put(freed);
  const ask = () => marketingTalkTake(freed,
    seats ?? judgeSeats({ job: v.jobNumber }), new Date().toISOString(),
    shelfOf(out).put);
  shelfOf(out).put(await withOrderFile(v.orderFile, ask));
  return t.id;
}
