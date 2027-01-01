// The site-legal channel (org/talk-channels.json): the Arabic editor
// proposes an edit of a filed legal sentence and the writer of the copy
// that carries it reads each one: settled, or what is still wrong.
import { createHash } from 'node:crypto';
import { managerOf, readerOf, sayAs, talksOf } from './site-talk.mjs';
import { askerCheck, asTry, checked } from './talk-seat.mjs';
import { replaced } from './talk-state.mjs';
import { bare, holding } from './same-words.mjs';
import { renewPlace } from './sent-back.mjs';
import { onNewWork, Refused } from './talk-ruling.mjs';
import { settle, talkProblems } from './talks.mjs';
import { holds } from './talk-content.mjs';

const OPENER = 'copywriter';
const ANSWERER = 'arabic-editor';
const hash = (s) => createHash('sha256').update(s).digest('hex')
  .slice(0, 16);

const ASK = 'You asked the Arabic editor for edits to a UAE business\'s '
  + 'filed Arabic legal text; they will be proposed to the client. For '
  + 'each, compare the filed sentence with the proposed one and say '
  + 'whether it does what was asked and means what it should.';
const AGAIN = 'The writer is not content with your edit of a filed Arabic '
  + 'legal sentence. Change only what the rule allows: ';
const CHECK = 'The manager ruled on an edit of a filed Arabic legal '
  + 'sentence you asked for. Say whether the new sentence does what was '
  + `ruled. Answer one JSON object {"settled":true|false,"words"}. ${
    holds('approval', 'change')}`;
const ALLOWED = {
  language: 'verb and pronoun endings, to address the plural.',
  'not-live': 'take out the words for what is not offered; add none but '
    + '"and" or "or".',
};

/** The corrected sentence, held to the same check as the first one. */
async function redone(ctx, f, c, { words, turn }, check) {
  const system = `${AGAIN}${ALLOWED[c.why]} Answer one JSON object {"to"}.`;
  const said = await sayAs(ctx, f, { role: ANSWERER, step: 'talk-legal',
    system, task: `Filed: ${c.from}\nProposed: ${c.to}\nStill: ${words}\n`
      + `Turn ${turn}` },
  ['to']);
  const to = said.to.trim();
  if (!check(c, to)) {
    throw new Refused(`legal edit: "${to}" breaks the rule of the proposal`);
  }
  return to;
}

/** The writer who asked takes the ruled sentence, or it is no new work. */
function taken(ctx, f, t, to) {
  return askerCheck(t, async (task) => {
    const said = await sayAs(ctx, f, { role: OPENER,
      step: 'talk-legal-check', system: CHECK, task }, ['words']);
    return JSON.stringify(said);
  }, { to });
}

/** The writer's noes so far. It names a ruled asking, so a run that
 * stopped before the writer answered is handed the kept sentence again. */
const noes = (turns, asker) => turns
  .filter((x) => x.by === asker && x.kind === 'again').length;

/** A ruled edit: the editor's new sentence, taken by the writer. The
 * same one, or a refused one, is no new work. */
function onRuling(ctx, f, c, id, check) {
  let made;
  const now = () => made
    ?? lastAnswer(talksOf(ctx).find((t) => t.id === id));
  const act = checked(onNewWork(now, async (order, t) => {
    const to = await redone(ctx, f, { ...c, to: now() },
      { words: order, turn: noes(t.turns, t.asker) }, check);
    // the refused words respaced by their maker are no new work
    if (bare(to) === bare(now())) return undefined;
    made = to;
    return to;
  }), async (t, to) => {
    const had = t.turns.length;
    // only new work gets here: filed as unread before anyone is asked
    t.unread = true;
    const yes = await taken(ctx, f, t, to);
    if (yes || !t.turns.slice(had).some((x) => x.silent)) delete t.unread;
    if (!yes) made = undefined;
    return yes;
  }, asTry);
  // read even where the run that made it used the last try
  return Object.assign(act, { unread: (t) => t.unread === true });
}

/** `c`, or, where it says a held wording again, that wording itself. */
function asRefused(talks, c) {
  const page = `website-copy:legal:${c.page}:`;
  const held = talks.find((t) => t.id.startsWith(page) && holding([t])
    && bare(lastAnswer(t)) === bare(c.to));
  return held ? { ...c, to: lastAnswer(held) } : c;
}

/** `base`'s talk to run: a replaced one is never taken up again, so words
 * handed in again are judged by a newer talk. */
function latest(talks, base) {
  const own = talks.filter((t) => t.id === base || t.id.startsWith(`${base}#`));
  const last = own.at(-1);
  if (!last) return base;
  return replaced(last) ? `${base}#${own.length + 1}` : last.id;
}

/** Each Arabic change as the writer confirmed it. `check(change, to)`
 * is the rule the sentence is held to. */
export async function confirmEdits(ctx, f, changes, check) {
  const talks = talksOf(ctx);
  const rows = changes.map((x) => asRefused(talks, x)).map((c) => ({ c,
    id: c.language === 'ar' ? latest(talks,
      `website-copy:legal:${c.page}:${hash(`${c.from}|${c.to}`)}`) : null }));
  const ids = new Set(rows.map((r) => r.id).filter(Boolean));
  // the whole of each talk's settings: one taken up again may wait for
  // the ruling or for what the ruling asks
  const moves = (c, id) => ({ save: ctx.save, ...managerOf(ctx, f),
    act: onRuling(ctx, f, c, id, check),
    again: (words, now) => redone(ctx, f, { ...c, to: lastAnswer(now) },
      { words, turn: now.turns.length }, check) });
  // every talk is opened first, so one call reads them all
  const waiting = new Set();
  for (const { c, id } of rows) {
    if (!id) continue;
    const t = await settle(talks, { id, channel: 'site-legal',
      opener: OPENER, answerer: ANSWERER, event: 'answerer',
      about: `Proposed edit of the ${c.page} legal text. Filed: ${c.from}`,
      answer: c.to, material: () => c.to, read: async () => null,
      ...moves(c, id) });
    if (t.state !== 'confirmed') waiting.add(t.id);
  }
  const ask = readerOf(ctx, f, { system: ASK, step: 'talk-legal-read' },
    () => talks.filter((t) => waiting.has(t.id) && t.state === 'answered'));
  const out = [];
  for (const { c, id } of rows) {
    if (!id) {
      out.push(c);
      continue;
    }
    const t = await settle(talks, { id, read: ask, material: () => c.to,
      ...moves(c, id) });
    const open = talkProblems([t]);
    // one row a page: an older wording's held talk gives way to this one
    const page = id.replace(/[^:]*$/, '');
    if (open.length && renewPlace(talks, (x) => !ids.has(x.id)
      && x.id.startsWith(page), id, ctx.file, ctx.order)) await ctx.save?.();
    if (open.length) throw new Refused(`legal edit: ${open.join('; ')}`);
    out.push({ ...c, to: lastAnswer(t) });
  }
  // every edit of a page passed: returned ones are replaced by them
  let closed = false;
  for (const id of ids) {
    const page = id.replace(/[^:]*$/, '');
    closed = renewPlace(talks, (t) => !ids.has(t.id)
      && t.id.startsWith(page), id, ctx.file, ctx.order, true) || closed;
  }
  if (closed) await ctx.save?.();
  return out;
}

const lastAnswer = (t) => t.turns.findLast((x) => x.kind === 'answer').text;
