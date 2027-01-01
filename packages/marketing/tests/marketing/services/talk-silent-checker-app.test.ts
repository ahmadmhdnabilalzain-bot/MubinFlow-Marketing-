// Rule (e) on the app's road: a checker silent four times gives way, and
// the manager is handed the same work to read, through the real tools.
import { describe, expect, it } from "vitest";
import {
  marketingTalkConfirm, marketingTalkFile, marketingTalkForced,
  marketingTalkOpen, marketingTalkRule, type MarketingTalk,
  type MarketingTalkMove, marketingTalkReader,
} from "@payroll/engine/marketing";
import { marketingWakeClient } from "../../../src/marketing/services/talks-ask";
import { marketingTalksOwed }
  from "../../../src/marketing/services/talks-unclosed";
import { ASKING, askingTask, CLIENT, m2aRig, scriptOf } from "./m2a-kit";
import { iso } from "../../../../../tools/lib/talk-clock-kit.mjs";

const ASKER = "copywriter", MAKER = "graphic-designer";
const ok = (m: MarketingTalkMove) => {
  if (!m.ok) throw new Error(m.why);
  return m.talk;
};

/** A ruling that does not stand, had by both, and the new work filed. */
function filed(): MarketingTalk {
  let t = marketingTalkForced(marketingTalkOpen({ id: "talk-1",
    client: CLIENT, n: 1, channel: "consult", opener: ASKER, to: MAKER,
    question: "The light is cold.", askerTask: ASKING }, iso(0)));
  t = ok(marketingTalkRule(t, t.ruler!, "Warm it.", iso(0), false));
  for (const side of [ASKER, MAKER] as const) {
    t = ok(marketingTalkConfirm(t, side, "I have it.", iso(0)));
  }
  return ok(marketingTalkFile(t, "version 2", iso(0)));
}

async function road(settled: boolean, quiet = false) {
  const asked: { who: string; min: number; todo: string }[] = [];
  let min = 0;
  const r = await m2aRig({ script: (task) => {
    if (task.artifact !== ("consult" as never)) return scriptOf(task);
    asked.push({ who: task.agent, min, todo: task.todo ?? "" });
    return task.agent === ASKER || quiet ? { calls: [] } : { calls: [{
      tool: "talk_close", input: { client: CLIENT, talk: "talk-1",
        settled, words: "The light is warm now." } }] };
  } });
  r.host.test.clock.set(iso(0));
  await askingTask(r.ports.store, ASKING, ASKER);
  await r.ports.store.create(CLIENT, "consult", filed());
  const env = { options: {}, owner: "wake", ports: r.ports,
    deps: { run: r.host.capabilities.run, tools: r.tools,
      meter: r.meter } };
  for (; min <= 800; min += 10) {
    r.host.test.clock.set(iso(min));
    await marketingWakeClient(env as never, CLIENT);
  }
  const got = await r.ports.store.get(CLIENT, "consult", "talk-1");
  if (!got.ok) throw new Error(got.message);
  return { asked, talk: got.record as MarketingTalk,
    store: r.ports.store };
}

describe("a checker silent in the app", () => {
  it("gives way to the manager, who reads the same work", async () => {
    const { asked, talk } = await road(true);
    expect(asked.map((a) => a.who).slice(0, 5)).toEqual(
      [ASKER, ASKER, ASKER, ASKER, talk.ruler]);
    expect(asked[4]!.todo).toContain("talk_close");
    expect(asked[4]!.todo).toContain("in their place");
    expect(talk.acted).toBeDefined();
    expect(talk.turns.filter((x) => x.takes).map((x) => [x.by, x.kind]))
      .toEqual([[talk.ruler, "confirm"]]);
  });
  it("takes the manager's no as the checker's: back to the maker",
    async () => {
      const { asked, talk } = await road(false);
      expect(talk.turns.filter((x) => x.takes).map((x) => [x.by, x.kind]))
        .toEqual([[talk.ruler, "answer"]]);
      // the no is acted on as the checker's own would be: the maker's turn
      const no = talk.turns.findIndex((x) => x.takes);
      expect(talk.turns.slice(no + 1).map((x) => x.by)).toContain(MAKER);
      expect(asked).toHaveLength(5);
    });
  it("holds the manager's own task, not the checker's, to the reading",
    async () => {
      const { talk, store } = await road(true, true);
      const owed = async (who: string, id: string) => (
        await marketingTalksOwed(store, { client: CLIENT, id, agent: who,
        } as never))?.map((t) => t.id);
      const reader = marketingTalkReader(talk);
      expect(reader).not.toBe(ASKER);
      expect(await owed(reader, talk.consultTask!)).toEqual(["talk-1"]);
      expect(await owed(ASKER, talk.askerTask!)).toEqual([]);
    });
});
