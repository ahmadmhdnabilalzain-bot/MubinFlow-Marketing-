/** Inputs: text field, one-time code, phone. Logical properties only,
 * so right to left mirrors by itself. `data-force` shows a state still,
 * for the picture sheet; the real states are :hover, :focus and so on. */
export const CSS_EL_INPUTS = `
.mf-root{--mfe-ok:var(--mf-accent);--mfe-ok-ink:var(--mf-ink);
--mfe-bad:oklch(0.56 0.15 38);--mfe-bad-text:oklch(0.47 0.14 38);
--mfe-hover:var(--mf-accent);}
.mf-root[data-mf-mode="dark"]{--mfe-bad:oklch(0.7 0.14 38);
--mfe-bad-text:oklch(0.8 0.1 38);}
.mfe-field{display:grid;gap:8px;max-inline-size:26rem;
grid-template-columns:minmax(0,1fr);}
.mfe-label{font-weight:620;font-size:.9375rem;}
.mfe-box{position:relative;display:flex;align-items:center;
min-block-size:3.25rem;padding-inline:16px;gap:10px;
background:linear-gradient(var(--mf-card-bg),
color-mix(in oklch,var(--mf-card-bg) 97.5%,var(--mf-fg)));
border-radius:var(--mf-r3);
box-shadow:0 0 0 1px var(--mf-rule),var(--mf-shadow-1),var(--mf-hl);
transition:box-shadow var(--mf-fast) var(--mf-ease),
transform var(--mf-fast) var(--mf-ease);}
.mfe-box:is(:hover,[data-force="hover"]){transform:translateY(-1px);
background:var(--mf-card-bg);box-shadow:0 0 0 1.5px var(--mfe-hover),
var(--mf-shadow-2),var(--mf-hl);}
.mfe-box:is(:focus-within,[data-force="focus"]){transform:none;
box-shadow:0 0 0 2px var(--mf-focus),0 0 0 6px var(--mf-glow),
var(--mf-shadow-2);outline:3px solid transparent;}
.mfe-box[data-state="error"]{box-shadow:0 0 0 2px var(--mfe-bad),
var(--mf-shadow-1);}
.mfe-box[data-state="ok"]{box-shadow:0 0 0 2px var(--mf-fg),
var(--mf-shadow-1);}
.mfe-box[data-disabled="true"]{opacity:.5;transform:none;}
.mfe-input{flex:1;inline-size:100%;min-inline-size:0;border:0;
background:transparent;color:inherit;font:inherit;padding-block:12px;
outline:0;font-variant-numeric:tabular-nums;}
.mfe-input::placeholder{color:var(--mf-fg-2);opacity:.75;}
.mfe-input:focus-visible{outline:0;}
.mfe-hint{font-size:.875rem;color:var(--mf-fg-2);margin:0;}
.mfe-err{font-size:.875rem;color:var(--mfe-bad-text);margin:0;
font-weight:620;animation:mfe-rise .25s var(--mf-ease);}
.mfe-okmsg{font-size:.875rem;color:var(--mf-fg);margin:0;font-weight:620;}
.mfe-chip{display:inline-flex;align-items:center;gap:8px;
padding-inline-end:12px;min-block-size:1.75rem;font-weight:650;
font-size:.9375rem;unicode-bidi:isolate;direction:ltr;
border-inline-end:1px solid var(--mf-hair);}
.mfe-state{display:inline-flex;align-items:center;flex:none;}
.mfe-tick{inline-size:1.25rem;block-size:1.25rem;border-radius:50%;
background:var(--mfe-ok);position:relative;}
.mfe-tick::after{content:"";position:absolute;inset-inline-start:.4375rem;
inset-block-start:.25rem;inline-size:.3125rem;block-size:.5625rem;
border:solid var(--mfe-ok-ink);border-width:0 2px 2px 0;
transform:rotate(45deg);}
.mfe-otp{display:flex;gap:10px;direction:ltr;flex-wrap:wrap;}
.mfe-otp-cell{flex:none;inline-size:3.25rem;block-size:3.75rem;
text-align:center;
font:620 1.625rem/1 var(--mf-font);border:0;border-radius:var(--mf-r3);
background:linear-gradient(var(--mf-card-bg),
color-mix(in oklch,var(--mf-card-bg) 97.5%,var(--mf-fg)));color:inherit;
box-shadow:0 0 0 1px var(--mf-rule),var(--mf-shadow-1),var(--mf-hl);
font-variant-numeric:tabular-nums;caret-color:var(--mf-accent);
transition:box-shadow var(--mf-fast) var(--mf-ease),
transform var(--mf-fast) var(--mf-ease);}
.mfe-otp-cell:is(:hover,[data-force="hover"]){transform:translateY(-1px);
box-shadow:0 0 0 1.5px var(--mfe-hover),var(--mf-shadow-2),var(--mf-hl);}
.mfe-otp-cell:is(:focus,[data-force="focus"]){
outline:3px solid transparent;
transform:translateY(-2px);box-shadow:0 0 0 2px var(--mf-focus),
0 0 0 6px var(--mf-glow),var(--mf-shadow-2);}
.mfe-otp-cell:not(:placeholder-shown){animation:mfe-pop .22s var(--mf-ease);
box-shadow:0 0 0 1.5px var(--mf-fg-2),var(--mf-shadow-1),var(--mf-hl);}
.mfe-otp[data-state="error"]{animation:mfe-shake .32s var(--mf-ease);}
.mfe-otp[data-state="error"] .mfe-otp-cell{box-shadow:0 0 0 2px
var(--mfe-bad),var(--mf-shadow-1);color:var(--mfe-bad-text);}
.mfe-otp[data-state="ok"] .mfe-otp-cell{box-shadow:0 0 0 2px
var(--mf-fg),var(--mf-shadow-1);}
@keyframes mfe-pop{0%{transform:scale(.9)}100%{transform:scale(1)}}
@keyframes mfe-shake{20%,60%{transform:translateX(-5px)}
40%,80%{transform:translateX(5px)}}
@keyframes mfe-rise{from{opacity:0;transform:translateY(-4px)}}
@media (max-width:26rem){.mfe-otp{gap:6px}.mfe-otp-cell{inline-size:2.75rem;
block-size:3.25rem;}}
@media (prefers-reduced-motion:reduce){.mfe-box,.mfe-otp-cell{transition:none;
animation:none}.mfe-err,.mfe-otp,.mfe-otp-cell{animation:none}
.mfe-box:is(:hover,[data-force="hover"]),.mfe-otp-cell:focus,
.mfe-otp-cell:hover{transform:none}}
`;
