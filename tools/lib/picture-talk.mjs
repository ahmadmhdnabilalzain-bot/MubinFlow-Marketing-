// The picture-judge talk (org/talk-channels.json): the director refused a
// made picture step, the maker makes it again, and only the director's own
// reading of the new version confirms. The talk is kept on the order.
import { closeSentBack, renewPlace }
  from './sent-back.mjs';
import { unlifted, sentBack } from './talk-state.mjs';
import { fileWork } from './ruling-case.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { docsDir, readOrder } from './card-record.mjs';
import { modelOf, readRecord } from '../media-review.mjs';
import { talksOn } from './order-talks.mjs';
import { stampTalk } from './media-talk.mjs';
import { fileGone, makeLeft, makeSpent, remake }
  from './picture-remake.mjs';
import { filePhoto, FREES, photoWaits, refusedMatter }
  from './picture-client.mjs';
import { releaseRow } from './talk-release.mjs';
import { TASTE_RULING } from './taste-class.mjs';
import { atHome } from './talk-home.mjs';
import { filedWork } from './talk-baseline.mjs';
import { doorSeats, filedAs, laterAnswer, settleSoFar, talkFor, talksUnder,
  versionTag }
  from './talk-seats.mjs';
import { LATER, talkProblems } from './talks.mjs';
import { fileHeld } from './held-file.mjs';
import { heldRow } from './held-row.mjs';
import { unfinished } from './talk-unfinished.mjs';
import { withUsage } from './usage.mjs';

const SIGNER = 'creative-director';
const RULING = ' A refused picture is never used here, whatever you rule: '
  + 'stands false).';

export const talkId = (step) => `${step}/picture`;
export const talksOf = (order, step) => talksUnder(order.talks,
  talkId(step));

/** The order's talks, and how they are saved back onto it. */
function onOrder(file, job) {
  const kept = talksOn(file);
  atHome(kept.talks, { file, job });
  return kept;
}

/** The seats' door, metered under the job like the review itself. */
const door = ({ step, jobNumber, deps }, order) => ({ agent, ...q }) =>
  withUsage({ actions: ['judge:picture-person'], job: jobNumber,
    step: `${step}-talk`, role: agent, service: 'website',
    root: deps.jobsRoot, spend: order.spend },
  () => deps.ask({ ...q, step: 'review' }));

const versionNow = (file, step) => (readOrder(file).records ?? [])
  .filter((r) => r.artifact === step && r.kind === 'make').length;

/** A ruling against the picture buys a new picture where one is left,
 * told the ruling's words; with none left, nothing comes of it. */
const ruledAct = (ctx, store) => Object.assign(filedWork({
  now: () => versionNow(ctx.file, ctx.step),
  // the talk on file may be a copy of the one the act was handed
  save: (t) => {
    store.talks.find((x) => x.id === t.id).ruledOn = t.ruledOn;
    return store.save();
  },
  make: async (order) => {
    const now = readOrder(ctx.file);
    // looked for once more right before the act: held, nothing bought
    if (fileGone(ctx.file, ctx.step, ctx.made, ctx.jobNumber)) return LATER;
    // the client's own photo, where it waits, is taken before any make
    if (makeLeft(now, ctx.step, ctx.deps)
      && !photoWaits(ctx.file, ctx.step, ctx.jobNumber)) {
      await remake({ ...ctx, order: now }, [order]);
    } else await filePhoto(ctx);
    return 'A new picture is made on the ruling.';
  } }), {
  free: true,
  // no make left and no photo of the client's: the step's row says how it
  // is freed, and nothing is tried meanwhile
  idle: () => (makeLeft(readOrder(ctx.file), ctx.step, ctx.deps)
    || photoWaits(ctx.file, ctx.step, ctx.jobNumber) ? ''
    : 'No make is left and no photo of the client\'s waits.'),
});

/** The director refuses the picture made on the ruling: the ruling is not
 * met, whatever was filed as done when it was made. The talk as it is. */
export function notMet(file, talk) {
  const store = onOrder(file);
  const t = store.talks.find((x) => x.id === talk.id);
  delete t.acted;
  t.turns.push({ by: SIGNER, kind: 'event', refusal: true,
    text: 'The work made on the ruling was refused.',
    at: new Date().toISOString() });
  store.save();
  return t;
}

const held = (step, why) => ({ ok: false, code: 'not-connected',
  message: `${step}: held: ${why}` });

/** After a reading of `version`: opens the talk on a refusal, and moves it
 * with the director's verdict once a new version has answered. Resolves
 * with the talk, or nothing where nothing was ever refused. */
export async function reviewTalk(ctx, { version, ok, points, taste }) {
  const { file, step, made } = ctx;
  const store = onOrder(file, ctx.jobNumber);
  // handed back, and the director's yes to a picture it never saw: closed.
  // The same picture stays held on it
  const seen = versionTag(version);
  if (ok && closeSentBack(store.talks, (t) => t.id.split('#')[0]
    === talkId(step) && !t.turns.some((x) => x.text.startsWith(seen)),
  `picture ${String(version).slice(0, 12)}`, file)) store.save();
  const { id, open } = talkFor(store.talks, talkId(step), version);
  if (ok && !open) return null;
  const said = points.join('; ');
  const drawn = made.files?.[0] && path.basename(made.files[0]);
  const ask = door(ctx, readOrder(file));
  // only a no of taste may be ruled through; the class stays on the talk
  const refusal = ok ? store.talks.find((t) => t.id === id)?.work?.refusal
    : taste ? 'taste' : 'hard';
  const seats = { ...doorSeats(ask, refusal === 'taste' ? TASTE_RULING
    : RULING), act: ruledAct(ctx, store),
    pinned: true };
  const spec = { id,
    channel: 'picture-judge', opener: SIGNER, answerer: made.role,
    about: open ? undefined : said, fact: filedAs(version, drawn),
    material: () => fileWork(said || 'The picture as made.',
      ...made.files ?? []),
    save: store.save,
    read: async (t) => (ok && !said ? seats.reread(t)
      : { settled: ok, words: said }),
    again: laterAnswer(version, drawn), ...seats,
    ...(refusal && { work: () => ({ refusal }) }) };
  let talk = await settleSoFar(store.talks, spec);
  // the new picture is spent: the manager above both rules on it now
  if (!ok && !talk?.ruler && makeSpent(readOrder(file), step)) {
    talk = await settleSoFar(store.talks, { ...spec, spent: true });
  }
  // a ruled picture that is no longer the one ruled on gets its row
  if (talk?.ruler) fileGone(file, step, made, ctx.jobNumber);
  return talk;
}

/** The client's photo arriving frees a held step: a ruling still waiting
 * on new work is released and takes the photo as that work; else the photo
 * is filed outright. A result where the step now waits for its review. */
export async function freeByPhoto(ctx) {
  const { file, step, jobNumber } = ctx;
  if (!photoWaits(file, step, jobNumber)) return null;
  const talk = talksUnder(onOrder(file, jobNumber).talks, talkId(step)).at(-1);
  if (!(talk?.stands === false && !talk.acted)) return filePhoto(ctx);
  await releaseRow(file, jobNumber, { matter: talk.id,
    words: 'The client sent their own photo.', by: 'account-manager',
    system: true },
  doorSeats(door(ctx, readOrder(file)), RULING));
  return null;
}

/** A ruled talk that does not yet let the step go on: the missing yes is
 * asked in its time, and one held row tells the Account Manager. */
export async function holdPicture(ctx, talk, said) {
  const { file, step, jobNumber } = ctx;
  const store = onOrder(file, jobNumber);
  let why;
  try {
    await unfinished({ talks: store.talks, save: store.save, file,
      order: jobNumber, matter: step, of: (t) => t.id === talk.id,
      ...doorSeats(door(ctx, readOrder(file)), RULING) });
  } catch (e) {
    if (e.name !== 'TalkHeld') throw e;
    why = e.message;
  }
  const byTalk = why !== undefined;
  // one row a place: an older picture's held talk gives way to this one's
  const place = (x) => x.id.split('#')[0] === talk.id.split('#')[0];
  if (renewPlace(store.talks, place, talk.id, file)) store.save();
  why ??= talkProblems([talk])[0] ?? said ?? `talk ${talk.id} is not confirmed`;
  // the talk's hold has its row; the step's own hold has another
  // a "stands" that lifted nothing has its one row: the talk's
  if (!byTalk || (makeSpent(readOrder(file), step) && !unlifted(talk)
    && !sentBack(talk))) {
    fileHeld(file, heldRow({ order: jobNumber, matter: refusedMatter(step),
      seat: talk.to, why: `${step} is held: ${said ?? why}. ${FREES}`,
      at: new Date().toISOString() }));
  }
  return held(step, why);
}

/** The managing director's ruling on a picture no make is left for: used
 * and signed where the no was of taste and the ruling says it stands; else
 * the step is held. */
export async function byRuling({ file, step, made, r, talk, sign,
  jobNumber, deps }) {
  const ruling = talk.turns.find((x) => x.kind === 'ruling');
  // two marks: the director's taste, and the shared lift (lift-ask.mjs)
  if (talk.stands !== true || talk.work?.refusal !== 'taste'
    || talk.lifted !== true) {
    return holdPicture({ file, step, jobNumber, deps }, talk,
      `the picture is refused and no new one is left to buy: ${ruling.text}`);
  }
  const out = path.join(docsDir(file), `${step}-ruling.md`);
  fs.writeFileSync(out, `VERDICT: approved\nVersion: ${r.version}\nRuled by `
    + `${ruling.by} after three readings: ${ruling.text}\n`);
  stampTalk(out, talk);
  return sign(made, { model: modelOf(r.text), reviewFile: out });
}
