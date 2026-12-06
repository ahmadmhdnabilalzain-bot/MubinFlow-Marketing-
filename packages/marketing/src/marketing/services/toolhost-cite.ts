// A deliverable cites only what the host rendered: the file it names
// must be the latest final of its piece, by hash, and the analysis and
// the viewer's report of that file must exist.
import type { MarketingArtifactSubmitInput } from "@payroll/contract";
import {
  marketingFinalsOf,
} from "./toolhost-render-ledger";
import { marketingHashOfFile } from "./toolhost-render-final";
import {
  marketingToolNo, type MarketingToolAnswer, type MarketingToolEnv,
} from "./toolhost-types";

type Row = { fileHash?: unknown; mediaType?: unknown };

const asRows = (v: unknown): Row[] => Array.isArray(v)
  ? v.filter((x): x is Row => typeof x === "object" && x !== null) : [];

/** The file rows a deliverable body cites, and whether each must carry
 * a hash: every row of a video; a design's rows that name a hash or
 * are videos. */
function cited(artifact: string, body: Record<string, unknown>) {
  if (artifact === "video-deliverable") {
    return { rows: asRows(body.files), need: () => true };
  }
  const a = body.assets as { files?: unknown } | undefined;
  return { rows: asRows(a?.files), need: (r: Row) =>
    r.fileHash !== undefined || r.mediaType === "video" };
}

const no = (m: string) => marketingToolNo("not-rendered", m);

async function latest(env: MarketingToolEnv, piece: string) {
  const f = await marketingFinalsOf(env, piece);
  if (!f.ok) return no(f.message);
  const top = f.jobs[0];
  if (!top?.result) {
    return no("no final render of this piece exists: render the final "
      + "with media_render, then cite its hash");
  }
  const hash = await marketingHashOfFile(env, top.result);
  return hash ? { file: top.result, hash }
    : no("the latest final cannot be read");
}

async function reported(env: MarketingToolEnv, file: string) {
  const l = await env.ports.store.list(env.run.client, "analysis",
    (a) => a.file === file);
  if (!l.ok) return no(l.message);
  const a = l.records.map((r) => r.record)[0];
  if (!a) return no("the final has no analysis: render it again");
  return a.parts.viewerReport.status === "present" ? null
    : no("the final has no viewer report: hold the piece for a person "
      + "and say so; do not cite it as checked");
}

/** Refuses a deliverable that cites a file the host did not render. */
export async function marketingCiteCheck(env: MarketingToolEnv,
  i: MarketingArtifactSubmitInput): Promise<MarketingToolAnswer | null> {
  const artifact = i.document.envelope.artifact;
  if (artifact !== "video-deliverable"
    && artifact !== "design-deliverable") return null;
  const piece = env.run.step.key ?? env.run.task.key;
  const { rows, need } = cited(artifact, i.document.body);
  const hashed = rows.filter(need);
  if (hashed.length === 0 && artifact === "design-deliverable") return null;
  if (hashed.length === 0 || piece === undefined) {
    return no("a video deliverable cites its file by the hash of the "
      + "final the host rendered");
  }
  const top = await latest(env, piece);
  if (!("hash" in top)) return top;
  if (rows.some((r) => need(r) && r.fileHash !== top.hash)) {
    return no("a file cited is not the latest final of this piece, by "
      + "its hash; cite the hash the last final render returned");
  }
  return reported(env, top.file);
}
