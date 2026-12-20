// The premium blocks: brand header, hero, feature, stats and quote.
// Raw table HTML with inline styles (what mail apps agree on) and
// `dm-*` classes for dark mode. Each returns one block's markup.
import type { Premium } from "./spec";
import { button, cell, type Ctx, esc, eyebrow, image, table, type }
  from "./parts";

/** The logo box width at 36 px high: a hint that holds the space
 * (the CSS height wins, so the picture is never stretched). */
const LOGO_W = 144;

type P<T extends Premium["type"]> = Extract<Premium, { type: T }>;

export function header(c: Ctx, b: P<"header">): string {
  const mark = b.logo
    ? `<img src="${esc(b.logo)}" alt="${esc(b.brand)}" width="${LOGO_W}" ` +
      `height="36" ` +
      `style="display:block;height:36px;width:auto;border:0">`
    : `<span class="dm-head" style="font-family:${c.display};` +
      `font-size:22px;font-weight:bold;color:${c.t.primary}">` +
      `${esc(b.brand)}</span>`;
  const cls = b.logo && !b.logoDark ? "dm-chip" : b.logoDark ? "dm-hide" : "";
  const dark = b.logoDark ? `<img class="dm-show" src="${esc(b.logoDark)}" ` +
    `alt="${esc(b.brand)}" width="${LOGO_W}" height="36" ` +
    `style="display:none;height:36px;` +
    `width:auto;border:0">` : "";
  const side = b.link
    ? cell(`<a class="dm-muted" href="${esc(b.link.url)}" style="` +
      `font-family:${c.body};${type(c, 13, 1.4)}color:${c.t.muted};` +
      `text-decoration:underline">${esc(b.link.text)}</a>`,
    `text-align:${c.end};vertical-align:middle`) : "";
  const left = cell(`<span class="${cls}" style="display:inline-block">` +
    `${mark}</span>${dark}`, `text-align:${c.start};vertical-align:middle`);
  return table(`<tr>${left}${side}</tr>`, 'class="dm-canvas dm-rule px"',
    `background-color:${c.t.canvas};padding:22px 32px;` +
    `border-bottom:1px solid ${c.line}`);
}

export function hero(c: Ctx, b: P<"hero">): string {
  const t = c.t;
  const eb = b.eyebrow ? eyebrow(c, b.eyebrow, t.eyebrow, "dm-accent") : "";
  const h = `<h1 class="h1" style="margin:0 0 16px;font-family:${c.display};` +
    `${type(c, 36, 1.12)}font-weight:bold;color:${t.onPrimary};` +
    `${c.rtl ? "" : "letter-spacing:-0.5px;"}">${esc(b.headline)}</h1>`;
  const p = b.text ? `<p style="margin:0 0 28px;font-family:${c.body};` +
    `${type(c, 17, 1.6)}color:${t.onPrimary}">${esc(b.text)}</p>` : "";
  const btn = b.button
    ? button(c, b.button.text, b.button.url, t.accent, t.onAccent) : "";
  const pic = cell(image(b.image, b.alt, 600, b.imageHeight),
    "font-size:0;line-height:0");
  const body = cell(eb + h + p + btn, `background-color:${t.primary};` +
    `text-align:${c.start};padding:40px 36px 44px`,
  `class="dm-panel px" bgcolor="${t.primary}"`);
  return table(`<tr>${pic}</tr><tr>${body}</tr>`);
}

export function feature(c: Ctx, b: P<"feature">): string {
  const t = c.t;
  const eb = b.eyebrow ? eyebrow(c, b.eyebrow, c.accentText, "dm-accentt")
    : "";
  const link = b.link ? `<a class="dm-head" href="${esc(b.link.url)}" ` +
    `style="font-family:${c.body};${type(c, 15, 1.4)}font-weight:bold;` +
    `color:${t.primary};text-decoration:underline">` +
    `${esc(b.link.text)}</a>` : "";
  const words = cell(`${eb}<h2 class="dm-head" style="margin:0 0 10px;` +
    `font-family:${c.display};${type(c, 24, 1.25)}font-weight:bold;` +
    `color:${t.primary}">${esc(b.title)}</h2><p class="dm-ink" ` +
    `style="margin:0 0 16px;font-family:${c.body};${type(c, 16, 1.6)}` +
    `color:${t.ink}">${esc(b.text)}</p>${link}`,
  `text-align:${c.start};vertical-align:middle;padding:8px 8px`,
  'class="stack" width="55%"');
  const pic = b.image ? cell(image(b.image, b.alt, 240,
    b.imageHeight, ";border-radius:10px"),
  "vertical-align:middle;padding:0 12px",
  'class="stack" width="45%"') : "";
  const row = b.flip ? words + pic : pic + words;
  return table(`<tr>${row}</tr>`, 'class="dm-canvas px"',
    `background-color:${t.canvas};padding:28px 20px`);
}

export function stats(c: Ctx, b: P<"stats">): string {
  const t = c.t, w = Math.floor(100 / b.items.length);
  const cells = b.items.map((it, n) => cell(
    `<div class="dm-head" style="font-family:${c.display};` +
    `${type(c, 36, 1.1)}font-weight:bold;color:${t.primary}">` +
    `${esc(it.value)}</div><div class="dm-muted" style="margin-top:6px;` +
    `font-family:${c.body};${type(c, 13, 1.4)}color:${t.muted}">` +
    `${esc(it.label)}</div>`, `text-align:center;padding:8px 10px;` +
    (n ? `border-inline-${c.start}:1px solid ${c.line}` : ""),
  `class="dm-rule" width="${w}%"`)).join("");
  return table(`<tr>${cells}</tr>`, 'class="dm-canvas"',
    `background-color:${t.canvas};padding:24px 16px`);
}

export function quote(c: Ctx, b: P<"quote">): string {
  const t = c.t;
  const by = b.by ? `<div class="dm-muted" style="margin-top:14px;` +
    `font-family:${c.body};${type(c, 14, 1.4)}color:${t.muted}">` +
    `${esc(b.by)}</div>` : "";
  const inner = `<div class="dm-accentt" style="font-family:Georgia,serif;` +
    `font-size:64px;line-height:40px;color:${c.accentText}">` +
    `${c.rtl ? "&#x201D;" : "&#x201C;"}</div>` +
    `<p class="dm-head" style="margin:8px 0 0;font-family:${c.display};` +
    `${type(c, 23, 1.45)}${c.rtl ? "" : "font-style:italic;"}` +
    `color:${t.primary}">${esc(b.text)}</p>${by}`;
  return table(`<tr>${cell(inner, `text-align:${c.start}`)}</tr>`,
    'class="dm-canvas px"',
    `background-color:${t.canvas};padding:32px 36px`);
}
