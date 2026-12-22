// What a seat is told about the size of its fields, read from the
// concept's own schema (never typed by hand, so the prompt cannot drift
// from it). A text length is an aim, never a refusal (LEDGER 4za); a
// list is bounded only where the schema still says so.
import { MarketingCouncilConceptBody } from "@payroll/contract";

type Check = { check?: string; minimum?: number; maximum?: number };
type Node = { def: { checks?: { _zod: { def: Check } }[];
  element?: Node; innerType?: Node; shape?: Record<string, Node>;
  type?: string };
  meta?: () => { aim?: number } | undefined };

const bound = (n: Node, which: "minimum" | "maximum") => {
  const hit = (n.def.checks ?? []).map((c) => c._zod.def).find((d) =>
    d.check === (which === "minimum" ? "min_length" : "max_length"));
  return hit?.[which];
};

const aimOf = (n: Node | undefined) => n?.meta?.()?.aim;

/** How many items, in the fewest words: the question has a budget. */
function countOf(lo: number, hi: number | undefined): string {
  if (hi !== undefined) return lo > 0 ? `${lo} to ${hi}` : `up to ${hi}`;
  return lo > 0 ? `${lo}+` : "any";
}

/** Each limit, as the name of the field and its words. */
function walk(shape: Record<string, Node>, skip: ReadonlySet<string>,
  base = ""): { name: string; chars?: number; list?: string }[] {
  return Object.entries(shape).flatMap(([k, w]) => {
    const n = w.def.type === "default" && w.def.innerType ? w.def.innerType
      : w;
    const name = base + k;
    if (skip.has(name)) return [];
    if (n.def.shape) return walk(n.def.shape, skip, `${name}.`);
    if (n.def.type === "array") {
      const lo = bound(n, "minimum") ?? 0;
      const hi = bound(n, "maximum");
      const each = aimOf(n.def.element);
      return [{ name, list: `${name} ${countOf(lo, hi)}${each
        ? ` of ${each}` : ""}` }];
    }
    const aim = aimOf(n);
    return typeof aim === "number" ? [{ name, chars: aim }] : [];
  });
}

/** The most items the list at `path` ("cites", "suite.live") of a
 * concept may hold. */
export function listMax(path: string): number {
  const n = path.split(".").reduce<Node | undefined>((at, k) =>
    (at ? (at.def.shape ?? undefined) : undefined)?.[k],
  { def: { shape: MarketingCouncilConceptBody.shape as unknown as
    Record<string, Node> } } as Node);
  return (n && bound(n, "maximum")) || Infinity;
}

/** The limits line for the fields not in `skip` (the fields code fills,
 * which the seat does not write). */
export function conceptLimits(skip: readonly string[] = []): string {
  const rows = walk(MarketingCouncilConceptBody.shape as unknown as
    Record<string, Node>, new Set(skip));
  const by = new Map<number, string[]>();
  for (const r of rows) {
    if (r.chars !== undefined) by.set(r.chars, [...(by.get(r.chars) ?? []),
      r.name]);
  }
  const chars = [...by].sort((a, b) => a[0] - b[0]).map(([n, names]) =>
    `${names.join(", ")} ${n}`);
  const lists = rows.flatMap((r) => r.list ? [r.list] : []);
  return "Aims, never refused. Characters: "
    + `${chars.join("; ")}. Lists (items): ${lists.join("; ")}.`;
}
