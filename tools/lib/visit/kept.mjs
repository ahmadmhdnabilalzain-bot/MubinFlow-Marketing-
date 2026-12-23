// Putting files in the study store and taking them out: parts small
// enough for the proxy, each file checked by size and sha256.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const PART = 40 * 1024 * 1024;
const address = (s) => `https://${s.id}-8080.proxy.runpod.net`;

async function ask(s, url, init = {}, fetchFn = fetch) {
  for (let go = 1; ; go++) {
    try {
      const r = await fetchFn(`${address(s)}${url}`, { ...init,
        headers: { 'x-token': s.token, ...init.headers },
        signal: AbortSignal.timeout(95_000) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error ?? `the store answered ${r.status}`);
      return j;
    } catch (e) {
      if (go >= 4 || /a site id|no such|^no$/.test(e.message)) throw e;
      await new Promise((r) => setTimeout(r, 3000 * go));
    }
  }
}

export async function sum(file) {
  const h = createHash('sha256');
  for await (const part of fs.createReadStream(file)) h.update(part);
  return h.digest('hex');
}

/** Uploads one file and checks what arrived against what was sent. */
export async function upload(s, site, file, fetchFn = fetch,
  part = PART) {
  const name = path.basename(file);
  const bytes = fs.statSync(file).size;
  const fd = fs.openSync(file, 'r');
  const buf = Buffer.alloc(Math.min(part, bytes || 1));
  try {
    for (let at = 0; at === 0 || at < bytes; at += buf.length) {
      const n = fs.readSync(fd, buf, 0, buf.length, at);
      await ask(s, `/part/${site}/${name}?offset=${at}`,
        { method: 'PUT', body: buf.subarray(0, n) }, fetchFn);
    }
  } finally { fs.closeSync(fd); }
  const got = await ask(s, `/done/${site}/${name}`, {}, fetchFn);
  const mine = await sum(file);
  if (got.bytes !== bytes || got.sha256 !== mine) {
    throw new Error(`${name} did not arrive whole`);
  }
  return { site, name, bytes, sha256: mine };
}

export const listKept = (s, site, fetchFn = fetch) =>
  ask(s, site ? `/list/${site}` : '/list', {}, fetchFn);

/** Fetches `<site>/<name>` into `dir`, resuming, and checks the sum. */
export async function fetchKept(s, which, dir, fetchFn = fetch) {
  const [site, name] = which.split('/');
  const row = (await listKept(s, site, fetchFn))
    .find((r) => r.name === name);
  if (!row) throw new Error(`no such file in the store: ${which}`);
  const file = path.join(dir, name);
  fs.rmSync(file, { force: true });
  let have = 0;
  for (let go = 0; go < 30 && (have < row.bytes || !go); go++) {
    const r = await fetchFn(`${address(s)}/file/${site}/${name}`,
      { headers: { 'x-token': s.token, range: `bytes=${have}-` } });
    if (!r.ok) throw new Error(`the store answered ${r.status}`);
    try {
      for await (const chunk of r.body) {
        fs.appendFileSync(file, chunk);
        have += chunk.length;
      }
    } catch { /* cut off: asked again from here */ }
  }
  if (row.sha256 && await sum(file) !== row.sha256) {
    throw new Error(`${name} came back different`);
  }
  return file;
}
