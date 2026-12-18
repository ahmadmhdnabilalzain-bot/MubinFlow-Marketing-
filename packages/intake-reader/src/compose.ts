// The text a file comes to: its pages in order, each marked taken or
// seen, and what was left out said in the text itself. The fields a
// paper states travel apart, as data. A trade licence's text stays
// plain lines, for the service reads its activities line by line;
// what was cut or unreadable makes it `truncated`, so the verdict is
// cautious.
import { UNREADABLE } from "./answer";
import type { Field, PagePlan } from "./types";

export type Composed = { text: string; truncated: boolean;
  unreadableMarks: number };

type In = {
  pages: readonly PagePlan[]; seen: ReadonlyMap<number, string[]>;
  failed: ReadonlyMap<number, string>; leftOut: readonly string[];
  fields: readonly Field[]; purpose: string;
};

/** What a picture says when it was seen and holds no writing. */
const NO_WRITING = "[A picture with no writing on it]";

function pageText(p: PagePlan, i: In): string | null {
  if (!p.see) return p.text;
  const lines = i.seen.get(p.n);
  if (lines && lines.length === 0 && i.purpose !== "licence") {
    return NO_WRITING;
  }
  return lines ? lines.join("\n") : null;
}

/** Puts the pages together. */
export function compose(i: In): Composed {
  const marked = i.pages.length > 1 && i.purpose !== "licence";
  const out: string[] = []; let marks = 0; let cut = false;
  for (const p of i.pages) {
    const t = pageText(p, i);
    const head = `[Page ${p.n}, ${p.see ? "seen" : "taken"}]`;
    if (t === null) {
      cut = true;
      if (i.purpose !== "licence") out.push(`[Page ${p.n} was not read: ${
        i.failed.get(p.n) ?? "not read"}]`);
      continue;
    }
    marks += t.split(UNREADABLE).length - 1;
    if (t.trim() !== "") out.push(marked ? `${head}\n${t}` : t);
  }
  for (const l of i.leftOut) {
    cut = true;
    if (i.purpose !== "licence") out.push(`[${l}]`);
  }
  return { text: out.join("\n"),
    truncated: cut || marks > 0, unreadableMarks: marks };
}
