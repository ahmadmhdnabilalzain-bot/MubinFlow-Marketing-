// A post or a reply whose answer was lost is not sent a second time.
import { describe, expect, it } from "vitest";
import { at, CLIENT, healthy, json, link, mkPost, rig } from "./kit";

function lostOnce() {
  const n = { sent: 0 };
  const h = at("POST", "2/tweets", () => {
    n.sent += 1;
    if (n.sent === 1) throw new Error("socket hang up");
    return json(201, { data: { id: "51" } });
  });
  return { n, h };
}

async function setup() {
  const s = lostOnce();
  const r = rig([s.h, ...healthy(),
    at("GET", "2/users/4242/tweets", () => json(200, {
      data: [{ id: "31" }] })),
    at("GET", "2/tweets/search/recent", () => json(200, { data: [
      { id: "41", text: "Do you deliver?", author_id: "777" }] }))]);
  await link(r);
  return { r, n: s.n, cap: r.host.capabilities.worker };
}

describe("a lost answer", () => {
  it("does not post again on a repeat", async () => {
    const { r, n, cap } = await setup();
    const post = mkPost("text", [], "Fresh loaves at seven.");
    const pub = () => r.connector.publish(cap, CLIENT, {
      idempotencyKey: "key-once-0001", post: post as never });
    expect((await pub() as any).ok).toBe(false);
    const again: any = await pub();
    expect(again.message).toContain("was not seen");
    expect(n.sent).toBe(1);
  });
  it("does not reply again on a repeat", async () => {
    const { r, n, cap } = await setup();
    const l: any = await r.connector.listConversations(CLIENT, "x");
    const i = { idempotencyKey: "key-reply-001", platform: "x" as const,
      conversationId: l.conversations[0].id, words: "Yes." };
    expect((await r.connector.reply(cap, CLIENT, i) as any).ok).toBe(false);
    expect((await r.connector.reply(cap, CLIENT, i) as any).ok).toBe(false);
    expect(n.sent).toBe(1);
  });
});
