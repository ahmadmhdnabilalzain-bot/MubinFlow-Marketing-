// The hand-over of a document made on the tools road: each agent that
// reads it (org/artifacts.json) confirms the exact version it got, or
// asks the maker back. One call a reader for all its waiting documents.
// An order with a signed document not confirmed is not delivered.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { claudeAsk } from './claude-ask.mjs';
import { orderAsk } from './order-context.mjs';
import { roleText } from './lean-door.mjs';
import { withOrderFile } from './sector-bar-door.mjs';
import { settle, TALK_CHARS } from './talks.mjs';
import { withUsage } from './usage.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const PICTURE = /\.(png|jpe?g|webp)$/i;

const idOf = (d, reader) => `hand-over/${d.artifact}@${d.version}>${reader}`;

/** The documents the order holds signed, latest version of each. */
export function signedDocs(order) {
  const docs = new Map();
  for (const r of order.records ?? []) {
    if (r.kind !== 'sign-off' || r.verdict !== 'approved') continue;
    docs.set(r.artifact, { artifact: r.artifact,
      version: r.version ?? r.round, files: r.files ?? [] });
  }
  return [...docs.values()];
}

function makerOf(order, doc, row) {
  const made = (order.records ?? []).findLast((r) => r.kind === 'make'
    && r.artifact === doc.artifact);
  return made?.role ?? row.producer;
}

/** Every (document, reader) of an order; readers are agents only. */
export function handOvers(order) {
  const agents = new Set(read('org/org.json').agents.map((a) => a.id));
  const rows = read('org/artifacts.json').artifacts;
  return signedDocs(order).flatMap((d) => {
    const row = rows.find((a) => a.id === d.artifact);
    if (!row) return [];
    const maker = makerOf(order, d, row);
    return [row.consumers ?? []].flat()
      .filter((c) => agents.has(c) && c !== maker)
      .map((reader) => ({ ...d, maker, reader }));
  });
}

/** Why hand-overs still hold the order; [] when every one is confirmed. */
export function handOverProblems(order) {
  const done = new Set((order.talks ?? [])
    .filter((t) => t.state === 'confirmed').map((t) => t.id));
  return handOvers(order).filter((h) => !done.has(idOf(h, h.reader)))
    .map((h) => `hand-over: ${h.reader} has not confirmed ${h.artifact} `
      + `v${h.version} (run the hand-overs command)`);
}

/** Records name files from where the tool ran, or beside the order. */
const found = (dir, f) => (fs.existsSync(path.resolve(f))
  ? path.resolve(f) : path.resolve(dir, f));

function textOf(dir, doc) {
  return doc.files.filter((f) => !PICTURE.test(f)).map((f) =>
    `--- ${f} ---\n${fs.readFileSync(found(dir, f), 'utf8')
      .slice(0, TALK_CHARS)}`).join('\n');
}

const pictures = (dir, docs) => docs.flatMap((d) => d.files
  .filter((f) => PICTURE.test(f)).map((f) => ({ name: path.basename(f),
    bytes: fs.readFileSync(found(dir, f)) })));

const jsonIn = (text) => JSON.parse(/\{[\s\S]*\}/.exec(text)?.[0] ?? 'null');

/** A seat's own call, on its own model and instructions, metered. */
function seatCall(c, agent, task, docs = []) {
  const model = read('org/runtime.json').models[agent];
  const files = pictures(c.dir, docs);
  return withUsage({ job: c.job, root: c.jobsRoot, step: 'hand-over',
    role: agent, service: c.service }, () => withOrderFile(c.file,
    () => c.ask({ channel: 'hand-over', model, task,
      system: roleText(agent, null).skill,
      ...(files.length ? { files } : {}) }))).then((r) => r.text);
}

const askAll = (c, reader, list) => seatCall(c, reader,
  'These documents are handed to you. For each say whether you can use '
  + 'it for your work. Answer one JSON object: {"<name>":{"usable":true|'
  + 'false,"words":"one line: received and usable, or your question"}}.'
  + `\n\n${list.map((h) => `## ${h.artifact} v${h.version}\n${
    textOf(c.dir, h)}`).join('\n\n')}`, list);

const verdict = (got, name) => {
  const v = got?.[name];
  if (typeof v?.usable !== 'boolean') {
    throw new Error(`hand-over: no verdict on ${name}`);
  }
  return { settled: v.usable, words: v.words };
};

/** The talk of one hand-over, from the reader's first verdict on. */
function talkOf(c, talks, h, first) {
  let seen = first;
  const about = (x) => `${h.artifact} v${h.version}\n${textOf(c.dir, h)}\n\n`
    + x.turns.map((t) => `${t.by}: ${t.text}`).join('\n');
  return settle(talks, { id: idOf(h, h.reader), channel: 'hand-over',
    opener: h.reader, answerer: h.maker, save: c.save,
    about: `Is ${h.artifact} v${h.version} usable by ${h.reader}?`,
    answer: `Here is ${h.artifact} version ${h.version}.`,
    read: async (x) => {
      const v = seen ?? verdict(jsonIn(await seatCall(c, h.reader,
        `${about(x)}\n\nAnswer one JSON object: {"${h.artifact}":{"usable"`
        + ':true|false,"words":"one line"}}.', [h])), h.artifact);
      seen = undefined;
      return v;
    },
    again: (words, x) => seatCall(c, h.maker, `${about(x)}\n\nAnswer the `
      + 'open question.', [h]),
    rule: (x) => seatCall(c, x.ruler, `${about(x)}\n\nRule on it.`, [h]),
    have: (who, x) => seatCall(c, who, `${about(x)}\n\nSay in one line `
      + 'that you have this ruling.', [h]) });
}

/** Runs every waiting hand-over of the order file and saves the talks.
 * `deps.ask` stands in for the model in a test. */
export async function runHandOvers(file, opts = {}, deps = {}) {
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  order.talks ??= [];
  const c = { file, dir: path.dirname(path.resolve(file)),
    job: opts['job-number'], service: order.services?.[0] ?? 'website',
    jobsRoot: opts['jobs-root'] ?? process.env.MF_JOBS_ROOT,
    ask: deps.ask ?? orderAsk(claudeAsk, file),
    save: () => fs.writeFileSync(file, `${JSON.stringify(order, null, 2)}\n`) };
  const done = new Set(order.talks.filter((t) => t.state === 'confirmed')
    .map((t) => t.id));
  const waiting = handOvers(order).filter((h) => !done.has(idOf(h, h.reader)));
  for (const reader of new Set(waiting.map((h) => h.reader))) {
    const list = waiting.filter((h) => h.reader === reader);
    const fresh = list.filter((h) => !order.talks.some((t) =>
      t.id === idOf(h, reader)));
    const got = fresh.length ? jsonIn(await askAll(c, reader, fresh)) : null;
    for (const h of list) {
      await talkOf(c, order.talks, h,
        fresh.includes(h) ? verdict(got, h.artifact) : undefined);
    }
  }
  return handOverProblems(order);
}
