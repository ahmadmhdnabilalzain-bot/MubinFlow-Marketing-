// How an order ended, from what its records say. "Closed" is only a
// close for the client's silence (LEDGER 4rg); a delivered job is closed
// on our side too, and reads Delivered.
export type Ended = "delivered" | "closed";

type Event = { kind: string; ref?: string | undefined };

/** Steps a service's records mark once its work is over. */
const FINISHED = ["finished", "site-live", "delivered",
  "social-delivered", "logo-delivered"];

export function endedFrom(history: Iterable<Event>,
  done: Iterable<string> = []): Ended | undefined {
  const h = [...history];
  if (h.some((x) => x.kind === "closed" && x.ref === "silence")) {
    return "closed";
  }
  const over = h.some((x) => x.kind === "delivered" || x.kind === "closed")
    || [...done].some((d) => FINISHED.includes(d));
  return over ? "delivered" : undefined;
}
