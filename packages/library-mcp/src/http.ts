// The HTTP face: the MCP endpoint at /mcp (streamable HTTP, stateless)
// and every public file an agent reads around it. When a token is set
// only /mcp asks for it; the discovery files stay open.
import { createServer, type IncomingMessage, type Server,
  type ServerResponse } from "node:http";
import { timingSafeEqual } from "node:crypto";
import { StreamableHTTPServerTransport }
  from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { marketingBuildCatalogue, type MarketingCatalogue }
  from "./catalogue";
import { MARKETING_CLIENTS, marketingClientSetup, type MarketingClient }
  from "./clients";
import { marketingApiCatalog, marketingAuthMetadata, marketingLlmsCatalog,
  marketingHubMarkdown, marketingLlmsFull, marketingLlmsTxt,
  marketingMcpManifest,
  marketingRobots, marketingSetupMarkdown, marketingSitemap,
  type MarketingSite } from "./discovery";
import { marketingOpenSource } from "./open-source";
import { marketingRegistryFind, marketingRegistryIndex,
  marketingRegistryPage } from "./registry";
import { marketingCreateServer } from "./server";

export type MarketingHttpOptions = { catalogue?: MarketingCatalogue;
  baseUrl: string; token?: string };
type Page = { type: string; body: string; status?: number };
const JSON_T = "application/json";
const TEXT = "text/plain; charset=utf-8";
const json = (o: unknown, type = JSON_T, status = 200): Page =>
  ({ type, body: JSON.stringify(o, null, 2), status });
const text = (body: string, type = TEXT): Page => ({ type, body });

/** Every public path to its page; null when the path is not one. */
export function marketingPage(path: string, cat: MarketingCatalogue,
  s: MarketingSite): Page | null {
  const files: Record<string, () => Page> = {
    "/.well-known/mcp.json": () => json(marketingMcpManifest(s)),
    "/.well-known/api-catalog": () => json(marketingApiCatalog(s),
      "application/linkset+json"),
    "/.well-known/oauth-protected-resource": () => json(
      marketingAuthMetadata(s)),
    "/.well-known/oauth-authorization-server": () => json({ error:
      "not_an_oauth_server", error_description: "This server has no "
      + "browser sign-in. See /.well-known/oauth-protected-resource: "
      + (s.auth === "bearer" ? "send a bearer token." : "none needed.") },
    JSON_T, 404),
    "/llms.txt": () => text(marketingLlmsTxt(s, cat)),
    "/llms-full.txt": () => text(marketingLlmsFull(s, cat)),
    "/llms-catalog.txt": () => text(marketingLlmsCatalog(s, cat)),
    "/robots.txt": () => text(marketingRobots(s)),
    "/sitemap.xml": () => text(marketingSitemap(s, cat),
      "application/xml"),
    "/r/registry.json": () => json(marketingRegistryIndex(cat,
      s.baseUrl)),
    "/r": () => text(marketingRegistryPage(cat, s.baseUrl),
      "text/markdown; charset=utf-8"),
    "/open-source": () => text(marketingOpenSource(s),
      "text/markdown; charset=utf-8"),
    "/": () => text(marketingLlmsTxt(s, cat)) };
  const f = files[path];
  if (f) return f();
  const guide = /^\/mcp\/([a-z-]+)$/.exec(path)?.[1] as MarketingClient;
  if (guide && MARKETING_CLIENTS.includes(guide)) return text(
    marketingSetupMarkdown(marketingClientSetup(guide, { url:
      `${s.baseUrl}/mcp`, token: s.auth === "bearer" })),
    "text/markdown; charset=utf-8");
  const item = /^\/r\/([a-z0-9-]+)\.json$/.exec(path)?.[1];
  const found = item ? marketingRegistryFind(cat, item) : null;
  return found ? json(found) : null;
}

function send(res: ServerResponse, p: Page) {
  res.writeHead(p.status ?? 200, { "content-type": p.type,
    "cache-control": "no-store" });
  res.end(p.body);
}

const fail = (code: number, error: string): Page => json({ error },
  JSON_T, code);

function allowed(req: IncomingMessage, token: string | undefined) {
  if (!token) return true;
  const got = Buffer.from((req.headers.authorization ?? "")
    .replace(/^Bearer /, ""));
  const want = Buffer.from(token);
  return got.length === want.length && timingSafeEqual(got, want);
}

/** The most one request may hold: far above any tool's input. */
export const MARKETING_MAX_BODY = 4 * 1024 * 1024;

class TooLarge extends Error {}

async function readBody(req: IncomingMessage): Promise<unknown> {
  if (Number(req.headers["content-length"] ?? 0) > MARKETING_MAX_BODY) {
    throw new TooLarge();
  }
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const c of req) {
    size += (c as Buffer).length;
    if (size > MARKETING_MAX_BODY) throw new TooLarge();
    chunks.push(c as Buffer);
  }
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : undefined;
}

/** Says the body is too large and closes, the rest of it unread. */
function tooLarge(res: ServerResponse) {
  res.setHeader("connection", "close");
  send(res, fail(413, `a request holds at most ${MARKETING_MAX_BODY} bytes`));
  res.on("finish", () => res.req.destroy());
}

async function mcp(req: IncomingMessage, res: ServerResponse,
  cat: MarketingCatalogue) {
  const body = await readBody(req);
  const server = marketingCreateServer(cat);
  // No options: no session id, so each request stands alone.
  const transport = new StreamableHTTPServerTransport();
  res.on("close", () => { void transport.close(); void server.close(); });
  await server.connect(transport);
  await transport.handleRequest(req, res, body);
}

/** A browser or crawler reading /mcp, not a client opening a stream. */
const isPage = (req: IncomingMessage) => req.method === "GET"
  && !(req.headers.accept ?? "").includes("text/event-stream");

/** The request handler; errors become a 500 with a message, logged. */
export function marketingHttpHandler(o: MarketingHttpOptions) {
  const cat = o.catalogue ?? marketingBuildCatalogue();
  const site: MarketingSite = { baseUrl: o.baseUrl.replace(/\/$/, ""),
    auth: o.token ? "bearer" : "none" };
  return async (req: IncomingMessage, res: ServerResponse) => {
    const path = new URL(req.url ?? "/", site.baseUrl).pathname;
    try {
      if (path === "/mcp" && isPage(req)) return send(res, text(
        marketingHubMarkdown(site, cat), "text/markdown; charset=utf-8"));
      if (path === "/mcp") {
        if (allowed(req, o.token)) return await mcp(req, res, cat);
        res.setHeader("www-authenticate", `Bearer resource_metadata="${
          site.baseUrl}/.well-known/oauth-protected-resource"`);
        return send(res, fail(401, "a bearer token is needed"));
      }
      if (req.method !== "GET" && req.method !== "HEAD") return send(res,
        fail(405, "only GET reads the public files; POST /mcp"));
      send(res, marketingPage(path, cat, site) ?? fail(404, `no ${path}`));
    } catch (e) {
      if (e instanceof TooLarge) return tooLarge(res);
      console.error(`marketing-library http ${path}:`, e);
      if (!res.headersSent) send(res, fail(500, e instanceof Error
        ? e.message : String(e)));
    }
  };
}

/** Listen on a port (0 picks a free one); resolves when listening. */
export function marketingListen(o: MarketingHttpOptions, port: number,
  host = "127.0.0.1"): Promise<Server> {
  const server = createServer(marketingHttpHandler(o));
  return new Promise((ok, no) => {
    server.once("error", no);
    server.listen(port, host, () => ok(server));
  });
}
