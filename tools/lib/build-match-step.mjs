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
import { serverFile } from './site-build/pages/server.mjs';
import { oneBuild, recover } from './site-build/swap.mjs';
import { compareBuild } from './build-match-compare.mjs';
import { comparesSince, dropCompare, giveUpCompare, takeCompare }
  from './compare-held.mjs';
import { fileMatch, matchDue } from './build-match.mjs';
import {
  closeRound, endRound, keepRefused, roundBuild, roundOf, roundOpen,
  rowFiled, shownNow, spentRound, takeRelease, unchanged
} from './build-release.mjs';
import { buildUnread } from './build-needs.mjs';
import { holdUnsaid } from './build-words.mjs';
import { named, noted, toBuilder } from './build-said.mjs';
import { noteTry, repairsSince } from './build-tries.mjs';
import { ruledOn } from './build-ruled.mjs';
import { buildAsked, buildRuled, buildTalks, matched, owedRuling,
  latestMaker, owedTalk, ruledYes, unruled, withRuling }
  from './build-talk.mjs';
import { loopConfig } from './gen-loop-config.mjs';
import { fileHeld, rowGone } from './held-file.mjs';
import { askJudge } from './silent-judge.mjs';
import { settleBuild } from './build-refusal.mjs';
import { unsettled } from './talk-state.mjs';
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

export const REPAIRS = 2;
/** Paid comparisons of one build that may fail before it is held. */
export const COMPARES = 3;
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
    { ask, capture: deps.capture, model: deps.model, seen: deps.seen });
  writeOrder(file, fileMatch(readOrder(file), entry));
  return entry;
}

/** The builder is told the differences and builds again; the last good
 * build stays on disk when the new one is refused. */
export const repair = (ctx, note, refused, began = () => {}) => oneBuild(
  ctx.file, () => {
    // the try counts once the build is ours: waiting for a lock is none
    began();
    return repaired(ctx, note, refused);
  });

async function repaired(ctx, note, refused) {
  const { file, maker, jobNumber, flow } = ctx;
  const order = readOrder(file);
  const rec = buildRecordOf(order);
  const dir = path.resolve(path.dirname(file), rec.rec.buildDir);
  // a stop between a swap's renames is mended before the folder is read
  recover(dir);
  const keep = fs.mkdtempSync(path.join(os.tmpdir(), 'match-keep-'));
  fs.cpSync(dir, keep, { recursive: true });
  const settings = fs.existsSync(serverFile(dir))
    ? fs.readFileSync(serverFile(dir)) : null;
  let done = false;
  try {
    const made = await maker({ step: BUILD, order, file, jobNumber,
      limits: limitsOf(order), guidelines: guidelinesOf(premakeConfig()),
      differences: toBuilder(file, note),
      // a ruled build is given the page the ruling refused: the copy
      // kept before this repair, where the caller only says it is ruled
      ...(refused ? { refused: refused === true ? keep : refused } : {}) });
    if (made?.ok === false) return noted(file, made);
    // the new build is the next version of the job's build document
    if (made.doc) made.doc.envelope.version = rec.n + 1;
    const filed = await fileMade(BUILD, made, { file, flow });
    done = filed.ok;
    return noted(file, filed.ok ? { ok: true, doc: made.doc } : filed);
  } finally {
    if (!done) {
      fs.rmSync(dir, { recursive: true, force: true });
      fs.cpSync(keep, dir, { recursive: true });
      fs.rmSync(serverFile(dir), { force: true });
      if (settings) fs.writeFileSync(serverFile(dir), settings);
    }
    fs.rmSync(keep, { recursive: true, force: true });
  }
}

/** What the order is told, to be written on it. */
const toldOf = (order, note) => ({ buildMatchTold: {
  record: buildRecordOf(order).stamp, note, at: uae(Date.now()) } });

/** Says it once on the order; later ticks ask and pay nothing. */
function tell(file, note) {
  const order = readOrder(file);
  writeOrder(file, { ...order, ...toldOf(order, note) });
}

const KEY = 'buildMatchTries';
const note = (file, kind) => noteTry(file, KEY, kind);

const still = (why) => ({ ok: false, code: 'failed', told: true,
  message: `build-match: ${why}` });
const give = (file, why) => {
  tell(file, why);
  return still(why);
};
const differsStill = (what) => 'the built pages still differ from the '
  + `approved picture after ${REPAIRS} repairs: ${what}`;

/** The talk brought up to the latest comparison on file. */
const heard = (ctx) => buildTalks(ctx, 'build-match',
  matched(list(readOrder(ctx.file).buildMatch).at(-1)));

const spent = (file) => spentRound({ file }, 'build-match');
const repairsLeft = (file) => !spent(file)
  && repairsSince(file, KEY, REPAIRS);
/** True where the builder has a ruling to build on. Past the repairs only
 * a confirmed one opens: until the yes the order is told it is held. */
const onRuling = (ctx) => Boolean(ctx.maker && (roundOpen(ctx, 'build-match')
  || (!spent(ctx.file) && owedRuling(readOrder(ctx.file), 'build-match')
    && (repairsLeft(ctx.file)
      || ruledYes(readOrder(ctx.file), 'build-match')))));
/** The open talk is ruled; a build still to follow is said so. */
const ruled = (ctx, why, last = false) => (!last && !spent(ctx.file)
  ? buildRuled(ctx, 'build-match', `The builder has not repaired it: ${why}. `
    + 'One more build follows your ruling.', true, () => repairsLeft(ctx.file)
      || ruledYes(readOrder(ctx.file), 'build-match'))
  : buildRuled(ctx, 'build-match', `No further build will be made: ${why}.`));
/** The builder's next repair of `entry`. No ruling is owed here: a ruled
 * build is inRound's. */
const rebuild = (ctx, entry) => repair(ctx, entry.note, undefined,
  () => note(ctx.file, 'repair'));
/** True where the manager ruled that the build as it stands goes on. */
const passed = (file) => ruledOn(readOrder(file), 'build-match',
  buildRecordOf(readOrder(file)).stamp,
  buildOf(readOrder(file), file)?.sha256);

/** The last comparison of the build as it stands, or null. */
export function standing(order, file) {
  const stamp = buildRecordOf(order).stamp;
  const sha = buildOf(order, file)?.sha256;
  return list(order.buildMatch).findLast((m) => m.record === stamp
    && m.build?.sha256 === sha) ?? null;
}

/** Every try failed: held on one row, the order told. */
function uncompared(ctx, stamp, why) {
  const said = `the build could not be compared in ${COMPARES} tries: ${why}`;
  giveUpCompare(ctx, { kind: 'build-match', stamp, why: said,
    also: toldOf(readOrder(ctx.file), said) });
  return still(said);
}

/** The comparison of the build as it stands, made now if none stands:
 * { entry }, or { out }. A silent judge is no try (silent-judge.mjs); an
 * answer that cannot be used is one. */
async function comparedOf(ctx) {
  const { file, jobNumber, deps } = ctx;
  const have = standing(readOrder(file), file);
  if (have) return { entry: have };
  const unsaid = holdUnsaid(file, jobNumber);
  if (unsaid) return { out: still(unsaid) };
  const stamp = buildRecordOf(readOrder(file)).stamp;
  const left = () => COMPARES - comparesSince(readOrder(file), KEY, stamp);
  if (left() <= 0) {
    return { out: uncompared(ctx, stamp, 'each try failed') };
  }
  try {
    const got = await askJudge({ file, job: jobNumber,
      matter: `build-match:silent:${stamp}`, seat: 'creative-director',
      what: 'build-match' }, () => compare(file, jobNumber, deps));
    return got.silent ? { out: { ok: false, code: 'failed',
      message: `build-match: ${got.silent}` } } : { entry: got.got };
  } catch (e) {
    // a held door asked nothing: no try
    if (e.held || e.account) throw e;
    note(file, 'compare');
    if (left() > 0) {
      return { out: { ok: false, code: 'failed', message: e.message } };
    }
    return { out: uncompared(ctx, stamp, e.message) };
  }
}

/** One paid repair and what came of it: { built } to compare next, or
 * { out } that ends the step. */
async function oneRepair(ctx, entry) {
  const { file } = ctx;
  const was = shownNow(ctx);
  let again = await rebuild(ctx, entry);
  // nothing a visitor can see is no new work
  const same = () => shownNow(ctx) === was;
  if (again.ok) {
    await heard(ctx);
    // the same files again: comparing them would pay for the same answer
    if (same()) {
      await ruled(ctx, 'the repair built the same page');
      if (passed(file)) return { out: { ok: true, ...made(again) } };
      // the ruling is built on once both have confirmed it
      if (onRuling(ctx)) return inRound(ctx, entry);
    }
  }
  if (!again.ok) {
    // not connected: the repair may still be made later
    if (again.code !== 'not-connected') {
      await ruled(ctx, named(file, 'the repair was refused'));
      if (passed(file)) return { out: { ok: true } };
    }
    return { out: again };
  }
  await heard(ctx);
  if (!same()) return { built: made(again) };
  return { out: { ...give(file, `the repair built the same page, so our own `
    + `page code is at fault: ${entry.note}`), ...made(again) } };
}
const made = (again) => ({ rebuilt: true,
  ...(again.doc ? { doc: again.doc } : {}) });

/** The round is over and the build still differs: held, one row on the
 * builder's talk, the order told. Nothing is asked or bought again. */
function heldOut(ctx, entry, why = differsStill(entry.note)) {
  const talk = latestMaker(readOrder(ctx.file), 'build-match');
  const all = named(ctx.file, why);
  endRound(ctx, 'build-match', { matter: talk?.id, seat: talk?.to,
    why: `build-match is held: ${all}` },
  toldOf(readOrder(ctx.file), all));
  return still(all);
}

/** A difference after the builder's talk is finished is a new matter: it
 * is talked of anew, so its row hangs on its own talk. */
async function anew(ctx) {
  const talk = latestMaker(readOrder(ctx.file), 'build-match');
  if (!talk || !unsettled(talk)) await heard(ctx);
}

/** A ruling that waits with no builder connected says so, at once. */
function unbuilt(ctx) {
  const talk = owedTalk(readOrder(ctx.file), 'build-match');
  if (ctx.maker || !talk) return;
  fileHeld(ctx.file, { order: ctx.jobNumber, matter: talk.id, seat: talk.to,
    why: 'build-match is held: no builder is connected for the ruled build' });
}

/** The ruled builds are all made: open talks are ruled, then it ends. */
async function roundOver(ctx, entry, why) {
  await ruled(ctx, 'the ruling has had its builds', true);
  if (passed(ctx.file)) {
    closeRound(ctx, 'build-match');
    return { out: { ok: true } };
  }
  return { out: heldOut(ctx, entry, why) };
}

/** A build on the manager's ruling, as oneRepair returns it. */
async function inRound(ctx, entry) {
  // no build before both have confirmed the ruling
  try { await buildAsked(ctx, 'build-match'); } catch (e) {
    if (e.name !== 'TalkHeld') throw e;
    return { out: still(e.message) };
  }
  if (entry.verdict === 'match' && !unchanged(ctx, 'build-match')) {
    closeRound(ctx, 'build-match');
    await heard(ctx);
    return { out: { ok: true } };
  }
  // the ruled build answers the hold: its row goes as the first is bought
  const talk = owedTalk(readOrder(ctx.file), 'build-match');
  if (talk && !roundOf(ctx, 'build-match')?.built) {
    rowGone(ctx.file, talk.id);
  }
  const { again, over, wait } = await roundBuild(ctx, 'build-match',
    entry.note, (words, refused) => {
      note(ctx.file, 'repair');
      return repair(ctx, withRuling(entry.note, words), refused);
    });
  if (wait) return { out: still(wait) };
  // the same page again: nothing is compared or built on it
  if (again?.ok && unchanged(ctx, 'build-match')) {
    const own = `the repair built the same page, so our own page code is `
      + `at fault: ${entry.note}`;
    const held = await roundOver(ctx, entry, own);
    return { out: { ...held.out, ...made(again) } };
  }
  if (again?.ok) return { built: made(again) };
  const ended = over ? await roundOver(ctx, entry) : null;
  return again ? { out: again } : ended;
}

/** True where a release sends the build back: the order is told no longer,
 * and the repairs are counted anew from here. */
const reopened = (ctx) => takeRelease(ctx, 'build-match', KEY);

/** An order told it is held: the confirmation a release opened is still
 * asked, and a ruling that the build stands then lets it on. null: the
 * release sends the build back to the builder. */
async function heldStill(ctx, told) {
  // no build before the yes: the release is taken up only once it is in
  try { await buildAsked(ctx, 'build-match'); } catch (e) {
    if (e.name !== 'TalkHeld') throw e;
    return still(e.message);
  }
  if (passed(ctx.file)) return { ok: true };
  if (reopened(ctx) || onRuling(ctx)) return null;
  // a confirmed ruling that the build does not stand keeps its row
  await buildRuled(ctx, 'build-match', told.note);
  return passed(ctx.file) ? { ok: true } : still(told.note);
}

/** `ctx`: { file, flow, jobNumber, deps: { ask, capture, jobsRoot, loop,
 * model }, maker }. Returns { ok, message?, doc?, rebuilt?, told?,
 * waits? }: `waits` names the build nothing is asked about yet. */
export async function buildMatchStep(ctx) {
  try {
    const out = await stepped(ctx);
    // passed or built anew: a row of a comparison given up is over
    if (out.ok) dropCompare(ctx, 'build-match');
    return out;
  } finally {
    rowFiled(ctx, 'build-match');
  }
}

async function stepped(ctx) {
  const { file, maker } = ctx;
  const refused = settleBuild(ctx.file, ctx.jobNumber);
  if (refused) return still(refused);
  const order = readOrder(file);
  if (!matchDue(order, file)) {
    // a passed and confirmed build is never opened again
    closeRound(ctx, 'build-match');
    if (!buildRecordOf(order) || !passed(ctx.file)) await heard(ctx);
    return { ok: true, note: 'build-match: not due' };
  }
  const stamp = buildRecordOf(order)?.stamp;
  const why = blocked(order, ctx.deps);
  if (why) return { ...wait(why), waits: stamp };
  const lost = buildUnread(file, ctx.jobNumber);
  if (lost.length) return wait(lost.join('; '));
  takeCompare(ctx, { kind: 'build-match', key: KEY, stamp,
    clear: ['buildMatchTold'] });
  const told = readOrder(file).buildMatchTold;
  if (told?.record === stamp) {
    const still = await heldStill(ctx, told);
    if (still) return still;
  }
  return compared(ctx);
}

/** Compare, and repair what differs while a repair is left. */
async function compared(ctx) {
  const { file, maker } = ctx;
  let built = {};
  for (;;) {
    const { entry, out } = await comparedOf(ctx);
    if (out) return { ...out, ...built };
    const held = settleBuild(file, ctx.jobNumber);
    if (held) return { ...still(held), ...built };
    // nothing is left to buy: a build that differs is held as it stands
    if (spent(file) && entry.verdict !== 'match' && !passed(file)) {
      await anew(ctx);
      return { ...heldOut(ctx, entry), ...built };
    }
    if (onRuling(ctx) && !passed(file)) {
      const turn = await inRound(ctx, entry);
      if (turn.out) return { ...turn.out, ...built };
      built = turn.built;
      continue;
    }
    // the seat reads the answer; after three rounds the manager rules
    await heard(ctx);
    keepRefused(ctx, 'build-match');
    if (entry.verdict === 'match' || passed(file)) {
      closeRound(ctx, 'build-match');
      return { ok: true, ...built };
    }
    if (onRuling(ctx)) continue;
    if (!maker || !repairsLeft(file)) {
      await ruled(ctx, maker ? 'the repairs are spent' : 'no builder is '
        + 'connected');
      keepRefused(ctx, 'build-match');
      if (passed(file)) return { ok: true, ...built };
      unbuilt(ctx);
      // the ruled build is owed though the repairs are spent
      if (onRuling(ctx)) continue;
      // with a repair or a ruler still to be heard the step stays open
      const why = differsStill(entry.note);
      const open = repairsLeft(file)
        || (maker && unruled(readOrder(file), 'build-match'));
      return { ...(open ? still(why) : give(file, why)), ...built };
    }
    const again = await oneRepair(ctx, entry);
    if (again.out) return { ...again.out, ...built };
    built = again.built;
  }
}
