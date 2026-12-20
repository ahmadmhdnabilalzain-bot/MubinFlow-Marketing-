// Collects one public business profile with a logged-out headless
// browser (LEDGER 4rz, 4um). Read-only: no login, no follow, no like,
// no message; the only clicks open a public post's own address.
// Chain found by the access probe (docs/verification/social-study-
// bakeoff.md): profile embed -> six posts -> each post's embed page.
import fs from 'node:fs';
import path from 'node:path';

const IG = 'https://www.instagram.com';

/** "87.9K followers" -> 87900. */
export function count(text, word) {
  const re = new RegExp(`([\\d.,]+)\\s*([KM]?)\\s*${word}`, 'i');
  const m = re.exec(text);
  if (!m) return null;
  const n = Number(m[1].replace(/,/g, ''));
  return Math.round(n * ({ K: 1e3, M: 1e6 }[m[2].toUpperCase()] ?? 1));
}

export function shortcode(href) {
  return /\/(?:p|reel)\/([\w-]+)/.exec(href)?.[1] ?? null;
}

async function openPost(ctx, code, dir, n) {
  const p = await ctx.newPage();
  await p.goto(`${IG}/p/${code}/embed/captioned/`, { timeout: 40000,
    waitUntil: 'domcontentloaded' }).catch(() => {});
  await p.waitForTimeout(4000);
  const d = await p.evaluate(() => ({
    text: document.body.innerText,
    video: document.querySelector('video')?.src || null,
    imgs: [...document.images].map((i) => i.src)
      .filter((s) => /scontent/.test(s)),
  }));
  await p.screenshot({ path: path.join(dir, `post${n}.png`) });
  await p.close();
  return { code, likes: count(d.text, 'likes'), video: d.video,
    caption: d.text.split('\n').slice(0, 14).join(' / ').slice(0, 600),
    imgs: d.imgs.slice(0, 3) };
}

async function save(ctx, url, file) {
  const r = await ctx.request.get(url, { timeout: 60000 }).catch(() => null);
  if (!r || !r.ok()) return 0;
  const buf = await r.body();
  fs.writeFileSync(file, buf);
  return buf.length;
}

async function postCodes(ctx, p, max) {
  const codes = [];
  for (let i = 1; i <= max; i++) {
    const el = (await p.$$('img'))[i];
    if (!el) break;
    const [pop] = await Promise.all([ctx.waitForEvent('page',
      { timeout: 6000 }).catch(() => null), el.click().catch(() => {})]);
    if (pop) { codes.push(shortcode(pop.url())); await pop.close(); }
  }
  return codes.filter(Boolean);
}

/** Collects up to `max` newest posts of one Instagram profile. */
export async function collectInstagram(browser, handle, dir, max = 6) {
  fs.mkdirSync(dir, { recursive: true });
  const ctx = await browser.newContext({ viewport: { width: 600,
    height: 900 } });
  const p = await ctx.newPage();
  await p.goto(`${IG}/${handle}/embed/`, { timeout: 40000,
    waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(5000);
  const head = await p.evaluate(() => document.body.innerText);
  await p.screenshot({ path: path.join(dir, 'grid.png') });
  const alts = await p.evaluate(() => [...document.images].slice(1)
    .map((i) => i.alt));
  const posts = [];
  for (const [i, c] of (await postCodes(ctx, p, max)).entries()) {
    const o = await openPost(ctx, c, dir, i);
    o.alt = alts[i] ?? '';
    o.videoBytes = o.video ? await save(ctx, o.video,
      path.join(dir, `reel${i}.mp4`)) : 0;
    posts.push(o);
  }
  await ctx.close();
  return { followers: count(head, 'followers'),
    postCount: count(head, 'posts'), posts };
}

/** Facebook Page Plugin: public, no login; text, dates, reactions. */
export async function collectFacebook(browser, page, dir) {
  fs.mkdirSync(dir, { recursive: true });
  const ctx = await browser.newContext({ viewport: { width: 520,
    height: 1400 } });
  const p = await ctx.newPage();
  const href = encodeURIComponent(`https://www.facebook.com/${page}`);
  await p.goto('https://www.facebook.com/plugins/page.php?href=' + href
    + '&tabs=timeline&width=500&height=1400', { timeout: 40000,
    waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(6000);
  const text = await p.evaluate(() => document.body.innerText);
  await p.screenshot({ path: path.join(dir, 'fb-plugin.png') });
  await ctx.close();
  return { followers: count(text, 'followers'), text: text.slice(0, 3500) };
}
