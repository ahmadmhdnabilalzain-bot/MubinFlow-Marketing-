// A death at any commit of the order's files during a picture round: the
// picture is never bought twice, and the round ends done or under a row.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { changeWorld } from "./change-kit";
import { stand, withPicture } from "./change-stand";

/** Every file commit under `dir` from the nth on fails until revived. */
function mortal(dir: string, die: number) {
  const real = fs.renameSync;
  const at = { n: 0, dead: false, revive: () => { fs.renameSync = real; } };
  fs.renameSync = (from, to) => {
    if (String(to).startsWith(dir)) {
      if ((at.n += 1) === die) at.dead = true;
      if (at.dead) throw new Error("the process died");
    }
    return real(from, to);
  };
  return at;
}

const run = async (die: number) => {
  const s = stand();
  s.say.pick = { asks: "pictures", pictures: ["hero.png"] };
  const w = await changeWorld(s.makers, s.flow);
  withPicture(w.file);
  await w.ask("I would like a different picture.");
  const at = mortal(path.dirname(w.file), die);
  await w.tick().catch(() => undefined);
  const writes = at.n;
  at.revive();
  for (let i = 0; i < 12; i += 1) await w.tick();
  const done = (await w.rounds())[0]!.done;
  const rows = w.held().map((r) => r.matter).join();
  return { die, writes, done, rows, drawn: s.n.drawn.length,
    made: s.n.made.length };
};

describe("a picture round, killed", () => {
  it("buys once at most and never ends silently", async () => {
    const { writes } = await run(0);
    expect(writes).toBeGreaterThan(5);
    const bad: string[] = [];
    for (let die = 1; die <= writes; die += 1) {
      const got = await run(die);
      process.stdout.write(`\nK ${JSON.stringify(got)}\n`);
      const ended = got.done ? got.rows === "" : got.rows !== "";
      if (got.drawn > 1 || got.made > 1 || !ended) bad.push(
        JSON.stringify(got));
    }
    expect(bad).toEqual([]);
  }, 900_000);
});
