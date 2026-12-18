import { useId, useState, type FormEvent } from "react";
import { MarketingIcon } from "../icons";
import { useMarketing } from "../context";
import { MarketingField, MarketingSection } from "../primitives";

type Submit = (data: Record<string, string>) => void;
type FormBase = { title: string; lede?: string; submitLabel: string;
  action?: string; onSubmit?: Submit };

/** Handles submit: with a handler it stays on the page and says thanks;
 *  without one the browser posts to `action`. */
function useSubmit(on?: Submit) {
  const [sent, setSent] = useState(false);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    if (!on) return;
    e.preventDefault();
    on(Object.fromEntries([...new FormData(e.currentTarget)]
      .map(([k, v]) => [k, String(v)])));
    setSent(true);
  };
  return { sent, submit };
}

const head = (p: FormBase) => ({ title: p.title,
  ...(p.lede ? { lede: p.lede } : {}) });

export type MarketingContactLabels = { name: string; email: string;
  phone: string; message: string };

/** Name, email, phone, message: the four fields most enquiries need. */
export function MarketingContactForm(p: FormBase & {
  labels: MarketingContactLabels }) {
  const { t } = useMarketing();
  const { sent, submit } = useSubmit(p.onSubmit);
  return (
    <MarketingSection {...head(p)}>
      <form className="mf-card mf-form" action={p.action ?? "#"}
        method="post" onSubmit={submit}>
        <MarketingField label={p.labels.name} name="name" required
          autoComplete="name" icon="user" />
        <MarketingField label={p.labels.email} name="email" type="email"
          required autoComplete="email" icon="mail" />
        <MarketingField label={p.labels.phone} name="phone" type="tel"
          autoComplete="tel" icon="phone" />
        <MarketingField label={p.labels.message} name="message" textarea
          required />
        <button className="mf-btn mf-btn-primary" type="submit">
          {p.submitLabel}</button>
        <p role="status" className="mf-hint">{sent ? t.sent : ""}</p>
      </form>
    </MarketingSection>
  );
}

/** One email field and a button, with a promise beneath. */
export function MarketingNewsletterForm(p: FormBase & {
  fieldLabel: string; promise: string }) {
  const { t } = useMarketing();
  const { sent, submit } = useSubmit(p.onSubmit);
  return (
    <MarketingSection {...head(p)} className="mf-news">
      <form className="mf-inline-form" action={p.action ?? "#"}
        method="post" onSubmit={submit}>
        <MarketingField label={p.fieldLabel} name="email" type="email"
          required autoComplete="email" icon="mail" />
        <button className="mf-btn mf-btn-primary" type="submit">
          {p.submitLabel}</button>
      </form>
      <p className="mf-hint">{p.promise}</p>
      <p role="status" className="mf-hint">{sent ? t.sent : ""}</p>
    </MarketingSection>
  );
}

export type MarketingQuoteLabels = { service: string; budget: string;
  details: string; email: string };

/** Pick a service, a budget band, add details, leave an email. */
export function MarketingQuoteForm(p: FormBase & {
  labels: MarketingQuoteLabels; services: string[]; budgets: string[] }) {
  const { t } = useMarketing();
  const { sent, submit } = useSubmit(p.onSubmit);
  return (
    <MarketingSection {...head(p)}>
      <form className="mf-card mf-form" action={p.action ?? "#"}
        method="post" onSubmit={submit}>
        <fieldset className="mf-radios">
          <legend>{p.labels.service}</legend>
          {p.services.map((s, i) => (
            <label key={s} className="mf-check"><input type="radio"
              name="service" value={s} defaultChecked={i === 0} />
              <span>{s}</span></label>
          ))}
        </fieldset>
        <MarketingField label={p.labels.budget} name="budget"
          options={p.budgets} />
        <MarketingField label={p.labels.details} name="details" textarea />
        <MarketingField label={p.labels.email} name="email" type="email"
          required autoComplete="email" icon="mail" />
        <button className="mf-btn mf-btn-primary" type="submit">
          {p.submitLabel}</button>
        <p role="status" className="mf-hint">{sent ? t.sent : ""}</p>
      </form>
    </MarketingSection>
  );
}

export type MarketingWhatsAppProps = { title: string; body: string;
  number: string; display: string; message: string; cta: string };

/** A card that opens a chat to a business number with the first
 *  message ready. It sends nothing until the visitor presses send. */
export function MarketingWhatsAppCard(p: MarketingWhatsAppProps) {
  const id = useId();
  const href = `https://wa.me/${p.number.replace(/\D/g, "")}?text=`
    + encodeURIComponent(p.message);
  return (
    <section className="mf-section" aria-labelledby={id}>
      <div className="mf-card mf-wa">
        <MarketingIcon name="chat" size={32} />
        <div>
          <h2 id={id} className="mf-h mf-wa-h">{p.title}</h2>
          <p className="mf-muted">{p.body}</p>
          <p dir="ltr" className="mf-wa-num">{p.display}</p>
        </div>
        <a className="mf-btn mf-btn-accent" href={href}>{p.cta}</a>
      </div>
    </section>
  );
}
