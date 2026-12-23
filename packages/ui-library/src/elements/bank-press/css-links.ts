/** Links and chips: the mark that draws on hover or focus, and the
 * filters that turn on and off. */
const H = ":is(:hover,:focus-visible)";
export const CSS_LINKS = `
.mfb-lnk>span{position:relative;}
.mfb-lnk>span::after{content:"";position:absolute;inset-inline:0;
inset-block-end:-4px;block-size:2px;background:var(--mf-accent);
transform:scaleX(0);transform-origin:var(--o);
transition:transform .3s var(--mf-ease);}
.mfb-lnk-grow${H}>span::after{transform:scaleX(1);}
.mfb-lnk-centre>span::after{transform-origin:50% 50%;}
.mfb-lnk-centre${H}>span::after{transform:scaleX(1);}
.mfb-lnk-rest>span::after{transform:scaleX(1);opacity:.4;
transition:opacity .25s var(--mf-ease);}
.mfb-lnk-rest${H}>span::after{opacity:1;}
.mfb-lnk-thick>span::after{transform:scaleX(1);block-size:1px;
transition:transform .25s var(--mf-ease);transform-origin:50% 100%;}
.mfb-lnk-thick${H}>span::after{transform:scaleX(1) scaleY(4);}
.mfb-lnk-strike>span::after{inset-block-end:50%;}
.mfb-lnk-strike${H}>span::after{transform:scaleX(1);}
.mfb-lnk-over>span::after{inset-block-end:auto;inset-block-start:-4px;}
.mfb-lnk-over${H}>span::after{transform:scaleX(1);}
.mfb-lnk-highlight>span::after{inset-block:0;block-size:auto;z-index:-1;
opacity:.28;}
.mfb-lnk-highlight${H}>span::after{transform:scaleX(1);}
.mfb-lnk-highlight{isolation:isolate;}
.mfb-lnk-block>span::after{inset-block:-4px;block-size:auto;z-index:-1;
background:var(--mf-fg);transform-origin:50% 100%;transform:scaleY(0);}
.mfb-lnk-block{isolation:isolate;padding-inline:8px;}
.mfb-lnk-block${H}{color:var(--mf-bg);}
.mfb-lnk-block${H}>span::after{transform:scale(1);}
.mfb-lnk-dotted>span::after{block-size:0;border-block-end:2px dotted
var(--mf-accent);transform:scaleX(1);opacity:.6;}
.mfb-lnk-dotted${H}>span::after{border-block-end-style:solid;opacity:1;}
.mfb-lnk-fade{color:var(--mf-fg-2);}
.mfb-lnk-fade${H}{color:var(--mf-fg);}
.mfb-lnk-accent${H}{color:var(--mf-accent);}
.mfb-lnk-nudge${H}{transform:translateX(calc(var(--d) * 4px));}
.mfb-lnk-arrow>i,.mfb-lnk-arrow-pop>i{display:block;inline-size:8px;
block-size:8px;border:solid currentColor;border-width:2px 2px 0 0;
transform:rotate(calc(45deg * var(--d)));
transition:transform .25s var(--mf-ease),opacity .25s var(--mf-ease);}
.mfb-lnk-arrow${H}>i{transform:translateX(calc(var(--d) * 4px))
rotate(calc(45deg * var(--d)));}
.mfb-lnk-arrow-pop>i{opacity:0;
transform:translateX(calc(var(--d) * -6px)) rotate(calc(45deg * var(--d)));}
.mfb-lnk-arrow-pop${H}>i{opacity:1;transform:rotate(calc(45deg * var(--d)));}
.mfb-lnk-bracket::before,.mfb-lnk-bracket::after{opacity:0;
transition:opacity .25s var(--mf-ease),transform .25s var(--mf-ease);}
.mfb-lnk-bracket::before{content:"[";transform:translateX(
calc(var(--d) * 6px));}
.mfb-lnk-bracket::after{content:"]";transform:translateX(
calc(var(--d) * -6px));}
[dir="rtl"] .mfb-lnk-bracket::before{content:"]";}
[dir="rtl"] .mfb-lnk-bracket::after{content:"[";}
.mfb-lnk-bracket${H}::before,.mfb-lnk-bracket${H}::after{opacity:1;
transform:none;}
.mfb-lnk-swap{overflow:hidden;}
.mfb-lnk-swap>span{display:inline-grid;transition:transform .3s
var(--mf-ease);}
.mfb-lnk-swap>span::after{content:attr(data-t);content:attr(data-t)/"";
inset:auto;position:absolute;
inset-inline:0;block-size:auto;background:none;transform:translateY(120%);
color:var(--mf-accent);}
.mfb-lnk-swap${H}>span{transform:translateY(-100%);}
.mfb-lnk-swap${H}>span::after{transform:translateY(220%);}
.mfb-lnk-weight{font-variation-settings:"wght" 560;}
.mfb-lnk-weight${H}{font-weight:760;}
.mfb-lnk-chip>span{padding:8px 16px;border-radius:99px;
box-shadow:0 0 0 1px var(--mf-hair);
transition:background-color .25s var(--mf-ease);}
.mfb-lnk-chip>span::after{display:none;}
.mfb-lnk-chip${H}>span{background:var(--mf-surface);}
.mfb-lnk-index{counter-increment:mfb;}
.mfb-lnk-index::before{content:"01";font-variant-numeric:tabular-nums;
color:var(--mf-fg-2);font-weight:600;font-size:.875rem;
transition:color .25s var(--mf-ease);}
.mfb-lnk-index${H}::before{color:var(--mf-accent);}
.mfb-lnk-long>span::after{inset-inline-end:-24px;}
.mfb-lnk-long${H}>span::after{transform:scaleX(1);}
.mfb-chip-fill[aria-pressed="false"]{background:var(--mf-surface);
box-shadow:none;}
.mfb-chip-fill[aria-pressed="true"]{background:var(--mf-accent);
color:var(--mf-on-accent);}
.mfb-chip-tonal[aria-pressed="true"]{color:var(--mf-fg);
background:color-mix(in oklch,var(--mf-accent) 18%,var(--mf-bg));
box-shadow:0 0 0 1px var(--mf-accent);}
.mfb-chip-check>i{display:block;inline-size:10px;block-size:5px;
border:solid currentColor;border-width:0 0 2px 2px;
transform:rotate(-45deg) translateY(-1px) scale(0);
transition:transform .25s var(--mf-ease);}
.mfb-chip-check[aria-pressed="true"]>i{
transform:rotate(-45deg) translateY(-1px) scale(1);}
.mfb-chip-dot>i{display:block;inline-size:8px;block-size:8px;
border-radius:50%;background:var(--mf-fg-2);
transition:background-color .25s var(--mf-ease);}
.mfb-chip-dot[aria-pressed="true"]>i{background:var(--mf-accent);}
.mfb-chip-dot[aria-pressed="true"]{background:var(--mf-surface);
color:var(--mf-fg);box-shadow:0 0 0 1px var(--mf-rule);}
.mfb-chip-underline{border-radius:0;box-shadow:none;
box-shadow:inset 0 -1px 0 var(--mf-hair);}
.mfb-chip-underline[aria-pressed="true"]{background:transparent;
color:var(--mf-fg);box-shadow:inset 0 -3px 0 var(--mf-accent);}
.mfb-chip-square{border-radius:var(--mf-r1);}
.mfb-chip-ghost{box-shadow:none;}
.mfb-chip-ghost${H}{background:var(--mf-surface);}
.mfb-chip-ghost[aria-pressed="true"]{background:var(--mf-surface);
color:var(--mf-fg);box-shadow:0 0 0 1px var(--mf-fg);}
.mfb-chip-lift${H}{transform:translateY(-2px);}
.mfb-chip-lift{transition:transform .25s var(--mf-ease),
background-color .25s var(--mf-ease);}
.mfb-chip-ring[aria-pressed="true"]{background:transparent;
color:var(--mf-fg);box-shadow:0 0 0 2px var(--mf-accent);}
.mfb-chip-plain[aria-pressed="false"]{opacity:.8;}
`;
