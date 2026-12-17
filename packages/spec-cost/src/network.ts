// The size a piece is made and costed at: the best upload
// specification of the network it goes to, from delivery-profiles
// (LEDGER 4dc). Never 4K by default; 4K only when the client asked for
// it on a network that keeps it (YouTube).
import { getProfile } from "@payroll/marketing-delivery-profiles";

export interface Output {
  profile: string; width: number; height: number; fourK: boolean;
}

/** fal Seedance 2.5, 4K, USD a second (model page read 2026-12-11,
 * note on prices-fal.ts). No Higgsfield row states a 4K rate. */
export const FOUR_K_MICROS_PER_S = 1_840_000;

/** A story is always made at the story size, whatever network the
 * month is set to (LEDGER 4nm). */
export const STORY_NETWORK = "instagram.story-image";

const UHD = { w: 3840, h: 2160 };

/** The output for a delivery profile id such as `instagram.reel`. */
export function outputFor(network: string, clientAsked4k = false):
Output {
  const p = getProfile(network);
  if (!p) throw new Error(`no delivery profile ${network}`);
  const d = p.pixels?.deliver;
  if (!d) throw new Error(`${network} states no delivered size`);
  const max = p.pixels?.max;
  const keeps4k = p.platform === "youtube" && max !== undefined
    && max.w >= UHD.w && max.h >= UHD.h;
  if (clientAsked4k && keeps4k) {
    return { profile: network, width: UHD.w, height: UHD.h, fourK: true };
  }
  return { profile: network, width: d.w, height: d.h, fourK: false };
}
