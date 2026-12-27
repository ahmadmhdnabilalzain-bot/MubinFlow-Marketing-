// Where a client's delivered files are downloaded from, for one order: the
// same routes the message links use, offered only where they will answer.
import { records } from "./chat";
import { zipOf } from "./data/mine-thread";
import { kit } from "./host";
import { loadServer } from "./load";
import type { Seat } from "./seat";

/** The search pack, the website's latest delivery, or the order's own
 * package (logo, social); null while nothing may be downloaded. */
export async function orderDownload(seat: Seat, client: string,
  order: string, job: string | null): Promise<string | null> {
  const id = encodeURIComponent(order);
  const search = await loadServer<typeof import("./search-doors-node")>(
    "search-doors-node.ts");
  const pack = await search.searchPack(await records(), client, order);
  if (pack) {
    return pack.approved && pack.paid ? `/client/messages/pack/${id}` : null;
  }
  const at = async (of: string, version: number) =>
    (await zipOf(seat, client, of, version)).ok
      ? `/client/messages/download/${encodeURIComponent(of)}/${version}`
      : null;
  if (job) {
    const sent = await (await kit()).ports.store.list(client,
      "job-delivery", (x) => x.jobNumber === job);
    const last = sent.ok ? sent.records.at(-1)?.record.version : undefined;
    if (last !== undefined) return at(job, last);
  }
  return at(order, 1);
}
