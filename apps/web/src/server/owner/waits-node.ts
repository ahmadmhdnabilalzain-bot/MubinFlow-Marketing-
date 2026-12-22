// The website orders that wait, from the order job's own records. It
// imports the production host, which the bundler cannot follow, so it
// is loaded by Node (see `loadServer`), never imported by value.
import { pgRecords, type ProdHost } from "@payroll/marketing-host-prod";
import type { WaitFact } from "../../owner/facts";

type WaitRecord = { step: string; since: string; done?: boolean;
  waiting?: Pick<WaitFact, "who" | "why"> };

export async function websiteWaits(db: ProdHost["db"],
  clients: string[]): Promise<WaitFact[]> {
  const records = pgRecords(db, () => new Date().toISOString());
  const out: WaitFact[] = [];
  for (const client of clients) {
    const rows = await records.list<WaitRecord>("website-order",
      `${client}/`);
    for (const { key, value } of rows) {
      if (!value.waiting || value.done) continue;
      out.push({ client, order: key.slice(client.length + 1),
        step: value.step, since: value.since, ...value.waiting });
    }
  }
  return out;
}
