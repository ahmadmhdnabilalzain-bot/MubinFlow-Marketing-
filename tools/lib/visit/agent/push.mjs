// Sending one file to the store: used by the client, and by a visit
// machine for its own recordings.
import { createHash, randomBytes } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { checkNames, storeName } from './names.mjs';

export const PART = 40 * 1024 * 1024;
export const address = (s) => `https://${s.id}-8080.proxy.runpod.net`;

/** Answers that asking again cannot change. */
const FINAL = /a site id|no such|^no$|already kept|store is full/;

export async function ask(s, url, init = {}, fetchFn = fetch) {
  for (let go = 1; ; go++) {
    try {
      const r = await fetchFn(`${address(s)}${url}`, { ...init,
        headers: { 'x-token': s.token, ...init.headers },
        signal: AbortSignal.timeout(95_000) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error ?? `the store answered ${r.status}`);
      return j;
    } catch (e) {
      if (go >= 4 || FINAL.test(e.message)) throw e;
      await new Promise((r) => setTimeout(r, 3000 * go));
    }
  }
}

export async function sum(file) {
  const h = createHash('sha256');
  for await (const part of fs.createReadStream(file)) h.update(part);
  return h.digest('hex');
}

export const enc = encodeURIComponent;
export const spot = (kind, site, name) => `/${kind}/${enc(site)}/${enc(name)}`;

/** Uploads one file; the store checks it and never replaces another. */
export async function upload(s, site, file, lane, fetchFn = fetch,
  part = PART, as) {
  const { size: bytes, mtimeMs } = fs.statSync(file);
  const name = as ?? storeName(path.basename(file), lane, mtimeMs);
  checkNames(site, name);
  const mine = await sum(file);
  const id = randomBytes(8).toString('hex');
  const fd = fs.openSync(file, 'r');
  const buf = Buffer.alloc(Math.min(part, bytes || 1));
  try {
    for (let at = 0; at === 0 || at < bytes; at += buf.length) {
      const n = fs.readSync(fd, buf, 0, buf.length, at);
      await ask(s, `${spot('part', site, name)}?upload=${id}&offset=${at}`,
        { method: 'PUT', body: buf.subarray(0, n) }, fetchFn);
    }
  } finally { fs.closeSync(fd); }
  const got = await ask(s, `${spot('done', site, name)}?upload=${id}`
    + `&bytes=${bytes}&sha256=${mine}`, {}, fetchFn);
  if (got.bytes !== bytes || got.sha256 !== mine) {
    throw new Error(`${name} did not arrive whole`);
  }
  return { site, name, bytes, sha256: mine };
}
