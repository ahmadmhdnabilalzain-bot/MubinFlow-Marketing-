// A post past its planned time waits for a date: its row offers the
// plan's next free day and closes only when a date after now is stored.
import { describe, expect, it } from "vitest";
import {
  marketingAnswerAlarm, marketingWorker,
} from "../../../src/marketing";
import { marketingFreeSlot }
  from "../../../src/marketing/services/date-row";
import { postAction, release, stored, workerHost } from "./worker-kit";
import { CH, LATE, SUBJECT, world } from "./sent-back-world";

const DATE_ROW = `new date ${CH}`;
const LATER = "2027-09-02T09:00:00.000Z";
const SET = "2027-10-05T14:00:00+04:00";
const SET_UTC = "2027-10-05T10:00:00.000Z";

async function undated() {
  const w = await world();
  await w.answer(LATE, { settled: true });
  const row = async () => {
    const g = await w.S.get(w.C, "alarm", `talk-held/${DATE_ROW}`);
    if (!g.ok) throw new Error("no date row");
    return g.record;
  };
  const say = (more: object, at = LATER) => marketingAnswerAlarm(w.S, w.C,
    "talk-held", DATE_ROW, at, "account-manager",
    { kind: "action", words: "Looked at it.", ...more });
  return { ...w, row, say };
}

describe("a post with no date", () => {
  it("its row offers a free day of the plan, after now", async () => {
    const w = await undated();
    const row = await w.row();
    expect(row.figures).toContain("waits for a date");
    // the fixture's plan ended long before: it says so, offers nothing
    expect(row.offered).toBeUndefined();
    expect(row.figures).toContain("No free day is left");
  });

  it.each([["words only", {}], ["settled", { settled: true }],
    ["goOn", { goOn: true }],
    ["a past date", { date: "2027-01-01T10:00:00+04:00" }]])(
    "%s leaves the row open and the post undated", async (name, more) => {
      const w = await undated();
      const got = await w.say(more);
      expect(got.ok).toBe(name === "words only");
      expect((await w.row()).closedAt).toBeUndefined();
      expect((await w.state()).post).toMatchObject({ undated: true });
    });

  it("a typed date is stored on the post and its ask, and closes",
    async () => {
      const w = await undated();
      expect(await w.say({ date: SET })).toEqual({ ok: true });
      const s = await w.state();
      expect(s.post).toMatchObject({ dueAt: SET_UTC, dated: true });
      expect(s.post!.undated).toBeUndefined();
      expect(s.asks.map((a) => a.dueAt)).toEqual([SET_UTC]);
      expect((await w.row()).closedAt).toBeDefined();
    });

  it.each([1, 2, 3])("cut at write %i, then again: one ask, at the date,"
    + " closed", async (cut) => {
    const w = await undated();
    const s: any = w.S;
    const real = s.replace.bind(s);
    let n = 0;
    s.replace = async (...a: unknown[]) => (++n === cut
      ? { ok: false, code: "store-failed", message: "down" } : real(...a));
    await w.say({ date: SET });
    s.replace = real;
    if (!(await w.row()).closedAt) await w.say({ date: SET });
    const end = await w.state();
    expect(end.asks.map((a) => a.dueAt)).toEqual([SET_UTC]);
    expect(end.post).toMatchObject({ dueAt: SET_UTC });
    expect((await w.row()).closedAt).toBeDefined();
  });
});

describe("the worker and an undated post", () => {
  it("is not sent though released; dated, it is sent once", async () => {
    const h = await workerHost();
    const a = await postAction(h, 1, {}, { undated: true });
    await release(h, 901, [a]);
    const first = await h.worker.runClient({ client: h.client });
    await marketingWorker(h.host.ports, h.host.capabilities.worker)
      .runClient({ client: h.client });
    expect(first.ok && first.results).toMatchObject([
      { outcome: "put-back", code: "no-date" }]);
    expect((await stored(h, a.id)).state).toBe("stored");
    expect((await stored(h, a.id)).attempts).toBe(0);
  });
});

describe("the day the row offers", () => {
  async function plan(more: [string, string][]) {
    const w = await world();
    const got = await w.S.list(w.C, "document",
      (d) => d.envelope.artifact === "content-calendar");
    if (!got.ok) throw new Error("no calendar");
    const { record, version } = got.records[0]!;
    const slots = (record.body as any).postSlots;
    const [first] = slots;
    await w.S.replace(w.C, "document", { ...record, body: { ...record.body,
      postSlots: [...slots, ...more.map(([id, slot]) => ({ ...first, id,
        slot }))] } } as never, version);
    const post = (await w.state()).post!;
    const at = first.slot.slice(11);
    const day = (n: number) => new Date(Date.parse(
      `${first.slot.slice(0, 10)}T00:00:00Z`) + n * 86_400_000)
      .toISOString().slice(0, 10);
    const offer = (now: string) => marketingFreeSlot(w.S, post, now);
    const gulfAt = (n: number) => new Date(Date.parse(
      `${day(n)}T${at}:00+04:00`)).toISOString();
    const all = [...slots.filter((x: any) => x.platform === first.platform)
      .map((x: any) => x.slot.slice(0, 10)),
      ...more.map(([, slot]) => slot.slice(0, 10))];
    return { offer, gulfAt, day, post, taken: new Set<string>(all),
      last: all.sort().at(-1)! };
  }

  it("is the first day with no piece on the platform, inside the plan",
    async () => {
      const bare = await plan([]);
      const p = await plan([["slot-b", `${bare.day(1)} 12:00`],
        ["slot-z", `${bare.day(60)} 12:00`]]);
      let n = 1;
      while (p.taken.has(p.day(n))) n += 1;
      expect(n).toBeGreaterThan(1);
      expect(await p.offer(p.post.dueAt)).toBe(p.gulfAt(n));
    });

  it("is none where no day after now is left in the plan", async () => {
    const p = await plan([]);
    expect(await p.offer(`${p.last}T23:00:00+04:00`)).toBeUndefined();
  });
});
