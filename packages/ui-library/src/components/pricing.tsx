import { useId, useState } from "react";
import { MarketingIcon } from "../icons";
import { useMarketing } from "../context";
import { marketingMoney } from "../format";
import { MarketingButton, MarketingHeading, MarketingSection }
  from "../primitives";
import type { MarketingAction } from "../types";

export type MarketingPlan = { id: string; name: string; blurb: string;
  monthly: number; yearly: number; features: string[];
  cta: MarketingAction; featured?: boolean };

export type MarketingPricingTiersProps = { title: string; lede?: string;
  plans: MarketingPlan[]; currency?: string; yearlyFirst?: boolean };

/** Plans side by side with a monthly or yearly switch. */
export function MarketingPricingTiers(p: MarketingPricingTiersProps) {
  const { t, lang } = useMarketing();
  const [yearly, setYearly] = useState(p.yearlyFirst ?? false);
  const uid = useId();
  return (
    <MarketingSection id={uid} title={p.title}
      {...(p.lede ? { lede: p.lede } : {})}>
      <div className="mf-switch" role="group" aria-label={t.monthly + " / "
        + t.yearly}>
        {[false, true].map((y) => (
          <button key={String(y)} type="button" aria-pressed={yearly === y}
            onClick={() => setYearly(y)}>{y ? t.yearly : t.monthly}</button>
        ))}
      </div>
      <p role="status" className="mf-sr">{yearly ? t.yearly : t.monthly}</p>
      <div className="mf-grid mf-plans">
        {p.plans.map((pl) => (
          <article key={pl.id} className={`mf-card mf-plan${pl.featured
            ? " mf-plan-featured" : ""}`} aria-labelledby={`${uid}-${pl.id}`}>
            {pl.featured ? <p className="mf-badge">{t.mostChosen}</p> : null}
            <MarketingHeading level={3} id={`${uid}-${pl.id}`}>
              {pl.name}</MarketingHeading>
            <p className="mf-muted">{pl.blurb}</p>
            <p className="mf-price"><strong>{marketingMoney(
              yearly ? pl.yearly : pl.monthly, lang, p.currency)}</strong>
              <span className="mf-muted"> {yearly ? t.perYear : t.perMonth}
              </span></p>
            <ul className="mf-ticks">
              {pl.features.map((f) => (
                <li key={f}><MarketingIcon name="check" />{f}</li>
              ))}
            </ul>
            <MarketingButton {...pl.cta} variant={pl.featured
              ? "primary" : "secondary"} />
          </article>
        ))}
      </div>
    </MarketingSection>
  );
}

export type MarketingPricingTableProps = { title: string; caption: string;
  columns: string[];
  rows: { feature: string; values: (boolean | string)[] }[] };

/** A comparison table: plans across, features down. */
export function MarketingPricingTable(p: MarketingPricingTableProps) {
  const { t } = useMarketing();
  const cell = (v: boolean | string) => typeof v === "string" ? v : (
    <><MarketingIcon name={v ? "check" : "minus"} />
      <span className="mf-sr">{v ? t.included : t.notIncluded}</span></>);
  return (
    <MarketingSection title={p.title}>
      <div className="mf-scroll" role="region" aria-label={p.caption}
        tabIndex={0}>
        <table className="mf-table">
          <caption className="mf-sr">{p.caption}</caption>
          <thead><tr><th scope="col"><span className="mf-sr">{p.title}
            </span></th>{p.columns.map((c) => (
            <th key={c} scope="col">{c}</th>))}</tr></thead>
          <tbody>
            {p.rows.map((r) => (
              <tr key={r.feature}><th scope="row">{r.feature}</th>
                {r.values.map((v, i) => <td key={i}>{cell(v)}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
    </MarketingSection>
  );
}

export type MarketingAddon = { id: string; label: string; price: number };
export type MarketingPackageBuilderProps = { title: string; base: number;
  baseLabel: string; addons: MarketingAddon[]; currency?: string;
  cta: MarketingAction };

/** Tick the extras; the total updates for screen readers too. */
export function MarketingPackageBuilder(p: MarketingPackageBuilderProps) {
  const { t, lang } = useMarketing();
  const [on, setOn] = useState<Set<string>>(new Set());
  const total = p.base + p.addons.filter((a) => on.has(a.id))
    .reduce((s, a) => s + a.price, 0);
  const flip = (id: string) => setOn((o) => {
    const n = new Set(o); if (n.has(id)) n.delete(id); else n.add(id);
    return n;
  });
  return (
    <MarketingSection title={p.title} className="mf-builder">
      <fieldset className="mf-card">
        <legend>{p.baseLabel}: {marketingMoney(p.base, lang, p.currency)}
        </legend>
        {p.addons.map((a) => (
          <label key={a.id} className="mf-check">
            <input type="checkbox" checked={on.has(a.id)}
              onChange={() => flip(a.id)} />
            <span>{a.label}</span>
            <span className="mf-muted">+{marketingMoney(a.price, lang,
              p.currency)}</span>
          </label>
        ))}
        <p className="mf-total">{t.total}: <output aria-live="polite">
          {marketingMoney(total, lang, p.currency)}</output></p>
        <MarketingButton {...p.cta} />
      </fieldset>
    </MarketingSection>
  );
}
