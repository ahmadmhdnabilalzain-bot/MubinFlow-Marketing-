import { Button } from "../../components/ui/button";
import {
  Card, Field, Frame, Problem,
} from "../../components/signup/frame";
import { signupWorld } from "../../server/signup";
import { checkCode, finish, sendCode } from "./actions";

export const metadata = { title: "Sign up" };
type Q = Record<string, string | undefined>;

export default async function SignUp({ searchParams }:
  { searchParams: Promise<Q> }) {
  const q = await searchParams;
  const w = await signupWorld();
  const step = q.step === "code" && q.proof ? "code"
    : q.step === "business" && q.email ? "business" : "email";
  const { terms, privacy } = w.texts;
  const scripted = w.proof.sent.find((s) => s.proof === q.proof);
  return <Frame title="Start with your e-mail"
    lead="We send a code to prove the address is yours.">
    {q.error ? <Problem message={q.error} /> : null}
    {step === "email" ? <Card>
      <form action={sendCode} className="flex flex-col gap-3">
        <Field id="email" label="Work e-mail" type="email" required
          autoComplete="email" />
        <Button type="submit">Send the code</Button>
      </form></Card> : null}
    {step === "code" ? <Card>
      <form action={checkCode} className="flex flex-col gap-3">
        <input type="hidden" name="proof" value={q.proof} />
        <Field id="code" label="The 6-digit code" inputMode="numeric"
          required autoComplete="one-time-code" />
        {scripted ? <p className="text-xs text-ink-3">Scripted mail: the
          code is <b data-testid="scripted-code">{scripted.code}</b>.</p>
          : null}
        <Button type="submit">Check the code</Button>
      </form></Card> : null}
    {step === "business" ? <Card>
      <form action={finish} className="flex flex-col gap-3">
        <input type="hidden" name="email" value={q.email} />
        <input type="hidden" name="terms" value={terms.version} />
        <input type="hidden" name="privacy" value={privacy.version} />
        <Field id="business" label="Your business's name" required />
        <p className="text-sm">Read the{" "}
          <a className="underline" href="#terms">terms</a> and the{" "}
          <a className="underline" href="#privacy">privacy notice</a>.</p>
        {[terms, privacy].map((t) => <details key={t.id} id={t.id}
          className="rounded-xl border border-line p-3 text-sm">
          <summary>{t.title} (version {t.version})</summary>
          {t.placeholder ? <p role="note" className="mt-2 font-medium">
            Placeholder text: the owner has not supplied this yet.</p>
            : null}
          <p dir="auto" className="mt-2 whitespace-pre-wrap">{t.body}</p>
        </details>)}
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" name="accept" required className="mt-1" />
          I accept the terms and the privacy notice shown above.
        </label>
        <Button type="submit">Continue</Button>
      </form></Card> : null}
  </Frame>;
}
