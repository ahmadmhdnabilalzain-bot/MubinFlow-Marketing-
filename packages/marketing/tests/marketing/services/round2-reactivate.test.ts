// Switching a campaign on again after a pause is a new request, not a
// repeat of the first; asked twice while pending it is one.
import { describe, expect, it } from "vitest";
import {
  marketingToolRelease,
} from "../../../src/marketing/services/toolhost-release";
import { CLIENT, m2aRig } from "./m2a-kit";
import { fx, uid } from "../kit";

async function world() {
  const r = await m2aRig();
  const campaign = fx("platform-campaign", CLIENT, { id: uid(40),
    state: "paused" }) as { id: string; total: string };
  const w = await r.ports.store.create(CLIENT, "platform-campaign",
    campaign as never);
  if (!w.ok) throw new Error(w.message);
  await r.ports.store.create(CLIENT, "period-budget", fx("period-budget",
    CLIENT, { period: "2026-12-01-31d" }));
  const env = { ports: r.ports, run: { client: CLIENT,
    agent: "ppc-specialist", task: { period: "2026-12-01-31d" }, step: {} },
  flagger: { flagAction: async () => ({ ok: true, flags: [] }) }, opts: {} };
  const ask = async () => {
    const req = { client: CLIENT, action: "launch-or-unpause-campaign",
      summary: "switch it on", amount: campaign.total,
      payload: { type: "activate", campaign: campaign.id,
        total: campaign.total } };
    const a = await marketingToolRelease(env as never, req as never) as any;
    if (!a.ok) throw new Error(a.message);
    return a.output as { action: string; replay: boolean };
  };
  /** The action ran and the campaign was later paused. */
  const ran = async (id: string) => {
    const a = await r.ports.store.get(CLIENT, "action", id);
    if (!a.ok) throw new Error(a.message);
    const w = await r.ports.store.replace(CLIENT, "action", { ...a.record,
      state: "done", attempts: 1,
      allowedBy: { by: "person", release: uid(60) } } as never, a.version);
    if (!w.ok) throw new Error(w.message);
  };
  return { r, ask, ran };
}

describe("a campaign switched on again after a pause", () => {
  it("is a new action each time, and one while it waits", async () => {
    const { ask, ran } = await world();
    const first = await ask();
    expect((await ask()).action).toBe(first.action);
    await ran(first.action);
    const second = await ask();
    expect([second.action === first.action, second.replay])
      .toEqual([false, false]);
    expect((await ask()).action).toBe(second.action);
    await ran(second.action);
    expect((await ask()).replay).toBe(false);
  });
});
