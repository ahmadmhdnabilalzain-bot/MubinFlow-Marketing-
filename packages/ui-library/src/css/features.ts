export const CSS_FEATURES = `
.mf-feats{list-style:none;}
.mf-feats li{display:grid;gap:10px;align-content:start;}
.mf-feats li:hover{border-color:var(--mf-rule);}
.mf-feat-icon{display:inline-grid;place-items:center;inline-size:48px;
block-size:48px;border-radius:var(--mf-r2);margin-block-end:6px;
background:color-mix(in oklab,var(--mf-accent) 28%,var(--mf-card-bg));
color:var(--mf-fg);
border:1px solid color-mix(in oklab,var(--mf-accent) 60%,transparent);
box-shadow:var(--mf-shadow-1),inset 0 1px 0 oklch(1 0 0 / .35);}
.mf-bento{display:grid;gap:calc(var(--mf-space)*2);
grid-template-columns:repeat(auto-fit,minmax(min(100%,15rem),1fr));}
.mf-bento li{display:grid;gap:10px;align-content:start;overflow:hidden;
position:relative;}
.mf-bento-art{border-radius:var(--mf-r2);overflow:hidden;min-block-size:9rem;
border:1px solid var(--mf-hair);margin-block-start:auto;}
.mf-bento-lead{background-image:radial-gradient(28rem 16rem at 100% 0%,
var(--mf-glow),transparent 70%);border-color:transparent;}
.mf-bento-lead .mf-h{font-size:1.5rem;}
.mf-bento-lead .mf-feat-icon{color:var(--mf-on-accent);
background:var(--mf-accent);border-color:transparent;}
@media (min-width:52rem){
.mf-bento{grid-template-columns:repeat(4,1fr);}
.mf-bento-lead{grid-column:span 2;grid-row:span 2;}}
.mf-alt{display:grid;gap:calc(var(--mf-space)*9);}
.mf-alt li{display:grid;gap:calc(var(--mf-space)*3);align-items:center;}
.mf-alt li>div:last-child{display:grid;gap:12px;align-content:center;
max-inline-size:30rem;}
.mf-alt li>div:last-child .mf-h{font-size:var(--mf-fs-h2);}
.mf-alt-art{border-radius:var(--mf-r3);overflow:hidden;aspect-ratio:16/10;
border:1px solid var(--mf-hair);box-shadow:var(--mf-shadow-3);
padding:8px;background:var(--mf-card-bg);}
.mf-alt-art .mf-art{border-radius:calc(var(--mf-r3) - 6px);}
@media (min-width:52rem){
.mf-alt li{grid-template-columns:1fr 1fr;gap:calc(var(--mf-space)*8);}
.mf-alt li:nth-child(even) .mf-alt-art{order:2;}}
.mf-checklist{display:grid;gap:0 calc(var(--mf-space)*6);
grid-template-columns:repeat(auto-fit,minmax(min(100%,19rem),1fr));}
.mf-checklist li{display:flex;gap:14px;align-items:center;padding-block:14px;
border-block-end:1px solid var(--mf-hair);font-weight:500;}
.mf-checklist .mf-icon{inline-size:26px;block-size:26px;padding:5px;
border-radius:50%;background:var(--mf-accent);color:var(--mf-on-accent);
box-shadow:0 0 0 4px var(--mf-glow);}
`;
