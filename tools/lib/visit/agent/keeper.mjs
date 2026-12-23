// The store's door: a small machine holding our volume. Every request
// needs the token of this run. Files go in as parts, are checked by size
// and sha256, and come out again; the machine ends when idle, the volume
// and its files stay.
import fs from 'node:fs';
import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import { allowed, live } from './serve.mjs';
import { terminate } from './end.mjs';
import { done, list, place, put, room } from './shelf.mjs';

const statfs = (dir) => {
  const s = fs.statfsSync(dir);
  return s.bavail * s.bsize;
};

/** What this store speaks: an older one could overwrite. */
export const STORE = 2;
export const KEEP_MS = 5 * 3600_000;

function get(req, res, file) {
  if (!fs.existsSync(file)) return send(res, 404, { error: 'no such file' });
  const size = fs.statSync(file).size;
  const start = Number(/bytes=(\d+)-/.exec(req.headers.range)?.[1] ?? 0);
  res.writeHead(start ? 206 : 200, { 'content-length': size - start,
    'content-type': 'application/octet-stream' });
  fs.createReadStream(file, { start }).pipe(res);
}

function send(res, code, body) {
  res.writeHead(code, { 'content-type': 'application/json' });
  res.end(JSON.stringify(body));
}

async function answer(req, res, root) {
  const u = new URL(req.url, 'http://x');
  const seg = u.pathname.slice(1).split('/').map(decodeURIComponent);
  const [kind, site, name, ...more] = seg;
  if (!kind) {
    return send(res, 200, { ready: true, store: STORE,
      ageMin: Math.round(process.uptime() / 60),
      statfsGb: Math.round(statfs(root) / 1e9),
      roomGb: Math.round(room(root) / 1e8) / 10 });
  }
  if (kind === 'list') {
    return send(res, 200, list(root, site, u.searchParams.has('all')));
  }
  if (more.length) throw new Error('a site id and a plain file name');
  const file = place(root, site, name);
  const q = (k) => u.searchParams.get(k);
  if (kind === 'file') return get(req, res, file);
  if (kind === 'part') {
    return send(res, 200, await put(req, file, q('upload'), q('offset')));
  }
  if (kind === 'done') {
    return send(res, 200,
      await done(file, q('upload'), q('bytes'), q('sha256')));
  }
  return send(res, 404, { error: 'no such door' });
}

export function keeper({ token, life, root }) {
  return createServer(async (req, res) => {
    if (!allowed(req.headers['x-token'], token)) {
      return send(res, 403, { error: 'no' });
    }
    life.begin();
    res.on('close', () => life.end());
    try {
      await answer(req, res, root);
    } catch (e) {
      send(res, 400, { error: e.message });
    }
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  // outlives the visit machines that copy their takes here
  const life = live({ clock: Date.now, terminate, maxMs: KEEP_MS,
    idleMs: Number(process.env.VISIT_IDLE_MS) || undefined });
  keeper({ token: process.env.VISIT_TOKEN, life, root: '/workspace' })
    .listen(8080);
}
