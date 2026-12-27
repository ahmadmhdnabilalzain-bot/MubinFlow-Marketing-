// One client's bad record never stops another's: every pass over clients or
// rows does each on its own through here. What throws is one open row for
// that client, read again at the next pass and closed once it reads. A
// store that is away is no bad record: that still ends the whole pass.
import { createHash } from "node:crypto";
import type { MarketingStore } from "../ports/store";
import { marketingShown, marketingStandingRow } from "./standing-row";
import { marketingHeldOver } from "./talks-held";

export type MarketingRecordName = { kind: string; id: string };
export type MarketingApart = {
  store: MarketingStore;
  now: () => string;
  /** The book of a row whose client is not known or takes no row. */
  holder: string;
  /** Throws where the database is away; the store's own list if unset. */
  up?: () => Promise<unknown>;
};

/** Where the host puts these rows: straight on the team's page, for a
 * person. A record that cannot be read is nothing an agent can settle. */
export type MarketingUnreadRows = {
  file(client: string, r: MarketingRecordName, why: string): Promise<void>;
  clear(client: string, r: MarketingRecordName): Promise<void>;
};
let team: MarketingUnreadRows | null = null;
export const marketingUseUnreadRows = (rows: MarketingUnreadRows | null) => {
  team = rows;
};

const SUBJECT_ROOM = 80;
const subjectOf = ({ kind, id }: MarketingRecordName) => {
  // never "unread ": the job rows' own rows start so and are swept
  const whole = `cannot-read ${kind} ${id}`;
  return whole.length <= SUBJECT_ROOM ? whole : `cannot-read ${kind} ${
    createHash("sha256").update(id).digest("hex").slice(0, 24)}`;
};

async function told(o: MarketingApart, client: string,
  r: MarketingRecordName, why: string) {
  if (team) return team.file(client, r, why);
  const file = (book: string) => marketingStandingRow(o.store, book,
    { subject: subjectOf(r), what: "a record can't be read",
      head: `${r.kind} ${r.id}:`, why }, o.now());
  const tried = (book: string) =>
    file(book).catch(() => "failed" as const);
  // no book takes it (their own rows are unreadable): said aloud, filed
  // again at the next pass, and nobody else is stopped for it
  if (await tried(client) === "failed" && await tried(o.holder) === "failed") {
    console.error(`no row could be filed for ${r.kind} ${r.id}: ${why}`);
  }
}

async function readAgain(o: MarketingApart, client: string,
  r: MarketingRecordName) {
  if (team) return team.clear(client, r);
  for (const book of new Set([client, o.holder])) {
    const got = await o.store.get(book, "alarm",
      `talk-held/${subjectOf(r)}`);
    if (got.ok && got.record.subject === subjectOf(r)
      && !got.record.closedAt) {
      await marketingHeldOver(o.store, book, subjectOf(r), "it reads again",
        o.now());
    }
  }
}

async function storeUp(o: MarketingApart, e: unknown) {
  if (o.up) return void await o.up();
  const all = await o.store.operatorViewClientIds();
  if (!all.ok) throw e;
}

/** Does `work` on one record of one client; false where it threw. */
export async function marketingApart(o: MarketingApart,
  client: string | undefined, record: MarketingRecordName,
  work: () => Promise<unknown>): Promise<boolean> {
  const book = client || o.holder;
  try {
    await work();
  } catch (e) {
    // a disk or a database that is away: the pass fails and is tried again
    if ((e as { away?: boolean }).away) throw e;
    await storeUp(o, e);
    const why = marketingShown(String((e as Error)?.message ?? e), 300);
    console.warn(`cannot read ${record.kind} ${record.id}: ${why}`);
    await told(o, book, record, why);
    return false;
  }
  // closing the row reads rows of theirs too: unreadable, it is told the
  // same way and nobody else is stopped
  try {
    await readAgain(o, book, record);
  } catch (e) {
    await storeUp(o, e);
    console.warn(`cannot close ${record.kind} ${record.id}: ${String(e)}`);
  }
  return true;
}
