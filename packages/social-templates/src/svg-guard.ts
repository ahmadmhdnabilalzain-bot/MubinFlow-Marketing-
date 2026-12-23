// A logo or wordmark SVG goes into a page that a browser renders: it
// may draw with what it holds and nothing else.
const ACTIVE = /<script|<foreignObject|[\s/"']on\w+\s*=|javascript:/i;
const OUTSIDE = new RegExp("@import|(?:\\b(?:href|src)\\s*=|url\\()\\s*"
  + "[\"']?\\s*(?!#|data:image/|data:font/|"
  + "data:application/(?:x-)?font-|[\"'\\s])", "i");

export function safeSvg(svg: string): string {
  if (ACTIVE.test(svg)) {
    throw new Error("brand: the logo SVG holds script or a handler");
  }
  if (OUTSIDE.test(svg)) {
    throw new Error("brand: the logo SVG points outside itself");
  }
  return svg;
}
