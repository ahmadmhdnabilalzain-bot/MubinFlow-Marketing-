export const CSS_OVERLAY = `
.mf-dialog{inline-size:min(40rem,calc(100vw - 2rem));
max-block-size:calc(100dvh - 2rem);padding:0;
border:1px solid var(--mf-hair);border-radius:calc(var(--mf-r3)*1.25);
background:var(--mf-card-bg);color:var(--mf-fg);
box-shadow:var(--mf-shadow-3),var(--mf-hl);}
.mf-dialog::backdrop{background:oklch(0.12 0.02 257 / .55);
-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);}
.mf-dialog-body{padding:calc(var(--mf-space)*3.5);display:grid;
gap:calc(var(--mf-space)*2.5);}
.mf-dialog-bar{display:flex;align-items:flex-start;
justify-content:space-between;gap:var(--mf-space);
padding-block-end:calc(var(--mf-space)*2);
border-block-end:1px solid var(--mf-hair);}
.mf-dialog-bar .mf-h{font-size:1.375rem;}
.mf-dialog-body>.mf-actions{padding-block-start:var(--mf-space);
justify-content:flex-end;}
.mf-modal-wrap{padding:var(--mf-space) var(--mf-pad);}
@media (prefers-reduced-motion:no-preference){
.mf-dialog[open]{animation:mf-rise var(--mf-fast) var(--mf-ease);}}
`;
