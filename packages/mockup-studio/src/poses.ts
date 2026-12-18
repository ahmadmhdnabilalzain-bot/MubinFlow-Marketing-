// Named poses: the six numbers of the object and camera panel, set
// together. Each model offers a few of them (`MarketingModel.poses`).
import type { MarketingPose } from "./types";

const P = (tilt: number, turn: number, lean: number, x = 0, y = 0,
  zoom = 1, perspective = 26): MarketingPose => (
  { tilt, turn, lean, x, y, zoom, perspective });

export const MARKETING_POSES: Record<string, MarketingPose> = {
  hero: P(-13, 31, 4, 0, 0, 1, 24),
  front: P(0, 0, 0, 0, 0, 1, 14),
  angled: P(-8, 24, 2, 0, 0, 1, 26),
  side: P(-4, 74, 0, 0, 0, 1, 22),
  back: P(-6, 168, 0, 0, 0, 1, 22),
  top: P(-68, 0, 0, 0, 0, 1, 20),
  overhead: P(-84, 12, 0, 0, 0, 1, 18),
  high: P(-30, 28, 0, 0, 0, 1, 24),
  low: P(14, 22, 0, 0, 0, 1.05, 30),
  standing: P(-6, 22, 0, 0, -0.04, 1, 24),
  leaning: P(-10, 38, 14, 0, 0, 1, 26),
  tilt: P(-22, 34, 10, 0, 0, 1, 26),
  table: P(-50, 18, 0, 0, 0, 1, 22),
  tabletop: P(-58, 24, 0, 0, 0, 1, 22),
  flat: P(-74, 0, 0, 0, 0, 1, 18),
  studio: P(-4, 18, 0, 0, 0, 1, 24),
  turned: P(-6, 48, 6, 0, 0, 1, 24),
  held: P(-16, 26, 8, 0, 0.03, 1.05, 28),
  cover: P(-10, 150, 0, 0, 0, 1, 24),
  lifted: P(-24, 30, 12, 0, 0.05, 1.05, 26),
  corner: P(-38, 40, 0, 0, 0, 1, 24),
  above: P(-60, 8, 0, 0, 0, 1, 20),
  "close-up": P(-8, 20, 0, 0, 0, 1.7, 40),
  wide: P(-10, 28, 0, 0, 0, 0.7, 14),
  photo: P(-6, 14, 0, 0, 0, 1.1, 22),
  full: P(-4, 16, 0, 0, 0, 1, 24),
  cap: P(-12, 28, 0, 0, 0, 1.3, 26),
  patch: P(-2, 8, 0, 0, 0, 1.9, 36),
};

export function marketingPose(name: string): MarketingPose {
  const p = MARKETING_POSES[name];
  if (!p) throw new Error(`mockup-studio: no pose called ${name}`);
  return { ...p };
}
