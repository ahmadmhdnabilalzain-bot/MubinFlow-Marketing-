// The size a piece is made and costed at: the best upload
// specification of the network it goes to, from delivery-profiles
// (LEDGER 4dc). Never 4K: films are 1080p or 720p only (5ay).
import { filmSizeNameProblem } from "../../../org/film-sizes.mjs";
import { getProfile } from "@payroll/marketing-delivery-profiles";

export interface Output {
  profile: string; width: number; height: number; fourK: boolean;
}

/** A story is always made at the story size, whatever network the
 * month is set to (LEDGER 4nm). */
export const STORY_NETWORK = "instagram.story-image";

/** The output for a delivery profile id such as `instagram.reel`. A
 * 4K ask is refused: films are 1080p or 720p only (5ay). */
export function outputFor(network: string, clientAsked4k = false):
Output {
  if (clientAsked4k) throw new Error(filmSizeNameProblem("4K")!);
  const p = getProfile(network);
  if (!p) throw new Error(`no delivery profile ${network}`);
  const d = p.pixels?.deliver;
  if (!d) throw new Error(`${network} states no delivered size`);
  return { profile: network, width: d.w, height: d.h, fourK: false };
}
