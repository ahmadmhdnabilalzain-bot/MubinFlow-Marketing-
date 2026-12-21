// Who judges the pictures of an order (LEDGER 4xe). The default is the
// judge seat and the floor judge. An order that carries
// `"judgeBy": "owner"` is judged by its owner alone: no model seat is
// called, each concept ends `awaiting-owner` with its pictures and its
// hard-check results, and only an owner's answer moves it on.

/** True when the order's owner is its only judge. */
export const ownerJudges = (order) => order?.judgeBy === 'owner';

const DECISIONS = ['pick', 'reject', 'change'];

/** The reasons an owner's answer file cannot be applied; [] when it can.
 * A pick needs no reason; a reject or a change needs at least one. */
export function ownerAnswerProblems(doc, answers) {
  const rows = doc?.body?.previews ?? [];
  const out = [];
  for (const a of answers ?? []) {
    const row = rows.find((r) => r.concept === a.concept);
    if (!row) out.push(`owner answer: no concept ${a.concept}`);
    else if (row.outcome !== 'awaiting-owner') {
      out.push(`owner answer: ${a.concept} is not awaiting the owner`);
    }
    if (!DECISIONS.includes(a.decision)) {
      out.push(`owner answer: ${a.concept}: decision is pick, reject `
        + 'or change');
    } else if (a.decision !== 'pick'
      && !(Array.isArray(a.reasons) && a.reasons.some((x) => x?.trim()))) {
      out.push(`owner answer: ${a.concept}: a ${a.decision} needs reasons`);
    }
  }
  return out;
}

/** The previews after the owner's answers: a pick passes, a reject or a
 * change is held with the owner's reasons (they feed the next loop, as a
 * judge's reasons do). Concepts not answered stay awaiting-owner. */
export function applyOwnerAnswers(doc, answers) {
  const bad = ownerAnswerProblems(doc, answers);
  if (bad.length > 0) throw new Error(bad.join('; '));
  const by = new Map(answers.map((a) => [a.concept, a]));
  const previews = doc.body.previews.map((r) => {
    const a = by.get(r.concept);
    if (!a) return r;
    if (a.decision === 'pick') return { ...r, outcome: 'passed',
      reasons: [], ownerDecision: 'pick' };
    return { ...r, outcome: 'held', ownerDecision: a.decision,
      reasons: a.reasons.map((x) => x.trim()).filter(Boolean) };
  });
  return { ...doc, body: { ...doc.body, previews } };
}

/** The owner's reasons for a concept from the earlier preview: what the
 * next round is told to fix, like a judge's. */
export function ownerFixOf(doc, conceptId) {
  const row = (doc?.body?.previews ?? []).find((r) => r.concept
    === conceptId);
  return row && row.ownerDecision && row.ownerDecision !== 'pick'
    ? row.reasons : [];
}

/** The refusal of any model judgement on an order the owner judges. */
export const OWNER_ONLY = 'judgeBy owner (LEDGER 4xe): no model judges '
  + 'this order; the owner answers';

/** Throws when a model's judgement is asked for an owner-judged order. */
export function assertNoModelJudge(order, what) {
  if (ownerJudges(order)) throw new Error(`${what}: ${OWNER_ONLY}`);
}
