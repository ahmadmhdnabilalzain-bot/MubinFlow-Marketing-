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

/** The signed version that stands now, where the post's own has been
 * replaced since. */
async function current(s: MarketingStoreOps, client: string,
  kinds: readonly string[], key: string | undefined) {
  const l = await s.list(client, "document", (d) =>
    kinds.includes(d.envelope.artifact) && d.key === key
    && ["signed-off", "released"].includes(d.envelope.status));
  if (!l.ok) return "unread" as const;
  return l.records.map((r) => r.record.envelope)
    .sort((a, b) => b.version - a.version)[0];
}

/** Sends both parts back; `lost` where a part of the post reached no
 * maker, `unread` where its signed version could not be read. */
export async function marketingPostToMaker(s: MarketingStoreOps,
  client: string, signer: MarketingSigner, today: string,
  post: { builtFrom: readonly { artifact: string; version: number }[] },
  key: string | undefined) {
  const back = async (artifact: Part, version: number) => {
    const of = { artifact, version, ...(key ? { key } : {}) };
    const had = await marketingFindDocument(s, client, of);
    const signOff = had.ok
      ? had.found.record.envelope.signOff : undefined;
    const r = await marketingReturnDocument(s, { client, signer, today,
      ...of, proof: "returned with a comment" });
    return r.ok ? { ...of, ...(signOff ? { signOff } : {}) } : undefined;
  };
  const returned = [];
  let lost = false;
  let unread = false;
  for (const kinds of PARTS) {
    const ref = post.builtFrom.find((b) =>
      (kinds as readonly string[]).includes(b.artifact));
    if (!ref) continue;
    let went = await back(ref.artifact as Part, ref.version);
    if (!went) {
      const now = await current(s, client, kinds, key);
      if (now === "unread") {
        unread = true;
        continue;
      }
      if (now) went = await back(now.artifact as Part, now.version);
    }
    if (went) returned.push(went);
    else lost = true;
  }
  return { returned, lost, unread };
}

export type MarketingGoneBack =
  Awaited<ReturnType<typeof marketingPostToMaker>>["returned"];
