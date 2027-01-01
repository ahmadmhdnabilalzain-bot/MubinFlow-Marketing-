// LEDGER 5dp: the exact words a ruler's seat gets. Only the order's own,
// nothing false about what was written, each line dated and with its state.
import { describe, expect, it } from "vitest";
import { marketingWordsShown }
  from "../../../src/marketing/services/order-words";
import { marketingRulerWords }
  from "../../../src/marketing/services/talk-seen";

const HEAD = "The chat, whole, in order, each turn with who said it:";
const MARK = "[the client ordered this service again]";
const at = (d: number) => `2026-12-0${d}T09:00:00.000Z`;
const said = (text: string, d: number) =>
  ({ from: "client", text, at: at(d) });
type Db = Record<string, object[]>;
function store(db: Db) {
  const alarms: { subject: string; figures: string }[] = [];
  return { alarms, get: async () => ({ ok: false }),
    create: async (_c: string, _k: string, a: never) => {
      alarms.push(a); return { ok: true }; },
    list: async (_c: string, k: string, keep?: (r: never) => boolean) => ({
      ok: true, records: (db[k] ?? []).filter((r) => !keep
        || keep(r as never)).map((record) => ({ record })) }) };
}
const seen = (db: Db, of?: string, live: object[] = [], whole = false) =>
  marketingRulerWords(store(db) as never, "c1", of, {}, live as never,
    whole);

const chat = { order: "w2", service: "website", earlier: ["w1"], turns: [
  said("FIRST SITE", 1), said(MARK, 2), said("SECOND SITE", 3)] };
const TWO: Db = { job: [{ number: "J1", order: "w1", kind: "website" },
  { number: "J2", order: "w2", kind: "website" }],
"intake-chat": [chat] };

describe("the ruler of one order", () => {
  it("gets no turn of another, live or on file", async () => {
    expect(await seen(TWO, "w2", chat.turns)).toBe(
      `${HEAD}\n2026-12-03, Client (website): SECOND SITE\n`
      + "What stands now: 2026-12-03, Client (website): SECOND SITE");
  });
  it("is not told the client wrote nothing when they did", async () => {
    const db = { job: [...TWO["job"]!, { number: "J3", order: "w3" }],
      "intake-chat": [chat] };
    expect(await seen(db, "w3")).toBe(
      "The client has written nothing on this order.");
  });
});

describe("a rebought service whose older order left no record", () => {
  const old = { order: "w2", service: "website", turns: [said("OLD", 1),
    said(MARK, 2)] };
  it("says nothing was written on this order, not in the chat", async () => {
    for (const of of ["w2", undefined]) {
      expect(await seen({ job: [], "intake-chat": [old] }, of)).toBe(
        "The client has written nothing on this order.");
    }
  });
});

describe("what stands now", () => {
  const line = (text: string, d: number, state?: "open" | "done"
    | "refused") => ({ from: "client", text, at: at(d), state });
  it("names an open ask beside a newer done one", () => {
    const shown = marketingWordsShown({ several: false, loose: [],
      said: [line("ASK", 1, "open"), line("MADE", 2, "done"),
        line("NO", 3, "refused")] });
    expect(shown.slice(3)).toEqual([
      "What stands now: 2026-12-02, Client: MADE [done]",
      "Still open: 2026-12-01, Client: ASK [open]"]);
  });
});

const PORK: Db = { job: TWO["job"]!,
  "client-request": [{ order: "w1", wordsData: "never post pork",
    at: at(4) }],
  "support-entry": [{ message: "call me mornings", at: at(5) }] };

describe("a matter that names no job", () => {
  it("of a client with one order is that order's", async () => {
    const db = { job: [{ number: "J1", order: "w1" }],
      "client-request": PORK["client-request"]! };
    expect(await seen(db)).toBe(
      `${HEAD}\n2026-12-04, Client: never post pork\n`
      + "What stands now: 2026-12-04, Client: never post pork");
  });
  it("of one of several orders is held, one row", async () => {
    const s = store(PORK);
    await expect(marketingRulerWords(s as never, "c1", undefined))
      .rejects.toThrow(/which of the client's 2 orders cannot be told/);
    expect(s.alarms).toHaveLength(1);
  });
  it("that is the client's as a whole has each order headed", async () => {
    const one = "2026-12-04, Client: never post pork";
    expect(await seen(PORK, undefined, [], true)).toBe([HEAD,
      "Order w1:", one, `What stands now: ${one}`,
      "The client's words that name no order:",
      "2026-12-05, support-entry: call me mornings [open]"].join("\n"));
  });
});

it("says each line's state and what stands now", async () => {
  const req = (text: string, d: number, state: string) =>
    ({ order: "w1", wordsData: text, at: at(d), state });
  const db = { job: [{ number: "J1", order: "w1" }],
    "revision-order": [req("ADD GOLD", 1, "open"),
      req("ALL BLACK", 3, "declined")],
    "help-ticket": [{ jobNumber: "J1", words: "FIX LOGO", at: at(2),
      state: "closed" }] };
  expect(await seen(db, "w1")).toBe([HEAD,
    "2026-12-01, Client: ADD GOLD [open]",
    "2026-12-02, Client: FIX LOGO [done]",
    "2026-12-03, Client: ALL BLACK [refused]",
    "What stands now: 2026-12-02, Client: FIX LOGO [done]",
    "Still open: 2026-12-01, Client: ADD GOLD [open]"].join("\n"));
});

it("keeps no heading for words naming no order where there is one",
  async () => {
    const db = { job: [{ number: "J1", order: "w1" }],
      "support-entry": PORK["support-entry"]! };
    expect(await seen(db, "w1")).not.toContain("name no order");
  });
