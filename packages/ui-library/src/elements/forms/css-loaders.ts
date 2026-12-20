/** Loaders and states: a ring and a thinking indicator, in CSS only. */
export const CSS_EL_LOADERS = `
.mfe-ring{--s:1.5rem;display:inline-block;inline-size:var(--s);
block-size:var(--s);border-radius:50%;flex:none;
background:conic-gradient(from 0deg,transparent 0 12%,var(--mf-accent));
--w:3px;-webkit-mask:radial-gradient(farthest-side,transparent
calc(100% - var(--w)),#000 0);mask:radial-gradient(farthest-side,transparent
calc(100% - var(--w)),#000 0);
animation:mfe-spin .9s linear infinite;}
.mfe-ring[data-size="lg"]{--s:3rem;--w:5px;}
.mfe-ring[data-size="sm"]{--s:1rem;}
.mfe-load{display:inline-flex;align-items:center;gap:12px;}
.mfe-dots{display:inline-flex;gap:5px;align-items:center;}
.mfe-dots i{inline-size:.5rem;block-size:.5rem;border-radius:50%;
background:var(--mf-fg-2);animation:mfe-wave 1.2s var(--mf-ease) infinite;}
.mfe-dots i:nth-child(2){animation-delay:.15s}
.mfe-dots i:nth-child(3){animation-delay:.3s}
.mfe-think{display:inline-flex;align-items:center;gap:12px;
padding:10px 16px;border-radius:99px;background:var(--mf-card-bg);
box-shadow:0 0 0 1px var(--mf-hair),var(--mf-shadow-1),var(--mf-hl);
font-weight:600;font-size:.9375rem;color:var(--mf-fg-2);}
@keyframes mfe-spin{to{transform:rotate(360deg)}}
@keyframes mfe-wave{0%,60%,100%{transform:translateY(0);opacity:.45}
30%{transform:translateY(-.3rem);opacity:1}}
@media (prefers-reduced-motion:reduce){.mfe-ring{animation:none;
background:conic-gradient(var(--mf-accent) 0 70%,var(--mf-rule) 0)}
.mfe-dots i{animation:none;opacity:.8}}
`;
