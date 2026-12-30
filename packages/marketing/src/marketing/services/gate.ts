// The gate before release: the automated checks guard what the client
// is asked to approve. Chosen by kind: Arabic goes to the reader
// panel (and the machine render check for a rendered piece); a logo to
// the stranger test. With no model session the piece waits.
import { gateArabic, gateHasArabic } from "./gate-arabic";
import { gateLogo } from "./gate-logo";
import type { GatePiece, GatePorts, GateResult } from "./gate-types";

export const GATE_NO_MODEL = "held: no model";

const note = (what: string, why: string) =>
  `Left out: ${what}. ${why}. Checked by automated readers, not by a `
  + "person. Tell us what you want said and it will be made again.";

/** Runs the checks this piece's kind calls for, in the piece's job. */
export async function marketingGate(p: GatePiece, g: GatePorts):
  Promise<GateResult> {
  // only a piece some seat must read needs the job its seats work in
  const seats = gateHasArabic(p) || p.kind === "logo";
  return seats && g.under
    ? g.under(p, () => judged(p, g)) : judged(p, g);
}

async function judged(p: GatePiece, g: GatePorts): Promise<GateResult> {
  const arabic = gateHasArabic(p), logo = p.kind === "logo";
  const base = { piece: p.id, records: [], lines: p.lines };
  if (!arabic && !logo) return { ...base, status: "released" };
  if (!g.session) {
    return { ...base, status: "held", held: GATE_NO_MODEL };
  }
  let records: GateResult["records"] = [], lines = p.lines;
  if (arabic) {
    const a = await gateArabic(p, g);
    records = a.records; lines = a.lines;
    if (a.verdict === "left-out") return { piece: p.id, records, lines,
      status: "left-out", clientNote: note("this piece", a.why!) };
    if (a.verdict === "held") return { piece: p.id, records, lines,
      status: "held", held: a.why! };
  }
  if (logo) {
    const s = await gateLogo(p, g);
    records = [...records, s];
    if (s.verdict === "failed") return { piece: p.id, records, lines,
      status: "left-out", clientNote: note("this logo",
        `Strangers did not read it as meant (${s.summary})`) };
    if (s.verdict === "unsure") return { piece: p.id, records, lines,
      status: "held", held: `held: ${s.summary}` };
  }
  return { piece: p.id, records, lines, status: "released" };
}
