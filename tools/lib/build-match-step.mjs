// The comparison with the approved picture as a step of the order (LEDGER
// 4qh, 4lc): after the build passes its gates and before delivery, our
// senior seat compares the built pages with the approved picture. Named
// differences go back to the builder for a bounded number of repairs;
// what still differs is told to our team once. The owner's own site is
// judged by the owner alone (4xe, 4xj): the step waits for their answer.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildOf, buildRecordOf } from './build-folder.mjs';
import { compareBuild } from './build-match-compare.mjs';
import { fileMatch, matchDue } from './build-match.mjs';
import { loopConfig } from './gen-loop-config.mjs';
import { ownerJudges } from './judge-by.mjs';
import { unlisted } from './judged-runs.mjs';
import { currentScope, judgingHeld } from './judging-hold.mjs';
import { uae } from './make-util.mjs';
import { heldWhy } from './picture-judge.mjs';
import { config as premakeConfig } from './pre-make.mjs';
import { readOrderFile as readOrder, writeOrderFile as writeOrder }
  from './hand-edit.mjs';
import { limitsOf } from './spend-rule.mjs';
import { withUsage } from './usage.mjs';
import { fileMade, guidelinesOf } from './website-steps.mjs';

export const MATCH = Symbol.for('mubinflow.build-match');
export const REPAIRS = 2;
const BUILD = 'website-build';
const list = (v) => (Array.isArray(v) ? v : []);
const wait = (why) => ({ ok: false, code: 'not-connected',
  message: `build-match: ${why}` });

/** Why nothing is asked now, or null. */
function blocked(order, deps) {
  if (ownerJudges(order)) {
    return 'the owner judges the look himself (4xe, 4xj): compare and '
      + 'answer with `build-match <order> --version n --by <owner> '
      + '--verdict match|differs`';
  }
  // the judging and review holds stand as they are (4oj, 4ua, 4wq)
  const held = heldWhy(judgingHeld(), deps?.loop ?? loopConfig(),
    unlisted(order.orderId, currentScope()));
  if (held) return `waits for our comparison with the approved picture: ${
    held}`;
  return deps?.ask ? null : 'no senior seat is connected';
}

/** One comparison, metered under the job, filed on the order. */
async function compare(file, jobNumber, deps) {
  const order = readOrder(file);
  const rec = buildRecordOf(order);
  const version = rec.rec.version ?? rec.n;
  const ask = (a) => withUsage({ job: jobNumber, step: 'build-match',
    role: 'creative-director', service: 'website', root: deps.jobsRoot,
    spend: order.spend }, () => deps.ask(a));
  const entry = await compareBuild(order, file, { version },
    { ask, capture: deps.capture, model: deps.model });
  writeOrder(file, fileMatch(readOrder(file), entry));
  return entry;
}

/** The builder is told the differences and builds again; the last good
 * build stays on disk when the new one is refused. */
async function repair(ctx, note) {
  const { file, maker, jobNumber, flow } = ctx;
  const order = readOrder(file);
  const rec = buildRecordOf(order);
  const dir = path.resolve(path.dirname(file), rec.rec.buildDir);
  const keep = fs.mkdtempSync(path.join(os.tmpdir(), 'match-keep-'));
  fs.cpSync(dir, keep, { recursive: true });
  let done = false;
  try {
    const made = await maker({ step: BUILD, order, file, jobNumber,
      limits: limitsOf(order), guidelines: guidelinesOf(premakeConfig()),
      differences: note });
    if (made?.ok === false) return made;
    // the new build is the next version of the job's build document
    if (made.doc) made.doc.envelope.version = rec.n + 1;
    const filed = await fileMade(BUILD, made, { file, flow });
    done = filed.ok;
    return filed.ok ? { ok: true, doc: made.doc } : filed;
  } finally {
    if (!done) {
      fs.rmSync(dir, { recursive: true, force: true });
      fs.cpSync(keep, dir, { recursive: true });
    }
    fs.rmSync(keep, { recursive: true, force: true });
  }
}

/** Says it once on the order; later ticks ask and pay nothing. */
function tell(file, note) {
  const order = readOrder(file);
  writeOrder(file, { ...order, buildMatchTold: {
    record: buildRecordOf(order).stamp, note, at: uae(Date.now()) } });
}

const still = (note) => ({ ok: false, code: 'failed', told: true,
  message: `build-match: the built pages still differ from the approved `
    + `picture after ${REPAIRS} repairs: ${note}` });

/** The last comparison of the build as it stands, or null. */
function standing(order, file) {
  const stamp = buildRecordOf(order).stamp;
  const sha = buildOf(order, file)?.sha256;
  return list(order.buildMatch).findLast((m) => m.record === stamp
    && m.build?.sha256 === sha) ?? null;
}

/** `ctx`: { file, flow, jobNumber, deps: { ask, capture, jobsRoot, loop,
 * model }, maker }. Returns { ok, message?, doc?, rebuilt?, told? }. */
export async function buildMatchStep(ctx) {
  const { file, jobNumber, deps, maker } = ctx;
  const order = readOrder(file);
  if (!matchDue(order)) return { ok: true, note: 'build-match: not due' };
  const why = blocked(order, deps);
  if (why) return wait(why);
  const told = order.buildMatchTold;
  if (told?.record === buildRecordOf(order).stamp) return still(told.note);
  let built = {};
  for (;;) {
    let entry = standing(readOrder(file), file);
    try {
      entry ??= await compare(file, jobNumber, deps);
    } catch (e) { return { ok: false, code: 'failed', message: e.message }; }
    if (entry.verdict === 'match') return { ok: true, ...built };
    const differs = list(readOrder(file).buildMatch)
      .filter((m) => m.verdict === 'differs').length;
    if (differs > REPAIRS || !maker) {
      tell(file, entry.note);
      return { ...still(entry.note), ...built };
    }
    const again = await repair(ctx, entry.note);
    if (!again.ok) return { ...again, ...built };
    built = { rebuilt: true, ...(again.doc ? { doc: again.doc } : {}) };
  }
}
