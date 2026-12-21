// A small reader for the fallback markup of a mount (R2B). The page
// and the build both read the client's own content with it, so a block
// is filled from what the order wrote and never from sample text. It
// reads the plain HTML a model writes (no script, no template) into a
// tree; it does not run or fetch anything.
export type El = { tag: string; attrs: Record<string, string>;
  kids: (El | string)[] };

const VOID = new Set(["input", "img", "br", "hr", "source", "meta",
  "link", "wbr"]);
const ENT: Record<string, string> = { amp: "&", lt: "<", gt: ">",
  quot: "\"", "#39": "'", nbsp: " " };
const unesc = (s: string): string =>
  s.replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, k: string) => ENT[k]!);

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
