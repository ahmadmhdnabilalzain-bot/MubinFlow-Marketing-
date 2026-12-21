// The talent sign-up (LEDGER 4wc): /join/creator and /join/shooter.
// E-mail code first, then the form, then a thank-you page.
import Link from "next/link";
import { notFound } from "next/navigation";
import { Submit } from "../../../components/client/submit";
import { TalentForm } from "../../../components/join/talent-form";
import { Card, Field, Frame } from "../../../components/signup/frame";
import { ConfigError } from "../../../server/host";
import { signupWorld } from "../../../server/signup";
import { errorWords, PAGE } from "../../../lib/talent-words";
import { checkCode, sendCode } from "../actions";
import { Honeypot } from "../../../components/signup/honeypot";

// English only at launch (4wa): the title is not a message key, so no
// Arabic text is needed for it.
export const generateMetadata = async () => ({ title: "Join as talent" });
type Q = Record<string, string | undefined>;

export default async function Join({ params, searchParams }: {
  params: Promise<{ kind: string }>; searchParams: Promise<Q> }) {
  const { kind } = await params;
  if (kind !== "creator" && kind !== "shooter") notFound();
  const q = await searchParams;
  const words = PAGE[kind];
  let w: Awaited<ReturnType<typeof signupWorld>>;
  try { w = await signupWorld(); } catch (e) {
    return <Frame title={words.title} lead={words.lead}>
      <p role="alert">{e instanceof ConfigError ? e.message
        : "Sign-up is not ready."}</p></Frame>;
  }
  const step = q.step === "code" && q.proof ? "code"
    : q.step === "form" && q.email && q.proof ? "form" : "email";
  const scripted = process.env.NODE_ENV === "production" ? undefined
    : w.proof.sent.find((s) => s.proof === q.proof);
  const problem = errorWords(q.error);
  return <Frame title={words.title} lead={words.lead}
    step={{ n: step === "email" ? 1 : step === "code" ? 2 : 3, total: 3 }}>
    {problem ? <p role="alert" data-testid="problem" className={
      "app-t-label m-0 rounded-app-control bg-app-bad-wash px-4 py-3 "
      + "!text-app-bad shadow-app-ring"}>{problem}</p> : null}
    {step === "email" ? <Card>
      <form action={sendCode} className="flex flex-col gap-4">
        <Honeypot />
        <input type="hidden" name="kind" value={kind} />
        <Field id="email" label="Your e-mail address" type="email" required
          autoComplete="email" dir="ltr" />
        <Submit size="lg" block>Send me a code</Submit>
      </form></Card> : null}
    {step === "code" ? <Card>
      <form action={checkCode} className="flex flex-col gap-4">
        <Honeypot />
        <input type="hidden" name="kind" value={kind} />
        <input type="hidden" name="proof" value={q.proof} />
        <Field id="code" label="The code we sent you" inputMode="numeric"
          required autoComplete="one-time-code" dir="ltr" />
        {scripted ? <p className="app-t-caption" data-testid="scripted-note">
          Development code: {scripted.code}</p> : null}
        <Submit size="lg" block>Check the code</Submit>
      </form>
      <p className="app-t-small mt-4"><Link href={`/join/${kind}`}
        className="app-focus font-medium text-app-ink underline">
        Use another address</Link></p></Card> : null}
    {step === "form" ? <TalentForm kind={kind} email={q.email!}
      proof={q.proof!} /> : null}
  </Frame>;
}
