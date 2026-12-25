// What the client filled in on the start form of one order, for the
// agent that starts the client (`intake_read` part `signed`).
import type { SqlRunner } from "@payroll/marketing-host-pg";
import { adsFormStore } from "./ads-form";
import { pgRecords } from "./kv";
import { readSearchForm } from "./search-form";
import { readSocialForm } from "./social-form";

export function orderForms(db: SqlRunner, now: () => string) {
  const records = pgRecords(db, now);
  const ads = adsFormStore(db, now);
  return async (client: string, order: string) => {
    const paid = await ads.read(order);
    return await readSocialForm(records, client, order)
      ?? await readSearchForm(records, client, order)
      ?? (paid?.client === client ? paid : null);
  };
}
