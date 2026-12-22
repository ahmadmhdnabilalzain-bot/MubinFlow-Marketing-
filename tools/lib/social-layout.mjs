// The layout step of a social order: the design agent writes a design
// document for this one piece (data only), our own renderer draws it in
// the order's languages, and every fault it meets goes back in words, twice
// at most. A piece that cannot be designed is refused, never passed as a
// plain picture. The same words and picture are never designed twice.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { layoutTask } from './social-layout-brief.mjs';
import { coverTold, wholeCover } from './social-cover.mjs';
import { inStory, sceneFile } from './social-scenes.mjs';
import { sizeOf } from './whole-crop.mjs';
import { wholeScreens } from './social-layout-screens.mjs';
import { fileTag, languagesOf } from './social-languages.mjs';

const root = path.resolve(import.meta.dirname, '../..');
const T = new URL('../../packages/social-templates/src/index.ts',
  import.meta.url).href;
export const TRIES = 3;
const HEIGHTS = { '4:5': 1350, '1:1': 1080 };
const DESIGNED = new Set(['post', 'carousel']);

/** A post or carousel the writer left to the designer: it names no
 * family and no other old-style layout. */
export const usesLayout = (w) => DESIGNED.has(w.kind) && !!w.design
  && !w.design.family && !w.design.trend && !w.design.variants;

const sha = (x) => createHash('sha256').update(x).digest('hex');
const framesOf = (d) => [d.copy, ...(d.slides ?? [])];
const nameOf = (id, i, lang, langs) => `${id}${i ? `-${i + 1}` : ''}${
  fileTag(lang, langs)}.png`;

const at = (f) => path.resolve(root, f);
/** The brand's filed screens, with absolute paths. */
export const screensOf = (brand) => (brand.screens ?? []).map((s) => ({
  ...s, file: at(s.file), fileAr: s.fileAr ? at(s.fileAr) : undefined }));

const picture = (name, bytes) => ({ name, bytes, type: 'image/png' });

function filesFor(k) {
  const { screens, languages: [main] } = k;
  return [picture('photograph.png', fs.readFileSync(k.art)),
    ...Object.entries(k.scenes).map(([i, f]) => picture(
      `photograph-of-frame-${+i + 2}.png`, fs.readFileSync(f))),
    ...screens.map((s) =>
    picture(`${s.id}.png`, fs.readFileSync(main === 'ar' && s.fileAr
      ? s.fileAr : s.file)))];
}

export function parseDoc(text) {
  const m = String(text).match(/\{[\s\S]*\}/);
  try { return m ? JSON.parse(m[0]) : null; } catch { return null; }
}

/** Every line of copy has a place: one left out of a frame's stack
 * would be lost without a word, in any of the order's languages. */
export function unplaced(doc, frames, languages = languagesOf()) {
  return doc.frames.flatMap((f, i) => [['body', 'support'],
    ['kicker', 'kicker']].filter(([key, slot]) =>
    languages.some((l) => frames[i][l]?.[key]?.trim())
      && !f.text.stack.some((x) => x.slot === slot)).map(([key, slot]) =>
    `frames[${i}] leaves out the ${key}: add a ${slot} line to its stack`));
}

// frame 1 stands on the cover's picture, a later frame on its own scene
const photoOf = (k, i) => (i ? k.scenes[i - 1] : k.art);

/** A later frame shows its own scene, and only one that was made. */
export const sceneFaults = (doc, scenes) => doc.frames.flatMap((f, i) => {
  const uses = f.picture?.source === 'photo';
  if (!i || uses === !!scenes[i - 1]) return [];
  return [uses ? `frames[${i}] has no photograph of its own: use a screen `
    + 'or type alone' : `frames[${i}] has its own photograph: show it `
    + '(source "photo")'];
});

/** Draws `doc` in each language into `tmp`; the faults, in words. */
async function drawAll(t, doc, k, tmp) {
  const faults = [], files = [];
  for (const lang of k.languages) {
    for (const [i, frame] of doc.frames.entries()) {
      const file = nameOf(k.id, i, lang, k.languages);
      const r = await t.marketingRenderFrame({ frame, lang, index: i + 1,
        brand: k.brand, copy: framesOf(k.w.design)[i][lang], face: doc.face,
        height: k.height, photo: photoOf(k, i), business: k.business,
        screens: k.screens, ...(doc.thread ? { thread: { at: i,
          of: doc.frames.length } } : {}) }, path.join(tmp, file), k.browser);
      faults.push(...r.faults.map((x) => `${lang} frame ${i + 1}: ${x}`));
      files.push(file);
    }
  }
  return { faults, files };
}

async function tryDoc(t, asked, k) {
  const want = { frames: framesOf(k.w.design).length, height: k.height,
    screens: k.screens, photo: true };
  const { doc: set, faults: cut } = await wholeScreens(
    wholeCover(inStory(asked), k.w.picture), k.screens, k.languages[0],
    k.height, k.languages).catch((e) => {
    // a malformed document is told to the designer below; anything else
    // is our fault, and never passes as a screen left uncut
    if (!t.marketingCheckDoc(asked, want).length) throw e;
    return { doc: asked, faults: [] };
  });
  // what carries over and what is labelled come from the piece, by code
  const doc = carried(set, k);
  const why = t.marketingCheckDoc(doc, want);
  if (!why.length) why.push(...sceneFaults(doc, k.scenes));
  if (why.length || cut.length) return { faults: [...why, ...cut] };
  const lost = unplaced(doc, framesOf(k.w.design), k.languages);
  if (lost.length) return { faults: lost };
  const tmp = fs.mkdtempSync(path.join(k.dir, `${k.id}-draw-`));
  try {
    const r = await drawAll(t, doc, k, tmp);
    if (!r.faults.length) for (const f of r.files) {
      fs.copyFileSync(path.join(tmp, f), path.join(k.dir, f));
    }
    return r;
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}

/** The document with the piece's carried line, and the example label on
 * a photograph whose monitor shows our made-up data. */
export function carried(doc, k) {
  if (!Array.isArray(doc?.frames)) return doc;
  const lists = [k.w.design.monitors,
    ...(k.w.design.slides ?? []).map((s) => s.monitors)];
  const label = (list) => list?.map((m) => (k.desktop ?? [])
    .find((d) => d.id === m.screen)?.label).find(Boolean);
  const { thread: _t, ...rest } = doc;
  return { ...rest, ...(k.w.design.thread ? { thread: k.w.design.thread }
    : {}), frames: doc.frames.map((f, i) => (f?.picture?.source === 'photo'
    && label(lists[i]) ? { ...f, picture: { ...f.picture,
      example: { en: label(lists[i]) } } } : f)) };
}

const done = (k, doc, files) => ({ ok: true, files, design: {
  layout: true, shape: k.shape, frames: doc.frames.length,
  document: `${k.id}-layout.json` } });

/** The last design kept for this piece: { key, doc }, or null. */
const kept = (file) => {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch {
    return null;
  }
};

async function ask(t, k, designer) {
  let faults, previous, last;
  for (let n = 0; n < TRIES; n++) {
    const task = layoutTask({ brief: k.brief, kind: k.w.kind,
      picture: coverTold(k.w.picture), frames: framesOf(k.w.design),
      height: k.height, thread: k.w.design.thread,
      screens: k.screens, notes: k.w.design.notes,
      standing: k.standing, faults, previous,
      idea: k.w.campaign?.idea, languages: k.languages });
    previous = await designer({ task, first: n === 0,
      files: filesFor(k) });
    const doc = parseDoc(previous);
    const r = doc ? await tryDoc(t, doc, k)
      : { faults: ['answer one JSON object, a design document'] };
    if (!r.faults.length) return { doc, files: r.files };
    faults = r.faults;
    last = doc ?? last;
  }
  return { faults, last };
}

/** Designs one piece over its picture (`art` bytes). Returns
 * { ok, files, design } or { ok: false, reasons }. */
export async function makeLayout({ id, w, art, scenes = {}, dir, brand,
  business,
  brief, designer }) {
  const t = await import(T);
  const artFile = path.join(dir, `${id}-art.png`);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(artFile, art);
  t.marketingTagPicture(artFile, business);
  const own = Object.fromEntries(Object.entries(scenes).map(([i, s]) => {
    fs.writeFileSync(sceneFile(dir, id, +i), s.bytes);
    t.marketingTagPicture(sceneFile(dir, id, +i), business);
    return [i, sceneFile(dir, id, +i)];
  }));
  const shape = w.design.shape ?? '4:5';
  const k = { id, w, dir, brand, business, brief, shape, art: artFile,
    scenes: own,
    desktop: brand.desktop ?? [],
    languages: languagesOf(brief),
    height: HEIGHTS[shape], screens: await Promise.all(
      screensOf(brand).map(async (s) => ({ ...s,
        ...await sizeOf(s.file) }))) };
  const key = sha(JSON.stringify([framesOf(w.design), w.picture, shape,
    w.design.thread ?? '',
    w.design.notes, brand.colours, sha(art),
    Object.values(scenes).map((s) => sha(s.bytes)),
    k.screens.map((s) => sha(fs.readFileSync(s.file)))]));
  const file = path.join(dir, `${id}-layout.json`);
  const last = kept(file);
  k.standing = last?.doc;
  k.browser = await t.marketingLaunch();
  try {
    const was = last?.key === key ? last.doc : null;
    const again = was && await tryDoc(t, was, k);
    if (again && !again.faults.length) return done(k, was, again.files);
    const got = await ask(t, k, designer);
    // a refused design is kept too: when the fault was our renderer's, it
    // is drawn again free once that is mended, before anyone is asked
    const doc = got.doc ?? got.last;
    if (doc) fs.writeFileSync(file, JSON.stringify({ key, doc }, null, 1));
    if (!got.doc) return { ok: false, reasons: got.faults };
    return done(k, got.doc, got.files);
  } finally { await k.browser.close(); }
}
