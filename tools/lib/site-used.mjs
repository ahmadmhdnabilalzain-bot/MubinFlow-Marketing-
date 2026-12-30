// The hand-in of a document built by code carries its producer's own
// sentence on each document it was built from (4sm). The host names
// those still unsaid. The producing seat reads what it built beside
// them: code writes no sentence of its own. A source called wrong goes
// to its maker and back; a fact the client gave, a fault in its own
// document and silence hold the work for the Account Manager.
import { atHome } from './talk-home.mjs';
import { later } from './talk-outcome.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { askOrSilent } from './talk-ask.mjs';
import { PRODUCER } from './site-doc-frame.mjs';
import { askerSigns } from './hand-over-round.mjs';
import { silentRow } from './silent-row.mjs';
import { ASKINGS, askedFor } from './site-used-asks.mjs';
import { fileSource, replaced, sourceRemake, unmade }
  from './site-used-remake.mjs';
import { rowOn, rowsOff } from './held-file.mjs';
import { keyOf } from './site-seat.mjs';
import { bossTalk, verdictOf } from './talk-seat.mjs';
<<<<<<< HEAD
import { against, AGREED, disowned, UNREAD } from './talk-ruling.mjs';
import { LATER, settle } from './talks.mjs';
import { holds } from './talk-say.mjs';
||||||| merged common ancestors
import { against, AGREED, UNREAD } from './talk-ruling.mjs';
import { LATER, settle, TALK_CHARS } from './talks.mjs';
=======
import { against, AGREED, UNREAD } from './talk-ruling.mjs';
import { LATER, settle } from './talks.mjs';
>>>>>>> origin/claude/w-fourth-join

// the host's refusal names them; the real-host test ties the two
// (tools/site-used-wrong.test.mjs)
const ASK = /own sentence for (.+?): what you took/;
const PART = 100_000;
const CLIENT_GIVEN = new Set(['client-brief']);

<<<<<<< HEAD
/** A source document whole; one over PART is given in numbered parts,
 * every part in the same task. */
export const sourceText = (body) => {
  const text = JSON.stringify(body);
  if (text.length <= PART) return text;
  const n = Math.ceil(text.length / PART);
  return Array.from({ length: n }, (_, i) => `[part ${i + 1} of ${n}]\n${
    text.slice(i * PART, (i + 1) * PART)}`).join('\n');
};
||||||| merged common ancestors
export const shown = (body) => {
  const text = JSON.stringify(body);
  return text.length <= TALK_CHARS ? text
    : `${text.slice(0, TALK_CHARS)}\n[cut here: ${text.length} `
      + `characters, the first ${TALK_CHARS} shown]`;
};
=======
export const shown = (body) => JSON.stringify(body);
>>>>>>> origin/claude/w-fourth-join

/** The stored document's next version, filed once. */
async function keepVersion(w, found, artifact, version, body) {
  const next = version + 1;
  const had = await w.store.list(w.client, 'document', (d) =>
    d.envelope.artifact === artifact && d.envelope.version === next);
  if (had.records?.length) return;
  const made = await w.store.create(w.client, 'document', { ...found,
    body,
    envelope: { ...found.envelope, version: next, reviews: [],
      status: askerSigns(artifact) ? 'signed-off' : 'in-review' } });
  if (!made.ok) {
    throw new Error(`${artifact} v${next} was not stored: ${made.message}`);
  }
}

async function sourceOf(w, at) {
  const [artifact, version] = at.split('@');
  const l = await w.store.list(w.client, 'document', (d) =>
    d.envelope.artifact === artifact
    && d.envelope.version === Number(version));
  const found = l.records?.[0]?.record;
  if (!found) throw new Error(`hand-over: ${at} cannot be read`);
  return { at, artifact, version: Number(version),
    maker: found.envelope.author, text: sourceText(found.body),
    body: found.body,
    keep: (body) => keepVersion(w, found, artifact, Number(version), body) };
}

/** `ctx.seat` (a test's stand-in) replaces the paid call. */
export async function say(ctx, role, step, task) {
  if (ctx.seat) return ctx.seat({ work: step, step, role, task });
  const { seatCall } = await import('./hand-over.mjs');
  const { orderAsk } = await import('./order-context.mjs');
  const { claudeAsk } = await import('./claude-ask.mjs');
  return seatCall({ job: ctx.jobNumber, jobsRoot: ctx.jobsRoot,
    service: 'website', file: ctx.file,
    ask: ctx.ask ?? orderAsk(claudeAsk, ctx.file) }, role, task);
}

function hold(ctx, artifact, why, seat, matter = `used/${artifact}`,
  clocked = false) {
  ctx.order.waits = { ...ctx.order.waits, [artifact]: why };
  // said for the Account Manager: the row the host tells them from
  const row = {
    order: ctx.jobNumber ?? ctx.order.jobNumber ?? ctx.orderNumber
      ?? ctx.order.orderId,
    matter, seat, why };
  if (clocked) rowOn(ctx.order, silentRow(row));
  else rowOn(ctx.order, row);
  ctx.save();
  return { hold: why };
}

/** The answer in its whole shape, or undefined. */
function read(text, names) {
  let got;
  try { got = JSON.parse(/\{[\s\S]*\}/.exec(text)?.[0] ?? 'null'); }
  catch { return undefined; }
  const words = (x) => String(x?.words ?? '').trim();
  const own = got?.own;
  if (typeof own?.wrong !== 'boolean' || (own.wrong && !words(own))
    || names.some((at) => !words(got[at])
      || typeof got[at].wrong !== 'boolean')) return undefined;
  return { own: { wrong: own.wrong, words: words(own) },
    said: names.map((at) => ({ at, words: words(got[at]),
      wrong: got[at].wrong })) };
}

/** The producer's answer: the one kept, else asked (site-used-asks.mjs). */
function spoken(ctx, agent, artifact, names, task) {
  const file = path.join(ctx.cacheDir,
    `used-${artifact}-${keyOf(`${agent}\n${task}`)}.json`);
  return askedFor({ file, order: ctx.order, matter: `used/${artifact}` },
    async () => read(await say(ctx, agent, `used-${artifact}`, task), names));
}

const handOver = (source, agent) => `hand-over/${source.at}>${agent}`;

/** The hand-over's id, as delivery reads it; a second matter on the same
 * version takes the next number. */
function idFor(talks, source, agent, doubt) {
  const base = handOver(source, agent);
  const all = talks.filter((t) => t.id === base
    || t.id.startsWith(`${base}#`));
  return all.find((t) => t.question === doubt)?.id
    ?? (all.length ? `${base}#${all.length + 1}` : base);
}

/** What the note of a hand-over says: no dispute of anyone's. */
const noteAbout = (source, agent) => `${source.at} was handed to ${agent}.`;

/** The producer's sentence, on the order as that hand-over's confirmed
 * talk: delivery does not ask for it again. A note a stopped run left
 * half filed is finished. */
async function onOrder(ctx, agent, source, words) {
  const talks = ctx.order.talks ??= [];
  const had = talks.find((t) => t.id === handOver(source, agent));
  if (had && (had.state === 'confirmed'
    || had.question !== noteAbout(source, agent))) return;
  return settle(talks, { id: handOver(source, agent), channel: 'hand-over',
    opener: agent, answerer: source.maker, save: ctx.save, event: 'opener',
    material: () => source.text,
    about: noteAbout(source, agent),
    read: async () => ({ settled: true, words }),
    again: async () => LATER });
}

/** What the talk has said so far, as a seat reads it. */
const heard = (source, t) => `${source.at}\n${source.text}\n\n${
  t.turns.map((x) => `${x.by}: ${x.text}`).join('\n')}`;

/** The maker's answer to a doubt, in its own words, and whether it
 * agrees; three askings at most, undefined where none could be read. */
async function answerOf(ctx, source, t) {
  for (let n = 0; n < ASKINGS; n += 1) {
    const text = await say(ctx, source.maker, 'used-answer', 'A colleague '
      + `questions your document.\n\n${heard(source, t)}\n\nAnswer one `
      + 'JSON object: {"wrong":true|false (true: the point is right and '
      + 'your document must be corrected),"words":"your answer"}.');
    let got;
    try { got = JSON.parse(/\{[\s\S]*\}/.exec(text)?.[0] ?? 'null'); }
    catch { got = null; }
    const words = String(got?.words ?? '').trim();
    if (typeof got?.wrong === 'boolean' && words) {
      return { wrong: got.wrong, words };
    }
  }
}

/** The maker's turn: its own words. What code makes of its answer is an
 * event beside them, and nothing more is asked of it after that. */
async function makerSays(ctx, source, t) {
  if (disowned(t)) return LATER;
  const got = await answerOf(ctx, source, t);
  const fact = !got ? `${source.maker}${UNREAD} in ${ASKINGS} askings`
    : got.wrong && `${source.maker}${AGREED}${got.words}`;
  if (fact) {
    t.turns.push({ by: t.to, kind: 'event', text: fact,
      at: new Date().toISOString() });
    await ctx.save?.();
  }
  return got?.words ?? LATER;
}

/** The producer's own dispute on a source, still to be ended. */
const openDoubt = (talks, source, agent) => {
  const base = handOver(source, agent);
  return talks.find((t) => t.state !== 'confirmed'
    && t.question !== noteAbout(source, agent)
    && (t.id === base || t.id.startsWith(`${base}#`)));
};

const readable = (text) => {
  try { return verdictOf(text); } catch { return undefined; }
};

/** The doubt to the source's maker and back until the producer confirms
 * (three rounds, then the manager): `{ words }`, the producer's last, or
 * `{ why }` the source may not be built on. */
async function talked(ctx, agent, source, doubt) {
  const talks = atHome(ctx.order.talks ??= [],
    { on: ctx.order, job: ctx.jobNumber });
  // a website document is made again by make (site-ruled.mjs); any
  // other source is rewritten by its maker here
  const act = PRODUCER[source.artifact]
    ? async () => later('the next version is waited for')
    : sourceRemake(ctx, agent, source, (role, step, task) =>
      say(ctx, role, step, task));
  const id = idFor(talks, source, agent, doubt);
  act.wake?.(talks, id);
  const talk = await settle(talks, {
    id,
    channel: 'hand-over', opener: agent, answerer: source.maker,
    about: doubt, save: ctx.save, material: () => source.text,
    again: (_q, now) => makerSays(ctx, source, now),
    // neither settled nor open is no answer: asked again, then held
    read: async (t) => (disowned(t) ? LATER : askOrSilent(t, t.asker,
      () => say(ctx, agent, 'used-read', `${heard(source, t)}\n\nAnswer `
        + 'one JSON object: {"settled":true|false,"words":"…"}. '
        + holds('approval', 'change')), readable, ctx.save)),
    act,
    ...bossTalk((role, step, task) => say(ctx, role, `used-${step}`,
      task)) });
  await act.told?.(talks, talk.id);
  const [why] = against([talk], source.at);
  if (why) return { why };
  if (talk.state !== 'confirmed') {
    return { why: 'the talk with its maker is not confirmed' };
  }
  return { words: talk.turns.findLast((x) => x.by === agent).text };
}

const BUILT = (artifact, document) => ({ head: `You built ${artifact}; `
  + 'it goes out in your name. Read it beside the documents it was built '
  + 'from. For each say in your own words, in full, what you took from it',
own: ' Then say whether your own document says what they say.',
mine: `## your ${artifact}\n${sourceText(document.body)}\n\n` });
const BEFORE = (artifact) => ({ head: `You are about to build ${artifact} `
  + 'from these drafts. For each say in your own words, in full, that you '
  + 'have it and what you take from it', own: '', mine: '' });

/** `document` null: the work is not built yet. */
const taskOf = (artifact, document, sources) => {
  const t = document ? BUILT(artifact, document) : BEFORE(artifact);
  return `${t.head}, or \`wrong\` true and what is wrong in it.${t.own} `
    + 'Answer one JSON object: {"<name@version>":{"words":"…",'
    + '"wrong":false},"own":{"wrong":false,"words":"what is wrong in yours, '
    + `if true"}}. ${holds('approval', 'change')}\n\n${t.mine}${
      sources.map((s) => `## ${s.at}\n${s.text}`).join('\n\n')}`;
};

/** `{ rows }`, one for each source in the producer's words, or
 * `{ hold }`: why the work waits, written on the order. */
export async function producerSays(ctx, artifact, agent, document,
  sources) {
  const names = sources.map((s) => s.at);
  const asked = await spoken(ctx, agent, artifact, names,
    taskOf(artifact, document, sources));
  const tell = `for the Account Manager: ${agent}`;
  if (asked.silent) {
    return hold(ctx, artifact, `${tell} gave no answer on ${artifact} (${
      asked.silent}); the clock asks again`, agent, undefined, true);
  }
  if (asked.spent) {
    // a silence before may have left a clocked row: this one has none
    rowsOff(ctx.order, [`used/${artifact}`]);
    const held = hold(ctx, artifact, `${tell} gave no sentence on ${
      names.join(', ')} in ${ASKINGS} askings (${artifact}). A go-on on `
      + 'this row asks three times anew; words alone ask nothing', agent);
    asked.spent();
    return held;
  }
  const got = asked.answer;
  if (got.own.wrong) {
    return hold(ctx, artifact, `${tell} says its own ${artifact} is `
      + `wrong: ${got.own.words}`, agent);
  }
  const given = got.said.find((s, i) => s.wrong
    && CLIENT_GIVEN.has(sources[i].artifact));
  if (given) {
    return hold(ctx, artifact, `${tell} says a fact the client gave is `
      + `wrong (${given.at}): ${given.words}`, agent);
  }
  const rows = [];
  for (const [i, said] of got.said.entries()) {
    const { artifact: name, version } = sources[i];
    const talks = ctx.order.talks ?? [];
    const base = handOver(sources[i], agent);
    // a ruling is against the version, whoever reads it
    const gone = async () => {
      const t = replaced(ctx.order.talks ?? [], said.at);
      if (!t) return undefined;
      const signed = await fileSource(ctx, agent, sources[i], t);
      return hold(ctx, artifact, `${tell} may not build on ${said.at}: its `
        + `maker gave a new version on a ruling; ${signed
          ? 'the next run reads it' : 'it is not yet signed off'}`, agent,
      `hand-over/${said.at}>${agent}`);
    };
    const stale = await gone();
    if (stale) return stale;
    // a ruled source its maker has still to meet is taken up again
    const owed = PRODUCER[name] ? undefined : unmade(talks, base);
    const [refused] = owed ? [] : against(talks, said.at);
    const doubt = (owed ?? openDoubt(talks, sources[i], agent))?.question
      ?? (said.wrong ? said.words : undefined);
    const { words, why } = refused || !doubt
      ? { words: said.words, why: refused }
      : await talked(ctx, agent, sources[i], doubt);
    const late = await gone();
    if (late) return late;
    if (why) {
      // a talk still to be ended gives the row its name, so that a release
      // of the row reopens it
      return hold(ctx, artifact, `${tell} may not build on ${said.at} `
        + `(${doubt ?? said.words}); ${why}`, agent,
      (owed ?? openDoubt(ctx.order.talks ?? [], sources[i], agent)
        ?? unmade(ctx.order.talks ?? [], base))?.id);
    }
    await onOrder(ctx, agent, sources[i], words);
    rows.push({ ref: { artifact: name, version }, words });
  }
  // it goes on: an earlier hold's row is no longer true
  if (rowsOff(ctx.order, [`used/${artifact}`,
    ...sources.map((x) => handOver(x, agent))])) ctx.save();
  return { rows };
}

/** The same for a hand-in the host refused for want of those rows; no
 * rows where the refusal asks for none. */
export async function usedRows(ctx, w, artifact, agent, faults, document) {
  const found = ASK.exec(faults.join(' '));
  if (!found) return { rows: [] };
  const sources = [];
  for (const at of found[1].split(', ')) sources.push(await sourceOf(w, at));
  return producerSays(ctx, artifact, agent, document, sources);
}
