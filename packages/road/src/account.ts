// The account of the road: one entry for each step, with the records
// that step left. Written as one page (Markdown) at the end of a walk.
export type Entry = { step: string; says: string;
  gap?: string; records: Record<string, unknown> };

/** Breaks a line at spaces so that none is longer than `width`. */
export function wrap(text: string, width = 78, indent = ""): string[] {
  const out: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    // a word with no space in it that is longer than a line is cut
    for (let w = word; w.length > 0;) {
      const room = width - indent.length;
      const piece = w.length > room && line === "" ? w.slice(0, room) : w;
      w = w.slice(piece.length);
      if ((line === "" ? piece : `${line} ${piece}`).length > room) {
        out.push(indent + line);
        line = piece;
      } else line = line === "" ? piece : `${line} ${piece}`;
    }
  }
  if (line !== "") out.push(indent + line);
  return out;
}

export function accountBook() {
  const entries: Entry[] = [];
  return {
    add(step: string, says: string, records: Record<string, unknown> = {},
      gap?: string) {
      entries.push({ step, says, records, ...(gap ? { gap } : {}) });
    },
    entries,
    page(title: string): string {
      const out = [`# ${title}`, ""];
      for (const e of entries) {
        out.push(`## ${e.step}`, "", ...wrap(e.says), "");
        if (e.gap) out.push(...wrap(`**Does not fit:** ${e.gap}`), "");
        for (const [k, v] of Object.entries(e.records)) {
          const s = typeof v === "string" ? v : JSON.stringify(v);
          const [head, ...rest] = wrap(`- ${k}: ${s}`, 78, "");
          out.push(head!, ...rest.map((l) => `  ${l}`));
        }
        out.push("");
      }
      return out.join("\n");
    },
  };
}
export type AccountBook = ReturnType<typeof accountBook>;
