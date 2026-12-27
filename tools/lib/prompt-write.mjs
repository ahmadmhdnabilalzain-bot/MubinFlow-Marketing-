// Write, second reading, adjust for one maker's prompt, on a road outside
// the generation loop (LEDGER 5bq, 4ty, 4tz). Both calls are handed the
// maker's guide pages whole; the second reading's words are the ones sent,
// and they are filed for the usage gateway (lib/prompt-record.mjs).
import { objectOf } from './strict-answer.mjs';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './craft-handover.mjs';
import { orderContext } from './order-context.mjs';
import { orderInHand } from './sector-bar-door.mjs';
import { buildRecord, fileRecord, recordFaults, requiredGuides }
  from './prompt-record.mjs';
import { quoted, SYSTEM, writerSystem } from './maker-write.mjs';
import { askRecords, onlyQuotes } from './prompt-set.mjs';
import { isRuleSystem } from './rule-reader.mjs';

export { SYSTEM };

export const guidesText = (maker) => requiredGuides(maker).map((f) =>
  `## Guide ${f}\n${fs.readFileSync(path.join(ROOT, f), 'utf8')}`)
  .join('\n\n');

/** The writer's seat as one metered call, inside the caller's `withUsage`:
 * its usage line is the call a record names. A call that carries an order
 * file is told that order first (4px). */
export async function seatAsk({ system, task, maker, model, review,
  channel, work },
  stand) {
  const ask = stand ?? (await import('./claude-ask.mjs')).claudeAsk;
  // a rule read goes with its own rules only (rule-door.mjs)
  const order = isRuleSystem(system) ? null : orderInHand();
  const { models } = JSON.parse(fs.readFileSync(path.join(ROOT,
    'org/runtime.json'), 'utf8'));
  // a maker's write carries its guides in the cached text, and only those;
  // a second reading goes through the whole door, with the rules (5br)
  const write = review ? undefined : maker;
  const pages = write ? `${guidesText(write)}\n\n` : '';
  const said = write && task.startsWith(pages)
    ? task.slice(pages.length) : task;
  const carried = write ? [writerSystem(write),
    ...(system === SYSTEM || system.startsWith(writerSystem(write))
      ? [] : [system])].join('\n\n') : system;
  const r = await ask({ channel, work, maker: write,
    step: review ? 'review' : undefined,
    model: model ?? models['generation-specialist'],
    system: write && system.startsWith(writerSystem(write))
      ? system : carried,
    task: order ? `${orderContext(order)}\n\n${said}` : said });
  if (!r.callId) throw new Error("the writer's call left no usage line");
  return { text: r.text, costUsd: r.costUsd, callId: r.callId,
    model: r.model };
}

const SHAPE = 'Answer JSON only: {"prompt":"the prompt with every '
  + 'adjustment applied","followed":["a whole guide line copied character '
  + 'for character, or its number"],'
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

/** The second reading's object, alone: words beside it may be a form
 * quoted by a seat that read nothing. Null where it is none. */
export const readingOf = (text) => {
  const { value, beside } = objectOf(String(text));
  return !beside && typeof value?.prompt === 'string' && value.prompt.trim()
    ? value : null;
};

/** The second reading of a drafted prompt: { prompt, record, costUsd }
 * filed for payment, or { faults, costUsd }. `hold(prompt)`: the road's
 * own checks on the reviewed words. */
export async function secondReading({ ask, maker, prompt, writerCallId,
  brief = '', system = SYSTEM, hold = () => [] }) {
  const task = `${guidesText(maker)}\n\n${brief}\n\n## The draft\n${prompt}`
    + `\n\nRead the draft against the guides and the brief. ${SHAPE}`;
  const r = await ask({ work: 'generation-plan', system, task, review: true,
    draft: prompt, maker });
  const got = readingOf(r.text);
  const costUsd = r.costUsd ?? 0;
  if (!got) {
    return { faults: ['the second reading gave no readable answer'],
      costUsd };
  }
  const build = (followed) => buildRecord({ prompt: got.prompt,
    model: maker, writerCallId, reviewCallId: r.callId, followed,
    adjustments: got.adjustments ?? [] });
  let record = build(quoted(maker, got.followed));
  let spent = costUsd;
  let faults = [...hold(got.prompt),
    ...recordFaults(record, got.prompt, maker)];
  if (onlyQuotes(faults)) {
    // the record alone is asked for again; the prompt stands
    const again = await askRecords({ ask, maker,
      system: writerSystem(maker),
      items: [{ id: 'prompt', prompt: got.prompt }] });
    spent += again.costUsd;
    record = build(again.followed.get('prompt'));
    faults = recordFaults(record, got.prompt, maker);
  }
  if (faults.length) return { faults, costUsd: spent };
  fileRecord(record);
  return { prompt: got.prompt, record, costUsd: spent };
}

/** The whole step: the writer drafts from the pages and the brief, the
 * second reading adjusts. */
export async function writeForMaker({ ask, maker, brief, system = SYSTEM,
  hold }) {
  const task = `${guidesText(maker)}\n\n## The brief\n${brief}\n\nAnswer `
    + 'with the prompt alone, as plain text.';
  const draft = await ask({ work: 'generation-plan', system, task, maker });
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
