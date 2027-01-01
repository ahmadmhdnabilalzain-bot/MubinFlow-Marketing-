// The host timer's one pass over every client's due talks, whether or
// not an order walks the client.
import type { ProdHost } from "./build";
import { eachClient } from "./each-client";
import type { RunnerStep } from "./runner-steps";
import { serviceHost } from "./service-host";

/** When the client last said or did something on a job or in support:
 * a talk held before that is asked at once. */
export async function lastClientAct(
  h: { ports: Pick<ProdHost["ports"], "store"> }, client: string):
Promise<string | undefined> {
  const jobs = await h.ports.store.list(client, "job-history",
    (e) => e.by.kind === "client");
  const wrote = await h.ports.store.list(client, "support-entry",
    (e) => e.signedIn);
  return [...jobs.ok ? jobs.records.map((r) => r.record.at) : [],
    ...wrote.ok ? wrote.records.map((r) => r.record.at) : []]
    .sort().at(-1);
}

export function talksWakeStep(h: ProdHost): RunnerStep {
  return { id: "talks-wake", agent: "project-manager",
    everyMs: 60_000, run: async () => {
    const all = await h.ports.store.operatorViewClientIds();
    if (!all.ok) throw new Error(all.message);
    const host = serviceHost(h);
    await eachClient(all.clients, async (client) =>
      host.wakeTalks!(client, await lastClientAct(h, client)));
  } };
}
