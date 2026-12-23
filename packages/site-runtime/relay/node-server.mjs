// The free self-hosted way to run the relay: one Node file, no install.
//   node node-server.mjs [--port 8787] [--site ./build] [--path /mf-presence]
// With --site it also serves the built site, so the page and the relay
// share one address (the page's policy allows only its own address).
// Put it behind the host's own proxy for https; it logs nothing.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { Readable } from 'node:stream';
import { createRelay } from './presence-relay.mjs';

const TYPES = { '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript', '.png': 'image/png', '.css': 'text/css',
  '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.txt': 'text/plain', '.xml': 'application/xml' };

function asRequest(req, base) {
  const body = req.method === 'GET' || req.method === 'HEAD' ? undefined
    : Readable.toWeb(req);
  return new Request(new URL(req.url, base), { method: req.method,
    headers: req.headers, body, duplex: 'half' });
}

function staticFile(root, url) {
  const p = decodeURIComponent(url.split('?')[0]);
  const f = path.join(root, p.endsWith('/') ? `${p}index.html` : p);
  const inside = f.startsWith(root + path.sep);
  return inside && fs.existsSync(f) && fs.statSync(f).isFile()
    ? f : null;
}

export function serve({ port = 8787, site = '', relayPath = '/mf-presence',
  allowHosts = null } = {}) {
  const relay = createRelay({ path: relayPath, allowHosts });
  const root = site ? path.resolve(site) : '';
  const answer = async (req, res) => {
    const base = `http://${req.headers.host ?? 'localhost'}`;
    if (req.url.split('?')[0] === relayPath) {
      const r = await relay.handle(asRequest(req, base));
      res.writeHead(r.status, Object.fromEntries(r.headers));
      if (!r.body) return res.end();
      const rs = Readable.fromWeb(r.body);
      res.on('close', () => rs.destroy());
      rs.pipe(res);
      return;
    }
    const f = root && staticFile(root, req.url);
    if (!f) return res.writeHead(404).end();
    res.writeHead(200, { 'content-type': TYPES[path.extname(f)]
      ?? 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  };
  // a request that cannot be read gets 400; the server stays up
  const server = http.createServer((req, res) => {
    answer(req, res).catch(() => {
      if (!res.headersSent) res.writeHead(400);
      res.end();
    });
  });
  return new Promise((ok) => server.listen(port, () => ok({
    server, relay, port: server.address().port,
    close: () => new Promise((done) => {
      relay.close();
      server.closeAllConnections?.();
      server.close(done);
    }) })));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`);
    return i > 0 ? process.argv[i + 1] : d; };
  const s = await serve({ port: Number(arg('port', 8787)),
    site: arg('site', ''), relayPath: arg('path', '/mf-presence') });
  console.log(`relay and site on port ${s.port}`);
}
