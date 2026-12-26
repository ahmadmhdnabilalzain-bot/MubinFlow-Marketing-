// A question an agent has for the client after the intake is signed.
// The agent files {question, why, options?, blocking, needs}; the flow
// keeps it on the order, turns it into one bilingual (English, Arabic)
// client message queued in `order.clientQueue`, and takes the client's
// answer back into the order file (`order.clientAnswers`) through the
// same logged route as an amendment. An answer is never written by
// hand. A question open for 48 hours gets one reminder (queued once).
// A blocking question holds only the steps it names in `needs`.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { groupShown, storeLine, storeLineBoth } from './client-store.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const REMIND_HOURS = 48;
const MAX_OPTIONS = 6;
const word = (v, max = 400, min = 3) => typeof v === 'string'
  && v.trim().length >= min && v.trim().length <= max;
const clip = (v, n) => v.trim().slice(0, n);

/** The step ids a question may hold: the lifecycle's artifacts and the
 * business read. */
export function stepIds() {
  const a = JSON.parse(fs.readFileSync(path.join(HERE, '..', '..', 'org',
    'artifacts.json'), 'utf8')).artifacts.map((x) => x.id);
  return [...a, 'business-read'];
}

const arOf = (v) => (typeof v === 'string' ? v : v?.ar);
const enOf = (v) => (typeof v === 'string' ? v : v?.en);

/** One option as filed: {key, en, ar?}; a plain string is its English. */
function optionOf(o, i) {
  const en = enOf(o);
  return { key: typeof o === 'object' && o.key ? String(o.key)
    : `o${i + 1}`, en, ar: arOf(o) && typeof o === 'object' ? o.ar
    : undefined };
}

/** Every reason a filed question is refused; [] when it stands. */
export function questionProblems(q, known = stepIds()) {
  const out = [];
  if (!q || typeof q !== 'object' || Array.isArray(q)) {
    return ['the question is not an object'];
  }
  if (!word(q.question)) out.push('a question needs "question" text');
  if (!word(q.why)) out.push('a question says why it is asked ("why")');
  if (!word(q.by, 60)) out.push('a question names the agent seat ("by")');
  if (typeof q.blocking !== 'boolean') {
    out.push('"blocking" must be true or false');
  }
  const needs = q.needs ?? [];
  if (!Array.isArray(needs) || needs.some((n) => !known.includes(n))) {
    out.push(`"needs" lists step ids only: ${known.slice(0, 4).join(', ')}...`);
  } else if (q.blocking === true && needs.length === 0) {
    out.push('a blocking question names the steps it holds ("needs")');
  }
  const opts = q.options ?? [];
  if (!Array.isArray(opts) || opts.length > MAX_OPTIONS
    || opts.some((o) => !word(enOf(o), 80, 1))) {
    out.push(`"options" is a list of up to ${MAX_OPTIONS} short answers`);
  }
  return out;
}

/** The questions of an order, oldest first. */
export const questionsOf = (order) => (Array.isArray(order?.clientQuestions)
  ? order.clientQuestions : []);
export const openQuestions = (order) => questionsOf(order).filter((q) =>
  q.status === 'open');
export const queueOf = (order) => (Array.isArray(order?.clientQueue)
  ? order.clientQueue : []);

const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** The bilingual body of the message for one question; a reminder
 * opens with a line saying it is the one reminder. */
export function messageOf(q, reminder = false) {
  const opt = (lang) => (q.options.length === 0 ? '' : `\n${q.options
    .map((o, i) => `${i + 1}. ${o[lang]}`).join('\n')}\n`);
  const none = { en: '', ar: '' };
  const hold = q.blocking ? storeLine('client-questions.blocking') : none;
  const lead = reminder ? storeLine('client-questions.reminder') : none;
  const tap = storeLine(q.options.length > 0 ? 'client-questions.tapChoice'
    : 'client-questions.tapFree');
  const ask = (l) => storeLineBoth('client-questions.ask',
    { q: q.question.en }, { q: q.question.ar })[l];
  const why = (l) => storeLineBoth('client-questions.why',
    { q: q.why.en }, { q: q.why.ar })[l];
  const body = (l) => `${lead[l]}${ask(l)}\n${why(l)}\n${opt(l)}`
    + `${tap[l]}${hold[l]}`;
  const en = body('en');
  // Until the group's gate record passes, the Arabic place holds the
  // English whole: never a frame in one language round a text in another.
  return { en, ar: groupShown('client-questions') ? body('ar') : en };
}

/** Fills the Arabic of a filed question: what the agent gave, else
 * `translate(texts)` (a model call, stubbed in tests) in the same
 * order. Returns the question in both languages, or `{ problems }`. */
export async function bilingual(q, translate) {
  const texts = [q.question, q.why, ...(q.options ?? []).map(enOf)];
  const given = [q.questionAr, q.whyAr, ...(q.options ?? []).map((o) =>
    (typeof o === 'object' ? o.ar : undefined))];
  let got = [];
  if (given.some((g) => !g)) {
    if (!translate) {
      return { problems: ['the Arabic is missing and no translator is '
        + 'given: the client gets both languages or nothing'] };
    }
    got = await translate(texts);
    if (!Array.isArray(got) || got.length !== texts.length
      || got.some((t) => typeof t !== 'string' || !/[\u0600-\u06FF]/.test(t))) {
      return { problems: ['the translation is not Arabic text for every '
        + 'part of the question'] };
    }
  }
  const ar = (i) => given[i] ?? got[i];
  const options = (q.options ?? []).map((o, i) => ({ ...optionOf(o, i),
    ar: ar(2 + i) }));
  return { question: { en: clip(q.question, 400), ar: clip(ar(0), 600) },
    why: { en: clip(q.why, 400), ar: clip(ar(1), 600) }, options };
}

/** `file`: the question as the order keeps it, and its queued message.
 * A second question on the same `point` is the first one, not a new
 * one. Pure over the order: returns { order, entry } or { problems }. */
export async function fileQuestion(order, q, deps) {
  const bad = questionProblems(q, deps.known);
  if (bad.length > 0) return { problems: bad };
  const point = q.point ? String(q.point) : undefined;
  const twin = questionsOf(order).find((x) => x.status === 'open'
    && (point ? x.point === point : same(x.question.en, q.question)));
  if (twin) return { order, entry: twin, duplicate: true };
  const b = await bilingual(q, deps.translate);
  if (b.problems) return b;
  const n = questionsOf(order).length + 1;
  const at = deps.now ?? new Date().toISOString();
  const entry = { id: `q${n}`, ...(point ? { point } : {}), by: clip(q.by, 60),
    question: b.question, why: b.why, options: b.options,
    blocking: q.blocking, needs: q.needs ?? [], status: 'open', filedAt: at };
  const message = { id: `m${queueOf(order).length + 1}`, kind: 'question',
    question: entry.id, queuedAt: at, status: 'queued',
    options: b.options.map((o) => ({ key: o.key, en: o.en, ar: o.ar })),
    body: messageOf(entry) };
  return { entry, order: { ...order, clientQuestions: [...questionsOf(order),
    entry], clientQueue: [...queueOf(order), message] } };
}

/** The answer: by option key or in words. Returns { order, answer } or
 * { problems }. The words are kept verbatim. */
export function answerQuestion(order, id, by, o, now = new Date()) {
  if (!Array.isArray(order.clientAnswers ?? [])) {
    return { problems: ['the order\'s answers are not a list'] };
  }
  const q = questionsOf(order).find((x) => x.id === id);
  if (!q) return { problems: [`no question ${id} on this order`] };
  if (q.status !== 'open') {
    return { problems: [`question ${id} is already answered`] };
  }
  if (!word(by, 80)) return { problems: ['an answer says who gave it'] };
  const opt = o.option === undefined ? undefined
    : q.options.find((x) => x.key === o.option);
  if (o.option !== undefined && !opt) {
    return { problems: [`question ${id} has no option "${o.option}"`] };
  }
  const said = opt ? opt.en : o.said;
  if (!word(said, 2000, 1)) {
    return { problems: ['an answer is an option or the client\'s words'] };
  }
  const answer = { question: id, by: clip(by, 80), at: now.toISOString(),
    said: said.trim(), ...(opt ? { option: opt.key } : {}) };
  const closed = questionsOf(order).map((x) => (x.id === id
    ? { ...x, status: 'answered', answeredAt: answer.at } : x));
  return { answer, order: { ...order, clientQuestions: closed,
    clientAnswers: [...(order.clientAnswers ?? []), answer] } };
}

/** The one reminder for every question open longer than 48 hours that
 * has none: { order, reminded: [ids] }. Run again, it adds nothing. */
export function remindDue(order, now = new Date()) {
  const due = openQuestions(order).filter((q) => !q.remindedAt
    && now - Date.parse(q.filedAt) >= REMIND_HOURS * 3600_000);
  if (due.length === 0) return { order, reminded: [] };
  const at = now.toISOString();
  const queue = [...queueOf(order)];
  for (const q of due) {
    queue.push({ id: `m${queue.length + 1}`, kind: 'reminder',
      question: q.id, queuedAt: at, status: 'queued',
      options: q.options.map((o) => ({ key: o.key, en: o.en, ar: o.ar })),
      body: messageOf(q, true) });
  }
  const ids = due.map((q) => q.id);
  return { reminded: ids, order: { ...order, clientQueue: queue,
    clientQuestions: questionsOf(order).map((q) => (ids.includes(q.id)
      ? { ...q, remindedAt: at } : q)) } };
}

/** The steps an open blocking question holds, by step id. */
export function questionHolds(order, step) {
  return openQuestions(order).filter((q) => q.blocking
    && q.needs.includes(step)).map((q) => `held-by-question: ${q.id} `
    + `("${q.question.en.slice(0, 80)}") is open and ${step} needs the `
    + 'client\'s answer');
}
