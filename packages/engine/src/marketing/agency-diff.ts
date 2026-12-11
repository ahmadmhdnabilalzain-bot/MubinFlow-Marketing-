// Agency diff: the common shape of a document check. A written figure
// and the figure code computed are compared; each that differs is
// named. Source read (2026-12-10): `CLAUDE.md` of this repository and
// the brief of unit CB8: the agent's written figures are not trusted.
// A figure the document marks "not known" is not compared, and is
// listed apart so a reader sees it was skipped.

/** One figure whose written value differs from the computed one. */
export type MarketingFigureDiff = {
  document: string; figure: string;
  written: number | string; computed: number | string | null;
};

export type MarketingFigureCheck = {
  /** True when no figure differs. A check that compared nothing is
   * not a pass: see `compared`. */
  same: boolean; compared: number; differs: MarketingFigureDiff[];
  skipped: string[];
};

/** A cell of a document: money text, a measure, "not known", or an
 * assumed value (never compared: it is not a figure that was kept). */
export type MarketingCell = string | { value: number }
  | { notKnown: string } | { assumed: unknown } | null | undefined;

/** The number in a cell, or undefined when the cell has none. */
export function marketingCellNumber(c: MarketingCell): number | undefined {
  if (typeof c === "string") {
    const n = Number(c);
    return Number.isFinite(n) ? n : undefined;
  }
  return c !== null && typeof c === "object" && "value" in c
    ? c.value : undefined;
}

/** Collects the comparisons of one check. */
export class MarketingFigureLog {
  readonly differs: MarketingFigureDiff[] = [];
  readonly skipped: string[] = [];
  compared = 0;
  constructor(private readonly document: string,
    private readonly tolerance = 0.05) {}

  /** Compares a written cell with a computed number (null: the code
   * has none, so any written number differs). */
  cell(figure: string, written: MarketingCell, computed: number | null) {
    const w = marketingCellNumber(written);
    if (w === undefined) { this.skipped.push(figure); return; }
    this.compared++;
    const off = computed === null || Math.abs(w - computed) > this.tolerance;
    if (off) this.differs.push({ document: this.document, figure,
      written: w, computed });
  }

  /** Compares written text (a date, a list of ids) with computed. */
  text(figure: string, written: string, computed: string | null) {
    this.compared++;
    if (written !== computed) this.differs.push({ document: this.document,
      figure, written, computed });
  }

  result(): MarketingFigureCheck {
    return { same: this.differs.length === 0 && this.compared > 0,
      compared: this.compared, differs: this.differs,
      skipped: this.skipped };
  }
}
