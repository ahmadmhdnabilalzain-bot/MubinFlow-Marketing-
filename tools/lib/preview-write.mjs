// The two seats of a concept preview (preview-run.mjs): the prompt
// written, held and read again, and the picture judged; each cost counted.
import fs from 'node:fs';
import path from 'node:path';
import { objectOf, saidWords } from './strict-answer.mjs';
import { conceptText, promptFaults, promptOf, targetOf, writerTask }
  from './preview-prompt.mjs';
import { isLength, leftOut, trimPrompt } from './preview-trim.mjs';
import { ENDPOINT } from './preview-image.mjs';
import { guidesText, secondReading } from './prompt-write.mjs';
import { keptPaid } from './needed-file.mjs';
import { refusedWork, releaserSays, releasedSeat, TRIES }
  from './paid-pictures.mjs';
import { talkShelf } from './talk-shelf.mjs';

/** A refused prompt gets one rewrite; a judge's fail, one remake. */
export const REVISIONS = { gate: 1, floor: TRIES - 1 };

/** The prompt held to the order: a length fault is cut by code, so it
 * never costs a round; its other faults stand. */
function held(prompt, c, i) {
  const check = (p) => promptFaults({ prompt: p, concept: c,
    order: i.order, suite: i.suite, m: i.m, limit: i.limit });
  const faults = check(prompt);
  if (!faults.some(isLength)) return { prompt, faults };
  const cut = trimPrompt(prompt, c, targetOf(i.limit));
  const after = check(cut);
  return after.some(isLength) ? { prompt, faults }
    : { prompt: cut, faults: after, cut: [prompt.length, cut.length],
      leftOut: leftOut(prompt, cut) };
}

/** The held draft, read a second time against the maker's pages (4ty);
 * only the words that pass are filed for payment (5bq). */
async function reviewed(c, i, d, k, draft) {
  const got = await secondReading({ maker: ENDPOINT, prompt: draft.prompt,
    writerCallId: draft.callId, brief: draft.task, system: i.system,
    ask: (q) => releasedSeat(k.writer, k.paid, k.talks())({
      model: i.model, ...q }),
    hold: (p) => held(p, c, i).faults });
  spend(i, k, got.costUsd);
  if (got.prompt) {
    k.log.push(`--- after the second reading ---\n${got.prompt}\n`);
  }
  return got;
}

/** One prompt, written, held and read again; a refusal is written again
 * once with its faults. { prompt } or { faults }; each cost is spent. */
export async function writePrompt(c, i, d, k) {
  const asked = [...k.fix, ...releaserSays(k.paid, k.talks())];
  const writer = releasedSeat(k.writer, k.paid, k.talks());
  let fix = asked;
  for (let n = 0; n <= REVISIONS.gate; n++) {
    const task = writerTask({ concept: c, shared: i.shared, pf: i.pf,
      context: i.context, refs: k.labels, limit: i.limit, fix });
    const no = k.refused && refusedWork(k.paid, k.refused);
    const r = await writer({ work: 'concept-preview',
      model: i.model, system: i.system,
      task: `${guidesText(ENDPOINT)}\n\n${task}${no ? `\n\n${no.text}`
        : ''}`, ...(no ? { files: no.files } : {}) });
    k.planId = r.callId;
    spend(i, k, r.costUsd ?? 0);
    k.calls.writer += 1;
    const h = held(promptOf(r.text), c, i);
    k.log.push(`=== round ${k.round}, attempt ${n + 1} ===\n${h.prompt}\n${
      h.cut ? `(cut by code from ${h.cut[0]} to ${h.cut[1]} characters)\n`
        : ''}`);
    const got = h.faults.length ? h : await reviewed(c, i, d, k,
      { prompt: h.prompt, callId: r.callId, task });
    if (!got.faults?.length) {
      return { prompt: got.prompt, record: got.record };
    }
    fix = [...asked, ...got.faults];
    k.faults = got.faults;
  }
  return { faults: k.faults };
}

/** The judge's verdict on the PNG: the one filed with the picture where
 * nothing it was judged on has changed, else asked and filed at once. */
export async function judged(c, i, d, k, png, entry, seen) {
  if (entry.judged?.print === k.print && entry.judged.seen === seen) {
    const { verdict, said } = entry.judged;
    const talk = verdict.talk && talkShelf(k.dir).get(verdict.talk.id);
    k.verdicts.push({ round: k.round, verdict });
    return { verdict: talk ? { ...verdict, talk } : verdict, said,
      cost: 0 };
  }
  const got = await judge(c, i, d, k, png);
  if (got.said.trim()) {
    entry.judged = { print: k.print, seen, verdict: got.verdict,
      said: got.said };
    k.paid.save();
  }
  return got;
}

/** The header the floor gate writes over each answer it files. */
const HEADER = /^--- [^\n]*, USD [^\n]*$/m;

/** The judge's own words from its answers file, each block read by itself
 * by the one strict reading; '' where any block is torn or says none. */
function wordsOf(text) {
  // no header: the words as they stand (a gate that files words alone)
  if (!HEADER.test(text)) return text;
  const said = text.split(HEADER).slice(1)
    .map((b) => saidWords(objectOf(b).value?.words));
  return said.every(Boolean) ? said.map((w) => w.trim()).join('\n') : '';
}

/** The judge's verdict on the PNG, filed with each round's. */
async function judge(c, i, d, k, png) {
  // kept with the concept: the floor talk and a held verdict live here
  const out = path.join(k.dir, `floor-${k.round}.json`);
  fs.rmSync(`${out}.answers.txt`, { force: true });
  const verdict = await d.floor({ job: i.job, subject: c.id,
    round: k.round, sector: i.sector, ours: [png], concept:
      conceptText(c), out });
  const said = `${out}.answers.txt`;
  const text = keptPaid(said, 'judge\'s answers', { dir: k.dir })
    ?.toString('utf8') ?? '';
  k.verdicts.push({ round: k.round, verdict });
  k.calls.judge += 1;
  if (text) fs.appendFileSync(path.join(k.dir, 'verdict.json.answers.txt'),
    `--- round ${k.round}\n${text}`);
  return { verdict, said: wordsOf(text), cost: verdict.costUsd ?? 0 };
}

/** Adds a cost to the concept and to the run's shared ledger. The
 * additions are synchronous, so concurrent concepts never lose one. */
export function spend(i, k, usd) {
  k.cost += usd;
  if (i.ledger) i.ledger.cost += usd;
  noticeOver(i, k);
}

/** At three times the run's estimate, one plain notice to the team:
 * the cost so far, the estimate and what is running. Nothing stops. */
function noticeOver(i, k) {
  const run = i.ledger ?? k;
  const spent = i.ledger ? i.ledger.cost : k.cost;
  if (run.told || !i.noticeMicros || spent * 1e6 < i.noticeMicros) return;
  run.told = true;
  const line = `NOTICE to the team: concept-preview of job ${i.job} has cost `
    + `USD ${spent.toFixed(2)} so far, three times or more its estimate `
    + `of USD ${(i.noticeMicros / 3e6).toFixed(2)}. Running: concept `
    + `${k.concept}, round ${k.round}. The run goes on.`;
  console.warn(line);
  fs.mkdirSync(i.docs, { recursive: true });
  fs.appendFileSync(path.join(i.docs, 'team-notice.txt'), `${line}\n`);
}
