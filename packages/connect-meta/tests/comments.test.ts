// Comments waiting, replies, moderation: ids made from the
// platform's, nothing acted on that was not listed, each act once.
import { describe, expect, it } from "vitest";
import { at, CLIENT, healthy, json, link, on, rig } from "./wkit";

const W = (r: any) => r.host.capabilities.worker;
const IG_COMMENTS = { data: [
  { id: "301", text: "Do you deliver?", username: "hungry",
    timestamp: "2026-12-06T08:00:00+0000" },
  { id: "302", text: "Lovely!", username: "fan", timestamp:
    "2026-12-06T07:00:00+0000", replies: { data: [{ id: "399",
      username: "demobakery" }] } },
  { id: "303", text: "Thanks all", username: "demobakery",
    timestamp: "2026-12-06T06:00:00+0000" }] };

function ig() {
  const acts: string[] = [];
  const handlers = [...healthy(),
    on("2001/media", () => json(200, { data: [{ id: "9001" }] })),
    on("9001/comments", () => json(200, IG_COMMENTS)),
    at("POST", "301/replies", (_u, _r, f) => {
      acts.push(`reply:${f.get("message")}`); return json(200, { id: "1" });
    }),
    at("POST", "301", (_u, _r, f) => {
      acts.push(`hide:${f.get("hide")}`); return json(200, { success: true });
    }),
    at("DELETE", "301", () => {
      acts.push("delete"); return json(200, { success: true });
    })];
  return { acts, handlers };
}

describe("Instagram comments", () => {
  it("lists only top-level comments not yet answered, by made ids",
    async () => {
      const r = rig(ig().handlers);
      await link(r);
      const a: any = await r.connector.listConversations(CLIENT,
        "instagram");
      expect(a.ok).toBe(true);
      expect(a.conversations).toHaveLength(1);
      const c = a.conversations[0];
      expect(c).toMatchObject({ platform: "instagram",
        textData: "Do you deliver?" });
      expect(c.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-8/);
      expect(c.id).not.toContain("301");
    });
  it("replies once, to a listed conversation only", async () => {
    const m = ig();
    const r = rig(m.handlers);
    await link(r);
    const id = ((await r.connector.listConversations(CLIENT,
      "instagram")) as any).conversations[0].id;
    const reply = (key: string, conversationId = id) =>
      r.connector.reply(W(r), CLIENT, { idempotencyKey: key,
        platform: "instagram", conversationId,
        words: "Yes, across Dubai." });
    expect(await reply("key-c-000001")).toMatchObject({ ok: true });
    expect(await reply("key-c-000001")).toMatchObject({ ok: true,
      replayed: true });
    expect(m.acts).toEqual(["reply:Yes, across Dubai."]);
    const nope = await reply("key-c-000002",
      "5b0b5c58-0a1d-4c1e-8f3a-999999999999");
    expect(nope).toMatchObject({ ok: false, code: "not-found" });
    expect(m.acts).toHaveLength(1);
  });
  it("hides and deletes; reporting is not offered", async () => {
    const m = ig();
    const r = rig(m.handlers);
    await link(r);
    const id = ((await r.connector.listConversations(CLIENT,
      "instagram")) as any).conversations[0].id;
    const mod = (key: string, action: string) => r.connector.moderate(
      W(r), CLIENT, { idempotencyKey: key, platform: "instagram",
        commentId: id, action } as never);
    expect(await mod("key-c-000003", "hide")).toMatchObject({ ok: true });
    expect(await mod("key-c-000004", "delete")).toMatchObject({ ok: true });
    expect(await mod("key-c-000005", "report")).toMatchObject({ ok: false,
      code: "operation-not-offered" });
    expect(m.acts).toEqual(["hide:true", "delete"]);
  });
  it("refuses empty words and a worker-less caller", async () => {
    const r = rig(ig().handlers);
    await link(r);
    expect(await r.connector.reply(W(r), CLIENT, { idempotencyKey:
      "key-c-000006", platform: "instagram", conversationId: "x",
    words: "  " })).toMatchObject({ ok: false, code: "invalid-input" });
    expect(await r.connector.reply({} as never, CLIENT, {} as never))
      .toMatchObject({ ok: false, code: "not-permitted" });
  });
});

describe("Facebook comments", () => {
  it("lists, replies on the comments edge, hides with is_hidden",
    async () => {
      const acts: string[] = [];
      const r = rig([...healthy(),
        on("1001/posts", () => json(200, { data: [{ id: "1001_7" }] })),
        on("1001_7/comments", () => json(200, { data: [
          { id: "1001_71", message: "Open Friday?", created_time:
            "2026-12-06T08:00:00+0000", from: { id: "55", name: "Sam" } },
          { id: "1001_72", message: "Hi", created_time:
            "2026-12-06T08:01:00+0000", from: { id: "56", name: "Al" },
          comments: { data: [{ from: { id: "1001" } }] } }] })),
        at("POST", "1001_71/comments", (_u, _r, f) => {
          acts.push(`reply:${f.get("message")}`);
          return json(200, { id: "1001_73" });
        }),
        at("POST", "1001_71", (_u, _r, f) => {
          acts.push(`hidden:${f.get("is_hidden")}`);
          return json(200, { success: true });
        })]);
      await link(r, "facebook");
      const l: any = await r.connector.listConversations(CLIENT,
        "facebook");
      expect(l.conversations).toHaveLength(1);
      const id = l.conversations[0].id;
      expect(await r.connector.reply(W(r), CLIENT, { idempotencyKey:
        "key-c-000007", platform: "facebook", conversationId: id,
      words: "Yes, 9 to 5." })).toMatchObject({ ok: true });
      expect(await r.connector.moderate(W(r), CLIENT, { idempotencyKey:
        "key-c-000008", platform: "facebook", commentId: id,
      action: "hide" } as never)).toMatchObject({ ok: true });
      expect(acts).toEqual(["reply:Yes, 9 to 5.", "hidden:true"]);
      expect(await r.connector.reply(W(r), CLIENT, { idempotencyKey:
        "key-c-000009", platform: "instagram", conversationId: id,
      words: "x" })).toMatchObject({ ok: false, code: "not-found" });
    });
});
