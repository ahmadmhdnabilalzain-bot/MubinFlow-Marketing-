// Our own orders, by the jobs that speak of them (the list and the rule
// are the marketing package's: services/own-order.ts).
import { marketingIsOwnOrder } from "@payroll/marketing/marketing";
import list from "../../../org/judged-runs.json";
import { jobNorm, orderJobNames } from "./job-names";

type Run = { order?: string; client?: string };

export { marketingIsOwnOrder as isOwnOrder };

/** The client of one of our own orders whose job this is. No sign-up
 * record names it: the list does. */
export const ownOrderClient = (job: string): string | undefined =>
  (list.runs as Run[]).find((r) => r.order !== undefined
    && orderJobNames(r.order).includes(jobNorm(job)))?.client;
