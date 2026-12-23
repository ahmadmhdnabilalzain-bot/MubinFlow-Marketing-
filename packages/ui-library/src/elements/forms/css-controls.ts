/** Controls: switch, checkbox, segmented control, range, stepper.
 * Springy easing, pressed states, depth from the library's shadows. */
export const CSS_EL_CONTROLS = `
.mfe-row{display:flex;align-items:center;gap:12px;
min-block-size:var(--mf-target);cursor:pointer;}
.mfe-switch{position:relative;flex:none;inline-size:3.5rem;
block-size:var(--mf-target);border:0;padding:0;background:none;
cursor:pointer;--mfe-spring:cubic-bezier(.34,1.56,.64,1);}
.mfe-switch::before{content:"";position:absolute;inset-inline:0;
inset-block:calc(50% - 1rem);border-radius:99px;
background:var(--mf-rule);box-shadow:inset 0 1px 2px
oklch(var(--mf-shade) / .25);
transition:background var(--mf-fast) var(--mf-ease);}
.mfe-switch::after{content:"";position:absolute;
inset-block-start:calc(50% - .8125rem);inset-inline-start:4px;
inline-size:1.625rem;block-size:1.625rem;border-radius:99px;
background:var(--mf-paper);box-shadow:var(--mf-shadow-2);
transition:inset-inline-start .28s var(--mfe-spring),
inline-size .18s var(--mf-ease);}
.mfe-switch:is(:active,[data-force="pressed"])::after{inline-size:2.0625rem;}
.mfe-switch[aria-checked="true"]::before{background:var(--mf-accent);}
.mfe-switch[aria-checked="true"]::after{
inset-inline-start:calc(100% - 1.625rem - 4px);background:var(--mf-paper);}
.mfe-switch[aria-checked="true"]:is(:active,[data-force="pressed"])::after{
inset-inline-start:calc(100% - 2.0625rem - 4px);}
.mfe-switch:hover:not(:disabled)::before{background:var(--mfe-hover);}
.mfe-switch[aria-checked="true"]:hover:not(:disabled)::before{
background:color-mix(in oklch,var(--mf-accent) 82%,var(--mf-fg));}
.mfe-switch:disabled{opacity:.45;cursor:not-allowed;}
.mfe-switch:focus-visible{outline:3px solid var(--mf-focus);
outline-offset:2px;border-radius:99px;}
.mfe-switch-hit{display:inline-flex;}
.mfe-check{position:relative;display:inline-grid;place-items:center;
flex:none;inline-size:1.5rem;block-size:1.5rem;}
.mfe-check input{appearance:none;margin:0;inline-size:100%;block-size:100%;
border-radius:7px;background:var(--mf-card-bg);cursor:pointer;
box-shadow:0 0 0 1.5px var(--mf-fg-2),var(--mf-shadow-1),var(--mf-hl);
transition:background var(--mf-fast) var(--mf-ease),
transform .12s var(--mf-ease);}
.mfe-check input:hover:not(:checked):not(:indeterminate){
box-shadow:0 0 0 2px var(--mfe-hover),var(--mf-shadow-1);}
.mfe-check input:active{transform:scale(.88);}
.mfe-check input:checked,.mfe-check input:indeterminate{
background:var(--mf-accent);box-shadow:0 0 0 1.5px var(--mf-accent),
var(--mf-shadow-1);}
.mfe-check::after{content:"";position:absolute;inline-size:.4375rem;
block-size:.8125rem;border:solid var(--mf-ink);border-width:0 2.5px 2.5px 0;
transform:rotate(45deg) scale(0);margin-block-end:3px;pointer-events:none;
transition:transform .2s cubic-bezier(.34,1.56,.64,1);}
.mfe-check:has(input:checked)::after{transform:rotate(45deg) scale(1);}
.mfe-check:has(input:indeterminate)::after{border-width:0 0 2.5px 0;
inline-size:.75rem;block-size:0;transform:scale(1);margin:0;}
.mfe-seg{position:relative;display:inline-grid;grid-auto-flow:column;
grid-auto-columns:1fr;padding:4px;border-radius:var(--mf-r3);
background:var(--mf-surface);box-shadow:inset 0 0 0 1px var(--mf-hair),
inset 0 1px 3px oklch(var(--mf-shade) / .12);max-inline-size:100%;}
.mfe-seg::before{content:"";position:absolute;inset-block:4px;
inset-inline-start:calc(4px + var(--i) * (100% - 8px) / var(--n));
inline-size:calc((100% - 8px) / var(--n));border-radius:var(--mf-r2);
background:var(--mf-card-bg);box-shadow:var(--mf-shadow-2),var(--mf-hl);
transition:inset-inline-start .28s cubic-bezier(.34,1.3,.64,1);}
.mfe-seg label{position:relative;display:grid;place-items:center;
min-block-size:var(--mf-target);min-inline-size:var(--mf-target);
padding-inline:18px;border-radius:var(--mf-r2);cursor:pointer;
font-weight:620;font-size:.9375rem;color:var(--mf-fg-2);
transition:color var(--mf-fast) var(--mf-ease);}
.mfe-seg label:hover{color:var(--mf-fg);background:color-mix(in oklch,
var(--mf-fg) 7%,transparent);}
.mfe-seg label:has(input:checked):hover{background:transparent;}
.mfe-seg input{position:absolute;opacity:0;inset:0;margin:0;cursor:pointer;}
.mfe-seg label:has(input:checked){color:var(--mf-fg);}
.mfe-seg label:has(input:focus-visible){outline:3px solid var(--mf-focus);
outline-offset:1px;}
.mfe-range{display:grid;gap:6px;max-inline-size:26rem;
grid-template-columns:minmax(0,1fr);--mfe-dir:to right;}
.mfe-range-top{display:flex;justify-content:space-between;
align-items:baseline;gap:12px;}
.mfe-range output{font-weight:700;font-size:1.125rem;
font-variant-numeric:tabular-nums;unicode-bidi:isolate;}
.mfe-range input{appearance:none;inline-size:100%;block-size:var(--mf-target);
background:transparent;margin:0;cursor:pointer;}
.mfe-range input::-webkit-slider-runnable-track{block-size:8px;
border-radius:99px;box-shadow:inset 0 1px 2px oklch(var(--mf-shade) / .2);
background:linear-gradient(var(--mfe-dir),var(--mf-accent) var(--mfe-p),
var(--mf-rule) var(--mfe-p));}
.mfe-range input::-webkit-slider-thumb{appearance:none;inline-size:1.75rem;
block-size:1.75rem;margin-block-start:-10px;border-radius:50%;
background:var(--mf-paper);box-shadow:0 0 0 1px var(--mf-rule),
var(--mf-shadow-3);transition:transform .15s cubic-bezier(.34,1.56,.64,1);}
.mfe-range input:is(:hover,:active)::-webkit-slider-thumb{
transform:scale(1.12);}
.mfe-range input:active::-webkit-slider-thumb{box-shadow:0 0 0 6px
var(--mf-glow),var(--mf-shadow-3);}
.mfe-range input:focus-visible{outline:3px solid transparent;}
.mfe-range input:focus-visible::-webkit-slider-thumb{box-shadow:0 0 0 3px
var(--mf-focus),var(--mf-shadow-3);}
[dir="rtl"] .mfe-range{--mfe-dir:to left;}
.mfe-step{display:inline-flex;align-items:center;padding:4px;gap:4px;
border-radius:var(--mf-r3);background:var(--mf-card-bg);justify-self:start;
box-shadow:0 0 0 1px var(--mf-rule),var(--mf-shadow-1),var(--mf-hl);}
.mfe-step button{inline-size:var(--mf-target);block-size:var(--mf-target);
border:0;background:var(--mf-surface);color:inherit;
font:620 1.375rem/1 var(--mf-font);cursor:pointer;border-radius:var(--mf-r2);
transition:background var(--mf-fast) var(--mf-ease),
transform .12s var(--mf-ease);}
.mfe-step button:hover:not(:disabled){background:var(--mf-accent);
color:var(--mf-on-accent);}
.mfe-step button:active:not(:disabled){transform:scale(.92);}
.mfe-step button:disabled{opacity:.35;cursor:not-allowed;}
.mfe-step output{min-inline-size:3.25rem;text-align:center;font-weight:700;
font-size:1.25rem;font-variant-numeric:tabular-nums;overflow:hidden;}
.mfe-step output span{display:block;animation:mfe-roll .22s var(--mf-ease);}
@keyframes mfe-roll{from{transform:translateY(55%);opacity:0}}
@media (prefers-reduced-motion:reduce){.mfe-switch::before,.mfe-switch::after,
.mfe-check input,.mfe-check::after,.mfe-seg::before,.mfe-seg label,
.mfe-step button,.mfe-range input::-webkit-slider-thumb{transition:none}
.mfe-step output span{animation:none}}
`;
