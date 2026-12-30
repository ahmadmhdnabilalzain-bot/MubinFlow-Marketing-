// A verdict is the seat's object said alone (lib/strict-answer.mjs). A file
// that asks a model for a verdict never cuts the answer out of the reply from
// its first brace to its last: a seat that saw nothing quotes the form, and
// that quote would be read as its verdict.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const SKIP = /\/(node_modules|dist|tests|talk-probes|fixtures|\.next)\//;
const NOT = /\.test\.|testkit|-kit\.|standin|stand-in|strict-answer\./;
const CUT = /\\\{\[\\s\\S\]\*\\\}|\\\{\[\^\]\*\\\}|lastIndexOf\(["']\}["']\)/;
const KEYS = 'pass|stands|confirmed|settled|verdict|wrong|agrees|believed|'
  + 'met|proceed|approved';
const ASKS = new RegExp(`\\\\?["'\`](${KEYS}|takes|sign|usable)\\\\?["']\\s*:`);
const READS = new RegExp(`\\.(${KEYS})\\b`);

/** The source files under `dir`, the built and the borrowed left out. */
const files = (dir) => fs.readdirSync(path.join(ROOT, dir),
  { withFileTypes: true }).flatMap((e) => {
  const f = `${dir}/${e.name}`;
  if (SKIP.test(`${f}/`)) return [];
  if (e.isDirectory()) return files(f);
  return e.isFile() && /\.(mjs|ts)$/.test(f) && !NOT.test(f) ? [f] : [];
});

test('no reader of a verdict cuts it out of the reply', () => {
  const cut = [...files('tools'), ...files('packages')].filter((f) => {
    const s = fs.readFileSync(path.join(ROOT, f), 'utf8');
    return CUT.test(s) && (ASKS.test(s) || READS.test(s));
  });
  assert.deepEqual(cut, []);
});
