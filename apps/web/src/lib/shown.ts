// A proposal is shown to a client only with a total for each option
// (`LEDGER.md` 4bo): an option with no total, or whose prices are still
// to follow, keeps the whole proposal back.
type Priced = { totalMonthly?: string | undefined;
  pricesToFollow?: true | undefined };

/** True when every option states its total and none is to follow. */
export function tiersShown(tiers: readonly Priced[] | undefined): boolean {
  return Array.isArray(tiers) && tiers.length > 0 && tiers.every((t) =>
    typeof t.totalMonthly === "string" && t.pricesToFollow !== true);
}
