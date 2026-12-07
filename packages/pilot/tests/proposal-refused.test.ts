import { describe, expect, it } from "vitest";
import { drive } from "../src/driver";
import { openPilot } from "../src/host";
import { CLIENT, ROOT, decisionsOf, scripted, tempRun } from "./kit";

/* The proposal is held to its counts by the host: a recommendation that
 * reads as an audit, a largest option on two platforms and an option
 * with no stories are each refused, and none is stored. */
const ONLY = ["client-brief", "access-checklist", "research-dossier",
  "assessment-social", "assessment-copy", "assessment-design",
  "assessment-arabic", "assessment-search", "assessment-paid",
  "assessment-conversion", "assessment-lifecycle", "assessment-website",
  "win-plan", "agency-recommendation"];
const WORD = Array(120).fill("word").join(" ");
const BREAKS: Record<string, (b: any) => void> = {
  "nothing (the control, kept)": () => undefined,
  "an audit-length proposal": (b) => {
    b.proposal.opportunity = [WORD, WORD, WORD, WORD].join(" ");
  },
  "a two-platform largest option": (b) => {
    b.tiers[2].plan = b.tiers[2].plan.filter((p: any) =>
      ["instagram", "facebook"].includes(p.platform));
  },
  "an option without stories": (b) => {
    b.tiers[1].plan = b.tiers[1].plan.filter((p: any) =>
      p.kind !== "story");
  },
};

describe("a proposal outside its counts", () => {
  it.each(Object.keys(BREAKS))("refuses %s", async (name) => {
    const o = await openPilot({ folder: tempRun(), root: ROOT,
      session: scripted([], { mutate: BREAKS[name]! }) });
    if (!o.ok) throw new Error(o.message);
    await drive(o.pilot, decisionsOf({ only: ONLY, choices: { profile: {
      cameBy: "self-serve", names: { en: "Wadi Dental",
        ar: "أسنان الوادي" }, sector: "Dental clinic",
      regulated: { verdict: "not-regulated", value: false,
        source: "licence-activity", tableVersion: 1, sectors: [],
        decidedAt: "2026-12-06T09:00:00Z" }, languages: ["en"],
      links: [{ kind: "website", url: "https://demo-bakery.example/" }] },
    } as never }));
    const l = await o.pilot.ports.store.list(CLIENT, "document",
      (x) => x.envelope.artifact === "agency-recommendation");
    await o.pilot.close();
    expect(l.ok && l.records.length).toBe(name.includes("control") ? 1 : 0);
  }, 240_000);
});
