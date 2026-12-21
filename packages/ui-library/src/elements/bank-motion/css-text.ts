/** Words that arrive: each look moves whole words, never letters, so
 * Arabic keeps its joins. They play once on load; still when motion
 * is reduced. */
const H = ":is(:hover,:focus-visible)";
export const CSS_TEXT = `
.mfb-tx{margin:0;font-size:1.5rem;font-weight:650;line-height:1.5;
display:flex;flex-wrap:wrap;gap:0 12px;}
.mfb-tx>span{display:inline-block;animation-fill-mode:both;
animation-duration:.6s;animation-timing-function:var(--mf-ease);
animation-delay:calc(var(--i) * .08s);}
.mfb-tx-rise>span{animation-name:mfb-t-rise;}
.mfb-tx-fade>span{animation-name:mfb-t-fade;}
.mfb-tx-drop>span{animation-name:mfb-t-drop;}
.mfb-tx-slide>span{animation-name:mfb-t-slide;}
.mfb-tx-zoom>span{animation-name:mfb-t-zoom;}
.mfb-tx-blur>span{animation-name:mfb-t-blur;}
.mfb-tx-mask>span{animation:mfb-t-mask .6s var(--mf-ease) both;
animation-delay:calc(var(--i) * .08s);}
.mfb-tx-wipe>span{animation-name:mfb-t-wipe;}
.mfb-tx-turn>span{animation-name:mfb-t-turn;}
.mfb-tx-swing>span{transform-origin:0 100%;animation-name:mfb-t-swing;}
.mfb-tx-grow>span{animation-name:mfb-t-grow;transform-origin:50% 100%;}
.mfb-tx-late>span{animation-name:mfb-t-rise;animation-delay:
calc(var(--i) * .3s);}
.mfb-tx-quick>span{animation-name:mfb-t-fade;animation-duration:.3s;
animation-delay:calc(var(--i) * .04s);}
.mfb-tx-type{display:block;inline-size:fit-content;
animation:mfb-t-type 1.6s steps(20) both;}
.mfb-tx-type>span{animation:none;}
.mfb-tx-line>span{position:relative;animation:none;}
.mfb-tx-line>span::after{content:"";position:absolute;inset-inline:0;
inset-block-end:-4px;block-size:2px;background:var(--mf-accent);
transform-origin:var(--o);animation:mfb-t-line .6s var(--mf-ease) both;
animation-delay:calc(var(--i) * .1s);}
.mfb-tx-mark>span{position:relative;isolation:isolate;animation:none;}
.mfb-tx-mark>span::after{content:"";position:absolute;inset-inline:-4px;
inset-block:50% 0;z-index:-1;background:color-mix(in oklch,
var(--mf-accent) 30%,transparent);transform-origin:var(--o);
animation:mfb-t-line .6s var(--mf-ease) both;
animation-delay:calc(var(--i) * .1s);}
.mfb-tx-strike>span{position:relative;animation:none;color:var(--mf-fg-2);}
.mfb-tx-strike>span::after{content:"";position:absolute;inset-inline:0;
inset-block-start:50%;block-size:2px;background:currentColor;
transform-origin:var(--o);animation:mfb-t-line .5s var(--mf-ease) both;
animation-delay:calc(var(--i) * .12s);}
.mfb-tx-hover>span{animation:none;transition:color .25s var(--mf-ease),
transform .25s var(--mf-ease);color:var(--mf-fg-2);}
.mfb-tx-hover${H}>span,.mfb-tx-hover>span${H}{color:var(--mf-fg);}
.mfb-tx-hover>span:hover{transform:translateY(-4px);}
.mfb-tx-accent>span{animation:none;transition:color .25s var(--mf-ease);}
.mfb-tx-accent>span:hover{color:var(--mf-accent);}
.mfb-tx-weight>span{animation:none;transition:transform .25s var(--mf-ease);
font-weight:520;}
.mfb-tx-weight>span:hover{font-weight:800;}
.mfb-tx-dim>span{animation:none;color:var(--mf-fg-2);
transition:color .25s var(--mf-ease);}
.mfb-tx-dim:hover>span{color:color-mix(in oklch,var(--mf-fg) 50%,
var(--mf-bg));}
.mfb-tx-dim>span:hover{color:var(--mf-fg);}
.mfb-tx-shift>span{animation:none;transition:transform .3s var(--mf-ease);}
.mfb-tx-shift>span:nth-child(odd):hover{transform:translateY(-4px);}
.mfb-tx-shift>span:nth-child(even):hover{transform:translateY(4px);}
.mfb-tx-cycle>span{animation:mfb-t-cycle 3s var(--mf-ease) infinite;
animation-delay:calc(var(--i) * .3s);color:var(--mf-fg-2);}
@keyframes mfb-t-rise{from{opacity:0;transform:translateY(16px)}}
@keyframes mfb-t-fade{from{opacity:0}}
@keyframes mfb-t-drop{from{opacity:0;transform:translateY(-16px)}}
@keyframes mfb-t-slide{from{opacity:0;transform:translateX(calc(var(--d) *
-24px))}}
@keyframes mfb-t-zoom{from{opacity:0;transform:scale(.6)}}
@keyframes mfb-t-blur{from{opacity:0;filter:blur(8px)}}
@keyframes mfb-t-mask{from{clip-path:inset(0 0 100% 0);
transform:translateY(8px)}}
@keyframes mfb-t-wipe{from{clip-path:inset(0 0 0 100%)}}
@keyframes mfb-t-turn{from{opacity:0;transform:rotate(calc(var(--d) * -8deg))
translateY(12px)}}
@keyframes mfb-t-swing{from{opacity:0;transform:rotate(calc(var(--d) * 12deg))}}
@keyframes mfb-t-grow{from{opacity:0;transform:scaleY(.2)}}
@keyframes mfb-t-type{from{clip-path:inset(0 100% 0 0)}
to{clip-path:inset(0 0 0 0)}}
[dir="rtl"] .mfb-tx-type{animation-name:mfb-t-type-rtl;}
[dir="rtl"] .mfb-tx-wipe>span{animation-name:mfb-t-wipe-rtl;}
@keyframes mfb-t-type-rtl{from{clip-path:inset(0 0 0 100%)}
to{clip-path:inset(0 0 0 0)}}
@keyframes mfb-t-wipe-rtl{from{clip-path:inset(0 100% 0 0)}}
@keyframes mfb-t-line{from{transform:scaleX(0)}}
@keyframes mfb-t-cycle{0%,20%,100%{color:var(--mf-fg-2)}
10%{color:var(--mf-fg)}}
@media (prefers-reduced-motion:reduce){.mfb-tx,.mfb-tx>span,
.mfb-tx>span::after{animation:none;transition:none;}}
`;
