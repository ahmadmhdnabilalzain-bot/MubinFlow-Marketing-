"use client";
// A form whose words and files are never lost: what is typed is held on
// the device, and what could not be sent goes by itself when the service
// is back (LEDGER 5bz). Without script it posts as any form does.
import {
  useCallback, useEffect, useRef, useState, type FormEvent,
  type ReactNode,
} from "react";
import { deviceBox } from "../../lib/device-box";
import { drain, type Kept } from "../../lib/kept-send";
import { answer, fileChosen } from "../../lib/press";
import type { TalkWords } from "../../lib/talk-words";
import { Button } from "../app";

const RETRY_MS = 3_000;
type Sent = { ok: boolean; code?: string | undefined };
type Props = { id: string; words: TalkWords; button: string;
  send: (f: FormData) => Promise<Sent>;
  action?: (f: FormData) => Promise<void>;
  /** Stays on the page; otherwise it is read again with the answer. */
  stay?: boolean; variant?: "secondary"; block?: boolean; testId?: string;
  className?: string; children: ReactNode };

const TYPED = "textarea[name], input[name]:not([type=hidden])"
  + ":not([type=file])";
const fields = (form: HTMLFormElement) =>
  [...form.querySelectorAll<HTMLInputElement>(TYPED)];
const draftKey = (id: string) => `mf-draft:${id}`;

/** What is half typed comes back after a reload. */
function useDraft(id: string) {
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(draftKey(id));
      const held = raw ? JSON.parse(raw) as Record<string, string> : {};
      for (const f of fields(form.current!)) f.value ||= held[f.name] ?? "";
    } catch (e) { console.warn(e); }
  }, [id]);
  const hold = () => {
    const all = fields(form.current!).map((f) => [f.name, f.value]);
    try {
      localStorage.setItem(draftKey(id),
        JSON.stringify(Object.fromEntries(all)));
    } catch (e) { console.warn(e); }
  };
  const forget = useCallback(() => {
    try { localStorage.removeItem(draftKey(id)); }
    catch (e) { console.warn(e); }
  }, [id]);
  return { form, hold, forget };
}

function toForm(x: Kept) {
  const f = new FormData();
  for (const [name, value] of x.fields) f.append(name, value);
  f.set("id", x.id);
  return f;
}

/** A chosen file is not on the device yet: leaving asks first. */
function useFileWarning(form: { current: HTMLFormElement | null }) {
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (fileChosen(form.current)) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [form]);
}

export function KeptForm(p: Props) {
  const { id, send, stay } = p;
  const { form, hold, forget } = useDraft(id);
  const [waiting, setWaiting] = useState<Kept[]>([]);
  const [refused, setRefused] = useState(false);
  const busy = useRef(false);
  const [going, setGoing] = useState(false);
  useFileWarning(form);
  const pump = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    const box = deviceBox(id);
    const out = await drain(box, async (x) => {
      const r = await send(toForm(x));
      // the action left the page before it could answer
      if (!r) throw new Error("no answer");
      return r;
    });
    busy.current = false;
    setWaiting(out.lost ? await box.all() : []);
    if (out.refused.length > 0) setRefused(true);
    else if (out.sent > 0) forget();
    if (!stay && out.sent + out.refused.length > 0) answer(out.refused[0]);
  }, [id, send, stay, forget]);
  useEffect(() => {
    void pump();
    const again = () => void pump();
    const timer = setInterval(again, RETRY_MS);
    window.addEventListener("online", again);
    return () => {
      clearInterval(timer);
      window.removeEventListener("online", again);
    };
  }, [pump]);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = [...new FormData(e.currentTarget)];
    // a second press while the first is on its way adds nothing
    setGoing(true);
    setRefused(false);
    await deviceBox(id).put({ id: crypto.randomUUID(), fields: data });
    if (stay) { form.current?.reset(); forget(); }
    await pump();
    setGoing(false);
  }
  return <form ref={form} onSubmit={submit} onInput={hold}
    action={p.action} className={p.className}>
    {p.children}
    {refused ? <p role="alert" className="app-t-small text-app-bad">
      {p.words.notSent}</p> : null}
    {waiting.length > 0 ? <div role="status" className="grid gap-1"
      data-testid="kept-unsent">
      <p className="app-t-small">{p.words.offline}</p>
      {waiting.map((x) => <p key={x.id} dir="auto" className="app-t-small">
        {x.fields.flatMap(([n, v]) => typeof v !== "string" ? [v.name]
          : n === "text" ? [v] : []).filter(Boolean).join(" · ")}</p>)}
    </div> : null}
    <Button type="submit" variant={p.variant} block={p.block}
      data-testid={p.testId} disabled={going}>
      {p.button}</Button>
  </form>;
}
