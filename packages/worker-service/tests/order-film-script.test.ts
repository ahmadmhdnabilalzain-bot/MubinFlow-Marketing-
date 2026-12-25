// 4xa: the film's script is the client's move, told in their words.
import { describe, expect, it } from "vitest";
import { CLIENT_STEPS, isClientStep, PAID_STEPS }
  from "../src/order-steps";

describe("the website film's script step", () => {
  it("is the client's own move and spends nothing", () => {
    expect(isClientStep("website-film-script")).toBe(true);
    expect(PAID_STEPS).not.toContain("website-film-script");
    expect(CLIENT_STEPS["website-film-script"]!.en)
      .toBe("read your film's script and approve it");
  });
});
