// The plan trace for pictures (W-PLAN-TRACE): a post's or a carousel's
// picture, the same pattern as a film's shots. Prompt to plan: the full
// prompt written from the art direction must hold what the plan asked
// for and add no person and no writing. Media to plan: a sheet of the
// plan's items against a written description of the made picture, a
// missing item returning the piece. Free: the describer is a door the
// host gives, never called here.
import { addedWords, coverage, PEOPLE, WRITING, wordsOf }
  from './plan-words.mjs';
// one picture is one item: a single shared word (the surface) is not the
// subject, so the bars are higher than a shot's
const MATCH = 0.6;
const PARTIAL = 0.35;
// the words of the plan the full prompt may drop: a quarter of them, so
// a short plan ("a gold ring on velvet") loses none and the product is
// never the word that goes
const DROP = 0.25;

const NEGATED = /\b(no|not|without|never)\b[^.,;:]*/gi;
const positive = (t) => String(t ?? '').replace(NEGATED, ' ');
const peopleIn = (t) => wordsOf(positive(t), { stop: false })
  .filter((w) => PEOPLE.has(w)).length;

/** The plan's words the prompt lost beyond what a paraphrase may drop;
 * [] when it keeps enough. */
function lostWords(plan, prompt) {
  const want = [...new Set(wordsOf(plan))];
  const have = new Set(wordsOf(prompt));
  const gone = want.filter((w) => !have.has(w));
  return gone.length > Math.floor(want.length * DROP) ? gone : [];
}

/** The reasons the full prompt of a picture departs from its plan; []
 * when it does not. A negated phrase ("no text") is a ban, not an ask. */
export function picturePromptFaults(w, prompt) {
  const plan = String(w.picture ?? '');
  const out = [];
  const lost = lostWords(plan, positive(prompt));
  if (lost.length) out.push('the picture prompt does not hold the '
    + `picture the plan asked for (it drops: ${lost.join(', ')})`);
  if (peopleIn(prompt) > peopleIn(plan) && !w.design?.people) out.push(
    'the picture prompt adds a person the plan did not ask for');
  const writing = addedWords(positive(plan), positive(prompt))
    .filter((x) => WRITING.has(x));
  if (writing.length) out.push('the picture prompt asks for words in the '
    + `picture the plan did not (${writing.join(', ')})`);
  return out;
}

/** The plan's items of a written picture: `[{ id, ask }]`. */
export const itemsOf = (w) => [{ id: 'picture', ask: w.picture },
  ...((w.slides ?? []).map((s, i) => ({ id: `slide ${i + 1}`,
    ask: s.picture ?? s.scene ?? '' })))].filter((x) => x.ask);

/** The sheet of a made picture against its plan: one row per item,
 * match / partial / missing by how much of the asked words the written
 * description of the picture holds. Returns { rows, missing, reasons }. */
export function pictureSheet(w, text) {
  const rows = itemsOf(w).map((it) => {
    const cov = coverage(it.ask, text);
    const status = cov >= MATCH ? 'match' : cov >= PARTIAL ? 'partial'
      : 'missing';
    return { item: it.id, plan: it.ask, coverage: +cov.toFixed(2), status,
      ...(status === 'missing' ? { reason: 'the description of the '
        + 'picture does not show what the plan asked for' } : {}) };
  });
  const missing = rows.filter((r) => r.status === 'missing');
  return { rows, missing, reasons: missing.map((r) => `picture: the plan's `
    + `${r.item} is missing from the picture: ${r.reason}`) };
}
