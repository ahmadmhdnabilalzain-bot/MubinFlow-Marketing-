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
