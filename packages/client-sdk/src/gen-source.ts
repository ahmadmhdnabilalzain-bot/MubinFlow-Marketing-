// Makes src/routes.gen.ts and src/api-types.gen.ts from the client
// API's OpenAPI file (docs/api/client-v1.json). Pure, so a test can
// make them again and compare with the files on disk.
import { ts } from "./schema-to-ts";

type Op = { operationId: string; security?: unknown[];
  parameters?: { name: string; in: string }[];
  requestBody?: { content: Record<string, { schema: never }> };
  responses: Record<string, { content?: Record<string,
    { schema: never }> }> };
export type OpenApi = { paths: Record<string, Record<string, Op>> };
export type Row = { id: string; method: string; path: string;
  auth: "none" | "seat"; body: boolean; query: string[];
  statuses: number[] };

const JSON_TYPE = "application/json";

export function rowsOf(doc: OpenApi): (Row & { op: Op })[] {
  return Object.entries(doc.paths).flatMap(([path, ops]) =>
    Object.entries(ops).map(([m, op]) => ({ op, id: op.operationId,
      method: m.toUpperCase(), path,
      auth: ((op.security ?? []).length === 0 ? "none" : "seat") as
        "none" | "seat",
      body: !!op.requestBody,
      query: (op.parameters ?? []).filter((p) => p.in === "query")
        .map((p) => p.name),
      statuses: Object.keys(op.responses).map(Number) })));
}

const list = (xs: readonly (string | number)[]) =>
  `[${xs.map((x) => JSON.stringify(x)).join(", ")}]`;

export function routesSource(doc: OpenApi): string {
  const rows = rowsOf(doc).map((r) => [
    `  { id: ${JSON.stringify(r.id)}, method: ${JSON.stringify(r.method)},`,
    `    path: ${JSON.stringify(r.path)}, auth: ${JSON.stringify(r.auth)},`,
    `    body: ${r.body}, query: ${list(r.query)},`,
    `    statuses: ${list(r.statuses)} },`].join("\n"));
  return ["// Made by `pnpm gen` from docs/api/client-v1.json: do not edit",
    "// by hand. A test fails when this and that file disagree.",
    "export const ROUTE_TABLE = [", ...rows, "] as const;", ""].join("\n");
}

const schemaOf = (c?: Record<string, { schema: never }>) =>
  c?.[JSON_TYPE]?.schema;

export function typesSource(doc: OpenApi): string {
  const rows = rowsOf(doc);
  const block = (name: string, pick: (r: (typeof rows)[number]) =>
    string | null) => {
    const lines = rows.flatMap((r) => {
      const t = pick(r);
      return t === null ? [] : [`  ${JSON.stringify(r.id)}: ${t};`];
    });
    return [`export interface ${name} {`, ...lines, "}"].join("\n");
  };
  const out = (r: (typeof rows)[number]) => {
    const s = schemaOf(r.op.responses["200"]?.content);
    return s ? ts(s, "  ", "out") : null;
  };
  const inn = (r: (typeof rows)[number]) => {
    const s = schemaOf(r.op.requestBody?.content);
    return s ? ts(s, "  ", "in") : null;
  };
  return ["// Made by `pnpm gen` from docs/api/client-v1.json: do not edit",
    "// by hand. A test fails when this and that file disagree.",
    block("Responses", out), "", block("Bodies", inn), ""].join("\n");
}
