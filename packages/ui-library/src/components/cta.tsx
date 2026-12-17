import { useId } from "react";
import { MarketingArt } from "../art";
import { MarketingActions, MarketingHeading } from "../primitives";
import type { MarketingAction } from "../types";

type Cta = { title: string; lede?: string; actions: MarketingAction[] };

/** A full-width band with one message and up to two actions. */
export function MarketingCtaBanner(p: Cta) {
  const hid = useId();
  return (
    <section className="mf-cta-band" aria-labelledby={hid}>
      <div>
        <MarketingHeading id={hid}>{p.title}</MarketingHeading>
        {p.lede ? <p className="mf-lede">{p.lede}</p> : null}
        <MarketingActions items={p.actions} arrow />
      </div>
    </section>
  );
}

/** A dark panel: message and actions on one side, a picture on the
 *  other. */
export function MarketingCtaSplit(p: Cta & { artLabel?: string }) {
  const hid = useId();
  return (
    <section className="mf-cta-split" aria-labelledby={hid}>
      <div>
        <MarketingHeading id={hid}>{p.title}</MarketingHeading>
        {p.lede ? <p className="mf-lede">{p.lede}</p> : null}
        <MarketingActions items={p.actions} arrow />
      </div>
      <div className="mf-cta-art"><MarketingArt seed={31}
        {...(p.artLabel ? { label: p.artLabel } : {})} /></div>
    </section>
  );
}

/** A bar that sticks to the foot of the screen with the main actions. */
export function MarketingStickyCta(p: { label: string; text: string;
  actions: MarketingAction[] }) {
  return (
    <aside className="mf-sticky" aria-label={p.label}>
      <p>{p.text}</p>
      <MarketingActions items={p.actions} />
    </aside>
  );
}
