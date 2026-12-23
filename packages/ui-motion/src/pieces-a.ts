// Loaders, the AI thinking state and the assistant pill. All motion is
// transform and opacity; the written style is the end state.
import { clientLine } from "../../../org/client-arabic/lines";
import { esc } from "./base";
import type { Lang, PieceId, PieceOptions } from "./types";

export interface Raw { html: (o: Required<Pick<PieceOptions, "lang">> &
  PieceOptions, lang: Lang) => string; css: string; animates: string[]; }

const W: Record<string, Record<Lang, string>> = {
  loading: clientLine("motion.loading"),
  thinking: clientLine("motion.thinking"),
  ask: clientLine("motion.askTheAssistant"),
};
export const word = (k: string, lang: Lang, own?: string): string =>
  esc(own ?? W[k]?.[lang] ?? k);

const BOB = "\n@keyframes mfu-bob{0%,80%,100%{transform:scale(.5);"
  + "opacity:.35}40%{transform:scale(1);opacity:1}}";
const dots = `
.mfu-dots i{width:.6em;height:.6em;border-radius:50%;
background:var(--mfu-accent);animation:mfu-bob 1.2s ease-in-out infinite both}
.mfu-dots i:nth-child(2){animation-delay:.15s}
.mfu-dots i:nth-child(3){animation-delay:.3s}
`+ BOB;
const bar = `
.mfu-bar b{position:relative;display:block;width:9em;height:.32em;
border-radius:1em;background:var(--mfu-soft);overflow:hidden}
.mfu-bar b::after{content:"";position:absolute;inset:0;width:40%;
border-radius:inherit;background:var(--mfu-accent);
animation:mfu-slide 1.4s ease-in-out infinite}
@keyframes mfu-slide{from{transform:translateX(calc(-100% * var(--mfu-dir)))}
to{transform:translateX(calc(250% * var(--mfu-dir)))}}`;
const ring = `
.mfu-ring b{width:1.6em;height:1.6em;border-radius:50%;
border:.2em solid var(--mfu-soft);border-top-color:var(--mfu-accent);
animation:mfu-spin .9s linear infinite}
[dir=rtl] .mfu-ring b{animation-direction:reverse}
@keyframes mfu-spin{to{transform:rotate(360deg)}}`;
const think = `
.mfu-think{padding:.55em 1em;border-radius:1.2em;background:var(--mfu-soft)}
.mfu-think span{position:relative;display:inline-block;overflow:hidden}
.mfu-think span::after{content:"";position:absolute;inset:0;
background:linear-gradient(90deg,transparent,#fff9,transparent);
animation:mfu-shine 1.8s ease-in-out infinite}
@keyframes mfu-shine{from{transform:translateX(calc(-100% * var(--mfu-dir)))}
to{transform:translateX(calc(100% * var(--mfu-dir)))}}
.mfu-think i{width:.45em;height:.45em;border-radius:50%;
background:var(--mfu-accent);animation:mfu-bob 1.2s ease-in-out infinite both}
.mfu-think i:nth-of-type(2){animation-delay:.15s}
.mfu-think i:nth-of-type(3){animation-delay:.3s}`;
const pill = `
.mfu-pill{padding:.45em 1.1em .45em .6em;border-radius:2em;
background:var(--mfu-ink);color:#fff;padding-inline:.6em 1.1em;border:0;
cursor:pointer}
.mfu-pill u{position:relative;width:1.5em;height:1.5em;border-radius:50%;
background:var(--mfu-accent);text-decoration:none}
.mfu-pill u::after{content:"";position:absolute;inset:0;border-radius:50%;
background:var(--mfu-accent);opacity:0;animation:mfu-ping 2s ease-out infinite}
@keyframes mfu-ping{from{transform:scale(1);opacity:.6}
to{transform:scale(2.2);opacity:0}}`;

export const A: Partial<Record<PieceId, Raw>> = {
  "loader-dots": { css: dots, animates: ["transform", "opacity"],
    html: (o, l) => `<div class="mfu mfu-dots" role="status" aria-label="`
      + `${word("loading", l, o.label)}"><i></i><i></i><i></i></div>` },
  "loader-bar": { css: bar, animates: ["transform"],
    html: (o, l) => `<div class="mfu mfu-bar" role="status" aria-label="`
      + `${word("loading", l, o.label)}"><b></b></div>` },
  "loader-ring": { css: ring, animates: ["transform"],
    html: (o, l) => `<div class="mfu mfu-ring" role="status" aria-label="`
      + `${word("loading", l, o.label)}"><b></b></div>` },
  thinking: { css: think + BOB,
    animates: ["transform", "opacity"],
    html: (o, l) => `<div class="mfu mfu-think" role="status"><i></i><i></i>`
      + `<i></i><span>${word("thinking", l, o.label)}…</span></div>` },
  "assistant-pill": { css: pill, animates: ["transform", "opacity"],
    html: (o, l) => `<button class="mfu mfu-pill" type="button">`
      + `<u></u><span>${word("ask", l, o.label)}</span></button>` },
};
