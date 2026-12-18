export const CSS_CTA = `
.mf-accordion{display:grid;gap:10px;max-inline-size:52rem;}
.mf-acc-item{background:var(--mf-card-bg);border:1px solid var(--mf-hair);
border-radius:var(--mf-r3);box-shadow:var(--mf-shadow-1),var(--mf-hl);
overflow:hidden;transition:box-shadow var(--mf-fast) var(--mf-ease),
border-color var(--mf-fast) var(--mf-ease);}
.mf-acc-item:hover{border-color:var(--mf-rule);box-shadow:var(--mf-shadow-2);}
.mf-acc-item:has(button[aria-expanded="true"]){border-color:var(--mf-rule);}
.mf-acc-item .mf-h{font-size:1.0625rem;letter-spacing:-0.01em;}
.mf-root[lang="ar"] .mf-acc-item .mf-h{letter-spacing:0;}
.mf-acc-item button{display:flex;inline-size:100%;align-items:center;
justify-content:space-between;gap:calc(var(--mf-space)*2);
min-block-size:3.75rem;
padding:14px calc(var(--mf-space)*2.5);font:inherit;font-weight:600;
text-align:start;cursor:pointer;background:transparent;color:inherit;
border:0;}
.mf-acc-item button .mf-icon{inline-size:28px;block-size:28px;padding:5px;
border-radius:50%;background:var(--mf-surface);border:1px solid var(--mf-hair);
transition:background-color var(--mf-fast) var(--mf-ease);}
.mf-acc-item button[aria-expanded="true"] .mf-icon{
background:var(--mf-accent);color:var(--mf-on-accent);
border-color:transparent;}
.mf-acc-item [role="region"]{padding:0 calc(var(--mf-space)*2.5)
calc(var(--mf-space)*2.5);max-inline-size:62ch;}
.mf-faq{display:grid;gap:calc(var(--mf-space)*3) calc(var(--mf-space)*8);}
@media (min-width:56rem){
.mf-faq{grid-template-columns:minmax(0,.75fr) minmax(0,1.25fr);
align-items:start;}
.mf-faq .mf-section-head{position:sticky;inset-block-start:var(--mf-space);
margin:0;}}
.mf-cta-band,.mf-cta-split{position:relative;isolation:isolate;
overflow:hidden;margin:calc(var(--mf-space)*3) var(--mf-pad);
border-radius:calc(var(--mf-r3)*1.5);}
.mf-cta-band::before,.mf-cta-split::before{content:"";position:absolute;
inset:0;z-index:-1;pointer-events:none;
background-image:linear-gradient(45deg,color-mix(in oklab,var(--mf-ink) 14%,
transparent) 1px,transparent 1px),linear-gradient(-45deg,color-mix(in oklab,
var(--mf-ink) 14%,transparent) 1px,transparent 1px);
background-size:30px 30px;
-webkit-mask-image:radial-gradient(70% 90% at 50% 0%,oklch(0 0 0),transparent);
mask-image:radial-gradient(70% 90% at 50% 0%,oklch(0 0 0),transparent);}
.mf-cta-band{padding:calc(var(--mf-block)*.9) var(--mf-gutter);
background:var(--mf-accent);color:var(--mf-on-accent);text-align:center;
box-shadow:var(--mf-shadow-2),inset 0 1px 0 oklch(1 0 0 / .4);}
.mf-cta-band>div{max-inline-size:46rem;margin-inline:auto;display:grid;
gap:calc(var(--mf-space)*2.5);justify-items:center;}
.mf-cta-band .mf-lede{color:inherit;margin:0;opacity:.88;}
.mf-cta-band .mf-btn:not(.mf-btn-primary){background-color:oklch(1 0 0 / .45);
color:var(--mf-on-accent);border-color:oklch(0.194 0.016 256.8 / .28);}
.mf-cta-band :focus-visible{outline-color:var(--mf-on-accent);}
.mf-cta-band .mf-actions{justify-content:center;}
.mf-cta-split{display:grid;gap:calc(var(--mf-space)*4);align-items:center;
padding:calc(var(--mf-space)*5);border:1px solid var(--mf-hair);
box-shadow:var(--mf-shadow-3);
background-image:radial-gradient(36rem 20rem at 85% 0%,var(--mf-glow),
transparent 70%);}
.mf-cta-split>div:first-child{display:grid;gap:calc(var(--mf-space)*2.5);
justify-items:start;}
.mf-cta-split .mf-lede{color:var(--mf-fg-2);margin:0;}
.mf-cta-split .mf-btn-primary{background-color:var(--mf-accent);
color:var(--mf-on-accent);
border-color:color-mix(in oklab,var(--mf-accent) 72%,var(--mf-ink));}
.mf-cta-art{border-radius:var(--mf-r3);overflow:hidden;aspect-ratio:16/9;
border:1px solid var(--mf-hair);box-shadow:var(--mf-shadow-2);}
@media (min-width:52rem){.mf-cta-split{grid-template-columns:1.2fr .8fr;}}
.mf-sticky{position:sticky;inset-block-end:0;z-index:15;display:flex;
gap:var(--mf-space);padding:var(--mf-space) var(--mf-pad);
background:color-mix(in oklab,var(--mf-bg) 88%,transparent);
-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);
border-block-start:1px solid var(--mf-hair);align-items:center;
justify-content:space-between;flex-wrap:wrap;
box-shadow:0 -12px 32px -20px oklch(var(--mf-shade) / .35);}
.mf-sticky p{font-weight:600;}
`;
