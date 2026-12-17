import { useId } from "react";
import { MarketingArt } from "../art";
import { MarketingIcon } from "../icons";
import { useMarketing } from "../context";
import { marketingMoney } from "../format";
import { MarketingSection } from "../primitives";
import type { IconName } from "../types";

type Sec = { title: string; lede?: string };
const head = (p: Sec) => ({ title: p.title,
  ...(p.lede ? { lede: p.lede } : {}) });

/** The card heading is the link; the whole card answers the click. */
function CardLink(p: { href: string; children: string; level?: 2 | 3 }) {
  const H = `h${p.level ?? 3}` as "h3";
  return <H className="mf-h mf-card-h"><a href={p.href}
    className="mf-stretch">{p.children}</a></H>;
}

export type MarketingService = { title: string; body: string;
  href: string; icon: IconName };

/** What the business does, one card each. */
export function MarketingServiceCards(p: Sec & {
  items: MarketingService[] }) {
  const { dir } = useMarketing();
  return (
    <MarketingSection {...head(p)}>
      <ul className="mf-grid mf-cards">
        {p.items.map((s) => (
          <li key={s.href} className="mf-card mf-linkcard">
            <MarketingIcon name={s.icon} size={28} />
            <CardLink href={s.href}>{s.title}</CardLink>
            <p className="mf-muted">{s.body}</p>
            <MarketingIcon name="arrow" flip={dir === "rtl"} />
          </li>
        ))}
      </ul>
    </MarketingSection>
  );
}

export type MarketingPerson = { name: string; role: string;
  bio: string; seed: number };

/** People, with a drawn portrait in place of a photograph. */
export function MarketingTeamCards(p: Sec & { items: MarketingPerson[] }) {
  return (
    <MarketingSection {...head(p)}>
      <ul className="mf-grid mf-cards">
        {p.items.map((m) => (
          <li key={m.name} className="mf-card mf-person">
            <div className="mf-portrait"><MarketingArt seed={m.seed}
              ratio="square" /></div>
            <h3 className="mf-h mf-card-h">{m.name}</h3>
            <p className="mf-role">{m.role}</p>
            <p className="mf-muted">{m.bio}</p>
          </li>
        ))}
      </ul>
    </MarketingSection>
  );
}

export type MarketingPost = { title: string; excerpt: string;
  href: string; date: string; minutes: string; seed: number };

/** Articles: picture, date, title, a line, reading time. */
export function MarketingBlogCards(p: Sec & { items: MarketingPost[] }) {
  const { lang } = useMarketing();
  const day = (iso: string) => new Intl.DateTimeFormat(lang === "ar"
    ? "ar-AE-u-nu-latn-ca-gregory" : "en-AE", { dateStyle: "long",
    timeZone: "UTC" }).format(new Date(iso));
  return (
    <MarketingSection {...head(p)}>
      <ul className="mf-grid mf-cards">
        {p.items.map((b) => (
          <li key={b.href} className="mf-card mf-linkcard mf-post">
            <div className="mf-thumb"><MarketingArt seed={b.seed} /></div>
            <p className="mf-muted mf-meta"><time dateTime={b.date}>
              {day(b.date)}</time><span>{b.minutes}</span></p>
            <CardLink href={b.href}>{b.title}</CardLink>
            <p className="mf-muted">{b.excerpt}</p>
          </li>
        ))}
      </ul>
    </MarketingSection>
  );
}

export type MarketingProduct = { name: string; price: number;
  was?: number; badge?: string; href: string; seed: number;
  wasLabel: string };

/** Products with price in dirhams, a sale badge and a struck price. */
export function MarketingProductCards(p: Sec & {
  items: MarketingProduct[]; currency?: string }) {
  const { lang } = useMarketing();
  const money = (n: number) => marketingMoney(n, lang, p.currency);
  return (
    <MarketingSection {...head(p)}>
      <ul className="mf-grid mf-cards">
        {p.items.map((it) => (
          <li key={it.href} className="mf-card mf-linkcard mf-product">
            <div className="mf-thumb"><MarketingArt seed={it.seed} />
              {it.badge ? <span className="mf-badge">{it.badge}</span>
                : null}</div>
            <CardLink href={it.href}>{it.name}</CardLink>
            <p className="mf-price"><strong>{money(it.price)}</strong>
              {it.was ? <> <s className="mf-muted"><span className="mf-sr">
                {it.wasLabel} </span>{money(it.was)}</s></> : null}</p>
          </li>
        ))}
      </ul>
    </MarketingSection>
  );
}

export type MarketingCase = { title: string; result: string;
  summary: string; href: string; seed: number };

/** Case studies led by one number. */
export function MarketingCaseStudyCards(p: Sec & {
  items: MarketingCase[] }) {
  return (
    <MarketingSection {...head(p)}>
      <ul className="mf-grid mf-grid-2 mf-cards">
        {p.items.map((c) => (
          <li key={c.href} className="mf-card mf-linkcard mf-case">
            <p className="mf-result">{c.result}</p>
            <CardLink href={c.href}>{c.title}</CardLink>
            <p className="mf-muted">{c.summary}</p>
          </li>
        ))}
      </ul>
    </MarketingSection>
  );
}

export type MarketingPlace = { city: string; address: string;
  hours: string; phone: string; mapHref: string; mapLabel: string };

/** Offices: address, hours, a phone link and a map link. */
export function MarketingLocationCards(p: Sec & {
  items: MarketingPlace[] }) {
  const id = useId();
  return (
    <MarketingSection {...head(p)}>
      <ul className="mf-grid mf-cards">
        {p.items.map((o, i) => (
          <li key={o.city} className="mf-card mf-place">
            <h3 className="mf-h mf-card-h" id={`${id}-${i}`}>{o.city}</h3>
            <address aria-labelledby={`${id}-${i}`}>{o.address}</address>
            <p className="mf-muted"><MarketingIcon name="clock" /> {o.hours}</p>
            <a className="mf-link-row" dir="ltr"
              href={`tel:${o.phone.replace(/[^+\d]/g, "")}`}>
              <MarketingIcon name="phone" /> {o.phone}</a>
            <a className="mf-link-row" href={o.mapHref}>
              <MarketingIcon name="pin" /> {o.mapLabel}</a>
          </li>
        ))}
      </ul>
    </MarketingSection>
  );
}
