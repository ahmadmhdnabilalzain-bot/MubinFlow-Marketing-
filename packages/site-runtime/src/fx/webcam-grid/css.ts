// Layout the grid needs, injected once. Colours come from the page.
export const WEBCAM_GRID_CSS = `
.wcg{display:grid;gap:.75rem;max-width:100%}
.wcg__view{position:relative;width:100%;aspect-ratio:4/3;
background:#05070d;border-radius:.5rem;overflow:hidden}
.wcg__canvas{display:block;width:100%;height:100%}
.wcg__video{position:absolute;width:1px;height:1px;opacity:0;
pointer-events:none}
.wcg__btn{justify-self:start;font:inherit;padding:.6rem 1.1rem;
min-height:44px;border-radius:999px;border:1px solid currentColor;
background:transparent;color:inherit;cursor:pointer}
.wcg__btn:focus-visible{outline:3px solid currentColor;outline-offset:3px}
.wcg__status,.wcg__note{margin:0;font-size:.9rem}
`;
