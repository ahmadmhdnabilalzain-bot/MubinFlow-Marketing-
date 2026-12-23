// What a batched answer is for: one order, one step and one try of it,
// so a later month, or a try after a fault, asks anew, while a restart
// or a repeated tick finds the answer already sent for.
import type { SearchOrder } from "@payroll/marketing-worker-service";

export const scopeOf = (o: SearchOrder, step: string): string =>
  `${o.client}/${o.id}/${step}#${o.stops ?? 0}.${o.attempts[step] ?? 0}`;
