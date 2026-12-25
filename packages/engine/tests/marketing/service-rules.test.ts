import { describe, expect, it } from "vitest";
import { marketingRevisionCheck } from "../../src/marketing";

describe("revision check", () => {
  const delivered = ["logo-primary", "favicon"];
  const chk = (points: any[], roundsLeft = 1) =>
    marketingRevisionCheck({ points, delivered, roundsLeft });
  it("starts the round on specific points within the brief", () => {
    expect(chk([{ target: "logo-primary",
      change: "make the arabic letters 10 percent larger" }]).verdict)
      .toBe("start");
  });
  it("asks again on a vague point or an unnamed item", () => {
    expect(chk([{ target: "logo-primary", change: "make it better" }]))
      .toMatchObject({ verdict: "clarify", vague: ["logo-primary"] });
    expect(chk([{ target: "poster",
      change: "use the darker blue on the mark" }]).verdict)
      .toBe("clarify");
    expect(chk([]).verdict).toBe("clarify");
  });
  it("a new direction is a new order, not a revision", () => {
    expect(chk([{ target: "logo-primary",
      change: "we want a new direction with a lion" }]))
      .toMatchObject({ verdict: "request-routing",
        outside: ["logo-primary"] });
  });
  it("no round left: no revision", () => {
    expect(chk([{ target: "logo-primary",
      change: "make the arabic letters larger please" }], 0).verdict)
      .toBe("no-round");
  });
});
