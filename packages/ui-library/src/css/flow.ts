export const CSS_FLOW = `
.mf-timeline{position:relative;display:grid;gap:calc(var(--mf-space)*4);
padding-inline-start:calc(var(--mf-space)*5);max-inline-size:44rem;}
.mf-timeline::before{content:"";position:absolute;inset-block:8px;
inset-inline-start:9px;inline-size:2px;border-radius:2px;
background:linear-gradient(180deg,var(--mf-accent),var(--mf-rule) 40%,
var(--mf-hair));}
.mf-timeline li{position:relative;display:grid;gap:4px;
padding:calc(var(--mf-space)*2) calc(var(--mf-space)*2.5);
background:var(--mf-card-bg);border:1px solid var(--mf-hair);
border-radius:var(--mf-r2);box-shadow:var(--mf-shadow-1),var(--mf-hl);}
.mf-timeline li::before{content:"";position:absolute;
inset-inline-start:calc(var(--mf-space)*-5 + 1px);inset-block-start:20px;
inline-size:18px;block-size:18px;border-radius:50%;background:var(--mf-accent);
border:4px solid var(--mf-bg);box-shadow:0 0 0 1px var(--mf-rule),
0 0 0 6px var(--mf-glow);}
.mf-when{font-weight:700;font-size:.8125rem;color:var(--mf-fg-2);
font-variant-numeric:tabular-nums;}
.mf-steps{display:grid;gap:calc(var(--mf-space)*2);
grid-template-columns:repeat(auto-fit,minmax(min(100%,14rem),1fr));}
.mf-steps li{display:grid;gap:10px;align-content:start;position:relative;}
.mf-step-n{font-size:1rem;font-weight:760;line-height:1;
font-variant-numeric:tabular-nums;display:grid;place-items:center;
inline-size:40px;block-size:40px;border-radius:50%;justify-self:start;
background:var(--mf-accent);color:var(--mf-on-accent);
box-shadow:0 0 0 5px var(--mf-glow),inset 0 1px 0 oklch(1 0 0 / .4);}
`;
