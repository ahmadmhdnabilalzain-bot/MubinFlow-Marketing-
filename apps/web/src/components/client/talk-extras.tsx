"use client";
// The first turn and the files of the intake chat: sent without
// leaving the page; the live talk above shows what stands.
import { useRef, useState, type FormEvent } from "react";
import { startTalk, uploadTalk } from "../../app/client/talk/actions";
import type { TalkWords } from "../../lib/talk-words";
import { Button, Textarea } from "../app";
import { WordGuard } from "./word-guard";

export function TalkStart({ talk, order, button, words }: {
  talk: string; order: string; button: string; words: TalkWords }) {
  const [state, setState] = useState<"ready" | "going" | "bad">("ready");
  const go = async () => {
    setState("going");
    try {
      const r = await startTalk(talk, order);
      if (!r.ok) throw new Error(r.code);
    } catch (e) {
      console.warn("not started", e);
      setState("bad");
    }
  };
  return <>{state === "bad" ? <p role="alert"
    className="app-t-small text-app-bad">{words.notSent}</p> : null}
  <Button type="button" onClick={go} disabled={state === "going"}
    data-testid="talk-start">{button}</Button></>;
}

export function TalkFiles({ talk, words, labels }: { talk: string;
  words: TalkWords;
  labels: { files: string; say: string; upload: string } }) {
  const form = useRef<HTMLFormElement>(null);
  const [state, setState] = useState<"ready" | "going" | "bad">("ready");
  const id = useRef("");
  async function send(e: FormEvent) {
    e.preventDefault();
    const data = new FormData(form.current!);
    id.current ||= crypto.randomUUID();
    data.set("id", id.current);
    data.set("talk", talk);
    setState("going");
    try {
      const r = await uploadTalk(data);
      if (!r.ok) throw new Error(r.code);
      id.current = "";
      form.current?.reset();
      setState("ready");
    } catch (err) {
      console.warn("files not sent", err);
      setState("bad");
    }
  }
  return <form ref={form} onSubmit={send} className="mt-2 grid gap-2">
    <input type="file" name="files" multiple required
      aria-label={labels.files}
      className="min-h-11 w-full min-w-0 text-sm" />
    <WordGuard kind="chat">
      <Textarea name="text" dir="auto" aria-label={labels.say} />
    </WordGuard>
    {state === "bad" ? <p role="alert"
      className="app-t-small text-app-bad">{words.notSent}</p> : null}
    <Button type="submit" variant="secondary" disabled={state === "going"}>
      {state === "going" ? words.sending : labels.upload}</Button>
  </form>;
}
