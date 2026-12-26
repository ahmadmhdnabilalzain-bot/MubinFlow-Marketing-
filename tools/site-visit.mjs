#!/usr/bin/env node
// Visit a website as a person does, on a rented graphics machine, and
// record it. `node tools/site-visit.mjs help` lists the commands.
import 'tsx';
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { call, dropState, fetchFile, health, loadState, lock, outDir,
  saveState } from './lib/visit/client.mjs';
import { end, graphql, laneName, pods, PREFIX, rent }
  from './lib/visit/rent.mjs';
import { KEEPER } from './lib/visit/store.mjs';
import { backIn, giveBack } from './lib/visit/rental.mjs';
import { billed, charge, chargeEnd } from './lib/visit/money.mjs';
import { settleGone } from './lib/visit/settle.mjs';
import { keepCommand, store } from './lib/visit/keep-cli.mjs';
import { robotsRefusal } from './lib/visit/robots.mjs';

export const HELP = `node tools/site-visit.mjs <command> [--lane name]
  start [--replace]      rent a machine and wait until it draws (~4 min)
        [--card a,b]     ask for these cards only
  stop [--discard]       end it; refused while a recording is not fetched
                         (also: 20 idle minutes; 3 h 45 min at most)
  status                 mode, address, recording, money left
  open <url>             go to a page (not where robots are barred)
  look [--full]          a picture now (points below are on this picture)
  move x y | hover x y | click x y | press x y [--ms 1500]
  drag x y x2 y2 [--ms]  | wheel dy [--ms] [--x n --y n]
  key <Escape|Return|...> | type <text> | back
  phone | tablet | desktop [--size 1080]
  record on|off          60 frames a second with sound
  fetch <file> [--out]   copy a recording or picture here
  figures                weight, timings, 3D files, rate, height
  fps | gpu | proof
  keep <site> <files...> put files in our private store (and check them)
  kept [site] | kept fetch <site>/<file> [--out] | kept stop`;

const ARGS = { open: ['url'], move: ['x', 'y'], hover: ['x', 'y'],
  click: ['x', 'y'], press: ['x', 'y'], drag: ['x', 'y', 'x2', 'y2'],
  wheel: ['dy'], key: ['name'], type: ['text'], record: ['on'] };

export function parse(argv) {
  const flags = {};
  const words = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (['--full', '--replace', '--discard'].includes(a)) {
      flags[a.slice(2)] = true;
    } else if (a.startsWith('--')) flags[a.slice(2)] = argv[++i];
    else words.push(a);
  }
  const [cmd = 'help', ...rest] = words;
  const named = Object.fromEntries((ARGS[cmd] ?? [])
    .map((k, i) => [k, rest[i]]).filter(([, v]) => v !== undefined));
  const lane = flags.lane ?? process.env.SITE_VISIT_LANE ?? 'main';
  delete flags.lane;
  return { cmd, rest, lane, args: { ...flags, ...named } };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function start(lane, args, d = { rent, health, sleep,
  terminate: end, clock: Date.now, link, charge: chargeEnd }) {
  let old = null;
  try { old = loadState(lane); } catch { /* none */ }
  const token = randomBytes(32).toString('hex');
  const got = await d.rent({ lane, token, replace: Boolean(args.replace),
    ...(args.card ? { cards: args.card.split(',') } : {}),
    may: (pod) => mayReplace(lane, pod, args),
    idleMs: args.idle && Number(args.idle) * 60_000 });
  const state = { token, ...got };
  // it was replaced
  if (old && old.id !== got.id) await d.charge?.(old);
  saveState(lane, state);
  const end = d.clock() + 12 * 60_000;
  while (d.clock() < end) {
    const h = await d.health(state);
    if (h.ready) return { ...await d.link?.(lane, state), card: got.card,
      usdPerHour: got.usdPerHour,
      cores: got.cores, balance: got.balance,
      bootSeconds: Math.round((d.clock() - got.at) / 1000) };
    if (h.failed) await end_(lane, state, d, `boot failed:\n${h.failed}`);
    await d.sleep(10_000);
  }
  return end_(lane, state, d, 'the machine was not ready in 12 minutes');
}

async function end_(lane, state, d, why) {
  await backIn(laneName(lane), () => d.terminate(state.id));
  await d.charge?.(state);
  dropState(lane);
  throw new Error(why);
}

/** What is only on the machine; throws when it cannot be asked. */
async function left(state, ask) {
  const s = await ask(state, 'status');
  return [...(s.unfetched ?? []), ...(s.recording ? [s.recording] : [])];
}

/** Whether `--replace` may end this machine: only one that says it holds
 * nothing, or when takes are given up by name (`--discard`). */
export async function mayReplace(lane, pod, args, ask = call) {
  if (args.discard) return true;
  try {
    const state = loadState(lane);
    return state.id === pod.id && (await left(state, ask)).length === 0;
  } catch { return false; }
}

export async function stop(lane, d = { pods, end, ask: call, billed },
  args = {}) {
  const state = loadState(lane);
  const hours = (Date.now() - state.at) / 3600_000;
  const me = await d.pods();
  if (me.pods.some((p) => p.id === state.id
    && p.name === laneName(lane))) {
    if (!args.discard) {
      const only = await left(state, d.ask).catch((e) => {
        throw new Error(`not stopped: the machine did not say what it holds `
          + `(${e.message}). Try again, or stop --discard`);
      });
      if (only.length) {
        throw new Error('not stopped: these are only on the machine: '
          + `${only.join(', ')}. Fetch them, or stop --discard`);
      }
    }
    await backIn(laneName(lane), () => d.end(state.id));
  }
  const line = charge(state, { billed: await d.billed?.(state.id) });
  dropState(lane);
  return { ended: state.card, costUsd: line.costUsd,
    minutes: Math.round(hours * 60),
    aboutUsd: Number((hours * state.usdPerHour).toFixed(2)) };
}

/** A machine of this lane that ended itself is charged from the bill. */
export async function settle(lane, d = { pods, billed }) {
  let state;
  try { state = loadState(lane); } catch { return null; }
  if ((await d.pods()).pods.some((p) => p.id === state.id)) return null;
  const line = charge(state, { billed: await d.billed(state.id) });
  dropState(lane);
  return line;
}

/** Gives the new machine the lane's store, so takes copy themselves. */
export async function link(lane, state, d = { store, call }) {
  try {
    const s = await d.store(lane, undefined, { fresh: true });
    await d.call(state, 'store', { id: s.id, token: s.token });
    return { copies: `takes-${lane}` };
  } catch (e) {
    return { copies: `NOT copied by themselves: ${e.message}` };
  }
}

export async function main(argv,
  d = { settle, settleGone, start, keepCommand,
    giveBack: () => giveBack(graphql, [PREFIX, KEEPER]) }) {
  const sweep = () => d.giveBack?.().catch(() => {});
  const { cmd, rest, lane, args } = parse(argv);
  if (cmd === 'help') return HELP;
  if (cmd === 'start') {
    const free = lock(lane);
    try {
      await d.settle(lane);
      await d.settleGone().catch(() => {});
      await sweep();
      return await d.start(lane, args);
    } finally { free(); }
  }
  if (cmd === 'stop') {
    const done = await stop(lane, undefined, args);
    await sweep();
    return done;
  }
  if (cmd === 'keep' || cmd === 'kept') {
    await d.settleGone().catch(() => {});
    await sweep();
    const r = await d.keepCommand(cmd, rest, lane, args);
    if (r.failed?.length) process.exitCode = 1;
    return r;
  }
  const state = (d.state ?? loadState)(lane);
  if (cmd === 'open' && args.url) {
    const no = await (d.robots ?? robotsRefusal)(args.url);
    if (no) throw new Error(no);
  }
  if (cmd === 'fetch') {
    return { file: await fetchFile(state, rest[0],
      outDir(lane, args.out)) };
  }
  const result = await (d.call ?? call)(state, cmd, args);
  if (typeof result.picture === 'string') {
    return { ...result, file: await fetchFile(state, result.picture,
      outDir(lane, args.out)) };
  }
  if (cmd !== 'status') return result;
  const { clientBalance } = await pods();
  return { ...result, card: state.card, balance: clientBalance };
}

/** Node's fetch takes the network's proxy (which adds the keys) only
 * when told to at start. */
export const needsProxy = (env) => Boolean(env.HTTPS_PROXY || env.https_proxy)
  && env.NODE_USE_ENV_PROXY !== '1';

const direct = process.argv[1] === fileURLToPath(import.meta.url);
if (direct && needsProxy(process.env)) {
  const r = spawnSync(process.execPath, process.argv.slice(1),
    { stdio: 'inherit', env: { ...process.env, NODE_USE_ENV_PROXY: '1',
      NODE_NO_WARNINGS: '1' } });
  process.exitCode = r.status ?? 1;
} else if (direct) {
  main(process.argv.slice(2)).then((r) => console.log(
    typeof r === 'string' ? r : JSON.stringify(r)), (e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
