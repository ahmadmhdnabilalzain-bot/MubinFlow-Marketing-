import { describe, expect, it } from "vitest";
import {
  MarketingSecurityQuestionnaireAnswers,
} from "../src/marketing-art-security-questionnaire-answers";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("security-questionnaire-answers");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingSecurityQuestionnaireAnswers, withPath(good, p, v));

describe("security-questionnaire-answers", () => {
  it("accepts the fixture", () => {
    const r = MarketingSecurityQuestionnaireAnswers.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });

  it.each([
    ["a regime outside the list", "body.regime", "UK"],
    ["an answer outside the list", "body.answers.0.answer", "maybe"],
    ["an answer with no evidence", "body.answers.0.evidence", undefined],
    ["a claim of certification", "body.notClaimed.statement",
      "The agency is certified."],
    ["hours to tell the client as words",
      "body.breach.hoursToTellClient", "a day"],
    ["a model provider with no read date",
      "body.roles.subProcessors.0.pageRead", undefined],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value).startsWith(p)).toBe(true);
  });

  it("rejects a question that has no answer", () => {
    expect(path("body.answers", good.body.answers.slice(1)))
      .toBe("body.answers");
  });
});
