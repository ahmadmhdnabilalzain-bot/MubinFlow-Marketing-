// Dashboards, phone screens and the design-system sheet.
export const CSS_APP = `
.mt-dash{display:grid;grid-template-columns:220px 1fr;min-height:100vh;
background:var(--paper)}
.mt-side{background:var(--ink);color:var(--paper);padding:20px;
display:grid;align-content:start;gap:6px}
.mt-side a,.mt-side .mt-link{display:flex;gap:10px;align-items:center;
padding:10px 12px;
border-radius:calc(var(--r)*.6);text-decoration:none;opacity:.85}
.mt-side [aria-current]{background:color-mix(in srgb,var(--paper) 16%,
transparent);opacity:1}
.mt-main{padding:calc(24px*var(--d));display:grid;gap:var(--g);
align-content:start;min-width:0}
.mt-kpis{display:grid;grid-template-columns:repeat(4,1fr);
gap:var(--g)}
.mt-kpi b{display:block;font-size:1.7rem;font-variant-numeric:
tabular-nums;line-height:1.2}
.mt-up{color:#0a7a3f}.mt-down{color:#b3261e}
.mt-dark .mt-up{color:#5fd596}.mt-dark .mt-down{color:#ff9d94}
.mt-panels{display:grid;grid-template-columns:2fr 1fr;gap:var(--g)}
.mt-lc{width:100%;height:auto;display:block}
.mt-grid-line{stroke:color-mix(in srgb,var(--ink) 14%,transparent);
stroke-dasharray:3 4}
.mt-tick-t{fill:color-mix(in srgb,var(--ink) 65%,var(--paper));
font:12px sans-serif;text-anchor:middle}
.mt-dot{fill:var(--accent-text)}
.mt-head b{display:block;font-size:clamp(2rem,4vw,3rem);line-height:1.1}
.mt-meter{display:block;height:8px;border-radius:4px;background:
color-mix(in srgb,var(--ink) 12%,transparent);min-width:48px}
.mt-meter i{display:block;height:100%;width:var(--w);border-radius:4px;
background:var(--accent)}
.mt-spark{width:100%;height:96px;display:block}
.mt-line{fill:none;stroke:var(--accent-text);stroke-width:2.5;
vector-effect:non-scaling-stroke}
.mt-area{fill:color-mix(in srgb,var(--accent) 18%,transparent)}
.mt-bars{display:flex;gap:10px;align-items:end;height:150px}
.mt-bars span{flex:1;height:100%;display:flex;flex-direction:column;
justify-content:end;align-items:center;gap:6px;font-size:.78rem}
.mt-bars i{display:block;width:100%;height:var(--h);
background:var(--accent);border-radius:calc(var(--r)*.4)
calc(var(--r)*.4) 0 0;transform-origin:bottom;
animation:mt-grow calc(.9s*var(--m)) ease both}
@keyframes mt-grow{from{transform:scaleY(0)}}
.mt-donut{width:140px;height:140px;display:block;margin:auto}
.mt-ring{fill:none;stroke:color-mix(in srgb,var(--ink) 14%,transparent);
stroke-width:12}
.mt-arc{fill:none;stroke:var(--accent-text);stroke-width:12;
stroke-linecap:round}
.mt-donut text{fill:var(--ink);font:700 18px sans-serif}
.mt-card{min-width:0}
.mt-tbl{width:100%;border-collapse:collapse;font-variant-numeric:
tabular-nums}
.mt-tbl th,.mt-tbl td{padding:10px 8px;text-align:start;border-bottom:
1px solid color-mix(in srgb,var(--ink) 12%,transparent)}
.mt-tabs{display:flex;gap:6px}
.mt-tabs button{font:inherit;padding:8px 14px;border-radius:999px;
border:1.5px solid color-mix(in srgb,var(--ink) 25%,transparent);
background:transparent;color:var(--ink);cursor:pointer;min-height:40px}
.mt-tabs button[aria-pressed=true]{background:var(--ink);
color:var(--paper)}
.mt-stage{min-height:100vh;display:grid;align-items:center;
gap:calc(40px*var(--d));padding:32px 20px;grid-template-columns:1fr auto;
max-width:1160px;margin-inline:auto}
.mt-stage .mt-hero{padding:0}
.mt-stagebg{background:linear-gradient(160deg,color-mix(in srgb,
var(--accent) 14%,var(--paper)),var(--paper))}
.mt-cap{display:block;font-size:.8rem;margin-bottom:8px}
.mt-phone{width:min(100%,360px);margin:0 auto;
border-radius:calc(var(--r)*2.4);border:10px solid var(--ink);
background:var(--paper);overflow:hidden;min-height:640px;
display:grid;grid-template-rows:auto 1fr auto}
.mt-top{padding:18px 18px 8px;display:flex;justify-content:space-between;
align-items:center;font-weight:700}
.mt-scr{padding:12px 18px;display:grid;gap:14px;align-content:start}
.mt-tab{display:flex;justify-content:space-around;padding:12px;
border-top:1px solid color-mix(in srgb,var(--ink) 12%,transparent)}
.mt-tab span{display:grid;justify-items:center;font-size:.72rem;gap:2px}
.mt-tab span[aria-current]{color:var(--accent-text);font-weight:700}
.mt-bubble{padding:10px 14px;border-radius:var(--r);max-width:82%;
background:var(--surface);border:1px solid color-mix(in srgb,
var(--ink) 10%,transparent)}
.mt-bubble.me{background:var(--accent);color:var(--on-accent);
margin-inline-start:auto}
.mt-sw{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
.mt-sw i{display:block;height:72px;border-radius:var(--r);
border:1px solid color-mix(in srgb,var(--ink) 15%,transparent)}
@media (max-width:820px){
.mt-stage{grid-template-columns:1fr;padding:0}
.mt-stage .mt-copy{display:none}
.mt-phone{border:0;border-radius:0;width:100%;min-height:100vh}
.mt-dash{grid-template-columns:1fr}
.mt-side b{white-space:nowrap;margin-inline-end:12px}
.mt-side a,.mt-side .mt-link{white-space:nowrap}
.mt-side{display:flex;overflow-x:auto}
.mt-kpis{grid-template-columns:1fr 1fr}
.mt-panels{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){.mt-bars i{animation:none}}
`;
