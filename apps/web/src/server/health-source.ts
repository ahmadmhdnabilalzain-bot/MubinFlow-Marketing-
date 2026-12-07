// The one place the health pages learn where health comes from.
//
// Part Q supplies the real `HealthPort` (queue depth, runs, vendor
// counters, cost records, grants, daily reads) and the host's alert
// book and notifier; until it is joined the scripted source stands.
// MARKETING_HEALTH picks it: unset or "quiet" for a quiet day,
// "scripted-day" for the hard day the browser tests look at, and
// "unjoined" for the answer that nothing is joined.
import { memoryBook, quietDay, scriptedDay, scriptedNotifier,
  scriptedPort, unjoinedHealth, type AlertBook, type HealthPort,
  type Notifier } from "@payroll/marketing-watch";

export type HealthSource = { port: HealthPort; book: AlertBook;
  notifiers: Notifier[]; mode: string };

type Slot = { health?: HealthSource };
const slot = globalThis as unknown as { __mubinHealth?: Slot };
const state = () => (slot.__mubinHealth ??= {});

/** The facts of the scripted day are fixed at the first look; only the
 * time of looking moves, so a cause is one cause however often it is
 * looked at. */
function scripted(make: typeof scriptedDay): HealthPort {
  const first = new Date().toISOString();
  const facts = make(first);
  return scriptedPort((t) => ({ ...facts, at: t }));
}

export function healthSource(env = process.env): HealthSource {
  const st = state();
  if (st.health) return st.health;
  const mode = env.MARKETING_HEALTH ?? "quiet";
  const port = mode === "unjoined" ? unjoinedHealth
    : scripted(mode === "scripted-day" ? scriptedDay : quietDay);
  return (st.health = { port, book: memoryBook(),
    notifiers: [scriptedNotifier()], mode });
}
