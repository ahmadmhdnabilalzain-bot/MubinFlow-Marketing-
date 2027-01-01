import type { ModelSession } from
  "../../packages/runner/src/types";
export function barless(session: ModelSession, said: string[]):
ModelSession;
export function withOrderFile<T>(file: string, fn: () => T): T;
export function orderFileInHand(): string | undefined;
