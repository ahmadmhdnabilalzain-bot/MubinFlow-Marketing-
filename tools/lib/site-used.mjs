// The hand-in of a document built by code carries its producer's own
// sentence on each document it was built from (4sm). The host names
// those still unsaid; the producing seat is asked, in one call, and
// code writes no sentence of its own.
import { TALK_CHARS } from './talks.mjs';

const ASK = /own sentence for (.+?): what you took/;

async function textOf(w, at) {
  const [artifact, version] = at.split('@');
  const l = await w.store.list(w.client, 'document', (d) =>
    d.envelope.artifact === artifact
    && d.envelope.version === Number(version));
  const body = l.records?.[0]?.record.body;
  if (!body) throw new Error(`hand-over: ${at} cannot be read`);
  return `## ${at}\n${JSON.stringify(body).slice(0, TALK_CHARS)}`;
}

/** `ctx.seat` (a test's stand-in) replaces the paid call. */
async function ask(ctx, agent, artifact, task) {
  const spec = { step: `used-${artifact}`, role: agent, task };
  if (ctx.seat) return ctx.seat(spec);
  const { seatCall } = await import('./hand-over.mjs');
  return seatCall({ job: ctx.jobNumber, jobsRoot: ctx.jobsRoot,
    service: 'website', file: ctx.file, ask: ctx.ask }, agent, task);
}

const answers = (text) => JSON.parse(/\{[\s\S]*\}/.exec(text)?.[0] ?? '{}');

/** The `used` rows the hand-in still needs, or [] when the refusal asks
 * for none or the seat did not speak for every document. */
export async function usedRows(ctx, w, artifact, agent, faults) {
  const found = ASK.exec(faults.join(' '));
  if (!found) return [];
  const names = found[1].split(', ');
  const docs = [];
  for (const at of names) docs.push(await textOf(w, at));
  const got = answers(await ask(ctx, agent, artifact,
    `You built ${artifact} from these documents. For each say in one `
    + 'sentence of your own what you took from it, or that it is wrong '
    + 'and what is wrong. Answer one JSON object: {"<name@version>":'
    + `{"words":"one sentence","wrong":false}}.\n\n${docs.join('\n\n')}`));
  const rows = names.map((at) => {
    const [name, version] = at.split('@');
    const { words, wrong } = got[at] ?? {};
    return { ref: { artifact: name, version: Number(version) }, words,
      ...(wrong === true ? { wrong: true } : {}) };
  });
  return rows.every((r) => r.words?.trim()) ? rows : [];
}
