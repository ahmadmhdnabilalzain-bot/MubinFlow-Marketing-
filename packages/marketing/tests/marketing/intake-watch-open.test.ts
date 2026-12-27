// The watch after a ruling reads the talk's own chat, buys nothing twice,
// comes back on the common clock, and one failing talk stops no other.
import { describe, expect, it } from "vitest";
import {
  marketingMemoryStore, marketingWatchAfter, type MarketingWatchAfter,
} from "../../src/marketing";
import {
  AR, AT, C, FIXED, SAFE, both, talkOf, turn,
} from "./intake-watch-after-kit";

const WEB = "Your website plan is with us.";
type Chat = { service: string; client?: string; road?: boolean;
  said?: string[] };

const chatOf = (c: Chat) => {
  const client = c.client ?? C;
  return { client, order: "o1", service: c.service, status: "open",
    scenario: null, floor: {}, brief: {}, ready: false, briefVersion: 0,
    study: null, startedAt: AT, uploads: [], benchmarks: [],
    ...(c.road === false ? {} : { safeRoad: { at: AT, reason: "a price",
      turn: (c.said?.length ?? 1), told: true } }),
    turns: [...(c.said ?? ["Is it 5,000?"]).map((x) => turn("client", x)),
      turn("agent", c.service === "website" ? WEB : SAFE)] };
};

async function world(chats: Chat[], o: { service?: string;
  fails?: (client: string) => boolean; clients?: string[];
  says?: string } = {}) {
  const store = marketingMemoryStore();
  const put = async (client: string, kind: string, rec: object) => {
    const w = await store.create(client, kind as never, rec as never);
    expect(w.ok ? "" : w.message).toBe("");
  };
  for (const client of o.clients ?? [C]) {
    await put(client, "consult", { ...talkOf(), client,
      ...(o.service ? { service: o.service } : {}) });
  }
  for (const c of chats) await put(c.client ?? C, "intake-chat", chatOf(c));
  const calls = { read: [] as string[], write: 0, lang: [] as string[] };
  const ports: MarketingWatchAfter = {
    watch: async (i) => {
      calls.read.push(i.reply);
      if (o.fails?.(i.turns[0]!.text)) throw new Error("no reading");
      const ok = i.reply === both(FIXED);
      return { ok, lost: false, reason: ok ? "" : "no",
        words: o.says ?? (ok ? "Yes." : "No.") };
    },
    write: async (i) => {
      calls.write += 1;
      calls.lang.push(i.lang);
      return { en: FIXED, ar: AR };
    } };
  let now = Date.parse(AT);
  const run = async (minutes = 1) => {
    now += minutes * 60_000;
    return marketingWatchAfter({ store,
      now: () => new Date(now).toISOString() }, ports);
  };
  const get = async (client = C) => {
    const t = await store.get(client, "consult", talkOf().id);
    const c = await store.list(client, "intake-chat");
    const a = await store.list(client, "alarm", (x) => x.kind === "talk-held"
      && x.answer === undefined && x.closedAt === undefined);
    if (!t.ok || !c.ok || !a.ok) throw new Error("unread");
    return { talk: t.record, alarms: a.records.length,
      chats: Object.fromEntries(c.records.map((x) => [x.record.service,
        x.record.turns.map((y) => y.text)])) };
  };
  return { store, run, get, calls };
}

describe("one order with two chats", () => {
  const both2 = [{ service: "website" }, { service: "paid-social" }];
  it("the talk reads and writes its own chat only", async () => {
    const w = await world(both2, { service: "paid-social" });
    await w.run();
    await w.run();
    const g = await w.get();
    expect(w.calls.read[0]).toBe(SAFE);
    expect(g.chats["paid-social"]!.at(-1)).toBe(FIXED);
    expect(g.chats["website"]!.at(-1)).toBe(WEB);
  });
  it("is held aloud where its chat is not there", async () => {
    const w = await world([{ service: "website" }],
      { service: "paid-social" });
    await w.run();
    const g = await w.get();
    expect([w.calls.read.length, w.calls.write, g.alarms]).toEqual([0, 0, 1]);
  });
  it("is held aloud where an old talk names no chat of two", async () => {
    const w = await world(both2);
    await w.run();
    expect([w.calls.read.length, (await w.get()).alarms]).toEqual([0, 1]);
  });
});

describe("a chat that is not on the safe road", () => {
  it("buys the line once, tells once, and sends it when the road opens",
    async () => {
      const w = await world([{ service: "website", road: false }]);
      for (let n = 0; n < 20; n += 1) await w.run();
      expect([w.calls.write, w.calls.read.length]).toEqual([1, 2]);
      let g = await w.get();
      expect([g.alarms, g.talk.acted]).toEqual([1, undefined]);
      const c = await w.store.get(C, "intake-chat", C);
      if (!c.ok) throw new Error(c.message);
      await w.store.replace(C, "intake-chat", { ...c.record, safeRoad:
        { at: AT, reason: "a price", turn: 1, told: true } }, c.version);
      await w.run();
      await w.run();
      g = await w.get();
      expect(g.chats["website"]!.filter((x) => x === FIXED)).toHaveLength(1);
      expect([w.calls.write, w.calls.read.length, g.alarms])
        .toEqual([1, 2, 0]);
      expect(g.talk.acted).toBeDefined();
    });
});

describe("a seat that gives nothing", () => {
  it("is asked again only on the common clock, and told once", async () => {
    let down = true;
    const w = await world([{ service: "website" }], { fails: () => down });
    for (let n = 0; n < 9; n += 1) await w.run();
    expect(w.calls.read).toHaveLength(1);
    expect((await w.get()).alarms).toBe(1);
    await w.run(2);
    expect(w.calls.read).toHaveLength(2);
    for (let n = 0; n < 20; n += 1) await w.run();
    expect(w.calls.read).toHaveLength(2);
    await w.run(30);
    expect(w.calls.read).toHaveLength(3);
    down = false;
    await w.run(360);
    await w.run(360);
    expect((await w.get()).talk.acted).toBeDefined();
    expect(w.calls.write).toBe(1);
  });
  it("stops no other client's talk", async () => {
    const other = "demo-bakery";
    const w = await world([{ service: "website", said: ["Down?"] },
      { service: "website", client: other, said: ["Is it 5,000?"] }],
    { clients: [C, other], fails: (first) => first === "Down?" });
    const r = await w.run();
    await w.run();
    expect(r.failed).toBe(1);
    expect((await w.get(other)).talk.acted).toBeDefined();
  });
});

describe("the client's language", () => {
  it("stays Arabic over a figure typed in Latin letters", async () => {
    const w = await world([{ service: "website",
      said: ["هل السعر خمسة آلاف؟", "5000 AED?"] }]);
    await w.run();
    await w.run();
    expect(w.calls.lang).toEqual(["ar"]);
  });
});

const LATE = 24 * 60 * 30;

describe("a chat handed to a person with no ruling to take", () => {
  const waiting = async (o: Parameters<typeof world>[1] = {}) => {
    const w = await world([{ service: "website" }], { ...o, clients: [] });
    return w;
  };
  const late = async (w: Awaited<ReturnType<typeof world>>) => {
    await w.run(LATE);
    await w.run();
  };
  it("is left alone until its time has passed", async () => {
    const w = await waiting();
    await w.run();
    expect([w.calls.write, w.calls.read.length]).toEqual([0, 0]);
  });
  it("gets one more message, of passed words, once, and a person is told",
    async () => {
      const w = await waiting();
      await late(w);
      await w.run(LATE);
      expect([w.calls.write, w.calls.read]).toEqual([1, [both(FIXED)]]);
      const c = await w.store.get(C, "intake-chat", C);
      if (!c.ok) throw new Error(c.message);
      expect(c.record.turns.map((x) => x.text).slice(2)).toEqual([FIXED]);
      expect(c.record.safeRoad?.passed).toMatchObject(
        { en: FIXED, by: "account-manager" });
      const a = await w.store.list(C, "alarm");
      expect(a.ok && a.records).toHaveLength(1);
    });
  it.each(["...", "-", "\u200B\u200B"])(
    "sends nothing on a watcher's %j", async (says) => {
      const w = await waiting({ says });
      await late(w);
      const c = await w.store.get(C, "intake-chat", C);
      expect(c.ok && c.record.safeRoad?.passed).toBeUndefined();
    });
  it("keeps the line and waits the clock where the watch gives nothing",
    async () => {
      let down = true;
      const w = await waiting({ fails: () => down });
      await late(w);
      expect([w.calls.write, w.calls.read.length]).toEqual([1, 1]);
      down = false;
      await w.run(10);
      expect([w.calls.write, w.calls.read.length]).toEqual([1, 2]);
    });
});
