// Animated highlighter, underline, strike and word focus for text.
export { markPhrase, findRange, reduced, type MarkHandle, type MarkOptions }
  from "./marks";
export { trueFocus, type FocusHandle, type FocusOptions } from "./focus";
export { mergeLineRects, startEdge, type Box, type Edge } from "./lines";
export { contrastRatio, legibleMark, markContrast, parseHex, FLOOR,
  type MarkKind, type Palette, type Rgb } from "./contrast";
