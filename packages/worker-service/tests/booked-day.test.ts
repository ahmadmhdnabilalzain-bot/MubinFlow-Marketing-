// The day the client is shown is the day the real scheduler books, one
// piece at a time and by the month (LEDGER 4wm, 4wr).
import { describe, expect, it } from "vitest";
import { fakeZernio } from "@payroll/marketing-connect-zernio";
import { gulfDay } from "../src/social-calendar";
import { ORDERS, schedulePorts } from "../src/schedule-ports";
import { scheduleOrderJobs } from "../src/schedule-order";
import type { PieceState } from "../src/social-order-types";
import { SERVICE_DEFAULTS } from "../src/settings";
import { ACCOUNTS } from "./schedule-kit";
import { clientRecords } from "./client-records";
import { act, piece, rig, stub } from "./social-order-kit";

const C = "demo-bakery";
const DAYS = ["2026-12-30", "2027-01-06", "2027-01-13"];

/** A three-post order run to approval, each post answered `slow` hours
 * after it is shown, then booked by the real scheduling order. */
async function booked(oneByOne: boolean, slow: number,
  held = "") {
  const s = stub({ senior: (p) => p.id === held ? ["too plain"] : [] },
    { oneByOne, count: 3, perPeriod: { static: 3 }, firstDay: DAYS[0]! });
  const make = (i: number) => ({ ...piece(`p${i + 1}`), day: DAYS[i]! });
  s.ports.makeNext = async (_c, _o, n) => ({ ok: true, piece: make(n) });
  const r = rig(s);
  await r.rec.put(ORDERS, `${C}/s1`, { profileId: "p1",
    platforms: ["instagram"], campaign: false, periodStart: "2026-12-01",
    periodDays: 90, contentOrder: "o1" });
  await r.rec.put("social-form", `${C}/o1`, { platforms: [{ platform:
    "instagram", handle: "" }], goal: "g", package: 1, answers: {} });
  const fake = fakeZernio(ACCOUNTS);
  const ports = await schedulePorts({ records: r.rec, http: fake.http,
    now: r.now, settings: { agencyAccountIds: ["ours1"], zernio: {
      keySecret: "k", redirectUrl: "https://app.example/l", live: true } },
    secrets: { get: async () => "sekret" }, files: { read: async () =>
      new Uint8Array(8).fill(3) },
    socialFacts: async () => ({ regulated: false }),
    maySpend: async () => ({ ok: true }), enqueue: async () => {} });
  const e = { records: r.rec, settings: SERVICE_DEFAULTS, owner: "t",
    ports: {}, host: { run: {}, ports: clientRecords(() => {}).ports }
  } as never;
  const seen: Record<string, number> = {};
  const shown: Record<string, string> = {};
  let planned: Record<string, { publishAt: string }> = {};
  for (let h = 0; h < 24 * 40; h += 6) {
    await r.tick();
    await scheduleOrderJobs(e, ports, C, r.now());
    planned = (await r.rec.get<{ planned: typeof planned }>(
      "schedule-order", `${C}/s1`))?.planned ?? {};
    for (const p of (await r.state()).pieces as PieceState[]) {
      // the day the client's page says, for every post they were shown
      if (p.shownAt) shown[p.id] = p.day;
      if (p.status !== "waiting") continue;
      if (h - (seen[p.id] ??= h) >= slow) {
        act(s, { piece: p.id, kind: "approve" });
      }
    }
    r.hours(6);
  }
  const moves = (await r.keys()).filter((k) => /^p\d\/moved\//.test(k));
  const at = await r.state();
  return { shown, moves, shownAt: Object.fromEntries(at.pieces.map(
    (p: PieceState) => [p.id, p.shownAt])), pieces: at.pieces,
  deadline: at.making?.deadline, day: Object.fromEntries(Object.entries(planned)
    .map(([id, p]) => [id, gulfDay(p.publishAt)])) };
}

describe("the day shown is the day booked", () => {
  it.each([["one at a time", true], ["by the month", false]])(
    "%s, answered at once", async (_name, oneByOne) => {
      const t = await booked(oneByOne, 0);
      expect(Object.keys(t.day)).toHaveLength(3);
      expect(t.day).toEqual(t.shown);
    });

  it("one at a time, answered after the day has passed: one new day",
    async () => {
      const t = await booked(true, 24 * 10);
      expect(Object.keys(t.day)).toHaveLength(3);
      expect(t.day).toEqual(t.shown);
      // each late yes: one new day, told once
      expect(t.moves).toEqual(["p1/moved/1", "p2/moved/1",
        "p3/moved/1"].filter((k) => t.moves.includes(k)));
      expect(t.moves.length).toBeGreaterThan(0);
    });
});

describe("by the month, one post held from day 0", () => {
  it("the rest are shown at the making deadline, and each still goes out "
    + "on its own day, the earliest too", async () => {
    const t = await booked(false, 0, "p1");
    expect(t.pieces[0].status).toBe("held");
    for (const id of ["p2", "p3"]) {
      expect(Date.parse(t.shownAt[id])).toBeLessThanOrEqual(
        Date.parse(t.deadline) + 6 * 3_600_000);
      expect(t.day[id]).toBe(t.shown[id]);
    }
    expect(t.moves).toEqual([]);
  });
});
