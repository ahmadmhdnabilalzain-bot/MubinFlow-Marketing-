// The details form of the talent sign-up (LEDGER 4wc): one form, the
// same account and payout fields for both kinds, the prices and the
// uploads that differ. English only at launch (4wa). A client
// component: when a check fails, what was typed stays (files cannot
// be kept by a browser, so they are asked for again).
"use client";
import { createContext, useActionState, useContext } from "react";
import { Submit } from "../client/submit";
import { Card, Field, Input, Textarea } from "../app";
import {
  ACCOUNT_ROWS, EMIRATES, PLATFORMS, SAMPLE_CATEGORIES, SAMPLE_ROWS,
  SHOOT_OPTIONS, UGC_OPTIONS,
} from "../../lib/talent-options";
import { submit, type State } from "../../app/join/actions";
import { errorWords } from "../../lib/talent-words";
import type { Kind } from "../../lib/talent";
import { Honeypot } from "../signup/honeypot";

type V = Record<string, string>;
const Typed = createContext<V>({});
/** A text field that shows what the person typed before a refusal. */
function Text({ id, label, ...p }: { id: string; label: string }
  & React.InputHTMLAttributes<HTMLInputElement>) {
  const v = useContext(Typed);
  return <Field id={id} label={label}>
    <Input name={id} defaultValue={v[id] ?? ""} {...p} />
  </Field>;
}

const sel = "app-focus min-h-11 w-full rounded-app-control bg-app-surface "
  + "px-3 shadow-app-ring-strong";
const h = "app-t-h3 m-0";

function Select({ id, label, options, optional }: { id: string;
  label: string; options: readonly string[]; optional?: boolean }) {
  const v = useContext(Typed);
  return <Field id={id} label={label}>
    <select name={id} required={!optional} className={sel}
      defaultValue={v[id] ?? ""}>
      <option value="" disabled={!optional}>{optional ? "Not given"
        : "Choose"}</option>
      {options.map((o) => <option key={o}>{o}</option>)}
    </select></Field>;
}

function Accounts() {
  return <section className="grid gap-4">
    <h2 className={h}>Social accounts</h2>
    <p className="app-t-small m-0">Followers and engagement are what you
      state: we do not check them yet.</p>
    {Array.from({ length: ACCOUNT_ROWS }, (_, i) => <div key={i}
      className="grid gap-3 rounded-app-control bg-app-sunken p-4">
      <Select id={`acc-platform-${i}`} label="Platform" optional
        options={PLATFORMS} />
      <Text id={`acc-handle-${i}`} label="Handle or link" dir="ltr" />
      <Text id={`acc-followers-${i}`} label="Followers" type="number"
        min={0} inputMode="numeric" />
      <Text id={`acc-engagement-${i}`} label="Engagement rate (%)"
        type="number" min={0} max={100} step="0.1" />
    </div>)}</section>;
}

function Prices({ kind }: { kind: Kind }) {
  const list = kind === "creator" ? UGC_OPTIONS : SHOOT_OPTIONS;
  return <section className="grid gap-4">
    <h2 className={h}>Your prices (AED)</h2>
    <p className="app-t-small m-0">{kind === "creator"
      ? "Give your own price for every option."
      : "Give your price for each kind of shoot you take."}</p>
    {list.map((o) => <Text key={o.id} id={`price-${o.id}`} label={o.label}
      type="number" min={1} step="0.01" inputMode="decimal"
      required={kind === "creator"} />)}</section>;
}

function Uploads({ kind }: { kind: Kind }) {
  return <section className="grid gap-4">
    <h2 className={h}>{kind === "creator" ? "UAE advertiser permit"
      : "Sample work"}</h2>
    {kind === "creator" ? <Field id="permit"
      label="Upload your permit (PDF, PNG or JPG, under 8 MB)"
      hint="We cannot sign you up without it. It is kept private.">
      <input type="file" name="permit" required
        accept=".pdf,.png,.jpg,.jpeg" className={sel + " py-2"} />
    </Field> : <>
      <p className="app-t-small m-0">Upload photos (JPG, PNG, WebP, under
        8 MB) or videos (MP4, under 40 MB), each with its category.</p>
      {Array.from({ length: SAMPLE_ROWS }, (_, i) => <div key={i}
        className="grid gap-3 rounded-app-control bg-app-sunken p-4">
        <Field id={`sample-${i}`} label={`Sample ${i + 1}`}>
          <input type="file" name={`sample-${i}`} required={i === 0}
            accept=".jpg,.jpeg,.png,.webp,.mp4" className={sel + " py-2"} />
        </Field>
        <Select id={`cat-${i}`} label="Category" optional={i > 0}
          options={SAMPLE_CATEGORIES.map((c) => c.id)} />
      </div>)}</>}</section>;
}

export function TalentForm({ kind, email, proof }: { kind: Kind;
  email: string; proof: string }) {
  const [state, act] = useActionState<State, FormData>(submit, {});
  const problem = errorWords(state.error);
  return <Typed.Provider value={state.values ?? {}}><Card>
    <form action={act} key={state.at ?? 0}
      className="flex flex-col gap-6">
      <Honeypot />
      {problem ? <p role="alert" data-testid="problem" className={
        "app-t-label m-0 rounded-app-control bg-app-bad-wash px-4 py-3 "
        + "!text-app-bad shadow-app-ring"}>{problem}</p> : null}
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="email" value={email} />
      <input type="hidden" name="proof" value={proof} />
      <section className="grid gap-4">
        <h2 className={h}>About you</h2>
        <Text id="name" label="Full name" required autoComplete="name" />
        <Text id="age" label="Age (18 or over)" type="number" min={18}
          max={99} required inputMode="numeric" />
        <Text id="nationality" label="Nationality" required />
        <Text id="languages" label="Languages (separate with commas)"
          required />
        <Field id="availability" label="Availability">
          <Textarea name="availability" required maxLength={300}
            defaultValue={state.values?.["availability"] ?? ""}
            placeholder="For example: weekdays, with two days' notice" />
        </Field></section>
      <section className="grid gap-4">
        <h2 className={h}>Postal address</h2>
        <p className="app-t-small m-0">{kind === "creator"
          ? "Clients ship products to this address." : "Where you are based."}
        </p>
        <Text id="line" label="Street, building and flat" required />
        <Text id="city" label="City or area" required />
        <Select id="emirate" label="Emirate" options={EMIRATES} />
        <Text id="postcode" label="Post box or postcode (if any)" />
      </section>
      {kind === "creator" ? <Accounts /> : null}
      <Prices kind={kind} />
      <section className="grid gap-4">
        <h2 className={h}>Payout</h2>
        <Text id="iban" label="UAE IBAN" required dir="ltr"
          autoComplete="off" placeholder="AE.. .... .... .... .... ..." />
        <p className="app-t-small m-0">Stored sealed. We only ever show its
          last four characters.</p>
      </section>
      <Uploads kind={kind} />
      <label className="flex min-h-11 cursor-pointer items-start gap-3
        app-t-body">
        <input type="checkbox" name="consent" required
          className="mt-0.5 size-5 shrink-0 accent-[var(--app-ink)]" />
        I agree that the agency keeps these details to consider me for
        work and to contact me.
      </label>
      <Submit size="lg" block>Send my sign-up</Submit>
    </form></Card></Typed.Provider>;
}
