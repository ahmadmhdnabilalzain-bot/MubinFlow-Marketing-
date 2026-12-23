/** Styles for IndexViews. Logical properties only, so right to left
 * needs no second sheet. Motion stops under reduced motion. Arabic text
 * keeps 1rem and a 1.6 line, with no letter-spacing. */
export const CSS_INDEX_VIEWS = `
.mfv{display:grid;gap:1.25rem;color:var(--mf-fg);
grid-template-columns:minmax(0,1fr);overflow-wrap:anywhere;}
.mfv :where(*){box-sizing:border-box;}
.mfv:lang(ar){line-height:1.7;}
.mfv-switch{display:inline-flex;flex-wrap:wrap;gap:.25rem;padding:.25rem;
justify-self:start;border-radius:99px;background:var(--mf-card-bg);
box-shadow:0 0 0 1px var(--mf-rule);}
.mfv-switch button{min-block-size:var(--mf-target);padding-inline:1.1rem;
border:0;border-radius:99px;background:none;color:inherit;font:inherit;
cursor:pointer;transition:background var(--mf-fast) var(--mf-ease);}
.mfv-switch button[aria-pressed="true"]{background:var(--mf-accent);
color:var(--mf-ink);}
.mfv-list{list-style:none;margin:0;padding:0;display:grid;gap:0;}
.mfv-item{display:grid;gap:.25rem;color:inherit;text-decoration:none;
padding:1rem 0;min-block-size:var(--mf-target);
transition:transform .22s var(--mf-ease),background var(--mf-fast)
var(--mf-ease);}
.mfv-no{font-variant-numeric:tabular-nums;color:var(--mf-fg-2);
font-size:.875rem;}
.mfv:lang(ar) .mfv-no{font-size:1rem;}
.mfv-title{font-size:1.25rem;line-height:1.3;font-weight:600;}
.mfv:lang(ar) .mfv-title{line-height:1.6;}
.mfv-note{color:var(--mf-fg-2);font-size:1rem;}
.mfv-item:hover{transform:translateX(.35rem);}
.mfv:dir(rtl) .mfv-item:hover{transform:translateX(-.35rem);}
.mfv-item:focus-visible{outline:3px solid var(--mf-focus);
outline-offset:3px;border-radius:6px;}
.mfv-switch button:focus-visible{outline:3px solid var(--mf-focus);
outline-offset:2px;}
.mfv[data-view="vertical"] .mfv-list li{border-block-end:1px solid
var(--mf-rule);}
.mfv[data-view="vertical"] .mfv-item{
grid-template-columns:3rem minmax(0,1fr);
align-items:baseline;}
.mfv[data-view="vertical"] .mfv-note{grid-column:2;}
.mfv[data-view="horizontal"] .mfv-list{grid-auto-flow:column;
grid-auto-columns:min(78vw,18rem);gap:1rem;overflow-x:auto;
scroll-snap-type:x proximity;padding-block-end:.75rem;}
.mfv[data-view="horizontal"] .mfv-list li{scroll-snap-align:start;}
.mfv[data-view="horizontal"] .mfv-item,
.mfv[data-view="grid"] .mfv-item{padding:1.25rem;border-radius:12px;
background:var(--mf-card-bg);box-shadow:0 0 0 1px var(--mf-rule);
block-size:100%;align-content:start;}
.mfv[data-view="grid"] .mfv-list{gap:1rem;
grid-template-columns:repeat(auto-fill,minmax(min(100%,15rem),1fr));}
.mfv[data-view="horizontal"] .mfv-item:hover,
.mfv[data-view="grid"] .mfv-item:hover,
.mfv:dir(rtl)[data-view="horizontal"] .mfv-item:hover,
.mfv:dir(rtl)[data-view="grid"] .mfv-item:hover{
transform:translateY(-.25rem);}
@media (prefers-reduced-motion:reduce){
.mfv *{transition:none !important;animation:none !important;
scroll-behavior:auto !important;}
.mfv-item:hover,.mfv:dir(rtl) .mfv-item:hover{transform:none !important;}}
`;
