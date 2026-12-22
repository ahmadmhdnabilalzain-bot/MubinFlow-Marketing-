// A form request is held on the host until the company mailbox has it,
// for up to 7 days, and then deleted: what the filed Privacy text says.
// The held copy goes the moment it is delivered. A failed delivery is
// tried again on a schedule.
import type { InboxNote, InboxPort } from "@payroll/marketing-site-forms";
import type { D1 } from "./d1-count";

/** How often the host runs `retryHeld` (its cron). */
export const RETRY_EVERY_MS = 3_600_000;
/** A run deletes what would pass 7 days before the next run. */
export const KEEP_MS = 7 * 24 * RETRY_EVERY_MS - RETRY_EVERY_MS;

export type Held = { id: string; tries: number; note: InboxNote };
export type HeldStore = {
  add(note: InboxNote, at: number): Promise<void>;
  remove(id: string): Promise<void>;
  tried(id: string): Promise<void>;
  /** Deletes everything taken before `before`. */
  expire(before: number): Promise<void>;
  list(): Promise<Held[]>;
};

export const HELD_SCHEMA = "CREATE TABLE IF NOT EXISTS held "
  + "(id TEXT PRIMARY KEY, at INTEGER NOT NULL, tries INTEGER NOT NULL, "
  + "note TEXT NOT NULL)";

export function d1Held(db: D1): HeldStore {
  const run = async (sql: string, ...v: unknown[]) => {
    await db.prepare(sql).bind(...v).run();
  };
  return {
    add: (note, at) => run("INSERT OR IGNORE INTO held (id, at, tries, "
      + "note) VALUES (?, ?, 0, ?)", note.idempotencyKey, at,
    JSON.stringify(note)),
    remove: (id) => run("DELETE FROM held WHERE id = ?", id),
    tried: (id) => run("UPDATE held SET tries = tries + 1 WHERE id = ?",
      id),
    expire: (before) => run("DELETE FROM held WHERE at < ?", before),
    async list() {
      const r = await db.prepare("SELECT id, tries, note FROM held "
        + "ORDER BY at LIMIT ?").bind(50).all();
      return (r.results as { id: string; tries: number; note: string }[])
        .map((x) => ({ ...x, note: JSON.parse(x.note) as InboxNote }));
    },
  };
}

type Route = { mail: InboxPort; cap: unknown; client: string };

/** One try. The connector repeats no key, so each try has its own. */
async function attempt(store: HeldStore, to: Route, h: Held) {
  const a = await to.mail.deliver(to.cap, to.client, { ...h.note,
    idempotencyKey: `${h.id}-r${h.tries}` }).catch(() => ({
    ok: false as const, code: "platform-error", message: "it threw" }));
  if (a.ok) return store.remove(h.id);
  // the reason only: nothing of the visitor's is ever logged
  console.error(`form note held: ${a.code}: ${a.message}`);
  await store.tried(h.id);
}

/** An inbox door that takes the request into the hold first: once it
 * answers `ok` the request is kept until delivered or 7 days old. */
export function holdingInbox(store: HeldStore, mail: InboxPort,
  now: () => number): InboxPort {
  return { async deliver(cap, client, note) {
    await store.add(note, now());
    await attempt(store, { mail, cap, client },
      { id: note.idempotencyKey, tries: 0, note });
    return { ok: true, ref: note.idempotencyKey };
  } };
}

export async function retryHeld(store: HeldStore, to: Route, now: number) {
  await store.expire(now - KEEP_MS);
  for (const h of await store.list()) await attempt(store, to, h);
}
