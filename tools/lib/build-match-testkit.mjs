// The scratch order, seat and builder of the build-match step's tests.
import { had, ruled, lifting }
  from './had-testkit.mjs';
import './open-hold-for-tests.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildMatchStep } from './build-match-step.mjs';
import { fileSha } from './build-folder.mjs';
import { config } from './gen-loop-testkit.mjs';
import { onFile, shown } from './words-testkit.mjs';

export const put = (file, text) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
  return file;
};
export const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
export const page = (n) => `<!doctype html><html lang="en"><title>t</title>`
  + `<body><h1>build ${n}</h1></body></html>`;

/** An order with an approved picture and a first build. */
export function world(over = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'match-step-'));
  const picture = put(path.join(dir, 'preview.png'), 'approved');
  put(path.join(dir, 'build', 'index.html'), page(1));
  const file = put(path.join(dir, 'order.json'), JSON.stringify({
    orderId: 'o-1', client: 'demo', records: [{ artifact: 'website-build',
      buildDir: 'build', finished: 'a' },
    onFile(dir)],
    keptPreviews: [{ concept: 'c-1', image: picture,
      sha256: fileSha(picture) }], ...over }));
  return { dir, file };
}

/** A difference of taste alone: the words and parts are the approved ones. */
export const TIGHTER = 'the space under the headline is tighter';

export const seat = (verdicts, asked = [], proceed = false,
  note = 'the headline differs') => async (q) => {
  // other words than approved are no matter of taste: only TIGHTER is one
  const lift = lifting(q.task, note === TIGHTER ? 'mood' : {});
  if (lift) return { model: 'claude-opus-5-6', costUsd: 0, text: lift };
  asked.push(q);
  // the ruler says nothing of a ruled build: silence buys no second
  if (q.task.includes('Having seen the changed build')) {
    return { model: 'claude-opus-5-6', costUsd: 0, text: '' };
  }
  if (q.task.includes('"stands"')) {
    return { model: 'claude-opus-5-6', costUsd: 0,
      text: ruled('My ruling.', proceed) };
  }
  if (q.task.includes('you have this ruling')) {
    return { model: 'claude-opus-5-6', costUsd: 0,
      text: had('I have the ruling.') };
  }
  const verdict = verdicts[Math.min(asked.length, verdicts.length) - 1];
  return { model: 'claude-opus-5-6', costUsd: 0,
    text: JSON.stringify({ verdict, note }) };
};
export const capture = (from, to) => {
  put(to, `shot of ${fs.readFileSync(path.join(from, 'index.html'))}`);
};
/** A builder that writes the next build; the flow that files it. */
export function builder(w, told = [], refused = false) {
  const maker = async (ctx) => {
    told.push(ctx.differences);
    const n = told.length + 1;
    put(path.join(w.dir, 'build', 'index.html'), page(n));
    return { records: [{ artifact: 'website-build', buildDir: 'build',
      finished: `r${n}` }], doc: { envelope: { version: 1 }, body: {} } };
  };
  const flow = { main: async ([, file, rec]) => {
    if (refused) { process.exitCode = 1; return; }
    const o = read(file);
    fs.writeFileSync(file, JSON.stringify({ ...o,
      records: [...o.records, read(rec)] }));
  } };
  return { maker, flow };
}
export const run = (w, deps, b = builder(w)) => buildMatchStep({ file: w.file,
  jobNumber: 'J1', ...b, deps: { capture, jobsRoot: w.dir,
    seen: shown,
    loop: config(false), ...deps } });
