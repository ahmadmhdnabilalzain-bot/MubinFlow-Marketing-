// The Arabic part of the gate: the reader panel, then for a rendered
// piece the machine Arabic check. A refused piece gets one more
// rewrite where a writer is given; else it is left out.
import { runCheck } from "@payroll/marketing-arabic-check";
import { readPanel, type PanelResult, type Piece }
  from "@payroll/marketing-reader-panel";
import {
  marketingTalkDue, marketingTalkMemory, type MarketingTalkShelf,
} from "@payroll/engine/marketing";
import type { GatePiece, GatePorts, GateRecord } from "./gate-types";

const ARABIC = /[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿]/;

/** Whether any text of the piece is Arabic. */
export const gateHasArabic = (p: GatePiece): boolean =>
  p.lines.some((l) => ARABIC.test(l)) || p.brief?.lang === "ar";

const toPiece = (p: GatePiece, lines: string[]): Piece => ({
  lines, audience: p.audience, channel: p.channel, intent: p.intent,
  ...(p.brandSheet !== undefined ? { brandSheet: p.brandSheet } : {}),
});

export type ArabicOut = {
  records: GateRecord[]; lines: string[];
  verdict: "passed" | "held" | "left-out"; why?: string;
};

function panelRecord(r: PanelResult, at: string): GateRecord {
  const span = r.risks.map((x) => `${x.risk} wording "${x.span}"`)
    .join("; ");
  return { check: "reader-panel", at, verdict: r.status === "passed"
    ? "passed" : r.status, summary: r.status === "passed"
    ? `all three readers passed after ${r.rounds} rewrite(s)`
    : `${r.status} after ${r.rounds} rewrite(s): ${span
      || `${r.findings.length} finding(s)`}` };
}

async function panel(p: GatePiece, g: GatePorts, lines: string[],
  rewrite: GatePorts["rewrite"], talks: MarketingTalkShelf,
  rewritten?: string): Promise<PanelResult> {
  return readPanel(toPiece(p, lines), { client: p.client,
    session: g.session!,
    model: g.model ?? "unset", talks, matter: p.id,
    ...(rewritten ? { rewritten } : {}),
    ...(g.ruler ? { ruler: g.ruler } : {}),
    ...(rewrite ? { rewrite } : {}),
    ...(g.skillsRoot ? { skillsRoot: g.skillsRoot } : {}),
    ...(g.now ? { now: g.now } : {}) });
}

async function render(p: GatePiece, g: GatePorts, at: string):
  Promise<GateRecord> {
  const check = g.checkRender ?? (async (i) => (await runCheck(i)).result);
  const r = await check(p.render ?? { text: p.lines.join("\n") });
  return { check: "arabic-check", at, verdict: r.verdict,
    summary: r.reasons.join("; ") || "read back and shaped right" };
}

/** What a ruling says the writer must now do with the piece. */
const owed = (r: PanelResult): string[] => r.talks.filter(marketingTalkDue)
  .map((t) => (t.turns ?? []).filter((x) => x.kind === "ruling").at(-1)!.text);

/** Runs the Arabic checks for one piece. The model session is there. */
export async function gateArabic(p: GatePiece, g: GatePorts):
  Promise<ArabicOut> {
  const at = (g.now ?? (() => new Date()))().toISOString();
  const records: GateRecord[] = [];
  const talks = g.talks ?? marketingTalkMemory();
  let r = await panel(p, g, p.lines, g.rewrite, talks);
  records.push(panelRecord(r, at));
  const unread = (): ArabicOut => ({ records, lines: r.lines,
    verdict: "held", why: `held: a check could not be run: ${r.unread}` });
  if (r.unread) return unread();
  if (r.status !== "passed" && g.rewrite) {
    const got = await g.rewrite(toPiece(p, r.lines),
      { findings: r.findings, notes: owed(r) });
    // a rewrite the writer says nothing about is not taken
    if (got.words.trim()) {
      r = await panel(p, g, got.lines, undefined, talks, got.words);
      records.push(panelRecord(r, at));
      if (r.unread) return unread();
    }
  }
  if (r.status !== "passed") {
    return { records, lines: r.lines, verdict: "left-out",
      why: r.status === "refused-risky"
        ? "it carried wording the readers do not publish"
        : "the automated readers did not pass it" };
  }
  if (p.kind !== "text") {
    const m = await render(p, g, at);
    records.push(m);
    if (m.verdict === "failed") return { records, lines: r.lines,
      verdict: "left-out", why: "the machine read-back failed" };
    if (m.verdict === "unsure") return { records, lines: r.lines,
      verdict: "held", why: "held: the machine read-back is unsure" };
  }
  return { records, lines: r.lines, verdict: "passed" };
}
