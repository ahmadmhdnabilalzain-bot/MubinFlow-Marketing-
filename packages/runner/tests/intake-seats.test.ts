// Every seat of the chat runs on its own agent's model (5dh): the
// speaker, client onboarding, on Opus; the account manager, who reviews,
// on Sonnet (5bn). No caller names a model.
import { describe, expect, it } from "vitest";
import { marketingModelOf } from "@payroll/contract";
import { runnerIntakeSeats } from "../src/intake-seats";
import { ROOT } from "./kit";

const LIMITS = { maxTurns: 2, maxSeconds: 30, maxCostMicros: 100_000 };

const STATE = { service: "website", turns: [], floor: {}, benchmarks: [],
  brief: {}, uploads: [], materials: [] };

async function askedBy(run: (s: ReturnType<typeof runnerIntakeSeats>) =>
  Promise<unknown>): Promise<string[]> {
  const asked: string[] = [];
  const session = { run: async (r: { model: string }) => {
    asked.push(r.model);
    throw new Error("enough");
  } } as never;
  const seats = runnerIntakeSeats({ root: ROOT, session, limits: LIMITS });
  await expect(run(seats)).rejects.toThrow();
  return asked;
}

describe("the interview's seats", () => {
  it("speaks on client onboarding's own model, Opus", async () => {
    const asked = await askedBy((s) => s.agent({ state: STATE,
      floorMissing: [], open: [], prefilled: [], sectors: [],
      turnFiles: [], siteFacts: [] } as never));
    expect(asked).toEqual([marketingModelOf("client-onboarding")]);
    expect(asked).toEqual(["claude-opus-5-6"]);
  });
  it("reviews on the account manager's own model, Sonnet", async () => {
    const asked = await askedBy((s) => s.reviewer({ service: "website",
      brief: [], floor: {} } as never));
    expect(asked).toEqual(["claude-sonnet-5-6"]);
  });
});
