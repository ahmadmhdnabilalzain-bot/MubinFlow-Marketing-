export const STOPPED: string;
export function withStopLook<T>(
  stopped: (() => Promise<unknown>) | undefined, fn: () => T): T;
export function stoppedNow(): Promise<boolean>;
