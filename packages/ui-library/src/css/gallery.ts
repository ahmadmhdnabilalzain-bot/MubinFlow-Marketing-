export const CSS_GALLERY = `
.mf-gallery{display:grid;gap:12px;
grid-template-columns:repeat(auto-fill,minmax(min(100%,12rem),1fr));}
.mf-gallery button{display:block;inline-size:100%;aspect-ratio:4/3;padding:0;
border:1px solid var(--mf-hair);border-radius:var(--mf-r3);overflow:hidden;
cursor:pointer;background:var(--mf-surface);position:relative;
box-shadow:var(--mf-shadow-1);transition:transform var(--mf-fast)
var(--mf-ease),box-shadow var(--mf-fast) var(--mf-ease);}
.mf-gallery button .mf-art{transition:transform 500ms var(--mf-ease);}
.mf-gallery button:hover{box-shadow:var(--mf-shadow-3);
transform:translateY(-2px);}
.mf-gallery button:hover .mf-art{transform:scale(1.06);}
.mf-lightbox{display:grid;gap:var(--mf-space);}
.mf-lightbox .mf-art{aspect-ratio:16/10;border-radius:var(--mf-r2);}
.mf-ba{position:relative;aspect-ratio:16/9;max-inline-size:48rem;
border-radius:var(--mf-r3);overflow:hidden;border:1px solid var(--mf-hair);
box-shadow:var(--mf-shadow-3);}
.mf-ba-layer{position:absolute;inset:0;}
.mf-ba-line{position:absolute;inset-block:0;inline-size:3px;
background:var(--mf-card-bg);transform:translateX(-50%);
pointer-events:none;box-shadow:0 0 0 1px oklch(var(--mf-shade) / .25),
0 0 20px oklch(var(--mf-shade) / .4);}
.mf-ba-line::after{content:"";position:absolute;inset-block-start:50%;
inset-inline-start:50%;inline-size:44px;block-size:44px;border-radius:50%;
transform:translate(-50%,-50%);background:var(--mf-accent);
border:3px solid var(--mf-card-bg);
box-shadow:var(--mf-shadow-2),0 0 0 1px var(--mf-hair);}
[dir="rtl"] .mf-ba-line::after{transform:translate(50%,-50%);}
.mf-ba-range{position:absolute;inset:0;inline-size:100%;block-size:100%;
margin:0;opacity:0;cursor:ew-resize;}
.mf-ba:has(.mf-ba-range:focus-visible){
outline:3px solid var(--mf-focus);outline-offset:3px;}
.mf-ba-legend{display:flex;justify-content:space-between;max-inline-size:48rem;
margin-block-start:10px;font-size:.875rem;font-weight:600;}
`;
