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

/** To the person who booked or ordered; a phone number gets no mail. */
export async function toVisitor(h: ProdHost, n: Note): Promise<void> {
  if (EMAIL.test(n.to)) await queue(h, n, "visitor-reply");
}

/** To the client, at the address they signed up with. */
export async function toClient(h: ProdHost,
  n: Omit<Note, "to">): Promise<void> {
  const a = await h.ports.store.get(n.client, "signup-account", n.client);
  if (a.ok) await queue(h, { ...n, to: a.record.email }, "commerce-news");
}
