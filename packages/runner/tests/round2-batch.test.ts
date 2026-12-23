// What keeps a batch safe over a restart: the same run asks with the
// same words under the same key, and is told to forget only once its
// end is recorded.
import { describe, expect, it } from "vitest";
import { fakeHost, make, scripted, TASK } from "./kit";

describe("a run over a restart", () => {
  it("builds the same request both times", async () => {
    const asked = async () => {
      const s = scripted(async () => undefined);
      await make(s).runner.run(TASK.client, { task: TASK,
        tools: fakeHost().host });
      const r = s.seen[0]!;
      return [r.system, r.first, r.tools.map((t) => t.name)];
    };
    const first = await asked();
    await new Promise((f) => setTimeout(f, 20));
    expect(await asked()).toEqual(first);
  });

  it("forgets only after its end is recorded", async () => {
    let atForget: string | undefined;
    let events: { kind: string }[] = [];
    const s = scripted(async () => ({
      recorded: async () => { atForget = events.at(-1)?.kind; } }));
    const made = make(s);
    events = made.events;
    await made.runner.run(TASK.client, { task: TASK,
      tools: fakeHost().host });
    expect(atForget).toBe("end");
  });
});
