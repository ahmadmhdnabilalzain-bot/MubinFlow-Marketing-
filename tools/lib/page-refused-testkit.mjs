// A page ruled against, and the builds filed after it.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { order, run } from './page-review-testkit.mjs';

export const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
export const rows = (f) => (read(f).approvals ?? [])
  .filter((x) => x.kind === 'held');

/** A new build of the site, filed as the builder's next record. */
export function rebuild(file, n) {
  const dir = path.join(path.dirname(file), `build${n}`);
  fs.mkdirSync(dir);
  fs.writeFileSync(path.join(dir, 'index.html'),
    '<meta charset="utf-8"><h1>Run your brokerage from one place</h1>'
    + `<p>Words${'.'.repeat(n)}</p>`);
  const o = read(file);
  o.records.push({ artifact: 'website-build', kind: 'make',
    buildDir: `build${n}` });
  fs.writeFileSync(file, JSON.stringify(o));
}

/** The files of record `from` filed again as a new build. */
export function copy(file, from, name) {
  const root = path.dirname(file);
  fs.cpSync(path.join(root, from), path.join(root, name),
    { recursive: true });
  const o = read(file);
  o.records.push({ artifact: 'website-build', kind: 'make',
    buildDir: name });
  fs.writeFileSync(file, JSON.stringify(o));
}

/** Seats that rule "does not stand"; `met`: what the reviewer then says
 * of a new build. `asked` keeps what it was shown. */
export const refuses = (met, asked = []) => ({ door: async (q) => {
  if (q.step === 'met') {
    asked.push(q);
    return { costUsd: 0, model: 'judge-test', text: JSON.stringify({ met,
      seen: true,
      words: met ? 'The heading now says it.' : 'The same weakness.' }) };
  }
  return { costUsd: 0, model: 'judge-test',
    text: q.task.includes('--- the ruling')
      ? '{"confirmed":true,"words":"I have it."}'
      : '{"stands":false,"words":"It does not stand."}' };
} });
export const NO = refuses(true);

/** Ruled "does not stand", confirmed by both; its ruled build's folder. */
export async function against() {
  const file = order();
  for (let n = 1; n <= 4; n += 1) {
    if (n > 1) rebuild(file, n);
    await run(file, 3, NO);
    if (read(file).talks.some((t) => t.ruler)) {
      return { file, ruledDir: read(file).records.at(-1).buildDir };
    }
  }
  return assert.fail('never ruled');
}

export const onPage = (dir, change) => {
  const f = path.join(dir, 'index.html');
  fs.writeFileSync(f, change(fs.readFileSync(f, 'utf8')));
};

/** The ruled build again, its code different and nothing to see. */
export async function codeOnly() {
  const { file, ruledDir } = await against();
  copy(file, ruledDir, 'again');
  onPage(path.join(path.dirname(file), 'again'),
    (h) => h.replace('one', 'o\u200bne'));
  return file;
}
