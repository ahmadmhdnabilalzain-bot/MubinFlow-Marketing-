"use client";
// The box a client writes in. Words are kept on the device until the
// server has them, under the same id, so a dropped line or a second
// press never loses or doubles a message.
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { sendTalk } from "../../app/client/talk/actions";
import type { TalkWords } from "../../lib/talk-words";
import { Button, Textarea } from "../app";
import { WordGuard } from "./word-guard";

export type Sent = { id: string; text: string };
type Draft = { id: string; text: string };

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
  const [going, setGoing] = useState(false);
  const router = useRouter();
  useEffect(() => setDraft(held(talk)
    ?? { ...empty(), text: initial }), [talk, initial]);
  const type = (text: string) => {
    const next = { id: draft.id || crypto.randomUUID(), text };
    setDraft(next);
    hold(talk, next);
  };
  async function send(e: FormEvent) {
    e.preventDefault();
    const now = { id: draft.id || crypto.randomUUID(),
      text: draft.text.trim() };
    if (!now.text || going) return;
    setGoing(true);
    setBad(false);
    setDraft(empty());
    onSending(now);
    try {
      const r = await sendTalk(talk, now.id, now.text);
      // nobody is connected to answer: the page says so in its words
      if (r.code === "unavailable") router.replace(
        `${window.location.pathname}?e=unavailable`);
      if (!r.ok) throw new Error(r.code);
      hold(talk, null);
      await onSent();
    } catch (err) {
      // typed since? keep both, the unsent words first
      console.warn("not sent", err);
      setDraft((d) => {
        const back = { id: now.id,
          text: [now.text, d.text].filter(Boolean).join("\n") };
        hold(talk, back);
        return back;
      });
      setBad(true);
    } finally {
      onSending(null);
      setGoing(false);
    }
  }
  return <form onSubmit={send} className="grid gap-2"
    data-testid="talk-form">
    {label ? <label htmlFor={inputId} className="app-t-label">{label}
    </label> : null}
    <WordGuard kind="chat">
      <Textarea id={inputId} name="text" dir="auto" required
        value={draft.text} onChange={(e) => type(e.target.value)}
        aria-label={label ?? words.say} placeholder={words.say} />
    </WordGuard>
    {bad ? <p role="alert" className="app-t-small text-app-bad">
      {words.notSent}</p> : null}
    <Button type="submit" disabled={going} data-testid={sendTestId ?? "talk-send"}>
      {button ?? words.send}</Button>
  </form>;
}
