import { useEffect, useId, useRef, useState, type KeyboardEvent }
  from "react";
import { MarketingIcon } from "../icons";
import { useMarketing } from "../context";
import type { IconName } from "../types";

export type MarketingMenuItem = { label: string; href: string;
  note?: string; icon?: IconName };

export type MarketingDropdownProps = { label: string;
  items: MarketingMenuItem[]; defaultOpen?: boolean };

/** A button that opens a short list of links. Down and Up move between
 *  the links, Escape closes and returns to the button. */
export function MarketingDropdownMenu(p: MarketingDropdownProps) {
  const { dir } = useMarketing();
  const [open, setOpen] = useState(p.defaultOpen === true);
  const btn = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const lid = useId();
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", away);
    return () => document.removeEventListener("mousedown", away);
  }, [open]);
  const links = () => [...(box.current?.querySelectorAll<HTMLAnchorElement>(
    "ul a") ?? [])];
  const key = (e: KeyboardEvent) => {
    if (e.key === "Escape" && open) {
      setOpen(false); btn.current?.focus(); return;
    }
    const at = links().indexOf(document.activeElement as HTMLAnchorElement);
    const to = e.key === "ArrowDown" ? at + 1 : e.key === "ArrowUp" ? at - 1
      : e.key === "Home" ? 0 : e.key === "End" ? links().length - 1 : null;
    if (to === null || !open) return;
    e.preventDefault();
    links()[(to + links().length) % links().length]?.focus();
  };
  return (
    <div ref={box} className="mf-dropdown" onKeyDown={key}
      onBlur={(e) => { if (e.relatedTarget
        && !box.current?.contains(e.relatedTarget)) setOpen(false); }}>
      <button ref={btn} type="button" className="mf-btn mf-dd-btn"
        aria-expanded={open} aria-controls={lid}
        onClick={() => setOpen(!open)}>
        <span>{p.label}</span><MarketingIcon name="chevron" /></button>
      <div id={lid} className="mf-dd-panel" hidden={!open}
        data-end={dir === "rtl" ? "left" : "right"}>
        <ul>
          {p.items.map((it) => (
            <li key={it.href}><a href={it.href}>
              {it.icon ? <MarketingIcon name={it.icon} /> : null}
              <span><strong>{it.label}</strong>
                {it.note ? <small className="mf-muted">{it.note}</small>
                  : null}</span></a></li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export type MarketingSearchProps = { label: string; placeholder: string;
  submitLabel: string; action?: string; suggestionsLabel?: string;
  suggestions?: MarketingMenuItem[] };

/** A search form with one field, a button and, if given, quick links. */
export function MarketingSearchField(p: MarketingSearchProps) {
  const id = useId();
  return (
    <div className="mf-search">
      <form role="search" action={p.action ?? "#"} method="get">
        <label htmlFor={id} className="mf-sr">{p.label}</label>
        <div className="mf-input-wrap">
          <MarketingIcon name="search" size={18} />
          <input id={id} className="mf-input" type="search" name="q"
            placeholder={p.placeholder} autoComplete="off" />
        </div>
        <button className="mf-btn mf-btn-primary" type="submit">
          {p.submitLabel}</button>
      </form>
      {p.suggestions?.length ? (
        <nav aria-label={p.suggestionsLabel ?? p.label}>
          <ul className="mf-chips">
            {p.suggestions.map((s) => (
              <li key={s.href}><a href={s.href}>{s.label}</a></li>))}
          </ul>
        </nav>) : null}
    </div>
  );
}

export type MarketingCommandGroup = { heading: string;
  items: MarketingMenuItem[] };
export type MarketingCommandProps = { label: string; placeholder: string;
  groups: MarketingCommandGroup[]; empty: string };

/** A panel that filters a list of commands as the visitor types. Down
 *  and Up move from the field through the links. */
export function MarketingCommandPalette(p: MarketingCommandProps) {
  const id = useId();
  const { t } = useMarketing();
  const [q, setQ] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const shown = p.groups.map((g) => ({ ...g, items: g.items.filter((i) =>
    `${i.label} ${i.note ?? ""}`.toLowerCase().includes(q.toLowerCase()
      .trim())) })).filter((g) => g.items.length > 0);
  const count = shown.reduce((n, g) => n + g.items.length, 0);
  const key = (e: KeyboardEvent) => {
    const all = [...(box.current?.querySelectorAll<HTMLElement>(
      "input, a") ?? [])];
    const at = all.indexOf(document.activeElement as HTMLElement);
    const to = e.key === "ArrowDown" ? at + 1 : e.key === "ArrowUp"
      ? at - 1 : null;
    if (to === null || to < 0 || to >= all.length) return;
    e.preventDefault(); all[to]?.focus();
  };
  return (
    <section ref={box} className="mf-command" aria-label={p.label}
      onKeyDown={key}>
      <div className="mf-input-wrap">
        <MarketingIcon name="search" size={18} />
        <label htmlFor={id} className="mf-sr">{p.label}</label>
        <input id={id} className="mf-input" type="search" value={q}
          placeholder={p.placeholder} autoComplete="off"
          onChange={(e) => setQ(e.target.value)} />
      </div>
      <p role="status" className="mf-sr">{count === 0 ? p.empty
        : t.results(count)}</p>
      {count === 0 ? <p className="mf-muted mf-cmd-empty">{p.empty}</p>
        : shown.map((g) => (
          <div key={g.heading} className="mf-cmd-group">
            <p className="mf-cmd-h" aria-hidden="true">{g.heading}</p>
            <ul aria-label={g.heading}>
              {g.items.map((i) => (
                <li key={i.href}><a href={i.href}>
                  {i.icon ? <MarketingIcon name={i.icon} /> : null}
                  <span>{i.label}</span>
                  {i.note ? <small className="mf-muted">{i.note}</small>
                    : null}</a></li>))}
            </ul>
          </div>))}
    </section>
  );
}
