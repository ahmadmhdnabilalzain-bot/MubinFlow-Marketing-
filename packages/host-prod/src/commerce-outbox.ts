// The mail about a booking or an order goes into the outbox the runner's
// sender drains; nothing is sent from here. A reply to what a visitor
// just did does not wait for the morning; news to the client does.
import type { ProdHost } from "./build";

export type Note = { id: string; client: string; to: string;
  subject: string; en: string; ar?: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function queue(h: ProdHost, n: Note, reason: string) {
  await h.db.query("insert into host_kv values ('outbox', $1, $2, $3) on "
    + "conflict (area, key) do nothing", [n.id, JSON.stringify({
    client: n.client, to: n.to, subject: n.subject, en: n.en,
    ar: n.ar ?? "", reason }), h.time.iso()]);
}

/** The most one mailbox is sent in a day: a stranger's address typed
 * into our pages is not filled with mail. */
const A_DAY = 6;

/** To the person who booked or ordered; a phone number gets no mail. */
export async function toVisitor(h: ProdHost, n: Note): Promise<void> {
  if (!EMAIL.test(n.to)) return;
  const since = new Date(h.time.ms() - 86_400_000).toISOString();
  const sent = await h.db.query("select count(*) as n from host_kv where "
    + "area = 'outbox' and updated_at > $1 and value::json->>'to' = $2",
  [since, n.to]);
  if (Number(sent.rows[0]?.n ?? 0) < A_DAY) {
    await queue(h, n, "visitor-reply");
  }
}

/** To the client, at the address they signed up with. */
export async function toClient(h: ProdHost,
  n: Omit<Note, "to">): Promise<void> {
  const a = await h.ports.store.get(n.client, "signup-account", n.client);
  if (a.ok) await queue(h, { ...n, to: a.record.email }, "commerce-news");
}
