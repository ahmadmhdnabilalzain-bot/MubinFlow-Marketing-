// Pure judgements over what collect.mjs saw. Each finding is
// {id, level: 'fail' | 'warn', where, note}. Nothing here needs a browser.
import { over, parseColour, ratio, minRatio } from './contrast.mjs';

const F = (id, level, where, note) => ({ id, level, where, note });

function flatten(stack) {
  let bg = { r: 255, g: 255, b: 255, a: 1 };
  for (const s of stack) {
    const c = parseColour(s);
    bg = c.a < 1 ? over(c, bg) : c;
  }
  return bg;
}

/** Text contrast against its effective background (WCAG AA). */
export function contrastFindings(texts) {
  const out = [];
  for (const t of texts) {
    if (!t.bg) continue; // a gradient or picture: left to the eye
    try {
      const bg = flatten(t.bg);
      const fg = parseColour(t.colour);
      const r = ratio(fg, bg);
      const need = minRatio(t.px, t.weight);
      if (r < need) out.push(F('contrast', 'fail', t.sel,
        `${r.toFixed(2)}:1 needs ${need}:1 ("${t.text}")`));
    } catch { /* an unreadable colour is skipped */ }
  }
  return out;
}

/** Tap targets: under 24 px fails (WCAG 2.5.8); under 44 warns on a phone. */
export function tapFindings(controls, phone) {
  const out = [];
  for (const c of controls) {
    if (c.inline) continue;
    const m = Math.min(c.w, c.h);
    if (m < 24) out.push(F('tap', 'fail', c.sel, `${c.w}x${c.h}px`));
    else if (phone && m < 44) out.push(F('tap', 'warn', c.sel,
      `${c.w}x${c.h}px, 44 is the app standard`));
  }
  return out;
}

export function overflowFindings(page, overflow, width) {
  const out = [];
  if (page.scrollW > width + 1) out.push(F('overflow', 'fail', 'page',
    `scroll width ${page.scrollW} over viewport ${width}`));
  for (const o of overflow.slice(0, 5)) out.push(F('overflow', 'fail',
    o.sel, `box ${o.left}..${o.right} leaves the ${width}px screen`));
  return out;
}

export function a11yFindings(d) {
  const out = [];
  if (!d.page.lang) out.push(F('a11y', 'fail', 'html', 'no lang'));
  if (d.page.main !== 1) out.push(F('a11y', 'fail', 'page',
    `${d.page.main} main landmarks, want 1`));
  if (d.page.h1s !== 1) out.push(F('a11y', 'warn', 'page',
    `${d.page.h1s} h1 headings, want 1`));
  for (const c of d.controls) if (!c.named) out.push(F('a11y', 'fail',
    c.sel, 'control without a name'));
  for (const i of d.images) if (i.alt === null) out.push(F('a11y', 'fail',
    i.sel, 'image without alt'));
  for (const f of d.fields) if (!f.labelled) out.push(F('a11y', 'fail',
    f.sel, 'field without a label'));
  for (let i = 1; i < d.headings.length; i++) {
    if (d.headings[i] - d.headings[i - 1] > 1) {
      out.push(F('a11y', 'warn', 'headings', `h${d.headings[i - 1]} to `
        + `h${d.headings[i]} skips a level`));
      break;
    }
  }
  return out;
}

/** The app faces must load, and visible text must use them. */
export function fontFindings(fonts, texts, expect) {
  const out = [];
  const loaded = fonts.filter((f) => f.status === 'loaded');
  for (const f of fonts) if (f.status === 'error'
    && !/fallback/i.test(f.family)) out.push(F('font',
    'fail', f.family, 'failed to load'));
  for (const e of expect) {
    const used = texts.some((t) => e.test.test(t.text)
      && e.family.test(t.family));
    const has = loaded.some((f) => e.family.test(f.family));
    if (used && !has) out.push(F('font', 'fail', e.name,
      'text uses this face but it never loaded'));
  }
  return out;
}

/** RTL: direction, text alignment and where the main heading sits. */
export function rtlFindings(d) {
  const out = [];
  if (d.page.dir !== 'rtl') out.push(F('rtl', 'fail', 'html',
    `dir is ${d.page.dir}, want rtl`));
  if (d.page.lang !== 'ar') out.push(F('rtl', 'fail', 'html',
    `lang is ${d.page.lang}, want ar`));
  const bad = d.texts.filter((t) => t.arabic && t.align === 'left');
  for (const t of bad.slice(0, 3)) out.push(F('rtl', 'fail', t.sel,
    'Arabic text forced to the left'));
  if (d.h1 && d.h1.width < d.page.vw * 0.8) {
    const gapStart = d.page.vw - d.h1.right;
    const gapEnd = d.h1.left;
    if (gapStart > gapEnd + 2) out.push(F('rtl', 'fail', 'h1',
      'heading sits at the left edge in a right-to-left page'));
  }
  const small = d.texts.filter((t) => t.arabic && t.px < 14);
  for (const t of small.slice(0, 3)) out.push(F('rtl', 'warn', t.sel,
    `Arabic at ${t.px}px is small`));
  const tight = d.texts.filter((t) => t.arabic && t.lineHeight
    && t.lineHeight / t.px < 1.5);
  for (const t of tight.slice(0, 3)) out.push(F('rtl', 'warn', t.sel,
    `Arabic line height ${(t.lineHeight / t.px).toFixed(2)} is tight`));
  return out;
}

export function shiftFindings(cls) {
  if (cls > 0.1) return [F('cls', 'fail', 'page', `layout shift ${cls}`)];
  if (cls > 0.02) return [F('cls', 'warn', 'page', `layout shift ${cls}`)];
  return [];
}

export function perfFindings(lcpMs, phone) {
  if (lcpMs === null) return [];
  const limit = phone ? 2500 : 2000;
  return lcpMs > limit ? [F('perf', 'warn', 'page',
    `LCP ${Math.round(lcpMs)}ms over ${limit}ms (dev server, indicative)`)]
    : [];
}

export const EXPECTED_FACES = [
  { name: 'Inter', family: /inter/i, test: /[A-Za-z]/ },
  { name: 'IBM Plex Sans Arabic', family: /plex/i,
    test: /[\u0600-\u06ff]/ },
];

/** All page checks for one capture. */
export function judgePage(d, ctx) {
  const { phone, arabic, cls, lcp } = ctx;
  return [
    ...contrastFindings(d.texts), ...tapFindings(d.controls, phone),
    ...overflowFindings(d.page, d.overflow, d.page.vw),
    ...a11yFindings(d), ...fontFindings(d.fonts, d.texts, EXPECTED_FACES),
    ...(arabic ? rtlFindings(d) : []), ...shiftFindings(cls),
    ...perfFindings(lcp, phone),
  ];
}

export function summarise(findings) {
  const n = (l) => findings.filter((f) => f.level === l).length;
  return { fail: n('fail'), warn: n('warn') };
}
