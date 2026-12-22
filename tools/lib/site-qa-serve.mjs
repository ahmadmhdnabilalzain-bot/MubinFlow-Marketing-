// A throwaway static server for the site QA gate: the page folder is
// served on this machine only, so root links work and a missing file
// answers 404, as on a real host.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const TYPES = { '.html': 'text/html', '.css': 'text/css',
  '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.ico': 'image/x-icon',
  '.txt': 'text/plain', '.xml': 'application/xml', '.mp4': 'video/mp4',
  '.webm': 'video/webm' };

/** The file a request path names under root, or null (never outside). */
export function fileFor(root, urlPath) {
  let p;
  try { p = decodeURIComponent(urlPath.split('?')[0]); } catch { return null; }
  const f = path.resolve(root, `.${p.endsWith('/') ? `${p}index.html` : p}`);
  if (f !== root && !f.startsWith(root + path.sep)) return null;
  return fs.existsSync(f) && fs.statSync(f).isFile() ? f : null;
}

/** Serve root; resolves to { origin, close }. */
export function serve(root) {
  const dir = path.resolve(root);
  // a build with a server part (site build: <folder>.server.json) has
  // its count answered by the host, so a press in QA is no dead request
  const hosted = fs.existsSync(`${dir}.server.json`);
  const server = http.createServer((req, res) => {
    if (hosted && req.method === 'POST' && req.url === '/api/count') {
      res.writeHead(204);
      return res.end();
    }
    const f = fileFor(dir, req.url);
    if (!f) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'content-type':
      TYPES[path.extname(f).toLowerCase()] ?? 'application/octet-stream' });
    return res.end(fs.readFileSync(f));
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () =>
    resolve({ origin: `http://127.0.0.1:${server.address().port}`,
      close: () => new Promise((done) => server.close(done)) })));
}
