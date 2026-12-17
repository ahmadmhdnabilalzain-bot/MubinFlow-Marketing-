export const CSS_NUMBERS = `
.mf-stats{display:grid;gap:calc(var(--mf-space)*3);
grid-template-columns:repeat(auto-fit,minmax(min(100%,12rem),1fr));}
.mf-stat{display:flex;flex-direction:column-reverse;gap:4px;
border-inline-start:4px solid var(--mf-accent);padding-inline-start:16px;}
.mf-stat dd{margin:0;font-size:clamp(2.25rem,5vw,3.5rem);font-weight:800;
line-height:1.1;font-variant-numeric:tabular-nums;}
.mf-meters{display:grid;gap:calc(var(--mf-space)*3);max-inline-size:40rem;}
.mf-meter-label{display:flex;justify-content:space-between;font-weight:600;
margin-block-end:6px;}
.mf-meter{block-size:14px;border-radius:99px;background:var(--mf-surface);
border:1px solid var(--mf-rule);overflow:hidden;}
.mf-meter span{display:block;block-size:100%;background:var(--mf-fg);
border-radius:99px;transform-origin:var(--mf-start,left);}
[dir="rtl"] .mf-meter span{transform-origin:right;}
@media (prefers-reduced-motion:no-preference){
.mf-meter span{animation:mf-grow 900ms var(--mf-ease) both;}
@keyframes mf-grow{from{transform:scaleX(0);}to{transform:none;}}}
.mf-countdown ul{display:flex;gap:calc(var(--mf-space)*2);flex-wrap:wrap;}
.mf-countdown li{display:grid;justify-items:center;min-inline-size:5.5rem;
padding:calc(var(--mf-space)*1.5);border:2px solid var(--mf-fg);
border-radius:var(--mf-r2);}
.mf-countdown strong{font-size:2.25rem;line-height:1.1;
font-variant-numeric:tabular-nums;}
`;
