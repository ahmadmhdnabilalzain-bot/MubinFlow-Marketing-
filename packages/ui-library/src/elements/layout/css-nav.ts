/** Navigation and accordion: a floating dock, a numbered rail, and a
 * stack accordion. Logical properties only; no svg, no picture. */
export const CSS_EL_NAV = `
.mfe-dock{display:inline-block;max-inline-size:100%;padding:4px;
border-radius:99px;background:var(--mf-card-bg);
box-shadow:0 0 0 1px var(--mf-hair),var(--mf-shadow-2),var(--mf-hl);}
.mfe-dock ul{position:relative;display:grid;grid-auto-flow:column;
grid-auto-columns:minmax(0,1fr);margin:0;padding:0;list-style:none;}
.mfe-dock ul::before{content:"";position:absolute;inset-block:0;
inset-inline-start:calc(var(--i) * 100% / var(--n));
inline-size:calc(100% / var(--n));border-radius:99px;
background:color-mix(in oklch,var(--mf-accent) 24%,var(--mf-card-bg));
box-shadow:0 0 0 1px color-mix(in oklch,var(--mf-accent) 55%,transparent);
transition:inset-inline-start .32s cubic-bezier(.34,1.3,.64,1);}
.mfe-dock a{position:relative;display:grid;place-items:center;
min-block-size:var(--mf-target);padding-inline:14px;border-radius:99px;
color:var(--mf-fg-2);font-weight:620;font-size:.9375rem;
text-decoration:none;text-align:center;
transition:color var(--mf-fast) var(--mf-ease);}
.mfe-dock a:hover{color:var(--mf-fg);}
.mfe-dock a[aria-current]{color:var(--mf-fg);}
.mfe-dock a:focus-visible{outline:3px solid var(--mf-focus);
outline-offset:1px;}
.mfe-rail{max-inline-size:16rem;}
.mfe-rail ol{margin:0;padding:0;list-style:none;display:grid;}
.mfe-rail li{position:relative;}
.mfe-rail li+li{border-block-start:.5px solid var(--mf-hair);}
.mfe-rail a{display:flex;align-items:center;gap:14px;
min-block-size:var(--mf-target);padding-block:8px;color:var(--mf-fg-2);
font-weight:560;text-decoration:none;
transition:color var(--mf-fast) var(--mf-ease),
transform var(--mf-fast) var(--mf-ease);}
.mfe-rail a:hover{color:var(--mf-fg);transform:translateX(2px);}
[dir="rtl"] .mfe-rail a:hover{transform:translateX(-2px);}
.mfe-rail a[aria-current]{color:var(--mf-fg);font-weight:700;}
.mfe-rail-n{display:inline-grid;place-items:center;flex:none;
inline-size:1.75rem;block-size:1.75rem;border-radius:50%;
font-variant-numeric:tabular-nums;font-size:.8125rem;
box-shadow:inset 0 0 0 1px var(--mf-rule);
transition:background var(--mf-fast) var(--mf-ease);}
.mfe-rail a[aria-current] .mfe-rail-n{background:var(--mf-accent);
color:var(--mf-on-accent);box-shadow:none;}
.mfe-rail a:focus-visible{outline:3px solid var(--mf-focus);
outline-offset:2px;border-radius:8px;}
.mfe-acc{display:grid;max-inline-size:36rem;}
.mfe-acc-row+.mfe-acc-row{border-block-start:.5px solid var(--mf-hair);}
.mfe-acc h3{margin:0;font-size:1rem;}
.mfe-acc button{display:flex;align-items:center;justify-content:
space-between;gap:16px;inline-size:100%;min-block-size:3.5rem;border:0;
padding-block:12px;padding-inline:0;background:none;color:var(--mf-fg);
font:inherit;font-weight:650;text-align:start;cursor:pointer;}
.mfe-acc button:focus-visible{outline:3px solid var(--mf-focus);
outline-offset:2px;border-radius:8px;}
.mfe-acc button i{position:relative;flex:none;inline-size:.875rem;
block-size:.875rem;}
.mfe-acc button i::before,.mfe-acc button i::after{content:"";
position:absolute;inset-inline:0;inset-block-start:calc(50% - 1px);
block-size:2px;border-radius:2px;background:var(--mf-fg-2);
transition:transform .26s var(--mf-ease);}
.mfe-acc button i::after{transform:rotate(90deg);}
.mfe-acc-row[data-open="true"] button i::after{transform:rotate(0);}
.mfe-acc-body{display:grid;grid-template-rows:0fr;
transition:grid-template-rows .3s var(--mf-ease);}
.mfe-acc-row[data-open="true"] .mfe-acc-body{grid-template-rows:1fr;}
.mfe-acc-body p{min-block-size:0;overflow:hidden;margin:0;
color:var(--mf-fg-2);line-height:1.65;opacity:0;
transition:opacity .25s var(--mf-ease);}
.mfe-acc-row[data-open="true"] .mfe-acc-body p{opacity:1;
padding-block-end:16px;}
@media (prefers-reduced-motion:reduce){.mfe-dock ul::before,.mfe-dock a,
.mfe-rail a,.mfe-acc button i::before,.mfe-acc button i::after,
.mfe-acc-body,.mfe-acc-body p{transition:none}
.mfe-rail a:hover{transform:none}}
`;
