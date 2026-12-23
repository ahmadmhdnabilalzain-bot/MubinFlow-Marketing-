// No test process reaches a paid model or provider (LEDGER 4kg's live
// runs are run by hand, never by a test). The doors ask here: the usage
// gateway before a paid request, the command spawn before `claude`. A
// stubbed fetch and a stand-in command made in the temporary folder are
// a test's own and pass.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

/** True inside `node --test`, vitest and whatever they start. */
export const inTest = (env = process.env) =>
  Boolean(env.NODE_TEST_CONTEXT || env.VITEST);

/** True when `name` on the path is a stand-in the test itself wrote. */
export function ownStandIn(name, env = process.env) {
  const tmp = fs.realpathSync(os.tmpdir());
  for (const dir of String(env.PATH ?? '').split(path.delimiter)) {
    const file = path.join(dir, name);
    if (dir && fs.existsSync(file)) {
      return fs.realpathSync(file).startsWith(`${tmp}${path.sep}`);
    }
  }
  return false;
}

export const BLOCKED = 'blocked in tests: a test process never reaches a '
  + 'paid model or provider';
