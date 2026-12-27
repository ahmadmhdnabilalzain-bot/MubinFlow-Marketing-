// Which orders are our own, so no payment is waited for (4re): only the
// ids the owner put on the judged-run list for this service. A flag on
// an order is not enough, since an intake or a client could carry it.
import list from "../../../org/judged-runs.json";
import { jobNorm, orderJobNames } from "./job-names";

type Run = { order?: string; client?: string; service?: string;
  by?: string };

export const isOwnOrder = (order: string): boolean =>
  (list.runs as Run[]).some((r) => r.order === order
    && r.service === "social-content" && r.by === "owner");

/** The client of one of our own orders whose job this is. No sign-up
 * record names it: the list does. */
export const ownOrderClient = (job: string): string | undefined =>
  (list.runs as Run[]).find((r) => r.order !== undefined
    && orderJobNames(r.order).includes(jobNorm(job)))?.client;
