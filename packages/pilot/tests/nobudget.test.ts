import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MarketingContentKind } from "@payroll/contract";
import { buildPage } from "../src/page";
import { drive } from "../src/driver";
import { openPilot } from "../src/host";
import { readEntered } from "../src/ledger";
import type { Decisions } from "../src/decisions";
import {
  CLIENT, ROOT, operatorCosts, scripted, tempRun, pinnedClock }
  from "./kit";

const ONLY = ["client-brief", "research-dossier", "assessment-social",
  "assessment-copy", "assessment-design", "assessment-arabic",
  "assessment-search", "assessment-paid", "assessment-conversion",
  "assessment-lifecycle", "assessment-website", "marketing-strategy",
  "content-pillars", "arabic-brand-sheet", "brand-guidelines",
  "content-calendar", "win-plan", "agency-recommendation"];
const OWNER = { userId: "u-owner-9", name: "Noor Owner",
  role: "client-owner" as const };
const at = () => "2026-12-07T08:00:00.000Z";
/** The client's approval and release of what it approves with the tier. */
const WAITING = ["agency-recommendation", "arabic-brand-sheet",
  "brand-guidelines", "marketing-strategy"];
const withPlan = ["marketing-strategy", "brand-guidelines",
  "arabic-brand-sheet"].flatMap((artifact) =>
  ["approve-document", "release-document"].map((kind) => ({ kind,
    id: `${kind}-${artifact}`, by: "owner", at: at(), artifact,
    version: 1 }) as never));

function fileOf(extra: Partial<Decisions> = {}): Decisions {
  return { client: CLIENT, period: "2026-12-01-31d",
    people: { owner: OWNER }, platforms: [], only: ONLY,
    costTable: operatorCosts(),
    intake: { by: "owner", at: "2026-12-06T08:00:00+04:00",
      website: "https://demo-bakery.example/",
      notes: "A made-up bakery. Nothing else is entered." },
    choices: { contentChoice: { mode: "experts" },
      profile: { cameBy: "self-serve",
        names: { en: "Kestrel Bakery", ar: "مخبز الباشق" },
        sector: "Bakery",
        regulated: { verdict: "not-regulated", value: false,
          source: "licence-activity", tableVersion: 1, sectors: [],
          decidedAt: "2026-12-06T09:00:00Z" },
        languages: ["en"],
        links: [{ kind: "website",
          url: "https://demo-bakery.example/" }] } },
    decisions: [
      { kind: "approve-document", id: "a-brief", by: "owner", at: at(),
        artifact: "client-brief", version: 1 },
      { kind: "release-document", id: "r-brief", by: "owner", at: at(),
        artifact: "client-brief", version: 1 }],
    ...extra } as Decisions;
}

/** The owner's price of a piece, for this test only (4ml; the product
 * sets none while prices wait, 4ro): AED 40 of every kind. */
const PRICES = Object.fromEntries(MarketingContentKind.options.map(
  (k) => [k, 4_000]));

describe("a client with no budget yet", () => {
  it("goes to the recommendation and stops for the client's choice",
    async () => {
      const folder = tempRun();
      const o = await openPilot({ folder, root: ROOT,
        clock: pinnedClock(), session: scripted(),
        parallel: 12 });
      if (!o.ok) throw new Error(o.message);
      const s = await drive(o.pilot, fileOf());
      expect(s.state, s.lines.join(" ")).toBe("waiting");
      const docs = await o.pilot.ports.store.list(CLIENT, "document");
      if (!docs.ok) throw new Error(docs.message);
      const state = (a: string) => docs.records.filter((r) =>
        r.record.envelope.artifact === a).map((r) => r.record.envelope);
      const brief = state("client-brief")[0]!;
      expect(brief.signOff && brief.clientApproval && brief.release)
        .toBeTruthy();
      // only the assessments of the services in scope run: this client
      // bought nothing yet, so social and the copy, design and Arabic
      // that serve it
      for (const k of ["social", "copy", "design", "arabic"]) {
        expect(state(`assessment-${k}`)[0]?.status).toBe("signed-off");
      }
      for (const k of ["search", "paid", "conversion", "lifecycle",
        "website"]) {
        expect(state(`assessment-${k}`)).toEqual([]);
      }
      expect(state("research-dossier")[0]?.signOff).toBeTruthy();
      const rec = state("agency-recommendation")[0]!;
      // the lighter review: the strategist only, then the signer
      expect(rec.reviews.map((r) => r.by)).toEqual(["marketing-strategist"]);
      const body: any = docs.records.find((r) => r.record.envelope
        .artifact === "agency-recommendation")!.record.body;
      for (const t of body.tiers) {
        const live = t.holds.some((id: string) => body.programme.find(
          (a: any) => a.id === id)?.discipline === "social");
        expect(t.plan.length > 0).toBe(live);
        expect(t.plan.every((b: any) => b.perWeek > 0 && b.reason))
          .toBe(true);
        if (!live) expect(t.sumBuys).toBeTruthy();
      }
      expect(rec.signOff?.by).toBe("managing-director");
      expect(rec.clientApproval).toBeUndefined();
      // the strategy, the plan and the recommendation are made before the
      // choice, and the client approves them in one go
      expect(s.waiting.map((w) => w.artifact).sort()).toEqual(WAITING);
      expect(s.lines.join("\n")).toMatch(/Left by the file \("only"\)/);
      // the client chooses: it completes
      const d = fileOf();
      d.decisions.push({ kind: "approve-document", id: "c-rec",
        by: "owner", at: at(), artifact: "agency-recommendation",
        version: 1, tier: "lean" } as never, ...withPlan);
      const done = await drive(o.pilot, d);
      expect(done.waiting).toEqual([]);
      const after = await o.pilot.ports.store.list(CLIENT, "document",
        (x) => x.envelope.artifact === "agency-recommendation");
      const env = after.ok ? after.records[0]!.record.envelope : null;
      expect(env?.clientApproval?.proof).toMatch(/^Tier chosen: lean\./);
      expect(env?.release).toBeTruthy();
      expect(readEntered(folder).some((e) => e.id === "c-rec")).toBe(true);
      await o.pilot.close();
    }, 240_000);

  it("keeps nothing of the sample, and shows no budget", async () => {
    const folder = tempRun();
    const o = await openPilot({ folder, root: ROOT,
      clock: pinnedClock(), session: scripted() });
    if (!o.ok) throw new Error(o.message);
    await drive(o.pilot, fileOf());
    const st = o.pilot.ports.store;
    const b = await st.get(CLIENT, "period-budget", "2026-12-01-31d");
    expect(b.ok).toBe(false);
    const sc: any = await st.get(CLIENT, "scope", "2026-12-01-31d");
    expect(sc.record.inScope).toEqual(["always"]);
    expect(sc.record.out.every((x: any) => x.reason
      === "No budget is entered yet."
      || /does not offer|agency's own|did not buy/.test(x.reason))).toBe(true);
    const pr: any = await st.get(CLIENT, "profile", CLIENT);
    expect(JSON.stringify(pr.record)).not.toMatch(/sample/i);
    const conn = await st.list(CLIENT, "connection");
    expect(conn.ok && conn.records.length).toBe(0);
    const ch: any = await st.get(CLIENT, "content-choice", CLIENT);
    expect(ch.record).toEqual({ client: CLIENT, mode: "experts" });
    const set: any = await st.get(CLIENT, "settings", CLIENT);
    expect(set.record.replies).toBeNull();
    expect(set.record.arabicCheck).toBe(true);
    await o.pilot.close();
  }, 120_000);

  it("refuses a file with no profile or no content choice", async () => {
    for (const drop of ["profile", "contentChoice"] as const) {
      const folder = tempRun();
      const o = await openPilot({ folder, root: ROOT,
        clock: pinnedClock(), session: scripted() });
      if (!o.ok) throw new Error(o.message);
      const d = fileOf();
      delete (d.choices as any)[drop];
      const s = await drive(o.pilot, d);
      expect(s.state).toBe("refused");
      expect(s.lines.join(" ")).toMatch(/from a sample/);
      await o.pilot.close();
    }
  }, 120_000);

  it("refuses a plan above what an account keeps",
    async () => {
      const folder = tempRun();
      const o = await openPilot({ folder, root: ROOT,
        clock: pinnedClock(), parallel: 12,
        ownerPriceFils: PRICES,
        session: scripted([], { excess: 50 }) });
      if (!o.ok) throw new Error(o.message);
      const s = await drive(o.pilot, fileOf());
      const l = await o.pilot.ports.store.list(CLIENT, "document",
        (x) => x.envelope.artifact === "agency-recommendation");
      expect(l.ok && l.records.length).toBe(0);
      expect(s.lines.join(" ")).toMatch(/agency-recommendation/);
      await o.pilot.close();
    }, 240_000);

  it("writes the budget from the choice; the work after waits for the plan",
    async () => {
      const folder = tempRun();
      const o = await openPilot({ folder, root: ROOT,
        clock: pinnedClock(), parallel: 12,
        session: scripted() });
      if (!o.ok) throw new Error(o.message);
      const st = o.pilot.ports.store;
      const d = fileOf();
      const first = await drive(o.pilot, d);
      expect(first.waiting.map((w) => w.artifact).sort()).toEqual(WAITING);
      // the strategy is made before the quote; what follows the choice
      // is not
      const before = await st.list(CLIENT, "document", (x) =>
        x.envelope.artifact === "measurement-plan");
      expect(before.ok && before.records.length).toBe(0);
      expect((await st.get(CLIENT, "period-budget", "2026-12-01-31d")).ok)
        .toBe(false);
      d.decisions.push({ kind: "approve-document", id: "c-rec",
        by: "owner", at: at(), artifact: "agency-recommendation",
        version: 1, tier: "standard" } as never, ...withPlan);
      d.only = [...ONLY, "access-checklist", "measurement-plan"];
      const next = await drive(o.pilot, d);
      const b: any = await st.get(CLIENT, "period-budget", "2026-12-01-31d");
      expect(b.record.via).toBe("tier-choice");
      // the tier's own totals, not a ceiling
      const rec = await st.list(CLIENT, "document", (x) =>
        x.envelope.artifact === "agency-recommendation");
      const std = (rec.ok ? rec.records[0]!.record.body as any : { tiers: [] })
        .tiers.find((t: any) => t.tier === "standard");
      expect(b.record.budgets).toEqual({ contentCreating:
        std.contentForPeriod, boostingAndOthers: std.boostingForPeriod });
      const sc: any = await st.get(CLIENT, "scope", "2026-12-01-31d");
      expect(JSON.stringify(sc.record.out))
        .not.toContain("No budget is entered yet.");
      // the work after the quote waits for the plan to be approved (the
      // card), not for the tier alone
      const after = await st.list(CLIENT, "document", (x) =>
        ["access-checklist", "measurement-plan"]
          .includes(x.envelope.artifact));
      expect(after.ok && after.records.length).toBe(0);
      expect(next.lines.join(" ")).toMatch(/chose the standard tier/);
      await o.pilot.close();
      const page = await buildPage(folder);
      if (!page.ok) throw new Error(page.message);
      const html = readFileSync(page.file, "utf8");
      expect(html).toContain("written from the client's choice");
      expect(html).toContain("Tier chosen: standard.");
    }, 240_000);

  it("says plainly when the client chooses to buy nothing", async () => {
    const folder = tempRun();
    const o = await openPilot({ folder, root: ROOT,
      clock: pinnedClock(), parallel: 12,
      session: scripted() });
    if (!o.ok) throw new Error(o.message);
    const d = fileOf();
    d.decisions.push({ kind: "approve-document", id: "c-rec", by: "owner",
      at: at(), artifact: "agency-recommendation", version: 1,
      tier: "none" } as never);
    const s = await drive(o.pilot, d);
    expect(s.lines.join(" ")).toMatch(/chose to buy nothing/);
    expect((await o.pilot.ports.store.get(CLIENT, "period-budget",
      "2026-12-01-31d")).ok).toBe(false);
    await o.pilot.close();
  }, 240_000);
});
