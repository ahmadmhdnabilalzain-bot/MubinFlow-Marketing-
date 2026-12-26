// The clock: a second reading that failed is tried again at 10 minutes,
// one hour, then six, with one row; an unanswered question about a
// picture goes to the account manager without anyone asking again.
import { describe, expect, it } from "vitest";
import {
  marketingConsentDue, marketingPrint, marketingReadSaid,
} from "../../../src/marketing";
import { CLIENT, picture, rig } from "./order-pictures-rig";

const AT = "2026-12-06T10:00:00.000Z";
const after = (min: number) =>
  new Date(Date.parse(AT) + min * 60_000).toISOString();

async function world() {
  const t = await rig();
  const bytes = picture("y.png", "testsrc", "900x600");
  await t.asked("picture", marketingPrint(bytes));
  const rows = async (start: string) => {
    const l = await t.r.ports.store.list(CLIENT, "alarm",
      (a) => a.subject.startsWith(start));
    return l.ok ? l.records.length : 0;
  };
  return { t, rows };
}

describe("the clock reads again", () => {
  it("at 10 minutes, 1 hour and 6 hours, with one row", async () => {
    const { t, rows } = await world();
    let calls = 0;
    let up = false;
    const ports = { ...t.r.ports, second: async () => {
      calls += 1;
      if (!up) throw new Error("down");
      return [{ picture: "*", says: "yes" as const, condition: false }];
    } };
    await marketingReadSaid(ports, { client: CLIENT, at: AT, words: "yes",
      chat: "intake-chat/website",
      first: [{ picture: "*", says: "yes" }] });
    const due = (min: number) =>
      marketingConsentDue(ports, CLIENT, after(min), 72);
    await due(9);
    expect(calls).toBe(1);
    await due(10);
    expect(calls).toBe(2);
    await due(69);
    expect(calls).toBe(2);
    await due(70);
    expect(calls).toBe(3);
    await due(429);
    expect(calls).toBe(3);
    up = true;
    await due(430);
    expect(calls).toBe(4);
    await due(2000);
    expect(calls).toBe(4);
    expect(await rows("consent words ")).toBe(1);
  });

  it("an unanswered question goes to the account manager", async () => {
    const { t, rows } = await world();
    await marketingConsentDue(t.r.ports, CLIENT,
      "2026-12-06T12:00:00.000Z", 72);
    expect(await rows("consent asks ")).toBe(0);
    await marketingConsentDue(t.r.ports, CLIENT,
      "2026-12-10T12:00:00.000Z", 72);
    await marketingConsentDue(t.r.ports, CLIENT,
      "2026-12-11T12:00:00.000Z", 72);
    expect(await rows("consent asks ")).toBe(1);
  });
});

describe("a refusal the net misses", () => {
  const WORDS = ["Her face stays private, thanks.",
    "I'd prefer that snap stayed between us.",
    "صورتها خلّوها بيننا", "الله يخليكم خلوها عندكم بس"];

  async function inUse(second: "no" | "not_mentioned" | null) {
    const t = await rig();
    const bytes = picture("y.png", "testsrc", "900x600");
    const file = await t.upload(bytes);
    await t.asked("picture", marketingPrint(bytes));
    await t.said("yes", "yes");
    const up = () => t.call({ do: "upload", name: "screen",
      shows: "their screen", file });
    expect((await up()).output.status).toBe("filed");
    await t.wrote("Noted.");
    const hear = (words: string) => t.said(words, "not_mentioned", "*",
      undefined, second);
    const rows = async () => {
      const l = await t.r.ports.store.list(CLIENT, "alarm",
        (a) => a.subject.startsWith("consent words "));
      return l.ok ? l.records.length : 0;
    };
    return { t, up, hear, rows };
  }

  it.each(WORDS)("the second seat hears it: %s", async (words) => {
    const x = await inUse("no");
    await x.hear(words);
    expect((await x.up()).output.status).toBe("refused");
    expect(await x.rows()).toBe(1);
  });

  it.each(WORDS)("with no second seat it is held: %s", async (words) => {
    const x = await inUse(null);
    await x.hear(words);
    expect((await x.up()).output.status).toBe("refused");
  });

  it("neither seat hears it: the use goes on", async () => {
    const x = await inUse("not_mentioned");
    await x.hear("See you on Sunday.");
    expect((await x.up()).output.status).toBe("filed");
  });
});

describe("what is paid for", () => {
  const counted = async () => {
    const { t } = await world();
    let calls = 0;
    const ports = { ...t.r.ports, second: async () => {
      calls += 1;
      return [{ picture: "*", says: "not_mentioned" as const,
        condition: false }];
    } };
    const read = (at: string, client = CLIENT) => marketingReadSaid(ports,
      { client, at, words: "Hello.", chat: "intake-chat/website",
        first: [{ picture: "*", says: "not_mentioned" }] });
    return { t, read, calls: () => calls };
  };

  it("the same words, question and pictures are bought once", async () => {
    const x = await counted();
    await x.read(AT);
    await x.read(after(5));
    expect(x.calls()).toBe(1);
  });

  it("a run killed after the answer, before the record, buys no second",
    async () => {
      const { t } = await world();
      let calls = 0;
      const second = async () => {
        calls += 1;
        return [{ picture: "*", says: "no" as const, condition: false }];
      };
      const store = t.r.ports.store;
      let dies = true;
      const ports = { ...t.r.ports, second, store: { ...store,
        create: (c: string, name: string, v: never) => {
          if (dies && name === "consent-read") throw new Error("killed");
          return store.create(c, name as never, v);
        } } };
      const read = () => marketingReadSaid(ports as never, { client: CLIENT,
        at: AT, words: "no", chat: "intake-chat/website",
        first: [{ picture: "*", says: "no" }] });
      await expect(read()).rejects.toThrow("killed");
      dies = false;
      await read();
      expect(calls).toBe(1);
    });

  it("nothing at stake: not read", async () => {
    const x = await counted();
    const l = await x.t.r.ports.store.list(CLIENT, "client-consent");
    if (!l.ok) throw new Error(l.message);
    const q = l.records[0]!;
    await x.t.r.ports.store.replace(CLIENT, "client-consent",
      { ...q.record, answer: "closed" }, q.version);
    await x.read(AT);
    expect(x.calls()).toBe(0);
  });
});
