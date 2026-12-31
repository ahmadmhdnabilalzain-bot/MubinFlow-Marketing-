// A silent or refusing seat is no try of a turn (LEDGER 5bz): the real
// desk over the real intake chat. The words are asked again on the
// shared quiet clock, all together, with no act of the client; the chat
// files the team's one row itself, so the desk tells nobody twice.
import { describe, expect, it } from "vitest";
import { memoryRecords } from "@payroll/marketing-worker-service";
import { chatDesk, type DeskEngine } from "../src/server/chat-desk";
import {
  accountFault, noAnswer,
} from "../../../tools/lib/seat-silence.mjs";
import { turnSaying } from "../../../tools/lib/turn-stop.mjs";
import { chatRig } from
  "../../../packages/marketing/tests/marketing/services/intake-chat-kit";

const KEY = "demo-bakery/website";
const CLIENT = "demo-bakery";
const MIN = 60_000;

async function world(fault: () => Error, single = false) {
  let down = 0, asks = 0;
  const team: string[] = [];
  const { r, chat } = await chatRig([(i) => {
    asks += 1;
    if (down > 0) { down -= 1; throw fault(); }
    const said = i.state.turns.filter((t) => t.from === "client");
    return { say: `real answer ${said.length}`, floor: [], ready: false };
  }], undefined, { saying: turnSaying });
  await chat.start({ client: CLIENT, order: "j1", service: "website" });
  const turns = async () => {
    const got = await chat.state(KEY);
    return got.ok ? got.record.turns : [];
  };
  let now = Date.parse("2026-12-30T08:00:00Z");
  const engine: DeskEngine = { turns: async () => [...await turns()],
    reply: async (_c, _s, text) => await chat.reply(KEY, text) as never,
    resume: async () => await chat.resume(KEY) as never,
    start: async () => ({ ok: true }), upload: async () => ({ ok: true }),
    oneByOne: () => single };
  const desk = chatDesk({ records: memoryRecords(), engine, id: "w",
    now: () => now, judge: async () => ({ check: false, more: false }),
    team: async (_c, _s, why) => { team.push(why); } });
  const post = async (id: string, text: string) => {
    await desk.post(CLIENT, "website", { id, text });
    await desk.run(CLIENT, "website");
  };
  const after = async (ms: number) => { now += ms; await desk.sweep(); };
  const said = async () => (await turns()).slice(1)
    .map((t) => `${t.from} ${t.text.split(" I like")[0]!.slice(0, 16)}`);
  const view = () => desk.view(CLIENT, "website");
  const rows = async () => {
    const l = await r.ports.store.list(CLIENT, "alarm", () => true);
    return l.ok ? l.records.map((x) => x.record) : [];
  };
  const lines = async () => (await view()).extras
    .flatMap((x) => x.code ?? []);
  return { post, after, said, view, rows, lines, team,
    asks: () => asks, silent: (n: number) => { down = n; } };
}

describe("a silent seat at the desk", () => {
  it("is asked on the quiet clock, never by the short tries",
    async () => {
      const w = await world(() => noAnswer("quiet"));
      w.silent(9);
      await w.post("m1", "We sell cakes");
      expect(w.asks()).toBe(2); // the opening turn, then this one
      expect(await w.view()).toMatchObject({ busy: true, quiet: true });
      await w.after(5_000);
      await w.after(30_000);
      expect(w.asks()).toBe(2);
      await w.after(10 * MIN);
      expect(w.asks()).toBe(3);
      expect(await w.rows()).toEqual([]);
      await w.after(50 * MIN);
      expect(w.asks()).toBe(4);
      expect(await w.rows()).toHaveLength(1);
      expect(w.team).toEqual([]);
      expect(await w.lines()).not.toContain("failed");
    });

  it("takes all the words together, oldest first, and answers them",
    async () => {
      const w = await world(() => noAnswer("quiet"));
      w.silent(2);
      await w.post("m1", "We sell cakes");
      await w.post("m2", "And bread");
      await w.after(10 * MIN);
      expect(await w.said()).toEqual(["client We sell cakes",
        "client And bread", "agent real answer 2"]);
      expect(await w.view()).toMatchObject({ busy: false });
      expect(w.team).toEqual([]);
    });

  it("a refused key: one row at once, none from the desk", async () => {
    const w = await world(() => accountFault("refused"));
    w.silent(1);
    await w.post("m1", "We sell cakes");
    expect(await w.rows()).toHaveLength(1);
    expect(w.team).toEqual([]);
    await w.after(10 * MIN);
    expect((await w.rows())[0]!.closedAt).toBeDefined();
    expect(await w.view()).toMatchObject({ busy: false });
  });

  it("shows each new message is in, and no retry does", async () => {
    const w = await world(() => noAnswer("quiet"));
    w.silent(20);
    const one = ["still-working"];
    await w.post("m1", "We sell cakes");
    expect(await w.lines()).toEqual(one);
    for (const ms of [10, 50, 360]) await w.after(ms * MIN);
    expect(await w.lines()).toEqual(one);
    await w.post("m2", "Hello?");
    expect(await w.lines()).toEqual([...one, ...one]);
    await w.after(6 * 60 * MIN);
    expect(await w.lines()).toEqual([...one, ...one]);
    await w.post("m3", "Still there?");
    expect(await w.lines()).toEqual([...one, ...one, ...one]);
  });

  it("one reply at a time: a sign, and no asking off the clock",
    async () => {
      const w = await world(() => noAnswer("quiet"), true);
      w.silent(9);
      await w.post("m1", "We sell cakes");
      await w.post("m2", "Hello?");
      expect(await w.lines()).toEqual(["still-working",
        "still-working"]);
      const asked = w.asks();
      for (let i = 0; i < 4; i++) await w.after(5_000);
      expect(w.asks()).toBe(asked);
    });
});
