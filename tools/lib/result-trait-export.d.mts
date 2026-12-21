export type TraitCandidate = { kind: "result-trait"; trait: string;
  direction: string; sector: string; channel: string;
  season: string | null; clients: number; liftBand: string;
  packs: string[]; note: string };
export const MIN_TRAIT_CLIENTS: number;
export function traitCandidates(lessons: readonly unknown[]):
TraitCandidate[];
