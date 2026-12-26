// The picture service of a walked command: its queue, job by job, with no
// network. A submit is a paid call: one line in the log. A job's number
// comes from what was asked, so a fetch by number finds its picture.
import 'tsx';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { PNG } from '../lib/preview-testkit.mjs';

const json = (body) => new Response(JSON.stringify(body), { status: 200,
  headers: { 'content-type': 'application/json' } });

export function standInNetwork(log) {
  globalThis.fetch = async (url, init = {}) => {
    const u = new URL(String(url));
    const method = init.method ?? 'GET';
    if (u.hostname === 'queue.fal.run' && method === 'POST') {
      const id = crypto.createHash('sha256').update(String(init.body))
        .digest('hex').slice(0, 12);
      fs.appendFileSync(log, `picture ${id}\n`);
      const at = `https://queue.fal.run/requests/${id}`;
      return json({ request_id: id, status_url: `${at}/status`,
        response_url: at, cancel_url: `${at}/cancel` });
    }
    if (u.pathname.endsWith('/status')) return json({ status: 'COMPLETED' });
    if (u.hostname === 'queue.fal.run') {
      return json({ images: [{ url: 'https://v3.fal.media/files/a.png' }] });
    }
    if (u.hostname.endsWith('fal.media')) {
      return new Response(PNG, { status: 200,
        headers: { 'content-type': 'image/png' } });
    }
    throw new Error(`no stand-in for ${method} ${u.href}`);
  };
}
