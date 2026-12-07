// Comments and removal: the threads waiting, one reply and one hide
// for each key, what the pages do not offer, and removing a video.
import { describe, expect, it } from "vitest";
import { CHANNEL, CLIENT, channels, data, empty, json, link, rig } from
  "./kit";

const top = (id: string, by: string, text: string, replies = 0,
  shown: string[] = []) => ({ id: `T${id}`, snippet: { channelId: CHANNEL,
  videoId: "vidDemo0001", canReply: true, totalReplyCount: replies,
  topLevelComment: { id: `C${id}`, snippet: { textOriginal: text,
    authorChannelId: { value: by } } } },
...(shown.length ? { replies: { comments: shown.map((w) => ({
  snippet: { authorChannelId: { value: w } } })) } } : {}) });

const THREADS = [top("aaaaa", "UCfan1", "Love this!"),
  top("bbbbb", "UCfan2", "Answered", 1, [CHANNEL]),
  top("ccccc", CHANNEL, "Our own"),
  top("ddddd", "UCfan3", "Many", 9, ["UCx"]),
  top("eeeee", "UCfan4", "Others replied", 1, ["UCfan9"])];

async function build() {
  const sent: { method: string; url: URL; body: string }[] = [];
  const log = (u: URL, r: any) => sent.push({ method: r.method, url: u,
    body: r.body ? new TextDecoder().decode(r.body) : "" });
  const r = await rig([channels(),
    data("GET", "commentThreads", (u) => {
      sent.push({ method: "GET", url: u, body: "" });
      return json(200, { items: THREADS });
    }),
    data("POST", "comments", (u, q) => { log(u, q);
      return json(200, { id: "reply1" }); }),
    data("POST", "comments/setModerationStatus", (u, q) => { log(u, q);
      return empty(204); }),
    data("DELETE", "videos", (u, q) => { log(u, q); return empty(204); })]);
  await link(r);
  return { r, sent };
}
const W = (r: any) => r.host.capabilities.worker;

describe("comments", () => {
  it("lists the threads the channel has not answered", async () => {
    const { r, sent } = await build();
    const a: any = await r.connector.listConversations(CLIENT, "youtube");
    expect(a.ok).toBe(true);
    expect(a.conversations.map((c: any) => c.textData)).toEqual(
      ["Love this!", "Others replied"]);
    expect(a.conversations[0].id).toMatch(/^[0-9a-f-]{36}$/);
    const q = sent[0]!.url.searchParams;
    expect(q.get("allThreadsRelatedToChannelId")).toBe(CHANNEL);
    expect(q.get("part")).toBe("snippet,replies");
  });
  it("replies once for each key, to the comment it listed", async () => {
    const { r, sent } = await build();
    const l: any = await r.connector.listConversations(CLIENT, "youtube");
    const input = { idempotencyKey: "key-reply-0001", platform: "youtube",
      conversationId: l.conversations[0].id, words: "Thank you!" };
    const a: any = await r.connector.reply(W(r), CLIENT, input as never);
    expect(a).toMatchObject({ ok: true, replayed: false });
    const post = sent.find((s) => s.method === "POST")!;
    expect(JSON.parse(post.body)).toEqual({ snippet: {
      parentId: "Caaaaa", textOriginal: "Thank you!" } });
    expect(post.url.searchParams.get("part")).toBe("snippet");
    const n = sent.length;
    expect(await r.connector.reply(W(r), CLIENT, input as never))
      .toMatchObject({ ok: true, replayed: true });
    expect(sent.length).toBe(n);
  });
  it("an id this connector did not list is not found", async () => {
    const { r } = await build();
    expect(await r.connector.reply(W(r), CLIENT, { idempotencyKey:
      "key-reply-0002", platform: "youtube", conversationId: "x",
      words: "Hi" } as never)).toMatchObject({ ok: false,
      code: "not-found" });
  });
  it("hides a comment as rejected; delete and report are refused",
    async () => {
      const { r, sent } = await build();
      const l: any = await r.connector.listConversations(CLIENT,
        "youtube");
      const base = { platform: "youtube", commentId:
        l.conversations[0].id };
      const hide = await r.connector.moderate(W(r), CLIENT, {
        ...base, idempotencyKey: "key-hide-00001", action: "hide" } as
        never);
      expect(hide.ok).toBe(true);
      const q = sent.find((s) => s.url.pathname.endsWith(
        "setModerationStatus"))!.url.searchParams;
      expect(q.get("moderationStatus")).toBe("rejected");
      expect(q.get("id")).toBe("Caaaaa");
      for (const action of ["delete", "report"]) {
        const a: any = await r.connector.moderate(W(r), CLIENT, {
          ...base, idempotencyKey: `key-${action}-0001`, action } as
          never);
        expect(a).toMatchObject({ ok: false,
          code: "operation-not-offered" });
      }
    });
  it("removes a video once; a bad id is refused", async () => {
    const { r, sent } = await build();
    const input = { idempotencyKey: "key-remove-001", platform: "youtube",
      platformPostId: "vidDemo0001" };
    expect((await r.connector.removePost(W(r), CLIENT, input as never))
      .ok).toBe(true);
    const n = sent.length;
    expect(await r.connector.removePost(W(r), CLIENT, input as never))
      .toMatchObject({ ok: true, replayed: true });
    expect(sent.length).toBe(n);
    expect(await r.connector.removePost(W(r), CLIENT, { ...input,
      idempotencyKey: "key-remove-002", platformPostId: "a/../b" } as
      never)).toMatchObject({ ok: false, code: "invalid-input" });
  });
  it("without the worker capability nothing writes", async () => {
    const { r, sent } = await build();
    const n = sent.length;
    for (const name of ["reply", "moderate", "removePost"]) {
      expect(await (r.connector as any)[name]({}, CLIENT, {}))
        .toMatchObject({ ok: false, code: "not-permitted" });
    }
    expect(sent.length).toBe(n);
  });
});
