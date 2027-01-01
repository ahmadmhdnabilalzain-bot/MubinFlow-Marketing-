// What the chat's agent is told to study and the closing reader to ask
// (LEDGER 5dq).
import { describe, expect, it } from "vitest";
import { MARKETING_INTAKE_SERVICES } from "@payroll/contract";
import { MARKETING_UNDERSTOOD, MARKETING_UNDERSTOOD_AR }
  from "@payroll/marketing/marketing";
import { BROWSE_RULES } from "../src/intake-browse-seat";
import { stagedChatRules, stagedReviewRules }
  from "../src/intake-stages";

describe("the study of the client's pages", () => {
  it.each([/phone and a computer/, /how old it seems/,
    /last dated content/, /copyright year/, /software hints/,
    /never guess/, /services/, /sector/])("is told: %s", (part) => {
    expect(BROWSE_RULES).toMatch(part);
  });
  it("names the section of the brief the client reads", () => {
    expect(BROWSE_RULES).toContain(MARKETING_UNDERSTOOD);
  });
});

it("asks the closing reader the plain question of every line", () => {
  expect(stagedReviewRules("website")).toContain("Of each line ask: is "
    + "this answer a fact a stranger could work from?");
});

it("heads and writes it in Arabic for an Arabic chat", () => {
  expect(BROWSE_RULES).toContain(MARKETING_UNDERSTOOD_AR);
  expect(BROWSE_RULES).toMatch(/Arabic chat written in Arabic/);
});

it.each(MARKETING_INTAKE_SERVICES)(
  "%s: the chat never saves a put-off as an answer", (service) => {
    expect(stagedChatRules(service)).toContain("A put-off, a non-answer "
      + "or \"look at my page\" is never saved as an answer: save "
      + "nothing, say what is missing and ask again.");
    expect(stagedChatRules(service)).toContain("ask about one line to "
      + "a message and name it in `asksBack`");
  });

it.each([/for a page, open it and propose what you read for their yes/,
  /one line a page/, /Arabic line starts in Arabic, the address after/,
  /beside one platform word, with no @, is that profile/,
  /@name with no platform: ask which/,
  /Never ask again for a page or an address they gave/])(
  "the browsing agent is told: %s", (part) => {
    expect(BROWSE_RULES).toMatch(part);
  });

it.each(MARKETING_INTAKE_SERVICES)(
  "%s: the closing reader is shown each kind of non-answer", (service) => {
    const rules = stagedReviewRules(service);
    for (const kind of ["puts it off", "hands it to someone else",
      "asks us back", "says nothing", "forgot", "points to a page",
      "a bare yes"]) expect(rules).toContain(`- ${kind}:`);
    for (const example of ["I'll send it later", "بعدين أخبرك",
      "my accountant knows", "what do you think?", "مب متذكر",
      "as2al abooy", "check our instagram", "wallah mdri"]) {
      expect(rules).toContain(example);
    }
    expect(rules).toContain("A true name may look like one of these");
    for (const later of ["أشوف وأرد عليك", "I'll tell you after Eid",
      "ba3dain"]) expect(rules).toContain(later);
  });
