import { describe, expect, it } from "vitest";
import { at, CLIENT, empty, healthy, json, link, ORG, rig, dec } from "./kit";

const CU = "urn:li:comment:(urn:li:activity:111,222)";
function script() {
  const sent = { replies: [] as any[], deletes: [] as string[] };
  const h = [...healthy(),
    at("GET", "posts", () => json(200, { elements: [{ id:
      "urn:li:share:9" }] })),
    at("GET", "socialActions/urn:li:share:9/comments", () => json(200, {
      elements: [{ id: "222", commentUrn: CU, actor: "urn:li:person:x",
        message: { text: "Is it halal?" } }, { id: "223", commentUrn:
        "urn:li:comment:(urn:li:activity:111,223)", actor:
        "urn:li:person:y", message: { text: "Thanks" } }, { id: "224",
        commentUrn: "urn:li:comment:(urn:li:activity:111,224)",
        actor: ORG, message: { text: "ours" } }] })),
    at("GET", "socialActions/urn:li:comment:(urn:li:activity:111,222)/"
      + "comments", () => json(200, { elements: [] })),
    at("GET", "socialActions/urn:li:comment:(urn:li:activity:111,223)/"
      + "comments", () => json(200, { elements: [{ actor: ORG }] })),
    at("POST", /^socialActions\/.+\/comments$/, (_u, r) => {
      sent.replies.push(JSON.parse(dec(r.body)));
      return empty(201, { "x-restli-id": "999" });
    }),
    at("DELETE", /^socialActions\/.+\/comments\/\d+$/, (u) => {
      sent.deletes.push(decodeURIComponent(u.pathname + u.search));
      return empty(204);
    })];
  return { sent, h };
}
const W = (r: any) => r.host.capabilities.worker;

describe("comments", () => {
  it("lists top-level comments the Page has not answered", async () => {
    const { h } = script();
    const r = rig(h);
    await link(r);
    const out: any = await r.connector.listConversations(CLIENT,
      "linkedin");
    expect(out.conversations).toHaveLength(1);
    expect(out.conversations[0]).toMatchObject({ platform: "linkedin",
      textData: "Is it halal?" });
    expect(out.conversations[0].id).toMatch(/^[0-9a-f-]{36}$/);
  });

  it("replies as the Page, once; takes only an id it listed", async () => {
    const { h, sent } = script();
    const r = rig(h);
    await link(r);
    const listed: any = await r.connector.listConversations(CLIENT,
      "linkedin");
    const [c] = listed.conversations;
    const a = { idempotencyKey: "key-0001-aaaa", platform: "linkedin",
      conversationId: c.id, words: "Yes, it is." } as never;
    expect(await r.connector.reply(W(r), CLIENT, a))
      .toMatchObject({ ok: true });
    expect(await r.connector.reply(W(r), CLIENT, a))
      .toMatchObject({ ok: true, replayed: true });
    expect(sent.replies).toEqual([{ actor: ORG, object: "urn:li:share:9",
      message: { text: "Yes, it is." }, parentComment: CU }]);
    expect(await r.connector.reply(W(r), CLIENT, { ...(a as object),
      idempotencyKey: "key-0002-bbbb", conversationId:
      "11111111-1111-5111-8111-111111111111" } as never))
      .toMatchObject({ ok: false, code: "not-found" });
  });

  it("deletes as the Page; hide and report are not offered",
    async () => {
      const { h, sent } = script();
      const r = rig(h);
      await link(r);
      const listed: any = await r.connector.listConversations(CLIENT,
        "linkedin");
      const [c] = listed.conversations;
      const m = (action: string, k: string) => r.connector.moderate(
        W(r), CLIENT, { idempotencyKey: k, platform: "linkedin",
          commentId: c.id, action } as never);
      expect(await m("delete", "key-0003-cccc")).toMatchObject({ ok: true });
      expect(sent.deletes[0]).toBe("/rest/socialActions/urn:li:share:9/"
        + `comments/222?actor=${ORG}`.replace(/:/g, ":"));
      for (const a of ["hide", "report"]) {
        expect(await m(a, `key-0004-${a}`)).toMatchObject({ ok: false,
          code: "operation-not-offered" });
      }
    });

  it("a write needs the worker capability", async () => {
    const { h } = script();
    const r = rig(h);
    await link(r);
    expect(await r.connector.reply(r.host.capabilities.link as never,
      CLIENT, { idempotencyKey: "key-0005-dddd", platform: "linkedin",
        conversationId: "x", words: "y" } as never))
      .toMatchObject({ ok: false, code: "not-permitted" });
  });
});
