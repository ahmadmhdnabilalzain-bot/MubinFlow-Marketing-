// The copy of a kept file that may leave (LEDGER 4kv), for the file
// route and the signed share link.
import { mayGoClean, release }
  from "../../../../tools/lib/release.mjs";
import { kit } from "./host";
import { refFacts } from "./release-facts";

/** "clean" when the original goes as it is; else the marked copy, or
 * null when this kind cannot be marked (it does not go at all). */
export async function copyOfRef(client: string, ref: string, type: string):
Promise<"clean" | { bytes: Uint8Array; type: string } | null> {
  const facts = await refFacts(client, ref);
  if (facts === "own" || mayGoClean(facts)) return "clean";
  const g = await (await kit()).ports.files.read(client, ref);
  if (!g.ok) return null;
  return release({ bytes: g.bytes, type, id: client }, facts);
}
