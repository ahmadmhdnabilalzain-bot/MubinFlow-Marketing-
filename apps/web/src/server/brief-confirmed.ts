// LEDGER 4re: payment is asked only once the brief is confirmed (the
// rule lives in the sign-up package; this binds it to the host's Store).
import { storeBriefConfirmed } from "@payroll/marketing-signup";
import type { HostKit } from "./kit";

export const briefConfirmed = (k: HostKit) =>
  storeBriefConfirmed(k.ports.store);
