/** Switches, tick boxes and choices. A look is a few custom properties
 * on one shared drawing, plus a rule or two of its own. */
const H = ":is(:hover,:focus-visible)";
export const CSS_SWITCHES = `
.mfb-tg,.mfb-ck,.mfb-rd label{--w:44px;--h:24px;--kn:16px;--r:99px;
--on:var(--mf-accent);--off:var(--mf-rule);--kc:var(--mf-bg);
display:inline-flex;align-items:center;gap:12px;
min-block-size:var(--mf-target);cursor:pointer;font-weight:620;}
.mfb-tg>input{appearance:none;margin:0;flex:none;position:relative;
inline-size:var(--w);block-size:var(--h);border-radius:var(--r);
background:var(--off);cursor:inherit;
transition:background-color .25s var(--mf-ease),box-shadow .25s
var(--mf-ease);}
.mfb-tg>input::before{content:"";position:absolute;
inset-block-start:calc((var(--h) - var(--kn)) / 2);
inset-inline-start:calc((var(--h) - var(--kn)) / 2);
inline-size:var(--kn);block-size:var(--kn);border-radius:var(--r);
background:var(--kc);transition:transform .25s var(--mf-ease),
inline-size .25s var(--mf-ease);}
.mfb-tg>input:checked{background:var(--on);}
.mfb-tg>input:checked::before{transform:translateX(calc(var(--d) *
(var(--w) - var(--kn) - var(--h) + var(--kn))));}
.mfb-tg-round{--r:99px;}
.mfb-tg-square{--r:var(--mf-r1);}
.mfb-tg-slim{--h:8px;--kn:20px;--w:40px;}
.mfb-tg-slim>input::before{box-shadow:0 0 0 1px var(--mf-rule);
inset-block-start:-6px;inset-inline-start:0;}
.mfb-tg-slim>input:checked::before{transform:translateX(calc(var(--d) *
20px));}
.mfb-tg-thick{--h:32px;--w:56px;--kn:24px;}
.mfb-tg-outline{--off:transparent;--kc:var(--mf-rule);}
.mfb-tg-outline>input{box-shadow:inset 0 0 0 2px var(--mf-rule);}
.mfb-tg-outline>input:checked{background:transparent;
box-shadow:inset 0 0 0 2px var(--mf-accent);}
.mfb-tg-outline>input:checked::before{background:var(--mf-accent);}
.mfb-tg-contrast{--on:var(--mf-fg);--kc:var(--mf-bg);}
.mfb-tg-tonal{--off:var(--mf-surface);--kc:var(--mf-fg-2);
--on:color-mix(in oklch,var(--mf-accent) 24%,var(--mf-bg));}
.mfb-tg-tonal>input:checked::before{background:var(--mf-accent);}
.mfb-tg-flat{--off:var(--mf-surface);--on:var(--mf-surface);
--kc:var(--mf-rule);}
.mfb-tg-flat>input:checked::before{background:var(--mf-accent);}
.mfb-tg-dot{--kn:8px;--h:24px;}
.mfb-tg-dot>input:checked::before{background:var(--mf-on-accent);}
.mfb-tg-stretch>input:active::before{inline-size:calc(var(--kn) + 8px);}
.mfb-tg-ring>input::before{box-shadow:0 0 0 4px var(--off);
transition:box-shadow .25s var(--mf-ease),transform .25s var(--mf-ease);}
.mfb-tg-ring>input:checked::before{box-shadow:0 0 0 4px var(--on);}
.mfb-tg-ring>input{--kc:var(--mf-fg);}
.mfb-tg-tick>input::after{content:"";position:absolute;
inset-block-start:calc(var(--h) / 2 - 4px);
inset-inline-start:calc(var(--h) / 2 - 4px);inline-size:8px;
block-size:4px;border:solid var(--mf-accent);border-width:0 0 2px 2px;
transform:rotate(-45deg) scale(0);transition:transform .25s var(--mf-ease);}
.mfb-tg-tick>input:checked::after{transform:translateX(calc(var(--d) *
20px)) rotate(-45deg) scale(1);}
.mfb-tg-notch>input::after{content:"";position:absolute;inset-block:8px;
inset-inline-start:calc(50% - 1px);inline-size:2px;
background:var(--mf-bg);opacity:.6;}
.mfb-tg-wide{--w:64px;--kn:16px;}
.mfb-tg-big{--w:56px;--h:32px;--kn:24px;--r:var(--mf-r2);}
.mfb-tg>input${H}{box-shadow:0 0 0 4px color-mix(in oklch,var(--mf-fg) 8%,
transparent);}
.mfb-ck>input,.mfb-rd input{appearance:none;margin:0;flex:none;
position:relative;inline-size:24px;block-size:24px;
border-radius:var(--mf-r1);background:transparent;cursor:inherit;
box-shadow:inset 0 0 0 2px var(--mf-rule);
transition:background-color .25s var(--mf-ease),box-shadow .25s
var(--mf-ease);}
.mfb-ck>input::after{content:"";position:absolute;inset-block-start:4px;
inset-inline-start:8px;inline-size:8px;block-size:12px;
border:solid var(--mf-on-accent);border-width:0 2px 2px 0;
transform:rotate(45deg) scale(0);transition:transform .25s var(--mf-ease);}
.mfb-ck>input:checked{background:var(--mf-accent);
box-shadow:inset 0 0 0 2px var(--mf-accent);}
.mfb-ck>input:checked::after{transform:rotate(45deg) scale(1);}
.mfb-ck>input${H}{box-shadow:inset 0 0 0 2px var(--mf-fg);}
.mfb-ck-round>input{border-radius:50%;}
.mfb-ck-thick>input::after{border-width:0 4px 4px 0;inset-inline-start:6px;
inline-size:10px;}
.mfb-ck-outline>input:checked{background:transparent;
box-shadow:inset 0 0 0 2px var(--mf-accent);}
.mfb-ck-outline>input::after{border-color:var(--mf-accent);}
.mfb-ck-dark>input:checked{background:var(--mf-fg);
box-shadow:inset 0 0 0 2px var(--mf-fg);}
.mfb-ck-dark>input::after{border-color:var(--mf-bg);}
.mfb-ck-fill>input{background:var(--mf-surface);box-shadow:none;}
.mfb-ck-fill>input:checked{background:var(--mf-accent);}
.mfb-ck-large>input{inline-size:32px;block-size:32px;}
.mfb-ck-large>input::after{inset-block-start:4px;inset-inline-start:10px;
inline-size:10px;block-size:16px;}
.mfb-ck-soft>input{border-radius:var(--mf-r2);}
.mfb-ck-minus>input::after{inset-block-start:10px;inset-inline-start:4px;
inline-size:12px;block-size:0;border-width:0 0 2px 0;transform:scale(0);}
.mfb-ck-minus>input:checked::after{transform:scale(1);}
.mfb-ck-dot>input::after{inset:6px;inline-size:auto;block-size:auto;
border:0;border-radius:50%;background:var(--mf-on-accent);
transform:scale(0);}
.mfb-ck-dot>input:checked::after{transform:scale(1);}
.mfb-ck-slide>input::after{inset-block-start:4px;transform:rotate(45deg)
translateY(-8px) scale(1);opacity:0;transition:transform .25s
var(--mf-ease),opacity .25s var(--mf-ease);}
.mfb-ck-slide>input:checked::after{transform:rotate(45deg);opacity:1;}
.mfb-ck-ring>input:checked{background:transparent;
box-shadow:inset 0 0 0 2px var(--mf-accent),0 0 0 4px
color-mix(in oklch,var(--mf-accent) 18%,transparent);}
.mfb-ck-ring>input::after{border-color:var(--mf-accent);}
.mfb-rd{display:inline-flex;flex-wrap:wrap;gap:8px 24px;border:0;
margin:0;padding:0;}
.mfb-rd input{border-radius:50%;}
.mfb-rd input::after{content:"";position:absolute;inset:6px;
border-radius:50%;background:var(--mf-on-accent);transform:scale(0);
transition:transform .25s var(--mf-ease);}
.mfb-rd input:checked{background:var(--mf-accent);
box-shadow:inset 0 0 0 2px var(--mf-accent);}
.mfb-rd input:checked::after{transform:scale(1);}
.mfb-rd input${H}{box-shadow:inset 0 0 0 2px var(--mf-fg);}
.mfb-rd-ring input:checked{background:transparent;
box-shadow:inset 0 0 0 2px var(--mf-accent);}
.mfb-rd-ring input::after{background:var(--mf-accent);}
.mfb-rd-dark input:checked{background:var(--mf-fg);
box-shadow:inset 0 0 0 2px var(--mf-fg);}
.mfb-rd-dark input::after{background:var(--mf-bg);}
.mfb-rd-square input{border-radius:var(--mf-r1);}
.mfb-rd-square input::after{border-radius:2px;}
.mfb-rd-large input{inline-size:32px;block-size:32px;}
.mfb-rd-large input::after{inset:8px;}
.mfb-rd-thin input{box-shadow:inset 0 0 0 1px var(--mf-rule);}
.mfb-rd-thin input::after{inset:8px;}
.mfb-rd-tonal input:checked{background:color-mix(in oklch,
var(--mf-accent) 24%,var(--mf-bg));
box-shadow:inset 0 0 0 2px var(--mf-accent);}
.mfb-rd-tonal input::after{background:var(--mf-accent);}
`;
