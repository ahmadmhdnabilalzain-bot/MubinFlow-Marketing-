// Delivery waits for every talk about that order to be confirmed: the
// doors' own question (talk-door).
import { marketingTalkHold } from "@payroll/marketing/marketing";
import type { JobEnv } from "./jobs";

export const deliveryHold = (e: JobEnv, client: string,
  order: string) =>
  marketingTalkHold(e.host.ports.store, client, undefined, order);
