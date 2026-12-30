// A question never offers what the five services do not hold.
import { describe, expect, it } from "vitest";
import { MARKETING_INTAKE_SERVICES } from "@payroll/contract";
import { marketingIntakeSet }
  from "../../../src/marketing/services/intake-chat-sets";
import { marketingIntakeLine }
  from "../../../src/marketing/services/intake-lines";

const NOT_SOLD = new RegExp([
  "influencer", "paid partnership", "outdoor", "billboard",
  "photo ?shoot", "photograph(y|er)", "videograph", "\\bugc\\b",
  "e-?mail marketing", "\\bsms\\b", "public relations",
  // making photographs or films of the client's people and places
  "should we create:[^?]*(photo|video|film)",
  "\\u0645\\u0624\\u062b\\u0631", "\\u0627\\u0644\\u062e\\u0627\\u0631"
    + "\\u062c\\u064a\\u0629",
].join("|"), "i");

describe.each(MARKETING_INTAKE_SERVICES)("%s", (service) => {
  it("offers only what is sold, in either language", () => {
    const asked = marketingIntakeSet(service).stages
      .flatMap((x) => x.questions);
    expect(asked.length).toBeGreaterThan(0);
    for (const q of asked) {
      for (const text of [q.en.join(" "), q.ar.join(" "), q.what ?? ""]) {
        expect(text, q.id).not.toMatch(NOT_SOLD);
      }
    }
  });
});

it("asks what the client itself announces in these months", () => {
  const q = marketingIntakeLine("organic-social", "promotions")!;
  expect(q.en.join(" ")).toMatch(/our posts must announce/);
  expect(q.en.join(" ")).toMatch(/dates and exact terms/);
});
