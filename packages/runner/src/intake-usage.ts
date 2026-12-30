// Who pays a call made while a client is being taken on: no order and no
// brief stand yet, so the caller names the client's intake job, the seat
// and the service it reads for (all five where it knows none).
import { MARKETING_SIGNUP_SERVICES } from "@payroll/contract";
import { marketingIntakeJob } from "@payroll/marketing/marketing";
import { withUsage } from "../../../tools/lib/usage.mjs";

export function asIntake<T>(c: { client: string; step: string;
  role: string; service?: string | undefined }, work: () => T): T {
  return withUsage({ job: marketingIntakeJob(c.client), step: c.step,
    role: c.role, preBrief: true,
    services: c.service ? [c.service] : [...MARKETING_SIGNUP_SERVICES] },
  work) as T;
}
