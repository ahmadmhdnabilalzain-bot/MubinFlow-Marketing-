export const CSS_FLOW = `
.mf-timeline{position:relative;display:grid;gap:calc(var(--mf-space)*4);
padding-inline-start:calc(var(--mf-space)*4);}
.mf-timeline::before{content:"";position:absolute;inset-block:6px;
inset-inline-start:7px;
inline-size:3px;background:var(--mf-rule);}
.mf-timeline li{position:relative;display:grid;gap:4px;}
.mf-timeline li::before{content:"";position:absolute;
inset-inline-start:calc(var(--mf-space)*-4 + 1px);inset-block-start:.45em;
inline-size:15px;block-size:15px;border-radius:50%;background:var(--mf-accent);
border:3px solid var(--mf-fg);}
.mf-when{font-weight:700;font-size:.9375rem;}
.mf-steps{display:grid;gap:calc(var(--mf-space)*2);counter-reset:none;
grid-template-columns:repeat(auto-fit,minmax(min(100%,14rem),1fr));}
.mf-steps li{display:grid;gap:var(--mf-space);align-content:start;}
.mf-step-n{font-size:2.5rem;font-weight:800;line-height:1;
font-variant-numeric:tabular-nums;border-block-end:4px solid var(--mf-accent);
padding-block-end:var(--mf-space);justify-self:start;}
`;
