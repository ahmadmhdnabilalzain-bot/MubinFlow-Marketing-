// The pure build of a design: render every page, assemble each page's
// blocks, write the files, then the technical layer and the hardening
// once over the folder. No model is called here.
import fs from 'node:fs';
import path from 'node:path';
import { assemble, assembledFaults } from '../web-assemble.mjs';
import { bindForms } from '../site-form-bind.mjs';
import { applyPageBasics, applyTechnicalLayer }
  from '../site-layer-apply.mjs';
import { hardenSite } from '../site-harden.mjs';
import { wrapLines } from '../site-layer.mjs';
import { vars } from './theme.mjs';
import { renderPage } from './render.mjs';

/** Every (page, language) with its file name. */
export const targets = (plan) => plan.pages.flatMap((page) =>
  plan.languages.map((lang) => ({ page, lang, file: page.files[lang] })));

async function writeOne(t, ctx, check) {
  const html = renderPage(t.page, t.lang, ctx.plans[t.page.key], ctx);
  const bad = check(html);
  if (bad.length) return bad;
  const built = await assemble(html, { dir: ctx.out, files: ctx.files,
    runtime: `mf-${path.basename(t.file, '.html')}.js`,
    ...(ctx.catalogueFile ? { catalogueFile: ctx.catalogueFile } : {}) });
  if (!built.ok) return built.faults;
  const bound = bindForms(built.html).html;
  fs.writeFileSync(path.join(ctx.out, t.file), `${bound}\n`);
  return assembledFaults(bound, ctx.out, undefined,
    `mf-${path.basename(t.file, '.html')}.js`);
}

const urlPath = (file) => (file === 'index.html' ? '/' : `/${file}`);

/** The technical layer spec of the whole site. */
export function siteSpec(ctx, list) {
  const pages = list.map(({ page, lang, file }) => {
    const seo = page.copy.seo;
    const ar = lang === 'ar';
    return { path: urlPath(file), lang, core: true,
      title: ar ? seo.titleAr : seo.titleEn,
      description: ar ? seo.descriptionAr : seo.descriptionEn,
      ...(page.key === 'home' ? { home: true, homeLabel: ctx.brand }
        : { crumbs: [[ctx.brand, urlPath(ctx.pages[0].files[lang])],
          [ar ? seo.titleAr : page.name, urlPath(file)]] }),
      ...(ctx.hero ? { image: `/${ctx.hero}`, imageAlt: ctx.brand } : {}),
      ...(ctx.languages.length > 1 ? { alternates: [...ctx.languages
        .map((l) => [l, urlPath(page.files[l])]),
      ['x-default', urlPath(page.files.en)]] } : {}) };
  });
  const home = pages[0];
  return { origin: ctx.origin, now: new Date().toISOString().slice(0, 10),
    name: ctx.brand, brand: ctx.brand, summary: home.description, facts: [],
    org: { name: ctx.brand }, pages };
}

/** The 404 page in the site's own colours. */
function dress404(ctx) {
  const f = path.join(ctx.out, '404.html');
  if (!fs.existsSync(f)) return;
  const css = `<style>\n${vars(ctx.theme)}\nbody{margin:0;padding:20vh 1.5rem;`
    + 'background:var(--bg);color:var(--ink);font:400 1.1rem/1.6 Inter,'
    + 'system-ui,sans-serif;text-align:center}\na{color:var(--ink);'
    + 'display:inline-block;min-height:44px;padding:.6rem 1rem}\n</style>';
  const html = fs.readFileSync(f, 'utf8');
  if (!html.includes(css)) fs.writeFileSync(f, wrapLines(
    html.replace('</head>', `${css}\n</head>`)));
}

/** Renders and writes the site; returns Map file -> faults. */
export async function composeSite(ctx, plan, { check, harden }) {
  const list = targets(plan);
  const faults = new Map();
  for (const t of list) faults.set(t.file, await writeOne(t, ctx, check));
  if ([...faults.values()].some((f) => f.length)) return faults;
  if (ctx.origin) applyTechnicalLayer(ctx.out, siteSpec(ctx, list));
  else applyPageBasics(ctx.out);
  dress404(ctx);
  const step = harden === false ? null : harden ?? hardenSite;
  if (step) await step(ctx.out, { name: ctx.brand, origin: ctx.origin });
  return faults;
}
