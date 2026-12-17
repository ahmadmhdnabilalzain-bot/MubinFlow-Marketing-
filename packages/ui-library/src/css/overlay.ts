export const CSS_OVERLAY = `
.mf-dialog{inline-size:min(40rem,calc(100vw - 2rem));
max-block-size:calc(100dvh - 2rem);
padding:0;border:2px solid var(--mf-fg);border-radius:var(--mf-r3);
background:var(--mf-bg);color:var(--mf-fg);}
.mf-dialog::backdrop{background:oklch(0.12 0.02 257 / .6);}
.mf-dialog-body{padding:calc(var(--mf-space)*3);display:grid;
gap:calc(var(--mf-space)*2);}
.mf-dialog-bar{display:flex;align-items:flex-start;
justify-content:space-between;
gap:var(--mf-space);}
.mf-dialog-bar .mf-h{font-size:var(--mf-fs-h3);}
.mf-modal-wrap{padding:var(--mf-space) var(--mf-pad);}
@media (prefers-reduced-motion:no-preference){
.mf-dialog[open]{animation:mf-rise var(--mf-fast) var(--mf-ease);}}
`;
