// What a client uploads in the interview (LEDGER 5bw): a picture the
// reader found theirs, sharp and free of private data goes to the
// order's material store, the one road every picture takes. A file
// found otherwise travels nowhere.
import fs from 'node:fs';
import path from 'node:path';
import { imageSize } from './rules-assets.mjs';
import { mustRead } from './named-intake.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const MARK = /wordmark|logo|favicon|app-icon/i;

/** The signed intake of an order; {} for a stand-in brief or none. */
export function signedIntake(order) {
  mustRead(order);
  if (order?.intake?.kind !== 'chat') return {};
  try {
    return JSON.parse(fs.readFileSync(path.resolve(order.intake.file),
      'utf8'));
  } catch (e) {
    mustRead(order, e);
    return {};
  }
}

const RASTER = /\.(png|jpe?g|webp)$/i;

/** Why a file of the signed intake may not be used; [] when it may. A
 * picture is read by the door's mark alone, written when the intake was
 * filed: no mark, it is held. Any other file is not a picture. */
export function refusals(upload) {
  if (!RASTER.test(upload.name)) return [];
  if (upload.use?.allowed === true) return [];
  return [upload.use?.why
    ?? 'held: no mark of the door (file the intake again on the server)'];
}

/** The one function by which the order's tools take uploads. */
export const usableUploads = (uploads) => list(uploads)
  .filter((u) => refusals(u).length === 0);

/** Which files were handed over and whether each was read: names and a
 * yes or no, never anything of what is in them. */
export const sentFiles = (uploads) => list(uploads)
  .map((u) => ({ name: u.name, read: u.read === true }));

/** The names (without extension) of files refused and never sent clean
 * again: no folder may bring one back. */
export function refusedIds(order) {
  const stem = (u) => String(u.name).replace(/\.\w+$/, '').toLowerCase();
  const uploads = list(signedIntake(order).uploads);
  const ok = new Set(usableUploads(uploads).map(stem));
  return uploads.map(stem).filter((n) => !ok.has(n));
}

const slug = (name) => String(name).replace(/\.\w+$/, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);

/** The pictures of the intake that may become the order's material. */
export function intakePictures(order) {
  const signed = signedIntake(order);
  const by = new Map(list(signed.materials).map((m) => [m.ref, m]));
  return usableUploads(signed.uploads)
    .filter((u) => u.look && u.ref && RASTER.test(u.name)
      && !MARK.test(u.name) && slug(u.name))
    .map((u) => {
      const m = by.get(u.ref);
      const captured = m?.source === 'public-capture';
      return { ref: u.ref, name: slug(u.name), shows: u.look.shows,
        from: captured ? 'walk' : 'upload',
        source: captured ? m.address : `the client's upload ${u.name}`,
        permission: captured && m.permission ? `client: ${m.permission}`
          : 'client: uploaded it for this order',
        date: signed.signedAt ?? new Date().toISOString(),
        look: u.look };
    });
}

async function bytesOf(host, client, ref) {
  if (fs.existsSync(ref)) return fs.readFileSync(ref);
  const r = await host.ports.files.read(client, ref);
  if (!r.ok) throw new Error(`upload ${ref}: ${r.message}`);
  return Buffer.from(r.bytes);
}

const door = () => import(new URL(
  '../../packages/marketing/src/marketing/index.ts', import.meta.url).href);

/** The look at these very bytes, then the client's word on the thing:
 * the permission line and the print, or null when it may not be used. */
async function allowed(host, client, p, bytes, ext) {
  const m = await door();
  const look = await m.marketingLookGate(host.ports.store, { client,
    bytes: new Uint8Array(bytes), extension: ext, name: p.name,
    at: p.date, seen: p.look });
  if (!look.ok) return null;
  const page = p.from === 'walk';
  const may = await m.marketingConsentMay(host.ports.store, client,
    { kind: page ? 'page' : 'picture',
      subject: page ? p.source : look.print },
    { needsYes: false, since: p.date,
      standing: p.permission.replace(/^client: /, '') });
  return may.ok ? { line: may.line, print: look.print, consent: may.id }
    : null;
}

/** Files each accepted picture in the order's store; one already held
 * under the name is left as it is. */
export async function fileIntakePictures(host, order) {
  for (const p of intakePictures(order)) {
    const client = order.client;
    const old = await host.ports.store.get(client, 'web-material', p.name);
    if (old.ok) continue;
    const bytes = await bytesOf(host, client, p.ref);
    const size = imageSize(bytes);
    const ext = path.extname(p.ref).slice(1).toLowerCase() || 'png';
    const may = await allowed(host, client, p, bytes, ext);
    if (!may) continue;
    if (!size) throw new Error(`upload ${p.name}: not a readable picture`);
    const put = await host.ports.files.put(client,
      { purpose: 'evidence', bytes: new Uint8Array(bytes), extension: ext });
    if (!put.ok) throw new Error(`upload ${p.name}: ${put.message}`);
    const made = await host.ports.store.create(client, 'web-material', {
      client, name: p.name, ref: put.ref, from: p.from, source: p.source,
      date: p.date, permission: may.line, shows: p.shows,
      print: may.print, ...(may.consent ? { consent: may.consent } : {}),
      product: null, width: size.w, height: size.h, covered: [] });
    if (!made.ok) throw new Error(`upload ${p.name}: ${made.message}`);
  }
}
