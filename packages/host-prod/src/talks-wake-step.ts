// The host timer's one pass over every client's due talks, whether or
// not an order walks the client.
import type { ProdHost } from "./build";
import { eachClient } from "./each-client";
import type { RunnerStep } from "./runner-steps";
import { serviceHost } from "./service-host";

export function talksWakeStep(h: ProdHost): RunnerStep {
  return { id: "talks-wake", everyMs: 60_000, run: async () => {
    const all = await h.ports.store.operatorViewClientIds();
    if (!all.ok) throw new Error(all.message);
    const host = serviceHost(h);
    await eachClient(all.clients, (client) => host.wakeTalks!(client));
  } };
}
