// A client may sign their intake anew while the order runs: the photo that
// frees a held picture step comes that way. A step held then is tried
// again, once for each newly signed intake.
import type { JobEnv } from "./jobs";
import type { OrderKind, OrderRecord } from "./order-kind";

const AREA = "order-intake";

/** Takes a newly signed intake and lets go of what `rec` was held on. */
export async function arrived(e: JobEnv, k: OrderKind, client: string,
  order: string, rk: string, rec: OrderRecord | undefined):
Promise<void> {
  const mark = await k.ports.signedMark?.(client, order);
  if (mark === undefined) return;
  const had = await e.records.get<{ mark: string }>(AREA, rk);
  if (had?.mark === mark) return;
  if (had && rec?.held !== undefined) {
    delete rec.held;
    await e.records.put(k.record, rk, rec);
  }
  await e.records.put(AREA, rk, { mark });
}
