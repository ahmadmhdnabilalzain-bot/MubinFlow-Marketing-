// Static server for dist/ with brotli on text, like a real CDN, so
// transfer sizes in the audit are honest. node tools/serve.mjs [port]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const TYPES = { '.html': 'text/html', '.js': 'text/javascript',
  '.css': 'text/css', '.avif': 'image/avif', '.webp': 'image/webp',
  '.jpg': 'image/jpeg', '.json': 'application/json' };
const port = Number(process.argv[2] || 4712);
const cache = new Map();

function load(file) {
  if (cache.has(file)) return cache.get(file);
  const ext = path.extname(file);
  const raw = fs.readFileSync(file);
  const text = ['.html', '.js', '.css', '.json'].includes(ext);
  const body = text ? zlib.brotliCompressSync(raw) : raw;
  const hit = { body, type: TYPES[ext] || 'application/octet-stream', text };
  cache.set(file, hit);
  return hit;
}

http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  const file = path.join('dist', path.normalize(p));
  if (!file.startsWith('dist') || !fs.existsSync(file)) {
    res.writeHead(404).end('not found');
    return;
  }
  const { body, type, text } = load(file);
  res.writeHead(200, { 'content-type': type,
    'content-length': body.length, 'cache-control': 'max-age=3600',
    ...(text ? { 'content-encoding': 'br' } : {}) });
  res.end(body);
}).listen(port, '127.0.0.1', () => console.log('serving dist on', port));
