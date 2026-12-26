// The question through the orchestrator's own walk: a step of the walk
// reads a document two orders hold, the answer is given, and the walk
// alone takes the task on. Nothing is called by hand.
import { describe, expect, it } from "vitest";
import { J, answer, closeJob, rows, walking } from "./which-order-kit";

const BOTH = `answer with the number only: ${J[0]} or ${J[1]}`;

describe("which order, through the walk", () => {
  it.each([`${J[1]}`, `  ${J[1].toLowerCase()}.  `])(
    "'%s' is taken: the task is run again, once, and the row then closes",
    async (words) => {
      const w = await walking();
      await w.walk();
      expect([(await w.task()).state, (await rows(w.r)).length])
        .toEqual(["blocked", 1]);
      const before = w.runs();
      await answer(w.r, words);
      for (let n = 0; n < 5; n++) await w.walk();
      expect(await w.task()).toMatchObject({ jobNumber: J[1],
        state: "done" });
      expect(w.runs() - before).toBe(1);
      const [row, ...more] = await rows(w.r);
      expect(more).toEqual([]);
      expect(row!.closedWhy).toBe("the task ran with it");
    });
  it.each([`not ${J[0]}, the other one`,
    `${J[0]} is the old one, do not use it`, `${J[1]} (not ${J[0]})`,
    "C-0001-J009", "the second one, please"])(
    "'%s' is asked again, and gives the task no order", async (words) => {
      const w = await walking();
      await w.walk();
      for (const day of [1, 3]) {
        await answer(w.r, words);
        await w.walk();
        await w.later(day);
        expect((await w.task()).jobNumber).toBeUndefined();
        const open = (await rows(w.r)).filter((a) => !a.answer
          && !a.closedAt);
        expect(open).toHaveLength(1);
        expect(open[0]!.figures).toContain(BOTH);
      }
    });
  it("asks again where the named order closed meanwhile", async () => {
    const w = await walking();
    await w.walk();
    await closeJob(w.r, J[1]);
    await answer(w.r, J[1]);
    await w.walk();
    await w.later(1);
    expect((await w.task()).jobNumber).toBeUndefined();
    expect((await rows(w.r)).filter((a) => !a.answer && !a.closedAt))
      .toHaveLength(1);
  });
});
