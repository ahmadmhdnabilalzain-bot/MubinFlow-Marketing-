// A turn that hangs stops the service's heartbeat and files nothing of
// its own, so the runner, a second process, puts it on the team's queue.
import {
  clearMatter, fileMatter, heartbeatLost, type Heartbeat,
  type ServiceRecords,
} from "@payroll/marketing-worker-service";
import { OPERATOR } from "./operator";

const KEY = "operator/service/heartbeat";

export async function watchService(records: ServiceRecords, at: string) {
  const beats = (await records.list<Heartbeat>("heartbeat"))
    .map((x) => x.value).filter((h) => h.state !== "stopped")
    .sort((a, b) => b.at.localeCompare(a.at));
  const newest = beats[0];
  const env = { records } as Parameters<typeof clearMatter>[0];
  // old processes leave their records: one that answers is enough
  if (!newest || beats.some((h) => !heartbeatLost(h, at))) {
    await clearMatter(env, KEY);
    return { lost: false };
  }
  await fileMatter(env, KEY, { seat: "operations-manager",
    client: newest.running[0]?.client
    ?? OPERATOR, kind: "service-silent", at, grave: true,
  reasons: [`${newest.owner} has not been heard from since ${
    newest.at}: its work waits until it is restarted`] });
  return { lost: true };
}
