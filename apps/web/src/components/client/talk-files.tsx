"use client";
// The files of the intake chat, sent without leaving the page; the
// live talk above shows what stands.
import { useEffect, useRef, useState, type FormEvent } from "react";
import { uploadTalk } from "../../app/client/talk/actions";
import type { TalkWords } from "../../lib/talk-words";
import { Button, Textarea } from "../app";

export function TalkFiles({ talk, words, labels }: { talk: string;
  words: TalkWords;
  labels: { files: string; say: string; upload: string } }) {
  const form = useRef<HTMLFormElement>(null);
  const [state, setState] = useState<"ready" | "going" | "bad">("ready");
  const id = useRef("");
  // until the page is awake a press would leave it, the files unsent
  const [awake, setAwake] = useState(false);
  useEffect(() => setAwake(true), []);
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
    <Textarea name="text" dir="auto" aria-label={labels.say} />
    {state === "bad" ? <p role="alert"
      className="app-t-small text-app-bad">{words.notSent}</p> : null}
    <Button type="submit" variant="secondary"
      disabled={!awake || state === "going"}>
      {state === "going" ? words.sending : labels.upload}</Button>
  </form>;
}
