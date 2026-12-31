// The large request limit is for uploads only: forms get a small one,
// and a streamed upload never passes through the proxy, which keeps
// only the first part of a long body.
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { unstable_doesMiddlewareMatch as runs }
  from "next/experimental/testing/server";
import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";
import { CLIENT_WORDS_MAX } from "@payroll/marketing-client-api/limits";
import config from "../next.config";
import { config as proxyConfig, proxy } from "../src/proxy";

const MB = 1024 * 1024;
const send = (path: string, headers: Record<string, string>,
  method = "POST") => proxy(new NextRequest(`http://x${path}`,
  { method, headers })).status;
const big = { "content-length": String(2 * MB) };

describe("the request limit", () => {
  it("is small for a form and for the API", () => {
    for (const p of ["/support", "/client/orders", "/api/v1/auth/code",
      "/client/upload", "/client/job/j1", "/client/setup-other"]) {
      expect(send(p, big), p).toBe(413);
    }
    expect(send("/support", { "content-length": "900" })).toBe(200);
    expect(send("/support", {}, "GET")).toBe(200);
  });
  it("is large on the chat, whose talk window sends files", () => {
    expect(send("/client/chat", big)).toBe(200);
    expect(send("/client/chat", { "content-length": String(101 * MB) }))
      .toBe(413);
  });
  it("lets the largest honest form and call-back through", async () => {
    const f = new FormData();
    f.set("request", "ع".repeat(CLIENT_WORDS_MAX));
    f.set("job", "C-0001-J001");
    const size = (await new Response(f).arrayBuffer()).byteLength;
    for (const [p, n] of [["/client/job/j1", size], ["/client/chat", size],
      ["/api/pay/callback", 256 * 1024], ["/api/v1/orders", 64 * 1024]] as
      const) {
      expect(send(p, { "content-length": String(n) }), p).toBe(200);
    }
  });
  it("refuses a body of unstated length on a form", () => {
    expect(send("/support", { "transfer-encoding": "chunked" })).toBe(411);
  });
  it("is large for the pages that send files", () => {
    for (const p of ["/client/setup", "/client/chat"]) {
      expect(send(p, big), p).toBe(200);
      expect(send(p, { "content-length": String(101 * MB) }), p).toBe(413);
    }
    expect(config.experimental?.proxyClientMaxBodySize).toBe("100mb");
  });
  it("keeps streamed uploads out of the proxy", () => {
    const hits = (url: string) =>
      runs({ config: proxyConfig, nextConfig: {}, url });
    expect(hits("/client/upload/0123456789abcdef01234567")).toBe(false);
    expect(hits("/client/model/job-1")).toBe(false);
    for (const p of ["/client/upload", "/client/upload/finish",
      "/client/job/j1", "/support"]) expect(hits(p), p).toBe(true);
  });
  it("states the matcher as one literal, as Next needs", () => {
    const source = readFileSync(join(__dirname, "../src/proxy.ts"), "utf8");
    expect(source).toMatch(/source:\s*"[^"]*",\n\s*missing:/);
  });
  it("still closes those addresses for maintenance", async () => {
    vi.stubEnv("MARKETING_MAINTENANCE", "1");
    const sink = await import("../src/app/client/upload/[token]/route");
    const model = await import("../src/app/client/model/[job]/route");
    const at = (p: string, method: string) =>
      new NextRequest(`http://x${p}`, { method, body: "x" });
    expect((await sink.PUT(at("/client/upload/ab", "PUT"),
      { params: Promise.resolve({ token: "ab" }) })).status).toBe(503);
    expect((await model.POST(at("/client/model/j", "POST"),
      { params: Promise.resolve({ job: "j" }) })).status).toBe(503);
    vi.unstubAllEnvs();
  });
});
