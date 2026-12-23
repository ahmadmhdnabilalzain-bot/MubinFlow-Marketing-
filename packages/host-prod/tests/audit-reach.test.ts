// The reading of a client's site goes to public addresses only.
import http from "node:http";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { siteGet } from "../src/search-doors";

let server: http.Server, base: string, hits = 0;
beforeAll(async () => {
  server = http.createServer((_q, res) => { hits += 1; res.end("ok"); });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  base = `http://127.0.0.1:${(server.address() as { port: number }).port}/`;
});
afterAll(() => { server.close(); });

describe("reading a page of a client's site", () => {
  it("does not ask an address of this machine or a private one",
    async () => {
      for (const u of [base, "http://metadata.google.internal/x",
        "http://10.0.0.1/x"]) {
        await expect(siteGet(u)).rejects.toThrow(/refused/);
      }
      expect(hits).toBe(0);
    });
  it("reads it where a test says so", async () => {
    expect(await siteGet(base, { allowLocal: true, gapMs: 0 }))
      .toEqual({ status: 200, text: "ok" });
  });
});
