export const SILENT_EXIT: number;
export const ACCOUNT_EXIT: number;
export function runClaude(args: string[], input: string):
  Promise<{ code: number | null; out: string; err: string }>;
