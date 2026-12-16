import { describe, expect, it } from "vitest";
import {
  MarketingClientNumber, MarketingJobEvent, MarketingJobNumber,
  MarketingStepRecord, marketingClientNumberShown, marketingJobNumberParse,
  marketingJobNumberShown, marketingDocumentStorageKey,
} from "../src";

const step = (more: object = {}) => ({ client: "rimal-cafe",
  jobNumber: "C-0042-J007", artifact: "creative-brief", role: "qa",
  kind: "review", model: "m", orderFileVersion: 1, round: 1,
  started: "2026-12-16T09:00:00Z",
  files: [], costUsd: 0, findings: 1, returns: 0, decidedBy: null,
  done: false, points: [{ id: "P1", text: "Vague.", rule: "brief",
    kind: "blocking", section: "offer", raisedBy: "qa", round: 1,
    status: "open" }], ...more });

describe("job numbers", () => {
  it("shows a client and a job number, and reads one back", () => {
    expect(marketingClientNumberShown(42)).toBe("C-0042");
    expect(marketingJobNumberShown("C-0042", 7)).toBe("C-0042-J007");
    expect(marketingJobNumberParse("C-0042-J007"))
      .toEqual({ client: "C-0042", n: 7 });
    expect(marketingJobNumberParse("C-42-J7")).toBeNull();
    expect(MarketingClientNumber.safeParse("C-12345").success).toBe(true);
    expect(MarketingJobNumber.safeParse("C-0042-7").success).toBe(false);
  });
  it("keeps a job's documents apart from another job's", () => {
    const d = { envelope: { artifact: "client-brief", version: 1 } };
    expect(marketingDocumentStorageKey({ ...d, jobNumber: "C-0042-J001" }))
      .not.toBe(marketingDocumentStorageKey(
        { ...d, jobNumber: "C-0042-J002" }));
    expect(marketingDocumentStorageKey(d)).toBe("client-brief/-/-/v1");
  });
});

describe("a step record and a job event", () => {
  it("is not done with a blocking point open", () => {
    expect(MarketingStepRecord.safeParse(step()).success).toBe(true);
    expect(MarketingStepRecord.safeParse(step({ done: true })).success)
      .toBe(false);
  });
  it("names its job and says who did it", () => {
    const e = { client: "rimal-cafe", jobNumber: "C-0042-J007", seq: 1,
      at: "2026-12-16T09:00:00Z", by: { kind: "agent", id: "qa" },
      kind: "opened", what: "Job opened" };
    expect(MarketingJobEvent.safeParse(e).success).toBe(true);
    expect(MarketingJobEvent.safeParse({ ...e, by: { kind: "robot",
      id: "x" } }).success).toBe(false);
  });
});
