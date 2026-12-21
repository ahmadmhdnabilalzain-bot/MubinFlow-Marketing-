/** Cards: one drawing, many edges and hovers. Each look sets a few
 * custom properties and a rule or two. */
const H = ":is(:hover,:focus-within)";
export const CSS_CARDS = `
.mfb-cd{--bg:var(--mf-card-bg);--bd:var(--mf-hair);position:relative;
inline-size:min(100%,24rem);padding:24px;border-radius:var(--mf-r3);
background:var(--bg);box-shadow:0 0 0 1px var(--bd);isolation:isolate;
transition:transform .25s var(--mf-ease),box-shadow .25s var(--mf-ease),
background-color .25s var(--mf-ease);}
.mfb-cd h3{margin:0 0 8px;font-size:1.25rem;line-height:1.3;}
.mfb-cd p{margin:0 0 16px;color:var(--mf-fg-2);line-height:1.6;}
.mfb-cd .mfb-cd-eyebrow{margin-block-end:8px;font-size:.875rem;
font-weight:700;color:var(--mf-fg);opacity:.7;}
.mfb-cd a{display:inline-flex;align-items:center;gap:8px;
min-block-size:var(--mf-target);color:var(--mf-fg);font-weight:680;
text-underline-offset:4px;}
.mfb-cd a>i{display:none;}
.mfb-cd-flat{--bd:transparent;--bg:var(--mf-surface);}
.mfb-cd-hair{--bg:transparent;--bd:var(--mf-rule);}
.mfb-cd-raised{box-shadow:0 0 0 1px var(--mf-hair),var(--mf-shadow-2);}
.mfb-cd-sunk{--bg:var(--mf-surface);--bd:transparent;
box-shadow:inset 0 1px 6px color-mix(in oklch,var(--mf-fg) 14%,transparent);}
.mfb-cd-lift${H}{transform:translateY(-4px);
box-shadow:0 0 0 1px var(--mf-hair),var(--mf-shadow-2);}
.mfb-cd-ring${H}{box-shadow:0 0 0 2px var(--mf-accent);}
.mfb-cd-fill${H}{--bg:color-mix(in oklch,var(--mf-accent) 12%,var(--mf-bg));}
.mfb-cd-shift${H}{transform:translate(calc(var(--d) * 4px),-4px);
box-shadow:calc(var(--d) * -4px) 4px 0 var(--mf-accent);}
.mfb-cd-edge{border-start-start-radius:0;border-end-start-radius:0;
box-shadow:0 0 0 1px var(--mf-hair),inset calc(var(--d) * 4px) 0 0
var(--mf-accent);}
.mfb-cd-bar{overflow:hidden;}
.mfb-cd-bar::before{content:"";position:absolute;inset:0 0 auto;
block-size:4px;background:var(--mf-accent);transform-origin:var(--o);
transition:transform .3s var(--mf-ease);}
.mfb-cd-bar-grow::before{transform:scaleX(.2);}
.mfb-cd-bar-grow${H}::before{transform:scaleX(1);}
.mfb-cd-cut{border-radius:0;clip-path:polygon(0 0,calc(100% - 24px) 0,100%
24px,100% 100%,0 100%);box-shadow:none;--bg:var(--mf-surface);}
[dir="rtl"] .mfb-cd-cut{clip-path:polygon(24px 0,100% 0,100% 100%,0 100%,
0 24px);}
.mfb-cd-stack{margin-block-end:8px;margin-inline-end:8px;}
.mfb-cd-stack::before{content:"";position:absolute;inset:0;z-index:-1;
border-radius:inherit;background:var(--mf-surface);
box-shadow:0 0 0 1px var(--mf-hair);
transform:translate(calc(var(--d) * 8px),8px);
transition:transform .25s var(--mf-ease);}
.mfb-cd-stack${H}::before{transform:translate(calc(var(--d) * 12px),12px);}
.mfb-cd-ink{--bg:var(--mf-fg);--bd:transparent;color:var(--mf-bg);}
.mfb-cd-ink h3,.mfb-cd-ink a{color:var(--mf-bg);}
.mfb-cd-ink p{color:color-mix(in oklch,var(--mf-bg) 82%,var(--mf-fg));}
.mfb-cd-ink .mfb-cd-eyebrow{color:var(--mf-bg);}
.mfb-cd-tint{--bg:color-mix(in oklch,var(--mf-accent) 10%,var(--mf-bg));
--bd:color-mix(in oklch,var(--mf-accent) 24%,var(--mf-bg));}
.mfb-cd-quiet{--bg:transparent;--bd:transparent;padding-inline:0;}
.mfb-cd-dash{--bg:transparent;box-shadow:none;
border:1.5px dashed var(--mf-rule);}
.mfb-cd-arrow a>i{display:block;inline-size:8px;block-size:8px;
border:solid currentColor;border-width:2px 2px 0 0;
transform:translateX(calc(var(--d) * -4px)) rotate(calc(45deg * var(--d)));
opacity:0;transition:transform .25s var(--mf-ease),
opacity .25s var(--mf-ease);}
.mfb-cd-arrow${H} a>i{opacity:1;transform:rotate(calc(45deg * var(--d)));}
.mfb-cd-title h3{display:inline;background:linear-gradient(var(--mf-accent),
var(--mf-accent),var(--mf-accent)) 0 100%/0 2px no-repeat;
transition:background-size .3s var(--mf-ease);}
.mfb-cd-title${H} h3{background-size:100% 2px;}
.mfb-cd-wide{inline-size:100%;padding:32px;}
.mfb-cd-tight{padding:16px;}
.mfb-cd-round{border-radius:var(--mf-r3);padding:32px;}
.mfb-cd-split{display:grid;gap:0;padding:0;overflow:hidden;}
.mfb-cd-split>*{margin:0;padding:16px 24px;}
.mfb-cd-split .mfb-cd-eyebrow{background:var(--mf-surface);
padding-block:12px;margin:0;}
.mfb-cd-split h3{padding-block-start:16px;margin:0;}
.mfb-cd-split a{margin:0 24px 8px;}
@media (prefers-reduced-motion:reduce){.mfb-cd,.mfb-cd::before,
.mfb-cd a>i,.mfb-cd h3{transition:none;}}
`;
