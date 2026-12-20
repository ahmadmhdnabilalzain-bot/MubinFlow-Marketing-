// Turns the check results of one unit into a verdict per element and
// check, the same way for its records script and its test. A unit gives
// its folder, its gallery entry, its kind and how a record is made.
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { runBrowserChecks, type Result } from "./browser";
import { notCopied, uiBans } from "./scan";

const ROOT = join(new URL(".", import.meta.url).pathname, "../../../../..");

export type Verdict = "pass" | "fail" | "held";
export type Verdicts = Record<string, Record<string, Verdict>>;
export type Record1 = { id: string; kind: string; family: string;
  checks: Record<string, Verdict> } & Record<string, unknown>;

export type Unit = { dir: string; entry: string; kind: string;
  items: { id: string; family: string }[];
  record: (id: string, family: string,
    checks: Record<string, Verdict>) => Record1 };

type Lib = { catalogue: () => unknown; recordProblems: (r: unknown,
  kind: string, ctx: unknown) => string[] };
const lib = async (): Promise<Lib> => import(pathToFileURL(join(ROOT,
  "tools/lib/element-library.mjs")).href) as Promise<Lib>;

const v = (bad: string[] | undefined): Verdict =>
  bad && bad.length > 0 ? "fail" : "pass";

export async function verdictsFor(u: Unit): Promise<{ verdicts: Verdicts;
  reasons: string[]; records: Record1[] }> {
  const b = await runBrowserChecks(u.entry), L = await lib();
  const bans = await uiBans(u.dir), copied = notCopied(u.dir);
  const reasons: string[] = [...bans, ...copied, ...b.motion];
  const out: Verdicts = {}, records: Record1[] = [];
  for (const s of u.items) {
    const r = (x: Result) => x[s.id];
    const mine = (list: string[]) => list.filter((m) => m.includes(s.id));
    reasons.push(...(r(b.responsive) ?? []).map((m) => `${s.id} ${m}`),
      ...(r(b.arabic) ?? []).map((m) => `${s.id} ${m}`));
    const checks: Record<string, Verdict> = { "ui-bans": v(mine(bans)),
      record: "held", "not-copied": v(mine(copied)),
      responsive: v([...(r(b.responsive) ?? []), ...b.motion]),
      arabic: v(r(b.arabic)), quality: "held" };
    const rec = u.record(s.id, s.family, checks);
    const bad = L.recordProblems(rec, u.kind, { cat: L.catalogue() });
    reasons.push(...bad);
    checks["record"] = v(bad);
    out[s.id] = checks; records.push(rec);
  }
  return { verdicts: out, reasons, records };
}
