"use client";
import { useActionState } from "react";
import { Button, Field, Input, Textarea } from "../../components/app";
import { cn } from "../../lib/cn";
import { sendSupport } from "./actions";
import { WordGuard }
  from "../../components/client/word-guard";

const SELECT = "app-focus min-h-11 w-full rounded-app-control bg-app-surface "
  + "px-3.5 text-[0.9375rem] text-app-ink shadow-app-ring-strong "
  + "hover:shadow-app-ring-hover focus-visible:shadow-app-ring-focus "
  + "focus-visible:outline-none ar:text-[1.0625rem]";

export type FormWords = { topic: string; topicPick: string;
  topics: Record<string, string>; order: string; orderNone: string;
  email: string; emailHint: string; emailSaved: string; message: string;
  messageHint: string; send: string; errors: Record<string, string> };

/** The support form; what was written stays after a refusal.
 * A signed-in client's e-mail is theirs and stays
 * read-only; their orders are offered; a visitor gives an e-mail. */
export function SupportForm({ w, email, orders, error, typed }: {
  w: FormWords; email: string | null; orders: string[];
  error: string | null; typed?: Record<string, string> }) {
  const [state, act] = useActionState(sendSupport,
    { error, values: typed ?? {} });
  const v = state.values;
  const why = state.error
    ? w.errors[state.error] ?? w.errors["other"] : null;
  return <form action={act} className="grid gap-4"
    key={JSON.stringify(v)} data-testid="support-form">
    {why ? <p role="alert" className="app-t-small text-app-bad">
      {why}</p> : null}
    <Field id="topic" label={w.topic}>
      <select name="topic" required defaultValue={v["topic"] ?? ""}
        className={SELECT}>
        <option value="" disabled>{w.topicPick}</option>
        {Object.entries(w.topics).map(([k, v]) =>
          <option key={k} value={k}>{v}</option>)}
      </select>
    </Field>
    {orders.length > 0 ? <Field id="order" label={w.order}>
      <select name="order" defaultValue={v["order"] ?? ""}
        className={SELECT}>
        <option value="">{w.orderNone}</option>
        {orders.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </Field> : null}
    <Field id="email" label={w.email}
      hint={email ? w.emailSaved : w.emailHint}
      {...(state.error === "bad-email" ? { error: w.emailHint } : {})}>
      <Input name="email" type="email" dir="ltr" autoComplete="email"
        required readOnly={!!email} defaultValue={email ?? v["email"] ?? ""}
        className={cn(email && "text-app-text-2")} />
    </Field>
    <WordGuard kind="support">
      <Field id="message" label={w.message} hint={w.messageHint}>
        <Textarea name="message" required dir="auto"
          defaultValue={v["message"] ?? ""} />
      </Field>
    </WordGuard>
    <Button type="submit" size="lg" block>{w.send}</Button>
  </form>;
}
