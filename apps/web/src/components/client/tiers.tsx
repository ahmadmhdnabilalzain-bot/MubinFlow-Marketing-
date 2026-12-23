// The agency's recommendation: choose a tier, or none, with what each
// buys beside it.
import { getLocale, getTranslations } from "next-intl/server";
import { decideDocument } from "../../app/client/actions";
import { aed, DOT } from
  "../../lib/format";
import { isLocale } from "../../i18n/config";
import type { Tier } from "../../server/data/mine-types";
import type { PricedTier } from "../../server/data/mine-money";
import { paymentsOn } from "../../server/flags";
import { PricedLines } from "./priced";
import { Button } from "../ui/button";

export async function Tiers({ tiers, priced, d }: { tiers: Tier[];
  priced: PricedTier[];
  d: { artifact: string; version: number; period?: string | undefined } }) {
  const t = await getTranslations("me.tier");
  const k = await getTranslations("me.setup.kind");
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  const form = (tier: string, solid: boolean, label: string) =>
    <form action={decideDocument} className="mt-4">
      <input type="hidden" name="artifact" value={d.artifact} />
      <input type="hidden" name="version" value={d.version} />
      <input type="hidden" name="move" value="client-approve" />
      <input type="hidden" name="period" value={d.period ?? ""} />
      <input type="hidden" name="tier" value={tier} />
      <Button type="submit" className="w-full"
        variant={solid ? "solid" : "outline"}>{label}</Button>
    </form>;
  return <div className="grid gap-3">
    {tiers.map((x) => <section key={x.tier} className={
      "rounded-2xl border border-line bg-card p-4"
    }>
      <h3 className="text-base font-semibold">{t(`name.${x.tier}`)}</h3>
      {paymentsOn() ? <p className="mt-1 text-sm text-ink-2">{t("sums", {
        content: aed(locale, Number(x.contentForPeriod)),
        boost: aed(locale, Number(x.boostingForPeriod)) })}</p> : null}
      <ul className="mt-3 list-disc ps-5 text-sm">
        {buysOf(x).map((b) => <li key={b.kind}>{t("buys", { n: b.perWeek,
          kind: k(b.kind as never) })}</li>)}
      </ul>
      {paymentsOn() && priced.find((p) => p.tier === x.tier) ? <details
        className="mt-3"
        open data-testid={`lines-${x.tier}`}>
        <summary className="min-h-11 cursor-pointer py-2 text-sm font-medium">
          {t("lines")}</summary>
        <PricedLines s={priced.find((p) => p.tier === x.tier)!} />
      </details> : null}
      {x.leavesOut.length > 0 ? <p className="mt-2 text-xs text-ink-2">
        {t("leaves")} <span dir="auto">{x.leavesOut.join(DOT)}</span>
      </p> : null}
      {form(x.tier, x.tier === "standard", t("choose",
        { name: t(`name.${x.tier}`) }))}
    </section>)}
    {form("none", false, t("none"))}
  </div>;
}

/** The pieces a week by kind: a tier's plan summed over its platforms. */
function buysOf(x: Tier): { kind: string; perWeek: number }[] {
  if (x.buys) return x.buys;
  const by = new Map<string, number>();
  for (const p of x.plan ?? []) {
    by.set(p.kind, (by.get(p.kind) ?? 0) + p.perWeek);
  }
  return [...by].map(([kind, perWeek]) => ({ kind, perWeek }));
}
