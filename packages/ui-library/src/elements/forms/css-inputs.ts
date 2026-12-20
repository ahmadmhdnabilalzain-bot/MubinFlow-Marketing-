/** Inputs: text field, one-time code, phone. Logical properties only,
 * so right to left mirrors by itself. */
export const CSS_EL_INPUTS = `
.mfe-field{display:grid;gap:8px;max-inline-size:26rem;
grid-template-columns:minmax(0,1fr);}
.mfe-label{font-weight:600;font-size:.9375rem;color:var(--mf-fg);}
.mfe-box{position:relative;display:flex;align-items:center;
min-block-size:var(--mf-target);padding-inline:14px;gap:10px;
background:var(--mf-card-bg);border-radius:var(--mf-r2);
box-shadow:0 0 0 1px var(--mf-rule),var(--mf-hl);
transition:box-shadow var(--mf-fast) var(--mf-ease);}
.mfe-box:hover{box-shadow:0 0 0 1px var(--mf-fg-2),var(--mf-hl);}
.mfe-box:focus-within{box-shadow:0 0 0 2px var(--mf-focus),
0 0 0 6px var(--mf-glow);}
.mfe-box[data-error="true"]{box-shadow:0 0 0 2px oklch(0.58 0.2 25);}
.mfe-box[data-disabled="true"]{opacity:.55;}
.mfe-input{flex:1;inline-size:100%;min-inline-size:0;border:0;
background:transparent;
color:inherit;font:inherit;padding-block:10px;outline:0;}
.mfe-input::placeholder{color:var(--mf-fg-2);opacity:.8;}
.mfe-input:focus-visible{outline:0;}
.mfe-hint{font-size:.875rem;color:var(--mf-fg-2);margin:0;}
.mfe-err{font-size:.875rem;color:oklch(0.5 0.19 25);margin:0;
font-weight:600;}
.mf-root[data-mf-mode="dark"] .mfe-err{color:oklch(0.76 0.14 25);}
.mfe-chip{display:inline-flex;align-items:center;gap:6px;
padding-inline:10px;min-block-size:2rem;border-radius:var(--mf-r1);
background:var(--mf-surface);font-weight:600;font-size:.9375rem;
unicode-bidi:isolate;direction:ltr;}
.mfe-otp{display:flex;gap:10px;direction:ltr;flex-wrap:wrap;}
.mfe-otp-cell{inline-size:3rem;block-size:3.5rem;text-align:center;
font:600 1.5rem/1 var(--mf-font);border:0;border-radius:var(--mf-r2);
background:var(--mf-card-bg);color:inherit;
box-shadow:0 0 0 1px var(--mf-rule),var(--mf-hl);
font-variant-numeric:tabular-nums;
transition:box-shadow var(--mf-fast) var(--mf-ease),
transform var(--mf-fast) var(--mf-ease);}
.mfe-otp-cell:focus{outline:0;transform:translateY(-1px);
box-shadow:0 0 0 2px var(--mf-focus),0 0 0 6px var(--mf-glow);}
.mfe-otp-cell:not(:placeholder-shown){box-shadow:0 0 0 1.5px var(--mf-fg-2),
var(--mf-hl);}
@media (max-width:26rem){.mfe-otp{gap:6px}.mfe-otp-cell{inline-size:2.75rem;
block-size:3.25rem;}}
@media (prefers-reduced-motion:reduce){.mfe-box,.mfe-otp-cell{transition:none}
.mfe-otp-cell:focus{transform:none}}
`;
