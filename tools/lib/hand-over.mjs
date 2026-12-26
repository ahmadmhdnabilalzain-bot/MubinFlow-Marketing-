// The hand-over of a document made on the tools road: each agent that
// used it (its own work needs it) confirms the exact version, or asks
// the maker back. One call a reader for all its waiting documents.
// An order with a signed document not confirmed is not delivered.
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { fileURLToPath } from 'node:url';
import { claudeAsk } from './claude-ask.mjs';
import { orderAsk } from './order-context.mjs';
import { roleText } from './lean-door.mjs';
import { heldNeeds } from './order-wiring.mjs';
import { withOrderFile } from './sector-bar-door.mjs';
import { loadLifecycle } from './split.mjs';
import { against } from './talk-ruling.mjs';
import { keptRefused } from './lift-gate.mjs';
import { liftSeat } from './talk-seats.mjs';
import { rowsOff } from './held-file.mjs';
import { newWords } from './talk-maker.mjs';
import { awaitsSign, nextRound, unsigned } from './hand-over-round.mjs';
import { PRODUCER } from './site-doc-frame.mjs';
import { RULE_ASK, HAVE_ASK, LATER, TALK_CHARS, settle, unsettled }
  from './talks.mjs';
import { withUsage } from './usage.mjs';
import { holds } from './talk-say.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));

const idOf = (d, reader) => `hand-over/${d.artifact}@${d.version}>${reader}`;

/** The documents the order holds signed, latest version of each. */
export function signedDocs(order) {
  const docs = new Map();
  for (const r of order.records ?? []) {
    if (r.kind !== 'sign-off' || r.verdict !== 'approved') continue;
    // a round filed on a ruling goes by its round: its sign-off may carry
    // the order file's version, which did not move
    const redone = (order.records ?? []).some((m) => m.kind === 'make'
      && m.reworked && m.artifact === r.artifact && m.round === r.round);
    docs.set(r.artifact, { artifact: r.artifact,
      version: redone ? r.round : r.version ?? r.round,
      files: r.files ?? [] });
  }
  return [...docs.values()];
}

function makerOf(order, doc, row) {
  const made = (order.records ?? []).findLast((r) => r.kind === 'make'
    && r.artifact === doc.artifact);
  return made?.role ?? row.producer;
}

const versionOf = (r) => r.version ?? r.round;

/** Says of a hand-over whether it is confirmed and its document stands. */
function hadOf(order) {
  // ruled and not acted on is not confirmed
  // a ruling of "stands" that lifts nothing settles nothing
  const ids = new Set((order.talks ?? [])
    .filter((t) => !unsettled(t) && !keptRefused(t)).map((t) => t.id));
  return (h, reader) => ids.has(idOf(h, reader))
    && !against(order.talks, `${h.artifact}@${h.version}`).length;
}

/** The latest made, not yet signed, document of each artifact. */
function draftDocs(order) {
  const docs = new Map();
  for (const r of order.records ?? []) {
    if (r.kind !== 'make' || !r.files?.length || unsigned(order, r)) {
      continue;
    }
    docs.set(r.artifact, { artifact: r.artifact, version: versionOf(r),
      files: r.files });
  }
  return docs;
}

/** What `needs` of a row stand as for a user: the signed document, else
 * the draft where the row works from a draft. */
function docFor(order, row, need) {
  const signed = signedDocs(order).find((d) => d.artifact === need);
  const draft = (row.needs ?? []).some((n) => n.artifact === need
    && n.status === 'draft');
  return signed ?? (draft ? draftDocs(order).get(need) : undefined);
}

/** The drafts `agent` is about to build `artifact` from and has not yet
 * confirmed, as sources to say something on. */
export function draftSources(order, dir, artifact, agent) {
  const org = read('org/org.json');
  const row = loadLifecycle(ROOT, org).data.artifacts[artifact];
  const rows = read('org/artifacts.json').artifacts;
  const had = hadOf(order);
  const signed = new Set(signedDocs(order).map((d) => d.artifact));
  return (row?.needs ?? []).filter((n) => n.status === 'draft'
    && !signed.has(n.artifact)).flatMap((n) => {
    const d = draftDocs(order).get(n.artifact);
    if (!d) return [];
    const maker = makerOf(order, d, rows.find((a) => a.id === d.artifact)
      ?? {});
    const h = { ...d, at: `${d.artifact}@${d.version}`, maker };
    return maker === agent || had(h, agent) ? []
      : [{ ...h, text: textOf(dir, d) }];
  });
}

/** Every (document, user) of an order: whoever made something whose
 * lifecycle row needs the document used it, and confirms it. */
export function handOvers(order) {
  const org = read('org/org.json');
  const agents = new Set(org.agents.map((a) => a.id));
  const life = loadLifecycle(ROOT, org).data.artifacts;
  const rows = read('org/artifacts.json').artifacts;
  const out = new Map();
  for (const r of order.records ?? []) {
    if (r.kind !== 'make' || !life[r.artifact] || !agents.has(r.role)) {
      continue;
    }
    for (const need of heldNeeds(life[r.artifact], order)) {
      const d = docFor(order, life[r.artifact], need);
      if (!d) continue;
      const row = rows.find((a) => a.id === need);
      const h = { ...d, maker: makerOf(order, d, row ?? {}), reader: r.role };
      if (h.maker !== h.reader) out.set(idOf(h, h.reader), h);
    }
  }
  return [...out.values()];
}

/** Why hand-overs still hold the order; [] when every one is confirmed. */
export function handOverProblems(order) {
  const had = hadOf(order);
  return [...awaitsSign(order), ...handOvers(order)
    .filter((h) => !had(h, h.reader))
    .map((h) => `hand-over: ${h.reader} has not confirmed ${h.artifact} `
      + `v${h.version} (hand-overs)`)];
}

/** Records name files from where the tool ran, or beside the order. */
const found = (dir, f) => (fs.existsSync(path.resolve(f))
  ? path.resolve(f) : path.resolve(dir, f));

function textOf(dir, doc, most = TALK_CHARS) {
  return doc.files.map((f) =>
    `--- ${f} ---\n${fs.readFileSync(found(dir, f), 'utf8')}`).join('\n');
}

const jsonIn = (text) => JSON.parse(/\{[\s\S]*\}/.exec(text)?.[0] ?? 'null');

/** A seat's own call, on its own model and instructions, metered. */
export function seatCall(c, agent, task) {
  const model = read('org/runtime.json').models[agent];
  return withUsage({ job: c.job, root: c.jobsRoot, step: 'hand-over',
    role: agent, service: c.service }, () => withOrderFile(c.file,
    () => c.ask({ channel: 'hand-over', model, task,
      system: roleText(agent, null).skill }))).then((r) => r.text);
}

const askAll = (c, reader, list) => seatCall(c, reader,
  'These documents are handed to you. For each say whether you can use '
  + 'it for your work. Answer one JSON object: {"<name>":{"usable":true|'
  + `false,"words":"…"}}. ${holds('approval', 'question')}`
  + `\n\n${list.map((h) => `## ${h.artifact} v${h.version}\n${
    textOf(c.dir, h)}`).join('\n\n')}`);

const verdict = (got, name) => {
  const v = got?.[name];
  if (typeof v?.usable !== 'boolean') {
    throw new Error(`hand-over: no verdict on ${name}`);
  }
  return { settled: v.usable, words: v.words };
};

/** The talk of one hand-over, from the reader's first verdict on.
 * `hold`: file that verdict and ask no maker yet. */
function talkOf(c, talks, h, first, hold) {
  let seen = first;
  const about = (x) => `${h.artifact} v${h.version}\n${textOf(c.dir, h)}\n\n`
    + x.turns.map((t) => `${t.by}: ${t.text}`).join('\n');
  return settle(talks, { id: idOf(h, h.reader), channel: 'hand-over',
    opener: h.reader, answerer: h.maker, save: c.save,
    event: 'opener', material: () => textOf(c.dir, h),
    about: `${h.artifact} v${h.version} was handed to ${h.reader}.`,
    read: async (x) => {
      const v = seen ?? verdict(jsonIn(await seatCall(c, h.reader,
        `${about(x)}\n\nAnswer one JSON object: {"${h.artifact}":{"usable"`
        + `:true|false,"words":"…"}}. ${holds('approval', 'question')}`)),
      h.artifact);
      seen = undefined;
      return v;
    },
    again: (words, x) => (hold ? null : seatCall(c, h.maker,
      `${about(x)}\n\nAnswer the open question.`)),
    rule: (x) => seatCall(c, x.ruler, `${about(x)}\n\nRule on it. ${
      RULE_ASK}`),
    // one road a talk: a website document is made again by make
    act: PRODUCER[h.artifact] ? async () => LATER : nextRound(c, h, {
      record: textOf(c.dir, h, Infinity),
      write: (task) => seatCall(c, h.maker, task),
      check: (task) => seatCall(c, h.reader, task) }),
    lift: liftSeat((seat, task) => seatCall(c, seat, task)),
    have: (who, x) => seatCall(c, who, `${about(x)}\n\nThe `
      + `ruling: ${x.answer}\n${HAVE_ASK}`) });
}

/** One row for each objection a ruling could not lift; the row of a
 * version no longer handed over goes. */
function fileRows(c, order) {
  const now = new Set(handOvers(order).map((h) => idOf(h, h.reader)));
  const held = JSON.parse(fs.readFileSync(c.file, 'utf8'));
  // a lifted talk's row ends with it; a kill between, at the next run
  const gone = order.talks.filter((t) => t.channel === 'hand-over'
    && (!now.has(t.id) || t.lifted === true)).map((t) => t.id);
  if (rowsOff(held, gone)) {
    writeAtomic(c.file, `${JSON.stringify(held, null, 2)}\n`);
  }
  for (const t of order.talks) {
    if (now.has(t.id)) keptRefused(t, { file: c.file, job: c.job });
  }
  order.approvals = JSON.parse(fs.readFileSync(c.file, 'utf8')).approvals;
}

/** Runs every waiting hand-over of the order file and saves the talks.
 * `deps.ask` stands in for the model in a test; `deps.only`, a set of talk
 * ids, runs those talks and no other. */
export async function runHandOvers(file, opts = {}, deps = {}) {
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  order.talks ??= [];
  const c = { file, dir: path.dirname(path.resolve(file)),
    job: opts['job-number'], service: order.services?.[0] ?? 'website',
    jobsRoot: opts['jobs-root'] ?? process.env.MF_JOBS_ROOT,
    ask: deps.ask ?? orderAsk(claudeAsk, file),
    order,
    save: () => writeAtomic(file, `${JSON.stringify(order, null, 2)}\n`) };
  const had = hadOf(order);
  const waiting = handOvers(order).filter((h) => !had(h, h.reader)
    && (!deps.only || deps.only.has(idOf(h, h.reader))));
  for (const reader of new Set(waiting.map((h) => h.reader))) {
    const list = waiting.filter((h) => h.reader === reader);
    const fresh = list.filter((h) => !order.talks.some((t) =>
      t.id === idOf(h, reader)));
    const got = fresh.length ? jsonIn(await askAll(c, reader, fresh)) : null;
    // one call paid for every fresh verdict: all are on file first
    for (const h of fresh) {
      await talkOf(c, order.talks, h, verdict(got, h.artifact), true);
    }
    for (const h of list) await talkOf(c, order.talks, h);
  }
  fileRows(c, order);
  return handOverProblems(order);
}
