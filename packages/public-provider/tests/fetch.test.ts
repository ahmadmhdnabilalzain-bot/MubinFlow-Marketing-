// The real seam against a local server: a redirect is a refusal and a
// long answer is cut at the cap.
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { fetchHttp } from "../src";

const srv = createServer((q, s) => {
  if (q.url === "/go") { s.writeHead(302, { location: "/big" }); s.end(); }
  else s.end("x".repeat(1000));
});
let base = "";
beforeAll(async () => {
  await new Promise<void>((r) => srv.listen(0, "127.0.0.1", r));
  base = `http://127.0.0.1:${(srv.address() as AddressInfo).port}`;
});
afterAll(() => { srv.close(); });

describe("fetchHttp", () => {
  it("refuses a redirect", async () => {
    await expect(fetchHttp({ method: "GET", url: `${base}/go`,
      headers: {} })).rejects.toThrow();
  });
  it("cuts an answer over the cap and flags it", async () => {
    const r = await fetchHttp({ method: "GET", url: `${base}/big`,
      headers: {}, maxBytes: 100 });
    expect(r.truncated).toBe(true);
    expect(r.body.length).toBe(0);
  });
  it("reads an answer under the cap whole", async () => {
    const r = await fetchHttp({ method: "GET", url: `${base}/big`,
      headers: {}, maxBytes: 5000 });
    expect(r.body.length).toBe(1000);
    expect(r.truncated).toBeUndefined();
  });
});
