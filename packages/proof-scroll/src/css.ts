// Styles for the scroll story. Logical properties only, so one sheet
// serves left-to-right and right-to-left. Anything that scrolls is
// opt-in under .js, so the page reads fine without scripts, and the
// reduced-motion rules mirror what the runtime's still form does.
export const FONTS = `
@font-face{font-family:"Cormorant";font-weight:500;font-display:swap;
src:url(/fonts/cormorant-500.woff2) format("woff2")}
@font-face{font-family:"Cormorant";font-weight:400;font-display:swap;
src:url(/fonts/cormorant-400.woff2) format("woff2")}
@font-face{font-family:"Amiri";font-weight:400;font-display:swap;
src:url(/fonts/amiri-400.woff2) format("woff2")}
@font-face{font-family:"Amiri";font-weight:700;font-display:swap;
src:url(/fonts/amiri-700.woff2) format("woff2")}`;

const BASE = `
:root{--ink:#1b0f14;--paper:#f6e8da;--rose:#e9a6a0;--amber:#e3a65b;
--wine:#5a2d36;--serif:"Cormorant","Iowan Old Style",Georgia,serif;
--len:4;--gap:clamp(1.25rem,4vw,3rem)}
:root:lang(ar){--serif:"Amiri","Noto Naskh Arabic",serif}
*{box-sizing:border-box}
html{background:var(--ink);color:var(--paper)}
body{margin:0;font:400 1.25rem/1.6 var(--serif)}
:lang(ar) body{line-height:1.95}
a{color:inherit}
:focus-visible{outline:3px solid var(--amber);outline-offset:3px}
.skip{position:absolute;inset-inline-start:var(--gap);
inset-block-start:-4rem;background:var(--paper);color:var(--ink);
padding:.5rem 1rem;z-index:10}
.skip:focus{inset-block-start:var(--gap)}
.bar{position:fixed;inset-inline:0;inset-block-start:0;z-index:5;
display:flex;justify-content:space-between;align-items:center;
padding:1rem var(--gap);font-size:1.15rem;
background:rgb(27 15 20/.9);backdrop-filter:blur(8px)}
.brand{font-weight:500;letter-spacing:.14em;text-transform:uppercase;
text-decoration:none}
:lang(ar) .brand{letter-spacing:0;font-weight:700}
h1,h2,h3{font-weight:500;line-height:1.1;margin:0}
:lang(ar) :is(h1,h2,h3){font-weight:700;line-height:1.35}
.cta{display:inline-block;padding:.9rem 1.8rem;background:var(--amber);
color:var(--ink);text-decoration:none;font-size:1.2rem;font-weight:500;
border-radius:2px}
:lang(ar) .cta{font-weight:700}`;

const HERO = `
.hero{position:relative;min-block-size:100svh}
.stage{position:relative;block-size:100svh;overflow:hidden}
.stage img,.stage canvas{position:absolute;inset:0;inline-size:100%;
block-size:100%;object-fit:cover}
.scrim{position:absolute;inset:0;background:linear-gradient(to top,
rgb(27 15 20/.9),transparent 60%)}
.hero-copy{position:absolute;inset-inline:var(--gap);inset-block-end:
calc(var(--gap)*1.5);max-inline-size:34rem;display:grid;gap:1.25rem;
justify-items:start}
.hero-copy h1{font-size:clamp(2.6rem,7vw,5.2rem)}
:lang(ar) .hero-copy h1{font-size:clamp(2.2rem,6vw,4.4rem)}
.hero-copy p{margin:0;font-size:1.35rem;max-inline-size:28rem}
.js:not(.is-still) .hero{block-size:calc(var(--len)*100vh)}
.js:not(.is-still) .stage{position:sticky;inset-block-start:0}`;

const STORY = `
.story{min-block-size:130svh;display:grid;place-items:center;
padding:calc(var(--gap)*3) var(--gap)}
.w{display:inline-block}
.story p{max-inline-size:32ch;font-size:clamp(1.8rem,4.2vw,3.2rem);
line-height:1.3;margin:0}
:lang(ar) .w{display:inline-block}
.story p{line-height:1.7}
.kicker{display:block;font-size:1rem;letter-spacing:.2em;
text-transform:uppercase;color:var(--rose);margin-block-end:1.5rem}
:lang(ar) .kicker{letter-spacing:0;font-size:1.2rem}`;

const PIN = `
@property --pin{syntax:"<number>";inherits:true;initial-value:0}
.pin{position:relative}
.pin-in{display:grid;align-content:center;gap:2rem;padding:
calc(var(--gap)*2) var(--gap);min-block-size:100svh;
background:radial-gradient(120% 90% at 50% 100%,
hsl(calc(350 + var(--pin)*40) 45% calc(22% + var(--pin)*12)),
var(--ink) 70%)}
.js:not(.is-still) .pin{block-size:calc(var(--len)*100vh)}
.pin-in h2{font-size:clamp(2rem,5vw,3.6rem)}
.note{display:grid;grid-template-columns:5rem 1fr;gap:1.5rem;
border-block-start:1px solid rgb(246 232 218/.35);padding-block-start:
1.25rem;max-inline-size:44rem}
.note b{color:var(--amber);font-weight:500;font-size:1.1rem;
letter-spacing:.16em;text-transform:uppercase}
:lang(ar) .note b{letter-spacing:0;font-weight:700;font-size:1.25rem}
.note h3{font-size:clamp(1.5rem,3vw,2.2rem)}
.note p{margin:.4rem 0 0}
.level{block-size:4px;max-inline-size:44rem;background:rgb(246 232 218/.2)}
.level i{display:block;block-size:100%;background:var(--amber);
transform-origin:left;transform:scaleX(var(--pin))}
:dir(rtl) .level i{transform-origin:right}`;

const REST = `
.craft{padding:calc(var(--gap)*3) var(--gap);display:grid;gap:3rem}
.craft h2{font-size:clamp(2rem,5vw,3.6rem)}
.cards{display:grid;gap:var(--gap);
grid-template-columns:repeat(auto-fit,minmax(16rem,1fr))}
.card{padding:2rem;background:rgb(90 45 54/.55);
border-inline-start:3px solid var(--rose)}
.big{display:block;font-size:clamp(4rem,10vw,7rem);line-height:1;
color:var(--rose);font-weight:400}
.card h3{font-size:1.8rem;margin-block-end:.5rem}
.card p{margin:0}
.reserve{min-block-size:90svh;display:grid;place-content:center;
justify-items:start;gap:1.5rem;padding:var(--gap);text-align:start}
.reserve h2{font-size:clamp(2.4rem,6vw,4.6rem)}
.reserve p{margin:0;max-inline-size:30rem}
footer{padding:2rem var(--gap);font-size:1rem;opacity:.8}
@media (max-width:700px){:root{--len:2.5}
.stage img,.stage canvas{block-size:64%;inset-block-start:3.5rem}
.scrim{display:none}
.stage{background:var(--ink)}
.hero-copy{inset-block-end:1.5rem;gap:.75rem}
.hero-copy h1{font-size:2.3rem}
:lang(ar) .hero-copy h1{font-size:2rem}
.hero-copy p{font-size:1.1rem}
.note{grid-template-columns:1fr;gap:.25rem}}
@media (prefers-reduced-motion:reduce){
.hero,.pin{block-size:auto!important}
.stage{position:relative!important}}`;

export const CSS = [BASE, HERO, STORY, PIN, REST].join("\n");
