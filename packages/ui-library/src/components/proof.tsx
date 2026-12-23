import { useId, useState } from "react";
import { MarketingArt } from "../art";
import { MarketingIcon } from "../icons";
import { useMarketing } from "../context";
import { MarketingSection } from "../primitives";
import { useMarketingReducedMotion } from "../motion";
import type { IconName } from "../types";

export type MarketingQuote = { quote: string; name: string; role: string };

const seedOf = (n: string) => [...n].reduce((a, c) => a + c.charCodeAt(0),
  0);

/** A round picture drawn from the name: no photograph is claimed. */
function Avatar({ name }: { name: string }) {
  return <span className="mf-avatar" aria-hidden="true">
    <MarketingArt seed={seedOf(name)} ratio="square" /></span>;
}

function Quote({ q }: { q: MarketingQuote }) {
  return (
    <figure className="mf-card mf-quote">
      <blockquote><p>{q.quote}</p></blockquote>
      <figcaption><Avatar name={q.name} /><strong>{q.name}</strong>
        <span className="mf-muted">{q.role}</span></figcaption>
    </figure>
  );
}

/** Several short quotes in a grid. */
export function MarketingTestimonialGrid(p: { title: string;
  items: MarketingQuote[] }) {
  return (
    <MarketingSection title={p.title}>
      <div className="mf-grid">
        {p.items.map((q) => <Quote key={q.name} q={q} />)}
      </div>
    </MarketingSection>
  );
}

/** One large quote with the person beneath. */
export function MarketingTestimonialQuote(p: { quote: MarketingQuote;
  label: string }) {
  return (
    <section className="mf-section mf-bigquote" aria-label={p.label}>
      <figure>
        <blockquote><p>{p.quote.quote}</p></blockquote>
        <figcaption><Avatar name={p.quote.name} />
          <strong>{p.quote.name}</strong>
          <span className="mf-muted">{p.quote.role}</span></figcaption>
      </figure>
    </section>
  );
}

/** A carousel the visitor moves by hand: nothing slides on its own. */
export function MarketingTestimonialCarousel(p: { title: string;
  items: MarketingQuote[] }) {
  const { t, dir } = useMarketing();
  const [i, setI] = useState(0);
  const n = p.items.length;
  const step = (d: number) => setI((i + d + n) % n);
  return (
    <section className="mf-section mf-carousel" aria-roledescription=
      "carousel" aria-label={p.title}>
      <div aria-live="polite">
        {p.items.map((q, k) => (
          <div key={q.name} role="group" aria-roledescription="slide"
            aria-label={`${t.slide} ${k + 1} ${t.of} ${n}`} hidden={k !== i}>
            <Quote q={q} />
          </div>
        ))}
      </div>
      <div className="mf-carousel-ctl">
        <button type="button" className="mf-icon-btn" onClick={() => step(-1)}>
          <MarketingIcon name="arrow" flip={dir === "ltr"} />
          <span className="mf-sr">{t.previous}</span></button>
        <p>{i + 1} {t.of} {n}</p>
        <button type="button" className="mf-icon-btn" onClick={() => step(1)}>
          <MarketingIcon name="arrow" flip={dir === "rtl"} />
          <span className="mf-sr">{t.next}</span></button>
      </div>
    </section>
  );
}

/** Names of the kinds of business served, as a quiet wall. */
export function MarketingLogoWall(p: { title: string; names: string[] }) {
  const id = useId();
  return (
    <section className="mf-section mf-logos" aria-labelledby={id}>
      <p id={id} className="mf-eyebrow">{p.title}</p>
      <ul>
        {p.names.map((n) => <li key={n}>{n}</li>)}
      </ul>
    </section>
  );
}

/** The same wall, drifting; a button stops and starts it. With less
 *  motion asked for it starts stopped. */
export function MarketingLogoMarquee(p: { title: string;
  names: string[] }) {
  const { t } = useMarketing();
  const reduced = useMarketingReducedMotion();
  const [want, setWant] = useState<boolean | null>(null);
  const run = want ?? !reduced;
  return (
    <section className="mf-section mf-marquee" aria-label={p.title}>
      <div className="mf-marquee-view" data-still={!run}
        data-asked={want === true}>
        <ul className="mf-marquee-track">
          {p.names.map((n) => <li key={n}>{n}</li>)}
          {p.names.map((n) => <li key={`${n}-2`} aria-hidden="true">{n}</li>)}
        </ul>
      </div>
      <button type="button" className="mf-icon-btn"
        onClick={() => setWant(!run)}>
        <MarketingIcon name={run ? "minus" : "play"} />
        <span className="mf-sr">{run ? t.pause : t.play}</span></button>
    </section>
  );
}

export type MarketingBadge = { icon: IconName; label: string;
  detail: string };

/** Short promises with an icon. */
export function MarketingTrustBadges(p: { title: string;
  items: MarketingBadge[] }) {
  return (
    <MarketingSection title={p.title}>
      <ul className="mf-grid mf-badges">
        {p.items.map((b) => (
          <li key={b.label}><MarketingIcon name={b.icon} size={28} />
            <div><strong>{b.label}</strong>
              <p className="mf-muted">{b.detail}</p></div></li>
        ))}
      </ul>
    </MarketingSection>
  );
}
