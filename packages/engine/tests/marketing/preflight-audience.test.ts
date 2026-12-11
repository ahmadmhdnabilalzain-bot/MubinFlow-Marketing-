import { describe, expect, it } from "vitest";
import { marketingPreflightRun } from "../../src/marketing";

const base = { kind: "post", text: "Organic cotton throw",
  today: "2026-12-10" };

describe("the audience of the claims input", () => {
  it("is read at the top level", () => {
    const r = marketingPreflightRun({ ...base,
      audience: "babies-children" });
    expect(r).toMatchObject({ ok: true, outcome: "hold" });
  });
  it("is still read inside claims", () => {
    const r = marketingPreflightRun({ ...base,
      claims: { audience: "babies-children" } });
    expect(r).toMatchObject({ ok: true, outcome: "hold" });
  });
  it("is a plain post without it", () => {
    expect(marketingPreflightRun(base)).toMatchObject({ outcome: "pass" });
  });
  it("is refused elsewhere, saying where it belongs", () => {
    const r = marketingPreflightRun({ ...base,
      offer: { audience: "babies-children" } });
    expect(r).toMatchObject({ ok: false });
    expect(JSON.stringify(r)).toContain("top level");
  });
  it("refuses an audience that is not one of the two", () => {
    expect(marketingPreflightRun({ ...base, audience: "adults" }))
      .toMatchObject({ ok: false });
  });
});
