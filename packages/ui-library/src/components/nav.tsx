import { useId, useRef, useState, type KeyboardEvent, type ReactNode }
  from "react";
import { MarketingIcon } from "../icons";
import { useMarketing } from "../context";
import { MarketingButton } from "../primitives";
import type { MarketingAction, MarketingLink } from "../types";

export type MarketingNavbarProps = {
  brand: MarketingLink; links: MarketingLink[]; current?: string;
  cta?: MarketingAction; skipTo?: string };

/** Site header: skip link, brand, links, one action, mobile menu. */
export function MarketingNavbar(p: MarketingNavbarProps) {
  const { t } = useMarketing();
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const lid = useId();
  const esc = (e: KeyboardEvent) => {
    if (e.key === "Escape" && open) { setOpen(false);
      btn.current?.focus(); }
  };
  return (
    <header className="mf-navbar" onKeyDown={esc}>
      <a className="mf-skip" href={p.skipTo ?? "#main"}>{t.skip}</a>
      <div className="mf-navbar-bar">
        <a className="mf-brand" href={p.brand.href}>{p.brand.label}</a>
        <button ref={btn} type="button" className="mf-navbar-toggle"
          aria-expanded={open} aria-controls={lid}
          onClick={() => setOpen(!open)}>
          <MarketingIcon name={open ? "close" : "menu"} />
          <span className="mf-sr">{open ? t.closeMenu : t.menu}</span>
        </button>
        <nav aria-label={t.pages} id={lid} className="mf-nav-list"
          data-open={open}>
          <ul>
            {p.links.map((l) => (
              <li key={l.href}><a href={l.href} {...(l.href === p.current
                ? { "aria-current": "page" as const } : {})}>
                {l.label}</a></li>
            ))}
          </ul>
          {p.cta ? <MarketingButton {...p.cta} /> : null}
        </nav>
      </div>
    </header>
  );
}

/** Where the visitor is, as an ordered list of links. */
export function MarketingBreadcrumbs(p: { items: MarketingLink[] }) {
  const { t } = useMarketing();
  return (
    <nav className="mf-crumbs" aria-label={t.breadcrumb}>
      <ol>
        {p.items.map((it, i) => (
          <li key={it.href}>{i === p.items.length - 1
            ? <a href={it.href} aria-current="page">{it.label}</a>
            : <a href={it.href}>{it.label}</a>}</li>
        ))}
      </ol>
    </nav>
  );
}

export type MarketingTab = { id: string; label: string;
  content: ReactNode };

/** Tabs with roving focus: arrows, Home and End; mirrors in Arabic. */
export function MarketingTabs(p: { label: string; tabs: MarketingTab[] }) {
  const { dir } = useMarketing();
  const [cur, setCur] = useState(0);
  const uid = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const go = (i: number) => {
    const n = (i + p.tabs.length) % p.tabs.length;
    setCur(n); refs.current[n]?.focus();
  };
  const key = (e: KeyboardEvent) => {
    const fwd = dir === "rtl" ? "ArrowLeft" : "ArrowRight";
    const back = dir === "rtl" ? "ArrowRight" : "ArrowLeft";
    const to = e.key === fwd ? cur + 1 : e.key === back ? cur - 1
      : e.key === "Home" ? 0 : e.key === "End" ? p.tabs.length - 1 : null;
    if (to === null) return;
    e.preventDefault(); go(to);
  };
  return (
    <div className="mf-tabs">
      <div role="tablist" aria-label={p.label} onKeyDown={key}>
        {p.tabs.map((tab, i) => (
          <button key={tab.id} ref={(el) => { refs.current[i] = el; }}
            role="tab" type="button" id={`${uid}-t-${tab.id}`}
            aria-selected={i === cur} aria-controls={`${uid}-p-${tab.id}`}
            tabIndex={i === cur ? 0 : -1} onClick={() => setCur(i)}>
            {tab.label}</button>
        ))}
      </div>
      {p.tabs.map((tab, i) => (
        <div key={tab.id} role="tabpanel" id={`${uid}-p-${tab.id}`}
          aria-labelledby={`${uid}-t-${tab.id}`} hidden={i !== cur}
          tabIndex={0}>{tab.content}</div>
      ))}
    </div>
  );
}

export type MarketingAnnouncementProps = { text: string;
  link?: MarketingLink; label: string };

/** A thin strip above the header that the visitor can dismiss. */
export function MarketingAnnouncementBar(p: MarketingAnnouncementProps) {
  const { t } = useMarketing();
  const [gone, setGone] = useState(false);
  if (gone) return null;
  return (
    <aside className="mf-announce" aria-label={p.label}>
      <p>{p.text}{p.link ? <> <a href={p.link.href}>{p.link.label}</a></>
        : null}</p>
      <button type="button" className="mf-icon-btn" onClick={() =>
        setGone(true)}><MarketingIcon name="close" />
        <span className="mf-sr">{t.dismiss}</span></button>
    </aside>
  );
}

export type MarketingLangOption = { lang: string; label: string;
  href: string; current?: boolean };

/** Links between the language versions of a page. */
export function MarketingLanguageSwitch(p: { options: MarketingLangOption[] }) {
  const { t } = useMarketing();
  return (
    <nav className="mf-langs" aria-label={t.language}>
      <ul>
        {p.options.map((o) => (
          <li key={o.lang}><a href={o.href} hrefLang={o.lang} lang={o.lang}
            {...(o.current ? { "aria-current": "true" as const } : {})}>
            {o.label}</a></li>
        ))}
      </ul>
    </nav>
  );
}

export type MarketingPaginationProps = { page: number; pages: number;
  hrefFor: (n: number) => string };

/** Numbered pages with previous and next. */
export function MarketingPagination(p: MarketingPaginationProps) {
  const { t, dir } = useMarketing();
  const nums = Array.from({ length: p.pages }, (_, i) => i + 1);
  const arrow = (to: number, name: "prev" | "next") => to < 1
    || to > p.pages ? null : (
    <li><a href={p.hrefFor(to)} className="mf-page-step">
      <MarketingIcon name="arrow" flip={(name === "prev") !==
        (dir === "rtl")} />
      <span className="mf-sr">{name === "prev" ? t.previous : t.next}
      </span></a></li>);
  return (
    <nav className="mf-pagination" aria-label={t.pages}>
      <ol>
        {arrow(p.page - 1, "prev")}
        {nums.map((n) => (
          <li key={n}><a href={p.hrefFor(n)} {...(n === p.page
            ? { "aria-current": "page" as const } : {})}>
            <span className="mf-sr">{t.page} </span>{n}</a></li>
        ))}
        {arrow(p.page + 1, "next")}
      </ol>
    </nav>
  );
}
