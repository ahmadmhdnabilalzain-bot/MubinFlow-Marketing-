/** Boxes that wear the dark scheme inside a light page (and a lifted
 * one inside a dark page): their tokens are made again for them. */
export const MARKETING_INK_SCOPES = [".mf-ink", ".mf-cta-split",
  ".mf-plan-featured", ".mf-bento-lead", ".mf-announce",
  ".mf-footer-ink", ".mf-stats-ink"].join(",");

export const CSS_BASE = `
.mf-root{--mf-ink:oklch(0.194 0.016 256.8);--mf-paper:oklch(0.972 0.003 247.9);
--mf-accent:oklch(0.854 0.15 88.7);--mf-on-accent:var(--mf-ink);
--mf-ink-2:oklch(0.286 0.023 256.4);--mf-space:8px;--mf-r1:6px;
--mf-r2:10px;--mf-r3:16px;--mf-fast:150ms;
--mf-slow:400ms;--mf-ease:cubic-bezier(.2,0,0,1);--mf-target:2.75rem;
--mf-bg:var(--mf-paper);--mf-fg:var(--mf-ink);--mf-focus:var(--mf-ink);
--mf-lift:0%;--mf-shade:0.194 0.016 256.8;--mf-shade-a:.07;
--mf-font:var(--mf-font-latin,ui-sans-serif),system-ui,sans-serif;
--mf-gutter:clamp(1rem,5vw,4rem);
--mf-pad:max(var(--mf-gutter),calc((100% - 72rem) / 2));
--mf-block:clamp(3.5rem,8vw,6.5rem);
--mf-fs-h1:clamp(2.5rem,6vw,4.5rem);--mf-fs-h2:clamp(1.875rem,3.6vw,2.875rem);
--mf-fs-h3:1.25rem;--mf-fs-body:1rem;--mf-lh:1.6;--mf-lh-h:1.08;
--mf-track:-0.035em;}
.mf-root[data-mf-mode="dark"]{--mf-bg:var(--mf-ink);--mf-fg:var(--mf-paper);
--mf-focus:var(--mf-accent);--mf-lift:5.5%;--mf-shade-a:.5;}
@media (prefers-color-scheme:dark){.mf-root[data-mf-mode="auto"]{
--mf-bg:var(--mf-ink);--mf-fg:var(--mf-paper);--mf-focus:var(--mf-accent);
--mf-lift:5.5%;--mf-shade-a:.5;}}
.mf-root[lang="ar"]{--mf-font:var(--mf-font-arabic,system-ui),system-ui,
sans-serif;
--mf-fs-body:1.125rem;--mf-lh:1.85;--mf-lh-h:1.35;--mf-track:0;}
.mf-root,${MARKETING_INK_SCOPES}{
--mf-fg-2:color-mix(in oklch,var(--mf-fg) 76%,var(--mf-bg));
--mf-surface:color-mix(in oklch,var(--mf-fg) 5%,var(--mf-bg));
--mf-rule:color-mix(in oklch,var(--mf-fg) 22%,var(--mf-bg));
--mf-hair:color-mix(in oklch,var(--mf-fg) 13%,var(--mf-bg));
--mf-card-bg:color-mix(in oklch,var(--mf-fg) var(--mf-lift),var(--mf-bg));
--mf-glow:color-mix(in oklch,var(--mf-accent) 26%,transparent);
--mf-shadow-1:0 1px 2px oklch(var(--mf-shade) / calc(var(--mf-shade-a)*.8)),
0 1px 1px oklch(var(--mf-shade) / calc(var(--mf-shade-a)*.5));
--mf-shadow-2:0 1px 2px oklch(var(--mf-shade) / calc(var(--mf-shade-a)*.7)),
0 10px 28px -12px oklch(var(--mf-shade) / calc(var(--mf-shade-a)*2.4));
--mf-shadow-3:0 2px 4px oklch(var(--mf-shade) / calc(var(--mf-shade-a)*.7)),
0 28px 56px -20px oklch(var(--mf-shade) / calc(var(--mf-shade-a)*4));
--mf-hl:inset 0 1px 0 color-mix(in oklch,var(--mf-paper) 70%,transparent);
background:var(--mf-bg);color:var(--mf-fg);}
.mf-root{font-family:var(--mf-font);
font-size:var(--mf-fs-body);line-height:var(--mf-lh);
font-feature-settings:"cv11","ss01";text-rendering:optimizeLegibility;
-webkit-font-smoothing:antialiased;-webkit-text-size-adjust:100%;}
.mf-root[data-mf-mode="dark"],${MARKETING_INK_SCOPES}{--mf-hl:inset 0 1px 0
color-mix(in oklch,var(--mf-paper) 9%,transparent);}
${MARKETING_INK_SCOPES}{--mf-bg:var(--mf-ink-2);--mf-fg:var(--mf-paper);
--mf-focus:var(--mf-accent);--mf-lift:6%;--mf-shade-a:.5;
background:var(--mf-bg);color:var(--mf-fg);}
.mf-root *,.mf-root *::before,.mf-root *::after{box-sizing:border-box;}
.mf-root :where(h1,h2,h3,h4,p,ul,ol,figure,blockquote,dl,dd){margin:0;padding:0;
}
.mf-root :where(ul,ol){list-style:none;}
.mf-root :where(a){color:inherit;}
.mf-root :focus-visible{outline:3px solid var(--mf-focus);outline-offset:3px;
border-radius:var(--mf-r1);}
/* at 200% text on a phone a long word may be wider than the screen: it
then wraps rather than push the page sideways */
.mf-root :where(h1,h2,h3,h4,p,li,small,strong,legend,label,output,span){
overflow-wrap:anywhere;}
.mf-root fieldset{min-inline-size:0;}
.mf-h{font-weight:700;line-height:var(--mf-lh-h);letter-spacing:var(--mf-track);
font-size:var(--mf-fs-h2);text-wrap:balance;}
.mf-h1{font-size:var(--mf-fs-h1);font-weight:760;letter-spacing:-0.045em;}
.mf-root[lang="ar"] .mf-h1{letter-spacing:0;font-weight:700;}
h3.mf-h,h4.mf-h{font-size:var(--mf-fs-h3);letter-spacing:-0.015em;
font-weight:650;}
.mf-root[lang="ar"] :is(h3,h4).mf-h{letter-spacing:0;}
.mf-eyebrow{display:inline-flex;align-items:center;gap:8px;
padding-block:5px;padding-inline:10px 14px;font-size:.8125rem;font-weight:600;
color:var(--mf-fg-2);background:var(--mf-card-bg);
border:1px solid var(--mf-hair);border-radius:99px;
box-shadow:var(--mf-shadow-1);margin-block-end:calc(var(--mf-space)*2);
line-height:1.4;}
.mf-eyebrow::before{content:"";inline-size:8px;block-size:8px;
border-radius:2px;background:var(--mf-accent);flex:none;
transform:rotate(45deg);box-shadow:0 0 0 3px var(--mf-glow);}
.mf-lede{font-size:1.1875rem;color:var(--mf-fg-2);max-inline-size:58ch;
margin-block-start:calc(var(--mf-space)*1.75);text-wrap:pretty;}
.mf-muted{color:var(--mf-fg-2);}
.mf-section{padding-block:var(--mf-block);padding-inline:var(--mf-pad);}
.mf-section-head{margin-block-end:calc(var(--mf-space)*6);}
.mf-section-head>.mf-lede{margin-inline:0;}
.mf-tone-surface{background:var(--mf-surface);}
.mf-icon{flex:none;}
.mf-lattice::before{content:"";position:absolute;inset:0;z-index:-1;
pointer-events:none;background-image:linear-gradient(45deg,var(--mf-hair) 1px,
transparent 1px),linear-gradient(-45deg,var(--mf-hair) 1px,transparent 1px);
background-size:36px 36px;
-webkit-mask-image:radial-gradient(80% 90% at 50% 10%,oklch(0 0 0) 20%,
transparent);mask-image:radial-gradient(80% 90% at 50% 10%,oklch(0 0 0) 20%,
transparent);}
.mf-flip{transform:scaleX(-1);}
.mf-actions{display:flex;flex-wrap:wrap;gap:calc(var(--mf-space)*1.5);}
.mf-btn{display:inline-flex;align-items:center;justify-content:center;
gap:var(--mf-space);min-block-size:var(--mf-target);
min-inline-size:var(--mf-target);position:relative;
padding-inline:calc(var(--mf-space)*2.5);border-radius:var(--mf-r2);
font:inherit;font-size:.9375rem;font-weight:600;text-decoration:none;
cursor:pointer;letter-spacing:-0.005em;
border:1px solid color-mix(in oklch,var(--mf-fg) 20%,var(--mf-bg));
background:var(--mf-card-bg);color:var(--mf-fg);
box-shadow:var(--mf-shadow-1),var(--mf-hl);
transition:background-color var(--mf-fast) var(--mf-ease),
box-shadow var(--mf-fast) var(--mf-ease),
transform var(--mf-fast) var(--mf-ease);}
.mf-btn-primary{background-color:var(--mf-fg);color:var(--mf-bg);
border-color:var(--mf-fg);
background-image:linear-gradient(180deg,
color-mix(in oklch,var(--mf-bg) 22%,transparent),transparent 60%);}
.mf-btn-accent{background-color:var(--mf-accent);color:var(--mf-on-accent);
border-color:color-mix(in oklab,var(--mf-accent) 72%,var(--mf-ink));
background-image:linear-gradient(180deg,
color-mix(in oklch,var(--mf-paper) 45%,transparent),transparent 62%);
box-shadow:var(--mf-shadow-1),0 6px 18px -8px var(--mf-accent),
inset 0 -1px 0 oklch(0 0 0 / .14);}
.mf-btn:hover{background-color:var(--mf-surface);transform:translateY(-1px);
box-shadow:var(--mf-shadow-2),var(--mf-hl);}
.mf-btn-primary:hover{background-color:var(--mf-fg-2);color:var(--mf-bg);}
.mf-btn-accent:hover{background-color:var(--mf-accent);filter:brightness(.96);}
.mf-btn:active{transform:none;box-shadow:var(--mf-shadow-1);}
.mf-btn:disabled{opacity:.6;cursor:not-allowed;transform:none;}
.mf-card{background:var(--mf-card-bg);border:1px solid var(--mf-hair);
border-radius:var(--mf-r3);padding:calc(var(--mf-space)*3.5);
box-shadow:var(--mf-shadow-2),var(--mf-hl);}
.mf-art{display:block;inline-size:100%;block-size:100%;border-radius:inherit;}
.mf-grid{display:grid;gap:calc(var(--mf-space)*3);
grid-template-columns:repeat(auto-fit,minmax(min(100%,18rem),1fr));}
.mf-grid-2{grid-template-columns:repeat(auto-fit,minmax(min(100%,22rem),1fr));}
.mf-sr{position:absolute;inline-size:1px;block-size:1px;margin:-1px;
overflow:hidden;clip-path:inset(50%);white-space:nowrap;}
.mf-input{inline-size:100%;min-block-size:var(--mf-target);padding:10px 14px;
font:inherit;font-size:.9375rem;color:var(--mf-fg);
background:var(--mf-card-bg);border:1px solid var(--mf-rule);
border-radius:var(--mf-r2);
box-shadow:inset 0 1px 2px oklch(var(--mf-shade) / calc(var(--mf-shade-a)*.8));
transition:border-color var(--mf-fast) var(--mf-ease),
box-shadow var(--mf-fast) var(--mf-ease);}
.mf-input::placeholder{color:var(--mf-fg-2);opacity:.8;}
.mf-input:hover{border-color:var(--mf-fg-2);}
.mf-input:focus-visible{outline:3px solid transparent;
border-color:var(--mf-fg);
box-shadow:0 0 0 4px color-mix(in oklab,var(--mf-accent) 50%,transparent);}
.mf-input[aria-invalid="true"]{border-color:var(--mf-fg);border-style:dashed;}
@media (prefers-reduced-motion:no-preference){
.mf-rise{animation:mf-rise var(--mf-slow) var(--mf-ease) both;}
@keyframes mf-rise{from{opacity:0;transform:translateY(12px);}
to{opacity:1;transform:none;}}}
@media (prefers-reduced-motion:reduce){
.mf-root *,.mf-root *::before,.mf-root *::after{animation:none!important;
transition:none!important;scroll-behavior:auto!important;}}
@media (forced-colors:active){.mf-btn,.mf-card,.mf-input{
border:2px solid CanvasText;}}
`;
