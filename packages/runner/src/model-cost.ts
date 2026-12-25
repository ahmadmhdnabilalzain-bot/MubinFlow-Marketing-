// A call is expected to cost by its model's price: the measured figures
// are Sonnet's, and an Opus call is held to them times `opusFactor`, the
// price ratio (org/council-claude-limits.json). An expectation only: no
// money limit stops a Claude call (LEDGER 4ui).
import ceilings from "../../../org/council-claude-limits.json" with
  { type: "json" };

export const priced = (model: string, sonnetFigure: number): number =>
  sonnetFigure * (/opus/i.test(model) ? ceilings.opusFactor : 1);
