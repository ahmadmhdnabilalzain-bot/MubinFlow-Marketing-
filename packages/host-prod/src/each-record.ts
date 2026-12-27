// marketingApart() for the host's passes: it asks the database itself
// whether it is there.
import { marketingApart, type MarketingRecordName }
  from "@payroll/marketing/marketing";
import type { ProdHost } from "./build";

export type Host = Pick<ProdHost, "db" | "ports" | "time" | "config">;

export const apart = (h: Host, client: string | undefined,
  record: MarketingRecordName, work: () => Promise<unknown>) =>
  marketingApart({ store: h.ports.store, now: h.time.iso,
    // a host opened without settings has no book of its own
    holder: h.config?.holder ?? client ?? "",
    up: () => h.db.query("select 1") },
  client, record, work);
