export function tryLock(file: string): (() => void) | null;
export function withFile<T>(file: string, fn: () => T, wait?: number): T;
