/** Loaders in CSS only: no svg, no picture. Each look turns one
 * property of the nine marks; the rest are hidden. */
export const CSS_LOADERS = `
.mfb-ld{display:inline-flex;align-items:center;}
.mfb-ld-art{--s:32px;--g:4px;position:relative;display:inline-grid;
place-items:center;inline-size:var(--s);block-size:var(--s);
color:var(--mf-accent);}
.mfb-ld-art>i{display:none;position:absolute;background:currentColor;}
.mfb-ld-ring .mfb-ld-art>i:nth-child(1){display:block;inset:0;
background:none;border-radius:50%;border:4px solid
color-mix(in oklch,currentColor 22%,transparent);
border-block-start-color:currentColor;
animation:mfb-turn .9s linear infinite;}
.mfb-ld-arc .mfb-ld-art>i:nth-child(1){display:block;inset:0;
background:none;border-radius:50%;border:4px solid transparent;
border-block-start-color:currentColor;border-inline-end-color:currentColor;
animation:mfb-turn 1.1s linear infinite;}
.mfb-ld-twin .mfb-ld-art>i:nth-child(-n+2){display:block;inset:0;
background:none;border-radius:50%;border:4px solid transparent;
border-block-start-color:currentColor;
animation:mfb-turn 1s linear infinite;}
.mfb-ld-twin .mfb-ld-art>i:nth-child(2){inset:8px;
animation-direction:reverse;color:var(--mf-fg-2);}
.mfb-ld-tri .mfb-ld-art>i:nth-child(-n+3){display:block;background:none;
border-radius:50%;border:2px solid transparent;
border-block-start-color:currentColor;
animation:mfb-turn 1.2s linear infinite;}
.mfb-ld-tri .mfb-ld-art>i:nth-child(1){inset:0;}
.mfb-ld-tri .mfb-ld-art>i:nth-child(2){inset:6px;animation-direction:reverse;}
.mfb-ld-tri .mfb-ld-art>i:nth-child(3){inset:12px;}
.mfb-ld-dash .mfb-ld-art>i:nth-child(1){display:block;inset:0;
background:none;border-radius:50%;border:3px dashed currentColor;
animation:mfb-turn 3s linear infinite;}
.mfb-ld-half .mfb-ld-art>i:nth-child(1){display:block;inset:0;
background:none;border-radius:50%;border:4px solid currentColor;
border-block-end-color:transparent;animation:mfb-turn .8s linear infinite;}
.mfb-ld-dots .mfb-ld-art,.mfb-ld-fade .mfb-ld-art,.mfb-ld-grow .mfb-ld-art,
.mfb-ld-type .mfb-ld-art,.mfb-ld-chase .mfb-ld-art{
inline-size:auto;grid-auto-flow:column;gap:8px;}
.mfb-ld-dots .mfb-ld-art>i:nth-child(-n+3),.mfb-ld-fade
.mfb-ld-art>i:nth-child(-n+3),
.mfb-ld-grow .mfb-ld-art>i:nth-child(-n+3),.mfb-ld-type
.mfb-ld-art>i:nth-child(-n+3),
.mfb-ld-chase .mfb-ld-art>i:nth-child(-n+4){display:block;position:static;
inline-size:8px;block-size:8px;border-radius:50%;}
.mfb-ld-dots .mfb-ld-art>i{animation:mfb-rise 1.2s var(--mf-ease) infinite;}
.mfb-ld-fade .mfb-ld-art>i{animation:mfb-fade 1.2s var(--mf-ease) infinite;}
.mfb-ld-grow .mfb-ld-art>i{animation:mfb-grow-in 1.2s var(--mf-ease) infinite;}
.mfb-ld-type .mfb-ld-art>i{animation:mfb-fade 1.4s steps(2) infinite;}
.mfb-ld-chase .mfb-ld-art>i{animation:mfb-fade 1.6s var(--mf-ease) infinite;}
.mfb-ld-dots .mfb-ld-art>i:nth-child(2),.mfb-ld-fade .mfb-ld-art>i:nth-child(2),
.mfb-ld-grow .mfb-ld-art>i:nth-child(2),.mfb-ld-type .mfb-ld-art>i:nth-child(2),
.mfb-ld-chase .mfb-ld-art>i:nth-child(2){animation-delay:.16s;}
.mfb-ld-dots .mfb-ld-art>i:nth-child(3),.mfb-ld-fade .mfb-ld-art>i:nth-child(3),
.mfb-ld-grow .mfb-ld-art>i:nth-child(3),.mfb-ld-type .mfb-ld-art>i:nth-child(3),
.mfb-ld-chase .mfb-ld-art>i:nth-child(3){animation-delay:.32s;}
.mfb-ld-chase .mfb-ld-art>i:nth-child(4){animation-delay:.48s;}
.mfb-ld-chase .mfb-ld-art>i{border-radius:var(--mf-r1);}
.mfb-ld-bars .mfb-ld-art,.mfb-ld-wave .mfb-ld-art,.mfb-ld-rows .mfb-ld-art{
inline-size:auto;grid-auto-flow:column;gap:4px;align-items:center;}
.mfb-ld-bars .mfb-ld-art>i:nth-child(-n+4),.mfb-ld-wave
.mfb-ld-art>i:nth-child(-n+5),
.mfb-ld-rows .mfb-ld-art>i:nth-child(-n+3){display:block;position:static;
inline-size:4px;block-size:32px;border-radius:2px;
animation:mfb-stretch 1s var(--mf-ease) infinite;}
.mfb-ld-wave .mfb-ld-art>i{animation-duration:1.2s;}
.mfb-ld-rows .mfb-ld-art>i{inline-size:8px;}
.mfb-ld-bars .mfb-ld-art>i:nth-child(2),.mfb-ld-wave .mfb-ld-art>i:nth-child(2),
.mfb-ld-rows .mfb-ld-art>i:nth-child(2){animation-delay:.12s;}
.mfb-ld-bars .mfb-ld-art>i:nth-child(3),.mfb-ld-wave .mfb-ld-art>i:nth-child(3),
.mfb-ld-rows .mfb-ld-art>i:nth-child(3){animation-delay:.24s;}
.mfb-ld-bars .mfb-ld-art>i:nth-child(4),.mfb-ld-wave .mfb-ld-art>i:nth-child(4){
animation-delay:.36s;}
.mfb-ld-wave .mfb-ld-art>i:nth-child(5){animation-delay:.48s;}
.mfb-ld-slide .mfb-ld-art{inline-size:96px;block-size:4px;overflow:hidden;
border-radius:99px;background:color-mix(in oklch,currentColor 18%,transparent);}
.mfb-ld-slide .mfb-ld-art>i:nth-child(1){display:block;inset:0;
inline-size:40%;border-radius:inherit;
animation:mfb-travel 1.2s var(--mf-ease) infinite;}
.mfb-ld-pill .mfb-ld-art{inline-size:96px;block-size:12px;
border-radius:99px;background:color-mix(in oklch,currentColor 18%,transparent);}
.mfb-ld-pill .mfb-ld-art>i:nth-child(1){display:block;inset:0;
inline-size:32px;border-radius:99px;
animation:mfb-pace 1.4s var(--mf-ease) infinite alternate;}
.mfb-ld-orbit .mfb-ld-art{animation:mfb-turn 1.2s linear infinite;}
.mfb-ld-orbit .mfb-ld-art>i:nth-child(1){display:block;inset-block-start:0;
inset-inline-start:calc(50% - 4px);inline-size:8px;block-size:8px;
border-radius:50%;}
.mfb-ld-orbit .mfb-ld-art>i:nth-child(2){display:block;inset-block-end:0;
inset-inline-start:calc(50% - 4px);inline-size:8px;block-size:8px;
border-radius:50%;opacity:.4;}
.mfb-ld-square .mfb-ld-art>i:nth-child(1){display:block;inset:4px;
border-radius:var(--mf-r1);animation:mfb-quarter 1.2s var(--mf-ease) infinite;}
.mfb-ld-diamond .mfb-ld-art>i:nth-child(1){display:block;inset:6px;
border-radius:var(--mf-r1);transform:rotate(45deg);
animation:mfb-quarter 1.6s var(--mf-ease) infinite;}
.mfb-ld-grid .mfb-ld-art{grid-template-columns:repeat(3,8px);gap:4px;
inline-size:auto;block-size:auto;}
.mfb-ld-grid .mfb-ld-art>i{display:block;position:static;inline-size:8px;
block-size:8px;border-radius:2px;animation:mfb-fade 1.2s var(--mf-ease)
infinite;}
.mfb-ld-grid .mfb-ld-art>i:nth-child(2n){animation-delay:.2s;}
.mfb-ld-grid .mfb-ld-art>i:nth-child(3n){animation-delay:.4s;}
.mfb-ld-corners .mfb-ld-art{animation:mfb-turn 1.6s steps(4) infinite;}
.mfb-ld-corners .mfb-ld-art>i:nth-child(-n+4){display:block;inline-size:8px;
block-size:8px;border-radius:50%;}
.mfb-ld-corners .mfb-ld-art>i:nth-child(1){inset:0 auto auto 0;}
.mfb-ld-corners .mfb-ld-art>i:nth-child(2){inset:0 0 auto auto;opacity:.7;}
.mfb-ld-corners .mfb-ld-art>i:nth-child(3){inset:auto 0 0 auto;opacity:.45;}
.mfb-ld-corners .mfb-ld-art>i:nth-child(4){inset:auto auto 0 0;opacity:.25;}
.mfb-ld-clock .mfb-ld-art>i:nth-child(-n+2){display:block;inset-block-start:4px;
inset-inline-start:calc(50% - 2px);inline-size:4px;block-size:12px;
border-radius:2px;transform-origin:50% 12px;
animation:mfb-turn 1.2s linear infinite;}
.mfb-ld-clock .mfb-ld-art>i:nth-child(2){block-size:8px;
transform-origin:50% 12px;animation-duration:4.8s;opacity:.6;}
.mfb-ld-clock .mfb-ld-art{border-radius:50%;
box-shadow:inset 0 0 0 3px color-mix(in oklch,currentColor 25%,transparent);}
.mfb-ld-pendulum .mfb-ld-art{align-items:start;}
.mfb-ld-pendulum .mfb-ld-art>i:nth-child(1){display:block;
inset-block-start:0;inset-inline-start:calc(50% - 8px);inline-size:16px;
block-size:32px;background:none;transform-origin:50% 0;
animation:mfb-swing 1.4s var(--mf-ease) infinite alternate;}
.mfb-ld-pendulum .mfb-ld-art>i:nth-child(1)::after{content:"";position:absolute;
inset-block-end:0;inset-inline:0;block-size:16px;border-radius:50%;
background:currentColor;}
.mfb-ld-pendulum .mfb-ld-art>i:nth-child(1)::before{content:"";
position:absolute;inset-block:0 16px;
inset-inline-start:calc(50% - 1px);inline-size:2px;
background:var(--mf-rule);}
.mfb-ld-morph .mfb-ld-art>i:nth-child(1){display:block;inset:4px;
animation:mfb-morph 1.6s var(--mf-ease) infinite alternate;}
.mfb-ld-sweep .mfb-ld-art{inline-size:96px;block-size:32px;overflow:hidden;
border-radius:var(--mf-r2);background:var(--mf-surface);}
.mfb-ld-sweep .mfb-ld-art>i:nth-child(1){display:block;inset:0;
inline-size:32px;opacity:.5;transform:skewX(-20deg);
animation:mfb-travel 1.2s var(--mf-ease) infinite;}
.mfb-ld-ticks .mfb-ld-art>i:nth-child(-n+8){display:block;
inset-block-start:0;inset-inline-start:calc(50% - 1px);inline-size:2px;
block-size:8px;border-radius:2px;transform-origin:50% 16px;
animation:mfb-fade 1.2s var(--mf-ease) infinite;}
.mfb-ld-ticks .mfb-ld-art>i:nth-child(2){transform:rotate(45deg);
animation-delay:.15s;}
.mfb-ld-ticks .mfb-ld-art>i:nth-child(3){transform:rotate(90deg);
animation-delay:.3s;}
.mfb-ld-ticks .mfb-ld-art>i:nth-child(4){transform:rotate(135deg);
animation-delay:.45s;}
.mfb-ld-ticks .mfb-ld-art>i:nth-child(5){transform:rotate(180deg);
animation-delay:.6s;}
.mfb-ld-ticks .mfb-ld-art>i:nth-child(6){transform:rotate(225deg);
animation-delay:.75s;}
.mfb-ld-ticks .mfb-ld-art>i:nth-child(7){transform:rotate(270deg);
animation-delay:.9s;}
.mfb-ld-ticks .mfb-ld-art>i:nth-child(8){transform:rotate(315deg);
animation-delay:1.05s;}
.mfb-ld-big .mfb-ld-art{--s:56px;}
@keyframes mfb-turn{to{transform:rotate(360deg)}}
@keyframes mfb-rise{0%,60%,100%{transform:translateY(0);opacity:.5}
30%{transform:translateY(-8px);opacity:1}}
@keyframes mfb-fade{0%,100%{opacity:.2}50%{opacity:1}}
@keyframes mfb-grow-in{0%,100%{transform:scale(.5);opacity:.4}
50%{transform:scale(1);opacity:1}}
@keyframes mfb-stretch{0%,100%{transform:scaleY(.35)}50%{transform:scaleY(1)}}
@keyframes mfb-travel{from{transform:translateX(calc(var(--d) * -100%))}
to{transform:translateX(calc(var(--d) * 260%))}}
@keyframes mfb-pace{to{transform:translateX(calc(var(--d) * 64px))}}
@keyframes mfb-quarter{50%{transform:rotate(90deg) scale(.8)}
to{transform:rotate(180deg)}}
@keyframes mfb-swing{from{transform:rotate(-30deg)}to{transform:rotate(30deg)}}
@keyframes mfb-morph{0%{border-radius:50%;transform:scale(.6)}
100%{border-radius:var(--mf-r1);transform:scale(1) rotate(90deg)}}
@media (prefers-reduced-motion:reduce){.mfb-ld-art,.mfb-ld-art>i{
animation:none;}.mfb-ld-art>i{opacity:.85;}}
`;
