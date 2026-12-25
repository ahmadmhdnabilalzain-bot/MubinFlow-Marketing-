import { describe, expect, it } from "vitest";
import {
  MARKETING_TOOLS, MarketingConsult, MarketingConsultAnswerInput,
  MarketingConsultInput, MarketingTask,
} from "../src";

const ok = (s: { safeParse(v: unknown): { success: boolean } }, v: unknown) =>
  s.safeParse(v).success;
const ask = { client: "c1", to: "copywriter", question: "Which tone?" };

describe("consult input", () => {
  it("takes a short question, with up to four short options", () => {
    expect(ok(MarketingConsultInput, ask)).toBe(true);
    expect(ok(MarketingConsultInput, { ...ask, options: ["a", "b", "c",
      "d"], ref: { artifact: "copy-deliverable", version: 1 } })).toBe(true);
  });
  it("takes a long question, five options and a long option (4za)", () => {
    const bad = (v: object) => ok(MarketingConsultInput, { ...ask, ...v });
    expect(bad({ question: "x".repeat(900) })).toBe(true);
    expect(bad({ options: ["a", "b", "c", "d", "e"] })).toBe(true);
    expect(bad({ options: ["x".repeat(200)] })).toBe(true);
    expect(bad({ options: [] })).toBe(false);
    expect(bad({ extra: 1 })).toBe(false);
  });
});

describe("consult_answer input", () => {
  const a = { client: "c1", consult: "k1", answer: "Warm." };
  it("takes a long answer and any option index (rule 4za)", () => {
    expect(ok(MarketingConsultAnswerInput, a)).toBe(true);
    expect(ok(MarketingConsultAnswerInput, { ...a, choice: 7 })).toBe(true);
    expect(ok(MarketingConsultAnswerInput, { ...a, choice: -1 })).toBe(false);
    expect(ok(MarketingConsultAnswerInput, { ...a,
      answer: "x".repeat(2000) })).toBe(true);
    expect(ok(MarketingConsultAnswerInput, { ...a, answer: " " }))
      .toBe(false);
  });
});

describe("the catalogue and the records", () => {
  it("lists both tools with a description", () => {
    expect(MARKETING_TOOLS.consult.description.length).toBeGreaterThan(10);
    expect(MARKETING_TOOLS.consult_answer.input).toBe(
      MarketingConsultAnswerInput);
  });
  it("keeps a consult from question to answer", () => {
    const open = { id: "k1", client: "c1", asker: "copywriter",
      to: "marketing-strategist", askerTask: "t1", consultTask: "t2", n: 1,
      question: "Which tone?", state: "open", channel: "consult",
      turns: [{ by: "copywriter", kind: "ask", text: "Which tone?",
        at: "2026-12-11T08:00:00.000Z" }],
      askedAt: "2026-12-11T08:00:00.000Z" };
    expect(ok(MarketingConsult, open)).toBe(true);
    expect(ok(MarketingConsult, { ...open, turns: [] })).toBe(false);
    expect(ok(MarketingConsult, { ...open, state: "answered" })).toBe(false);
    expect(ok(MarketingConsult, { ...open, state: "answered",
      answer: "Warm.", answeredAt: "2026-12-11T08:01:00.000Z" })).toBe(true);
    expect(ok(MarketingConsult, { ...open, choice: 0 })).toBe(false);
  });
  it("lets a task be a consult, and wait on one", () => {
    const t = { id: "11111111-1111-4111-8111-111111111111", client: "c1",
      agent: "copywriter", artifact: "consult", step: "start", todo: "x",
      builtFrom: [], period: "2026-12-01-31d", version: 1, state: "blocked",
      blockedReason: "consult", blockedAt: "2026-12-11T08:00:00.000Z",
      blockedNote: "waiting for consult k1",
      createdAt: "2026-12-11T08:00:00.000Z" };
    expect(ok(MarketingTask, t)).toBe(true);
    expect(ok(MarketingTask, { ...t, state: "queued" })).toBe(false);
  });
});
