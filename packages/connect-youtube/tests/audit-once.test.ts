// A reply whose answer was lost is not sent twice; a film that is up is
// reported as up when only its cover is refused.
import { describe, expect, it } from "vitest";
import { CHANNEL, CLIENT, channels, data, json, link, rig } from "./kit";
import { at, mkPost, publish, ready, ytServer } from "./wkit";

const thread = { id: "Taaaaa", snippet: { channelId: CHANNEL,
  canReply: true, totalReplyCount: 0, topLevelComment: { id: "Caaaaa",
    snippet: { textOriginal: "Love this!",
      authorChannelId: { value: "UCfan1" } } } } };

describe("a lost answer", () => {
  it("does not reply again on a repeat", async () => {
    let sent = 0;
    const r = await rig([channels(),
      data("GET", "commentThreads", () => json(200, { items: [thread] })),
      data("POST", "comments", () => {
        sent += 1;
        if (sent === 1) throw new Error("socket hang up");
        return json(200, { id: "reply1" });
      })]);
    await link(r);
    const l: any = await r.connector.listConversations(CLIENT, "youtube");
    const i = { idempotencyKey: "key-reply-001",
      platform: "youtube" as const,
      conversationId: l.conversations[0].id, words: "Thank you." };
    const W = r.host.capabilities.worker;
    expect((await r.connector.reply(W, CLIENT, i) as any).ok).toBe(false);
    expect((await r.connector.reply(W, CLIENT, i) as any).ok).toBe(false);
    expect(sent).toBe(1);
  });
});

describe("a refused cover", () => {
  it("says the film is up and the cover is not set", async () => {
    const s = ytServer();
    const refuse = at("POST", "youtube.googleapis.com",
      "/upload/youtube/v3/thumbnails/set", () => json(403, { error: {
        message: "no custom thumbnails", errors: [{
          reason: "forbidden" }] } }));
    const r = await ready([refuse, ...s.handlers], ["film.mp4", "c.jpg"]);
    const out: any = await publish(r, mkPost("long-video", ["film.mp4"],
      "A day", { coverFile: "c.jpg" }));
    expect(out).toMatchObject({ ok: true, platformPostId: "vidDemo0001",
      coverSet: false });
    expect(out.coverProblem).toContain("no custom thumbnails");
  });
});
