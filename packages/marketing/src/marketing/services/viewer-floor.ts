// The confidence the viewer's answer must reach to clear a question:
// the client's setting, or the engine's default when none is set.
import type { MarketingClientSettings } from "@payroll/contract";
import { MARKETING_VIEWER_FLOOR } from "@payroll/engine/marketing";

type Got = { ok: true; record: MarketingClientSettings }
  | { ok: false };
type Reads = {
  get(client: string, kind: "settings", id: string): Promise<Got>;
};

/** The client's floor for the viewer's confidence. */
export async function marketingViewerFloorOf(r: unknown, client: string):
  Promise<number> {
  const s = await (r as Reads).get(client, "settings", client);
  return s.ok ? s.record.viewerFloor ?? MARKETING_VIEWER_FLOOR
    : MARKETING_VIEWER_FLOOR;
}
