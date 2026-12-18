export const CSS_NUMBERS = `
.mf-stats{display:grid;gap:0;border:1px solid var(--mf-hair);
border-radius:var(--mf-r3);background:var(--mf-card-bg);overflow:hidden;
box-shadow:var(--mf-shadow-2),var(--mf-hl);
grid-template-columns:repeat(auto-fit,minmax(min(100%,13rem),1fr));}
.mf-stat{display:flex;flex-direction:column-reverse;gap:6px;
padding:calc(var(--mf-space)*3.5);outline:1px solid var(--mf-hair);
position:relative;}
.mf-stat::before{content:"";position:absolute;inset-inline-start:0;
inset-block-start:calc(var(--mf-space)*3.5);inline-size:3px;block-size:28px;
background:var(--mf-accent);border-start-end-radius:3px;
border-end-end-radius:3px;}
.mf-stat dd{margin:0;font-size:clamp(2.25rem,4.4vw,3.25rem);font-weight:760;
line-height:1.05;letter-spacing:-0.04em;font-variant-numeric:tabular-nums;}
.mf-root[lang="ar"] .mf-stat dd{letter-spacing:0;}
.mf-stat dt{font-size:.9375rem;color:var(--mf-fg-2);}
.mf-stat dd{display:flex;align-items:center;gap:14px;}
.mf-stat-ic{display:inline-grid;place-items:center;inline-size:40px;
block-size:40px;border-radius:var(--mf-r2);flex:none;
background:color-mix(in oklab,var(--mf-accent) 26%,var(--mf-card-bg));
border:1px solid color-mix(in oklab,var(--mf-accent) 55%,transparent);
color:var(--mf-fg);}
.mf-meters{display:grid;gap:calc(var(--mf-space)*3);max-inline-size:42rem;
padding:calc(var(--mf-space)*3.5);background:var(--mf-card-bg);
border:1px solid var(--mf-hair);border-radius:var(--mf-r3);
box-shadow:var(--mf-shadow-2),var(--mf-hl);}
.mf-meter-label{display:flex;justify-content:space-between;font-weight:600;
font-size:.9375rem;margin-block-end:10px;font-variant-numeric:tabular-nums;}
.mf-meter{block-size:10px;border-radius:99px;background:var(--mf-surface);
border:1px solid var(--mf-hair);overflow:hidden;
box-shadow:inset 0 1px 2px oklch(var(--mf-shade) / .12);}
.mf-meter span{display:block;block-size:100%;border-radius:99px;
background-color:var(--mf-accent);
background-image:linear-gradient(180deg,oklch(1 0 0 / .4),transparent);
box-shadow:0 0 12px var(--mf-glow);transform-origin:var(--mf-start,left);}
[dir="rtl"] .mf-meter span{transform-origin:right;}
@media (prefers-reduced-motion:no-preference){
.mf-meter span{animation:mf-grow 900ms var(--mf-ease) both;}
@keyframes mf-grow{from{transform:scaleX(0);}to{transform:none;}}}
.mf-countdown ul{display:flex;gap:calc(var(--mf-space)*1.5);flex-wrap:wrap;}
.mf-countdown li{display:grid;justify-items:center;gap:2px;min-inline-size:6rem;
padding:calc(var(--mf-space)*2) calc(var(--mf-space)*2.5);
background:var(--mf-card-bg);border:1px solid var(--mf-hair);
border-radius:var(--mf-r3);box-shadow:var(--mf-shadow-2),var(--mf-hl);
position:relative;}
.mf-countdown li::after{content:"";position:absolute;inset-inline:12px;
inset-block-start:50%;block-size:1px;background:var(--mf-hair);}
.mf-countdown strong{font-size:2.5rem;line-height:1.1;font-weight:760;
letter-spacing:-0.04em;font-variant-numeric:tabular-nums;}
.mf-countdown li>span{font-size:.8125rem;color:var(--mf-fg-2);font-weight:600;}
`;
