// The whole way round with no order walking: the silent colleague is
// asked again and answers, the asker is run and says yes, and the talk
// is closed. Real tool host and store; a stand-in in place of a model.
import { describe, expect, it } from "vitest";
import {
  marketingTalkOpen, marketingTalkUnheard, marketingTalkWakeAt,
} from "@payroll/engine/marketing";
import { marketingWakeClient } from
  "../../../src/marketing/services/talks-ask";
import { CLIENT, m2aRig, scriptOf } from "./m2a-kit";

// a day before the rig's clock, so the hold is long due
const AT = "2026-12-01T09:00:00.000Z";
const SEAT = "creative-director", ASKER = "copywriter";
const USAGE = { inputTokens: 1, outputTokens: 1, cachedTokens: 0 };

async function world() {
  const said: string[] = [];
  const r = await m2aRig({ script: (t) => {
    if (t.artifact !== "consult") return scriptOf(t);
    said.push(t.agent);
    const call = t.agent === SEAT
      ? { tool: "consult_answer", input: { client: CLIENT,
        consult: "talk-1", answer: "The first offer." } }
      : { tool: "talk_close", input: { client: CLIENT, talk: "talk-1",
        settled: true, words: "I write the first offer." } };
    return { calls: [call] as never, usage: USAGE, actualCost: 1 };
  } });
  let t = marketingTalkOpen({ id: "talk-1", client: CLIENT, n: 1,
    channel: "consult", opener: ASKER, to: SEAT, askerTask: "a1",
    consultTask: "c1", question: "Which offer?" }, AT);
  while (!marketingTalkWakeAt(t)) t = marketingTalkUnheard(t, t.to, AT);
  await r.ports.store.create(CLIENT, "consult", t);
  const env = { ports: r.ports, options: {}, owner: "wake",
    deps: { run: r.host.capabilities.run, tools: r.tools,
      meter: r.meter } };
  const talk = async () => {
    const l = await r.ports.store.list(CLIENT, "consult");
    if (!l.ok) throw new Error(l.message);
    return l.records[0]!.record;
  };
  return { said, talk, pass: () => marketingWakeClient(env, CLIENT) };
}

describe("a silent talk comes back and is closed by the yes", () => {
  it("asks one seat a pass and ends confirmed", async () => {
    const w = await world();
    await w.pass();
    expect(w.said).toEqual([SEAT]);
    expect((await w.talk()).state).toBe("answered");
    await w.pass();
    expect(w.said).toEqual([SEAT, ASKER]);
    expect((await w.talk()).state).toBe("confirmed");
    await w.pass();
    expect(w.said).toEqual([SEAT, ASKER]);
  });
});
