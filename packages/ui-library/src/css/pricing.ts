export const CSS_PRICING = `
.mf-plans{align-items:stretch;
grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr));}
.mf-plan{display:flex;flex-direction:column;align-items:flex-start;
gap:calc(var(--mf-space)*2);position:relative;overflow:hidden;
padding:calc(var(--mf-space)*4);}
.mf-plan .mf-muted{font-size:.9375rem;}
.mf-plan-featured{background:var(--mf-bg);border-color:var(--mf-hair);
background-image:radial-gradient(22rem 14rem at 50% -2rem,var(--mf-glow),
transparent 70%);box-shadow:var(--mf-shadow-3),var(--mf-hl);}
.mf-plan-featured .mf-btn-primary{background-color:var(--mf-accent);
color:var(--mf-on-accent);
border-color:color-mix(in oklab,var(--mf-accent) 72%,var(--mf-ink));}
@media (min-width:60rem){.mf-plan-featured{margin-block:-12px;
padding-block:calc(var(--mf-space)*5.5);}}
.mf-price{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;}
.mf-price strong{font-size:2.5rem;line-height:1.05;font-weight:760;
letter-spacing:-0.04em;font-variant-numeric:tabular-nums;}
.mf-root[lang="ar"] .mf-price strong{letter-spacing:0;}
.mf-ticks{display:grid;gap:12px;padding-block-start:calc(var(--mf-space)*2);
border-block-start:1px solid var(--mf-hair);inline-size:100%;}
.mf-ticks li{display:flex;gap:12px;align-items:flex-start;font-size:.9375rem;}
.mf-ticks .mf-icon{inline-size:20px;block-size:20px;padding:3px;
border-radius:50%;margin-block-start:.15em;
background:color-mix(in oklab,var(--mf-accent) 30%,transparent);
color:var(--mf-fg);}
.mf-plan-featured .mf-ticks .mf-icon{background:var(--mf-accent);
color:var(--mf-on-accent);}
.mf-plan .mf-btn{margin-block-start:auto;align-self:stretch;}
.mf-scroll{position:relative;overflow-x:auto;border:1px solid var(--mf-hair);
border-radius:var(--mf-r3);background:var(--mf-card-bg);
box-shadow:var(--mf-shadow-2),var(--mf-hl);}
.mf-table{inline-size:100%;border-collapse:collapse;min-inline-size:34rem;}
.mf-table th,.mf-table td{padding:16px 20px;text-align:start;
border-block-end:1px solid var(--mf-hair);}
.mf-table tbody tr:last-child>*{border-block-end:0;}
.mf-table thead th{background:var(--mf-surface);font-size:.8125rem;
font-weight:700;letter-spacing:.04em;text-transform:uppercase;
color:var(--mf-fg-2);}
.mf-root[lang="ar"] .mf-table thead th{letter-spacing:0;text-transform:none;
font-size:.9375rem;}
.mf-table tbody th{font-weight:600;}
.mf-table tbody tr{transition:background-color var(--mf-fast) var(--mf-ease);}
.mf-table tbody tr:hover{background:var(--mf-surface);}
.mf-table .mf-icon{vertical-align:middle;inline-size:22px;block-size:22px;
padding:3px;border-radius:50%;background:var(--mf-accent);
color:var(--mf-on-accent);}
.mf-table .mf-icon:has(path[d="M5 12h14"]){background:var(--mf-surface);
color:var(--mf-fg-2);box-shadow:inset 0 0 0 1px var(--mf-hair);}
.mf-builder fieldset{display:grid;gap:4px;max-inline-size:38rem;padding:0;}
.mf-builder .mf-card{padding:calc(var(--mf-space)*3.5);}
.mf-builder legend{font-weight:700;padding-inline:var(--mf-space);
font-size:1.0625rem;font-variant-numeric:tabular-nums;}
.mf-builder .mf-check{padding:6px 4px;
border-block-end:1px solid var(--mf-hair);}
.mf-check{display:flex;align-items:center;gap:12px;
min-block-size:var(--mf-target);cursor:pointer;}
.mf-check span:nth-of-type(1){flex:1;font-weight:500;}
.mf-check .mf-muted{font-variant-numeric:tabular-nums;font-size:.9375rem;}
.mf-total{font-size:1.5rem;font-weight:700;margin-block:calc(var(--mf-space)*2)
var(--mf-space);display:flex;justify-content:space-between;align-items:baseline;
letter-spacing:-0.02em;font-variant-numeric:tabular-nums;}
`;
