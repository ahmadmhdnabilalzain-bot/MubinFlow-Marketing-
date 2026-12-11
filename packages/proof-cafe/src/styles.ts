// Critical CSS, inlined in every page. Logical properties only, so
// the one sheet serves left-to-right and right-to-left. Colours come
// from palette.ts.
import { C } from "./palette";

const FONT = (fam: string, file: string, range: string): string =>
  `@font-face{font-family:"${fam}";src:url("%R%fonts/${file}.woff2") ` +
  `format("woff2");font-weight:100 900;font-display:swap;` +
  `unicode-range:${range}}`;
const LATIN = "U+0000-00FF,U+0131,U+0152-0153,U+2000-206F,U+20AC,U+2212";
const ARAB = "U+0600-06FF,U+0750-077F,U+08A0-08FF,U+FB50-FDFF,U+FE70-FEFF";

export const FONTS = [
  FONT("Fraunces", "fraunces-latin-wght-normal", LATIN),
  FONT("Inter", "inter-latin-wght-normal", LATIN),
  FONT("Noto Kufi Arabic", "noto-kufi-arabic-arabic-wght-normal", ARAB),
  FONT("Noto Sans Arabic", "noto-sans-arabic-arabic-wght-normal", ARAB),
  // Digits and Latin letters in the Arabic pages use the Arabic faces'
  // own Latin, so numbers match the script around them.
  FONT("Kufi Latin", "noto-kufi-arabic-latin-wght-normal", LATIN),
  FONT("Sans Latin", "noto-sans-arabic-latin-wght-normal", LATIN),
].join("");

export const BASE = `
:root{--bg:${C.espresso};--roast:${C.roast};--cream:${C.cream};
--paper:${C.paper};--ember:${C.ember};--ember-deep:${C.emberDeep};
--ghaf:${C.ghaf};--ghaf-deep:${C.ghafDeep};--ink:${C.ink};
--mute:${C.mute};--mute-ink:${C.muteInk};--gut:clamp(1rem,4vw,3rem);
--display:"Fraunces","Noto Kufi Arabic",Georgia,serif;
--body:"Inter","Noto Sans Arabic",system-ui,sans-serif;
--step-0:clamp(1rem,.95rem + .25vw,1.125rem);
--step-1:clamp(1.25rem,1.1rem + .6vw,1.6rem);
--step-2:clamp(1.6rem,1.3rem + 1.4vw,2.4rem);
--step-3:clamp(2rem,1.4rem + 2.4vw,3.4rem);
--step-4:clamp(2.4rem,1.5rem + 4.2vw,5rem)}
*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;scroll-behavior:auto}
body{margin:0;background:var(--cream);color:var(--ink);
font:400 var(--step-0)/1.6 var(--body);min-block-size:100vh;
overflow-x:clip}
html[lang=ar]{--display:"Kufi Latin","Noto Kufi Arabic",serif;
--body:"Sans Latin","Noto Sans Arabic",system-ui,sans-serif}
html[lang=ar] body{line-height:1.85}
h1,h2,h3{font-family:var(--display);font-weight:640;line-height:1.08;
margin:0;text-wrap:balance;letter-spacing:-.01em}
html[lang=ar] h1,html[lang=ar] h2,html[lang=ar] h3{letter-spacing:0;
line-height:1.3}
p{margin:0;max-inline-size:60ch;text-wrap:pretty}
a{color:inherit}
:focus-visible{outline:3px solid var(--ember);outline-offset:3px}
.skip{position:absolute;inset-inline-start:1rem;inset-block-start:-4rem;
background:var(--cream);color:var(--ink);padding:.6rem 1rem;z-index:9}
.skip:focus{inset-block-start:1rem}
.wrap{max-inline-size:76rem;margin-inline:auto;padding-inline:var(--gut)}
.dark{background:var(--bg);color:var(--cream)}
.dark .mute{color:var(--mute)}
.eyebrow{font:600 .8125rem/1 var(--body);text-transform:uppercase;
letter-spacing:.14em;color:var(--ember)}
html[lang=ar] .eyebrow{letter-spacing:0;font-size:.95rem}
.btn{display:inline-flex;align-items:center;gap:.6rem;
min-block-size:3rem;padding:.8rem 1.5rem;border-radius:999px;
font:600 1rem/1 var(--body);text-decoration:none;border:2px solid
transparent;transition:transform .2s,background .2s,box-shadow .2s}
.btn-primary{background:var(--ember);color:var(--ink)}
.btn-ghost{border-color:currentColor;background:transparent}
.btn-primary:hover{transform:translateY(-2px);
box-shadow:0 10px 24px -8px rgba(240,106,44,.7)}
.btn svg{inline-size:1.1em;block-size:1.1em}
[dir=rtl] .btn svg{transform:scaleX(-1)}
@media (prefers-reduced-motion:reduce){*{transition:none!important;
animation:none!important}}
${"html.js-reveal [data-reveal]:not([data-revealed]){opacity:0}"}
`;
