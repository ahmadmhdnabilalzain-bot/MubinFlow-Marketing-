// The SVG favicon with a dark-mode media query, the web manifest and
// the head lines that name them. The favicon is the one SVG that uses
// a style block (the media query needs it), so it has its own check.
import { type Check, allowed } from "./checks";
import { contrast, normHex } from "./colour";
import { toD } from "./geometry";
import { layout } from "./lockups";
import { pickVector } from "./masters";
import type { Made } from "./kit-files";
import { decodePng } from "./raster";
import { hexOf, xmlText } from "./svg";
import type { Identity } from "./types";

const near = (c: string, ground: string) => contrast(c, ground) >= 3;

/** Per mark shape: the light-mode colour and the dark-mode colour. */
function pairs(id: Identity): { light: string; dark: string }[] {
  const lk = layout(id, "mark");
  return lk.items.map((i) => {
    const c = hexOf(id, i.colour);
    return { light: near(c, hexOf(id, id.paper)) ? c : hexOf(id, id.ink),
      dark: near(c, hexOf(id, id.ink)) ? c : hexOf(id, id.paper) };
  });
}

export const FAVICON_PX = [16, 32, 48];

/** The master the SVG favicon is drawn from: `main` or a vector one. */
export const faviconMaster = (id: Identity): string =>
  pickVector(id, FAVICON_PX).master;

export function faviconSvg(full: Identity): string {
  const id = pickVector(full, FAVICON_PX).identity;
  const lk = layout(id, "mark");
  const c = lk.content, w = c.x1 - c.x0, h = c.y1 - c.y0, s = Math.max(w, h);
  const ps = pairs(id);
  const paths = lk.items.map((i, k) => `<path class="c${k}" d="${toD(
    i.cmds)}"/>`);
  const rule = (k: "light" | "dark") => ps.map((p, i) =>
    `.c${i}{fill:${p[k]}}`).join("");
  const vb = [c.x0 - (s - w) / 2, c.y0 - (s - h) / 2, s, s]
    .map((v) => Math.round(v * 100) / 100).join(" ");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" ` +
    `role="img"><title>${xmlText(id.name)}</title>\n<style>${rule("light")}` +
    `@media (prefers-color-scheme: dark){${rule("dark")}}</style>\n` +
    `${paths.join("\n")}\n</svg>\n`;
}

export function faviconCheck(id: Identity, file: string,
  svg: string): Check {
  const bad: string[] = [], ok = allowed(id);
  for (const [re, what] of [[/<text[\s>]/i, "text"],
    [/<image[\s>]/i, "a bitmap"], [/<script/i, "a script"],
    [/href\s*=/i, "an href"], [/url\(/i, "a url()"],
    [/transform\s*=/i, "a transform"]] as [RegExp, string][]) {
    if (re.test(svg)) bad.push(`${file}: ${what}`);
  }
  if (!/@media \(prefers-color-scheme: dark\)/.test(svg)) {
    bad.push(`${file}: no dark-mode rule`);
  }
  for (const m of svg.matchAll(/fill:(#[0-9a-f]{6})/gi)) {
    if (!ok.has(normHex(m[1]!))) bad.push(`${file}: ${m[1]} outside`);
  }
  if (Buffer.byteLength(svg) > 10240) bad.push(`${file}: over 10 KB`);
  return { name: "favicon-svg", ok: bad.length === 0,
    detail: bad.length ? bad : [`${file}: dark-mode rule, in palette`] };
}

const ICONS: [string, string, string][] = [
  ["icon-192.png", "192x192", "any"], ["icon-512.png", "512x512", "any"],
  ["icon-maskable-512.png", "512x512", "maskable"]];

export function webManifest(id: Identity): string {
  const primary = id.palette.find((p) => p.role === "primary") ??
    id.palette[0]!;
  return JSON.stringify({ name: id.name,
    short_name: id.name.split(/\s+/)[0]!.slice(0, 12),
    start_url: "/", display: "standalone",
    theme_color: primary.hex.toUpperCase(),
    background_color: hexOf(id, id.paper),
    icons: ICONS.map(([src, sizes, purpose]) =>
      ({ src, sizes, type: "image/png", purpose })) }, null, 2) + "\n";
}

export function headLines(): string {
  return ['<link rel="icon" href="/favicon.ico" sizes="48x48">',
    '<link rel="icon" href="/favicon.svg" type="image/svg+xml">',
    '<link rel="apple-touch-icon" href="/apple-touch-icon-180.png">',
    '<link rel="manifest" href="/site.webmanifest">', ""].join("\n");
}

/** The manifest must name files that exist, at the sizes it claims. */
export function manifestCheck(id: Identity, file: string, text: string,
  files: Made[]): Check {
  const bad: string[] = [];
  const m = JSON.parse(text) as { icons: { src: string; sizes: string;
    purpose: string }[]; theme_color: string };
  if (!allowed(id).has(normHex(m.theme_color))) {
    bad.push("theme_color is outside the palette");
  }
  if (!m.icons.some((i) => i.purpose === "maskable")) {
    bad.push("no maskable icon");
  }
  for (const i of m.icons) {
    const f = files.find((x) => x.path === `icons/${i.src}`);
    if (!f) { bad.push(`${i.src} is not in the kit`); continue; }
    const im = decodePng(f.bytes);
    if (`${im.w}x${im.h}` !== i.sizes) {
      bad.push(`${i.src} is ${im.w}x${im.h}, the manifest says ${i.sizes}`);
    }
  }
  return { name: "web-manifest", ok: bad.length === 0,
    detail: bad.length ? bad.map((b) => `${file}: ${b}`) :
      [`${file}: ${m.icons.length} icons found at their sizes`] };
}
