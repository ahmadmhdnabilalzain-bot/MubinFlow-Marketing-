// The page-review channel (org/talk-channels.json): a page the reviewer
// refused is a talk with the maker of the site. The maker answers with
// the next build; the reviewer's own verdict on that build confirms or
// asks again. No build, no answer: the talk stays open.
import { buildRecordOf } from './build-folder.mjs';
import path from 'node:path';
import { folderWork } from './ruling-case.mjs';
import { readOrderFile as readOrder, writeOrderFile as writeOrder }
  from './hand-edit.mjs';
import { fileHeld, rowGone } from './held-file.mjs';
import { settle, talkProblems, unsettled } from './talks.mjs';
import { talkSystem } from './talk-system.mjs';
import { wasRuled } from './talk-ruled.mjs';
import { goesOn } from './talk-state.mjs';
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

/** The mark of one built folder in a talk: its content, hashed the one
 * way the build review hashes it (build-hash.ts). */
async function buildMark(order, file) {
  const { buildHash } = await import(new URL(
    '../../packages/host-prod/src/build-hash.ts', import.meta.url).href);
  const { rec } = buildRecordOf(order);
  const dir = path.resolve(path.dirname(file), rec.buildDir);
  return `[build sha256:${buildHash(dir)}]`;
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
export async function pageUnchanged({ file, jobNumber }) {
  const order = readOrder(file);
  const against = ruledAgainst(order);
  if (!against.size || !against.has(await buildMark(order, file))) return null;
  const talk = pageTalks(order).findLast((t) => t.stands === false);
  const why = `the pages have not changed since ${talk.ruler} ruled they `
    + 'do not stand';
  fileHeld(file, { order: jobNumber, matter: talk.id, seat: MAKER,
    why: `the page is held: ${why}` });
  return why;
}

/** A page ruled on and not confirmed by both: the missing yes is asked in
 * its time and its held row filed. Why it still holds the order, else
 * null: nothing is sent back and nothing goes on meanwhile. */
export async function pageUnended({ file, jobNumber }, ask) {
  const order = readOrder(file);
  const talks = list(order.talks);
  const ids = new Set(pageTalks(order)
    .filter((t) => wasRuled(t) && !goesOn(t)).map((t) => t.id));
  if (!ids.size) return null;
  const said = saying(ask);
  try {
    await unfinished({ talks, file, order: jobNumber, matter: 'the page',
      of: (t) => ids.has(t.id),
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
export async function pageTalk({ file, jobNumber }, seen, ask) {
  const order = readOrder(file);
  const talks = list(order.talks);
  const at = talks.findIndex((t) => t.channel === 'page-review'
    && unsettled(t));
  // a page that passes takes away what an earlier build was held for
  const passed = () => rowGone(file, `page-review:${jobNumber}:`);
  if (at < 0 && seen.outcome === 'pass') return passed();
  // the built files, so the same files built again are no new build
  const stamp = await buildMark(order, file);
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
    rule: (t) => said(t.ruler, 'rule', JSON.stringify(t.turns)),
    have: (who, t) => said(who, 'have', `--- the ruling ---\n${t.answer}`),
    save: () => writeOrder(file, { ...readOrder(file), talks }),
  });
  const stands = talk.stands !== false || talk.acted;
  if (talk.state === 'confirmed' && stands) passed();
  return talk.turns.find((x) => x.kind === 'ruling')?.text;
}
