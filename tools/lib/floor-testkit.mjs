// A floor verdict for tests of the flow tools (LEDGER 4mg): made by the
// contract's own comparison (packages/marketing/tests/marketing/
// floor-kit.ts), through tsx, never by a second copy of the rule.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');

/** Writes a verdict file and returns its path. `o`: { job, kind,
 * subject, round, ours } as `verdictOf` takes them. */
export function verdictFile(dir, name, o) {
  const f = path.join(dir, name);
  const kit = path.join(root, 'packages/marketing/tests/marketing/'
    + 'floor-kit.ts');
  const code = `import('${kit}').then((m) => process.stdout.write(`
    + `JSON.stringify(m.verdictOf(${JSON.stringify({ job: 'INT-floor',
      ...o })}))))`;
  const r = spawnSync(process.execPath, ['--import', 'tsx', '-e', code],
    { cwd: root, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stderr);
  fs.writeFileSync(f, r.stdout);
  return f;
}

/** A passing row, as the flow keeps it on an order. */
export const passRow = (kind, subject) => ({ kind, subject, round: 1,
  outcome: 'pass' });
