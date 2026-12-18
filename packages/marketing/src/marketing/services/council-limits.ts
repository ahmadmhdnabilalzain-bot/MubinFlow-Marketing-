// The hard limits of the fields a seat writes, read from the concept's
// own schema (never typed by hand, so the prompt cannot drift from what
// the schema refuses).
import { MarketingCouncilConceptBody } from "@payroll/contract";

type Check = { check?: string; minimum?: number; maximum?: number };
type Node = { def: { checks?: { _zod: { def: Check } }[];
  element?: Node; innerType?: Node; shape?: Record<string, Node>;
  type?: string };
  minLength?: number | null; maxLength?: number | null };

const bound = (n: Node, which: "minimum" | "maximum") => {
  const hit = (n.def.checks ?? []).map((c) => c._zod.def).find((d) =>
    d.check === (which === "minimum" ? "min_length" : "max_length"));
  return hit?.[which];
};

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
      const each = n.def.element?.maxLength;
      const count = lo > 0 ? `${lo} to ${hi}` : `up to ${hi}`;
      return [{ name, list: `${name} ${count} items${each ? `, ${each} each`
        : ""}` }];
    }
    const max = n.maxLength;
    return typeof max === "number" ? [{ name, chars: max }] : [];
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
  return "Limits, counted; over or under is refused. Characters at "
    + `most: ${chars.join("; ")}. Lists: ${lists.join("; ")}.`;
}
