/** Surfaces, badges and dividers. Patterns stay faint so the words
 * on them keep their contrast. */
const L = "color-mix(in oklch,var(--mf-fg) 9%,transparent)";
export const CSS_SURFACES = `
.mfb-sf{--l:${L};inline-size:min(100%,28rem);padding:32px 24px;
border-radius:var(--mf-r3);background-color:var(--mf-bg);
box-shadow:0 0 0 1px var(--mf-hair);overflow:hidden;}
.mfb-sf p{margin:0;font-weight:620;}
.mfb-sf-rings{background-image:repeating-radial-gradient(circle at 50% 50%,
transparent 0 16px,var(--l) 16px 17px,transparent 17px 32px);}
.mfb-sf-bands{background-image:repeating-linear-gradient(90deg,transparent 0
48px,color-mix(in oklch,var(--mf-accent) 8%,transparent) 48px 96px,
transparent 96px 144px);}
.mfb-sf-vignette{background-image:radial-gradient(ellipse at 50% 50%,
transparent 55%,color-mix(in oklch,var(--mf-fg) 8%,transparent) 100%,
var(--l) 100%);}
.mfb-sf-spot{background-image:radial-gradient(ellipse at 50% 0,
color-mix(in oklch,var(--mf-accent) 18%,transparent),transparent 70%);}
.mfb-sf-corner{background-image:radial-gradient(circle at 0 0,
color-mix(in oklch,var(--mf-accent) 20%,transparent),transparent 60%);}
[dir="rtl"] .mfb-sf-corner{background-image:radial-gradient(circle at 100% 0,
color-mix(in oklch,var(--mf-accent) 20%,transparent),transparent 60%);}
.mfb-sf-zig{background-image:linear-gradient(135deg,var(--l) 25%,transparent
25%,transparent),linear-gradient(225deg,var(--l) 25%,transparent 25%,
transparent);
background-size:24px 24px;background-position:0 0,12px 0;}
.mfb-sf-plain{background-color:var(--mf-surface);}
.mfb-bd{--bg:var(--mf-accent);--k:var(--mf-on-accent);display:inline-flex;
align-items:center;gap:8px;padding:4px 12px;border-radius:99px;
background:var(--bg);color:var(--k);font-size:.875rem;font-weight:650;
line-height:1.5;}
.mfb-bd-outline{--bg:transparent;--k:var(--mf-fg);
box-shadow:inset 0 0 0 1px var(--mf-rule);}
.mfb-bd-tonal{--bg:color-mix(in oklch,var(--mf-accent) 16%,var(--mf-bg));
--k:var(--mf-fg);}
.mfb-bd-dot{--bg:var(--mf-surface);--k:var(--mf-fg);}
.mfb-bd-dot::before{content:"";inline-size:8px;block-size:8px;
border-radius:50%;background:var(--mf-accent);}
.mfb-bd-square{border-radius:var(--mf-r1);}
.mfb-bd-ink{--bg:var(--mf-fg);--k:var(--mf-bg);}
.mfb-bd-ghost{--bg:color-mix(in oklch,var(--mf-fg) 6%,transparent);
--k:var(--mf-fg);}
.mfb-bd-tag{border-radius:var(--mf-r1);padding-inline:12px 20px;
clip-path:polygon(0 0,calc(100% - 8px) 0,100% 50%,calc(100% - 8px) 100%,
0 100%);}
[dir="rtl"] .mfb-bd-tag{padding-inline:20px 12px;clip-path:polygon(8px 0,
100% 0,100% 100%,8px 100%,0 50%);}
.mfb-bd-under{--bg:transparent;--k:var(--mf-fg);border-radius:0;
padding-inline:0;box-shadow:inset 0 -2px 0 var(--mf-accent);}
.mfb-bd-edge{--bg:var(--mf-surface);--k:var(--mf-fg);
border-radius:var(--mf-r1);box-shadow:inset calc(var(--d) * 4px) 0 0
var(--mf-accent);}
.mfb-bd-double{--bg:transparent;--k:var(--mf-fg);
box-shadow:0 0 0 1px var(--mf-rule),0 0 0 4px var(--mf-bg),0 0 0 5px
var(--mf-hair);}
.mfb-bd-lift{--bg:var(--mf-card-bg);--k:var(--mf-fg);
box-shadow:0 0 0 1px var(--mf-hair),var(--mf-shadow-2);}
.mfb-bd-large{padding:8px 16px;font-size:1rem;}
.mfb-bd-live{--bg:var(--mf-surface);--k:var(--mf-fg);}
.mfb-bd-live::before{content:"";inline-size:12px;block-size:12px;
border-radius:50%;border:2px solid var(--mf-accent);
border-block-start-color:transparent;animation:mfb-spin .9s linear 5;}
@keyframes mfb-spin{to{transform:rotate(360deg)}}
.mfb-dv{inline-size:100%;max-inline-size:28rem;block-size:1px;
background:var(--mf-rule);position:relative;color:var(--mf-fg-2);}
.mfb-dv>span{display:none;}
.mfb-dv-thick{block-size:4px;border-radius:99px;}
.mfb-dv-dashed{background:repeating-linear-gradient(90deg,var(--mf-rule) 0
8px,transparent 8px 12px,var(--mf-rule) 12px 13px);}
.mfb-dv-dotted{background:radial-gradient(circle,var(--mf-rule) 1px,
transparent 1.5px) 0 50%/8px 4px repeat-x;block-size:4px;}
.mfb-dv-double{block-size:5px;background:none;border-block:1px solid
var(--mf-rule);}
.mfb-dv-fade{background:linear-gradient(90deg,transparent,var(--mf-rule) 30%,
var(--mf-rule) 70%,transparent);}
.mfb-dv-word{background:none;display:flex;align-items:center;gap:16px;
block-size:auto;}
.mfb-dv-word::before,.mfb-dv-word::after{content:"";flex:1;block-size:1px;
background:var(--mf-rule);}
.mfb-dv-word>span{display:block;font-weight:600;}
.mfb-dv-bar{background:none;}
.mfb-dv-bar::before{content:"";position:absolute;inset-inline-start:0;
inline-size:48px;block-size:4px;background:var(--mf-accent);
border-radius:99px;}
.mfb-dv-ticks{background:repeating-linear-gradient(90deg,var(--mf-rule) 0 1px,
transparent 1px 16px,var(--mf-rule) 16px 17px);block-size:12px;}
.mfb-dv-start{background:linear-gradient(90deg,var(--mf-accent),
var(--mf-accent) 48px,var(--mf-rule) 48px);}
[dir="rtl"] .mfb-dv-start{background:linear-gradient(270deg,var(--mf-accent),
var(--mf-accent) 48px,var(--mf-rule) 48px);}
.mfb-dv-steps{background:repeating-linear-gradient(90deg,var(--mf-rule) 0 24px,
transparent 24px 28px,var(--mf-rule) 28px 32px,transparent 32px 36px);
block-size:2px;}
.mfb-dv-ink{background:var(--mf-fg);block-size:2px;}
@media (prefers-reduced-motion:reduce){.mfb-bd-live::before{
animation:none;}}
`;
