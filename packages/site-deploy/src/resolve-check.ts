// Do the records we asked for resolve (LEDGER 4lo, the fallback for a

export type Resolver = {
  a(name: string): Promise<string[]>;
  cname(name: string): Promise<string[]>;
};

export type Expected = { name: string; type: "A" | "CNAME";
  content: string };

const norm = (s: string) => s.toLowerCase().replace(/\.$/, "");

/** What does not resolve to what we asked; [] when every row does. */
export async function recordProblems(
  r: Resolver, rows: readonly Expected[],
): Promise<string[]> {
  const out: string[] = [];
  for (const x of rows) {
    const got = x.type === "A" ? await r.a(x.name) : await r.cname(x.name);
    if (!got.map(norm).includes(norm(x.content))) {
      out.push(`${x.type} ${x.name} gives ${got.join(", ") || "nothing"}`
        + `, not ${x.content}`);
    }
  }
  return out;
}
