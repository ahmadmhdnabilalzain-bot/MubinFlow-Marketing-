// Types of the meaning-based search (tools/lib/dense.mjs).
import type { PyServer } from './rerank-client.mjs';
export const DIM: number;
export const MODEL: string;
export class Embedder extends PyServer {
  embed(kind: 'query' | 'passage', texts: string[]): Promise<number[][]>;
}
export type Store = { man: { model: string; count: number };
  mat: Int8Array; rows: Map<string, number> };
export function loadStore(root?: string): Store | null;
export function buildStore(items: { esha: string; text: string }[],
  e: Embedder, o?: { root?: string; batch?: number;
    log?: (m: string) => void }): Promise<{ added: number; kept: number;
    total: number }>;
export function denseSearch<D extends { esha?: string }>(store: Store,
  qvec: number[], docs: D[], keep?: (d: D) => boolean, k?: number):
  { doc: D; score: number }[];
export function fuse<D extends { id?: string }>(lists: { doc: D }[][],
  k?: number): { doc: D; score: number }[];
