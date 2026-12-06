// Inside the client's transaction: keep the analysis, ask the engine
// with exactly the stored facts, write one check record for each
// check made, and answer. Create-only records are written once: a
// second write of the same check finds it there and is content.
import type { MarketingAnalysis } from "@payroll/contract";
import {
  marketingArabicReady, type MarketingArabicProblem,
} from "@payroll/engine/marketing";
import { marketingOk, marketingRefuse, type MarketingStoreOps } from "../ports";
import type { MarketingArabicFacts } from "./arabic-facts";
import {
  marketingArabicDrafts, marketingArabicRecord,
} from "./arabic-evidence";
import {
  marketingArabicEngineInput, marketingArabicTranscript,
  marketingArabicViewer, type MarketingArabicSettings,
} from "./arabic-input";

/** What one check says. */
export type MarketingArabicAnswer = {
  ready: boolean; carriesArabic: boolean;
  problems: MarketingArabicProblem[]; recorded: number;
  fileHash?: string;
};

async function keep(tx: MarketingStoreOps, client: string,
  a: MarketingAnalysis) {
  const got = await tx.get(client, "analysis", a.id);
  return got.ok ? tx.replace(client, "analysis", a, got.version)
    : tx.create(client, "analysis", a);
}

async function write(tx: MarketingStoreOps, client: string,
  records: unknown[]) {
  let made = 0;
  for (const r of records) {
    const w = await tx.create(client, "arabic-check", r);
    if (w.ok) made++;
    else if (w.code !== "exists") return -1;
  }
  return made;
}

/** The whole decision for a piece, inside a transaction. */
export async function marketingArabicSee(
  tx: MarketingStoreOps, client: string, piece: string,
  f: MarketingArabicFacts, s: MarketingArabicSettings | undefined,
  analysis: MarketingAnalysis | undefined, changed: boolean, at: string,
  own: MarketingArabicProblem[],
) {
  if (analysis && changed) {
    const k = await keep(tx, client, analysis);
    if (!k.ok) return marketingRefuse("store-failed", k.message);
  }
  if (!f.texts) {
    return marketingOk<MarketingArabicAnswer>({ ready: false,
      carriesArabic: false, recorded: 0, problems: [{ what: "texts-missing",
        who: "operator", message: "The piece has no stored texts." }] });
  }
  const r = marketingArabicReady(
    marketingArabicEngineInput(f, s, analysis));
  if (!r.ok) {
    return marketingOk<MarketingArabicAnswer>({ ready: false,
      carriesArabic: true, recorded: 0, problems: [{ what: "engine-refused",
        who: "operator", message: r.message }] });
  }
  if (r.ready && !r.carriesArabic) {
    return marketingOk<MarketingArabicAnswer>({ ready: true, recorded: 0,
      carriesArabic: false, problems: [] });
  }
  const found = r.ready ? [] : r.problems;
  const drafts = marketingArabicDrafts(f, found, {
    transcript: marketingArabicTranscript(analysis) !== undefined && !!f.file,
    viewer: !!marketingArabicViewer(analysis, f.master) && !!f.file });
  const made = await write(tx, client, drafts.map((d) =>
    marketingArabicRecord(client, piece, f, d, at)));
  if (made < 0) return marketingRefuse("store-failed", "a record failed");
  const ps = [...found, ...own];
  return marketingOk<MarketingArabicAnswer>({ ready: ps.length === 0,
    carriesArabic: true, problems: ps, recorded: made,
    ...(f.file ? { fileHash: f.file.hash } : {}) });
}
