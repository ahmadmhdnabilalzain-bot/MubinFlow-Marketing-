// A review decision on a design or a video deliverable names, by the
// hash of the final file, the viewer's report on it, and does not type
// the viewer's words. The check runs inside the submit's transaction:
// the hash is that of the latest final of the piece, the analysis
// stored for that file holds a viewer report, `none` is refused when a
// final exists, and the platform expert read is by the right person.
import type { MarketingArtifactSubmitInput } from "@payroll/contract";
import { marketingRefuse, type MarketingStoreOps } from "../ports";
import { marketingFinalsOf } from "./toolhost-render-ledger";
import { marketingHashOfFile } from "./toolhost-render-final";
import type { MarketingToolEnv } from "./toolhost-types";

const REVIEWED = ["design-deliverable", "video-deliverable"];
const no = (m: string) => marketingRefuse("not-rendered", m);
const bad = (m: string) => marketingRefuse("bad-input", m);
type Refusal = ReturnType<typeof no> | ReturnType<typeof bad>;
type Body = {
  attentionReview?: {
    viewer?: { report?: string; none?: string };
    platformExpertRead?: { by?: string; ownRead?: boolean };
  };
};

async function viewerOf(env: MarketingToolEnv, tx: MarketingStoreOps,
  piece: string, named: string | undefined):
  Promise<Refusal | null> {
  const f = await marketingFinalsOf(env, piece, tx);
  if (!f.ok) return no(f.message);
  if (f.flying) {
    return no("a newer final of this piece is still being rendered: "
      + "wait for it, then name its report");
  }
  const file = f.jobs[0]?.result;
  if (!file) {
    return named === undefined ? null : no("the piece has no final render: "
      + "the viewer is `none` with the reason, not a report");
  }
  if (named === undefined) {
    return no("a final of this piece exists: the viewer is "
      + "`{report: <hash of the latest final>}`, not `none`");
  }
  const hash = await marketingHashOfFile(env, file);
  if (hash !== named) {
    return no("the report named is not that of the latest final of this "
      + "piece: name the hash of the final the last render returned");
  }
  const l = await tx.list(env.run.client, "analysis",
    (a) => a.file === file);
  const a = l.ok ? l.records[0]?.record : undefined;
  if (a?.parts.viewerReport.status !== "present") {
    return no("the analysis of the latest final holds no viewer report: "
      + "render the final again so that the viewer is asked");
  }
  return null;
}

async function madeBySocial(env: MarketingToolEnv, tx: MarketingStoreOps,
  i: MarketingArtifactSubmitInput): Promise<boolean> {
  const l = await tx.list(env.run.client, "document", (d) =>
    d.envelope.author === "social-media-manager"
    && i.document.envelope.builtFrom.some((b) =>
      b.artifact === d.envelope.artifact && b.version === d.envelope.version));
  return l.ok && l.records.length > 0;
}

async function platformOf(env: MarketingToolEnv, tx: MarketingStoreOps,
  i: MarketingArtifactSubmitInput, body: Body): Promise<Refusal | null> {
  const read = body.attentionReview?.platformExpertRead;
  const own = await madeBySocial(env, tx, i);
  if (own && !(read?.by === "creative-director" && read.ownRead === true)) {
    return bad("the social media manager made this document: the "
      + "platform expert read is the creative director's, marked own read");
  }
  return !own && read?.by !== "social-media-manager"
    ? bad("the platform expert read is the social media manager's, "
      + "unless the social media manager made the document") : null;
}

/** Refuses a review decision whose viewer or platform read does not
 * stand, for a design or a video deliverable. Other reviews pass. */
export async function marketingReviewCheck(env: MarketingToolEnv,
  tx: MarketingStoreOps, i: MarketingArtifactSubmitInput):
  Promise<Refusal | null> {
  const e = i.document.envelope;
  if (e.artifact !== "review-decision") return null;
  const body = i.document.body as Body;
  const piece = env.run.step.key ?? env.run.task.key;
  const seen = e.builtFrom.some((b) => REVIEWED.includes(b.artifact));
  const v = body.attentionReview?.viewer;
  const bySide = !seen || piece === undefined ? null
    : await viewerOf(env, tx, piece, v?.report);
  return bySide ?? await platformOf(env, tx, i, body);
}
