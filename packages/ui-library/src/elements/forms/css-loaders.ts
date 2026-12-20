/** Loaders and states: a comet ring and a thinking indicator, in CSS
 * only (no svg, no picture, no code-drawn 3D). */
export const CSS_EL_LOADERS = `
.mfe-load{display:inline-flex;align-items:center;gap:14px;font-weight:620;}
.mfe-ring{--s:1.75rem;--w:3px;position:relative;display:inline-block;
inline-size:var(--s);block-size:var(--s);border-radius:50%;flex:none;
background:conic-gradient(from 0deg,transparent 0 8%,
color-mix(in oklch,var(--mf-accent) 30%,transparent) 30%,var(--mf-accent));
-webkit-mask:radial-gradient(farthest-side,transparent
calc(100% - var(--w)),#000 0);mask:radial-gradient(farthest-side,transparent
calc(100% - var(--w)),#000 0);animation:mfe-spin .95s linear infinite;}
.mfe-ring::after{content:"";position:absolute;inset-block-start:0;
inset-inline-start:calc(50% - var(--w) / 2);inline-size:var(--w);
block-size:var(--w);border-radius:50%;background:var(--mf-accent);}
.mfe-ring[data-size="lg"]{--s:3.5rem;--w:6px;}
.mfe-ring[data-size="sm"]{--s:1.125rem;--w:2px;}
.mfe-dots{display:inline-flex;gap:6px;align-items:center;}
.mfe-dots i{inline-size:.5625rem;block-size:.5625rem;border-radius:50%;
background:linear-gradient(var(--mf-fg-2),var(--mf-fg));
animation:mfe-wave 1.3s var(--mf-ease) infinite;}
.mfe-dots i:nth-child(2){animation-delay:.16s}
.mfe-dots i:nth-child(3){animation-delay:.32s}
.mfe-think{display:inline-flex;align-items:center;gap:12px;
padding:12px 20px 12px 18px;border-radius:99px;
background:linear-gradient(var(--mf-card-bg),
color-mix(in oklch,var(--mf-card-bg) 97.5%,var(--mf-fg)));
box-shadow:0 0 0 1px var(--mf-hair),var(--mf-shadow-2),var(--mf-hl);
font-weight:620;font-size:.9375rem;}
.mfe-think-text{background:linear-gradient(100deg,var(--mf-fg-2) 40%,
var(--mf-fg) 50%,var(--mf-fg-2) 60%) 100% 0/250% 100%;
-webkit-background-clip:text;background-clip:text;
-webkit-text-fill-color:transparent;animation:mfe-shimmer 2.2s linear
infinite;}
[dir="rtl"] .mfe-think-text{background-position:0 0;
animation-name:mfe-shimmer-rtl;}
@keyframes mfe-spin{to{transform:rotate(360deg)}}
@keyframes mfe-wave{0%,60%,100%{transform:translateY(0);opacity:.5}
30%{transform:translateY(-.35rem);opacity:1}}
@keyframes mfe-shimmer{to{background-position:0 0}}
@keyframes mfe-shimmer-rtl{to{background-position:100% 0}}
@media (prefers-reduced-motion:reduce){.mfe-ring{animation:none;
background:conic-gradient(var(--mf-accent) 0 70%,var(--mf-rule) 0)}
.mfe-ring::after{display:none}.mfe-dots i{animation:none;opacity:.85}
.mfe-think-text{animation:none;-webkit-text-fill-color:currentColor;
background:none}}
`;
