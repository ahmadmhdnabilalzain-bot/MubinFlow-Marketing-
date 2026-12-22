// A product's story, as its capture step filed it: story.json beside the
// screens. It names which screen is the cover, which are the steps of a
// flow, which part of a screen is followed, and which screens show one
// record to its different readers. The builder reads it for any client;
// a client with none keeps the plain staged pages. A screen it names
// that is not filed stops the build. Pictures are used as captured.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const sharp = createRequire(new URL(
  '../../../../packages/asset-pipe/package.json', import.meta.url))('sharp');

export const STORY_FILE = 'story.json';

/** Every screen id a story names. */
export const idsOf = (s) => [...new Set([
  s.cover?.desk, ...s.cover?.phones ?? [], ...s.cover?.more ?? [],
  s.cover?.own?.desk, s.cover?.own?.phone,
  ...s.flow?.steps ?? [], s.thread?.screen, s.thread?.phone,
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

const found = (dir, name) => ['webp', 'png', 'jpg']
  .map((e) => path.join(dir, `${name}.${e}`)).find((f) => fs.existsSync(f));

/** Why the stories cannot be built: every screen not filed, by name. */
export function storyFaults(stories) {
  return stories.flatMap((s) => idsOf(s).filter((id) => !found(s.dir, id))
    .map((id) => `${STORY_FILE} of ${s.product}: no screen file "${id}"`));
}

/** One picture in two widths under `out`/assets. */
async function sizes(out, from, name) {
  fs.mkdirSync(path.join(out, 'assets'), { recursive: true });
  const meta = await sharp(from).metadata();
  const half = Math.round(meta.width / 2);
  const save = async (file, width) => sharp(from)
    .resize({ width, withoutEnlargement: true }).webp({ quality: 82 })
    .toFile(path.join(out, file));
  const src = `assets/sty-${name}.webp`;
  const small = `assets/sty-${name}-half.webp`;
  await save(src, meta.width);
  await save(small, half);
  return { src, small, w: meta.width, h: meta.height, half };
}

async function screens(out, s) {
  const all = {};
  for (const id of idsOf(s)) {
    const en = await sizes(out, found(s.dir, id), id);
    // a phone capture's Arabic twin is named "<screen>-ar-phone"
    const local = found(s.dir, `${id}-ar`)
      ?? found(s.dir, `${id.replace(/-phone$/, '')}-ar-phone`);
    all[id] = { en, ar: local ? await sizes(out, local, `${id}-ar`) : en };
  }
  return all;
}

/** { product name: story with its pictures under `out` }. */
export async function prepareStories(out, stories) {
  const all = {};
  for (const s of stories) {
    all[s.product] = { ...s, pictures: await screens(out, s) };
  }
  return all;
}
