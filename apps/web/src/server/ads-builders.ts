// The ad platforms this host can build a campaign on: the campaign
// writers its ads order really holds. Every other platform on the form
// is marked as coming.
import { kit } from "./host";
import { loadServer } from "./load";

const DOORS = "../../../../packages/host-prod/src/ads-doors.ts";
type Doors = { adsDoorsOf(h: unknown): Promise<
  { ports: { writers: object } }> };

export async function adsBuilders(): Promise<Set<string>> {
  try {
    const prod = (await kit()).prod;
    if (!prod) return new Set();
    const m = await loadServer<Doors>(DOORS);
    return new Set(Object.keys((await m.adsDoorsOf(prod)).ports.writers));
  } catch { return new Set(); }
}
