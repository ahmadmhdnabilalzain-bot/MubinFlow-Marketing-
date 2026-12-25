// The hand-in of a document built by code carries its producer's own
// sentence on each document it was built from (4sm). The host names
// those still unsaid; the producing seat is asked, in one call, and
// code writes no sentence of its own.
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { keyOf } from './site-seat.mjs';
import { TALK_CHARS } from './talks.mjs';

const ASK = /own sentence for (.+?): what you took/;

/** What the document's maker has said on this producer's doubt. */
async function answered(w, agent, at) {
  const [artifact, version] = at.split('@');
  const l = await w.store.list(w.client, 'consult', (t) =>
    t.channel === 'hand-over' && t.opener === agent
    && t.ref?.artifact === artifact && t.ref.version === Number(version));
  return (l.records ?? []).flatMap((r) => r.record.turns ?? [])
    .filter((t) => t.by !== agent && t.kind !== 'opener')
    .map((t) => `${t.by}: ${t.text}`);
}

async function textOf(w, agent, at) {
  const [artifact, version] = at.split('@');
  const l = await w.store.list(w.client, 'document', (d) =>
    d.envelope.artifact === artifact
    && d.envelope.version === Number(version));
  const body = l.records?.[0]?.record.body;
  if (!body) throw new Error(`hand-over: ${at} cannot be read`);
  const talk = await answered(w, agent, at);
  return [`## ${at}`, JSON.stringify(body).slice(0, TALK_CHARS), ...talk]
    .join('\n');
}

/** `ctx.seat` (a test's stand-in) replaces the paid call. */
async function ask(ctx, agent, artifact, task) {
  const spec = { step: `used-${artifact}`, role: agent, task };
  if (ctx.seat) return ctx.seat(spec);
  const { seatCall } = await import('./hand-over.mjs');
  const { orderAsk } = await import('./order-context.mjs');
  const { claudeAsk } = await import('./claude-ask.mjs');
  return seatCall({ job: ctx.jobNumber, jobsRoot: ctx.jobsRoot,
    service: 'website', file: ctx.file,
    ask: ctx.ask ?? orderAsk(claudeAsk, ctx.file) }, agent, task);
}

const answers = (text) => {
  try { return JSON.parse(/\{[\s\S]*\}/.exec(text)?.[0] ?? '{}'); }
  catch { return {}; }
};

const rowsOf = (names, got) => names.map((at) => {
  const [name, version] = at.split('@');
  const { words, wrong } = got[at] ?? {};
  return { ref: { artifact: name, version: Number(version) },
    words: String(words ?? '').trim(),
    ...(wrong === true ? { wrong: true } : {}) };
});

/** The producer's rows: the answer kept from an earlier run, else one
 * call, asked once more when it does not speak for every document. */
async function spoken(ctx, agent, artifact, names, task) {
  const kept = path.join(ctx.cacheDir,
    `used-${artifact}-${keyOf(`${agent}\n${task}`)}.json`);
  if (fs.existsSync(kept)) return JSON.parse(fs.readFileSync(kept, 'utf8'));
  for (let n = 0; n < 2; n += 1) {
    const rows = rowsOf(names, answers(await ask(ctx, agent, artifact, task)));
    if (rows.some((r) => !r.words)) continue;
    fs.mkdirSync(ctx.cacheDir, { recursive: true });
    writeAtomic(kept, `${JSON.stringify(rows, null, 2)}\n`);
    return rows;
  }
  throw new Error(`hand-over: ${agent} gave no sentence on ${
    names.join(', ')}, asked twice (${artifact})`);
}

/** The `used` rows the hand-in still needs, or [] when the refusal asks
 * for none. */
export async function usedRows(ctx, w, artifact, agent, faults) {
  const found = ASK.exec(faults.join(' '));
  if (!found) return [];
  const names = found[1].split(', ');
  const docs = [];
  for (const at of names) docs.push(await textOf(w, agent, at));
  return spoken(ctx, agent, artifact, names,
    `You built ${artifact} from these documents. For each say in one `
    + 'sentence of your own what you took from it, or that it is wrong '
    + 'and what is wrong. Answer one JSON object: {"<name@version>":'
    + `{"words":"one sentence","wrong":false}}.\n\n${docs.join('\n\n')}`);
}
