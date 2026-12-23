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

/** A file's facts, or nothing when it has just gone. */
const look = (p) => fs.statSync(p, { throwIfNoEntry: false });

/** Bytes used under a folder, a file held twice counted once. */
function used(dir, seen = new Set()) {
  let total = 0;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) total += used(p, seen);
    else {
      const s = look(p);
      if (!s) continue; // another lane's part, finished meanwhile
      if (!seen.has(s.ino)) total += s.size;
      seen.add(s.ino);
    }
  }
  return total;
}

/** Room left: the volume's own size less what is on it, since a network
 * disk may report the space of the whole cluster. */
export function room(root, { gb = Number(process.env.VOLUME_GB) || 40 } = {}) {
  const s = fs.statfsSync(root);
  return Math.min(s.bavail * s.bsize, gb * 1e9 - used(root));
}

/** Writes a part at its place; a resent part overwrites itself. */
export async function put(req, file, upload, offset,
  left = (dir) => room(path.dirname(dir))) {
  const part = partOf(file, upload);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (left(path.dirname(file)) < SPARE) throw new Error('the store is full');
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

/** A kept file of this content, so that it is held once. */
function twin(file, sum) {
  const root = path.dirname(path.dirname(file));
  const row = list(root).find((r) => r.sha256 === sum);
  return row ? path.join(root, row.site, row.name) : null;
}

export async function done(file, upload, bytes, sum) {
  const part = partOf(file, upload);
  if (!fs.existsSync(part) && fs.existsSync(`${file}.sha256`)
    && fs.readFileSync(`${file}.sha256`, 'utf8') === sum) {
    return { bytes: fs.statSync(file).size, sha256: sum };
  }
  const got = { bytes: fs.statSync(part).size, sha256: await sha256(part) };
  if (got.bytes !== Number(bytes) || got.sha256 !== sum) {
    throw new Error('it did not arrive whole: send it again');
  }
  if (!claim(twin(file, sum) ?? part, file) && await sha256(file) !== sum) {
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
      const stat = look(f);
      return stat && { site: s, name: n, bytes: stat.size, sha256: sum,
        at: new Date(stat.mtimeMs).toISOString() };
    })
    .filter((r) => r && (all || (r.sha256 && !/\.part-/.test(r.name)))));
}
