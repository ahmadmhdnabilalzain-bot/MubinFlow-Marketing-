// What the health pages are given: one look at the machine, with the
// alerts that look raised. Only the operator reads it.
import { forClient, watchPass, type Alert, type HealthSnapshot }
  from "@payroll/marketing-watch";
import { healthSource, type HealthSource } from "../health-source";
import type { Seat } from "../seat";
import { no, yes, type Result } from "./common";

export type HealthView = { snapshot: HealthSnapshot; alerts: Alert[];
  /** Every part of the host as on, off or not connected, when the host
   * reports it. */
  parts?: ReturnType<NonNullable<HealthSource["parts"]>> };

/** Looks, raises what is new, and returns snapshot and alerts. */
export async function healthView(seat: Seat):
  Promise<Result<HealthView>> {
  if (seat.reader !== "operator") {
    return no("wrong-role", "Only the operator reads the health.");
  }
  const src = await healthSource();
  const now = () => new Date().toISOString();
  const pass = await watchPass({ port: src.port, book: src.book,
    notifiers: src.notifiers, now });
  if (!pass.ok) return no(pass.code, pass.message);
  const h = await src.port.read(now());
  if (!h.ok) return no(h.code, h.message);
  return yes({ snapshot: h.snapshot, alerts: await src.book.list(),
    ...(src.parts ? { parts: src.parts() } : {}) });
}

/** One client's slice, and the alerts that name it. */
export async function clientHealth(seat: Seat, client: string):
  Promise<Result<{ at: string; slice: ReturnType<typeof forClient>;
    alerts: Alert[] }>> {
  const r = await healthView(seat);
  if (!r.ok) return r;
  return yes({ at: r.value.snapshot.at,
    slice: forClient(r.value.snapshot, client),
    alerts: r.value.alerts.filter((a) => a.client === client) });
}
