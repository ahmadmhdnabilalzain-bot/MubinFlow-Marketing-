// 5bn: the seat that speaks in the interview is on the account manager's
// model in every road, whatever model the host names.
import { describe, expect, it } from "vitest";
import { speakerModel, runnerIntakeSeats } from "../src/intake-seats";
import { ROOT } from "./kit";

const LIMITS = { maxTurns: 2, maxSeconds: 30, maxCostMicros: 100_000 };

describe("the interview's speaker", () => {
  it("runs on Sonnet even when the host names another", async () => {
    const asked: string[] = [];
    const session = { run: async (r: { model: string }) => {
      asked.push(r.model);
      throw new Error("enough");
    } } as never;
    const seats = runnerIntakeSeats({ root: ROOT, session,
      model: "claude-opus-5-6", limits: LIMITS });
    await expect(seats.agent({ state: { service: "website", turns: [],
      floor: {}, benchmarks: [], brief: {}, uploads: [],
      materials: [] }, floorMissing: [], open: [], prefilled: [],
    sectors: [], turnFiles: [], siteFacts: [] } as never))
      .rejects.toThrow();
    expect(asked).toEqual([speakerModel(ROOT)]);
    expect(speakerModel(ROOT)).toBe("claude-sonnet-5-6");
  });
});
