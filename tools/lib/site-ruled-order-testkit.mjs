// An order on which the manager ruled against a website document, and one
// run of the flow on it, for tools/site-ruled*.test.mjs.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { jobTalks } from './had-testkit.mjs';
import { seedOrder } from '../live/web-assemble/seed.mjs';
import { settle, LATER } from './talks.mjs';

export const RULING = 'State that no single man is ever addressed.';

/** The talk as the used-source road leaves it once the manager rules. */
async function ruledTalk(artifact) {
  const AT = `${artifact}@1`;
  const talks = jobTalks();
  const yes = async () => ({ confirmed: true, words: 'I have the ruling.' });
  await settle(talks, { id: `hand-over/${AT}>copywriter`,
    channel: 'hand-over', opener: 'copywriter', answerer: 'arabic-editor',
    about: 'The rule names no single reader.', answer: 'It does.',
    handedOver: true, material: () => 'The sheet.',
    read: async () => ({ settled: false, words: 'No.' }),
    again: async () => 'It does.', ruler: undefined, spent: true,
    rule: async () => ({ stands: false, words: RULING }), have: yes,
    act: async () => LATER, client: 'stand-in-marsa' });
  return talks[0];
}

export async function ruledOrder(artifact = 'arabic-brand-sheet') {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'ruled-'));
  const file = seedOrder(out);
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  // the copy's writer already used the sheet: the ruling ends that talk
  const ruled = await ruledTalk(artifact);
  order.talks = [...order.talks.filter((t) => t.id !== ruled.id), ruled];
  fs.writeFileSync(file, JSON.stringify(order));
  return { file, jobs: path.join(out, 'jobs') };
}

/** Each run comes at the clock's time: a call that broke is due again.
 * Deleting `notBefore` skips the wait; the real-time run of a lost call
 * stands behind it, run outside these tests. */
function dueAgain(file) {
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  for (const t of order.talks ?? []) delete t.notBefore;
  fs.writeFileSync(file, JSON.stringify(order));
}

export function run({ file, jobs }, mode, clock, port = '') {
  dueAgain(file);
  const kit = path.join(import.meta.dirname, 'site-ruled-testkit.mjs');
  const r = spawnSync(process.execPath, ['--import', 'tsx', kit, file, jobs,
    mode, ...(clock ? [clock] : [])], { encoding: 'utf8',
    env: { ...process.env, RULED_PORT: port } });
  const said = r.stdout.split('\n@@')[1];
  assert.ok(said, `${r.stdout}${r.stderr.slice(-1500)}`);
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  const talk = order.talks.find((t) => t.id.startsWith(
    `hand-over/${clock ?? 'arabic-brand-sheet'}@1>`));
  return { ...JSON.parse(said), order, talk };
}
export const of = (got, start) =>
  got.log.filter((s) => s.step.startsWith(start));

/** The order as it stands once its site is built and approved. */
export function built(file, more = {}) {
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  order.records = [...(order.records ?? []), { artifact: 'website-build',
    kind: 'make', buildDir: 'build-1', finished: '2026-01-01T00:00:00Z' }];
  order.signed = [...(order.signed ?? []), 'website-build'];
  order.approved = { by: 'The client', at: '2026-01-02T00:00:00Z',
    version: 1 };
  fs.writeFileSync(file, JSON.stringify({ ...order, ...more }));
}
