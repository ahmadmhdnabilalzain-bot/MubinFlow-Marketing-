import type { ClientRecord } from "./client-memory-hooks.mjs";
export function reportForPeriod(record: ClientRecord, period: string):
string[];
export function lastFigures(record: ClientRecord,
  keep?: (r: { period: string }) => boolean):
Record<string, { period: string; metrics: Record<string, number> }>;
