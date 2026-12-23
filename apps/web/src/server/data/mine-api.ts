// The small reads the client API needs beside the pages' own loaders:
// the account, the jobs and their history, the notes. Each checks the
// seat's own client through the Identity port, like the others.
import { storeBook } from "@payroll/marketing-signup";
import type { Seat } from "../seat";
import { no, seatFor, yes, type Result } from "./common";
import { heldIntake } from "./held-intake";
import { parseNotes } from "./mine-notes";

const OWN = ["client-owner", "client-member"] as const;

export type JobRow = { number: string; order?: string | undefined;
  title: string; openedAt: string };

/** The sign-up account of the client: business, e-mail, phone. */
export async function accountOf(seat: Seat, client: string) {
  const s = await seatFor(seat, client, OWN);
  if (!s.ok) return s;
  const a = await storeBook(s.value.ports.store,
    s.value.capabilities.billing).account(client);
  return yes(a ? { business: a.business, email: a.email,
    mobile: a.mobile } : null);
}

/** The jobs of the client, oldest first. */
export async function jobsOf(seat: Seat, client: string):
Promise<Result<JobRow[]>> {
  const s = await seatFor(seat, client, OWN);
  if (!s.ok) return s;
  const l = await s.value.ports.store.list(client, "job");
  if (!l.ok) return no(l.code, l.message);
  return yes(l.records.map((r) => r.record).sort((a, b) => a.n - b.n)
    .map((j) => ({ number: j.number, order: j.order, title: j.title,
      openedAt: j.openedAt })));
}

/** What one job has done, in order. */
export async function historyOf(seat: Seat, client: string, job: string):
Promise<Result<{ at: string; kind: string }[]>> {
  const s = await seatFor(seat, client, OWN);
  if (!s.ok) return s;
  const known = await s.value.ports.store.get(client, "job", job);
  if (!known.ok) return no("no-job", "there is no such job");
  const r = await s.value.ports.store.range(client, "job-history",
    { from: `${job}/000000`, to: `${job}/999999`, limit: 1000 });
  if (!r.ok) return no(r.code, r.message);
  return yes(r.records.map((x) => ({ at: x.record.at,
    kind: x.record.kind })));
}

/** The business step's place and the client's own notes. */
export async function notesOf(seat: Seat, client: string):
Promise<Result<{ where: string; notes: string }>> {
  const s = await seatFor(seat, client, OWN);
  if (!s.ok) return s;
  const g = await heldIntake(s.value, client);
  if (!g.ok) return no("internal-error", g.message);
  const n = parseNotes(g.record?.notesData ?? "");
  return yes({ where: n.where, notes: n.notes });
}
