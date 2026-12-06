// The little XML reading the Office kinds need: entities decoded and
// a tag walker. Office XML is machine written, so a walker over its
// tags is enough; nothing here evaluates anything.
const ENT: Record<string, string> = { amp: "&", lt: "<", gt: ">",
  quot: "\"", apos: "'" };

/** Decodes XML entities. */
export const decodeXml = (s: string): string => s.replace(
  /&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, g: string) => {
    if (g[0] === "#") {
      const n = g[1] === "x" || g[1] === "X"
        ? parseInt(g.slice(2), 16) : parseInt(g.slice(1), 10);
      return Number.isFinite(n) && n > 0 && n < 0x110000
        ? String.fromCodePoint(n) : "";
    }
    return ENT[g.toLowerCase()] ?? m;
  });

export type Tok =
  | { t: "open" | "close" | "self"; name: string; attrs: string }
  | { t: "text"; text: string };

/** The tags and text of an XML string, in order. */
export function* tokens(xml: string): Generator<Tok> {
  const re = /<(\/?)([A-Za-z0-9_:.-]+)([^>]*?)(\/?)>|([^<]+)/g;
  for (const m of xml.matchAll(re)) {
    if (m[5] !== undefined) { yield { t: "text", text: m[5] }; continue; }
    const name = m[2] as string;
    const t = m[1] ? "close" : m[4] ? "self" : "open";
    yield { t, name, attrs: m[3] ?? "" };
  }
}

/** The value of an attribute in a tag's attribute text. */
export function attr(attrs: string, name: string): string | null {
  const m = new RegExp(`(?:^|\\s)${name}\\s*=\\s*"([^"]*)"`).exec(attrs);
  return m ? decodeXml(m[1] as string) : null;
}
