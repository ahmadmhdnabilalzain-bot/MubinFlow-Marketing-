// Direct messages: reading, the 24-hour window, the private reply,
// refusal outside the window, once-only sends. A scripted Meta stands
// in; no message goes to a real person.
import { describe, expect, it } from "vitest";
import { Seen, memoryLedger } from "../src";
import { GRAPH_VERSION, type MetaCtx } from "../src/ctx";
import { metaDm } from "../src/dm-ops";
import { privateReplyVerdict, windowVerdict } from "../src/dm-rules";
import { at, CLIENT, healthy, json, link, on, rig } from "./wkit";
import { scripted } from "./kit";

const W = (r: any) => r.host.capabilities.worker;
const NEW = "2026-12-06T08:00:00+0000"; // one hour before the clock
const OLD = "2026-12-04T08:00:00+0000";
const thread = (id: string, user: string, when: string, last = user) => ({
  id, participants: { data: [{ id: user }, { id: "2001" }] },
  messages: { data: [
    { id: "m1", message: "Do you deliver?", created_time: when,
      from: { id: user } },
    ...(last === "2001" ? [{ id: "m2", message: "Yes",
      created_time: "2026-12-06T08:30:00+0000", from: { id: "2001" } }]
      : [])] } });

function meta(threads: unknown[], commentAt = NEW) {
  const sent: any[] = [];
  const handlers = [...healthy(),
    on("1001/conversations", (u) => u.searchParams.get("platform")
      === "instagram" ? json(200, { data: threads })
      : json(200, { data: [] })),
    on(/^t_/, (u) => json(200, { messages: (threads as any[]).find(
      (t) => t.id === u.pathname.split("/").pop())?.messages ?? { data: [] },
    })),
    on("5001", () => json(200, { timestamp: commentAt })),
    at("POST", "1001/messages", (_u, r) => {
      sent.push(JSON.parse(new TextDecoder().decode(r.body)));
      return json(200, { recipient_id: "9", message_id: "mid-1" });
    })];
  return { sent, handlers };
}

async function setup(threads: unknown[], commentAt?: string) {
  const m = meta(threads, commentAt);
  const r = rig(m.handlers);
  await link(r);
  const ctx = { o: { store: r.host.ports.store, secrets:
    r.host.ports.secrets, adapter: r.host.capabilities.adapter,
  clock: r.host.ports.clock }, version: GRAPH_VERSION,
  http: scripted(...m.handlers).http,
  blocked: new Map(), known: new Seen(), slow: false,
  ledger: memoryLedger(), flying: new Map() } as unknown as MetaCtx;
  return { m, r, ctx };
}

const LIST = [thread("t_1", "5551", NEW), thread("t_2", "5552", OLD),
  thread("t_3", "5553", NEW, "2001")];
const key = (n: number) => `key-dm-${String(n).padStart(6, "0")}`;
const body = (o: { idempotencyKey: string } & Record<string, unknown>) =>
  ({ platform: "instagram" as const, words: "Yes, across Dubai.", ...o });

describe("rules", () => {
  it("opens the window for 24 hours from the last message", () => {
    const t = Date.parse(NEW);
    expect(windowVerdict(t, t + 23 * 3_600_000)).toMatchObject({ ok: true });
    expect(windowVerdict(t, t + 24 * 3_600_000)).toMatchObject({ ok: false });
    expect(windowVerdict(undefined, t)).toMatchObject({ ok: false });
  });
  it("gives a private reply seven days", () => {
    const t = Date.parse(NEW), day = 24 * 3_600_000;
    expect(privateReplyVerdict(t, t + 6 * day)).toMatchObject({ ok: true });
    expect(privateReplyVerdict(t, t + 7 * day)).toMatchObject({ ok: false });
  });
});

describe("reading conversations", () => {
  it("shows each window and keeps platform ids out", async () => {
    const { ctx } = await setup(LIST);
    const dm = metaDm(ctx);
    const a: any = await dm.listDms(CLIENT, "instagram");
    expect(a.ok).toBe(true);
    expect(a.conversations).toHaveLength(3);
    const [one, two, three] = a.conversations;
    expect(one).toMatchObject({ windowOpen: true, answered: false,
      textData: "Do you deliver?" });
    expect(one.windowClosesAt).toBe("2026-12-07T08:00:00.000Z");
    expect(two).toMatchObject({ windowOpen: false, answered: false });
    expect(three.answered).toBe(true);
    expect(JSON.stringify(a)).not.toMatch(/t_1|5551/);
    expect(one.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-5/);
  });
  it("lists nothing for another platform name", async () => {
    const { ctx } = await setup(LIST);
    expect(await metaDm(ctx).listDms(CLIENT, "tiktok")).toMatchObject({
      ok: true, conversations: [] });
  });
});

describe("replying inside the window", () => {
  it("sends once for a key and gives the first answer again", async () => {
    const { ctx, m, r } = await setup(LIST);
    const dm = metaDm(ctx);
    const id = ((await dm.listDms(CLIENT, "instagram")) as any)
      .conversations[0].id;
    const go = (k: string) => dm.replyDm(W(r), CLIENT, body({
      idempotencyKey: k, conversationId: id }));
    expect(await go(key(1))).toMatchObject({ ok: true });
    expect(await go(key(1))).toMatchObject({ ok: true, replayed: true });
    expect(m.sent).toEqual([{ recipient: { id: "5551" }, messaging_type:
      "RESPONSE", message: { text: "Yes, across Dubai." } }]);
  });
});

describe("refusals", () => {
  it("sends nothing outside the window and says why", async () => {
    const { ctx, m, r } = await setup(LIST);
    const dm = metaDm(ctx);
    const id = ((await dm.listDms(CLIENT, "instagram")) as any)
      .conversations[1].id;
    const a: any = await dm.replyDm(W(r), CLIENT, body({
      idempotencyKey: key(2), conversationId: id }));
    expect(a).toMatchObject({ ok: false, code: "operation-not-offered" });
    expect(a.message).toMatch(/outside the 24-hour window/);
    expect(a.message).toContain("2026-12-05T08:00:00.000Z");
    expect(m.sent).toHaveLength(0);
  });
  it("refuses an unlisted thread, long words, no capability", async () => {
    const { ctx, m, r } = await setup(LIST);
    const dm = metaDm(ctx);
    let n = 30;
    const send = (i: object, cap: unknown = W(r)) => dm.replyDm(cap, CLIENT,
      body({ idempotencyKey: key(n++), ...i }) as any);
    expect(await send({ conversationId: "nope" })).toMatchObject({
      ok: false, code: "not-found" });
    const id = ((await dm.listDms(CLIENT, "instagram")) as any)
      .conversations[0].id;
    expect(await send({ conversationId: id, words: "x".repeat(1001) }))
      .toMatchObject({ ok: false, code: "invalid-input" });
    expect(await send({ conversationId: id, words: " " })).toMatchObject({
      ok: false, code: "invalid-input" });
    expect(await send({ conversationId: id }, {})).toMatchObject({
      ok: false, code: "not-permitted" });
    expect(await send({ conversationId: id, idempotencyKey: "x" }))
      .toMatchObject({ ok: false, code: "invalid-input" });
    expect(m.sent).toHaveLength(0);
  });
  it("counts bytes, not letters, against the limit", async () => {
    const { ctx, r } = await setup(LIST);
    const dm = metaDm(ctx);
    const id = ((await dm.listDms(CLIENT, "instagram")) as any)
      .conversations[0].id;
    const a = await dm.replyDm(W(r), CLIENT, body({ idempotencyKey: key(4),
      conversationId: id, words: "م".repeat(501) }));
    expect(a).toMatchObject({ ok: false, code: "invalid-input" });
  });
});

describe("private reply to a comment", () => {
  const listed = async (ctx: MetaCtx) => {
    await ctx.ledger.put(CLIENT, "conv:c-1", { shape: "", op: "conv",
      steps: { platform: "instagram", comment: "5001" } });
    return "c-1";
  };
  it("sends one, once per comment", async () => {
    const { ctx, m, r } = await setup(LIST);
    const dm = metaDm(ctx), commentId = await listed(ctx);
    const go = (k: string) => dm.privateReply(W(r), CLIENT, body({
      idempotencyKey: k, commentId }));
    expect(await go(key(5))).toMatchObject({ ok: true });
    expect(m.sent).toEqual([{ recipient: { comment_id: "5001" },
      message: { text: "Yes, across Dubai." } }]);
    const again: any = await go(key(6));
    expect(again).toMatchObject({ ok: false });
    expect(again.message).toMatch(/one private reply/);
    expect(m.sent).toHaveLength(1);
  });
  it("refuses a comment older than seven days", async () => {
    const { ctx, m, r } = await setup(LIST, "2026-11-20T08:00:00+0000");
    const dm = metaDm(ctx), commentId = await listed(ctx);
    const a: any = await dm.privateReply(W(r), CLIENT, body({
      idempotencyKey: key(7), commentId }));
    expect(a).toMatchObject({ ok: false, code: "operation-not-offered" });
    expect(a.message).toMatch(/within seven days/);
    expect(m.sent).toHaveLength(0);
  });
  it("refuses a comment this connector never listed", async () => {
    const { ctx, r } = await setup(LIST);
    expect(await metaDm(ctx).privateReply(W(r), CLIENT, body({
      idempotencyKey: key(8), commentId: "5001" }))).toMatchObject({
      ok: false, code: "not-found" });
  });
});
