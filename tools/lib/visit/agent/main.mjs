// Runs on the rented machine: starts the browser as a powerless user with
// a clean environment (a visited page sees no key and no token), then
// the server.
import { execFile, spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import { createServer } from 'node:http';
import { pageChannel } from './cdp.mjs';
import { applyMode, BROWSER_SCALE, SCREEN } from './screen.mjs';
import { proof, recorder } from './recorder.mjs';
import { FPS, go, RENDERER } from './pageops.mjs';
import { runner } from './commands.mjs';
import { agent, lifetime } from './serve.mjs';
import { LIGHT } from './light.mjs';

const DIR = '/visit';
const LIGHT_URL = 'http://127.0.0.1:9001/';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const env = { PATH: process.env.PATH, DISPLAY: ':99', HOME: '/home/visitor',
  PULSE_SERVER: 'unix:/tmp/pulse.sock', LANG: 'en_GB.UTF-8' };

const x = {
  run: (cmd, args) => new Promise((yes, no) => execFile(cmd, args,
    { env, maxBuffer: 1e8 }, (e, out, err) => (e
      ? no(new Error(`${cmd}: ${String(err || e.message).slice(-300)}`))
      : yes(out)))),
  spawn(cmd, args) {
    const c = spawn(cmd, args, { env, stdio: ['pipe', 'ignore', 'inherit'] });
    c.done = new Promise((r) => c.on('close', r));
    return c;
  },
};

function browser() {
  const flags = ['--no-sandbox', '--test-type', '--no-first-run', '--kiosk',
    '--no-default-browser-check', '--user-data-dir=/home/visitor/profile',
    '--remote-debugging-port=9222', '--ignore-gpu-blocklist',
    `--force-device-scale-factor=${BROWSER_SCALE}`,
    `--window-size=${SCREEN.w / BROWSER_SCALE},${SCREEN.h / BROWSER_SCALE}`,
    '--window-position=0,0', 'about:blank'];
  const c = spawn('runuser', ['-u', 'visitor', '--', 'env', '-i',
    ...Object.entries(env).map(([k, v]) => `${k}=${v}`), 'google-chrome',
    ...flags], { env, stdio: 'ignore' });
  c.on('exit', () => setTimeout(browser, 1000));
}

/** Ends this machine through its own scoped key. */
async function terminate(why) {
  console.log(`ending the machine: ${why}`);
  const { RUNPOD_API_KEY: key, RUNPOD_POD_ID: podId, VISIT_API: api } =
    process.env;
  const query = `mutation { podTerminate(input: {podId: "${podId}"}) }`;
  for (let i = 0; i < 20; i++) {
    const r = await fetch(api, { method: 'POST', headers: {
      'content-type': 'application/json', authorization: `Bearer ${key}` },
    body: JSON.stringify({ query }) }).catch((e) => e);
    console.log(`terminate answered ${r.status ?? r.message}`);
    await sleep(30_000);
  }
}

const m = { mode: 'desktop', count: 0, dir: DIR, x, sleep, status: 0,
  clock: Date.now, pointer: { x: 1280, y: 720 }, lightPage: LIGHT_URL,
  read: (f) => fs.readFile(f), size: async (f) => (await fs.stat(f)).size };

function onEvent(method, p, send) {
  if (method === 'Network.responseReceived' && p.type === 'Document'
    && p.frameId === m.frame) m.status = p.response.status;
  if (method === 'Page.javascriptDialogOpening') {
    send('Page.handleJavaScriptDialog', { accept: false });
  }
}

async function setup(send) {
  await send('Page.enable');
  await send('Network.enable');
  m.frame = (await send('Page.getFrameTree')).frameTree.frame.id;
  await send('Browser.setDownloadBehavior', { behavior: 'deny' })
    .catch(() => {});
  await applyMode(send, m.mode);
}

const page = pageChannel({ setup, onEvent });
Object.assign(m, page, { go: (url) => go(m, url),
  fps: () => page.evaluate(FPS),
  renderer: () => page.evaluate(RENDERER) });
m.rec = recorder(m);

createServer((q, r) => r.writeHead(200, { 'content-type': 'text/html' })
  .end(LIGHT)).listen(9001, '127.0.0.1');
browser();
await sleep(6000);
m.proof = await proof(m, LIGHT_URL).catch((e) => ({ refusal: e.message }));
console.log('proof', JSON.stringify(m.proof));
const life = lifetime({ clock: Date.now, terminate,
  idleMs: Number(process.env.VISIT_IDLE_MS) || undefined });
setInterval(life.tick, 10_000);
agent({ token: process.env.VISIT_TOKEN, run: runner(m), life, dir: DIR })
  .listen(8080);
