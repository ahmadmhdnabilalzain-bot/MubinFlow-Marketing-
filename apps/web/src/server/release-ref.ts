// The one door for a kept file that leaves (LEDGER 4kv, 5dw).
import { typeOf } from "./files";
import { fileHeld } from "./made-work";
import { kit } from "./host";
import { releaseFacts, releaseTool } from "./release-load";
import { fileTalkShut } from "./talk-shut";

/** The one door for a kept file: every road that hands one out asks
 * here. "clean" when the original goes as it is; else the marked copy,
 * or null when nothing goes: its order waits for payment (5dw), or this
 * kind cannot be marked. The agency's own people are not a delivery. */
export async function handOut(to: "agency" | "client", client: string,
  ref: string):
Promise<"clean" | { bytes: Uint8Array; type: string } | null> {
  if (to === "agency") return "clean";
  const { ports } = await kit();
  if (await fileHeld(ports.store, client, ref)
    || await fileTalkShut(ports.store, client, ref)) return null;
  const facts = await (await releaseFacts()).refFacts(ports.store, client,
    ref);
  const { mayGoClean, release } = await releaseTool();
  if (facts === "own" || mayGoClean(facts)) return "clean";
  const g = await ports.files.read(client, ref);
  if (!g.ok) return null;
  return release({ bytes: g.bytes, type: typeOf(ref), id: client }, facts);
}
