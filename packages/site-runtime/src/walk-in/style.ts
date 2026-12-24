// The page's look, from the order's colours and letters. The 3D adds
// `wi-3d` to the root; until it is ready the screens stand in a row.
import type { WalkInSpec } from "./spec";

const fontFaces = (s: WalkInSpec): string => s.fonts.map((f) =>
  `@font-face{font-family:wi;font-weight:${f.weight};font-display:swap;
src:url("${f.file}")}`).join("\n");

/** The room the folio stands in: ink falling to dark, warm from the
 * right, where its light comes from. */
const room = (ink: string): string =>
  "radial-gradient(60% 62% at 108% -5%,rgba(128,96,46,.55)," +
  "transparent 70%),linear-gradient(180deg,#0e131a 0%,#161d26 55%," +
  `#131a22 80%,${ink} 100%)`;

/** A wide window is set as the picture is: every measure in its own
 * units, 2576 by 1449, so the whole fills the window. */
const WIDE = `@media (min-aspect-ratio:9/10){
.wi-3d{--u:min(100vw / 2576,100svh / 1449)}
.wi-3d .wi-head{padding:calc(var(--u)*128) 0 0;text-align:center}
.wi-3d .wi-brand{margin:0 0 calc(var(--u)*30)}
.wi-3d .wi-brand img{width:calc(var(--u)*330);margin:0 auto}
.wi-3d .wi-brand{position:relative}
.wi-3d .wi-thread{display:block;position:absolute;
left:calc(50% + var(--u)*188);top:calc(var(--u)*14);
width:calc(var(--u)*170);height:calc(var(--u)*80);
mask-image:linear-gradient(135deg,#000 45%,rgba(0,0,0,.2))}
.wi-3d.wi-warm .wi-pin{background:radial-gradient(75% 95% at 104% -8%,
rgba(132,118,82,.17),rgba(132,118,82,.06) 55%,transparent 100%),
${room("var(--ink)")}}
.wi-3d .wi-pin::before{content:"";position:absolute;pointer-events:none;
left:calc(50% - var(--u)*1500);width:calc(var(--u)*3000);
top:calc(50% + var(--u)*450);height:calc(var(--u)*320);
background:radial-gradient(closest-side,rgba(132,154,190,.52),
transparent)}
.wi-3d .wi-intro{display:block}
.wi-3d h1{font-size:calc(var(--u)*80);font-weight:600;line-height:1.11;
letter-spacing:-.02em;max-width:calc(var(--u)*1150);margin:0 auto}
.wi-3d .wi-lead{font-size:max(.8rem,calc(var(--u)*25.5));line-height:1.45;
max-width:calc(var(--u)*1150);margin:calc(var(--u)*32) auto}
.wi-3d .wi-links{justify-content:center;
font-size:max(.8rem,calc(var(--u)*23))}
.wi-3d .wi-slot{margin:calc(var(--u)*-20) calc(var(--u)*240)
calc(var(--u)*130)}}`;

export function styleSheet(s: WalkInSpec): string {
  const c = s.colours;
  return `@view-transition{navigation:auto}
::view-transition-group(root),::view-transition-old(root),
::view-transition-new(root){animation-duration:1ms}
${fontFaces(s)}
:root{--ink:${c.ink};--paper:${c.paper};--accent:${c.accent};
--slate:${c.slate}}
*{box-sizing:border-box}
body{margin:0;background:var(--ink);color:var(--paper);
font-family:wi,system-ui,sans-serif;line-height:1.5}
a{color:var(--paper)}
a:focus-visible{outline:3px solid var(--accent);outline-offset:4px}
h1{font-size:clamp(2rem,3.5vw,4.4rem);font-weight:500;line-height:1.14;
margin:0;letter-spacing:-.022em;text-wrap:balance}
.wi-head{padding:clamp(1.2rem,10vh,8rem) 7vw 0;position:relative;z-index:2;
pointer-events:none}
.wi-head a{pointer-events:auto}
.wi-brand{font-weight:600;font-size:1.5rem;margin:0 0 4.5vh}
.wi-brand img{display:block;width:clamp(8rem,10.5vw,13rem);height:auto}
.wi-thread{display:none}
.wi-intro{display:grid;grid-template-columns:1.45fr 1fr;gap:4vw;
align-items:center}
.wi-lead{color:var(--slate);margin:0 0 1.2rem;max-width:28.5rem;
font-size:clamp(.9rem,1.05vw,1.2rem)}
.wi-links{display:flex;gap:1.05rem;align-items:center;flex-wrap:wrap;
font-size:.92rem}
.wi-links a{font-weight:500}
.wi-button,.wi-outline{padding:.55rem 1rem;border-radius:.5rem;
text-decoration:none;border:1px solid var(--accent)}
.wi-links .wi-button{background:var(--accent);color:var(--ink)}
.wi-outline{border-color:var(--slate)}
.wi-arrow{width:1.1em;height:.85em;margin-inline-start:.6em}
[dir=rtl] .wi-arrow{transform:scaleX(-1)}
.wi-note{color:var(--slate);font-size:.75rem;text-align:center;margin:0}
.wi-3d .wi-note{position:absolute;left:0;right:0;bottom:2.5vh;
font-size:max(.75rem,calc(var(--u,.6px)*20))}
.wi-link{text-underline-offset:.3em}
.wi-button:hover{filter:brightness(1.12)}
.wi-outline:hover{border-color:var(--accent)}
.wi-link:hover{color:var(--accent)}
.wi-leaves{list-style:none;margin:2rem 0;padding:0 7vw;display:grid;
grid-template-columns:repeat(auto-fit,minmax(15rem,1fr));gap:2rem}
.wi-card img{display:block;width:100%;aspect-ratio:16/10;
object-fit:cover;object-position:0 0;border-radius:.4rem}
.wi-name{display:inline-block;padding:.35rem 0;font-weight:500;
text-decoration:none}
.wi-dash{color:inherit}
.wi-name:hover{text-decoration:underline;
text-decoration-color:var(--accent)}
.wi-3d .wi-pin{height:100svh;overflow:hidden;position:sticky;top:0;
touch-action:pan-y;display:flex;flex-direction:column}
.wi-3d .wi-opening{height:300vh}
.wi-canvas{display:none}
.wi-3d .wi-canvas{display:block;position:absolute;inset:0;width:100%;
height:100%}
.wi-3d .wi-slot{flex:1;margin:0 7vw 12vh}
.wi-3d .wi-pin{background:${room(c.ink)}}
.wi-3d:not([data-ready]) .wi-leaves{position:absolute;left:0;right:0;
bottom:7vh;margin:0;grid-template-columns:repeat(3,1fr)}
.wi-3d[data-ready] .wi-leaves{display:contents}
.wi-3d[data-ready] .wi-leaf{position:absolute;left:0;top:0;z-index:3;
white-space:nowrap;will-change:transform}
.wi-3d[data-ready] .wi-card{display:none}
.wi-3d .wi-name{font-size:clamp(.75rem,calc(var(--u,.6px)*23),1.4rem);
font-weight:400;color:var(--slate);text-shadow:0 1px 3px var(--ink)}
.wi-3d[data-armed] .wi-leaf.on .wi-name::after{content:"  open \\203A";
color:var(--accent);white-space:pre}
.wi-head,.wi-note,.wi-3d .wi-leaf{transition:opacity .25s}
.wi-first{position:absolute;left:0;right:0;bottom:0;z-index:4;opacity:0;
top:min(62vh,62.5vw);padding:6vh 7vw 0;overflow:hidden;line-height:1.6;
background:linear-gradient(var(--ink),var(--ink));pointer-events:none;
font-family:system-ui,sans-serif;text-align:start}
.wi-first>*{max-width:70ch}
.wi-3d .wi-first h1{font-size:2em;font-weight:700;letter-spacing:0;
line-height:1.6;margin:0 0 .8em;max-width:70ch}
/* (a gradient, not a flat colour: Chrome culled the scene behind a flat
opaque layer here and drew a bare band above the arriving screen) */
/* the walk takes 0.9 s: the words come in from 70 per cent of it */
${s.leaves.map((_, i) => `.wi[data-inside="${i}"] [data-first="${i}"]`)
  .join(",")}{opacity:1;transition:opacity .2s .63s}
.wi[data-inside] .wi-head,.wi[data-inside] .wi-leaf,
.wi[data-inside] .wi-note,.wi[data-leaving] .wi-note,
.wi[data-leaving] .wi-head,.wi[data-leaving] .wi-leaf{opacity:0}
${WIDE}
@media (max-aspect-ratio:9/10){
.wi-head{padding-inline:6vw}
.wi-intro{grid-template-columns:1fr;gap:.8rem}
.wi-lead{margin-bottom:.9rem}
.wi-head{padding-top:4.5vh}
h1{font-size:clamp(2rem,9.4vw,3rem)}
.wi-brand{margin-bottom:2vh}
.wi-links{gap:.5rem;flex-wrap:nowrap;justify-content:space-between;
font-size:clamp(.7rem,3.1vw,.9rem);white-space:nowrap}
.wi-button,.wi-outline{padding:.6rem .7rem}
.wi-3d .wi-slot{margin:1vh 0 8vh}
.wi-3d .wi-name{font-size:.82rem}
.wi-3d[data-ready] .wi-leaf:not(.on){visibility:hidden}
.wi-leaves{grid-template-columns:1fr}
.wi-3d:not([data-ready]) .wi-leaf:not(:first-child){display:none}
.wi-3d:not([data-ready]) .wi-leaves{grid-template-columns:1fr;
padding:0 12vw}}
@media (prefers-reduced-motion:reduce){
.wi-head,.wi-3d .wi-leaf{transition:none}}
`;
}
