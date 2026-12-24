import type { ModelSession, SessionRequest }
  from "../../packages/runner/src/types";
export function cleanRequest(r: SessionRequest, k: object,
  system: string, first: string): SessionRequest;
export function takenless(session: ModelSession): ModelSession & {
  marks: () => { takenSaid: string; blacklistSaid: string } };
