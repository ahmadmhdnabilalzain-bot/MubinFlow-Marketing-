// The model call of an approval seat (LEDGER 4rd): one metered call of
// claudeAsk for the seat, at the model org/runtime.json names for it,
// refused when another model answered. The answer is plain JSON.
import fs from 'node:fs';
import path from 'node:path';
import { claudeAsk } from './claude-ask.mjs';
import { orderAsk } from './order-context.mjs';
import { assertSees, isVisual } from './seat-eyes.mjs';

// what these calls make or judge, for the guides (4zn)
const ACTIONS = ['judge:strategy'];

const REVIEW = 'Reply with JSON only: {"verdict":"approve"|"return"|'
  + '"doubt"|"consult","reasons":["..."],"consult":{"seat":"<id>",'
  + '"question":"..."}}. "consult" is only for verdict consult.';
const CONSULT = 'Reply with JSON only: {"stance":"approve"|"return",'
  + '"reasons":["..."]}.';

export function seatModelOf(root, seat) {
  const rt = JSON.parse(fs.readFileSync(path.join(root, 'org',
    'runtime.json'), 'utf8'));
  const m = rt.models?.[seat];
  if (!m) throw new Error(`org/runtime.json has no model for ${seat}`);
  return m;
}

/** The task text of one call. */
export function taskOf(i, doc) {
  const seen = (i.positions ?? []).map((p) => `${p.seat} ${p.kind}: `
    + `${(p.reasons ?? []).join('; ')}`).join('\n');
  const head = i.kind === 'consult'
    ? `${i.asker} asks you as ${i.seat}: ${i.question}`
    : `You are ${i.seat}. Review ${i.artifact} and decide.`;
  const ways = i.kind === 'review' && i.canConsult === false
    ? ' You may not consult again.' : '';
  return `${head}${ways}\n\nDocument:\n${doc}\n\nEarlier positions:\n`
    + `${seen || 'none'}\n\n${i.kind === 'consult' ? CONSULT : REVIEW}`;
}

export function parseAnswer(text) {
  const m = /\{[\s\S]*\}/.exec(text);
  if (!m) throw new Error('approval seat: no JSON in the answer');
  return JSON.parse(m[0]);
}

/** An `ask` for `approve()`: `docOf(artifact)` gives the text shown.
 * `order` (an order file) puts the shared order context first (4px). */
export function seatAsk({ root, docOf, call = claudeAsk, order, look }) {
  const ask = orderAsk(call, order);
  return async (i) => {
    const model = seatModelOf(root, i.seat);
    // a seat of a visual artifact sees its pixels (fix-seat-sees): the
    // pictures ride in the message, after the cached system text
    const files = isVisual(i.artifact) ? await look?.(i.artifact, i) : [];
    if (isVisual(i.artifact)) assertSees(files, `${i.seat} on ${i.artifact}`);
    const r = await ask({ actions: ACTIONS,
      model, system: `You are the ${i.seat} of a `
      + 'UAE marketing agency.', task: taskOf(i, docOf(i.artifact)),
    ...(files.length ? { files } : {}) });
    if (!r.model.startsWith(model.replace(/\[.*$/, ''))) {
      throw new Error(`the ${i.seat} seat is ${model}; answered by `
        + r.model);
    }
    return { ...parseAnswer(r.text), costUsd: r.costUsd };
  };
}
