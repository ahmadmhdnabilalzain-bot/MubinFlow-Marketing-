// Write, second reading, adjust for one maker's prompt, on a road outside
// the generation loop (LEDGER 5bq, 4ty, 4tz). Both calls are handed the
// maker's guide pages whole; the second reading's words are the ones sent,
// and they are filed for the usage gateway (lib/prompt-record.mjs).
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './craft-handover.mjs';
import { orderContext } from './order-context.mjs';
import { orderInHand } from './sector-bar-door.mjs';
import { buildRecord, fileRecord, recordFaults, requiredGuides }
  from './prompt-record.mjs';

export const SYSTEM = 'You are the generation specialist of a UAE agency. '
  + 'You write the prompt one maker receives, following its guide pages.';

export const guidesText = (maker) => requiredGuides(maker).map((f) =>
  `## Guide ${f}\n${fs.readFileSync(path.join(ROOT, f), 'utf8')}`)
  .join('\n\n');

/** The writer's seat as one metered call, inside the caller's `withUsage`:
 * its usage line is the call a record names. A call that carries an order
 * file is told that order first (4px). */
export async function seatAsk({ system, task }, model) {
  const ask = model ?? (await import('./claude-ask.mjs')).claudeAsk;
  const order = orderInHand();
  const { models } = JSON.parse(fs.readFileSync(path.join(ROOT,
    'org/runtime.json'), 'utf8'));
  const r = await ask({ model: models['generation-specialist'], system,
    task: order ? `${orderContext(order)}\n\n${task}` : task });
  if (!r.callId) throw new Error("the writer's call left no usage line");
  return { text: r.text, costUsd: r.costUsd, callId: r.callId };
}

const SHAPE = 'Answer JSON only: {"prompt":"the prompt with every '
  + 'adjustment applied","followed":["a guide line quoted word for word"],'
  + '"adjustments":["each change and why"]}. "adjustments" is empty when '
  + 'the draft stands.';

const json = (text) => {
  const found = /\{[\s\S]*\}/.exec(String(text));
  if (!found) return null;
  try { return JSON.parse(found[0]); } catch (e) {
    if (e instanceof SyntaxError) return null;
    throw e;
  }
};

/** The second reading of a drafted prompt: { prompt, record, costUsd }
 * filed for payment, or { faults, costUsd }. `hold(prompt)`: the road's
 * own checks on the reviewed words. */
export async function secondReading({ ask, maker, prompt, writerCallId,
  brief = '', system = SYSTEM, hold = () => [] }) {
  const task = `${guidesText(maker)}\n\n${brief}\n\n## The draft\n${prompt}`
    + `\n\nRead the draft against the guides and the brief. ${SHAPE}`;
  const r = await ask({ system, task, review: true, draft: prompt, maker });
  const got = json(r.text);
  const costUsd = r.costUsd ?? 0;
  if (typeof got?.prompt !== 'string' || !got.prompt.trim()) {
    return { faults: ['the second reading gave no readable answer'],
      costUsd };
  }
  const record = buildRecord({ prompt: got.prompt, model: maker,
    writerCallId, reviewCallId: r.callId, followed: got.followed,
    adjustments: got.adjustments ?? [] });
  const faults = [...hold(got.prompt),
    ...recordFaults(record, got.prompt, maker)];
  if (faults.length) return { faults, costUsd };
  fileRecord(record);
  return { prompt: got.prompt, record, costUsd };
}

/** The whole step: the writer drafts from the pages and the brief, the
 * second reading adjusts. */
export async function writeForMaker({ ask, maker, brief, system = SYSTEM,
  hold }) {
  const task = `${guidesText(maker)}\n\n## The brief\n${brief}\n\nAnswer `
    + 'with the prompt alone, as plain text.';
  const draft = await ask({ system, task, maker });
  const got = await secondReading({ ask, maker, system, brief, hold,
    prompt: String(draft.text).trim(), writerCallId: draft.callId });
  return { ...got, costUsd: got.costUsd + (draft.costUsd ?? 0) };
}

/** An image seam for the card road, whose record card-preview-run files
 * beside the card (<out>/<card>/prompt-record.json): the record of these
 * words is filed for the gateway as the picture is asked for. */
export const onRecord = (out, image) => (a) => {
  const mark = crypto.createHash('sha256').update(a.prompt).digest('hex');
  for (const d of fs.readdirSync(out, { withFileTypes: true })) {
    const f = path.join(out, d.name, 'prompt-record.json');
    if (!d.isDirectory() || !fs.existsSync(f)) continue;
    const record = JSON.parse(fs.readFileSync(f, 'utf8'));
    if (record.promptSha === mark) fileRecord(record);
  }
  return image(a);
};

/** A test's or rehearsal's second reading (USD 0): the draft stands, or
 * `words` replace it, with real guide lines quoted. */
export function standInReading({ draft, maker }, words = draft) {
  const followed = fs.readFileSync(path.join(ROOT,
    requiredGuides(maker)[0]), 'utf8').split('\n')
    .map((l) => l.replace(/^[-*#\s]+/, '')).filter((l) => l.length > 40)
    .slice(0, 3);
  return { callId: 'stand-in-review', costUsd: 0,
    text: JSON.stringify({ prompt: words, followed, adjustments: [] }) };
}
