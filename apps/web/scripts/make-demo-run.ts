// Makes a run folder for a made-up client, with the pilot's own
// scripted run: the client is walked to the agency's recommendation.
// Usage: tsx scripts/make-demo-run.ts <folder>
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { drive, openPilot } from "@payroll/marketing-pilot";
import type { Decisions } from "../../../packages/pilot/src/decisions";
import { CLIENT, ROOT, operatorCosts, scripted } from
  "../../../packages/pilot/tests/kit";

const ONLY = ["client-brief", "research-dossier", "assessment-social",
  "assessment-copy", "assessment-design", "assessment-arabic",
  "assessment-search", "assessment-paid", "assessment-conversion",
  "assessment-lifecycle", "assessment-website", "marketing-strategy",
  "content-pillars", "arabic-brand-sheet", "brand-guidelines", "win-plan",
  "agency-recommendation"];
const OWNER = { userId: "u-owner-9", name: "Noor Owner",
  role: "client-owner" as const };
const MEMBER = { userId: "u-member-3", name: "Sami Member",
  role: "client-member" as const };
const at = () => new Date().toISOString();

export function decisions(): Decisions {
  return { client: CLIENT, period: "2026-12-01-31d",
    people: { owner: OWNER, member: MEMBER }, platforms: [], only: ONLY,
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
        artifact: "client-brief", version: 1 },
      ...["marketing-strategy", "arabic-brand-sheet", "brand-guidelines"]
        .flatMap((artifact) => [
          { kind: "approve-document", id: `a-${artifact}`, by: "owner",
            at: at(), artifact, version: 1 },
          { kind: "release-document", id: `r-${artifact}`, by: "owner",
            at: at(), artifact, version: 1 }])],
  } as Decisions;
}

async function main(folder: string) {
  mkdirSync(folder, { recursive: true });
  const d = decisions();
  writeFileSync(path.join(folder, "decisions.json"),
    JSON.stringify(d, null, 2));
  const o = await openPilot({ folder, root: ROOT, session: scripted(),
    parallel: 12 });
  if (!o.ok) throw new Error(o.message);
  const s = await drive(o.pilot, d);
  console.log(s.state, s.waiting.map((w) => w.artifact).join(","));
  if (process.env.DEMO_LINES) console.log(s.lines.join("\n"));
  // the browser tests rely on this stop: say so when the flow moves on
  if (!s.waiting.some((w) => w.artifact === "agency-recommendation")) {
    throw new Error("the demo run did not reach the agency's "
      + `recommendation (${s.state}: ${s.lines.join(" ")})`);
  }
  await o.pilot.close();
}

main(process.argv[2] ?? "").catch((e) => { console.error(e);
  process.exit(1); });
