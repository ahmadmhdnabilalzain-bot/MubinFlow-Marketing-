// A side says no to the manager's ruling: the manager's task for a new
// one is a step the walk runs.
import { describe, expect, it } from "vitest";
import { marketingConsultSteps } from "../../../src/marketing";
import { CLIENT, m2aRig, PERIOD } from "./m2a-kit";
import { answer, asked, close, talkOf } from "./talk-kit";

describe("a no after the ruling", () => {
  it("puts the manager's task among the steps", async () => {
    const r = await m2aRig();
    const { id } = await asked(r);
    for (let n = 1; n <= 3; n += 1) {
      await answer(r, id, "marketing-strategist", `Answer ${n}.`);
      const a = await close(r, id, "copywriter", false, `No ${n}.`);
      expect(a.ok, a.message).toBe(true);
    }
    const ruler = (await talkOf(r, id)).ruler!;
    expect((await answer(r, id, ruler, "Warm, final.")).ok).toBe(true);
    const no = await close(r, id, "marketing-strategist", false, "No.");
    expect(no.ok, no.message).toBe(true);
    const steps = await marketingConsultSteps(r.ports.store, CLIENT,
      PERIOD);
    expect(steps.map((s) => s.by)).toContain(ruler);
  });
});
