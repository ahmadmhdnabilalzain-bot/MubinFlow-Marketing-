// Static server for fair measurements: brotli for text-like files, like
// a CDN would. node tools/serve.mjs [dir] [port]
import { createServer } from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { brotliCompressSync } from 'node:zlib';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const root = process.argv[2] || 'dist', port = +(process.argv[3] || 4712);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript',
  '.css': 'text/css', '.wasm': 'application/wasm', '.webp': 'image/webp',
  '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.gltf':
  'model/gltf+json', '.bin': 'application/octet-stream',
  '.hdr': 'application/octet-stream' };
const BR = new Set(['.html', '.js', '.css', '.wasm', '.hdr', '.gltf',
  '.bin', '.glb']);

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  let p = join(root, normalize(decodeURIComponent(url.pathname)));
  try { if (statSync(p).isDirectory()) p = join(p, 'index.html'); }
  catch { res.writeHead(404).end(); return; }
  const ext = extname(p);
  const head = { 'content-type': TYPES[ext] || 'application/octet-stream',
    'cache-control': 'no-store' };
  if (BR.has(ext) && /\bbr\b/.test(req.headers['accept-encoding'] || '')) {
    const body = brotliCompressSync(await readFile(p));
    res.writeHead(200, { ...head, 'content-encoding': 'br',
      'content-length': body.length }).end(body);
  } else {
    res.writeHead(200, head);
    createReadStream(p).pipe(res);
  }
}).listen(port, '127.0.0.1', () => console.log(`serving ${root} :${port}`));
