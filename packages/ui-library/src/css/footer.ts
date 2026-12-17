export const CSS_FOOTER = `
.mf-footer{background:var(--mf-surface);padding:calc(var(--mf-block)*.8) 
var(--mf-gutter) calc(var(--mf-space)*3);
border-block-start:1px solid var(--mf-rule);}
.mf-footer-top,.mf-footer-legal{max-inline-size:72rem;margin-inline:auto;}
.mf-footer-top{display:grid;gap:calc(var(--mf-space)*5);}
.mf-footer-cols{display:grid;gap:calc(var(--mf-space)*3);
grid-template-columns:repeat(auto-fit,minmax(9rem,1fr));}
.mf-foot-h{font-size:1rem;font-weight:700;margin-block-end:var(--mf-space);}
.mf-footer a{display:inline-flex;align-items:center;
min-block-size:var(--mf-target);
min-inline-size:var(--mf-target);}
.mf-footer-legal{display:flex;flex-wrap:wrap;
gap:var(--mf-space) calc(var(--mf-space)*3);
justify-content:space-between;align-items:center;
margin-block-start:calc(var(--mf-space)*4);
padding-block-start:calc(var(--mf-space)*2);
border-block-start:1px solid var(--mf-rule);
font-size:.9375rem;color:var(--mf-fg-2);}
.mf-footer-legal ul,.mf-footer-min ul{display:flex;flex-wrap:wrap;
gap:0 calc(var(--mf-space)*3);}
.mf-footer-min{display:flex;flex-wrap:wrap;align-items:center;
justify-content:space-between;
gap:var(--mf-space) calc(var(--mf-space)*4);}
@media (min-width:52rem){.mf-footer-top{grid-template-columns:1fr 2fr;}}
.mf-cookie{position:fixed;inset-inline:var(--mf-space);
inset-block-end:var(--mf-space);
z-index:30;display:flex;flex-wrap:wrap;gap:var(--mf-space) 
calc(var(--mf-space)*3);
align-items:center;justify-content:space-between;
padding:calc(var(--mf-space)*2) calc(var(--mf-space)*3);
background:var(--mf-bg);color:var(--mf-fg);border:2px solid var(--mf-fg);
border-radius:var(--mf-r3);max-inline-size:60rem;margin-inline:auto;}
.mf-cookie p{flex:1 1 20rem;}
.mf-cookie a{display:inline-block;padding-block:12px;}
.mf-gallery-page .mf-cookie,.mf-static .mf-cookie{position:static;}
`;
