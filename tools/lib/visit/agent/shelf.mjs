// The files on our volume. A file arrives beside its name, is checked
// against the sender's size and sum, and takes the name only if no other
// content holds it. Only files with a sum are listed. Nothing is deleted
// but an upload's own part.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { checkNames, SITE } from './names.mjs';

const UPLOAD = /^[a-f0-9]{8,32}$/;
/** Space left alone, so a full volume never breaks what is on it. */
export const SPARE = 256 * 1024 * 1024;

export function place(root, site, name) {
  checkNames(site, name);
  return path.join(root, site, name);
}

const partOf = (file, upload) => {
  if (!UPLOAD.test(upload ?? '')) throw new Error('an upload needs an id');
  return `${file}.part-${upload}`;
};

export async function sha256(file) {
  const h = createHash('sha256');
  for await (const chunk of fs.createReadStream(file)) h.update(chunk);
  return h.digest('hex');
}

const free = (dir) => {
  const s = fs.statfsSync(dir);
  return s.bavail * s.bsize;
};

/** Writes a part at its place; a resent part overwrites itself. */
export async function put(req, file, upload, offset, room = free) {
  const part = partOf(file, upload);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (room(path.dirname(file)) < SPARE) throw new Error('the store is full');
  const at = Number(offset);
  const have = fs.existsSync(part) ? fs.statSync(part).size : 0;
  if (!(at >= 0 && at <= have)) throw new Error(`part out of order: ${have}`);
  if (at === 0) fs.writeFileSync(part, '');
  else fs.truncateSync(part, at);
  const out = fs.createWriteStream(part, { flags: 'a' });
  const failed = new Promise((_, no) => out.on('error', no));
  await Promise.race([failed, (async () => {
    for await (const chunk of req) {
      if (!out.write(chunk)) await new Promise((r) => out.once('drain', r));
    }
    await new Promise((r) => out.end(r));
  })()]);
  return { bytes: fs.statSync(part).size };
}

/** Takes the name without ever replacing what holds it. */
function claim(part, file) {
  try {
    fs.linkSync(part, file);
  } catch (e) {
    if (e.code === 'EEXIST') return false;
    fs.copyFileSync(part, file, fs.constants.COPYFILE_EXCL);
  }
  return true;
}

export async function done(file, upload, bytes, sum) {
  const part = partOf(file, upload);
  const got = { bytes: fs.statSync(part).size, sha256: await sha256(part) };
  if (got.bytes !== Number(bytes) || got.sha256 !== sum) {
    throw new Error('it did not arrive whole: send it again');
  }
  if (!claim(part, file) && await sha256(file) !== sum) {
    fs.rmSync(part);
    throw new Error(`${path.basename(file)} is already kept with other `
      + 'content: nothing was changed; rename your file');
  }
  fs.writeFileSync(`${file}.sha256`, sum);
  fs.rmSync(part);
  return got;
}

/** What is kept. `all` also shows what has no sum (never whole). */
export function list(root, site, all = false) {
  const sites = site ? [site] : fs.readdirSync(root).filter((d) =>
    SITE.test(d));
  return sites.flatMap((s) => (fs.existsSync(path.join(root, s))
    ? fs.readdirSync(path.join(root, s)) : [])
    .filter((n) => !n.endsWith('.sha256'))
    .map((n) => {
      const f = path.join(root, s, n);
      const sum = fs.existsSync(`${f}.sha256`)
        ? fs.readFileSync(`${f}.sha256`, 'utf8') : null;
      const { size, mtimeMs } = fs.statSync(f);
      return { site: s, name: n, bytes: size, sha256: sum,
        at: new Date(mtimeMs).toISOString() };
    })
    .filter((r) => all || (r.sha256 && !/\.part-/.test(r.name))));
}
