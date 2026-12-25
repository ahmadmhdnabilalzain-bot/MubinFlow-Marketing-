"use client";
// The client's own pictures and films for the ads, from a computer or a
// phone: sent straight to storage, checked, and judged for the platforms
// ticked on the form. The input has no name, so the form never sends it.
import { useState } from "react";
import { browserSeams, sendFilm } from "../../../lib/film-upload";
import { fill } from "../../../lib/fill";

export type FileWords = { filesTop: string; filesAdd: string;
  filesSending: string; filesDone: string };

const ACCEPT = "image/jpeg,image/png,video/mp4,video/quicktime";

export function AdFiles({ base, w }: { base: string; w: FileWords }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [lines, setLines] = useState<{ ok: boolean; text: string }[]>([]);
  async function pick(input: HTMLInputElement) {
    const file = input.files?.[0];
    if (!file) return;
    const platforms = [...(input.form?.querySelectorAll<HTMLInputElement>(
      "input[name=platform]:checked") ?? [])].map((b) => b.value);
    setBusy(fill(w.filesSending, { name: file.name, pct: 0 }));
    const r = await sendFilm(file, browserSeams(base), (sent, total) =>
      setBusy(fill(w.filesSending, { name: file.name,
        pct: Math.min(100, Math.floor(100 * sent / Math.max(1, total))) })),
    { use: "ad-media", platforms });
    setBusy(null); input.value = "";
    setLines((had) => [...had, ...(r.ok
      ? [{ ok: true, text: fill(w.filesDone, { name: file.name }) },
        ...(r.unfit ?? []).map((text) => ({ ok: false, text }))]
      : [{ ok: false, text: r.why }])]);
  }
  return <div className="grid gap-2" data-testid="ad-files">
    <p className="m-0">{w.filesTop}</p>
    <input type="file" aria-label={w.filesAdd} accept={ACCEPT}
      disabled={busy !== null} className="w-full min-w-0 max-w-full py-2"
      onChange={(e) => void pick(e.currentTarget)} />
    {busy ? <p role="status" className="app-t-small m-0">{busy}</p> : null}
    {lines.map((l, i) => <p key={i} dir="auto"
      role={l.ok ? "status" : "alert"} className="app-t-small m-0">
      {l.text}</p>)}
  </div>;
}
