// The phone as a person scrolls it, for the floor judge (LEDGER 4nt).
// Ours is read from a capture folder made with `capture.mjs
// --scroll-set`; a reference from its evidence entry (`aspects.phone
// .phoneSet`, a list of { kind, label, path }). Both go through one
// builder, so ours and a reference are given a set of the same shape;
// the judge refuses a set given to one side only
// (packages/marketing floor-phone-set.ts). Nothing here judges.
import fs from 'node:fs';
import path from 'node:path';

const KINDS = ['viewport', 'strip', 'fold'];

/** The one builder: items { kind, label, file } with `file` a path on
 * disk, to the set the judge takes. Throws on an unknown kind or a
 * file that is not there; returns null for no items. */
export function buildPhoneSet(items, from = 'phone set') {
  if (items.length === 0) return null;
  return { parts: items.map((x, n) => {
    if (!KINDS.includes(x.kind)) {
      throw new Error(`${from}: part ${n + 1} has kind ${x.kind}`);
    }
    if (!fs.existsSync(x.file)) {
      throw new Error(`${from}: ${x.file} is listed but not on this `
        + 'machine; capture again');
    }
    return { kind: x.kind, label: String(x.label ?? ''),
      file: { name: path.basename(x.file),
        bytes: new Uint8Array(fs.readFileSync(x.file)) } };
  }) };
}

/** Ours: the phone view of a capture folder, or null when the capture
 * was made without --scroll-set. */
export function oursPhoneSet(dir) {
  const f = path.join(dir, 'manifest.json');
  if (!fs.existsSync(f)) return null;
  const m = JSON.parse(fs.readFileSync(f, 'utf8'));
  const v = (m.views ?? []).find((x) => x.scroll);
  if (!v) return null;
  return buildPhoneSet(v.scroll.parts.map((p) => ({ kind: p.kind,
    label: p.label, file: path.join(dir, p.file) })), `${dir} (ours)`);
}

/** A reference: the set its evidence entry names, each file fetched by
 * hash when it is held in the references clone (`held` does that). */
export function refPhoneSet(entry, held, id = entry?.id) {
  const list = entry?.aspects?.phone?.phoneSet ?? [];
  const items = list.map((x) => ({ kind: x.kind, label: x.label,
    file: held(x.path) }));
  const lost = list.filter((_, n) => !items[n].file);
  if (lost.length > 0) {
    throw new Error(`${id}: phone set held, not on this machine: `
      + `${lost.map((x) => x.path).join(', ')}; pull it from the `
      + 'references clone');
  }
  return buildPhoneSet(items, id);
}
