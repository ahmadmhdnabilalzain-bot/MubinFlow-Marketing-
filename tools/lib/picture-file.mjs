// Nothing accepted lives on a working disk only: every accepted cast view
// and believed frame goes into the app's file store (the files port) as a
// JPEG, with its record, and the film step reads it from there. The port
// is the app's own; its folder form under jobs/<order>/pictures is
// committed, so a lost container loses nothing.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const sharp = createRequire(new URL(
  '../../packages/asset-pipe/package.json', import.meta.url))('sharp');
export const MOST = 2_000_000;
const sha = (b) => createHash('sha256').update(b).digest('hex').slice(0, 12);
const json = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

/** The picture as a high-quality JPEG of about 2 MB or less. */
export async function jpegUnder(bytes, most = MOST) {
  let out;
  for (let q = 93; q >= 63; q -= 6) {
    out = await sharp(bytes).jpeg({ quality: q, mozjpeg: true }).toBuffer();
    if (out.length <= most) break;
  }
  return out;
}

/** The app's file store in its folder form, under `folder`. */
export async function storeAt(folder) {
  const { openFileFiles } = await import(
    '../../packages/host-file/src/files.ts');
  return openFileFiles(folder, { now: async () => ({ ok: true,
    instant: new Date().toISOString() }),
  localDate: () => new Date().toISOString().slice(0, 10) });
}

const walk = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir,
  { withFileTypes: true }).flatMap((e) => (e.isDirectory()
  ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)])) : []);

// what the judge or the casting accepted, by the hash of its bytes
function accepted(files) {
  const out = new Map();
  for (const f of files.filter((x) => x.endsWith('.json'))) {
    const r = json(f);
    if (path.basename(path.dirname(f)) === 'people' && r.verdict?.believed) {
      out.set(r.id, r);
    }
    if (path.basename(f) === 'person.json' && r.accepted) {
      for (const v of r.views) {
        const png = path.join(path.dirname(f), `${v.id}.png`);
        if (fs.existsSync(png)) out.set(sha(fs.readFileSync(png)),
          { view: v.id, person: r.id, verdict: v.verdict });
      }
    }
  }
  return out;
}

/** Files every accepted picture under `work` and returns the index, by
 * the picture's place under `work`. */
export async function fileAccepted({ work, store, client, index }) {
  const all = walk(work);
  const good = accepted(all);
  const out = fs.existsSync(index) ? json(index) : {};
  const put = async (bytes) => {
    const r = await store.put(client, { purpose: 'media', bytes,
      extension: 'jpg' });
    if (!r.ok) throw new Error(`the picture was not filed: ${r.message}`);
    return r.ref;
  };
  for (const f of all) {
    const name = path.relative(work, f);
    if (f.endsWith('person.json') && json(f).accepted) {
      out[name] = { record: json(f) };
    }
    if (!f.endsWith('.png')) continue;
    const id = sha(fs.readFileSync(f));
    if (!good.has(id) || out[name]?.id === id) continue;
    out[name] = { id, ref: await put(await jpegUnder(
      fs.readFileSync(f))), record: good.get(id) };
  }
  fs.mkdirSync(path.dirname(index), { recursive: true });
  fs.writeFileSync(index, `${JSON.stringify(out, null, 1)}\n`);
  return out;
}

/** One filed picture's bytes, or an error: never a stand-in. */
export async function filed({ store, client, index, name }) {
  const at = fs.existsSync(index) && json(index)[name];
  if (!at?.ref) throw new Error(`no accepted picture is filed as ${name}`);
  const got = await store.read(client, at.ref);
  if (!got.ok) throw new Error(`${name} is not in the store: ${got.message}`);
  return Buffer.from(got.bytes);
}

/** Puts the filed pictures and casts back under `work` where they are
 * gone, so no person is cast or paid for twice. */
export async function restoreAccepted({ work, store, client, index }) {
  if (!fs.existsSync(index)) return [];
  const made = [];
  for (const [name, at] of Object.entries(json(index))) {
    const to = path.join(work, name);
    if (fs.existsSync(to)) continue;
    fs.mkdirSync(path.dirname(to), { recursive: true });
    if (name.endsWith('person.json')) {
      fs.writeFileSync(to, `${JSON.stringify(at.record, null, 1)}\n`);
    } else {
      const jpg = await filed({ store, client, index, name });
      fs.writeFileSync(to, await sharp(jpg).png().toBuffer());
    }
    made.push(name);
  }
  return made;
}

/** The order's own store, index and client: the one call a flow makes. */
export async function orderPictures(home) {
  const store = await storeAt(path.join(home, 'pictures'));
  return { store, client: 'agency', work: path.join(home, 'work'),
    index: path.join(home, 'pictures', 'index.json') };
}
