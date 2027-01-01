// The app road: how a call ends follows how its run ended, and words a
// seat said without a tool are kept for its next asking.
import { describe, expect, it } from "vitest";
import {
  marketingTalkCalls, marketingTalkOpen, type MarketingTalk,
} from "@payroll/engine/marketing";
import { marketingWakeClient }
  from "../../../src/marketing/services/talks-ask";
import { marketingTaskId }
  from "../../../src/marketing/services/orchestrator-todo";
import type { MarketingScript }
  from "../../../src/marketing/memory/runner";
import type { MarketingTask } from "@payroll/contract";
import { ASKING, askingTask, CLIENT, m2aRig, PERIOD } from "./m2a-kit";
import { iso } from "../../../../../tools/lib/talk-clock-kit.mjs";

const MAKER = "graphic-designer", WORDS = "I will warm the light.";

async function rig(play: () => MarketingScript) {
  const prompts: string[] = [];
  const r = await m2aRig({ script: (t: MarketingTask) => {
    if (t.agent !== MAKER) return { calls: [] };
    prompts.push(t.todo ?? "");
    return play();
  } });
  r.host.test.clock.set(iso(0));
  await askingTask(r.ports.store, ASKING, "copywriter");
  const task = marketingTaskId(CLIENT, { kind: "start",
    artifact: "consult" as never, version: 1, period: PERIOD,
    by: MAKER as never, key: "talk-1" });
  await r.ports.store.create(CLIENT, "consult",
    marketingTalkOpen({ id: "talk-1", client: CLIENT, n: 1,
      channel: "consult", opener: "copywriter", to: MAKER,
      question: "The light is cold.", askerTask: ASKING,
      consultTask: task }, iso(0)));
  const tick = async (min: number) => {
    r.host.test.clock.set(iso(min));
    await marketingWakeClient({ options: {}, owner: "wake", ports: r.ports,
      deps: { run: r.host.capabilities.run, tools: r.tools,
        meter: r.meter } } as never, CLIENT);
    const got = await r.ports.store.get(CLIENT, "consult", "talk-1");
    if (!got.ok) throw new Error(got.message);
    return got.record as MarketingTalk;
  };
  return { tick, prompts };
}

const mine = (t: MarketingTalk) =>
  marketingTalkCalls(t).filter((c) => c.by === MAKER);

describe("the end of a call follows its run", () => {
  it("a run that ends failed is a failed call, never a silence", async () => {
    // a refused tool call ends the scripted run as failed
    const { tick } = await rig(() => ({ calls: [{ tool: "talk_close",
      input: { client: "nobody" } }] }));
    let t = await tick(0);
    for (const min of [10, 60, 360, 720]) t = await tick(min);
    expect(mine(t).map((c) => c.end)).toEqual(Array(5).fill("failed"));
    expect(t.turns.filter((x) => x.text?.includes("said nothing")))
      .toEqual([]);
  });

  it("words with no tool call stand in the next asking", async () => {
    const { tick, prompts } = await rig(() =>
      ({ calls: [], saidData: WORDS }));
    let t = await tick(0);
    expect(mine(t).map((c) => c.end)).toEqual(["silent"]);
    expect(t.turns.at(-1)?.reply).toBe(WORDS);
    t = await tick(10);
    expect(mine(t).map((c) => c.end)).toEqual(["silent", "silent"]);
    expect(prompts[1]).toContain(WORDS);
    expect(prompts[1]).toContain("`consult_answer`");
  });
});
