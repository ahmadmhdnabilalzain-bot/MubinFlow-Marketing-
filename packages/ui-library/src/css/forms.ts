import { SVG_CHECK_INK, SVG_CHEVRON_DOWN } from "./svg";

export const CSS_FORMS = `
.mf-form{display:grid;gap:calc(var(--mf-space)*2.5);max-inline-size:40rem;
padding:calc(var(--mf-space)*4);}
.mf-field{display:grid;gap:8px;}
.mf-field label{font-weight:600;font-size:.9375rem;letter-spacing:-0.005em;}
.mf-hint,.mf-error{font-size:.875rem;color:var(--mf-fg-2);}
.mf-error{color:var(--mf-fg);font-weight:600;display:flex;gap:6px;
align-items:center;}
.mf-error::before{content:"!";display:inline-grid;place-items:center;
inline-size:16px;block-size:16px;border-radius:50%;font-size:.6875rem;
background:var(--mf-fg);color:var(--mf-bg);flex:none;}
[role="status"]:empty{position:absolute;}
.mf-input-wrap{position:relative;display:flex;align-items:center;}
.mf-input-wrap>.mf-icon{position:absolute;inset-inline-start:14px;
color:var(--mf-fg-2);pointer-events:none;}
.mf-input-wrap>.mf-input{padding-inline-start:42px;}
.mf-input-wrap:focus-within>.mf-icon{color:var(--mf-fg);}
textarea.mf-input{resize:vertical;min-block-size:8rem;}
select.mf-input{appearance:none;padding-inline-end:40px;
background-image:${SVG_CHEVRON_DOWN};
background-repeat:no-repeat;background-size:18px;
background-position:right 12px center;}
[dir="rtl"] select.mf-input{background-position:left 12px center;}
.mf-radios{border:0;padding:0;margin:0;display:grid;gap:8px;}
.mf-radios legend{font-weight:600;font-size:.9375rem;padding:0;
margin-block-end:10px;}
.mf-radios .mf-check{padding-inline:14px;border:1px solid var(--mf-hair);
border-radius:var(--mf-r2);background:var(--mf-card-bg);cursor:pointer;
box-shadow:var(--mf-shadow-1);
transition:border-color var(--mf-fast) var(--mf-ease),
background-color var(--mf-fast) var(--mf-ease);}
.mf-radios .mf-check:hover{border-color:var(--mf-fg-2);}
.mf-radios .mf-check:has(input:checked){border-color:var(--mf-fg);
background:color-mix(in oklab,var(--mf-accent) 16%,var(--mf-card-bg));}
.mf-check input{appearance:none;margin:0;flex:none;inline-size:20px;
block-size:20px;border:1px solid var(--mf-rule);border-radius:6px;
background:var(--mf-card-bg);display:inline-grid;place-items:center;
box-shadow:inset 0 1px 2px oklch(var(--mf-shade) / .12);cursor:pointer;}
.mf-check input:checked{background-color:var(--mf-accent);
border-color:color-mix(in oklab,var(--mf-accent) 60%,var(--mf-ink));
background-image:${SVG_CHECK_INK};
background-size:14px;background-position:center;background-repeat:no-repeat;}
.mf-radios .mf-check input{border-radius:50%;}
.mf-radios .mf-check input:checked{background-image:radial-gradient(
circle,var(--mf-on-accent) 0 3.5px,transparent 4px);}
.mf-inline-form{display:flex;flex-wrap:wrap;gap:var(--mf-space);align-items:end;
max-inline-size:36rem;}
.mf-inline-form .mf-field{flex:1 1 16rem;}
.mf-inline-form .mf-btn{min-inline-size:8rem;}
.mf-news{display:grid;gap:0 calc(var(--mf-space)*8);align-items:start;}
.mf-news>.mf-hint{margin-block-start:calc(var(--mf-space)*1.5);}
@media (min-width:56rem){
.mf-section:has(>.mf-form){display:grid;gap:calc(var(--mf-space)*8);
grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);align-items:start;}
.mf-section:has(>.mf-form) .mf-section-head{position:sticky;
inset-block-start:var(--mf-space);margin:0;}
.mf-section:has(>.mf-form)>.mf-form{max-inline-size:none;}
.mf-news{grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);}
.mf-news .mf-section-head{grid-row:span 3;margin:0;}
.mf-news>:not(.mf-section-head){grid-column:2;}}
.mf-news>*{max-inline-size:none;}
.mf-wa{display:flex;flex-wrap:wrap;align-items:center;
gap:calc(var(--mf-space)*3);justify-content:space-between;
padding:calc(var(--mf-space)*4);position:relative;overflow:hidden;
background-image:radial-gradient(40rem 14rem at 0% 0%,var(--mf-glow),
transparent 70%);}
.mf-wa>.mf-icon{inline-size:56px;block-size:56px;padding:14px;
border-radius:var(--mf-r3);background:var(--mf-accent);
color:var(--mf-on-accent);box-shadow:0 8px 20px -8px var(--mf-accent),
inset 0 1px 0 color-mix(in oklch,var(--mf-paper) 55%,transparent);}
.mf-wa>div{flex:1 1 16rem;display:grid;gap:4px;}
.mf-wa-h{font-size:var(--mf-fs-h3);}
.mf-wa-num{font-weight:700;font-size:1.125rem;unicode-bidi:isolate;
text-align:start;font-variant-numeric:tabular-nums;}
[dir="rtl"] .mf-wa-num{text-align:end;}
`;
