// The web suite in parts, each printing as it ends and none left to run
// past five minutes: node tools/web-tests.mjs [from-part]
// Each browser file is its own part; the rest go twenty at a time.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const LIMIT_MS = 300_000;

/** The parts, from the test files' paths under apps/web. */
export function partsOf(files, size = 20) {
  const slow = files.filter((f) => f.startsWith('tests/e2e/'));
  const rest = files.filter((f) => !slow.includes(f));
  const parts = [];
  for (let i = 0; i < rest.length; i += size) {
    parts.push(rest.slice(i, i + size));
  }
  return [...parts, ...slow.map((f) => [f])];
}

/** The development servers running from `dir` (Linux). */
export function servers(dir, proc = '/proc') {
  const at = fs.realpathSync(dir);
  return fs.readdirSync(proc).filter((p) => /^\d+$/.test(p)).filter((p) => {
    try {
      return /next[ -](dev|server)|next\/dist\/bin\/next/.test(fs.readFileSync(
        path.join(proc, p, 'cmdline'), 'utf8').replaceAll('\0', ' '))
        && fs.readlinkSync(path.join(proc, p, 'cwd')) === at;
    } catch {
      return false; // the process ended while being read
    }
  }).map(Number);
}

function run(dir, files) {
  const before = servers(dir);
  const r = spawnSync('timeout', ['-k', '10', String(LIMIT_MS / 1000),
    'npx', 'vitest', 'run', ...files], { cwd: dir, encoding: 'utf8',
    maxBuffer: 1 << 27 });
  // a part cut off leaves its server up, and every later browser file
  // then fails to start the application: end what this part started
  for (const pid of servers(dir).filter((x) => !before.includes(x))) {
    try {
      process.kill(pid, 'SIGKILL');
    } catch (e) {
      if (e.code !== 'ESRCH') throw e;
    }
  }
  const lines = `${r.stdout}${r.stderr}`.split('\n');
  const said = lines.filter((l) => /Test Files|^ +Tests|^ FAIL /.test(l));
  if (r.status === 124 || r.status === 137) {
    said.push(` FAIL  TIMED OUT after 5 minutes: ${files.join(' ')}`);
  }
  return { ok: r.status === 0, said };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const dir = path.join(path.dirname(fileURLToPath(import.meta.url)),
    '../apps/web');
  const files = fs.readdirSync(path.join(dir, 'tests'), { recursive: true })
    .filter((f) => /\.test\.tsx?$/.test(f)).map((f) => `tests/${f}`).sort();
  const parts = partsOf(files);
  let bad = 0;
  for (let i = Number(process.argv[2] ?? 1) - 1; i < parts.length; i += 1) {
    const r = run(dir, parts[i]);
    if (!r.ok) bad += 1;
    console.log(`part ${i + 1}/${parts.length} ${r.ok ? 'ok' : 'FAILED'}`);
    console.log(r.said.join('\n'));
  }
  console.log(`${bad} part(s) failed`);
  process.exitCode = bad ? 1 : 0;
}
