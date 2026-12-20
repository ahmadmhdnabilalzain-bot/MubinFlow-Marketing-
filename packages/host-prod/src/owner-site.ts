// LEDGER 4cg: until the build is done, the agents' first real work is
// the owner's own website. A walk for any other client is refused at
// its start, and the owner opens it by the one gate file.
import gateFile from "../../../org/gate.json" with { type: "json" };

/** The gate file's owner-site fields. */
export type OwnerSiteFile = { ownerSiteFirst?: string;
  ownerSiteClient?: string };

/** What a test host passes: the build is over, every client may walk. */
export const BUILD_DONE: OwnerSiteFile = { ownerSiteFirst: "done" };

/** Whether the walk for `client` may start. Anything but the exact
 * word "done" counts as the build still running, so a missing or
 * misspelt flag keeps client work shut (never the other way). */
export function ownerSiteGate(client: string,
  f: OwnerSiteFile = gateFile): { ok: true } | { ok: false;
  message: string } {
  if (f.ownerSiteFirst === "done") return { ok: true };
  if (f.ownerSiteClient !== undefined && client === f.ownerSiteClient) {
    return { ok: true };
  }
  return { ok: false, message: "client work waits until the build is "
    + "done: the owner's own website is the first work (4cg)" };
}
