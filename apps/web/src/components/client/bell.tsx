"use client";
// The bell: what the client has been told, with the unread count
// (LEDGER 4qu). It sits in the header of the client pages. It reads
// the same client API a mobile app reads, and marks all read when it
// is opened. `initial` lets a page render it with numbers already in.
import { useCallback, useEffect, useRef, useState } from "react";
import { Bell as BellIcon } from "lucide-react";
import { withBase } from "../../lib/base-path";
import { uiWords, type NotifyLang } from "../../lib/notify-words";

export type BellItem = { id: string; kind: string; title: string;
  body: string; url: string; at: string; read: boolean };
type Data = { unread: number; items: BellItem[] };
const api = (p: string) => withBase(`/api/v1${p}`);
const EVERY = 60_000;

export function Bell({ lang, initial }: { lang: NotifyLang;
  initial?: Data }) {
  const w = uiWords(lang);
  const [data, setData] = useState<Data>(initial
    ?? { unread: 0, items: [] });
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    try {
      const r = await fetch(api("/notifications"));
      if (r.ok) setData(await r.json() as Data);
    } catch { /* offline: keep what is shown */ }
  }, []);

  useEffect(() => {
    void load();
    const t = setInterval(load, EVERY);
    const see = () => { if (!document.hidden) void load(); };
    document.addEventListener("visibilitychange", see);
    return () => { clearInterval(t);
      document.removeEventListener("visibilitychange", see); };
  }, [load]);

  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc); };
  }, [open]);

  async function toggle() {
    const next = !open;
    setOpen(next);
    if (next && data.unread > 0) {
      await fetch(api("/notifications/read"), { method: "POST",
        headers: { "content-type": "application/json",
          "x-requested-with": "mf" } }).catch(() => undefined);
      setData((d) => ({ unread: 0, items: d.items.map((i) =>
        ({ ...i, read: true })) }));
    }
  }
  const label = data.unread > 0
    ? `${w.bell}, ${w.unread(data.unread)}` : w.bell;
  return (
    <div ref={box} className="relative" data-bell={data.unread}>
      <button type="button" onClick={toggle} aria-label={label}
        aria-expanded={open}
        className="relative inline-flex min-h-11 min-w-11 items-center
          justify-center rounded-xl text-ink-2 hover:bg-wash">
        <BellIcon size={20} aria-hidden />
        {data.unread > 0 && <span aria-hidden className="absolute end-1
          top-1 min-w-5 rounded-full bg-accent px-1 text-center
          text-[11px] leading-5 text-accent-ink">{data.unread > 9
          ? "9+" : data.unread}</span>}
      </button>
      {open && <div role="dialog" aria-label={w.bell} className="absolute
        end-0 z-20 mt-2 w-80 max-w-[90vw] rounded-2xl border border-line
        bg-card p-2 shadow-[0_24px_60px_-24px_rgba(8,8,10,0.08)]">
        {data.items.length === 0
          ? <p className="p-3 text-sm text-ink-2">{w.none}</p>
          : <ul className="max-h-96 overflow-auto">
            {data.items.map((i) => <li key={i.id}>
              <a href={i.url} className={"block rounded-xl p-3 "
                + "hover:bg-wash " + (i.read ? "" : "font-medium")}>
                <span className="block text-sm text-ink">{i.title}</span>
                <span className="block text-[13px] text-ink-2">
                  {i.body}</span>
              </a></li>)}
          </ul>}
      </div>}
    </div>
  );
}
