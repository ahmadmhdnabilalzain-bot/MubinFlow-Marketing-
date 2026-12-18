// A mark and its placeholder name set together: beside, in two lines
// beside, under, before, or the name over the mark.
import { marketingRun, type Run } from "./type";
import { n } from "./kit";
import type { MarketingLogo } from "./types";

const PAD = 12;
export type Lockup = { w: number; h: number; cx: number; cy: number;
  mark: string; name: string };

const cased = (l: MarketingLogo, name: string): string =>
  l.type.caps ? name.toUpperCase() : name;

function paint(r: Run, ink: string, outline: boolean | undefined): string {
  return outline
    ? `<path d="${r.d}" fill="none" stroke="${ink}" stroke-width="${n(
      r.cap * 0.07)}" stroke-linejoin="round"/>`
    : `<path d="${r.d}" fill="${ink}"/>`;
}

/** Where everything sits, in the lockup's own units. */
export function marketingLockup(l: MarketingLogo, markSvg: string,
  nameIn: string, ink: string): Lockup {
  const [mw, mh] = l.size, t = l.type;
  const text = cased(l, nameIn);
  const cap = mh * (t.scale ?? 0.3), gap = cap * 0.5;
  const run = (s: string, x: number, y: number, c = cap) => marketingRun(
    t.font, s, x, y, c, t.track ?? 0, t.stretch ?? 1);
  const out = (r: Run) => `<g class="t">${paint(r, ink, t.outline)}</g>`;
  const place = (mark: string, mx: number, my: number) =>
    `<g transform="translate(${n(mx)} ${n(my)})">${mark}</g>`;
  const words = text.split(" ");
  if (t.layout === "stack" || t.layout === "under") {
    const w0 = run(text, 0, 0).width, W = Math.max(mw, w0) + PAD * 2;
    const vg = cap * 0.7;
    const nameY = t.layout === "stack" ? PAD + mh + vg + cap : PAD + cap;
    const markY = t.layout === "stack" ? PAD : PAD + cap + vg;
    const r = run(text, (W - w0) / 2, nameY);
    return { w: W, h: PAD * 2 + mh + vg + cap, cx: W / 2,
      cy: markY + mh / 2, mark: place(markSvg, (W - mw) / 2, markY),
      name: out(r) };
  }
  const split = t.layout === "split" && words.length > 1;
  const lines = split ? [words[0]!, words.slice(1).join(" ")] : [text];
  const lc = split ? cap * 0.86 : cap;
  const lineH = lc * 1.18;
  const widths = lines.map((s) => run(s, 0, 0, lc).width);
  const tw = Math.max(...widths);
  const cy = PAD + mh / 2;
  const top = cy - ((lines.length - 1) * lineH + lc) / 2;
  const mx = t.layout === "after" ? PAD + tw + gap : PAD;
  const tx = t.layout === "after" ? PAD : PAD + mw + gap;
  const name = lines.map((s, i) => out(run(s, tx, top + lc + i * lineH,
    lc))).join("");
  return { w: PAD * 2 + mw + gap + tw, h: PAD * 2 + mh, cx: mx + mw / 2, cy,
    mark: place(markSvg, mx, PAD), name };
}

/** The name alone, in the logo's face and layout-free. */
export function marketingNameOnly(l: MarketingLogo, nameIn: string,
  ink: string): Lockup {
  const t = l.type, text = cased(l, nameIn);
  const cap = l.size[1] * (t.scale ?? 0.3) * 1.6;
  const r = marketingRun(t.font, text, PAD, PAD + cap * 1.25, cap,
    t.track ?? 0, t.stretch ?? 1);
  return { w: r.width + PAD * 2, h: cap * 1.9 + PAD * 2, cx: 0, cy: 0,
    mark: "", name: `<g class="t">${paint(r, ink, t.outline)}</g>` };
}
