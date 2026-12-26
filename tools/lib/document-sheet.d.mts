export type SheetAsk = (q: { role: string; system: string; task: string;
  service?: string; work?: string })
=> Promise<{ text: string }>;
export const SHEET_MODEL: string;
export function chunksOf(text: string, size?: number): string[];
export function sheetOf(o: { ask: SheetAsk; name: string; text: string;
  doc: string }): Promise<{ facts: unknown[]; lost: unknown[];
  leftOut: string[] }>;
export function fileDocument(records: unknown, client: string,
  doc: { name: string; bytes?: Uint8Array; ref?: string; text: string;
    order?: string; service: string; kind?: "file" | "link";
    product?: string | undefined; words?: string },
  o?: { ask?: SheetAsk; now?: string }): Promise<{ document: {
  id: string; why?: string }; added: unknown[]; lost: number }>;
