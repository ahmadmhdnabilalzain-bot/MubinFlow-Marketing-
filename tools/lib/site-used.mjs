// The hand-in of a document built by code carries its producer's own
// sentence on each document it was built from (4sm). The host names
// those still unsaid. The producing seat reads what it built beside
// them: code writes no sentence of its own. A source called wrong goes
// to its maker and back; a fact the client gave, a fault in its own
// document and silence hold the work for the Account Manager.
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { keyOf } from './site-seat.mjs';
import { bossTalk, verdictOf } from './talk-seat.mjs';
import { stopped } from './talk-ruling.mjs';
import { LATER, settle, TALK_CHARS } from './talks.mjs';

// the host's refusal names them; the real-host test ties the two
// (tools/site-used-wrong.test.mjs)
const ASK = /own sentence for (.+?): what you took/;
const ASKINGS = 3;
const CLIENT_GIVEN = new Set(['client-brief']);

export const shown = (body) => {
  const text = JSON.stringify(body);
  return text.length <= TALK_CHARS ? text
    : `${text.slice(0, TALK_CHARS)}\n[cut here: ${text.length} `
      + `characters, the first ${TALK_CHARS} shown]`;
};

async function sourceOf(w, at) {
  const [artifact, version] = at.split('@');
  const l = await w.store.list(w.client, 'document', (d) =>
    d.envelope.artifact === artifact
    && d.envelope.version === Number(version));
  const found = l.records?.[0]?.record;
  if (!found) throw new Error(`hand-over: ${at} cannot be read`);
  return { at, artifact, version: Number(version),
    maker: found.envelope.author, text: shown(found.body) };
}

/** `ctx.seat` (a test's stand-in) replaces the paid call. */
async function say(ctx, role, step, task) {
  if (ctx.seat) return ctx.seat({ step, role, task });
  const { seatCall } = await import('./hand-over.mjs');
  const { orderAsk } = await import('./order-context.mjs');
  const { claudeAsk } = await import('./claude-ask.mjs');
  return seatCall({ job: ctx.jobNumber, jobsRoot: ctx.jobsRoot,
    service: 'website', file: ctx.file,
    ask: ctx.ask ?? orderAsk(claudeAsk, ctx.file) }, role, task);
}

function hold(ctx, artifact, why) {
  ctx.order.waits = { ...ctx.order.waits, [artifact]: why };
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

/** The producer's answer: the one kept, else asked, every asking on
 * record before it is paid; undefined once all are used up. */
async function spoken(ctx, agent, artifact, names, task) {
  const file = path.join(ctx.cacheDir,
    `used-${artifact}-${keyOf(`${agent}\n${task}`)}.json`);
  const kept = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, 'utf8')) : { asked: 0 };
  fs.mkdirSync(ctx.cacheDir, { recursive: true });
  while (!kept.answer && kept.asked < ASKINGS) {
    kept.asked += 1;
    writeAtomic(file, `${JSON.stringify(kept)}\n`);
    kept.answer = read(await say(ctx, agent, `used-${artifact}`, task),
      names);
    writeAtomic(file, `${JSON.stringify(kept, null, 2)}\n`);
  }
  return kept.answer;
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

/** The producer's sentence, on the order as that hand-over's confirmed
 * talk: delivery does not ask for it again. */
async function onOrder(ctx, agent, source, words) {
  const talks = ctx.order.talks ??= [];
  if (talks.some((t) => t.id === handOver(source, agent))) return;
  await settle(talks, { id: handOver(source, agent), channel: 'hand-over',
    opener: agent, answerer: source.maker, save: ctx.save, event: 'opener',
    about: `${source.at} was handed to ${agent}.`,
    read: async () => ({ settled: true, words }),
    again: async () => LATER });
}

// an answer that leaves the doubt standing: the producer's reading of it
// cannot close the talk
const AGREED = ' agrees it is wrong: ';
const UNREAD = ' gave no readable answer';

/** The maker's answer to a doubt, in its own words, and whether it
 * agrees; three askings at most. */
async function answerOf(ctx, source, told) {
  for (let n = 0; n < ASKINGS; n += 1) {
    const text = await say(ctx, source.maker, 'used-answer', 'A colleague '
      + `questions your document.\n\n${told}\n\nAnswer one JSON object: `
      + '{"wrong":true|false (true: the point is right and your document '
      + 'must be corrected),"words":"your answer"}.');
    let got;
    try { got = JSON.parse(/\{[\s\S]*\}/.exec(text)?.[0] ?? 'null'); }
    catch { got = null; }
    const words = String(got?.words ?? '').trim();
    if (typeof got?.wrong === 'boolean' && words) {
      return got.wrong ? `${source.maker}${AGREED}${words}` : words;
    }
  }
  return `${source.maker}${UNREAD} in ${ASKINGS} askings`;
}

const blocks = (answer) => String(answer).includes(AGREED)
  || String(answer).includes(UNREAD);

const ruledWhy = (talk) => {
  const ruling = talk.turns.findLast((x) => x.kind === 'ruling');
  return `${ruling.by} ruled it must be corrected: ${ruling.text}`;
};

/** What was already said against this version of a source, whatever the
 * producer says now: `why` a ruling holds it, for every user of it, or
 * `doubt`, its own talk still to be ended. */
function standing(talks, source, agent) {
  const against = talks.find((t) =>
    t.id.startsWith(`hand-over/${source.at}>`) && stopped(t));
  if (against) return { why: ruledWhy(against) };
  const base = handOver(source, agent);
  return { doubt: talks.find((t) => t.state !== 'confirmed'
    && (t.id === base || t.id.startsWith(`${base}#`)))?.question };
}

/** The doubt to the source's maker and back until the producer confirms
 * (three rounds, then the manager): `{ words }`, the producer's last, or
 * `{ why }` the source may not be built on. */
async function talked(ctx, agent, source, doubt) {
  const told = `${source.at}\n${source.text}`;
  const turns = (t) => t.turns.map((x) => `${x.by}: ${x.text}`).join('\n');
  const talks = ctx.order.talks ??= [];
  const talk = await settle(talks, {
    id: idFor(talks, source, agent, doubt),
    channel: 'hand-over', opener: agent, answerer: source.maker,
    about: doubt, save: ctx.save,
    again: (_q, t) => answerOf(ctx, source, `${told}\n\n${turns(t)}`),
    read: async (t) => (blocks(t.answer) ? LATER
      : verdictOf(await say(ctx, agent, 'used-read',
        `${told}\n\n${turns(t)}\n\nAnswer one JSON object: {"settled":`
        + 'true|false,"words":"one line: what you now take from it, or '
        + 'what is still wrong"}.'))),
    // no new version is filed on this road: a ruling against it stops
    act: null,
    ...bossTalk((role, step, task) => say(ctx, role, `used-${step}`,
      task)) });
  if (talk.stands === false) return { why: ruledWhy(talk) };
  if (talk.state !== 'confirmed') {
    return { why: blocks(talk.answer) ? talk.answer
      : 'the talk with its maker is not confirmed' };
  }
  return { words: talk.turns.findLast((x) => x.by === agent).text };
}

const BUILT = (artifact, document) => ({ head: `You built ${artifact}; `
  + 'it goes out in your name. Read it beside the documents it was built '
  + 'from. For each say in one sentence of your own what you took from it',
own: ' Then say whether your own document says what they say.',
mine: `## your ${artifact}\n${shown(document.body)}\n\n` });
const BEFORE = (artifact) => ({ head: `You are about to build ${artifact} `
  + 'from these drafts. For each say in one sentence of your own that you '
  + 'have it and what you take from it', own: '', mine: '' });

/** `document` null: the work is not built yet. */
const taskOf = (artifact, document, sources) => {
  const t = document ? BUILT(artifact, document) : BEFORE(artifact);
  return `${t.head}, or \`wrong\` true and what is wrong in it.${t.own} `
    + 'Answer one JSON object: {"<name@version>":{"words":"one sentence",'
    + '"wrong":false},"own":{"wrong":false,"words":"what is wrong in yours, '
    + `if true"}}.\n\n${t.mine}${
      sources.map((s) => `## ${s.at}\n${s.text}`).join('\n\n')}`;
};

/** `{ rows }`, one for each source in the producer's words, or
 * `{ hold }`: why the work waits, written on the order. */
export async function producerSays(ctx, artifact, agent, document,
  sources) {
  const names = sources.map((s) => s.at);
  const got = await spoken(ctx, agent, artifact, names,
    taskOf(artifact, document, sources));
  const tell = `for the Account Manager: ${agent}`;
  if (!got) {
    return hold(ctx, artifact, `${tell} gave no sentence on ${
      names.join(', ')} in ${ASKINGS} askings (${artifact})`);
  }
  if (got.own.wrong) {
    return hold(ctx, artifact, `${tell} says its own ${artifact} is `
      + `wrong: ${got.own.words}`);
  }
  const given = got.said.find((s, i) => s.wrong
    && CLIENT_GIVEN.has(sources[i].artifact));
  if (given) {
    return hold(ctx, artifact, `${tell} says a fact the client gave is `
      + `wrong (${given.at}): ${given.words}`);
  }
  const rows = [];
  for (const [i, said] of got.said.entries()) {
    const { artifact: name, version } = sources[i];
    const before = standing(ctx.order.talks ?? [], sources[i], agent);
    const doubt = before.doubt ?? (said.wrong ? said.words : undefined);
    const { words, why } = before.why || !doubt
      ? { words: said.words, why: before.why }
      : await talked(ctx, agent, sources[i], doubt);
    if (why) {
      return hold(ctx, artifact, `${tell} may not build on ${said.at} `
        + `(${doubt ?? said.words}); ${why}`);
    }
    await onOrder(ctx, agent, sources[i], words);
    rows.push({ ref: { artifact: name, version }, words });
  }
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
