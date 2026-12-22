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
  messageHint: string; send: string };

/** The support form. A signed-in client's e-mail is theirs and stays
 * read-only; their orders are offered; a visitor gives an e-mail. */
export function SupportForm({ w, email, orders, error }: { w: FormWords;
  email: string | null; orders: string[]; error: string | null }) {
  return <form action={sendSupport} className="grid gap-4"
    data-testid="support-form">
    <Field id="topic" label={w.topic}>
      <select name="topic" required defaultValue="" className={SELECT}>
        <option value="" disabled>{w.topicPick}</option>
        {Object.entries(w.topics).map(([k, v]) =>
          <option key={k} value={k}>{v}</option>)}
      </select>
    </Field>
    {orders.length > 0 ? <Field id="order" label={w.order}>
      <select name="order" defaultValue="" className={SELECT}>
        <option value="">{w.orderNone}</option>
        {orders.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </Field> : null}
    <Field id="email" label={w.email}
      hint={email ? w.emailSaved : w.emailHint}
      {...(error === "bad-email" ? { error: w.emailHint } : {})}>
      <Input name="email" type="email" dir="ltr" autoComplete="email"
        required {...(email ? { defaultValue: email, readOnly: true }
          : {})} className={cn(email && "text-app-text-2")} />
    </Field>
    <WordGuard kind="support">
      <Field id="message" label={w.message} hint={w.messageHint}>
        <Textarea name="message" required dir="auto" />
      </Field>
    </WordGuard>
    <Button type="submit" size="lg" block>{w.send}</Button>
  </form>;
}
