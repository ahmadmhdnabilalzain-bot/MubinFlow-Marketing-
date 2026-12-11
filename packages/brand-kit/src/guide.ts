// A one-page guide built from the decision: lockups, clear space,
// sizes, colours, type and misuse examples drawn by code.
import { contrast, hexToRgb, naiveCmyk, normHex, ratioText } from "./colour";
import { NO_TYPE } from "./data";
import { toD } from "./geometry";
import { fontRecord } from "./fonts";
import { type Lockup } from "./lockups";
import { groundHex, hexOf, lockupSvg } from "./svg";
import type { Identity, Variant } from "./types";

const inline = (id: Identity, lk: Lockup, v: Variant, h: number): string =>
  lockupSvg(id, lk, v).replace(/ width="[^"]*" height="[^"]*"/,
    ` height="${h}"`).replace(/<\?xml[^>]*>/, "");

const tile = (id: Identity, lk: Lockup, v: Variant, h = 64) =>
  `<figure style="background:${groundHex(id, v)}">${inline(id, lk, v, h)}` +
  `<figcaption>${lk.name}, ${v}</figcaption></figure>`;

function misuse(id: Identity, lk: Lockup): string {
  const h = 48, k = h / lk.height;
  const wrong = (label: string, style: string, bg = "") =>
    `<figure class="no" style="${bg}"><div style="${style}">` +
    `${inline(id, lk, "colour", h)}</div>` +
    `<figcaption>Do not: ${label}</figcaption></figure>`;
  const off = "#FF00AA";
  const recoloured = lockupSvg(id, lk, "colour").replace(
    /fill="#[0-9A-F]{6}"/g, `fill="${off}"`);
  return [
    wrong("stretch", `transform:scaleX(1.6);transform-origin:left;` +
      `width:${lk.width * k}px`),
    wrong("rotate", "transform:rotate(-12deg)"),
    wrong("add a shadow", "filter:drop-shadow(4px 4px 3px #000)"),
    `<figure class="no">${recoloured.replace(/ width="[^"]*" height="[^"]*"/,
      ` height="${h}"`)}<figcaption>Do not: recolour outside the ` +
      `palette</figcaption></figure>`,
    wrong("place on a busy ground", "", "background:repeating-" +
      `linear-gradient(45deg,${hexOf(id, id.ink)} 0 6px,` +
      `${hexOf(id, id.paper)} 6px 12px)`),
    `<figure class="no" style="padding:0">${crowded(id, lk, h)}` +
      `<figcaption>Do not: crowd it; keep the clear space` +
      `</figcaption></figure>`,
  ].join("");
}

function crowded(id: Identity, lk: Lockup, h: number): string {
  const c = lk.content;
  return lockupSvg(id, lk, "colour").replace(/viewBox="[^"]*"/,
    `viewBox="${c.x0} ${c.y0} ${c.x1 - c.x0} ${c.y1 - c.y0}"`).replace(
    / width="[^"]*" height="[^"]*"/, ` height="${h}" style="border:1px ` +
    `solid #c00"`);
}

function clearDiagram(id: Identity, lk: Lockup): string {
  const x = lk.x, c = lk.clear, w = lk.width, h = lk.height;
  const a = lk.content;
  const s = `<svg viewBox="0 0 ${w} ${h}" height="90" role="img">` +
    `<title>Clear space</title>` +
    `<rect x="${a.x0 - c}" y="${a.y0 - c}" width="${a.x1 - a.x0 + 2 * c}" ` +
    `height="${a.y1 - a.y0 + 2 * c}" fill="none" stroke="#888" ` +
    `stroke-dasharray="4 3"/>` +
    lk.items.map((i) => `<path fill="${hexOf(id, i.colour)}" ` +
      `d="${toD(i.cmds)}"/>`).join("") +
    `<rect x="${a.x0 - x}" y="${a.y0 - x}" width="${x}" height="${x}" ` +
    `fill="#888" opacity="0.5"/></svg>`;
  return `<figure>${s}<figcaption>Clear space ${id.clearSpace.multiple}x ` +
    `on every side; x = ${id.clearSpace.unit * 100}% of the mark's ` +
    `height</figcaption></figure>`;
}

function swatches(id: Identity): string {
  const paper = hexOf(id, id.paper);
  return id.palette.map((c) => {
    const hex = normHex(c.hex), rgb = hexToRgb(hex).join(", ");
    const cmyk = (c.cmyk ?? naiveCmyk(hex)).join(" / ");
    const ink = contrast(hex, paper) > 2 ? paper : "#000";
    return `<div class="sw" style="background:${hex};color:${ink}">` +
      `<b>${c.name}</b><br>${hex}<br>RGB ${rgb}<br>CMYK ${cmyk}</div>`;
  }).join("");
}

function typeBlock(id: Identity): string {
  const rows = (k: "latin" | "arabic") => {
    const t = id.type?.[k];
    if (!t) return "";
    const f = fontRecord(t.heading), b = fontRecord(t.body);
    return `<p><b>${k === "latin" ? "Latin" : "Arabic"}:</b> ` +
      `${f.family} ${f.style} (headings), ${b.family} ${b.style} (body); ` +
      `licence ${f.licence.name}.</p>`;
  };
  return id.type ? rows("latin") + rows("arabic") :
    `<p>${NO_TYPE[0]!.toUpperCase() + NO_TYPE.slice(1)}.</p>`;
}

export function guideHtml(id: Identity, lockups: Lockup[]): string {
  const by = (n: string) => lockups.find((l) => l.name === n);
  const main = by("horizontal") ?? lockups[0]!;
  const pairs = id.contrast.map((p) => `${p.text} on ${p.background}: ` +
    ratioText(contrast(hexOf(id, p.text), hexOf(id, p.background)))).join("; ");
  const m = id.minSize;
  const lk = lockups.map((l) => tile(id, l, "colour")).join("");
  const rev = tile(id, main, "reversed"), one = tile(id, main, "one-colour");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">` +
    `<title>${id.name}: brand guide</title><style>${CSS}</style></head>` +
    `<body><h1>${id.name}: brand guide</h1><h2>Lockups</h2>` +
    `<div class="row">${lk}${rev}${one}</div>` +
    `<h2>Clear space and smallest sizes</h2><div class="row">` +
    `${clearDiagram(id, main)}</div><p>Smallest sizes: ${m.printMm} mm ` +
    `wide in print, ${m.screenPx} px wide on screen for a full lockup, ` +
    `${m.iconPx} px for the mark alone.</p><h2>Colour</h2>` +
    `<div class="row">${swatches(id)}</div><p>Contrast, WCAG AA: ` +
    `${pairs}. CMYK values are a starting point for a printer's proof, ` +
    `not exact.</p><h2>Type</h2>${typeBlock(id)}<h2>Misuse</h2>` +
    `<div class="row">${misuse(id, main)}</div>` +
    `<p class="small">Trade mark registrability is for the client to ` +
    `check with a professional.</p></body></html>\n`;
}

const CSS = "body{font:14px/1.4 sans-serif;margin:24px;max-width:960px}" +
  "h1{font-size:22px}h2{font-size:15px;margin:18px 0 6px}" +
  ".row{display:flex;flex-wrap:wrap;gap:10px}figure{margin:0;padding:8px;" +
  "border:1px solid #ccc}figcaption{font-size:11px;color:#555;margin-top:" +
  "4px}.no{border-color:#c00}.sw{padding:10px;width:150px;font-size:12px}" +
  ".small{font-size:11px;color:#555}svg{display:block}";
