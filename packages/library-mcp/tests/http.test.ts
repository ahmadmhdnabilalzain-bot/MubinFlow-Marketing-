import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport }
  from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { marketingBuildCatalogue, marketingListen, MARKETING_CLIENTS,
  MARKETING_TOOL_NAMES } from "../src";

const catalogue = marketingBuildCatalogue();
let open: Server, locked: Server, O: string, L: string;
const TOKEN = "a-long-enough-test-token";
const url = (s: Server) => `http://127.0.0.1:${
  (s.address() as AddressInfo).port}`;

beforeAll(async () => {
  open = await marketingListen({ catalogue, baseUrl: "http://x" }, 0);
  O = url(open);
  locked = await marketingListen({ catalogue, baseUrl: "http://y",
    token: TOKEN }, 0);
  L = url(locked);
});
afterAll(() => { open.close(); locked.close(); });

const get = (base: string, p: string, h: Record<string, string> = {}) =>
  fetch(base + p, { headers: h });

describe("HTTP face", () => {
  it("serves the MCP endpoint to a real client", async () => {
    const c = new Client({ name: "t", version: "0" });
    await c.connect(new StreamableHTTPClientTransport(new URL(
      `${O}/mcp`)));
    const names = (await c.listTools()).tools.map((t) => t.name).sort();
    expect(names).toEqual([...MARKETING_TOOL_NAMES].sort());
    const r = await c.callTool({ name: "marketing_library_status",
      arguments: {} }) as { content: { text: string }[] };
    expect(JSON.parse(r.content[0]!.text).ok).toBe(true);
    await c.close();
  });
  it("serves every public file with the right type", async () => {
    const paths: [string, RegExp][] = [
      ["/.well-known/mcp.json", /json/], ["/llms.txt", /text\/plain/],
      ["/.well-known/api-catalog", /linkset\+json/],
      ["/.well-known/oauth-protected-resource", /json/],
      ["/llms-full.txt", /text/], ["/llms-catalog.txt", /text/],
      ["/robots.txt", /text/], ["/sitemap.xml", /xml/],
      ["/r/registry.json", /json/], ["/r/effect-orb.json", /json/],
      ["/open-source", /markdown/],
      ...MARKETING_CLIENTS.map((c): [string, RegExp] =>
        [`/mcp/${c}`, /markdown/])];
    for (const [p, type] of paths) {
      const r = await get(O, p);
      expect(r.status, p).toBe(200);
      expect(r.headers.get("content-type"), p).toMatch(type);
      expect((await r.text()).length, p).toBeGreaterThan(20);
    }
  });
  it("shows a page at /mcp to a browser, not to a client", async () => {
    const r = await get(O, "/mcp");
    expect(r.status).toBe(200);
    const t = await r.text();
    expect(t).toContain("## Connect in under a minute");
    for (const n of MARKETING_TOOL_NAMES) expect(t).toContain(n);
    const sse = await get(O, "/mcp", { accept: "text/event-stream" });
    expect(sse.headers.get("content-type")).not.toMatch(/markdown/);
  });
  it("says plainly that it is not an OAuth server", async () => {
    const r = await get(O, "/.well-known/oauth-authorization-server");
    expect(r.status).toBe(404);
    expect((await r.json()).error).toBe("not_an_oauth_server");
  });
  it("answers 404 and 405 with a message, never a crash", async () => {
    expect((await get(O, "/nothing")).status).toBe(404);
    expect((await get(O, "/r/effect-nope.json")).status).toBe(404);
    const r = await fetch(`${O}/llms.txt`, { method: "POST" });
    expect(r.status).toBe(405);
  });
  it("asks for the token on /mcp only, and checks it", async () => {
    const init = { method: "POST", body: "{}", headers: {
      "content-type": "application/json",
      accept: "application/json, text/event-stream" } };
    const none = await fetch(`${L}/mcp`, init);
    expect(none.status).toBe(401);
    expect(none.headers.get("www-authenticate")).toContain(
      "oauth-protected-resource");
    const bad = await fetch(`${L}/mcp`, { ...init, headers: {
      ...init.headers, authorization: "Bearer wrong-token-of-same-len" } });
    expect(bad.status).toBe(401);
    expect((await get(L, "/llms.txt")).status).toBe(200);
  });
  it("lets a client in with the right token", async () => {
    const c = new Client({ name: "t", version: "0" });
    await c.connect(new StreamableHTTPClientTransport(new URL(
      `${L}/mcp`), { requestInit: { headers: {
      authorization: `Bearer ${TOKEN}` } } }));
    expect((await c.listTools()).tools.length).toBe(
      MARKETING_TOOL_NAMES.length);
    await c.close();
  });
});
