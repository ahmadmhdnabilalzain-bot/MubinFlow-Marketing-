// Walks of the held picture's order in processes of their own, each killed
// for real or run beside another.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { submits } from './paid-kill-fal.mjs';

const RUN = new URL('./refused-kill-run.mjs', import.meta.url).pathname;
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'refused-k-'));
export const sends = (root) => submits(path.join(root, 'fal.log'));

export const run = (root, what, at = 0, env = {}) => new Promise((done) => {
  const child = spawn(process.execPath, ['--import', 'tsx', RUN, root,
    String(at), what], { env: { ...process.env, ...env } });
  let out = '';
  child.stdout.on('data', (d) => (out += d));
  child.on('close', (code, signal) => done({ signal,
    ...JSON.parse(/@@(.*)/.exec(out)?.[1] ?? '{}') }));
});

/** A picture held after its two takes; the same order is copied per case. */
export async function held() {
  const root = tmp();
  await run(root, 'held');
  assert.equal(sends(root), 2);
  return root;
}

/** A copy of `from` at its own path: files name their folder. */
export function again(from, to) {
  fs.rmSync(to, { recursive: true, force: true });
  fs.cpSync(from, to, { recursive: true });
}

/** Dies at every `of`th write of the go-on, from write `from`: each time
 * the order must end with exactly one more take. */
export async function killedAt(from, of) {
  const base = await held();
  const keep = `${base}-held`;
  fs.cpSync(base, keep, { recursive: true });
  const whole = await run(base, 'press');
  assert.equal(sends(base), 3, whole.why);
  assert.ok(whole.writes > 10, `only ${whole.writes} writes`);
  const wrong = [];
  const unknown = [];
  for (let at = from; at <= whole.writes; at += of) {
    again(keep, base);
    await run(base, 'press', at);
    const left = sends(base);
    // the clock runs the step again: it never sends a second time by itself
    await run(base, 'make');
    if (left === 3 && sends(base) !== 3) wrong.push(`${at}: by itself`);
    const lost = await finished(base);
    if (lost) unknown.push(at);
    // one take for the go-on; a lost send that had left: its release, one
    const want = lost && left === 3 ? 4 : 3;
    if (sends(base) !== want) {
      wrong.push(`write ${at}: ${sends(base)}, not ${want}`);
    }
  }
  console.error(`part ${from} of ${of}: ${whole.writes} writes in all, `
    + `answer unknowable at [${unknown}]`);
  assert.deepEqual(wrong, []);
}

/** The person presses on to the end;
 * true where a send's answer was lost and its row was released. */
async function finished(base) {
  const { released } = await run(base, 'release');
  // nothing bought and nothing lost: the go-on is pressed once more
  if (!released && sends(base) === 2) await run(base, 'press');
  await run(base, 'make');
  return released > 0;
}
