export const CSS_PRICING = `
.mf-plan{display:flex;flex-direction:column;align-items:flex-start;
gap:calc(var(--mf-space)*2);position:relative;}
.mf-plan-featured{border:3px solid var(--mf-fg);background:var(--mf-bg);}
.mf-badge{justify-self:start;background:var(--mf-accent);
color:var(--mf-on-accent);
padding:2px 12px;border-radius:99px;font-size:.875rem;font-weight:700;}
.mf-price strong{font-size:2.25rem;line-height:1.1;}
.mf-ticks{display:grid;gap:var(--mf-space);}
.mf-ticks li{display:flex;gap:10px;align-items:flex-start;}
.mf-ticks .mf-icon{margin-block-start:.3em;}
.mf-plan .mf-btn{margin-block-start:auto;align-self:stretch;}
.mf-scroll{position:relative;overflow-x:auto;border:1px solid var(--mf-rule);
border-radius:var(--mf-r3);}
.mf-table{inline-size:100%;border-collapse:collapse;min-inline-size:34rem;}
.mf-table th,.mf-table td{padding:14px 16px;text-align:start;
border-block-end:1px solid var(--mf-rule);}
.mf-table thead th{background:var(--mf-surface);}
.mf-table tbody th{font-weight:600;}
.mf-table .mf-icon{vertical-align:middle;}
.mf-builder fieldset{display:grid;gap:var(--mf-space);max-inline-size:36rem;}
.mf-builder legend{font-weight:700;padding-inline:var(--mf-space);}
.mf-check{display:flex;align-items:center;gap:12px;
min-block-size:var(--mf-target);}
.mf-check input{inline-size:1.5rem;block-size:1.5rem;accent-color:var(--mf-fg);
margin:0;flex:none;}
.mf-check span:nth-of-type(1){flex:1;}
.mf-total{font-size:1.5rem;font-weight:700;margin-block:var(--mf-space);}
`;
