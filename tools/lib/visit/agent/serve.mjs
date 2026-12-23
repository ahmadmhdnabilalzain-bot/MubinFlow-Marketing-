// The door of the machine: every request needs the token of this run.
// The machine ends itself after 20 minutes without a command and after
// 4 hours at most.
import { createServer } from 'node:http';
import { createHash, timingSafeEqual } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { sha256 } from './shelf.mjs';

export const IDLE_MS = 20 * 60_000;
/** The boot script's own hard stop, counted from the start of the boot. */
export const MAX_MS = 4 * 3600_000;
/** The server's own end, early enough that its last copy is done. */
export const VISIT_MS = MAX_MS - 15 * 60_000;

const digest = (s) => createHash('sha256').update(String(s)).digest();
export const allowed = (given, token) =>
  Boolean(token) && timingSafeEqual(digest(given), digest(token));

/** A recording is closed this long before the 4 hours are up. */
export const CLOSE_MS = 15 * 60_000;
/** The longest an end waits for a copy to the store. */
export const COPY_MS = 10 * 60_000;

/** Ends the machine once, when it has been idle or alive too long. A
 * running recording is activity, and is closed before the limit. */
export function lifetime({ clock, terminate, idleMs = IDLE_MS,
  maxMs = MAX_MS, born = clock(), recording = () => false,
  close = () => {} }) {
  let last = clock();
  let busy = 0;
  let ended = false;
  function tick() {
    const now = clock();
    if (recording()) {
      last = now;
      if (now - born >= maxMs - CLOSE_MS) close();
    }
    const why = now - born >= maxMs ? 'the 4 hours are up'
      : !busy && now - last >= idleMs ? 'no command for 20 minutes' : '';
    if (why && !ended) {
      ended = true;
      terminate(why);
    }
    return why;
  }
  const begin = () => { busy += 1; };
  const end = () => { busy -= 1; last = clock(); };
  return { tick, begin, end };
}

/** A lifetime that looks at itself every ten seconds. */
export function live(options, every = setInterval) {
  const life = lifetime(options);
  every(life.tick, 10_000);
  return life;
}

function send(res, code, body) {
  res.writeHead(code, { 'content-type': 'application/json' });
  res.end(JSON.stringify(body));
}

const bodyOf = (req) => new Promise((yes, no) => {
  let text = '';
  req.on('data', (d) => {
    text += d;
    if (text.length > 1e5) req.destroy();
  });
  req.on('end', () => yes(text));
  req.on('error', no);
});

function sendFile(req, res, dir, name) {
  const file = path.join(dir, path.basename(name));
  if (!fs.existsSync(file)) return send(res, 404, { error: 'no such file' });
  const size = fs.statSync(file).size;
  const start = Number(/bytes=(\d+)-/.exec(req.headers.range)?.[1] ?? 0);
  res.writeHead(start ? 206 : 200, { 'content-length': size - start,
    'content-type': 'application/octet-stream' });
  fs.createReadStream(file, { start }).pipe(res);
}

/** The server. `run(name, args)` carries out a command. */
export function agent({ token, run, life, dir }) {
  return createServer(async (req, res) => {
    if (!allowed(req.headers['x-token'], token)) {
      return send(res, 403, { error: 'no' });
    }
    life.begin();
    res.on('close', () => life.end());
    try {
      if (req.method === 'GET' && req.url.startsWith('/file/')) {
        return sendFile(req, res, dir, req.url.slice(6));
      }
      if (req.method === 'GET' && req.url.startsWith('/sum/')) {
        const f = path.join(dir, path.basename(req.url.slice(5)));
        return send(res, 200, { sha256: await sha256(f) });
      }
      if (req.method === 'GET') return send(res, 200, { ready: true });
      const { cmd, args } = JSON.parse(await bodyOf(req));
      send(res, 200, { ok: true, result: await run(cmd, args) });
    } catch (e) {
      send(res, 200, { ok: false, error: e.message });
    }
  });
}
