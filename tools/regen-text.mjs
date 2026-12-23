#!/usr/bin/env node
// Everything that hangs on a pack's text, remade by one command: the
// agent files and knowledge index, the knowledge pool, the pool's
// ingest record and the rules register.
//   node tools/regen-text.mjs           remake all of it
//   node tools/regen-text.mjs --check   one line: what is stale
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
export const COMMAND = 'npm run gen:text';

const node = (...args) => ['--import', 'tsx', ...args];
/** In the order one depends on the other. */
export const STEPS = [
  { name: 'agents and knowledge index',
    make: node('tools/build-agents.mjs'),
    check: node('tools/build-agents.mjs', '--check') },
  { name: 'knowledge pool', make: node('tools/build-pool.mjs'),
    check: ['tools/regen-text.mjs', '--pool'] },
  { name: 'pool record', make: node('tools/regen-text.mjs', '--record'),
    check: node('tools/pool.mjs', 'ingest-check') },
  { name: 'rules register',
    make: node('tools/rules-register.mjs', 'build'),
    check: node('tools/rules-register.mjs', 'check') },
  // the same build writes the sweep, which the check above does not read
  { name: 'rule lines sweep',
    make: node('tools/rules-register.mjs', 'build'),
    check: node('tools/regen-text.mjs', '--sweep') },
];

const run = (args, stdio = 'pipe') => spawnSync(process.execPath, args,
  { cwd: ROOT, encoding: 'utf8', stdio, maxBuffer: 1 << 26 });

export const stale = (steps = STEPS, exec = run) =>
  steps.filter((s) => exec(s.check).status !== 0).map((s) => s.name);

export const line = (names) => (names.length
  ? `stale: ${names.join(', ')}. Run: ${COMMAND}`
  : 'generated text is current');

/** Remakes all; a second pass when a later step moved an earlier one. */
export function regenerate(steps = STEPS, exec = run) {
  let left = [];
  for (let pass = 0; pass < 2; pass++) {
    for (const s of steps) {
      const r = exec(s.make);
      if (r.status !== 0) {
        return { ok: false, failed: s.name, text: `${r.stdout}${r.stderr}` };
      }
    }
    left = stale(steps, exec);
    if (!left.length) return { ok: true };
  }
  return { ok: false, failed: left.join(', '), text: line(left) };
}

/** The pool's tracked files only: its copies are not tracked, and a
 * check writes nothing. */
async function poolCurrent() {
  const { everything } = await import('./build-pool.mjs');
  const fs = await import('node:fs');
  return everything().files.every((f) => {
    const at = path.join(ROOT, f.file);
    return fs.existsSync(at) && fs.readFileSync(at, 'utf8') === f.text;
  });
}

async function sweepCurrent() {
  const R = await import('./rules-register.mjs');
  const { sweep, testTexts } = await import('./lib/rules-sweep.mjs');
  const fs = await import('node:fs');
  const now = sweep(ROOT, testTexts(ROOT));
  return ['files', 'lines'].every((k) => fs.readFileSync(path.join(ROOT,
    R.SWEEP[k]), 'utf8') === R.renderSweep(now[k]));
}

async function main() {
  if (process.argv.includes('--sweep')) {
    process.exitCode = (await sweepCurrent()) ? 0 : 1;
  } else if (process.argv.includes('--pool')) {
    process.exitCode = (await poolCurrent()) ? 0 : 1;
  } else if (process.argv.includes('--record')) {
    const { record } = await import('./lib/regen-record.mjs');
    process.exitCode = record(ROOT);
  } else if (process.argv.includes('--check')) {
    const names = stale();
    console.log(line(names));
    process.exitCode = names.length ? 1 : 0;
  } else {
    const r = regenerate();
    if (r.ok) return console.log(line([]));
    console.error(`${r.failed} failed:\n${r.text}`);
    process.exitCode = 1;
  }
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  await main();
}
