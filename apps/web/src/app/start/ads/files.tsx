"use client";
// The client's own pictures and films for the ads, from a computer or a
// phone: sent straight to storage, checked, and judged for the platforms
// ticked on the form. The input has no name, so the form never sends it.
import { useState } from "react";
import { browserSeams, sendFilm } from "../../../lib/film-upload";
import { fill } from "../../../lib/fill";
import { Button } from "../../../components/app/button";

export type FileWords = { filesTop: string; filesAdd: string;
  filesSending: string; filesDone: string; logoAdd: string;
  filmAdd: string };

const ACCEPT = "image/jpeg,image/png,video/mp4,video/quicktime";

export function AdFiles({ base, w, logo }: { base: string; w: FileWords;
  /** Also asks for the logo and the film file, which only YouTube
   * uses. */
  logo: boolean }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [lines, setLines] = useState<{ ok: boolean; text: string }[]>([]);
  async function pick(input: HTMLInputElement,
    use: "ad-media" | "ad-logo" | "ad-film") {
    const file = input.files?.[0];
    if (!file) return;
    const platforms = [...(input.form?.querySelectorAll<HTMLInputElement>(
      "input[name=platform]:checked") ?? [])].map((b) => b.value);
    setBusy(fill(w.filesSending, { name: file.name, pct: 0 }));
    const r = await sendFilm(file, browserSeams(base), (sent, total) =>
      setBusy(fill(w.filesSending, { name: file.name,
        pct: Math.min(100, Math.floor(100 * sent / Math.max(1, total))) })),
    { use, platforms });
    setBusy(null); input.value = "";
    setLines((had) => [...had, ...(r.ok
      ? [{ ok: true, text: fill(w.filesDone, { name: file.name }) },
        ...(r.unfit ?? []).map((text) => ({ ok: false, text }))]
      : [{ ok: false, text: r.why }])]);
  }
  const pickers = [["ad-media", w.filesAdd, ACCEPT], ...logo ? [
    ["ad-logo", w.logoAdd, "image/jpeg,image/png"],
    ["ad-film", w.filmAdd, "video/mp4,video/quicktime"]] : []] as
    ["ad-media" | "ad-logo" | "ad-film", string, string][];
  return <div className="grid gap-2" data-testid="ad-files">
    <p className="m-0">{w.filesTop}</p>
    {pickers.map(([use, label, accept]) =>
      <Button key={use} asChild variant="secondary" block>
        <label className={"whitespace-normal py-2 text-center "
          + "focus-within:outline-2 focus-within:outline-offset-2 "
          + (busy !== null ? "pointer-events-none opacity-45" : "")}>
          {label}
          <input type="file" accept={accept} disabled={busy !== null}
            className="sr-only"
            onChange={(e) => void pick(e.currentTarget, use)} />
        </label>
      </Button>)}
    {busy ? <p role="status" className="app-t-small m-0">{busy}</p> : null}
    {lines.map((l, i) => <p key={i} dir="auto"
      role={l.ok ? "status" : "alert"} className="app-t-small m-0">
      {l.text}</p>)}
  </div>;
}
