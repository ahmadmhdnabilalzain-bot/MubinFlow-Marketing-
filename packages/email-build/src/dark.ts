// Dark mode and phone rules, written as one <style> block. Mail apps
// that honour `prefers-color-scheme` (Apple Mail, iOS, Outlook apps)
// use the dark set; Gmail and others apply their own inversion, which
// the explicit light colours and light logo chip survive. Inline
// colours of the plain blocks are matched by attribute, the premium
// blocks by `dm-*` class. Later rules win, so classes come last.
import type { Tokens } from "./tokens";

const imp = (p: string, v: string): string => `${p}:${v} !important`;
const rule = (sel: string, ...decl: string[]): string =>
  `${sel}{${decl.join(";")}}`;
const attr = (prop: string, hex: string): string =>
  `[style*="${prop}:${hex}" i]`;

export function darkCss(t: Tokens): string {
  const d = t.dark;
  const bg = (v: string) => imp("background-color", v);
  const fg = (v: string) => imp("color", v);
  const rules = [
    rule(attr("min-height", "100%"), bg(d.backdrop)),
    rule(attr("max-width", "600px"), bg(d.canvas)),
    rule(attr("color", t.primary), fg(d.head)),
    rule(attr("color", t.ink), fg(d.ink)),
    rule(`a${attr("background-color", t.primary)},` +
      `a${attr("background-color", t.accent)}`, bg(d.button),
    fg(d.onButton)),
    rule(".dm-canvas", bg(d.canvas)),
    rule(".dm-panel", bg(d.panel)),
    rule(".dm-panel2", bg(d.panel)),
    rule(".dm-head", fg(d.head)),
    rule(".dm-ink", fg(d.ink)),
    rule(".dm-muted", fg(d.muted)),
    rule(".dm-accent", fg(d.accent)),
    rule(".dm-accentt", fg(d.accent)),
    rule(".dm-btn", bg(d.button), fg(d.onButton)),
    rule(".dm-rule", imp("border-color", d.rule)),
    rule(".dm-chip", bg(t.paper), imp("padding", "6px 10px"),
      imp("border-radius", "8px")),
    rule(".dm-hide", imp("display", "none")),
    rule("img.dm-show", imp("display", "block")),
  ];
  const phone = [
    rule(".px", imp("padding-inline-start", "20px"),
      imp("padding-inline-end", "20px")),
    rule(".stack img", imp("max-width", "none")),
    rule(".h1", imp("font-size", "30px")),
    rule(".stack", imp("display", "block"), imp("width", "100%"),
      imp("padding", "8px 0")),
  ];
  return `:root{color-scheme:light dark;supported-color-schemes:light dark}` +
    `@media (prefers-color-scheme:dark){${rules.join("")}}` +
    `@media (max-width:520px){${phone.join("")}}`;
}
