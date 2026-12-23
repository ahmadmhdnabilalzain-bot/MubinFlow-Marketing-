import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { gzipSync } from "node:zlib";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { pinnedFetch } from "../src/pinned";
import { safeFetch } from "../src/safe";

let server: Server;
let port = 0;
let asked = 0;

beforeAll(async () => {
  server = createServer((req, res) => {
    asked++;
    if (req.url === "/zip") {
      res.writeHead(200, { "content-encoding": "gzip" });
      return res.end(gzipSync("a".repeat(5000)));
    }
    res.end("hello");
  });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  port = (server.address() as AddressInfo).port;
});
afterAll(() => { server.close(); });

const to = (ip: string, isPrivate?: (ip: string) => boolean) =>
  pinnedFetch({ resolve: async () => [{ address: ip, family: 4 }],
    ...(isPrivate ? { isPrivate } : {}) });

describe("a connection to a judged address", () => {
  it("is not opened when the name answers a private address", async () => {
    const before = asked;
    for (const ip of ["127.0.0.1", "10.0.0.5", "169.254.169.254"]) {
      await expect(to(ip)(`http://shop.test:${port}/`), ip)
        .rejects.toThrow(/private/);
    }
    expect(asked).toBe(before);
  });

  it("goes to the very address that was judged", async () => {
    const res = await to("127.0.0.1", () => false)(
      `http://no-such-name.invalid:${port}/`);
    expect(await res.text()).toBe("hello");
  });

  it("counts an unpacked body against the cap", async () => {
    const f = await safeFetch(`http://shop.test:${port}/zip`, {
      allowLocal: true, gapMs: 0, maxBytes: 100,
      send: to("127.0.0.1", () => false) });
    expect(f.capped).toBe(true);
  });
});
