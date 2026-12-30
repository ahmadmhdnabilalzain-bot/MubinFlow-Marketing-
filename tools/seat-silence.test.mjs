// A seat that gives nothing back is silent, on a real process: hung, it is
// killed with all it started; empty, it is no answer. Only trouble that
// passes by itself is silence; a refusal or a crash is a failure, and a
// refused key or credit is the team's at once. A silent seat at the paid
// door is sent twice, then by the clock, and bought once when it answers.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { tempDir } from './lib/cards-test-kit.mjs';
import { claudeAsk } from './lib/claude-ask.mjs';
import { useSpawn } from './lib/claude-spawn.mjs';
import { FRESH_SYSTEM, freshTask } from './lib/fresh-eyes.mjs';
import { answered, command } from './lib/paid-answers.mjs';
import { heardFrom, noAnswer, useQuietLimit }
  from './lib/seat-silence.mjs';
import { withUsage } from './lib/usage.mjs';

const MODEL = 'claude-sonnet-5-6';
const root = () => tempDir('silence-');

/** One claudeAsk whose command is the shell script `script`. */
async function ask(script, cmd = 'sh', screen = 'A drawing sheet.') {
  useSpawn((_c, _args, opts) => spawn(cmd, ['-c', script], opts));
  try {
    return await withUsage({ job: 'INT-silent', step: 'review',
      role: 'creative-director', service: 'website', root: root(),
      actions: ['judge:strategy'] },
    () => claudeAsk({ model: MODEL, step: 'review', channel: 'concept-judge',
      system: FRESH_SYSTEM, task: freshTask([{ id: 'a',
        firstScreen: screen }]) }));
  } finally {
    useSpawn(null);
    useQuietLimit();
  }
}

const alive = (pid) => {
  try { process.kill(pid, 0); } catch { return false; }
  // a killed child that waits to be collected is over
  if (!fs.existsSync('/proc/self/stat')) return true;
  try {
    return !/\) Z /.test(fs.readFileSync(`/proc/${pid}/stat`, 'utf8'));
  } catch { return false; } // collected since the look above
};

test('a hung seat is killed with what it started, and is no answer',
  { timeout: 60_000 }, async () => {
    const pid = path.join(root(), 'pid');
    useQuietLimit(5000);
    await assert.rejects(ask(`sleep 600 & echo $! > ${pid}; wait`),
      (e) => e.noAnswer === true && /no output/.test(e.message));
    const child = Number(fs.readFileSync(pid, 'utf8'));
    // waits for the fact; a child that outlives the minute was not killed
    while (alive(child)) await new Promise((r) => setTimeout(r, 20));
  });

test('an empty answer is no answer', async () => {
  const line = JSON.stringify({ type: 'result', result: '  ',
    modelUsage: { [MODEL]: {} }, usage: {}, total_cost_usd: 0 });
  await assert.rejects(ask(`cat >/dev/null; echo '${line}'`),
    (e) => e.noAnswer === true);
});

/** What the command prints for an API error (seen on the real one). */
function refused(status, type) {
  const lines = [{ type: 'assistant', error: type, message: { content: [] } },
    { type: 'result', subtype: 'success', is_error: true,
      api_error_status: status, result: 'API Error', usage: {} }];
  return `cat >/dev/null; printf '%s\\n' ${lines.map((l) =>
    `'${JSON.stringify(l)}'`).join(' ')}; exit 1`;
}
const kindOf = (e) => (e.noAnswer && 'silent') || (e.account && 'account')
  || 'failed';
const TABLE = [
  ['rate limit', refused(429, 'rate_limit'), 'silent'],
  ['server error', refused(500, 'server_error'), 'silent'],
  ['overloaded', refused(529, 'server_error'), 'silent'],
  ['network gone', refused(null, 'server_error'), 'silent'],
  ['bad key', refused(401, 'authentication_failed'), 'account'],
  ['forbidden', refused(403, 'authentication_failed'), 'account'],
  ['credit', refused(402, 'unknown'), 'account'],
  ['billing', refused(null, 'billing_error'), 'account'],
  ['prompt too long', refused(400, 'invalid_request'), 'failed'],
  ['no such model', refused(404, 'model_not_found'), 'failed'],
  ['an error of no type', refused(null, 'unknown'), 'failed'],
  ['a crash', 'cat >/dev/null; exit 139', 'failed'],
  ['bad arguments', 'echo "unknown option" >&2; exit 2', 'failed'],
];
for (const [what, script, kind] of TABLE) {
  test(`${what}: ${kind}`, async () => {
    await assert.rejects(ask(script), (e) => {
      assert.equal(kindOf(e), kind, e.message);
      return true;
    });
  });
}

test('a program that is not there is a failure, tried and then told',
  async () => {
    await assert.rejects(ask('', '/no/such/program'),
      (e) => kindOf(e) === 'failed');
  });

test('a seat that ends without reading its input fails, and ends nothing '
  + 'else', async () => {
  // more than a pipe holds, so the write is still out when the seat ends
  await assert.rejects(ask('exit 2', 'sh', 'A drawing sheet. '.repeat(2e4)),
    (e) => kindOf(e) === 'failed');
});

test('silent at the paid door: two sends, then the clock, one buy',
  async () => {
    const dir = root();
    let sent = 0;
    let silent = true;
    const pay = async () => {
      sent += 1;
      if (silent) throw noAnswer('nothing came');
      return { result: 'Good work.', total_cost_usd: 0.1 };
    };
    const run = () => command(() => withUsage({ job: 'INT-silent',
      step: 'review', role: 'creative-director', service: 'website',
      root: dir }, async () => {
      const door = await answered({ model: MODEL, task: 'A drawing.' }, pay,
        () => true);
      door.accept();
      return door.got.result;
    }));
    for (let i = 0; i < 10; i += 1) await assert.rejects(run);
    assert.equal(sent, 2, 'silence is not asked at every run');
    silent = false;
    const real = Date.now;
    Date.now = () => real() + 7 * 3_600_000;
    try {
      assert.equal(await run(), 'Good work.');
      assert.equal(await run(), 'Good work.');
    } finally { Date.now = real; }
    assert.equal(sent, 3, 'one buy, then read back');
  });

async function read(messages, fails) {
  const q = (async function* session() {
    yield* messages;
    if (fails) throw fails;
  })();
  const got = [];
  for await (const m of heardFrom(q, new AbortController())) got.push(m);
  return got;
}

test('an SDK seat that says nothing is no answer', async () => {
  const init = { type: 'system', subtype: 'init' };
  const blank = { type: 'result', subtype: 'success', result: ' ' };
  for (const messages of [[init], [init, blank]]) {
    await assert.rejects(read(messages), (e) => e.noAnswer === true);
  }
  const said = { type: 'assistant' };
  assert.deepEqual(await read([said]), [said]);
  // a session that breaks is a failure, whatever it had said
  for (const messages of [[init], [said]]) {
    await assert.rejects(read(messages, new Error('exited with code 1')),
      (e) => !e.noAnswer && !e.account);
  }
});

test('an SDK seat\'s typed trouble is classed like the command\'s',
  async () => {
    const with_ = (error) => [{ type: 'assistant', error }];
    await assert.rejects(read(with_('overloaded')), (e) => e.noAnswer);
    await assert.rejects(read(with_('billing_error')), (e) => e.account);
    await assert.rejects(read(with_('invalid_request')),
      (e) => !e.noAnswer && !e.account);
  });

test('an SDK seat that hangs is ended', async () => {
  useQuietLimit(200);
  const abort = new AbortController();
  const q = (async function* hung() {
    await new Promise((_, no) => abort.signal.addEventListener('abort',
      () => no(new Error('aborted'))));
  })();
  const keep = setInterval(() => {}, 1000);
  try {
    await assert.rejects(async () => {
      for await (const _ of heardFrom(q, abort));
    }, (e) => e.noAnswer === true);
  } finally {
    clearInterval(keep);
    useQuietLimit();
  }
});

/** The package sources, never walking into what was installed. */
const sources = (dir) => fs.readdirSync(dir, { withFileTypes: true })
  .flatMap((e) => {
    if (['node_modules', 'dist', '.next', 'tests'].includes(e.name)) return [];
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return sources(p);
    return /\.ts$/.test(e.name) && !/\.test\./.test(e.name) ? [p] : [];
  });

test('every SDK seat road is read through the one function', () => {
  const roads = sources('packages').map((f) => [f,
    fs.readFileSync(f, 'utf8')]).filter(([, s]) => s.includes(
    'claude-agent-sdk') && /(?<![.\w])query\(/.test(s));
  assert.ok(roads.length >= 4, `only ${roads.length} roads found`);
  assert.deepEqual(roads.filter(([, s]) => !s.includes('heardFrom(q, '))
    .map(([f]) => f), []);
});
