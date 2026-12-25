// Types of the reranker client (tools/lib/rerank-client.mjs).
export const CANDIDATES: number;
export function runtimeStatus(): { ok: boolean; why?: string };
export class Reranker extends PyServer {
  scores(query: string, texts: string[]): Promise<number[]>;
  stop(): void;
}
export function sharedReranker(): { reranker: Reranker | null; why: string };
export const restartReranker: () => void;
export const VENV_PYTHON: string;
export const python: () => string;
export const textOf: (d: { heading: string; text: string }) => string;
export type RerankInfo = { used: boolean; model?: string;
  warning?: string };
export function rerankHits<H extends { doc: { heading: string;
  text: string } }>(query: string, hits: H[], o?: {
  cache?: Map<string, number>; reranker?: Reranker; why?: string }):
  Promise<{ hits: H[]; rerank: RerankInfo }>;
export function startupCheck(o?: { log?: { warn(m: string): void;
  info(m: string): void }; probe?: () => Promise<void> }): Promise<string>;
export function resetStartupCheck(): void;
export class PyServer { constructor(script?: string);
  call(req: unknown): Promise<any>; stop(): void; }
