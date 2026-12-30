// A held step of an order is the account manager's to answer: it gets one
// task, which names the go on and its round. A paid send stays a person's.
import { describe, expect, it } from "vitest";
import { marketingMemoryStore } from "../../../src/marketing";
import { marketingFigureSteps, marketingFigureTodo }
  from "../../../src/marketing/services/orchestrator-figures";

const C = "c1";
const AT = "2026-12-21T06:00:00.000Z";
const world = async (subject: string) => {
  const store = marketingMemoryStore();
  await store.create(C, "alarm", { client: C, kind: "talk-held", subject,
    raisedAt: AT, answerBy: AT, figures: "held", clientWords: "Held.",
    owner: "account-manager", shelf: "run" } as never);
  const steps = await marketingFigureSteps(store, C, "2026-12", AT);
  return { store, steps };
};

describe("an order's held step", () => {
  it("is asked of the account manager, with the go on and round",
    async () => {
      const x = await world("run o-9 social-paper 2026-12-21");
      expect(x.steps).toMatchObject([{ by: "account-manager" }]);
      const todo = await marketingFigureTodo(x.store, C, x.steps[0]!);
      expect(todo).toContain('"goOn": true');
      expect(todo).toContain('"round": 0');
    });

  it.each(["run 1f2e3d", "run o-9 paid:ab12 2026-12-21"])(
    "%s is no agent's", async (subject) => {
      expect((await world(subject)).steps).toEqual([]);
    });
});
