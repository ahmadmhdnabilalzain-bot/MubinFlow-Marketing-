// Captures the client app's real screens for the app-look order: a
// running `next dev` over a made-up world with full data, each screen at
// each language, theme and width. With `css` it is the same pass over
// the app wearing a proposed look. Run with `node --import tsx`.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { collectInPage } from '../../app-judge/collect.mjs';
import { judgePage } from '../../app-judge/checks.mjs';
import { LEAN, loadPlaywright } from '../../app-judge/run.mjs';

export const ROOT = path.resolve(path.dirname(fileURLToPath(
  import.meta.url)), '..', '..', '..');
export const screensFile = path.join(ROOT, 'tools/lib/app-look/screens.json');
export const screenList = () => JSON.parse(fs.readFileSync(screensFile,
  'utf8'));

export const fill = (p, ids) => p.replace(/\{(\w+)\}/g,
  (_, k) => encodeURIComponent(ids[k] ?? ''));

/** Every shot of a matrix: screens x langs x themes x widths. */
export function shotsOf(spec, only = {}) {
  const pick = (all, some) => (some?.length
    ? all.filter((x) => some.includes(x)) : all);
  const screens = spec.screens.filter((s) => !only.screens?.length
    || only.screens.includes(s.id));
  return screens.flatMap((s) => pick(spec.langs, only.langs).flatMap((lang) =>
    pick(spec.themes, only.themes).flatMap((theme) =>
      pick(spec.widths, only.widths).map((width) => ({ screen: s, lang,
        theme, width, name: `${s.id}-${lang}-${theme}-${width}` })))));
}

/** The tags and classes of a page's parts: what a stylesheet can reach.
 * Every part is listed; the first line says what is not. */
export function outlineInPage() {
  const out = ['(scripts, drawings (svg) and generated class names are not '
    + 'listed)'];
  const walk = (el, depth) => {
    const cls = [...el.classList].filter((c) => !/^(__|css-)/.test(c));
    const data = [...el.attributes].map((a) => a.name)
      .filter((n) => /^(data-|role$|aria-pressed)/.test(n));
    out.push(`${'  '.repeat(depth)}${el.tagName.toLowerCase()}`
      + `${cls.length ? `.${cls.join('.')}` : ''}`
      + `${data.length ? `[${data.join(' ')}]` : ''}`);
    for (const c of el.children) {
      if (!/^(SCRIPT|STYLE|SVG|svg|path|TEMPLATE)$/.test(c.tagName)) {
        walk(c, depth + 1);
      }
    }
  };
  walk(document.body, 0);
  return out.join('\n');
}

async function settle(page) {
  await page.waitForLoadState('networkidle', { timeout: 30_000 })
    .catch(() => {});
  await page.waitForFunction(() => !/Loading your page/.test(
    document.querySelector('main')?.innerText ?? ''), null,
  { timeout: 30_000 }).catch(() => {});
  await page.addStyleTag({ content: 'nextjs-portal{display:none}' });
  await page.waitForTimeout(350);
}

async function shoot(browser, shot, { base, ids, state, outDir, css,
  reduced, scale, probe }) {
  const phone = shot.width < 800;
  const ctx = await browser.newContext({ bypassCSP: true,
    viewport: { width: shot.width, height: phone ? 844 : 900 },
    deviceScaleFactor: scale ?? 1, colorScheme: shot.theme,
    reducedMotion: reduced ? 'reduce' : 'no-preference',
    isMobile: phone, hasTouch: phone,
    ...(shot.screen.who ? { storageState: state } : {}) });
  await ctx.addCookies([{ name: 'mf_locale', value: shot.lang, url: base }]);
  const page = await ctx.newPage();
  const res = await page.goto(base + fill(shot.screen.path, ids),
    { waitUntil: 'domcontentloaded', timeout: 180_000 });
  await settle(page);
  if (css) await page.addStyleTag({ content: css });
  if (css) await page.waitForTimeout(500);
  const file = path.join(outDir, `${shot.name}.jpg`);
  await page.screenshot({ path: file, fullPage: true, type: 'jpeg',
    quality: 78 });
  const data = await page.evaluate(collectInPage);
  const row = { name: shot.name, screen: shot.screen.id, lang: shot.lang,
    theme: shot.theme, width: shot.width, file, status: res?.status() ?? 0,
    at: new URL(page.url()).pathname,
    findings: judgePage(data, { phone, arabic: shot.lang === 'ar', cls: 0,
      lcp: null }) };
  if (shot.lang === 'en' && shot.theme === 'light') {
    row.text = await page.locator('body').innerText();
    row.outline = await page.evaluate(outlineInPage);
  }
  if (probe) row.probe = await probe(page, shot);
  await ctx.close();
  return row;
}

async function signedIn(browser, base, signInAs) {
  const ctx = await browser.newContext({ bypassCSP: true });
  const page = await ctx.newPage();
  page.setDefaultTimeout(180_000);
  await signInAs(page, base, 'owner');
  const state = await ctx.storageState();
  await ctx.close();
  return state;
}

/** Captures the shots on the worlds `{ demo, job, ids }`; one app at a
 * time (a second dev server in one folder is refused by Next). */
export async function captureShots({ worlds, shots, outDir, css, reduced,
  scale, probe, port = 3163, log = () => {} }) {
  const { startApp, signInAs } = await import(
    '../../../apps/web/tests/e2e/kit.ts');
  fs.mkdirSync(outDir, { recursive: true });
  const rows = [];
  const browser = await loadPlaywright(ROOT).launch({ args: LEAN });
  try {
    for (const world of ['demo', 'job']) {
      const mine = shots.filter((s) => s.screen.world === world);
      if (!mine.length) continue;
      const app = await startApp(worlds[world], port,
        { MARKETING_SIGNUP: 'scripted' });
      try {
        const state = await signedIn(browser, app.url, signInAs);
        for (const shot of mine) {
          rows.push(await shoot(browser, shot, { base: app.url, state,
            ids: worlds.ids, outDir, css, reduced, scale, probe }));
          log(`shot ${shot.name} ${rows.at(-1).at}`);
        }
      } finally {
        app.stop();
        await new Promise((r) => setTimeout(r, 1500));
      }
    }
  } finally { await browser.close(); }
  return rows;
}
