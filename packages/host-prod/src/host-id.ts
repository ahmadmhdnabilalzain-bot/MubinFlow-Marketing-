import { randomUUID } from "node:crypto";

/** A name for one process among all hosts on the database. The process
 * number alone is not one: two containers are both process 1, and a lease
 * lets its own owner in again. */
export const hostId = (kind: string) =>
  `${kind}-${process.pid}-${randomUUID().slice(0, 8)}`;
