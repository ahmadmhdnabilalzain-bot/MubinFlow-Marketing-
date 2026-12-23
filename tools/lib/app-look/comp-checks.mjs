// The free checks on a direction's page before any judge: nothing from
// outside, motion stops when asked, both themes, then the app judge's
// own checks (contrast, 44 px, cut off) on the page at phone width.
import { collectInPage } from '../../app-judge/collect.mjs';
import { judgePage } from '../../app-judge/checks.mjs';
import { LEAN, loadPlaywright } from '../../app-judge/run.mjs';
import { ROOT } from './capture.mjs';
import { withShaders } from './library.mjs';

const OUTSIDE = new RegExp(['(src|href)\\s*=\\s*["\']\\s*(https?:)?//',
  'url\\(\\s*["\']?\\s*(https?:)?//', '@import'].join('|'), 'i');

export function sourceFaults(html) {
  const out = [];
  if (!/<html[\s>]/i.test(html) || !/<\/html>\s*$/i.test(html)) {
    out.push('not one whole HTML document');
  }
  if (OUTSIDE.test(html)) out.push('it loads something from outside');
  if (!/prefers-reduced-motion/.test(html)) {
    out.push('no prefers-reduced-motion rule stops the movement');
  }
  if (!/\[data-theme=["']?dark["']?\]/.test(html)) {
    out.push('no :root[data-theme="dark"] tokens');
  }
  return out;
}

export const themed = (html, theme) => html.replace(/<html([^>]*?)>/i,
  (_, a) => `<html${a.replace(/\sdata-theme=["'][^"']*["']/i, '')}`
    + ` data-theme="${theme}">`);

async function look(browser, html, theme, reduced) {
  const ctx = await browser.newContext({ viewport: { width: 390,
    height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true,
  reducedMotion: reduced ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  await page.route('**/*', (r) => r.abort());
  await page.setContent(await withShaders(themed(html, theme)),
    { waitUntil: 'load' });
  await page.waitForTimeout(1200);
  const data = await page.evaluate(collectInPage);
  const moving = await page.evaluate(() => document.getAnimations()
    .filter((a) => a.playState === 'running').length);
  const shot = await page.screenshot({ type: 'jpeg', quality: 80,
    fullPage: !reduced });
  await ctx.close();
  return { data, moving, shot };
}

/** { faults, shots: { light, dark } } of one direction's page. */
export async function checkComp(html) {
  const faults = sourceFaults(html);
  const browser = await loadPlaywright(ROOT).launch({ args: LEAN });
  const shots = {};
  try {
    for (const theme of ['light', 'dark']) {
      const { data, shot } = await look(browser, html, theme, false);
      shots[theme] = shot;
      for (const f of judgePage(data, { phone: true, arabic: false, cls: 0,
        lcp: null })) {
        // 44 px is this order's bar, so a smaller target is a fault too
        if (f.id === 'tap' || (f.level === 'fail'
          && /contrast|overflow/.test(f.id))) {
          faults.push(`${theme}: ${f.id} ${f.where}: ${f.note}`);
        }
      }
    }
    const still = await look(browser, html, 'light', true);
    if (still.moving) faults.push(`${still.moving} animations still run `
      + 'under reduced motion');
  } catch (e) { faults.push(e.message.split('\n')[0]);
  } finally { await browser.close(); }
  return { faults: [...new Set(faults)].slice(0, 25), shots };
}
