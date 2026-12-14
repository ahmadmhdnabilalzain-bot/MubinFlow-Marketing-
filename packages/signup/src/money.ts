// Money as whole fils (100 fils to the dirham): no floating point in
// any sum. VAT is a rate in basis points (500 = 5%), rounded half up.
export type Fils = number;

const MONEY = /^(0|[1-9]\d{0,9})\.(\d{2})$/;

/** Fils of "123.45", or null when the text is not an amount. */
export function toFils(money: string): Fils | null {
  return MONEY.test(money) ? Number(money.replace(".", "")) : null;
}

/** "123.45" of whole fils. */
export function fromFils(f: Fils): string {
  const whole = Math.floor(f / 100);
  return `${whole}.${String(f % 100).padStart(2, "0")}`;
}

/** The agency's own VAT rate in basis points. The agency charges no
 * VAT (LEDGER 4io): 0. If it registers, set 500 here and nowhere
 * else; every order, invoice and page follows. */
export const AGENCY_VAT_BP = 0;

/** The tax on a net sum at a rate in basis points. */
export function taxOn(net: Fils, rateBp: number): Fils {
  return Math.floor((net * rateBp + 5_000) / 10_000);
}

/** "AED 1,234.50". */
export function showAed(f: Fils): string {
  const [w, p] = fromFils(f).split(".") as [string, string];
  return `AED ${w.replace(/\B(?=(\d{3})+$)/g, ",")}.${p}`;
}
