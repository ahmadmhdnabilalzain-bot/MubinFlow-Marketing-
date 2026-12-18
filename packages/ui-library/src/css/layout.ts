export const CSS_LAYOUT = `
@media (min-width:56rem){
.mf-section:has(>.mf-meters),.mf-section:has(>.mf-timeline),
.mf-section:has(>.mf-ba),.mf-builder.mf-section{display:grid;
gap:calc(var(--mf-space)*8);grid-template-columns:minmax(0,.8fr)
minmax(0,1.2fr);align-items:start;}
.mf-section:has(>.mf-meters) .mf-section-head,
.mf-section:has(>.mf-timeline) .mf-section-head,
.mf-section:has(>.mf-ba) .mf-section-head,
.mf-builder .mf-section-head{position:sticky;inset-block-start:var(--mf-space);
margin:0;}
.mf-section:has(>.mf-ba){row-gap:12px;}
.mf-section:has(>.mf-ba) .mf-section-head{grid-row:1 / span 2;}
.mf-section:has(>.mf-ba)>.mf-ba-legend{grid-column:2;margin:0;}
.mf-section:has(>.mf-ba) .mf-ba{max-inline-size:none;}
.mf-builder fieldset{max-inline-size:none;}}
.mf-carousel>*{max-inline-size:none;}
.mf-carousel .mf-quote blockquote{font-size:clamp(1.25rem,2.4vw,1.625rem);
line-height:1.4;letter-spacing:-0.02em;}
`;
