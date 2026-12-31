import { describe, expect, it } from "vitest";
import { marketingBriefAsks } from "@payroll/engine/marketing";
import { drive } from "../src/driver";
import { openPilot } from "../src/host";
import { CLIENT, ROOT, decisionsOf, scripted, tempRun } from "./kit";

/* A self-serve client with a website and nothing else, walked with no
 * model: the brief is signed awaiting the client, and the dossier is made
 * with what only the client knows as "not known". Nothing is
 * escalated. */
const walkOf = (kind: string, artifact: string, version = 1) => ({
  kind, id: `${kind}-${artifact}`, by: "owner",
  at: "2026-12-07T09:00:00Z", artifact, version }) as never;

describe("a website-only client, walked with no model", () => {
  it("goes through the brief and the dossier with nothing invented",
    async () => {
      const folder = tempRun();
      const o = await openPilot({ folder, root: ROOT,
        session: scripted() });
      if (!o.ok) throw new Error(o.message);
      const d = decisionsOf({ only: ["client-brief", "access-checklist",
        "research-dossier", "assessment-website", "marketing-strategy",
        "content-pillars", "arabic-brand-sheet", "brand-guidelines",
        "content-calendar"],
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
      // the brief leaves lines out, and asks the client nothing
      const brief = of("client-brief");
      expect(brief && marketingBriefAsks(brief.body).length)
        .toBeGreaterThan(5);
      expect(JSON.stringify(brief?.body)).not.toContain("askedOf");
      // the dossier says not known where only the client knows
      const dossier = JSON.stringify(of("research-dossier")?.body);
      expect(dossier).toContain("The owner sends the price list");
      expect(dossier).toContain("The owner names the signer");
      // the media budget is the sum the client entered at set-up
      expect((of("client-brief")?.body as any).budget.mediaMonthly)
        .toBe("800.00");
      // what was left out is one row for our team (5dq), nothing more
      const rows = tasks.ok ? tasks.records.filter((t) =>
        t.record.artifact === "escalation") : [];
      expect(rows.map((t) => t.record.todo.split(": ")[1])).toEqual(
        ["fault of our checklist"]);
      expect(rows[0]!.record.todo).toContain("Left out of the brief");
      expect(stop.state).toBe("waiting");
    }, 240_000);
});
