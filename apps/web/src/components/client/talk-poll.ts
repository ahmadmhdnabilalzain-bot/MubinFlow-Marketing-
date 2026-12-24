"use client";
// Asks, lightly, what stands in a talk, and counts its changes so the
// page can read itself again (no reload, nothing typed lost).
import { useCallback, useEffect, useRef, useState } from "react";
import { withBase } from "../../lib/base-path";
import type { DeskView } from "../../server/chat-desk";

const BUSY_MS = 2_000;
const IDLE_MS = 5_000;
export type Link = "ok" | "offline" | "signed-out";

export function useTalk(talk: string, first: DeskView) {
  const [view, setView] = useState(first);
  const [link, setLink] = useState<Link>("ok");
  const [changed, setChanged] = useState(0);
  const seen = useRef(first.version);
  const read = useCallback(async () => {
    try {
      const r = await fetch(withBase(
        `/client/talk?talk=${encodeURIComponent(talk)}`),
      { cache: "no-store", redirect: "manual" });
      if (r.status === 401 || r.type === "opaqueredirect") {
        setLink("signed-out");
        return;
      }
      if (!r.ok) throw new Error(`talk ${r.status}`);
      const next = await r.json() as DeskView;
      setLink("ok");
      setView(next);
      if (next.version !== seen.current) {
        seen.current = next.version;
        setChanged((n) => n + 1);
      }
    } catch (e) {
      console.warn("the talk could not be read", e);
      setLink("offline");
    }
  }, [talk]);
  const busy = view.busy;
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>, gone = false;
    const again = () => {
      timer = setTimeout(async () => {
        await read();
        if (!gone) again();
      }, busy ? BUSY_MS : IDLE_MS);
    };
    again();
    // a tab shown again, or a line back, asks at once
    const now = () => void read();
    window.addEventListener("online", now);
    const cut = () => setLink("offline");
    window.addEventListener("offline", cut);
    document.addEventListener("visibilitychange", now);
    return () => {
      gone = true;
      clearTimeout(timer);
      window.removeEventListener("online", now);
      window.removeEventListener("offline", cut);
      document.removeEventListener("visibilitychange", now);
    };
  }, [busy, read]);
  return { view, link, read, changed };
}
