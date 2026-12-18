// Helper for the single pieces: one technique each, own sliders.
import type { MarketingTechnique } from "./types";

export type PieceSpec = {
  id: string; name: string; about: string; labels: string[];
  colours: string[]; colourLabels: string[]; backdrop?: number;
  speedLabel?: string; motionSlots?: number[]; stillAt?: number;
  /** Values of slots the look does not carry. */
  fallback?: number[]; choiceKeys?: string[]; body: string;
};

export const piece = (s: PieceSpec): MarketingTechnique => ({
  id: s.id, name: s.name, about: s.about, labels: s.labels,
  colours: s.colours, colourLabels: s.colourLabels,
  backdrop: s.backdrop ?? -1,
  ...(s.motionSlots ? { motionSlots: s.motionSlots } : {}),
  ...(s.choiceKeys ? { choiceKeys: s.choiceKeys } : {}),
  ...(s.speedLabel ? { speedLabel: s.speedLabel } : {}),
  fallback: s.fallback ?? [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0],
  body: s.body, stillAt: s.stillAt ?? 2 });
