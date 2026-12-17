export const CSS_GALLERY = `
.mf-gallery{display:grid;gap:var(--mf-space);
grid-template-columns:repeat(auto-fill,minmax(min(100%,11rem),1fr));}
.mf-gallery button{display:block;inline-size:100%;aspect-ratio:4/3;padding:0;
border:2px solid var(--mf-rule);border-radius:var(--mf-r2);overflow:hidden;
cursor:pointer;background:var(--mf-surface);}
.mf-gallery button:hover{border-color:var(--mf-fg);}
.mf-lightbox{display:grid;gap:var(--mf-space);}
.mf-lightbox .mf-art{aspect-ratio:16/10;border-radius:var(--mf-r2);}
.mf-ba{position:relative;aspect-ratio:16/9;max-inline-size:48rem;
border-radius:var(--mf-r3);overflow:hidden;border:2px solid var(--mf-rule);}
.mf-ba-layer{position:absolute;inset:0;}
.mf-ba-line{position:absolute;inset-block:0;inline-size:4px;
background:var(--mf-accent);transform:translateX(-50%);pointer-events:none;}
.mf-ba-range{position:absolute;inset:0;inline-size:100%;block-size:100%;
margin:0;opacity:0;cursor:ew-resize;}
.mf-ba:has(.mf-ba-range:focus-visible){outline:3px solid var(--mf-focus);
outline-offset:3px;}
.mf-ba-legend{display:flex;justify-content:space-between;max-inline-size:48rem;
margin-block-start:var(--mf-space);font-size:.9375rem;}
`;
