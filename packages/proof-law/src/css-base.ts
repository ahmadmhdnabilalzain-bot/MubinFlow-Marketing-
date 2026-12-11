// Tokens, fonts, reset and the type system, all from scale.ts.
import { ARABIC_SCALE, BASE, HEADING_LEADING, LEADING, RATIO, STEPS,
  makeGrid, stepRem } from "./scale";
import { COLOUR as C } from "./tokens";

const grid = makeGrid();
const px = (n: number): string => `${n / 16}rem`;

function stepVars(): string {
  return STEPS.map((s) =>
    `--s${s < 0 ? "m" + -s : s}:calc(${stepRem(s)}rem * var(--k));`)
    .join("");
}

const FONT_FILES = {
  latin: "fonts/newsreader-latin-wght-normal.woff2",
  arabic: "fonts/naskh-arabic-wght-normal.woff2",
};
export { FONT_FILES };

// Latin range of the subset files; Arabic range for Naskh.
const LATIN = "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA," +
  "U+02DC,U+2000-206F,U+20AC,U+2122,U+2212";
const ARABIC = "U+0600-06FF,U+0750-077F,U+0870-088E,U+0890-0891," +
  "U+0897-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41," +
  "U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC";

export function fontCss(root: string): string {
  const f = (family: string, file: string, range: string, style = "normal",
    w = "200 800"): string =>
    `@font-face{font-family:"${family}";font-style:${style};` +
    `font-weight:${w};font-display:swap;` +
    `src:url(${root}${file}) format("woff2");unicode-range:${range}}`;
  const fb = (family: string, local: string, over: string): string =>
    `@font-face{font-family:"${family}";src:local("${local}");${over}}`;
  return [
    f("Newsreader", FONT_FILES.latin, LATIN),
    f("Naskh", FONT_FILES.arabic, ARABIC, "normal", "400 700"),
    fb("Newsreader Fallback", "Georgia",
      "size-adjust:96%;ascent-override:94%;descent-override:26%;" +
      "line-gap-override:0%"),
    fb("Naskh Fallback", "Tahoma",
      "size-adjust:104%;ascent-override:100%;descent-override:42%;" +
      "line-gap-override:0%"),
  ].join("\n");
}

export function tokenCss(): string {
  const w = "--w-light:300;--w-body:400;--w-strong:600;--w-head:500;";
  return `:root{--base:${px(BASE)};--ratio:${RATIO};--k:1;${stepVars()}` +
    `--gutter:${px(grid.gutter)};--margin:${px(grid.margin)};` +
    `--max:${px(grid.margin * 2 + 1200)};` +
    `--paper:${C.paper};--paper-deep:${C.paperDeep};--ink:${C.ink};` +
    `--ink-soft:${C.inkSoft};--rule:${C.rule};--tide:${C.tide};` +
    `--tide-dark:${C.tideDark};--brass:${C.brass};--night:${C.night};` +
    `--night-text:${C.nightText};--night-soft:${C.nightSoft};` +
    `--night-brass:${C.nightBrass};--error:${C.error};` +
    `--field:${C.field};${w}` +
    `--lead:${LEADING.en};--head-lead:${HEADING_LEADING.en};` +
    `--face:"Newsreader","Newsreader Fallback",Georgia,serif;}\n` +
    `html[lang=ar]{--k:${ARABIC_SCALE};--lead:${LEADING.ar};` +
    `--head-lead:${HEADING_LEADING.ar};--w-head:600;--w-light:400;` +
    `--face:"Newsreader","Naskh","Naskh Fallback","Newsreader Fallback",` +
    `serif;}`;
}

export const RESET = `*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;text-size-adjust:100%;
scroll-padding-block-start:5rem}
body{margin:0;background:var(--paper);color:var(--ink);
font:var(--w-body) var(--s0)/var(--lead) var(--face);
font-kerning:normal;text-rendering:optimizeLegibility;
overflow-wrap:break-word}
img,svg{display:block;max-inline-size:100%}
h1,h2,h3,p,ul,ol,figure,blockquote,dl,dd{margin:0}
ul,ol{padding:0;list-style:none}
a{color:var(--tide);text-decoration:underline;
text-decoration-thickness:1px;text-underline-offset:.2em}
a:hover{text-decoration-thickness:2px}
:focus-visible{outline:2px solid var(--tide);outline-offset:3px}
bdi,.ltr{unicode-bidi:isolate}
.sr{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;
clip-path:inset(50%);white-space:nowrap}
.skip{position:absolute;inset-block-start:-4rem;inset-inline-start:1rem;
background:var(--ink);color:var(--paper);padding:.6rem 1rem;z-index:20}
.skip:focus{inset-block-start:1rem}`;

export const TYPE = `h1,h2,h3{font-weight:var(--w-head);
line-height:var(--head-lead);text-wrap:balance;letter-spacing:-.01em}
html[lang=ar] h1,html[lang=ar] h2,html[lang=ar] h3{letter-spacing:0}
.h1{font-size:clamp(var(--s4),calc(var(--s3) + 3.2vw),var(--s6))}
.h2{font-size:clamp(var(--s2),calc(var(--s2) + 1.2vw),var(--s4))}
.h3{font-size:var(--s2)}
.lede{font-size:var(--s1);line-height:calc(var(--lead) - .1);
font-weight:var(--w-light);max-inline-size:34em;text-wrap:pretty}
.eyebrow{font-size:var(--sm1);font-weight:var(--w-strong);
letter-spacing:.14em;text-transform:uppercase;color:var(--brass)}
html[lang=ar] .eyebrow{letter-spacing:0;text-transform:none;
font-size:var(--s0)}
.small{font-size:var(--sm1);color:var(--ink-soft)}
.num{font-variant-numeric:lining-nums tabular-nums}
p{text-wrap:pretty}`;
