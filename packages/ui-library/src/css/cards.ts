export const CSS_CARDS = `
.mf-cards{list-style:none;}
.mf-linkcard{position:relative;display:grid;gap:var(--mf-space);
align-content:start;}
.mf-linkcard:hover{border-color:var(--mf-fg);}
.mf-linkcard:focus-within{outline:3px solid var(--mf-focus);outline-offset:3px;}
.mf-stretch{text-decoration:none;display:flex;align-items:center;
min-block-size:var(--mf-target);}
.mf-stretch:focus-visible{outline:none;}
.mf-stretch::after{content:"";position:absolute;inset:0;border-radius:inherit;}
.mf-card-h{font-size:1.25rem;}
.mf-thumb{position:relative;aspect-ratio:16/10;border-radius:var(--mf-r2);
overflow:hidden;}
.mf-thumb .mf-badge{position:absolute;inset-block-start:10px;
inset-inline-start:10px;}
.mf-meta{display:flex;gap:12px;font-size:.9375rem;flex-wrap:wrap;}
.mf-portrait{aspect-ratio:1;border-radius:var(--mf-r2);overflow:hidden;
max-inline-size:9rem;}
.mf-person{display:grid;gap:6px;align-content:start;}
.mf-role{font-weight:600;}
.mf-result{font-size:clamp(2.25rem,5vw,3.25rem);font-weight:800;
line-height:1.05;
border-inline-start:4px solid var(--mf-accent);padding-inline-start:14px;}
.mf-product .mf-price{font-size:1.125rem;}
.mf-product .mf-price strong{font-size:1.25rem;}
.mf-place{display:grid;gap:var(--mf-space);align-content:start;}
.mf-place address{font-style:normal;}
.mf-link-row{display:inline-flex;align-items:center;gap:8px;
min-block-size:var(--mf-target);
font-weight:600;}
.mf-place .mf-muted .mf-icon{vertical-align:text-bottom;}
`;
