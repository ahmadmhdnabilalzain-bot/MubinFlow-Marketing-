import { MarketingArt } from "../art";
import { MarketingIcon } from "../icons";
import { MarketingHeading, MarketingSection } from "../primitives";
import type { HeadingLevel, MarketingFeature } from "../types";

type Common = { title: string; lede?: string; eyebrow?: string };
const head = (p: Common) => ({ title: p.title,
  ...(p.lede ? { lede: p.lede } : {}),
  ...(p.eyebrow ? { eyebrow: p.eyebrow } : {}) });

function Item(p: { f: MarketingFeature; level: HeadingLevel }) {
  return (
    <>
      {p.f.icon ? <span className="mf-feat-icon">
        <MarketingIcon name={p.f.icon} size={24} /></span> : null}
      <MarketingHeading level={p.level}>{p.f.title}</MarketingHeading>
      <p className="mf-muted">{p.f.body}</p>
    </>
  );
}

/** Even grid of short features, each with an icon. */
export function MarketingFeatureGrid(p: Common & {
  items: MarketingFeature[] }) {
  return (
    <MarketingSection {...head(p)}>
      <ul className="mf-grid mf-feats">
        {p.items.map((f) => (
          <li key={f.title} className="mf-card">
            <Item f={f} level={3} /></li>
        ))}
      </ul>
    </MarketingSection>
  );
}

/** A bento: the first feature is wide, the rest sit around it. */
export function MarketingFeatureBento(p: Common & {
  items: MarketingFeature[] }) {
  return (
    <MarketingSection {...head(p)}>
      <ul className="mf-bento">
        {p.items.map((f, i) => (
          <li key={f.title} className={`mf-card${i === 0
            ? " mf-bento-lead" : ""}`}>
            <Item f={f} level={3} />
            {i === 0 ? <div className="mf-bento-art">
              <MarketingArt seed={9} /></div> : null}
          </li>
        ))}
      </ul>
    </MarketingSection>
  );
}

export type MarketingStory = { title: string; body: string; art?: number;
  artLabel?: string };

/** Rows of picture and text; the picture swaps sides each row. */
export function MarketingFeatureAlternating(p: Common & {
  items: MarketingStory[] }) {
  return (
    <MarketingSection {...head(p)}>
      <ul className="mf-alt">
        {p.items.map((s, i) => (
          <li key={s.title}>
            <div className="mf-alt-art"><MarketingArt seed={s.art ?? i + 20}
              {...(s.artLabel ? { label: s.artLabel } : {})} /></div>
            <div><MarketingHeading level={3}>{s.title}</MarketingHeading>
              <p className="mf-muted">{s.body}</p></div>
          </li>
        ))}
      </ul>
    </MarketingSection>
  );
}

/** A plain list of what is included, in two columns when wide. */
export function MarketingFeatureChecklist(p: Common & {
  items: string[] }) {
  return (
    <MarketingSection {...head(p)}>
      <ul className="mf-checklist">
        {p.items.map((t) => (
          <li key={t}><MarketingIcon name="check" size={22} />{t}</li>
        ))}
      </ul>
    </MarketingSection>
  );
}
