// The real ads maker tells silence from a bad answer: a door that fails or
// gives nothing is asked on the clock, a wrong answer is a try on the
// work. Stand-in doors only.
import { describe, expect, it } from "vitest";
import { AdsSilent } from "@payroll/marketing-worker-service";
import { adsMaker, type MakerDeps } from "../src/ads-maker";

const PLAN = { id: "p1", totalAed: 3000,
  platforms: [{ platform: "meta" as const, dailyAed: 100 }] };

const make = (ask: MakerDeps["ask"]) => adsMaker({ ask,
  brief: async () => ({ business: "B", sector: "s", goals: "g",
    tone: "t" }),
  form: async () => ({ client: "c", goal: "enquiries",
    emirates: ["dubai"], languages: ["english"] }) as never })(
  "c", "o1", PLAN as never).then(() => "made",
  (e) => e instanceof AdsSilent ? "silent" : "failed");

describe("the ads maker's door", () => {
  it.each([
    ["is gone", null, "silent"],
    ["throws", async () => { throw new Error("529 overloaded"); },
      "silent"],
    ["answers nothing", async () => "  ", "silent"],
    ["answers wrongly", async () => "{}", "failed"],
  ] as [string, MakerDeps["ask"], string][])("%s", async (_, ask, got) => {
    expect(await make(ask)).toBe(got);
  });
});
