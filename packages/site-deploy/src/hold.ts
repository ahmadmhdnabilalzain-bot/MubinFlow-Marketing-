// A form request is held on the host until the company mailbox has it,
// for up to 7 days, and then deleted: what the filed Privacy text says.
// The held copy is encrypted (seal.ts) and goes the moment it is
// delivered. A failed delivery is tried again on a schedule, and our
// team is told at 5 days, so nothing is deleted unseen.
import type { InboxNote, InboxPort } from "@payroll/marketing-site-forms";
import type { D1 } from "./d1-count";
import { sealer, type Keys } from "./seal";

/** How often the host runs `retryHeld` (its cron). */
export const RETRY_EVERY_MS = 3_600_000;
const DAY_MS = 24 * RETRY_EVERY_MS;
/** A run deletes what would pass 7 days before the next run. */
export const KEEP_MS = 7 * DAY_MS - RETRY_EVERY_MS;
export const WARN_MS = 5 * DAY_MS;
/** Per run: each costs four calls, and the free plan allows 50. */
const BATCH = 8;

export type Held = { id: string; tries: number; note: InboxNote };
export type HeldStore = {
  add(note: InboxNote, at: number): Promise<void>;
  remove(id: string): Promise<void>;
  tried(id: string): Promise<void>;
  /** Deletes everything taken before `before`. */
  expire(before: number): Promise<void>;
  list(): Promise<Held[]>;
  /** Ids taken before `before` that our team has not been told of. */
  overdue(before: number): Promise<string[]>;
  warned(ids: string[]): Promise<void>;
};

export const HELD_SCHEMA = "CREATE TABLE IF NOT EXISTS held "
  + "(id TEXT PRIMARY KEY, at INTEGER NOT NULL, tries INTEGER NOT NULL, "
  + "note TEXT NOT NULL, warned INTEGER NOT NULL DEFAULT 0)";

type Row = { id: string; tries: number; note: string };

export function d1Held(db: D1, keys: Keys): HeldStore {
  const seal = sealer(keys, KEEP_MS / 1000);
  const run = async (sql: string, ...v: unknown[]) => {
    await db.prepare(sql).bind(...v).run();
  };
  const all = async (sql: string, ...v: unknown[]) =>
    (await db.prepare(sql).bind(...v).all()).results as Row[];
  const open = async (x: Row): Promise<Held[]> => {
    const text = await seal.open(x.id, x.note);
    return text === null ? []
      : [{ id: x.id, tries: x.tries, note: JSON.parse(text) as InboxNote }];
  };
  return {
    add: async (note, at) => run("INSERT OR IGNORE INTO held (id, at, "
      + "tries, note) VALUES (?, ?, 0, ?)", note.idempotencyKey, at,
    await seal.seal(note.idempotencyKey, JSON.stringify(note))),
    async remove(id) {
      await seal.forget(id);
      await run("DELETE FROM held WHERE id = ?", id);
    },
    tried: (id) => run("UPDATE held SET tries = tries + 1 WHERE id = ?",
      id),
    async expire(before) {
      const old = await all("SELECT id FROM held WHERE at < ?", before);
      for (const x of old) await seal.forget(x.id);
      await run("DELETE FROM held WHERE at < ?", before);
    },
    list: async () => (await Promise.all((await all("SELECT id, tries, "
      + "note FROM held ORDER BY tries, at LIMIT ?", BATCH)).map(open))).flat(),
    overdue: async (before) => (await all("SELECT id FROM held WHERE "
      + "at < ? AND warned = 0", before)).map((x) => x.id),
    async warned(ids) {
      // D1 takes at most 100 values; the rest are told of next run
      const some = ids.slice(0, 100);
      await run("UPDATE held SET warned = 1 WHERE id IN ("
        + `${some.map(() => "?").join(", ")})`, ...some);
    },
  };
}

type Route = { mail: InboxPort; cap: unknown; client: string;
  /** Where the 5-day warning goes: our own mailbox. */
  alertTo?: string | undefined };

const send = (to: Route, note: InboxNote) =>
  to.mail.deliver(to.cap, to.client, note).catch(() => ({
    ok: false as const, code: "platform-error", message: "it threw" }));

/** One try, each under its own key. */
async function attempt(store: HeldStore, to: Route, h: Held) {
  const a = await send(to, { ...h.note,
    idempotencyKey: `${h.id}-r${h.tries}` });
  if (a.ok) return store.remove(h.id);
  // the reason only: nothing of the visitor's is ever logged
  console.error(`form note held: ${a.code}: ${a.message}`);
  await store.tried(h.id);
}

/** Says how many are stuck, never what is in them. */
async function warn(store: HeldStore, to: Route, now: number) {
  const ids = await store.overdue(now - WARN_MS);
  if (!ids.length) return;
  const text = `${ids.length} form request(s) have not been delivered `
    + "for 5 days. They are deleted at 7 days, as the Privacy page says.";
  console.error(`ALERT: ${text}`);
  if (!to.alertTo) return;
  const a = await send(to, { idempotencyKey: `alert-${ids[0]}-${now}`,
    to: to.alertTo, subject: "Form requests are not being delivered",
    text });
  if (a.ok) await store.warned(ids);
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
  await warn(store, to, now);
}
