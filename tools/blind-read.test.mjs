// The fresh reader is meant to know nothing: its call carries its own
// line and the thing to judge, and no pack, guide or sector bar.
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import fs from 'node:fs';
import { PassThrough } from 'node:stream';
import { test } from 'node:test';
import { tempDir } from './lib/cards-test-kit.mjs';
import { claudeAsk } from './lib/claude-ask.mjs';
import { useSpawn } from './lib/claude-spawn.mjs';
import { FRESH_SYSTEM, freshTask } from './lib/fresh-eyes.mjs';
import { withUsage } from './lib/usage.mjs';
import { useTestPool } from './lib/clean-testkit.mjs';

useTestPool();

const task = freshTask([{ id: 'a', firstScreen: 'A drawing sheet.' }]);
const MODEL = 'claude-opus-5-6';

/** A stand-in for the command: keeps what it was started and fed with. */
function fake(seen) {
  return (cmd, args) => {
    const p = new EventEmitter();
    Object.assign(p, { stdin: new PassThrough(), stdout: new PassThrough(),
      stderr: new PassThrough() });
    seen.args = args;
    p.stdin.on('data', (d) => { seen.sent = `${seen.sent ?? ''}${d}`; });
    p.stdin.on('finish', () => {
      p.stdout.write(`${JSON.stringify({ type: 'result', result: '{}',
        modelUsage: { [MODEL]: {} }, usage: {}, total_cost_usd: 0 })}\n`);
      setImmediate(() => p.emit('close', 0));
    });
    return p;
  };
}

async function sent(spec) {
  const seen = {};
  useSpawn(fake(seen));
  try {
    await withUsage({ job: 'INT-blind', step: 'concept-fresh',
      role: 'creative-director', service: 'website',
      actions: ['judge:strategy'], root: tempDir('blind-') },
    () => claudeAsk({ model: MODEL, step: 'review', ...spec }));
  } finally { useSpawn(null); }
  const at = seen.args.indexOf('--system-prompt-file');
  seen.system = at >= 0 ? fs.readFileSync(seen.args[at + 1], 'utf8')
    : seen.args[seen.args.indexOf('--system-prompt') + 1];
  return seen;
}

test('the fresh reader is sent its line and the screens, no pack',
  async () => {
    const got = await sent({ system: FRESH_SYSTEM, task });
    assert.equal(got.system, FRESH_SYSTEM);
    assert.deepEqual(JSON.parse(got.sent.trim()).message.content,
      [{ type: 'text', text: task }]);
  });

test('the reader\'s line with another job goes through the door',
  async () => {
    await assert.rejects(sent({ system: FRESH_SYSTEM,
      task: 'Write the home page.' }),
    // the door of a clean step: held to the cases it was sent (5cn)
    /clean pool: the step is not made: no <taken> block/);
  });
