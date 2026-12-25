// Types of the pool pack rules (tools/lib/pool-packs.mjs).
export const SERVICES: string[];
export function resolve(row: string | string[], aliases?: Record<string,
  string>, ignore?: string[]): string[];
export function packServices(root: string, held?: string[]):
  Record<string, string[]>;
