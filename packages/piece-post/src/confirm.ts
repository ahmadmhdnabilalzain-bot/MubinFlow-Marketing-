import { gulfText } from "./gulf";
import type { LogEntry, Seams } from "./types";

/** Asks the network about a scheduled post. When it is public, the
 * log entry takes the address and the time; until then, it stays. */
export async function confirmPublished(entry: LogEntry, seams: Seams):
Promise<LogEntry> {
  if (entry.state === "published") return entry;
  const st = await seams.connector(entry.network).status(entry.scheduledId);
  if (st.state !== "published" || !st.address) return entry;
  const done: LogEntry = { ...entry, state: "published",
    address: st.address, published: gulfText(
      st.publishedAt ? new Date(st.publishedAt) : seams.now()) };
  await seams.log.write(done);
  return done;
}
