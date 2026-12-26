// A post sent back goes to the maker of its own document, on the road a
// returned document takes; the post is made again from the new version.
import type { MarketingSigner } from "@payroll/contract";
import { marketingReturnDocument } from "./queue-document";
import type { MarketingStoreOps } from "../ports";

/** The documents that are one post's own, the piece before its copy.
 * The calendar belongs to every post and never goes back. */
const OWN = ["design-deliverable", "video-deliverable",
  "copy-deliverable"] as const;

export type MarketingGoneBack = { artifact: typeof OWN[number];
  version: number; key?: string };

/** Sends the post's own document back; null where it has none its maker
 * can take up. */
export async function marketingPostToMaker(s: MarketingStoreOps,
  client: string, signer: MarketingSigner, today: string,
  post: { builtFrom: readonly { artifact: string; version: number }[] },
  key: string | undefined): Promise<MarketingGoneBack | null> {
  for (const artifact of OWN) {
    const ref = post.builtFrom.find((b) => b.artifact === artifact);
    if (!ref) continue;
    const of = { artifact, version: ref.version,
      ...(key ? { key } : {}) };
    const r = await marketingReturnDocument(s, { client, signer, today,
      ...of, proof: "returned with a comment" });
    if (r.ok) return of;
  }
  return null;
}
