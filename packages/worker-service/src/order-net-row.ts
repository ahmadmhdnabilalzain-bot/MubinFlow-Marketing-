// Who filed an order's stands-still row. One order has one row and several
// rules that look at it; only the rule that filed it may close or rewrite it.
import type { JobEnv } from "./jobs";

const COLLECTION = "order-net-row";

/** The rule that filed the row; undefined where none is noted. */
export const filer = async (e: JobEnv, client: string, order: string) =>
  (await e.records.get<{ by: string }>(COLLECTION, `${client}/${order}`))?.by;

/** Noted before the row is filed, so a crash leaves no row unclaimed. */
export const filed = (e: JobEnv, client: string, order: string, by: string) =>
  e.records.put(COLLECTION, `${client}/${order}`, { by });
