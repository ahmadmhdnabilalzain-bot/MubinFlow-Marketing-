// A public write whose answer never came is not sent a second time.
import { describe, expect, it } from "vitest";
import { at, CLIENT, dec, empty, healthy, json, link, mkPost, ORG, rig }
  from "./kit";

const UNKNOWN = "outcome unknown: look at the account";
const CU = "urn:li:comment:(urn:li:activity:111,222)";
const lost = () => { throw new Error("socket closed"); };
const down = () => json(504, { message: "time-out", status: 504 });

describe.each([["no answer", lost], ["a 504", down]])("after %s",
  (_name, bad) => {
    it("a post is not published again", async () => {
      let posts = 0;
      const r = rig([...healthy(), at("POST", "posts", () => {
        posts += 1;
        return posts === 1 ? bad() : empty(201,
          { "x-restli-id": "urn:li:share:2" });
      })]);
      await link(r);
      const go = () => r.connector.publish(r.host.capabilities.worker,
        CLIENT, { idempotencyKey: "audit-post-0001",
          post: mkPost("text", [], "Hello") } as never);
      expect(await go()).toMatchObject({ ok: false });
      expect(await go()).toMatchObject({ ok: false, message: UNKNOWN });
      expect(posts).toBe(1);
    });
    it("a reply is not posted again", async () => {
      let replies = 0;
      const r = rig([...healthy(),
        at("GET", "posts", () => json(200, { elements: [
          { id: "urn:li:share:9" }] })),
        at("GET", "socialActions/urn:li:share:9/comments", () => json(200,
          { elements: [{ id: "222", commentUrn: CU,
            actor: "urn:li:person:x", message: { text: "Hi" } }] })),
        at("GET", `socialActions/${CU}/comments`, () => json(200,
          { elements: [] })),
        at("POST", /^socialActions\/.+\/comments$/, (_u, q) => {
          replies += 1;
          expect(JSON.parse(dec(q.body)).actor).toBe(ORG);
          return replies === 1 ? bad() : empty(201);
        })]);
      await link(r);
      const l: any = await r.connector.listConversations(CLIENT,
        "linkedin");
      const go = () => r.connector.reply(r.host.capabilities.worker,
        CLIENT, { idempotencyKey: "audit-reply-001", platform:
          "linkedin", conversationId: l.conversations[0].id,
          words: "Thank you" } as never);
      expect(await go()).toMatchObject({ ok: false });
      expect(await go()).toMatchObject({ ok: false, message: UNKNOWN });
      expect(replies).toBe(1);
    });
  });
