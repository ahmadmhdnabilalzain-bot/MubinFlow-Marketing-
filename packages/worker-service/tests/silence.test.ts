import { randomUUID } from "node:crypto";
import fs from "node:fs";
import {
  decideRevision, marketingIsPieceDocument, marketingSilenceVerdict,
  revisionsLeft,
} from "@payroll/engine/marketing";
import { marketingPieceIdOf } from "@payroll/marketing/marketing";
import { drive } from "@payroll/marketing-pilot";
import { describe, expect, it } from "vitest";
import { planned } from
  "../../marketing/tests/marketing/services/w1-kit";
import { seedClient } from "../../pilot/src/seed";
import { answerAll, tempRun } from "../../pilot/tests/kit";
import { queuedMessages } from "../src/client-messages";
import { memoryRecords } from "../src/records";
import { pilotHost } from "../src/pilot-host";
import { createService } from "../src/service";
import { sending } from "./sender-kit";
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
async function build(regulated: boolean) {
  const folder = tempRun();
  const c = movingClock(NOW);
  const p = await open({ clock: c.clock, folder });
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
  await p.close();
  return folder;
}

// The walk to the pieces is the same for every test: it is made once for
// each kind of client, and each test opens its own copy of the folder.
const built = new Map<boolean, Promise<string>>();

async function atThePieces(regulated: boolean) {
  if (!built.has(regulated)) built.set(regulated, build(regulated));
  const copy = tempRun();
  fs.cpSync(await built.get(regulated)!, copy, { recursive: true });
  const c = movingClock(NOW);
  return { p: await open({ clock: c.clock, folder: copy }), c };
}

const piece = async (p: Awaited<ReturnType<typeof open>>) => {
  const l = await p.ports.store.list(CLIENT, "document");
  const r = (l.ok ? l.records : []).find((x) =>
    x.record.envelope.artifact === "design-deliverable");
  return r?.record.envelope;
};

const service = (p: Awaited<ReturnType<typeof open>>, rec =
  memoryRecords()) => ({ rec, s: createService({ host: pilotHost(p),
  jobs: fakeJobs().ports, records: sending(rec) }) });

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
      // they were told nothing goes without their answer: the new
      // window runs from the notice that says otherwise
      expect((await s.tick()).silence).toEqual([]);
      c.hours(47);
      expect((await s.tick()).silence).toEqual([]);
      c.hours(2);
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

  it("a shorter choice never brings the told window forward",
    async () => {
      const { p, c } = await atThePieces(false);
      const { rec, s } = service(p);
      await rec.put("client-rules", CLIENT, { silenceHours: 72 });
      await s.tick();
      c.hours(9);
      await rec.put("client-rules", CLIENT, { silenceHours: 48 });
      await s.tick();
      c.hours(51);
      expect((await s.tick()).silence).toEqual([]);
      c.hours(13);
      expect((await s.tick()).silence.length).toBeGreaterThan(0);
      await p.close();
    }, 300_000);

  it("4ry (was 4ft's 24 h): after a revision the window is still 48 h",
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
            d.record.key ?? "", "slot"), action: randomUUID() },
          revision: "minor", wordsData: "colour", at: NOW } as never);
        expect(r.ok, JSON.stringify(r)).toBe(true);
      }
      await s.tick();
      c.hours(25);
      expect((await s.tick()).silence).toEqual([]);
      c.hours(24);
      const r = await s.tick();
      expect(r.silence.length).toBeGreaterThan(0);
      expect(r.silence.every((x) => x.window === 48)).toBe(true);
      await p.close();
    }, 300_000);

  it("4ry: one piece: mail at once, reminder at 24 h, approval after 48",
    async () => {
      const { p, c } = await atThePieces(false);
      const { s, rec } = service(p);
      const mails = async () => (await queuedMessages(rec, CLIENT))
        .filter((m) => m.key.startsWith("piece/"));
      const log: string[] = [];
      await s.tick();
      const first = await mails();
      log.push(`t+0h: ${first.length} preview mails, kinds `
        + [...new Set(first.map((m) => m.kind))].join());
      expect(first.length).toBeGreaterThan(0);
      expect(first.every((m) => m.kind === "preview"
        && m.link?.startsWith("/preview/"))).toBe(true);
      // a social piece carries one free round (org/settled, S01)
      expect(first[0]!.en).toContain("one free round of changes");
      c.hours(23);
      await s.tick();
      expect((await mails()).filter((m) => m.kind === "reminder"))
        .toEqual([]);
      c.hours(2);
      await s.tick();
      const rem = (await mails()).filter((m) => m.kind === "reminder");
      log.push(`t+25h: ${rem.length} reminders, no approval yet`);
      expect(rem.length).toBe(first.length);
      c.hours(2);
      await s.tick();
      expect((await mails()).filter((m) => m.kind === "reminder").length)
        .toBe(rem.length);
      expect((await piece(p))?.clientApproval).toBeUndefined();
      c.hours(23);
      const r = await s.tick();
      log.push(`t+50h: ${r.silence.length} pieces approved by silence`);
      expect(r.silence.length).toBeGreaterThan(0);
      expect((await piece(p))?.clientApproval?.name).toBe("Silence rule");
      // the filed run is rewritten only when asked (PROOF=1)
      if (process.env.PROOF) {
        fs.writeFileSync(new URL(
          "../../../docs/verification/silence-4ry-run.txt",
          import.meta.url), `4ry: one piece, fake clock\n${
          log.join("\n")}\n`);
      }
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
      expect(st?.why).toBe("waiting for the client");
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

describe("4qr: two revision rounds, then a paid change", () => {
  it("the third change of a piece is refused as a new order", () => {
    const state = { pieces: 8, used: [] as { piece: string;
      kind: "minor" | "full" }[] };
    expect(revisionsLeft(state, "p1").minor).toBe(2);
    expect(decideRevision(state, "p1", "minor").ok).toBe(true);
    state.used.push({ piece: "p1", kind: "minor" });
    expect(revisionsLeft(state, "p1").minor).toBe(1);
    expect(decideRevision(state, "p1", "minor").ok).toBe(true);
    state.used.push({ piece: "p1", kind: "minor" });
    expect(revisionsLeft(state, "p1").minor).toBe(0);
    const v = decideRevision(state, "p1", "minor");
    expect(v.ok).toBe(false);
  });
});
