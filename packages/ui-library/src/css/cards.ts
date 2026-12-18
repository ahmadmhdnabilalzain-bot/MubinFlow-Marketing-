export const CSS_CARDS = `
.mf-cards{list-style:none;}
.mf-linkcard{position:relative;display:grid;gap:12px;align-content:start;
transition:transform var(--mf-fast) var(--mf-ease),
box-shadow var(--mf-fast) var(--mf-ease),
border-color var(--mf-fast) var(--mf-ease);}
.mf-linkcard:hover{transform:translateY(-3px);box-shadow:var(--mf-shadow-3),
var(--mf-hl);border-color:var(--mf-rule);}
.mf-linkcard:focus-within{outline:3px solid var(--mf-focus);
outline-offset:3px;}
.mf-stretch{text-decoration:none;display:flex;align-items:center;
min-block-size:var(--mf-target);}
.mf-stretch:focus-visible{outline:none;}
.mf-stretch::after{content:"";position:absolute;inset:0;border-radius:inherit;}
.mf-card-h{font-size:1.1875rem;}
.mf-linkcard>.mf-icon:first-child{inline-size:48px;block-size:48px;padding:12px;
border-radius:var(--mf-r2);background:var(--mf-surface);
border:1px solid var(--mf-hair);box-shadow:var(--mf-shadow-1),var(--mf-hl);
transition:background-color var(--mf-fast) var(--mf-ease);}
.mf-linkcard:hover>.mf-icon:first-child{background:var(--mf-accent);
color:var(--mf-on-accent);border-color:transparent;}
.mf-linkcard>.mf-icon:last-child:not(:first-child){margin-block-start:4px;
color:var(--mf-fg-2);transition:transform var(--mf-fast) var(--mf-ease);}
.mf-thumb{position:relative;aspect-ratio:16/10;border-radius:var(--mf-r2);
overflow:hidden;border:1px solid var(--mf-hair);
box-shadow:inset 0 0 0 1px oklch(1 0 0 / .04);}
.mf-thumb .mf-art{transition:transform 500ms var(--mf-ease);}
.mf-linkcard:hover .mf-thumb .mf-art{transform:scale(1.05);}
.mf-thumb::after{content:"";position:absolute;inset:0;pointer-events:none;
background:linear-gradient(180deg,transparent 55%,
oklch(var(--mf-shade) / .22));}
.mf-badge{display:inline-flex;align-items:center;gap:6px;
background:color-mix(in oklab,var(--mf-accent) 24%,var(--mf-card-bg));
color:var(--mf-fg);border:1px solid
color-mix(in oklab,var(--mf-accent) 55%,transparent);
padding:2px 12px;border-radius:99px;font-size:.8125rem;font-weight:650;
line-height:1.6;justify-self:start;}
.mf-badge::before{content:"";inline-size:6px;block-size:6px;
border-radius:50%;background:var(--mf-accent);
box-shadow:0 0 0 2px var(--mf-glow);}
.mf-thumb .mf-badge{position:absolute;inset-block-start:12px;
inset-inline-start:12px;z-index:1;backdrop-filter:blur(8px);
background-color:var(--mf-card-bg);}
.mf-meta{display:flex;gap:10px;font-size:.875rem;flex-wrap:wrap;
align-items:center;}
.mf-meta>span+span::before{content:"";display:inline-block;inline-size:4px;
block-size:4px;border-radius:50%;background:var(--mf-fg-2);opacity:.6;
margin-inline-end:10px;vertical-align:middle;}
.mf-portrait{aspect-ratio:1;border-radius:50%;overflow:hidden;
inline-size:5rem;border:3px solid var(--mf-card-bg);
box-shadow:0 0 0 1px var(--mf-hair),var(--mf-shadow-2);}
.mf-person{display:grid;gap:6px;align-content:start;}
.mf-role{font-weight:600;font-size:.875rem;color:var(--mf-fg);
display:inline-flex;align-items:center;gap:8px;}
.mf-role::before{content:"";inline-size:7px;block-size:7px;
background:var(--mf-accent);border-radius:2px;transform:rotate(45deg);}
.mf-case{padding-block-start:calc(var(--mf-space)*3.5);}
.mf-result{font-size:clamp(2.5rem,5vw,3.5rem);font-weight:800;
line-height:1;letter-spacing:-0.04em;font-variant-numeric:tabular-nums;
display:inline-block;justify-self:start;
background:linear-gradient(transparent 62%,
color-mix(in oklab,var(--mf-accent) 55%,transparent) 62%);}
.mf-root[lang="ar"] .mf-result{letter-spacing:0;}
.mf-product .mf-price{font-size:1rem;display:flex;gap:10px;
align-items:baseline;font-variant-numeric:tabular-nums;}
.mf-product .mf-price strong{font-size:1.375rem;letter-spacing:-0.02em;}
.mf-price s{font-size:.9375rem;}
.mf-place{display:grid;gap:10px;align-content:start;}
.mf-place address{font-style:normal;color:var(--mf-fg-2);}
.mf-link-row{display:flex;align-items:center;gap:10px;
min-block-size:var(--mf-target);
padding-inline:12px;font-weight:600;font-size:.9375rem;text-decoration:none;
border:1px solid var(--mf-hair);border-radius:var(--mf-r2);
background:var(--mf-card-bg);box-shadow:var(--mf-shadow-1);
transition:background-color var(--mf-fast) var(--mf-ease);}
.mf-link-row:hover{background:var(--mf-surface);}
.mf-place .mf-muted .mf-icon{vertical-align:text-bottom;}
`;
