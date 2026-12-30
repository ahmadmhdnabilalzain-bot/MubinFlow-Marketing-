// A headline whose English names the country and whose Arabic does not is
// never approved, even where both readers say yes: it is refused at the
// headline, before any page is written with it.
import { describe, expect, it } from "vitest";
import { marketingArabicApproved } from "../src/approve";
import { CLEAN, NOW, PASS, rewrite, seat } from "./kit";

const PAIR = [{ id: "card-b-2.headline", ar: "نظام واحد",
  en: "Premium software for UAE company systems" }];

describe("a headline pair that leaves the country out", () => {
  it("is not approved on two yeses", async () => {
    const r = await marketingArabicApproved(
      { subject: "headlines", lines: PAIR },
      { editor: seat("arabic-editor", "sonnet", [PASS]),
        second: seat("second", "opus", [PASS]),
        writer: seat("writer", "sonnet",
          [rewrite("card-b-2.headline", "نظام واحد")]),
        now: NOW, runTools: async () => CLEAN });
    expect(r.approved).toBe(false);
    expect(JSON.stringify(r.record.rounds[0]!.engineFaults))
      .toContain("UAE");
  });
});
