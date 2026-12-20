/** Controls: switch, checkbox, segmented control, range, stepper. */
export const CSS_EL_CONTROLS = `
.mfe-row{display:flex;align-items:center;gap:12px;min-block-size:
var(--mf-target);cursor:pointer;}
.mfe-switch{position:relative;flex:none;inline-size:3.25rem;
block-size:var(--mf-target);border:0;padding:0;background:none;cursor:pointer;}
.mfe-switch::before{content:"";position:absolute;inset-inline:0;
inset-block:calc(50% - .875rem);border-radius:99px;background:var(--mf-rule);
transition:background var(--mf-fast) var(--mf-ease);}
.mfe-switch::after{content:"";position:absolute;
inset-block-start:calc(50% - .6875rem);inset-inline-start:3px;
inline-size:1.375rem;block-size:1.375rem;
border-radius:50%;background:var(--mf-paper);box-shadow:var(--mf-shadow-1);
transition:inset-inline-start var(--mf-fast) var(--mf-ease);}
.mfe-switch[aria-checked="true"]::before{background:var(--mf-accent);}
.mfe-switch[aria-checked="true"]::after{inset-inline-start:calc(100% - 1.375rem
- 3px);background:var(--mf-ink);}
.mfe-switch:disabled{opacity:.5;cursor:not-allowed;}
.mfe-switch:focus-visible{outline:3px solid var(--mf-focus);outline-offset:2px;
border-radius:99px;}
.mfe-check{position:relative;display:inline-grid;place-items:center;
flex:none;inline-size:1.375rem;block-size:1.375rem;}
.mfe-check input{appearance:none;margin:0;inline-size:100%;block-size:100%;
border-radius:var(--mf-r1);background:var(--mf-card-bg);cursor:pointer;
box-shadow:0 0 0 1.5px var(--mf-fg-2),var(--mf-hl);
transition:background var(--mf-fast) var(--mf-ease);}
.mfe-check input:checked,.mfe-check input:indeterminate{
background:var(--mf-accent);box-shadow:0 0 0 1.5px var(--mf-accent);}
.mfe-check::after{content:"";position:absolute;inline-size:.375rem;
block-size:.7rem;border:solid var(--mf-ink);border-width:0 2.5px 2.5px 0;
transform:rotate(45deg) scale(0);margin-block-end:2px;pointer-events:none;
transition:transform var(--mf-fast) var(--mf-ease);}
.mfe-check:has(input:checked)::after{transform:rotate(45deg) scale(1);}
.mfe-check:has(input:indeterminate)::after{border-width:0 0 2.5px 0;
inline-size:.7rem;block-size:0;transform:scale(1);margin:0;}
.mfe-seg{display:inline-flex;padding:4px;gap:2px;border-radius:var(--mf-r3);
background:var(--mf-surface);box-shadow:inset 0 0 0 1px var(--mf-hair);
max-inline-size:100%;}
.mfe-seg label{position:relative;display:grid;place-items:center;
min-block-size:var(--mf-target);min-inline-size:var(--mf-target);
padding-inline:16px;
border-radius:var(--mf-r2);cursor:pointer;font-weight:600;
font-size:.9375rem;color:var(--mf-fg-2);
transition:background var(--mf-fast) var(--mf-ease),
color var(--mf-fast) var(--mf-ease);}
.mfe-seg input{position:absolute;opacity:0;inset:0;margin:0;cursor:pointer;}
.mfe-seg label:has(input:checked){background:var(--mf-card-bg);
color:var(--mf-fg);box-shadow:var(--mf-shadow-1),var(--mf-hl);}
.mfe-seg label:has(input:focus-visible){outline:3px solid var(--mf-focus);
outline-offset:2px;}
.mfe-range{display:grid;gap:10px;max-inline-size:26rem;
grid-template-columns:minmax(0,1fr);}
.mfe-range-top{display:flex;justify-content:space-between;
align-items:baseline;gap:12px;}
.mfe-range output{font-weight:700;font-variant-numeric:tabular-nums;
unicode-bidi:isolate;}
.mfe-range input{appearance:none;inline-size:100%;block-size:var(--mf-target);
background:transparent;margin:0;cursor:pointer;}
.mfe-range input::-webkit-slider-runnable-track{block-size:6px;
border-radius:99px;background:linear-gradient(var(--mfe-dir,to right),
var(--mf-accent) var(--mfe-p),var(--mf-rule) var(--mfe-p));}
.mfe-range input::-webkit-slider-thumb{appearance:none;inline-size:1.5rem;
block-size:1.5rem;margin-block-start:-9px;border-radius:50%;
background:var(--mf-paper);box-shadow:0 0 0 2px var(--mf-ink),
var(--mf-shadow-2);}
.mfe-range input:focus-visible{outline:3px solid var(--mf-focus);
outline-offset:2px;border-radius:var(--mf-r1);}
[dir="rtl"] .mfe-range input{--mfe-dir:to left;}
.mfe-step{justify-self:start;display:inline-flex;align-items:center;
border-radius:var(--mf-r3);
background:var(--mf-card-bg);box-shadow:0 0 0 1px var(--mf-rule),var(--mf-hl);}
.mfe-step button{inline-size:var(--mf-target);block-size:var(--mf-target);
border:0;background:transparent;color:inherit;font:600 1.25rem/1 var(--mf-font);
cursor:pointer;border-radius:var(--mf-r2);
transition:background var(--mf-fast) var(--mf-ease);}
.mfe-step button:hover:not(:disabled){background:var(--mf-surface);}
.mfe-step button:disabled{opacity:.35;cursor:not-allowed;}
.mfe-step output{min-inline-size:3rem;text-align:center;font-weight:700;
font-variant-numeric:tabular-nums;}
@media (prefers-reduced-motion:reduce){.mfe-switch::before,.mfe-switch::after,
.mfe-check input,.mfe-check::after,.mfe-seg label,.mfe-step button{
transition:none}}
`;
