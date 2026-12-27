// What the evidence holds of the four aspects a still cannot show
// (LEDGER 4nt, 4nu, 4ny): the recording of each reference's motion
// (fetched by hash from the private references clone), its interaction
// and speed notes as facts, and its phone pictures. Nothing here
// judges; a reference's fact the notes do not say stays null.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { allLists, readList, refsDir, sha256 } from './references.mjs';

const root0 = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
const flat = (v) => (Array.isArray(v) ? v.flat() : [v ?? '']).join(' ');

/** org/visual-evidence.json (or MF_VISUAL_EVIDENCE) as id to entry. */
export function entriesNow(env = process.env, root = root0) {
  const f = env.MF_VISUAL_EVIDENCE
    ?? path.join(root, 'org/visual-evidence.json');
  if (!fs.existsSync(f)) return new Map();
  const raw = JSON.parse(fs.readFileSync(f, 'utf8'));
  const rows = Array.isArray(raw.entries) ? raw.entries : [];
  return new Map(rows.map((e) => [String(e.id), e]));
}

const picPath = (p) => (typeof p === 'string' ? p : p?.path ?? '');
/** Pictures an aspect of an entry holds (paths from the repository). */
export const aspectPictures = (e, a) => (e?.notSeen ? []
  : (e?.aspects?.[a]?.pictures ?? []).map(picPath).filter(Boolean));
/** Why an aspect is absent on an entry, or null. */
export const absentReason = (e, a) => {
  const t = flat(e?.aspects?.[a]?.absent).trim();
  return t || null;
};

/** The facts of a reference's interaction, menus and phone notes. */
export function interactionFacts(e) {
  const t = flat(e?.aspects?.interaction?.notes);
  const menus = `${flat(e?.aspects?.menus?.notes)} ${flat(
    e?.aspects?.phone?.notes)}`;
  const hover = /Hover on [^:]*: no style change/i.test(t) ? false
    : /Hover on [^:]*: changes/i.test(t) ? true : null;
  const opened = new RegExp('dropdown opened: yes|menu button opened'
    + '|opened by a|folds to', 'i');
  const none = /no dropdown found|no menu button found|not found/i;
  const menu = opened.test(menus) ? true : none.test(menus) ? false : null;
  const n = /(\d+) links and buttons carry a transition/i.exec(t);
  return { hover, focus: null, menu, transitions: n ? Number(n[1]) : null };
}

/** The phone pictures to show: first screens first, at most two. */
export function phonePictures(e) {
  const all = aspectPictures(e, 'phone');
  const first = all.filter((p) => /first|-p1\./.test(p));
  return [...first, ...all.filter((p) => !first.includes(p))].slice(0, 2);
}

/** The speed notes of an entry, as the parser reads them. */
export const speedNotes = (e) => e?.aspects?.speed?.notes ?? [];

let held = null;
const heldIndex = (root) => {
  if (held?.root !== root) {
    const m = new Map();
    for (const l of allLists(root)) {
      for (const x of readList(root, l)) m.set(x.path, x.hash);
    }
    held = { root, m };
  }
  return held.m;
};

/** A listed file on disk: here, or copied from the references clone
 * after its hash is checked. Null when it is neither. A file here that
 * does not match its list (a copy cut half way) is copied again. */
export function heldFile(rel, root = root0, refDir = refsDir()) {
  const here = path.join(root, rel);
  const hash = heldIndex(root).get(path.posix.normalize(rel));
  if (fs.existsSync(here) && (!hash || sha256(here) === hash)) return here;
  const from = path.join(refDir, rel);
  if (!hash || !fs.existsSync(from) || sha256(from) !== hash) return null;
  fs.mkdirSync(path.dirname(here), { recursive: true });
  // renamed into place, so it is never there half written
  fs.copyFileSync(from, `${here}.part`);
  fs.renameSync(`${here}.part`, here);
  return here;
}
