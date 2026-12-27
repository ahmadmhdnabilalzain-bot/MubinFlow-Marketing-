// A talk that has ended is kept: what comes after it on the same matter
// is a new talk with its own id.
import { describe, expect, it } from "vitest";
import { marketingAttemptAnswered, marketingAttemptVerdict } from
  "../../../src/marketing/services/talks-n";
import { CLIENT, m2aRig } from "./m2a-kit";
import { INTAKE_RULER, intakeRound } from "./talk-n-probes";
import type { Rig } from "./talk-kit";

const all = async (r: Rig, channel: string) => {
  const l = await r.ports.store.list(CLIENT, "consult",
    (t) => t.channel === channel);
  return l.ok ? l.records.map((x) => x.record) : [];
};

describe("a later refusal", () => {
  it("leaves the ruled intake talk as it is", async () => {
    const r = await m2aRig();
    for (const n of [1, 2, 3, 4]) {
      await intakeRound(r, false, n, INTAKE_RULER);
    }
    const first = await all(r, "intake-review");
    expect(first.map((t) => [t.state, t.ruler !== undefined]))
      .toEqual([["confirmed", true]]);
    await intakeRound(r, false, 5, INTAKE_RULER);
    const after = await all(r, "intake-review");
    expect(after).toHaveLength(2);
    expect(after).toContainEqual(first[0]);
  });

  it("leaves the confirmed attempt talk as it is", async () => {
    const r = await m2aRig();
    const env = { ports: r.ports, run: { client: CLIENT,
      agent: "quality-reviewer", task: { period: "2026-12-01-31d",
        id: "00000000-0000-4000-8000-0000000000b1" } } } as never;
    const a = { piece: "p1", asset: "a1", attempt: 1,
      at: "2026-12-06T09:00:00.000Z" } as never;
    const no = { cause: "wrong-subject", said: "Not our shop." };
    await marketingAttemptVerdict(env, a, no);
    const maker = { ports: r.ports, run: { client: CLIENT,
      agent: "generation-specialist", task: { period: "2026-12-01-31d",
        id: "00000000-0000-4000-8000-0000000000b2" } } } as never;
    await marketingAttemptAnswered(maker, a, "I warmed the light.", []);
    await marketingAttemptVerdict(env, a, null, "It is warm now.");
    const ended = (await all(r, "attempt-judge"))[0];
    expect(ended?.state).toBe("confirmed");
    expect(ended?.state).toBe("confirmed");
    await marketingAttemptVerdict(env, a, no);
    const after = await all(r, "attempt-judge");
    expect(after).toHaveLength(2);
    expect(after).toContainEqual(ended);
  });
});
