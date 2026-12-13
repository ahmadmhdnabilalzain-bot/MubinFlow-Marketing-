import { describe, expect, it } from "vitest";
import { marketingBriefAsks } from "@payroll/engine/marketing";
import { drive } from "../src/driver";
import { openPilot } from "../src/host";
import { CLIENT, ROOT, decisionsOf, scripted, tempRun } from "./kit";

/* A self-serve client with a website and nothing else, walked with no
 * model: the brief is signed awaiting the client, the dossier is made
 * with what only the client knows as "not known", the nine assessments
 * run, and the recommendation is signed with its tiers and its stated
 * assumption. Nothing is escalated. */
const walkOf = (kind: string, artifact: string, version = 1) => ({
  kind, id: `${kind}-${artifact}`, by: "owner",
  at: "2026-12-07T09:00:00Z", artifact, version }) as never;

describe("a website-only client, walked with no model", () => {
  it("goes through the dossier, the assessments and the recommendation",
    async () => {
      const folder = tempRun();
      const o = await openPilot({ folder, root: ROOT,
        session: scripted([], { english: true }) });
      if (!o.ok) throw new Error(o.message);
      const d = decisionsOf({ only: ["client-brief", "access-checklist",
        "research-dossier", "assessment-social", "assessment-copy",
        "assessment-design", "assessment-arabic", "assessment-search",
        "assessment-paid", "assessment-conversion", "assessment-lifecycle",
        "assessment-website", "win-plan", "agency-recommendation"],
        choices: { profile: { cameBy: "self-serve",
          names: { en: "Wadi Dental", ar: "أسنان الوادي" },
          sector: "Dental clinic",
          regulated: { verdict: "not-regulated", value: false,
            source: "licence-activity", tableVersion: 1, sectors: [],
            decidedAt: "2026-12-06T09:00:00Z" },
          languages: ["en"], links: [{ kind: "website",
            url: "https://demo-bakery.example/" }] } } as never,
      decisions: [walkOf("approve-document", "client-brief"),
        walkOf("release-document", "client-brief")] });
      const stop = await drive(o.pilot, d);
      const docs = await o.pilot.ports.store.list(CLIENT, "document");
      const tasks = await o.pilot.ports.store.list(CLIENT, "task");
      await o.pilot.close();
      const all = docs.ok ? docs.records.map((r) => r.record) : [];
      const of = (id: string) => all.find((x) =>
        x.envelope.artifact === id);
      // the brief is awaiting the client, with its questions
      const brief = of("client-brief");
      expect(brief && marketingBriefAsks(brief.body).length)
        .toBeGreaterThan(5);
      expect(JSON.stringify(brief?.body)).toContain("questionsForClient");
      // the dossier says not known where only the client knows
      const dossier = JSON.stringify(of("research-dossier")?.body);
      expect(dossier).toContain("The owner sends the price list");
      expect(dossier).toContain("The owner names the signer");
      // no source is connected, and the win plan is signed all the same,
      // after all four of its reviewers
      expect(of("win-plan")?.envelope.status).toBe("signed-off");
      expect(of("win-plan")?.envelope.reviews.map((r) => r.by).sort())
        .toEqual(["creative-director", "performance-lead",
          "social-media-manager", "trend-analyst"]);
      // only the assessments of the services in scope ran: social and
      // paid, and the copy, design and Arabic that serve them
      expect(all.filter((x) => x.envelope.artifact
        .startsWith("assessment-")).map((x) => x.envelope.artifact).sort())
        .toEqual(["assessment-arabic", "assessment-copy",
          "assessment-design", "assessment-paid", "assessment-social"]);
      // the recommendation is signed, with tiers and its assumption
      const rec = of("agency-recommendation");
      expect(rec?.envelope.status).toBe("signed-off");
      expect((rec?.body as any).tiers).toHaveLength(3);
      // neither ground for Arabic: none of it in the proposal or options
      const { whatWeSaw: _study, ...offered } = rec?.body as any;
      expect(JSON.stringify(offered)).not.toMatch(
        /arabic|[\u0600-\u06FF]/i);
      expect((rec?.body as any).assumed.assumptions[0].field)
        .toBe("budget.mediaMonthly");
      // the proposal is short, every platform is weighed, each option is
      // a mix of four kinds across the platforms, and shows its targets
      const b = rec?.body as any;
      const words = (x: string) => x.split(/\s+/).filter(Boolean).length;
      const before = JSON.stringify([b.proposal.opportunity,
        b.proposal.costingYou, b.proposal.firstDays,
        b.proposal.needFromYou, b.proposal.nextStep]);
      expect(words(before.replace(/[{}\[\]":,]/g, " "))).toBeLessThan(450);
      for (const o of b.proposal.options) {
        expect(words(o.pitch)).toBeLessThanOrEqual(90);
      }
      expect(b.platforms).toHaveLength(8);
      b.tiers.forEach((t: any, i: number) => {
        // an option that holds no publishing action says so in a line
        if (t.plan.length === 0) {
          expect(t.sumBuys).toBeTruthy();
          return;
        }
        const kinds = new Set(t.plan.map((p: any) => p.kind));
        for (const k of ["short-video", "carousel", "image", "story"]) {
          expect(kinds.has(k) || t.leftOut.some((x: any) => x.kind === k))
            .toBe(true);
        }
        expect(new Set(t.plan.map((p: any) => p.platform)).size)
          .toBeGreaterThanOrEqual(i + 2);
        expect(t.targets.length + t.noBasisYet.length).toBeGreaterThan(0);
      });
      // nobody is asked to chase a missing answer
      expect(tasks.ok && tasks.records.filter((t) =>
        t.record.artifact === "escalation")).toHaveLength(0);
      expect(stop.state).toBe("waiting");
    }, 240_000);
});
