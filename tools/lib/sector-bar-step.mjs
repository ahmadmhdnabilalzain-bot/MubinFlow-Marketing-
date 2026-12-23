// The sector comparison as a step of the order (LEDGER 5af): after the
// build match and before anyone approves, the finished site is shot and
// judged blind beside the sector's references. A site weaker than all of
// them goes back: the builder's reasons to a repair, every other seat's
// filed on the order, where the door tells that seat on its next call.
// The judging holds stand as they are (4oj, 4ua). `deps`: { ask, shoot,
// frames, jobsRoot, loop, model }.
import path from 'node:path';
import { buildOf, buildRecordOf } from './build-folder.mjs';
import { repair } from './build-match-step.mjs';
import { readOrderFile as readOrder, writeOrderFile as writeOrder }
  from './hand-edit.mjs';
import { uae } from './make-util.mjs';
import { ownerJudges } from './judge-by.mjs';
import { unlisted } from './judged-runs.mjs';
import { currentScope, judgingHeld } from './judging-hold.mjs';
import { loopConfig } from './gen-loop-config.mjs';
import { heldWhy } from './picture-judge.mjs';
import { seatModel } from './floor-run.mjs';
import { barFor } from './sector-bar.mjs';
import { barDue, blindSet, compareTask, enough, readRanking,
  referencesOf, verdictOf } from './sector-bar-compare.mjs';
import { referenceFrames, shootSite } from './sector-bar-frames.mjs';
import { withUsage } from './usage.mjs';

export const BAR = 'bar-compare';
const BUILD_SEATS = ['web-developer'];
export const BAR_REPAIRS = 2;
const COMPARES = 3;
const list = (v) => (Array.isArray(v) ? v : []);
const wait = (why) => ({ ok: false, code: 'not-connected',
  message: `${BAR}: ${why}` });
const failed = (why) => ({ ok: false, code: 'failed', told: true,
  message: `${BAR}: ${why}` });

/** Why nothing is asked now, or null. */
function blocked(order, deps) {
  if (ownerJudges(order)) {
    return 'the owner judges the look himself (4xe): compare and answer '
      + 'with `bar-compare <order> --version n --by <owner> --verdict '
      + 'passes|weaker`';
  }
  const held = heldWhy(judgingHeld(), deps?.loop ?? loopConfig(),
    unlisted(order.orderId, currentScope()));
  if (held) return `waits for our comparison with the references: ${held}`;
  return deps?.ask ? null : 'no senior seat is connected';
}

/** The site and the references, ready to be shown blind. */
async function shown(order, file, deps) {
  const bar = barFor(order);
  const rec = buildRecordOf(order);
  const refs = (deps.frames ?? referenceFrames)(bar.row.id,
    referencesOf(bar.row.id));
  const lack = enough(refs);
  if (lack) return { lack };
  const dir = buildOf(order, file);
  const ours = await (deps.shoot ?? shootSite)(path.resolve(
    path.dirname(file), dir.dir));
  return { bar, rec, dir, set: blindSet(ours, refs,
    `${order.orderId}|${rec.stamp}`) };
}

/** The entry of one comparison, asked of the senior seat. */
async function compare({ file, jobNumber, deps }, got) {
  const order = readOrder(file);
  const ask = () => withUsage({ job: jobNumber, step: BAR,
    role: 'creative-director', service: 'website', root: deps.jobsRoot,
    spend: order.spend }, () => deps.ask({ model: deps.model
    ?? seatModel(), step: 'review', task: compareTask(got.set),
    files: got.set.files }));
  const r = await ask();
  const v = verdictOf(readRanking(r.text, got.set.labels),
    got.set.ourLabel);
  return { version: got.rec.rec.version ?? got.rec.n,
    record: got.rec.stamp, build: { sha256: got.dir.sha256 },
    row: got.bar.row.id, frames: got.set.frames, ...v, by: r.model,
    at: uae(Date.now()) };
}

/** Files the comparison; a weak one files each seat's reasons too. */
export function fileCompare(order, entry) {
  return { ...order, barCompare: [...list(order.barCompare), entry],
    barReturns: entry.weaker ? entry.returns : [] };
}

const reasons = (entry) => entry.returns.map((r) =>
  `${r.seat}: ${r.why}`).join(' | ');

function note(file, kind) {
  const order = readOrder(file);
  const stamp = buildRecordOf(order).stamp;
  writeOrder(file, { ...order, barTries: [...list(order.barTries),
    { kind, record: stamp, at: uae(Date.now()) }] });
}

const tries = (order, kind, stamp) => list(order.barTries).filter((t) =>
  t.kind === kind && (!stamp || t.record === stamp)).length;

/** The builder's reasons mend the build; { out } ends the step. */
async function sendBack(ctx, entry) {
  const mine = entry.returns.filter((r) => BUILD_SEATS.includes(r.seat));
  const why = `the site is weaker than every reference (${reasons(entry)})`;
  if (!ctx.maker || mine.length === 0
    || tries(readOrder(ctx.file), 'repair') >= BAR_REPAIRS) {
    return failed(`${why}; it goes back to the seats named`);
  }
  note(ctx.file, 'repair');
  const again = await repair(ctx, mine.map((r) => r.why).join('; '));
  if (!again.ok) return again;
  return { ok: true, rebuilt: true,
    ...(again.doc ? { doc: again.doc } : {}) };
}

/** `ctx`: { file, flow, jobNumber, deps, maker }. */
export async function barCompareStep(ctx) {
  const { file, deps = {} } = ctx;
  const order = readOrder(file);
  if (!barDue(order)) return { ok: true, note: `${BAR}: not due` };
  const bar = barFor(order);
  if (!bar.ok) return wait(bar.why);
  const why = blocked(order, deps);
  if (why) return wait(why);
  const stamp = buildRecordOf(order).stamp;
  const have = list(order.barCompare).findLast((e) => e.record === stamp);
  if (have) return sendBack(ctx, have);
  if (tries(order, 'compare', stamp) >= COMPARES) {
    return failed(`the build could not be compared in ${COMPARES} tries`);
  }
  const got = await shown(order, file, deps);
  if (got.lack) return wait(got.lack);
  note(file, 'compare');
  const entry = await compare(ctx, got);
  writeOrder(file, fileCompare(readOrder(file), entry));
  return entry.weaker ? sendBack(ctx, entry) : { ok: true };
}
