export function marking<T>(mark: () => void, send: () => Promise<T>):
  Promise<{ got: T; marked: boolean }>;
export function sending(): void;
export function marked<F extends (...a: any[]) => any>(send: F): F;
