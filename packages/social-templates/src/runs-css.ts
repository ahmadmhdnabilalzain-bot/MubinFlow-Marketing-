// The look of the four headline runs (runs.ts). The marker is the
// brand's accent with its own ink, so it reads on any ground or picture.
export const RUNS_CSS = `
.rn{display:inline}
.r-i{font-style:italic;padding-inline-end:.08em}
.r-b{font-weight:900}
.r-m{background:var(--a);color:var(--ai);padding:0 .14em;
  border-radius:.1em;box-decoration-break:clone;
  -webkit-box-decoration-break:clone}
/* Arabic: an inline box is as tall as the font's content area (1.9em for
   Noto Kufi), which touches the line above and the picture frame. The
   marker is drawn over the glyph run only: 1.15em, from .43em down. */
html[dir=rtl] .r-m{background:linear-gradient(var(--a),var(--a)) 0 57%/
  100% 1.15em no-repeat;border-radius:0}
.r-g{text-shadow:0 0 .26em var(--a),0 0 .7em var(--a)}
`;
