// The day the client is shown is the day the real scheduler books, one
// piece at a time and by the month (LEDGER 4wm, 4wr).
import { describe, expect, it } from "vitest";
import { marketingAnswerAlarm } from "@payroll/marketing/marketing";
import { fakeZernio } from "@payroll/marketing-connect-zernio";
import { gulfDay } from "../src/social-calendar";
import { ORDERS, schedulePorts } from "../src/schedule-ports";
import { scheduleOrderJobs } from "../src/schedule-order";
import type { PieceState, SocialPiece } from "../src/social-order-types";
import { SERVICE_DEFAULTS } from "../src/settings";
import { ACCOUNTS } from "./schedule-kit";
import { clientRecords } from "./client-records";
import { act, piece, rig, stub } from "./social-order-kit";

const C = "demo-bakery";
const DAYS = ["2026-12-30", "2027-01-06", "2027-01-13"];

/** A three-post order run to approval, each post answered `slow` hours
 * after it is shown, then booked by the real scheduling order. */
type Extra = { held?: string;
  setup?: (s: ReturnType<typeof stub>) => void;
  each?: (r: ReturnType<typeof rig>, day: number) => Promise<void> };

async function booked(oneByOne: boolean, slow: number, o: Extra = {}) {
  const s = stub({ senior: (p) => p.id === o.held ? ["too plain"] : [] },
    { oneByOne, count: 3, perPeriod: { static: 3 }, firstDay: DAYS[0]! });
  o.setup?.(s);
  const make = (i: number) => ({ ...piece(`p${i + 1}`), day: DAYS[i]! });
  s.ports.makeNext = async (_c, _o, n) => ({ ok: true, piece: make(n) });
  const r = rig(s);
  await r.rec.put(ORDERS, `${C}/s1`, { profileId: "p1",
    platforms: ["instagram"], campaign: false, periodStart: "2026-12-01",
    periodDays: 30, contentOrder: "o1" });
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
    await o.each?.(r, Math.floor(h / 24));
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
  const sched = await r.rec.get<{ sent: object; reported?: string[] }>(
    "schedule-order", `${C}/s1`);
  const msgs = await r.msgs();
  const shownAt = Object.fromEntries(at.pieces.map(
    (p: PieceState) => [p.id, p.shownAt]));
  return { sched, msgs, r, shown, moves, shownAt, pieces: at.pieces,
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
    const t = await booked(false, 0, { held: "p1" });
    expect(t.pieces[0].status).toBe("held");
    for (const id of ["p2", "p3"]) {
      expect(Date.parse(t.shownAt[id])).toBeLessThanOrEqual(
        Date.parse(t.deadline) + 6 * 3_600_000);
      expect(t.day[id]).toBe(t.shown[id]);
    }
    expect(t.moves).toEqual([]);
  });
});

describe("by the month, an animated post that will not render", () => {
  it("has one row like any held post, and goes out after go on", async () => {
    let fails = true;
    let asked = false;
    const t = await booked(false, 0, { setup: (s) => {
      const set = [1, 2, 3].map((i) => ({ ...piece(`p${i}`), ...(i === 2
        ? { kind: "reel", form: "motion", script: { en: "a", ar: "ب" } }
        : {}) }) as SocialPiece);
      s.facts.perPeriod = { static: 2, motion: 1 };
      s.ports.makePlan = async () => ({ ok: true, pieces: set });
      const film = async () => {
        if (fails) throw new Error("the render failed");
        return { ...set[1]!, files: ["p2.mp4"],
          film: { file: "p2.mp4", frames: 90 } };
      };
      s.ports.makeVideo = film;
      s.ports.remake = film;
    }, each: async (r, day) => {
      const p2 = (await r.state()).pieces.find(
        (p: PieceState) => p.id === "p2");
      if (day < 10 || asked || !p2?.talkHeld) return;
      asked = true;
      fails = false;
      expect(p2.talkHeld).toHaveLength(1);
      expect(await marketingAnswerAlarm((r.e as any).host.ports.store, C,
        "talk-held", p2.talkHeld[0].alarm, r.now(), "account-manager",
        { kind: "action", words: "Make it again.", goOn: true } as never))
        .toEqual({ ok: true });
    } });
    expect(asked).toBe(true);
    expect(t.pieces.map((p: PieceState) => p.status)).toEqual(["approved",
      "approved", "approved"]);
    expect(Object.keys(t.sched!.sent).sort()).toEqual(["p1", "p2", "p3"]);
    expect(t.sched!.reported?.sort()).toEqual(["p1", "p2", "p3"]);
  });
});

describe("by the month, a first day before the making deadline", () => {
  it("the wait ends in time: the earliest goes out on its own day",
    async () => {
      let first = "";
      let moved = false;
      const t = await booked(false, 0, { held: "p1", each: async (r) => {
        const rec = await r.state();
        if (moved || !rec.making) return;
        moved = true;
        // the makers' queue puts the deadline past the first post
        first = rec.pieces.map((p: PieceState) => p.publishAt!).sort()[1];
        rec.making.deadline = new Date(Date.parse(first) + 3 * 86_400_000)
          .toISOString();
        await r.rec.put("social-order", `${C}/o1`, rec);
      } });
      const p2 = t.pieces.find((p: PieceState) => p.publishAt === first);
      expect(p2?.status).toBe("approved");
      expect(Date.parse(p2.shownAt)).toBeLessThan(Date.parse(first));
      expect(t.moves).toEqual([]);
    });
});
