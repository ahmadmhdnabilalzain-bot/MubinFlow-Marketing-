export function tryLock(file: string): (() => void) | null;
export function withFile<T>(file: string, fn: () => T, wait?: number): T;
export function untilFree<T>(run: () => T | Promise<T>,
  limit?: number): Promise<T>;
