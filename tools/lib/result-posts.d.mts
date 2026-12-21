import type { ClientRecord } from "./client-memory-hooks.mjs";
export type ResultPostRow = { id: string; channel: string; date: string;
  impressions: number; value: number; traits: Record<string, string>;
  season?: string };
export function postsOf(record: ClientRecord, o?: { metric?: string;
  periods?: string[] }): ResultPostRow[];
