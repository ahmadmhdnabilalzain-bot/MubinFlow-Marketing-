import { intlTag, type Locale } from "../../i18n/config";

/** A price made for reading: "AED" small, the dirhams large, and the
 * fils small and quiet, or absent when there are none. The data is
 * kept as it is; only its form changes (a float's dust is rounded to
 * the fil). */
export function moneyParts(l: Locale, amount: number):
  { whole: string; fils: string } {
  const parts = new Intl.NumberFormat(intlTag(l), {
    minimumFractionDigits: 2, maximumFractionDigits: 2 })
    .formatToParts(Math.round(amount * 100) / 100);
  const at = parts.findIndex((p) => p.type === "decimal");
  const join = (xs: typeof parts) => xs.map((p) => p.value).join("");
  const fils = join(parts.slice(at + 1));
  return { whole: join(parts.slice(0, at)),
    fils: /^[0٠]+$/.test(fils) ? "" : join(parts.slice(at)) };
}

export function Money({ l, amount, size = "md", className = "" }: {
  l: Locale; amount: number; size?: "md" | "lg" | "xl" | "xxl";
  className?: string }) {
  const { whole, fils } = moneyParts(l, amount);
  const big = { md: "text-base", lg: "text-2xl",
    xl: "text-4xl sm:text-5xl", xxl: "text-6xl sm:text-7xl" }[size];
  return <span dir="ltr" className={`figure inline-flex items-baseline `
    + `gap-1 whitespace-nowrap ${className}`}>
    <span className="text-[.62em] font-medium opacity-60">AED</span>
    <span className={`display ${big}`}>{whole}</span>
    {fils ? <span className="text-[.62em] opacity-60">{fils}</span> : null}
  </span>;
}
