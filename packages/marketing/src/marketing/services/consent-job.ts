// The job a client's chat is paid under: the one its answering agent
// runs under, so the second reading is taken by the same money door.
import type { MarketingStoreOps } from "../ports";

/** The agency's own job for one client's intake. */
export const marketingIntakeJob = (client: string): string =>
  `INT-intake-${client.toLowerCase().replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "chat"}`;

/** Intake and page words: the intake job. A job's chat: that job; an
 * order's other chat: its latest job. */
export async function marketingReadingJob(store: MarketingStoreOps,
  client: string, chat: string): Promise<string> {
  const [kind, own] = chat.split("/");
  if (kind === "intake-chat" || kind === "page") {
    return marketingIntakeJob(client);
  }
  const all = await store.list(client, "job");
  const jobs = all.ok ? all.records.map((r) => r.record) : [];
  return jobs.find((j) => j.number === own)?.number
    ?? jobs.sort((a, b) => a.openedAt.localeCompare(b.openedAt)).at(-1)
      ?.number ?? marketingIntakeJob(client);
}
