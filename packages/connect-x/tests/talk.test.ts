// Replies: listing, answering, hiding, removing a post, and the
// operations the pages do not show, refused with a reason.
import { describe, expect, it } from "vitest";
import { at, body, CLIENT, healthy, json, link, rig } from "./kit";

async function setup() {
  const sent: any[] = [], hidden: string[] = [], gone: string[] = [];
  const r = rig([...healthy(),
    at("GET", "2/users/4242/tweets", () => json(200, { data: [
      { id: "31" }, { id: "32" }], meta: {} })),
    at("GET", "2/tweets/search/recent", (u) => {
      const q = u.searchParams.get("query")!;
      return json(200, { data: q.endsWith(":31") ? [
        { id: "41", text: "Do you deliver?", author_id: "777" },
        { id: "42", text: "Our own answer", author_id: "4242" }] : [] });
    }),
    at("POST", "2/tweets", (_u, q) => {
      sent.push(body(q));
      return json(201, { data: { id: "51", text: "t" } });
    }),
    at("PUT", /^2\/tweets\/\d+\/hidden$/, (u) => {
      hidden.push(u.pathname);
      return json(200, { data: { hidden: true } });
    }),
    at("DELETE", /^2\/tweets\/\d+$/, (u) => {
      gone.push(u.pathname);
      return json(200, { data: { deleted: true } });
    })]);
  await link(r);
  return { r, sent, hidden, gone, cap: r.host.capabilities.worker };
}

describe("replies", () => {
  it("lists others' replies as made ids, answers once", async () => {
    const { r, sent, cap } = await setup();
    const l: any = await r.connector.listConversations(CLIENT, "x");
    expect(l.conversations).toHaveLength(1);
    const c = l.conversations[0];
    expect(c).toMatchObject({ platform: "x", textData: "Do you deliver?" });
    expect(c.id).toMatch(/^[0-9a-f-]{36}$/);
    const i = { idempotencyKey: "key-reply-001", platform: "x" as const,
      conversationId: c.id, words: "Yes, across Dubai." };
    expect((await r.connector.reply(cap, CLIENT, i) as any).ok).toBe(true);
    expect((await r.connector.reply(cap, CLIENT, i) as any).replayed)
      .toBe(true);
    expect(sent).toEqual([{ text: "Yes, across Dubai.", reply: {
      in_reply_to_tweet_id: "41" } }]);
  });
  it("takes no id X's answer gave, only one it listed", async () => {
    const { r, cap, sent } = await setup();
    expect(await r.connector.reply(cap, CLIENT, { idempotencyKey:
      "key-reply-002", platform: "x", conversationId: "41",
      words: "hi" })).toMatchObject({ ok: false, code: "not-found" });
    expect(sent).toHaveLength(0);
  });
  it("hides a reply once; delete and report are not offered",
    async () => {
      const { r, hidden, cap } = await setup();
      const l: any = await r.connector.listConversations(CLIENT, "x");
      const id = l.conversations[0].id;
      const m = { idempotencyKey: "key-hide-0001", platform: "x" as const,
        commentId: id, action: "hide" as const };
      expect((await r.connector.moderate(cap, CLIENT, m) as any).ok)
        .toBe(true);
      await r.connector.moderate(cap, CLIENT, m);
      expect(hidden).toEqual(["/2/tweets/41/hidden"]);
      for (const action of ["delete", "report"] as const) {
        expect(await r.connector.moderate(cap, CLIENT, { ...m,
          idempotencyKey: "key-" + action + "-001", action }))
          .toMatchObject({ ok: false, code: "operation-not-offered" });
      }
    });
});

describe("remove, and what is not offered", () => {
  it("removes a post once and checks the id", async () => {
    const { r, gone, cap } = await setup();
    const i = { idempotencyKey: "key-del-00001", platform: "x" as const,
      platformPostId: "5001" };
    expect((await r.connector.removePost(cap, CLIENT, i) as any).ok)
      .toBe(true);
    expect((await r.connector.removePost(cap, CLIENT, i) as any).replayed)
      .toBe(true);
    expect(gone).toEqual(["/2/tweets/5001"]);
    expect(await r.connector.removePost(cap, CLIENT, { ...i,
      idempotencyKey: "key-del-00002", platformPostId: "../me" }))
      .toMatchObject({ ok: false, code: "invalid-input" });
  });
  it("campaigns, spend and call-backs are refused with a reason",
    async () => {
      const { r, cap } = await setup();
      const c: any = r.connector;
      for (const f of [() => c.createCampaign(cap, CLIENT, {}),
        () => c.boost(cap, CLIENT, {}), () => c.readSpend(CLIENT, {}),
        () => c.readInvoices(CLIENT, {}), () => c.handleCallback("x", {})]) {
        expect(await f()).toMatchObject({ ok: false });
      }
      expect(await c.readSpend(CLIENT, {})).toMatchObject({
        code: "operation-not-offered" });
      expect(await c.boost(r.host.capabilities.link, CLIENT, {}))
        .toMatchObject({ code: "not-permitted" });
    });
});

describe("link and capabilities", () => {
  it("links with the label and account, unlinks forgetting the secret",
    async () => {
      const r = rig();
      const l: any = await link(r);
      expect(l.ok).toBe(true);
      expect(l.connection.accountLabelData).toBe("Bakery - @demobakery");
      expect(JSON.stringify(l)).not.toContain(r.token);
      const lc = r.host.capabilities.link;
      const u: any = await r.connector.unlink(lc, CLIENT, "x");
      expect(u.connection.state).toBe("revoked");
      expect(await r.connector.accountState(CLIENT, "x")).toMatchObject({
        ok: false, code: "not-linked" });
    });
  it("refuses a short credential, another platform, a non-linker",
    async () => {
      const r = rig();
      expect(await link(r, { credential: "short" })).toMatchObject({
        ok: false, code: "invalid-input" });
      expect(await link(r, { platform: "instagram" })).toMatchObject({
        ok: false });
      expect(await r.connector.link(r.host.capabilities.worker as never,
        CLIENT, { platform: "x", wayIn: "operator-app", credential:
        r.token, accountLabelData: "B", consents: [] })).toMatchObject({
        ok: false, code: "not-permitted" });
    });
  it("each capability names a page and the day it was read", async () => {
    const r = rig();
    const c: any = await r.connector.capabilities(CLIENT, "x");
    const on = c.capabilities.filter((x: any) => x.offered);
    expect(on.length).toBeGreaterThan(8);
    for (const x of on) {
      expect(x.source.date).toBe("2026-12-07");
      expect(x.source.page).toMatch(/^https:\/\/docs\.x\.com\//);
    }
    const kinds = on.filter((x: any) => x.operation === "publish")
      .map((x: any) => x.contentKind);
    expect(kinds).toEqual(["text", "image", "carousel", "short-video",
      "long-video"]);
    expect(c.capabilities.find((x: any) => x.contentKind === "story")
      .offered).toBe(false);
  });
});
