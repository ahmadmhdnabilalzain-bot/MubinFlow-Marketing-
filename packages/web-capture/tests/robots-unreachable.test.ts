// A robots.txt with no answer closes the site to the capture too
// (RFC 9309); the page itself is never asked for.
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { capture } from "../src/capture";

const asked: string[] = [];
const server = createServer((req, res) => {
  asked.push(req.url ?? "");
  if (req.url === "/robots.txt") return void req.socket.destroy();
  res.writeHead(200, { "content-type": "text/html" });
  res.end("<p>hello</p>");
});
let base = "";
beforeAll(async () => {
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/`;
});
afterAll(() => { server.closeAllConnections(); server.close(); });

describe("a capture whose robots.txt cannot be reached", () => {
  it("reads nothing and says why", async () => {
    const r = await capture(base, { allowLocal: true, phoneOnly: true });
    expect(r.ok ? "" : r.why).toMatch(/robots\.txt could not be read/);
    expect(asked.filter((u) => u !== "/robots.txt")).toEqual([]);
  }, 90_000);
});
