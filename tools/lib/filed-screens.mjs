// The pictures the order's material road filed (`order_pictures`) become
// the order's `screenAssets` and `agencyCaptures`, with their source,
// date and permission, before any command that reads screens. So a walk,
// a still or an upload reaches the site without anyone typing a command.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { suiteRecordOf } from './visual-flow-council.mjs';
import { realClock } from './make-host.mjs';

const pkg = (p) => new URL(`../../packages/${p}`, import.meta.url).href;

/** The filed pictures of the order's client and their bytes. */
async function filedOf(file, client) {
  const h = await import(pkg('host-file/src/index.ts'));
  const r = await h.openFileHost(`${path.resolve(file)}.store`,
    { clock: realClock(), allowInsideRepository: true });
  if (!r.ok) throw new Error(`product store: ${r.code}: ${r.message}`);
  try {
    const l = await r.host.ports.store.list(client, 'web-material');
    if (!l.ok) throw new Error(`filed pictures: ${l.message}`);
    const out = [];
    for (const { record } of l.records) {
      const b = await r.host.ports.files.read(client, record.ref);
      if (!b.ok) throw new Error(`${record.name}: ${b.message}`);
      out.push({ record, bytes: Buffer.from(b.bytes) });
    }
    return out;
  } finally { await r.host.close(); }
}

/** The live product a picture shows, or null when nobody said. */
function productOf(record, live) {
  if (record.product) return live.includes(record.product)
    ? record.product : null;
  return live.length === 1 ? live[0] : null;
}

/** The order with `filed` on it, and what could not be placed. Pure but
 * for writing each picture into `dir`. */
export function withFiled(order, filed, dir) {
  const live = suiteRecordOf(order)?.live ?? [];
  const skipped = [];
  const shows = new Map();
  const assets = new Map((order.screenAssets ?? []).map((a) => [a.id, a]));
  const captures = new Map((order.agencyCaptures ?? [])
    .map((c) => [c.file, c]));
  for (const { record, bytes } of filed) {
    const product = productOf(record, live);
    if (!product) {
      skipped.push(`${record.name}: which live product it shows is not `
        + `said (${live.join(', ') || 'none signed'})`);
      continue;
    }
    fs.mkdirSync(dir, { recursive: true });
    const out = path.join(dir, `${record.name}.png`);
    fs.writeFileSync(out, bytes);
    if (record.shows) shows.set(record.name, record.shows);
    const rel = path.relative(process.cwd(), out);
    assets.set(record.name, { id: record.name, product, file: rel });
    captures.set(rel, { file: rel,
      sha256: crypto.createHash('sha256').update(bytes).digest('hex'),
      source: record.source, date: record.date.slice(0, 10),
      allowedBy: record.permission });
  }
  listScreens(dir, shows);
  const after = assets.size === 0 ? order : { ...order,
    screenAssets: [...assets.values()],
    agencyCaptures: [...captures.values()] };
  return { after, skipped };
}

/** screens.json of the filed pictures: what each shows, as its own record
 * says it, so the pages' writers have it and nobody types the list. */
function listScreens(dir, shows) {
  if (shows.size === 0) return;
  const at = path.join(dir, 'screens.json');
  const had = fs.existsSync(at) ? JSON.parse(fs.readFileSync(at, 'utf8')) : [];
  const rows = new Map(had.map((s) => [s.id, s]));
  for (const [id, text] of shows) {
    rows.set(id, { id, file: `${id}.png`, shows: text });
  }
  fs.writeFileSync(at, `${JSON.stringify([...rows.values()], null, 2)}\n`);
}

/** Records on the order what was filed since the last look. An order with
 * no product store has nothing filed. */
export async function syncFiledScreens(file, { read, write }) {
  if (!fs.existsSync(`${path.resolve(file)}.store`)) return;
  const order = read(file);
  const filed = await filedOf(file, order.client);
  if (filed.length === 0) return;
  const { after, skipped } = withFiled(order, filed,
    path.join(path.dirname(path.resolve(file)), 'material'));
  for (const s of skipped) console.log(`NOT PLACED ${s}`);
  if (JSON.stringify(after) !== JSON.stringify(order)) {
    write(file, after);
    console.log(`SCREENS from the filed material: `
      + `${after.screenAssets.map((a) => a.id).join(', ')}`);
  }
}
