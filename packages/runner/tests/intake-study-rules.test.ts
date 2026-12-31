// What the chat's agent is told to study and the closing reader to ask
// (LEDGER 5dq).
import { describe, expect, it } from "vitest";
import { MARKETING_UNDERSTOOD, MARKETING_UNDERSTOOD_AR }
  from "@payroll/marketing/marketing";
import { BROWSE_RULES } from "../src/intake-browse-seat";
import { stagedReviewRules } from "../src/intake-stages";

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
