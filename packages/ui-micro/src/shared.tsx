import type { CSSProperties, ReactNode } from "react";
import type { MicroLang } from "./strings";
import type { Tune } from "./tune";
import { clientLine } from "../../../org/client-arabic/lines";

/** Props every control takes: language for its built-in words, and a
 * partial tuning that is resolved against the control's schema. */
export type MicroProps = { lang?: MicroLang; tune?: Partial<Tune> };

export const msStyle = (t: Tune): CSSProperties =>
  ({ "--mu-ms": `${t["ms"] ?? 160}ms` }) as CSSProperties;

export function Chevron(p: { dir?: "down" | "end" | "start" }): ReactNode {
  const turn = p.dir === "down" ? "rotate(90 12 12)" : "";
  const d = p.dir === "start" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7";
  return (
    <svg className={p.dir === "down" ? "mu-chev" : "mu-chev mu-flip"}
      viewBox="0 0 24 24" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"
      strokeLinejoin="round">
      <path d={d} transform={turn} />
    </svg>
  );
}

/** A label from the gated store, in both languages. */
export const BI = (id: string) => clientLine(id);
