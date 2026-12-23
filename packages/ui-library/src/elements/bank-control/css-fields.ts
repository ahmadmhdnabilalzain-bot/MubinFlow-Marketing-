/** Fields, segments, progress bars and sliders. */
const H = ":is(:hover,:focus-visible)";
export const CSS_FIELDS = `
.mfb-in{display:grid;gap:8px;inline-size:min(100%,22rem);font-weight:620;}
.mfb-in>input{box-sizing:border-box;min-block-size:var(--mf-target);
inline-size:100%;padding-inline:16px;font:inherit;font-weight:500;
color:var(--mf-fg);background:transparent;border:0;
border-radius:var(--mf-r2);box-shadow:0 0 0 1px var(--mf-rule);
transition:box-shadow .25s var(--mf-ease),background-color .25s
var(--mf-ease);}
.mfb-in>input:focus-visible{box-shadow:0 0 0 2px var(--mf-accent);}
.mfb-in-underline>input{border-radius:0;box-shadow:inset 0 -1px 0
var(--mf-rule);padding-inline:0;}
.mfb-in-underline>input:focus-visible{box-shadow:inset 0 -2px 0
var(--mf-accent);}
.mfb-in-filled>input{background:var(--mf-surface);box-shadow:none;}
.mfb-in-filled>input:focus-visible{box-shadow:inset 0 -2px 0
var(--mf-accent);}
.mfb-in-pill>input{border-radius:99px;padding-inline:24px;}
.mfb-in-square>input{border-radius:0;}
.mfb-in-soft>input{border-radius:var(--mf-r3);box-shadow:none;
background:var(--mf-surface);}
.mfb-in-soft>input:focus-visible{box-shadow:0 0 0 2px var(--mf-accent);}
.mfb-in-heavy>input{box-shadow:0 0 0 2px var(--mf-fg);}
.mfb-in-heavy>input:focus-visible{box-shadow:0 0 0 2px var(--mf-fg),
0 0 0 6px color-mix(in oklch,var(--mf-accent) 30%,transparent);}
.mfb-in-dashed>input{box-shadow:none;border:1.5px dashed var(--mf-rule);}
.mfb-in-dashed>input:focus-visible{border-color:var(--mf-accent);}
.mfb-in-inset>input{box-shadow:inset 0 1px 4px color-mix(in oklch,
var(--mf-fg) 18%,transparent),0 0 0 1px var(--mf-hair);
background:var(--mf-surface);}
.mfb-in-lift>input{box-shadow:0 0 0 1px var(--mf-hair),var(--mf-shadow-2);
background:var(--mf-card-bg);}
.mfb-in-lift>input:focus-visible{box-shadow:0 0 0 2px var(--mf-accent),
var(--mf-shadow-2);}
.mfb-in-row{display:flex;align-items:center;gap:16px;}
.mfb-in-row>span{flex:none;}
.mfb-in-row>input{flex:1;min-inline-size:0;}
.mfb-in-bar{position:relative;}
.mfb-in-bar>input{border-radius:0;box-shadow:inset 0 -1px 0
var(--mf-rule);padding-inline:0;}
.mfb-in-bar::after{content:"";position:absolute;inset-inline:0;
inset-block-end:0;block-size:2px;background:var(--mf-accent);
transform:scaleX(0);transform-origin:var(--o);
transition:transform .3s var(--mf-ease);pointer-events:none;}
.mfb-in-bar:focus-within::after{transform:scaleX(1);}
.mfb-in-tint>input:focus-visible{background:color-mix(in oklch,
var(--mf-accent) 10%,var(--mf-bg));}
.mfb-in-edge>input{border-radius:0;box-shadow:none;
border-inline-start:4px solid var(--mf-rule);background:var(--mf-surface);
transition:border-color .25s var(--mf-ease);}
.mfb-in-edge>input:focus-visible{border-inline-start-color:
var(--mf-accent);}
.mfb-in-quiet>input{box-shadow:none;background:transparent;
padding-inline:0;border-radius:0;}
.mfb-in-quiet>input:focus-visible{box-shadow:inset 0 -1px 0
var(--mf-fg);}
.mfb-in-wide{inline-size:100%;}
.mfb-sg{display:inline-flex;max-inline-size:100%;
border-radius:var(--mf-r2);}
.mfb-sg>button{min-block-size:var(--mf-target);padding-inline:16px;
border:0;background:transparent;color:var(--mf-fg-2);font:inherit;
font-weight:620;cursor:pointer;
transition:background-color .25s var(--mf-ease),color .25s var(--mf-ease),
box-shadow .25s var(--mf-ease);}
.mfb-sg>button${H}{color:var(--mf-fg);}
.mfb-sg>button[aria-pressed="true"]{color:var(--mf-fg);}
.mfb-sg-pill{padding:4px;border-radius:99px;background:var(--mf-surface);}
.mfb-sg-pill>button{border-radius:99px;}
.mfb-sg-pill>button[aria-pressed="true"]{background:var(--mf-card-bg);
box-shadow:0 0 0 1px var(--mf-hair),var(--mf-shadow-2);}
.mfb-sg-line>button{border-radius:0;box-shadow:inset 0 -1px 0
var(--mf-hair);}
.mfb-sg-line>button[aria-pressed="true"]{box-shadow:inset 0 -3px 0
var(--mf-accent);}
.mfb-sg-fill>button[aria-pressed="true"]{background:var(--mf-accent);
color:var(--mf-on-accent);}
.mfb-sg-fill{box-shadow:0 0 0 1px var(--mf-rule);overflow:hidden;}
.mfb-sg-joined{box-shadow:0 0 0 1px var(--mf-rule);overflow:hidden;}
.mfb-sg-joined>button+button{box-shadow:inset 1px 0 0 var(--mf-rule);}
.mfb-sg-joined>button[aria-pressed="true"]{background:var(--mf-surface);}
.mfb-sg-tonal>button[aria-pressed="true"]{background:color-mix(in oklch,
var(--mf-accent) 20%,var(--mf-bg));}
.mfb-sg-tonal{border-radius:var(--mf-r2);overflow:hidden;
background:var(--mf-surface);}
.mfb-sg-gap{gap:8px;}
.mfb-sg-gap>button{border-radius:var(--mf-r2);
box-shadow:0 0 0 1px var(--mf-hair);}
.mfb-sg-gap>button[aria-pressed="true"]{box-shadow:0 0 0 2px
var(--mf-accent);}
.mfb-sg-dark>button[aria-pressed="true"]{background:var(--mf-fg);
color:var(--mf-bg);}
.mfb-sg-dark{border-radius:var(--mf-r2);overflow:hidden;
background:var(--mf-surface);}
.mfb-sg-dot>button[aria-pressed="true"]::before{content:"";
display:inline-block;inline-size:8px;block-size:8px;border-radius:50%;
background:var(--mf-accent);margin-inline-end:8px;}
.mfb-sg-ghost>button{border-radius:var(--mf-r2);}
.mfb-sg-ghost>button[aria-pressed="true"]{background:var(--mf-surface);}
.mfb-sg-raise>button[aria-pressed="true"]{transform:translateY(-2px);
box-shadow:inset 0 -2px 0 var(--mf-accent);}
.mfb-pg{--v:64%;position:relative;overflow:hidden;
inline-size:min(100%,24rem);block-size:8px;border-radius:99px;
background:var(--mf-surface);box-shadow:inset 0 0 0 1px var(--mf-hair);}
.mfb-pg>i{position:absolute;inset:0;background:var(--mf-accent);
border-radius:inherit;transform-origin:var(--o);
transform:scaleX(.01);animation:mfb-grow .8s var(--mf-ease) forwards;}
@keyframes mfb-grow{to{transform:scaleX(.64);}}
.mfb-pg-thin{block-size:4px;}
.mfb-pg-thick{block-size:16px;}
.mfb-pg-square{border-radius:0;}
.mfb-pg-tall{block-size:24px;border-radius:var(--mf-r2);}
.mfb-pg-ink>i{background:var(--mf-fg);}
.mfb-pg-line{background:transparent;box-shadow:none;border-radius:0;
block-size:4px;box-shadow:inset 0 -1px 0 var(--mf-rule);}
.mfb-pg-stripes>i{background:repeating-linear-gradient(135deg,
var(--mf-accent) 0 8px,color-mix(in oklch,var(--mf-accent) 70%,
var(--mf-bg)) 8px 16px,var(--mf-accent) 16px 24px);}
.mfb-pg-steps{background:transparent;box-shadow:none;border-radius:0;
block-size:12px;}
.mfb-pg-steps>i{background:repeating-linear-gradient(90deg,
var(--mf-accent) 0 28px,transparent 28px 32px,var(--mf-accent) 32px 33px);}
.mfb-pg-tonal>i{background:color-mix(in oklch,var(--mf-accent) 60%,
var(--mf-bg));}
.mfb-pg-cap>i{border-radius:inherit;box-shadow:inset calc(var(--d) * -4px)
0 0 var(--mf-fg);}
.mfb-pg-hair{block-size:2px;}
.mfb-pg-hair>i{block-size:2px;}
.mfb-pg-edge{block-size:12px;border-radius:var(--mf-r1);}
.mfb-pg-edge>i{border-radius:0;}
.mfb-pg-soft{block-size:12px;background:color-mix(in oklch,
var(--mf-accent) 12%,var(--mf-bg));box-shadow:none;}
.mfb-pg-pillbig{block-size:20px;}
.mfb-pg-rest>i{animation:none;transform:scaleX(.64);}
.mfb-pg-ring{inline-size:64px;block-size:64px;border-radius:50%;
background:conic-gradient(var(--mf-accent) 0 64%,var(--mf-rule) 0 100%);
box-shadow:none;-webkit-mask:radial-gradient(farthest-side,transparent
calc(100% - 8px),#000 0);mask:radial-gradient(farthest-side,transparent
calc(100% - 8px),#000 0);}
.mfb-pg-ring>i{display:none;}
.mfb-sl{display:inline-flex;align-items:center;inline-size:min(100%,22rem);
min-block-size:var(--mf-target);}
.mfb-sl>input{appearance:none;inline-size:100%;margin:0;
block-size:var(--mf-target);background:transparent;cursor:pointer;}
.mfb-sl>input::-webkit-slider-runnable-track{block-size:4px;
border-radius:99px;background:var(--mf-rule);}
.mfb-sl>input::-webkit-slider-thumb{appearance:none;inline-size:20px;
block-size:20px;margin-block-start:-8px;border-radius:50%;border:0;
background:var(--mf-accent);transition:transform .25s var(--mf-ease);}
.mfb-sl>input:is(:hover,:focus-visible)::-webkit-slider-thumb{
transform:scale(1.2);}
.mfb-sl-ink>input::-webkit-slider-thumb{background:var(--mf-fg);}
.mfb-sl-square>input::-webkit-slider-thumb{border-radius:var(--mf-r1);}
.mfb-sl-thick>input::-webkit-slider-runnable-track{block-size:8px;}
.mfb-sl-thick>input::-webkit-slider-thumb{margin-block-start:-6px;}
.mfb-sl-ring>input::-webkit-slider-thumb{background:var(--mf-bg);
box-shadow:0 0 0 3px var(--mf-accent);}
.mfb-sl-bar>input::-webkit-slider-thumb{inline-size:8px;block-size:24px;
margin-block-start:-10px;border-radius:var(--mf-r1);}
.mfb-sl-hair>input::-webkit-slider-runnable-track{block-size:1px;}
.mfb-sl-tonal>input::-webkit-slider-runnable-track{background:
color-mix(in oklch,var(--mf-accent) 28%,var(--mf-bg));}
.mfb-sl-big>input::-webkit-slider-thumb{inline-size:28px;block-size:28px;
margin-block-start:-12px;}
`;
export const CSS_CONTROL_REDUCED = `
@media (prefers-reduced-motion:reduce){.mfb-tg>input,
.mfb-tg>input::before,.mfb-tg>input::after,.mfb-ck>input,
.mfb-ck>input::after,.mfb-rd input,.mfb-rd input::after,.mfb-in>input,
.mfb-in::after,.mfb-sg>button,.mfb-pg>i,
.mfb-sl>input::-webkit-slider-thumb{transition:none;animation:none;}
.mfb-pg>i{transform:scaleX(.64);}}
`;
