// One client's bad record never stops another's: a pass does each client
// and each row on its own through here. What throws is one open row for
// that client, read again at the next pass and closed once it reads. A
// database that is away is no bad record: that still ends the whole pass.
import { createHash } from "node:crypto";
import type { ProdHost } from "./build";
import { heldRow, rowOver } from "./held-row";

export type Host = Pick<ProdHost, "db" | "ports" | "time" | "config">;
type Record = { kind: string; id: string };

const SUBJECT_ROOM = 80;
const subjectOf = ({ kind, id }: Record) => {
  const whole = `unread ${kind} ${id}`;
  return whole.length <= SUBJECT_ROOM ? whole : `unread ${kind} ${
    createHash("sha256").update(id).digest("hex").slice(0, 24)}`;
};

/** The row in the client's book; in the host's where none takes it. */
async function told(h: Host, client: string, r: Record, why: string) {
  const file = (book: string) => heldRow(h, book, subjectOf(r),
    "a record can't be read", `${r.kind} ${r.id}:`, why);
  try { await file(client); } catch { await file(h.config.holder); }
}

async function readAgain(h: Host, client: string, r: Record) {
  for (const book of new Set([client, h.config.holder])) {
    const got = await h.ports.store.get(book, "alarm",
      `talk-held/${subjectOf(r)}`);
    if (got.ok && !got.record.closedAt) {
      await rowOver(h, book, subjectOf(r), "it reads again");
    }
  }
}

/** Does `work` on one record of one client; false where it threw. */
export async function apart(h: Host, client: string | undefined,
  record: Record, work: () => Promise<unknown>): Promise<boolean> {
  const book = client || h.config.holder;
  try {
    await work();
  } catch (e) {
    if ((e as { away?: boolean }).away) throw e;
    // asks the database: away, this throws and the pass is tried again
    await h.db.query("select 1");
    const why = String((e as Error)?.message ?? e).slice(0, 300);
    console.warn(`unread ${record.kind} ${record.id}: ${why}`);
    await told(h, book, record, why);
    return false;
  }
  await readAgain(h, book, record);
  return true;
}
