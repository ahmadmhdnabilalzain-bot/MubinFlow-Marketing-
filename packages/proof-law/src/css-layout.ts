// The 12-column grid and the page components. Logical properties only:
// the same rules serve left-to-right and right-to-left.
export const GRID = `.wrap{inline-size:min(100% - 2 * var(--margin),
var(--max) - 2 * var(--margin));margin-inline:auto}
.g{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));
column-gap:var(--gutter)}
.g>*{grid-column:1/-1}
.sec{padding-block:calc(var(--margin) * 1.6)}
.sec.deep{background:var(--paper-deep)}
.hair{block-size:1px;background:var(--rule);border:0;margin:0;
transform-origin:left center}
[dir=rtl] .hair{transform-origin:right center}
@media (min-width:48em){
.c-1-7{grid-column:1/span 7}.c-8-12{grid-column:8/span 5}
.c-1-6{grid-column:1/span 6}.c-7-12{grid-column:7/span 6}
.c-1-8{grid-column:1/span 8}.c-9-12{grid-column:9/span 4}
.c-1-4{grid-column:1/span 4}.c-5-12{grid-column:5/span 8}
.c-2-9{grid-column:2/span 8}.c-1-3{grid-column:1/span 3}
.c-4-12{grid-column:4/span 9}.c-1-12{grid-column:1/-1}
.c-4{grid-column:span 4}.c-3{grid-column:span 3}
}`;

export const SHELL = `.mast{position:sticky;inset-block-start:0;z-index:10;
background:color-mix(in srgb,var(--paper) 94%,transparent);
border-block-end:1px solid var(--rule)}
.mast .wrap{display:flex;align-items:center;justify-content:space-between;
gap:1rem;min-block-size:3.6rem;flex-wrap:wrap;padding-block:.35rem}
.mark{font-size:var(--s1);font-weight:var(--w-strong);color:var(--ink);
text-decoration:none;letter-spacing:.01em}
.nav{display:flex;gap:clamp(.9rem,2.4vw,2rem);align-items:center;
font-size:var(--sm1);flex-wrap:wrap}
.nav a{color:var(--ink);text-decoration:none;padding-block:.5rem;
background:linear-gradient(currentColor,currentColor) 0 100%/0 1px
no-repeat;transition:background-size .2s ease}
[dir=rtl] .nav a{background-position:100% 100%}
.nav a:hover,.nav a[aria-current]{background-size:100% 1px}
@media (max-width:47.99em){.mast{position:static}
html{scroll-padding-block-start:1rem}}
.nav .lang{font-weight:var(--w-strong);color:var(--tide)}
.foot{background:var(--night);color:var(--night-soft);
padding-block:calc(var(--margin) * 1.2);font-size:var(--sm1)}
.foot a{color:var(--night-text)}
.foot .mark{color:var(--night-text)}
.foot :focus-visible{outline-color:var(--night-brass)}`;

export const PARTS = `.hero{padding-block:calc(var(--margin) * 2)
calc(var(--margin) * 1.4)}
.hero .h1{margin-block:1rem 1.4rem}
.btn{display:inline-flex;align-items:center;gap:.7rem;
background:var(--tide);color:var(--paper);text-decoration:none;
padding:.85rem 1.4rem;font-size:var(--s0);font-weight:var(--w-strong);
border:1px solid var(--tide);margin-block-start:2rem;
transition:background-color .18s ease}
.btn:hover{background:var(--tide-dark)}
.btn.ghost{background:transparent;color:var(--tide)}
.btn.ghost:hover{background:var(--paper-deep)}
.arrow{display:inline-block;transition:transform .18s ease}
.btn:hover .arrow,.row:hover .arrow{transform:translateX(.25rem)}
[dir=rtl] .arrow{transform:scaleX(-1)}
[dir=rtl] .btn:hover .arrow,[dir=rtl] .row:hover .arrow{
transform:scaleX(-1) translateX(.25rem)}
.facts{display:grid;grid-template-columns:repeat(3,1fr);
gap:var(--gutter);margin-block-start:calc(var(--margin) * 1.4)}
.fact b{display:block;font-size:var(--s5);font-weight:var(--w-light);
line-height:1;color:var(--tide)}
.fact span{font-size:var(--sm1);color:var(--ink-soft)}
.index{margin-block-start:2rem}
.row{display:grid;grid-template-columns:3rem 1fr auto;
gap:var(--gutter);align-items:baseline;padding-block:1.15rem;
border-block-start:1px solid var(--rule);color:var(--ink);
text-decoration:none}
.row:last-child{border-block-end:1px solid var(--rule)}
.row .no{font-size:var(--sm1);color:var(--brass);font-weight:var(--w-strong)}
.row .nm{font-size:var(--s2);font-weight:var(--w-head);
line-height:var(--head-lead)}
.row .ln{display:block;font-size:var(--sm1);color:var(--ink-soft);
margin-block-start:.2rem;font-weight:var(--w-body)}
.row:hover .nm{color:var(--tide)}
.three{display:grid;gap:calc(var(--gutter) * 1.5)}
@media (min-width:48em){.three{grid-template-columns:repeat(3,1fr)}}
.three .h3{margin-block:.8rem .5rem}
.card{border-block-start:2px solid var(--ink);padding-block-start:1rem}
.contact{background:var(--night);color:var(--night-text);
padding-block:calc(var(--margin) * 2)}
.contact .eyebrow{color:var(--night-brass)}
.contact p{color:var(--night-soft)}
.contact .btn{background:var(--night-brass);color:var(--night);
border-color:var(--night-brass)}
.contact .btn:hover{background:var(--night-text)}
.contact :focus-visible,.contact a:focus-visible{
outline-color:var(--night-brass)}
.contact .tel{margin-block-start:1.2rem;font-size:var(--sm1)}
.contact .tel a{color:var(--night-text)}`;
