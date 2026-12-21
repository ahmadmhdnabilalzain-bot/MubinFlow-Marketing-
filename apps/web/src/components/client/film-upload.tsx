"use client";
// The control that sends a client's film (or sound, or picture) to
// storage by the address the server gives, with its progress shown and
// any refusal in the server's own words (4wj).
import { useState } from "react";
import { type Locale } from "../../i18n/config";
import { num } from "../../lib/format";
import { browserSeams, sendFilm } from "../../lib/film-upload";

const ACCEPT = ".mp4,.mov,.m4v,.webm,.mkv,.avi,.mp3,.m4a,.wav,"
  + ".png,.jpg,.jpeg,.gif,.webp";

export type FilmWords = { choose: string; sending: string; done: string;
  hint: string };
const fill = (s: string, v: Record<string, string | number>) =>
  Object.entries(v).reduce((t, [k, x]) => t.replace(`{${k}}`, String(x)), s);
const MB = 1024 * 1024;
const GB = MB * 1024;
const size = (l: Locale, n: number) => n >= GB
  ? `${num(l, n / GB, 1)} GB` : `${num(l, n / MB, 1)} MB`;

export function FilmUpload({ words, base = "", locale = "en" }: {
  words: FilmWords; base?: string; locale?: Locale }) {
  const [pct, setPct] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  async function pick(file: File | undefined) {
    if (!file) return;
    setName(file.name); setNote(null); setPct(0);
    const r = await sendFilm(file, browserSeams(base), (sent, total) =>
      setPct(Math.min(100, Math.floor(100 * sent / Math.max(1, total)))));
    setPct(null);
    setNote(r.ok ? { ok: true, text: fill(words.done, { name,
      size: size(locale, r.size) }) } : { ok: false, text: r.why });
  }
  return <div className="grid gap-2">
    <input type="file" aria-label={words.choose}
      className="w-full min-w-0 max-w-full py-2"
      accept={ACCEPT}
      disabled={pct !== null}
      onChange={(e) => void pick(e.target.files?.[0])} />
    <p className="text-xs text-ink-2">{words.hint}</p>
    {pct !== null ? <div role="status" className="grid gap-1 text-sm">
      <span>{fill(words.sending, { name, pct })}</span>
      <progress max={100} value={pct} aria-valuenow={pct} /></div> : null}
    {note ? <p role={note.ok ? "status" : "alert"}
      className={note.ok ? "text-sm" : "text-sm text-danger"}>
      {note.text}</p> : null}
  </div>;
}
