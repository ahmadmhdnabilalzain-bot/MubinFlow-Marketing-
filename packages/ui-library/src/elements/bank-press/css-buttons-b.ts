/** Buttons, second half: marks, label swaps, states and edges. */
const H = ":is(:hover,:focus-visible)";
export const CSS_BTN_B = `
.mfb-btn-underline{--k:var(--mf-fg);background:transparent;}
.mfb-btn-underline::after{inset:auto 24px 8px;block-size:2px;
background:var(--mf-accent);transform:scaleX(.2);transform-origin:var(--o);
transition:transform .3s var(--mf-ease);}
.mfb-btn-underline${H}::after{transform:scaleX(1);}
.mfb-btn-arrow>i,.mfb-btn-arrow-reveal>i,.mfb-btn-split>i{display:block;
inline-size:10px;block-size:10px;border:solid currentColor;
border-width:2px 2px 0 0;transform:rotate(calc(45deg * var(--d)));
transition:transform .25s var(--mf-ease),opacity .25s var(--mf-ease);}
.mfb-btn-arrow${H}>i{transform:translateX(calc(var(--d) * 6px))
rotate(calc(45deg * var(--d)));}
.mfb-btn-arrow-reveal{padding-inline:24px 16px;}
.mfb-btn-arrow-reveal>i{opacity:0;
transform:translateX(calc(var(--d) * -8px)) rotate(calc(45deg * var(--d)));}
.mfb-btn-arrow-reveal${H}>i{opacity:1;
transform:rotate(calc(45deg * var(--d)));}
.mfb-btn-split{padding-inline:24px 0;gap:20px;}
.mfb-btn-split>i{box-sizing:content-box;padding:16px;
border-inline-start:0;background:none;}
.mfb-btn-split::after{inset:0 0 0 auto;inline-size:var(--mf-target);
background:color-mix(in oklch,var(--mf-fg) 22%,transparent);}
[dir="rtl"] .mfb-btn-split::after{inset:0 auto 0 0;}
.mfb-btn-split${H}>i{transform:translateX(calc(var(--d) * 3px))
rotate(calc(45deg * var(--d)));}
.mfb-btn-swap-up>span,.mfb-btn-swap-down>span{display:inline-grid;
overflow:hidden;}
.mfb-btn-swap-up>span::after,.mfb-btn-swap-down>span::after{
content:attr(data-t);content:attr(data-t)/"";
position:absolute;inset-inline:0;
transition:transform .3s var(--mf-ease);}
.mfb-btn-swap-up>span{position:relative;}
.mfb-btn-swap-up>span::after{transform:translateY(120%);}
.mfb-btn-swap-down>span::after{transform:translateY(-120%);}
.mfb-btn-swap-up>span,.mfb-btn-swap-down>span{transition:transform .3s
var(--mf-ease);}
.mfb-btn-swap-up${H}>span{transform:translateY(-120%);}
.mfb-btn-swap-up${H}>span::after{transform:translateY(240%);}
.mfb-btn-swap-down${H}>span{transform:translateY(120%);}
.mfb-btn-swap-down${H}>span::after{transform:translateY(-240%);}
.mfb-btn-shine::before{inset:0 -40%;z-index:0;
background:linear-gradient(100deg,transparent 35%,
color-mix(in oklch,var(--mf-bg) 40%,transparent) 50%,transparent 65%);
transform:translateX(calc(var(--d) * -110%));
transition:transform .5s var(--mf-ease);}
.mfb-btn-shine${H}::before{transform:translateX(calc(var(--d) * 110%));}
.mfb-btn-stripes::before{inset:0 -32px;z-index:0;opacity:.35;
background:repeating-linear-gradient(135deg,transparent 0 6px,
color-mix(in oklch,var(--mf-bg) 50%,transparent) 6px 10px,
transparent 10px 16px);
transition:transform .4s var(--mf-ease);}
.mfb-btn-stripes${H}::before{transform:translateX(calc(var(--d) * 32px));}
.mfb-btn-dots::before{z-index:0;opacity:0;
background:radial-gradient(color-mix(in oklch,var(--mf-bg) 45%,transparent)
1.5px,transparent 2px) 0 0/8px 8px;transition:opacity .3s var(--mf-ease);}
.mfb-btn-dots${H}::before{opacity:1;}
.mfb-btn-brackets{--k:var(--mf-fg);background:transparent;}
.mfb-btn-brackets::before{z-index:0;inset:8px;
border:solid var(--mf-accent);border-width:2px 0 0 2px;
inline-size:12px;block-size:12px;transform:scale(0);transform-origin:0 0;
transition:transform .25s var(--mf-ease);}
.mfb-btn-brackets::after{inset:auto 8px 8px auto;inline-size:12px;
block-size:12px;border:solid var(--mf-accent);border-width:0 2px 2px 0;
transform:scale(0);transform-origin:100% 100%;
transition:transform .25s var(--mf-ease);}
.mfb-btn-brackets${H}::before,.mfb-btn-brackets${H}::after{
transform:scale(1);}
.mfb-btn-offset{--k:var(--mf-fg);background:transparent;
box-shadow:0 0 0 1px var(--mf-fg);}
.mfb-btn-offset::before{inset:0;z-index:-1;border-radius:inherit;
background:var(--mf-accent);transform:translate(calc(var(--d) * 4px),4px);
transition:transform .25s var(--mf-ease);}
.mfb-btn-offset${H}::before{transform:translate(calc(var(--d) * 8px),8px);}
.mfb-btn-offset{overflow:visible;margin-inline-end:8px;margin-block-end:8px;}
.mfb-btn-plus>i{display:block;position:relative;inline-size:12px;
block-size:12px;transition:transform .3s var(--mf-ease);}
.mfb-btn-plus>i::before,.mfb-btn-plus>i::after{content:"";position:absolute;
background:currentColor;inset:5px 0;block-size:2px;}
.mfb-btn-plus>i::after{inset:0 5px;block-size:auto;inline-size:2px;}
.mfb-btn-plus${H}>i{transform:rotate(90deg);}
.mfb-btn-dot>i{display:block;inline-size:8px;block-size:8px;
border-radius:50%;background:currentColor;opacity:.7;
transition:transform .25s var(--mf-ease),opacity .25s var(--mf-ease);}
.mfb-btn-dot${H}>i{transform:scale(1.5);opacity:1;}
.mfb-btn-busy{cursor:progress;}
.mfb-btn-busy>i{display:block;inline-size:16px;block-size:16px;
border-radius:50%;border:2px solid color-mix(in oklch,currentColor 30%,
transparent);border-block-start-color:currentColor;
animation:mfb-spin .9s linear infinite;}
.mfb-btn-done>i{display:block;inline-size:12px;block-size:6px;
border:solid currentColor;border-width:0 0 2px 2px;
transform:rotate(-45deg) translateY(-2px);}
.mfb-btn-done{background:color-mix(in oklch,var(--mf-accent) 22%,
var(--mf-bg));--k:var(--mf-fg);}
.mfb-btn-quiet{--k:var(--mf-fg-2);background:transparent;
font-weight:600;}
.mfb-btn-quiet${H}{--k:var(--mf-fg);background:var(--mf-surface);}
.mfb-btn-block{inline-size:100%;}
.mfb-btn-block${H}{background:color-mix(in oklch,var(--c) 86%,var(--mf-fg));}
.mfb-btn-hairline{--k:var(--mf-fg);background:var(--mf-card-bg);
box-shadow:0 0 0 1px var(--mf-hair),var(--mf-shadow-2);}
.mfb-btn-hairline${H}{transform:translateY(-2px);box-shadow:0 0 0 1px
var(--mf-rule),var(--mf-shadow-2);}
@keyframes mfb-spin{to{transform:rotate(360deg)}}
`;
