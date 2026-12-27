// One round of a client's change to a built site, as a step of the order:
// the client's words go to the maker, the new build to the reviewer's
// check (adjust-check.mjs, the same function the operator's command runs),
// and only a pass ends the round. A silent side is asked again on the
// talks' own clock, under one row; it is never filed as a pass.
import { oneBuild } from './site-build/swap.mjs';
import { repair, REPAIRS } from './build-match-step.mjs';
import { buildRecordOf } from './build-folder.mjs';
import { checkRound } from './adjust-check.mjs';
import { closeGateRow, gateRow } from './gate-row.mjs';
import { readOrderFile, writeOrderFile } from './hand-edit.mjs';
import { askMatter } from './change-asks.mjs';
import { changePictures } from './change-picture.mjs';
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
  return { ok: true, note: `change-round: ${why}` };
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

/** Asks the maker unless the build asked for is already filed. */
async function make(c, w, cr, request) {
  const stamp = buildRecordOf(readOrderFile(c.file)).stamp;
  if (cr.from !== undefined && cr.from !== stamp) return { ok: true };
  if (cr.from === undefined) {
    cr.from = stamp;
    cr.makes += 1;
    save(c, { from: stamp, makes: cr.makes });
  }
  if (!c.maker) return { ok: false, why: 'no web developer is connected' };
  const talk = await talkOf(c, w, cr.round);
  try {
    const made = await repair({ file: c.file, maker: c.maker, flow: c.flow,
      jobNumber: c.jobNumber }, noteOf(request, talk), talk?.stands === false);
    return made.ok ? made : { ok: false, why: made.message };
  } catch (e) { return { ok: false, why: e.message }; }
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
  if (cr.makes >= makesMax(talk) + (cr.extra ?? 0) || (stands && cr.ruled)) {
    save(c, { stopped: true });
    closeGateRow({ file: c.file, matter: reviewMatter(cr.round) });
    gateRow({ file: c.file, job: c.jobNumber, seat: 'account-manager',
      matter: reviewMatter(cr.round), why: `round ${cr.round} of the change `
        + 'is still refused after every make it has.' });
    return { ok: true, note: 'change-round: held' };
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
    save(c, { stopped: true });
    gateRow({ file: c.file, job: c.jobNumber, seat: 'account-manager',
      matter: pictureMatter(cr.round),
      why: `round ${cr.round} of the change: ${got.hold}.` });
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
    if (!made.ok) return wait(c, cr, 'web-developer', made.why);
    const done = await check(c, w, cr);
    return { ...done, ...(made.doc ? { doc: made.doc } : {}) };
  });
}
