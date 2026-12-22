// A name that code uses and nobody defines runs only when its line is
// reached: one left by a join (`capUsd`, 22 December) would have stopped
// a client's order. The type checker reads every tool for such names,
// and only for them.
// Run: node tools/check-names.mjs [tsconfig.json]
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const CONFIG = 'tools/tsconfig.names.json';
// "Cannot find name", with and without a suggestion, and a shorthand
// property with no value in scope
const UNDEFINED = /error TS(2304|2552|18004):/;
// Node has it; its types reach it by a file this check does not open
const KNOWN = /Cannot find name 'setImmediate'/;

/** The names the compiler's output says nobody defines. */
export const undefinedNames = (out) => out.split('\n')
  .filter((l) => UNDEFINED.test(l) && !KNOWN.test(l));

/** Reads the files a tsconfig names; throws when the checker itself
 * did not run, so that silence never passes for a clean result. */
export function checkNames(config = CONFIG) {
  const r = spawnSync('node_modules/.bin/tsc',
    ['-p', config, '--pretty', 'false'],
    { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 });
  if (r.error) throw r.error;
  const bad = /error TS(5\d{3}|6053|18003):.*/.exec(r.stdout);
  if (bad || r.status === null || r.stderr.trim()) {
    throw new Error(`the name check did not run: ${
      bad?.[0] ?? (r.stderr.trim() || r.signal)}`);
  }
  return undefinedNames(r.stdout);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const found = checkNames(process.argv[2]);
  for (const l of found) console.error(l);
  if (found.length) process.exit(1);
  console.log('names ok (every name a tool uses is defined)');
}
