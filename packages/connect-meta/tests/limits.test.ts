// The platform's limits are read from its answers and respected.
import { describe, expect, it } from "vitest";
import { CLIENT, healthy, json, link, on, rig } from "./kit";

const span = { platform: "instagram" as const, from: "2026-12-01",
  to: "2026-12-01" };
const buc = (mins: number) => ({ "x-business-use-case-usage":
  JSON.stringify({ "17841": [{ type: "instagram", call_count: 100,
    total_time: 20, total_cputime: 20,
    estimated_time_to_regain_access: mins }] }) });

describe("limits", () => {
  it("a throttled answer says when to come back, and is not retried",
    async () => {
      let calls = 0;
      const r = rig([...healthy(), on("2001/insights", () => {
        calls += 1;
        return json(400, { error: { code: 4, message:
          "(#4) Application request limit reached" } }, buc(19));
      })]);
      await link(r);
      const a: any = await r.connector.readResults(CLIENT, span);
      expect(a).toMatchObject({ ok: false, code: "rate-limited" });
      expect(a.message).toContain("Application request limit reached");
      expect(a.message).toContain("2026-12-06T09:19:00.000Z");
      expect(calls).toBe(1);
      const b: any = await r.connector.readResults(CLIENT, span);
      expect(b).toMatchObject({ ok: false, code: "rate-limited" });
      expect(b.message).toContain("2026-12-06T09:19:00.000Z");
      expect(calls).toBe(1);
    });
  it("calls resume once the time has come", async () => {
    let throttled = true;
    const r = rig([...healthy(), on("2001/insights", () => throttled
      ? json(400, { error: { code: 17, message: "(#17) limit" } },
        buc(5)) : json(200, { data: [] })), on("2001/media",
      () => json(200, { data: [] }))]);
    await link(r);
    expect((await r.connector.readResults(CLIENT, span)).ok).toBe(false);
    r.host.test.clock.advance(5 * 60_000);
    throttled = false;
    expect((await r.connector.readResults(CLIENT, span)).ok).toBe(true);
  });
  it("without a time in the answer, waits the rolling hour", async () => {
    const r = rig([...healthy(), on("2001/insights", () =>
      json(429, { error: { code: 613, message: "custom limit" } }))]);
    await link(r);
    const a: any = await r.connector.readResults(CLIENT, span);
    expect(a.message).toContain("2026-12-06T10:00:00.000Z");
  });
  it("code 4 holds every call of the application", async () => {
    const r = rig([...healthy(), on("2001/insights", () =>
      json(400, { error: { code: 4, message: "limit" } }, buc(10)))]);
    await link(r);
    await r.connector.readResults(CLIENT, span);
    const before = r.seen.length;
    const f: any = await r.connector.accountState(CLIENT, "instagram");
    expect(f).toMatchObject({ ok: false, code: "rate-limited" });
    expect(r.seen.length).toBe(before);
  });
  it("a platform-only limit holds one client and platform", async () => {
    const r = rig([...healthy(), on("2001/insights", () =>
      json(400, { error: { code: 613, message: "limit" } }, buc(10)))]);
    await link(r);
    await r.connector.readResults(CLIENT, span);
    const f: any = await r.connector.link(r.host.capabilities.link,
      CLIENT, { platform: "facebook", wayIn: "operator-app",
        credential: r.token, accountLabelData: "Bakery", consents: [] });
    expect(f.ok).toBe(true);
  });
  it("a clock that fails is a refusal, not a time in 1970", async () => {
    const r = rig([...healthy(), on("2001/insights", () =>
      json(400, { error: { code: 4, message: "limit" } }))]);
    await link(r);
    const ok = r.host.ports.clock.now;
    (r.host.ports.clock as any).now = async () => ({ ok: false,
      code: "unavailable", message: "down" });
    const a: any = await r.connector.readResults(CLIENT, span);
    expect(a).toMatchObject({ ok: false, code: "platform-error" });
    expect(a.message).toContain("clock");
    (r.host.ports.clock as any).now = ok;
  });
  it("usage above 80 percent spaces the next calls out", async () => {
    const waits: number[] = [];
    const host = rig([...healthy(), on("2001/insights", () => json(200,
      { data: [] }, { "x-app-usage": JSON.stringify({ call_count: 85 }) })),
    on("2001/media", () => json(200, { data: [] }))]);
    // A second connector over the same host, with a recording sleep.
    const { createMetaConnector } = await import("../src");
    const m = createMetaConnector({ store: host.host.ports.store,
      secrets: host.host.ports.secrets, adapter:
      host.host.capabilities.adapter, clock: host.host.ports.clock,
      http: async (q) => (await import("./kit")).scripted(...healthy(),
        on("2001/insights", () => json(200, { data: [] },
          { "x-app-usage": JSON.stringify({ call_count: 85 }) })),
        on("2001/media", () => json(200, { data: [] }))).http(q),
      sleep: async (ms) => { waits.push(ms); } });
    await m.connector.link(host.host.capabilities.link, CLIENT,
      { platform: "instagram", wayIn: "operator-app",
        credential: host.token, accountLabelData: "Bakery",
        consents: [] });
    await m.connector.readResults(CLIENT, span);
    expect(waits.length).toBeGreaterThan(0);
    expect(waits.every((w) => w === 2000)).toBe(true);
  });
  it("a network failure or a timeout is a refusal with no token",
    async () => {
      const r = rig([...healthy(), on("2001/insights", () => {
        throw new Error("socket closed");
      })]);
      await link(r);
      const a: any = await r.connector.readResults(CLIENT, span);
      expect(a).toMatchObject({ ok: false, code: "platform-error" });
      expect(a.message).not.toContain(r.token);
    });
  it("a token that leaks into Meta's words is scrubbed", async () => {
    let tok = "";
    const r = rig([...healthy(), on("2001/insights", (_u, req) => {
      tok = req.headers.authorization!.slice(7);
      return json(400, { error: { code: 190,
        message: `bad token ${tok}` } });
    })]);
    await link(r);
    const a: any = await r.connector.readResults(CLIENT, span);
    expect(a).toMatchObject({ ok: false, code: "token-lapsed" });
    expect(a.message).toContain("bad token [token]");
    expect(a.message).not.toContain(tok);
  });
});
