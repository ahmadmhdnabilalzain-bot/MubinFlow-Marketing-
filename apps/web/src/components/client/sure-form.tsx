"use client";
// A button that agrees to something. With no connection it says it was
// not sent and waits for the person to press again.
import { useState, type FormEvent, type ReactNode } from "react";
import { answer, press } from "../../lib/press";
import { Button } from "../app";

export function SureForm({ send, action, again, button, testId, block,
  children }: {
  send: (f: FormData) =>
    Promise<{ ok: boolean; code?: string | undefined }>;
  /** The form as posted by a page with no script. */
  action: (f: FormData) => Promise<void>;
  again: string; button: string; testId: string; block?: boolean;
  children?: ReactNode }) {
  const [state, setState] = useState<"ready" | "going" | "lost">("ready");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setState("going");
    const out = await press(() => send(data));
    if (!out.sent) return setState("lost");
    answer(out.code);
  }
  return <form onSubmit={submit} action={action} className="grid gap-1">
    {children}
    {state === "lost" ? <p role="alert" className="app-t-small text-app-bad"
      data-testid="press-again">{again}</p> : null}
    <Button type="submit" block={block} data-testid={testId}
      disabled={state === "going"}>{button}</Button>
  </form>;
}
