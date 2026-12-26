// The social order's lines once the group's Arabic has its approved
// record (4me): a fixture record in place of org/client-arabic.
import { describe, expect, it, vi } from "vitest";
import { marketingClientLineHeld } from "@payroll/contract";
import { socialLine, socialLineIds } from "../src/social-order-lines";

vi.mock("../../../org/client-arabic/gated.json",
  () => ({ default: { gated: ["social"] } }));

const AR = /[\u0600-\u06FF]/;
const slots = { count: 3, day: "d", platform: "p", hours: 48, left: 24,
  by: "b", first: "f", to: "t", time: "9", made: 1, total: 3, why: "w",
  list: "l", pick: 1, idea: "i", answer: "a", wish: "w", old: "o",
  fact: "f" };

describe("social lines with an approved Arabic record (4me)", () => {
  it("gives Arabic for every line that is not held in English", () => {
    const open = socialLineIds().filter((id) =>
      !marketingClientLineHeld(`social.lines.${id}`));
    expect(open).toContain("revised");
    // changed since the group's gate run: held, and so English
    for (const id of ["payment", "revision-used", "delivery"]) {
      expect(open).not.toContain(id);
      expect(socialLine(id, slots).ar).toBe(socialLine(id, slots).en);
    }
    for (const id of open) expect(socialLine(id, slots).ar).toMatch(AR);
  });
});
