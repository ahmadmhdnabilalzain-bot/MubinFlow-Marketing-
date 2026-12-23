// Types of the reading step (tools/lib/search-reader.mjs).
export type ReaderStats = { calls: number; used: number; none: number;
  fallbacks: number; noWords: number; lastWhy: string };
export function readerOn(env?: Record<string, string | undefined>): boolean;
export function readerStats(): ReaderStats;
