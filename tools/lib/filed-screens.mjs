// The pictures the order's material road filed (`order_pictures`) become
// the order's `screenAssets` and `agencyCaptures`, with their source,
// date and permission, before any command that reads screens. So a walk,
// a still or an upload reaches the site without anyone typing a command.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { suiteRecordOf } from './visual-flow-council.mjs';
import { realClock } from './make-host.mjs';
import { fileIntakePictures, intakePictures } from './client-pictures.mjs';

const pkg = (p) => new URL(`../../packages/${p}`, import.meta.url).href;

/** The filed pictures of the order's client and their bytes. */
async function filedOf(file, order) {
  const h = await import(pkg('host-file/src/index.ts'));
  const r = await h.openFileHost(`${path.resolve(file)}.store`,
    { clock: realClock(), allowInsideRepository: true });
  if (!r.ok) throw new Error(`product store: ${r.code}: ${r.message}`);
  const client = order.client;
  try {
    await fileIntakePictures(r.host, order);
    const { usable, held } = await (await import(
      pkg('marketing/src/marketing/index.ts')))
      .marketingUsableMaterial(r.host.ports.store, client);
    const out = [];
    for (const record of usable) {
      const b = await r.host.ports.files.read(client, record.ref);
      if (!b.ok) throw new Error(`${record.name}: ${b.message}`);
      out.push({ record, bytes: Buffer.from(b.bytes) });
    }
    return { filed: out, held: held.map((h) => ({ name: h.record.name,
      why: h.why })) };
  } finally { await r.host.close(); }
}

/** The live product a picture shows, or null when nobody said; a client
 * with no list of products sells one thing: what they are. */
function productOf(record, live, client) {
  if (!live.length) return record.product || client;
  if (record.product) return live.includes(record.product)
    ? record.product : null;
  return live.length === 1 ? live[0] : null;
}

/** The order without what may no longer be used: the file stays on
 * disk, the order no longer names it. */
export function withoutHeld(order, held) {
  const gone = new Set(held.map((h) => h.name));
  const lost = (order.screenAssets ?? []).filter((a) => gone.has(a.id));
  if (!lost.length) return order;
  const files = new Set(lost.map((a) => a.file));
  return { ...order,
    screenAssets: order.screenAssets.filter((a) => !gone.has(a.id)),
    agencyCaptures: (order.agencyCaptures ?? [])
      .filter((c) => !files.has(c.file)) };
}

/** The order with `filed` on it, and what could not be placed. Pure but
 * for writing each picture into `dir`. */
export function withFiled(order, filed, dir) {
  const live = suiteRecordOf(order)?.live ?? [];
  const skipped = [];
  const assets = new Map((order.screenAssets ?? []).map((a) => [a.id, a]));
  const captures = new Map((order.agencyCaptures ?? [])
    .map((c) => [c.file, c]));
  for (const { record, bytes } of filed) {
    const product = productOf(record, live, order.client);
    if (!product) {
      skipped.push(`${record.name}: which live product it shows is not `
        + `said (${live.join(', ') || 'none signed'})`);
      continue;
    }
    fs.mkdirSync(dir, { recursive: true });
    const ext = path.extname(record.ref ?? '') || '.png';
    const out = path.join(dir, `${record.name}${ext}`);
    fs.writeFileSync(out, bytes);
    const rel = path.relative(process.cwd(), out);
    assets.set(record.name, { id: record.name, product, file: rel });
    captures.set(rel, { file: rel,
      sha256: crypto.createHash('sha256').update(bytes).digest('hex'),
      source: record.source, date: record.date.slice(0, 10),
      allowedBy: record.permission });
  }
  const after = assets.size === 0 ? order : { ...order,
    screenAssets: [...assets.values()],
    agencyCaptures: [...captures.values()] };
  return { after, skipped };
}

/** Records on the order what was filed since the last look. An order with
 * no product store has nothing filed. */
export async function syncFiledScreens(file, { read, write }) {
  const stored = fs.existsSync(`${path.resolve(file)}.store`);
  if (!stored && !fs.existsSync(file)) return;
  const order = read(file);
  if (!stored && intakePictures(order).length === 0) return;
  const { filed, held } = await filedOf(file, order);
  if (filed.length === 0 && held.length === 0) return;
  const { after, skipped } = withFiled(withoutHeld(order, held), filed,
    path.join(path.dirname(path.resolve(file)), 'material'));
  for (const h of held) console.log(`HELD ${h.name}: ${h.why}`);
  for (const s of skipped) console.log(`NOT PLACED ${s}`);
  if (JSON.stringify(after) !== JSON.stringify(order)) {
    write(file, after);
    console.log(`SCREENS from the filed material: `
      + `${(after.screenAssets ?? []).map((a) => a.id).join(', ')}`);
  }
}
