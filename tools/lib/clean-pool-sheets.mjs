// The picture sheets of the clean website cases, from the app's private
// file storage, each held against clean-pool/websites/pictures.json.
// The store is the database (`DATABASE_URL`, the `file_pieces` table)
// or, for local runs, the file host's folder (`MF_SHEETS_DIR`). The
// sheets show other people's sites: they are never in git and have no
// public address. A sheet missing or altered throws; a step never goes
// on without its pictures.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { tsImport } from 'tsx/esm/api';
import { servedFiles } from './clean-pool-entry.mjs';

export const REPO = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)), '../..');
/** The owner of the sheets. Sign-up ids end in six hex digits, so no
 * client can be given this one. */
export const OWNER = 'shared-library';
const PURPOSE = 'evidence';
export const sha256 = (bytes) =>
  createHash('sha256').update(bytes).digest('hex');
export const refOf = (sha) => `${OWNER}/${PURPOSE}/${sha.slice(0, 24)}.webp`;

export function readPictures(root = REPO) {
  const file = path.join(root, 'clean-pool', 'websites', 'pictures.json');
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

/** A package's TypeScript source, also under plain `node`. */
const source = (file) =>
  tsImport(`../../packages/${file}`, import.meta.url);

async function folderStore(dir) {
  const { openFileFiles } = await source('host-file/src/files.ts');
  // the clock serves only upload addresses, which are never asked for
  const files = openFileFiles(dir, { now: async () => ({ ok: false }) });
  return {
    get: async (sha) => {
      const r = await files.read(OWNER, refOf(sha));
      if (r.ok) return Buffer.from(r.bytes);
      // the file host refuses bytes that do not match their name
      return fs.existsSync(path.join(dir, refOf(sha)))
        ? Buffer.alloc(0) : null;
    },
    put: async (bytes) => {
      const r = await files.put(OWNER,
        { purpose: PURPOSE, bytes, extension: 'webp' });
      if (!r.ok) throw new Error(r.message);
    },
    close: async () => {},
  };
}

/** Runs `fn` on the pieces in one transaction with the owner bound, so
 * it works where row-level isolation is on. */
async function databaseStore(url) {
  const { connectPg, dbBlobs } = await source('host-pg/src/index.ts');
  const db = await connectPg(url, { max: 2 });
  const bound = (fn) => db.transaction(async (tx) => {
    await tx.query("select set_config('app.client', $1, true)", [OWNER]);
    return fn(dbBlobs({ ...tx, transaction: (f) => f(tx) }));
  });
  return {
    get: async (sha) => {
      const b = await bound((s) => s.get(OWNER, refOf(sha)));
      return b.length ? Buffer.from(b) : null;
    },
    put: (bytes) => bound((s) =>
      s.put(OWNER, refOf(sha256(bytes)), bytes)),
    close: () => db.close(),
  };
}

export async function openSheetStore(env = process.env) {
  if (env.MF_SHEETS_DIR) return folderStore(env.MF_SHEETS_DIR);
  if (env.DATABASE_URL) return databaseStore(env.DATABASE_URL);
  throw new Error('no private sheet store is configured: set '
    + 'DATABASE_URL (the app) or MF_SHEETS_DIR (a local folder)');
}

async function readSheet(store, site, row) {
  let bytes;
  try {
    bytes = await store.get(row.sha256);
  } catch (e) {
    throw new Error(`the sheet store cannot be read: ${e.message}`);
  }
  if (!bytes) {
    throw new Error(`${site}: ${row.file} is missing from the sheet store`);
  }
  if (sha256(bytes) !== row.sha256) {
    throw new Error(`${site}: ${row.file} in the sheet store is altered`);
  }
  return { file: row.file, sha256: row.sha256, bytes, stills: row.stills };
}

const seen = new Map();

/** Stored pictures pass the gate of the pool's files (5cs): the list of
 * sheets and the site's case must both be served. Draft until the pool
 * is confirmed: the lead removes `draft` with the confirmation. */
function admitted(root, site) {
  const served = [...servedFiles(root, { draft: true })];
  const listed = served.includes('clean-pool/websites/pictures.json');
  if (!listed || !served.some((f) => f.endsWith(`/cases/${site}.md`))) {
    throw new Error(`${site}: not admitted to the clean pool, so it has `
      + 'no pictures (clean-pool/entries.json)');
  }
}

/** Every sheet of a case, in pictures.json order, or an error. Kept in
 * memory after the first read. */
export async function loadSheets(site, { root = REPO, env = process.env,
  open = openSheetStore } = {}) {
  const rows = readPictures(root)[site]?.sheets;
  if (!rows?.length) throw new Error(`no sheets are listed for ${site}`);
  admitted(root, site);
  const key = `${root}\n${site}`;
  if (seen.has(key)) return seen.get(key);
  const store = await open(env);
  try {
    const got = [];
    for (const row of rows) got.push(await readSheet(store, site, row));
    seen.set(key, got);
    return got;
  } finally {
    await store.close();
  }
}
