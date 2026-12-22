// A small server for a built site folder, on a free local port.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const MIME = {
  html: 'text/html', css: 'text/css', js: 'text/javascript',
  mjs: 'text/javascript', svg: 'image/svg+xml', webp: 'image/webp',
  png: 'image/png', jpg: 'image/jpeg', woff2: 'font/woff2',
  json: 'application/json', wasm: 'application/wasm', avif: 'image/avif',
  mp4: 'video/mp4',
};

function fileFor(dir, url) {
  let f = path.join(dir, decodeURIComponent(url.split('?')[0]));
  if (f.endsWith('/')) f += 'index.html';
  if (!fs.existsSync(f) && fs.existsSync(`${f}.html`)) f += '.html';
  return fs.existsSync(f) && !fs.statSync(f).isDirectory() ? f : null;
}

// Resolves to { url, close }.
function serve(dir) {
  const server = http.createServer((req, res) => {
    const f = fileFor(dir, req.url);
    if (!f) {
      res.writeHead(404);
      return res.end();
    }
    const type = MIME[path.extname(f).slice(1)] ?? 'application/octet-stream';
    res.writeHead(200, { 'content-type': type });
    return fs.createReadStream(f).pipe(res);
  });
  return new Promise((done) => server.listen(0, () => done({
    url: `http://127.0.0.1:${server.address().port}`,
    close: () => server.close(),
  })));
}

module.exports = { serve, fileFor };
