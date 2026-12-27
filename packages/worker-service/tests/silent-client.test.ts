// A client who never answers, 40 days: silence still catches each post's
// own time; one who must say yes reads one line per post and no new date;
// a healthy one-at-a-time order raises no row.
import { describe, expect, it } from "vitest";
import { ORDER_KINDS, orderNet } from "../src/order-net";
import { booked, C } from "./booked-kit";
import { piece, rig } from "./schedule-kit";

const SILENT = 1e9;
type Run = Awaited<ReturnType<typeof booked>>;
const keys = (t: Run, part: RegExp) => t.msgs.filter((m) => part.test(m.key));
const MOVED = /\/moved\//;

describe.each([["by the month", false], ["one at a time", true]])(
  "a silent client, %s", (_name, oneByOne) => {
    it("who must say yes: one line a post, no new date", async () => {
      const t = await booked(oneByOne, SILENT, { regulated: true });
      const n = oneByOne ? 1 : 3;
      expect(keys(t, /\/waits$/)).toHaveLength(n);
      expect(keys(t, MOVED)).toEqual([]);
      for (const m of keys(t, /\/waits$/)) {
        expect(m.en).toContain("waits for your yes");
      }
      expect(t.pieces.length).toBeGreaterThan(0);
      expect(t.pieces.every((p: { moved?: number }) => !p.moved)).toBe(true);
    });
  });

describe("a silent client by the month, silence allowed", () => {
  it("is approved before each post's time, the earliest too", async () => {
    let done = false;
    let first = "";
    const t = await booked(false, SILENT, { held: "p1", step: 1,
      each: async (r) => {
      const rec = await r.state();
      if (done || !rec.making) return;
      done = true;
      first = rec.pieces.map((p: { publishAt: string }) =>
        p.publishAt).sort()[1];
      rec.making.deadline = new Date(Date.parse(first) + 3 * 86_400_000)
        .toISOString();
      await r.rec.put("social-order", `${C}/o1`, rec);
    } });
    expect(keys(t, MOVED)).toEqual([]);
    for (const id of ["p2", "p3"]) expect(t.day[id]).toBe(t.shown[id]);
    const p2 = t.pieces.find((p: { publishAt: string }) =>
      p.publishAt === first);
    expect(p2.approvedBy).toBe("silence");
    expect(Date.parse(p2.approvedAt)).toBeLessThan(Date.parse(first));
  });
});

describe("a healthy order, one at a time", () => {
  it("raises no row while each post waits its turn", async () => {
    const raised: string[] = [];
    let watched = false;
    await booked(true, 30, { after: async (r) => {
      const store = (r.e as any).host.ports.store;
      if (!watched) {
        watched = true;
        const create = store.create;
        store.create = async (c: string, col: string, row: any) => {
          if (col === "alarm") raised.push(`${r.now()} ${row.figures}`);
          return create(c, col, row);
        };
      }
      await orderNet(r.e, C, r.now());
    } });
    expect(raised).toEqual([]);
  });
});

describe("a film approved by silence that nobody watched", () => {
  it("is not given a new time aloud every day", async () => {
    const t = rig({ cfg: { campaign: false }, pieces: [piece({ aiMade: true,
      publishAt: "2026-12-23T08:00:00.000Z", media: [{ name: "a.mp4",
        contentType: "video/mp4", bytes: new Uint8Array(8).fill(1) }],
      approval: { how: "silence", at: "2026-12-22T08:00:00.000Z",
        fingerprint: "f1" } })] });
    for (let day = 21; day < 31; day++) {
      await t.tick(`2026-12-${day}T06:00:00.000Z`);
      await t.drain(`2026-12-${day}T06:00:00.000Z`);
    }
    const told = (await t.records.list<{ en: string }>("client-message"))
      .map((m) => m.value.en);
    const s = await t.records.get<{ held: object; sent: object }>(
      "schedule-order", "demo-bakery/o1");
    expect(Object.keys(s!.sent)).toEqual([]);
    expect(Object.keys(s!.held)).toContain("s1");
    expect(told.filter((x) => /new time/.test(x))).toEqual([]);
  });
});

describe("what the net waits for in a healthy order", () => {
  const now = Date.parse("2026-12-24T23:19:00Z");
  const held = (p: object, more: object[] = []) => ORDER_KINDS[
    "social-order"]!.held({ step: "paid", answerHours: null, pieces: [
    { id: "p3", status: "held", ...p }, ...more] } as never, now);
  const script = (status: string, more = {}) => ({ check: "script",
    scripting: { status, openedAt: "2026-12-24T23:00:00Z", ...more } });
  it("a script with the client is the client's turn", () => {
    expect(held(script("open"))).toEqual({ stuck: [],
      client: "2026-12-24T23:00:00Z" });
  });
  it("a passed piece waits its turn behind a change being made", () => {
    expect(held({ check: "passed" }, [{ id: "p2", status: "revising" }])
      .stuck).not.toContain("p3");
  });
});

describe("a silent client with a scheduling order", () => {
  it("has one row to remind them, not one for each order", async () => {
    const rows = new Set<string>();
    let watched = false;
    await booked(false, SILENT, { regulated: true, after: async (r) => {
      const store = (r.e as any).host.ports.store;
      if (!watched) {
        watched = true;
        const create = store.create;
        store.create = async (c: string, col: string, row: any) => {
          if (col === "alarm") rows.add(row.subject);
          return create(c, col, row);
        };
      }
      await orderNet(r.e, C, r.now());
    } });
    expect([...rows]).toEqual(["stands-still o1"]);
  });
});
