// The account of the road: one entry for each step, with the records
// that step left. Written as one page (Markdown) at the end of a walk.
export type Entry = { step: string; says: string;
  gap?: string; records: Record<string, unknown> };

/** Breaks a line at spaces so that none is longer than `width`; a
 * word longer than a line is cut. */
export function wrap(text: string, width = 78, indent = ""): string[] {
  const room = width - indent.length;
  const out: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/).filter((x) => x !== "")) {
    let w = word;
    while (w.length > 0) {
      if (line !== "" && line.length + 1 + w.length <= room) {
        line = `${line} ${w}`; w = ""; continue;
      }
      if (line !== "") { out.push(indent + line); line = ""; }
      line = w.slice(0, room);
      w = w.slice(room);
      if (w.length > 0) { out.push(indent + line); line = ""; }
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
