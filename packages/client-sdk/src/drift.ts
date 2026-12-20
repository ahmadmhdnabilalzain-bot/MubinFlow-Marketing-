// Compares the SDK with a route table: every route must be in the
// generated table (same method, path, body, query, statuses) and have
// an SDK function; every SDK function must serve a route.
export type RouteLike = {
  id: string; method: string; path: string; auth: string;
  body?: unknown; query?: readonly string[];
  statuses: readonly number[];
};

export type Drift = { kind: "missing-from-table" | "stale-in-table"
  | "changed" | "no-function" | "orphan-function"; id: string;
  detail: string };

const same = (a: unknown, b: unknown) =>
  JSON.stringify(a) === JSON.stringify(b);
const shape = (r: RouteLike) => ({ method: r.method, path: r.path,
  auth: r.auth, body: !!r.body, query: r.query ?? [],
  statuses: r.statuses });

export function findDrift(routes: readonly RouteLike[],
  table: readonly RouteLike[], operations: Record<string, string>,
  functions: readonly string[], plain: readonly string[]): Drift[] {
  const out: Drift[] = [];
  const by = new Map(table.map((t) => [t.id, t]));
  for (const r of routes) {
    const t = by.get(r.id);
    if (!t) out.push({ kind: "missing-from-table", id: r.id,
      detail: `${r.method} ${r.path}` });
    else if (!same(shape(r), shape(t))) out.push({ kind: "changed",
      id: r.id, detail: `${r.method} ${r.path}` });
    const fn = operations[r.id];
    if (!fn || !functions.includes(fn)) out.push({ kind: "no-function",
      id: r.id, detail: `${r.method} ${r.path}` });
  }
  const ids = new Set(routes.map((r) => r.id));
  for (const t of table) if (!ids.has(t.id)) out.push({
    kind: "stale-in-table", id: t.id, detail: `${t.method} ${t.path}` });
  const served = new Set(Object.values(operations));
  for (const f of functions) {
    if (!served.has(f) && !plain.includes(f)) out.push({
      kind: "orphan-function", id: f, detail: "serves no route" });
  }
  return out;
}
