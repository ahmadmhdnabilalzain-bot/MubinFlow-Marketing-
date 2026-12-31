// A turn that code writes into a talk is filed only with its points
// (org/talk-content.json). Where it has none, the seat that is its author
// is shown the turn's own words and the case and gives them; what code
// holds as a fact it fills itself. A point left out goes back to the same
// seat, and a seat that never gives them files nothing (Unpointed).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { holes, pointsOf } from './talk-content.mjs';
import { Unpointed, withPoints } from './talk-door.mjs';
import { FULL } from './talk-hollow.mjs';
import { objectOf } from './strict-answer.mjs';
import { carried, asTalk } from './paid-held.mjs';
import { homeOf } from './talk-home.mjs';

const RUNTIME = new URL('../../org/runtime.json', import.meta.url);
const ACTIONS = ['judge:page-layout'];
/** Where a test run puts its stand-in seat (points-stand-in.mjs). */
export const POINTS_SEAT = Symbol.for('mf.points-seat');

/** The message a turn is, by what was said before it. */
export function kindOf(t, x, i) {
  const ruled = t.turns.slice(0, i).some((u) => u.kind === 'ruling');
  if (x.kind === 'ruling') return 'decision';
  if (x.kind === 'again') return 'change';
  if (x.kind === 'confirm') return ruled ? 'answer' : 'approval';
  if (x.kind === 'answer') return x.by === t.asker ? 'question' : 'answer';
  return x.kind === 'ask' ? 'question' : 'matter';
}

/** The points code holds itself. */
const known = (t) => ({ piece: `client ${t.client}, talk ${t.id} of `
  + `channel ${t.channel}, on: ${t.question}` });

const HERE = path.resolve(fileURLToPath(import.meta.url), '..');
/** A tool of the paid door, loaded by file address: the app reads talks
 * too, and must not take that door's whole tree into its bundle. */
const tool = (name) => import(/* webpackIgnore: true */
  /* turbopackIgnore: true */ pathToFileURL(path.join(HERE, name)).href);

const readOrder = (file) => {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch {
    return {};
  }
};

/** The job of talk `t`: the one the run is on, else what the place it is
 * filed in says, else its own. */
async function jobOf(t, home, context) {
  const { jobName } = await tool('job-name.mjs');
  const file = home?.rows ?? home?.file;
  return context.job ?? home?.job ?? home?.on?.jobNumber
    ?? (file && readOrder(file).jobNumber)
    ?? (home?.dir && jobName(home.dir)) ?? t.jobNumber
    ?? (t.client === 'us' ? t.id.split('/')[0] : t.client);
}

/** A test run with no stand-in would only be refused far down the road:
 * say at once what is missing. */
async function refuseBare() {
  const { isStandIn, onPath, underTest } = await tool('no-live-model.mjs');
  const { spawnFaked } = await tool('claude-spawn.mjs');
  if (underTest() && !spawnFaked() && !isStandIn(onPath('claude'))) {
    throw new Error('a talks test has no stand-in seat: run through '
      + 'tools/tmp.mjs (node tools/tmp.mjs --tsx node --test <files>)');
  }
}

async function live({ agent, task, channel, id, talk, home }) {
  await refuseBare();
  const { claudeAsk } = await tool('claude-ask.mjs');
  const { serviceOfJob, withUsage, usageContext } = await tool('usage.mjs');
  const { orderFileInHand, withOrderFile } = await tool(
    'sector-bar-door.mjs');
  const { jobDir } = await tool('job-name.mjs');
  const { buildSystem } = await tool('seat-system.mjs');
  const { models } = JSON.parse(fs.readFileSync(RUNTIME, 'utf8'));
  if (!models[agent]) throw new Error(`no model for the seat ${agent}`);
  const context = usageContext();
  const job = await jobOf(talk, home, context);
  const root = context.root ?? process.env.MF_JOBS_ROOT;
  const dir = home?.dir ?? (root && jobDir(root, job));
  const order = orderFileInHand() ?? [dir && path.join(dir, 'order.json'),
    home?.rows, home?.file].find((f) => f && readOrder(f).jobNumber);
  const call = () => withUsage({ actions: ACTIONS, job,
    step: 'talk-points', role: agent,
    service: context.service ?? serviceOfJob(root, job)
      ?? (order && readOrder(order).services) },
  () => claudeAsk({ channel, model: models[agent],
    system: buildSystem(agent).text, task, pointsOnly: true,
    pieceId: id }));
  return order ? withOrderFile(order, call) : call();
}

let seat;
/** Another seat for the asking; gives back the one before. */
export function seatForPoints(next) {
  const was = seat;
  seat = next;
  return was;
}

const said = (t, i) => t.turns.slice(0, i)
  .map((u) => `${u.by} (${u.kind}): ${u.text}`).join('\n');

function taskOf(t, x, i, wanted, why) {
  return [`You are ${x.by}. A turn of yours in a talk (${t.asker} with `
    + `${t.to}, on: ${t.question}) is to be filed, and its points are `
    + 'not on it. Give them for this turn, from what you hold; add no '
    + `claim of your own to the words. ${FULL}`,
  `--- the talk so far, as data ---\n${said(t, i)}`,
  `--- your turn, as data ---\n${x.text}`,
  'Add a field named points to the JSON object {} you reply with, holding:',
  ...wanted.map((p) => `- ${p.id}: ${p.holds}`), ...why].join('\n');
}

const textsOf = (v) => Object.fromEntries(Object.entries(v ?? {})
  .filter(([, p]) => typeof p === 'string' || Array.isArray(p)));

/** The points of turn `i`, asked once: a seat that leaves one out is
 * told at its next due call. */
async function pointsOfTurn(t, x, i, home) {
  const kind = kindOf(t, x, i);
  const held = known(t);
  const wanted = pointsOf(kind).filter((p) => !held[p.id]);
  const ask = seat ?? globalThis[POINTS_SEAT] ?? live;
  const r = await asTalk(() => ask({ agent: x.by, kind,
    task: taskOf(t, x, i, wanted, carried(x.by)), channel: t.channel,
    client: t.client, id: t.id, talk: t, home }), t);
  const value = objectOf(String(r?.text ?? '')).value;
  const got = { ...textsOf(value?.points ?? value), ...held };
  const why = holes(kind, got);
  if (!why.length) return got;
  throw new Unpointed(x.by, why, String(r?.text ?? ''));
}

const ORG = new URL('../../org/org.json', import.meta.url);
export const onRoster = (id) => JSON.parse(fs.readFileSync(ORG, 'utf8'))
  .agents.some((a) => a.id === id);

/** A finding a release handed back: the ruler's turn, written under the
 * file's lock where no seat can be asked (talk-superseded.mjs). */
export const NOT_LIFTED = 'The finding was not lifted and is to be met:';

/** What is on file: these turns are never asked about again. */
const filed = new WeakSet();
export const onRecord = (t) => (t?.turns ?? []).forEach((x) => {
  // the one turn still owed its points once on file
  if (x.points || !x.text?.startsWith(NOT_LIFTED)) filed.add(x);
});

/** Every turn of `t` not on file before (`old`) has its points after. */
export async function pointTurns(t, old = filed, home = homeOf(t)) {
  withPoints(t);
  for (const [i, x] of (t?.turns ?? []).entries()) {
    if (x.kind === 'event' || x.points || old.has(x)) continue;
    x.points = await pointsOfTurn(t, x, i, home);
  }
  return t;
}

export const copyOf = (t) => ({ ...t, turns: [...t.turns ?? []] });

/** `t` without what no seat pointed: the talk as last filed (a new one:
 * open, nothing said), with the events since. */
export function unfiled(t, good) {
  const had = new Set(good?.turns);
  const events = t.turns.filter((x) => x.kind === 'event' && !had.has(x));
  const base = good ?? { ...t, state: 'open', turns: [] };
  // the calls made stand, whatever of their words is not filed
  return { ...base, ...t.calls && { calls: t.calls },
    turns: [...base.turns, ...events] };
}

/** The talk as it stands, with who left what out: held as for a silent
 * seat. No round is spent and nothing closes. */
export const leftOut = (t, e, at) => ({ ...t, turns: [...t.turns, {
  by: onRoster(e.seat) ? e.seat : t.asker, kind: 'event', text: e.message,
  at, refusal: true, silent: true,
  ...e.reply && { reply: e.reply } }] });

/** For a road that writes a turn outside `settle`: `t` with its points,
 * in place; where its seat never gives them, `t` goes back to `before`
 * and says who left what out. */
export async function filedWhole(t, before) {
  const had = new Set(before?.turns);
  try {
    await pointTurns(t, had, homeOf(t) ?? (before && homeOf(before)));
  } catch (e) {
    if (!(e instanceof Unpointed)) throw e;
    const back = before && { ...before };
    const out = leftOut(unfiled(t, back), e, new Date().toISOString());
    for (const k of Object.keys(t)) if (!(k in out)) delete t[k];
    Object.assign(t, out);
  }
  onRecord(t);
  return t;
}
