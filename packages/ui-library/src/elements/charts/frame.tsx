import type { ReactNode } from "react";
import { useMarketing } from "../../context";
import { formatNumber } from "../forms/format";

export const num = (n: number, lang: "en" | "ar") => formatNumber(n, lang);

/** Every chart's frame: a figure with its title, and the same numbers
 * as a table a screen reader can walk. The picture itself is hidden
 * from assistive tools, so nothing is said twice. */
export function Frame(p: { title: string; head: string[];
  rows: (string | number)[][]; children: ReactNode; note?: string;
  cls?: string }) {
  const { lang } = useMarketing();
  return (
    <figure className={`mfc ${p.cls ?? ""}`.trim()}>
      <figcaption>{p.title}</figcaption>
      <div className="mfc-pic" aria-hidden="true">{p.children}</div>
      {p.note ? <p className="mfc-note">{p.note}</p> : null}
      <div className="mf-sr"><table>
        <caption>{p.title}</caption>
        <thead><tr>{p.head.map((h) => <th key={h} scope="col">{h}</th>)}
        </tr></thead>
        <tbody>{p.rows.map((r, i) => (
          <tr key={i}>{r.map((c, j) => j === 0
            ? <th key={j} scope="row">{c}</th>
            : <td key={j}>{typeof c === "number" ? num(c, lang) : c}</td>)}
          </tr>))}</tbody>
      </table></div>
    </figure>
  );
}
