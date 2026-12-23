// Types of the agent's deterministic search (tools/lib/search-loop.mjs).
import type { DenseInfo, DenseKit } from './hybrid.mjs';
import type { RerankInfo } from './rerank-client.mjs';
export const MAX_SEARCHES: number;
export const WEAK_BELOW: number;
export const WEAK_LINE: string;
export type StepContext = { artifact?: string; name?: string; step?: string;
  sector?: string; service?: string; channel?: string; asset?: string };
export function stepWords(ctx?: StepContext): string[];
export function rewrites(ask: string, bm: { idf(w: string): number },
  ctx?: StepContext): string[];
export function agenticSearch<D extends { esha?: string; id?: string }>(
  ask: string, o: { docs: D[]; bm: any; keep?: (d: D) => boolean;
    kit?: DenseKit; cache?: Map<string, any>; ctx?: StepContext;
    reranker?: any; why?: string; reader?: {
      seat?: string | undefined; service?: string | string[] | undefined } }): Promise<{ hits: { doc: D; score: number;
    rank?: number }[]; top: number | null; weak: boolean; queries: string[];
  dense: DenseInfo; rerank: RerankInfo }>;
