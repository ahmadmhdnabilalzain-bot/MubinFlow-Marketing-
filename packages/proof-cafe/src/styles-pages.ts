// Page-level CSS: header, hero, sections, menu, visit.
export const PAGES = `
.bar{display:flex;align-items:center;justify-content:space-between;
gap:1rem;padding-block:1.1rem;flex-wrap:wrap}
.brand{font:700 1.35rem/1 var(--display);text-decoration:none;
min-block-size:2.75rem;
display:flex;align-items:center;gap:.6rem}
.brand i{inline-size:.9rem;block-size:.9rem;border-radius:50%;
background:var(--ember);display:inline-block}
.nav{display:flex;align-items:center;gap:clamp(.8rem,3vw,2rem);
font-weight:500}
.nav a{text-decoration:none;padding-block:.65rem;
min-block-size:2.75rem;min-inline-size:2.75rem;
display:inline-flex;align-items:center;justify-content:center;
border-block-end:2px solid transparent}
.nav a[aria-current=page],.nav a:hover{border-color:var(--ember)}
.nav .lang{font-family:var(--display);font-weight:600}
.story{padding-block:clamp(1rem,4vw,3rem) clamp(2.5rem,6vw,5rem);
--p:0}
.story-pin{display:grid;gap:2rem;align-items:center;
grid-template-columns:1fr}
.b1 h1{font-size:var(--step-4);margin-block:1rem 1.25rem}
.beat .lead{font-size:var(--step-1);color:var(--mute)}
.b1 .cta{margin-block-start:2rem}
.hint{font-size:.875rem;margin-block-start:1rem;color:var(--mute)}
.b2,.b3{border-block-start:1px solid rgba(245,236,220,.25);
padding-block-start:2rem}
.b2 h2,.b3 h2{font-size:var(--step-3);margin-block:.8rem 1rem}
.rows2{display:grid;grid-template-columns:auto 1fr;gap:.5rem 2rem;
margin:1.5rem 0 0;max-inline-size:26rem}
.rows2 dd{margin:0;font-weight:600;color:var(--cream)}
.rows2 dt{color:var(--mute)}
.curve{inline-size:100%;max-inline-size:26rem;block-size:auto;
margin-block:1.5rem .5rem;direction:ltr}
.marks{list-style:none;margin:0;padding:0;display:grid;gap:.3rem;
color:var(--mute)}
.marks b{color:var(--ember);font-variant-numeric:tabular-nums}
.stage{position:relative;aspect-ratio:4/5;inline-size:100%;
max-inline-size:34rem;margin-inline:auto;
background:radial-gradient(60% 50% at 50% 55%,#3a2416,transparent)}
.stage .poster{position:absolute;inset:0;display:grid;
place-items:center;transition:opacity .5s}
.stage .poster svg{inline-size:78%;block-size:auto}
.stage[data-ready] .poster{opacity:0}
.stage canvas{touch-action:pan-y}
@media (min-width:56rem){
.story-pin{grid-template-columns:1.1fr .9fr}
.b2,.b3{grid-column:1/-1}
.story.pinned{block-size:340vh;padding:0}
.story.pinned .story-pin{position:sticky;inset-block-start:0;
block-size:100vh;align-content:center}
.story.pinned .beat{grid-column:1;grid-row:1;border:0;padding:0}
.story.pinned .stage{grid-column:2;grid-row:1;
block-size:min(78vh,42rem);inline-size:100%;aspect-ratio:auto}
.story.pinned .b2,.story.pinned .b3{pointer-events:none}
.story.pinned .b1{opacity:clamp(0,calc((.32 - var(--p)) * 14),1)}
.story.pinned .b2{opacity:min(clamp(0,calc((var(--p) - .3) * 14),1),
clamp(0,calc((.68 - var(--p)) * 14),1))}
.story.pinned .b3{opacity:clamp(0,calc((var(--p) - .66) * 14),1)}
.story.pinned .curve .line{stroke-dasharray:100;
stroke-dashoffset:calc(100 * (1 - clamp(0, (var(--p) - .7) * 4, 1)))}
}
.sec{padding-block:clamp(3rem,7vw,6rem)}
.sec h2{font-size:var(--step-2);margin-block-end:2rem}
.grid3{display:grid;gap:2rem;
grid-template-columns:repeat(auto-fit,minmax(15rem,1fr))}
.craft{border-block-start:2px solid var(--ink);padding-block-start:1rem}
.craft b{font:700 var(--step-4)/1 var(--display);color:var(--ember-deep);
display:block;margin-block-end:.5rem}
.craft h3{font-size:var(--step-1);margin-block-end:.5rem}
.stats{background:var(--paper)}
.stat b{font:700 var(--step-4)/1 var(--display);display:block}
.stat span{color:var(--mute-ink)}
.visit-band{display:grid;gap:1.5rem;align-items:center;
grid-template-columns:repeat(auto-fit,minmax(16rem,1fr))}
.visit-band h2{margin:0 0 .8rem}
a.text{color:var(--ember-deep);font-weight:600}
.dark a.text{color:var(--ember)}
.page-head{padding-block:clamp(1.5rem,5vw,4rem) 2rem}
.page-head h1{font-size:var(--step-4);margin-block:.8rem 1rem}
.page-head .lead{font-size:var(--step-1);color:var(--mute)}
.page-head .cta{margin-block-start:1.5rem}
.filters{display:flex;flex-wrap:wrap;gap:.6rem;margin-block-end:1.5rem}
.filters button{font:600 .95rem/1 var(--body);padding:.7rem 1.1rem;
min-block-size:2.75rem;border-radius:999px;cursor:pointer;
border:2px solid var(--ink);background:transparent;color:var(--ink)}
.filters button[aria-pressed=true]{background:var(--ink);
color:var(--cream)}
.rows{list-style:none;margin:0;padding:0;display:grid;gap:0 3rem;
grid-template-columns:repeat(auto-fit,minmax(18rem,1fr))}
.row{display:grid;grid-template-columns:1fr auto;gap:.2rem 1rem;
padding-block:1rem;border-block-end:1px solid rgba(27,17,11,.25)}
.row[hidden]{display:none}
.row h3{font-size:var(--step-1)}
.row .p{font:700 var(--step-1)/1 var(--display)}
.row .note{grid-column:1/-1;color:var(--mute-ink);font-size:.95rem}
.row .p small{font:500 .75rem var(--body);color:var(--mute-ink)}
.beans{display:grid;gap:1.25rem;
grid-template-columns:repeat(auto-fit,minmax(16rem,1fr))}
.bean{background:var(--paper);border-radius:1.25rem;padding:1.5rem;
display:grid;gap:.6rem;transition:transform .25s,box-shadow .25s}
.bean:hover{transform:translateY(-4px);
box-shadow:0 18px 30px -18px rgba(27,17,11,.55)}
.bean .origin{color:var(--ghaf-deep);font-weight:600}
.bean .notes{color:var(--mute-ink)}
.dots{display:flex;gap:.35rem;align-items:center;font-size:.85rem}
.dots i{inline-size:.7rem;block-size:.7rem;border-radius:50%;
border:2px solid var(--ink)}
.dots i.on{background:var(--ember-deep);border-color:var(--ember-deep)}
.visit{display:grid;gap:2.5rem;grid-template-columns:1fr}
@media (min-width:56rem){.visit{grid-template-columns:1fr 1fr}}
.visit h2{font-size:var(--step-1);margin-block:1.5rem .6rem}
.visit address{font-style:normal}
.hours{display:grid;grid-template-columns:auto 1fr;gap:.4rem 1.5rem;
margin:0}
.hours dd{margin:0;font-weight:600}
.notes{padding-inline-start:1.2rem;margin:0}
.map{inline-size:100%;block-size:auto;border-radius:1.25rem;
background:var(--paper)}
footer{padding-block:2rem;font-size:.9rem;color:var(--mute)}
`;
