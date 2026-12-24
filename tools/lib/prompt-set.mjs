// The prompts of one job's pictures or shots, written as a set (5bq, 4tz):
// one call writes up to twenty, then the shared rule reader (5br) reads
// the whole set against the service's rules, the refusals and the maker's
// guides, by meaning, and only the faulty ones go back. Each prompt gets
// its own record, which says how much the reading held. A record whose
// quoted lines are refused is asked for again alone.
import { quoted, writerSystem } from './maker-write.mjs';
import { buildRecord, fileRecord, recordFaults }
  from './prompt-record.mjs';
import { mendRound } from './rule-reader.mjs';
import { passedOf, textSha } from './set-marks.mjs';
import { readingSections, rulesHeld } from './set-rules.mjs';
import { estimateSeatUsd, PRICE } from './seat-cost.mjs';
import { directionBlock, directPicture, setBlock }
  from './picture-direction.mjs';
import { studyList } from './studies-choice.mjs';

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
  + `\n${sheet(jobs)}${jobs.some((j) => j.direction)
    ? `\n\n${setBlock(jobs)}` : ''}\n\nWrite one prompt for each. `
  + 'Answer JSON only: {"prompts":[{"id":"","prompt":"","followed":[1]}]}';

/** 5ck: each picture is directed before any prompt; a leading picture
 * (the default) is written in two takes, `id` and `id~2`. */
async function directed({ ask, jobs, brand }) {
  const items = [];
  let costUsd = 0;
  for (const j of jobs) {
    const direction = j.direction ?? await directPicture({ ask,
      brief: `Brand: ${brand}\nPicture: ${j.brief}`,
      leading: j.leading ?? true });
    costUsd += direction.costUsd ?? 0;
    const takes = direction.leading ? Math.min(direction.takes.length, 2) : 1;
    for (let take = 0; take < takes; take += 1) {
      items.push({ ...j, id: take ? `${j.id}~${take + 1}` : j.id,
        direction, take });
    }
  }
  return { items, costUsd };
}
/** What a set is expected to cost: the write on `alias`, then the one
 * reading (on Opus, cold: the worst). */
export function estimateSet(alias, maker, jobs, brand = '',
  services = ['social']) {
  const system = writerSystem(maker);
  const out = (PRICE[alias] ?? PRICE.opus).out;
  const read = readingSections(services, maker).flatMap((x) => x.files)
    .map((f) => f.text).join('');
  return estimateSeatUsd(alias, system, writeTask(jobs, brand), 0,
    { prefix: system }) + jobs.length * 2 * estimateSeatUsd(alias,
    studyList().map((s) => s.line).join('\n'), sheet(jobs), 0)
    + estimateSeatUsd('opus', read,
    sheet(jobs), 0, { prefix: read })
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

const MARK = '\nPrompt: ';
const draftOf = (job, brand, prompt) => `Brief: ${job.brief}\nBrand: ${
  brand}${MARK}${prompt}`;
const promptOf = (text) => text.slice(text.indexOf(MARK) + MARK.length)
  .trim();

const direct = (jobs, id) => {
  const j = jobs.find((x) => x.id === id);
  return j?.direction ? `\n\n${directionBlock(j.direction, j.take)}` : '';
};

/** The writer mends one prompt the reading sent back. */
const mender = (o, system) => async (text, found, id) => {
  const r = await o.ask({ system, maker: o.maker, mend: id,
    task: `${text}${direct(o.jobs, id)}\n\nThe reader sent this prompt back:`
      + `\n${found.map((f) => `- ${f.why ?? f.answer}: ${f.fix ?? ''}`)
        .join('\n')}\n\nMend it. `
      + 'Answer JSON only: {"prompt":""}' });
  o.costs.push(r.costUsd ?? 0);
  const got = json(r.text)?.prompt;
  if (typeof got !== 'string' || !got.trim()) return text;
  return `${text.slice(0, text.indexOf(MARK))}${MARK}${got.trim()}`;
};

/** The one reading of the set; `o.ids.reviewCallId` is its last call. */
async function readSet(o, system, drafts) {
  const sections = readingSections(o.services, o.maker);
  // the reading that passed each text, by the text's mark
  const passedBy = new Map();
  const ask = async (q) => {
    const r = await o.ask(q);
    o.costs.push(r.costUsd ?? 0);
    o.ids.reviewCallId = r.callId;
    for (const sha of passedOf(q.task, r.text)) passedBy.set(sha, r.callId);
    return r;
  };
  const round = await mendRound({ sections, ask,
    write: mender(o, system), drafts: o.jobs.filter((j) => drafts
      .has(j.id)).map((j) => ({ id: j.id,
      text: draftOf(j, o.brand, drafts.get(j.id).prompt) })) });
  return { round, passedBy, held: rulesHeld(sections) };
}

/** Writes and reads a set: { prompts: { id: { prompt, record } },
 * faults: { id: [why] }, costUsd, rulesHeld }. `jobs`: [{ id, brief }];
 * `ask` answers { text, costUsd, callId, model }. */
export async function writeSet({ ask, maker, jobs, brand = '',
  services = ['social'], hold = () => [] }) {
  if (!jobs.length || jobs.length > SET_LIMIT
    || new Set(jobs.map((j) => j.id)).size !== jobs.length) {
    throw new Error(`a set holds 1 to at most ${SET_LIMIT} pictures, `
      + 'each with its own id');
  }
  const system = writerSystem(maker);
  const { items, costUsd } = await directed({ ask, jobs, brand });
  const first = await ask({ system, maker, task: writeTask(items, brand),
    set: items.map((j) => j.id) });
  const drafts = rows(json(first.text), 'prompts');
  const o = { ask, maker, jobs: items, brand, services, hold,
    costs: [costUsd, first.costUsd ?? 0],
    ids: { writerCallId: first.callId } };
  return finish(o, system, drafts);
}

/** Reads prompts already written again (their reading left no mark of
 * the texts, or the rules have changed): the writer is not paid anew.
 * `records`: what writeSet returned for these jobs. */
export async function rereadSet({ ask, maker, jobs, brand = '',
  services = ['social'], hold = () => [], records }) {
  // a take keeps the direction its record was written to
  const had = jobs.flatMap((j) => [j.id, `${j.id}~2`].flatMap((id, take) => {
    const record = records.prompts[id]?.record;
    return record ? [{ ...j, id, take, direction: record.direction }] : [];
  }));
  const writers = new Set(had.map((j) => records.prompts[j.id].record
    .writerCallId));
  if (!had.length || writers.size !== 1) {
    throw new Error('the records hold no one written set of these jobs');
  }
  const drafts = new Map(had.map((j) => [j.id, records.prompts[j.id]
    .record && { prompt: records.prompts[j.id].prompt,
    followed: records.prompts[j.id].record.followed }]));
  const o = { ask, maker, jobs: had, brand, services, hold, costs: [],
    ids: { writerCallId: [...writers][0] } };
  return finish(o, writerSystem(maker), drafts);
}

/** The reading of the drafts, and a record for each one it passes. */
async function finish(o, system, drafts) {
  const { maker, jobs } = o;
  const { round, passedBy, held } = await readSet(o, system, drafts);
  const made = jobs.map((j) => {
    const got = round.get(j.id);
    const found = got?.record.history.flatMap((h) => h.findings) ?? [];
    const prompt = got ? promptOf(got.draft) : '';
    return { id: j.id, prompt, reviewCallId: passedBy.get(textSha(prompt)),
      followed: quoted(maker, drafts.get(j.id)?.followed),
      direction: j.direction,
      adjustments: found.map((f) => f.why),
      open: got && got.record.status !== 'clear'
        ? [`the reading does not pass it: ${got.record.reason
          ?? found.map((f) => f.why).join('; ')}`] : [] };
  });
  return filed({ ...o, system, made, held });
}

const recordFor = (maker, m, ids, held) => ({ ...buildRecord({
  prompt: m.prompt, model: maker, followed: m.followed,
  adjustments: m.adjustments, direction: m.direction, ...ids,
  reviewCallId: m.reviewCallId ?? ids.reviewCallId }), rulesHeld: held });

/** True when the lines quoted are all that is wrong with a record. */
export const onlyQuotes = (faults) => faults.length === 1
  && /quotes no guide line/.test(faults[0]);

async function filed({ ask, maker, system, made, hold, costs, ids, held }) {
  const faultsOf = (m) => (m.prompt ? [...m.open, ...hold(m.prompt),
    ...recordFaults(recordFor(maker, m, ids, held), m.prompt, maker)]
    : ['the writer gave no prompt for it']);
  const again = made.filter((m) => onlyQuotes(faultsOf(m)));
  if (again.length) {
    const got = await askRecords({ ask, maker, system, items: again });
    costs.push(got.costUsd);
    for (const m of again) m.followed = got.followed.get(m.id);
  }
  const prompts = {};
  const faults = {};
  for (const m of made) {
    const why = faultsOf(m);
    if (why.length) { faults[m.id] = why; continue; }
    const record = recordFor(maker, m, ids, held);
    fileRecord(record);
    prompts[m.id] = { prompt: m.prompt, record };
  }
  return { prompts, faults, rulesHeld: held,
    costUsd: costs.reduce((a, b) => a + b, 0) };
}

/** Files a written set's records for payment, in the process that pays
 * (the gateway still holds each to the job's answered calls). */
export function fileSet(prompts) {
  for (const { record } of Object.values(prompts)) fileRecord(record);
}
