import { describe, expect, it } from "vitest";
import { marketingClientFacts, marketingConditions }
  from "../../src/marketing/conditions";
import { marketingNextSteps } from "../../src/marketing/lifecycle";
import { FULL_SCOPE } from "./walkthrough-kit";

const done = (artifact: string) => ({ artifact, version: 1,
  status: "signed-off", clientApproved: true, period: "2026-12" });
const ONBOARDED = ["proposal", "client-brief", "access-checklist",
  "onboarding-pack"];
const RESEARCHED = [...ONBOARDED, "research-dossier", "marketing-strategy",
  "content-pillars"];

function next(have: string[], languages: string[]) {
  // the client ticked the box when it writes Arabic (`LEDGER.md` 4bm)
  const considerArabic = languages.includes("ar");
  const held = marketingConditions({ inScope: [...FULL_SCOPE], planIds: [],
    declared: [], clientFacts: marketingClientFacts({ considerArabic }) });
  if (!held.ok) throw new Error("conditions");
  const r: any = marketingNextSteps(have.map(done) as never, {
    client: "c-1" as never, period: "2026-12", today: "2026-12-05",
    level: 1, scope: [...FULL_SCOPE], major: false,
    conditions: held.held, triggers: [] });
  return { starts: r.steps.filter((s: any) => s.kind === "start")
    .map((s: any) => s.artifact as string),
  blocked: r.blocked.map((b: any) => `${b.artifact}: ${b.why}`) };
}
const FIRST = ["brand-guidelines", "content-calendar", "creative-brief",
  "creative-direction"];

describe("a client who writes Arabic and has no identity", () => {
  const ar = ["ar", "en"];
  it("has its Arabic sheet made once the strategy is signed", () => {
    expect(next(ONBOARDED, ar).starts).not.toContain("arabic-brand-sheet");
    expect(next(RESEARCHED, ar).starts).toContain("arabic-brand-sheet");
  });
  it("starts no guidelines, calendar, brief or direction before it", () => {
    const n = next(RESEARCHED, ar);
    for (const a of FIRST) expect(n.starts, a).not.toContain(a);
  });
  it("starts the guidelines once the sheet is signed, by themselves", () => {
    const n = next([...RESEARCHED, "arabic-brand-sheet"], ar);
    expect(n.starts).toContain("brand-guidelines");
    expect(n.starts).not.toContain("content-calendar");
  });
  it("then the calendar, once the guidelines are signed", () => {
    const n = next([...RESEARCHED, "arabic-brand-sheet",
      "brand-guidelines"], ar);
    expect(n.starts).toContain("content-calendar");
    expect(n.blocked.filter((b: string) => /arabic-brand-sheet/.test(b)))
      .toEqual([]);
  });
});

describe("a client who writes English only", () => {
  it("starts the guidelines without waiting for a sheet", () => {
    expect(next(RESEARCHED, ["en"]).starts).toContain("brand-guidelines");
  });
});
