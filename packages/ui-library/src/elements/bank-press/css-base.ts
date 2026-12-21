/** What every button, link and chip here shares. The start edge is a
 * property (--o, --d) so every look mirrors in Arabic. */
export const CSS_PRESS_BASE = `
.mfb-stage{--o:0 50%;--d:1;display:flex;flex-wrap:wrap;gap:16px;
align-items:center;padding:24px;}
[dir="rtl"] .mfb-stage{--o:100% 50%;--d:-1;}
.mfb-btn{--c:var(--mf-accent);--k:var(--mf-on-accent);position:relative;
display:inline-flex;align-items:center;justify-content:center;gap:12px;
min-block-size:var(--mf-target);padding-inline:24px;border:0;
border-radius:var(--mf-r2);font:inherit;font-weight:650;cursor:pointer;
overflow:hidden;isolation:isolate;color:var(--k);background:var(--c);
transition:background-color .25s var(--mf-ease),color .25s var(--mf-ease),
box-shadow .25s var(--mf-ease),transform .25s var(--mf-ease);}
.mfb-btn>i{display:none;}
.mfb-btn::before,.mfb-btn::after{content:"";position:absolute;
pointer-events:none;}
.mfb-btn::before{inset:0;z-index:-1;}
.mfb-lnk{position:relative;display:inline-flex;align-items:center;
gap:8px;min-block-size:var(--mf-target);color:var(--mf-fg);
font-weight:650;text-decoration:none;
transition:color .25s var(--mf-ease),transform .25s var(--mf-ease);}
.mfb-lnk>i{display:none;}
.mfb-chip{display:inline-flex;align-items:center;gap:8px;
min-block-size:var(--mf-target);padding-inline:16px;border:0;
border-radius:99px;font:inherit;font-weight:620;cursor:pointer;
color:var(--mf-fg);background:transparent;
box-shadow:0 0 0 1px var(--mf-rule);
transition:background-color .25s var(--mf-ease),
box-shadow .25s var(--mf-ease),color .25s var(--mf-ease);}
.mfb-chip>i{display:none;}
.mfb-chip[aria-pressed="true"]{background:var(--mf-fg);
color:var(--mf-bg);box-shadow:none;}
`;
export const CSS_PRESS_REDUCED = `
@media (prefers-reduced-motion:reduce){.mfb-btn,.mfb-btn::before,
.mfb-btn::after,.mfb-btn>i,.mfb-btn>span,.mfb-lnk,.mfb-lnk::after,
.mfb-lnk>span,.mfb-lnk>i,.mfb-chip,.mfb-chip>i{transition:none;
animation:none;}}
`;
