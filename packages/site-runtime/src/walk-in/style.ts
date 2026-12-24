// The page's look, from the order's colours. The 3D adds `wi-3d` to the
// root; until then the cards stand in an ordinary row.
import type { WalkInSpec } from "./spec";

export function styleSheet(s: WalkInSpec): string {
  const c = s.colours;
  const face = s.font ?? '"Inter Tight", "Helvetica Neue", Arial, sans-serif';
  return `:root{--ink:${c.ink};--paper:${c.paper};--accent:${c.accent};
--slate:${c.slate}}
*{box-sizing:border-box}
body{margin:0;background:var(--ink);color:var(--paper);
font-family:${face};line-height:1.45}
a{color:var(--paper)}
a:focus-visible{outline:3px solid var(--accent);outline-offset:4px}
h1{font-size:clamp(2rem,4vw,3.8rem);line-height:1.06;margin:0;
letter-spacing:-.025em;text-wrap:balance}
.wi-head{padding:clamp(1.2rem,4vh,3rem) 7vw 0;position:relative;z-index:2;
pointer-events:none}
.wi-head a{pointer-events:auto}
.wi-brand{font-weight:700;font-size:1.5rem;margin:0 0 3vh}
.wi-intro{display:grid;grid-template-columns:1.6fr 1fr;gap:4vw;
align-items:end}
.wi-lead{color:var(--slate);margin:0 0 1.2rem}
.wi-links{display:flex;gap:1.2rem;align-items:center;flex-wrap:wrap}
.wi-button{background:var(--accent);color:var(--ink);padding:.7rem 1.4rem;
border-radius:.6rem;font-weight:600;text-decoration:none}
.wi-leaves{list-style:none;margin:2rem 0;padding:0 7vw;display:grid;
grid-template-columns:repeat(auto-fit,minmax(15rem,1fr));gap:2rem}
.wi-card img{width:100%;aspect-ratio:16/10;object-fit:contain}
.wi-name{font-weight:600;font-size:1.05rem}
.wi-summary{color:var(--slate);margin:.3rem 0}
.wi-contact{padding:14vh 7vw;position:relative;background:var(--ink)}
.wi-3d .wi-opening{height:300vh}
.wi-3d .wi-pin{position:sticky;top:0;height:100svh;overflow:hidden;
touch-action:pan-y;display:flex;flex-direction:column}
.wi-canvas{display:none}
.wi-3d .wi-canvas{display:block;position:absolute;inset:0;width:100%;
height:100%}
.wi-3d .wi-slot{flex:1;margin:2vh 4vw 9vh}
.wi-3d .wi-leaves{display:contents}
.wi-3d .wi-leaf{position:absolute;left:0;top:0;z-index:3;
white-space:nowrap;text-align:center;will-change:transform}
.wi-3d .wi-card,.wi-3d .wi-summary{display:none}
.wi-3d:not([data-ready]) .wi-leaf{visibility:hidden}
.wi-button:hover{filter:brightness(1.12)}
.wi-link:hover,.wi-contact a:hover{color:var(--accent)}
.wi-name:hover,.wi-back:hover{color:var(--paper);
border-color:var(--accent);text-decoration:underline}
.wi-3d .wi-name{display:inline-block;padding:.35rem .6rem;
text-decoration:none;font-size:clamp(.8rem,1.15vw,1.05rem);
transition:transform .25s,color .25s;color:var(--slate)}
.wi-3d .wi-leaf.on .wi-name{color:var(--paper);transform:scale(1.14)}
.wi-3d .wi-leaf.on .wi-name{box-shadow:inset 0 -2px var(--accent)}
.wi-3d .wi-leaf.off{opacity:.55}
.wi-head,.wi-3d .wi-leaf{transition:opacity .3s}
.wi[data-inside] .wi-head,.wi[data-inside] .wi-leaf,
.wi[data-leaving] .wi-head,.wi[data-leaving] .wi-leaf{opacity:0}
.wi-page{position:fixed;inset:0;z-index:10;overflow-y:auto;
overscroll-behavior:contain;background:var(--ink);opacity:0;
transition:opacity .22s linear;scrollbar-width:thin}
.wi-page.shown{opacity:1}
.wi-full,.wi-full img{display:block;width:100%;height:auto}
.wi-back{position:fixed;right:1.5rem;bottom:1rem;z-index:2;
background:var(--ink);border:1px solid var(--slate);border-radius:2rem;
padding:.6rem 1.1rem;text-decoration:none}
.wi-words{padding:8vh 7vw 16vh;max-width:60rem}
.wi-words h2{font-size:clamp(1.6rem,3vw,2.6rem);margin:0 0 .5rem}
.wi-words h2:focus{outline:none}
@media (max-aspect-ratio:9/10){
.wi-intro{grid-template-columns:1fr;gap:1rem}
.wi-lead{font-size:.95rem}
.wi-brand{margin-bottom:1.5vh}
.wi-3d .wi-slot{margin:1vh 2vw 11vh}
.wi-3d .wi-name{font-size:.85rem}
.wi-3d .wi-leaf.off{visibility:hidden}}
@media (prefers-reduced-motion:reduce){
.wi-page{transition-duration:.4s}
.wi-3d .wi-name{transition:none}}
`;
}
