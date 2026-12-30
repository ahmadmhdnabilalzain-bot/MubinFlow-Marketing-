// One round of a client's change to a built site, as a step of the order:
// the client's words go to the maker, the new build to the reviewer's
// check (adjust-check.mjs, the same function the operator's command runs),
// and only a pass ends the round. A silent side is asked again on the
// talks' own clock, under one row; it is never filed as a pass.
import fs from 'node:fs';
import path from 'node:path';
import { oneBuild } from './site-build/swap.mjs';
import { jobDir, USAGE_FILE } from './usage.mjs';
import { isOutage, mayHaveBilled } from './picture-outage.mjs';
import { repair, REPAIRS } from './build-match-step.mjs';
import { noTry } from './seat-silence.mjs';
import { buildRecordOf } from './build-folder.mjs';
import { checkRound } from './adjust-check.mjs';
import { closeGateRow, gateRow } from './gate-row.mjs';
import { readOrderFile, writeOrderFile } from './hand-edit.mjs';
import { askMatter } from './change-asks.mjs';
import { changePictures } from './change-picture.mjs';
import { owe } from './change-owed.mjs';
import { dropBefore, keepBefore } from './change-answer.mjs';

/** A build and its repairs, as the website road has them; a ruling against
 * gives one more (2+1+1). */
const makesMax = (talk) => 1 + REPAIRS + (talk.stands === false ? 1 : 0);
const CHANGE = 'The site was built again for the change asked.';
const pkg = (p) => new URL(`../../packages/${p}`, import.meta.url).href;
export const reviewMatter = (round) => `build-review/${round}`;
/** The row of a picture ask we buy nothing for: the client is told they
 * can ask in their chat (website-order.ts). */
export const pictureMatter = (round) => `change-picture/${round}`;

/** What the port needs to hand the round's check. */
async function worldOf(c) {
  const m = await import(pkg('marketing/src/marketing/index.ts'));
  const { store, now } = c.world;
  return { m, store, env: { store, now }, client: c.client,
    job: c.jobNumber };
}

const save = (c, patch) => {
  const order = readOrderFile(c.file);
  writeOrderFile(c.file, { ...order,
    changeRound: { ...order.changeRound, ...patch } });
};

/** A side that gave nothing: one row, which the order's clock wakes on
 * the talks' own rhythm (10, 60, then every 360 minutes). */
function wait(c, cr, seat, why) {
  gateRow({ file: c.file, job: c.jobNumber, seat, clock: true,
    matter: reviewMatter(cr.round),
    why: `round ${cr.round} of the change: ${why}. It is asked again.` });
  return { ok: false, code: 'not-connected',
    message: `change-round: ${why}` };
}

async function talkOf(c, w, round) {
  const s = await import(pkg('marketing/src/marketing/services/talks-s.ts'));
  const got = await w.store.get(c.client, 'consult',
    s.marketingBuildTalkId(c.client, c.jobNumber, round));
  return got.ok ? got.record : null;
}

/** The client's words whole, with what the reviewer or ruler then said. */
function noteOf(request, talk) {
  const said = talk?.turns.findLast((x) => ['ruling', 'ask', 'again']
    .includes(x.kind))?.text;
  return `The client asked for this change to the built site:\n${request}`
    + (said && said !== request ? `\n\nSaid of the last build:\n${said}` : '');
}

/** The lines the usage door has filed for the job: a send leaves one. */
function sendNotes(c) {
  const dir = jobDir(process.env.MF_JOBS_ROOT ?? '', c.jobNumber);
  const file = dir && path.join(dir, USAGE_FILE);
  if (!file) return 0;
  try {
    return fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).length;
  } catch (e) {
    if (e.code === 'ENOENT') return 0;
    throw e;
  }
}

/** True only where the record reads and says no send was added. */
function noneSince(c, notes) {
  try { return sendNotes(c) === notes; } catch { return false; }
}

/** True where nothing reached the maker: out of reach, the door shut, or
 * a provider out that billed nothing. */
const unsent = (why, code) => code === 'not-connected'
  || /usage refused/.test(why) || (isOutage(why) && !mayHaveBilled(why));

const limitOf = (cr, talk) => makesMax(talk ?? {}) + (cr.extra ?? 0);

/** Asks the maker unless the build asked for is already filed. Every try
 * is counted before it is sent, and given back only where none was. */
async function make(c, w, cr, request) {
  const stamp = buildRecordOf(readOrderFile(c.file)).stamp;
  if (cr.from !== undefined && cr.from !== stamp) return { ok: true };
  if (!c.maker) return { ok: false, why: 'no web developer is connected' };
  const talk = await talkOf(c, w, cr.round);
  if (cr.makes >= limitOf(cr, talk)) return { ok: false, spent: true };
  let notes;
  try { notes = sendNotes(c); } catch (e) {
    return { ok: false, why: `the usage record cannot be read: ${e.message}` };
  }
  cr.from = stamp;
  cr.makes += 1;
  save(c, { from: stamp, makes: cr.makes });
  let failed;
  try {
    const made = await repair({ file: c.file, maker: c.maker, flow: c.flow,
      jobNumber: c.jobNumber }, noteOf(request, talk), talk?.stands === false);
    if (made.ok) return made;
    failed = { why: made.message, code: made.code };
  } catch (e) {
    // a silent seat, a refused key or a held door is no try, whatever
    // it left filed
    failed = { why: e.message, free: noTry(e) };
  }
  if (failed.free || (noneSince(c, notes)
    && unsent(String(failed.why), failed.code))) {
    cr.makes -= 1;
    save(c, { makes: cr.makes });
  }
  return { ok: false, why: failed.why,
    spent: cr.makes >= limitOf(cr, talk) };
}

/** The one row of a round no clock takes further: go on buys one more. */
function hold(c, cr, why) {
  gateRow({ file: c.file, job: c.jobNumber, seat: 'account-manager',
    matter: reviewMatter(cr.round),
    why: `round ${cr.round} of the change ${why}.` });
  save(c, { stopped: true });
  return { ok: true, note: 'change-round: held' };
}

const openRound = async (c) => {
  const l = await c.world.store.list(c.client, 'job-adjustment',
    (r) => r.jobNumber === c.jobNumber && !r.done);
  if (!l.ok) throw new Error('the change asks could not be read');
  return l.records.map((x) => x.record).sort((a, b) => a.round - b.round)[0];
};

export function finish(c, round) {
  dropBefore(c.file, round);
  closeGateRow({ file: c.file, matter: askMatter(round) });
  closeGateRow({ file: c.file, matter: reviewMatter(round) });
  closeGateRow({ file: c.file, matter: pictureMatter(round) });
  const { changeRound: _c, ...order } = readOrderFile(c.file);
  writeOrderFile(c.file, { ...order,
    changeSeen: (order.changeSeen ?? []).filter((n) => n !== round) });
}

/** The check of the build made; what it left says what happens next. */
async function check(c, w, cr) {
  const before = (await talkOf(c, w, cr.round))?.turns.length ?? 0;
  if (!c.judge) return wait(c, cr, 'quality-reviewer', 'no reviewer is '
    + 'connected');
  try {
    await checkRound(w, { order: readOrderFile(c.file), file: c.file,
      round: cr.round, change: CHANGE }, c.judge);
  } catch (e) {
    return wait(c, cr, 'quality-reviewer', e.message);
  }
  process.exitCode = 0;
  if ((await openRound(c))?.round !== cr.round) {
    finish(c, cr.round);
    return { ok: true, note: `change round ${cr.round} done` };
  }
  const talk = await talkOf(c, w, cr.round);
  const refused = talk?.turns.slice(before).some((x) => ['ask', 'again']
    .includes(x.kind));
  if (!refused) return wait(c, cr, 'quality-reviewer', 'the check gave no '
    + 'verdict');
  return next(c, cr, talk);
}

/** After a refused check: made again, or judged again where the manager
 * ruled the work stands, or held once the makes are spent. */
function next(c, cr, talk) {
  const stands = talk.stands === true;
  if (cr.makes >= limitOf(cr, talk) || (stands && cr.ruled)) {
    return hold(c, cr, 'is still refused after every make it has');
  }
  save(c, { attempt: cr.attempt + 1, ruled: stands,
    ...(stands ? {} : { from: undefined }) });
  closeGateRow({ file: c.file, matter: reviewMatter(cr.round) });
  return { ok: true, note: 'change-round: changes asked' };
}

/** The pictures the change asks for, before the build; null to build. */
async function pictured(c, cr, request) {
  if (cr.pictured) return null;
  let got;
  try {
    got = await changePictures({ ...c, save: (p) => save(c, p) }, cr,
      request);
  } catch (e) { got = { wait: e.message }; }
  if (got.wait) return wait(c, cr, 'creative-director', got.wait);
  if (got.hold) {
    gateRow({ file: c.file, job: c.jobNumber, seat: 'account-manager',
      matter: pictureMatter(cr.round),
      why: `round ${cr.round} of the change: ${got.hold}.` });
    owe(c.file, `waiting/change-picture/${cr.round}`, 'askInChat');
    save(c, { stopped: true });
    return { ok: true, note: 'change-round: held' };
  }
  cr.pictured = true;
  save(c, { pictured: true });
  return null;
}

/** `c`: { file, jobNumber, client, world, maker, judge, flow }. */
export function changeRoundStep(c) {
  return oneBuild(c.file, async () => {
    const rec = await openRound(c);
    if (!rec) return { ok: true, note: 'change-round: nothing open' };
    const had = readOrderFile(c.file).changeRound;
    const cr = had?.round === rec.round ? had
      : { round: rec.round, makes: 0, attempt: 1,
        records: readOrderFile(c.file).records.length };
    keepBefore(c.file, rec.round);
    save(c, cr);
    closeGateRow({ file: c.file, matter: askMatter(rec.round) });
    const w = await worldOf(c);
    const stop = c.judge && await pictured(c, cr, rec.request);
    if (stop) return stop;
    const made = await make(c, w, cr, rec.request);
    if (made.spent) {
      return hold(c, cr, `could not be built in the tries it has${
        made.why ? `: ${made.why}` : ''}`);
    }
    if (!made.ok) return wait(c, cr, 'web-developer', made.why);
    const done = await check(c, w, cr);
    return { ...done, ...(made.doc ? { doc: made.doc } : {}) };
  });
}
