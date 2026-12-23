export const CSS_PROOF = `
.mf-quote{display:grid;gap:calc(var(--mf-space)*2.5);
align-content:space-between;position:relative;}
.mf-quote::before{content:"\\201C";font-family:Georgia,serif;font-size:4.5rem;
line-height:.6;color:var(--mf-accent);display:block;
text-shadow:0 0 18px var(--mf-glow);}
.mf-root[lang="ar"] .mf-quote::before{content:"\\201D";}
.mf-quote blockquote{font-size:1.0625rem;font-weight:500;text-wrap:pretty;}
.mf-quote figcaption,.mf-bigquote figcaption{display:grid;gap:2px;
position:relative;padding-inline-start:52px;align-content:center;
min-block-size:44px;}
.mf-avatar{position:absolute;inset-inline-start:0;inset-block-start:50%;
inline-size:40px;block-size:40px;border-radius:50%;overflow:hidden;
transform:translateY(-50%);
box-shadow:0 0 0 3px var(--mf-card-bg),0 0 0 4px var(--mf-hair);}
.mf-quote .mf-muted{font-size:.875rem;}
.mf-bigquote figure{text-align:center;display:grid;gap:calc(var(--mf-space)*3);
justify-items:center;max-inline-size:52rem;margin-inline:auto;}
.mf-bigquote blockquote{font-size:clamp(1.5rem,3.2vw,2.375rem);line-height:1.3;
font-weight:600;text-wrap:balance;letter-spacing:-0.025em;}
.mf-root[lang="ar"] .mf-bigquote blockquote{letter-spacing:0;}
.mf-bigquote blockquote::before{content:"\\201C";display:block;
font-family:Georgia,serif;font-size:5rem;line-height:.7;
color:var(--mf-accent);margin-block-end:calc(var(--mf-space)*2);}
.mf-root[lang="ar"] .mf-bigquote blockquote::before{content:"\\201D";}
.mf-bigquote figcaption{text-align:start;}
.mf-carousel>*{max-inline-size:46rem;}
.mf-carousel .mf-card{padding:calc(var(--mf-space)*4);}
.mf-carousel-ctl{display:flex;align-items:center;gap:calc(var(--mf-space)*2);
margin-block-start:calc(var(--mf-space)*2);}
.mf-logos ul{display:grid;gap:0;border:1px solid var(--mf-hair);
border-radius:var(--mf-r3);overflow:hidden;background:var(--mf-card-bg);
box-shadow:var(--mf-shadow-1);
grid-template-columns:repeat(auto-fit,minmax(min(100%,11rem),1fr));}
.mf-logos li{display:grid;place-items:center;min-block-size:5.5rem;
padding:20px 24px;font-weight:700;font-size:1.0625rem;letter-spacing:-0.02em;
color:var(--mf-fg-2);outline:1px solid var(--mf-hair);outline-offset:0;
transition:color var(--mf-fast) var(--mf-ease),
background-color var(--mf-fast) var(--mf-ease);}
.mf-logos li:hover{color:var(--mf-fg);background:var(--mf-surface);}
.mf-marquee{display:flex;align-items:center;gap:var(--mf-space);}
.mf-marquee-view{overflow:hidden;flex:1;min-inline-size:0;
-webkit-mask-image:linear-gradient(90deg,transparent,oklch(0 0 0) 10%,
oklch(0 0 0) 90%,transparent);
mask-image:linear-gradient(90deg,transparent,oklch(0 0 0) 10%,
oklch(0 0 0) 90%,transparent);}
.mf-marquee-track{display:flex;gap:12px;flex-wrap:nowrap;
inline-size:max-content;}
.mf-marquee-track li{padding:14px 28px;border:1px solid var(--mf-hair);
border-radius:99px;font-weight:650;color:var(--mf-fg-2);white-space:nowrap;
background:var(--mf-card-bg);box-shadow:var(--mf-shadow-1);}
@media (prefers-reduced-motion:no-preference){
.mf-marquee-view[data-still="false"] .mf-marquee-track{
animation:mf-drift 40s linear infinite;}
[dir="rtl"] .mf-marquee-view[data-still="false"] .mf-marquee-track{
animation-name:mf-drift-rtl;}
}
@media (prefers-reduced-motion:reduce){
/* the visitor pressed Play: their own wish outweighs the page-wide rule */
.mf-root .mf-marquee-view[data-asked="true"][data-still="false"]
.mf-marquee-track{animation:mf-drift 40s linear infinite!important;}
.mf-root[dir="rtl"] .mf-marquee-view[data-asked="true"][data-still="false"]
.mf-marquee-track{animation-name:mf-drift-rtl!important;}}
@keyframes mf-drift-rtl{to{transform:translateX(50%);}}
@keyframes mf-drift{to{transform:translateX(-50%);}}
.mf-badges{list-style:none;}
.mf-badges li{display:flex;gap:16px;align-items:flex-start;
padding:calc(var(--mf-space)*2.5);background:var(--mf-card-bg);
border:1px solid var(--mf-hair);border-radius:var(--mf-r3);
box-shadow:var(--mf-shadow-1),var(--mf-hl);}
.mf-badges .mf-icon{inline-size:44px;block-size:44px;padding:10px;
border-radius:var(--mf-r2);background:var(--mf-surface);color:var(--mf-fg);
border:1px solid var(--mf-hair);}
.mf-badges strong{display:block;margin-block-end:2px;}
`;
