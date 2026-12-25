// The seats above a seat in the org chart (LEDGER 4rd): the seat that
// decides a document after three returns is one of these, never a person.
import { MARKETING_AGENTS } from "./marketing-org";

/** Every seat above `id`, lowest first. */
export function marketingSeatsAbove(id: string | null): string[] {
  const out: string[] = [];
  let at = MARKETING_AGENTS.find((a) => a.id === id)?.reportsTo ?? null;
  while (at && !out.includes(at)) {
    out.push(at);
    at = MARKETING_AGENTS.find((a) => a.id === at)?.reportsTo ?? null;
  }
  return out;
}
