import { request } from "node:http";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
// @ts-expect-error plain module without types
import { serve } from "../relay/node-server.mjs";
// @ts-expect-error plain module without types
import { createRelay } from "../relay/presence-relay.mjs";

let s: { port: number; close: () => Promise<void> };
beforeAll(async () => {
  const dir = mkdtempSync(join(tmpdir(), "relay-"));
  for (const d of ["site", "site-other"]) mkdirSync(join(dir, d));
  writeFileSync(join(dir, "site", "index.html"), "home");
  writeFileSync(join(dir, "site-other", "note.txt"), "not served");
  s = await serve({ port: 0, site: join(dir, "site") });
});
afterAll(async () => { await s.close(); });

const ask = (path: string, o: { method?: string; host?: string } = {}) =>
  new Promise<{ status: number; body: string }>((ok, bad) => {
    const r = request({ host: "127.0.0.1", port: s.port, path,
      method: o.method ?? "GET",
      headers: o.host ? { host: o.host } : {} }, (res) => {
      let body = "";
      res.on("data", (d) => { body += d; });
      res.on("end", () => ok({ status: res.statusCode!, body }));
    });
    r.setTimeout(3000, () => r.destroy(new Error("no answer")));
    r.on("error", bad);
    r.end();
  });

describe("the site server", () => {
  it("serves only from inside the site folder", async () => {
    const r = await ask("/../site-other/note.txt");
    expect(r.status).toBe(404);
  });
  it("answers 400 to a request it cannot read and stays up", async () => {
    expect((await ask("/%E0%A4%A")).status).toBe(400);
    expect((await ask("/mf-presence", { host: "a b" })).status).toBe(400);
    expect((await ask("/mf-presence?room=/", { method: "TRACE" })).status)
      .toBe(400);
    expect((await ask("/")).body).toBe("home");
  });
});

describe("the relay", () => {
  const url = "http://x/mf-presence?room=/a";
  it("stops reading a message once it is too long", async () => {
    let pulled = 0;
    const body = new ReadableStream({ pull(c) {
      if (++pulled > 1000) return c.close();
      c.enqueue(new TextEncoder().encode("x".repeat(100)));
    } });
    const relay = createRelay();
    const r = await relay.handle(new Request(url,
      { method: "POST", body, duplex: "half" } as RequestInit));
    expect(r.status).toBe(400);
    expect(pulled).toBeLessThan(10);
    relay.close();
  });
  it("keeps a listener who came back under the same id", async () => {
    const relay = createRelay();
    const listen = () => relay.handle(
      new Request(`${url}&id=aaaaaaaa`));
    const first = await listen();
    await listen();
    await first.body!.cancel();
    expect(relay.stats().listeners).toBe(1);
    relay.close();
  });
});
