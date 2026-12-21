/** Figures, quotes, callouts, lists, breadcrumbs, people, timelines. */
const H = ":is(:hover,:focus-visible)";
export const CSS_BLOCKS = `
.mfb-st{display:grid;gap:4px;margin:0;font-variant-numeric:tabular-nums;}
.mfb-st b{font-size:3rem;line-height:1.1;font-weight:700;}
.mfb-st span{color:var(--mf-fg-2);font-weight:600;}
.mfb-st-accent b{justify-self:start;box-shadow:inset 0 -8px 0
color-mix(in oklch,var(--mf-accent) 40%,transparent);}
.mfb-st-rule{padding-block-start:16px;
box-shadow:inset 0 2px 0 var(--mf-fg);}
.mfb-st-edge{padding-inline-start:16px;
box-shadow:inset calc(var(--d) * 4px) 0 0 var(--mf-accent);}
.mfb-st-box{padding:24px;border-radius:var(--mf-r3);
box-shadow:0 0 0 1px var(--mf-hair);background:var(--mf-card-bg);}
.mfb-st-inline{display:flex;align-items:baseline;gap:16px;}
.mfb-st-small b{font-size:2rem;}
.mfb-st-huge b{font-size:4.5rem;line-height:1;}
.mfb-st-flip{display:flex;flex-direction:column-reverse;}
.mfb-st-tonal{padding:24px;border-radius:var(--mf-r3);
background:color-mix(in oklch,var(--mf-accent) 12%,var(--mf-bg));}
.mfb-st-dark{padding:24px;border-radius:var(--mf-r3);
background:var(--mf-fg);color:var(--mf-bg);}
.mfb-st-dark span{color:color-mix(in oklch,var(--mf-bg) 82%,var(--mf-fg));}
.mfb-qt{margin:0;inline-size:min(100%,32rem);}
.mfb-qt blockquote{margin:0 0 12px;}
.mfb-qt blockquote p{margin:0;font-size:1.375rem;line-height:1.5;
font-weight:600;}
.mfb-qt figcaption{color:var(--mf-fg-2);font-size:.9375rem;}
.mfb-qt-bar{padding-inline-start:20px;
box-shadow:inset calc(var(--d) * 4px) 0 0 var(--mf-accent);}
.mfb-qt-mark blockquote p::before{content:"\\201C";display:block;
font-size:4rem;line-height:1;color:var(--mf-accent);}
[dir="rtl"] .mfb-qt-mark blockquote p::before{content:"\\201D";}
.mfb-qt-box{padding:24px;border-radius:var(--mf-r3);
background:var(--mf-surface);}
.mfb-qt-tonal{padding:24px;border-radius:var(--mf-r3);
background:color-mix(in oklch,var(--mf-accent) 10%,var(--mf-bg));}
.mfb-qt-rule{padding-block-start:16px;box-shadow:inset 0 2px 0 var(--mf-fg);}
.mfb-qt-plain blockquote p{font-size:1.125rem;font-weight:500;}
.mfb-qt-large blockquote p{font-size:2rem;line-height:1.35;}
.mfb-qt-indent{padding-inline-start:32px;}
.mfb-qt-lined blockquote{padding-block-end:12px;
box-shadow:inset 0 -1px 0 var(--mf-rule);}
.mfb-co{inline-size:min(100%,32rem);padding:16px 20px;
border-radius:var(--mf-r2);background:var(--mf-surface);}
.mfb-co b{display:block;margin-block-end:4px;}
.mfb-co p{margin:0;color:var(--mf-fg-2);line-height:1.6;}
.mfb-co-bar{border-radius:0 var(--mf-r2) var(--mf-r2) 0;
box-shadow:inset calc(var(--d) * 4px) 0 0 var(--mf-accent);}
[dir="rtl"] .mfb-co-bar{border-radius:var(--mf-r2) 0 0 var(--mf-r2);}
.mfb-co-tonal{background:color-mix(in oklch,var(--mf-accent) 12%,var(--mf-bg));}
.mfb-co-outline{background:transparent;box-shadow:0 0 0 1px var(--mf-rule);}
.mfb-co-dot b::before{content:"";display:inline-block;inline-size:8px;
block-size:8px;margin-inline-end:8px;border-radius:50%;
background:var(--mf-accent);}
.mfb-co-top{border-radius:0;box-shadow:inset 0 3px 0 var(--mf-accent);}
.mfb-co-ink{background:var(--mf-fg);color:var(--mf-bg);}
.mfb-co-ink p{color:color-mix(in oklch,var(--mf-bg) 82%,var(--mf-fg));}
.mfb-co-dashed{background:transparent;border:1.5px dashed var(--mf-rule);}
.mfb-co-soft{border-radius:var(--mf-r3);padding:24px;}
.mfb-co-lift{background:var(--mf-card-bg);
box-shadow:0 0 0 1px var(--mf-hair),var(--mf-shadow-2);}
.mfb-ls{margin:0;padding:0;list-style:none;display:grid;gap:8px;
counter-reset:mfb-n;font-weight:600;}
.mfb-ls li{position:relative;padding-inline-start:32px;
min-block-size:24px;line-height:1.5;counter-increment:mfb-n;}
.mfb-ls li::before{content:"";position:absolute;inset-inline-start:0;
inset-block-start:8px;}
.mfb-ls-dot li::before{inline-size:8px;block-size:8px;border-radius:50%;
background:var(--mf-accent);}
.mfb-ls-dash li::before{inline-size:12px;block-size:2px;
background:var(--mf-accent);inset-block-start:12px;}
.mfb-ls-square li::before{inline-size:8px;block-size:8px;
background:var(--mf-accent);}
.mfb-ls-tick li::before{inline-size:12px;block-size:6px;
border:solid var(--mf-accent);border-width:0 0 2px 2px;
transform:rotate(-45deg);inset-block-start:6px;}
.mfb-ls-num li::before{content:counter(mfb-n);inset-block-start:0;
font-variant-numeric:tabular-nums;color:var(--mf-accent);font-weight:700;}
.mfb-ls-ring li::before{inline-size:12px;block-size:12px;border-radius:50%;
border:2px solid var(--mf-accent);inset-block-start:6px;}
.mfb-ls-plus li::before{content:"+";inset-block-start:0;
color:var(--mf-accent);font-weight:700;}
.mfb-ls-rows li{padding-block:12px;box-shadow:inset 0 -1px 0 var(--mf-hair);}
.mfb-ls-rows li::before{display:none;}
.mfb-ls-rows li{padding-inline-start:0;}
.mfb-ls-pad li{padding:12px 16px 12px 32px;border-radius:var(--mf-r2);
background:var(--mf-surface);}
.mfb-ls-pad li::before{inset-inline-start:12px;inset-block-start:20px;
inline-size:8px;block-size:8px;border-radius:50%;background:var(--mf-accent);}
.mfb-bc ol{display:flex;flex-wrap:wrap;align-items:center;margin:0;
padding:0;list-style:none;}
.mfb-bc a{display:inline-flex;align-items:center;
min-block-size:var(--mf-target);padding-inline:8px;color:var(--mf-fg-2);
text-decoration:none;font-weight:600;
transition:color .25s var(--mf-ease);}
.mfb-bc a${H}{color:var(--mf-fg);}
.mfb-bc a[aria-current="page"]{color:var(--mf-fg);font-weight:700;}
.mfb-bc li+li::before{content:"";}
.mfb-bc-slash li+li::before{content:"/";color:var(--mf-rule);}
.mfb-bc-chevron li+li::before{inline-size:8px;block-size:8px;
border:solid var(--mf-rule);border-width:2px 2px 0 0;
transform:rotate(calc(45deg * var(--d)));margin-inline-end:4px;}
.mfb-bc-dot li+li::before{inline-size:4px;block-size:4px;
border-radius:50%;background:var(--mf-rule);}
.mfb-bc-pill a{border-radius:99px;}
.mfb-bc-pill a[aria-current="page"]{background:var(--mf-surface);}
.mfb-bc-under a[aria-current="page"]{box-shadow:inset 0 -2px 0
var(--mf-accent);}
.mfb-bc-boxed li+li::before{content:"";}
.mfb-bc-boxed a{box-shadow:0 0 0 1px var(--mf-hair);
border-radius:var(--mf-r1);margin-inline-end:8px;}
.mfb-av{display:inline-flex;margin:0;}
.mfb-av span{display:grid;place-items:center;inline-size:40px;
block-size:40px;border-radius:50%;background:var(--mf-surface);
box-shadow:0 0 0 2px var(--mf-bg);font-size:.875rem;font-weight:700;}
.mfb-av-stack span+span{margin-inline-start:-8px;}
.mfb-av-gap span+span{margin-inline-start:8px;}
.mfb-av-square span{border-radius:var(--mf-r2);}
.mfb-av-ink span{background:var(--mf-fg);color:var(--mf-bg);}
.mfb-av-tonal span{background:color-mix(in oklch,var(--mf-accent) 18%,
var(--mf-bg));}
.mfb-tl{margin:0;padding:0;list-style:none;display:grid;gap:24px;
position:relative;}
.mfb-tl li{position:relative;display:grid;gap:4px;
padding-inline-start:32px;}
.mfb-tl b{font-variant-numeric:tabular-nums;}
.mfb-tl span{color:var(--mf-fg-2);}
.mfb-tl::before{content:"";position:absolute;inset-block:8px;
inset-inline-start:7px;inline-size:2px;background:var(--mf-rule);}
.mfb-tl li::before{content:"";position:absolute;inset-inline-start:0;
inset-block-start:4px;inline-size:16px;block-size:16px;
border-radius:50%;background:var(--mf-accent);
box-shadow:0 0 0 4px var(--mf-bg);}
.mfb-tl-ring li::before{background:var(--mf-bg);
box-shadow:inset 0 0 0 3px var(--mf-accent),0 0 0 4px var(--mf-bg);}
.mfb-tl-square li::before{border-radius:var(--mf-r1);}
.mfb-tl-dash::before{background:repeating-linear-gradient(var(--mf-rule) 0
8px,transparent 8px 12px,var(--mf-rule) 12px 13px);}
.mfb-tl-small li::before{inline-size:8px;block-size:8px;
inset-inline-start:4px;inset-block-start:8px;}
.mfb-tl-ink li::before{background:var(--mf-fg);}
@media (prefers-reduced-motion:reduce){.mfb-bc a{transition:none;}}
`;
