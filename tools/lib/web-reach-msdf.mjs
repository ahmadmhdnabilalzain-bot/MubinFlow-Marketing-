// The build step behind msdf-text (LEDGER 4vy): it makes the signed-
// distance atlas and the shaping table the page needs, from the brand
// font (Inter for Latin words, Noto Sans Arabic when the words hold
// Arabic) or from a .ttf or .otf the order holds. The words are shaped
// here, once, with HarfBuzz, so the page carries no shaper and no
// WebAssembly: it reads a table. Two files land beside the page.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { plainOf } from './web-mounts.mjs';

const root = path.resolve(import.meta.dirname, '..', '..');
const FONTS = path.join(root, 'packages/brand-kit/fonts');
const ARABIC = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;
const FONT_FILE = /\.(ttf|otf)$/i;
export const MSDF_TEXT_MAX = 120;
export const ATLAS_MAX = 200000;
const load = (f) => import(pathToFileURL(path.join(root, f)).href);

/** The brand font file for these words. */
export const brandFontFor = (text) => path.join(FONTS, ARABIC.test(text)
  ? 'NotoSansArabic-Regular.ttf' : 'Inter-Regular.otf');

function fontOf(props, ctx) {
  const named = String(props.font ?? '');
  if (!named) return { file: brandFontFor(props.text) };
  const rel = named.replace(/^\//, '');
  if (!FONT_FILE.test(rel) || !(ctx.files ?? []).includes(rel)) {
    return { error: `msdf-text: "font" must be a .ttf or .otf file of `
      + `this order, or empty for the brand font; "${named}" is not one` };
  }
  return { file: path.join(ctx.dir ?? '.', rel) };
}

function wordFaults(props, inner) {
  const t = String(props.text ?? '');
  if (!t.trim()) return ['msdf-text: "text" holds no words'];
  if ([...t].length > MSDF_TEXT_MAX) return [`msdf-text: "text" is `
    + `${[...t].length} letters; ${MSDF_TEXT_MAX} is the most`];
  // the real words stay in the page for readers, search and no-script
  return plainOf(inner).includes(t.replace(/\s+/g, ' ').trim()) ? []
    : [`msdf-text: the mount's own words must hold the same text as `
      + `"text" (${JSON.stringify(t)}), as real HTML`];
}

/** { faults, extra }: extra has the two files' names. */
export async function msdfBuild(props, inner, ctx) {
  const faults = wordFaults(props, inner);
  const f = fontOf(props, ctx);
  if (f.error) faults.push(f.error);
  if (faults.length) return { faults, extra: {} };
  const atlasMod = await load('packages/asset-pipe/src/msdf-atlas.ts');
  const textMod = await load('packages/site-runtime/src/web-b/msdf/text.ts');
  const bytes = new Uint8Array(fs.readFileSync(f.file));
  const rec = textMod.recordingShaper(atlasMod.hbShaper(bytes));
  const lay = textMod.layoutText(rec, props.text, { size: props.size,
    maxWidth: props.maxWidth, dir: props.dir, align: props.align });
  if (lay.glyphs.some((g) => g.gid === 0)) return { faults: [
    'msdf-text: the font has no glyph for some letter of the words'],
  extra: {} };
  const atlas = await atlasMod.buildMsdfAtlas(bytes, [props.text]);
  if (atlas.png.length > ATLAS_MAX) return { faults: [`msdf-text: the `
    + `atlas is ${atlas.png.length} bytes; ${ATLAS_MAX} is the most`],
  extra: {} };
  const json = Buffer.from(JSON.stringify({ atlas: atlas.json,
    table: rec.table }));
  const h = crypto.createHash('sha256').update(bytes).update(json)
    .digest('hex').slice(0, 8);
  const stem = `mf-msdf-${h}`;
  fs.mkdirSync(ctx.dir, { recursive: true });
  fs.writeFileSync(path.join(ctx.dir, `${stem}.png`), atlas.png);
  fs.writeFileSync(path.join(ctx.dir, `${stem}.json`), json);
  return { faults: [], extra: { atlas: `${stem}.png`,
    data: `${stem}.json` } };
}
