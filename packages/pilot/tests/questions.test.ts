import { mkdtempSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  questionsFile, questionsLine, questionsText,
} from "../src/questions";

const body = { questionsForClient: { questions: [
  { field: "budget.platformPayer", group: "money",
    ask: "Who pays the platforms?", why: "It sets who opens the account." },
  { field: "snapshot.zone", group: "business",
    ask: "Mainland or free zone?", why: "It decides the licence rules." }] } };

describe("the questions for the client in the pilot", () => {
  it("words them for the client, grouped, with what waits", () => {
    const t = questionsText(body)!;
    expect(t).toContain("## money");
    expect(t).toContain("Who pays the platforms?");
    expect(t).toContain("Waiting for this answer: paid-media-plan");
    expect(t).not.toContain("budget.platformPayer");
  });
  it("is nothing when the brief asks nothing", () => {
    expect(questionsText({ questionsForClient:
      { notApplicable: "complete" } })).toBeNull();
    expect(questionsLine({}, 1)).toBe("");
  });
  it("names the file on the page, in one line", () => {
    expect(questionsLine(body, 2)).toBe("2 questions for the client, in "
      + "pilot/questions-for-client-v2.md");
  });
  it("keeps one file for each version, in the run folder", () => {
    const f = mkdtempSync(path.join(tmpdir(), "q-"));
    expect(questionsFile(f, 1)).toBe(path.join(f, "pilot",
      "questions-for-client-v1.md"));
    expect(existsSync(questionsFile(f, 1))).toBe(false);
  });
});
