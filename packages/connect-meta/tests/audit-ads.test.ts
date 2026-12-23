// The paid side's money rules, against a scripted Meta.
import { describe, expect, it } from "vitest";
import { ads, aud, CLIENT, ready, spec } from "./adskit";
import { json } from "./kit";

const KEY = (n: number) => `audit-key-${String(n).padStart(8, "0")}`;
const err = (code: number) => json(400, { error: { code,
  message: "too many calls" } });

describe("an audience that is not a targeting audience", () => {
  it.each(["lookalike", "retarget"])("%s is refused, not widened to "
    + "everyone in the country", async (source) => {
    const { r, w, h } = await ready();
    await r.host.ports.store.replace(CLIENT, "audience-spec",
      aud({ source }), 1);
    const a = await r.connector.createCampaign(w, CLIENT,
      { idempotencyKey: KEY(1), spec: spec() });
    expect(a).toMatchObject({ ok: false, code: "operation-not-offered" });
    expect(h.seen.posts).toHaveLength(0);
  });
});

describe("stop everything", () => {
  it("asks for every campaign that can still deliver", async () => {
    const { r, w } = await ready();
    await r.ads.stopAll(w, CLIENT, { idempotencyKey: KEY(2) });
    const q = r.seen.find((c) => c.method === "GET"
      && /act_\d+\/campaigns/.test(c.url))!;
    expect(JSON.parse(new URL(q.url).searchParams
      .get("effective_status")!)).toEqual(["ACTIVE", "IN_PROCESS",
      "WITH_ISSUES"]);
  });
});

describe("Meta's ads throttling codes", () => {
  it.each([80000, 80003, 80004, 80014])("code %i is come back later, "
    + "and the same key may try again", async (code) => {
    let busy = true;
    const h = ads({ hook: (q) => busy && q.method === "POST"
      && /\/campaigns$/.test(q.url) ? err(code) : undefined });
    const { r, w } = await ready(h);
    const i = { idempotencyKey: KEY(3), spec: spec() };
    expect(await r.connector.createCampaign(w, CLIENT, i))
      .toMatchObject({ ok: false, code: "rate-limited" });
    busy = false;
    r.host.test.clock.advance(2 * 3_600_000);
    expect(await r.connector.createCampaign(w, CLIENT, i))
      .toMatchObject({ ok: true });
  });
});

describe("a create whose answer cannot be read", () => {
  it("is an unknown outcome and is not sent again", async () => {
    let garbled = true, sent = 0;
    const h = ads({ hook: (q) => {
      if (q.method !== "POST" || !/\/campaigns$/.test(q.url)) return;
      sent += 1;
      return garbled ? { status: 200, headers: {},
        body: new TextEncoder().encode("<html>") } : undefined;
    } });
    const { r, w } = await ready(h);
    const i = { idempotencyKey: KEY(4), spec: spec() };
    await r.connector.createCampaign(w, CLIENT, i);
    garbled = false;
    expect(await r.connector.createCampaign(w, CLIENT, i)).toMatchObject(
      { ok: false, message: "outcome unknown: look at the account" });
    expect(sent).toBe(1);
  });
});

describe("spend when the store cannot list our campaigns", () => {
  it("is refused, never called unmapped", async () => {
    const { r } = await ready(ads({ days: ["2026-12-01"] }));
    r.host.ports.store.list = async () => ({ ok: false as const,
      code: "not-found" as never, message: "down" });
    expect(await r.connector.readSpend(CLIENT, { platform: "meta-ads",
      from: "2026-12-01", to: "2026-12-01" }))
      .toMatchObject({ ok: false, code: "platform-error" });
  });
});
