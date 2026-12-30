// The page-review channel (org/talk-channels.json): a page the reviewer
// refused is a talk with the maker of the site. The maker answers with
// the next build; the reviewer's own verdict on that build confirms or
// asks again. No build, no answer: the talk stays open.
import { liftSeat } from './talk-seats.mjs';
import { keptRefused } from './lift-gate.mjs';
import { keepRefusal, refusedAgain } from './sent-back.mjs';
import { buildRecordOf, folderSha } from './build-folder.mjs';
import path from 'node:path';
import { folderWork } from './ruling-case.mjs';
import { batchesOf, untriedNote } from './page-met-shown.mjs';
import { answered, newestPrint, partSeen } from './page-met-wait.mjs';
import { codeOf, textParts } from './page-seen-code.mjs';
import { seenDiff, seenOf } from './page-seen.mjs';
import { buildSystem } from '../media-review.mjs';
import { readOrderFile as readOrder } from './hand-edit.mjs';
import { talksOn } from './order-talks.mjs';
import { buildOf } from './build-folder.mjs';
import { fileHeld, rowGone } from './held-file.mjs';
import { keptBytes } from './needed-file.mjs';
import { settle, talkProblems, unsettled } from './talks.mjs';
import { readSaid } from './strict-answer.mjs';
import { talkSystem } from './talk-system.mjs';
import { wasRuled } from './talk-ruled.mjs';
import { goesOn, waits } from './talk-state.mjs';
import { unfinished } from './talk-unfinished.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const REVIEWER = 'creative-director';
const MAKER = 'web-developer';

const pageTalks = (order) => list(order.talks)
  .filter((t) => t.channel === 'page-review');

/** Why a page's talk still holds the order; [] when none does. */
export const pageTalkProblems = (order) => talkProblems(pageTalks(order));

/** The review already made of this build while its talk waits, so an
 * unchanged build is never judged again. */
export function waitingReview(order, stamp) {
  if (pageTalkProblems(order).length === 0) return undefined;
  return list(order.pageReviews).findLast((r) => r.record === stamp);
}

/** The ruled talk this build was already judged in: the same bytes are
 * not judged twice, whatever was ruled. */
export const ruledBuild = (order, mark) => pageTalks(order).findLast((t) =>
  wasRuled(t) && t.turns.some((x) => x.text.includes(mark)));

/** No repair is left: the Account Manager is told of a page ruled not to
 * stand. */
export function pageHeld(file, jobNumber) {
  const order = readOrder(file);
  // a ruling that let the page stand passes no page the review refuses
  const refused = list(order.pageReviews).at(-1)?.outcome !== 'pass';
  for (const t of pageTalks(order)) {
    if (keptRefused(t, { file, job: jobNumber })) continue;
    if (!wasRuled(t) || t.acted || (t.stands !== false && !refused)) continue;
    fileHeld(file, { order: jobNumber, matter: t.id, seat: MAKER,
      why: `the page is held: ${t.ruler} ruled ${t.stands === false
        ? 'it does not stand' : 'and the review still refuses it'}` });
  }
}

const BUILDS = /\[build [^\]]+\]/g;

const folderOf = (file, buildDir) =>
  path.resolve(path.dirname(file), buildDir);

/** No honest answer to what a visitor sees of a build. */
export class CannotSay extends Error {}

/** What a visitor sees of one built folder, looked at once a step. */
async function looked({ file, looks = new Map(), deps }, dir) {
  if (!looks.has(dir)) {
    looks.set(dir, (deps?.seen ?? seenOf)(dir,
      { keep: path.join(path.dirname(file), 'looks') }));
  }
  const seen = await looks.get(dir);
  if (!seen.cannot) return { ...seen, dir };
  // a person's go-on for this build: judged with what could be seen
  if (readOrder(file).pageGoOn?.print !== folderSha(dir)) {
    throw new CannotSay(seen.cannot);
  }
  return { views: {}, unshown: [], ...seen, cannot: undefined,
    mark: 'untold', code: codeOf(dir), note: seen.cannot, dir };
}

const PICTURE = /\.(png|jpe?g|webp|gif|avif|svg)$/i;

/** The pictures that are other than they were, each as it was and is: a
 * view may hold neither. */
export function pictures(was, now) {
  const at = (look, f) => {
    return keptBytes(path.join(look.dir, f), 'page picture');
  };
  return Object.keys({ ...was.code.text, ...now.code.text })
    .filter((f) => PICTURE.test(f) && was.code.text[f] !== now.code.text[f])
    .flatMap((f) => [['before', was], ['now', now]]
      .map(([when, look]) => ({ name: `${when} ${f}`, bytes: at(look, f) }))
      .filter((x) => x.bytes));
}

const newest = (order, file) =>
  folderOf(file, buildRecordOf(order).rec.buildDir);

const marked = (seen) => `[build sha256:${seen.mark}+${seen.code.print}]`;

/** Each build a page was refused on, with what it was refused for. */
export const refusedMarks = (order) => pageTalks(order)
  .filter((t) => t.state !== 'confirmed' || t.stands === false
    || (wasRuled(t) && !t.acted))
  .flatMap((t) => t.turns.flatMap((x) => x.text.match(BUILDS) ?? [])
    .map((mark) => ({ mark, why: t.answer ?? t.question })));

/** What a visitor sees of the newest build. */
export const lookNow = (ctx, order) => looked(ctx, newest(order, ctx.file));

/** The newest build of this mark still on disk, as seen. */
export async function buildOfMark(ctx, order, is) {
  const dirs = list(order.records)
    .filter((r) => r.artifact === 'website-build' && r.buildDir)
    .map((r) => folderOf(ctx.file, r.buildDir)).reverse();
  for (const dir of dirs) {
    const seen = await looked(ctx, dir).catch((e) => {
      if (e instanceof CannotSay) return null;
      throw e;
    });
    if (seen && is(marked(seen))) return seen;
  }
  return null;
}

/** The mark of the newest build in a talk: what shows of it, and its
 * code without what says nothing. */
export const buildMark = async (ctx, order) =>
  marked(await looked(ctx, newest(order, ctx.file)));

const seenMatter = (jobNumber) => `page-review:${jobNumber}:seen`;

/** The build was looked at: its "cannot say" row is over. */
export const seenAgain = ({ file, jobNumber }) =>
  rowGone(file, seenMatter(jobNumber));

/** Held, and the Account Manager told, where a build cannot be read. */
export function pageCannot({ file, jobNumber }, why) {
  const order = readOrder(file);
  const print = newestPrint(file, order);
  const matter = seenMatter(jobNumber);
  // a row or a press of an earlier page says nothing of this one
  const had = (order.approvals ?? []).find((r) => r.matter === matter)
    ?? order.pageGoOn;
  const rebuilt = Boolean(had?.print) && had.print !== print;
  if (rebuilt) rowGone(file, matter);
  const said = `${rebuilt ? 'the page was rebuilt since; it is looked at '
    + 'again: ' : ''}cannot say what a visitor sees of the build: ${why}`;
  // the clock looks again (10 min, 1 h, then every 6 h); a look that can
  // say takes the row off (seenAgain)
  fileHeld(file, { order: jobNumber, matter, print,
    seat: MAKER, clock: true, open: true, why: `the page is held: ${said}` });
  return { ok: false, code: 'failed', told: true,
    message: `page review: held: ${said}` };
}

/** The builds judged before a ruling that says "does not stand". */
const ruledAgainst = (order) => new Set(pageTalks(order)
  .filter((t) => t.stands === false)
  .flatMap((t) => t.turns.slice(0, t.turns.findLastIndex(
    (x) => x.kind === 'ruling')))
  .flatMap((x) => x.text.match(BUILDS) ?? []));

/** A ruling that says "does not stand" and is not yet met. */
const owed = (order) => pageTalks(order).findLast((t) => wasRuled(t)
  && t.stands === false && !t.acted);
export const pageOwed = (order) => owed(order) !== undefined;

/** A ruling a failed run left unmade is made before anything is judged,
 * so no passing verdict is filed on pages it is about to refuse. */
export async function pageRuleFirst({ file }, ask) {
  const { talks, save } = talksOn(file);
  const t = pageTalks({ talks }).find((x) => x.ruler && !wasRuled(x));
  if (!t) return;
  const said = saying(ask);
  const none = async () => null;
  const built = buildRecordOf(readOrder(file)).rec.buildDir;
  await settle(talks, { id: t.id, channel: 'page-review', opener: REVIEWER,
    answerer: MAKER, act: none, again: none, read: none,
    material: () => folderWork(t.turns.map((x) => x.text).join('\n'),
      folderOf(file, built)),
    rule: (x) => said(x.ruler, 'rule', JSON.stringify(x.turns)),
    have: (who, x) => said(who, 'have', `--- the ruling ---\n${x.answer}`),
    lift: liftSeat((role, task) => said(role, 'rule', task)), save });
}

const MET = 'Answer with JSON only: {"met": true or false, "seen": true or '
  + 'false, "words": "why, in your own words"}. Say "met" only for what you '
  + 'are shown here: false where it fails the ruling. "seen" is true only '
  + 'where the thing the ruling speaks of, as it was or is, is among it.';

/** What changed since that build, in words and in pictures. */
async function sinceRuled(ctx, order) {
  const now = await looked(ctx, newest(order, ctx.file));
  const against = ruledAgainst(order);
  const was = await buildOfMark(ctx, order, (m) => against.has(m));
  const diff = was ? seenDiff(was, now) : null;
  const names = diff ? ['changed', 'added', 'removed']
    .map((k) => `${k}: ${diff[k].join(', ') || 'none'}`).join('\n')
    : 'the ruled build is no longer on disk';
  const views = diff ? [...diff.changed, ...diff.added]
    .map((k) => k.split(' ')[0]) : Object.keys(now.views);
  const batches = batchesOf({ was, now, views,
    files: was ? pictures(was, now) : [] });
  const unshown = now.unshown?.length
    ? `\nNot in the pictures: ${now.unshown.join('; ')}.` : '';
  const read = was ? textParts(was.code.text, now.code.text)
    : { parts: [], files: [], tooLong: false };
  const note = untriedNote(now);
  return { batches, note, text: `${names}${unshown}${note}`, read };
}

/** Whether the newest build meets the ruling still owed, in the
 * reviewer's own words; null where none is owed. */
export async function pageMet(ctx, ask) {
  const order = readOrder(ctx.file);
  const talk = owed(order);
  if (!talk) return null;
  const since = await sinceRuled(ctx, order);
  const { parts, files, tooLong } = since.read;
  if (tooLong) return unread(ctx, files);
  // changed text is read to its end and every changed view is looked at,
  // an asking for each; one fault is a fault
  const lines = parts.map((x, i) => `\nText files, the lines that differ, `
    + `part ${i + 1} of ${parts.length}:\n${x}`);
  const { batches } = since;
  const count = Math.max(batches.length, lines.length);
  let seen = false;
  let got;
  for (let i = 0; i < count; i += 1) {
    const files = batches[i] ?? batches[0];
    const part = lines[i] ?? '';
    const about = ['met', talk.answer, part, since.note];
    got = await partSeen(ctx.file, about, files,
      () => answered(ask, REVIEWER, metOf, { step: 'met', pieceId: talk.id,
        files, system: `${buildSystem(REVIEWER).text}\n\n${MET}`,
        task: `--- the ruling ---\n${talk.answer}\n--- what a visitor can `
          + `see changed ---\n${since.text}\nThis is part ${i + 1} of `
          + `${count} of what changed.${part}\nDoes what you are shown meet `
          + 'the ruling?' }));
    if (!got.met) break;
    seen ||= got.seen;
  }
  if (got.silent) return { ...got, talk: talk.id };
  // parts that all lack the thing ruled on prove nothing about it
  return got.met && !seen ? { met: false,
    words: 'no part shows what the ruling speaks of' } : got;
}

/** More than can be read is never passed: the Account Manager is told. */
function unread({ file, jobNumber }, files) {
  const words = `the changed text is too long to be read: ${files.join(', ')}`;
  fileHeld(file, { order: jobNumber, matter: `page-review:${jobNumber}:text`,
    seat: MAKER, why: `the page is held: ${words}` });
  return { met: false, words };
}

export function metOf(text) {
  const read = readSaid(text, { key: 'met', keys: ['seen'] });
  return { met: read.kind === 'passed', words: read.words?.trim() ?? '',
    seen: read.value?.seen === true };
}

/** A page ruled on and not confirmed by both: the missing yes is asked in
 * its time and its held row filed. Why it still holds the order, else
 * null: nothing is sent back and nothing goes on meanwhile. */
export async function pageUnended({ file, jobNumber }, ask) {
  const order = readOrder(file);
  const { talks, save } = talksOn(file);
  const ids = new Set(pageTalks(order)
    .filter((t) => wasRuled(t) && !goesOn(t) && !waits(t))
    .map((t) => t.id));
  if (!ids.size) return null;
  const said = saying(ask);
  try {
    await unfinished({ talks, file, order: jobNumber, matter: 'the page',
      of: (t) => ids.has(t.id), nextRun: true,
      save,
      lift: liftSeat((s, task) => said(s, 'rule', task)),
      rule: (t) => said(t.ruler, 'rule', JSON.stringify(t.turns)),
      have: (who, t) => said(who, 'have', `--- the ruling ---\n${
        t.answer}`) });
  } catch (e) {
    if (e.name !== 'TalkHeld') throw e;
    return e.message;
  }
  return null;
}

const saying = (ask) => async (role, move, task) => (await ask(role, {
  step: move, system: talkSystem(role, move), task, files: [] })).text;

/** What a "stands" still refuses of the page as it is now; closes, from
 * the stored review, what a page that passed has answered. */
export async function pageRefusal(ctx) {
  const { file, jobNumber } = ctx;
  const order = readOrder(file);
  const held = (t) => t.channel === 'page-review'
    && (t.lifted === false || t.back === true);
  if (!buildRecordOf(order) || !pageTalks(order).some(held)) return undefined;
  const mark = await buildMark(ctx, order);
  const { stamp } = buildRecordOf(order);
  const last = list(order.pageReviews).findLast((r) => r.record === stamp);
  // named by its record, never its mark: a mark in the talk is a refused one
  const piece = { by: stamp, passed: last?.outcome === 'pass' && !owed(order),
    refused: (t) => t.turns.some((x) => x.text.includes(mark)) };
  const { talks, save } = talksOn(file);
  if (keepRefusal(talks, held, piece, file, jobNumber)) save();
  return refusedAgain(talks, held, piece, file, jobNumber);
}

/** Moves the page's talk by the review `seen` of one build; returns the
 * ruling when the talk went up. `ask(role, q)`: one metered seat call. */
export async function pageTalk(ctx, seen, ask) {
  const { file, jobNumber } = ctx;
  // before the talk is moved: a page that passed is no turn of the
  // refusal it answers
  if (seen.outcome === 'pass') await pageRefusal(ctx);
  const order = readOrder(file);
  const { talks, save } = talksOn(file);
  const at = talks.findIndex((t) => t.channel === 'page-review'
    && unsettled(t));
  // a page that passes takes away what an earlier build was held for
  const passed = () => rowGone(file, `page-review:${jobNumber}:`);
  if (at < 0 && seen.outcome === 'pass') return passed();
  // the built files, so the same files built again are no new build
  const stamp = await buildMark(ctx, order);
  // that build waits for its repair: no second talk on it
  const before = at < 0 ? ruledBuild(order, stamp) : undefined;
  if (before) return before.turns.find((x) => x.kind === 'ruling')?.text;
  const id = at >= 0 ? talks[at].id
    : `page-review:${jobNumber}:${pageTalks(order).length + 1}`;
  const said = saying(ask);
  const talk = await settle(talks, {
    id, channel: 'page-review', opener: REVIEWER, answerer: MAKER,
    material: () => folderWork(`${stamp} ${seen.words}`, path.resolve(
      path.dirname(file), buildRecordOf(order).rec.buildDir)),
    // which build it was is a fact of the code; the words are the reviewer's
    about: list(seen.returns).join(' | ') || seen.words, fact: stamp,
    read: () => ({ settled: seen.outcome === 'pass', words: seen.words }),
    again: (_open, t) => (t.turns.some((x) => x.text.includes(stamp)) ? null
      : { event: `New ${stamp}.` }),
    lift: liftSeat((s, task) => said(s, 'rule', task)),
    // on a ruled page only a changed build the reviewer says meets it
    act: async () => (seen.met ? { event: `New ${stamp}.` } : null),
    rule: (t) => said(t.ruler, 'rule', JSON.stringify(t.turns)),
    have: (who, t) => said(who, 'have', `--- the ruling ---\n${t.answer}`),
    save,
    // with no repair left, pageHeld files the row
    nextRun: true,
  });
  const stands = !keptRefused(talk) && (talk.stands !== false
    || talk.acted);
  if (talk.state === 'confirmed' && stands) passed();
  return talk.turns.find((x) => x.kind === 'ruling')?.text;
}
