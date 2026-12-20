// The OpenAPI 3.1 file, made from the route table and its schemas.
import { z } from "zod";
import { ApiError } from "./schemas";
import { ROUTES, type Route } from "./routes";

const json = (s: z.ZodType) => ({ "application/json": { schema:
  z.toJSONSchema(s, { target: "draft-2020-12", io: "output" }) } });

const WORDS: Record<number, string> = { 200: "Done", 400: "Bad request",
  401: "Not signed in", 403: "Not allowed", 404: "Not found",
  409: "Refused by the service", 429: "Too many tries" };

/** Every 429 says when to try again, in whole seconds. */
export const RETRY_AFTER_SECONDS = 600;
const RETRY = { "Retry-After": { required: true,
  description: "Seconds to wait before trying again",
  schema: { type: "integer", minimum: 1 } } };

function operation(r: Route) {
  const params = [...(r.path.match(/\{(\w+)\}/g) ?? []).map((m) => ({
    name: m.slice(1, -1), in: "path", required: true,
    schema: { type: "string" } })),
  ...(r.query ?? []).map((q) => ({ name: q, in: "query",
    schema: { type: "string" } }))];
  return { operationId: r.id, summary: r.summary,
    ...(r.auth === "seat" ? { security: [{ bearer: [] }, { cookie: [] }] }
      : { security: [] }),
    ...(params.length ? { parameters: params } : {}),
    ...(r.body ? { requestBody: { required: true,
      content: json(r.body) } } : {}),
    responses: Object.fromEntries(r.statuses.map((c) => [String(c),
      { description: WORDS[c] ?? String(c),
        ...(c === 429 ? { headers: RETRY } : {}),
        content: json(c === 200 ? r.response : ApiError) }])) };
}

export function openapi() {
  const paths: Record<string, Record<string, unknown>> = {};
  for (const r of ROUTES) {
    (paths[r.path] ??= {})[r.method.toLowerCase()] = operation(r);
  }
  return { openapi: "3.1.0",
    info: { title: "MubinFlow Marketing client API", version: "1.0.0",
      description: "One API for every client screen."
        },
    servers: [{ url: "/marketing/api/v1" }], paths,
    components: { securitySchemes: {
      bearer: { type: "http", scheme: "bearer" },
      cookie: { type: "apiKey", in: "cookie", name: "mf_session" } } } };
}
