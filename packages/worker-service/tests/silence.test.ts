import { randomUUID } from "node:crypto";
import {
  marketingIsPieceDocument, marketingSilenceVerdict,
} from "@payroll/engine/marketing";
import { marketingPieceIdOf } from "@payroll/marketing/marketing";
import { drive } from "@payroll/marketing-pilot";
import { describe, expect, it } from "vitest";
import { planned } from
  "../../marketing/tests/marketing/services/w1-kit";
import { seedClient } from "../../pilot/src/seed";
import { answerAll } from "../../pilot/tests/kit";
import { memoryRecords } from "../src/records";
import { pilotHost } from "../src/pilot-host";
import { createService } from "../src/service";
import { isFinalPreview } from "../src/silence";
import {
  addClient, decisionsOf, fakeJobs, movingClock, open, tickUntilQuiet,
} from "./kit";

const CLIENT = "demo-bakery";
const NOW = "2026-12-07T09:00:00.000Z";
type Decs = ReturnType<typeof decisionsOf>["decisions"];

/** A pilot whose client has approved its plan and every document before
 * the pieces: the person's part is played by the decisions file, as the
 * pilot's own proofs play it, and the pieces then wait for the client. */
async function atThePieces(regulated: boolean) {
  const c = movingClock(NOW);
  const p = await open({ clock: c.clock });
  const profile = regulated ? { profile: { regulated: { verdict:
    "regulated", value: true, source: "client-stated", sectors: [],
    decidedAt: "2026-12-06T08:00:00Z" } } } : {};
  const d = (have: Decs) => decisionsOf({ decisions: have,
    choices: { settings: { arabicCheck: false }, ...profile } });
  const s = await seedClient(p, d([]));
  if (!s.ok) throw new Error(s.message);
  await planned({ ports: p.ports } as never);
  let have: Decs = [];
  for (let i = 0; i < 14; i += 1) {
    const stop = await drive(p, d(have));
    const more = answerAll(stop.waiting.filter((x) =>
      !marketingIsPieceDocument(x.artifact)), have);
    if (more.length === have.length) break;
    have = more;
  }
  return { p, c };
}

const piece = async (p: Awaited<ReturnType<typeof open>>) => {
  const l = await p.ports.store.list(CLIENT, "document");
  const r = (l.ok ? l.records : []).find((x) =>
    x.record.envelope.artifact === "design-deliverable");
  return r?.record.envelope;
};

const service = (p: Awaited<ReturnType<typeof open>>, rec =
  memoryRecords()) => ({ rec, s: createService({ host: pilotHost(p),
  jobs: fakeJobs().ports, records: rec }) });

describe("silence approves a piece", () => {
  it("after the client's window, by the rule, and the client is told",
    async () => {
      const { p, c } = await atThePieces(false);
      const { rec, s } = service(p);
      expect((await piece(p))?.clientApproval).toBeUndefined();
      await s.tick();
      c.hours(23);
      expect((await s.tick()).silence).toEqual([]);
      // the client asks that silence never approve: 33 hours change nothing
      await rec.put("client-rules", CLIENT, { silenceHours: "never" });
      c.hours(10);
      expect((await s.tick()).silence).toEqual([]);
      expect((await piece(p))?.clientApproval).toBeUndefined();
      // back to the first window of 48 hours (4ft); 24 is lifted to it
      c.hours(16);
      await rec.put("client-rules", CLIENT, { silenceHours: 24 });
      const r = await s.tick();
      expect(r.silence.length).toBeGreaterThan(0);
      expect(r.silence.every((x) => x.kind === "client-approve"
        && x.window === 48 && x.hours > 48)).toBe(true);
      expect(r.silence.some((x) => x.artifact === "design-deliverable"))
        .toBe(true);
      const e = await piece(p);
      expect(e?.clientApproval?.name).toBe("Silence rule");
      expect(e?.clientApproval?.proof).toMatch(
        /^approved-by-silence: window 48 h, waited 49 h$/);
      const told = await p.ports.notify.list(CLIENT, { kind: "user",
        userId: "u-owner-1", role: "client-owner" });
      expect(told.ok && told.items.some((i) => i.kind === "to-read"))
        .toBe(true);
      const trail = await p.ports.audit.list(CLIENT);
      expect(trail.ok && trail.entries.some((x) => x.kind === "move"
        && x.who.kind === "agent")).toBe(true);
      // the next tick lets the document go on, still by the same rule
      await s.tick();
      expect((await piece(p))?.status).toBe("released");
      await p.close();
    }, 300_000);

  it("4ft: after a revision the final preview has 24 h, not 48",
    async () => {
      const { p, c } = await atThePieces(false);
      const { s } = service(p);
      const l = await p.ports.store.list(CLIENT, "document");
      const docs = (l.ok ? l.records : []).filter((x) =>
        marketingIsPieceDocument(x.record.envelope.artifact));
      for (const d of docs) {
        const r = await p.ports.store.create(CLIENT, "client-change", {
          id: randomUUID(), client: CLIENT, by: { userId: "u-owner-1",
            name: "Owner", role: "client-owner" },
          about: { type: "piece", post: marketingPieceIdOf(CLIENT,
              d.record.key, "slot"),
            action: randomUUID() },
          revision: "minor", wordsData: "colour", at: NOW } as never);
        expect(r.ok, JSON.stringify(r)).toBe(true);
      }
      await s.tick();
      c.hours(23);
      expect((await s.tick()).silence).toEqual([]);
      c.hours(2);
      const r = await s.tick();
      expect(r.silence.length).toBeGreaterThan(0);
      expect(r.silence.every((x) => x.window === 24)).toBe(true);
      await p.close();
    }, 300_000);

  it("never for a client whose public pieces a person releases",
    async () => {
      const { p, c } = await atThePieces(true);
      const { s } = service(p);
      await s.tick();
      c.hours(500);
      const r = await s.tick();
      expect(r.silence).toEqual([]);
      expect((await piece(p))?.clientApproval).toBeUndefined();
      await p.close();
    }, 300_000);

  it("never for the recommendation, the budget or the plan",
    async () => {
      const c = movingClock(NOW);
      const p = await open({ clock: c.clock });
      await addClient(p, CLIENT);
      await addClient(p, "demo-florist");
      const { s, rec } = service(p);
      await tickUntilQuiet(s);
      const st = await rec.get<{ why: string }>("client-status", CLIENT);
      expect(st?.why).toBe("waiting for a person");
      c.hours(400);
      const r = await s.tick();
      expect(r.silence).toEqual([]);
      for (const k of [CLIENT, "demo-florist"]) {
        const l = await p.ports.store.list(k, "document");
        expect(l.ok && l.records.filter((x) =>
          x.record.envelope.clientApproval !== undefined).length).toBe(0);
      }
      await p.close();
    }, 240_000);
});

describe("4ft: which preview is the final one", () => {
  const step = (version: number, key = "k1") => ({ artifact:
    "design-deliverable", version, key, kind: "client-approve" }) as never;
  const none = { posts: new Set<string>(), built: new Map<string, number>() };
  it("a revised post, or a later version of what it was built from", () => {
    expect(isFinalPreview(step(1), none)).toBe(false);
    expect(isFinalPreview(step(1), { ...none,
      posts: new Set(["k1"]) })).toBe(true);
    const built = new Map([["design-deliverable", 1]]);
    expect(isFinalPreview(step(1, "k2"), { ...none, built })).toBe(false);
    expect(isFinalPreview(step(2, "k2"), { ...none, built })).toBe(true);
  });
});

describe("4rm: silence never approves a website delivery", () => {
  const facts = (artifact: string, window: number | "never" = 48) => ({
    artifact, step: "client-approve" as const, regulated: false,
    shownAt: "2026-11-01T00:00:00.000Z", now: "2026-12-07T09:00:00.000Z",
    window, stage: "final" as const });
  it("the launch, the build and the live check wait for the client",
    () => {
      for (const a of ["website-launch", "website-build", "qa-report",
        "website-concept"]) {
        for (const w of [24, 48, 720] as const) {
          const v = marketingSilenceVerdict(facts(a, w));
          expect(v.approved, `${a} ${w}`).toBe(false);
          if (!v.approved) expect(v.why).toBe("not-a-piece");
        }
      }
    });
});
