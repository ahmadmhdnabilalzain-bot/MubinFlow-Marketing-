import { useId, useState, useEffect, useRef } from "react";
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

/** Focus for a notice that opens over a page without blocking it:
 *  call the result to send focus back before the notice goes. */
function useNoticeFocus() {
  const box = useRef<HTMLElement>(null);
  const last = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const at = document.activeElement as HTMLElement | null;
    const idle = !at || at === document.body;
    if (!idle) last.current = at;
    const seen = (e: Event) => {
      if (!box.current?.contains(e.target as Node))
        last.current = e.target as HTMLElement;
    };
    document.addEventListener("focusin", seen, true);
    // never taken from someone already on a control of the page
    if (idle) box.current?.focus({ preventScroll: true });
    return () => document.removeEventListener("focusin", seen, true);
  }, []);
  const back = () => {
    if (last.current?.isConnected)
      last.current.focus({ preventScroll: true });
  };
  return Object.assign(back, { box });
}

export type MarketingCookieProps = { label: string; text: string;
  policy: MarketingLink; onChoice?: (accepted: boolean) => void };

/** A notice with two equal choices. It is a region, not a trap:
 *  focus goes to it when it opens, Tab leaves it as usual, and a
 *  choice sends focus back to where the visitor last was. */
export function MarketingCookieNotice(p: MarketingCookieProps) {
  const { t } = useMarketing();
  const [gone, setGone] = useState(false);
  const back = useNoticeFocus();
  if (gone) return null;
  const pick = (v: boolean) => {
    p.onChoice?.(v); back(); setGone(true);
  };
  return (
    <section className="mf-cookie" aria-label={p.label} tabIndex={-1}
      ref={back.box}>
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
