import { describe, expect, it } from "vitest";
import { marketingOwnerTermProblem } from "@payroll/marketing/marketing";
import {
  marketingBodyStrings,
} from "../../../src/marketing/services/toolhost-terms";
import { m2aRig, runFor, said, submission } from "./m2a-kit";

const ask = (a: unknown) => a as { ok: boolean; message: string };

/** The brief with its first text field replaced by `line`. */
function briefWith(line: string) {
  const s = submission("client-brief", 2, "draft");
  const hold = (o: any): boolean => {
    for (const k of Object.keys(o)) {
      if (typeof o[k] === "string") { o[k] = line; return true; }
      if (o[k] && typeof o[k] === "object" && hold(o[k])) return true;
    }
    return false;
  };
  hold(s.document.body);
  return s;
}

async function submit(s: unknown) {
  const r = await m2aRig();
  const { host } = await runFor(r, "client-onboarding", "start",
    "client-brief", 2);
  return ask(await host.call("artifact_submit", s));
}

describe("a brief keeps the owner terms at submit", () => {
  it("refuses a brief that offers hosting, naming term and line",
    async () => {
      const a = await submit(briefWith("We can host the site and set up "
        + "hosting for you."));
      expect(a.ok).toBe(false);
      expect(said(a)).toMatch(/owner terms: 4qt/);
    });
  it("refuses a quote for a third round and a VAT rate", async () => {
    expect(said(await submit(briefWith("I will send you a quote for the "
      + "third round.")))).toMatch(/4rq/);
    expect(said(await submit(briefWith("UAE VAT is 5% on the order."))))
      .toMatch(/4ru/);
  });
  it("refuses the brand written wrongly, in Arabic too", async () => {
    expect(said(await submit(briefWith("مبين فلو"))))
      .toMatch(/4pu/);
  });
  it("does not stop a clean brief for the owner terms", async () => {
    const a = await submit(briefWith("The client sells dates in Dubai."));
    expect(said(a)).not.toMatch(/owner terms/);
  });
});

describe("the gate in TypeScript", () => {
  it("collects every string of a body", () => {
    expect(marketingBodyStrings({ a: "x", b: [{ c: "y" }, 3] }))
      .toEqual(["x", "y"]);
  });
  it("refuses and passes as the .mjs gate does", () => {
    expect(marketingOwnerTermProblem("We post for you.", "mail"))
      .toMatch(/4gl/);
    expect(marketingOwnerTermProblem("We post for you.", "mail:scheduling"))
      .toBeNull();
    expect(marketingOwnerTermProblem("No VAT is charged.", "brief")).toBeNull();
  });
});
