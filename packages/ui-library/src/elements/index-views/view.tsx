import { useRef, useState, type KeyboardEvent } from "react";
import { useMarketing } from "../../context";
import { nextIndex } from "./keys";
import { INDEX_VIEWS, type IndexItem, type IndexView } from "./types";
import { WORDS, numberOf } from "./words";

/** How many columns the grid shows now, read from the browser. */
function columnsOf(list: HTMLElement): number {
  const t = getComputedStyle(list).gridTemplateColumns;
  return t && t !== "none" ? t.split(" ").length : 1;
}

/** An index of work or pages in one of three views: a tall list, a row
 * that scrolls sideways, or a grid. One list of items feeds all three;
 * only the layout changes. Items are real links, reached by Tab, and the
 * arrow keys move between them (reversed sideways in Arabic). */
export function IndexViews(p: { items: IndexItem[]; defaultView?: IndexView;
  onViewChange?: (v: IndexView) => void }) {
  const { lang, dir } = useMarketing();
  const w = WORDS[lang];
  const [view, setView] = useState<IndexView>(p.defaultView ?? "vertical");
  const list = useRef<HTMLUListElement>(null);

  const pick = (v: IndexView) => { setView(v); p.onViewChange?.(v); };
  const onKey = (e: KeyboardEvent<HTMLUListElement>) => {
    const links = Array.from(list.current?.querySelectorAll("a") ?? []);
    const at = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (at < 0 || !list.current) return;
    const to = nextIndex(e.key, at, links.length, view, dir,
      columnsOf(list.current));
    if (to === null) return;
    e.preventDefault();
    links[to]?.focus();
  };

  return (
    <section className="mfv" data-view={view} dir={dir} lang={lang}>
      <div className="mfv-switch" role="group" aria-label={w.switchLabel}>
        {INDEX_VIEWS.map((v) => (
          <button key={v} type="button" aria-pressed={v === view}
            onClick={() => pick(v)}>{w.views[v]}</button>
        ))}
      </div>
      <ul className="mfv-list" ref={list} aria-label={w.listLabel}
        onKeyDown={onKey}>
        {p.items.map((it, i) => (
          <li key={it.id}>
            <a className="mfv-item" href={it.href}>
              <span className="mfv-no" aria-hidden="true">
                {numberOf(i, lang)}</span>
              <span className="mfv-title">{it.title}</span>
              {it.note ? <span className="mfv-note">{it.note}</span> : null}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
