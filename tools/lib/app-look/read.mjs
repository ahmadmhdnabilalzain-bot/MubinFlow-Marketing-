// Step 1: read the app. Every screen of the running app, with full
// made-up data, at each language, theme and width; what each says and
// what a stylesheet can reach. No model call is made.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { captureShots, ROOT, screenList, shotsOf } from './capture.mjs';
import { dirOf, fileRecord, shaFile } from './order.mjs';

export const workOf = (file, ...p) => path.join(dirOf(file), 'work', ...p);
export const readOf = (file) => JSON.parse(fs.readFileSync(
  path.join(dirOf(file), 'docs', 'app-read.json'), 'utf8'));

/** The two made-up worlds, seeded once per run folder. They live in the
 * temporary folder: a host folder is never inside the repository. */
export function worldsOf(file) {
  const kept = workOf(file, 'worlds.json');
  if (fs.existsSync(kept)) {
    const w = JSON.parse(fs.readFileSync(kept, 'utf8'));
    if (fs.existsSync(w.demo) && fs.existsSync(w.job)) return w;
  }
  const r = spawnSync('npx', ['tsx', 'scripts/app-look-worlds.ts',
    fs.mkdtempSync(path.join(os.tmpdir(), 'app-look-'))], { cwd: path.join(ROOT, 'apps/web'),
    encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`worlds: ${r.stderr || r.stdout}`);
  const worlds = JSON.parse(r.stdout.trim().split('\n').at(-1));
  fs.mkdirSync(path.dirname(kept), { recursive: true });
  fs.writeFileSync(kept, JSON.stringify(worlds));
  return worlds;
}

/** The "today" pictures kept with the order: phone, English, light. */
function keepBefore(file, rows) {
  const dir = path.join(dirOf(file), 'before');
  fs.mkdirSync(dir, { recursive: true });
  return rows.filter((r) => r.lang === 'en' && r.theme === 'light'
    && r.width === 390).map((r) => {
    const to = path.join(dir, `${r.screen}.jpg`);
    fs.copyFileSync(r.file, to);
    return { screen: r.screen, file: path.relative(dirOf(file), to),
      sha256: shaFile(to) };
  });
}

export async function readApp(file, order, { only, log } = {}) {
  const spec = screenList();
  const shots = shotsOf(spec, only);
  const rows = await captureShots({ worlds: worldsOf(file), shots,
    outDir: workOf(file, 'read'), log });
  // a screen that answered an error, or sent us to sign in, was not read
  const lost = rows.filter((r) => r.status >= 400 || (r.screen !== 'sign-in'
    && r.at === '/sign-in'));
  if (lost.length) throw new Error(`not read: ${lost.map((r) => r.name)
    .join(', ')}`);
  const doc = { screens: rows.map((r) => ({ ...r,
    file: path.relative(dirOf(file), r.file) })), before: keepBefore(file,
    rows) };
  const out = path.join(dirOf(file), 'docs', 'app-read.json');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, `${JSON.stringify(doc, null, 1)}\n`);
  fileRecord(file, { artifact: 'app-read', role: 'code', kind: 'make',
    files: ['docs/app-read.json'], findings: rows.reduce((n, r) => n
      + r.findings.length, 0), shots: rows.length });
  return doc;
}
