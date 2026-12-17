import { useMarketing } from "../context";
import { MarketingHeading, MarketingSection } from "../primitives";

export type MarketingMilestone = { when: string; title: string;
  body: string };

/** Events in order down a line; the line sits on the reading side. */
export function MarketingTimeline(p: { title: string; lede?: string;
  items: MarketingMilestone[] }) {
  return (
    <MarketingSection title={p.title}
      {...(p.lede ? { lede: p.lede } : {})}>
      <ol className="mf-timeline">
        {p.items.map((m) => (
          <li key={m.title}>
            <p className="mf-when">{m.when}</p>
            <MarketingHeading level={3}>{m.title}</MarketingHeading>
            <p className="mf-muted">{m.body}</p>
          </li>
        ))}
      </ol>
    </MarketingSection>
  );
}

export type MarketingStep = { title: string; body: string };

/** Numbered steps of how the work runs, side by side when wide. */
export function MarketingProcessSteps(p: { title: string; lede?: string;
  steps: MarketingStep[] }) {
  const { t, lang } = useMarketing();
  const n = (i: number) => new Intl.NumberFormat(lang === "ar"
    ? "ar-AE-u-nu-latn" : "en-AE", { minimumIntegerDigits: 2 }).format(i);
  return (
    <MarketingSection title={p.title}
      {...(p.lede ? { lede: p.lede } : {})}>
      <ol className="mf-steps">
        {p.steps.map((s, i) => (
          <li key={s.title} className="mf-card">
            <p className="mf-step-n"><span className="mf-sr">{t.stepOf}
              {" "}</span>{n(i + 1)}</p>
            <MarketingHeading level={3}>{s.title}</MarketingHeading>
            <p className="mf-muted">{s.body}</p>
          </li>
        ))}
      </ol>
    </MarketingSection>
  );
}
