// The inboxes in the host's folder: a journal of each item put and each
// item read, written and synced before the call answers.
import { readdir, mkdir } from "node:fs/promises";
import {
  marketingMemoryNotify, marketingOk, marketingRefuse,
  type MarketingAnswer, type MarketingClock, type MarketingInboxLine,
  type MarketingNotify,
} from "@payroll/marketing/marketing";
import { EMPTY, openJournal } from "./journal";
import { journalFiles, loadJournal, PART_BYTES, partPath } from "./parts";

const KEY = "inbox";

export type FileNotify = { port: MarketingNotify; torn: string[];
  close(): Promise<void> };

/** Opens the inboxes kept in `dir`. */
export async function openFileNotify(dir: string, clock: MarketingClock,
  ids: () => string): Promise<MarketingAnswer<{ notify: FileNotify },
  "damaged">> {
  await mkdir(dir, { recursive: true });
  const parts = journalFiles(await readdir(dir)).get(KEY);
  const read = parts
    ? await loadJournal(dir, KEY, parts, PART_BYTES) : undefined;
  if (read && !read.ok) return marketingRefuse("damaged", read.message);
  const journal = await openJournal(partPath(dir, KEY),
    read?.end ?? EMPTY, PART_BYTES);
  const port = marketingMemoryNotify(clock, ids, {
    had: (read?.lines ?? []).map((l) => l.body as MarketingInboxLine),
    keep: (line) => journal.append(line) });
  return marketingOk({ notify: { port,
    torn: read?.torn ? [read.torn] : [], close: () => journal.close() } });
}
