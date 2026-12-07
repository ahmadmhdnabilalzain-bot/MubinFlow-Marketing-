// The account of the road: one entry for each step, with the records
// that step left. Written as one page (Markdown) at the end of a walk.
export type Entry = { step: string; says: string;
  gap?: string; records: Record<string, unknown> };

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
        out.push(`## ${e.step}`, "", e.says, "");
        if (e.gap) out.push(`**Does not fit:** ${e.gap}`, "");
        for (const [k, v] of Object.entries(e.records)) {
          out.push(`- ${k}: ${typeof v === "string" ? v
            : JSON.stringify(v)}`);
        }
        out.push("");
      }
      return out.join("\n");
    },
  };
}
export type AccountBook = ReturnType<typeof accountBook>;
