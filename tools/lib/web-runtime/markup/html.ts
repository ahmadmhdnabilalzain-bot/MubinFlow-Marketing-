// A small reader for the fallback markup of a mount (R2B). The page
// and the build both read the client's own content with it, so a block
// is filled from what the order wrote and never from sample text. It
// reads the plain HTML a model writes (no script, no template) into a
// tree; it does not run or fetch anything.
export type El = { tag: string; attrs: Record<string, string>;
  kids: (El | string)[] };

const VOID = new Set(["input", "img", "br", "hr", "source", "meta",
  "link", "wbr"]);
// The same table as tools/lib/html-entities.mjs (a test holds them equal).
const ENT: Record<string, string> = { amp: "&", lt: "<", gt: ">",
  quot: "\"", apos: "'", nbsp: " ", rsquo: "\u2019", lsquo: "\u2018",
  rdquo: "\u201d", ldquo: "\u201c", sbquo: "\u201a", bdquo: "\u201e",
  mdash: "\u2014", ndash: "\u2013", hellip: "\u2026", middot: "\u00b7",
  bull: "\u2022", copy: "\u00a9", reg: "\u00ae", trade: "\u2122",
  laquo: "\u00ab", raquo: "\u00bb", times: "\u00d7", deg: "\u00b0",
  euro: "\u20ac" };
export const unesc = (s: string): string => s.replace(
  /&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m: string, e: string) => {
    if (e[0] === "#") {
      const n = e[1]!.toLowerCase() === "x" ? parseInt(e.slice(2), 16)
        : parseInt(e.slice(1), 10);
      return Number.isInteger(n) && n > 0 && n <= 0x10ffff
        && !(n >= 0xd800 && n <= 0xdfff) ? String.fromCodePoint(n) : m;
    }
    return ENT[e.toLowerCase()] ?? m;
  });

function attrsOf(src: string): Record<string, string> {
  const out: Record<string, string> = {};
  const re = /([^\s=/>"']+)(?:\s*=\s*("([^"]*)"|'([^']*)'|[^\s>]+))?/g;
  for (let m = re.exec(src); m; m = re.exec(src)) {
    out[m[1]!.toLowerCase()] = unesc(m[3] ?? m[4] ?? m[2] ?? "");
  }
  return out;
}

/** The elements and text of `html`, as a list of roots. */
export function parse(html: string): (El | string)[] {
  const root: El = { tag: "#", attrs: {}, kids: [] };
  const stack = [root];
  const re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w-]*)([^>]*)>|[^<]+|</g;
  for (let m = re.exec(html); m; m = re.exec(html)) {
    const top = stack[stack.length - 1]!;
    if (m[2] === undefined) {
      if (!m[0].startsWith("<!--")) top.kids.push(unesc(m[0]));
    } else if (m[1]) {
      const at = stack.map((e) => e.tag).lastIndexOf(m[2].toLowerCase());
      if (at > 0) stack.length = at;
    } else {
      const el: El = { tag: m[2].toLowerCase(), attrs: attrsOf(m[3]!),
        kids: [] };
      top.kids.push(el);
      if (!VOID.has(el.tag) && !/\/\s*$/.test(m[3]!)) stack.push(el);
    }
  }
  return root.kids;
}

const SKIP = new Set(["script", "style", "input", "select", "option",
  "button", "textarea"]);

/** The visible words of a tree, one space between pieces. */
export function textOf(nodes: (El | string)[], skip = SKIP): string {
  const out: string[] = [];
  for (const n of nodes) {
    if (typeof n === "string") out.push(n);
    else if (!skip.has(n.tag)) out.push(" ", textOf(n.kids, skip), " ");
  }
  return out.join("").replace(/\s+/g, " ").trim();
}

/** Every element with one of the tags, in document order. */
export function all(nodes: (El | string)[], ...tags: string[]): El[] {
  const out: El[] = [];
  for (const n of nodes) {
    if (typeof n === "string") continue;
    if (tags.includes(n.tag)) out.push(n);
    out.push(...all(n.kids, ...tags));
  }
  return out;
}
