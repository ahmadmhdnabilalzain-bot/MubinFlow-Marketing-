// node lab/app-directions/b2/serve.mjs  ->  http://localhost:4173
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url));
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css':
  'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2',
  '.json': 'application/json', '.png': 'image/png', '.mp4': 'video/mp4' };
http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  const f = path.join(root, u === '/' ? 'index.html' : u);
  const ok = f.startsWith(root) && fs.existsSync(f);
  if (!ok || fs.statSync(f).isDirectory()) {
    res.writeHead(404); return res.end('not found');
  }
  res.writeHead(200, { 'content-type': T[path.extname(f)] || 'text/plain' });
  fs.createReadStream(f).pipe(res);
}).listen(4173, () => console.log('http://localhost:4173'));
