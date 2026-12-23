export const HELD_NOTE: string;
export function generateWith(job: { id: string; kind: string;
  service?: string; services?: string[]; task: string;
  segments?: unknown[]; madeBy?: string; premakeConfig?: unknown;
  actions?: string[] },
ask: (c: { model: string; system: string; task: string; files: unknown[];
  step: string; carried?: string }) => Promise<{ text: string;
  costUsd?: number; model?: string }>,
extra?: { config?: unknown; render?: (c: any) => Promise<any> }): Promise<{
  content: string | null; draft?: string; record: any; held: boolean;
  costUsd: number }>;
