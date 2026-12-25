// Three owner rules about product screens, read on the built page as it
// stands at rest: no screen stands on two pages, none is too small to
// read, and no phone frame is cut through its screen. Free: no model.
import { someWidths }
  from '../../../packages/contract/src/site-widths.mjs';

/** The least width a screen with no measured type is drawn at, CSS px. */
export const MIN_SCREEN = 200;
/** The share of a framed phone screen that must be in view. */
export const WHOLE = 0.97;
export const SCREEN_WIDTHS = someWidths(390, 1440);

const VARIANT = /-(half|full|cut|rows|tall|detail|focus|phone|ar)$/;

/** The capture a picture file was made from, whatever its cut or size. */
export function screenId(src) {
  let id = String(src).split(/[?#]/)[0].split('/').pop()
    .replace(/\.[a-z0-9]+$/i, '').replace(/^sty-/, '')
    .replace(/-(detail|phone)-in(?=$|-)/, '-$1');
  while (VARIANT.test(id)) id = id.replace(VARIANT, '');
  return id;
}

/** In the page: every product screen shown, as drawn. */
export function readScreens() {
  const clips = (e) => ['hidden', 'clip'].includes(
    getComputedStyle(e).overflowY);
  const seen = (img) => {
    let { left, top, right, bottom } = img.getBoundingClientRect();
    const whole = (right - left) * (bottom - top);
    for (let e = img.parentElement; e && e !== document.body;
      e = e.parentElement) {
      if (!clips(e)) continue;
      const b = e.getBoundingClientRect();
      left = Math.max(left, b.left); top = Math.max(top, b.top);
      right = Math.min(right, b.right); bottom = Math.min(bottom, b.bottom);
    }
    return Math.max(right - left, 0) * Math.max(bottom - top, 0) / whole;
  };
  const framed = (img) => {
    // a phone's capture is tall, however short its frame was left
    const tall = img.naturalHeight > img.naturalWidth * 1.4;
    for (let e = img.parentElement, i = 0; e && i < 3;
      e = e.parentElement, i += 1) {
      const b = e.getBoundingClientRect();
      const s = getComputedStyle(e);
      if (parseFloat(s.borderTopLeftRadius) >= 24
        && parseFloat(s.borderTopWidth) >= 4
        && (tall || b.height > b.width)) {
        return true;
      }
    }
    return false;
  };
  // every picture of the page, so no layout's class names can hide one
  return [...document.querySelectorAll('main img')].flatMap((img) => {
    // a month of finished posts is work shown, not a product screen
    if (img.closest('.sty-month')) return [];
    const [w, h] = [img.clientWidth, img.clientHeight];
    // the fallback a model viewer tucked away: its own poster is judged
    if (w <= 1 && img.closest('[data-mf-block="ar-viewer"]')) return [];
    const src = img.getAttribute('src') ?? '';
    if (!w || !h || !/(^|\/)assets\//.test(src) || /\.svg$/i.test(src)
      || /logo|wordmark/i.test(src)) return [];
    const [nw, nh] = [img.naturalWidth || w, img.naturalHeight || h];
    const fit = getComputedStyle(img).objectFit;
    const scale = (fit === 'cover' ? Math.max : Math.min)(w / nw, h / nh);
    const cropped = fit === 'cover'
      ? (w * h) / (nw * scale * nh * scale) : 1;
    // the measure filed for this picture; a phone's own source has none
    const own = (img.currentSrc || src).split('/').pop()
      === src.split('/').pop();
    return [{ src, alt: (img.alt || '').slice(0, 40),
      width: Math.round(fit === 'contain' ? nw * scale : w),
      px: own && img.dataset.type ? img.dataset.type
        * (fit === 'contain' ? nw * scale : w) / img.dataset.css : null,
      phone: framed(img), shown: Math.min(cropped, 1) * seen(img) }];
  });
}

const name = (s) => screenId(s.src);

/** Why the screens of one page at one width break a rule. */
export function screenFaults(shots, width, floor = 11) {
  return shots.flatMap((s) => {
    const out = [];
    if (s.px !== null && s.px < floor - 0.05) {
      out.push(`${width} px: screen ${name(s)} is too small to read: its `
        + `text draws at ${s.px.toFixed(1)} px`);
    } else if (s.px === null && s.width < MIN_SCREEN) {
      out.push(`${width} px: screen ${name(s)} is too small to read: `
        + `${s.width} px wide`);
    }
    if (s.phone && s.shown < WHOLE) {
      out.push(`${width} px: the phone frame of screen ${name(s)} is cut: `
        + `${Math.round(s.shown * 100)}% of it shows`);
    }
    return out;
  });
}

const SCREEN = /(: (the phone frame of )?screen |^screen )\S+ (is )/;
export const isScreenFault = (text) => SCREEN.test(text);

/** `pages`: Map file -> [screen ids]. A screen on a second page of the
 * same language is that page's fault. */
export function repeatFaults(pages) {
  const first = new Map();
  const out = new Map();
  for (const [file, ids] of pages) {
    const lang = file.split('/')[0];
    for (const id of new Set(ids)) {
      const key = `${lang}/${id}`;
      if (!first.has(key)) first.set(key, file);
      else out.set(file, [...(out.get(file) ?? []),
        `screen ${id} is already on ${first.get(key)}`]);
    }
  }
  return out;
}

/** { ids, faults } of one open page, at each width, pictures loaded and
 * motion finished. `known`: the order's screen ids; without it every
 * picture counts as a screen. */
export async function pageScreens(page, known) {
  const ours = known?.length ? new Set(known.map(screenId)) : null;
  const ids = new Set();
  const faults = [];
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of SCREEN_WIDTHS) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(async () => {
      const imgs = [...document.images];
      imgs.forEach((i) => { i.loading = 'eager'; });
      await Promise.all(imgs.map((i) => i.decode().catch(() => null)));
    });
    await page.waitForTimeout(80);
    const shots = (await page.evaluate(readScreens))
      .filter((s) => !ours || ours.has(screenId(s.src)));
    shots.forEach((s) => ids.add(screenId(s.src)));
    faults.push(...screenFaults(shots, width));
  }
  return { ids: [...ids], faults };
}
