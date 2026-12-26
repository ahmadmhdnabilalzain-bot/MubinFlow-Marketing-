// A post sent back goes to the makers of its own documents, on the road
// a returned document takes. Code never decides by the client's words:
// both its parts go back, and each maker says whether theirs changes.
import type { MarketingSigner } from "@payroll/contract";
import { marketingFindDocument } from "./queue-docs";
import { marketingReturnDocument } from "./queue-document";
import type { MarketingStoreOps } from "../ports";

/** One post's own parts: the piece, and its copy. The calendar belongs
 * to every post and never goes back. */
const PARTS = [["design-deliverable", "video-deliverable"],
  ["copy-deliverable"]] as const;

type Part = typeof PARTS[number][number];

/** Sends both parts back; empty where no maker can take either up. */
export async function marketingPostToMaker(s: MarketingStoreOps,
  client: string, signer: MarketingSigner, today: string,
  post: { builtFrom: readonly { artifact: string; version: number }[] },
  key: string | undefined) {
  const out = [];
  for (const kinds of PARTS) {
    const ref = post.builtFrom.find((b) =>
      (kinds as readonly string[]).includes(b.artifact));
    if (!ref) continue;
    const of = { artifact: ref.artifact as Part, version: ref.version,
      ...(key ? { key } : {}) };
    const had = await marketingFindDocument(s, client, of);
    const signOff = had.ok
      ? had.found.record.envelope.signOff : undefined;
    const r = await marketingReturnDocument(s, { client, signer, today,
      ...of, proof: "returned with a comment" });
    if (r.ok) out.push({ ...of, ...(signOff ? { signOff } : {}) });
  }
  return out;
}

export type MarketingGoneBack =
  Awaited<ReturnType<typeof marketingPostToMaker>>;
