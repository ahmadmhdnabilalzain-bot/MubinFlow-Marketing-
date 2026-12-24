// website-build for a whole site (W-SITE-BUILD, docs/plan/site-build.md):
// pages and languages from the signed website-brief, words from
// website-copy, one design system, a plan per page, every page gated.
import fs from 'node:fs';
import path from 'node:path';
import { answerBlockFaults } from '../answer-block-gate.mjs';
import { imageSize } from '../rules-assets.mjs';
import { conceptText } from '../preview-prompt.mjs';
import { iconSource } from '../site-mark.mjs';
import { factsOf } from '../site-facts.mjs';
import { onFileOf } from '../web-facts.mjs';
import { originOf } from '../site-layer-spec.mjs';
import { docOf, sitePlanOf } from './inputs.mjs';
import { uiWords } from './ui-words.mjs';
import { orgFacts } from './org.mjs';
import { themeOf } from './theme.mjs';
import { SYSTEM, SCENE_WORLD } from './design.mjs';
import { designOf, plansOf } from './design-stage.mjs';
import { formPageKey, linkFaults, placedOn } from './render.mjs';
import { gateRounds, HELD } from './gate-rounds.mjs';
import { stageFaults } from './stage.mjs';
import { cropScreens } from './crop.mjs';
import { stageOf } from './stage-words.mjs';
import { composedFaults, isComposed } from './pages/index.mjs';
import { focusScreens } from './pages/focus.mjs';
import { typed } from './pages/type-size.mjs';
import { needsOf } from './pages/needs.mjs';
import { serverConfig } from './pages/server.mjs';
import { approvedCopy, withLegalChanges } from './legal-changes.mjs';
import { keyFaults } from './text-keys.mjs';
import { namesOf } from './names.mjs';
import { signedScreenOf } from '../signed-screen.mjs';
import { withWording } from '../client-wording.mjs';
import { filedOf } from './blocks/filed.mjs';
import { directionOf } from './blocks/direction.mjs';
import { prepareMedia } from './media.mjs';
import { placedSections, audienceOf, shotList } from './blocks/shots.mjs';
import { screenLanguageFaults } from './pages/panel.mjs';
import { filedStories, prepareStories, storyFaults }
  from './story/file.mjs';

export { SYSTEM };
const sizeOf = (file) => {
  const buf = fs.readFileSync(file);
  if (file.endsWith('.svg')) {
    const box = /viewBox="[\d.]+ [\d.]+ ([\d.]+) ([\d.]+)"/.exec(
      buf.toString());
    return box ? { w: Math.round(+box[1]), h: Math.round(+box[2]) } : null;
  }
  return imageSize(buf);
};

/** The screen files by id and the wordmark, as copied into assets/. */
export function media(files, concept) {
  const screens = {};
  let mark = null;
  for (const f of files) {
    const size = sizeOf(f.file);
    if (!size) continue;
    const item = { src: f.to, ...size };
    const id = path.basename(f.file).replace(/\.[a-z0-9]+$/i, '');
    if (/wordmark|logo/i.test(id)) mark ??= item;
    else screens[(concept.screenIds ?? []).find((s) => id === s) ?? id]
      = item;
  }
  return { screens, mark };
}

/** Words repeated across pages: the SEO gate (38, 86) refuses them, and
 * the builder may not change a word, so they are refused up front. */
export function repeatFaults(pages, languages) {
  const seen = new Map();
  const out = [];
  const take = (what, text, name) => {
    const k = `${what}:${String(text ?? '').toLowerCase()}`;
    const first = seen.get(k);
    if (first && first !== name) out.push(`website-copy page "${name}": `
      + `its ${what} repeats page "${first}": "${String(text).slice(0, 40)}"`);
    else seen.set(k, name);
  };
  for (const p of pages.filter((x) => !x.legal)) for (const lang
    of languages) {
    take('description', p.copy.text[lang]?.seoDescription, p.name);
    take('title', p.copy.text[lang]?.seoTitle, p.name);
    const doc = p.doc[lang];
    for (const n of [...doc.lead, ...doc.sections.flat()]) {
      if (n.k === 'p' && n.t.split(/\s+/).length >= 25) {
        take('paragraph', n.t, p.name);
      }
    }
  }
  return [...new Set(out)];
}

/** Faults of the signed words themselves: the builder cannot change a
 * word, so these stop the build before any seat is paid. */
export function copyFaults(pages, checks) {
  return pages.filter((p) => !p.legal).flatMap((p) => Object.entries(
    p.copy.text).flatMap(([code, t]) => {
    const text = t.body.split(/\n\s*-{3,}/)[0];
    const k = code === 'ar' ? 'arabic' : 'english';
    return [...answerBlockFaults(text), ...checks(text)]
      .map((f) => `website-copy page "${p.name}" ${k}: ${f}`);
  }));
}

const sceneOf = (json, theme) => {
  const s = json?.scene ?? 'none';
  if (s === 'shader-light') return { block: s, props: { shader:
    'searchlight-sweep', speed: 0.5, intensity: 0.7, colour1: theme.glow,
    colour2: theme.accent } };
  if (s === 'env-scene') return { block: s, props: { family: SCENE_WORLD,
    time: 'night', accent: theme.accent, rig: 'moonlit', finish: 'matte' } };
  return null;
};

/** The staged screens trimmed to content, each with its crops and,
 * where one is filed, its phone twin. */
const preparedScreens = async (out, whole, ids, captures) => typed(
  await focusScreens(out, await cropScreens(out, whole, ids), ids, whole),
  captures);

/** Builds the site into `out`. `d`: { order, concept, files: [{file, to}],
 * out, cache, ask, check (a page's gates), textCheck (the words' gates),
 * origin, brand, hero, board, qa, layout, harden }. */
export async function buildSite(d) {
  const wrong = screenLanguageFaults(d.order);
  if (wrong.length) return { ok: false, code: 'failed', faults: wrong };
  const brief = docOf(d.order, 'website-brief', d.read);
  const filed = withWording(docOf(d.order, 'website-copy', d.read),
    d.order);
  if (!brief || !filed) return { ok: false, code: 'not-connected',
    faults: ['the order holds no filed website-brief and website-copy'] };
  const legal = withLegalChanges(filed, approvedCopy(d.order));
  const { copy } = legal;
  const plan = sitePlanOf(brief, copy);
  const unready = [...legal.faults, ...plan.faults];
  if (unready.length) return { ok: false, code: 'not-connected',
    faults: unready };
  const { screens, mark } = media(d.files, d.concept);
  const brand = d.brand;
  // the social picture: the concept's own, else the first product screen
  const hero = d.hero ?? Object.values(screens)[0]?.src ?? null;
  const base = { out: d.out, pages: plan.pages, languages: plan.languages,
    formKey: formPageKey(plan.pages), brand, screens, mark, hero,
    legalName: d.order.legalName,
    icon: iconSource(d.order, d.brandDir, d.concept),
    origin: d.origin ?? originOf(d.order), files: d.files.map((f) => f.to),
    words: await uiWords(d.order.legalName ?? brand),
    screensLanguage: d.order.screensLanguage,
    captures: d.order.screenAssets ?? [], facts: factsOf(d.order),
    onFile: onFileOf(d.order),
    social: d.order.socialLinks,
    org: orgFacts(d.order),
    contactForm: (copy.body ?? copy).contactForm,
    clientApp: process.env.SITE_APP_URL,
    events: docOf(d.order, 'measurement-plan', d.read)?.events?.list,
    first: stageOf(copy, { pages: plan.pages, concept: d.concept,
      assets: d.order.screenAssets }),
    signedScreen: signedScreenOf(withWording(d.concept, d.order),
      copy.firstScreen) };
  base.media = await prepareMedia(d.out, d.media);
  base.files.push(...base.media?.files ?? []);
  if (base.first) base.screens = await preparedScreens(d.out, base.screens,
    [...new Set([...base.first.groups.flatMap((g) => g.screens),
      ...base.captures.map((a) => a.id)])], base.captures);
  const stories = filedStories(base.captures);
  const unfiled = storyFaults(stories);
  if (unfiled.length) return { ok: false, code: 'failed', faults: unfiled };
  const told = await prepareStories(d.out, stories,
    d.order.screensLanguage);
  if (told.faults.length) {
    return { ok: false, code: 'failed', faults: told.faults };
  }
  base.stories = told.stories;
  base.filed = filedOf(d.order, d.read);
  base.names = namesOf(copy, base.first);
  base.home = (copy.body ?? copy).home;
  base.switchWords = (copy.body ?? copy).languageSwitch;
  base.needs = needsOf(base);
  base.server = serverConfig(d.order, base);
  const bad = [...linkFaults(base), ...keyFaults(copy, plan, base),
    ...(base.first ? stageFaults(base.first, plan.languages) : []),
    ...composedFaults(plan.pages, base, plan.languages),
    ...copyFaults(plan.pages, d.textCheck),
    ...repeatFaults(plan.pages, plan.languages)];
  if (bad.length) return { ok: false, code: 'failed', faults: bad };
  const c = { concept: d.concept, pages: plan.pages, board: d.board,
    differences: d.differences, filed: base.filed,
    conceptText: conceptText(d.concept), screenIds: Object.keys(screens) };
  const deps = { ask: d.ask, cache: d.cache };
  // a page composed in code needs no page plan from a seat: the staged
  // home page is one
  c.composed = (page) => (page.key === 'home' && Boolean(base.first))
    || isComposed(page, base);
  const design = await designOf(c, plan, deps);
  const units = [design.system, ...design.pages];
  const cost = units.reduce((n, u) => n + u.cost, 0);
  if (units.some((u) => u.held)) return { ok: false, code: 'not-connected',
    held: true, cost, faults: [HELD] };
  const theme = themeOf(d.concept.palette, design.systemJson);
  const { plans, fallbacks } = plansOf(design, plan.pages, c.screenIds,
    d.cache);
  // a refused design never reaches the client, so nothing is composed or
  // gated on a plain one; what passed is kept and not paid for again
  if (fallbacks.length) return { ok: false, code: 'failed', cost,
    faults: fallbacks.map((f) => `design refused: ${f}`) };
  const direction = directionOf(d.concept, design.systemJson);
  const shots = shotList(placedSections(plan.pages, plans, base),
    base.screens, audienceOf(brief));
  const state = { cost, design, fallbacks, ctx: { ...base, theme,
    direction, model: d.files.find((f) => /\.glb$/i.test(f.to))?.to,
    // one signature scene per page: the staged first screen, when the
    // signed copy gives one, replaces the WebGL scene
    scene: base.first ? null : sceneOf(design.systemJson, theme),
    systemCss: design.systemJson.css ?? '',
    footer: design.systemJson.footer, plans } };
  const result = await gateRounds(state, plan, c, d, deps);
  return { ...result, shots, englishOnArabic: plan.languages.includes('ar')
    ? base.words.ar.english : [] };
}
