// The one filter for a logo or wordmark SVG: it goes into a page that a
// browser renders, so it may draw with what it holds and nothing else.
// motion-html's brand tokens and social-templates both use it.
const ACTIVE = new RegExp(["<script", "<foreignObject", "<iframe", "<img",
  "<object", "<embed", "<!ENTITY", "[\\s/\"']on\\w+\\s*=", "javascript:",
].join("|"), "i");
const OUTSIDE = new RegExp(["@import",
  "(?:href|src)\\s*=(?!\\s*[\"']?(?:#|data:image/))",
  "url\\((?!\\s*[\"']?(?:#|data:))",
  // an animation that writes an address sets it after the page loads
  "attributeName\\s*=\\s*[\"']?\\s*(?:xlink:)?href"].join("|"), "i");

/** What is wrong with the drawing, in words, or null. */
export function svgFault(svg: string): string | null {
  if (ACTIVE.test(svg)) return "holds script or a handler";
  return OUTSIDE.test(svg) ? "points outside itself" : null;
}
