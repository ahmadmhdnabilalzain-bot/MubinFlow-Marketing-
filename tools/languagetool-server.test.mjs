// LanguageTool runs beside the host: started with it, restarted when it
// dies, and not ready before it answers. A stand-in server process takes
// the place of Java here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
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

test('one setting moves the server, the probe and the gate', () => {
  const seen = execFileSync(process.execPath, ['--import', 'tsx', '-e', `
    const s = await import('./tools/lib/languagetool-server.mjs');
    const g = await import(
      './packages/arabic-gate/src/tool-languagetool.ts');
    console.log(s.LT_PORT, g.LANGUAGETOOL_URL);`],
  { encoding: 'utf8', env: { ...process.env, LANGUAGETOOL_PORT: '8099' },
    cwd: new URL('..', import.meta.url) });
  assert.match(seen, /^8099 http:\/\/127\.0\.0\.1:8099\/v2\/check/);
  const tier = fs.readFileSync(
    new URL('./lib/arabic-tools-tier.mjs', import.meta.url), 'utf8');
  assert.ok(!tier.includes('127.0.0.1:8081'), 'the tier asks one port');
});

test('a second host uses the server already running, and starts its own '
  + 'when that one goes', async () => {
  const port = PORT + 2;
  const first = http.createServer((q, r) => r.end('{}'));
  await new Promise((done) => first.listen(port, '127.0.0.1', done));
  const said = [];
  const lt = superviseLanguageTool({ port, retryMs: 50,
    command: [process.execPath, ['-e', SERVER.replace(`${PORT}`, `${port}`)]],
    log: (l) => said.push(l) });
  try {
    assert.equal(await lt.ready(5000), true);
    assert.equal(lt.pid(), undefined, 'it started no server of its own');
    assert.match(said.join(), /using the one/);
    first.closeAllConnections();
    await new Promise((done) => first.close(done));
    await new Promise((done) => setTimeout(done, 400));
    assert.equal(await lt.ready(10_000), true);
    assert.ok(lt.pid(), 'its own server now');
  } finally { first.close(); await lt.stop(); }
});
