// "Go on" that settles nothing: the same row comes back open, quoting it,
// once. A stop keeps its answer.
import { describe, expect, it } from "vitest";
import { holdRun } from "../src/order-held";
import type { OrderRecord } from "../src/order-kind";

const row = { order: "o1", matter: "wish-judge/p1", why: "p1 is held",
    to: "account-manager" as const,
  clock: true, at: "2026-12-21T08:00:00Z" };
type Alarm = { subject: string; answer?: object; closedAt?: string;
  figures?: string; history?: { answer?: object }[] };

function world() {
  const kept = new Map<string, Alarm>();
  const put = async (_c: string, _col: string, rec: Alarm) => {
    kept.set(`talk-held/${rec.subject}`, rec);
    return { ok: true };
  };
  const create = async (c: string, col: string, rec: Alarm) =>
    kept.has(`talk-held/${rec.subject}`)
      ? { ok: false, code: "exists" } : put(c, col, rec);
  const list = async (_c: string, _col: string, of: (a: Alarm) => boolean) =>
    ({ ok: true, records: [...kept.values()].filter(of)
      .map((record) => ({ record, version: 1 })) });
  const e = { host: { ports: { store: { create, replace: put, list,
    get: async (_c: string, _col: string, id: string) => kept.has(id)
      ? { ok: true, version: 1, record: kept.get(id) }
      : { ok: false, code: "not-found" } } } } } as never;
  const rec: Pick<OrderRecord, "held"> = {};
  const hold = (at: string) => holdRun(e, "demo-bakery", "o1", rec,
    { ok: false, code: "held", message: "", held: [row] }, at);
  const reply = (does: "go-on" | "stop", closedAt?: string) => {
    const a = kept.get(`talk-held/${rec.held![0]!.alarm}`)!;
    Object.assign(a, { answer: { reply: { do: does }, words: does,
      by: "account-manager" }, ...closedAt ? { closedAt } : {} });
  };
  const open = () => [...kept.values()]
    .filter((a) => !a.answer && !a.closedAt);
  return { e, hold, reply, rec, open, all: kept };
}

describe("a hold after go-on", () => {
  it.each([undefined, "2026-12-21T08:30:00.000Z"])(
    "reopens the one row, once (closed before: %s)", async (closed) => {
      const w = world();
      await w.hold("2026-12-21T08:00:00.000Z");
      const first = w.rec.held![0]!;
      w.reply("go-on", closed);
      await w.hold("2026-12-21T09:00:00.000Z");
      await w.hold("2026-12-21T15:00:00.000Z");
      expect(w.open()).toHaveLength(1);
      expect(w.all.size).toBe(1);
      expect(w.open()[0]!.figures).toContain('Answered before: "go-on"');
      expect(w.open()[0]!.history!.some((h) => h.answer)).toBe(true);
      // the same clock: its first time and count stand
      expect(w.rec.held![0]).toMatchObject({ since: first.since,
        tries: first.tries });
      expect(w.rec.held![0]!.alarm).toBe(w.open()[0]!.subject);
    });
  it("opens none after a stop", async () => {
    const w = world();
    await w.hold("2026-12-21T08:00:00.000Z");
    w.reply("stop");
    await w.hold("2026-12-21T09:00:00.000Z");
    expect(w.all.size).toBe(1);
  });
});

describe("an ordinary hold that comes back", () => {
  it("never has two open rows for one matter", async () => {
    const w = world();
    const plain = { order: "o1", matter: "logo/brief", why: "held",
    to: "account-manager" as const,
      at: "2026-12-21T08:00:00Z" };
    const rec: Pick<OrderRecord, "held"> = {};
    const hold = (at: string, more: object = {}) => holdRun(w.e,
      "demo-bakery", "o1", rec, { ok: false, code: "held", message: "",
        held: [{ ...plain, ...more }] }, at);
    const one = () => expect(w.open()).toHaveLength(1);
    await hold("2026-12-21T08:00:00.000Z");
    await hold("2026-12-21T09:00:00.000Z");
    one();
    // answered and released, then held again: a new row, the only open one
    Object.assign(w.open()[0]!, { answer: { words: "done",
      by: "account-manager" } });
    delete rec.held;
    await hold("2026-12-21T10:00:00.000Z");
    await hold("2026-12-21T11:00:00.000Z");
    one();
    // the row's words changed: the older open row closes itself
    await hold("2026-12-21T12:00:00.000Z",
      { at: "2026-12-21T12:00:00Z", history: true });
    one();
  });
});

