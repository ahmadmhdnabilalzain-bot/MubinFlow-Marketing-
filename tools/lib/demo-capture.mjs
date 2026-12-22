// What the story capture does on the product's public demo: opening it in a
// language, signing in at one of its doors, finding where a value stands
// on a screen, and taking the picture. Nothing is retouched.
import path from 'node:path';
import { createRequire } from 'node:module';

const sharp = createRequire(new URL('../../packages/asset-pipe/package.json',
  import.meta.url))('sharp');
const DEMO = 'https://hr-payroll-demo-site-223y.onrender.com/?tenant=sahra';
export const PHONE = { viewport: { width: 390, height: 780 },
  deviceScaleFactor: 3, isMobile: true, hasTouch: true };
export const DESK = { viewport: { width: 1280, height: 820 },
  deviceScaleFactor: 2 };

async function settle(page, ms = 1800) {
  await page.waitForLoadState('networkidle');
  await page.mouse.move(0, 0);
  await page.evaluate(async () => {
    await document.fonts.ready;
    document.activeElement?.blur();
    for (const b of document.querySelectorAll('button, a')) {
      let el = b;
      while (el && getComputedStyle(el).position !== 'fixed') {
        el = el.parentElement;
      }
      // the floating help button lies over the content
      if (el && ['Ask', 'اسأل'].includes(b.innerText.trim())) {
        el.style.display = 'none';
      }
    }
  });
  await page.waitForTimeout(ms);
}

export async function open(browser, size, lang, hash = '') {
  const context = await browser.newContext({ ...size,
    colorScheme: 'light' });
  const page = await context.newPage();
  await page.goto(`${DEMO}`, { waitUntil: 'networkidle', timeout: 90000 });
  await page.evaluate((l) => localStorage.setItem('prefs',
    JSON.stringify({ lang: l, theme: 'light' })), lang);
  await page.goto(`${DEMO}${hash}`);
  await page.reload();
  await settle(page);
  return { context, page };
}

/** The boxes of the elements that show one of `texts`, as parts of the
 * picture: where the page may point. */
function boxes([texts, clipY, clipH]) {
  const W = innerWidth;
  const H = clipH ?? innerHeight;
  const seen = [];
  for (const text of texts) {
    // the first one a reader can see: a screen reader's copy is a dot
    const el = [...document.querySelectorAll('body *')].find((e) => [
      ...e.childNodes].some((n) => n.nodeType === 3
      && n.textContent.includes(text))
      && e.getBoundingClientRect().width > 12);
    if (!el) continue;
    const r = el.getBoundingClientRect();
    const top = r.top + scrollY - clipY;
    if (top < 0 || top + r.height > H || r.left < 0 || r.right > W) continue;
    seen.push([r.left / W, top / H, r.width / W, r.height / H]
      .map((v) => +v.toFixed(4)));
  }
  return seen;
}

export async function shoot(site, page, id, { texts = [], clip } = {}) {
  const marks = await page.evaluate(boxes, [texts, clip?.y ?? await page
    .evaluate(() => scrollY), clip?.height]);
  const png = await page.screenshot(clip
    ? { clip, fullPage: true } : {});
  await sharp(png).webp({ quality: 90 }).toFile(path.join(site,
    `${id}.webp`));
  console.log(`${id}.webp ${marks.length} marks`);
  return marks;
}

export const click = async (page, locator, ms = 2500) => {
  await locator.click();
  await page.waitForTimeout(ms);
};
export const top = (page) => page.evaluate(() => scrollTo(0, 0));

/** Brings the line holding `text` to the head of the picture. */
export async function scrollTo_(page, text) {
  await page.evaluate((t) => {
    const el = [...document.querySelectorAll('body *')].find((e) => [
      ...e.childNodes].some((n) => n.nodeType === 3
      && n.textContent.trim().startsWith(t)) && e.getClientRects().length);
    if (el) scrollTo(0, el.getBoundingClientRect().top + scrollY - 24);
  }, text);
  await page.waitForTimeout(700);
}

const signIn = async (page, door, who) => {
  await page.locator('a, button', { hasText: door }).first().click();
  await page.getByText(who).click();
  await settle(page);
};
const DOORS = {
  broker: { en: 'I work at the brokerage', who: /Yousef|يوسف/ },
  client: { en: 'I am a client', who: /Faisal|فيصل/ },
  company: { en: 'I am a company', who: /Noura|نورة/ },
};

/** Signs in in English (the door's words), then sets the language. */
export async function at(browser, size, lang, door) {
  const { context, page } = await open(browser, size, 'en');
  await signIn(page, DOORS[door].en, DOORS[door].who);
  await page.evaluate((l) => localStorage.setItem('prefs',
    JSON.stringify({ lang: l, theme: 'light' })), lang);
  await page.reload();
  await settle(page);
  const go = async (hash) => {
    await page.evaluate((h) => { location.hash = h; }, hash);
    await settle(page);
    await top(page);
  };
  return { context, page, go };
}

/** The day-by-day rows of the claim, as parts of its screen. */
export function rowBoxes() {
  const rows = [...document.querySelectorAll('main li, main article, '
    + 'main div')].filter((e) => {
    const s = getComputedStyle(e);
    const r = e.getBoundingClientRect();
    return parseFloat(s.borderTopWidth) && r.height < 140 && r.width > 280
      && /\d{1,2} \S+ 2026[,،] \d{2}:\d{2}/.test(e.innerText)
      && r.bottom < innerHeight;
  });
  return rows.map((e) => {
    const r = e.getBoundingClientRect();
    return [r.left / innerWidth, r.top / innerHeight, r.width / innerWidth,
      r.height / innerHeight].map((v) => +v.toFixed(4));
  });
}
