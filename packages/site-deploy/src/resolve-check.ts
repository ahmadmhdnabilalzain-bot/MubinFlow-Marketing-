// Do the records we asked for resolve (LEDGER 4lo, the fallback for a
// host we have no adapter for). The resolver is a seam: a test scripts
// it, a live run uses the system's.
import { promises as dns } from "node:dns";

export type Resolver = {
  a(name: string): Promise<string[]>;
  cname(name: string): Promise<string[]>;
};

const NONE = new Set(["ENODATA", "ENOTFOUND", "ENOTIMP", "ESERVFAIL"]);
async function orNone(p: Promise<string[]>): Promise<string[]> {
  try { return await p; } catch (e) {
    const code = (e as { code?: string }).code;
    if (code && NONE.has(code)) return [];
    throw e;
  }
}

/** The system resolver; "no such record" is an empty answer. */
export const systemResolver: Resolver = {
  a: (n) => orNone(dns.resolve4(n)),
  cname: (n) => orNone(dns.resolveCname(n)),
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
