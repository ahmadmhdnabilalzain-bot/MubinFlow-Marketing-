// The website-build step's side of a whole-site build: the seat calls
// through the loop and the meter, the order's own files, the record and
// the build document. The design and the gates are in maker.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { claudeAsk } from '../claude-ask.mjs';
import { withUsage } from '../usage.mjs';
import { generateWith } from '../gen-loop-ports.mjs';
import { placeOpening } from '../place-opening.mjs';
import { screenAssetsOf, screensOf } from '../preview-screens.mjs';
import { wordmarkFile } from '../preview-image.mjs';
import { dirOf, uae } from '../make-util.mjs';
import { buildSite, SYSTEM } from './maker.mjs';
import { workCache } from './work-cache.mjs';
import { targets } from './compose.mjs';
import { urlOf } from './inputs.mjs';
import { shoot } from './look.mjs';
import { inBuild } from './swap.mjs';
import { leaveOut } from './prune.mjs';
import { mediaFaults, siteMedia } from './media.mjs';

// what these calls make or judge, for the guides (4zn)
const ACTIONS = [
  'page-layout',
  'web-copy',
  'headline-hook',
  'colour-type',
  'diagram-icon',
];

const ROLE = 'web-developer';
/** The pictures the built pages still ask for, beside the build. */
export const SHOTS = 'shot-list.json';
const list = (v) => (Array.isArray(v) ? v : []);
const pictures = (order, artifact) => list(order.records)
  .findLast((r) => r.artifact === artifact)?.files
  ?.filter((f) => /\.(png|jpe?g|webp)$/i.test(f) && fs.existsSync(f)) ?? [];

/** The files the site shows: wordmark, the concept's screens, and the
 * order's supporting visuals. */
export function siteFiles(order, concept, deps) {
  if (deps.assets) return deps.assets;
  // the layout's own header file beats the concept's general logo: it
  // is the variant drawn for that ground
  const header = /^Header: (\S+\.svg)/.exec((concept.layout ?? [])
    .find((l) => l.startsWith('Header:')) ?? '')?.[1];
  const mark = wordmarkFile(order, { 'brand-dir': deps.brandDir },
    header ? { ...concept, logo: header } : concept);
  const screens = screensOf(concept, order, {}).found.map((s) => s.file);
  const filed = screenAssetsOf(order).map((a) => a.file);
  const same = (f) => screens.some((s) => path.basename(s)
    === path.basename(f));
  const all = [...screens, ...filed.filter((f) => !same(f))];
  return [...(mark ? [mark] : []), ...all, ...phoneTwins(all),
    ...pictures(order, 'website-visuals'),
    ...modelOf(order)];
}

/** The phone version filed beside a screen, `<name>-phone`, though the
 * order lists only the screen: without it a narrow page can only shrink
 * the desktop picture until its words cannot be read. */
export function phoneTwins(files) {
  const have = new Set(files.map((f) => path.basename(f)));
  return files.map((f) => f.replace(/(\.[a-z0-9]+)$/i, '-phone$1'))
    .filter((f) => !/-phone-phone\./.test(f)
      && !have.has(path.basename(f)) && fs.existsSync(f));
}

/** The order's own 3D model of its product, when one is filed: the
 * "object" block turns it. */
const modelOf = (order) => [order.productModel?.file].filter((f) => f
  && /\.glb$/i.test(f) && fs.existsSync(f));

const sharp = createRequire(new URL('../../../packages/asset-pipe/'
  + 'package.json', import.meta.url))('sharp');
const PICTURE_WIDTH = 2000;

/** Copies the files into out/assets; [{ file, to }]. A WebP screen is
 * written as PNG: the hardening step makes the phone-sized AVIF and WebP
 * variants from PNG and JPEG only (site-images.mjs). */
/** A client's "logo.svg" says nothing: the business's name goes before a
 * one-word mark (SEO gate 76). Screens keep their ids. */
export function named(name, brand) {
  if (!brand || !/^(logo|wordmark|mark)\.[a-z]+$/i.test(name)) return name;
  const who = String(brand).toLowerCase().replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `${who || 'business'}-${name}`;
}

export async function copyAssets(out, files, brand) {
  fs.mkdirSync(path.join(out, 'assets'), { recursive: true });
  const real = files.filter((f) => fs.statSync(f).isFile());
  return Promise.all(real.map(async (f) => {
    const webp = /\.webp$/i.test(f);
    const name = named(path.basename(f).replace(/\.webp$/i, '.png'), brand);
    const to = `assets/${name}`;
    if (webp) await sharp(f).resize({ width: PICTURE_WIDTH,
      withoutEnlargement: true }).png().toFile(path.join(out, to));
    else fs.copyFileSync(f, path.join(out, to));
    return { file: path.join(out, to), to };
  }));
}

/** One seat call through the five-step loop; a cached draft is replayed
 * free, so a held review never pays for the draft twice. */
export function loopAsk(ctx, deps) {
  return async ({ task, unit, files, draft, onDraft }) => {
    const asked = async (c) => {
      if (c.step === 'draft' && draft) return { text: draft, costUsd: 0,
        model: c.model };
      // `segments` are the loop's own, passed through to the ask
      const said = await withUsage({ job: ctx.jobNumber,
        step: `website-build-${unit}-${c.step}`, role: ROLE,
        service: 'website', root: deps.jobsRoot, spend: ctx.order.spend },
      () => (deps.ask ?? claudeAsk)({ ...c, unit,
        files: c.step === 'draft' ? [...(c.files ?? []), ...files]
          : c.files, system: `${SYSTEM}\n\n${c.system}` }));
      if (c.step === 'draft' && said.text) onDraft?.(said.text);
      return said;
    };
    return generateWith({ actions: deps.actions ?? ACTIONS,
      id: `${ctx.jobNumber}:website-build:${unit}`,
      kind: 'website', service: 'website', task, visual: false }, asked,
    { config: deps.loop });
  };
}

const boardOf = (order) => pictures(order, 'website-design').slice(0, 1)
  .map((f) => ({ name: path.basename(f), bytes: fs.readFileSync(f) }));

/** The business's public name: what visitors, search engines and shared
 * links read. The order's own id is never one. */
export const publicName = (order, concept, given) => given
  ?? order.brand?.name ?? order.names?.en ?? concept.suite?.name;

const NAMELESS = { ok: false, code: 'refused', message: 'website-build: the '
  + 'order has no public name for the business: file it as names.en',
faults: ['no public name'] };

/** The whole-site build; the maker's result. `gates`: { check,
 * textCheck, doc, hero }. */
export async function siteStep(ctx, concept, deps, gates) {
  const brand = publicName(ctx.order, concept, deps.name);
  if (!brand) return NAMELESS;
  const out = path.join(dirOf(ctx.file), 'build');
  const started = Date.now();
  // refused pages are set aside to troubleshoot, never left in `build`
  const r = await inBuild(out, ctx, async (dir, keep) => {
    const built = await buildInto(dir, ctx, concept, deps, gates, brand);
    if (!built.ok) return built;
    const { leftOut, faults } = leaveOut(dir);
    faults.push(...await placeOpening(dir, dirOf(ctx.file)));
    faults.push(...mediaFaults(dir, siteMedia(ctx.order), ctx.order));
    if (deps.interaction && !faults.length) {
      faults.push(...await deps.interaction(path.join(dir, 'index.html'),
        dir));
    }
    if (faults.length) {
      return { ok: false, code: 'failed', faults, cost: built.cost };
    }
    keep();
    return { ...built, leftOut };
  });
  if (!r.ok) {
    return { ok: false, code: r.code, message: `website-build: the site `
      + `is not kept: ${r.faults.join('; ')}`,
    faults: r.faults, ...(r.cost ? { cost: r.cost } : {}) };
  }
  fs.writeFileSync(path.join(dirOf(ctx.file), SHOTS),
    `${JSON.stringify(r.shots, null, 1)}\n`);
  return filed(ctx, deps, gates, { r, out, concept, started, brand });
}

async function buildInto(out, ctx, concept, deps, gates, brand) {
  return buildSite({ order: ctx.order, concept, read: deps.read,
    media: siteMedia(ctx.order),
    differences: gates.differences,
    out, files: await copyAssets(out, siteFiles(ctx.order, concept, deps),
      brand),
    cache: workCache(path.join(dirOf(ctx.file), 'site-work')),
    ask: loopAsk(ctx, deps), check: gates.check, textCheck: gates.textCheck,
    origin: deps.origin, brand, hero: gates.hero(out, brand),
    board: boardOf(ctx.order), brandDir: deps.brandDir, qa: deps.qa,
    layout: deps.layout,
    harden: deps.harden, look: deps.look ?? shoot });
}

/** What every later run of the SEO gates reads from the record: the
 * signed first screen, and the business's own name, which is a name on an
 * Arabic page with or without a site address. */
const seoOf = (ctx, brand) => ({ brand: [brand],
  ...(ctx.signedScreen?.length
    ? { signedScreen: ctx.signedScreen } : {}) });

async function filed(ctx, deps, gates, { r, out, concept, started, brand }) {
  const files = targets(r.plan).map((t) => t.file);
  const doc = await gates.doc(ctx, out, { ...deps, pages: targets(r.plan)
    .map((t) => ({ path: urlOf(t.file),
      lang: t.lang, dir: t.lang === 'ar' ? 'rtl' : 'ltr', state: 'new' })) });
  return { ...(doc ? { doc } : {}), records: [{ artifact: 'website-build',
    role: ROLE, kind: 'make', design: concept.id,
    model: r.record?.draftModel, round: 1, loop: r.record,
    buildDir: path.relative(path.dirname(ctx.file), out),
    ...(r.ctx.origin ? { origin: r.ctx.origin } : {}),
    seoGeo: seoOf(r.ctx, brand),
    pages: files, fallbacks: r.fallbacks,
    ...(r.look ? { designPass: r.look } : {}),
    ...(r.leftOut?.length ? { leftOut: r.leftOut } : {}),
    ...(r.englishOnArabic?.length ? { englishOnArabic:
      r.englishOnArabic } : {}),
    files: files.map((f) => path.relative(process.cwd(), path.join(out, f))),
    findings: 0, points: [], returns: 0, decidedBy: null, done: true,
    started: uae(started), finished: uae(Date.now()), costUsd: r.cost,
    orderFileVersion: ctx.order.orderVersion ?? 1 }], cost: r.cost };
}
