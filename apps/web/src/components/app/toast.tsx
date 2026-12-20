"use client";
import * as React from "react";
import { X } from "lucide-react";
import { cn } from "../../lib/cn";
import type { Tone } from "./badge";

export type ToastInput = { title: string; body?: string; tone?: Tone;
  action?: { label: string; onClick: () => void } };
type Item = ToastInput & { id: number };
const Ctx = React.createContext<{ push: (t: ToastInput) => void } | null>(
  null);

export function useToast() {
  const c = React.useContext(Ctx);
  if (!c) throw new Error("useToast needs a ToastProvider");
  return c;
}

const bar: Record<Tone, string> = { neutral: "bg-app-text-3",
  ok: "bg-app-ok", warn: "bg-app-warn", bad: "bg-app-bad",
  info: "bg-app-info", mark: "bg-app-mark" };

function ToastCard({ t, dismissLabel, onDone }: { t: Item;
  dismissLabel: string; onDone: (id: number) => void }) {
  const [hold, setHold] = React.useState(false);
  React.useEffect(() => {
    if (hold) return;
    const h = setTimeout(() => onDone(t.id), 5000);
    return () => clearTimeout(h);
  }, [hold, t.id, onDone]);
  return <div onMouseEnter={() => setHold(true)}
    onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)}
    onBlur={() => setHold(false)} className={
      "app-pop pointer-events-auto flex w-full max-w-sm items-start gap-3 "
      + "overflow-hidden rounded-app-card bg-app-surface p-4 "
      + "shadow-app-float"}>
    <span aria-hidden className={cn("mt-1 h-4 w-1 shrink-0 rounded-full",
      bar[t.tone ?? "neutral"])} />
    <div className="min-w-0 flex-1">
      <p className="app-t-label">{t.title}</p>
      {t.body ? <p className="app-t-small mt-0.5">{t.body}</p> : null}
      {t.action ? <button type="button" onClick={() => {
        t.action?.onClick(); onDone(t.id); }}
        className={"app-focus mt-2 min-h-11 text-[0.8125rem] "
          + "font-medium underline underline-offset-4"}>
        {t.action.label}</button> : null}
    </div>
    <button type="button" aria-label={dismissLabel}
      onClick={() => onDone(t.id)} className={
        "app-focus -m-2 grid size-11 shrink-0 place-items-center "
        + "rounded-app-control text-app-text-2 hover:bg-app-sunken"}>
      <X size={16} aria-hidden /></button>
  </div>;
}

/** Short notices, announced politely, bottom-centre on a phone. */
export function ToastProvider({ children, dismissLabel }:
  { children: React.ReactNode; dismissLabel: string }) {
  const [items, setItems] = React.useState<Item[]>([]);
  const n = React.useRef(0);
  const done = React.useCallback((id: number) =>
    setItems((l) => l.filter((x) => x.id !== id)), []);
  const push = React.useCallback((t: ToastInput) =>
    setItems((l) => [...l.slice(-2), { ...t, id: ++n.current }]), []);
  const value = React.useMemo(() => ({ push }), [push]);
  return <Ctx.Provider value={value}>
    {children}
    <div role="region" aria-live="polite" className={
      "pointer-events-none fixed inset-x-0 bottom-0 z-50 flex flex-col "
      + "items-center gap-2 p-4 md:items-end"}>
      {items.map((t) => <ToastCard key={t.id} t={t}
        dismissLabel={dismissLabel} onDone={done} />)}
    </div>
  </Ctx.Provider>;
}
