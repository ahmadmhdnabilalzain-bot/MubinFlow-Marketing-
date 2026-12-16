// The seats of a council on client work (LEDGER 4db, 4ly): no cheap
// model sits. A list with one is refused before the council starts.
const CHEAP = /haiku|flash|[-_]lite|[-_]mini\b|nano/i;

/** Throws when a seat's model is a cheap one (LEDGER 4db). */
export function marketingCheckCouncilSeats(
  members: readonly { id: string; model: string }[]): void {
  const bad = members.filter((m) => CHEAP.test(m.model));
  if (bad.length > 0) {
    throw new Error("a council on client work seats no cheap model "
      + `(4db): ${bad.map((m) => `${m.id} on ${m.model}`).join(", ")}`);
  }
}
