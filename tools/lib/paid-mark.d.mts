export function marking<T>(mark: () => void, send: () => Promise<T>):
  Promise<{ got: T; marked: boolean; settle: () => void }>;
export function afterSave(fn: () => void): void;
export function sending(): void;
export function marked<F extends (...a: any[]) => any>(send: F): F;
