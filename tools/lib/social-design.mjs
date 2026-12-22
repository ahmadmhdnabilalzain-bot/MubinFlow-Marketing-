// The design step of a social order (LEDGER 4vy, cap map group
// social-static): a post the writer asked to have designed is laid by the
// social-templates families instead of left a plain picture. The maker's
// spec (family, headline runs, look, overlay, trend, sizes, variants,
// loop) is drawn here, in order: look on the picture, then the layout,
// then the overlay, then the other sizes, the variants and the loop.
// `pN.png` is the finished post in the order's main language; with two
// languages, `pN-ar.png` is the Arabic one.
import fs from 'node:fs';
import path from 'node:path';
import { libs, designFaults, defaultBrand } from './social-design-spec.mjs';
import { drawCarousel } from './social-carousel.mjs';
import { fileTag, languagesOf } from './social-languages.mjs';

const root = new URL('../../', import.meta.url);
const href = (p) => new URL(p, root).href;
const slug = (s) => s.replace(':', 'x').replace('.', '_');

async function lookOn(bytes, name) {
  const m = await import(href('packages/worker-service/src/social-look.ts'));
  const r = m.lookOnPng(bytes, name);
  return r.ok ? r.png : null;
}

/** The slide, as the family draws it, in one language. */
function slideOf(d, lang, brand, family, file, business, proof) {
  return { role: 'post', shape: d.shape ?? '4:5', lang, brand, family,
    ...(proof ? { proof: true } : {}), business, copy: d.copy[lang],
    photo: file, index: 1, total: 1 };
}

async function drawMain(t, b, d, lang, ctx, out) {
  const { brand, family, art, business, proof } = ctx;
  if (d.trend) {
    const base = { shape: d.shape ?? '4:5', lang, brand, business,
      caption: d.copy[lang].headline, ...(d.trend.reply?.[lang]
        ? { reply: d.trend.reply[lang] } : {}),
    allowNames: d.trend.allowNames };
    const cells = d.trend.format === 'grid' ? d.trend.labels[lang].map(
      (label) => ({ label, photo: art })) : undefined;
    const r = await t.marketingRenderTrend({ ...base, format:
      d.trend.format, photo: art, ...(cells ? { cells } : {}) }, out, b);
    return { r, inp: null };
  }
  const inp = slideOf(d, lang, brand, family, art, business, proof);
  return { r: await t.marketingRenderSlide(inp, out, b), inp };
}

async function overlayOn(t, b, d, inp, out) {
  if (!d.overlay?.length || !inp) return [];
  const tmp = `${out}.base.png`;
  fs.renameSync(out, tmp);
  const r = await t.marketingOverlaySlide(inp, tmp, out, d.overlay, b);
  fs.rmSync(tmp);
  return r.placed.map((p) => ({ layer: p.layer, asked: p.anchor,
    used: p.at, moved: p.moved }));
}

async function sizesOf(t, b, d, lang, ctx, dir, id) {
  const done = [];
  for (const shape of d.sizes ?? []) {
    const f = path.join(dir, `${id}${fileTag(lang, ctx.languages)}-${
      slug(shape)}.png`);
    const r = await t.marketingReflowSlide({ shape, lang, brand: ctx.brand,
      copy: d.copy[lang], photo: ctx.art, business: ctx.business }, f, b);
    if (r.overflow.length) throw new Error(`size ${shape} (${lang}): `
      + r.overflow.join('; '));
    done.push({ shape, lang, file: path.basename(f), w: r.width,
      h: r.height });
  }
  return done;
}

async function variantsOf(t, b, d, ctx, dir, id) {
  if (!d.variants) return [];
  const chain = await import(href('packages/social-chain/src/index.ts'));
  const v = d.variants;
  const set = chain.variantsOf({ kind: 'post', shape: d.shape ?? '4:5',
    lang: ctx.languages[0], brand: ctx.brand, business: ctx.business,
    ...(ctx.proof ? { proof: true } : {}),
    slides: [d.copy[ctx.languages[0]]],
    axes: { hooks: v.hooks, ctas: v.ctas, pictures: [ctx.art],
      families: v.families?.length ? v.families : [ctx.family] } });
  const out = [];
  for (const x of set.variants) {
    const tmp = path.join(dir, `${id}-v`);
    const r = await t.marketingRenderSet(x.plan, tmp, { ext: 'png',
      browser: b });
    const name = `${id}-${x.id}.png`;
    fs.copyFileSync(r[0].file, path.join(dir, name));
    out.push({ id: x.id, file: name, ...x.labels });
  }
  fs.rmSync(path.join(dir, `${id}-v`), { recursive: true, force: true });
  return out;
}

async function loopOf(d, file, dir, id, brand) {
  if (!d.loop) return null;
  const m = await import(href('packages/motion-html/src/index.ts'));
  const font = (f) => path.join(root.pathname,
    'packages/brand-kit/fonts', f);
  const tok = m.brandTokens.parse({ name: brand.name, colours:
    brand.colours, fonts: { display: 'Inter', body: 'Inter', files: [{
      family: 'Inter', weight: 700, file: font('Inter-Bold.otf') }] } });
  const mp4 = path.join(dir, `${id}-loop.mp4`);
  const at = d.loop.line.split(/\s+/);
  const hot = (d.loop.accentWords ?? []).map((w) => typeof w === 'number'
    ? w : at.findIndex((x) => x.toLowerCase().replace(/\W/g, '')
      === String(w).toLowerCase().replace(/\W/g, ''))).filter((n) => n >= 0);
  await m.renderPiece(m.postLoop(tok, { headline: d.loop.line, image: file,
    accentWords: hot, duration: 4 }), tok, { out: mp4,
    format: d.shape ?? '4:5', quality: 'looks',
    work: path.join(dir, `${id}-loop-work`) });
  const gif = m.makeGif(mp4, path.join(dir, `${id}-loop.gif`),
    { width: 1080 });
  fs.rmSync(path.join(dir, `${id}-loop-work`), { recursive: true,
    force: true });
  return { mp4: path.basename(mp4), gif: path.basename(gif.out),
    gifBytes: gif.bytes };
}

/** Lays one post. `art` is the picture's bytes; `standIn` is true when
 * it is a labelled stand-in (it takes no look). Returns { ok, files,
 * design } or { ok: false, reasons }. Files are written under `dir`. */
export async function makeDesign({ id, d, art, standIn, dir, brand, proof,
  business, io = {}, languages = languagesOf() }) {
  const faults = await designFaults(d, { proof, languages });
  if (faults.length) return { ok: false, reasons: faults };
  const { t } = await libs();
  const b = await t.marketingLaunch();
  try {
    const family = d.family ?? d.variants?.families?.[0]
      ?? (d.trend ? 'trend' : null);
    if (!family) return { ok: false, reasons: ['a design needs a family '
      + '(or a trend layout)'] };
    const artFile = path.join(dir, `${id}-art.png`);
    const looked = d.look && !standIn ? await (io.look ?? lookOn)(art,
      d.look) : null;
    fs.writeFileSync(artFile, looked ?? art);
    t.marketingTagPicture(artFile, business);
    const ctx = { brand: brand ?? defaultBrand(business), family,
      art: artFile, business, proof, languages };
    if (d.slides) return await drawCarousel(t, b, d, ctx, dir, id);
    const files = [], rec = { family, shape: d.shape ?? '4:5',
      look: d.look ? (looked ? d.look : standIn ? 'skipped (stand-in)'
        : 'not applied') : null };
    for (const lang of languages) {
      const f = path.join(dir, `${id}${fileTag(lang, languages)}.png`);
      const { r, inp } = await drawMain(t, b, d, lang, ctx, f);
      if (r.overflow.length) return { ok: false, reasons: [`${lang} `
        + `slide: ${r.overflow.join('; ')}`] };
      const placed = await overlayOn(t, b, d, inp, f);
      if (lang === languages[0]) rec.overlay = placed;
      files.push(path.basename(f));
      rec.sizes = [...(rec.sizes ?? []), ...await sizesOf(t, b, d, lang,
        ctx, dir, id)];
    }
    rec.sizes.forEach((s) => files.push(s.file));
    rec.variants = await variantsOf(t, b, d, ctx, dir, id);
    rec.variants.forEach((v) => files.push(v.file));
    if (rec.variants.length) {
      const lf = `${id}-variants.json`;
      fs.writeFileSync(path.join(dir, lf), JSON.stringify(rec.variants,
        null, 1));
      files.push(lf);
    }
    rec.loop = await loopOf(d, path.join(dir, `${id}.png`), dir, id,
      ctx.brand);
    if (rec.loop) files.push(rec.loop.mp4, rec.loop.gif);
    if (d.trend) rec.trend = d.trend.format;
    return { ok: true, files, design: rec };
  } catch (e) {
    return { ok: false, reasons: [String(e?.message ?? e).slice(0, 300)] };
  } finally { await b.close(); }
}
