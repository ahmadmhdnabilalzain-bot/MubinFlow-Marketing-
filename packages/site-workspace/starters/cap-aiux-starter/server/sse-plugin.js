// Dev and preview middleware: POST /api/chat answers as server-sent
// events. Swap `turn` for a model call to go live (see docs).
import { turn } from '../src/mock/turn.js';
import { replay } from '../src/mock/stream.js';

function readJson(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (c) => { raw += c; });
    req.on('end', () => {
      try { resolve(JSON.parse(raw || '{}')); } catch (e) { reject(e); }
    });
  });
}

const frame = (obj) => `data: ${JSON.stringify(obj)}\n\n`;

async function handle(req, res) {
  const body = await readJson(req).catch(() => null);
  if (!body) { res.statusCode = 400; return res.end('bad json'); }
  res.writeHead(200, {
    'content-type': 'text/event-stream; charset=utf-8',
    'cache-control': 'no-cache, no-transform',
    'x-accel-buffering': 'no',
    'x-vercel-ai-ui-message-stream': 'v1',
  });
  const ac = new AbortController();
  res.on('close', () => ac.abort());
  const speed = Number(body.speed) || 1;
  try {
    const events = turn(body.messages || [], body.locale);
    for await (const ev of replay(events, { signal: ac.signal, speed })) {
      res.write(frame(ev));
    }
    res.write('data: [DONE]\n\n');
  } catch { /* client aborted */ }
  res.end();
}

export function ssePlugin() {
  const route = (req, res) => {
    if (req.method !== 'POST') { res.statusCode = 405; return res.end(); }
    handle(req, res);
  };
  // Return nothing: a returned function would be a post-middleware hook.
  const mount = (server) => { server.middlewares.use('/api/chat', route); };
  return { name: 'mock-sse', configureServer: mount,
    configurePreviewServer: mount };
}
