// The make-judge ruling walked to its end through the real loop: two paid
// takes, a ruling against them, a release that buys one more. The judge is
// honest: it passes only the take it is handed where that take's own bytes
// carry the mark. `fresh`: the maker writes the ruling's words into its
// sheet, so the new take carries them; `old`: the last take comes again.
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { generate } from '../lib/gen-loop.mjs';
import { config, fakeModel, job } from '../lib/gen-loop-testkit.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';
import { openGate } from '../lib/pre-make.mjs';
import { releaseHeld } from '../lib/talk-release.mjs';

export const MARK = 'PLANTED-RULING 7Q: move the thing that was named';
const json = (o) => JSON.stringify(o);
const judging = (c) => String(c.task).includes('--- the made thing ---');
const carries = (files = []) => files.some((f) => String(f.bytes
  ?? fs.readFileSync(f.path ?? f.file ?? f)).includes(MARK));
const bent = [{ what: 'the handle is bent', where: 'left', rule: 'bar' }];

function stand(mode, seen) {
  const review = (c) => {
    const faults = judging(c) && !carries(c.files) ? bent : [];
    if (judging(c)) seen.judged.push(carries(c.files));
    return json({ adjustments: faults, checked: c.segments
      .map((s) => ({ segment: s.id, reason: 'read' })) });
  };
  return fakeModel({ review,
    confirm: (c) => {
      const ok = carries(c.files);
      seen.judged.push(ok);
      return json({ settled: ok, words: ok ? 'Moved.' : 'Still bent.' });
    },
    adjust: (c) => {
      const told = String(c.task).includes(MARK);
      if (told) seen.told += 1;
      return json({ outcomes: [{ index: 0, status: 'applied',
        reason: 'moved' }], text: told && mode === 'fresh'
        ? `draft moved. ${MARK}` : `draft v${seen.takes.length + 1}` });
    },
    rule: () => ruled(MARK, false),
    have: () => had('I have it.'), ack: () => had('I have it.') });
}

/** `releases`: how often the one release is read; `runs`: how many runs
 * start at once after it; `more`: later releases, each with its run. Mode
 * `other`: every take is new and none carries the mark. */
export async function walk(mode, { releases = 1, runs = 1, more = 0 } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'make-take-'));
  const seen = { takes: [], judged: [], told: 0 };
  const what = job({ kind: 'picture', madeBy: 'web-developer',
    premakeConfig: openGate() });
  const model = stand(mode, seen);
  const render = async (asked) => {
    const sheet = json(asked ?? '');
    const bytes = mode === 'old' && seen.takes.length >= 2
      ? seen.takes.at(-1) : `take ${seen.takes.length + 1}: ${
        sheet.includes(MARK) ? MARK : 'plain'}`;
    seen.takes.push(bytes);
    return { content: bytes, model: 'm',
      files: [{ name: 'x.png', bytes: Buffer.from(bytes) }] };
  };
  const run = () => generate(what, { config: config(false), model, render,
    folder: { dir, job: 'INT-take' } })
    .then(() => 'delivered', (e) => e.message);
  const rows = () => {
    const file = path.join(dir, 'held.json');
    return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8'))
      .filter((r) => r.kind === 'held') : [];
  };
  const first = await run();
  const before = { takes: seen.takes.length, rows: rows() };
  // the release road of a job folder
  for (let n = 0; n < releases; n += 1) {
    releaseHeld(dir, 'Make it again.', 'person', 'job-1/made');
  }
  const [second] = await Promise.all(Array.from({ length: runs }, run));
  await run();
  for (let n = 0; n < more; n += 1) {
    releaseHeld(dir, 'Once more.', 'person', 'job-1/made');
    await run();
    await run();
  }
  return { ...seen, first, second, before, rows: rows() };
}
