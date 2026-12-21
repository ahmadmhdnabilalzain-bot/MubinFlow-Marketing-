import { useState, type CSSProperties } from "react";

type Panel = { id: string; title: string; sub: string };

/** Panels in a row (a column on a phone); the chosen one opens wide
 * and shows its caption, the others stay as narrow strips. */
export function ElPanels(p: { label: string; panels: Panel[];
  defaultId: string }) {
  const [open, setOpen] = useState(p.defaultId);
  return (
    <div role="group" aria-label={p.label} className="mfe-panels">
      {p.panels.map((x, n) => (
        <button key={x.id} type="button" aria-pressed={x.id === open}
          data-tone={n % 4} onClick={() => setOpen(x.id)}>
          <span className="mfe-panel-t">{x.title}</span>
          <span className="mfe-panel-s">{x.sub}</span>
        </button>
      ))}
    </div>
  );
}

/** An uneven grid of captioned tiles: one wide, one tall, three small.
 * The tiles are colour fields; a maker puts a client's picture in. */
export function ElMosaic(p: { label: string; tiles: string[] }) {
  return (
    <ul className="mfe-mosaic" aria-label={p.label}>
      {p.tiles.map((t, n) => (
        <li key={t} data-tone={n % 4} data-at={n}
          style={{ "--k": n } as CSSProperties}><span>{t}</span></li>
      ))}
    </ul>
  );
}
