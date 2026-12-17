import { useId, useState } from "react";
import { useMarketing } from "../context";
import type { MarketingLink } from "../types";

export type MarketingFooterColumn = { heading: string;
  links: MarketingLink[] };
export type MarketingFooterColumnsProps = { brand: MarketingLink;
  blurb: string; columns: MarketingFooterColumn[]; legal: string;
  legalLinks?: MarketingLink[] };

function Column({ c }: { c: MarketingFooterColumn }) {
  const id = useId();
  return (
    <nav aria-labelledby={id}>
      <h2 id={id} className="mf-foot-h">{c.heading}</h2>
      <ul>{c.links.map((l) => (
        <li key={l.href}><a href={l.href}>{l.label}</a></li>))}</ul>
    </nav>
  );
}

/** Brand note, link columns and the legal line. */
export function MarketingFooterColumns(p: MarketingFooterColumnsProps) {
  return (
    <footer className="mf-footer">
      <div className="mf-footer-top">
        <div>
          <a className="mf-brand" href={p.brand.href}>{p.brand.label}</a>
          <p className="mf-muted">{p.blurb}</p>
        </div>
        <div className="mf-footer-cols">
          {p.columns.map((c) => <Column key={c.heading} c={c} />)}
        </div>
      </div>
      <div className="mf-footer-legal">
        <p>{p.legal}</p>
        {p.legalLinks?.length ? <ul>{p.legalLinks.map((l) => (
          <li key={l.href}><a href={l.href}>{l.label}</a></li>))}</ul>
          : null}
      </div>
    </footer>
  );
}

/** One row: brand, a few links and the legal line. */
export function MarketingFooterMinimal(p: { brand: MarketingLink;
  links: MarketingLink[]; legal: string }) {
  const { t } = useMarketing();
  return (
    <footer className="mf-footer mf-footer-min">
      <a className="mf-brand" href={p.brand.href}>{p.brand.label}</a>
      <nav aria-label={t.pages}><ul>{p.links.map((l) => (
        <li key={l.href}><a href={l.href}>{l.label}</a></li>))}</ul></nav>
      <p className="mf-muted">{p.legal}</p>
    </footer>
  );
}

export type MarketingCookieProps = { label: string; text: string;
  policy: MarketingLink; onChoice?: (accepted: boolean) => void };

/** A notice with two equal choices. It is a region, not a trap:
 *  focus stays where it was and the page stays usable. */
export function MarketingCookieNotice(p: MarketingCookieProps) {
  const { t } = useMarketing();
  const [gone, setGone] = useState(false);
  if (gone) return null;
  const pick = (v: boolean) => { p.onChoice?.(v); setGone(true); };
  return (
    <section className="mf-cookie" aria-label={p.label}>
      <p>{p.text} <a href={p.policy.href}>{p.policy.label}</a></p>
      <div className="mf-actions">
        <button type="button" className="mf-btn" onClick={() => pick(false)}>
          {t.decline}</button>
        <button type="button" className="mf-btn" onClick={() => pick(true)}>
          {t.accept}</button>
      </div>
    </section>
  );
}
