import type { ServiceRecords }
  from "../../packages/worker-service/src/records.ts";

/** Files the order's statements in the app's store; how many were new. */
export function keepOrder(records: ServiceRecords, client: string,
  order: object): Promise<number>;
/** Why a paid step of this order is refused (4zq); [] when it may. */
export function profileRefusals(order: object): string[];
