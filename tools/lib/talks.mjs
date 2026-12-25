// The talks of the tools road, by the one rule of the app (engine
// talks.ts). A record keeps its talks in `talks`; while one is not
// confirmed the step is not done and nothing of it is delivered.
//
// A channel is a few lines: `settle(record.talks ??= [], { id, channel,
// opener, answerer, about, answer, read, again, rule, have })`. Every
// function is the seat's own call; nothing is confirmed in its place.
//   read(talk, answer)  the opener, shown the answer: { settled, words }
//   again(words, talk)  the answerer answers what is still open
//   rule(talk)          the manager above both, after three rounds
//   have(who, talk)     each side, shown the ruling, confirms having it
import fs from 'node:fs';
import { tsImport } from 'tsx/esm/api';

const ORG = new URL('../../org/org.json', import.meta.url);
export const onRoster = (id) => JSON.parse(fs.readFileSync(ORG, 'utf8'))
  .agents.some((a) => a.id === id);

let loaded;
const rules = () => (loaded ??= tsImport(
  '../../packages/engine/src/marketing/talks.ts', import.meta.url));

/** Why talks still hold the work; [] when every one is confirmed. */
export const talkProblems = (talks) => (talks ?? [])
  .filter((t) => t.state !== 'confirmed')
  .map((t) => `talk ${t.id}: ${t.asker} with ${t.to} is ${t.state}, not `
    + 'confirmed');

const words = (v, what) => {
  if (typeof v !== 'string' || v.trim() === '') {
    throw new Error(`talk: ${what} gave no words`);
  }
  return v.trim().slice(0, 600);
};

async function opened(r, talks, spec, at) {
  const had = talks.findIndex((t) => t.id === spec.id);
  if (had >= 0) return had;
  for (const id of [spec.opener, spec.answerer]) {
    if (!onRoster(id)) {
      throw new Error(`talk ${spec.id}: ${id} is not on the roster`);
    }
  }
  talks.push(r.marketingTalkOpen({ id: spec.id, client: spec.client ?? 'us',
    channel: spec.channel, opener: spec.opener, to: spec.answerer,
    question: words(spec.about, 'about'),
    answered: words(spec.answer, 'answer') }, at()));
  return talks.length - 1;
}

/** The one next move of a talk, made by the seat it waits for. */
async function move(r, t, spec, at) {
  const ruled = (t.turns ?? []).some((x) => x.kind === 'ruling');
  if (t.ruler && !ruled) {
    return r.marketingTalkRule(t, t.ruler, words(await spec.rule(t),
      'the ruling'), at());
  }
  const who = r.marketingTalkWaits(t)[0];
  if (t.ruler) {
    return r.marketingTalkConfirm(t, who, words(await spec.have(who, t),
      who), at());
  }
  if (t.state === 'open') {
    const open = t.turns.at(-1).text;
    return r.marketingTalkAnswer(t, t.to, words(await spec.again(open, t),
      t.to), at());
  }
  const v = await spec.read(t, t.answer);
  if (typeof v?.settled !== 'boolean') {
    throw new Error('talk: the opener did not say settled or not');
  }
  return v.settled
    ? r.marketingTalkConfirm(t, t.asker, words(v.words, t.asker), at())
    : r.marketingTalkAgain(t, t.asker, words(v.words, t.asker), at());
}

/** Runs one talk to its confirmation. It is kept in `talks` after each
 * move, so a run that fails is taken up where it stopped. */
export async function settle(talks, spec,
  at = () => new Date().toISOString()) {
  const r = await rules();
  const i = await opened(r, talks, spec, at);
  while (talks[i].state !== 'confirmed') {
    const m = await move(r, talks[i], spec, at);
    if (!m.ok) throw new Error(`talk ${spec.id}: ${m.why}`);
    talks[i] = m.talk;
    spec.save?.();
  }
  return talks[i];
}
