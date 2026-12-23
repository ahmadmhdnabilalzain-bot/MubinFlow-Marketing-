/** The fade carousel: every slide sits in the same place; the shown
 * one is opaque. Chevrons are drawn with borders, and mirror by dir. */
export const CSS_EL_FADE = `
.mfe-fade{max-inline-size:36rem;display:grid;gap:8px;}
.mfe-fade-stage{display:grid;}
.mfe-fade-stage figure{grid-area:1/1;margin:0;padding:8px 4px;
opacity:0;visibility:hidden;transform:translateY(6px);
transition:opacity .35s var(--mf-ease),transform .35s var(--mf-ease),
visibility 0s .35s;}
.mfe-fade-stage figure[data-on="true"]{opacity:1;visibility:visible;
transform:none;transition-delay:0s;}
.mfe-fade blockquote{margin:0 0 12px;font-size:1.375rem;line-height:1.5;
font-weight:600;}
.mfe-fade figcaption{color:var(--mf-fg-2);font-size:.9375rem;}
.mfe-fade-bar{display:flex;align-items:center;gap:4px;}
.mfe-fade-bar button{display:grid;place-items:center;
inline-size:var(--mf-target);block-size:var(--mf-target);border:0;
background:none;color:var(--mf-fg);cursor:pointer;border-radius:50%;
transition:background var(--mf-fast) var(--mf-ease);}
.mfe-fade-bar button:hover{background:color-mix(in oklch,var(--mf-fg) 8%,
transparent);}
.mfe-fade-bar button:focus-visible{outline:3px solid var(--mf-focus);
outline-offset:1px;}
.mfe-fade-bar button>i{inline-size:.625rem;block-size:.625rem;
border:solid currentColor;border-width:0 2px 2px 0;
transform:rotate(135deg);}
.mfe-fade-bar button[data-dir="next"]>i{transform:rotate(-45deg);}
[dir="rtl"] .mfe-fade-bar button>i{transform:rotate(-45deg);}
[dir="rtl"] .mfe-fade-bar button[data-dir="next"]>i{transform:rotate(135deg);}
.mfe-fade-dots{display:inline-flex;}
.mfe-fade-dots button>i{inline-size:.5rem;block-size:.5rem;border:0;
border-radius:50%;background:var(--mf-fg-2);opacity:.45;transform:none;
transition:transform .2s var(--mf-ease),opacity .2s var(--mf-ease);}
.mfe-fade-dots button[data-on="true"]>i{opacity:1;transform:scale(1.5);
background:var(--mf-accent);}
@media (prefers-reduced-motion:reduce){.mfe-fade-stage figure,
.mfe-fade-bar button,.mfe-fade-dots button>i{transition:none}}
`;
