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
      const r = rig([...healthy(), on("ig1/insights", () => {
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
    const r = rig([...healthy(), on("ig1/insights", () => throttled
      ? json(400, { error: { code: 17, message: "(#17) limit" } },
        buc(5)) : json(200, { data: [] })), on("ig1/media",
      () => json(200, { data: [] }))]);
    await link(r);
    expect((await r.connector.readResults(CLIENT, span)).ok).toBe(false);
    r.host.test.clock.advance(5 * 60_000);
    throttled = false;
    expect((await r.connector.readResults(CLIENT, span)).ok).toBe(true);
  });
  it("without a time in the answer, waits the rolling hour", async () => {
    const r = rig([...healthy(), on("ig1/insights", () =>
      json(429, { error: { code: 613, message: "custom limit" } }))]);
    await link(r);
    const a: any = await r.connector.readResults(CLIENT, span);
    expect(a.message).toContain("2026-12-06T10:00:00.000Z");
  });
  it("the block is for one client and platform only", async () => {
    const r = rig([...healthy(), on("ig1/insights", () =>
      json(400, { error: { code: 4, message: "limit" } }, buc(10)))]);
    await link(r);
    await r.connector.readResults(CLIENT, span);
    const f: any = await r.connector.link(r.host.capabilities.link,
      CLIENT, { platform: "facebook", wayIn: "operator-app",
        credential: r.token, accountLabelData: "Bakery", consents: [] });
    expect(f.ok).toBe(true);
  });
  it("a network failure or a timeout is a refusal with no token",
    async () => {
      const r = rig([...healthy(), on("ig1/insights", () => {
        throw new Error("socket closed");
      })]);
      await link(r);
      const a: any = await r.connector.readResults(CLIENT, span);
      expect(a).toMatchObject({ ok: false, code: "platform-error" });
      expect(a.message).not.toContain(r.token);
    });
  it("a token that leaks into Meta's words is scrubbed", async () => {
    let tok = "";
    const r = rig([...healthy(), on("ig1/insights", (_u, req) => {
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
