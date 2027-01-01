// A turn that failed is not an answer (LEDGER 5bz): the real desk over
// the real intake chat, with only the agent scripted to fail. No stock
// line is written, the message stays open and is tried again at 5 s and
// 30 s; then it is put aside on the shared clock, until a real reply.
import { describe, expect, it } from "vitest";
import { memoryRecords } from "@payroll/marketing-worker-service";
import { chatDesk, type DeskEngine } from "../src/server/chat-desk";
import { turnMessage, turnSaying } from "../../../tools/lib/turn-stop.mjs";
import { chatRig } from
  "../../../packages/marketing/tests/marketing/services/intake-chat-kit";

const KEY = "demo-bakery/website";
const MIN = 60_000;

async function world(fails: number) {
  let left = 0;
  let closed = false;
  const heard: string[][] = [];
  const named: (string | undefined)[] = [];
  const team: string[] = [];
  const { chat } = await chatRig([(i) => {
    named.push(turnMessage());
    heard.push(i.state.turns.filter((t) => t.from === "client")
      .map((t) => t.text));
    if (left > 0) {
      left -= 1;
      throw new Error("the model gave nothing");
    }
    const n = i.state.turns.filter((t) => t.from === "client").length;
    return { say: `real answer ${n}`, floor: [], ready: false };
  }], undefined, { saying: turnSaying });
  await chat.start({ client: "demo-bakery", order: "j1",
    service: "website" });
  left = fails;
  const turns = async () => {
    const got = await chat.state(KEY);
    return got.ok ? got.record.turns : [];
  };
  let now = 1_000_000;
  const engine: DeskEngine = { turns: async () => [...await turns()],
    reply: async (_c, _s, text) => await chat.reply(KEY, text) as never,
    resume: async () => closed ? { ok: false, code: "closed",
      message: "the client has confirmed" }
      : await chat.resume(KEY) as never,
    start: async () => ({ ok: true }), upload: async () => ({ ok: true }) };
  const records = memoryRecords();
  const deskOf = (id: string, e: DeskEngine) => chatDesk({ records,
    engine: e, id, now: () => now,
    judge: async () => ({ check: false, more: false }),
    team: async (_c, _s, why) => { team.push(why); } });
  const desk = deskOf("w", engine);
  // the process dies as the refused turn returns: nothing is marked
  const crash = async (id: string, text: string) => {
    let died!: () => void;
    const dead = new Promise<void>((done) => { died = done; });
    const lost = deskOf("lost", { ...engine, reply: async (c, s, t, st, b,
      w2) => { await engine.reply(c, s, t, st, b, w2); died();
      return new Promise<never>(() => {}); } });
    await lost.post("demo-bakery", "website", { id, text });
    void lost.run("demo-bakery", "website");
    await dead;
  };
  const run = () => desk.run("demo-bakery", "website");
  const post = async (id: string, text: string) => {
    await desk.post("demo-bakery", "website", { id, text });
    await run();
  };
  // as the host does every few seconds: a word if due, then the turn
  const after = async (ms: number) => { now += ms; await desk.sweep(); };
  const said = async () => (await turns()).slice(1)
    .map((t) => `${t.from} ${t.text.split(" I like")[0]!.slice(0, 16)}`);
  const view = () => desk.view("demo-bakery", "website");
  const fail = (n: number) => { left = n; };
  const close = () => { closed = true; };
  const failed = async () => (await view()).extras
    .filter((e) => e.code === "failed").length;
  return { post, crash, after, said, view, team, tries: () => heard.length - 1,
    heard, named, fail, failed, close };
}

describe("a turn that failed", () => {
  it("is tried again in 5 s, and answered once", async () => {
    const w = await world(1);
    await w.post("m1", "We sell cakes");
    expect((await w.view()).busy).toBe(true);
    await w.after(4_000);
    expect(w.tries()).toBe(1);
    await w.after(1_000);
    expect(await w.said()).toEqual(["client We sell cakes",
      "agent real answer 1"]);
    expect((await w.view()).busy).toBe(false);
    expect(w.team).toEqual([]);
  });

  it("goes aside at the third try, answered at ten minutes", async () => {
    const w = await world(3);
    await w.post("m1", "We sell cakes");
    await w.after(5_000);
    await w.after(30_000);
    expect(w.tries()).toBe(3);
    expect(w.team).toHaveLength(1);
    await w.after(10 * MIN);
    expect(await w.said()).toEqual(["client We sell cakes",
      "agent real answer 1"]);
  });

  it("then keeps the shared clock, the team told once", async () => {
    const w = await world(Infinity);
    await w.post("m1", "We sell cakes");
    for (const ms of [5_000, 30_000]) await w.after(ms);
    expect(w.tries()).toBe(3);
    expect(w.team).toHaveLength(1);
    // never every five minutes: each step is due only on its minute
    let at = 0;
    for (const [due, n] of [[10, 4], [60, 5], [360, 6], [720, 7],
      [1080, 8], [1440, 9]] as const) {
      await w.after((due - at) * MIN - 1_000);
      expect(w.tries()).toBe(n - 1);
      await w.after(1_000);
      expect(w.tries()).toBe(n);
      at = due;
    }
    expect(w.team).toHaveLength(1);
    expect(await w.said()).toEqual(["client We sell cakes"]);
    // with no stock line in the record, the desk says it failed, once
    expect((await w.view()).extras.map((e) => e.code)
      .filter((c) => c !== "secret")).toEqual(["failed"]);
  });

  it("takes a newer message in and answers both at once", async () => {
    const w = await world(1);
    await w.post("m1", "We sell cakes");
    await w.post("m2", "And we deliver");
    expect(w.heard.at(-1)!.map((t) => t.split(" I like")[0]))
      .toEqual(["We sell cakes", "And we deliver"]);
    expect(await w.said()).toEqual(["client We sell cakes",
      "client And we deliver", "agent real answer 2"]);
    expect((await w.view()).busy).toBe(false);
  });

  it("never holds a newer message back once put aside", async () => {
    const w = await world(3);
    await w.post("m1", "We sell cakes");
    for (const ms of [5_000, 30_000]) await w.after(ms);
    await w.post("m2", "And we deliver");
    expect(await w.said()).toEqual(["client We sell cakes",
      "client And we deliver", "agent real answer 2"]);
    await w.after(10 * MIN);
    expect(w.tries()).toBe(5);
    expect((await w.view()).busy).toBe(false);
  });

  it("two put aside say so on one line, no more", async () => {
    const w = await world(Infinity);
    await w.post("m1", "ok");
    for (const ms of [5_000, 30_000]) await w.after(ms);
    await w.post("m2", "sorry, I was away");
    for (const ms of [5_000, 30_000]) await w.after(ms);
    expect(await w.failed()).toBe(1);
  });

  it("the line goes once a reply stands after those words", async () => {
    const w = await world(3);
    await w.post("m1", "ok");
    for (const ms of [5_000, 30_000]) await w.after(ms);
    expect(await w.failed()).toBe(1);
    await w.post("m2", "here is my logo");
    expect(await w.failed()).toBe(0);
    // nor does its own later try bring one back
    await w.after(10 * MIN);
    expect(await w.failed()).toBe(0);
  });

  it("no line follows an approval over words replied to", async () => {
    const w = await world(3);
    await w.post("m1", "ok");
    for (const ms of [5_000, 30_000]) await w.after(ms);
    await w.post("m2", "here is my logo");
    w.close();
    await w.after(10 * MIN);
    expect((await w.view()).busy).toBe(false);
    expect((await w.view()).extras).toEqual([]);
  });

  it("names the message a retry answers, a newer one anew", async () => {
    const w = await world(2);
    await w.post("m1", "We sell cakes");
    await w.after(5_000);
    expect(w.named.slice(-2)).toEqual([`${KEY}/m1`, `${KEY}/m1`]);
    await w.post("m2", "And we deliver");
    expect(w.named.at(-1)).toBe(`${KEY}/m2`);
  });

  it("after a crash at a refused turn, still answers it", async () => {
    const w = await world(1);
    await w.crash("m1", "We sell cakes");
    expect(await w.said()).toEqual(["client We sell cakes"]);
    await w.after(MIN + 1_000);
    expect(await w.said()).toEqual(["client We sell cakes",
      "agent real answer 1"]);
    expect((await w.view()).busy).toBe(false);
  });
});
