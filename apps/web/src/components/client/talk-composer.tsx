"use client";
// The box a client writes in. Words are kept on the device until the
// server has them, under the same id, so a dropped line, a reload or a
// second press never loses or doubles a message; what could not be sent
// goes by itself when the line is back.
import {
  useCallback, useEffect, useRef, useState, type FormEvent,
} from "react";
import { sendTalk } from "../../app/client/talk/actions";
import { flush, queue, queued, type Out } from "../../lib/talk-outbox";
import type { TalkWords } from "../../lib/talk-words";
import { Button, Textarea } from "../app";

export type Sent = { id: string; text: string };
type Draft = { id: string; text: string };

/** How often words that could not be sent are tried again. */
const RETRY_MS = 3_000;
const keyOf = (talk: string) => `mf-talk:${talk}`;
const empty = (): Draft => ({ id: crypto.randomUUID(), text: "" });

function held(talk: string): Draft | null {
  try {
    const raw = window.localStorage.getItem(keyOf(talk));
    return raw ? JSON.parse(raw) as Draft : null;
  } catch (e) {
    console.warn("the kept words could not be read", e);
    return null;
  }
}
const hold = (talk: string, d: Draft | null) => {
  try {
    if (d?.text) window.localStorage.setItem(keyOf(talk),
      JSON.stringify(d));
    else window.localStorage.removeItem(keyOf(talk));
  } catch (e) { console.warn("the words could not be kept", e); }
};

// a browser that will not store keeps them for as long as it is open
const memory = new Map<string, string>();
const disk = {
  getItem(k: string) {
    try { return window.localStorage.getItem(k) ?? memory.get(k) ?? null; }
    catch (e) { console.warn(e); return memory.get(k) ?? null; }
  },
  setItem(k: string, v: string) {
    try { window.localStorage.setItem(k, v); }
    catch (e) { console.warn(e); memory.set(k, v); }
  },
  removeItem(k: string) {
    memory.delete(k);
    try { window.localStorage.removeItem(k); }
    catch (e) { console.warn(e); }
  },
};

type Sending = { talk: string; onSending(s: Sent | null): void;
  onSent(): Promise<void>; back(text: string): void };

/** The words waiting to be taken, sent until they are. */
function useOutbox({ talk, onSending, onSent, back }: Sending) {
  const [waiting, setWaiting] = useState<Out[]>([]);
  const [lost, setLost] = useState(false);
  const busy = useRef(false);
  const pump = useCallback(async () => {
    const first = queued(disk, talk)[0];
    if (busy.current || !first) return;
    busy.current = true;
    onSending(first);
    const out = await flush(disk, talk, async (id, text) => {
      const r = await sendTalk(talk, id, text);
      // the action left the page before it could answer
      if (!r) throw new Error("no answer");
      return r;
    });
    busy.current = false;
    onSending(null);
    setWaiting(queued(disk, talk));
    setLost(out.lost);
    for (const r of out.refused) back(r.text);
    // nobody is connected to answer: the page says so in its words
    if (out.refused.some((r) => r.code === "unavailable")) {
      window.location.assign(
        `${window.location.pathname}?e=unavailable`);
    }
    if (!out.lost) await onSent();
  }, [talk, onSending, onSent, back]);
  useEffect(() => {
    setWaiting(queued(disk, talk));
    void pump();
    const again = () => void pump();
    const timer = setInterval(again, RETRY_MS);
    window.addEventListener("online", again);
    return () => {
      clearInterval(timer);
      window.removeEventListener("online", again);
    };
  }, [talk, pump]);
  const add = (o: Out) => {
    queue(disk, talk, o);
    void pump();
  };
  return { waiting: lost ? waiting : [], add };
}

export function TalkComposer({ talk, words, button, initial = "",
  label, inputId, sendTestId, onSending, onSent }: {
  talk: string; words: TalkWords; button?: string | undefined;
  /** Words the server kept from a refused send. */
  initial?: string | undefined;
  /** A visible label and the ids the page knows its box by. */
  label?: string | undefined; inputId?: string | undefined;
  sendTestId?: string | undefined;
  onSending(s: Sent | null): void; onSent(): Promise<void> }) {
  const [draft, setDraft] = useState<Draft>({ id: "", text: initial });
  const [bad, setBad] = useState(false);
  useEffect(() => setDraft(held(talk)
    ?? { ...empty(), text: initial }), [talk, initial]);
  const type = (text: string) => {
    const next = { id: draft.id || crypto.randomUUID(), text };
    setDraft(next);
    hold(talk, next);
  };
  // refused words come back to the box, the unsent ones first
  const back = useCallback((text: string) => {
    setDraft((d) => {
      const next = { id: crypto.randomUUID(),
        text: [text, d.text].filter(Boolean).join("\n") };
      hold(talk, next);
      return next;
    });
    setBad(true);
  }, [talk]);
  const outbox = useOutbox({ talk, onSending, onSent, back });
  function send(e: FormEvent) {
    e.preventDefault();
    const now = { id: draft.id || crypto.randomUUID(),
      text: draft.text.trim() };
    if (!now.text) return;
    setBad(false);
    setDraft(empty());
    hold(talk, null);
    outbox.add(now);
  }
  return <form onSubmit={send} className="grid gap-2"
    data-testid="talk-form">
    {label ? <label htmlFor={inputId} className="app-t-label">{label}
    </label> : null}
<<<<<<< HEAD
    <WordGuard kind="chat">
      <Textarea id={inputId} name="text" dir="auto" required
        value={draft.text} onChange={(e) => type(e.target.value)}
        aria-label={label ?? words.say} placeholder={words.say} />
    </WordGuard>
||||||| merged common ancestors
    <WordGuard>
      <Textarea id={inputId} name="text" dir="auto" required
        value={draft.text} onChange={(e) => type(e.target.value)}
        aria-label={label ?? words.say} placeholder={words.say} />
    </WordGuard>
=======
    <Textarea id={inputId} name="text" dir="auto" required
      value={draft.text} onChange={(e) => type(e.target.value)}
      aria-label={label ?? words.say} placeholder={words.say} />
>>>>>>> origin/claude/w-fourth-join
    {bad ? <p role="alert" className="app-t-small text-app-bad">
      {words.notSent}</p> : null}
    {outbox.waiting.length > 0 ? <div role="status" className="grid gap-1"
      data-testid="talk-unsent">
      <p className="app-t-small">{words.offline}</p>
      {outbox.waiting.map((o) => <p key={o.id} dir="auto"
        className="app-t-small whitespace-pre-line">{o.text}</p>)}
    </div> : null}
    <Button type="submit"
      data-testid={sendTestId ?? "talk-send"}>
      {button ?? words.send}</Button>
  </form>;
}
