// LanguageTool runs beside the host: started with it, restarted when it
// dies, and not ready before it answers. A stand-in server process takes
// the place of Java here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { javaArgs, superviseLanguageTool }
  from './lib/languagetool-server.mjs';

const PORT = 18000 + (process.pid % 1000);
const SERVER = `setTimeout(() => require('http').createServer((q, r) =>
  r.end('{}')).listen(${PORT}, '127.0.0.1'), 200)`;
const standIn = () => superviseLanguageTool({ port: PORT, retryMs: 50,
  command: [process.execPath, ['-e', SERVER]], log: () => {} });

test('loopback only, with a memory limit', () => {
  const args = javaArgs({ dir: '/x', port: 8081, heapMb: 768 });
  assert.ok(args.includes('-Xmx768m'));
  assert.ok(!args.includes('--public'), '--public opens it to others');
  assert.match(args.join(' '), /LanguageTool-6\.6\/languagetool-server/);
});

test('not ready before it answers; restarted when it dies', async () => {
  const lt = standIn();
  try {
    assert.equal(await lt.answers(), false);
    assert.equal(await lt.ready(10_000), true);
    const first = lt.pid();
    process.kill(first, 'SIGKILL');
    await new Promise((r) => setTimeout(r, 400));
    assert.equal(await lt.ready(10_000), true);
    assert.notEqual(lt.pid(), first);
  } finally { await lt.stop(); }
  assert.equal(await lt.answers(), false, 'stop leaves nothing running');
});

test('a server that never answers is not ready', async () => {
  const lt = superviseLanguageTool({ port: PORT + 1, retryMs: 50,
    command: ['/no/such/java', []], log: () => {} });
  try { assert.equal(await lt.ready(600), false); }
  finally { await lt.stop(); }
});
