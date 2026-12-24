// The drawn marks of our own controls, as text: an exported piece may
// carry them in its script (5ad). A control is not a drawn object. The
// text must be exactly one of these; a test holds them equal to the
// pause button's own.
const SVG = '<svg width="20" height="20" fill="currentColor">';

export const CONTROL_ICONS = ['M5 4h3v12H5zm7 0h3v12h-3z',
  'M6 4l10 6-10 6z'].map((d) => `${SVG}<path d="${d}"/></svg>`);
