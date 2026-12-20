// The text of src/routes.gen.ts, made from a route table. Pure, so a
// test can make it again and compare.
export type RouteLike = {
  id: string; method: string; path: string; auth: string;
  body?: unknown; query?: readonly string[];
  statuses: readonly number[];
};

const list = (xs: readonly (string | number)[]) =>
  `[${xs.map((x) => JSON.stringify(x)).join(", ")}]`;

export function tableSource(routes: readonly RouteLike[]): string {
  const rows = routes.map((r) => [
    `  { id: ${JSON.stringify(r.id)}, method: ${JSON.stringify(r.method)},`,
    `    path: ${JSON.stringify(r.path)}, auth: ${JSON.stringify(r.auth)},`,
    `    body: ${r.body ? "true" : "false"}, query: ${list(r.query ?? [])},`,
    `    statuses: ${list(r.statuses)} },`,
  ].join("\n"));
  return [
    "// Made by `pnpm gen` from the client API's route table: do not",
    "// edit by hand. A test fails when this and the table disagree.",
    "export const ROUTE_TABLE = [",
    ...rows,
    "] as const;",
    "",
  ].join("\n");
}
