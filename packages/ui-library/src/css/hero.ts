export const CSS_HERO = `
.mf-hero{position:relative;isolation:isolate;overflow:hidden;
padding:calc(var(--mf-block)*1.15) var(--mf-pad);display:grid;
gap:calc(var(--mf-space)*6);align-items:center;}
.mf-hero::before{content:"";position:absolute;inset:0;z-index:-1;
pointer-events:none;
background-image:linear-gradient(45deg,var(--mf-hair) 1px,transparent 1px),
linear-gradient(-45deg,var(--mf-hair) 1px,transparent 1px),
radial-gradient(40rem 22rem at 50% 0%,var(--mf-glow),transparent 70%);
background-size:36px 36px,36px 36px,auto;
-webkit-mask-image:radial-gradient(80% 90% at 50% 20%,
oklch(0 0 0) 30%,transparent);
mask-image:radial-gradient(80% 90% at 50% 20%,oklch(0 0 0) 30%,transparent);}
.mf-hero-centred{text-align:center;justify-items:center;}
.mf-hero-centred .mf-hero-copy{display:grid;justify-items:center;
max-inline-size:54rem;}
.mf-hero-centred .mf-lede{margin-inline:auto;}
.mf-hero-centred .mf-actions{justify-content:center;}
.mf-hero .mf-lede{margin-block-end:calc(var(--mf-space)*3.5);}
.mf-hero .mf-h1{margin-block-end:calc(var(--mf-space)*2);}
.mf-hero .mf-btn{min-block-size:3.25rem;padding-inline:calc(var(--mf-space)*3);
font-size:1rem;}
.mf-note{font-size:.875rem;margin-block-start:calc(var(--mf-space)*2.5);
display:inline-flex;align-items:center;gap:8px;}
.mf-note::before{content:"";inline-size:8px;block-size:8px;border-radius:50%;
background:var(--mf-accent);box-shadow:0 0 0 3px var(--mf-glow);}
.mf-hero-media{border-radius:calc(var(--mf-r3)*1.25);overflow:hidden;
aspect-ratio:4/3;background:var(--mf-card-bg);padding:10px;
border:1px solid var(--mf-hair);box-shadow:var(--mf-shadow-3),var(--mf-hl);
position:relative;}
.mf-hero-media .mf-art{border-radius:calc(var(--mf-r3)*1.25 - 8px);}
.mf-hero-media::after{content:"";position:absolute;inset:10px;
border-radius:calc(var(--mf-r3)*1.25 - 8px);pointer-events:none;
box-shadow:inset 0 0 0 1px oklch(var(--mf-shade) / .08);}
.mf-lead{display:grid;gap:calc(var(--mf-space)*2.5);align-content:start;
padding:calc(var(--mf-space)*4);box-shadow:var(--mf-shadow-3),var(--mf-hl);}
@media (min-width:56rem){
.mf-hero-split{grid-template-columns:1.1fr .9fr;}
.mf-hero-split.mf-media-first .mf-hero-media{order:-1;}}
`;
