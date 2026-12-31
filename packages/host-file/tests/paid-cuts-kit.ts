// A walk over the file Store for the cut sweep: scripted runs that cost
// money and have ids of their own in every process, as real ones do.
import { MarketingOperatorSettings } from "@payroll/contract";
import {
  marketingFixture, marketingFlagger, marketingMemoryHost, marketingMeter,
marketingOrchestrator, marketingScriptedClassifier, marketingSeedClient,
  marketingTestClock,
} from "../../marketing/src/marketing";
import { marketingToolHost }
  from "../../marketing/tests/marketing/services/pointed-host";
import { withUsed } from "../../marketing/tests/marketing/services/used-kit";
import {
  CLIENT, PERIOD, scriptOf,
} from "../../marketing/tests/marketing/services/m2a-kit";
import { loadFixture } from "../../contract/tests/marketing-fixture";
import { openFileStore } from "../src/store";

export { CLIENT };

export async function walker(dir: string, at?: string) {
  const host = marketingMemoryHost({ scriptFor: (t) =>
    withUsed(t, { ...scriptOf(t), actualCost: 1000 }) });
  const opened = await openFileStore({ dir,
    clock: marketingTestClock(at).port, caps: host.capabilities });
  if (!opened.ok) throw new Error(opened.message);
  const file = opened.store;
  const bought: string[] = [];
  /** Runs bought with no start line on file. */
  const unstarted: string[] = [];
  const run = host.ports.runner.run.bind(host.ports.runner);
  const ports = { ...host.ports, store: file.port,
    runner: { ...host.ports.runner, run: async (c: string, i: any) => {
      bought.push(i.task.id);
      const start = await file.port.get(c, "run-start", i.task.id);
      if (!start.ok) unstarted.push(i.task.id);
      const out: any = await run(c, i);
      return out.ok ? { ...out, run: { ...out.run,
        id: crypto.randomUUID() } } : out;
    } } } as any;
  const settings = MarketingOperatorSettings.parse(
    marketingFixture("operator-settings"));
  const walk = () => marketingOrchestrator(ports, {
    run: host.capabilities.run,
    tools: marketingToolHost(ports, marketingFlagger({ ...ports,
      classifier: marketingScriptedClassifier(() => undefined) }), {}),
    meter: marketingMeter(ports, async () => settings) })
    .runClient({ client: CLIENT, period: PERIOD });
  const all = async (k: any): Promise<any[]> => {
    const l = await ports.store.list(CLIENT, k);
    return l.ok ? l.records.map((x: any) => x.record) : [];
  };
  return { host, ports, walk, bought, unstarted, all,
    close: () => file.close() };
}

/** A client with a signed-off brief and no plan. */
export async function seed(w: Awaited<ReturnType<typeof walker>>) {
  await marketingSeedClient({ ...w.host, ports: w.ports } as never);
  const s = w.ports.store;
  const sw = await s.get(CLIENT, "switch", CLIENT);
  await s.replace(CLIENT, "switch", { ...sw.record, planApproved: false,
    pauses: [], level: 0 }, sw.version);
  const brief = loadFixture("client-brief") as any;
  const { release: _r, ...env } = brief.envelope;
  const put = await s.create(CLIENT, "document", { client: CLIENT,
    body: brief.body, envelope: { ...env, client: CLIENT, version: 1,
      status: "signed-off", date: "2026-12-06",
      signOff: { by: "account-manager", date: "2026-12-06" },
      clientApproval: { name: "F", role: "O", date: "2026-12-06",
        proof: "Email" } } });
  if (!put.ok) throw new Error(put.message);
}
