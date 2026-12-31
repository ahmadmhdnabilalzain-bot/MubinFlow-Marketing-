import { describe, expect, it } from "vitest";
import {
  applyFix, approveFix, fixLog, memoryFixLog, proposeFix, rollbackFix,
  trackMentions, wantProblem, type FixDoor, type FixPorts, type Want,
} from "../src/search-fixes";
import { changeSetOf, type FindingIn } from "../src/search-set";

const ev = [{ url: "https://client.example/", element: "title" }];
const f = (id: string, level: FindingIn["level"] = "high"): FindingIn =>
  ({ id, level, owner: "seo-specialist", count: 1, evidence: ev });
const audit = () => changeSetOf("https://client.example/", "2026-12-20",
  [f("title-missing"), f("desc-missing", "medium"), f("h1-missing")],
    undefined, ["en", "ar"]);
const T = (to: string, id = 1): Want => ({ kind: "title", type: "page", id,
  to, finding: "title-missing" });



describe("what a fix may be", () => {
  const items = audit().items;
  it("is one of the listed kinds, grounded in a finding", () => {
    expect(wantProblem(T("x"), items)).toBeNull();
    expect(wantProblem({ ...T("x"), kind: "price" as any }, items))
      .toMatch(/not a change a fix may make/);
    expect(wantProblem({ ...T("x"), finding: "ai-no-jsonld" }, items))
      .toMatch(/not a finding of this audit/);
  });
  it("never touches checkout, accounts or legal pages", () => {
    for (const path of ["/checkout", "/cart/", "/my-account/orders",
      "/wp-admin/x", "/privacy", "/terms?x=1"]) {
      expect(wantProblem({ ...T("x"), path }, items)).toMatch(/never/);
    }
    expect(wantProblem({ ...T("x"), path: "/about" }, items)).toBeNull();
    expect(wantProblem({ ...T("x"), path: "/accounting" }, items))
      .toBeNull();
  });
});




describe("tracking brand mentions", () => {
  it("stays held, asks nothing and claims no ranking", () => {
    const m = trackMentions({ brand: "Demo Bakery",
      questions: ["best bakery in Dubai", "أفضل مخبز في دبي"] });
    expect(m).toMatchObject({ state: "held", ranking: null,
      questions: 2 });
    expect(m.why).toMatch(/no ranking is claimed/);
  });
});

