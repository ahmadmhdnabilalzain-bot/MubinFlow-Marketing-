// Whether a text writes a figure: the one check every quoted figure of
// a case is held to.
const flat = (s) => String(s).replace(/\s+/g, ' ').toLowerCase();

/** True when the study writes this figure. */
export const holds = (text, figure) => new RegExp(`(?<![\\d.,])${flat(figure)
  .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\d]|[.,]\\d)`)
  .test(flat(text));
