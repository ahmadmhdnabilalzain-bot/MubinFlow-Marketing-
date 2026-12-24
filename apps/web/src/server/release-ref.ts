// The copy of a kept file that may leave (LEDGER 4kv), for the file
// route.
import { kit } from "./host";
import { releaseFacts, releaseTool } from "./release-load";

/** "clean" when the original goes as it is; else the marked copy, or
 * null when this kind cannot be marked (it does not go at all). */
export async function copyOfRef(client: string, ref: string, type: string):
Promise<"clean" | { bytes: Uint8Array; type: string } | null> {
  const { ports } = await kit();
  const facts = await (await releaseFacts()).refFacts(ports.store, client,
    ref);
  const { mayGoClean, release } = await releaseTool();
  if (facts === "own" || mayGoClean(facts)) return "clean";
  const g = await ports.files.read(client, ref);
  if (!g.ok) return null;
  return release({ bytes: g.bytes, type, id: client }, facts);
}
