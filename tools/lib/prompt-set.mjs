// The prompts of one job's pictures or shots, written as a set (5bq, 4tz):
// one call writes up to twenty, one reading checks them all and sends back
// only the faulty ones, and each gets its own record. A record the check
// refuses is asked for again alone; the prompt is never paid anew.
import { quoted, writerSystem } from './maker-write.mjs';
import { buildRecord, fileRecord, recordFaults }
  from './prompt-record.mjs';
import { estimateSeatUsd, PRICE } from './seat-cost.mjs';

export const SET_LIMIT = 20;
/** Tokens one prompt and its line numbers come to, held high. */
const OUT_PER_PROMPT = 350;

const json = (text) => {
  const found = /\{[\s\S]*\}/.exec(String(text));
  if (!found) return null;
  try { return JSON.parse(found[0]); } catch (e) {
    if (e instanceof SyntaxError) return null;
    throw e;
  }
};
const rows = (answer, key) => new Map((Array.isArray(answer?.[key])
  ? answer[key] : []).map((r) => [r.id, r]));

const sheet = (jobs) => jobs.map((j) => `[${j.id}] ${j.brief}`).join('\n');
const writeTask = (jobs, brand) => `## Brand\n${brand}\n\n## The pictures`
  + `\n${sheet(jobs)}\n\nWrite one prompt for each. Answer JSON only: `
  + '{"prompts":[{"id":"","prompt":"","followed":[1]}]}';
const readTask = (jobs, brand, drafts) => `## Brand\n${brand}\n\n## The `
  + `pictures\n${sheet(jobs)}\n\n## The drafts\n${jobs.map((j) => `[${j.id}`
    + `] ${drafts.get(j.id)?.prompt ?? ''}`).join('\n')}\n\nRead every `
  + 'draft against the guides, the brand and its brief. Answer JSON only, '
  + 'naming the faulty ones alone: {"faulty":[{"id":"","prompt":"the '
  + 'prompt mended","why":""}]}. An empty list passes the set.';

/** What a set is expected to cost on `alias`: the write and the reading. */
export function estimateSet(alias, maker, jobs, brand = '') {
  const system = writerSystem(maker);
  const cold = (task, warm) => estimateSeatUsd(alias, system, task, 0,
    { prefix: system, warm });
  const out = (PRICE[alias] ?? PRICE.opus).out;
  return cold(writeTask(jobs, brand), false)
    + cold(readTask(jobs, brand, new Map()), true)
    + (jobs.length * OUT_PER_PROMPT * 1.5 * out) / 1e6;
}

/** The record alone, for prompts whose quoted lines were unusable:
 * { followed: Map(id → lines), costUsd }. */
export async function askRecords({ ask, maker, items, system }) {
  const task = `Give, for each prompt below, the numbers of one to three `
    + 'guide lines it follows. Change no prompt. Answer JSON only: '
    + '{"records":[{"id":"","followed":[1]}]}\n'
    + items.map((i) => `[${i.id}] ${i.prompt}`).join('\n');
  const r = await ask({ system, task, maker,
    record: items.map((i) => i.id) });
  const got = rows(json(r.text), 'records');
  return { followed: new Map(items.map((i) => [i.id,
    quoted(maker, got.get(i.id)?.followed)])), costUsd: r.costUsd ?? 0 };
}

/** Writes and reads a set: { prompts: { id: { prompt, record } },
 * faults: { id: [why] }, costUsd }. `jobs`: [{ id, brief }]. */
export async function writeSet({ ask, maker, jobs, brand = '',
  hold = () => [] }) {
  if (!jobs.length || jobs.length > SET_LIMIT
    || new Set(jobs.map((j) => j.id)).size !== jobs.length) {
    throw new Error(`a set holds 1 to at most ${SET_LIMIT} pictures, `
      + 'each with its own id');
  }
  const system = writerSystem(maker);
  const first = await ask({ system, maker, task: writeTask(jobs, brand),
    set: jobs.map((j) => j.id) });
  const drafts = rows(json(first.text), 'prompts');
  const read = await ask({ system, maker, review: true,
    task: readTask(jobs, brand, drafts), drafts: [...drafts.values()] });
  const verdict = json(read.text);
  if (!Array.isArray(verdict?.faulty)) {
    throw new Error('the reading of the set gave no readable answer; no '
      + 'record was filed');
  }
  const mended = rows(verdict, 'faulty');
  const made = jobs.map((j) => ({ id: j.id,
    prompt: (mended.get(j.id)?.prompt ?? drafts.get(j.id)?.prompt ?? '')
      .trim(),
    followed: quoted(maker, drafts.get(j.id)?.followed),
    adjustments: mended.has(j.id) ? [mended.get(j.id).why] : [] }));
  const cost = (first.costUsd ?? 0) + (read.costUsd ?? 0);
  return filed({ ask, maker, system, made, hold, cost,
    ids: { writerCallId: first.callId, reviewCallId: read.callId } });
}

const recordFor = (maker, m, ids) => buildRecord({ prompt: m.prompt,
  model: maker, followed: m.followed, adjustments: m.adjustments, ...ids });

/** True when the lines quoted are all that is wrong with a record. */
export const onlyQuotes = (faults) => faults.length === 1
  && /quotes no guide line/.test(faults[0]);

async function filed({ ask, maker, system, made, hold, cost, ids }) {
  const faultsOf = (m) => (m.prompt ? [...hold(m.prompt),
    ...recordFaults(recordFor(maker, m, ids), m.prompt, maker)]
    : ['the writer gave no prompt for it']);
  const again = made.filter((m) => onlyQuotes(faultsOf(m)));
  let costUsd = cost;
  if (again.length) {
    const got = await askRecords({ ask, maker, system, items: again });
    costUsd += got.costUsd;
    for (const m of again) m.followed = got.followed.get(m.id);
  }
  const prompts = {};
  const faults = {};
  for (const m of made) {
    const why = faultsOf(m);
    if (why.length) { faults[m.id] = why; continue; }
    const record = recordFor(maker, m, ids);
    fileRecord(record);
    prompts[m.id] = { prompt: m.prompt, record };
  }
  return { prompts, faults, costUsd };
}

/** Files a written set's records for payment, in the process that pays
 * (the gateway still holds each to the job's answered calls). */
export function fileSet(prompts) {
  for (const { record } of Object.values(prompts)) fileRecord(record);
}
