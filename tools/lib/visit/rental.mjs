// A machine costs by the hour. Its rental is written down before it is
// asked (name = the order's lane and step, unique), the provider's list is
// read before any new one, and a machine of ours whose step is over or
// gone is given back. A list that cannot be read, or a give-back that
// fails, is one row and is tried again by the clock. Only machines under
// our own names with a rental written here are ever ended by themselves;
// one with none is told in a row, once. A cut record is set aside.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileHeldIn, rowGoneIn } from '../held-file.mjs';
import { heldError, heldRow } from '../held-row.mjs';
import { due } from '../paid-answer-record.mjs';
import { lockRun, unlockRun } from '../run-lock.mjs';
import { jobDir } from '../usage.mjs';
import { home, loadState } from './client.mjs';

const JOB = 'INT-site-visit';
export const ROOT = () => process.env.MF_JOBS_ROOT
  ?? path.join(os.homedir(), '.site-visit', 'jobs');
/** A rental this young may not have saved its state yet. */
const YOUNG_MS = 15 * 60_000;

const folder = () => path.join(home(), 'rentals');
const fileOf = (name) => path.join(folder(), `${name}.json`);

/** What is written down of the rental of `name`, or null. */
export function record(name) {
  if (!fs.existsSync(fileOf(name))) return null;
  try { return JSON.parse(fs.readFileSync(fileOf(name), 'utf8')); } catch (e) {
    if (!(e instanceof SyntaxError)) throw e;
    fs.renameSync(fileOf(name), `${fileOf(name)}.unreadable-${Date.now()}`);
    fileRow(name, `the record of the rental of ${name} was cut and is set `
      + 'aside: the provider\'s list says whether it is there');
    return null;
  }
}

export function write(name, fields) {
  fs.mkdirSync(folder(), { recursive: true, mode: 0o700 });
  // it holds the machine's token: this user's alone
  fs.writeFileSync(fileOf(name), JSON.stringify({ ...record(name),
    ...fields }), { mode: 0o600 });
}
export const forget = (name) => fs.rmSync(fileOf(name), { force: true });

const matter = (name) => `machine ${name}`;
const row = (name, why) => ({ order: JOB, matter: matter(name),
  // the site study serves the websites we build
  seat: 'web-developer', why });
const fileRow = (name, why) => fileHeldIn(jobDir(ROOT(), JOB),
  row(name, why));
const rowOff = (name) => rowGoneIn(jobDir(ROOT(), JOB), matter(name));

const WAIT_MS = 10 * 60_000;

/** One run at a time on one name: the look, the note and the rental of two
 * must never cross. */
export async function alone(name, fn) {
  const file = path.join(folder(), `${name}.lock`);
  fs.mkdirSync(folder(), { recursive: true, mode: 0o700 });
  for (const until = Date.now() + WAIT_MS; !lockRun(file);) {
    if (Date.now() >= until) {
      throw new Error(`another run is still renting ${name}`);
    }
    await new Promise((ok) => setTimeout(ok, 200));
  }
  try { return await fn(); } finally { unlockRun(file); }
}

/** The provider's list, read before any rental of `name`; none is made
 * while it cannot be read. */
export async function listed(name, list) {
  const rec = record(name);
  const wait = { renewals: rec?.tries, renewedAt: rec?.triedAt };
  if (rec?.tries && !due(wait)) {
    throw heldError(heldRow({ ...row(name, 'the list of machines is asked '
      + 'for again later'), at: new Date().toISOString() }));
  }
  try {
    const me = await list();
    if (rec?.tries) {
      write(name, { tries: 0 });
      rowOff(name);
    }
    return me;
  } catch (e) {
    write(name, { tries: (rec?.tries ?? 0) + 1, triedAt: Date.now() });
    fileRow(name, `the list of machines cannot be read, so none is rented: ${
      e.message}`);
    throw new Error(`the list of machines cannot be read: ${e.message}`);
  }
}

/** The machine of `name` that is there and was asked for here: used again,
 * never one the caller gave up on. */
export function rentedAlready(name, me, replaceId) {
  const rec = record(name);
  const pod = me.pods.find((p) => p.name === name && p.id !== replaceId);
  if (!pod || !rec?.token || rec.over) return null;
  return { id: pod.id, card: rec.card, usdPerHour: pod.costPerHr,
    token: rec.token, balance: me.clientBalance, at: rec.at };
}

/** `stop` gives the machine of `name` back. It is marked over first, so
 * one that fails is taken up again by `giveBack`. */
export async function backIn(name, stop) {
  if (record(name)) write(name, { over: true });
  try { await stop(); } catch (e) {
    fileRow(name, `the machine could not be given back and costs by the `
      + `hour: ${e.message}`);
    throw e;
  }
  forget(name);
  rowOff(name);
}

const stateless = (slot) => {
  try { loadState(slot); return false; } catch { return true; }
};
const gone = (rec) => rec.over
  || (rec.slot && Date.now() - rec.at >= YOUNG_MS && stateless(rec.slot));

const written = () => (fs.existsSync(folder()) ? fs.readdirSync(folder())
  : []).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5))
  .filter((n) => record(n));

/** The state slot of a machine name, `prefixes` the lanes' and the
 * store's. */
const slotOf = (name, [lanes, keepers]) => (name.startsWith(keepers)
  ? `${name.slice(keepers.length)}.store` : name.slice(lanes.length));

const held = (slot, id) => {
  try { return loadState(slot).id === id; } catch { return false; }
};

/** A machine under our names that nothing here rented: someone must know,
 * once. One gone takes its row with it. */
function strays(pods, prefixes) {
  const ours = pods.filter((p) => prefixes.some((x) => p.name.startsWith(x)));
  for (const p of ours) {
    if (record(p.name) || held(slotOf(p.name, prefixes), p.id)) continue;
    const since = new Date().toISOString();
    write(p.name, { stray: since });
    fileRow(p.name, `the machine ${p.name} has no rental written here, seen `
      + `since ${since}: it costs by the hour and this tool will not end it`);
  }
  for (const name of written()) {
    if (record(name)?.stray && !ours.some((p) => p.name === name)) {
      forget(name);
      rowOff(name);
    }
  }
}

/** At every start and end: each machine written here whose step is over or
 * gone is ended, and each stray is told. */
export async function giveBack(gql, prefixes) {
  const { pods } = (await gql('{ myself { pods { id name } } }')).myself;
  strays(pods, prefixes);
  for (const name of written().filter((n) => gone(record(n)))) {
    const there = pods.filter((p) => p.name === name);
    await backIn(name, async () => {
      for (const p of there) {
        await gql('mutation($i:PodTerminateInput!){podTerminate(input:$i)}',
          { i: { podId: p.id } });
      }
    }).catch(() => {});
  }
}
