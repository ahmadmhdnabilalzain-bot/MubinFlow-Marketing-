// The watch on a live conversation: every reply is read by a second
// agent before the client sees it. The verdicts here are scripted; how
// well the real watcher judges is measured by the practice clients.
import { describe, expect, it } from "vitest";
import {
  marketingIntakeChat, type MarketingWatchNotice,
  type MarketingWatchVerdict,
} from "../../../src/marketing";
import { t9Rig } from "./t9-kit";
import {
  BRAND_NONE, BRIEF, CLIENT, GUARD, LIKES, NEW_FLOOR, READBACK, scripted,
  scriptedWith, verdicts, YES, opening, STORY,
} from "./intake-chat-kit";

const OK: MarketingWatchVerdict = { ok: true, lost: false, reason: "",
  words: "I have read it and this is my finding." };
const BAD: MarketingWatchVerdict = { ok: false, lost: false,
  reason: "repeats a question the client answered",
  words: "I have read it and this is my finding." };
const LOST: MarketingWatchVerdict = { ok: false, lost: true,
  reason: "the client says they are leaving",
  words: "I have read it and this is my finding." };

async function rig(...seq: (MarketingWatchVerdict | Error)[]) {
  const r = await t9Rig({});
  const s = scriptedWith(false, (i) => ({ say: i.state.turns.length === 0
    ? "Hello, what does your business do?" : "Where are you based?" }));
  let n = 0;
  const read: string[] = [];
  const again: boolean[] = [];
  const told: MarketingWatchNotice[] = [];
  const chat = marketingIntakeChat({ ports: r.ports,
    agent: opening(s.agent),
    reviewer: verdicts(YES).reviewer,
    watch: { read: async (i) => {
      read.push(i.reply);
      again.push(i.again);
      const v = seq[Math.min(n++, seq.length - 1)]!;
      if (v instanceof Error) throw v;
      return v;
    }, notify: async (x) => { told.push(x); } } });
  await chat.start({ client: CLIENT, order: "o1", service: "website" });
  return { chat, s, read, told, again, ports: r.ports };
}

const state = async (c: Awaited<ReturnType<typeof rig>>["chat"]) => {
  const x = await c.state(CLIENT);
  if (!x.ok) throw new Error(x.message);
  return x.record;
};

describe("the watch on a live conversation", () => {
  it("sends a reply the watcher passes", async () => {
    const g = await rig(OK);
    const out = await g.chat.reply(CLIENT, "We fit kitchens.");
    expect(out).toMatchObject({ ok: true, say: "Where are you based?" });
    expect(g.told).toEqual([]);
  });

  it("sends a refused reply back once with the reason", async () => {
    const g = await rig(OK, BAD, OK);
    const out = await g.chat.reply(CLIENT, "We fit kitchens.");
    expect(out.ok).toBe(true);
    expect(g.s.seen.at(-1)?.notice).toContain(BAD.reason);
    // the watcher is told which look is the second one
    expect(g.again).toEqual([false, false, true]);
    expect((await state(g.chat)).safeRoad).toBeUndefined();
  });

  it("gives a twice refused reply to the account manager", async () => {
    const two = { ...BAD, reason: "still no answer to the price" };
    const g = await rig(OK, BAD, two, OK);
    const out = await g.chat.reply(CLIENT, "We fit kitchens.");
    expect(out.ok).toBe(true);
    const by = g.s.seen.slice(1).map((i) => i.takenOver ?? false);
    expect(by).toEqual([false, false, true]);
    expect(g.s.seen.at(-1)?.notice).toContain(BAD.reason);
    expect(g.s.seen.at(-1)?.notice).toContain(two.reason);
    expect((await state(g.chat)).safeRoad).toBeUndefined();
    expect(g.told).toEqual([]);
  });

  it("keeps a long reason whole, and its talk told as cut", async () => {
    const reason = "it asks again ".repeat(100).trim();
    const g = await rig(OK, { ...LOST, reason });
    await g.chat.reply(CLIENT, "We fit kitchens.");
    expect((await state(g.chat)).safeRoad?.reason).toBe(reason);
    const l = await g.ports.store.list(CLIENT, "consult");
    if (!l.ok) throw new Error(l.message);
    expect(l.records[0]!.record.question).toMatch(/ \[cut\]$/);
    expect(l.records[0]!.record.question).toHaveLength(400);
  });

  it("takes the safe road at once when the client is lost", async () => {
    const g = await rig(OK, LOST);
    await g.chat.reply(CLIENT, "Forget it, I am going.");
    expect((await state(g.chat)).safeRoad?.reason).toBe(LOST.reason);
    expect(g.read).toHaveLength(2);
    expect(g.told).toHaveLength(1);
  });

  it("has the account manager answer a lost client", async () => {
    const g = await rig(OK, LOST);
    const out = await g.chat.reply(CLIENT, "Forget it, I am going.");
    if (!out.ok) throw new Error(out.message);
    expect(g.s.seen.at(-1)).toMatchObject({ takenOver: true });
    expect(g.s.seen.at(-1)?.notice).toContain(LOST.reason);
    expect(out.say).toContain("nothing is charged");
    expect(out.say).toContain("Where are you based?");
  });

  it("answers in Arabic to a client who wrote in Arabic", async () => {
    const g = await rig(OK, LOST);
    const out = await g.chat.reply(CLIENT, "خلاص، لا أريد");
    if (!out.ok) throw new Error(out.message);
    expect(out.say).toMatch(/[\u0600-\u06FF]{3}/);
  });

  it("never leads to payment after the safe road", async () => {
    const g = await rig(OK, LOST);
    await g.chat.reply(CLIENT, "Forget it.");
    expect(await g.chat.approve(CLIENT)).toMatchObject({ ok: false,
      code: "safe-road" });
    expect(await g.chat.reply(CLIENT, "yes")).toMatchObject({ ok: false,
      code: "safe-road" });
    expect(await g.chat.handOver(CLIENT)).toMatchObject({ ok: false });
  });

  it("holds the reply when the watcher itself fails", async () => {
    const g = await rig(OK, new Error("model down"));
    const out = await g.chat.reply(CLIENT, "We fit kitchens.");
    expect(out).toMatchObject({ ok: false, code: "agent-refused" });
    expect((await state(g.chat)).notice).toContain("model down");
  });

  it("reads beside the final review, adding no wait there", async () => {
    const r = await t9Rig({});
    const s = scripted(() => ({ say: "Hello." }),
      () => ({ say: `Done? ${READBACK}`, ready: true, floor: NEW_FLOOR,
        brief: BRIEF, brandSource: BRAND_NONE, ...GUARD }));
    const order: string[] = [];
    const chat = marketingIntakeChat({ ports: r.ports,
    agent: opening(s.agent),
      reviewer: async (i) => {
        await new Promise((done) => setTimeout(done, 20));
        order.push("review done");
        return verdicts(YES).reviewer(i);
      },
      watch: { read: async (i) => {
        if (i.ready) order.push("watch asked");
        return OK;
      }, notify: async () => {} } });
    await chat.start({ client: CLIENT, order: "o1", service: "website" });
    await chat.reply(CLIENT, `Here is everything. ${LIKES} ${STORY}`);
    expect((await state(chat)).ready).toBe(true);
    expect(order).toEqual(["watch asked", "review done"]);
  });
});
