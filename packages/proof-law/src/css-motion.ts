// Quiet, exact motion. Three things move: a hairline draws as it
// enters, a thin line tracks reading progress, and pages cross-fade.
// CSS scroll-driven animation where the browser has it; elsewhere the
// rules simply show, still. Nothing moves under reduced motion.
export const MOTION = `@media (prefers-reduced-motion:no-preference){
@supports (animation-timeline:view()){
.hair.draw{animation:draw linear both;animation-timeline:view();
animation-range:entry 0% entry 90%}
@keyframes draw{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.progress{position:fixed;inset-block-start:0;inset-inline:0;block-size:2px;
background:var(--tide);transform:scaleX(0);transform-origin:left center;
z-index:30;animation:grow linear both;animation-timeline:scroll(root)}
[dir=rtl] .progress{transform-origin:right center}
@keyframes grow{to{transform:scaleX(1)}}
}
@view-transition{navigation:auto}
::view-transition-old(root),::view-transition-new(root){
animation-duration:220ms;animation-timing-function:ease}
}
html.js-reveal [data-reveal]:not([data-revealed]){opacity:0}
@media (prefers-reduced-motion:reduce){
html.js-reveal [data-reveal]:not([data-revealed]){opacity:1}
*{transition-duration:.01ms!important;animation:none!important}}`;

// The signature moment: a clause is struck down to its plain form as
// the page scrolls through a pinned section. The default state is the
// finished edit, so reduced motion and older browsers read the result.
export const REDLINE_CSS = `.redline{block-size:240vh;
background:var(--paper-deep)}
.stick{position:sticky;inset-block-start:3.6rem;
min-block-size:calc(100svh - 3.6rem);display:grid;align-content:center;
padding-block:2rem}
.draft{font-size:var(--s2);line-height:var(--lead);margin-block-start:.6rem;
max-inline-size:30em}
.cut{color:var(--ink-soft);background:linear-gradient(var(--brass),
var(--brass)) 0 58%/100% 2px no-repeat}
[dir=rtl] .cut{background-position:100% 58%}
.plain{margin-block-start:.6rem;color:var(--tide);font-weight:var(--w-head);
line-height:var(--head-lead)}
@media (prefers-reduced-motion:no-preference){
@supports (animation-timeline:view()) {
.redline{view-timeline:--rl block}
.cut{animation:strike linear both;animation-timeline:--rl;
animation-range:contain 6% contain 18%}
.cut:nth-of-type(2){animation-range:contain 20% contain 32%}
.cut:nth-of-type(3){animation-range:contain 34% contain 46%}
.cut:nth-of-type(4){animation-range:contain 48% contain 58%}
.plain{animation:settle linear both;animation-timeline:--rl;
animation-range:contain 64% contain 80%}
@keyframes strike{from{color:var(--ink);background-size:0 2px}
to{color:var(--ink-soft);background-size:100% 2px}}
@keyframes settle{from{opacity:.0;transform:translateY(12px)}
to{opacity:1;transform:none}}
}}
@media (max-width:47.99em){.redline{block-size:200vh}
.stick{inset-block-start:0;min-block-size:100svh}}`;
