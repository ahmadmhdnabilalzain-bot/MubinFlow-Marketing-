/** Buttons, text effects, section breaks and steps. Motion is on
 * transform and opacity; every loop stops when motion is reduced. */
export const CSS_EL_ACTIONS = `
.mfe-press{position:relative;display:inline-flex;align-items:center;
gap:10px;min-block-size:3.25rem;padding-inline:26px;border:0;
border-radius:99px;background:var(--mf-accent);color:var(--mf-on-accent);
font:inherit;font-weight:700;cursor:pointer;
box-shadow:var(--mf-shadow-2),var(--mf-hl);
transition:transform .14s var(--mf-ease),
box-shadow .14s var(--mf-ease);}
.mfe-press:hover{transform:translateY(-1px);}
.mfe-press:active{transform:translateY(1px) scale(.985);
box-shadow:var(--mf-shadow-1);}
.mfe-press:focus-visible{outline:3px solid var(--mf-focus);
outline-offset:3px;}
.mfe-press[data-phase="busy"]{cursor:progress;}
.mfe-press-dot{display:none;inline-size:.875rem;block-size:.875rem;
border-radius:50%;border:2px solid currentColor;
border-inline-end-color:transparent;animation:mfe-turn .8s linear infinite;}
.mfe-press[data-phase="busy"] .mfe-press-dot{display:inline-block;}
.mfe-press[data-phase="done"]{background:var(--mf-card-bg);
color:var(--mf-fg);box-shadow:inset 0 0 0 2px var(--mf-accent),
var(--mf-shadow-1);}
.mfe-arrow{display:inline-flex;align-items:center;gap:12px;
min-block-size:3.25rem;padding-inline:24px;border-radius:99px;
color:var(--mf-fg);font-weight:680;text-decoration:none;
box-shadow:inset 0 0 0 1.5px var(--mf-fg);
transition:background var(--mf-fast) var(--mf-ease),
color var(--mf-fast) var(--mf-ease);}
.mfe-arrow[data-quiet="true"]{box-shadow:none;padding-inline:8px;}
.mfe-arrow i{inline-size:.5625rem;block-size:.5625rem;
border:solid currentColor;border-width:2px 2px 0 0;
transform:rotate(45deg);transition:transform .2s var(--mf-ease);}
.mfe-arrow:hover{background:color-mix(in oklch,var(--mf-accent) 18%,
transparent);}
.mfe-arrow[data-quiet="true"]:hover{background:none;color:var(--mf-fg);}
.mfe-arrow:hover i{transform:translateX(4px) rotate(45deg);}
[dir="rtl"] .mfe-arrow i{transform:rotate(-135deg);}
[dir="rtl"] .mfe-arrow:hover i{transform:translateX(-4px) rotate(-135deg);}
.mfe-arrow:focus-visible{outline:3px solid var(--mf-focus);
outline-offset:3px;}
.mfe-words{margin:0;font-size:clamp(1.75rem,5vw,2.75rem);line-height:1.25;
font-weight:720;max-inline-size:22ch;}
.mfe-words span{display:inline-block;
animation:mfe-in .6s var(--mf-ease) backwards;
animation-delay:calc(var(--k) * 90ms);}
.mfe-ticker{position:relative;display:flex;align-items:center;gap:12px;
max-inline-size:100%;
padding-block:14px;border-block:.5px solid var(--mf-hair);}
.mfe-tick-view{overflow:hidden;flex:1;min-inline-size:0;}
.mfe-tick-stop{flex:none;min-block-size:44px;min-inline-size:44px;
padding-inline:14px;border:1px solid var(--mf-hair);border-radius:99px;
background:var(--mf-card-bg);color:var(--mf-fg);font:inherit;
cursor:pointer;}
.mfe-tick-stop:focus-visible{outline:3px solid var(--mf-accent);
outline-offset:2px;}
.mfe-ticker[data-run="false"] .mfe-tick-track{animation-play-state:paused;}
.mf-root .mfe-ticker[data-run="true"] .mfe-tick-track{
animation:mfe-drift 26s linear infinite!important;}
.mf-root[dir="rtl"] .mfe-ticker[data-run="true"] .mfe-tick-track{
animation-name:mfe-drift-rtl!important;}
.mfe-tick-track{display:flex;inline-size:max-content;
animation:mfe-drift 26s linear infinite;}
.mfe-ticker:hover .mfe-tick-track{animation-play-state:paused;}
.mfe-tick-row{display:flex;flex:none;gap:48px;padding-inline-end:48px;
font-weight:650;font-size:1.125rem;color:var(--mf-fg-2);}
[dir="rtl"] .mfe-tick-track{animation-name:mfe-drift-rtl;}
.mfe-curtain{display:grid;grid-template-columns:minmax(0,1fr) auto
minmax(0,1fr);align-items:center;gap:16px;max-inline-size:40rem;}
.mfe-curtain-line{block-size:.5px;background:var(--mf-rule);
transform-origin:inline-start;animation:mfe-draw 1.2s var(--mf-ease) both;}
[dir="rtl"] .mfe-curtain-line{transform-origin:100% 50%;}
.mfe-curtain-t{font-size:.875rem;font-weight:650;color:var(--mf-fg-2);}
.mfe-shutter{position:relative;overflow:hidden;max-inline-size:34rem;
padding:28px;border-radius:var(--mf-r3);background:var(--mf-card-bg);
box-shadow:0 0 0 1px var(--mf-hair),var(--mf-shadow-2),var(--mf-hl);}
.mfe-shutter h3{margin:0 0 8px;font-size:1.375rem;}
.mfe-shutter p{margin:0;color:var(--mf-fg-2);line-height:1.65;}
.mfe-shutter-body{animation:mfe-in .7s var(--mf-ease) .35s backwards;}
.mfe-shutter-cover{position:absolute;inset:0;
background:color-mix(in oklch,var(--mf-accent) 60%,var(--mf-card-bg));
transform-origin:100% 50%;animation:mfe-sweep .9s var(--mf-ease) forwards;}
[dir="rtl"] .mfe-shutter-cover{transform-origin:0 50%;}
.mfe-steps{display:grid;gap:0;margin:0;padding:0;list-style:none;
max-inline-size:26rem;}
.mfe-steps li{position:relative;display:flex;align-items:center;gap:16px;
min-block-size:3.5rem;}
.mfe-steps li:not(:last-child)::after{content:"";position:absolute;
inset-inline-start:calc(.9375rem - .25px);inset-block-start:calc(50% + 1rem);
block-size:calc(100% - 1rem);inline-size:.5px;background:var(--mf-rule);}
.mfe-step-mark{display:grid;place-items:center;flex:none;
inline-size:1.875rem;block-size:1.875rem;border-radius:50%;
font-size:.875rem;font-weight:700;font-variant-numeric:tabular-nums;
box-shadow:inset 0 0 0 1.5px var(--mf-rule);color:var(--mf-fg-2);}
.mfe-steps li[data-state="done"] .mfe-step-mark{background:var(--mf-accent);
box-shadow:none;position:relative;}
.mfe-steps li[data-state="done"] .mfe-step-mark::after{content:"";
inline-size:.3125rem;block-size:.625rem;border:solid var(--mf-on-accent);
border-width:0 2px 2px 0;transform:rotate(45deg) translateY(-1px);}
.mfe-steps li[data-state="now"] .mfe-step-mark{color:var(--mf-fg);
box-shadow:inset 0 0 0 2px var(--mf-accent),0 0 0 4px var(--mf-glow);
animation:mfe-beat 2.4s var(--mf-ease) 2;}
.mfe-step-t{font-weight:620;color:var(--mf-fg-2);}
.mfe-steps li[data-state="now"] .mfe-step-t{color:var(--mf-fg);
font-weight:720;}
@keyframes mfe-turn{to{transform:rotate(360deg)}}
@keyframes mfe-in{from{opacity:0;transform:translateY(.5em)}}
@keyframes mfe-drift{to{transform:translateX(-50%)}}
@keyframes mfe-drift-rtl{to{transform:translateX(50%)}}
@keyframes mfe-draw{from{transform:scaleX(0)}}
@keyframes mfe-sweep{to{transform:scaleX(0)}}
@keyframes mfe-beat{50%{transform:scale(1.08)}}
@media (prefers-reduced-motion:reduce){.mfe-press,.mfe-arrow,.mfe-arrow i{
transition:none}.mfe-press-dot,.mfe-words span,
.mfe-curtain-line,.mfe-shutter-body,.mfe-shutter-cover,
.mfe-steps li[data-state="now"] .mfe-step-mark{animation:none}
.mfe-shutter-cover{transform:scaleX(0)}
.mfe-ticker:not([data-run="true"]) .mfe-tick-view{overflow:auto}
.mfe-ticker:not([data-run="true"]) .mfe-tick-track{animation:none;
inline-size:auto}
.mfe-ticker:not([data-run="true"]) .mfe-tick-row{flex:1;flex-wrap:wrap}
.mfe-ticker:not([data-run="true"]) .mfe-tick-row+.mfe-tick-row{
display:none}}
`;
