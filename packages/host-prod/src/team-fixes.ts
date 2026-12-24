// The real acts a seat may take on a waiting matter (team-decide.ts).
// Each does one thing and says what it did; how often is limited there.
// A price has no act: it is the owner's.
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { ORDER_READ_BACK, type ServiceRecords }
  from "@payroll/marketing-worker-service";
import { askRetry } from "./launch-held";
import type { QueueSource } from "./team-queue";

export type Fix = { act: string; says: string;
  run(m: QueueSource, key: string): Promise<string> };

export type FixDeps = { records: ServiceRecords;
  /** The host's own command that starts the service again; absent
   * where the host has set none, and then a seat is not offered it. */
  restart?: string | undefined;
  /** Joins the makers and ports again and runs this client's jobs. */
  rejoin: (client: string) => Promise<void> };

const run = promisify(execFile);

const retry: Fix = { act: "retry", says: "tries the launch again",
  run: async (m) => askRetry(m.client, m.order!)
    ? "the launch is tried again"
    : "no launch is held: nothing to try again" };

/** The runner asks a held page again once its mark of what was asked
 * is gone (read-back-order.ts). */
const remake = (records: ServiceRecords): Fix => ({ act: "make-page",
  says: "has the read-back page made again",
  run: async (m, key) => {
    const at = `${m.client}/${key.split("/").at(-1)}`;
    const held = await records.get<{ askedFor?: string }>(
      ORDER_READ_BACK, at);
    if (!held) return "no read-back is held for this order";
    const { askedFor: _, ...rest } = held;
    await records.put(ORDER_READ_BACK, at, rest);
    return "the read-back page is asked for again";
  } });

export function teamFixes(d: FixDeps): Record<string, Fix> {
  const rejoin: Fix = { act: "rejoin",
    says: "joins the missing maker again and runs the order",
    run: async (m) => {
      await d.rejoin(m.client);
      return "the makers are joined again and the order was run";
    } };
  const command = d.restart;
  return { "launch-stuck": retry, "maker-paused": rejoin,
    "port-missing": rejoin, "read-back-waiting": remake(d.records),
    ...(command ? { "service-silent": { act: "restart",
      says: "starts the stopped service again",
      run: async () => {
        await run("/bin/sh", ["-c", command], { timeout: 60_000 });
        return "the service was started again";
      } } } : {}) };
}
