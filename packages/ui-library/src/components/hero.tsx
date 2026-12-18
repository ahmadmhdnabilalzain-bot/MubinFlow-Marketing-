import { useId, useState, type FormEvent, type ReactNode } from "react";
import { MarketingArt } from "../art";
import { useMarketing } from "../context";
import { MarketingActions, MarketingField, MarketingHeading }
  from "../primitives";
import type { MarketingAction } from "../types";

type HeroBase = { eyebrow?: string; title: string; lede?: string;
  actions?: MarketingAction[]; note?: string };

function Copy(p: HeroBase & { hid: string }) {
  return (
    <div className="mf-hero-copy mf-rise">
      {p.eyebrow ? <p className="mf-eyebrow">{p.eyebrow}</p> : null}
      <MarketingHeading level={1} id={p.hid} className="mf-h1">
        {p.title}</MarketingHeading>
      {p.lede ? <p className="mf-lede">{p.lede}</p> : null}
      {p.actions?.length ? <MarketingActions items={p.actions} arrow />
        : null}
      {p.note ? <p className="mf-note mf-muted">{p.note}</p> : null}
    </div>
  );
}

/** Centred headline, a line of support, up to two actions. */
export function MarketingHeroCentred(p: HeroBase) {
  const hid = `${useId()}-t`;
  return (
    <section className="mf-hero mf-hero-centred" aria-labelledby={hid}>
      <Copy {...p} hid={hid} />
    </section>
  );
}

export type MarketingHeroSplitProps = HeroBase & {
  media?: ReactNode; mediaLabel?: string; mediaFirst?: boolean };

/** Text on one side, a picture on the other; mirrors in Arabic. */
export function MarketingHeroSplit(p: MarketingHeroSplitProps) {
  const hid = `${useId()}-t`;
  return (
    <section className={`mf-hero mf-hero-split${p.mediaFirst
      ? " mf-media-first" : ""}`} aria-labelledby={hid}>
      <Copy {...p} hid={hid} />
      <div className="mf-hero-media">
        {p.media ?? <MarketingArt seed={4} ratio="square"
          {...(p.mediaLabel ? { label: p.mediaLabel } : {})} />}
      </div>
    </section>
  );
}

export type MarketingHeroLeadProps = HeroBase & {
  formLabel: string; fieldLabel: string; submitLabel: string;
  action?: string; onSubmit?: (email: string) => void };

/** Headline beside a one-field sign-up. */
export function MarketingHeroLead(p: MarketingHeroLeadProps) {
  const hid = `${useId()}-t`;
  const { t } = useMarketing();
  const [sent, setSent] = useState(false);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    if (!p.onSubmit) return;
    e.preventDefault();
    p.onSubmit(String(new FormData(e.currentTarget).get("email")));
    setSent(true);
  };
  return (
    <section className="mf-hero mf-hero-split" aria-labelledby={hid}>
      <Copy {...p} hid={hid} />
      <form className="mf-card mf-lead" aria-label={p.formLabel}
        action={p.action ?? "#"} method="post" onSubmit={submit}>
        <MarketingField label={p.fieldLabel} name="email" type="email"
          required autoComplete="email" icon="mail" />
        <button className="mf-btn mf-btn-primary" type="submit">
          {p.submitLabel}</button>
        <p role="status" className="mf-hint">{sent ? t.sent : ""}</p>
      </form>
    </section>
  );
}
