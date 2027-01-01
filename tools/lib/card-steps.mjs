// The card path's steps over one order file (LEDGER 4yg, 4yh, 4lc), run
// by the website order port: the cards, their pictures, then the picked
// card written out. Each step asks the spend rule and its own turn,
// journals every answer, and files its record. `deps`: { ask, image,
// expand, models, readerModel, live, jobsRoot, brandDir, screensDir }.
import { keptJson } from './needed-file.mjs';
import { cardTalksKept } from './card-talks-kept.mjs';
import path from 'node:path';
import { journaled } from './call-journal.mjs';
import { runCards } from './cards-run.mjs';
import { MEND } from './card-meaning.mjs';
import { jsonOf, madeJson } from './gen-loop-record.mjs';
import { carryTalks, fileCardRows, heldAsFiled, heldForRules,
  reworkAgain,
  talkReply, talkWaits }
  from './card-talk-step.mjs';
import { isRuleSystem } from './rule-reader.mjs';
import { parseCards } from './concept-cards.mjs';
import { parseScores, rankSystem, samePairs } from './concept-select.mjs';
import { FRESH_SYSTEM, freshAnswers } from './fresh-eyes.mjs';
import { afreshAsk, askedAfresh } from './card-held.mjs';
import { briefSource, cardSay } from './card-say.mjs';
import { cardPicturesStep } from './card-pictures.mjs';
import { cardExpandStep } from './card-expand-step.mjs';
import { cardConceptPicturesStep } from './card-concept-pictures.mjs';
import { docsDir, fileDoc, fileStep, readOrder } from './card-record.mjs';
import { onCardPath } from './card-path.mjs';
import { papersUnread } from './needed-file.mjs';
import { allowance } from './website-steps.mjs';
import { stateOf } from './website-state.mjs';

const fail = (code, message) => ({ ok: false, code, message });
const STEPS = { 'concept-cards': cardsStep, 'card-preview':
  cardPicturesStep, 'website-concept': cardExpandStep,
  'website-concept-pictures': cardConceptPicturesStep };
// filled by code from what is on file: no model is asked
const UNPAID = ['website-concept-pictures'];

/** True when the port runs `step` of this order through here. */
export const isCardStep = (order, step) => onCardPath(order)
  && step in STEPS;

/** True when the step can read the answer to `q`. */
function readable(q, text) {
  try {
    const talk = talkReply(q, text);
    if (talk !== undefined) return talk;
    if (isRuleSystem(q.system)) {
      const got = jsonOf(text, 'the rule read');
      return Boolean(got.findings ?? got.drafts);
    }
    if (MEND.test(q.task)) return Boolean(madeJson(text, 'the card').card);
    if (q.system === FRESH_SYSTEM) return Boolean(freshAnswers(text));
    if (q.system === rankSystem) {
      const n = Object.keys(parseScores(text)).length;
      return n > 0 && Boolean(samePairs(text, n));
    }
    return Boolean(parseCards(text));
  } catch { return false; }
}

/** `ask`, with an unreadable answer marked so the journal drops it and
 * the next run asks again. */
const keptOnly = (ask) => async (q) => {
  const r = await ask(q);
  return readable(q, r.text) ? r : { ...r, ok: false };
};

/** The set's record on file, if a run has filed one. */
function filed(file) {
  const f = path.join(docsDir(file), 'concept-cards.json');
  return keptJson(f, 'kept card set', { dir: path.dirname(file) });
}

/** The writers, the gates, the reader and the ranking. A short set is
 * held and shown to nobody. */
async function cardsStep({ file, deps, jobNumber }) {
  const order = readOrder(file);
  const dir = path.join(docsDir(file), 'journal', 'cards');
  const before = filed(file);
  const waits = heldAsFiled(file, before, jobNumber);
  if (waits) return fail('failed', waits);
  const asked = reworkAgain(askedAfresh(before), before, file, jobNumber);
  const talks = cardTalksKept(file, before?.talks);
  const d = { models: deps.models, job: jobNumber, jobsRoot: deps.jobsRoot,
    filed: talks.filed, saveTalks: talks.save,
    ask: afreshAsk(keptOnly(deps.ask), (call) => journaled(dir, 'cards',
      call), deps.models, asked) };
  const rec = await carryTalks(heldForRules(await runCards(order, d)),
    before, file, d);
  const body = { mode: deps.live ? 'paid' : 'rehearsal', ...rec, asked,
    ...(talkWaits(rec) ? { rowFiled: true } : {}),
    at: new Date().toISOString() };
  const doc = fileDoc(file, 'concept-cards', body);
  talks.done();
  await fileCardRows(file, rec, d);
  if (rec.status !== 'ready') {
    return fail('failed', `concept-cards held: ${rec.reasons
      .join(' | ')}`);
  }
  const held = await cardSay({ file, deps, jobNumber }, 'concept-cards',
    'creative-director', body, briefSource(readOrder(file)));
  if (held) return fail('failed', held);
  fileStep(file, 'concept-cards', { role: 'creative-director',
    model: deps.models.cd, files: [doc], costUsd: rec.costUsd,
    talks: rec.talks });
  return { ok: true, doc: { artifact: 'concept-cards', body } };
}

/** Runs one card step when it is the order's turn and it may spend. */
export async function runCardStep(step, ctx) {
  const order = readOrder(ctx.file);
  if ((order.signed ?? []).includes(step)) {
    return { ok: true, note: `${step} already filed` };
  }
  // no seat is asked on papers that cannot all be read
  const unread = papersUnread(ctx.file, ctx.jobNumber);
  if (unread.length) return fail('not-connected', unread.join('; '));
  const may = allowance(order, step);
  if (!may.ok) return fail('not-connected', may.reason);
  const at = stateOf(order, ctx.file).step;
  if (at !== step) {
    return fail('failed', `${step} is out of turn: the order stands at ${at}`);
  }
  if (!ctx.deps?.ask && !UNPAID.includes(step)) {
    return fail('not-connected', `no maker for ${step}`);
  }
  return STEPS[step](ctx);
}
