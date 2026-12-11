// Reading the vocabulary out of a breakdown's free words. A word is
// taken only when it is unambiguous: one canonical match in the text.
// Several matches, or none, return nothing and say why; a guess here
// would put a camera move in the spec that the reference never made.
import { canon, type VocabKind } from "./prompt-vocab";

/** The words and 2 to 3 word runs of a text, lower case. */
function grams(text: string): string[] {
  const w = text.toLowerCase().split(/[\s,;:/()]+/)
    .map((x) => x.replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, ""))
    .filter((x) => x !== "");
  const out: string[] = [];
  for (let n = 1; n <= 3; n++) {
    for (let i = 0; i + n <= w.length; i++) {
      out.push(w.slice(i, i + n).join(" "));
    }
  }
  return out;
}

/** Every canonical word of a kind the text holds. A one-word alias
 * ("tight", "slide") is not enough: it must be the word itself. */
export function found(kind: VocabKind, text: string): string[] {
  const hits: [string, string][] = [];
  for (const g of grams(text)) {
    const c = canon(kind, g);
    if (c !== undefined && (g.includes(" ") || g === c)) {
      hits.push([g, c]);
    }
  }
  // "whip pan" holds "pan": the longer match stands, the inner goes.
  const inner = (g: string) => hits.some(([h]) => h !== g
    && ` ${h} `.includes(` ${g} `));
  return [...new Set(hits.filter(([g]) => !inner(g)).map(([, c]) => c))];
}

export type Read = { value?: string; why?: string };

/** The one word of a kind in the text, or why there is none. */
export function readOne(kind: VocabKind, text: string | undefined):
Read {
  if (text === undefined || text.trim() === "") {
    return { why: `no ${kind} recorded` };
  }
  const f = found(kind, text);
  if (f.length === 1) return { value: f[0]! };
  return { why: f.length === 0
    ? `no known ${kind} word in "${text}"`
    : `${f.join(" and ")} both read as the ${kind} in "${text}"` };
}

/** The size from a framing text such as "Medium Long Shot to Medium
 * Shot": the first size named, because that is where the shot starts. */
export function readSize(text: string | undefined): Read {
  if (text === undefined) return { why: "no size recorded" };
  const first = text.split(/\s+to\s+/i)[0]!.trim()
    .replace(/\s+shot$/i, "");
  const c = canon("size", first);
  return c === undefined ? readOne("size", first) : { value: c };
}
