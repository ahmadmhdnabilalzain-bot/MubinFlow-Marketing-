export const CSS_BASE = `
.mf-root{--mf-ink:oklch(0.194 0.016 256.8);--mf-paper:oklch(0.972 0.003 247.9);
--mf-accent:oklch(0.854 0.15 88.7);--mf-on-accent:var(--mf-ink);
--mf-space:8px;--mf-r1:4px;--mf-r2:8px;--mf-r3:16px;--mf-fast:150ms;
--mf-slow:400ms;--mf-ease:cubic-bezier(.2,0,0,1);--mf-target:2.75rem;
--mf-bg:var(--mf-paper);--mf-fg:var(--mf-ink);--mf-focus:var(--mf-ink);
--mf-font:var(--mf-font-latin,ui-sans-serif),system-ui,sans-serif;
--mf-gutter:clamp(1rem,5vw,4rem);
--mf-pad:max(var(--mf-gutter),calc((100% - 72rem) / 2));
--mf-block:clamp(3rem,7vw,6rem);
--mf-fs-h1:clamp(2.25rem,5.5vw,4.25rem);--mf-fs-h2:clamp(1.75rem,3.4vw,2.75rem);
--mf-fs-h3:1.25rem;--mf-fs-body:1rem;--mf-lh:1.6;--mf-lh-h:1.1;
--mf-track:-0.02em;}
.mf-root[data-mf-mode="dark"]{--mf-bg:var(--mf-ink);--mf-fg:var(--mf-paper);
--mf-focus:var(--mf-accent);}
@media (prefers-color-scheme:dark){.mf-root[data-mf-mode="auto"]{
--mf-bg:var(--mf-ink);--mf-fg:var(--mf-paper);--mf-focus:var(--mf-accent);}}
.mf-root[lang="ar"]{--mf-font:var(--mf-font-arabic,system-ui),system-ui,
sans-serif;
--mf-fs-body:1.125rem;--mf-lh:1.85;--mf-lh-h:1.35;--mf-track:0;}
.mf-root{--mf-fg-2:color-mix(in oklch,var(--mf-fg) 76%,var(--mf-bg));
--mf-surface:color-mix(in oklch,var(--mf-fg) 6%,var(--mf-bg));
--mf-rule:color-mix(in oklch,var(--mf-fg) 22%,var(--mf-bg));
background:var(--mf-bg);color:var(--mf-fg);font-family:var(--mf-font);
font-size:var(--mf-fs-body);line-height:var(--mf-lh);
-webkit-text-size-adjust:100%;}
.mf-root *,.mf-root *::before,.mf-root *::after{box-sizing:border-box;}
.mf-root :where(h1,h2,h3,h4,p,ul,ol,figure,blockquote,dl,dd){margin:0;padding:0;
}
.mf-root :where(ul,ol){list-style:none;}
.mf-root :where(a){color:inherit;}
.mf-root :focus-visible{outline:3px solid var(--mf-focus);outline-offset:3px;
border-radius:var(--mf-r1);}
.mf-h{font-weight:700;line-height:var(--mf-lh-h);letter-spacing:var(--mf-track);
font-size:var(--mf-fs-h2);text-wrap:balance;}
.mf-h1{font-size:var(--mf-fs-h1);}
h3.mf-h,h4.mf-h{font-size:var(--mf-fs-h3);letter-spacing:0;}
.mf-eyebrow{font-size:.875rem;font-weight:600;color:var(--mf-fg-2);
text-transform:none;margin-block-end:var(--mf-space);}
.mf-lede{font-size:1.125rem;color:var(--mf-fg-2);max-inline-size:60ch;
margin-block-start:calc(var(--mf-space)*1.5);}
.mf-muted{color:var(--mf-fg-2);}
.mf-section{padding-block:var(--mf-block);padding-inline:var(--mf-pad);}
.mf-section-head{margin-block-end:calc(var(--mf-space)*5);}
.mf-section-head>.mf-lede{margin-inline:0;}
.mf-tone-surface{background:var(--mf-surface);}
.mf-icon{flex:none;}
.mf-flip{transform:scaleX(-1);}
.mf-actions{display:flex;flex-wrap:wrap;gap:calc(var(--mf-space)*1.5);}
.mf-btn{display:inline-flex;align-items:center;justify-content:center;
gap:var(--mf-space);min-block-size:var(--mf-target);
min-inline-size:var(--mf-target);
padding-inline:calc(var(--mf-space)*2.5);border-radius:var(--mf-r2);
font:inherit;font-weight:600;text-decoration:none;cursor:pointer;
border:2px solid var(--mf-fg);background:transparent;color:var(--mf-fg);
transition:background var(--mf-fast) var(--mf-ease),color var(--mf-fast) 
var(--mf-ease);}
.mf-btn-primary{background:var(--mf-fg);color:var(--mf-bg);}
.mf-btn-accent{background:var(--mf-accent);color:var(--mf-on-accent);
border-color:var(--mf-accent);}
.mf-btn:hover{background:var(--mf-surface);color:var(--mf-fg);}
.mf-btn-primary:hover{background:var(--mf-fg-2);color:var(--mf-bg);}
.mf-btn-accent:hover{background:var(--mf-accent);filter:brightness(.94);}
.mf-btn:disabled{opacity:.6;cursor:not-allowed;}
.mf-card{background:var(--mf-surface);border:1px solid var(--mf-rule);
border-radius:var(--mf-r3);padding:calc(var(--mf-space)*3);}
.mf-art{display:block;inline-size:100%;block-size:100%;border-radius:inherit;}
.mf-art-bg{fill:var(--mf-surface);}
.mf-art-0{fill:var(--mf-accent);opacity:.9;}
.mf-art-1{fill:var(--mf-fg);opacity:.14;}
.mf-art-2{fill:var(--mf-fg);opacity:.32;}
.mf-art-ground{fill:var(--mf-fg);opacity:.82;}
.mf-grid{display:grid;gap:calc(var(--mf-space)*3);
grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr));}
.mf-grid-2{grid-template-columns:repeat(auto-fit,minmax(min(100%,22rem),1fr));}
.mf-sr{position:absolute;inline-size:1px;block-size:1px;margin:-1px;
overflow:hidden;clip-path:inset(50%);white-space:nowrap;}
.mf-input{inline-size:100%;min-block-size:var(--mf-target);padding:10px 14px;
font:inherit;color:var(--mf-fg);background:var(--mf-bg);
border:2px solid var(--mf-rule);border-radius:var(--mf-r2);}
.mf-input:hover{border-color:var(--mf-fg-2);}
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
