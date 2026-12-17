// Colour and CSS for the card page. Every colour comes from the signed
// identity: light and dark sets are derived from its palette and each
// text pair is pushed to at least 4.5:1 (cardPairs lists them, and the
// page check reads them back out of the written file).
import { contrast } from "@payroll/marketing-brand-kit";
import type { Tokens } from "./design";

const rgb = (h: string) => [1, 3, 5].map((i) =>
  parseInt(h.slice(i, i + 2), 16));
const hex = (c: number[]) => "#" + c.map((v) => Math.round(v)
  .toString(16).padStart(2, "0")).join("").toUpperCase();
/** t = 0 gives a, t = 1 gives b. */
export const mix = (a: string, b: string, t: number): string => {
  const x = rgb(a), y = rgb(b);
  return hex(x.map((v, i) => v + (y[i]! - v) * t));
};
/** Move fg toward `to` until it reads at `min` on bg. */
export function ensure(fg: string, bg: string, min: number,
  to: string): string {
  for (let k = 0; k <= 20; k++) {
    const c = mix(fg, to, k / 20);
    if (contrast(c, bg) >= min) return c;
  }
  return to;
}
/** White or near-black, whichever reads better on bg. */
export const onColour = (bg: string, dark = "#10151C"): string =>
  contrast("#FFFFFF", bg) >= contrast(dark, bg) ? "#FFFFFF" : dark;

export type Pal = Record<"bg" | "sf" | "tx" | "mu" | "br" | "bt" | "bx" |
  "ln" | "ch" | "c1" | "c2" | "ac", string>;

function lightPal(t: Tokens): Pal {
  const bg = t.paper, sf = mix(t.paper, "#FFFFFF", 0.7);
  const tx = ensure(t.ink, sf, 7, "#000000");
  const mu = ensure(mix(tx, bg, 0.4), bg, 4.5, tx);
  const br = ensure(t.primary, sf, 4.5, tx);
  const ch = mix(br, sf, 0.88);
  const bt = ensure(t.primary, bg, 4.5, tx);
  return { bg, sf, tx, mu: ensure(mu, sf, 4.5, tx), br: ensure(br, ch,
    4.5, tx), bt, bx: onColour(bt), ln: mix(tx, bg, 0.88), ch,
  c1: t.primary, c2: mix(t.primary, t.ink, 0.45), ac: t.accent };
}

/** Dark set: a fill that stands off the page at 3:1 and holds text. */
function buttonFill(primary: string, bg: string): string {
  for (let k = 0; k <= 20; k++) {
    const c = mix(primary, "#FFFFFF", k / 20);
    if (contrast(c, bg) >= 3 && contrast(onColour(c), c) >= 4.5) return c;
  }
  return "#FFFFFF";
}

function darkPal(t: Tokens): Pal {
  const bg = mix(t.ink, "#000000", 0.4), sf = mix(bg, "#FFFFFF", 0.07);
  const tx = ensure(t.paper, sf, 7, "#FFFFFF");
  const mu = ensure(mix(tx, bg, 0.35), sf, 4.5, "#FFFFFF");
  const br = ensure(t.primary, sf, 4.5, "#FFFFFF");
  const ch = mix(br, sf, 0.82);
  const bt = buttonFill(t.primary, bg);
  return { bg, sf, tx, mu, br: ensure(br, ch, 4.5, "#FFFFFF"), bt,
    bx: onColour(bt), ln: mix(tx, bg, 0.85), ch,
    c1: mix(t.primary, bg, 0.25), c2: mix(t.primary, "#000000", 0.55),
    ac: t.accent };
}

export const cardPals = (t: Tokens) => ({ light: lightPal(t),
  dark: darkPal(t) });

/** Text pairs [fg, bg, name] each at 4.5:1 or better. */
export const PAIRS: [keyof Pal, keyof Pal][] = [["tx", "bg"], ["tx", "sf"],
  ["mu", "bg"], ["mu", "sf"], ["br", "sf"], ["br", "ch"], ["bx", "bt"]];

const vars = (p: Pal) => (Object.keys(p) as (keyof Pal)[])
  .map((k) => `--${k}:${p[k]}`).join(";");

const BASE = [
  "*{box-sizing:border-box}",
  "body{margin:0;background:var(--bg);color:var(--tx);",
  "-webkit-text-size-adjust:100%;font-variant-numeric:tabular-nums}",
  "main{max-width:430px;margin:0 auto;min-height:100vh;min-height:100dvh;",
  "display:flex;flex-direction:column}",
  ".cover{height:176px;position:relative;overflow:hidden;",
  "background:linear-gradient(135deg,var(--c1),var(--c2));",
  "border-radius:0 0 32px 32px}",
  ".cover i{position:absolute;border-radius:50%}",
  ".cover i:first-child{width:250px;height:250px;",
  "border:2px solid var(--ac);opacity:.7;inset-inline-end:-80px;",
  "top:-100px;box-shadow:inset 0 0 0 26px #ffffff12,",
  "0 0 0 26px #ffffff0c}",
  ".cover i:last-child{width:120px;height:120px;background:var(--ac);",
  "opacity:.85;inset-inline-end:46px;bottom:-62px}",
  ".logo{position:absolute;inset-inline-start:16px;top:16px;",
  "background:#fff;border-radius:14px;padding:9px 14px;",
  "box-shadow:0 4px 16px #0003}",
  ".logo svg{display:block;width:auto;height:32px;max-width:190px}",
  ".who{text-align:center;margin-top:-58px;padding:0 20px;",
  "position:relative}",
  ".ph{width:116px;height:116px;border-radius:50%;object-fit:cover;",
  "border:5px solid var(--bg);display:block;margin:0 auto 12px;",
  "box-shadow:0 6px 20px #0003}",
  ".mono{display:flex;align-items:center;justify-content:center;",
  "font-size:40px;font-weight:700;color:var(--bx);",
  "background:linear-gradient(135deg,var(--bt),var(--c2));",
  "letter-spacing:.02em}[dir=rtl] .mono{letter-spacing:0}",
  "h1{margin:0;font-size:28px;line-height:1.25;color:var(--tx)}",
  ".role{margin:6px 0 0;font-size:16px;line-height:1.4;color:var(--mu)}",
  ".org{display:inline-block;margin-top:10px;padding:5px 14px;",
  "border-radius:99px;background:var(--ch);color:var(--br);",
  "font-size:14px;font-weight:700}",
  ".acts{display:grid;grid-template-columns:repeat(auto-fit,",
  "minmax(62px,1fr));gap:6px;margin:22px 14px 0}",
  ".acts a{display:flex;flex-direction:column;align-items:center;",
  "gap:7px;color:var(--tx);text-decoration:none;font-size:13px;",
  "font-weight:600;padding:4px 0;text-align:center;line-height:1.25;",
  "transition:transform .15s}",
  ".acts a span{width:54px;height:54px;border-radius:18px;",
  "background:var(--ch);color:var(--br);display:flex;",
  "align-items:center;justify-content:center}",
  ".acts svg,.ico svg{width:24px;height:24px}",
  ".acts a:active,.save:active{transform:scale(.96)}",
  ".card{margin:20px 16px 0;background:var(--sf);border-radius:22px;",
  "border:1px solid var(--ln);padding:4px 16px;",
  "box-shadow:0 8px 28px #0000000f}",
  "ul{list-style:none;margin:0;padding:0}",
  "li{display:flex;align-items:center;gap:14px;padding:13px 0;",
  "border-bottom:1px solid var(--ln)}li:last-child{border:0}",
  ".ico{flex:none;width:38px;height:38px;border-radius:12px;",
  "background:var(--ch);color:var(--br);display:flex;",
  "align-items:center;justify-content:center}",
  ".ico svg{width:20px;height:20px}",
  "li div{display:flex;flex-direction:column;gap:2px;min-width:0}",
  "li small{font-size:13px;color:var(--mu)}",
  "li b,li i,li a{font-size:16px;font-style:normal;font-weight:600;",
  "color:var(--tx);overflow-wrap:anywhere;text-decoration:none}",
  ".soc{display:flex;justify-content:center;gap:12px;margin:22px 16px 0}",
  ".soc a{width:46px;height:46px;border-radius:50%;display:flex;",
  "align-items:center;justify-content:center;color:var(--br);",
  "border:1.5px solid var(--ln);background:var(--sf)}",
  ".soc svg{width:21px;height:21px}",
  ".bar{position:sticky;bottom:0;margin-top:auto;display:flex;gap:10px;",
  "padding:30px 16px calc(14px + env(safe-area-inset-bottom));",
  "background:linear-gradient(#0000,var(--bg) 30%)}",
  ".save{flex:1;display:flex;align-items:center;justify-content:center;",
  "gap:10px;min-height:54px;border-radius:18px;background:var(--bt);",
  "color:var(--bx);font-size:17px;font-weight:700;text-decoration:none;",
  "box-shadow:0 8px 22px #0003;transition:transform .15s}",
  ".save svg{width:22px;height:22px}",
  ".share{position:relative}",
  ".share summary{list-style:none;cursor:pointer;width:54px;",
  "height:54px;border-radius:18px;background:var(--sf);color:var(--br);",
  "border:1.5px solid var(--ln);display:flex;align-items:center;",
  "justify-content:center;box-shadow:0 8px 22px #0002}",
  ".share summary::-webkit-details-marker{display:none}",
  ".share summary svg{width:23px;height:23px}",
  ".sheet{position:absolute;bottom:68px;inset-inline-end:0;width:232px;",
  "background:var(--sf);border:1px solid var(--ln);border-radius:22px;",
  "padding:16px;text-align:center;box-shadow:0 16px 44px #0004}",
  ".qr svg{display:block;width:100%;height:auto;border-radius:12px}",
  ".qr p{margin:10px 0 0;font-size:14px;color:var(--mu)}",
  "a:focus-visible,summary:focus-visible{outline:3px solid var(--br);",
  "outline-offset:3px}",
  "@keyframes rise{from{opacity:0;transform:translateY(12px)}}",
  "@keyframes pop{from{opacity:0;transform:translateY(8px) scale(.96)}}",
  ".who{animation:rise .5s .05s both}.acts{animation:rise .5s .15s both}",
  ".card{animation:rise .5s .25s both}.soc{animation:rise .5s .35s both}",
  ".share[open] .sheet{animation:pop .22s both}",
  "@media (prefers-reduced-motion:reduce){*{animation:none!important;",
  "transition:none!important}}",
].join("");

/** The whole sheet: base rules, light set, then the dark set. */
export const cardCss = (t: Tokens, font: string): string => {
  const p = cardPals(t);
  return `:root{${vars(p.light)};color-scheme:light dark}` +
    `@media (prefers-color-scheme:dark){:root{${vars(p.dark)}}}` +
    `body{font-family:${font}}${BASE}`;
};
