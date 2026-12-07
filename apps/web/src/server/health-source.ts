// The one place the health pages learn where health comes from.
//
// Part Q supplies the real `HealthPort` (queue depth, runs, vendor
// counters, cost records, grants, daily reads) and the host's alert
// book and notifier; until it is joined the scripted source stands.
// MARKETING_HEALTH picks it: unset or "quiet" for a quiet day,
// "scripted-day" for the hard day the browser tests look at, and
// "unjoined" for the answer that nothing is joined.
import { kit } from "./host";
import { memoryBook, quietDay, scriptedDay, scriptedNotifier,
  scriptedPort, unjoinedHealth, type AlertBook, type HealthPort,
  type Notifier } from "@payroll/marketing-watch";

export type HealthSource = { port: HealthPort; book: AlertBook;
  notifiers: Notifier[]; mode: string;
  /** The host's own report of every part (the production host). */
  parts?: () => { at: string; parts: { id: string; state: string;
    note: string }[] };
};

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

export async function healthSource(env = process.env):
Promise<HealthSource> {
  const st = state();
  if (st.health) return st.health;
  // on the production host, health is the host's own: the queue's
  // tables, the cost records, its alert book and notifier
  const prod = env.MARKETING_HOST === "prod" ? (await kit()).prod
    : undefined;
  if (prod) {
    const a = prod.alerts;
    return (st.health = { port: a.port, book: a.book,
      notifiers: a.notifiers, mode: "prod", parts: () => prod.report() });
  }
  const mode = env.MARKETING_HEALTH ?? "quiet";
  const port = mode === "unjoined" ? unjoinedHealth
    : scripted(mode === "scripted-day" ? scriptedDay : quietDay);
  return (st.health = { port, book: memoryBook(),
    notifiers: [scriptedNotifier()], mode });
}
