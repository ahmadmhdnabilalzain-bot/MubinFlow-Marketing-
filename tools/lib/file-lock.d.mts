export function tryLock(file: string): (() => void) | null;
export function withFile<T>(file: string, fn: () => T, wait?: number): T;
export const BEAT_MS: number;
export const UNASKED_MS: number;
export const WAIT_MS: number;
export const JUDGE_MS: number;
export function noting<T>(run: () => T | Promise<T>):
  Promise<{ got: T; box: { lock: string | undefined } }>;
export function untilFree<T>(run: () => T | Promise<T>,
  limit?: number): Promise<T>;
