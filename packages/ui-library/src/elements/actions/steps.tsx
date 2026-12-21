import { useMarketing } from "../../context";
import { formatNumber } from "../forms/format";

type Step = { id: string; label: string };

/** A progress list: steps done, the one in hand, and those to come.
 * The state is words for a screen reader as well as a mark to the eye. */
export function ElSteps(p: { label: string; steps: Step[]; current: number;
  words: { done: string; now: string; next: string } }) {
  const { lang } = useMarketing();
  return (
    <ol className="mfe-steps" aria-label={p.label}>
      {p.steps.map((s, k) => {
        const st = k < p.current ? "done" : k === p.current ? "now"
          : "next";
        return (
          <li key={s.id} data-state={st}
            {...(st === "now" ? { "aria-current": "step" as const } : {})}>
            <span className="mfe-step-mark" aria-hidden="true">
              {st === "done" ? "" : formatNumber(k + 1, lang)}</span>
            <span className="mfe-step-t">{s.label}
              <span className="mf-sr"> ({p.words[st]})</span></span>
          </li>
        );
      })}
    </ol>
  );
}
