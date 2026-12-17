export const CSS_HERO = `
.mf-hero{padding:calc(var(--mf-block)*1.1) var(--mf-pad);
display:grid;gap:calc(var(--mf-space)*5);align-items:center;}
.mf-hero-centred{text-align:center;justify-items:center;}
.mf-hero-centred .mf-hero-copy{display:grid;justify-items:center;
max-inline-size:52rem;}
.mf-hero-centred .mf-lede{margin-inline:auto;}
.mf-hero-centred .mf-actions{justify-content:center;}
.mf-hero .mf-lede{margin-block-end:calc(var(--mf-space)*3);}
.mf-hero .mf-h1{margin-block-end:calc(var(--mf-space)*2);}
.mf-note{font-size:.875rem;margin-block-start:calc(var(--mf-space)*2);}
.mf-hero-media{border-radius:var(--mf-r3);overflow:hidden;
aspect-ratio:4/3;background:var(--mf-surface);}
.mf-lead{display:grid;gap:calc(var(--mf-space)*2);align-content:start;}
@media (min-width:56rem){
.mf-hero-split{grid-template-columns:1.1fr .9fr;}
.mf-hero-split.mf-media-first .mf-hero-media{order:-1;}}
`;
