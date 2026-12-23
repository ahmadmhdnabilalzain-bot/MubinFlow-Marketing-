/** Status, tip, toast, meters, assistant, skeleton and chips. Colour
 * is never the only signal; every loop stops when motion is reduced. */
export const CSS_EL_FEEDBACK = `
.mf-root{--mfk-warn:oklch(.76 .13 80);--mfk-bad:oklch(.62 .15 38);}
.mfe-status{display:inline-flex;align-items:center;gap:10px;
min-block-size:1.75rem;font-weight:620;font-size:.9375rem;
color:var(--mf-fg);}
.mfe-status i{--c:var(--mf-accent);flex:none;inline-size:4px;block-size:4px;
border-radius:50%;background:var(--c);
box-shadow:0 0 6px 1.5px color-mix(in oklch,var(--c) 70%,transparent);}
.mfe-status[data-tone="warn"] i{--c:var(--mfk-warn);}
.mfe-status[data-tone="bad"] i{--c:var(--mfk-bad);}
.mfe-status[data-tone="idle"] i{--c:var(--mf-fg-2);box-shadow:none;}
.mfe-status[data-pulse="true"] i{animation:mfe-pulse 2s ease-in-out infinite;}
.mfe-tip{position:relative;display:inline-block;}
.mfe-tip>button{min-block-size:var(--mf-target);padding-inline:18px;
border:0;border-radius:99px;background:var(--mf-card-bg);color:var(--mf-fg);
font:inherit;font-weight:650;cursor:help;
box-shadow:0 0 0 1px var(--mf-rule),var(--mf-shadow-1);}
.mfe-tip>button:focus-visible{outline:3px solid var(--mf-focus);
outline-offset:2px;}
.mfe-tip [role="tooltip"]{position:absolute;inset-inline-start:0;
inset-block-start:calc(100% + 8px);z-index:2;inline-size:max-content;
max-inline-size:min(16rem,70vw);padding:10px 14px;
border-radius:var(--mf-r2);background:var(--mf-card-bg);color:var(--mf-fg);
font-size:.9375rem;line-height:1.5;
box-shadow:0 0 0 1px var(--mf-hair),var(--mf-shadow-3),var(--mf-hl);
opacity:0;visibility:hidden;transform:translateY(-4px);
transition:opacity .18s var(--mf-ease),transform .18s var(--mf-ease),
visibility 0s .18s;}
.mfe-tip:is(:hover,:focus-within,[data-open="true"]):not([data-off="true"])
[role="tooltip"]{opacity:1;visibility:visible;transform:none;
transition-delay:0s;}
.mfe-toast{display:flex;align-items:center;gap:6px;max-inline-size:28rem;
padding:6px 6px 6px 18px;padding-inline:18px 6px;border-radius:99px;
background:var(--mf-card-bg);font-weight:620;
box-shadow:0 0 0 1px var(--mf-hair),var(--mf-shadow-3),var(--mf-hl);
animation:mfe-slide .45s var(--mf-ease) both;}
.mfe-toast>span{flex:1;min-inline-size:0;}
.mfe-toast button{min-block-size:var(--mf-target);border:0;border-radius:99px;
background:none;color:var(--mf-fg);font:inherit;font-weight:700;
cursor:pointer;padding-inline:14px;}
.mfe-toast button:hover{background:color-mix(in oklch,var(--mf-fg) 8%,
transparent);}
.mfe-toast button:focus-visible{outline:3px solid var(--mf-focus);
outline-offset:1px;}
.mfe-toast-x{inline-size:var(--mf-target);padding:0;display:grid;
place-items:center;}
.mfe-toast-x i{position:relative;inline-size:.75rem;block-size:.75rem;}
.mfe-toast-x i::before,.mfe-toast-x i::after{content:"";position:absolute;
inset-inline:0;inset-block-start:calc(50% - 1px);block-size:2px;
border-radius:2px;background:currentColor;transform:rotate(45deg);}
.mfe-toast-x i::after{transform:rotate(-45deg);}
.mfe-bars{display:grid;gap:16px;margin:0;padding:0;list-style:none;
max-inline-size:24rem;}
.mfe-bar-top{display:flex;justify-content:space-between;gap:12px;
font-weight:620;margin-block-end:6px;}
.mfe-bar-top output{font-variant-numeric:tabular-nums;color:var(--mf-fg-2);
unicode-bidi:isolate;}
.mfe-bar{display:block;block-size:8px;border-radius:99px;overflow:hidden;
background:var(--mf-rule);}
.mfe-bar>span{display:block;block-size:100%;border-radius:inherit;
background:var(--mf-accent);transform-origin:inline-start;
transform:scaleX(var(--f));
animation:mfe-fill .9s var(--mf-ease) backwards;
animation-delay:calc(var(--k) * 120ms);}
[dir="rtl"] .mfe-bar>span{transform-origin:100% 50%;}
.mfe-donut{--s:9rem;position:relative;display:grid;place-items:center;
align-content:center;inline-size:var(--s);block-size:var(--s);
border-radius:50%;text-align:center;padding:1.25rem;
background:conic-gradient(var(--mf-accent) var(--p),var(--mf-rule) 0);
-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 10px),
#000 calc(100% - 9px));mask:radial-gradient(farthest-side,transparent
calc(100% - 10px),#000 calc(100% - 9px));}
.mfe-donut-wrap{position:relative;display:inline-grid;}
.mfe-ask{display:grid;gap:12px;max-inline-size:34rem;
grid-template-columns:minmax(0,1fr);}
.mfe-ask-box{display:flex;align-items:center;gap:6px;padding:6px;
border-radius:99px;background:var(--mf-card-bg);
box-shadow:0 0 0 1px var(--mf-rule),var(--mf-shadow-2),var(--mf-hl);}
.mfe-ask-box:focus-within{box-shadow:0 0 0 2px var(--mf-focus),
0 0 0 6px var(--mf-glow);outline:3px solid transparent;}
.mfe-ask-box input{flex:1;min-inline-size:0;min-block-size:var(--mf-target);
border:0;background:none;color:inherit;font:inherit;padding-inline:16px;
outline:0;}
.mfe-ask-box button{flex:none;max-inline-size:45%;
min-block-size:var(--mf-target);border:0;
border-radius:99px;padding-inline:20px;background:var(--mf-accent);
color:var(--mf-on-accent);font:inherit;font-weight:700;cursor:pointer;}
.mfe-ask-box button:focus-visible,.mfe-ask-chips button:focus-visible{
outline:3px solid var(--mf-focus);outline-offset:2px;}
.mfe-ask-chips{display:flex;flex-wrap:wrap;gap:8px;}
.mfe-ask-chips button,.mfe-chips button{min-block-size:var(--mf-target);
padding-inline:16px;border:0;border-radius:99px;
background:var(--mf-surface);color:var(--mf-fg);font:inherit;
font-weight:600;font-size:.9375rem;cursor:pointer;
box-shadow:inset 0 0 0 1px var(--mf-hair);
transition:background var(--mf-fast) var(--mf-ease),
transform .12s var(--mf-ease);}
.mfe-ask-chips button:hover,.mfe-chips button:hover{
background:color-mix(in oklch,var(--mf-accent) 14%,var(--mf-surface));}
.mfe-ask-chips button:active,.mfe-chips button:active{transform:scale(.97);}
.mfe-ask-reply{margin:0;min-block-size:1.5rem;color:var(--mf-fg-2);
animation:mfe-in .3s var(--mf-ease);}
.mfe-skel{display:grid;gap:12px;max-inline-size:26rem;}
.mfe-skel-l{position:relative;display:block;block-size:14px;
border-radius:99px;overflow:hidden;background:var(--mf-rule);
inline-size:calc(var(--w,100) * 1%);}
.mfe-skel-l[data-w="40"]{--w:40}.mfe-skel-l[data-w="86"]{--w:86}
.mfe-skel-l[data-w="64"]{--w:64}
.mfe-skel-l::after{content:"";position:absolute;inset:0;
background:radial-gradient(60% 100% at 50% 50%,
color-mix(in oklch,var(--mf-fg) 14%,transparent),transparent);
transform:translateX(-100%);animation:mfe-sweepx 1.6s ease-in-out infinite;}
[dir="rtl"] .mfe-skel-l::after{animation-name:mfe-sweepx-rtl;}
.mfe-chips{display:grid;gap:10px;}
.mfe-chips [role="group"]{display:flex;flex-wrap:wrap;gap:8px;}
.mfe-chips button[aria-pressed="true"]{background:var(--mf-accent);
color:var(--mf-on-accent);box-shadow:none;}
.mfe-chips button:focus-visible{outline:3px solid var(--mf-focus);
outline-offset:2px;}
.mfe-chips output{font-size:.9375rem;color:var(--mf-fg-2);
font-variant-numeric:tabular-nums;}
@keyframes mfe-pulse{50%{opacity:.35}}
@keyframes mfe-slide{from{opacity:0;transform:translateY(12px)}}
@keyframes mfe-fill{from{transform:scaleX(0)}}
@keyframes mfe-in{from{opacity:0;transform:translateY(.5em)}}
@keyframes mfe-sweepx{to{transform:translateX(100%)}}
@keyframes mfe-sweepx-rtl{from{transform:translateX(100%)}
to{transform:translateX(-100%)}}
@media (prefers-reduced-motion:reduce){.mfe-status i,.mfe-toast,
.mfe-bar>span,.mfe-ask-reply,.mfe-skel-l::after{animation:none}
.mfe-tip [role="tooltip"],.mfe-ask-chips button,.mfe-chips button{
transition:none}.mfe-skel-l::after{display:none}}
`;
