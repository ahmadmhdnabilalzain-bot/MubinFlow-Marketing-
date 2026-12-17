// Guide pages one to seven: cover, idea, logo, clear space, family,
// colour and accessible pairs.
import { contrast, hexToRgb, naiveCmyk, normHex, ratioText } from "./colour";
import { deviceSvg } from "./device";
import { toD } from "./geometry";
import { type Ctx, at, captioned, esc, groundOf, lk, lockupOf, nameOf, page,
  panel } from "./guide-parts";
import { shapeToCmds } from "./shapes";
import { hexOf } from "./svg";

const role = (c: Ctx, r: string) => c.id.palette.find((p) => p.role === r);

export function cover(c: Ctx): string {
  const { id } = c, prim = (role(c, "primary") ?? id.palette[0]!).hex;
  const wide = c.lockups.find((l) => l.name === "bilingual") ??
    lockupOf(c, "horizontal");
  return `<section class="page dark" id="p1" aria-label="Cover">` +
    deviceSvg(id, "orbit", 100, 70.7, normHex(prim), 0.2)
      .replace("<svg ", `<svg class="dev" `) +
    `<div ${at(5, 5)}>${lk(c, wide, "reversed", 4.6)}</div>` +
    `<div ${at(5, 29)}><p class="kick">Brand guidelines</p>` +
    `<h1 style="margin-top:1.6cqw">${esc(nameOf(c))}</h1></div>` +
    `<p class="lead" ${at(5, 52, 38)}>${esc(id.story?.line ??
      "The mark, the colour, the type and the rules for using them.")}</p>` +
    `<div class="foot"><span>Edition 1</span><span dir="ltr">01 / ` +
    `${String(c.total).padStart(2, "0")}</span></div></section>`;
}

function construction(c: Ctx): string {
  const { id } = c, g = id.mark.grid, u = id.clearSpace.unit * g;
  const grid = Array.from({ length: 11 }, (_x, i) => i * g / 10).map((v) =>
    `<path d="M${v} 0V${g}M0 ${v}H${g}" stroke="${hexOf(id, id.ink)}" ` +
    `stroke-opacity=".13" stroke-width="${g / 400}" fill="none"/>`).join("");
  const shapes = id.mark.shapes.map((s) => `<path fill="${hexOf(id, s.fill)}"` +
    ` d="${toD(shapeToCmds(s))}"/>`).join("");
  const acc = hexOf(id, (role(c, "accent") ?? id.palette[0]!).id);
  return `<svg viewBox="${-u} ${-u} ${g + 2 * u} ${g + 2 * u}" ` +
    `style="width:100%;height:100%" role="img"><title>Mark on its grid` +
    `</title><rect x="${-u}" y="${-u}" width="${g + 2 * u}" ` +
    `height="${g + 2 * u}" fill="none" stroke="${acc}" ` +
    `stroke-dasharray="${g / 50} ${g / 50}" stroke-width="${g / 300}"/>` +
    `${grid}${shapes}<path d="M${g / 2} ${-u}V${g + u}M${-u} ${g / 2}H` +
    `${g + u}" stroke="${acc}" stroke-width="${g / 300}" fill="none"/></svg>`;
}

export function idea(c: Ctx): string {
  const s = c.id.story, vals = s?.values ?? [];
  const chips = vals.map((v) => `<span class="pill" ` +
    `style="font-size:1.15cqw;padding:.3cqw 1.1cqw;` +
    `margin:0 .6cqw .6cqw 0">${esc(v)}</span>`).join("");
  return page(c, 2, "The idea", "", `<div ${at(5, 12, 44)}>` +
    `<p class="kick">01 The idea</p><h2 style="margin:1.4cqw 0 2cqw">` +
    `${esc(s?.line ?? `${c.id.name}: one mark, one palette, one voice`)}` +
    `</h2><p class="body" style="font-size:1.55cqw">` +
    `${esc(s?.body ?? "The mark is built on a " +
      `${c.id.mark.grid}-unit grid, so it can be redrawn at any size ` +
      `without losing its proportions. Everything in these pages follows ` +
      `from it.`)}</p><div style="margin-top:2.4cqw">${chips}</div></div>` +
    `<div class="stage" ${at(54, 11, 41, 41, "background:#fff8")}>` +
    `<div style="width:84%;height:84%">${construction(c)}</div></div>` +
    `<p ${at(54, 53, 41)} class="body">The mark on its ` +
    `${c.id.mark.grid}-unit grid. The dashed frame is its clear space.</p>`);
}

export function logo(c: Ctx): string {
  const main = lockupOf(c, "horizontal");
  const tile = (x: number, bg: string, fg: "reversed" | "one-colour",
    cap: string) => captioned(c, at(x, 44, 28.4, 17), bg,
    lk(c, main, fg, 5), cap);
  return page(c, 3, "The logo", "", `<div ${at(5, 10)}><p class="kick">` +
    `02 The logo</p><h2 style="margin-top:1cqw">Our signature</h2></div>` +
    `<div class="stage" ${at(5, 20, 90, 21, `background:${panel(c)}`)}>` +
    `${lk(c, main, "colour", 9)}</div>` +
    tile(5, hexOf(c.id, c.id.ink), "reversed", "Reversed on ink") +
    tile(35.8, normHex((role(c, "primary") ?? c.id.palette[0]!).hex),
      "reversed", "Reversed on the main colour") +
    tile(66.6, panel(c), "one-colour", "One colour"));
}

export function space(c: Ctx): string {
  const main = lockupOf(c, "horizontal"), m = c.id.minSize, a = main.content;
  const x = main.x, k = 40 / main.width;     // cqw per lockup unit
  const acc = hexOf(c.id, (role(c, "accent") ?? c.id.palette[0]!).id);
  const box = `<div ${at(5, 22, 52, 30, `border:.14cqw dashed ${acc};` +
    "display:grid;place-items:center")}>${lk(c, main, "colour",
    (a.y1 - a.y0) * k * 1.1)}</div>`;
  const real = (label: string, v: string, w: number, svg: string) =>
    `<div style="display:flex;align-items:center;gap:2cqw;margin-bottom:` +
    `2cqw"><div style="min-width:18cqw;height:7cqw;display:flex;` +
    `align-items:center">${svg}</div><div><h3>${v}</h3><p style="opacity:.7` +
    `">${label}</p></div></div>`;
  const wMain = m.screenPx / 12.8, mark = lockupOf(c, "mark");
  return page(c, 4, "Clear space and size", "", `<div ${at(5, 10)}>` +
    `<p class="kick">03 Space and size</p><h2 style="margin-top:1cqw">` +
    `Room to breathe</h2></div>${box}<p class="body" ${at(5, 55, 52)}>` +
    `Keep ${c.id.clearSpace.multiple}x clear on every side. x is ` +
    `${c.id.clearSpace.unit * 100}% of the mark's height (${x / 1} units ` +
    `on this artboard).</p><div ${at(63, 22, 32)}>` +
    real("Full lockup, in print", `${m.printMm} mm wide`, 0,
      lk(c, main, "colour", 3)) +
    real("Full lockup on screen, true size at 1280 px",
      `${m.screenPx} px wide`, 0, lk(c, main, "colour",
        wMain * main.height / main.width)) +
    real("The mark alone, true size at 1280 px", `${m.iconPx} px`,
      0, lk(c, mark, "colour", m.iconPx / 12.8)) + `</div>`);
}

const USE: Record<string, string> = {
  mark: "Avatars, app icons, favicons", horizontal: "The default: " +
    "headers, documents, signs", stacked: "Square spaces, stamps, " +
    "packaging", arabic: "Arabic documents, set right to left",
  bilingual: "Bilingual signage and covers" };

export function family(c: Ctx): string {
  const tiles = c.lockups.map((l, i) => {
    const dark = i % 3 === 1, x = 5 + (i % 3) * 30.6, y = 21 + (i / 3 | 0) * 22;
    const bg = dark ? hexOf(c.id, c.id.ink) : panel(c);
    return captioned(c, at(x, y, 28.4, 19.5), bg,
      lk(c, l, dark ? "reversed" : "colour", 6.5),
      `${l.name}: ${USE[l.name] ?? ""}`);
  }).join("");
  const note = `<p class="body" ${at(66.2, 47, 28.4)} ` +
    `style="font-size:1.25cqw">Use the horizontal lockup unless the space ` +
    `is square, or the line must read right to left.</p>`;
  return page(c, 5, "Logo family", "", `<div ${at(5, 10)}><p class="kick">` +
    `04 The family</p><h2 style="margin-top:1cqw">One mark, five ways` +
    `</h2></div>${tiles}${c.lockups.length === 5 ? note : ""}`);
}

export function colour(c: Ctx): string {
  const W: Record<string, number> = { primary: 4, secondary: 2, accent: 1.4,
    neutral: 2.6 };
  const tot = c.id.palette.reduce((s, p) => s + W[p.role]!, 0);
  let x = 5;
  const bar = c.id.palette.map((p) => {
    const w = 90 * W[p.role]! / tot, hex = normHex(p.hex);
    const out = `<div ${at(x, 19, w, 13, `background:${hex};border:.08cqw ` +
      "solid #0002")}></div>`;
    x += w; return out;
  }).join("");
  const paper = hexOf(c.id, c.id.paper);
  const n = c.id.palette.length, cw = (90 - (n - 1) * 1.2) / n;
  const cards = c.id.palette.map((p, i) => {
    const hex = normHex(p.hex), rgb = hexToRgb(hex).join(" ");
    const ink = contrast(hex, paper) > 2.2 ? paper : "#000";
    return `<div class="sw" ${at(5 + i * (cw + 1.2), 35, cw, 21,
      `background:${hex};color:${ink}`)}><b>${esc(p.name)}</b>` +
      `<span>${hex}</span><span>RGB ${rgb}</span><span>CMYK ` +
      `${(p.cmyk ?? naiveCmyk(hex)).join(" ")}</span>` +
      `${p.spot ? `<span>${esc(p.spot)}</span>` : ""}</div>`;
  }).join("");
  return page(c, 6, "Colour", "", `<div ${at(5, 8.5)}><p class="kick">` +
    `05 Colour</p><h2 style="margin-top:1cqw">The palette</h2></div>` +
    `<p class="body" ${at(5, 58, 60)}>The bar shows the proportion each ` +
    `colour carries on a page. CMYK values are a starting point for a ` +
    `printer's proof, not exact.</p>${bar}${cards}`);
}

export function pairs(c: Ctx): string {
  const rows = c.id.contrast.slice(0, 5).map((p, i) => {
    const t = hexOf(c.id, p.text), b = hexOf(c.id, p.background);
    const r = contrast(t, b);
    const need = p.use === "text" ? 4.5 : 3, ok = r >= need;
    return `<div ${at(5, 21 + i * 8.2, 90, 6.8, "display:flex;gap:2cqw;" +
      "align-items:center;border-bottom:.08cqw solid #0002")}>` +
      `<div class="tile" style="width:10cqw;height:6cqw;background:${b};` +
      `color:${t};font:700 2.6cqw var(--h)">Aa</div>` +
      `<div style="flex:1"><h3>${esc(p.text)} on ${esc(p.background)}</h3>` +
      `<p style="opacity:.7">${p.use}; needs ${need}:1</p></div>` +
      `<h3>${ratioText(r)}</h3><span class="pill ${ok ? "ok" : "bad"}">` +
      `${ok ? "AA pass" : "below AA"}</span></div>`;
  }).join("");
  const rule = `<p class="body" ${at(5, 58, 60)}>AA needs 4.5:1 for text ` +
    `and 3:1 for large text and graphics.</p>`;
  return page(c, 7, "Colour pairs", "", `<div ${at(5, 8.5)}><p class="kick">` +
    `06 Colour in use</p><h2 style="margin-top:1cqw">Pairs that read` +
    `</h2></div>${rows}${rule}`);
}
