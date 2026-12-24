// What the client is told when a changed ad waits for them again. It adds
// no words of its own: both sentences are lines of other gated groups
// (piece.reminder, order.remind with ads-core.owesCreatives), so it is
// not a message of the `ads-order` group (LEDGER 4vq).
import { marketingClientLine } from "@payroll/contract";
import { adsLine } from "./ads-lines";
import type { Words } from "./ads-order-texts";

/** A changed ad, waiting for the client again. With hours, silence may
 * approve after them; with none, only the client's own answer does. */
export function changedReady(hours: number | null): Words {
  if (hours !== null) {
    // the piece's reminder line, not its preview: the preview promises the
    // social post's free round, which the owner never gave to an ad
    return marketingClientLine("piece.reminder", { hours });
  }
  const step = adsLine("ads-core.owesCreatives");
  return adsLine("order.remind", { step: step.en }, { step: step.ar });
}
