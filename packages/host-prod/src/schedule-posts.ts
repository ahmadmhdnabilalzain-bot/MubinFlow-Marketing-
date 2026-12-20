// The store's `post` record of a send that succeeded (LEDGER 4uo): the
// figures readers (1 hour, 24 hours, 72 hours, 7 days) look for a post
// in state public with the platform's own id and the time it goes out,
// and the scheduling order alone knew of it. Written once for a post:
// a send tried again finds the record and leaves it.
import { createHash } from "node:crypto";
import type { SchedulePorts } from "@payroll/marketing-worker-service";
import type { ProdHost } from "./build";

type SentPost = Parameters<NonNullable<SchedulePorts["posted"]>>[0];

const idOf = (p: SentPost) => {
  const h = createHash("sha256").update([p.client, p.order, p.piece,
    p.platform, p.accountId].join("\u0000")).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-`
    + `8${h.slice(17, 20)}-${h.slice(20, 32)}`;
};

/** A file name the store accepts as a reference, or none. */
const fileRef = (n: string) => /^(?!\/)(?!.*\.\.)[a-z0-9_./-]+$/.test(n)
  ? [n] : [];

/** The `post` record of a send, made over the host's store. */
export function postedOf(h: ProdHost): (p: SentPost) => Promise<void> {
  return async (p) => {
    const media = p.files.flatMap(fileRef);
    const at = new Date(p.publishAt).toISOString();
    const r = await h.ports.store.create(p.client, "post", {
      id: idOf(p), client: p.client, platform: p.platform,
      kind: media.length > 0 ? "image" : "text",
      builtFrom: [{ artifact: "content-calendar", version: 1 }], media,
      ...(media.length === 0 ? { words: p.caption.slice(0, 5000) } : {}),
      dueAt: at, state: "public", platformPostId: p.postId.slice(0, 200),
      publishedAt: at, platformFields: {} } as never);
    if (!r.ok && r.code !== "exists") {
      throw new Error(`the post record was not kept: ${r.message}`);
    }
  };
}
