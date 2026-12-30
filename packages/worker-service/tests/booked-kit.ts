// A three-post social order run on the order's tick with the real
// scheduling order beside it: what the client was told and what is booked.
import { fakeZernio } from "@payroll/marketing-connect-zernio";
import { gulfDay } from "../src/social-calendar";
import { ORDERS, schedulePorts } from "../src/schedule-ports";
import { runPostUnit, scheduleOrderJobs } from "../src/schedule-order";
import type { PieceState } from "../src/social-order-types";
import { SERVICE_DEFAULTS } from "../src/settings";
import { ACCOUNTS } from "./schedule-kit";
import { clientRecords } from "./client-records";
import { act, piece, rig, stub } from "./social-order-kit";

export const C = "demo-bakery";
export const DAYS = ["2026-12-30", "2027-01-06", "2027-01-13"];

/** A three-post order run to approval, each post answered `slow` hours
 * after it is shown, then booked by the real scheduling order. */
export type Extra = { held?: string; regulated?: boolean;
  /** The scheduler's own records, as it is built. */
  books?: (ports: any) => void;
  /** Hours between ticks. */
  step?: number;
  setup?: (s: ReturnType<typeof stub>) => void;
  each?: (r: ReturnType<typeof rig> & { s: ReturnType<typeof stub> },
    day: number) => Promise<void>;
  /** After the order and the scheduler, where the net looks. */
  after?: (r: ReturnType<typeof rig>) => Promise<void> };

export async function booked(oneByOne: boolean, slow: number, o: Extra = {}) {
  const s = stub({ senior: (p) => p.id === o.held ? ["too plain"] : [] },
    { oneByOne, count: 3, perPeriod: { static: 3 }, firstDay: DAYS[0]!,
      regulated: o.regulated ?? false });
  o.setup?.(s);
  const make = (i: number) => ({ ...piece(`p${i + 1}`), day: DAYS[i]! });
  s.ports.makeNext = async (_c, _o, n) => ({ ok: true, piece: make(n) });
  const r = Object.assign(rig(s), { s });
  await r.rec.put(ORDERS, `${C}/s1`, { profileId: "p1",
    platforms: ["instagram"], campaign: false, periodStart: "2026-12-01",
    periodDays: 30, contentOrder: "o1" });
  await r.rec.put("social-form", `${C}/o1`, { platforms: [{ platform:
    "instagram", handle: "" }], goal: "g", package: 1, answers: {} });
  const fake = fakeZernio(ACCOUNTS);
  const queue: unknown[] = [];
  const ports = await schedulePorts({ records: r.rec, http: fake.http,
    now: r.now, settings: { agencyAccountIds: ["ours1"], zernio: {
      keySecret: "k", redirectUrl: "https://app.example/l", live: true } },
    secrets: { get: async () => "sekret" }, files: { read: async () =>
      new Uint8Array(8).fill(3) },
    socialFacts: async () => ({ regulated: o.regulated ?? false }),
    maySpend: async () => ({ ok: true }),
    enqueue: async (u) => { queue.push(u.payload); } });
  const e = { records: r.rec, settings: SERVICE_DEFAULTS, owner: "t",
    ports: {}, host: { run: {}, ports: clientRecords(() => {}).ports }
  } as never;
  o.books?.((e as any).host.ports);
  const seen: Record<string, number> = {};
  const shown: Record<string, string> = {};
  let planned: Record<string, { publishAt: string }> = {};
  const step = o.step ?? 6;
  for (let h = 0; h < 24 * 40; h += step) {
    await r.tick();
    await o.each?.(r, Math.floor(h / 24));
    await scheduleOrderJobs(e, ports, C, r.now());
    // the worker sends what was queued; the publisher puts out what is due
    for (const u of queue.splice(0)) {
      await runPostUnit(e, ports, C, "s1", u as never, r.now());
    }
    for (const p of fake.posts.values()) {
      (p as { status: string }).status = "published";
    }
    await o.after?.(r);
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
    r.hours(step);
  }
  const moves = (await r.keys()).filter((k) => /^p\d\/moved\//.test(k));
  const at = await r.state();
  const sched = await r.rec.get<{ sent: object; reported?: string[] }>(
    "schedule-order", `${C}/s1`);
  const msgs = await r.msgs();
  const shownAt = Object.fromEntries(at.pieces.map(
    (p: PieceState) => [p.id, p.shownAt]));
  const books = (e as any).host.ports;
  return { sched, books, msgs, r, shown, moves, shownAt, pieces: at.pieces,
  deadline: at.making?.deadline, day: Object.fromEntries(Object.entries(planned)
    .map(([id, p]) => [id, gulfDay(p.publishAt)])) };
}
