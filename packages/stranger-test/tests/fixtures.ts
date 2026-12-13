// Fixture marks, drawn here. Each has a viewBox.
const wrap = (body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">`
  + `${body}</svg>`;

/** Three bold bars, rising: far from every generic mark. */
export const BARS = wrap(`<g fill="#0a3d62"><rect x="10" y="60" `
  + `width="22" height="30"/><rect x="39" y="38" width="22" `
  + `height="52"/><rect x="68" y="12" width="22" height="78"/></g>`);

/** A plain disc: the circle of the comparison set. */
export const DISC = wrap(`<circle cx="50" cy="50" r="40" fill="#000"/>`);

/** The same bars drawn in hairlines: gone at small sizes. */
export const HAIR = wrap(`<g fill="none" stroke="#0a3d62" `
  + `stroke-width="0.35"><rect x="10" y="60" width="22" height="30"/>`
  + `<rect x="39" y="38" width="22" height="52"/>`
  + `<rect x="68" y="12" width="22" height="78"/></g>`);

/** A bold ring with a bar through it. */
export const RING = wrap(`<g fill="none" stroke="#7a1f3d" `
  + `stroke-width="12"><circle cx="50" cy="50" r="34"/>`
  + `<path d="M10 90 L90 10"/></g>`);
