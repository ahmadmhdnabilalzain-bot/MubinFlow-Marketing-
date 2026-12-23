/** Charts: each reads as a figure with a title, its numbers said in
 * words or in the key, never by colour alone. Every motion stops when
 * motion is reduced. */
export const CSS_EL_CHARTS = `
.mf-root{--mfc-0:var(--mf-accent);
--mfc-1:color-mix(in oklch,var(--mf-accent) 55%,var(--mf-fg));
--mfc-2:color-mix(in oklch,var(--mf-accent) 55%,var(--mf-surface));
--mfc-3:color-mix(in oklch,var(--mf-fg) 55%,var(--mf-surface));
--mfc-4:color-mix(in oklch,var(--mf-fg) 25%,var(--mf-surface));}
.mfc{margin:0;display:grid;gap:14px;max-inline-size:30rem;
padding:20px;border-radius:var(--mf-r3);background:var(--mf-card-bg);
box-shadow:0 0 0 1px var(--mf-hair),var(--mf-shadow-2),var(--mf-hl);}
.mfc>figcaption{font-weight:700;font-size:1rem;color:var(--mf-fg);}
.mfc ol,.mfc ul{margin:0;padding:0;list-style:none;}
.mfc output{font-variant-numeric:tabular-nums;unicode-bidi:isolate;
color:var(--mf-fg-2);}
.mf-sr table{table-layout:fixed;inline-size:1px;border-spacing:0;}
.mf-sr :is(th,td,caption){padding:0;overflow:hidden;}
.mfc-note{margin:0;color:var(--mf-fg-2);font-size:.9375rem;}
.mfc-svg{display:block;inline-size:100%;block-size:auto;overflow:visible;}
.mfc-grid{stroke:var(--mf-rule);stroke-width:1;fill:none;
vector-effect:non-scaling-stroke;}
.mfc-goal{stroke:var(--mfc-1);stroke-width:1.5;stroke-dasharray:5 4;
vector-effect:non-scaling-stroke;}
.mfc-line{fill:none;stroke:var(--mfc-0);stroke-width:2.5;
stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;
vector-effect:non-scaling-stroke;
animation:mfc-draw 1.1s var(--mf-ease) backwards;}
.mfc-fill{fill:color-mix(in oklch,var(--mfc-0) 18%,transparent);
stroke:none;animation:mfc-in .9s var(--mf-ease) backwards;}
.mfc-dot{fill:var(--mf-card-bg);stroke:var(--mfc-0);stroke-width:2;
vector-effect:non-scaling-stroke;}
.mfc-axis{display:grid;grid-template-columns:repeat(var(--n),1fr);
text-align:center;font-size:.9375rem;color:var(--mf-fg-2);}
.mfc-cols ol{display:flex;align-items:stretch;gap:10px;
block-size:11rem;}
.mfc-cols li{flex:1;min-inline-size:0;display:grid;
grid-template-rows:auto 1fr auto;gap:6px;text-align:center;
font-size:.9375rem;}
.mfc-col{display:flex;align-items:flex-end;block-size:100%;
border-block-end:1px solid var(--mf-rule);}
.mfc-col i{display:block;inline-size:100%;block-size:calc(var(--h)*100%);
border-start-start-radius:6px;border-start-end-radius:6px;
background:var(--mfc-0);transform-origin:50% 100%;
animation:mfc-up .8s var(--mf-ease) backwards;
animation-delay:calc(var(--k)*90ms);}
.mfc-x{color:var(--mf-fg-2);}
.mfc-rank ol,.mfc-bullet ul{display:grid;gap:14px;}
.mfc-lab{display:flex;justify-content:space-between;gap:12px;
font-weight:620;font-size:.9375rem;margin-block-end:6px;}
.mfc-track{position:relative;display:block;block-size:10px;
border-radius:99px;background:var(--mf-rule);}
.mfc-track i{display:block;block-size:100%;border-radius:inherit;
inline-size:calc(var(--f)*100%);background:var(--mfc-1);
transform-origin:0 50%;animation:mfc-fillx .8s var(--mf-ease)
backwards;animation-delay:calc(var(--k)*100ms);}
[dir="rtl"] .mfc-gauge .mfc-svg{transform:scaleX(-1);}
[dir="rtl"] .mfc-track i,[dir="rtl"] .mfc-whole i{transform-origin:100% 50%;}
.mfc-rank li[data-first="true"] .mfc-track i{background:var(--mfc-0);}
.mfc-track b{position:absolute;inset-block:-4px;
inset-inline-start:calc(var(--g)*100%);inline-size:3px;
margin-inline-start:-1.5px;border-radius:2px;background:var(--mf-fg);}
.mfc-funnel ol{display:grid;gap:6px;}
.mfc-funnel li{display:grid;justify-items:center;}
.mfc-stage{display:flex;justify-content:space-between;gap:12px;
align-items:center;min-block-size:2.75rem;padding-inline:14px;
inline-size:max(calc(var(--f)*100%),11rem);max-inline-size:100%;
box-sizing:border-box;border-radius:var(--mf-r2);
background:color-mix(in oklch,var(--mfc-0) 22%,var(--mf-surface));
color:var(--mf-fg);font-weight:620;font-size:.9375rem;
transform-origin:50% 50%;animation:mfc-fillx .7s var(--mf-ease) backwards;
animation-delay:calc(var(--k)*110ms);}
.mfc-stage output{color:var(--mf-fg);}
.mfc-whole{display:flex;block-size:18px;border-radius:99px;
overflow:hidden;gap:2px;}
.mfc-whole i{flex:var(--w) 1 0;min-inline-size:4px;
background:var(--c,var(--mfc-0));
animation:mfc-fillx .8s var(--mf-ease) backwards;transform-origin:0 50%;}
.mfc-key{display:grid;gap:8px;font-size:.9375rem;}
.mfc-key li{display:flex;align-items:center;gap:10px;
min-block-size:1.5rem;}
.mfc-key li span{flex:1;min-inline-size:0;}
.mfc-key li i{flex:none;inline-size:12px;block-size:12px;
border-radius:4px;background:var(--c,var(--mfc-0));}
.mfc-ring{position:relative;max-inline-size:11rem;margin-inline:auto;
inline-size:100%;}
.mfc-slice{fill:var(--c,var(--mfc-0));
animation:mfc-in .7s var(--mf-ease) backwards;}
.mfc-mid{position:absolute;inset:0;margin:0;display:grid;
place-content:center;text-align:center;font-size:.9375rem;
color:var(--mf-fg-2);}
.mfc-mid output{font-size:1.75rem;font-weight:700;color:var(--mf-fg);}
.mfc-half{position:relative;max-inline-size:14rem;margin-inline:auto;
inline-size:100%;}
.mfc-half .mfc-mid{inset-block-start:34%;}
.mfc-back,.mfc-front{fill:none;stroke-width:9;stroke-linecap:round;}
.mfc-back{stroke:var(--mf-rule);}
.mfc-front{stroke:var(--mfc-0);stroke-dasharray:1;
animation:mfc-draw 1s var(--mf-ease) backwards;}
.mfc-ends{display:flex;justify-content:space-between;gap:12px;margin:0;
font-size:.9375rem;color:var(--mf-fg-2);}
.mfc-hgrid{display:grid;gap:4px;
grid-template-columns:auto repeat(var(--c),minmax(0,1fr));
font-size:.9375rem;align-items:center;}
.mfc-hgrid b{font-weight:620;color:var(--mf-fg-2);text-align:center;}
.mfc-hgrid output{display:grid;place-items:center;min-block-size:2.25rem;
border-radius:6px;color:var(--mf-fg);
background:color-mix(in oklch,var(--mfc-0) calc(var(--l,1)*9%),
var(--mf-surface));animation:mfc-in .6s var(--mf-ease) backwards;}
.mfc-hgrid output[data-l="2"]{--l:2}.mfc-hgrid output[data-l="3"]{--l:3}
.mfc-hgrid output[data-l="4"]{--l:4}
.mfc-bub{fill:color-mix(in oklch,var(--mfc-0) 35%,transparent);
stroke:var(--mfc-0);stroke-width:1.5;vector-effect:non-scaling-stroke;
animation:mfc-in .7s var(--mf-ease) backwards;
animation-delay:calc(var(--k)*80ms);}
.mfc-shape{fill:color-mix(in oklch,var(--mfc-0) 22%,transparent);
stroke:var(--mfc-0);stroke-width:2;stroke-linejoin:round;
vector-effect:non-scaling-stroke;
animation:mfc-in .9s var(--mf-ease) backwards;}
.mfc-radar .mfc-ring,.mfc-radar>.mfc-pic>.mfc-svg{max-inline-size:12rem;
margin-inline:auto;}
.mfc-big{margin:0;display:flex;align-items:baseline;flex-wrap:wrap;
gap:6px 12px;}
.mfc-big output{font-size:2.25rem;font-weight:700;line-height:1.1;
color:var(--mf-fg);}
.mfc-big span{font-weight:650;font-size:.9375rem;color:var(--mf-fg-2);
unicode-bidi:isolate;}
.mfc-spark .mfc-svg{max-block-size:3.5rem;}
.mfc-key li:nth-child(1),.mfc-whole i:nth-child(1),
.mfc-slice:nth-child(1){--c:var(--mfc-0);}
.mfc-key li:nth-child(2),.mfc-whole i:nth-child(2),
.mfc-slice:nth-child(2){--c:var(--mfc-1);}
.mfc-key li:nth-child(3),.mfc-whole i:nth-child(3),
.mfc-slice:nth-child(3){--c:var(--mfc-2);}
.mfc-key li:nth-child(4),.mfc-whole i:nth-child(4),
.mfc-slice:nth-child(4){--c:var(--mfc-3);}
.mfc-key li:nth-child(5),.mfc-whole i:nth-child(5),
.mfc-slice:nth-child(5){--c:var(--mfc-4);}
@keyframes mfc-up{from{transform:scaleY(0)}}
@keyframes mfc-fillx{from{transform:scaleX(0)}}
@keyframes mfc-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes mfc-in{from{opacity:0}}
@media (prefers-reduced-motion:reduce){
.mfc *{animation:none!important;}}
`;
