// What every reviewer and judge of a visual sees (fix-seat-sees; LEDGER
// 4vc, 4ut): the pixels of the piece it judges, never only its paths
// and measures. Pictures go in the call's message, after the cache
// boundary, never in the system text. A call for a visual artifact that
// carries no picture is refused here, before the model is asked.
import fs from 'node:fs';
import path from 'node:path';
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

const NO_SHOT = /Unable to capture screenshot/;

/** The pieces a page of `full` px is seen in: a long page is shown
 * whole, in pieces, never cut off at a limit (LEDGER 4za). */
export const piecesOf = (full) => Array.from(
  { length: Math.max(1, Math.ceil(full / MAX_FULL)) }, (_, i) => ({
    y: i * MAX_FULL, height: Math.min(MAX_FULL, full - i * MAX_FULL) }));

async function viewShots(b, url, v, dir) {
  const pg = await b.newPage({ viewport: { width: v.w, height: v.h } });
  try {
    await pg.goto(url, { waitUntil: 'load' });
    const full = await pg.evaluate(() => document.documentElement
      .scrollHeight);
    const at = (n) => path.join(dir, `page-${v.w}-${n}.png`);
    await pg.screenshot({ path: at('fold') });
    const out = [at('fold')];
    for (const [i, c] of piecesOf(full).entries()) {
      const f = at(i ? `full-${i + 1}` : 'full');
      await pg.screenshot({ path: f, fullPage: true,
        clip: { x: 0, width: v.w, ...c } });
      out.push(f);
    }
    return out;
  } finally { await pg.close(); }
}

/** The page at 390 and 1440 px, above the fold and the full page.
 * `html` is a file path or a url. A browser on a busy machine can fail
 * to hand over a picture: that view is taken once more in a new
 * browser, so a paid build is not lost to it. */
export async function pageShots(html, dir, launch = null) {
  const start = launch ?? (() => createRequire(import.meta.url)(
    'playwright').chromium.launch());
  const url = /^https?:|^file:/.test(html) ? html
    : `file://${path.resolve(html)}`;
  fs.mkdirSync(dir, { recursive: true });
  const once = async (v) => {
    const b = await start();
    try { return await viewShots(b, url, v, dir); } finally {
      await b.close();
    }
  };
  const out = [];
  for (const v of PAGE_VIEWS) {
    out.push(...await once(v).catch((e) => {
      if (!NO_SHOT.test(String(e))) throw e;
      return once(v);
    }));
  }
  return out.map((f) => pictureFile(f));
}

/** What a social seat sees of one post: its picture, a still. A reel
 * or a story is judged from its written description (filmFacts), never
 * from frames or a contact sheet (LEDGER 4or, 4ox). */
export const socialLook = ({ picture }) =>
  [pictureFile(picture, 'post-picture.png')];

const FRAME = /(contact.?sheet|^[a-z]*\d+-sheet\.|(^|[-_.])frames?[-_.]?\d)/i;

/** Refuses a picture that is a frame or a contact sheet of a film. */
export function assertNoFrames(files, what = 'a film seat') {
  const bad = (files ?? []).filter((f) => [f?.path, f?.name].some((n) =>
    n && FRAME.test(path.basename(n))));
  if (bad.length > 0) {
    throw new Error(`${what}: a film is judged from its written `
      + 'description, never frames or a contact sheet ('
      + `${bad.map((f) => path.basename(f.path ?? f.name)).join(', ')})`);
  }
  return files;
}

const FIGURES = ['file', 'lengthMs', 'width', 'height', 'frames'];

/** The facts a film seat is given: the figures code measured and the
 * film's written description; no contact sheet, no frame times. A film
 * with no description is refused, in words. */
export function filmFacts(facts, description) {
  if (!facts || facts.error) return facts;
  if (!description || String(description).trim().length === 0) {
    throw new Error(`${path.basename(facts.file ?? 'the film')}: the seat `
      + 'judges a film from its written description and the call '
      + 'carries none (made once by tools/lib/motion-gemini.mjs)');
  }
  const figures = Object.fromEntries(FIGURES.filter((k) => k in facts)
    .map((k) => [k, facts[k]]));
  return { ...figures, description };
}

/** The pictures as the runner's seat takes them: path and media type. */
export const asImages = (files) => assertNoFrames(files).filter((f) =>
  f.path).map((f) => ({ path: f.path, mediaType: f.type }));

/** What the campaign-build seat sees of its creatives: a still (a
 * `picture: { kind: 'still', file }`) at its placement size, as a
 * picture; a video (`{ kind: 'video', description }`) as its written
 * description, never frames. `size` is the placement's { w, h }.
 * Returns { files, films: [{ name, text }] }. */
export async function adLook(creatives) {
  const sharp = sharpOf();
  const files = [];
  const films = [];
  for (const c of creatives) {
    const p = c.picture;
    const name = (ext) => `${c.id}-${c.platform}${c.size
      ? `-${c.size.w}x${c.size.h}` : ''}.${ext}`;
    if (p?.kind === 'video' && String(p.description ?? '').trim()) {
      films.push({ name: name('txt'), text: p.description });
    } else if (p?.kind === 'still' && p.file) {
      const img = sharp(fs.readFileSync(p.file));
      const bytes = await (c.size ? img.resize(c.size.w, c.size.h,
        { fit: 'cover' }) : img).png().toBuffer();
      files.push({ name: name('png'), bytes, type: 'image/png' });
    } else {
      throw new Error(`creative ${c.id}: no picture (a still's file or `
        + 'a video\'s description): the seat cannot see it');
    }
  }
  return { files, films };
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
