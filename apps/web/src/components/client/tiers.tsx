// The agency's recommendation: choose a tier, or none, with what each
// buys beside it.
import { getLocale, getTranslations } from "next-intl/server";
import { decideDocument } from "../../app/client/actions";
import { aed } from "../../lib/format";
import { isLocale } from "../../i18n/config";
import type { Tier } from "../../server/data/mine-types";
import type { PricedTier } from "../../server/data/mine-money";
import { PricedLines } from "./priced";
import { Button } from "../ui/button";

export async function Tiers({ tiers, priced, d, pitches = {} }: {
  tiers: Tier[]; priced: PricedTier[]; pitches?: Record<string, string>;
  d: { artifact: string; version: number; period?: string | undefined } }) {
  const t = await getTranslations("me.tier");
  const k = await getTranslations("me.setup.kind");
  const pf = await getTranslations("me.piece.platform");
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
      {pitches[x.tier] ? <p dir="auto" className="mt-2 text-sm">
        {pitches[x.tier]}</p> : null}
      <p className="mt-1 text-sm text-ink-2">{t("sums", {
        content: aed(locale, Number(x.monthlyContent)),
        boost: aed(locale, Number(x.monthlyBoosting)) })}</p>
      <Totals x={x} t={t} pk={(p) => t(`present.${p}`)}
        locale={locale} />
      <ul className="mt-3 list-disc ps-5 text-sm">
        {buysOf(x).map((b) => <li key={b.kind}>{t("buys", { n: b.perWeek,
          kind: k(b.kind as never) })}</li>)}
      </ul>
      {(x.plan ?? []).some((p) => p.platform) ? <PlanTable x={x}
        t={t} k={k} pf={pf} /> : null}
      {(x.leftOut ?? []).map((l) => <p key={l.kind} dir="auto"
        className="mt-1 text-xs text-ink-2">{t("left", {
          kind: k(l.kind as never), why: l.why })}</p>)}
      <TargetTable x={x} t={t} />
      {priced.find((p) => p.tier === x.tier) ? <details className="mt-3"
        open data-testid={`lines-${x.tier}`}>
        <summary className="min-h-11 cursor-pointer py-2 text-sm font-medium">
          {t("lines")}</summary>
        <PricedLines s={priced.find((p) => p.tier === x.tier)!} />
      </details> : null}
      {x.leavesOut.length > 0 ? <p className="mt-2 text-xs text-ink-2">
        {t("leaves")} <span dir="auto">{x.leavesOut.join(" · ")}</span>
      </p> : null}
      {form(x.tier, x.tier === "standard", t("choose",
        { name: t(`name.${x.tier}`) }))}
    </section>)}
    {form("none", false, t("none"))}
  </div>;
}

/** The option's total for the month, and each category's own total:
 * what a client buys, never what it cost to make. */
function Totals({ x, t, pk, locale }: { x: Tier; t: Tr;
  pk: (p: string) => string; locale: "en" | "ar" }) {
  if (x.totalMonthly === undefined) return null;
  return <div className="mt-2" data-testid={`total-${x.tier}`}>
    <p className="text-base font-semibold" dir="ltr">{t("total", {
      total: aed(locale, Number(x.totalMonthly)) })}</p>
    <ul className="mt-1 grid gap-1 text-sm text-ink-2">
      {(x.categories ?? []).map((c) => <li key={`${c.presents}${
        c.lengthSeconds ?? 0}`} dir="auto">{t(c.lengthSeconds
        ? "categorySeconds" : "category", { n: c.monthlyCount,
        kind: pk(c.presents), s: c.lengthSeconds ?? 0,
        total: aed(locale, Number(c.total)) })}</li>)}
    </ul>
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

type Tr = (key: string, v?: Record<string, string | number>) => string;

function PlanTable({ x, t, k, pf }: { x: Tier; t: Tr; k: Tr; pf: Tr }) {
  return <table className="mt-3 w-full text-start text-sm"
    data-testid={`plan-${x.tier}`}>
    <thead className="text-ink-2"><tr>
      <th scope="col" className="text-start">{t("platform")}</th>
      <th scope="col" className="text-start">{t("kind")}</th>
      <th scope="col" className="text-start">{t("perWeek")}</th></tr>
    </thead>
    <tbody>{(x.plan ?? []).map((p) => <tr key={`${p.platform}${p.kind}`}>
      <td>{pf(p.platform ?? "")}</td><td>{k(p.kind)}</td>
      <td>{p.perWeek}</td></tr>)}</tbody>
  </table>;
}

const figure = (n: number) => Math.round(n).toLocaleString("en");

/** Each option's target rows; where no baseline exists the row reads
 * what it is, never an empty table. */
function TargetTable({ x, t }: { x: Tier; t: Tr }) {
  const rows = x.targets ?? [];
  if (rows.length === 0 && (x.noBasisYet ?? []).length === 0) return null;
  return <div className="mt-3" data-testid={`targets-${x.tier}`}>
    <h4 className="text-sm font-medium">{t("targets")}</h4>
    <ul className="mt-1 grid gap-1 text-xs text-ink-2">
      {rows.map((r) => <li key={`${r.measure}${r.platform}`} dir="auto">
        {r.measure}: {"noReading" in r.baseline ? r.baseline.noReading
          : `${t("baseline")} ${figure(r.baseline.value)}`}
        {" · "}{(["d30", "d60", "d90"] as const).map((s, i) =>
          `${t("days", { d: 30 * (i + 1) })} ${figure(r.low[s])}–${
            figure(r.high[s])}`).join(" · ")}</li>)}
      {(x.noBasisYet ?? []).map((r) => <li key={r.measure} dir="auto">
        {r.measure}: {t("noBasis")}</li>)}
    </ul>
  </div>;
}
