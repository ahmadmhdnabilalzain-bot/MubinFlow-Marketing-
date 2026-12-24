// A paid ask that fails is sent twice at most, then held with the reason
// (owner: credits are not wasted). The count is written before the send,
// so a killed run is counted too; an answer clears it. A person allows
// the ask again by removing its file.
import fs from 'node:fs';
import path from 'node:path';
import { UsageRefusal } from './usage.mjs';

export const ASKS = 2;

const file = (dir, key) => path.join(dir, 'asks', `${key}.json`);
const read = (f) => (fs.existsSync(f)
  ? JSON.parse(fs.readFileSync(f, 'utf8')) : { sent: 0 });
function write(f, v) {
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, JSON.stringify(v));
}

/** Counts one send of `key`. Returns why it is refused, or the ways to
 * close it: `done` (answered), `failed(why)`, `unsent` (nothing went). */
export function asking(dir, key) {
  const f = file(dir, key);
  const was = read(f);
  if (was.sent >= ASKS) return { refused: `it was asked twice and failed `
    + `twice (${was.why ?? 'no answer was kept'}): held, and no more is `
    + `asked until a person removes ${f}` };
  write(f, { ...was, sent: was.sent + 1 });
  const unsent = () => (was.sent ? write(f, was)
    : fs.rmSync(f, { force: true }));
  return {
    done: () => fs.rmSync(f, { force: true }),
    // refused by the spend gate: nothing went, nothing was charged
    failed: (why) => (why instanceof UsageRefusal ? unsent()
      : write(f, { sent: was.sent + 1, why: String(why?.message ?? why) })),
    unsent,
  };
}
