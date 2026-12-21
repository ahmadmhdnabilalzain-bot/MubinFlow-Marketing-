import { useId, useState } from "react";

type Row = { q: string; a: string };

/** Questions that open one at a time; the answer grows from nothing
 * and a closed answer is out of the tab order. */
export function ElStackAccordion(p: { rows: Row[]; openFirst?: boolean }) {
  const [open, setOpen] = useState<number | null>(p.openFirst ? 0 : null);
  const base = useId();
  return (
    <div className="mfe-acc">
      {p.rows.map((r, k) => (
        <div key={r.q} className="mfe-acc-row" data-open={open === k}>
          <h3>
            <button type="button" id={`${base}-b${k}`}
              aria-expanded={open === k} aria-controls={`${base}-p${k}`}
              onClick={() => setOpen(open === k ? null : k)}>
              <span>{r.q}</span><i aria-hidden="true" />
            </button>
          </h3>
          <div id={`${base}-p${k}`} role="region"
            aria-labelledby={`${base}-b${k}`} className="mfe-acc-body"
            {...(open === k ? {} : { inert: true })}>
            <p>{r.a}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
