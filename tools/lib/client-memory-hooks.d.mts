export type Print = { id: string; date: string; channel: string;
  format: string; idea: string; hook: string; copy?: string;
  visualWorld?: string; heroDevice?: string; paletteFamily?: string;
  pictures?: { name: string; hash: string }[] };
export type ClientRecord = { version: 1; pieces: Print[] & unknown[];
  /** The approved result lessons, as one block (LEDGER 4wl). */
  lessonsText?: string;
  channels?: { period: string; channel: string;
    metrics: Record<string, number> }[] };
export function addDelivered(record: ClientRecord, prints: Print[]):
{ record: ClientRecord; filed: string[] };
export function attachRows(record: ClientRecord, rows: unknown[],
  period: string): { record: ClientRecord; attached: string[];
  unmatched: string[] };
export function barFaultsOf(record: ClientRecord, text: string,
  period: string): string[];
