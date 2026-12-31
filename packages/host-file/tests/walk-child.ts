// A process that works on a host folder and then stops. Run by the
// tests with `node --import tsx`; it prints one JSON line of what the
// folder holds. Modes: `all` (a whole walk), `part` (a bounded walk,
// then the process is killed without closing), `rest` (reopen, finish).
import { MarketingOperatorSettings } from "@payroll/contract";
import {
  marketingFlagger, marketingFixture, marketingMeter, marketingOrchestrator,
  marketingScriptedClassifier, marketingSeedClient,
} from "@payroll/marketing/marketing";
import { marketingToolHost }
  from "../../marketing/tests/marketing/services/pointed-host";
import {
  CLIENT, PERIOD, askAsClient, approveAsClient, scriptOf,
} from "../../marketing/tests/marketing/services/m2a-kit";
import { withUsed } from
  "../../marketing/tests/marketing/services/used-kit";
import { openFileHost } from "../src";

const [folder, mode, stop] = process.argv.slice(2) as [string, string, string];
const r = await openFileHost(folder, { allowInsideRepository: true,
  scriptFor: (t) => withUsed(t, scriptOf(t)) });
if (!r.ok) {
  console.log(JSON.stringify({ refused: r.code }));
  process.exit(2);
}
const host = r.host;
const ports = host.ports;
if (mode !== "rest") {
  await marketingSeedClient(host);
  const sw = await ports.store.get(CLIENT, "switch", CLIENT);
  if (!sw.ok) throw new Error(sw.message);
  await ports.store.replace(CLIENT, "switch", { ...sw.record,
    planApproved: false, pauses: [], level: 0 }, sw.version);
  await askAsClient({ ports } as never,
    "00000000-0000-4000-8000-0000000000a1");
}
const settings = MarketingOperatorSettings.parse(
  marketingFixture("operator-settings"));
const meter = marketingMeter(ports, async () => settings);
const flagger = marketingFlagger({ ...ports,
  classifier: marketingScriptedClassifier(() => undefined) });
const tools = marketingToolHost(ports, flagger, {});
const orch = marketingOrchestrator(ports, { run: host.capabilities.run,
  tools, meter }, { owner: "walker", parallel: 1,
  ...(mode === "part" ? { maxRuns: Number(stop) } : {}) });
for (let i = 0; i < 40; i += 1) {
  const w = await orch.runClient({ client: CLIENT, period: PERIOD });
  if (!w.ok || mode === "part") break;
  const ask = w.walk.waiting.filter((s) => s.kind === "client-approve");
  if (ask.length === 0 && w.walk.ran.length === 0) break;
  if (ask.length > 0) await approveAsClient({ ports } as never, ask);
}
if (mode === "part") process.kill(process.pid, "SIGKILL");
const docs = await ports.store.list(CLIENT, "document");
const tasks = await ports.store.list(CLIENT, "task");
const audit = await ports.audit.list(CLIENT);
const view = (l: any) => l.ok ? l.records.map((x: any) =>
  [x.record.envelope?.artifact ?? x.record.id, x.version,
    x.record.envelope?.version, x.record.envelope?.status ?? x.record.state])
  : l.message;
console.log(JSON.stringify({ docs: view(docs), tasks: view(tasks),
  audit: (audit as any).entries,
  verdict: await ports.audit.verify(CLIENT), next: host.ids() }));
await host.close();
