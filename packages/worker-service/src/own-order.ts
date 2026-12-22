// Which orders are our own, so no payment is waited for (4re): only the
// ids the owner put on the judged-run list for this service. A flag on
// an order is not enough, since an intake or a client could carry it.
import list from "../../../org/judged-runs.json";

type Run = { order?: string; service?: string; by?: string };

export const isOwnOrder = (order: string): boolean =>
  (list.runs as Run[]).some((r) => r.order === order
    && r.service === "social-content" && r.by === "owner");
