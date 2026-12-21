import { useState, type CSSProperties } from "react";
import { useMarketing } from "../../context";
import { formatNumber } from "../forms/format";

type Item = { id: string; label: string };

/** A floating pill of links; a lit segment slides to the current one
 * (by logical offsets, so right to left slides the other way). */
export function ElDock(p: { label: string; items: Item[];
  defaultId: string }) {
  const [cur, setCur] = useState(p.defaultId);
  const i = Math.max(0, p.items.findIndex((x) => x.id === cur));
  return (
    <nav aria-label={p.label} className="mfe-dock"
      style={{ "--i": i, "--n": p.items.length } as CSSProperties}>
      <ul>
        {p.items.map((x) => (
          <li key={x.id}>
            <a href={`#${x.id}`} onClick={(e) => { e.preventDefault();
              setCur(x.id); }}
            {...(x.id === cur ? { "aria-current": "page" as const } : {})}>
              {x.label}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** A vertical list of the sections on a page, numbered, with a marker
 * on the section being read. */
export function ElRail(p: { label: string; items: Item[];
  defaultId: string }) {
  const [cur, setCur] = useState(p.defaultId);
  const { lang } = useMarketing();
  return (
    <nav aria-label={p.label} className="mfe-rail">
      <ol>
        {p.items.map((x, n) => (
          <li key={x.id}>
            <a href={`#${x.id}`} onClick={(e) => { e.preventDefault();
              setCur(x.id); }}
            {...(x.id === cur ? { "aria-current": "location" as const }
              : {})}>
              <span className="mfe-rail-n" aria-hidden="true">
                {formatNumber(n + 1, lang)}</span>
              <span>{x.label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
