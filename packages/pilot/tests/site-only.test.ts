import { describe, expect, it } from "vitest";
import { marketingBriefAsks } from "@payroll/engine/marketing";
import { drive } from "../src/driver";
import { openPilot } from "../src/host";
import { CLIENT, ROOT, decisionsOf, scripted, tempRun } from "./kit";

/* A self-serve client with a website and nothing else, walked with no
 * model: the brief is signed awaiting the client, the dossier is made
 * with what only the client knows as "not known", the seven assessments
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
        session: scripted() });
      if (!o.ok) throw new Error(o.message);
      const d = decisionsOf({ only: ["client-brief", "access-checklist",
        "research-dossier", "assessment-social", "assessment-copy",
        "assessment-design", "assessment-arabic", "assessment-search",
        "assessment-paid", "assessment-website", "marketing-strategy",
        "content-pillars",
        "arabic-brand-sheet", "brand-guidelines", "content-calendar",
        "win-plan", "agency-recommendation"],
        choices: { profile: { names: { en: "Wadi Dental", ar: "أسنان الوادي" },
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
      // after all three of its reviewers
      expect(of("win-plan")?.envelope.status).toBe("signed-off");
      expect(of("win-plan")?.envelope.reviews.map((r) => r.by).sort())
        .toEqual(["creative-director", "performance-lead",
          "social-media-manager"]);
      // only the assessments of the services in scope ran: social and
      // paid, and the copy, design and Arabic that serve them
      expect(all.filter((x) => x.envelope.artifact
        .startsWith("assessment-")).map((x) => x.envelope.artifact).sort())
        .toEqual(["assessment-arabic", "assessment-copy",
          "assessment-design", "assessment-paid", "assessment-social"]);
      // the recommendation is signed, with tiers and no guess in it: the
      // media budget is the sum the client entered at set-up
      const rec = of("agency-recommendation");
      expect(rec?.envelope.status).toBe("signed-off");
      expect((rec?.body as any).tiers).toHaveLength(3);
      expect(rec?.body).not.toHaveProperty("assumed");
      expect((of("client-brief")?.body as any).budget.mediaMonthly)
        .toBe("800.00");
      // nobody is asked to chase a missing answer
      expect(tasks.ok && tasks.records.filter((t) =>
        t.record.artifact === "escalation")).toHaveLength(0);
      expect(stop.state).toBe("waiting");
    }, 240_000);
});
