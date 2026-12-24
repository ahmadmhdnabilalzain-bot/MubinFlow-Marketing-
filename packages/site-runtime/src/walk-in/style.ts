// The page's look, from the order's colours and letters. The 3D adds
// `wi-3d` to the root; until it is ready the screens stand in a row.
import type { WalkInSpec } from "./spec";

const fontFaces = (s: WalkInSpec): string => s.fonts.map((f) =>
  `@font-face{font-family:wi;font-weight:${f.weight};font-display:swap;
src:url("${f.file}")}`).join("\n");

export function styleSheet(s: WalkInSpec): string {
  const c = s.colours;
  return `@view-transition{navigation:auto}
${fontFaces(s)}
:root{--ink:${c.ink};--paper:${c.paper};--accent:${c.accent};
--slate:${c.slate}}
*{box-sizing:border-box}
body{margin:0;background:var(--ink);color:var(--paper);
font-family:wi,system-ui,sans-serif;line-height:1.5}
a{color:var(--paper)}
a:focus-visible{outline:3px solid var(--accent);outline-offset:4px}
h1{font-size:clamp(2rem,3.5vw,4.4rem);font-weight:600;line-height:1.14;
margin:0;letter-spacing:-.022em;text-wrap:balance}
.wi-head{padding:clamp(1.2rem,5vh,4rem) 7vw 0;position:relative;z-index:2;
pointer-events:none}
.wi-head a{pointer-events:auto}
.wi-brand{font-weight:600;font-size:1.5rem;margin:0 0 4.5vh}
.wi-brand img{display:block;width:clamp(8rem,10.5vw,13rem);height:auto}
.wi-intro{display:grid;grid-template-columns:1.45fr 1fr;gap:4vw;
align-items:center}
.wi-lead{color:var(--slate);margin:0 0 1.2rem;
font-size:clamp(.9rem,1.05vw,1.2rem)}
.wi-links{display:flex;gap:.9rem;align-items:center;flex-wrap:wrap;
font-size:.92rem}
.wi-links a{font-weight:500}
.wi-button,.wi-outline{padding:.65rem 1.05rem;border-radius:.5rem;
text-decoration:none;border:1px solid var(--accent)}
.wi-links .wi-button{background:var(--accent);color:var(--ink)}
.wi-outline{border-color:var(--slate)}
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
.wi-dash{color:var(--accent)}
.wi-name:hover{text-decoration:underline;
text-decoration-color:var(--accent)}
.wi-3d .wi-pin{height:100svh;overflow:hidden;position:sticky;top:0;
touch-action:pan-y;display:flex;flex-direction:column}
.wi-3d .wi-opening{height:300vh}
.wi-canvas{display:none}
.wi-3d .wi-canvas{display:block;position:absolute;inset:0;width:100%;
height:100%}
.wi-3d .wi-slot{flex:1;margin:3vh 7vw 7vh}
.wi-3d:not([data-ready]) .wi-leaves{position:absolute;left:0;right:0;
bottom:7vh;margin:0;grid-template-columns:repeat(3,1fr)}
.wi-3d[data-ready] .wi-leaves{display:contents}
.wi-3d[data-ready] .wi-leaf{position:absolute;left:0;top:0;z-index:3;
white-space:nowrap;will-change:transform}
.wi-3d[data-ready] .wi-card{display:none}
.wi-3d .wi-name{font-size:clamp(.75rem,1.15vw,1.4rem);
text-shadow:0 1px 2px var(--ink)}
.wi-3d .wi-leaf.on .wi-name{box-shadow:inset 0 -2px var(--accent)}
.wi-head,.wi-3d .wi-leaf{transition:opacity .25s}
.wi[data-inside] .wi-head,.wi[data-inside] .wi-leaf,
.wi[data-leaving] .wi-head,.wi[data-leaving] .wi-leaf{opacity:0}
@media (max-aspect-ratio:9/10){
.wi-head{padding-inline:6vw}
.wi-intro{grid-template-columns:1fr;gap:.8rem}
.wi-lead{margin-bottom:.9rem}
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
