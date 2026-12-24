"use client";
// A button that agrees to something. With no connection it says it was
// not sent and waits for the person to press again.
import { useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { withoutBase } from "../../lib/base-path";
import { press, told } from "../../lib/press";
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
  const router = useRouter();
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setState("going");
    const out = await press(() => send(data));
    if (!out.sent) return setState("lost");
    // in place: what is being typed beside this button stays
    const u = told(window.location.href, out.code);
    router.replace(withoutBase(u.pathname) + u.search, { scroll: false });
    setState("ready");
  }
  return <form onSubmit={submit} action={action} className="grid gap-1">
    {children}
    {state === "lost" ? <p role="alert" className="app-t-small text-app-bad"
      data-testid="press-again">{again}</p> : null}
    <Button type="submit" block={block} data-testid={testId}
      disabled={state === "going"}>{button}</Button>
  </form>;
}
