// What every reviewer and judge of a visual sees (fix-seat-sees; LEDGER
// 4vc, 4ut): the pixels of the piece it judges, never only its paths
// and measures. Pictures go in the call's message, after the cache
// boundary, never in the system text. A call for a visual artifact that
// carries no picture is refused here, before the model is asked.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

/** The approval artifacts whose seats judge a picture, and the kind of
 * picture each is shown (see docs/verification/fix-seat-sees.txt). */
export const VISUAL_ARTIFACTS = {
  'website-build': 'website', 'concept-preview': 'website',
  'landing-page-build': 'website', 'website-launch': 'website',
  'business-kit': 'logo', 'copy-deliverable': 'social',
  'campaign-build': 'ad' };

export const isVisual = (artifact) => artifact in VISUAL_ARTIFACTS;

const TYPES = { '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp' };

/** A picture file as the call carries it: { name, bytes, type }. */
export function pictureFile(file, name = path.basename(file)) {
  const type = TYPES[path.extname(file).toLowerCase()];
  if (!type) throw new Error(`${file}: not a picture the judge can see`);
  const bytes = fs.readFileSync(file);
  if (bytes.length === 0) throw new Error(`${file}: the picture is empty`);
  return { name, bytes, type, path: file };
}

/** Refuses a call that judges a visual piece with no picture. */
export function assertSees(files, what) {
  const n = (files ?? []).filter((f) => f?.bytes?.length && f.type)
    .length;
  if (n === 0) throw new Error(`${what}: the seat judges a picture and `
    + 'its call carries none (a judge sees pixels, not paths)');
  return n;
}

/** The sizes a page is seen at (LEDGER: the page at 390 and 1440). */
export const PAGE_VIEWS = [{ w: 390, h: 844 }, { w: 1440, h: 900 }];
const MAX_FULL = 6000;

const sharpOf = () => createRequire(new URL(
  '../../packages/asset-pipe/package.json', import.meta.url))('sharp');

/** The page at 390 and 1440 px, above the fold and full page: four
 * pictures. `html` is a file path or a url. */
export async function pageShots(html, dir) {
  const { chromium } = createRequire(import.meta.url)('playwright');
  const url = /^https?:|^file:/.test(html) ? html
    : `file://${path.resolve(html)}`;
  fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch();
  const out = [];
  try {
    for (const v of PAGE_VIEWS) {
      const pg = await b.newPage({ viewport: { width: v.w, height: v.h } });
      await pg.goto(url, { waitUntil: 'load' });
      const full = await pg.evaluate(() => document.documentElement
        .scrollHeight);
      const at = (n) => path.join(dir, `page-${v.w}-${n}.png`);
      await pg.screenshot({ path: at('fold') });
      await pg.screenshot({ path: at('full'), fullPage: true,
        clip: { x: 0, y: 0, width: v.w, height: Math.min(full,
          MAX_FULL) } });
      out.push(at('fold'), at('full'));
      await pg.close();
    }
  } finally { await b.close(); }
  return out.map((f) => pictureFile(f));
}

/** Three frames of a film (a tenth, half and nine tenths in). */
export function filmFrames(film, dir, lengthMs) {
  fs.mkdirSync(dir, { recursive: true });
  return [0.1, 0.5, 0.9].map((k, i) => {
    const out = path.join(dir, `frame-${i + 1}.png`);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss',
      String((lengthMs * k) / 1000), '-i', film, '-frames:v', '1', out]);
    return pictureFile(out);
  });
}

/** What a social seat sees of one post: its picture; a reel or a story
 * adds the contact sheet and three frames. `facts` is `factsOf`. */
export function socialLook({ picture, film, facts, dir }) {
  const files = [pictureFile(picture, 'post-picture.png')];
  if (film && facts && !facts.error) {
    files.push(pictureFile(facts.contactSheet, 'film-contact-sheet.png'));
    if (facts.file && facts.lengthMs) {
      files.push(...filmFrames(facts.file, path.join(dir, 'frames'),
        facts.lengthMs));
    }
  }
  return files;
}

/** The pictures as the runner's seat takes them: path and media type. */
export const asImages = (files) => files.filter((f) => f.path).map((f) => ({
  path: f.path, mediaType: f.type }));

/** An ad creative at its placement size: the picture file, resized to
 * the placement's own width and height. */
export async function adLook(creatives) {
  const sharp = sharpOf();
  const out = [];
  for (const c of creatives) {
    const { w, h } = c.size;
    const bytes = await sharp(fs.readFileSync(c.file)).resize(w, h,
      { fit: 'cover' }).png().toBuffer();
    out.push({ name: `${c.id}-${c.platform}-${w}x${h}.png`, bytes,
      type: 'image/png' });
  }
  return out;
}

/** The logo sheet and the applications of a kit directory: its pngs,
 * the lockup first, then the applications (cards, signatures, signs). */
export async function logoLook(kitDir, max = 8) {
  const all = [];
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true })
    .forEach((e) => (e.isDirectory() ? walk(path.join(d, e.name))
      : all.push(path.join(d, e.name))));
  walk(kitDir);
  const png = all.filter((f) => f.endsWith('.png')).sort();
  const sheet = png.filter((f) => /lockup|sheet|logo\//.test(f));
  const apps = png.filter((f) => !sheet.includes(f));
  const files = [...sheet.slice(0, 3), ...apps].slice(0, max)
    .map((f) => pictureFile(f, path.relative(kitDir, f)
      .replace(/[\\/]/g, '-')));
  if (files.length === 0) {
    const svg = all.find((f) => f.endsWith('route-lockup.svg'));
    if (svg) {
      const sharp = sharpOf();
      files.push({ name: 'route-lockup.png', type: 'image/png',
        bytes: await sharp(fs.readFileSync(svg)).png().toBuffer() });
    }
  }
  return files;
}
