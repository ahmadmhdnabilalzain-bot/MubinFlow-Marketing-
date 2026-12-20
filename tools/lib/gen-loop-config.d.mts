export class LoopRefusal extends Error {
  constructor(message: string);
}
export type LoopConfig = {
  version: number;
  models: { draft: string; review: string };
  reviewHold: { held: boolean; rule?: string; flippedBy?: string;
    since?: string };
  kinds: string[];
  mediaKinds: string[];
  [key: string]: unknown;
};
export function loopConfig(root?: string): LoopConfig;
export const isSonnet: (m: unknown) => boolean;
export const isOpus: (m: unknown) => boolean;
export function loopModels(cfg: LoopConfig):
  { draft: string; review: string };
export const reviewHeld: (cfg: LoopConfig) => boolean;
export function kindInfo(cfg: LoopConfig, kind: string):
  { media: boolean };
