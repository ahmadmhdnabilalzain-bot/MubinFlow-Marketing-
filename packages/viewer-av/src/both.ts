// Two viewers, both asked. Each question takes the stricter of the
// two answers, and both reports are kept through the sink.
//
// "Stricter", question by question:
//  1. An answer that found a problem beats one that did not; if both
//     found one, the lower confidence is the one kept (the less sure
//     answer cannot be used to dismiss it).
//  2. A "not answered" holds the question over a clean answer, unless
//     its reason is the frames viewer's "cannot hear": a viewer that
//     cannot hear gives no opinion on sound and does not veto.
//  3. Among clean answers the lower confidence is kept.
//  4. "Not applicable" gives way to any answer or "not answered".
// The answer kept is one viewer's whole answer, range included.
import type { MarketingViewerReport } from "@payroll/contract";
import { CANNOT_HEAR } from "@payroll/marketing-viewer-frames";
import type { MarketingViewer } from "@payroll/marketing/marketing";
import { marketingRefuse } from "@payroll/marketing/marketing";
import type { AvSink } from "./record";

type Answer = MarketingViewerReport["answers"][number];

/** A rank: higher is stricter. */
function rank(a: Answer): number {
  if (a.result === "answered") {
    return a.problemFound ? 4 - a.confidence * 0.99 : 2 - a.confidence * 0.99;
  }
  if (a.result === "not-answered") return a.reasonData === CANNOT_HEAR
    ? 0 : 3;
  return 1;
}

/** The stricter of two answers to one question. */
export function stricter(a: Answer, b: Answer): Answer {
  const ra = rank(a); const rb = rank(b);
  if (ra === rb) return a;
  const pa = a.result === "answered" && a.problemFound;
  const pb = b.result === "answered" && b.problemFound;
  if (pa !== pb) return pa ? a : b;
  return ra > rb ? a : b;
}

/** Both reports as one: stricter answers, summed cost, both models. */
export function merge(a: MarketingViewerReport, b: MarketingViewerReport):
MarketingViewerReport {
  const by = new Map(b.answers.map((x) => [x.question, x]));
  return { file: a.file, model: `${a.model}+${b.model}`.slice(0, 80),
    answers: a.answers.map((x) => stricter(x, by.get(x.question) ?? x)),
    cost: a.cost + b.cost, reportedAt: a.reportedAt };
}

/** A viewer that asks both and keeps the stricter. One viewer's
 * refusal leaves the other's report; both refusing is refused. */
export function bothViewers(a: MarketingViewer, b: MarketingViewer,
  sink?: AvSink): MarketingViewer {
  async function both(m: "watch" | "listen", client: string, file: string) {
    const [x, y] = await Promise.all([a[m](client, file), b[m](client, file)]);
    await sink?.event({ kind: "viewer-both", at: "", client, file,
      provider: "both", model: "both", outcome: `${x.ok}/${y.ok}`,
      reports: [x, y] });
    if (x.ok && y.ok) return { ok: true as const,
      report: merge(x.report, y.report) };
    if (x.ok || y.ok) return x.ok ? x : y;
    return x.ok ? x : marketingRefuse(x.code, x.message);
  }
  return { watch: (c, f) => both("watch", c, f),
    listen: (c, f) => both("listen", c, f) };
}
