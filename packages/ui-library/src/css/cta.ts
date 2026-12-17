export const CSS_CTA = `
.mf-accordion{border-block-start:1px solid var(--mf-rule);}
.mf-acc-item{border-block-end:1px solid var(--mf-rule);}
.mf-acc-item .mf-h{font-size:1.125rem;letter-spacing:0;}
.mf-acc-item button{display:flex;inline-size:100%;align-items:center;
justify-content:space-between;gap:var(--mf-space);min-block-size:3.5rem;
padding:12px 4px;font:inherit;font-weight:600;text-align:start;cursor:pointer;
background:transparent;color:inherit;border:0;}
.mf-acc-item button:hover{background:var(--mf-surface);}
.mf-acc-item [role="region"]{padding:0 4px calc(var(--mf-space)*2);
max-inline-size:60ch;}
.mf-cta-band{padding:var(--mf-block) var(--mf-gutter);
background:var(--mf-accent);
color:var(--mf-on-accent);text-align:center;}
.mf-cta-band>div{max-inline-size:48rem;margin-inline:auto;display:grid;
gap:calc(var(--mf-space)*2);justify-items:center;}
.mf-cta-band .mf-lede{color:inherit;margin:0;}
.mf-cta-band .mf-btn{border-color:var(--mf-on-accent);}
.mf-cta-band .mf-btn-primary{background:var(--mf-on-accent);
color:var(--mf-accent);}
.mf-cta-band .mf-btn:not(.mf-btn-primary){color:var(--mf-on-accent);}
.mf-cta-band .mf-btn:not(.mf-btn-primary):hover{background:transparent;
text-decoration:underline;}
.mf-cta-split{display:grid;gap:calc(var(--mf-space)*4);align-items:center;
padding:calc(var(--mf-space)*4);margin:calc(var(--mf-space)*4) var(--mf-pad);
background:var(--mf-fg);color:var(--mf-bg);border-radius:var(--mf-r3);}
.mf-cta-split>div:first-child{display:grid;gap:calc(var(--mf-space)*2);
justify-items:start;}
.mf-cta-split .mf-lede{color:inherit;opacity:.85;margin:0;}
.mf-cta-split .mf-btn{border-color:var(--mf-bg);}
.mf-cta-split .mf-btn-primary{background:var(--mf-accent);
color:var(--mf-on-accent);
border-color:var(--mf-accent);}
.mf-cta-split .mf-btn:not(.mf-btn-primary){color:var(--mf-bg);}
.mf-cta-split .mf-btn:not(.mf-btn-primary):hover{background:transparent;
text-decoration:underline;}
.mf-cta-art{border-radius:var(--mf-r2);overflow:hidden;aspect-ratio:16/9;}
@media (min-width:52rem){.mf-cta-split{grid-template-columns:1.2fr .8fr;}}
.mf-sticky{position:sticky;inset-block-end:0;z-index:15;display:flex;
gap:var(--mf-space);
padding:var(--mf-space) var(--mf-pad);background:var(--mf-bg);
border-block-start:2px solid var(--mf-fg);align-items:center;
justify-content:space-between;flex-wrap:wrap;}
.mf-sticky p{font-weight:600;}

.mf-cta-split :focus-visible{outline-color:var(--mf-accent);}
.mf-cta-band :focus-visible,.mf-announce :focus-visible{
outline-color:var(--mf-on-accent);}
.mf-cta-band .mf-actions{justify-content:center;}
`;
