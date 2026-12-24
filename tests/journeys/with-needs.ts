// The needs list the real agent works out (LEDGER 5bw): a scripted
// ready turn carries one with nothing open.
import { NEEDS } from
  "../../packages/marketing/tests/marketing/services/intake-chat-kit";

export const withNeeds = <T extends { ready?: boolean | undefined;
  needs?: unknown }>(t: T): T =>
  t.ready === true && t.needs === undefined ? { ...t, needs: NEEDS } : t;
