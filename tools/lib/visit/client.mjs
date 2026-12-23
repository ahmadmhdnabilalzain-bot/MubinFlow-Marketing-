// Talking to the machine. Its address and token live only in a file of
// this user's home, never in the repository and never in a log.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const home = () => process.env.SITE_VISIT_HOME
  ?? path.join(os.homedir(), '.site-visit');
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '../../..');

const stateFile = (lane) => path.join(home(), `${lane}.json`);

export function saveState(lane, state) {
  fs.mkdirSync(home(), { recursive: true, mode: 0o700 });
  fs.writeFileSync(stateFile(lane), JSON.stringify(state), { mode: 0o600 });
}

export function loadState(lane) {
  if (!fs.existsSync(stateFile(lane))) {
    throw new Error(`no machine for lane ${lane}: run "start" first`);
  }
  return JSON.parse(fs.readFileSync(stateFile(lane), 'utf8'));
}

export const dropState = (lane) => fs.rmSync(stateFile(lane),
  { force: true });

const alive = (pid) => {
  try { process.kill(pid, 0); return true; } catch { return false; }
};

/** One start at a time on a lane; returns the way to let go. */
export function lock(lane) {
  fs.mkdirSync(home(), { recursive: true, mode: 0o700 });
  const file = path.join(home(), `${lane}.lock`);
  for (let go = 0; go < 2; go++) {
    try {
      fs.writeFileSync(file, String(process.pid), { flag: 'wx' });
      return () => fs.rmSync(file, { force: true });
    } catch (e) {
      if (e.code !== 'EEXIST') throw e;
      if (alive(Number(fs.readFileSync(file, 'utf8')))) break;
      fs.rmSync(file, { force: true });
    }
  }
  throw new Error(`lane ${lane} is already starting`);
}

/** A folder for pictures and recordings: never inside the repository. */
export function outDir(lane, asked) {
  const dir = path.resolve(asked ?? path.join(home(), lane));
  if (dir === REPO || dir.startsWith(REPO + path.sep)) {
    throw new Error('captures stay out of the repository');
  }
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

const address = (s) => `https://${s.id}-8080.proxy.runpod.net`;
const headers = (s) => ({ 'x-token': s.token,
  'user-agent': 'mubinflow-site-visit' });

/** `ready`, `failed` (with the boot log's end) or `waiting`. */
export async function health(s, fetchFn = fetch) {
  try {
    const r = await fetchFn(`${address(s)}/`, { headers: headers(s),
      signal: AbortSignal.timeout(15_000) });
    if (!r.ok) return { waiting: r.status };
    return await r.json();
  } catch (e) {
    return { waiting: e.message };
  }
}

export async function call(s, cmd, args = {}, fetchFn = fetch) {
  const r = await fetchFn(`${address(s)}/`, { method: 'POST',
    headers: { ...headers(s), 'content-type': 'application/json' },
    body: JSON.stringify({ cmd, args }),
    signal: AbortSignal.timeout(95_000) });
  if (!r.ok) {
    throw new Error(`the machine answered ${r.status}: it may have ended`);
  }
  const j = await r.json();
  if (!j.ok) throw new Error(j.error ?? j.failed ?? 'the command failed');
  return j.result;
}

/** The machine's own sum of the file, against what arrived. */
async function checkSum(s, name, file, fetchFn) {
  const r = await fetchFn(`${address(s)}/sum/${name}`,
    { headers: headers(s) });
  const { sha256 } = await r.json();
  const mine = createHash('sha256').update(fs.readFileSync(file))
    .digest('hex');
  if (sha256 !== mine) throw new Error(`${name} came different`);
  return mine;
}

/** Fetches a file of the machine, taking up where a broken one stopped. */
export async function fetchFile(s, name, dir, fetchFn = fetch) {
  const kept = path.join(dir, path.basename(name));
  const file = `${kept}.part`;
  fs.rmSync(file, { force: true });
  fs.writeFileSync(file, '');
  let whole = Infinity;
  let have = 0;
  for (let go = 0; go < 8 && have < whole; go++) {
    const r = await fetchFn(`${address(s)}/file/${path.basename(name)}`,
      { headers: { ...headers(s), range: `bytes=${have}-` } });
    if (!r.ok) throw new Error(`no file ${name} (${r.status})`);
    whole = have + Number(r.headers.get('content-length'));
    try {
      for await (const part of r.body) {
        fs.appendFileSync(file, part);
        have += part.length;
      }
    } catch { /* cut off: asked again from here */ }
  }
  if (have < whole) throw new Error(`${name} came only in part`);
  const sha256 = await checkSum(s, path.basename(name), file, fetchFn);
  fs.renameSync(file, kept);
  // only now does the machine hear that we hold it
  await call(s, 'taken', { name: path.basename(name), sha256 }, fetchFn)
    .catch(() => {});
  return kept;
}
