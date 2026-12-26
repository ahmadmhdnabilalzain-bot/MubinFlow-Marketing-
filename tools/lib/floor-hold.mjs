// A floor piece the manager ruled against. The ruling goes to its maker,
// whose new piece the next judgement reads: the judge's yes ends it. Until
// then, and where the maker will not take it or a new piece is still
// refused, the job's held row (people/held.json) tells the account
// manager. Only a person's words release a held talk, by
// `talk-reopen.mjs`, which puts the ruling to the maker once more.
import fs from 'node:fs';
import path from 'node:path';
import { handInWhy } from './hand-in.mjs';
import { heldList, writeList } from './held-list.mjs';
import { heldRow } from './held-row.mjs';
import { withOrderFile } from './sector-bar-door.mjs';
import { judgeSeats, plain, talkShelf } from './talk-shelf.mjs';
import { held, reopen, silentHeld } from './talk-ruling.mjs';
import { rowGoneIn } from './held-file.mjs';
import { goesOn } from './talk-state.mjs';

const shelfOf = (out) => talkShelf(path.dirname(path.resolve(out)));

/** The held row of the job, one a talk; `said` in place of the talk's own
 * words, where the row asks for a new piece. */
function tell(a, t, said) {
  const root = a.root ?? process.env.MF_JOBS_ROOT;
  if (!root || !a.job) {
    console.log('  no jobs folder: the held row is not filed');
    return;
  }
  const file = path.join(root, a.job, 'people', 'held.json');
  const rows = heldList(file, a.job) ?? [];
  const ruling = t.turns.findLast((x) => x.kind === 'ruling')?.text;
  const why = said ?? (ruling ? `${t.ruler} ruled against it: ${ruling}`
    : t.turns.at(-1).text);
  const row = heldRow({ order: a.job, matter: t.id, seat: t.ruler ?? t.to,
    why: `${a.kind} ${a.subject} is held: ${why}`,
    at: new Date().toISOString() });
  fs.mkdirSync(path.dirname(file), { recursive: true });
  // the release opens the talk by the verdict file (talk-release.mjs)
  // the order's clock asks a silent talk again (held-sweep.mjs)
  const quiet = silentHeld(t)
    || (t.ruler !== undefined && !t.turns.some((x) => x.kind === 'ruling'));
  // one row a talk, saying what holds it now
  if (rows.some((r) => r.matter === t.id && r.why === row.why)) return;
  writeList(file, [...rows.filter((r) => r.matter !== t.id), { ...row,
    verdict: path.resolve(a.out), ...(quiet && { clock: true }) }]);
  console.log(`  ${row.why}`);
}

/** Ruled against, agreed and no new piece passed yet. No road starts the
 * maker of a floor piece: the piece is handed in. */
export const owesPiece = (t) => Boolean(t && t.state === 'confirmed'
  && t.stands === false && t.stopped === undefined && !goesOn(t));

/** The ruled talk `talk` of the verdict `a`: the row where it is held, or
 * where it waits for its maker's new piece, naming them, the ruling and
 * the command that hands it in. */
export function holdRuled(a, talk) {
  const t = shelfOf(a.out).get(talk.id) ?? talk;
  if (held(t)) return tell(a, t);
  if (owesPiece(t)) return tell(a, t, handInWhy(t, t.to));
  // no longer held, so its row goes; a stopped ruling keeps it
  const root = a.root ?? process.env.MF_JOBS_ROOT;
  if (t.stopped === undefined && root && a.job) {
    rowGoneIn(path.join(root, a.job, 'people'), t.id.split('#')[0]);
  }
  return undefined;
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

function checkOrderFile(out, file) {
  try { JSON.parse(fs.readFileSync(file, 'utf8')); } catch {
    throw new Error(`${out}: the verdict names no order file that can be `
      + `read (${file ?? 'none'}): judge the piece again with `
      + '--order <order.json>');
  }
}

/** What the gateway would refuse the maker's call for, asked for free. */
async function checkOrderNumber(out, job) {
  const { capRefusal } = await import('./usage.mjs');
  const why = capRefusal({ job, step: 'talk-ruling' }, 'anthropic');
  if (why) {
    throw new Error(`${out}: the verdict names no order number the maker `
      + `can be asked under (${why}): judge the piece again with --job`);
  }
}

/** The seat a release is signed with; a made-up name is never filed. */
async function releaser(out, by) {
  const { MarketingAgentId } = await import(
    '../../packages/contract/src/marketing-org.ts');
  if (MarketingAgentId.safeParse(by).success) return by;
  throw new Error(`${out}: the release names no seat (${by ?? 'none'}): `
    + 'say who releases it (--by <seat>)');
}

/** The clock's asking: only the confirmations still missing, on the
 * come-back rhythm; no words are filed and nothing is made. */
async function comeBack(v, t, seats, put) {
  const s = seats ?? judgeSeats({ job: v.jobNumber });
  const at = new Date().toISOString();
  put(await withOrderFile(v.orderFile, () => s.back(t, at)));
}

/** The person's release: their words are filed, then whoever is still
 * missing is asked, and the maker takes the ruling up. Silence to it all
 * holds the talk again. */
async function release(v, t, seats, put, words, by) {
  const freed = plain(reopen(t, words, by));
  put(freed);
  const { marketingTalkEnded, marketingTalkUp } = await import(
    '../../packages/engine/src/marketing/index.ts');
  const after = await withOrderFile(v.orderFile, () => marketingTalkUp(freed,
    seats ?? judgeSeats({ job: v.jobNumber }),
    () => new Date().toISOString(), put));
  put(marketingTalkEnded(after, new Date().toISOString()));
}

/** The release of a held floor piece, from its verdict file; `by` is the
 * seat that releases it, `clock` the come-back that nobody releases. */
export async function reopenFloor(out, words, seats, { by, clock } = {}) {
  const v = JSON.parse(fs.readFileSync(out, 'utf8'));
  const t = v.talk?.id && shelfOf(out).get(v.talk.id);
  if (!t) throw new Error(`${out}: its verdict has no kept talk`);
  const who = clock ? undefined : await releaser(out, by);
  // all checked before anything is filed: the maker is asked under this
  // order, and its call is booked to this order's number
  checkOrderFile(out, v.orderFile);
  if (!seats) await checkOrderNumber(out, v.jobNumber);
  const { put } = shelfOf(out);
  if (clock) await comeBack(v, t, seats, put);
  else await release(v, t, seats, put, words, who);
  return t.id;
}
