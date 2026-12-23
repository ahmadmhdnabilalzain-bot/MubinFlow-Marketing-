// The store's door: a small machine holding our volume. Every request
// needs the token of this run. Files go in as parts, are checked by size
// and sha256, and come out again; the machine ends when idle, the volume
// and its files stay.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { allowed, lifetime } from './serve.mjs';
import { terminate } from './end.mjs';

const SITE = /^[a-z0-9][a-z0-9-]{0,60}$/;
const NAME = /^[A-Za-z0-9][A-Za-z0-9._-]{0,120}$/;

export function place(root, site, name) {
  if (!SITE.test(site) || !NAME.test(name) || name.endsWith('.sha256')) {
    throw new Error('a site id and a plain file name');
  }
  return path.join(root, site, name);
}

export async function sha256(file) {
  const h = createHash('sha256');
  for await (const part of fs.createReadStream(file)) h.update(part);
  return h.digest('hex');
}

/** Writes a part at its place; a resent part overwrites itself. */
async function put(req, file, offset) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const at = Number(offset);
  const have = fs.existsSync(file) ? fs.statSync(file).size : 0;
  if (!(at >= 0 && at <= have)) throw new Error(`part out of order: ${have}`);
  if (at === 0) fs.writeFileSync(file, '');
  else fs.truncateSync(file, at);
  const out = fs.createWriteStream(file, { flags: 'a' });
  for await (const part of req) out.write(part);
  await new Promise((r) => out.end(r));
  return { bytes: fs.statSync(file).size };
}

async function done(file) {
  const sum = await sha256(file);
  fs.writeFileSync(`${file}.sha256`, sum);
  return { bytes: fs.statSync(file).size, sha256: sum };
}

export function list(root, site) {
  const sites = site ? [site] : fs.readdirSync(root).filter((d) =>
    SITE.test(d));
  return sites.flatMap((s) => (fs.existsSync(path.join(root, s))
    ? fs.readdirSync(path.join(root, s)) : [])
    .filter((n) => !n.endsWith('.sha256'))
    .map((n) => {
      const f = path.join(root, s, n);
      const sum = fs.existsSync(`${f}.sha256`)
        ? fs.readFileSync(`${f}.sha256`, 'utf8') : null;
      return { site: s, name: n, bytes: fs.statSync(f).size, sha256: sum };
    }));
}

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

export function keeper({ token, life, root }) {
  return createServer(async (req, res) => {
    if (!allowed(req.headers['x-token'], token)) {
      return send(res, 403, { error: 'no' });
    }
    life.begin();
    res.on('close', () => life.end());
    const u = new URL(req.url, 'http://x');
    const [, kind, site, name] = u.pathname.split('/');
    try {
      if (!kind) return send(res, 200, { ready: true });
      if (kind === 'list') return send(res, 200, list(root, site));
      const file = place(root, site, name);
      if (kind === 'file') return get(req, res, file);
      if (kind === 'part') {
        return send(res, 200, await put(req, file,
          u.searchParams.get('offset')));
      }
      if (kind === 'done') return send(res, 200, await done(file));
      send(res, 404, { error: 'no such door' });
    } catch (e) {
      send(res, 400, { error: e.message });
    }
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const life = lifetime({ clock: Date.now, terminate,
    idleMs: Number(process.env.VISIT_IDLE_MS) || undefined });
  setInterval(life.tick, 10_000);
  keeper({ token: process.env.VISIT_TOKEN, life, root: '/workspace' })
    .listen(8080);
}
