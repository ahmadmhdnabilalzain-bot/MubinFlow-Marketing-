import { describe, expect, it } from "vitest";
import { godaddyDns, withDns } from "../src";
import { cap, CLIENT, KEY, on, opts, reply, scripted } from "./kit";

const ZONE = "demobakery.example";
const ROWS = [
  { type: "A", name: "@", data: "192.0.2.10", ttl: 600 },
  { type: "A", name: "@", data: "192.0.2.11", ttl: 600 },
  { type: "CNAME", name: "www", data: "demobakery.example", ttl: 3600 },
  { type: "MX", name: "@", data: "mx.mail.example", ttl: 3600,
    priority: 10 },
];
const URL_ = "https://api.godaddy.com/v1/domains/demobakery.example/records";

describe("GoDaddy DNS, against a scripted API", () => {
  it("lists with full names and the sso-key header", async () => {
    const { http, seen } = scripted(on("GET", "/records", reply(200, ROWS)));
    const rows = await godaddyDns(http, "k:s").list(ZONE);
    expect(rows.map((r) => `${r.type} ${r.name}`)).toEqual([
      `A ${ZONE}`, `A ${ZONE}`, `CNAME www.${ZONE}`, `MX ${ZONE}`]);
    expect(rows[3]?.priority).toBe(10);
    expect(seen[0]?.headers["authorization"]).toBe("sso-key k:s");
    expect(seen[0]?.url).not.toContain("k:s");
  });
  it("creates with a PATCH of one record, ttl at least 600", async () => {
    const { http, seen } = scripted(on("PATCH", "/records", reply(200)));
    const r = await godaddyDns(http, "k:s").create(ZONE, { type: "A",
      name: `shop.${ZONE}`, content: "198.51.100.7", ttl: 1 });
    const sent = JSON.parse(String(seen[0]?.body));
    expect(sent).toEqual([{ type: "A", name: "shop",
      data: "198.51.100.7", ttl: 600 }]);
    expect(r.id).toBeTruthy();
  });
  it("updates one record and keeps its sibling of the same name", async () => {
    const puts: unknown[] = [];
    const { http } = scripted(
      on("GET", "/records/A/@", reply(200, ROWS.slice(0, 2))),
      on("PUT", "/records/A/@", (r) => { puts.push(JSON.parse(
        String(r.body))); return reply(200); }));
    const dns = godaddyDns(http, "k:s");
    const id = JSON.stringify(["A", "@", "192.0.2.10"]);
    await dns.update(ZONE, id, { type: "A", name: ZONE,
      content: "198.51.100.7", ttl: 600 });
    expect(puts[0]).toEqual([
      { type: "A", name: "@", data: "198.51.100.7", ttl: 600 },
      { type: "A", name: "@", data: "192.0.2.11", ttl: 600 }]);
  });
  it("removing the last record of a name deletes the name", async () => {
    const calls: string[] = [];
    const { http } = scripted(
      on("GET", "/records/CNAME/www", reply(200, [ROWS[2]])),
      on("DELETE", "/records/CNAME/www", (r) => {
        calls.push(r.method); return reply(204); }));
    await godaddyDns(http, "k:s").remove(ZONE,
      JSON.stringify(["CNAME", "www", "demobakery.example"]));
    expect(calls).toEqual(["DELETE"]);
  });
  it("refuses an id that is not its own, changing nothing", async () => {
    const { http, seen } = scripted();
    await expect(godaddyDns(http, "k:s").remove(ZONE, "a1"))
      .rejects.toMatchObject({ code: "not-found" });
    expect(seen).toEqual([]);
  });
});

describe("DNS access through the sealed secret", () => {
  it("opens the secret for one call and answers", async () => {
    const { http } = scripted(on("GET", "/records", reply(200, ROWS)));
    const o = opts(http);
    const a = await withDns(o, { client: CLIENT,
      ref: "secret:site-host:abcd1234", provider: "godaddy" },
    async (p) => ({ n: (await p.list(ZONE)).length }));
    expect(a).toMatchObject({ ok: true, n: 4 });
  });
  it("a failure is a refusal that never shows the secret", async () => {
    const { http } = scripted(on("GET", "/records",
      reply(403, `bad ${KEY}`)));
    const a = await withDns({ ...opts(http), adapter: cap }, { client:
      CLIENT, ref: "secret:site-host:abcd1234", provider: "godaddy" },
    async (p) => ({ n: (await p.list(ZONE)).length }));
    expect(a.ok).toBe(false);
    expect(JSON.stringify(a)).not.toContain(KEY);
  });
  it("a missing secret asks the client again", async () => {
    const { http } = scripted();
    const a = await withDns(opts(http), { client: "someone-else",
      ref: "secret:site-host:abcd1234", provider: "cloudflare" },
    async () => ({}));
    expect(a).toMatchObject({ ok: false, code: "not-connected",
      next: "client" });
  });
});
