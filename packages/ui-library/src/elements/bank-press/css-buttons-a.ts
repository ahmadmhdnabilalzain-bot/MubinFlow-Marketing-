/** Buttons, first half: surfaces, fills that travel and presses. Every
 * hover look is also the focus look. */
const H = ":is(:hover,:focus-visible)";
export const CSS_BTN_A = `
.mfb-btn-solid{box-shadow:0 0 0 1px var(--mf-hair);}
.mfb-btn-solid${H}{background:color-mix(in oklch,var(--c) 86%,var(--mf-fg));}
.mfb-btn-outline{--k:var(--mf-fg);background:transparent;
box-shadow:0 0 0 1px var(--mf-rule);}
.mfb-btn-outline${H}{background:var(--mf-surface);
box-shadow:0 0 0 1px var(--mf-fg);}
.mfb-btn-tonal{--k:var(--mf-fg);
background:color-mix(in oklch,var(--mf-accent) 16%,var(--mf-bg));}
.mfb-btn-tonal${H}{background:color-mix(in oklch,var(--mf-accent) 28%,
var(--mf-bg));}
.mfb-btn-ghost{--k:var(--mf-fg);background:transparent;}
.mfb-btn-ghost${H}{background:var(--mf-surface);}
.mfb-btn-lift{box-shadow:0 0 0 1px var(--mf-hair);}
.mfb-btn-lift${H}{transform:translateY(-2px);
box-shadow:0 0 0 1px var(--mf-hair),var(--mf-shadow-2);}
.mfb-btn-press:active{transform:translateY(1px) scale(.98);}
.mfb-btn-press${H}{background:color-mix(in oklch,var(--c) 90%,var(--mf-fg));}
.mfb-btn-plate{box-shadow:calc(var(--d) * 4px) 4px 0
color-mix(in oklch,var(--mf-accent) 38%,var(--mf-bg));}
.mfb-btn-plate${H}{transform:translate(calc(var(--d) * 2px),2px);
box-shadow:calc(var(--d) * 2px) 2px 0
color-mix(in oklch,var(--mf-accent) 38%,var(--mf-bg));}
.mfb-btn-sink{box-shadow:0 0 0 1px var(--mf-hair);}
.mfb-btn-sink${H}{box-shadow:inset 0 2px 8px
color-mix(in oklch,var(--mf-fg) 30%,transparent);}
.mfb-btn-pill{border-radius:99px;padding-inline:32px;}
.mfb-btn-pill${H}{background:color-mix(in oklch,var(--c) 86%,var(--mf-fg));}
.mfb-btn-square{border-radius:0;}
.mfb-btn-square${H}{background:color-mix(in oklch,var(--c) 86%,var(--mf-fg));}
.mfb-btn-dashed{--k:var(--mf-fg);background:transparent;
border:1.5px dashed var(--mf-rule);}
.mfb-btn-dashed${H}{border-color:var(--mf-fg);}
.mfb-btn-ring{--k:var(--mf-fg);background:transparent;
box-shadow:0 0 0 1px var(--mf-rule);}
.mfb-btn-ring${H}{box-shadow:0 0 0 2px var(--mf-bg),0 0 0 4px
var(--mf-accent);}
.mfb-btn-hero{min-block-size:3.5rem;padding-inline:40px;font-size:1.125rem;
box-shadow:0 0 0 1px var(--mf-hair);}
.mfb-btn-hero${H}{transform:translateY(-2px);}
.mfb-btn-fill-start{--k:var(--mf-fg);background:transparent;
box-shadow:0 0 0 1px var(--mf-accent);}
.mfb-btn-fill-start::before{background:var(--mf-accent);transform:scaleX(0);
transform-origin:var(--o);transition:transform .3s var(--mf-ease);}
.mfb-btn-fill-start${H}{color:var(--mf-on-accent);}
.mfb-btn-fill-start${H}::before{transform:scaleX(1);}
.mfb-btn-fill-up{--k:var(--mf-fg);background:transparent;
box-shadow:0 0 0 1px var(--mf-accent);}
.mfb-btn-fill-up::before{background:var(--mf-accent);transform:scaleY(0);
transform-origin:50% 100%;transition:transform .3s var(--mf-ease);}
.mfb-btn-fill-up${H}{color:var(--mf-on-accent);}
.mfb-btn-fill-up${H}::before{transform:scaleY(1);}
.mfb-btn-fill-down{--k:var(--mf-fg);background:transparent;
box-shadow:0 0 0 1px var(--mf-accent);}
.mfb-btn-fill-down::before{background:var(--mf-accent);transform:scaleY(0);
transform-origin:50% 0;transition:transform .3s var(--mf-ease);}
.mfb-btn-fill-down${H}{color:var(--mf-on-accent);}
.mfb-btn-fill-down${H}::before{transform:scaleY(1);}
.mfb-btn-fill-centre{--k:var(--mf-fg);background:transparent;
box-shadow:0 0 0 1px var(--mf-accent);}
.mfb-btn-fill-centre::before{background:var(--mf-accent);
clip-path:circle(0 at 50% 50%);transition:clip-path .35s var(--mf-ease);}
.mfb-btn-fill-centre${H}{color:var(--mf-on-accent);}
.mfb-btn-fill-centre${H}::before{clip-path:circle(75% at 50% 50%);}
.mfb-btn-fill-slant{--k:var(--mf-fg);background:transparent;
box-shadow:0 0 0 1px var(--mf-accent);}
.mfb-btn-fill-slant::before{inset:0 -20%;background:var(--mf-accent);
transform:translateX(calc(var(--d) * -110%)) skewX(calc(var(--d) * -20deg));
transition:transform .35s var(--mf-ease);}
.mfb-btn-fill-slant${H}{color:var(--mf-on-accent);}
.mfb-btn-fill-slant${H}::before{transform:skewX(calc(var(--d) * -20deg));}
`;
