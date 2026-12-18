export const CSS_PROOF = `
.mf-quote{display:grid;gap:calc(var(--mf-space)*2);align-content:space-between;}
.mf-quote blockquote{font-size:1.125rem;}
.mf-quote figcaption,.mf-bigquote figcaption{display:grid;}
.mf-quote .mf-muted{font-size:.9375rem;}
.mf-bigquote figure{text-align:center;display:grid;gap:calc(var(--mf-space)*3);
justify-items:center;max-inline-size:50rem;}
.mf-bigquote blockquote{font-size:clamp(1.5rem,3.2vw,2.25rem);line-height:1.35;
font-weight:600;text-wrap:balance;}
.mf-bigquote blockquote::before{content:"";display:block;inline-size:4rem;
block-size:6px;background:var(--mf-accent);
margin:0 auto calc(var(--mf-space)*3);}
.mf-carousel>*{max-inline-size:44rem;}
.mf-carousel-ctl{display:flex;align-items:center;gap:calc(var(--mf-space)*2);
margin-block-start:calc(var(--mf-space)*2);}
.mf-logos ul,.mf-marquee-track{display:flex;flex-wrap:wrap;gap:var(--mf-space);}
.mf-logos li,.mf-marquee-track li{padding:14px 24px;
border:1px solid var(--mf-rule);
border-radius:var(--mf-r2);font-weight:600;color:var(--mf-fg-2);
white-space:nowrap;}
.mf-marquee{display:flex;align-items:center;gap:var(--mf-space);}
.mf-marquee-view{overflow:hidden;flex:1;min-inline-size:0;}
.mf-marquee-track{flex-wrap:nowrap;inline-size:max-content;}
@media (prefers-reduced-motion:no-preference){
.mf-marquee-view[data-still="false"] .mf-marquee-track{
animation:mf-drift 40s linear infinite;}
[dir="rtl"] .mf-marquee-view[data-still="false"] .mf-marquee-track{
animation-direction:reverse;}
@keyframes mf-drift{to{transform:translateX(-50%);}}}
.mf-badges{list-style:none;}
.mf-badges li{display:flex;gap:14px;align-items:flex-start;}
.mf-badges .mf-icon{margin-block-start:.2em;color:var(--mf-fg);}
`;
