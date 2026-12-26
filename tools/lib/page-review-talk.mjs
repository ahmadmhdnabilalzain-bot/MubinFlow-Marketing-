import fs from 'node:fs';
// The page-review channel (org/talk-channels.json): a page the reviewer
// refused is a talk with the maker of the site. The maker answers with
// the next build; the reviewer's own verdict on that build confirms or
// asks again. No build, no answer: the talk stays open.
import { buildRecordOf } from './build-folder.mjs';
import path from 'node:path';
import { folderWork } from './ruling-case.mjs';
import { seenDiff, seenOf } from './page-seen.mjs';
import { buildSystem } from '../media-review.mjs';
import { readOrderFile as readOrder, writeOrderFile as writeOrder }
  from './hand-edit.mjs';
import { fileHeld, rowGone } from './held-file.mjs';
import { settle, talkProblems, unsettled } from './talks.mjs';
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

/** No repair is left: the Account Manager is told of a page ruled not to
 * stand. */
export function pageHeld(file, jobNumber) {
  for (const t of pageTalks(readOrder(file))) {
    if (t.stands !== false || t.acted) continue;
    fileHeld(file, { order: jobNumber, matter: t.id, seat: MAKER,
      why: `the page is held: ${t.ruler} ruled it does not stand` });
  }
}

const BUILDS = /\[build [^\]]+\]/g;

const folderOf = (file, buildDir) =>
  path.resolve(path.dirname(file), buildDir);

/** No honest answer to what a visitor sees of a build. */
export class CannotSay extends Error {}

/** What a visitor sees of one built folder, looked at once a step. */
async function looked({ looks = new Map(), deps }, dir) {
  if (!looks.has(dir)) looks.set(dir, (deps?.seen ?? seenOf)(dir));
  const seen = await looks.get(dir);
  if (seen.cannot) throw new CannotSay(seen.cannot);
  return seen;
}

const newest = (order, file) =>
  folderOf(file, buildRecordOf(order).rec.buildDir);

const marked = (seen) => `[build sha256:${seen.mark}+${seen.files}]`;
const lookOf = (mark) => mark.split('+')[0];

const talked = (order) => pageTalks(order).flatMap((t) => t.turns)
  .flatMap((x) => x.text.match(BUILDS) ?? []);

/** The mark of the newest build in a talk: what shows of it and the print
 * of its files. Files that differ from an earlier build of the talk with
 * nothing seen to differ are neither a new build nor the same one. */
export async function buildMark(ctx, order) {
  const mark = marked(await looked(ctx, newest(order, ctx.file)));
  if (talked(order).some((x) => x !== mark && lookOf(x) === lookOf(mark))) {
    throw new CannotSay('the files differ from an earlier build, and nothing '
      + 'that shows does');
  }
  return mark;
}

/** Held, and the Account Manager told, where a build cannot be read. */
export function pageCannot({ file, jobNumber }, why) {
  const said = `cannot say what a visitor sees of the build: ${why}`;
  fileHeld(file, { order: jobNumber, matter: `page-review:${jobNumber}:seen`,
    seat: MAKER, why: `the page is held: ${said}` });
  return { ok: false, code: 'failed', told: true,
    message: `page review: held: ${said}` };
}

/** The builds judged before a ruling that says "does not stand". */
const ruledAgainst = (order) => new Set(pageTalks(order)
  .filter((t) => t.stands === false)
  .flatMap((t) => t.turns.slice(0, t.turns.findLastIndex(
    (x) => x.kind === 'ruling')))
  .flatMap((x) => x.text.match(BUILDS) ?? []));

/** A new build record with files already ruled against: its row, which
 * tells the Account Manager, and why it is held; else null. No later
 * change in between makes these files new. */
export async function pageUnchanged(ctx) {
  const { file, jobNumber } = ctx;
  const order = readOrder(file);
  const against = ruledAgainst(order);
  if (!against.size || !against.has(await buildMark(ctx, order))) return null;
  const talk = pageTalks(order).findLast((t) => t.stands === false);
  const why = `the pages have not changed since ${talk.ruler} ruled they `
    + 'do not stand';
  fileHeld(file, { order: jobNumber, matter: talk.id, seat: MAKER,
    why: `the page is held: ${why}` });
  return why;
}

/** A ruling that says "does not stand" and is not yet met. */
const owed = (order) => pageTalks(order).findLast((t) => wasRuled(t)
  && t.stands === false && !t.acted);
export const pageOwed = (order) => owed(order) !== undefined;

/** A ruling a failed run left unmade is made before anything is judged,
 * so no passing verdict is filed on pages it is about to refuse. */
export async function pageRuleFirst({ file }, ask) {
  const talks = list(readOrder(file).talks);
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
    save: () => writeOrder(file, { ...readOrder(file), talks }) });
}

const MET = 'Answer with JSON only: {"met": true or false, "words": "why, '
  + 'in your own words"}.';

/** The newest build ruled against that is still on disk, as seen. */
async function ruledBuild(ctx, order) {
  const against = ruledAgainst(order);
  const dirs = list(order.records)
    .filter((r) => r.artifact === 'website-build' && r.buildDir)
    .map((r) => folderOf(ctx.file, r.buildDir)).reverse();
  for (const dir of dirs) {
    const seen = await looked(ctx, dir).catch((e) => {
      if (e instanceof CannotSay) return null;
      throw e;
    });
    if (seen && against.has(marked(seen))) return seen;
  }
  return null;
}

/** What changed since that build, in words and in pictures. */
async function sinceRuled(ctx, order) {
  const now = await looked(ctx, newest(order, ctx.file));
  const was = await ruledBuild(ctx, order);
  const diff = was ? seenDiff(was, now) : null;
  const names = diff ? ['changed', 'added', 'removed']
    .map((k) => `${k}: ${diff[k].join(', ') || 'none'}`).join('\n')
    : 'the ruled build is no longer on disk';
  const views = diff ? [...diff.changed, ...diff.added]
    .map((k) => k.split(' ')[0]) : Object.keys(now.views);
  const picture = (name, shot) => ({ name, bytes: fs.readFileSync(shot) });
  // what a pointer or an opening brings up now and did not before
  const states = (k) => (now.views[k]?.states ?? []).filter((x) => !(was
    ?.views[k]?.states ?? []).some((y) => y.hash === x.hash)).slice(0, 2)
    .map((x) => picture(`now ${k} ${x.name}.png`, x.shot));
  const files = views.slice(0, 6).flatMap((k) => [...[['before', was],
    ['now', now]].filter(([, at]) => at?.views[k]).map(([when, at]) =>
    picture(`${when} ${k}.png`, at.views[k].shot)), ...states(k)]);
  const unshown = now.unshown?.length
    ? `\nNot in the pictures: ${now.unshown.join('; ')}.` : '';
  return { files, text: `${names}${unshown}` };
}

/** Whether the newest build meets the ruling still owed, in the
 * reviewer's own words; null where none is owed. */
export async function pageMet(ctx, ask) {
  const order = readOrder(ctx.file);
  const talk = owed(order);
  if (!talk) return null;
  const since = await sinceRuled(ctx, order);
  const reply = await ask(REVIEWER, { step: 'met', files: since.files,
    system: `${buildSystem(REVIEWER).text}\n\n${MET}`,
    task: `--- the ruling ---\n${talk.answer}\n--- what a visitor can see `
      + `changed ---\n${since.text}\nDoes the page as it now is meet the `
      + 'ruling?' });
  return metOf(reply.text);
}

function metOf(text) {
  let o;
  try { o = JSON.parse(/\{[\s\S]*\}/.exec(text)[0]); } catch { o = {}; }
  const words = typeof o.words === 'string' ? o.words.trim() : '';
  return { met: o.met === true && words !== '', words };
}

/** A page ruled on and not confirmed by both: the missing yes is asked in
 * its time and its held row filed. Why it still holds the order, else
 * null: nothing is sent back and nothing goes on meanwhile. */
export async function pageUnended({ file, jobNumber }, ask) {
  const order = readOrder(file);
  const talks = list(order.talks);
  const ids = new Set(pageTalks(order)
    .filter((t) => wasRuled(t) && !goesOn(t) && !waits(t))
    .map((t) => t.id));
  if (!ids.size) return null;
  const said = saying(ask);
  try {
    await unfinished({ talks, file, order: jobNumber, matter: 'the page',
      of: (t) => ids.has(t.id), nextRun: true,
      save: () => writeOrder(file, { ...readOrder(file), talks }),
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

/** Moves the page's talk by the review `seen` of one build; returns the
 * ruling when the talk went up. `ask(role, q)`: one metered seat call. */
export async function pageTalk(ctx, seen, ask) {
  const { file, jobNumber } = ctx;
  const order = readOrder(file);
  const talks = list(order.talks);
  const at = talks.findIndex((t) => t.channel === 'page-review'
    && unsettled(t));
  // a page that passes takes away what an earlier build was held for
  const passed = () => rowGone(file, `page-review:${jobNumber}:`);
  if (at < 0 && seen.outcome === 'pass') return passed();
  // the built files, so the same files built again are no new build
  const stamp = await buildMark(ctx, order);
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
    // on a ruled page only a changed build the reviewer says meets it
    act: async () => (seen.met ? { event: `New ${stamp}.` } : null),
    rule: (t) => said(t.ruler, 'rule', JSON.stringify(t.turns)),
    have: (who, t) => said(who, 'have', `--- the ruling ---\n${t.answer}`),
    save: () => writeOrder(file, { ...readOrder(file), talks }),
    // with no repair left, pageHeld files the row
    nextRun: true,
  });
  const stands = talk.stands !== false || talk.acted;
  if (talk.state === 'confirmed' && stands) passed();
  return talk.turns.find((x) => x.kind === 'ruling')?.text;
}
