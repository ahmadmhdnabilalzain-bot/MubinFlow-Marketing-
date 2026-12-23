// A carousel as slides (the order names it): the cover carries the
// design's copy and the picture, each entry of `design.slides` is the
// next frame on the brand's own ground, the last one closes. Drawn by
// the social-templates set renderer in each of the order's languages.
import fs from 'node:fs';
import path from 'node:path';
import { fileTag } from './social-languages.mjs';

const nameOf = (id, i, lang, langs) => `${id}${i ? `-${i + 1}` : ''}${
  fileTag(lang, langs)}.png`;

const framesOf = (d, lang, art) => [{ copy: d.copy[lang], photo: art },
  ...d.slides.map((s) => ({ copy: s[lang] }))];

/** One language's slides into `dir`; returns { files } or { reasons }. */
async function drawLang(t, b, d, lang, ctx, dir, id) {
  const tmp = path.join(dir, `${id}-slides-${lang}`);
  try {
    const out = await t.marketingRenderSet({ kind: 'carousel', lang,
      shape: d.shape ?? '4:5', brand: ctx.brand, family: ctx.family,
      ...(ctx.proof ? { proof: true } : {}), business: ctx.business,
      slides: framesOf(d, lang, ctx.art) }, tmp,
    { ext: 'png', browser: b, allowSpill: true });
    const reasons = out.flatMap((r, i) => r.overflow.length
      ? [`${lang} slide ${i + 1}: ${r.overflow.join('; ')}`] : []);
    if (reasons.length) return { reasons };
    return { files: out.map((r, i) => {
      const name = nameOf(id, i, lang, ctx.languages);
      fs.copyFileSync(r.file, path.join(dir, name));
      return name;
    }) };
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}

/** Every slide in each language: { ok, files, design } or
 * { ok: false, reasons }. */
export async function drawCarousel(t, b, d, ctx, dir, id) {
  const files = [];
  for (const lang of ctx.languages) {
    const x = await drawLang(t, b, d, lang, ctx, dir, id);
    if (x.reasons) return { ok: false, reasons: x.reasons };
    files.push(...x.files);
  }
  return { ok: true, files, design: { family: ctx.family,
    shape: d.shape ?? '4:5', slides: d.slides.length + 1 } };
}
