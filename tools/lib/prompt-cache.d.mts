export const CACHE_TTL: string;
export const CACHE_ENV: Record<string, string>;
export const CACHE_BOUNDARY: string;
export function systemWith(k: { prefix: string; tail: string; order?: string },
  system?: string): string;
export function sdkSystem(text: string): string | string[];
export function cacheMark(): { type: "ephemeral"; ttl: string };
export type CacheUnits = { tokensIn: number; tokensOut: number;
  cacheRead: number; cacheWrite: number; cacheWrite1h?: number };
export function claudeUnits(u?: Record<string, number> | undefined):
  CacheUnits;
export function runUnits(u?: { inputTokens?: number; outputTokens?: number;
  cachedTokens?: number; cacheWriteTokens?: number }): CacheUnits;
export function unitsProblems(line: unknown): string[];
export function firstDifference(a: string, b: string): number;
export function volatileIn(prefix: string): string[];
export function cacheMarkProblems(body: unknown): string[];
