/** A one-path icon as a CSS url(): for masks and backgrounds, so no
 * long data address sits in a style rule. Colours are plain values
 * (a mask ignores them; a background keeps them). */
export const svgUrl = (path: string, stroke = "black", width = 2): string =>
  `url("data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www"
    + ".w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='"
    + `${stroke}' stroke-width='${width}' stroke-linecap='round' `
    + `stroke-linejoin='round'><path d='${path}'/></svg>`)}")`;

export const SVG_CHEVRON_END = svgUrl("M9 6l6 6-6 6");
export const SVG_CHEVRON_DOWN = svgUrl("M7 10l5 5 5-5",
  "oklch(0.5 0.024 257.5)");
export const SVG_CHECK_INK = svgUrl("M5 12.5l4.5 4.5L19 7.5",
  "oklch(0.194 0.016 256.8)", 3.2);
