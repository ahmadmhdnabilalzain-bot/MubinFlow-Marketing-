#!/usr/bin/env node
// Visit a website as a person does, on a rented graphics machine, and
// record it. `node tools/site-visit.mjs help` lists the commands.
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { call, dropState, fetchFile, health, loadState, outDir,
  saveState } from './lib/visit/client.mjs';
import { end, laneName, pods, rent } from './lib/visit/rent.mjs';
import { watch } from './lib/visit/watch.mjs';
import { keepCommand } from './lib/visit/keep-cli.mjs';

export const HELP = `node tools/site-visit.mjs <command> [--lane name]
  start [--replace]      rent a machine and wait until it draws (~4 min)
  stop [--discard]       end it; refused while a recording is not fetched
                         (also: 20 idle minutes, 4 hours at most)
  status                 mode, address, recording, money left
  open <url>             go to a page
  look [--full]          a picture now (points below are on this picture)
  move x y | hover x y | click x y | press x y [--ms 1500]
  drag x y x2 y2 [--ms]  | wheel dy [--ms] [--x n --y n]
  key <Escape|Return|...> | type <text> | back
  phone | tablet | desktop [--size 1080]
  record on|off          60 frames a second with sound
  fetch <file> [--out]   copy a recording or picture here
  watch <recording.mp4>  Gemini's timed account, and frames (paid by the
                         minute: cut long recordings before watching)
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
  terminate: end, clock: Date.now }) {
  const token = randomBytes(32).toString('hex');
  const got = await d.rent({ lane, token, replace: Boolean(args.replace),
    idleMs: args.idle && Number(args.idle) * 60_000 });
  const state = { ...got, token };
  saveState(lane, state);
  const end = d.clock() + 12 * 60_000;
  while (d.clock() < end) {
    const h = await d.health(state);
    if (h.ready) return { card: got.card, usdPerHour: got.usdPerHour,
      cores: got.cores, balance: got.balance,
      bootSeconds: Math.round((d.clock() - got.at) / 1000) };
    if (h.failed) await end_(lane, state, d, `boot failed:\n${h.failed}`);
    await d.sleep(10_000);
  }
  return end_(lane, state, d, 'the machine was not ready in 12 minutes');
}

async function end_(lane, state, d, why) {
  await d.terminate(state.id);
  dropState(lane);
  throw new Error(why);
}

/** Recordings still only on the machine; none if it cannot be asked. */
async function left(state, ask) {
  try {
    const s = await ask(state, 'status');
    return [...(s.unfetched ?? []), ...(s.recording ? [s.recording] : [])];
  } catch { return []; }
}

export async function stop(lane, d = { pods, end, ask: call }, args = {}) {
  const state = loadState(lane);
  const only = await left(state, d.ask);
  if (only.length && !args.discard) {
    throw new Error(`not stopped: these are only on the machine: `
      + `${only.join(', ')}. Fetch them, or stop --discard`);
  }
  const hours = (Date.now() - state.at) / 3600_000;
  const me = await d.pods();
  if (me.pods.some((p) => p.id === state.id
    && p.name === laneName(lane))) await d.end(state.id);
  dropState(lane);
  return { ended: state.card, minutes: Math.round(hours * 60),
    aboutUsd: Number((hours * state.usdPerHour).toFixed(2)) };
}

export async function main(argv) {
  const { cmd, rest, lane, args } = parse(argv);
  if (cmd === 'help') return HELP;
  if (cmd === 'start') return start(lane, args);
  if (cmd === 'stop') return stop(lane, undefined, args);
  if (cmd === 'watch') return watch(rest[0]);
  if (cmd === 'keep' || cmd === 'kept') {
    return keepCommand(cmd, rest, lane, args);
  }
  const state = loadState(lane);
  if (cmd === 'fetch') {
    return { file: await fetchFile(state, rest[0],
      outDir(lane, args.out)) };
  }
  const result = await call(state, cmd, args);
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
