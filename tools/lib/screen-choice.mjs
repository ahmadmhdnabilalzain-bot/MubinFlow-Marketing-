// Which screens a site's picture shows. The creative director looks at
// every screen on file and picks the views from which a stranger would
// say what the product does; a second agent, shown only those pictures,
// says it; a third holds the words to the product's record. A wrong or
// vague reading sends the choice back. No code judges a screen by a word.
// A reading not passed is a talk: the checker's reason, the director's
// next choice, and only the checker confirms; after three the manager
// rules. The director takes the reading, or asks again
// (org/talk-channels.json).
import { keptRefused } from './lift-gate.mjs';
import { alike, ruledWork } from './talk-baseline.mjs';
import { ruledStop, upSeats } from './judge-talk.mjs';
import { filedAs } from './talk-seats.mjs';
import { seatTalk } from './talk-say.mjs';
import { aloneOf } from './strict-answer.mjs';
import { settle, talkProblems } from './talks.mjs';

export const SEATS = { choose: 'creative-director',
  read: 'quality-reviewer', check: 'marketing-strategist' };

const list = (v) => (Array.isArray(v) ? v : []);
/** The answer's object said alone, else nothing: a quoted form is none. */
const json = (text) => aloneOf(String(text)) ?? {};

const chooseTask = (p, back) => `Look at every screen of ${p.name}. It `
  + `${p.does}. Choose one view, or up to three shown in turn, from which `
  + 'a stranger would say what the system does: each whole or nearly '
  + 'whole, with real work in it.'
  + (back ? ` The last choice failed: ${back}. Choose again.` : '')
  + ' Answer JSON only: {"views":["<screen id>"],"why":"..."}';
const READ = 'You have never seen this software. From these pictures '
  + 'alone, say what the system does and for whom. Answer JSON only: '
  + '{"says":"..."}';
const checkTask = (p, says) => `The product ${p.does}. A stranger shown `
  + `its screens said: "${says}". Is that right, wrong or vague? Answer `
  + 'JSON only: {"verdict":"right|wrong|vague","why":"..."}';

/** The director's answer to `task`: filed before anyone reads it, so a
 * run that stops in the reading does not choose again. */
async function choice(p, ask, task, held) {
  if (held.choosing?.task === task) return held.choosing.answer;
  const all = p.screens.map((s) => ({ name: `${s.id}.${s.ext ?? 'png'}`,
    bytes: s.bytes }));
  const answer = (await ask({ channel: 'screen-choice', seat: 'choose',
    task, files: all })).text;
  held.choosing = { task, answer };
  await held.save?.();
  return answer;
}

/** One choice and its blind reading. */
async function round(p, ask, held, back) {
  const answer = await choice(p, ask, chooseTask(p, back), held);
  const got = json(answer);
  // a screen named by its file name is that screen
  const views = list(got.views).map((v) => String(v)
    .replace(/\.(png|webp|jpe?g)$/i, '')).filter((id) => p.screens
    .some((s) => s.id === id)).slice(0, 3);
  if (!views.length) {
    delete held.choosing;
    return { views, answer, why: got.why, verdict: 'wrong', says: '',
      reason: 'no screen on file was chosen' };
  }
  const shown = views.map((id, n) => {
    const s = p.screens.find((x) => x.id === id);
    return { name: `view-${n + 1}.${s.ext ?? 'png'}`, bytes: s.bytes };
  });
  const { says = '' } = json((await ask({ channel: 'screen-choice',
    seat: 'read', task: READ, files: shown })).text);
  const check = json((await ask({ channel: 'screen-choice', seat: 'check',
    task: checkTask(p, says), files: [] })).text);
  delete held.choosing;
  return { views, answer, why: got.why, says,
    verdict: says ? check.verdict ?? 'vague' : 'vague', reason: check.why };
}

const roundWords = (r) => `The views ${r.views.join(', ') || '(none)'}: `
  + `a stranger said "${r.says}"; held to the record: ${r.verdict}`
  + `${r.reason ? ` (${r.reason})` : ''}.`;

const again = (r) => `a stranger said "${r.says}" (${r.reason})`;
const checkId = (name) => `screen-check/${name}`;
/** The manager's ruling to go on over a reading not passed. */
const passedByRuling = (talks, name) => list(talks).some((t) =>
  t.id === checkId(name) && t.state === 'confirmed'
  && t.turns.some((x) => x.kind === 'ruling') && !ruledStop(t)
  && !keptRefused(t))
  && !list(talks).some((t) => t.id === `screen-choice/${name}`
    && ruledStop(t));

/** The choice that answers this turn of `t`: the one already paid for and
 * filed where a run died before the talk filed its turn, else a new one. */
async function chosen(p, ask, held, t, words) {
  const n = t.turns.filter((x) => x.kind === 'answer').length;
  let r = held.rounds.find((x) => x.talk === t.id && x.n === n);
  if (!r) {
    r = { ...await round(p, ask, held, words), talk: t.id, n };
    held.rounds.push(r);
    await held.save?.();
  }
  return r;
}

/** The director's choice under the ruling of talk `id`: new where `seen`
 * of it differs from the choice ruled on. Gives its `why`. */
function ruledChoice(p, ask, held, id, seen, asked) {
  const last = (ruled) => held.rounds
    .findLast((r) => (r.ruledBy === id) === ruled);
  const before = () => seen(last(false));
  return ruledWork({ before, now: () => last(true) && seen(last(true)),
    make: async (order, t) => {
      let made = last(true);
      if (!made || alike(seen(made), before())) {
        made = { ...await round(p, ask, held, asked(order, t)),
          ruledBy: id };
        held.rounds.push(made);
        await held.save?.();
      }
      return made.why;
    } });
}

/** The checker's reason put to the director until the checker confirms. */
async function checked(p, ask, held) {
  const id = checkId(p.name);
  if (held.rounds[0].verdict === 'right') return undefined;
  const say = async (agent, c) => (await ask({ channel: 'screen-choice',
    seat: 'talk', role: agent, system: c.system, task: c.task,
    files: [] })).text;
  // a choice that named no screen was never read: that is a fact of code
  const [first] = held.rounds;
  const matter = first.views.length ? { about: first.reason }
    : { about: filedAs('choice'), event: 'opener' };
  const seats = upSeats(say);
  return settle(held.talks, { id, channel: 'screen-choice',
    opener: SEATS.check, answerer: SEATS.choose, ...matter, save: held.save,
    material: () => JSON.stringify(held.rounds.at(-1)),
    again: async (_, t) => (await chosen(p, ask, held, t,
      again(held.rounds.at(-1)))).why,
    read: async () => {
      const last = held.rounds.at(-1);
      // the checker read nothing of a choice with no screen: ask it
      return last.views.length
        ? { settled: last.verdict === 'right', words: last.reason }
        : seats.reread(held.talks.find((t) => t.id === id));
    },
    ...seats,
    // it does not stand: the director chooses again, as ruled
    // other views, or the same ones now passed
    act: ruledChoice(p, ask, held, id, (r) => [r.views,
      r.verdict === 'right'], (order) => `${again(held.rounds.at(-1))}`
      + `\nThe manager ruled: ${order}`) });
}

/** The director takes the reading or asks for another choice; three
 * answers not taken go to the manager above both. */
async function taken(p, ask, held) {
  const say = async (seat, system, task) => (await ask({
    channel: 'screen-choice', seat: 'talk', role: seat, system, task,
    files: [] })).text;
  const [last] = held.rounds.slice(-1);
  // the views are handed over; what is said of them is the reader's own
  const id = `screen-choice/${p.name}`;
  return seatTalk(held.talks, { id,
    channel: 'screen-choice', opener: SEATS.choose, answerer: SEATS.read,
    about: `The views chosen for ${p.name} were shown to a stranger.`,
    event: 'opener', answer: last.says || undefined,
    shown: () => roundWords(held.rounds.at(-1)), say, save: held.save,
    // the views shown, and what the stranger made of them
    act: ruledChoice(p, ask, held, id, (r) => [r.views, r.says],
      (order) => order),
    again: async (words, t) => {
      const r = await chosen(p, ask, held, t, words);
      return r.says || { event: filedAs('choice') };
    } });
}

/** `p`: { name, does, screens: [{ id, bytes }] }; `ask({ seat, task,
 * files })`, and for the talk `ask({ seat: 'talk', role, system, task })`.
 * The record: { product, views, rounds, talks }; no views when no
 * stranger got it. `held` is { rounds, talks, choosing, save } of an
 * earlier run that failed. */
export async function chooseViews(p, { ask, held = {} }) {
  held.rounds ??= [];
  held.talks ??= [];
  if (!held.rounds.length) {
    held.rounds.push(await round(p, ask, held));
    await held.save?.();
  }
  const ruled = await checked(p, ask, held)
    ?? list(held.talks).find((t) => t.id === checkId(p.name));
  // the choice made under a stop ruling goes on only where it is passed
  const stopped = ruledStop(ruled) && held.rounds.at(-1).verdict !== 'right';
  if (!stopped) await taken(p, ask, held);
  const ok = !stopped && (held.rounds.at(-1).verdict === 'right'
    || passedByRuling(held.talks, p.name));
  return { product: p.name, views: ok ? held.rounds.at(-1).views : [],
    rounds: held.rounds, talks: held.talks };
}

/** Why the filed choices do not stand for these products. */
export function choiceProblems(records, products) {
  return products.flatMap((name) => {
    const r = list(records).find((x) => x.product === name);
    if (!r) return [`${name}: no screen choice on record`];
    const last = list(r.rounds).at(-1);
    if (!r.views?.length || !last?.says || (last.verdict !== 'right'
      && !passedByRuling(r.talks, name))) {
      return [`${name}: no stranger has said what it does from its screens`];
    }
    const open = talkProblems(r.talks);
    return open.length ? [`${name}: ${open.join('; ')}`] : [];
  });
}
