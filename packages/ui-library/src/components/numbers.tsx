import {
  nextFrame, stopFrame,
} from "../../../../tools/lib/governor.mjs";
import { useEffect, useId, useState } from "react";
import { useMarketing } from "../context";
import { marketingNumber } from "../format";
import { useMarketingReducedMotion, useMarketingSeen } from "../motion";
import { MarketingIcon } from "../icons";
import { MarketingSection } from "../primitives";
import type { IconName } from "../types";

export type MarketingStat = { value: number; suffix?: string;
  label: string; icon?: IconName };

function Count({ s }: { s: MarketingStat }) {
  const { lang } = useMarketing();
  const reduced = useMarketingReducedMotion();
  const [ref, seen] = useMarketingSeen<HTMLDivElement>();
  const [shown, setShown] = useState(s.value);
  useEffect(() => {
    if (!seen || reduced) { setShown(s.value); return; }
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / 1200);
      setShown(Math.round(s.value * (1 - (1 - k) ** 3)));
      if (k < 1) raf = nextFrame(tick);
    };
    raf = nextFrame(tick);
    return () => stopFrame(raf);
  }, [seen, reduced, s.value]);
  const fmt = (n: number) => `${marketingNumber(n, lang)}${s.suffix ?? ""}`;
  return (
    <div ref={ref} className="mf-stat">
      <dt className="mf-muted">{s.label}</dt>
      <dd>{s.icon ? <span className="mf-stat-ic"><MarketingIcon
        name={s.icon} size={20} /></span> : null}
        <span aria-hidden="true">{fmt(shown)}</span>
        <span className="mf-sr">{fmt(s.value)}</span></dd>
    </div>
  );
}

/** Big numbers that count up once seen. With reduced motion, or with
 *  no script, the final number is simply there. */
export function MarketingStatsCounter(p: { title: string;
  items: MarketingStat[] }) {
  return (
    <MarketingSection title={p.title}>
      <dl className="mf-stats">
        {p.items.map((s) => <Count key={s.label} s={s} />)}
      </dl>
    </MarketingSection>
  );
}

export type MarketingMeter = { label: string; value: number };

function Meter({ m }: { m: MarketingMeter }) {
  const id = useId();
  return (
    <li>
      <p id={id} className="mf-meter-label"><span>{m.label}</span>
        <span>{m.value}%</span></p>
      <div role="meter" aria-valuemin={0} aria-valuemax={100}
        aria-valuenow={m.value} aria-labelledby={id} className="mf-meter">
        <span style={{ inlineSize: `${m.value}%` }} /></div>
    </li>
  );
}

/** Labelled bars from 0 to 100. */
export function MarketingProgressBars(p: { title: string;
  items: MarketingMeter[] }) {
  return (
    <MarketingSection title={p.title}>
      <ul className="mf-meters">
        {p.items.map((m) => <Meter key={m.label} m={m} />)}
      </ul>
    </MarketingSection>
  );
}

const parts = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return [Math.floor(s / 86400), Math.floor(s / 3600) % 24,
    Math.floor(s / 60) % 60, s % 60];
};

/** Time left to an offer. Pass `now` to freeze it (previews, tests). */
export function MarketingCountdown(p: { endsAt: number; now?: number;
  title: string }) {
  const { t, lang } = useMarketing();
  const [now, setNow] = useState(p.now ?? Date.now());
  useEffect(() => {
    if (p.now !== undefined) return;
    const i = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(i);
  }, [p.now]);
  const labels = [t.days, t.hours, t.minutes, t.seconds];
  return (
    <section className="mf-section mf-countdown" aria-label={p.title}>
      <p className="mf-eyebrow">{t.ends}</p>
      <ul role="timer" suppressHydrationWarning>
        {parts(p.endsAt - now).map((v, i) => (
          <li key={labels[i]}><strong>{marketingNumber(v, lang)}</strong>
            <span className="mf-muted">{labels[i]}</span></li>
        ))}
      </ul>
    </section>
  );
}
