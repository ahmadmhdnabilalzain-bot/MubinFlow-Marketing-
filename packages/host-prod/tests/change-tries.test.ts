// Every try that reached the maker counts, passed or failed: at most
// three, then one held row and nothing bought by the clock.
import { describe, expect, it } from "vitest";
import { changeWorld } from "./change-kit";
import { stand, type Stand } from "./change-stand";

const run = async (set: (s: Stand) => void) => {
  const s = stand();
  set(s);
  const w = await changeWorld(s.makers, s.flow);
  await w.ask("Make the headline larger.");
  for (let i = 0; i < 150; i += 1) await w.tick();
  for (let i = 0; i < 40; i += 1) await w.day();
  return { s, w };
};

describe("a build that is refused", () => {
  it.each([
    ["by its maker", (s: Stand) => { s.say.maker = "refuses"; }],
    ["by the flow", (s: Stand) => { s.say.flow = "refuses"; }],
    ["by a maker that breaks", (s: Stand) => { s.say.maker = "throws"; }],
  ])("%s is tried three times and held", async (_n, set) => {
    const { s, w } = await run(set);
    expect([s.n.made.length, s.n.judged]).toEqual([3, 0]);
    expect(w.held().map((r) => r.matter)).toEqual(["build-review/1"]);
    expect(w.held()[0]!.why).not.toContain("asked again");
  }, 300_000);

  it("a maker out of reach costs nothing and is asked again", async () => {
    const { s, w } = await run((x) => { x.say.maker = "silent"; });
    expect(s.n.made.length).toBeGreaterThan(3);
    expect(w.order().changeRound.makes).toBe(0);
    s.say.maker = "ok";
    for (let i = 0; i < 3; i += 1) await w.day();
    expect((await w.rounds())[0]!.done).toBe(true);
  }, 300_000);

  it("a silent developer costs no try and builds once back", async () => {
    const { s, w } = await run((x) => { x.say.maker = "hushed"; });
    expect(s.n.made.length).toBeGreaterThan(3);
    expect(w.order().changeRound.makes).toBe(0);
    expect(w.held().map((r) => r.matter)).toEqual(["build-review/1"]);
    s.say.maker = "ok";
    for (let i = 0; i < 3; i += 1) await w.day();
    expect((await w.rounds())[0]!.done).toBe(true);
    expect(w.held()).toEqual([]);
  }, 300_000);
});
