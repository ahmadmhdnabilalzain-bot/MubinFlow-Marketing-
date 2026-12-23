// `owner-answer <order.json> <answers.json> --by <owner>` (LEDGER 4xe):
// on an order with judgeBy "owner", the owner's pick, reject or change
// of each concept preview comes back here. A pick passes the concept; a
// reject or a change holds it with the owner's reasons, which the next
// concept-preview loop is handed as a judge's reasons would be.
import fs from 'node:fs';
import { applyOwnerAnswers, ownerAnswerProblems, ownerJudges } from
  './judge-by.mjs';
import { logEvent, openMakeHost, refuse, json } from './make-util.mjs';
import { keptFrom } from './build-match.mjs';
import { PREVIEW, previewOf } from './preview-flow.mjs';
import { refiled } from './hand-edit.mjs';

/** `owner-answer <order.json> <answers.json> --by <owner>`. */
export async function ownerAnswerCommand(file, opts, deps) {
  const order = deps.read(file);
  const got = previewOf(order);
  const bad = [];
  if (!ownerJudges(order)) bad.push('owner-answer: this order is not '
    + 'judged by its owner');
  if (!got) bad.push('owner-answer: the order holds no concept preview');
  if (!opts.by || !String(opts.by).trim()) bad.push('owner-answer needs '
    + '--by <owner>');
  const src = opts.answers;
  let answers = [];
  try { answers = JSON.parse(fs.readFileSync(src, 'utf8')).answers; }
  catch { bad.push('owner-answer needs an answers file: { "answers": '
    + '[{ "concept", "decision", "reasons" }] }'); }
  if (got && bad.length === 0) bad.push(...ownerAnswerProblems(got.doc,
    answers));
  if (bad.length > 0) return refuse(bad);
  const doc = applyOwnerAnswers(got.doc, answers);
  const w = await openMakeHost(file, order);
  try {
    await logEvent(w, { kind: 'client', id: String(opts.by).trim() },
      'order-file', undefined, 'owner-answer', `${opts.by} answered `
      + `${answers.length} concept preview(s): ${answers.map((a) =>
        `${a.concept} ${a.decision}`).join(', ')}`);
    fs.writeFileSync(got.file, json(doc));
    refiled(file, order, got.file);
    if (doc.body.previews.some((p) => p.outcome === 'passed')) {
      order.signed = [...new Set([...order.signed, PREVIEW])];
    }
    // the go keeps the preview the build is judged against (4qh)
    const picked = answers.filter((a) => a.decision === 'pick')
      .map((a) => a.concept);
    if (picked.length > 0) order.keptPreviews = keptFrom(doc, picked);
    deps.write(file, order);
  } finally { await w.close(); }
  console.log(`OWNER-ANSWER ${file}: ${answers.map((a) =>
    `${a.concept} ${a.decision}`).join(', ')}`);
}
