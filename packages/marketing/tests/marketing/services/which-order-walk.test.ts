// The question through the orchestrator's own walk: a step of the walk
// reads a document two orders hold, the answer is given, and the walk
// alone takes the task on. Nothing is called by hand.
import { describe, expect, it } from "vitest";
import { J, answer, closeJob, rows, walking } from "./which-order-kit";
import { CLIENT } from "./m2a-kit";

const BOTH = `answer with the number only: ${J[0]} or ${J[1]}`;

// a whole walk of the rig takes longer than the 5 s default
describe("which order, through the walk", { timeout: 60_000 }, () => {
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
  it("keeps the asked orders with the row: a later write that fails "
    + "loses nothing", async () => {
      const w = await walking();
      // the reader's probe: the first later write of the list fails
      const store = w.r.ports.store as unknown as Record<string,
        (...a: unknown[]) => Promise<unknown>>;
      const real = store.replace!.bind(store);
      let failed = 0;
      store.replace = (...a) => a[1] === "alarm"
        && (a[2] as { asked?: unknown }).asked && failed++ === 0
        ? Promise.resolve({ ok: false, code: "failed", message: "x" })
        : real(...a);
      await w.walk();
      await answer(w.r, J[1]);
      for (let n = 0; n < 3; n++) await w.walk();
      expect(await w.task()).toMatchObject({ jobNumber: J[1],
        state: "done" });
    });
  it("asks which order again for a row filed without its list",
    async () => {
      const w = await walking();
      await w.walk();
      const l = await w.r.ports.store.list(CLIENT, "alarm", (a) =>
        a.subject.startsWith("which-order"));
      for (const { record, version } of l.ok ? l.records : []) {
        const { asked: _a, ...old } = record;
        await w.r.ports.store.replace(CLIENT, "alarm", old, version);
      }
      await answer(w.r, J[1]);
      await w.walk();
      const open = (await rows(w.r)).filter((a) => !a.answer && !a.closedAt);
      expect(open.map((a) => a.asked)).toEqual([[...J]]);
      await answer(w.r, J[1]);
      for (let n = 0; n < 3; n++) await w.walk();
      expect(await w.task()).toMatchObject({ jobNumber: J[1],
        state: "done" });
    });
});
