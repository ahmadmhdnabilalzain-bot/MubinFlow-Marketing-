import { describe, expect, it } from "vitest";
import { z } from "zod";
import { MarketingClientBriefBody } from "@payroll/contract";
import {
  BRIEF_ROUTES, marketingArabicFault, marketingArabicGround,
  marketingBriefRoute, marketingPlanLanguages,
} from "../../src/marketing/brief-routes";
import { marketingBriefReview } from "../../src/marketing/brief-review";

/* The open fields of the brief, found from its own schema: a field
 * whose value may be "not known". A new one without a route fails. */
function open(node: any, path: string, out: string[]): void {
  if (node === undefined || typeof node !== "object") return;
  const alts = node.anyOf ?? node.oneOf;
  if (alts?.some((a: any) => a.required?.includes("notKnown"))) {
    out.push(path);
    return;
  }
  for (const [k, v] of Object.entries(node.properties ?? {})) {
    open(v, path === "" ? k : `${path}.${k}`, out);
  }
  if (node.items) open(node.items, `${path}.*`, out);
  for (const a of alts ?? []) open(a, path, out);
}
const fields = (() => {
  const j = z.toJSONSchema(MarketingClientBriefBody, { io: "input",
    reused: "inline", unrepresentable: "any" });
  const out: string[] = [];
  open(j, "", out);
  return out;
})();

describe("every open field of the brief has a route to its answer", () => {
  it("finds the open fields, many of them", () => {
    expect(fields.length).toBeGreaterThanOrEqual(44);
  });
  it.each(fields)("%s", (f) => {
    expect(marketingBriefRoute(f), f).toBeDefined();
  });
  it("routes nothing that is not an open field", () => {
    for (const [p] of BRIEF_ROUTES) {
      expect(fields.includes(p), p).toBe(true);
    }
  });
  it("keeps every kind of route, with no fixed question text", () => {
    const kinds = fields.map((f) => marketingBriefRoute(f)?.kind);
    expect(new Set(kinds)).toEqual(new Set(
      ["setup-field", "tick-box", "one-question", "follows"]));
  });
  it("takes a field inside a routed field", () => {
    expect(marketingBriefRoute("people.approver.turnaroundWorkingDays")
      ?.kind).toBe("setup-field");
    expect(marketingBriefRoute("snapshot.nothing")).toBeUndefined();
  });
  it("a worked-out field names inputs that are routed themselves", () => {
    for (const [, r] of BRIEF_ROUTES) {
      if (r.kind !== "follows") continue;
      for (const f of r.from) {
        const own = marketingBriefRoute(f);
        expect(own !== undefined || f === "channelsAndHistory.accounts", f)
          .toBe(true);
      }
    }
  });
  it("the choices stay tick boxes (4br), never questions", () => {
    for (const f of ["snapshot.zone", "budget.platformPayer",
      "budget.vatBasis", "customers.buyerVersusUser"]) {
      expect(marketingBriefRoute(f)?.kind).toBe("tick-box");
    }
  });
});

describe("leaving out what was read is returned (4bp)", () => {
  const read = (recorded: string[]) => marketingBriefReview({
    body: { snapshot: { phone: { notKnown: "x" } } }, stated: "",
    observed: "", recorded });
  it("returns it when the field was read from the licence", () => {
    const r = read(["snapshot.phone"]);
    expect(r.ok ? [] : r.faults.map((f) => f.code))
      .toEqual(["already-answered"]);
  });
  it("lets it be left out when nothing was read", () => {
    expect(read([]).ok).toBe(true);
  });
});

describe("Arabic content needs a recorded ground (4bm)", () => {
  it("has none by default: English only", () => {
    const g = marketingArabicGround({ observedArabicPosts: [],
      considerArabic: false });
    expect(g).toBeNull();
    expect(marketingPlanLanguages(g)).toEqual(["en"]);
    expect(marketingArabicFault(["en", "ar"], g)).toMatch(/no recorded/);
  });
  it("takes existing Arabic posts, with their evidence", () => {
    const g = marketingArabicGround({
      observedArabicPosts: ["https://example.ae/p/1"],
      considerArabic: false });
    expect(g?.ground).toBe("existing-posts");
    expect(marketingPlanLanguages(g)).toEqual(["en", "ar"]);
    expect(marketingArabicFault(["en", "ar"], g)).toBeNull();
  });
  it("takes the Consider Arabic box", () => {
    const g = marketingArabicGround({ observedArabicPosts: [],
      considerArabic: true });
    expect(g?.ground).toBe("ticked-box");
    expect(marketingArabicFault(["ar"], g)).toBeNull();
  });
});
