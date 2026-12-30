// The rule of paid campaigns: whatever dies or goes wrong, a campaign
// that can spend is counted live, is brought to what is wanted of it or
// said not to be, and the spend never passes the approved sum.
import { describe, expect, it } from "vitest";
import type { AdsPlatform } from "../src/ads-ports";
import { at, C, ORDER } from "./ads-kit";
import { approved, world, type Faults, type World } from "./ads-switch-kit";

/** Thirty-two days: each live campaign spends its day, then a pass. */
async function month(w: World) {
  for (let day = 1; day <= 32; day += 1) {
    const when = at(24 * day + 4);
    const gulf = when.slice(0, 10);
    for (const [id, s] of w.state) {
      if (s === "live") w.spent.set(`${id}/${gulf}`, w.daily.get(id)!);
    }
    await w.pass(when);
    w.restart();
    await w.pass(when);
    expect(await w.rule(), `day ${day}`).toBe("kept");
  }
}
const total = (w: World) => [...w.spent.values()].reduce((a, b) => a + b, 0);

async function killedAt(n: number, platforms: AdsPlatform[],
  f: Faults = {}) {
  const w = world(platforms, f);
  const sum = await approved(w, platforms);
  w.kill.steps = 0;
  w.kill.at = n;
  await w.pass(at(4));
  const reached = w.kill.steps >= n;
  w.restart();
  expect(await w.rule(), `killed at step ${n}`).toBe("kept");
  await w.pass(at(5));
  await month(w);
  // it did run, and did not pass the sum
  expect(total(w), `killed at step ${n}`).toBeGreaterThan(sum * 0.9);
  expect(total(w), `killed at step ${n}`).toBeLessThanOrEqual(sum);
  expect([...w.state.values()].filter((s) => s === "live"),
    `killed at step ${n}`).toEqual([]);
  return reached;
}

describe.each([[["meta"] as AdsPlatform[]],
  [["meta", "tiktok"] as AdsPlatform[]]])("the process dies, %j", (xs) => {
  it("between any two steps of the launch", async () => {
    let n = 1;
    while (await killedAt(n, xs)) n += 1;
    expect(n).toBeGreaterThan(10);
  }, 240_000);
});

describe("a start applied and then lost", () => {
  it.each([["meta"], ["tiktok"]] as const)("on %s is still counted, "
    + "watched and stopped", async (x) => {
    const w = world(["meta", "tiktok"], { applyThenThrow: x });
    const sum = await approved(w, ["meta", "tiktok"]);
    await w.pass(at(4));
    expect(w.state.get(`${x}-c1`)).toBe("live");
    expect(await w.rule()).toBe("kept");
    await month(w);
    expect(total(w)).toBeLessThanOrEqual(sum);
    expect([...w.state.values()]).toEqual(["paused", "paused"]);
  });
});

describe("a start refused on the second platform", () => {
  it("keeps the first counted and stops it at its share", async () => {
    const w = world(["meta", "tiktok"], { refuse: "tiktok" });
    const sum = await approved(w, ["meta", "tiktok"]);
    await w.pass(at(4));
    expect(w.state.get("meta-c1")).toBe("live");
    expect(w.state.get("tiktok-c1")).toBe("paused");
    await month(w);
    expect(total(w)).toBeLessThanOrEqual(sum);
    expect(w.state.get("meta-c1")).toBe("paused");
  });
});

describe("a closed order whose pause fails", () => {
  it("tells the team, not the client, and still stops the other", async () => {
    const w = world(["meta", "tiktok"], { pauseFails: "meta" });
    await approved(w, ["meta", "tiktok"]);
    await w.pass(at(4));
    await w.records.put("ads-order-config", `${C}/${ORDER}`,
      { paid: true, paidAt: at(0), closed: true });
    await w.pass(at(30));
    expect(w.state.get("tiktok-c1")).toBe("paused");
    const said = (await w.msgs()).map((m) => m.en).join(" ");
    expect(said).not.toContain("could not pause");
    expect(said).not.toContain("we paused every");
    const matters = await w.records.list("senior-queue");
    expect(JSON.stringify(matters)).toContain("should be ended");
  });
});
