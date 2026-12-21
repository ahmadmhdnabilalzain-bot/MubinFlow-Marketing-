import { useState } from "react";
import { useMarketing } from "../../context";
import { formatNumber } from "../forms/format";

/** Chips that filter: each a toggle, with the count said aloud. */
export function ElChips(p: { label: string; chips: string[];
  selected: string; startOn?: number[] }) {
  const [on, setOn] = useState<number[]>(p.startOn ?? []);
  const { lang } = useMarketing();
  const flip = (k: number) => setOn(on.includes(k)
    ? on.filter((x) => x !== k) : [...on, k]);
  const n = formatNumber(on.length, lang);
  return (
    <div className="mfe-chips">
      <div role="group" aria-label={p.label}>
        {p.chips.map((c, k) => (
          <button key={c} type="button" aria-pressed={on.includes(k)}
            onClick={() => flip(k)}>{c}</button>
        ))}
      </div>
      <output aria-live="polite">{lang === "ar"
        ? `${p.selected}: ${n}` : `${n} ${p.selected}`}</output>
    </div>
  );
}
