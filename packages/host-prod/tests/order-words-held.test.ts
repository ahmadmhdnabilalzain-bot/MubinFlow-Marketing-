// A ruling stopped for want of an order is held, not failed: it is looked
// at again on the talk's own times, one row says so, and the row closes
// when the order is in hand (LEDGER 5dp).
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, it, vi } from "vitest";
import type { ProdHost } from "../src/build";
import { forOrder, inChat, watchLostRulings }
  from "../src/order-words";
import { casedSeat } from "../../../tools/lib/ruling-case.mjs";
import { settle, talksAt } from "../../../tools/lib/talks.mjs";
import { freshDb, host } from "./kit";

type Talk = { state: string; calls?: { end?: string }[] };
const DAY = 24 * 3_600_000;
const at = (day: number) => () =>
  new Date(Date.parse("2026-12-20T10:00:00Z") + day * DAY).toISOString();

it("holds the ruling over three passes, one row, closed after",
  async () => {
    const real = await host(await freshDb()) as ProdHost;
    // the client's chat for the order, over the real store
    const chat = { client: "c1", order: "o1", service: "website",
      floor: {}, turns: [{ from: "client", text: "THEIR WORD",
        at: at(0)() }] };
    const store = new Proxy(real.ports.store, { get: (t, k) => k !== "list"
      ? Reflect.get(t, k) : (c: string, kind: string, keep?: never) =>
        kind === "intake-chat"
          ? Promise.resolve({ ok: true, records: [{ record: chat }] })
          : t.list(c, kind as never, keep) });
    const h = { ...real, ports: { ...real.ports, store } } as ProdHost;
    watchLostRulings(h, "op1");
    const home = talksAt(path.join(mkdtempSync(path.join(tmpdir(), "held-")),
      "talks.json")) as { talks: Talk[] };
    const got: string[] = [];
    const manager = casedSeat({ ask: async (q: string) => {
      got.push(q);
      return JSON.stringify({ stands: false, words: "Make it again." });
    } }, { job: "j1", role: "operations", step: "gate" });
    const spec = { id: "held/1", ...home, channel: "approval-return",
      client: "c1", opener: "creative-director", answerer: "copywriter",
      about: "The first line is too long.", rounds: 1,
      work: () => "The draft.", answer: "It stays as written.",
      read: async () => ({ settled: false, words: "Still too long." }),
      have: async () => JSON.stringify({ confirmed: true, words: "I have "
        + "it." }),
      rule: async () => manager.ask("Does the work stand?") };
    const rows = async () => {
      const got = await h.ports.store.list("op1", "alarm");
      return got.ok ? got.records.map((r) => r.record as
        { closedAt?: string }) : [];
    };
    for (const day of [1, 2, 3]) {
      await settle(home.talks, spec, at(day)).catch(() => undefined);
      expect(home.talks[0]!.state).not.toBe("confirmed");
    }
    expect(got).toEqual([]);
    expect(home.talks[0]!.calls?.filter((c) => c.end === "failed"))
      .toEqual([]);
    expect((await rows()).filter((r) => !r.closedAt)).toHaveLength(1);
    await forOrder(h, "c1", "o1", "website",
      () => settle(home.talks, spec, at(9)));
    expect(got[0]).toContain("THEIR WORD");
    await vi.waitFor(async () => expect((await rows())
      .filter((r) => !r.closedAt)).toEqual([]));
  }, 120_000);

it("goes on by itself once the client's order is there, and the row closes",
  async () => {
    const real = await host(await freshDb()) as ProdHost;
    const chats: object[] = [];
    const store = new Proxy(real.ports.store, { get: (t, k) => k !== "list"
      ? Reflect.get(t, k) : (c: string, kind: string, keep?: never) =>
        kind === "intake-chat" ? Promise.resolve({ ok: true,
          records: chats.map((record) => ({ record })) })
          : t.list(c, kind as never, keep) });
    const h = { ...real, ports: { ...real.ports, store } } as ProdHost;
    const home = talksAt(path.join(mkdtempSync(path.join(tmpdir(), "came-")),
      "talks.json")) as { talks: Talk[] };
    const got: string[] = [];
    const manager = casedSeat({ ask: async (q: string) => {
      got.push(q);
      return JSON.stringify({ stands: false, words: "Make it again." });
    } }, { role: "operations", step: "gate" });
    const spec = { id: "came/1", ...home, channel: "approval-return",
      client: "c1", opener: "creative-director", answerer: "copywriter",
      about: "The first line is too long.", rounds: 1,
      work: () => "The draft.", answer: "It stays as written.",
      read: async () => ({ settled: false, words: "Still too long." }),
      have: async () => JSON.stringify({ confirmed: true, words: "I have "
        + "it." }),
      rule: async () => manager.ask("Does the work stand?") };
    // the same call every pass: only the records change
    const pass = (day: number) => inChat(h, "c1", { service: "website" },
      () => settle(home.talks, spec, at(day))).catch(() => undefined);
    const open = async () => {
      const l = await h.ports.store.list("c1", "alarm");
      return l.ok ? l.records.filter((r) =>
        !(r.record as { closedAt?: string }).closedAt).length : -1;
    };
    for (const day of [1, 2, 3]) await pass(day);
    expect([got.length, await open()]).toEqual([0, 1]);
    chats.push({ client: "c1", order: "o1", service: "website", floor: {},
      turns: [{ from: "client", text: "THEIR WORD", at: at(4)() }] });
    await pass(9);
    expect(got[0]).toContain("THEIR WORD");
    await vi.waitFor(async () => expect(await open()).toBe(0));
  }, 120_000);
