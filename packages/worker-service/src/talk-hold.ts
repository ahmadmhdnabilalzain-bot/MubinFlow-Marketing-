// Delivery waits for every talk between agents to be confirmed. An order
// job has no job number, so any open talk of the client holds it.
import { marketingTalkHold } from "@payroll/marketing/marketing";
import type { JobEnv } from "./jobs";

export const deliveryHold = (e: JobEnv, client: string) =>
  marketingTalkHold(e.host.ports.store, client);
