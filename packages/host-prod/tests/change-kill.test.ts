// A death at any write of the change round: the ticks after it still end
// in one round, done once, with no row left standing.
import { describe, expect, it } from "vitest";
import { changeWorld, CHANGE_CLIENT, JOB } from "./change-kit";
import { stand } from "./change-stand";

type Store = Record<string, (...a: never[]) => Promise<unknown>>;

/** The store's nth write and everything after it fails until revived. */
function mortal(store: Store) {
  const at = { n: 0, die: 0, dead: false };
  for (const k of ["create", "replace", "transaction", "get", "list"]) {
    const real = store[k]!.bind(store);
    const write = !["get", "list"].includes(k);
    store[k] = async (...a) => {
      if (write && (at.n += 1) === at.die) at.dead = true;
      if (at.dead) throw new Error("the process died");
      return real(...a);
    };
  }
  return at;
}

const run = async (die: number) => {
  const s = stand();
  const w = await changeWorld(s.makers, s.flow);
  await w.ask("Make the headline larger.");
  const at = mortal(w.h.ports.store as never);
  at.die = die;
  await w.tick().catch(() => undefined);
  const writes = at.n;
  at.die = 0;
  at.dead = false;
  for (let i = 0; i < 45; i += 1) await w.tick();
  return { s, w, writes };
};

describe("the change round, killed", () => {
  it("ends done, once, wherever it dies", async () => {
    const { writes } = await run(0);
    expect(writes).toBeGreaterThan(3);
    const bad: string[] = [];
    for (let die = 1; die <= writes; die += 1) {
      const { s, w } = await run(die);
      const rounds = await w.rounds();
      const rows = w.held().map((r) => r.matter);
      const got = { die, done: rounds.map((r) => r.done).join(),
        made: s.n.made.length, judged: s.n.judged, rows: rows.join() };
      console.log(JSON.stringify(got));
      if (got.done !== "true" || got.made !== 1 || got.judged > 2
        || rows.length > 0) bad.push(JSON.stringify(got));
    }
    expect(bad).toEqual([]);
  }, 600_000);

  it("is one round when the command and the step start together",
    async () => {
      const s = stand();
      const w = await changeWorld(s.makers, s.flow);
      await w.ask("Make the headline larger.");
      const m = await import("@payroll/marketing/marketing");
      const world = { m, store: w.h.ports.store, client: CHANGE_CLIENT,
        job: JOB, env: { store: w.h.ports.store, now: w.h.time.iso } };
      const tool = new URL("../../../tools/lib/adjust-check.mjs",
        import.meta.url).href;
      const { checkRound } = await import(tool) as {
        checkRound(w: object, i: object, o: unknown): Promise<void> };
      const command = () => checkRound(world, { order: w.order(),
        file: w.file, round: 1, change: "Made larger." },
      s.makers["change-round"]);
      await Promise.all([w.tick(), command()]);
      for (let i = 0; i < 4; i += 1) await w.tick();
      expect((await w.rounds()).map((r) => r.done)).toEqual([true]);
      expect(s.n.made.length).toBeLessThanOrEqual(1);
      expect(s.n.judged).toBe(1);
      expect(w.held()).toEqual([]);
    }, 90_000);
});
