// The kill test's fal, with the answers a provider can also give (MODE).
import { real } from './paid-kill-fs.mjs';
import { fakeFal, madeBytes } from './paid-kill-fal.mjs';

const json = (body, status = 200) => ({ status,
  headers: { 'content-type': 'application/json' },
  body: new TextEncoder().encode(JSON.stringify(body)) });
const bytes = (body) => ({ status: 200, headers: {}, body });

function submit(m, log, path) {
  if (m === 'conn') {
    throw Object.assign(new TypeError('fetch failed'),
      { cause: { code: 'ECONNREFUSED' } });
  }
  if (m === 'reject') return json({ detail: 'bad input' }, 422);
  if (!['drop', 'noid', '500'].includes(m)) return null;
  real.appendFileSync(log, `${path}\n`);
  if (m === 'drop') {
    throw Object.assign(new TypeError('fetch failed'),
      { cause: { code: 'ECONNRESET' } });
  }
  return m === 'noid' ? json({ detail: 'ok' }) : json({ detail: 'x' }, 500);
}

function file(m, id, kind) {
  if (m === 'cut') return bytes(madeBytes(id, kind).subarray(0, 20));
  if (m === 'junk') return bytes(Buffer.from('<html>error</html>'));
  return null;
}

function job(m, status) {
  if (m === 'gone') return json({ detail: 'Request not found' }, 404);
  if (m === 'down') return json({ detail: 'unavailable' }, 503);
  if (m === 'working' && status) return json({ status: 'IN_PROGRESS' });
  if (m === 'failed') {
    return status ? json({ status: 'COMPLETED' })
      : json({ detail: 'model failed' }, 422);
  }
  return null;
}

export const readerFal = (log) => {
  const good = fakeFal(log);
  return async (r) => {
    const m = process.env.MODE ?? 'ok';
    const url = new URL(r.url);
    if (r.method === 'POST') {
      return submit(m, log, url.pathname) ?? good(r);
    }
    if (r.method !== 'GET') return json({});
    const id = url.pathname.match(/r-(\d+)/)?.[1];
    const got = url.host === 'files.fal.media'
      ? file(m, id, url.pathname.split('.').pop())
      : job(m, url.pathname.endsWith('/status'));
    return got ?? good(r);
  };
};
