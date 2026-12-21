// Types of the hybrid candidates (tools/lib/hybrid.mjs).
import type { Embedder, Store } from './dense.mjs';
export const POOL: number;
export const KEEP: number;
export type DenseKit = { store?: Store; embedder?: Embedder; why?: string };
export function denseKit(root: string): DenseKit;
export type DenseInfo = { used: boolean; warning?: string };
export function hybridCandidates<D extends { esha?: string; id?: string }>(
  query: string, o: { docs: D[]; bm: { search(q: string, n: number,
    keep?: (d: D) => boolean): { doc: D; score: number }[] };
  keep?: (d: D) => boolean; kit?: DenseKit; cache?: Map<string, any>;
  n?: number; k?: number }): Promise<{ hits: { doc: D; score: number }[];
  dense: DenseInfo }>;
export function denseStartupCheck(o?: { log?: { warn(m: string): void;
  info(m: string): void }; root?: string; kit?: DenseKit }): string;
export function resetDenseStartup(): void;
