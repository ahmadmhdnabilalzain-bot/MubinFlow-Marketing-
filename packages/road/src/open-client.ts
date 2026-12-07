// What the road does for a part that does not do it. The host opens a
// client (`openClient`) and writes each platform's capability rows when
// it is linked through the connector port; a platform the client signs
// in to is linked inside the connector, past the port, so no row is
// written. The road writes them, as the port's own `link` would have.
import type { World } from "./world";

/** Writes the capability rows a platform's connector gives for a
 * client, as `withCapabilities` does at a link (gap 8). */
export async function capabilityRows(w: World, client: string,
  platform: string) {
  const rows = await w.ports.connector.capabilities(client,
    platform as never);
  if (!rows.ok) throw new Error(rows.message);
  for (const rec of rows.capabilities) {
    const r = await w.ports.store.create(client, "capability", rec);
    if (!r.ok && r.code !== "exists") throw new Error(r.message);
  }
  return rows.capabilities.length;
}

/** WHERE THE ROAD DOES A PART'S WORK (gap 11). The connectors' own
 * capability rows state no day quota for publishing, and the worker
 * holds an action on a platform with no stated limit (`no-limit-known`).
 * The operator enters each platform's limit; the road does it here. */
export async function statedLimits(w: World, client: string) {
  const quota = { amount: 100, per: "day", heldBy: "account" };
  const l = await w.ports.store.list(client, "capability",
    (c) => c.operation === "publish");
  if (!l.ok) throw new Error(l.message);
  let n = 0;
  for (const x of l.records) {
    if (x.record.quota) continue;
    const r = await w.ports.store.replace(client, "capability",
      { ...x.record, quota } as never, x.version);
    if (!r.ok) throw new Error(r.message);
    n += 1;
  }
  return n;
}
