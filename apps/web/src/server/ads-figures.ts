// The client's ads figures: read only, for the seat's own client. The
// seat check is here; what touches the worker service is in
// ads-figures-node.ts, loaded as Node loads it (never bundled).
import { loadServer } from "./load";
import type * as Node from "./ads-figures-node";
import type { Seat } from "./seat";
import { seatFor, yes, type Result } from "./data/common";

export type { MonthFigures, PlatformFigures } from "./ads-figures-node";

const OWN = ["client-owner", "client-member"] as const;

/** The reported months of the seat's own client. */
export async function adsFiguresFor(seat: Seat, client: string):
Promise<Result<Node.MonthFigures[]>> {
  const s = await seatFor(seat, client, OWN);
  if (!s.ok) return s;
  const node = await loadServer<typeof Node>("ads-figures-node.ts");
  return yes(await node.adsFiguresOf(client));
}

/** Whether the ads service shows for the seat's own client. */
export async function adsShownFor(seat: Seat, client: string):
Promise<boolean> {
  const s = await seatFor(seat, client, OWN);
  if (!s.ok) return false;
  const node = await loadServer<typeof Node>("ads-figures-node.ts");
  return node.adsShownOf(client);
}
