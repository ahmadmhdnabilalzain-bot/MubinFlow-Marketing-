export const STALE_MS: number;
export function locked<T>(file: string, fn: () => Promise<T>,
  o?: { every?: number }): Promise<T>;
