// A product's story, as its capture step filed it: story.json beside the
// screens. It names which screen is the cover, which are the steps of a
// flow, which part of a screen is followed, and which screens show one
// record to its different readers. The builder reads it for any client;
// a client with none keeps the plain staged pages. A screen it names
// that is not filed stops the build. Pictures are used as captured.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { emptiness, MOST_EMPTY } from './blank.mjs';

const sharp = createRequire(new URL(
  '../../../../packages/asset-pipe/package.json', import.meta.url))('sharp');

export const STORY_FILE = 'story.json';

/** Every screen id a story names. */
export const idsOf = (s) => [...new Set([
  s.cover?.desk, ...s.cover?.phones ?? [], ...s.cover?.more ?? [],
  s.cover?.own?.desk, s.cover?.own?.phone, ...s.cover?.own?.wall ?? [],
  s.cover?.about,
  ...s.flow?.steps ?? [], s.thread?.screen, s.thread?.phone,
  ...s.wall?.pieces ?? [],
  // both halves of `small`: the wide screen and what a phone is shown
  ...Object.entries(s.small ?? {}).flat(),
  ...s.shelf?.screens ?? [],
  ...(s.records ?? []).flatMap((r) => r.views.map((v) => v.screen)),
].filter(Boolean))];

/** The stories filed beside the order's captures, one per product. */
export function filedStories(captures = []) {
  const dirs = [...new Set(captures.map((a) => path.dirname(a.file)))];
  return dirs.flatMap((dir) => {
    const file = path.join(dir, STORY_FILE);
    return fs.existsSync(file) ? [{ dir, ...JSON.parse(
      fs.readFileSync(file, 'utf8')) }] : [];
  });
}

/** A piece is a named part of a filed screen; where the Arabic screen
 * is laid out from the other side, `cropAr` says where its part is. */
const source = (s, id) => {
  const crop = s.pieces?.[id]?.crop ?? s.crops?.[id];
  return { from: s.pieces?.[id]?.from ?? id, crop,
    cropAr: s.pieces?.[id]?.cropAr ?? crop };
};

const found = (dir, name) => ['webp', 'png', 'jpg']
  .map((e) => path.join(dir, `${name}.${e}`)).find((f) => fs.existsSync(f));

/** Why the stories cannot be built: every screen not filed, by name. */
export function storyFaults(stories) {
  return stories.flatMap((s) => idsOf(s)
    .filter((id) => !found(s.dir, source(s, id).from))
    .map((id) => `${STORY_FILE} of ${s.product}: no screen file "${id}"`));
}

/** `rect` as whole pixels of a picture `meta` wide and tall. */
const pixels = ([x, y, w, h], meta) => ({
  left: Math.round(x * meta.width), top: Math.round(y * meta.height),
  width: Math.round(w * meta.width), height: Math.round(h * meta.height) });

/** The part of a capture that is shown: the story's crop, then its empty
 * foot cut away. `box` is that part, as shares of the capture. */
async function cut(from, crop = [0, 0, 1, 1]) {
  const meta = await sharp(from).metadata();
  const part = await sharp(from).extract(pixels(crop, meta)).png()
    .toBuffer();
  const { keep, empty } = await emptiness(part);
  const size = pixels(crop, meta);
  const height = Math.round(size.height * keep);
  const buffer = keep < 1 ? await sharp(part).extract({ left: 0, top: 0,
    width: size.width, height }).png().toBuffer() : part;
  const [x, y, w, h] = crop;
  return { buffer, width: size.width, height, empty,
    box: [x, y, w, h * keep] };
}

/** One picture in two widths under `out`/assets. */
async function sizes(out, from, name, crop) {
  fs.mkdirSync(path.join(out, 'assets'), { recursive: true });
  const part = await cut(from, crop);
  const half = Math.round(part.width / 2);
  const save = async (file, width) => sharp(part.buffer)
    .resize({ width, withoutEnlargement: true }).webp({ quality: 82 })
    .toFile(path.join(out, file));
  const src = `assets/sty-${name}.webp`;
  const small = `assets/sty-${name}-half.webp`;
  await save(src, part.width);
  await save(small, half);
  return { src, small, half, w: part.width, h: part.height,
    box: part.box, empty: part.empty };
}

/** A phone capture's Arabic twin is named "<screen>-ar-phone". */
const arabic = (dir, id) => found(dir, `${id}-ar`)
  ?? found(dir, `${id.replace(/-phone$/, '')}-ar-phone`);

async function screens(out, s, only) {
  const all = {};
  for (const id of idsOf(s)) {
    const { from, crop, cropAr } = source(s, id);
    const en = await sizes(out, found(s.dir, from), id, crop);
    const local = only === 'en' ? null : arabic(s.dir, from);
    all[id] = { en, ar: local
      ? await sizes(out, local, `${id}-ar`, cropAr) : en };
  }
  // a wide screen may name the capture a phone is shown instead
  for (const [id, small] of Object.entries(s.small ?? {})) {
    for (const lang of ['en', 'ar']) all[id][lang].onPhone = all[small][lang];
  }
  return all;
}

const hollow = (s, pictures) => Object.entries(pictures).flatMap(([id, p]) =>
  Object.entries(p).filter(([, pic]) => pic.empty > MOST_EMPTY)
    .map(([lang, pic]) => `${STORY_FILE} of ${s.product}: screen "${id}" (${
      lang}) is ${Math.round(pic.empty * 100)}% empty; show a fuller state`));

/** { stories: { product name: story with its pictures under `out` },
 * faults: the screens too empty to show }. */
export async function prepareStories(out, stories, screensLanguage) {
  const all = {};
  const faults = [];
  for (const s of stories) {
    const pictures = await screens(out, s, screensLanguage);
    faults.push(...hollow(s, pictures));
    all[s.product] = { ...s, pictures };
  }
  return { stories: all, faults };
}
