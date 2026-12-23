// The Arabic check records one answer makes: one per check made,
// each with its evidence as data. The id is made from what was
// checked, so the same check from two instances is recorded once.
import {
  MarketingArabicCheck, type MarketingArabicCheck as Check,
} from "@payroll/contract";
import type { MarketingArabicProblem } from "@payroll/engine/marketing";
import type { MarketingArabicFacts } from "./arabic-facts";
import { marketingKeyedId } from "./common";
import { marketingToldCut } from "./told-cut";

type Result = Check["result"];
type Draft = Pick<Check, "subject" | "check" | "checker" | "result"
  | "evidenceData">;

const UNSURE = new Set(["review-unsure", "transcript-unsure",
  "viewer-unsure", "lettering-unconfirmed"]);

function verdict(ps: MarketingArabicProblem[], prefix: string): Result {
  const mine = ps.filter((p) => p.what.startsWith(prefix));
  if (mine.length === 0) return "passed";
  return mine.every((p) => UNSURE.has(p.what)) ? "unsure" : "failed";
}

function evidence(ps: MarketingArabicProblem[], prefix: string,
  ok: string): string {
  const mine = ps.filter((p) => p.what.startsWith(prefix));
  if (mine.length === 0) return ok;
  const text = mine.map((p) => {
    const d = (p.differences ?? []).map((x) => `${x.kind}@`
      + `${x.scriptIndex ?? "-"}/${x.transcriptIndex ?? "-"}:`
      + `${x.scriptWord ?? ""}|${x.transcriptWord ?? ""}`).join("; ");
    return d ? `${p.what} (${d})` : p.what;
  }).join(" ");
  return marketingToldCut(text, 2000);
}

/** The checks made, from the facts and the engine's problems. */
export function marketingArabicDrafts(f: MarketingArabicFacts,
  ps: MarketingArabicProblem[], speech: {
    transcript: boolean; viewer: boolean }): Draft[] {
  const out: Draft[] = [{ subject: "words", check: "brand-sheet",
    checker: "arabic-check", result: verdict(ps, "brand-sheet"),
    evidenceData: evidence(ps, "brand-sheet", "A released sheet holds.") }];
  if (f.review) {
    out.push({ subject: "words", check: "grammar-and-agreement",
      checker: f.review.reviewer, result: verdict(ps, "review-"),
      evidenceData: evidence(ps, "review-",
        `The review ${f.review.id} counts.`) });
  }
  if (speech.transcript) {
    out.push({ subject: "speech", check: "speech-transcript",
      checker: "arabic-check", result: verdict(ps, "transcript-"),
      evidenceData: evidence(ps, "transcript-",
        "The transcript is the script, or the client confirmed the file.") });
  }
  if (speech.viewer) {
    out.push({ subject: "speech", check: "viewer-listening",
      checker: "viewer", result: verdict(ps, "viewer-"),
      evidenceData: evidence(ps, "viewer-", "The viewer found no problem.") });
  }
  if (f.lettering) {
    out.push({ subject: "words", check: "lettering", checker: "renderer",
      result: verdict(ps, "lettering-"), evidenceData: evidence(ps,
        "lettering-", "The renderer set the lettering.") });
  }
  if (f.confirmation) {
    out.push({ subject: "words", check: "client-confirmation",
      checker: f.confirmation.by.role, result: "passed",
      evidenceData: `The client confirmed the file ${f.confirmation.fileHash}.`
    });
  }
  return out;
}

/** A check record, with an id made from what was checked. */
export function marketingArabicRecord(client: string, piece: string,
  f: MarketingArabicFacts, d: Draft, at: string): Check {
  const id = marketingKeyedId("arabic-check", client, piece,
    String(f.texts?.version ?? 0), f.file?.hash ?? "", f.review?.id ?? "",
    d.check, d.result, d.evidenceData);
  return MarketingArabicCheck.parse({ id, client, piece, ...d,
    checkedAt: at });
}
