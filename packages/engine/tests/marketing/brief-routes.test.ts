import { describe, expect, it } from "vitest";
import { z } from "zod";
import { MarketingClientBriefBody } from "@payroll/contract";
import {
  BRIEF_ONE_QUESTION, BRIEF_ROUTES, marketingBriefRoute,
} from "../../src/marketing/brief-routes";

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
  it("asks one question, not seven: the rest are boxes and fields", () => {
    const kinds = fields.map((f) => marketingBriefRoute(f)?.kind);
    expect(kinds.filter((k) => k === "one-question").length)
      .toBeLessThanOrEqual(3);
    expect(BRIEF_ONE_QUESTION.split("?").length).toBe(2);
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
