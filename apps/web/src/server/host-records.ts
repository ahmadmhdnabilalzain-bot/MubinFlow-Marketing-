// Where the production host keeps the worker service's records: its
// database, named by host-prod.ts for every read and write the pages
// make (social-view-node.ts). Kept apart so naming it loads nothing.
import type { ServiceRecords } from "@payroll/marketing-worker-service";

const slot = globalThis as unknown as
  { __mubinHostRecords?: ServiceRecords | undefined };

export function useHostRecords(r: ServiceRecords | undefined) {
  slot.__mubinHostRecords = r;
}

export const hostRecords = () => slot.__mubinHostRecords;
