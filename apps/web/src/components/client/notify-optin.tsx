"use client";
// A small, clear opt-in to notifications on this device (LEDGER 4qu).
// The account page's owner places it; it asks only when pressed,
// never on load. It subscribes this browser to the app's own worker
// and tells the client API, which keeps it for the signed-in client.
import { useEffect, useState } from "react";
import { withBase } from "../../lib/base-path";
import { Button } from "../ui/button";
import { uiWords, type NotifyLang } from "../../lib/notify-words";

type State = "checking" | "off" | "wait" | "on" | "denied"
  | "unsupported";
const api = (p: string) => withBase(`/api/v1${p}`);
const json = { "content-type": "application/json",
  "x-requested-with": "mf" };

const keyBytes = (b64: string) => {
  const raw = atob(b64.replace(/-/g, "+").replace(/_/g, "/")
    .padEnd(Math.ceil(b64.length / 4) * 4, "="));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
};

async function subscribe(lang: NotifyLang): Promise<string | null> {
  const k = await fetch(api("/devices/push/key"));
  if (!k.ok) return null;
  const { key } = await k.json() as { key: string };
  const reg = await navigator.serviceWorker.ready;
  const sub = await reg.pushManager.subscribe({ userVisibleOnly: true,
    applicationServerKey: keyBytes(key) });
  const j = sub.toJSON() as { endpoint: string;
    keys: { p256dh: string; auth: string } };
  const r = await fetch(api("/devices/push"), { method: "POST",
    headers: json, body: JSON.stringify({ kind: "web", lang,
      endpoint: j.endpoint, keys: j.keys }) });
  if (!r.ok) return null;
  return ((await r.json()) as { id: string }).id;
}

async function unsubscribe(id: string | null) {
  const reg = await navigator.serviceWorker.ready;
  const sub = await reg.pushManager.getSubscription();
  await sub?.unsubscribe();
  if (id) await fetch(api(`/devices/push/${id}`), { method: "DELETE",
    headers: json });
}

const supported = () => "serviceWorker" in navigator
  && "PushManager" in window && "Notification" in window;

export function NotifyOptIn({ lang }: { lang: NotifyLang }) {
  const w = uiWords(lang);
  const [state, setState] = useState<State>("checking");
  const [id, setId] = useState<string | null>(null);
  useEffect(() => {
    if (!supported()) { setState("unsupported"); return; }
    if (Notification.permission === "denied") { setState("denied"); return; }
    navigator.serviceWorker.ready.then((r) => r.pushManager
      .getSubscription()).then((s) => setState(s ? "on" : "off"),
      () => setState("off"));
  }, []);
  async function turnOn() {
    setState("wait");
    try {
      if (await Notification.requestPermission() !== "granted") {
        setState("denied"); return;
      }
      const saved = await subscribe(lang);
      setId(saved);
      setState(saved ? "on" : "off");
    } catch { setState("off"); }
  }
  async function turnOff() {
    setState("wait");
    try { await unsubscribe(id); } catch { /* still off for us */ }
    setState("off");
  }
  if (state === "checking") return null;
  const note = state === "denied" ? w.denied
    : state === "unsupported" ? w.unsupported : null;
  return (
    <section aria-label={w.bell} data-notify-optin={state}
      className="rounded-2xl border border-line bg-card p-4">
      <p className="mb-3 text-sm text-ink">{w.ask}</p>
      {note ? <p role="status" className="text-sm text-ink-2">{note}</p>
        : (
          <Button type="button" variant={state === "on" ? "quiet" : "solid"}
            disabled={state === "wait"} aria-pressed={state === "on"}
            onClick={state === "on" ? turnOff : turnOn}>
            {state === "wait" ? w.wait : state === "on" ? w.on : w.off}
          </Button>)}
    </section>
  );
}
