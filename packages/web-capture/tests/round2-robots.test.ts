import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { chromium, type Browser } from "playwright-core";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { capture } from "../src/capture";
import { glance } from "../src/glance";

let server: Server;
let base = "";
beforeAll(async () => {
  server = createServer((req, res) => {
    const port = (server.address() as AddressInfo).port;
    if (req.url === "/robots.txt" && req.headers.host?.startsWith("127.")) {
      res.writeHead(301, { location: `http://localhost:${port}/robots.txt` });
      return res.end();
    }
    if (req.url === "/robots.txt") {
      res.writeHead(200, { "content-type": "text/plain" });
      return res.end("User-agent: *\nDisallow: /");
    }
    res.writeHead(200, { "content-type": "text/html" });
    res.end("<p>hello</p>");
  });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/`;
});
afterAll(() => { server.closeAllConnections(); server.close(); });

describe("a robots.txt the browser cannot take", () => {
  it("is still obeyed when a plain fetch can read it", async () => {
    const r = await capture(base, { allowLocal: true, phoneOnly: true });
    expect(r.ok).toBe(false);
    expect(r.ok ? "" : r.why).toMatch(/robots/);
  }, 90_000);
});

describe("a glance that takes too long", () => {
  it("closes its browser", async () => {
    const opened: Browser[] = [];
    const launch = chromium.launch.bind(chromium);
    const spy = vi.spyOn(chromium, "launch").mockImplementation(
      async (o) => { const b = await launch(o); opened.push(b); return b; });
    const r = await glance(base, { allowLocal: true, seconds: 3,
      gate: { wait: () => new Promise<void>(() => undefined) } });
    expect(r.ok).toBe(false);
    await vi.waitFor(() => {
      expect(opened).toHaveLength(1);
      expect(opened[0]!.isConnected()).toBe(false);
    }, { timeout: 8000 });
    spy.mockRestore();
  }, 90_000);
});
