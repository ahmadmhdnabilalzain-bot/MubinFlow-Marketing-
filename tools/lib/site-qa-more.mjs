// The judging half of the site QA gate's newer checks (W-WEB-FIX-SITE):
// contrast, the loader, the visitor's pause control and the pictures.
// The in-page readers are in site-qa-read.mjs; nothing here opens a
// browser, so each rule is tested on plain data.

/** The least gap between two targets, in px (WCAG 2.2 spacing, owner). */
export const GAP = 8;
/** Body text contrast, and the share of the text colour's brightness
 * small metadata keeps: dark sites 55%, light sites 60% (owner). */
export const BODY_RATIO = 4.5;
export const LARGE_RATIO = 3;
export const META_SHARE = { dark: 0.55, light: 0.6 };

const lin = (v) => { const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
export const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1])
  + 0.0722 * lin(c[2]);
export const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)]
  .sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
/** Brightness 0..255 as the eye reads it (Rec. 601 luma). */
export const luma = (c) => 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2];
export const over = (f, b) => [0, 1, 2].map((k) => f[k] * f[3]
  + b[k] * (1 - f[3]));
export const isDark = (bg) => lum(bg) < 0.18;

/** Targets too close: each needs GAP px to its neighbour. */
export function gapFaults(controls) {
  return controls.filter((c) => c.gap < GAP && !c.inline).map((c) =>
    `targets too close: ${c.what} lies ${c.gap} px from its neighbour `
    + `(least ${GAP} px)`);
}

/** The contrast faults of the text read by readText. */
export function contrastFaults(read) {
  const out = [];
  const rows = read.items.filter((t) => t.bg).map((t) => ({ ...t,
    c: over(t.fg, t.bg) }));
  // the page's own main text colour, on dark and on light ground
  const main = (dark) => {
    const on = rows.filter((t) => !t.meta && isDark(t.bg) === dark);
    if (!on.length) return null;
    return on.reduce((a, t) => (dark ? luma(t.c) > luma(a) : luma(t.c)
      < luma(a)) ? t.c : a, on[0].c);
  };
  const ref = { true: main(true), false: main(false) };
  for (const t of rows) {
    const big = t.size >= 24 || (t.size >= 18.66 && t.bold);
    const least = big ? LARGE_RATIO : BODY_RATIO;
    const r = ratio(t.c, t.bg);
    if (r < least) out.push(`contrast: ${t.what} is ${r.toFixed(1)}:1 on `
      + `its background (least ${least}:1)`);
    const dark = isDark(t.bg);
    const base = ref[dark];
    if (!t.meta || !base) continue;
    const share = dark ? luma(t.c) / luma(base)
      : (255 - luma(t.c)) / (255 - luma(base));
    const want = META_SHARE[dark ? 'dark' : 'light'];
    if (share < want) out.push(`contrast: small text ${t.what} holds `
      + `${Math.round(share * 100)}% of the text colour's brightness `
      + `(least ${Math.round(want * 100)}% on a ${dark ? 'dark' : 'light'} `
      + 'ground)');
  }
  return out;
}

/** A loader or loading screen of any kind is refused (owner). */
export const loaderFaults = (found) => found.map((f) => `loading `
  + `screen: ${f} covers the page at load; a built site has no preloader`);

/** Moving content needs the visitor's pause control, and a visitor who
 * asks for less motion gets none. `m`: what the page showed. */
export function motionFaults(m) {
  const out = [];
  if (m.canvases > 0 && !m.reduced) {
    if (!m.pause) out.push('motion: the page draws on a canvas and has no '
      + 'visible pause control');
    else {
      if (m.pause.w < 44 || m.pause.h < 44) out.push('motion: the pause '
        + `control is ${m.pause.w} by ${m.pause.h} px (least 44 by 44)`);
      // a page that draws only when scrolled has no frames to hold
      const loops = m.liveFrames > 2;
      if (loops && m.heldFrames > 2) out.push('motion: the page kept drawing '
        + `(${m.heldFrames} frames) after the pause control was pressed`);
      if (m.resumed === false) out.push('motion: the pause control did '
        + 'not let the held frames go when pressed a second time');
    }
  }
  if (m.reduced) {
    if (m.pause) out.push('motion: a pause control is shown under '
      + 'reduced motion, where nothing moves');
    if (m.frames > 6) out.push('motion: under reduced motion the page '
      + `still asked for ${m.frames} animation frames in half a second`);
  }
  return out;
}

const RASTER = /\.(png|jpe?g)(\?.*)?$/i;

/** The picture faults of the pictures read by readPictures. */
export function pictureFaults(list) {
  const out = [];
  for (const p of list) {
    const at = p.src.split('/').pop();
    if (p.lazy && p.top < p.fold) out.push(`picture: ${at} is lazy but `
      + 'sits above the fold');
    if (!p.lazy && p.top >= p.fold * 1.2 && !p.mount
      && !p.opening) out.push(`picture: `
      + `${at} is below the fold and loads at once (loading=lazy)`);
    // a picture a block reads is left as the order supplied it: the
    // build leaves it alone (site-images), and the block draws it
    if (RASTER.test(p.src) && !p.mount
      && !(p.picture && p.srcset && p.sizes)) {
      out.push(`picture: ${at} has no WebP or AVIF source with srcset `
        + 'and sizes (a PNG or JPEG fallback stays in the img)');
    }
  }
  const seen = list.filter((p) => !p.lazy && !p.mount && p.top < p.fold);
  if (seen.length && !seen.some((p) => p.prio === 'high')) out.push(
    `picture: no picture above the fold has fetchpriority=high `
    + `(${seen[0].src.split('/').pop()} would be the one)`);
  return out;
}

const hex2 = (c) => `#${c.map((v) => Math.round(Math.min(255, Math.max(0,
  v))).toString(16).padStart(2, '0')).join('')}`;
const mix = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);

/** The colour that mends one failing text row: the least step from its
 * own colour toward the page's main text colour (or white or black)
 * that passes both the contrast and the metadata share. */
export function mended(t, ref, dark) {
  const goal = ref ?? (dark ? [255, 255, 255] : [0, 0, 0]);
  const share = (c) => (dark ? luma(c) / luma(goal)
    : (255 - luma(c)) / (255 - luma(goal)));
  const big = t.size >= 24 || (t.size >= 18.66 && t.bold);
  for (let k = 0; k <= 20; k += 1) {
    const c = mix(t.c, goal, k / 20);
    if (ratio(c, t.bg) >= (big ? LARGE_RATIO : BODY_RATIO) && (!t.meta
      || share(c) >= META_SHARE[dark ? 'dark' : 'light'])) return c;
  }
  return goal;
}

/** CSS rules (selector, colour) that mend every failing text row. */
export function contrastMends(read) {
  const rows = read.items.filter((t) => t.bg).map((t) => ({ ...t,
    c: over(t.fg, t.bg) }));
  const main = (dark) => {
    const on = rows.filter((t) => !t.meta && isDark(t.bg) === dark);
    return on.length ? on.reduce((a, t) => (dark ? luma(t.c) > luma(a)
      : luma(t.c) < luma(a)) ? t.c : a, on[0].c) : null;
  };
  const out = [];
  for (const t of rows) {
    const dark = isDark(t.bg);
    const bad = contrastFaults({ items: [t, ...rows.filter((r) => r !== t
      && !r.meta)] }).some((f) => f.includes(t.what));
    if (bad) out.push({ sel: t.sel, color: hex2(mended(t, main(dark),
      dark)) });
  }
  return out;
}
