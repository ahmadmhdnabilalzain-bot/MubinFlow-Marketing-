export const WORD: string;
export function approvalOrder(client?: string): Promise<{ dir: string;
  file: string; order: Record<string, unknown> }>;
export function orderOf(file: string): { awaiting: unknown[] };
