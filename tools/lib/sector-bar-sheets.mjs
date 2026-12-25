// The sheets of the sector comparison (LEDGER 5af, 5al): our finished
// site and each reference are cut from recordings by the same tool the
// studies use (tools/visit-shots.mjs). The references' recordings come
// from our private store, under the name each study gives, and their
// sheets stay outside the repository (MF_BAR_FRAMES).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { shots } from '../visit-shots.mjs';
import { outDir } from './visit/client.mjs';
import { fetchKept, listKept } from './visit/kept.mjs';
import { store } from './visit/keep-cli.mjs';

export const KINDS = ['main', 'menu', 'change', 'hovers', 'phone'];
/** A reference without these has no walk to compare. */
export const NEEDED = ['main', 'phone'];
export const LEAST_REFERENCES = 3;
/** Pictures one call may carry: above 20 the model's side limit falls to
 * 2000 px, and more would be refused or shrunk past reading. */
export const MOST_PICTURES = 20;
export const MOST_SIDE = 2000;

/** Which walk a recording of the store is, by its name. */
export function kindOf(name) {
  if (/phone|mobile/i.test(name)) return 'phone';
  if (/menu/i.test(name)) return 'menu';
  if (/change|transition|page/i.test(name)) return 'change';
  if (/hover|state|button/i.test(name)) return 'hovers';
  return /walk|scroll|desktop|main|visit/i.test(name) ? 'main' : null;
}

/** Cuts each recording into `<dir>/<kind>-NNN.jpg`. */
export function cutInto(dir, recordings, cut = shots) {
  fs.mkdirSync(dir, { recursive: true });
  for (const [kind, files] of Object.entries(recordings)) {
    let n = 0;
    for (const file of [files].flat().filter(Boolean)) {
      const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bar-cut-'));
      cut(file, { out: tmp });
      for (const f of fs.readdirSync(tmp).filter((x) =>
        /^sheet-\d+\.jpg$/.test(x)).sort()) {
        n += 1;
        fs.copyFileSync(path.join(tmp, f), path.join(dir,
          `${kind}-${String(n).padStart(3, '0')}.jpg`));
      }
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  }
  return dir;
}

/** The sheets of one folder by walk: { kind: [files] }. */
export function sheetsOf(dir) {
  const names = fs.existsSync(dir) ? fs.readdirSync(dir).sort() : [];
  return Object.fromEntries(KINDS.map((k) => [k, names.filter((f) =>
    new RegExp(`^${k}-\\d+\\.jpg$`).test(f)).map((f) =>
    path.join(dir, f))]).filter(([, files]) => files.length > 0));
}

/** The references of a row that have their sheets: [{ name, sheets }],
 * each found by the store name its study gives. */
export function referenceSheets(row, studies,
  root = process.env.MF_BAR_FRAMES) {
  if (!root) return [];
  return studies.filter((s) => s.store).map((s) => ({ name: s.store,
    sheets: sheetsOf(path.join(root, row, s.store)) }))
    .filter((r) => NEEDED.every((k) => r.sheets[k]));
}

const REAL = { store: () => store('bar-sheets'), listKept, fetchKept };

/** Fetches a study's recordings from the store and cuts them under
 * `<root>/<row>/<store name>`, never inside the repository. */
export async function fetchSheets(row, study, root, d = REAL, cut) {
  const to = outDir('bar-sheets', path.join(root, row, study.store));
  const s = await d.store();
  const kept = (await d.listKept(s, study.store)).map((r) => r.name)
    .filter((n) => /\.(mp4|webm)$/.test(n) && kindOf(n));
  const got = {};
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bar-rec-'));
  for (const name of kept) {
    const file = await d.fetchKept(s, `${study.store}/${name}`, tmp);
    (got[kindOf(name)] ??= []).push(file);
  }
  cutInto(to, got, cut);
  fs.rmSync(tmp, { recursive: true, force: true });
  return { dir: to, kinds: Object.keys(got) };
}

/** How many sheets of a walk every site may show. */
export function sameCounts(sites) {
  const kinds = KINDS.filter((k) => sites.some((s) => s[k]?.length));
  const cap = Math.max(1, Math.floor(MOST_PICTURES
    / Math.max(1, sites.length * kinds.length)));
  return Object.fromEntries(kinds.map((k) => [k, Math.min(cap,
    ...sites.filter((s) => s[k]?.length).map((s) => s[k].length))]));
}

/** `n` of the files, spread evenly, the first and last kept. */
export const spread = (files, n) => Array.from({ length:
  Math.min(n, files.length) }, (_, i) =>
  files[Math.round(i * (files.length - 1) / Math.max(1, n - 1))]);
