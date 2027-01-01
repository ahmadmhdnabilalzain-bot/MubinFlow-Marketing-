// The app's own passes and the clock, with seats that use the real tool
// when the app calls them. Nothing else moves a talk.
import {
  marketingTalkDue, marketingTalkDueAt,
} from "@payroll/engine/marketing";
import { marketingScriptedRunner } from
  "../../../src/marketing/memory/runner";
import { marketingOrchestrator } from
  "../../../src/marketing/services/orchestrator";
import { marketingWakeClient } from
  "../../../src/marketing/services/talks-ask";
import type { MarketingTask } from "@payroll/contract";
import { talkOf } from "./talk-kit";

export const AT = "2026-12-26T09:00:00.000Z";
export const PERIOD = "2026-12-01-31d";

export type Seat = (task: MarketingTask,
  call: (tool: string, input: object) => Promise<any>) => Promise<void>;

/** `n` passes six hours apart; `seat` is what a called agent does. */
export async function passes(r: any, tools: any, seat: Seat, n = 8) {
  const called: string[] = [];
  const base = r.ports.runner;
  // a talk's own run ends done, having said and filed only what `seat` did
  const quiet = marketingScriptedRunner({ clock: r.ports.clock,
    ids: () => crypto.randomUUID(), scriptFor: () => ({ calls: [] }) });
  const runner = { ...base, run: async (c: string, a: any) => {
    called.push(`${a.task.agent} ${a.task.id}`);
    await seat(a.task, (tool, input) => a.tools.call(tool, input));
    return (a.task.artifact === "consult" ? quiet : base).run(c, a);
  } };
  const ports = { ...r.ports, runner };
  const deps = { run: r.host.capabilities.run, tools, meter: r.meter };
  const orch = marketingOrchestrator(ports, deps, {});
  const env = { options: {}, owner: "wake", ports: r.ports, deps };
  for (let i = 1; i <= n; i += 1) {
    r.host.test.clock.set(new Date(Date.parse(AT) + i * 6 * 3600000)
      .toISOString());
    const w = await orch.runClient({ client: r.client, period: PERIOD });
    if (!w.ok) throw new Error(w.message);
    await orch.talkTurns(r.client);
    await marketingWakeClient(env as never, r.client);
  }
  return called;
}

export async function stateOf(r: any, id: string) {
  const t = await talkOf(r, id);
  const rows = await r.ports.store.list(r.client, "alarm");
  const task = await r.ports.store.get(r.client, "task", t.consultTask);
  return { t, due: marketingTalkDue(t),
    wakes: marketingTalkDueAt(t, t.to) !== undefined,
    task: task.ok ? task.record : undefined,
    rows: rows.ok ? rows.records.map((x: any) => x.record)
      .filter((x: any) => !x.closedAt) : [] };
}
