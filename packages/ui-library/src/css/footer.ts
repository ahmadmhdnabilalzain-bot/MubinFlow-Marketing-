export const CSS_FOOTER = `
.mf-footer{background:var(--mf-surface);
padding:calc(var(--mf-block)*.8) var(--mf-gutter) calc(var(--mf-space)*3);
border-block-start:1px solid var(--mf-hair);position:relative;}
.mf-footer::before{content:"";position:absolute;inset-inline:0;
inset-block-start:0;block-size:1px;background:linear-gradient(90deg,transparent,
var(--mf-accent),transparent);opacity:.7;}
.mf-footer-top,.mf-footer-legal{max-inline-size:72rem;margin-inline:auto;}
.mf-footer-top{display:grid;gap:calc(var(--mf-space)*5);}
.mf-footer-top>div:first-child{display:grid;gap:10px;align-content:start;
max-inline-size:22rem;}
.mf-footer-cols{display:grid;gap:calc(var(--mf-space)*3);
grid-template-columns:repeat(auto-fit,minmax(9rem,1fr));}
.mf-foot-h{font-size:.8125rem;font-weight:700;letter-spacing:.04em;
text-transform:uppercase;color:var(--mf-fg-2);margin-block-end:6px;}
.mf-root[lang="ar"] .mf-foot-h{letter-spacing:0;text-transform:none;
font-size:.9375rem;}
.mf-footer a{display:inline-flex;align-items:center;
min-block-size:var(--mf-target);min-inline-size:var(--mf-target);
font-size:.9375rem;text-decoration:none;}
.mf-footer-cols a{color:var(--mf-fg-2);
transition:color var(--mf-fast) var(--mf-ease);}
.mf-footer-cols a:hover{color:var(--mf-fg);text-decoration:underline;
text-underline-offset:4px;text-decoration-color:var(--mf-accent);
text-decoration-thickness:2px;}
.mf-footer-legal{display:flex;flex-wrap:wrap;gap:var(--mf-space)
calc(var(--mf-space)*3);justify-content:space-between;align-items:center;
margin-block-start:calc(var(--mf-space)*4);
padding-block-start:calc(var(--mf-space)*2);
border-block-start:1px solid var(--mf-hair);font-size:.875rem;
color:var(--mf-fg-2);}
.mf-footer-legal ul,.mf-footer-min ul{display:flex;flex-wrap:wrap;
gap:0 calc(var(--mf-space)*3);}
.mf-footer-min{display:flex;flex-wrap:wrap;align-items:center;
justify-content:space-between;gap:var(--mf-space) calc(var(--mf-space)*4);
padding-block:calc(var(--mf-space)*3);}
@media (min-width:52rem){.mf-footer-top{grid-template-columns:1fr 2fr;}}
.mf-cookie{position:fixed;inset-inline:var(--mf-space);
inset-block-end:var(--mf-space);z-index:30;display:flex;flex-wrap:wrap;
gap:var(--mf-space) calc(var(--mf-space)*3);align-items:center;
justify-content:space-between;padding:calc(var(--mf-space)*2.5)
calc(var(--mf-space)*3);background:var(--mf-card-bg);color:var(--mf-fg);
border:1px solid var(--mf-hair);border-radius:var(--mf-r3);
max-inline-size:60rem;margin-inline:auto;
box-shadow:var(--mf-shadow-3),var(--mf-hl);}
.mf-cookie p{flex:1 1 20rem;font-size:.9375rem;}
.mf-cookie a{display:inline-flex;align-items:center;
min-block-size:var(--mf-target);font-weight:600;}
.mf-gallery-page .mf-cookie,.mf-static .mf-cookie{position:static;
margin:calc(var(--mf-space)*3) var(--mf-pad);}
`;
