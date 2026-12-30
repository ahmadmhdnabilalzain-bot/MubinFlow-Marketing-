// A change asked of a built site when the maker bills and then says
// nothing, or our key is refused: no round is spent on it, the maker is
// asked on the quiet clock only, and the answer is taken when it comes.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { noAnswer } from "../../../tools/lib/seat-silence.mjs";
import { changeWorld } from "./change-kit";
import { stand } from "./change-stand";

const WORDS = "Make the headline larger.";
const DAY = 144; // ticks of ten minutes

async function world(fail: () => Error) {
  const s = stand();
  const real = s.makers["website-build"];
  const calls: number[] = [];
  let down = true, n = 0;
  s.makers["website-build"] = (async (a: never) => {
    calls.push(n);
    if (down) throw fail();
    return (real as (x: never) => Promise<unknown>)(a);
  }) as never;
  const w = await changeWorld(s.makers, s.flow);
  await w.ask(WORDS);
  return { s, w, up: () => { down = false; },
    run: async (ticks: number) => {
      for (let i = 0; i < ticks; i += 1, n += 1) await w.tick();
    },
    perDay: (days: number) => Array.from({ length: days }, (_, d) =>
      calls.filter((t) => t >= d * DAY && t < (d + 1) * DAY).length) };
}

describe("a change round nobody can build yet", () => {
  it("a silent maker is asked on the quiet clock only", async () => {
    const r = await world(() => noAnswer("the maker gave no answer"));
    await r.run(5 * DAY);
    console.log("SILENT calls a day", r.perDay(5));
    expect(Math.max(...r.perDay(5).slice(1))).toBeLessThanOrEqual(5);
    r.up();
    await r.run(40);
    expect((await r.w.rounds())[0]!.done).toBe(true);
  }, 600_000);

  it("a refused key spends none of the round's makes", async () => {
    const r = await world(() => Object.assign(new Error("key refused"),
      { account: true }));
    await r.run(2 * DAY);
    console.log("REFUSED calls a day", r.perDay(2),
      r.w.order().changeRound, r.w.held().map((h) => h.matter));
    expect(r.w.order().changeRound.makes).toBe(0);
    expect(r.w.order().changeRound.stopped).toBeUndefined();
    r.up();
    await r.run(80);
    expect((await r.w.rounds())[0]!.done).toBe(true);
  }, 600_000);
});
