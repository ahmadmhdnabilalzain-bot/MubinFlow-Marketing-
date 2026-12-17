// What every premium template shares: the picture plate with its
// scrim and slow push-in, the brand device (rings taken from the
// mark's circle), the animated mark and the masked word reveal.
import { anim, fadeOut, type Anim } from "../runtime";
import { esc, type BrandTokens } from "../tokens";
import type { Common } from "./util";

export type Part = { html: string; css: string; anims: Anim[] };

const SCENE_CSS = `
.bg{position:absolute;inset:-4%;background-size:cover;
background-position:center;transform-origin:50% 55%}
.scrim{position:absolute;inset:0;background:
linear-gradient(to top,var(--ground) 0%,
color-mix(in srgb,var(--ground) 80%,transparent) 30%,
color-mix(in srgb,var(--ground) 8%,transparent) 100%)}
.dev{position:absolute;width:calc(var(--u)*92);height:calc(var(--u)*92);
inset-inline-end:calc(var(--u)*-26);top:calc(var(--u)*-18);opacity:.09}
.dev svg{display:block;width:100%;height:100%}
.ring{position:absolute;border-radius:50%;border:solid var(--accent)}
.r1{width:calc(var(--u)*70);height:calc(var(--u)*70);
border-width:calc(var(--u)*1.3);inset-inline-end:calc(var(--u)*-30);
top:calc(var(--u)*-26);opacity:.9}
.r2{width:calc(var(--u)*100);height:calc(var(--u)*100);
border-width:calc(var(--u)*.3);inset-inline-end:calc(var(--u)*-45);
top:calc(var(--u)*-41);opacity:.35}
.mk svg{display:block;width:100%;height:100%;
transform-box:fill-box;overflow:visible}
.mk svg>*{transform-box:fill-box;transform-origin:center}`;

/** The brand mark as inline SVG, without its <title>, or a plain
 * ring-and-dot made from the brand colours when none is given. */
export function markSvg(t: BrandTokens): string {
  if (t.logoSvg) {
    return t.logoSvg.replace(/<title>.*?<\/title>/s, "")
      .replace(/ xmlns="[^"]*"/, "");
  }
  const a = t.colours.accent;
  const i = t.colours.ink;
  return `<svg viewBox="0 0 100 100">` +
    `<circle cx="50" cy="50" r="40" fill="none" stroke="${i}" ` +
    `stroke-width="12"/><circle cx="50" cy="50" r="15" fill="${a}"/></svg>`;
}

/** The mark's own shapes enter one after another with a spring. */
export function markAnims(sel: string, at: number, shapes = 4): Anim[] {
  const out: Anim[] = [];
  for (let n = 1; n <= shapes; n++) {
    const s = `${sel} svg>:nth-child(${n})`;
    const d = at + (n - 1) * 0.16;
    out.push(anim(s, d, 0.5, { opacity: 0 }, { opacity: 1 }, "out"));
    out.push(anim(s, d, 1.0, { scale: 0.2, rotate: n % 2 ? -140 : 90 },
      { scale: 1, rotate: 0 }, "spring"));
  }
  return out;
}

/** Picture plate, scrim and device. The plate pushes in all clip. */
export function plate(t: BrandTokens, i: Common, duration: number): Part {
  const img = i.image
    ? `<div class="bg" id="bg" style="background-image:url('assets/` +
      `${esc(i.image.split("/").pop()!)}')"></div><div class="scrim">` +
      `</div>` : "";
  const anims: Anim[] = [
    anim("#r1", 0, 1.4, { scale: 0.7, opacity: 0 }, { scale: 1, opacity: 1 },
      "expo"),
    anim("#r2", 0.15, 1.8, { scale: 0.6, opacity: 0 },
      { scale: 1, opacity: 1 }, "expo"),
  ];
  anims.push(fadeOut(".ring,.dev,.bg,.scrim", duration, 0.4));
  if (i.image) anims.push(anim("#bg", 0, duration, { scale: 1 },
    { scale: 1.12, x: -18 }, "smooth"));
  anims.push(anim("#dev", 0, duration, { rotate: -12, opacity: 0.09 },
    { rotate: 14, opacity: 0.09 }, "smooth"));
  return { html: `${img}<div class="dev" id="dev">${markSvg(t)}</div>` +
    `<div class="ring r1" id="r1"></div>` +
    `<div class="ring r2" id="r2"></div>`, css: SCENE_CSS, anims };
}

/** Words, each inside a clip so it rises out of a line. Split by
 * word so Arabic keeps its joined letters. */
export function maskedWords(ws: string[], hot: Set<number>, start: number,
  gap: number): { html: string; anims: Anim[] } {
  const html = ws.map((w, n) =>
    `<span class="mask"><span class="w${hot.has(n) ? " hot" : ""}" ` +
    `id="w${n}">${esc(w)}</span></span>`).join(" ");
  const anims = ws.flatMap((_, n): Anim[] => [
    anim(`#w${n}`, start + n * gap, 1.0, { y: 150, blur: 14 },
      { y: 0, blur: 0 }, "expo"),
    anim(`#w${n}`, start + n * gap, 0.3, { opacity: 0 }, { opacity: 1 },
      "out"),
  ]);
  return { html, anims };
}
