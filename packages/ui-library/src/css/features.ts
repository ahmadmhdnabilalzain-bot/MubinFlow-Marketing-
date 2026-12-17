export const CSS_FEATURES = `
.mf-feats{list-style:none;}
.mf-feats li{display:grid;gap:var(--mf-space);align-content:start;}
.mf-feat-icon{display:inline-grid;place-items:center;inline-size:48px;
block-size:48px;border-radius:var(--mf-r2);background:var(--mf-accent);
color:var(--mf-on-accent);}
.mf-bento{display:grid;gap:calc(var(--mf-space)*2);
grid-template-columns:repeat(auto-fit,minmax(min(100%,15rem),1fr));}
.mf-bento li{display:grid;gap:var(--mf-space);align-content:start;}
.mf-bento-art{border-radius:var(--mf-r2);overflow:hidden;min-block-size:9rem;}
@media (min-width:52rem){
.mf-bento{grid-template-columns:repeat(4,1fr);}
.mf-bento-lead{grid-column:span 2;grid-row:span 2;}}
.mf-alt{display:grid;gap:calc(var(--mf-space)*6);}
.mf-alt li{display:grid;gap:calc(var(--mf-space)*3);align-items:center;}
.mf-alt-art{border-radius:var(--mf-r3);overflow:hidden;aspect-ratio:16/10;}
@media (min-width:52rem){
.mf-alt li{grid-template-columns:1fr 1fr;gap:calc(var(--mf-space)*6);}
.mf-alt li:nth-child(even) .mf-alt-art{order:2;}}
.mf-checklist{display:grid;gap:var(--mf-space) calc(var(--mf-space)*4);
grid-template-columns:repeat(auto-fit,minmax(min(100%,18rem),1fr));}
.mf-checklist li{display:flex;gap:12px;align-items:flex-start;padding-block:6px;
border-block-end:1px solid var(--mf-rule);}
.mf-checklist .mf-icon{margin-block-start:.25em;}
`;
