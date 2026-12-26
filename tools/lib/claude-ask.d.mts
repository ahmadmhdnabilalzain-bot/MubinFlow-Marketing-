export const ESTIMATE_USD: { opus: number; sonnet: number; haiku: number };
export function aliasOf(model: string): "opus" | "sonnet" | "haiku";
export function contentOf(task: string, files?: string[],
  notesRoot?: string): unknown;
export function claudeAsk(o: { model: string; system?: string;
  task: string; files?: string[];
  channel?: string; work?: string }): Promise<{ text: string;
  costUsd: number; model: string; requestId?: string;
  units: { tokensIn: number; tokensOut: number;
    [k: string]: number } }>;
