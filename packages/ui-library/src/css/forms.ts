export const CSS_FORMS = `
.mf-form{display:grid;gap:calc(var(--mf-space)*2.5);max-inline-size:40rem;}
.mf-field{display:grid;gap:6px;}
.mf-field label{font-weight:600;}
.mf-hint,.mf-error{font-size:.9375rem;color:var(--mf-fg-2);}
.mf-error{color:var(--mf-fg);font-weight:600;}
[role="status"]:empty{position:absolute;}
textarea.mf-input{resize:vertical;min-block-size:7rem;}
.mf-radios{border:0;padding:0;margin:0;display:grid;gap:4px;}
.mf-radios legend{font-weight:600;padding:0;margin-block-end:6px;}
.mf-radios .mf-check input{border-radius:50%;}
.mf-inline-form{display:flex;flex-wrap:wrap;gap:var(--mf-space);align-items:end;
max-inline-size:40rem;}
.mf-inline-form .mf-field{flex:1 1 16rem;}
.mf-news>*{max-inline-size:40rem;}
.mf-wa{display:flex;flex-wrap:wrap;align-items:center;
gap:calc(var(--mf-space)*3);
justify-content:space-between;}
.mf-wa>div{flex:1 1 16rem;}
.mf-wa-h{font-size:var(--mf-fs-h3);}
.mf-wa-num{font-weight:700;font-size:1.25rem;unicode-bidi:isolate;
text-align:start;}
[dir="rtl"] .mf-wa-num{text-align:end;}
`;
