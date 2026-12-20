"use client";
import * as React from "react";
import { cn } from "../../lib/cn";

export type TabItem = { id: string; label: string;
  panel: React.ReactNode };

/** Tabs with the keyboard pattern: arrows move (and flip in Arabic),
 * Home and End jump, only the chosen tab is in the tab order. */
export function Tabs({ items, label, initial }: { items: TabItem[];
  label: string; initial?: string }) {
  const [cur, setCur] = React.useState(initial ?? items[0]?.id);
  const base = React.useId();
  const refs = React.useRef<Record<string, HTMLButtonElement | null>>({});
  const move = (e: React.KeyboardEvent, i: number) => {
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const step = e.key === "ArrowRight" ? (rtl ? -1 : 1)
      : e.key === "ArrowLeft" ? (rtl ? 1 : -1) : 0;
    const to = e.key === "Home" ? 0 : e.key === "End" ? items.length - 1
      : step ? (i + step + items.length) % items.length : -1;
    if (to < 0) return;
    e.preventDefault();
    const t = items[to];
    if (!t) return;
    setCur(t.id);
    refs.current[t.id]?.focus();
  };
  return <div>
    <div role="tablist" aria-label={label} className={
      "flex gap-1 overflow-x-auto border-b border-app-line"}>
      {items.map((t, i) => <button key={t.id} role="tab" type="button"
        ref={(el) => { refs.current[t.id] = el; }}
        id={`${base}-${t.id}`} aria-selected={cur === t.id}
        aria-controls={`${base}-p-${t.id}`}
        tabIndex={cur === t.id ? 0 : -1} onClick={() => setCur(t.id)}
        onKeyDown={(e) => move(e, i)} className={cn(
          "app-focus relative min-h-11 whitespace-nowrap px-3.5 "
          + "text-[0.9375rem] font-medium transition-colors "
          + "duration-(--app-dur-fast) ar:text-[1.0625rem]",
          cur === t.id ? "text-app-ink after:absolute "
            + "after:inset-x-2 after:-bottom-px after:h-0.5 "
            + "after:rounded-full after:bg-app-ink"
            : "text-app-text-2 hover:text-app-ink")}>{t.label}</button>)}
    </div>
    {items.map((t) => <div key={t.id} role="tabpanel" tabIndex={0}
      id={`${base}-p-${t.id}`} aria-labelledby={`${base}-${t.id}`}
      hidden={cur !== t.id} className="app-rise pt-4">{t.panel}</div>)}
  </div>;
}
