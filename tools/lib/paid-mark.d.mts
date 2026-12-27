export function marking<T>(mark: () => void, send: () => Promise<T>,
  keep?: (job: unknown) => void): Promise<{ got: T; marked: boolean;
    owed?: unknown; log?: () => void }>;
export function unlogged(line: unknown, write: () => void): void;
export function namedBy(read: (status: number, text: string) => unknown):
  void;
export function answered(status: number, text: string,
  owed?: () => unknown): void;
export function sending(): void;
export function marked<F extends (...a: any[]) => any>(send: F): F;
