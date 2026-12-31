// A task that asks a manager's ruling is run as one: the ruling model,
// and the mark on the whole call (5dh).
import { describe, expect, it } from "vitest";
import { marketingModelNow } from "@payroll/contract/ruling";
import runtime from "../../../org/runtime.json";
import { TASK, fakeHost, make, scripted } from "./kit";

async function sent(ruling: boolean) {
  let marked = "";
  const s = scripted(async () => {
    marked = marketingModelNow("unmarked");
  });
  const { runner } = make(s);
  // a seat whose own model is not the ruling one
  await runner.run(TASK.client, { task: { ...TASK, agent: "copywriter",
    ...(ruling ? { ruling: true as const } : {}) }, tools: fakeHost().host });
  return { model: s.seen[0]!.model, marked };
}

describe("the ruler's task", () => {
  it("goes out on the ruling model, marked as a ruling", async () => {
    expect(await sent(true)).toEqual({ model: runtime.rulingModel,
      marked: runtime.rulingModel });
  });
  it("leaves any other task as it was", async () => {
    const got = await sent(false);
    expect(got.marked).toBe("unmarked");
    expect(got.model).not.toBe(runtime.rulingModel);
  });
});
