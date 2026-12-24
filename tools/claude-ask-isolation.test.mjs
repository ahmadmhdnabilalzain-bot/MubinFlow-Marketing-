// Every model call starts the claude command with the isolation flags:
// no user or plugin hooks, skills or tool servers reach the agent; it
// sees only what the door sends it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { LEAN, spawnClaude } from './lib/claude-spawn.mjs';

const FLAGS = ['--disable-slash-commands', '--strict-mcp-config',
  '--setting-sources'];
const fake = (seen) => (cmd, args) => { seen.push(args);
  return { on() {} }; };

test('every spawn through spawnClaude carries the isolation flags', () => {
  const seen = [];
  spawnClaude(['-p', '--model', 'claude-sonnet-5-6'], {}, fake(seen));
  spawnClaude(['-p', '--model', 'claude-sonnet-5-6', '--setting-sources',
    'local'], {}, fake(seen));
  for (const a of seen) {
    for (const f of FLAGS) assert.ok(a.includes(f), f);
    assert.equal(a[a.indexOf('--setting-sources') + 1], 'local');
    assert.ok(!a.includes('--bare'), 'bare breaks the login');
  }
  assert.equal(seen[1].filter((x) => x === '--setting-sources').length, 1);
  for (const f of LEAN) assert.ok(seen[0].includes(f), f);
});

test('planted: no source starts claude except through spawnClaude', () => {
  const bad = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (['node_modules', '.next', 'dist', '.git'].includes(e.name)) {
        continue;
      }
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.(mjs|ts)$/.test(e.name) && !/\.test\./.test(e.name)
        && !p.endsWith(path.join('lib', 'claude-spawn.mjs'))
        && /(spawn|execFile)(Sync)?\(\s*["']claude["']/
          .test(fs.readFileSync(p, 'utf8'))) bad.push(p);
    }
  };
  walk('tools'); walk('packages');
  assert.deepEqual(bad, []);
});

test('claude-ask run() names the flags itself', () => {
  const src = fs.readFileSync('tools/lib/claude-ask.mjs', 'utf8');
  for (const f of FLAGS) assert.ok(src.includes(`"${f}"`), f);
});
