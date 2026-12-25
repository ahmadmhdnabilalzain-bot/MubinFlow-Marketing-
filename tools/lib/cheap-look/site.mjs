// The eye review of a whole site (5co): every page type is looked at, and
// the record holds the hash of every file, so delivery can refuse any
// other bytes. A page changed by any later road no longer matches.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { eyePage, shaOf } from './gate.mjs';

const isPage = (p) => /\.html?$/i.test(p);
const is404 = (p) => /(^|\/)404\.html?$/i.test(p);
const isHome = (p) => /^(ar\/|en\/)?index\.html$/i.test(p);

/** The pages that stand for the site: each language's first page, one
 * inner page, one with a form and the 404 page. */
export function pageTypes(files) {
  const pages = files.filter((f) => isPage(f.path));
  const home = pages.filter((f) => isHome(f.path));
  const form = pages.find((f) => !is404(f.path)
    && /<form\b/i.test(Buffer.from(f.bytes).toString('utf8')));
  const inner = pages.find((f) => !isHome(f.path) && !is404(f.path)
    && f !== form);
  const lost = pages.find((f) => is404(f.path));
  return [...new Set([...home, inner, form, lost].filter(Boolean)
    .map((f) => f.path))];
}

/** Writes the files out, reviews each page type and returns the record.
 * `review(file, { ask, model })` defaults to the page review. */
export async function reviewSite(files, { ask, model, review = eyePage }
= {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cheap-site-'));
  try {
    for (const f of files) {
      const to = path.join(dir, f.path);
      fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.writeFileSync(to, Buffer.from(f.bytes));
    }
    const faults = [];
    let costUsd = 0;
    for (const page of pageTypes(files)) {
      const eye = await review(path.join(dir, page), { ask, model });
      costUsd += eye.costUsd ?? 0;
      if (!eye.ok) faults.push(...eye.faults.map((x) => `${page}: ${x}`));
    }
    return { ok: faults.length === 0, faults, costUsd, files: Object
      .fromEntries(files.map((f) => [f.path, shaOf(Buffer.from(f.bytes))])) };
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

/** Why these files may not be delivered on this record; [] when they may. */
export function siteLookFaults(files, look) {
  if (!look?.files) return ['cheap look: the site was never reviewed'];
  const sent = new Set(files.map((f) => f.path));
  const other = [
    ...files.filter((f) => look.files[f.path] !== shaOf(Buffer.from(
      f.bytes))).map((f) => f.path),
    ...Object.keys(look.files).filter((p) => !sent.has(p)),
  ];
  if (other.length) {
    return [`cheap look: the review is of other files: ${other.join(', ')}`];
  }
  if (look.ok !== true) {
    return look.faults?.length ? look.faults
      : ['cheap look: a line of the list is broken'];
  }
  return [];
}

/** The delivery gate: the given record, else a review made now with
 * `ask`, else refused. */
export async function siteLook(files, { look, ask, model } = {}) {
  const given = typeof look === 'function' ? await look(files) : look;
  const record = given ?? (ask ? await reviewSite(files, { ask, model })
    : null);
  return siteLookFaults(files, record);
}

/** A record of these very files with nothing broken: for tests only,
 * whose own review is in tools/cheap-look-site.test.mjs. */
export const clearLook = (files) => ({ ok: true, faults: [], files: Object
  .fromEntries(files.map((f) => [f.path, shaOf(Buffer.from(f.bytes))])) });
