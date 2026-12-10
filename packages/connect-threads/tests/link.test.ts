// Linking, capability records, removal and the refusals of what is
// not offered. The token never appears in a message or an address.
import { describe, expect, it } from "vitest";
import { MarketingCapability } from "@payroll/contract";
import { at, CLIENT, json, link, rig, writer } from "./kit";

describe("link", () => {
  it("links with the account behind the token, token in no address",
    async () => {
      const r = rig();
      const a = await link(r);
      expect(a).toMatchObject({ ok: true, linkedTo: { id: "4242",
        username: "demobakery" } });
      for (const q of r.seen) expect(q.url).toContain("access_token=");
      expect(JSON.stringify(a)).not.toContain(r.token);
      const st: any = await r.connector.accountState(CLIENT, "threads");
      expect(st.ok).toBe(true);
    });
  it("a refusal from Threads is said without the token", async () => {
    const r = rig([at("GET", "me", (_u, q) => json(400, { error: {
      message: `bad ${new URL(q.url).searchParams.get("access_token")}`,
      code: 190 } }))]);
    const a: any = await link(r);
    expect(a).toMatchObject({ ok: false, code: "platform-error" });
    expect(a.message).not.toContain(r.token);
  });
  it("a 401 says the token lapsed; a 429 holds later calls", async () => {
    const r = rig([at("GET", "me", () => json(401, { error: {
      message: "expired" } }))]);
    expect(await link(r)).toMatchObject({ ok: false,
      code: "token-lapsed" });
    const t = rig([at("GET", "me", () => json(429, {},
      { "retry-after": "60" }))]);
    expect(await link(t)).toMatchObject({ code: "rate-limited" });
    const n = t.seen.length;
    expect(await link(t)).toMatchObject({ code: "rate-limited" });
    expect(t.seen.length).toBe(n);
  });
  it("only the linking service links; refresh is not offered",
    async () => {
      const r = rig();
      expect(await r.connector.link(r.host.capabilities.worker as never,
        CLIENT, {} as never)).toMatchObject({ code: "not-permitted" });
      await link(r);
      expect(await r.connector.refresh(r.host.capabilities.link,
        CLIENT, "threads")).toMatchObject({
        code: "operation-not-offered" });
    });
  it("unlink forgets the credential; then nothing publishes",
    async () => {
      const r = rig();
      await link(r);
      const u: any = await r.connector.unlink(r.host.capabilities.link,
        CLIENT, "threads");
      expect(u.ok).toBe(true);
      const a: any = await r.connector.publish(r.host.capabilities
        .worker, CLIENT, { idempotencyKey: "key-unl-00001", post: {
          id: "5b0b5c58-0a1d-4c1e-8f3a-111111111111", client: CLIENT,
          platform: "threads", kind: "text", builtFrom: [{ artifact:
            "client-brief", version: 1 }], media: [], words: "hello",
          dueAt: "2026-12-10T09:00:00.000Z", state: "ready",
          platformFields: {} } as never });
      expect(a).toMatchObject({ ok: false, code: "not-linked" });
    });
});

describe("capabilities and what is not offered", () => {
  it("records pass their schema and cite a page and date", async () => {
    const r = rig();
    const c: any = await r.connector.capabilities(CLIENT, "threads");
    for (const x of c.capabilities) {
      expect(MarketingCapability.safeParse(x).success).toBe(true);
    }
    const pub = c.capabilities.filter((x: any) => x.operation
      === "publish" && x.offered).map((x: any) => x.contentKind);
    expect(pub.sort()).toEqual(["carousel", "image", "short-video",
      "text"]);
    expect(c.capabilities.find((x: any) => x.contentKind === "text")
      .source.date).toBe("2026-12-10");
    expect((await r.connector.capabilities(CLIENT, "x") as any)
      .capabilities).toEqual([]);
  });
  it("ads, reads and replies are refused with a reason", async () => {
    const r = rig();
    await link(r);
    const cap = r.host.capabilities.worker;
    const boost: any = await (r.connector as any).boost(cap, CLIENT, {});
    expect(boost.code).toBe("operation-not-offered");
    const reply: any = await (r.connector as any).reply(cap, CLIENT, {});
    expect(reply.code).toBe("operation-not-offered");
  });
});

describe("removePost", () => {
  it("deletes once; a repeat touches nothing", async () => {
    const w = writer();
    const r = rig([at("DELETE", /^\d+$/, () => json(200,
      { success: true })), ...w.handlers]);
    await link(r);
    const cap = r.host.capabilities.worker;
    const i = { idempotencyKey: "key-del-00001", platform: "threads",
      platformPostId: "5001" };
    expect(await r.connector.removePost(cap, CLIENT, i as never))
      .toMatchObject({ ok: true });
    const n = r.seen.length;
    expect(await r.connector.removePost(cap, CLIENT, i as never))
      .toMatchObject({ ok: true, replayed: true });
    expect(r.seen.length).toBe(n);
    expect(await r.connector.removePost(cap, CLIENT, { ...i,
      idempotencyKey: "key-del-00002", platformPostId: "../x" } as never))
      .toMatchObject({ code: "invalid-input" });
  });
});

