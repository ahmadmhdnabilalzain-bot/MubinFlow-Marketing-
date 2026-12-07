// A deliverable cites only what the host rendered: the file it names
// must be the latest final of its piece, by hash, and the analysis of
// that file must exist. Each question the viewer did not answer is
// carried by the deliverable as a hold for the client. The check runs
// inside the submit's own transaction.
import {
  MARKETING_VIEWER_HOLD, type MarketingArtifactSubmitInput,
} from "@payroll/contract";
import type { MarketingStoreOps } from "../ports";
import {
  marketingFinalsOf, marketingRenderSweep,
} from "./toolhost-render-ledger";
import {
  marketingHashOfFile, marketingFoundQuestions, marketingHeldQuestions,
  marketingViewerWords,
} from "./toolhost-render-final";
import { marketingViewerFloorOf } from "./viewer-floor";
import { marketingToolNo, type MarketingToolEnv } from "./toolhost-types";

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
type Refusal = ReturnType<typeof no>;

async function latest(env: MarketingToolEnv, tx: MarketingStoreOps,
  piece: string): Promise<{ file: string; hash: string } | Refusal> {
  const f = await marketingFinalsOf(env, piece, tx);
  if (!f.ok) return no(f.message);
  if (f.flying) {
    return no("a newer final of this piece is still being rendered: "
      + "wait for it, then cite its hash");
  }
  const top = f.jobs[0];
  if (!top?.result) {
    return no("no final render of this piece exists: render the final "
      + "with media_render, then cite its hash");
  }
  const hash = await marketingHashOfFile(env, top.result);
  return hash ? { file: top.result, hash }
    : no("the latest final cannot be read");
}

async function analysisOf(env: MarketingToolEnv, tx: MarketingStoreOps,
  file: string) {
  const l = await tx.list(env.run.client, "analysis",
    (a) => a.file === file);
  if (!l.ok) return no(l.message);
  const a = l.records.map((r) => r.record)[0];
  return a ?? no("the final has no analysis: render it again");
}

type Held = { heldFor?: unknown; who?: unknown; item?: unknown };

function limitsText(body: Record<string, unknown>): string {
  const [a, b] = MARKETING_VIEWER_HOLD.designField;
  const v = (body[a] as Record<string, unknown> | undefined)?.[b];
  return typeof v === "string" ? v : "";
}

/** Refuses a deliverable that does not carry the hold of each question
 * unanswered: a `stillToConfirm` row for the client in a video, the
 * same words in `summary.limits` of a design. */
function holdCarried(artifact: string, body: Record<string, unknown>,
  held: string[], found: string[], said: (q: string) => string):
  Refusal | null {
  const h = MARKETING_VIEWER_HOLD;
  const prefix = (q: string) => found.includes(q) ? h.foundPrefix
    : h.itemPrefix;
  const rows = Array.isArray(body.stillToConfirm)
    ? body.stillToConfirm as Held[] : [];
  const words = limitsText(body);
  const has = (q: string) => artifact === "video-deliverable"
    ? rows.some((r) => r.heldFor === h.heldFor && r.who === h.who
      && typeof r.item === "string" && r.item.startsWith(prefix(q) + q))
    : words.includes(prefix(q) + q);
  const missing = held.filter((q) => !has(q));
  const where = artifact === "video-deliverable"
    ? `a stillToConfirm row with heldFor "${h.heldFor}", who "${h.who}" `
      + `and an item that begins "${h.itemPrefix}<question>"`
    : `the words "${h.itemPrefix}<question>" in summary.limits`;
  const open = missing.filter((q) => !found.includes(q));
  const bad = missing.filter((q) => found.includes(q))
    .map((q) => `${q} (the viewer said: ${said(q).slice(0, 200)})`);
  const why = [open.length ? `the viewer did not answer: ${open.join(", ")}`
    : "", bad.length ? `${h.foundPrefix}${bad.join(", ")}` : ""]
    .filter(Boolean).join("; ");
  return missing.length === 0 ? null : no(`${why}. Add for each ${where}; `
    + `for a problem found, "${h.foundPrefix}<question>" instead; the `
    + "client looks and listens before release. It is never passed.");
}

/** Refuses a deliverable that cites a file the host did not render. */
export async function marketingCiteCheck(env: MarketingToolEnv,
  tx: MarketingStoreOps, i: MarketingArtifactSubmitInput):
  Promise<Refusal | null> {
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
  const top = await latest(env, tx, piece);
  if (!("hash" in top)) return top;
  if (rows.some((r) => need(r) && r.fileHash !== top.hash)) {
    return no("a file cited is not the latest final of this piece, by "
      + "its hash; cite the hash the last final render returned");
  }
  const an = await analysisOf(env, tx, top.file);
  if (!("parts" in an)) return an;
  const floor = await marketingViewerFloorOf(tx, env.run.client);
  const held = marketingHeldQuestions(an, floor);
  const found = marketingFoundQuestions(an, floor);
  return holdCarried(artifact, i.document.body, held, found,
    (q) => marketingViewerWords(an, q));
}

/** Clears render jobs that stayed queued, before the check. */
export const marketingCiteSweep = (env: MarketingToolEnv) => {
  const piece = env.run.step.key ?? env.run.task.key;
  return piece === undefined ? Promise.resolve(0)
    : marketingRenderSweep(env, piece);
};
