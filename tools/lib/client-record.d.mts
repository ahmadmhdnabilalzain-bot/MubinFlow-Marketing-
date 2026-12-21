import type { ClientRecord } from "./client-memory-hooks.mjs";
export function setChannelFigures(record: ClientRecord, period: string,
  channel: string, metrics: Record<string, number>): ClientRecord;
