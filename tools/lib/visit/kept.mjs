// Putting files in the study store and taking them out: parts small
// enough for the proxy, each file checked by size and sha256.
import { createHash, randomBytes } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { checkNames, storeName } from './agent/names.mjs';

export const PART = 40 * 1024 * 1024;
const address = (s) => `https://${s.id}-8080.proxy.runpod.net`;

/** Answers that asking again cannot change. */
const FINAL = /a site id|no such|^no$|already kept|store is full/;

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

const enc = encodeURIComponent;
const spot = (kind, site, name) => `/${kind}/${enc(site)}/${enc(name)}`;

/** Uploads one file; the store checks it and never replaces another. */
export async function upload(s, site, file, lane, fetchFn = fetch,
  part = PART) {
  const { size: bytes, mtimeMs } = fs.statSync(file);
  const name = storeName(path.basename(file), lane, mtimeMs);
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

export const listKept = (s, site, fetchFn = fetch, all = false) =>
  ask(s, `${site ? `/list/${enc(site)}` : '/list'}${all ? '?all=1' : ''}`,
    {}, fetchFn);

/** Fetches `<site>/<name>` into `dir`: to a part first, checked, and
 * only then in place of what was there. */
export async function fetchKept(s, which, dir, fetchFn = fetch) {
  const [site, name, ...more] = which.split('/');
  checkNames(site, name ?? '');
  const row = more.length ? null : (await listKept(s, site, fetchFn))
    .find((r) => r.name === name);
  if (!row?.sha256) throw new Error(`no such file in the store: ${which}`);
  const file = path.join(dir, name);
  const temp = `${file}.part`;
  fs.rmSync(temp, { force: true });
  fs.writeFileSync(temp, '');
  let have = 0;
  for (let go = 0; go < 30 && (have < row.bytes || !go); go++) {
    const r = await fetchFn(`${address(s)}${spot('file', site, name)}`,
      { headers: { 'x-token': s.token, range: `bytes=${have}-` } });
    if (!r.ok) throw new Error(`the store answered ${r.status}`);
    try {
      for await (const chunk of r.body) {
        fs.appendFileSync(temp, chunk);
        have += chunk.length;
      }
    } catch { /* cut off: asked again from here */ }
  }
  if (await sum(temp) !== row.sha256) {
    throw new Error(`${name} came back different: the old file stays`);
  }
  fs.renameSync(temp, file);
  return file;
}
