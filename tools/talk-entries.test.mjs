// The talks' rules are the engine's TypeScript. A tool that can reach them
// loads tsx at its own entry, so plain `node` still runs it; the shared
// files may not (tools/web-imports.test.mjs).
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';

const TOOLS = import.meta.dirname;
const NEED = ['lib/talks.mjs', 'lib/make-host.mjs',
  'lib/visual-flow-council.mjs'].map((f) => path.join(TOOLS, f));
const IMPORT = new RegExp(String.raw`(?:^\s*(?:import|export)\s+`
  + String.raw`(?:[\w*{}\s,$]+?\s+from\s+)?|import\(\s*)`
  + String.raw`['"](\.[^'"\n]+\.mjs)['"]`, 'gm');
const LOADS = /^import 'tsx';$|register\(\)/m;
/** Imported by the app too, so it loads nothing: run with --import tsx. */
const BY_FLAG = ['media-review.mjs'];

const read = (f) => fs.readFileSync(f, 'utf8');
function reaches(f, seen = new Set()) {
  if (NEED.includes(f)) return true;
  if (seen.has(f) || !fs.existsSync(f)) return false;
  seen.add(f);
  return [...read(f).matchAll(IMPORT)].some((m) =>
    reaches(path.resolve(path.dirname(f), m[1]), seen));
}

const entriesOf = () => fs.readdirSync(TOOLS, { recursive: true })
  .filter((f) => f.endsWith('.mjs')
    && !/\.test\.mjs$|^lib\/|testkit|fixtures\//.test(f)
    && reaches(path.join(TOOLS, f)));

const START = pathToFileURL(path.join(TOOLS, 'lib/entry-start.mjs')).href;
/** What a plain `node <file>` dies of before its first line, or ''. */
const dies = (file, flag) => new Promise((done) => execFile(
  process.execPath, [...flag ? ['--import', 'tsx'] : [], '--import', START,
    file, '--help'], { cwd: path.join(TOOLS, '..'), timeout: 120000,
    env: { ...process.env, ANTHROPIC_BASE_URL: 'http://127.0.0.1:9' } },
  (e, out, err) => done(e
    ? /^.*(?:Error|ERR_)[^\n]*$/m.exec(err)?.[0] ?? String(e) : '')));

test('every tool that reaches the talks loads tsx at its entry', () => {
  const entries = entriesOf();
  assert.ok(entries.length > 100, `only ${entries.length} found`);
  assert.deepEqual(entries.filter((f) => !BY_FLAG.includes(f)
    && !LOADS.test(read(path.join(TOOLS, f)))), []);
  for (const f of BY_FLAG) {
    assert.match(read(path.join(TOOLS, f)), /node --import tsx/);
  }
});

test('every such entry starts by hand', async () => {
  const queue = entriesOf();
  const dead = [];
  await Promise.all(Array.from({ length: 8 }, async () => {
    while (queue.length) {
      const f = queue.shift();
      const why = await dies(path.join(TOOLS, f), BY_FLAG.includes(f));
      if (why) dead.push(`${f}: ${why.slice(0, 160)}`);
    }
  }));
  assert.deepEqual(dead.sort(), []);
});

test('planted: an entry whose own imports reach TypeScript is dead by hand,'
  + ' though it names tsx', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'entry-'));
  const put = (f, text) => fs.writeFileSync(path.join(dir, f), text);
  put('b.ts', 'export const b = 1;\n');
  put('a.ts', "export { b } from './b';\n");
  const tsx = `import '${import.meta.resolve('tsx')}';\n`;
  put('dead.mjs', `${tsx}import './a.ts';\n`);
  put('lives.mjs', `${tsx}await import('./a.ts');\n`);
  assert.match(await dies(path.join(dir, 'dead.mjs')), /ERR_MODULE_NOT_FOUND/);
  put('plain.mjs', 'process.exit(3);\n');
  assert.equal(await dies(path.join(dir, 'plain.mjs')), '', 'no body runs');
  assert.equal(await dies(path.join(dir, 'lives.mjs')), '');
  fs.rmSync(dir, { recursive: true, force: true });
});
