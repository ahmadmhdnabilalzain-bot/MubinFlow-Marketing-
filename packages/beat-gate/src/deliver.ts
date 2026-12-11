import { getProfile } from "@payroll/marketing-delivery-profiles";
import type { Size } from "./types";

/** The network's best upload size for a profile id, for example
 * "instagram.reel"; null when the profile states none. */
export function deliverFor(profileId: string): Size | null {
  const d = getProfile(profileId)?.pixels?.deliver;
  return d ? { w: d.w, h: d.h } : null;
}
