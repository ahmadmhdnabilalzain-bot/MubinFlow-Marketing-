import { useState } from "react";
import { useMarketing } from "../../context";
import { formatNumber } from "../forms/format";

type Slide = { quote: string; who: string };
type Words = { prev: string; next: string; goTo: string; of: string };

/** Slides in one place, one shown at a time, with previous and next
 * buttons and a dot for each slide. Nothing slides sideways, so a
 * phone never scrolls across. */
export function ElFade(p: { label: string; slides: Slide[]; words: Words }) {
  const [i, setI] = useState(0);
  const { lang } = useMarketing();
  const n = p.slides.length;
  const go = (d: number) => setI((i + d + n) % n);
  return (
    <section role="group" aria-roledescription="carousel"
      aria-label={p.label} className="mfe-fade">
      <div className="mfe-fade-stage" aria-live="polite">
        {p.slides.map((s, k) => (
          <figure key={s.who} data-on={k === i}
            aria-label={`${formatNumber(k + 1, lang)} ${p.words.of} `
              + formatNumber(n, lang)}
            {...(k === i ? {} : { inert: true })}>
            <blockquote>{s.quote}</blockquote>
            <figcaption>{s.who}</figcaption>
          </figure>
        ))}
      </div>
      <div className="mfe-fade-bar">
        <button type="button" aria-label={p.words.prev}
          onClick={() => go(-1)}><i aria-hidden="true" /></button>
        <span className="mfe-fade-dots">
          {p.slides.map((s, k) => (
            <button key={s.who} type="button" data-on={k === i}
              aria-label={`${p.words.goTo} ${formatNumber(k + 1, lang)}`}
              {...(k === i ? { "aria-current": "true" as const } : {})}
              onClick={() => setI(k)}><i aria-hidden="true" /></button>
          ))}
        </span>
        <button type="button" aria-label={p.words.next}
          onClick={() => go(1)} data-dir="next"><i aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
